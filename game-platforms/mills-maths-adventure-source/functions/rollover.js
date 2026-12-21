/**
 * ROLL-OVER (2026-12-03): students keep one account for life; classes change.
 * Design: claude/rollover-design.md (project doc).
 *
 * Two callables, each a small dispatcher on `action`, so a deploy adds two names:
 *   rolloverTeacher({ action, ... })  — signed in as a teacher
 *   rolloverStudent({ action, ... })  — signed in as a student
 * plus resolveStudent(), used by exchangeStudentCode in index.js.
 *
 * Every write is Admin SDK; the teacher / student always comes from the VERIFIED
 * token, never from the browser. Nothing here needs a Firestore rules change: the
 * new collections (studentLogins, classJoinCodes, joinRequests, studentMoves,
 * rateLimits) are only ever touched by these functions, and the default-deny rule
 * keeps every client out of them.
 *
 * Collections:
 *   studentLogins/{loginCode}   { studentCode, retired?, createdAt, by }    a reissued code → the account
 *   classJoinCodes/{joinCode}   { classId, teacherCode, className, teacherName, school, open, expiresAtMs }
 *   joinRequests/{studentCode}  ONE pending request per student (a new one replaces it)
 *   studentMoves/{auto}         audit log of every change of teacher or class by these functions
 *   classes/{T__NAME (YEAR)}    an ARCHIVED class: archived:true, active:false, rosterSnapshot, closedTasks
 *
 * Results (achievements, adventureAttempts …) are never re-stamped when a student
 * moves: new results carry the new teacher, old results stay with the old one,
 * which is exactly who should see them. Only a MERGE (two accounts that are the
 * same child, both the caller's) re-points records from one account to the other.
 */
"use strict";
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const core = require("./rolloverCore");
const sharing = require("./sharing");
const match = require("./matchCore");

const db = () => admin.firestore();
const FV = () => admin.firestore.FieldValue;

const MAX_BY_CODE = 60;           // students added by code in one go
const BY_CODE_FAILS_PER_HOUR = 15; // wrong code/name pairs a teacher may type in an hour
const JOIN_TRIES_PER_HOUR = 10;    // join attempts a student may make in an hour
const JOIN_CODE_DAYS = 30;         // a class join code closes itself after this
const MAX_NAMES_CHECK = 200;
const CLAIM_TRIES_PER_HOUR = 30;   // claim attempts a teacher may make in an hour
const MERGE_MAX_DOCS = 3000;
const ROSTER_SNAPSHOT_MAX = 400;

/* ------------------------------------------------------------------ helpers */
function requireTeacher(request) {
  const a = request.auth;
  if (!a || a.token.role !== "teacher" || !a.token.teacherCode) throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  return core.normaliseCode(a.token.teacherCode);
}
function requireStudent(request) {
  const a = request.auth;
  if (!a || a.token.role !== "student" || !a.token.studentCode) throw new HttpsError("permission-denied", "Sign in with your student code first.");
  return core.normaliseCode(a.token.studentCode);
}
function cleanClassName(v) {
  const s = String(v || "").replace(/\s+/g, " ").trim().toUpperCase();
  if (!s) throw new HttpsError("invalid-argument", "Choose a class.");
  if (s.length > core.CLASS_NAME_MAX) throw new HttpsError("invalid-argument", "That class name is too long.");
  return s;
}
function fullName(d) { return (d && (d.name || [d.firstName, d.surname].filter(Boolean).join(" "))) || "Student"; }
function ms(v) { if (!v) return 0; if (typeof v.toMillis === "function") return v.toMillis(); if (typeof v.seconds === "number") return v.seconds * 1000; const n = Number(v); return Number.isFinite(n) ? n : 0; }
function loginOf(d, id) { return (d && d.loginCode) || id; }

async function teacherInfo(teacherCode) {
  try {
    const t = await db().collection("teachers").doc(teacherCode).get();
    const d = t.exists ? t.data() || {} : {};
    return { teacherCode, teacherName: d.teacherName || "", school: d.school || "", schoolId: d.schoolId || "", country: d.country || "" };
  } catch (e) { return { teacherCode, teacherName: "", school: "", schoolId: "", country: "" }; }
}

/** Make sure a class the caller is moving students into exists as a saved, current class. */
async function ensureClass(teacherCode, name, year) {
  const classId = `${teacherCode}__${name}`;
  const ref = db().collection("classes").doc(classId);
  const snap = await ref.get();
  if (snap.exists && (snap.data() || {}).active !== false) return classId;
  await ref.set({
    classId, name, teacherCode, active: true, createdBy: "teacher-portal",
    year: core.cleanYear(year),
    createdAt: snap.exists ? (snap.data() || {}).createdAt || FV().serverTimestamp() : FV().serverTimestamp(),
    updatedAt: FV().serverTimestamp(),
  }, { merge: true });
  return classId;
}

/** Is a code free in every namespace a student might type it into? */
async function codeFree(code) {
  const [a, b, c] = await Promise.all([
    db().collection("students").doc(code).get(),
    db().collection("studentLogins").doc(code).get(),
    db().collection("classJoinCodes").doc(code).get(),
  ]);
  return !a.exists && !b.exists && !c.exists;
}
async function uniqueCode() {
  for (let i = 0; i < 40; i++) { const c = core.randomCode(6); if (await codeFree(c)) return c; }
  throw new HttpsError("internal", "Could not make a unique code. Please try again.");
}

/** Sliding-window counters in rateLimits/{id} (default-deny for clients). */
async function hitsWithin(id, windowMs) {
  const s = await db().collection("rateLimits").doc(id).get();
  const now = Date.now();
  return ((s.exists && s.data().hits) || []).filter((t) => now - t < windowMs);
}
async function addHit(id, windowMs) {
  const ref = db().collection("rateLimits").doc(id);
  const now = Date.now();
  await db().runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const hits = ((s.exists && s.data().hits) || []).filter((t) => now - t < windowMs);
    hits.push(now);
    tx.set(ref, { hits: hits.slice(-200), expireAt: new Date(now + 2 * windowMs) });
  });
}
const HOUR = 3600 * 1000;

/**
 * Resolve whatever code a student typed to their ACCOUNT. The account id (the
 * students doc id, the code on their first card) never changes. Returns
 * { ok, ref, data, studentCode, loginCode } or { ok:false, reason } where reason
 * is "not-found" | "replaced".
 *   - a merged account (mergedInto) sends the student to the one it was merged into;
 *   - an account whose code was reissued (idRetired) no longer signs in with its id;
 *   - studentLogins/{code} is a reissued code; retired ones are refused.
 */
