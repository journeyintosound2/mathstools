/**
 * SHARING A CLASS (2026-12-03) — team teaching, support teachers, a head teacher seeing their faculty.
 *
 * Jeff's decisions (2026-12-03):
 *   1. Only with a teacher at the SAME SCHOOL (same official school ID, else same school name and suburb).
 *   2. The owner chooses the level: "view" (names, results, reports — never a login code) or "coteach"
 *      (also login codes / cards, set and remove online tasks, add students to the class).
 *   3. A head teacher is shared with like anyone else (View), class by class, by each teacher.
 *   4. A share ends when the owner or the shared teacher stops it, or when the class is archived
 *      (undoing the archive brings it back).
 *
 * classShares/{auto id} = { ownerCode, ownerName, className, sharedWith, sharedWithName, sharedWithEmail,
 *   level, active, createdAt, history:[{at, by, what, level}], endedAt?, endedBy?, endedReason?, closedByArchive? }
 * Nobody reads it from the browser (default-deny rules; no rules change): everything goes through
 * shareTeacher({action}). A TEACHER CODE IS A PASSWORD, so neither teacher's code is ever sent to the other:
 * colleagues are found by their school email, shares are named by a random id, and shared data has the
 * owner's teacherCode stripped. At View level each student's code is replaced by a stand-in (pid) that
 * only joins their results up.
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const crypto = require("crypto");
const core = require("./rolloverCore");

const db = () => admin.firestore();
const LEVELS = ["view", "coteach"];
const MAX_PER_CLASS = 12;
const LOOKUPS_PER_HOUR = 30;
const UP = (s) => String(s || "").replace(/\s+/g, " ").trim().toUpperCase();

function requireTeacher(request) {
  const a = request.auth;
  if (!a || a.token.role !== "teacher" || !a.token.teacherCode) throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  return core.normaliseCode(a.token.teacherCode);
}
async function teacherDoc(code) { const s = await db().collection("teachers").doc(code).get(); return s.exists ? (s.data() || {}) : null; }
const nameOf = (t, code) => (t && (t.teacherName || t.teacher)) || "A teacher";

/** Same school: the same official school ID when both have one, else the same school name (and suburb, when both have one). */
function sameSchool(a, b) {
  if (!a || !b) return false;
  if (a.schoolId && b.schoolId) return String(a.schoolId) === String(b.schoolId);
  const ka = core.schoolKey(a.school), kb = core.schoolKey(b.school);
  if (!ka || ka !== kb) return false;
  const sa = String(a.suburb || "").trim().toLowerCase(), sb = String(b.suburb || "").trim().toLowerCase();
  return !sa || !sb || sa === sb;
}
/** What a teacher is shown about a share. Never a teacher code. */
function view(id, s, me) {
  const mine = s.ownerCode === me;
  return {
    shareId: id, className: s.className, level: s.level, mine, createdAt: s.createdAt || 0,
    ownerName: s.ownerName || "", sharedWithName: s.sharedWithName || "",
    ...(mine ? { sharedWithEmail: s.sharedWithEmail || "" } : {}),
  };
}
/** Stand-in for a student's code at View level: stable within one share, meaningless outside it. */
const pid = (shareId, code) => "v" + crypto.createHash("sha256").update(shareId + ":" + code).digest("hex").slice(0, 12);
const ms = (v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v && typeof v.seconds === "number" ? v.seconds * 1000 : typeof v === "number" ? v : 0);

async function rateLimit(tc) {
  const ref = db().collection("rateLimits").doc("share_" + tc);
  const now = Date.now();
  const s = await ref.get(); const d = s.exists ? (s.data() || {}) : {};
  const fresh = !d.windowStart || now - d.windowStart > 3600000;
  const count = fresh ? 1 : (d.count || 0) + 1;
  if (count > LOOKUPS_PER_HOUR) throw new HttpsError("resource-exhausted", "That's a lot of sharing in an hour. Try again later.");
  await ref.set({ windowStart: fresh ? now : d.windowStart, count });
}
async function classExists(tc, cls) {
  const c = await db().collection("classes").doc(`${tc}__${cls}`).get();
  if (c.exists && (c.data() || {}).active !== false) return true;
  const st = await db().collection("students").where("teacherCode", "==", tc).where("className", "==", cls).limit(1).get();
  return !st.empty;
}