async function resolveStudent(code) {
  code = core.normaliseCode(code);
  if (!code) return { ok: false, reason: "not-found" };
  let snap = await db().collection("students").doc(code).get();
  let typedId = true;
  if (!snap.exists) {
    const al = await db().collection("studentLogins").doc(code).get();
    if (!al.exists) return { ok: false, reason: "not-found" };
    const a = al.data() || {};
    if (a.retired) return { ok: false, reason: "replaced" };
    snap = await db().collection("students").doc(core.normaliseCode(a.studentCode)).get();
    if (!snap.exists) return { ok: false, reason: "not-found" };
    typedId = false;
  }
  for (let hop = 0; hop < 3; hop++) {
    const d = snap.data() || {};
    if (!d.mergedInto) break;
    const next = await db().collection("students").doc(core.normaliseCode(d.mergedInto)).get();
    if (!next.exists) break;
    snap = next; typedId = false;
  }
  const data = snap.data() || {};
  if (typedId && data.idRetired && !data.mergedInto) return { ok: false, reason: "replaced" };
  return { ok: true, ref: snap.ref, data, studentCode: snap.id, loginCode: loginOf(data, snap.id) };
}

/**
 * Move one student to a teacher's class. The ONE place a student changes
 * teacher: the student doc, their class history, the audit log, their saved
 * Adventure progress (so the new teacher sees it), any pending join request, and
 * their sign-in (revoked, so a device that is already signed in has to sign in
 * again and picks up the new teacher and class instead of stamping new results
 * with the old ones).
 */
async function moveStudent(ref, cur, to, via, byTeacherCode) {
  const code = ref.id;
  const now = Date.now();
  const from = { teacherCode: core.normaliseCode(cur.teacherCode), teacherName: cur.teacherName || "", className: cur.className || "", school: cur.school || "" };
  const changesTeacher = from.teacherCode !== to.teacherCode;
  const patch = {
    teacherCode: to.teacherCode, teacherName: to.teacherName, school: to.school, schoolKey: core.schoolKey(to.school), className: to.className,
    active: true,
    archivedAt: FV().delete(), archivedBy: FV().delete(), archivedVia: FV().delete(),
    updatedAt: FV().serverTimestamp(), updatedBy: via,
  };
  if (changesTeacher) {
    patch.movedAt = FV().serverTimestamp();
    patch.classHistory = core.pushHistory(cur.classHistory, { t: from.teacherCode, tn: from.teacherName, c: from.className, s: from.school, to: now });
  }
  await ref.update(patch);
  await db().collection("studentMoves").add({
    studentCode: code, studentName: fullName(cur),
    fromTeacherCode: from.teacherCode, fromTeacherName: from.teacherName, fromClassName: from.className, fromSchool: from.school,
    toTeacherCode: to.teacherCode, toTeacherName: to.teacherName, toClassName: to.className, toSchool: to.school,
    via, by: byTeacherCode || "", at: FV().serverTimestamp(), atMs: now,
  });
  if (changesTeacher) {
    try {
      const p = db().collection("adventureProgress").doc(code);
      const ps = await p.get();
      if (ps.exists) await p.update({ teacherCode: to.teacherCode, className: to.className });
    } catch (e) { /* best effort */ }
  }
  if (via !== "join") {
    try {
      const jr = db().collection("joinRequests").doc(code);
      const js = await jr.get();
      if (js.exists && (js.data() || {}).status === "pending") await jr.update({ status: "superseded", closedAtMs: now });
    } catch (e) { /* best effort */ }
  }
  try { await admin.auth().revokeRefreshTokens(`student:${code}`); } catch (e) { /* not signed in yet, or no auth user */ }
  return { studentCode: code, loginCode: loginOf(cur, code), name: fullName(cur), from, changesTeacher };
}

/* =================================================================== TEACHER */
const T = {};

/**
 * archiveClass({ className, studentsAction: "keep"|"move"|"remove", moveTo? })
 * The class leaves your current classes and is kept, read-only, under
 * "8MA2 (2026)". Its active tasks are closed so they never reach a new class of
 * the same name, its join code is closed, and its students:
 *   keep   — stay in the archived class (shown as "not in a current class") until
 *            their next teacher adds them, or you move them. Their codes still work.
 *   move   — go to another of your classes.
 *   remove — have left the school: their accounts are archived (codes stop working).
 */
T.archiveClass = async (tc, d) => {
  const name = cleanClassName(d.className);
  const action = ["keep", "move", "remove"].includes(d.studentsAction) ? d.studentsAction : "keep";
  const moveTo = action === "move" ? cleanClassName(d.moveTo) : "";
  if (action === "move" && moveTo === name) throw new HttpsError("invalid-argument", "Choose a different class to move them to.");

  const classesCol = db().collection("classes");
  const curRef = classesCol.doc(`${tc}__${name}`);
  const curSnap = await curRef.get();
  const cur = curSnap.exists ? curSnap.data() || {} : {};
  if (curSnap.exists && core.normaliseCode(cur.teacherCode) !== tc) throw new HttpsError("permission-denied", "You can only archive your own classes.");
  if (cur.archived) throw new HttpsError("failed-precondition", "That class is already archived.");
  const year = core.classYear(cur);

  // A name not used by any of this teacher's classes (current or archived).
  const mine = await classesCol.where("teacherCode", "==", tc).get();
  const used = new Set(mine.docs.map((x) => String((x.data() || {}).name || "").toUpperCase()));
  const aName = core.archivedName(name, year, (n) => used.has(n));
  const aId = `${tc}__${aName}`;

  const sSnap = await db().collection("students").where("teacherCode", "==", tc).where("className", "==", name).get();
  const inClass = sSnap.docs.filter((s) => (s.data() || {}).active !== false && !(s.data() || {}).mergedInto);
  if (action === "move") await ensureClass(tc, moveTo);

  const now = FV().serverTimestamp();
  let batch = db().batch(), n = 0; const commits = [];
  const put = (ref, patch) => { batch.update(ref, patch); n++; if (n >= 450) { commits.push(batch.commit()); batch = db().batch(); n = 0; } };
  inClass.forEach((s) => {
    if (action === "move") put(s.ref, { className: moveTo, updatedAt: now, updatedBy: "class-archive" });
    else if (action === "remove") put(s.ref, { className: aName, active: false, archivedAt: now, archivedBy: "teacher", archivedVia: aId, updatedAt: now });
    else put(s.ref, { className: aName, updatedAt: now, updatedBy: "class-archive" });
  });

  // Close the class's tasks (and keep them with the archived class).
  const closed = { dash: [], adv: [] };
  for (const [col, keyName] of [["dashboardAssignments", "dash"], ["adventureAssignments", "adv"]]) {
    const ts = await db().collection(col).where("teacherCode", "==", tc).where("className", "==", name).get();
    ts.docs.forEach((t) => {
      if ((t.data() || {}).active === false) return;
      put(t.ref, { active: false, className: aName, originalClassName: name, closedByArchive: aId, updatedAt: now });
      closed[keyName].push(t.id);
    });
  }
  // Sharing (2026-12-03): an archived class's shares end; undoing the archive brings them back.
  (await sharing.sharesForArchive(tc, name)).forEach((x) => put(x.ref, { active: false, endedAt: Date.now(), endedBy: "owner", endedReason: "archived", closedByArchive: aId }));
  if (n) commits.push(batch.commit());
  await Promise.all(commits);

  // Join code + pending requests for this class.
  if (cur.joinCode) { try { await db().collection("classJoinCodes").doc(cur.joinCode).update({ open: false, closedAtMs: Date.now() }); } catch (e) { /* gone */ } }
  try {
    const jr = await db().collection("joinRequests").where("toTeacherCode", "==", tc).where("toClassName", "==", name).get();
    await Promise.all(jr.docs.filter((x) => (x.data() || {}).status === "pending").map((x) => x.ref.update({ status: "closed", closedAtMs: Date.now() })));
  } catch (e) { /* best effort */ }

  await classesCol.doc(aId).set({
    classId: aId, name: aName, originalName: name, teacherCode: tc, year,
    active: false, archived: true, archivedAt: now, archivedAtMs: Date.now(),
    studentsAction: action, movedTo: moveTo || "",
    rosterSnapshot: inClass.slice(0, ROSTER_SNAPSHOT_MAX).map((s) => ({ c: s.id, l: loginOf(s.data(), s.id), n: fullName(s.data()) })),
    studentCount: inClass.length,
    closedTasks: closed,
    createdAt: cur.createdAt || now, updatedAt: now,
  });
  if (curSnap.exists) await curRef.delete();
  return { archivedClassId: aId, archivedName: aName, originalName: name, year, action, moveTo, students: inClass.length, tasksClosed: closed.dash.length + closed.adv.length };
};

/** unarchiveClass({ classId }) — undo an archive: the class comes back with its students still in it and its tasks. */
T.unarchiveClass = async (tc, d) => {
  const id = String(d.classId || "").trim();
  const ref = db().collection("classes").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Class not found.");
  const a = snap.data() || {};
  if (core.normaliseCode(a.teacherCode) !== tc) throw new HttpsError("permission-denied", "You can only change your own classes.");
  if (!a.archived) throw new HttpsError("failed-precondition", "That class isn't archived.");
  const orig = cleanClassName(a.originalName || a.name);
  const live = await db().collection("classes").doc(`${tc}__${orig}`).get();
  if (live.exists && (live.data() || {}).active !== false) throw new HttpsError("already-exists", `You already have a current class called ${orig}. Rename or archive it first.`);

  const now = FV().serverTimestamp();
  let batch = db().batch(), n = 0; const commits = [];
  const put = (r, patch) => { batch.update(r, patch); n++; if (n >= 450) { commits.push(batch.commit()); batch = db().batch(); n = 0; } };
  const sSnap = await db().collection("students").where("teacherCode", "==", tc).where("className", "==", a.name).get();
  let students = 0;
  sSnap.docs.forEach((s) => {
    const x = s.data() || {};
    if (x.mergedInto) return;
    if (x.active === false && x.archivedVia !== id) return; // removed some other way: leave it
    const patch = { className: orig, updatedAt: now, updatedBy: "class-unarchive" };
    if (x.active === false) Object.assign(patch, { active: true, archivedAt: FV().delete(), archivedBy: FV().delete(), archivedVia: FV().delete(), restoredAt: now });
    put(s.ref, patch); students++;
  });
  const ct = a.closedTasks || {};
  for (const [col, list] of [["dashboardAssignments", ct.dash || []], ["adventureAssignments", ct.adv || []]]) {
    for (const tid of list) {
      const t = await db().collection(col).doc(tid).get();
      const td = t.exists ? t.data() || {} : {};
      // A task for some students goes back to "some", never true (that would show it to the whole class).
      if (td.closedByArchive === id) put(t.ref, { active: Array.isArray(td.studentCodes) && td.studentCodes.length ? "some" : td.showAt && td.showAt > Date.now() ? "later" : true, className: orig, closedByArchive: FV().delete(), originalClassName: FV().delete(), updatedAt: now });
    }
  }
  (await sharing.sharesClosedBy(tc, id)).forEach((x) => put(x.ref, { active: true, endedAt: FV().delete(), endedBy: FV().delete(), endedReason: FV().delete(), closedByArchive: FV().delete() }));
  if (n) commits.push(batch.commit());
  await Promise.all(commits);
  await db().collection("classes").doc(`${tc}__${orig}`).set({
    classId: `${tc}__${orig}`, name: orig, teacherCode: tc, year: a.year || core.sydneyYear(), active: true,
    createdBy: "teacher-portal", createdAt: a.createdAt || now, updatedAt: now,
  });
  await ref.delete();
  return { classId: `${tc}__${orig}`, name: orig, students };
};

/**
 * addStudentsByCode({ entries:[{ code, name }], className })
 * Brings students who are already on Mills Maths Tools into one of your classes.
 * Each needs their code AND their name (first name, and at least the first letter
 * of their surname). A wrong pair gives the same answer whether the code exists or
 * not, and wrong pairs are limited per teacher per hour, so codes can't be guessed.
 * A student who is already yours just changes class.
 */