/**
 * For the other callables: the caller co-teaches this share's class. → { ownerCode, className, share, id, callerName }
 * Checked every time: still active, still Co-teach, still the same school.
 */
async function coteachShare(callerCode, shareId) {
  const id = String(shareId || "").trim();
  if (!id) throw new HttpsError("invalid-argument", "Missing share.");
  const snap = await db().collection("classShares").doc(id).get();
  const s = snap.exists ? (snap.data() || {}) : null;
  if (!s || s.active !== true || s.sharedWith !== callerCode) throw new HttpsError("permission-denied", "That class isn't shared with you any more.");
  if (s.level !== "coteach") throw new HttpsError("permission-denied", "This class is shared with you to view only. Ask its teacher to make you a co-teacher.");
  const [owner, me] = await Promise.all([teacherDoc(s.ownerCode), teacherDoc(callerCode)]);
  if (!sameSchool(owner, me)) throw new HttpsError("permission-denied", "You and this class's teacher are no longer at the same school.");
  return { ownerCode: s.ownerCode, className: s.className, share: s, id, callerName: nameOf(me) };
}

/** Archiving a class (rollover.js) ends its shares; undoing the archive brings them back. Returns refs + patches for the caller's batch. */
async function sharesForArchive(ownerCode, className) {
  const q = await db().collection("classShares").where("ownerCode", "==", ownerCode).where("className", "==", className).where("active", "==", true).get();
  return q.docs;
}
async function sharesClosedBy(ownerCode, archivedId) {
  const q = await db().collection("classShares").where("ownerCode", "==", ownerCode).where("closedByArchive", "==", archivedId).get();
  return q.docs;
}
/** Removing a class (setClassActive false) ends its shares for good. */
async function endSharesForClass(ownerCode, className, reason) {
  const docs = await sharesForArchive(ownerCode, className);
  const now = Date.now();
  await Promise.all(docs.map((d) => d.ref.update({ active: false, endedAt: now, endedBy: "owner", endedReason: reason || "class removed", history: admin.firestore.FieldValue.arrayUnion({ at: now, by: "owner", what: reason || "class removed" }) })));
  return docs.length;
}

/* =============================================================== actions */
const A = {};

/** list() → { mine:[shares of my classes], withMe:[classes shared with me] } */
A.list = async (tc) => {
  const [m, w] = await Promise.all([
    db().collection("classShares").where("ownerCode", "==", tc).where("active", "==", true).get(),
    db().collection("classShares").where("sharedWith", "==", tc).where("active", "==", true).get(),
  ]);
  return { mine: m.docs.map((d) => view(d.id, d.data() || {}, tc)), withMe: w.docs.map((d) => view(d.id, d.data() || {}, tc)) };
};