T.addStudentsByCode = async (tc, d) => {
  const className = cleanClassName(d.className);
  const entries = (Array.isArray(d.entries) ? d.entries : []).slice(0, MAX_BY_CODE + 1)
    .map((e) => ({ code: core.normaliseCode(e && e.code), name: String((e && e.name) || "").replace(/\s+/g, " ").trim().slice(0, 120) }))
    .filter((e) => e.code);
  if (!entries.length) throw new HttpsError("invalid-argument", "Enter at least one code and name.");
  if (entries.length > MAX_BY_CODE) throw new HttpsError("invalid-argument", `Up to ${MAX_BY_CODE} students at a time.`);
  const rlId = `byCode_${tc}`;
  let fails = (await hitsWithin(rlId, HOUR)).length;
  if (fails >= BY_CODE_FAILS_PER_HOUR) throw new HttpsError("resource-exhausted", "Too many codes didn't match in the last hour. Check the codes and names, then try again later.");

  const me = await teacherInfo(tc);
  await ensureClass(tc, className, d.year);
  const added = [], failed = [], seen = new Set();
  for (const e of entries) {
    if (fails >= BY_CODE_FAILS_PER_HOUR) { failed.push({ code: e.code, name: e.name, reason: "Too many codes didn't match. Try again later." }); continue; }
    if (!e.name) { failed.push({ code: e.code, name: "", reason: "Type the student's name next to the code." }); continue; }
    const r = await resolveStudent(e.code);
    if (!r.ok || !core.nameMatches(r.data, e.name) || r.data.mergedInto) {
      fails++; await addHit(rlId, HOUR);
      failed.push({ code: e.code, name: e.name, reason: r.reason === "replaced" ? "That code has been replaced by a newer one. Ask the student for their current code." : "That code and name don't match a student. Check both." });
      continue;
    }
    if (seen.has(r.studentCode)) continue;
    seen.add(r.studentCode);
    const cur = r.data;
    const mine = core.normaliseCode(cur.teacherCode) === tc;
    if (mine && cur.className === className && cur.active !== false) {
      added.push({ studentCode: r.studentCode, loginCode: r.loginCode, name: fullName(cur), className, already: true });
      continue;
    }
    const res = await moveStudent(r.ref, cur, { teacherCode: tc, teacherName: me.teacherName, school: me.school, className }, mine ? "class-change" : "by-code", tc);
    added.push({
      studentCode: r.studentCode, loginCode: r.loginCode, name: res.name, className,
      sameTeacher: mine, wasArchived: cur.active === false,
      fromClass: res.from.className, from: mine ? "" : core.otherTeacherLabel(res.from.teacherName, res.from.school, me.school),
    });
  }
  return { className, added, failed };
};

/**
 * setClassJoinCode({ className, open, regenerate? }) → { className, joinCode, open, expiresAtMs }
 * A class's join code lets a student ask to join it from their own dashboard.
 * The teacher still approves every request. Codes close themselves after 30 days.
 */
T.setClassJoinCode = async (tc, d) => {
  const className = cleanClassName(d.className);
  const open = d.open !== false;
  const ref = db().collection("classes").doc(`${tc}__${className}`);
  let snap = await ref.get();
  if (!snap.exists || (snap.data() || {}).active === false) { await ensureClass(tc, className); snap = await ref.get(); }
  const c = snap.data() || {};
  if (core.normaliseCode(c.teacherCode) !== tc) throw new HttpsError("permission-denied", "You can only change your own classes.");
  const me = await teacherInfo(tc);
  let code = c.joinCode || "";
  if (code && (d.regenerate || !open)) { try { await db().collection("classJoinCodes").doc(code).update({ open: false, closedAtMs: Date.now() }); } catch (e) { /* gone */ } }
  if (!open) {
    await ref.update({ joinOpen: false, updatedAt: FV().serverTimestamp() });
    return { className, joinCode: code, open: false, expiresAtMs: 0 };
  }
  if (!code || d.regenerate) code = await uniqueCode();
  const expiresAtMs = Date.now() + JOIN_CODE_DAYS * 86400000;
  await db().collection("classJoinCodes").doc(code).set({
    joinCode: code, classId: ref.id, teacherCode: tc, className, teacherName: me.teacherName, school: me.school,
    open: true, expiresAtMs, createdAt: FV().serverTimestamp(),
  });
  await ref.update({ joinCode: code, joinOpen: true, joinExpiresAtMs: expiresAtMs, updatedAt: FV().serverTimestamp() });
  return { className, joinCode: code, open: true, expiresAtMs };
};

/** listJoinRequests() → { requests:[…] } waiting for this teacher, oldest first. */
T.listJoinRequests = async (tc) => {
  const me = await teacherInfo(tc);
  const s = await db().collection("joinRequests").where("toTeacherCode", "==", tc).where("status", "==", "pending").get();
  const requests = s.docs.map((x) => {
    const r = x.data() || {};
    const fromMe = core.normaliseCode(r.fromTeacherCode) === tc;
    return {
      studentCode: x.id, name: r.studentName || "", toClassName: r.toClassName, atMs: r.atMs || 0,
      fromClassName: fromMe ? r.fromClassName : "", fromMe,
      from: fromMe ? "" : core.otherTeacherLabel(r.fromTeacherName, r.fromSchool, me.school),
    };
  }).sort((a, b) => a.atMs - b.atMs);
  return { requests };
};

/** reviewJoinRequests({ studentCodes, approve }) — approve moves each student into the class they asked for. */
T.reviewJoinRequests = async (tc, d) => {
  const codes = [...new Set((Array.isArray(d.studentCodes) ? d.studentCodes : []).map(core.normaliseCode).filter(Boolean))].slice(0, 300);
  if (!codes.length) throw new HttpsError("invalid-argument", "Choose at least one request.");
  const approve = d.approve === true;
  const me = await teacherInfo(tc);
  const done = [], skipped = [];
  for (const code of codes) {
    const jr = db().collection("joinRequests").doc(code);
    const js = await jr.get();
    const r = js.exists ? js.data() || {} : null;
    if (!r || r.status !== "pending" || core.normaliseCode(r.toTeacherCode) !== tc) { skipped.push(code); continue; }
    if (!approve) { await jr.update({ status: "declined", closedAtMs: Date.now(), reviewedBy: tc }); done.push({ studentCode: code, name: r.studentName || "" }); continue; }
    const sRef = db().collection("students").doc(code);
    const s = await sRef.get();
    if (!s.exists || (s.data() || {}).mergedInto) { await jr.update({ status: "closed", closedAtMs: Date.now() }); skipped.push(code); continue; }
    // The class must still be current (it may have been archived since).
    const cls = await db().collection("classes").doc(`${tc}__${r.toClassName}`).get();
    if (!cls.exists || (cls.data() || {}).active === false) { await jr.update({ status: "closed", closedAtMs: Date.now() }); skipped.push(code); continue; }
    const mine = core.normaliseCode((s.data() || {}).teacherCode) === tc;
    const res = await moveStudent(sRef, s.data() || {}, { teacherCode: tc, teacherName: me.teacherName, school: me.school, className: r.toClassName }, mine ? "class-change" : "join", tc);
    await jr.update({ status: "approved", closedAtMs: Date.now(), reviewedBy: tc });
    done.push({ studentCode: code, loginCode: res.loginCode, name: res.name, className: r.toClassName });
  }
  return { approve, done, skipped };
};

/** listStudentMoves({ days? }) → { moves:[…] } into and out of this teacher's classes (default a year). */
T.listStudentMoves = async (tc, d) => {
  const me = await teacherInfo(tc);
  const since = Date.now() - Math.min(Math.max(Number(d.days) || 365, 1), 730) * 86400000;
  const [out, inn] = await Promise.all([
    db().collection("studentMoves").where("fromTeacherCode", "==", tc).get(),
    db().collection("studentMoves").where("toTeacherCode", "==", tc).get(),
  ]);
  const moves = [];
  out.docs.forEach((x) => { const m = x.data() || {}; if ((m.atMs || 0) < since || m.toTeacherCode === tc) return;
    moves.push({ dir: "out", studentCode: m.studentCode, name: m.studentName, className: m.fromClassName, atMs: m.atMs, via: m.via, other: core.otherTeacherLabel(m.toTeacherName, m.toSchool, me.school) }); });
  inn.docs.forEach((x) => { const m = x.data() || {}; if ((m.atMs || 0) < since || m.fromTeacherCode === tc) return;
    moves.push({ dir: "in", studentCode: m.studentCode, name: m.studentName, className: m.toClassName, atMs: m.atMs, via: m.via, other: core.otherTeacherLabel(m.fromTeacherName, m.fromSchool, me.school) }); });
  moves.sort((a, b) => b.atMs - a.atMs);
  return { moves: moves.slice(0, 500) };
};

/**
 * findPossibleDuplicates({ names:[{ firstName, surname }] }) → { matches:[[…], …] }
 * Before adding new students: is any of them already on Mills Maths Tools, in your
 * classes or at your school? Codes are given only for your own students; for a
 * student of another teacher at your school you get their class and teacher, so
 * you can ask the student for their code and add them by code instead.
 */
// While some students have no match keys yet (stamped by stampMine or tools/dup-report/backfill.js),
// also look them up by first name the old way. Set false once every student is stamped.
const LEGACY_FALLBACK = false;   // every student was stamped on 2026-12-21 (tools/dup-report/backfill.js); new ones are stamped on creation
const MAX_CLAIM_TOKENS = 100;
const CLAIM_TOKEN_MS = 20 * 60 * 1000;
const TRANSFER_DAYS = 30;

function lastActiveMs(v) { return Math.max(ms(v.lastLoginAt), ms(v.createdAt)); }

T.findPossibleDuplicates = async (tc, d) => {
  const names = (Array.isArray(d.names) ? d.names : []).slice(0, MAX_NAMES_CHECK);
  const me = await teacherInfo(tc);
  const mySchool = core.schoolKey(me.school);
  const sid = match.schemeForCountry(me.country);
  const now = Date.now();
  const sharedYear = d.schoolYear !== undefined && d.schoolYear !== null && d.schoolYear !== "" ? match.cleanSchoolYear(d.schoolYear, now, sid) : null;

  // The caller's own students (all of them: a class list is small), once.
  const ownSnap = await db().collection("students").where("teacherCode", "==", tc).get();
  const own = ownSnap.docs.map((x) => ({ id: x.id, data: x.data() || {} }));
  const byFirst = new Map();     // first-name key → candidates at the same school (not the caller's own)
  const fetchOthers = async (fk, first) => {
    if (byFirst.has(fk)) return byFirst.get(fk);
    const list = new Map();
    if (mySchool) {
      const s = await db().collection("students").where("schoolKey", "==", mySchool).where("firstKey", "==", fk).limit(200).get();
      s.docs.forEach((x) => list.set(x.id, { id: x.id, data: x.data() || {} }));
      if (LEGACY_FALLBACK) {
        const variants = [...new Set([first, first.toLowerCase(), first.toUpperCase(), first.charAt(0).toUpperCase() + first.slice(1).toLowerCase()].filter(Boolean))].slice(0, 10);
        const l = await db().collection("students").where("firstName", "in", variants).limit(300).get();
        l.docs.forEach((x) => { const v = x.data() || {}; if (!v.schoolKey && core.schoolKey(v.school) === mySchool && !list.has(x.id)) list.set(x.id, { id: x.id, data: v }); });
      }
    }
    const arr = [...list.values()].filter((c) => core.normaliseCode(c.data.teacherCode) !== tc && c.data.active !== false);
    byFirst.set(fk, arr);
    return arr;
  };

  const out = [];
  let tokens = 0;
  for (const nm of names) {
    const first = String((nm && nm.firstName) || "").trim(), last = String((nm && nm.surname) || "").trim();
    const fk = core.key(first);
    if (!fk) { out.push([]); continue; }
    const lvRaw = nm && nm.level !== undefined ? nm.level : d.level;
    const yr = nm && nm.schoolYear !== undefined && nm.schoolYear !== "" ? match.cleanSchoolYear(nm.schoolYear, now, sid) : sharedYear;
    const entered = { firstName: first, surname: last, level: lvRaw, schoolYear: yr, scheme: sid };
    const cands = own.filter((c) => core.key(core.storedName(c.data).first) === fk).concat(await fetchOthers(fk, first));
    const hits = match.matchStudents(entered, cands, { max: 5 });
    const row = [];
    for (const h of hits) {
      const c = cands.find((x) => x.id === h.id), v = c.data;
      const yours = core.normaliseCode(v.teacherCode) === tc;
      const lv = match.levelNow(v, now), lvs = match.SCHEMES[v.levelScheme] ? v.levelScheme : sid;
      const common = { kind: h.kind, fit: h.fit, name: fullName(v), className: v.className || "", active: v.active !== false,
        levelLabel: lv === null ? "" : match.levelLabel(lvs, lv), lastActiveMs: lastActiveMs(v) };
      if (yours) { row.push({ yours: true, studentCode: c.id, loginCode: loginOf(v, c.id), ...common }); continue; }
      const waiting = match.isWaitingClassName(v.className);
      const item = { yours: false, teacherName: v.teacherName || "another teacher", waiting, ...common };
      if (tokens < MAX_CLAIM_TOKENS) {
        const token = core.randomCode(14);
        await db().collection("claimCandidates").doc(token).set({ teacherCode: tc, studentCode: c.id, expiresAtMs: now + CLAIM_TOKEN_MS, createdAtMs: now, expireAt: new Date(now + 2 * CLAIM_TOKEN_MS) });
        item.claimToken = token; tokens++;
      }
      row.push(item);
    }
    out.push(row);
  }
  return { matches: out };
};

/**
 * claimStudent({ token, className, level?, schoolYear?, year? })
 * Bring a student you found with the duplicate check into your class WITHOUT their
 * code (they lost it). The browser never sees the other teacher's student code: it
 * holds a short-lived token the check handed out. Same school only.
 *   - student waiting in an ARCHIVED class, or whose teacher's account is gone/closed: moved at once;
 *   - student in another teacher's current class: a transfer request that teacher approves.
 */