/** share({ classNames:[…] | className, email, level }) — one share per class. */
A.share = async (tc, d) => {
  const classes = [...new Set((Array.isArray(d.classNames) ? d.classNames : [d.className]).map(UP).filter(Boolean))].slice(0, 30);
  if (!classes.length) throw new HttpsError("invalid-argument", "Choose a class to share.");
  const level = LEVELS.includes(d.level) ? d.level : "view";
  const email = String(d.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpsError("invalid-argument", "Type your colleague's school email address.");
  await rateLimit(tc);
  const me = await teacherDoc(tc);
  if (!me || !String(me.school || "").trim()) throw new HttpsError("failed-precondition", "Add your school to your profile first (👤 Profile), so we can check your colleague is at the same school.");
  if (String(me.email || "").trim().toLowerCase() === email) throw new HttpsError("invalid-argument", "That's your own email. Type your colleague's.");
  // The same answer whether the email is unknown or belongs to a teacher at another school.
  const NOT_FOUND = "No teacher at your school has that email on Mills Maths Tools. Check the address, or ask them to add it under 👤 Profile.";
  // An address an admin typed may have capitals, so the school's own teachers are matched ignoring case too.
  const raw = String(d.email || "").trim();
  const qs = [email, raw].filter((v, i, a) => a.indexOf(v) === i).map((v) => db().collection("teachers").where("email", "==", v).limit(5).get());
  if (me.schoolId) qs.push(db().collection("teachers").where("schoolId", "==", me.schoolId).limit(300).get());
  if (me.school) qs.push(db().collection("teachers").where("school", "==", me.school).limit(300).get());
  const snaps = await Promise.all(qs);
  const target = snaps.flatMap((q) => q.docs).map((x) => ({ code: x.id, d: x.data() || {} }))
    .find((x) => x.code !== tc && x.d.active !== false && String(x.d.email || "").trim().toLowerCase() === email && sameSchool(me, x.d));
  if (!target) throw new HttpsError("not-found", NOT_FOUND);
  const now = Date.now(); const out = [];
  for (const cls of classes) {
    if (!(await classExists(tc, cls))) throw new HttpsError("not-found", `You don't have a class called ${cls}.`);
    const cur = await db().collection("classShares").where("ownerCode", "==", tc).where("className", "==", cls).where("active", "==", true).get();
    const same = cur.docs.find((x) => (x.data() || {}).sharedWith === target.code);
    if (same) {
      const s = same.data() || {};
      if (s.level !== level) await same.ref.update({ level, history: admin.firestore.FieldValue.arrayUnion({ at: now, by: "owner", what: "level", level }) });
      out.push(view(same.id, { ...s, level }, tc)); continue;
    }
    if (cur.size >= MAX_PER_CLASS) throw new HttpsError("resource-exhausted", `${cls} is already shared with ${MAX_PER_CLASS} teachers.`);
    const ref = db().collection("classShares").doc();
    const doc = { ownerCode: tc, ownerName: nameOf(me), ownerSchool: me.school || "", className: cls, sharedWith: target.code, sharedWithName: nameOf(target.d),
      sharedWithEmail: email, level, active: true, createdAt: now, history: [{ at: now, by: "owner", what: "shared", level }] };
    await ref.set(doc);
    out.push(view(ref.id, doc, tc));
  }
  return { shares: out, sharedWithName: nameOf(target.d) };
};

/** setLevel({ shareId, level }) — the owner changes View ↔ Co-teach. */
A.setLevel = async (tc, d) => {
  const level = LEVELS.includes(d.level) ? d.level : null;
  if (!level) throw new HttpsError("invalid-argument", "Choose View or Co-teach.");
  const ref = db().collection("classShares").doc(String(d.shareId || ""));
  const s = await ref.get(); const x = s.exists ? (s.data() || {}) : null;
  if (!x || x.ownerCode !== tc || x.active !== true) throw new HttpsError("not-found", "That share has ended.");
  const now = Date.now();
  await ref.update({ level, history: admin.firestore.FieldValue.arrayUnion({ at: now, by: "owner", what: "level", level }) });
  return view(s.id, { ...x, level }, tc);
};

/** stop({ shareId }) — the owner stops sharing, or the shared teacher leaves. */
A.stop = async (tc, d) => {
  const ref = db().collection("classShares").doc(String(d.shareId || ""));
  const s = await ref.get(); const x = s.exists ? (s.data() || {}) : null;
  if (!x || (x.ownerCode !== tc && x.sharedWith !== tc)) throw new HttpsError("not-found", "That share has ended.");
  if (x.active !== true) return { ok: true };
  const by = x.ownerCode === tc ? "owner" : "shared", now = Date.now();
  await ref.update({ active: false, endedAt: now, endedBy: by, endedReason: by === "owner" ? "stopped" : "left", history: admin.firestore.FieldValue.arrayUnion({ at: now, by, what: by === "owner" ? "stopped" : "left" }) });
  return { ok: true };
};

/**
 * data() → { shares:[{ …share, students, records, tasks, schoolOk }] } — everything shared with me, read
 * server-side. Students, results and tasks of that class only. View level: no login codes (stand-ins).
 */
A.data = async (tc) => {
  const w = await db().collection("classShares").where("sharedWith", "==", tc).where("active", "==", true).get();
  const me = await teacherDoc(tc);
  const out = [];
  for (const doc of w.docs) {
    const s = doc.data() || {}, id = doc.id, co = s.level === "coteach";
    const owner = await teacherDoc(s.ownerCode);
    const base = view(id, s, tc);
    if (!sameSchool(owner, me)) { out.push({ ...base, schoolOk: false, students: [], records: [], tasks: [] }); continue; }
    const code = (c) => (co ? c : pid(id, c));
    const [st, ac, ts] = await Promise.all([
      db().collection("students").where("teacherCode", "==", s.ownerCode).where("className", "==", s.className).get(),
      db().collection("achievements").where("teacherCode", "==", s.ownerCode).where("className", "==", s.className).get(),
      db().collection("dashboardAssignments").where("teacherCode", "==", s.ownerCode).where("className", "==", s.className).get(),
    ]);
    const students = st.docs.map((x) => ({ c: x.id, d: x.data() || {} })).filter((x) => x.d.active !== false && !x.d.mergedInto).map(({ c, d }) => ({
      studentCode: code(c), ...(co ? { loginCode: d.loginCode || c } : {}),
      firstName: d.firstName || "", surname: d.surname || "", name: d.name || [d.firstName, d.surname].filter(Boolean).join(" "),
      className: s.className, lastLoginAt: ms(d.lastLoginAt) || null, loginCount: d.loginCount || 0,
    }));
    const records = ac.docs.map((x) => {
      const r = { ...(x.data() || {}) };
      const t = ms(r.createdAt);
      for (const k of Object.keys(r)) if (r[k] && (typeof r[k].toMillis === "function" || (typeof r[k] === "object" && typeof r[k].seconds === "number" && Object.keys(r[k]).length <= 2))) r[k] = ms(r[k]);
      if (!r.createdAtClient && t) r.createdAtClient = new Date(t).toISOString();
      delete r.teacherCode; delete r.studentPin;
      r.studentCode = code(r.studentCode || "");
      return { id: x.id, ...r };
    }).sort((a, b) => String(b.createdAtClient).localeCompare(String(a.createdAtClient))).slice(0, 6000);
    const tasks = ts.docs.map((x) => ({ id: x.id, d: x.data() || {} })).filter((x) => x.d.active !== false).map(({ id: tid, d }) => ({
      id: tid, assignmentId: d.assignmentId || tid, className: s.className, toolId: d.toolId, title: d.title || d.toolId, launchUrl: d.launchUrl || "",
      dueAt: d.dueAt || null, assignedAt: d.assignedAt || 0, ...(d.showAt ? { showAt: d.showAt } : {}), ...(d.setAt ? { setAt: d.setAt } : {}),
      active: d.active, ...(Array.isArray(d.studentCodes) ? { studentCodes: d.studentCodes.map(code), studentCount: d.studentCodes.length } : {}),
      ...(d.setByName ? { setByName: d.setByName } : {}),
    }));
    out.push({ ...base, schoolOk: true, students, records, tasks });
  }
  return { shares: out };
};

exports.shareTeacher = onCall(async (request) => {
  const tc = requireTeacher(request);
  const d = request.data || {};
  const fn = Object.prototype.hasOwnProperty.call(A, d.action) ? A[d.action] : null;
  if (!fn) throw new HttpsError("invalid-argument", "Unknown action.");
  return fn(tc, d);
});
exports.coteachShare = coteachShare;
exports.sameSchool = sameSchool;
exports.sharesForArchive = sharesForArchive;
exports.sharesClosedBy = sharesClosedBy;
exports.endSharesForClass = endSharesForClass;
exports.pid = pid;
exports.A = A;