T.claimStudent = async (tc, d) => {
  const token = String(d.token || "").trim();
  const className = cleanClassName(d.className);
  const me = await teacherInfo(tc);
  const rlId = `claim_${tc}`;
  if ((await hitsWithin(rlId, HOUR)).length >= CLAIM_TRIES_PER_HOUR) throw new HttpsError("resource-exhausted", "Too many attempts in the last hour. Try again later.");
  await addHit(rlId, HOUR);
  const GENERIC = "That match has expired. Check the names again.";
  const tRef = db().collection("claimCandidates").doc(token || "none");
  const ts = token ? await tRef.get() : null;
  const td = ts && ts.exists ? ts.data() || {} : null;
  if (!td || core.normaliseCode(td.teacherCode) !== tc || (td.expiresAtMs || 0) < Date.now()) throw new HttpsError("failed-precondition", GENERIC);
  const sRef = db().collection("students").doc(core.normaliseCode(td.studentCode));
  const s = await sRef.get();
  const cur = s.exists ? s.data() || {} : null;
  const mySchool = core.schoolKey(me.school);
  if (!cur || cur.mergedInto || cur.active === false || !mySchool || core.schoolKey(cur.school) !== mySchool) throw new HttpsError("failed-precondition", GENERIC);
  await ensureClass(tc, className, d.year);
  const sid = match.schemeForCountry(me.country);
  const levelPatch = !Number.isInteger(cur.entryLevel) ? match.levelFields(sid, d.level, d.schoolYear, Date.now()) : {};
  const fromTc = core.normaliseCode(cur.teacherCode);
  const mine = fromTc === tc;
  let fromOk = false;
  if (!mine && fromTc) { const ft = await db().collection("teachers").doc(fromTc).get(); fromOk = ft.exists && (ft.data() || {}).active !== false; }
  const waiting = mine || match.isWaitingClassName(cur.className) || !fromOk;
  await tRef.delete().catch(() => {});
  if (waiting) {
    const res = await moveStudent(sRef, cur, { teacherCode: tc, teacherName: me.teacherName, school: me.school, className }, mine ? "class-change" : "claim", tc);
    if (Object.keys(levelPatch).length) await sRef.update(levelPatch);
    return { status: "moved", studentCode: res.studentCode, loginCode: res.loginCode, name: res.name, className };
  }
  const now = Date.now();
  // The request's id is random: it is shown to teachers, so it must never contain a student or teacher code.
  const exs = await db().collection("transferRequests").where("studentCode", "==", sRef.id).where("toTeacherCode", "==", tc).get();
  const dup = exs.docs.some((x) => (x.data() || {}).status === "pending" && ((x.data() || {}).expiresAtMs || 0) > now);
  if (!dup) {
    await db().collection("transferRequests").doc().set({
      studentCode: sRef.id, studentName: fullName(cur),
      fromTeacherCode: fromTc, fromTeacherName: cur.teacherName || "", fromClassName: cur.className || "",
      toTeacherCode: tc, toTeacherName: me.teacherName, toClassName: className, school: me.school,
      status: "pending", atMs: now, expiresAtMs: now + TRANSFER_DAYS * 86400000,
    });
  }
  return { status: "requested", name: fullName(cur), fromTeacherName: cur.teacherName || "the teacher", fromClassName: cur.className || "" };
};

/** listTransfers() → { incoming:[…] (asking for YOUR students), outgoing:[…] (what you asked for) } */
T.listTransfers = async (tc) => {
  const now = Date.now();
  const [inn, out] = await Promise.all([
    db().collection("transferRequests").where("fromTeacherCode", "==", tc).where("status", "==", "pending").get(),
    db().collection("transferRequests").where("toTeacherCode", "==", tc).get(),
  ]);
  const incoming = inn.docs.map((x) => ({ id: x.id, ...(x.data() || {}) })).filter((r) => (r.expiresAtMs || 0) > now)
    .map((r) => ({ id: r.id, studentName: r.studentName, className: r.fromClassName, toTeacherName: r.toTeacherName, toClassName: r.toClassName, atMs: r.atMs }))
    .sort((a, b) => a.atMs - b.atMs);
  const outgoing = out.docs.map((x) => ({ id: x.id, ...(x.data() || {}) }))
    .filter((r) => r.status === "pending" ? (r.expiresAtMs || 0) > now : (r.closedAtMs || 0) > now - 14 * 86400000)
    .map((r) => ({ id: r.id, studentName: r.studentName, fromTeacherName: r.fromTeacherName, toClassName: r.toClassName, status: r.status, atMs: r.atMs }))
    .sort((a, b) => b.atMs - a.atMs);
  return { incoming, outgoing };
};

/** reviewTransfers({ ids, approve }) — the student's CURRENT teacher answers requests. */
T.reviewTransfers = async (tc, d) => {
  const ids = [...new Set((Array.isArray(d.ids) ? d.ids : []).map((x) => String(x || "").trim()).filter(Boolean))].slice(0, 100);
  if (!ids.length) throw new HttpsError("invalid-argument", "Choose at least one request.");
  const approve = d.approve === true;
  const done = [], skipped = [];
  for (const id of ids) {
    const ref = db().collection("transferRequests").doc(id);
    const rs = await ref.get();
    const r = rs.exists ? rs.data() || {} : null;
    if (!r || r.status !== "pending" || core.normaliseCode(r.fromTeacherCode) !== tc || (r.expiresAtMs || 0) < Date.now()) { skipped.push(id); continue; }
    if (!approve) { await ref.update({ status: "declined", closedAtMs: Date.now(), reviewedBy: tc }); done.push({ id, studentName: r.studentName }); continue; }
    const sRef = db().collection("students").doc(core.normaliseCode(r.studentCode));
    const s = await sRef.get();
    const cur = s.exists ? s.data() || {} : null;
    if (!cur || cur.mergedInto || core.normaliseCode(cur.teacherCode) !== tc) { await ref.update({ status: "closed", closedAtMs: Date.now() }); skipped.push(id); continue; }
    const to = core.normaliseCode(r.toTeacherCode);
    const cls = await db().collection("classes").doc(`${to}__${r.toClassName}`).get();
    if (!cls.exists || (cls.data() || {}).active === false) { await ref.update({ status: "closed", closedAtMs: Date.now() }); skipped.push(id); continue; }
    const toInfo = await teacherInfo(to);
    await moveStudent(sRef, cur, { teacherCode: to, teacherName: toInfo.teacherName, school: toInfo.school, className: r.toClassName }, "transfer", tc);
    await ref.update({ status: "approved", closedAtMs: Date.now(), reviewedBy: tc });
    done.push({ id, studentName: r.studentName, toClassName: r.toClassName });
  }
  return { approve, done, skipped };
};

/** cancelTransfer({ id }) — the teacher who asked withdraws it. */
T.cancelTransfer = async (tc, d) => {
  const ref = db().collection("transferRequests").doc(String(d.id || "none"));
  const rs = await ref.get();
  const r = rs.exists ? rs.data() || {} : null;
  if (r && r.status === "pending" && core.normaliseCode(r.toTeacherCode) === tc) await ref.update({ status: "cancelled", closedAtMs: Date.now() });
  return { ok: true };
};

/** levelInfo({ classNames? }) → the year-level choices for this teacher's school system, the school year to enter students for, and a level guessed from each class name. */
T.levelInfo = async (tc, d) => {
  const me = await teacherInfo(tc);
  const sid = match.schemeForCountry(me.country), sc = match.scheme(sid);
  const levels = [];
  for (let l = sc.floor; l <= sc.top; l++) levels.push({ level: l, label: match.levelLabel(sid, l) });
  const sy = match.schoolYearOf(sid, Date.now());
  const classLevel = {};
  (Array.isArray(d.classNames) ? d.classNames : []).slice(0, 200).forEach((n) => { const lv = match.levelFromClassName(sid, n); if (lv !== null) classLevel[String(n)] = lv; });
  return { scheme: sid, schemeName: sc.name, levels, schoolYear: sy, schoolYearLabel: match.schoolYearLabel(sid, sy), classLevel };
};

/** stampMine() — put the match keys on all of the caller's students (older students have none). */
T.stampMine = async (tc) => {
  const s = await db().collection("students").where("teacherCode", "==", tc).get();
  let stamped = 0, needLevel = 0;
  const docs = s.docs;
  for (let i = 0; i < docs.length; i += 400) {
    const batch = db().batch();
    docs.slice(i, i + 400).forEach((x) => {
      const v = x.data() || {};
      if (!Number.isInteger(v.entryLevel) && v.active !== false) needLevel++;
      if (v.matchVersion === match.MATCH_VERSION && v.schoolKey === (core.schoolKey(v.school) || "")) return;
      batch.update(x.ref, match.stampFields(v)); stamped++;
    });
    await batch.commit();
  }
  return { stamped, total: docs.length, needLevel };
};

/** setLevels({ items:[{ studentCode, level }], schoolYear? }) — give the caller's students a year level (older students have none). */
T.setLevels = async (tc, d) => {
  const items = (Array.isArray(d.items) ? d.items : []).slice(0, 500);
  const me = await teacherInfo(tc);
  const sid = match.schemeForCountry(me.country);
  const updated = [], skipped = [];
  for (const it of items) {
    const code = core.normaliseCode(it && it.studentCode);
    const ref = db().collection("students").doc(code || "none");
    const s = code ? await ref.get() : null;
    const v = s && s.exists ? s.data() || {} : null;
    const f = match.levelFields(sid, it && it.level, d.schoolYear, Date.now());
    if (!v || core.normaliseCode(v.teacherCode) !== tc || !Object.keys(f).length) { skipped.push(code); continue; }
    await ref.update({ ...f, updatedAt: FV().serverTimestamp() });
    updated.push(code);
  }
  return { updated, skipped };
};

/**
 * mergeStudents({ keepCode, mergeCode }) — two accounts that are the same child,
 * BOTH yours. Every result of the second account is moved onto the first, the
 * second is archived and marked as merged, and the codes on its cards keep
 * working: they now sign in to the account that was kept.
 */
T.mergeStudents = async (tc, d) => {
  const keep = core.normaliseCode(d.keepCode), drop = core.normaliseCode(d.mergeCode);
  if (!keep || !drop || keep === drop) throw new HttpsError("invalid-argument", "Choose two different students.");
  const [ks, ds] = await db().getAll(db().collection("students").doc(keep), db().collection("students").doc(drop));
  if (!ks.exists || !ds.exists) throw new HttpsError("not-found", "Student not found.");
  const kd = ks.data() || {}, dd = ds.data() || {};
  if (core.normaliseCode(kd.teacherCode) !== tc || core.normaliseCode(dd.teacherCode) !== tc) throw new HttpsError("permission-denied", "Both students must be in your classes. Add the other one by code first.");
  if (kd.mergedInto || dd.mergedInto) throw new HttpsError("failed-precondition", "One of these accounts has already been merged.");

  const moved = {};
  for (const col of ["achievements", "adventureAttempts", "binTossThrows"]) {
    const s = await db().collection(col).where("studentCode", "==", drop).limit(MERGE_MAX_DOCS).get();
    let batch = db().batch(), n = 0; const commits = [];
    s.docs.forEach((x) => { batch.update(x.ref, { studentCode: keep, mergedFrom: drop }); n++; if (n >= 450) { commits.push(batch.commit()); batch = db().batch(); n = 0; } });
    if (n) commits.push(batch.commit());
    await Promise.all(commits);
    moved[col] = s.size;
  }
  // Adventure progress: keep the kept account's, unless it has none.
  try {
    const [kp, dp] = await db().getAll(db().collection("adventureProgress").doc(keep), db().collection("adventureProgress").doc(drop));
    if (!kp.exists && dp.exists) await kp.ref.set({ ...(dp.data() || {}), studentCode: keep, teacherCode: tc, className: kd.className || "" });
  } catch (e) { /* best effort */ }
  await ds.ref.update({
    active: false, mergedInto: keep, mergedAt: FV().serverTimestamp(), archivedAt: FV().serverTimestamp(), archivedBy: "merge",
    updatedAt: FV().serverTimestamp(),
  });
  await db().collection("studentMoves").add({
    studentCode: drop, studentName: fullName(dd), fromTeacherCode: tc, fromClassName: dd.className || "", toTeacherCode: tc, toClassName: kd.className || "",
    via: "merge", mergedInto: keep, by: tc, at: FV().serverTimestamp(), atMs: Date.now(),
  });
  try { await admin.auth().revokeRefreshTokens(`student:${drop}`); } catch (e) { /* none */ }
  return { keepCode: keep, mergeCode: drop, keepLogin: loginOf(kd, keep), moved };
};

/**
 * reissueStudentCode({ studentCode }) → { loginCode }
 * A new code for a code that was lost or shared. The account (and every result,
 * the avatar and Adventure progress) stays the same; the old code stops working.
 */
T.reissueStudentCode = async (tc, d) => {
  const code = core.normaliseCode(d.studentCode);
  const ref = db().collection("students").doc(code);
  const s = await ref.get();
  if (!s.exists) throw new HttpsError("not-found", "Student not found.");
  const v = s.data() || {};
  if (core.normaliseCode(v.teacherCode) !== tc) throw new HttpsError("permission-denied", "You can only change your own students.");
  if (v.mergedInto) throw new HttpsError("failed-precondition", "That account has been merged into another.");
  const fresh = await uniqueCode();
  await db().collection("studentLogins").doc(fresh).set({ studentCode: code, createdAt: FV().serverTimestamp(), by: tc });
  if (v.loginCode && v.loginCode !== code) {
    try { await db().collection("studentLogins").doc(v.loginCode).update({ retired: true, retiredAtMs: Date.now() }); } catch (e) { /* gone */ }
  }
  await ref.update({
    loginCode: fresh, idRetired: true,
    loginHistory: core.pushHistory(v.loginHistory, { code: v.loginCode || code, until: Date.now() }),
    updatedAt: FV().serverTimestamp(),
  });
  try { await admin.auth().revokeRefreshTokens(`student:${code}`); } catch (e) { /* none */ }
  return { studentCode: code, loginCode: fresh, previous: v.loginCode || code };
};

/* =================================================================== STUDENT */
const S = {};

/** joinClass({ joinCode }) — ask to join a class. Replaces any earlier request. */
S.joinClass = async (sc, d) => {
  const rlId = `join_${sc}`;
  if ((await hitsWithin(rlId, HOUR)).length >= JOIN_TRIES_PER_HOUR) throw new HttpsError("resource-exhausted", "Too many tries. Wait a while, then try again.");
  await addHit(rlId, HOUR);
  const jc = core.normaliseCode(d.joinCode);
  const bad = () => new HttpsError("not-found", "That class code didn't work. Check it with your teacher.");
  if (!jc) throw bad();
  const cs = await db().collection("classJoinCodes").doc(jc).get();
  if (!cs.exists) throw bad();
  const c = cs.data() || {};
  if (!c.open || (c.expiresAtMs && c.expiresAtMs < Date.now())) throw new HttpsError("failed-precondition", "That class code isn't open any more. Ask your teacher for a new one.");
  const cls = await db().collection("classes").doc(c.classId).get();
  if (!cls.exists || (cls.data() || {}).active === false) throw new HttpsError("failed-precondition", "That class isn't taking new students. Ask your teacher.");
  const st = await db().collection("students").doc(sc).get();
  if (!st.exists) throw new HttpsError("not-found", "Your account wasn't found.");
  const v = st.data() || {};
  if (core.normaliseCode(v.teacherCode) === core.normaliseCode(c.teacherCode) && v.className === c.className && v.active !== false) {
    return { status: "already", className: c.className, teacherName: c.teacherName || "" };
  }
  await db().collection("joinRequests").doc(sc).set({
    studentCode: sc, studentName: fullName(v),
    fromTeacherCode: core.normaliseCode(v.teacherCode), fromTeacherName: v.teacherName || "", fromClassName: v.className || "", fromSchool: v.school || "",
    toTeacherCode: c.teacherCode, toTeacherName: c.teacherName || "", toClassName: c.className, toSchool: c.school || "", classId: c.classId,
    joinCode: jc, status: "pending", atMs: Date.now(), at: FV().serverTimestamp(),
  });
  return { status: "pending", className: c.className, teacherName: c.teacherName || "" };
};

/** myJoinRequest() → { request|null } — the student's latest request and how it went. */
S.myJoinRequest = async (sc) => {
  const s = await db().collection("joinRequests").doc(sc).get();
  if (!s.exists) return { request: null };
  const r = s.data() || {};
  if (r.status !== "pending" && Date.now() - (r.closedAtMs || 0) > 14 * 86400000) return { request: null };
  return { request: { status: r.status, className: r.toClassName, teacherName: r.toTeacherName || "", atMs: r.atMs || 0 } };
};

/**
 * myTasks() → { tasks:[…] } — online tasks set for this student ALONE or in a group
 * (createDashboardTask with studentCodes, stored active:"some"), and SCHEDULED whole-class
 * tasks for their class (active:"later"), each only once its showAt has passed. Other
 * whole-class tasks are read by the Student Platform directly. Only their current
 * teacher's, and never the list of other students in a group.
 */
S.myTasks = async (sc) => {
  const st = await db().collection("students").doc(sc).get();
  const sd = st.data() || {};
  const tc = core.normaliseCode(sd.teacherCode), cls = String(sd.className || "").toUpperCase();
  const now = Date.now();
  // Group tasks naming this student, and (2026-12-03) SCHEDULED whole-class tasks for their class, each from its showAt on.
  const [s, l] = await Promise.all([
    db().collection("dashboardAssignments").where("studentCodes", "array-contains", sc).get(),
    tc && cls ? db().collection("dashboardAssignments").where("teacherCode", "==", tc).where("className", "==", cls).where("active", "==", "later").get() : Promise.resolve({ docs: [] }),
  ]);
  const tasks = [...s.docs, ...l.docs].map((x) => ({ id: x.id, ...(x.data() || {}) }))
    .filter((t) => (t.active === "some" || t.active === "later") && core.normaliseCode(t.teacherCode) === tc && !(t.showAt && t.showAt > now))
    .map((t) => ({ id: t.id, assignmentId: t.assignmentId || t.id, teacherCode: t.teacherCode, className: t.className || "",
      toolId: t.toolId, title: t.title || t.toolId, launchUrl: t.launchUrl || "", dueAt: t.dueAt || null, assignedAt: t.assignedAt || 0 }));
  // (a task can't be in both lists: a scheduled class task has no studentCodes)
  return { tasks };
};

/** cancelJoinRequest() */
S.cancelJoinRequest = async (sc) => {
  const ref = db().collection("joinRequests").doc(sc);
  const s = await ref.get();
  if (s.exists && (s.data() || {}).status === "pending") await ref.update({ status: "cancelled", closedAtMs: Date.now() });
  return { ok: true };
};

/* ================================================================ callables */
exports.rolloverTeacher = onCall(async (request) => {
  const tc = requireTeacher(request);
  const d = request.data || {};
  const fn = Object.prototype.hasOwnProperty.call(T, d.action) ? T[d.action] : null;
  if (!fn) throw new HttpsError("invalid-argument", "Unknown action.");
  return fn(tc, d);
});
exports.rolloverStudent = onCall(async (request) => {
  const sc = requireStudent(request);
  const d = request.data || {};
  const fn = Object.prototype.hasOwnProperty.call(S, d.action) ? S[d.action] : null;
  if (!fn) throw new HttpsError("invalid-argument", "Unknown action.");
  return fn(sc, d);
});
exports.resolveStudent = resolveStudent;
exports.codeFree = codeFree;
exports._T = T; exports._S = S; // for tests
exports.LEGACY_FALLBACK = LEGACY_FALLBACK;
