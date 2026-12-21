/**
 * Mills Maths Tools — Cloud Functions (Phase 3D): SECURE CODE EXCHANGE.
 *
 * NOT deployed from this repo automatically. Deploy manually:
 *   cd functions && npm install && firebase deploy --only functions
 *
 * Two callable functions validate a typed code SERVER-SIDE with the Admin SDK
 * (which bypasses Firestore rules) and mint a Firebase Auth CUSTOM TOKEN with
 * small role claims. The client signs in with that token; claim-based Firestore
 * rules (firestore.phase3d.claims.rules) then scope all reads/writes.
 *
 * The validation/claim/profile logic mirrors the pure module
 * src/cloud/codeExchange.js (kept in sync; that module is unit-tested headlessly).
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();
// Roll-over (2026-12-03): students keep one account for life. rollover.js holds the
// two new callables and the code resolver used by exchangeStudentCode below.
const rollover = require("./rollover");
const sharing = require("./sharing");
const rolloverCore = require("./rolloverCore");
const matchCore = require("./matchCore");

// EXACT same normalisation as the rest of the MMT ecosystem.
function normaliseCode(code) {
  return String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}
function fullName(d) {
  return d.name || [d.firstName, d.surname].filter(Boolean).join(" ") || "Student";
}

/**
 * exchangeStudentCode({ studentCode, pin? }) →
 *   { token, profile, claims }
 * Rejects missing / inactive students and bad PINs. Custom-token uid is
 * `student:<CODE>` with role claims.
 */
exports.exchangeStudentCode = onCall(async (request) => {
  const typed = normaliseCode(request.data && request.data.studentCode);
  if (!typed) throw new HttpsError("invalid-argument", "Enter your student code.");

  // Roll-over (2026-12-03): the code typed may be the account id (the first code on
  // their card), a reissued code (studentLogins), or the code of an account that was
  // merged into another. The claims always carry the ACCOUNT id, so results, the
  // avatar and Adventure progress stay in one place whichever code was used.
  const found = await rollover.resolveStudent(typed);
  if (!found.ok && found.reason === "replaced") throw new HttpsError("permission-denied", "This code has been replaced by a new one. Ask your teacher for your new code.");
  if (!found.ok) throw new HttpsError("not-found", "Student code not found.");
  const code = found.studentCode;
  const doc = { ...found.data, studentCode: code };

  if (doc.active === false) throw new HttpsError("permission-denied", "This student code is not active.");
  const requiredPin = doc.pin || doc.studentPin || doc.dashboardPin;
  if (requiredPin && String((request.data && request.data.pin) || "") !== String(requiredPin)) {
    throw new HttpsError("permission-denied", "Incorrect PIN. Check it with your teacher.");
  }

  const claims = {
    role: "student",
    studentCode: code,
    teacherCode: doc.teacherCode || "",
    className: doc.className || "",
    school: doc.school || "",
  };
  const token = await admin.auth().createCustomToken(`student:${code}`, claims);
  // Last sign-in (2026-12-03), so a teacher can see who hasn't signed in yet. Best
  // effort, as for teachers: a failed stamp must never stop a student signing in.
  try {
    await found.ref.update({
      lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      loginCount: admin.firestore.FieldValue.increment(1),
    });
  } catch (e) { /* best effort */ }
  const profile = {
    studentCode: code,
    loginCode: found.loginCode,     // the code on their current card (= studentCode unless reissued)
    firstName: doc.firstName || "",
    surname: doc.surname || "",
    name: fullName(doc),
    className: doc.className || "",
    teacherCode: doc.teacherCode || "",
    teacherName: doc.teacherName || doc.teacher || "",
    school: doc.school || "",
    // The student's saved explorer avatar (W3-B), if they've designed one. The
    // game applies this on sign-in so their character follows them across devices.
    avatar: sanitiseAvatar(doc.avatar),
  };
  return { token, profile, claims };
});

/**
 * Whitelist + type-clamp the customisable player avatar (W3-B). Only known keys
 * with the expected primitive types survive; anything else is dropped. Returns
 * null when there's nothing usable (so a brand-new student has no saved avatar).
 */
function sanitiseAvatar(a) {
  if (!a || typeof a !== "object") return null;
  const hex = (v, fb) => (typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : fb);
  const pick = (v, allowed, fb) => (allowed.includes(v) ? v : fb);
  const out = {
    color: hex(a.color, "#3a86ff"),
    skin: hex(a.skin, "#f1c27d"),
    hair: hex(a.hair, "#3b2a1a"),
    hairStyle: pick(a.hairStyle, ["none", "short", "long", "bun", "spiky"], "short"),
    hat: pick(a.hat, ["none", "cap", "beanie"], "none"),
    hatColour: hex(a.hatColour, "#e63946"),
    glasses: Boolean(a.glasses),
  };
  return out;
}

/**
 * setStudentAvatar({ avatar }) → { ok, avatar }
 *
 * Caller MUST be signed in as a student (role:"student" claim from
 * exchangeStudentCode). The avatar is written to the CALLER'S OWN
 * students/{code} doc (code taken from the verified claim, never client input),
 * so a student can only change their own character. Admin SDK write (bypasses
 * client-write rules); no typed answers or PII are stored — just cosmetic choices.
 */
exports.setStudentAvatar = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "student" || !auth.token.studentCode) {
    throw new HttpsError("permission-denied", "Sign in with your student code first.");
  }
  const code = normaliseCode(auth.token.studentCode);
  const avatar = sanitiseAvatar(request.data && request.data.avatar);
  if (!avatar) throw new HttpsError("invalid-argument", "No avatar to save.");
  await db.collection("students").doc(code).set(
    { avatar, avatarUpdatedAt: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true }
  );
  return { ok: true, avatar };
});

/**
 * exchangeTeacherCode({ teacherCode, pin? }) → { token, profile, claims }
 * Rejects missing / inactive teachers, and a wrong/missing PIN when the teacher doc has `teacherPin`. uid `teacher:<CODE>` with role claims.
 */
exports.exchangeTeacherCode = onCall(async (request) => {
  const code = normaliseCode(request.data && request.data.teacherCode);
  if (!code) throw new HttpsError("invalid-argument", "Enter your teacher code.");

  const snap = await db.collection("teachers").doc(code).get();
  if (!snap.exists) throw new HttpsError("not-found", "Teacher code not found.");
  const doc = { teacherCode: code, ...snap.data() };

  if (doc.active === false) throw new HttpsError("permission-denied", "This teacher code is not active.");

  // OPTIONAL teacher PIN (2026-11-24). Only a teacher doc that carries a
  // `teacherPin` field needs one; every other teacher signs in with the code
  // alone, exactly as before. Set/cleared in the Firebase Console only; it is
  // never returned to a client (safeTeacherProfile is a whitelist).
  const requiredPin = doc.teacherPin;
  if (requiredPin && String((request.data && request.data.pin) || "") !== String(requiredPin)) {
    throw new HttpsError("permission-denied", "This teacher code needs its PIN. Enter it and try again (check the PIN if you already did).");
  }

  const claims = { role: "teacher", teacherCode: code, school: doc.school || "" };
  const token = await admin.auth().createCustomToken(`teacher:${code}`, claims);
  const profile = safeTeacherProfile(doc);

  // Last sign-in, for the admin console's teacher list (2026-10-24). Best
  // effort: a failed stamp must never stop a teacher signing in.
  try {
    await snap.ref.update({
      lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      loginCount: admin.firestore.FieldValue.increment(1),
    });
  } catch (e) { /* best effort */ }

  return { token, profile, claims };
});

/**
 * createStudentForTeacher({ firstName, surname, className }) → safe student.
 *
 * Caller MUST be signed in as a teacher (role:"teacher" claim from
 * exchangeTeacherCode). The new student is stamped with the CALLER'S OWN
 * teacherCode (from the verified claim, never client input), so a teacher can
 * only create students in their own classes. Generates a unique student code and
 * writes server-side with the Admin SDK (bypasses Firestore client-write rules).
 * "Creating a class" = just supplying a new className.
 */
const STUDENT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no O/0/I/1/L

function randomStudentCode() {
  let c = "";
  for (let i = 0; i < 6; i++) c += STUDENT_CODE_ALPHABET[Math.floor(Math.random() * STUDENT_CODE_ALPHABET.length)];
  return c;
}

async function generateUniqueStudentCode() {
  for (let i = 0; i < 40; i++) {
    const code = randomStudentCode();
    // Free as an account id, a reissued code AND a class join code (2026-12-03).
    if (await rollover.codeFree(code)) return code;
  }
  throw new HttpsError("internal", "Could not generate a unique code. Please try again.");
}

exports.createStudentForTeacher = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  let teacherCode = normaliseCode(auth.token.teacherCode);
  const firstName = String((request.data && request.data.firstName) || "").trim();
  const surname = String((request.data && request.data.surname) || "").trim();
  let className = String((request.data && request.data.className) || "").trim().toUpperCase();
  // A CO-TEACHER (2026-12-03, sharing.js) adds to the shared class: the student is the class owner's.
  let via = null;
  if (request.data && request.data.shareId) { via = await sharing.coteachShare(teacherCode, request.data.shareId); teacherCode = via.ownerCode; className = via.className; }
  const name = [firstName, surname].filter(Boolean).join(" ");
  if (!name) throw new HttpsError("invalid-argument", "Enter the student's name.");
  if (!className) throw new HttpsError("invalid-argument", "Enter a class name.");

  // Stamp teacherName / school from the teacher's own record (best effort).
  let teacherName = "", school = "", schoolId = "", country = "";
  try {
    const t = await db.collection("teachers").doc(teacherCode).get();
    if (t.exists) { const d = t.data() || {}; teacherName = d.teacherName || ""; school = d.school || ""; schoolId = d.schoolId || ""; country = d.country || ""; }
  } catch (e) { /* best effort */ }
  // Match keys + year level (2026-12-21, claude/duplicate-students-design.md): stamped so a school's
  // students can be found by key, and so a new class year advances a student's level by itself.
  const sid = matchCore.schemeForCountry(country);
  const levelStamp = matchCore.levelFields(sid, request.data && request.data.yearLevel, request.data && request.data.schoolYear, Date.now());

  const studentCode = await generateUniqueStudentCode();
  await db.collection("students").doc(studentCode).set({
    studentCode, firstName, surname, name, className,
    teacherCode, teacherName, school,
    ...(schoolId ? { schoolId } : {}),
    ...matchCore.stampFields({ firstName, surname, school }),
    ...levelStamp,
    active: true,
    createdBy: via ? "co-teacher" : "teacher-portal",
    ...(via ? { addedByName: via.callerName } : {}),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  if (via) return { studentCode, loginCode: studentCode, firstName, surname, name, className, teacherName, school, active: true, ...levelStamp };   // never the owner's teacher code
  return { studentCode, firstName, surname, name, className, teacherCode, teacherName, school, active: true, ...levelStamp };
});

/**
 * createAdventureTask(payload) → safe assignment.
 *
 * Caller MUST be signed in as a teacher (role:"teacher" claim from
 * exchangeTeacherCode). The assignment is stamped with the CALLER'S OWN
 * teacherCode (from the verified claim, never client input), so a teacher can
 * only set tasks for their own classes. Writes the curriculum "mission" slice +
 * an npcId (who delivers it) + the target className to `adventureAssignments`,
 * server-side with the Admin SDK (bypasses client-write rules).
 *
 * Structural validation only here (types/ranges/npcId/className). Deep curriculum
 * validity (real stage/topic/skill ids) is enforced where the curriculum registry
 * lives: the portal builds the form from a manifest, and the game runs the
 * assignment through normaliseMission/validateMission on read.
 */
const ADVENTURE_NPCS = [
  "pip", "fern", "alby",
  "pearce", "mahoney", "ewings", "kellahan", "dawson", "heywood", "morgan", "bacon", "brookes",
];

// Fraction Farm challenge ids (mirror src/data/farm/farmRecords.js keys). A farm
// task carries location:"farm" + one of these instead of an NPC + topic.
const FARM_CHALLENGE_IDS = ["fence", "roundup", "order", "crate", "milk", "weigh", "trade", "veggie", "plank", "shop"];

// Badges a teacher task may award on completion ("get to the end" → trophy).
// Must match the game's badge catalogue (src/data/badges.js). Anything else is
// dropped to null so a task can never inject an unknown badge id.
const ADVENTURE_BADGE_IDS = ["fraction-explorer", "integer-adventurer", "algebra-apprentice", "stage4-quest-champion"];
function cleanBadge(v) {
  const s = String(v || "").trim();
  return ADVENTURE_BADGE_IDS.includes(s) ? s : null;
}

function strArray(v) {
  if (!Array.isArray(v)) return [];
  return v.map((x) => String(x || "").trim()).filter(Boolean);
}
function clampInt(v, lo, hi, dflt) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return dflt;
  return Math.min(hi, Math.max(lo, n));
}

// Build + persist a Fraction Farm challenge assignment (no NPC/topic). The game
// reads location:"farm" + challengeId, shows the objective, and writes a cloud
// completion tagged with this doc id when the student finishes the set.
async function createFarmTask(teacherCode, d) {
  const challengeId = String(d.challengeId || "").trim().toLowerCase();
  if (!FARM_CHALLENGE_IDS.includes(challengeId)) {
    throw new HttpsError("invalid-argument", "Choose a farm challenge.");
  }
  const className = String(d.className || "").trim().toUpperCase();
  if (!className) throw new HttpsError("invalid-argument", "Choose a class.");
  const dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null;
  const ref = db.collection("adventureAssignments").doc();
  const now = Date.now();
  const assignment = {
    assignmentId: ref.id,
    location: "farm",
    challengeId,
    npcId: `farm-${challengeId}-sign`,
    title: String(d.title || "").trim() || "Farm challenge task",
    description: String(d.description || "").trim(),
    stages: [], selectedTopics: [], selectedSkills: [],
    difficultyRange: { min: 1, max: 5 }, adaptiveOn: true, requiredQuestions: 15,
    completionCriteria: { type: "answered", count: 15 }, passThreshold: 0,
    rewardXP: clampInt(d.rewardXP, 0, 1000, 50), rewardCoins: clampInt(d.rewardCoins, 0, 1000, 30),
    rewardBadge: cleanBadge(d.rewardBadge),
    teacherCode, className,
    createdBy: "teacher-portal",
    createdAtServer: admin.firestore.FieldValue.serverTimestamp(),
    assignedAt: now, dueAt, active: true,
  };
  await ref.set(assignment);
  return { ...assignment, createdAtServer: now };
}

exports.createAdventureTask = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};

  // Fraction Farm challenge task takes a different (NPC-free) shape.
  if (String(d.location || "").trim().toLowerCase() === "farm") {
    return await createFarmTask(teacherCode, d);
  }

  const npcId = String(d.npcId || "").trim().toLowerCase();
  if (!ADVENTURE_NPCS.includes(npcId)) {
    throw new HttpsError("invalid-argument", "Choose a character (Pip, Fern or Alby).");
  }
  const className = String(d.className || "").trim().toUpperCase();
  if (!className) throw new HttpsError("invalid-argument", "Choose a class.");

  const stages = strArray(d.stages);
  if (stages.length === 0) throw new HttpsError("invalid-argument", "Choose at least one stage.");
  const selectedTopics = strArray(d.selectedTopics);
  if (selectedTopics.length === 0) throw new HttpsError("invalid-argument", "Choose at least one topic.");
  const selectedSkills = strArray(d.selectedSkills); // empty = all skills of topics

  const min = clampInt(d.difficultyRange && d.difficultyRange.min, 1, 5, 1);
  const max = Math.max(min, clampInt(d.difficultyRange && d.difficultyRange.max, 1, 5, 5));
  const requiredQuestions = clampInt(d.requiredQuestions, 1, 50, 10);
  const ccType = (d.completionCriteria && d.completionCriteria.type) === "correct" ? "correct" : "answered";
  const ccCount = clampInt(d.completionCriteria && d.completionCriteria.count, 1, 50, requiredQuestions);
  const ptRaw = typeof d.passThreshold === "number" ? d.passThreshold : 0.6;
  const passThreshold = Math.min(1, Math.max(0, ptRaw));

  const dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null;

  const ref = db.collection("adventureAssignments").doc();
  const now = Date.now();
  const assignment = {
    assignmentId: ref.id,
    npcId,
    title: String(d.title || "").trim() || "Teacher task",
    description: String(d.description || "").trim(),
    stages,
    selectedTopics,
    selectedSkills,
    difficultyRange: { min, max },
    adaptiveOn: d.adaptiveOn !== false,
    requiredQuestions,
    completionCriteria: { type: ccType, count: ccCount },
    passThreshold,
    rewardXP: clampInt(d.rewardXP, 0, 1000, 50),
    rewardCoins: clampInt(d.rewardCoins, 0, 1000, 30),
    rewardBadge: cleanBadge(d.rewardBadge),
    teacherNotes: String(d.teacherNotes || "").trim(),
    // --- scoping / lifecycle (server-stamped) ---
    location: "island",
    teacherCode,
    className,
    createdBy: "teacher-portal",
    createdAtServer: admin.firestore.FieldValue.serverTimestamp(),
    assignedAt: now,
    dueAt,
    active: true,
  };
  await ref.set(assignment);
  // Return a JSON-safe copy (serverTimestamp isn't serialisable).
  return { ...assignment, createdAtServer: now };
});

/**
 * updateAdventureTask({ assignmentId, ...fields }) → safe assignment.
 *
 * Teacher-only. Edits a task the caller owns (verified by teacherCode claim vs
 * the stored doc) instead of remove-and-recreate. Re-validates the same fields
 * as createAdventureTask. teacherCode/createdAt/active/assignmentId are NOT
 * changed here (use setAdventureTaskActive to enable/disable).
 */
exports.updateAdventureTask = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  const assignmentId = String(d.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "Missing assignmentId.");

  const ref = db.collection("adventureAssignments").doc(assignmentId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Task not found.");
  if (normaliseCode((snap.data() || {}).teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own tasks.");
  }

  // Farm task edit (challenge + class + due only — no NPC/topic).
  if (String(d.location || "").trim().toLowerCase() === "farm"
      || String((snap.data() || {}).location || "") === "farm") {
    const challengeId = String(d.challengeId || "").trim().toLowerCase();
    if (!FARM_CHALLENGE_IDS.includes(challengeId)) throw new HttpsError("invalid-argument", "Choose a farm challenge.");
    const className = String(d.className || "").trim().toUpperCase();
    if (!className) throw new HttpsError("invalid-argument", "Choose a class.");
    const dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null;
    await ref.update({
      location: "farm", challengeId, npcId: `farm-${challengeId}-sign`,
      className, dueAt, rewardBadge: cleanBadge(d.rewardBadge),
      title: String(d.title || "").trim() || "Farm challenge task",
      description: String(d.description || "").trim(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const after = (await ref.get()).data() || {};
    return { ...after, assignmentId, createdAtServer: undefined };
  }

  const npcId = String(d.npcId || "").trim().toLowerCase();
  if (!ADVENTURE_NPCS.includes(npcId)) throw new HttpsError("invalid-argument", "Choose a character (Pip, Fern or Alby).");
  const className = String(d.className || "").trim().toUpperCase();
  if (!className) throw new HttpsError("invalid-argument", "Choose a class.");
  const stages = strArray(d.stages);
  if (stages.length === 0) throw new HttpsError("invalid-argument", "Choose at least one stage.");
  const selectedTopics = strArray(d.selectedTopics);
  if (selectedTopics.length === 0) throw new HttpsError("invalid-argument", "Choose at least one topic.");
  const selectedSkills = strArray(d.selectedSkills);
  const min = clampInt(d.difficultyRange && d.difficultyRange.min, 1, 5, 1);
  const max = Math.max(min, clampInt(d.difficultyRange && d.difficultyRange.max, 1, 5, 5));
  const requiredQuestions = clampInt(d.requiredQuestions, 1, 50, 10);
  const dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null;

  const patch = {
    npcId, className, stages, selectedTopics, selectedSkills,
    difficultyRange: { min, max },
    adaptiveOn: d.adaptiveOn !== false,
    requiredQuestions,
    rewardBadge: cleanBadge(d.rewardBadge),
    title: String(d.title || "").trim() || "Teacher task",
    description: String(d.description || "").trim(),
    dueAt,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  await ref.update(patch);
  const after = (await ref.get()).data() || {};
  return { ...after, assignmentId, createdAtServer: undefined };
});

/**
 * setAdventureTaskActive({ assignmentId, active }) → { assignmentId, active }.
 *
 * Teacher-only. Enables/disables (soft-removes) a task the caller owns. Verifies
 * the assignment's teacherCode matches the CALLER'S OWN claim before updating, so
 * a teacher can only change their own tasks. Soft, not destructive: the doc is
 * preserved (active:false) so past attempts still resolve the task. Students only
 * ever read active==true tasks, so deactivating removes it for them immediately.
 */
exports.setAdventureTaskActive = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  const assignmentId = String(d.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "Missing assignmentId.");
  const active = d.active === true; // default false (remove) unless explicitly true

  const ref = db.collection("adventureAssignments").doc(assignmentId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Task not found.");
  if (normaliseCode((snap.data() || {}).teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own tasks.");
  }
  await ref.update({ active, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  return { assignmentId, active };
});

/**
 * createClass({ name }) → { classId, name, teacherCode, active, existed }.
 *
 * Teacher-only. Persists a class as a first-class object so it survives reload
 * and fills the pickers even before it has any students. Doc id is deterministic
 * (`<TEACHERCODE>__<NAME>`) so re-adding the same class is idempotent; a
 * previously soft-removed class is reactivated. Stamped with the CALLER'S OWN
 * teacherCode (from the verified claim, never client input). Admin-SDK write
 * (bypasses client-write rules). Students are untouched.
 */
exports.createClass = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const name = String((request.data && request.data.name) || "").trim().toUpperCase();
  if (!name) throw new HttpsError("invalid-argument", "Enter a class name.");
  if (name.length > 40) throw new HttpsError("invalid-argument", "That class name is too long.");

  const classId = `${teacherCode}__${name}`;
  const ref = db.collection("classes").doc(classId);
  const existing = await ref.get();
  const wasActive = existing.exists && (existing.data() || {}).active !== false;
  // Classes carry a school year (2026-12-03, roll-over): given, else the one they
  // already had, else this year in Sydney.
  const ex = existing.exists ? existing.data() || {} : {};
  const year = (request.data && request.data.year != null) ? rolloverCore.cleanYear(request.data.year) : rolloverCore.classYear(ex);
  await ref.set({
    classId, name, teacherCode, year,
    active: true,
    createdBy: "teacher-portal",
    createdAt: existing.exists ? (existing.data() || {}).createdAt || admin.firestore.FieldValue.serverTimestamp()
                               : admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  return { classId, name, teacherCode, year, active: true, existed: wasActive };
});

/**
 * setClassActive({ classId | name, active }) → { classId, active }.
 *
 * Teacher-only. Soft-removes (active:false) a class the caller owns so it stops
 * appearing in the pickers. Verifies the class's teacherCode matches the CALLER'S
 * OWN claim before updating. Does NOT delete or move students in that class —
 * their records are preserved (a class with students still surfaces via the
 * roster union in the portal, so you can only fully clear an EMPTY class).
 */
exports.setClassActive = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  let classId = String(d.classId || "").trim();
  if (!classId) {
    const name = String(d.name || "").trim().toUpperCase();
    if (!name) throw new HttpsError("invalid-argument", "Missing class.");
    classId = `${teacherCode}__${name}`;
  }
  const active = d.active === true; // default false (remove) unless explicitly true

  const ref = db.collection("classes").doc(classId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Class not found.");
  if (normaliseCode((snap.data() || {}).teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own classes.");
  }
  await ref.update({ active, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  if (!active) await sharing.endSharesForClass(teacherCode, String((snap.data() || {}).name || classId.split("__").slice(1).join("__")).toUpperCase(), "class removed");
  return { classId, active };
});

/**
 * createDashboardTask({ className, quizzes:[{toolId,title,launchUrl?}], dueAt }) →
 *   { created:[assignment...] }.
 *
 * Teacher-only. Assigns one or more online quizzes to a class as "dashboard
 * tasks". Writes ONE doc per quiz to `dashboardAssignments` (so completion is
 * tracked per quiz and each shows as its own to-do), stamped with the CALLER'S
 * OWN teacherCode. Admin-SDK batch write (bypasses client-write rules). The
 * student portal reads active tasks for its class and shows the pop-up.
 */
exports.createDashboardTask = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  let teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  let className = String(d.className || "").trim().toUpperCase();
  // A CO-TEACHER (2026-12-03, sharing.js) sets tasks for the shared class, as its owner: the class's students read
  // tasks by their own teacher's code. Stamped with the co-teacher's NAME only (the owner reads these docs).
  let via = null;
  if (d.shareId) { via = await sharing.coteachShare(teacherCode, d.shareId); teacherCode = via.ownerCode; className = via.className; }
  if (!className) throw new HttpsError("invalid-argument", "Choose a class.");
  const quizzes = Array.isArray(d.quizzes) ? d.quizzes : [];
  if (!quizzes.length) throw new HttpsError("invalid-argument", "Choose at least one quiz.");
  const dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null;
  // SCHEDULED (2026-12-03): `showAt` = when students first see it. A time more than a minute away makes a
  // scheduled task: it is stored active:"later" (a group task stays "some"), so the class's own query
  // (active == true) and the student read rule never return it; rolloverStudent({action:"myTasks"}) hands it to
  // the class's students from showAt on. assignedAt = showAt, so only attempts made after it appears count.
  const now0 = Date.now();
  let showAt = Number.isFinite(Number(d.showAt)) && Number(d.showAt) > now0 + 60000 ? Math.round(Number(d.showAt)) : null;
  if (showAt && showAt > now0 + 400 * 86400000) throw new HttpsError("invalid-argument", "Choose a day within the next year for students to see it.");
  if (showAt && dueAt && dueAt < showAt) throw new HttpsError("invalid-argument", "The due date is before students would see the task.");

  // SOME STUDENTS ONLY (2026-12-03): with `studentCodes` the task goes to those students
  // alone (a group, or one student: a different quiz or level for differentiation).
  // Only the caller's own students are kept. Such a task is stored with active:"some"
  // (not true), so the class's own query (active == true) and the student read rule never
  // return it — classmates can't see it or the codes in it. Each student fetches their
  // own with rolloverStudent({ action:"myTasks" }), which reads it server-side.
  let studentCodes = null;
  if (Array.isArray(d.studentCodes) && d.studentCodes.length) {
    const codes = [...new Set(d.studentCodes.map(normaliseCode).filter(Boolean))].slice(0, 300);
    const snaps = codes.length ? await db.getAll(...codes.map((c) => db.collection("students").doc(c))) : [];
    studentCodes = snaps.filter((x) => x.exists && normaliseCode((x.data() || {}).teacherCode) === teacherCode && !(x.data() || {}).mergedInto && (!via || String((x.data() || {}).className || "").toUpperCase() === className))
      .map((x) => x.id).sort();
    if (!studentCodes.length) throw new HttpsError("invalid-argument", "None of those students are in your classes.");
  }

  const batch = db.batch();
  const created = [];
  const now = Date.now();
  const seen = new Set();
  for (const q of quizzes.slice(0, 50)) {
    const toolId = String((q && q.toolId) || "").trim().slice(0, 80);
    if (!toolId || seen.has(toolId)) continue;
    seen.add(toolId);
    const title = String((q && q.title) || "").trim().slice(0, 160) || toolId;
    const launchUrl = String((q && q.launchUrl) || "").trim().slice(0, 300);
    const ref = db.collection("dashboardAssignments").doc();
    const assignment = {
      assignmentId: ref.id,
      teacherCode, className,
      toolId, title, launchUrl,
      dueAt, assignedAt: showAt || now,
      ...(showAt ? { showAt, setAt: now } : {}),
      createdBy: via ? "co-teacher" : "teacher-portal",
      ...(via ? { setByName: via.callerName, setVia: via.id } : {}),
      createdAtServer: admin.firestore.FieldValue.serverTimestamp(),
      active: studentCodes ? "some" : showAt ? "later" : true,
      ...(studentCodes ? { studentCodes, studentCount: studentCodes.length } : {}),
    };
    batch.set(ref, assignment);
    const back = { ...assignment, createdAtServer: now };
    if (via) delete back.teacherCode;   // never the owner's teacher code to the co-teacher
    created.push(back);
  }
  if (!created.length) throw new HttpsError("invalid-argument", "No valid quizzes to assign.");
  await batch.commit();
  return { created };
});

/**
 * updateDashboardTask({ assignmentId, dueAt }) → { assignmentId, dueAt }.
 * Teacher-only. Changes the due date on a dashboard task the caller owns
 * (verified by teacherCode claim vs the stored doc).
 */
exports.updateDashboardTask = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  const assignmentId = String(d.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "Missing assignmentId.");
  const ref = db.collection("dashboardAssignments").doc(assignmentId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Task not found.");
  const cur = snap.data() || {};
  if (d.shareId) { const via = await sharing.coteachShare(teacherCode, d.shareId); if (normaliseCode(cur.teacherCode) !== via.ownerCode || String(cur.className || "").toUpperCase() !== via.className) throw new HttpsError("permission-denied", "That task isn't for the class shared with you."); }
  else if (normaliseCode(cur.teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own tasks.");
  }
  const patch = { updatedAt: admin.firestore.FieldValue.serverTimestamp() };
  const now = Date.now();
  let dueAt = cur.dueAt || null;
  if ("dueAt" in d) { dueAt = Number.isFinite(Number(d.dueAt)) && Number(d.dueAt) > 0 ? Math.round(Number(d.dueAt)) : null; patch.dueAt = dueAt; }
  let showAt = cur.showAt && cur.showAt > now ? cur.showAt : null;
  // When students see it can change only while they can't see it yet (2026-12-03). A time in the past (or none)
  // shows it now.
  if ("showAt" in d) {
    if (!(cur.showAt && cur.showAt > now)) throw new HttpsError("failed-precondition", "Students can already see this task.");
    const v = Number(d.showAt);
    showAt = Number.isFinite(v) && v > now + 60000 ? Math.round(v) : null;
    if (showAt && showAt > now + 400 * 86400000) throw new HttpsError("invalid-argument", "Choose a day within the next year for students to see it.");
    const group = Array.isArray(cur.studentCodes) && cur.studentCodes.length;
    Object.assign(patch, { showAt: showAt || now, assignedAt: showAt || now });
    if (cur.active !== false) patch.active = group ? "some" : showAt ? "later" : true;
  }
  if (showAt && dueAt && dueAt < showAt) throw new HttpsError("invalid-argument", "The due date is before students would see the task.");
  await ref.update(patch);
  return { assignmentId, dueAt, showAt: patch.showAt || cur.showAt || null, active: patch.active != null ? patch.active : cur.active };
});

/**
 * setDashboardTaskActive({ assignmentId, active }) → { assignmentId, active }.
 * Teacher-only. Soft-removes (active:false) a dashboard task the caller owns.
 * Verified by teacherCode claim vs the stored doc. Students only read active
 * tasks, so deactivating removes it from their pop-up immediately.
 */
exports.setDashboardTaskActive = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const teacherCode = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  const assignmentId = String(d.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "Missing assignmentId.");
  const active = d.active === true;

  const ref = db.collection("dashboardAssignments").doc(assignmentId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Task not found.");
  if (d.shareId) { const via = await sharing.coteachShare(teacherCode, d.shareId); const t0 = snap.data() || {}; if (normaliseCode(t0.teacherCode) !== via.ownerCode || String(t0.className || "").toUpperCase() !== via.className) throw new HttpsError("permission-denied", "That task isn't for the class shared with you."); }
  else if (normaliseCode((snap.data() || {}).teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own tasks.");
  }
  // A task for some students stays "some" when turned back on (never true: that would show it to the class),
  // and a scheduled one goes back to "later" until its time.
  const cur = snap.data() || {};
  const on = !active ? false : Array.isArray(cur.studentCodes) && cur.studentCodes.length ? "some" : cur.showAt && cur.showAt > Date.now() ? "later" : true;
  await ref.update({ active: on, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  return { assignmentId, active: on };
});

/* =========================================================================
 * TEACHERS MANAGE THEIR OWN STUDENTS (2026-10-28)
 *
 * Both functions take the teacher from the VERIFIED claim and only touch a
 * student whose stored teacherCode is that teacher's — never client input.
 * Nothing is ever deleted: "remove" ARCHIVES (active:false), which makes
 * exchangeStudentCode refuse the code and drops the student from the teacher's
 * lists, while every past result (achievements are create-only) is kept.
 * "restore" undoes it. The student code (= doc id) never changes, so results
 * stay attached. No rules change: these are Admin SDK writes.
 * ======================================================================= */
const STUDENT_NAME_MAX = 60;
const CLASS_NAME_MAX = 40;
const MANAGE_STUDENTS_MAX = 300;

function requireTeacher(request) {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  return normaliseCode(auth.token.teacherCode);
}
function cleanPersonName(v) {
  return String(v || "").replace(/\s+/g, " ").trim().slice(0, STUDENT_NAME_MAX);
}
function cleanClassName(v) {
  const s = String(v || "").replace(/\s+/g, " ").trim().toUpperCase();
  if (!s) throw new HttpsError("invalid-argument", "Choose a class.");
  if (s.length > CLASS_NAME_MAX) throw new HttpsError("invalid-argument", "That class name is too long.");
  return s;
}
// Make sure a class a student is moved into exists as a saved class (as
// createClass would), so it stays in the teacher's lists.
async function ensureClass(teacherCode, name) {
  const classId = `${teacherCode}__${name}`;
  const ref = db.collection("classes").doc(classId);
  const snap = await ref.get();
  if (snap.exists && (snap.data() || {}).active !== false) return classId;
  await ref.set({
    classId, name, teacherCode, active: true, createdBy: "teacher-portal",
    createdAt: snap.exists ? (snap.data() || {}).createdAt || admin.firestore.FieldValue.serverTimestamp()
                           : admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  return classId;
}

/**
 * updateStudentForTeacher({ studentCode, firstName, surname, className })
 *   → { studentCode, firstName, surname, name, className, active }
 * Teacher-only. Edits the name and/or class of one of the CALLER'S students.
 */
exports.updateStudentForTeacher = onCall(async (request) => {
  const teacherCode = requireTeacher(request);
  const d = request.data || {};
  const studentCode = normaliseCode(d.studentCode);
  if (!studentCode) throw new HttpsError("invalid-argument", "Missing student.");
  const ref = db.collection("students").doc(studentCode);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Student not found.");
  const cur = snap.data() || {};
  if (normaliseCode(cur.teacherCode) !== teacherCode) {
    throw new HttpsError("permission-denied", "You can only change your own students.");
  }
  const firstName = cleanPersonName(d.firstName);
  const surname = cleanPersonName(d.surname);
  const name = [firstName, surname].filter(Boolean).join(" ");
  if (!firstName) throw new HttpsError("invalid-argument", "Enter the student's first name.");
  const className = cleanClassName(d.className);
  // Year level (optional): setting it re-bases the student's level on the school year given.
  let levelPatch = {};
  if (d.yearLevel !== undefined && d.yearLevel !== null && d.yearLevel !== "") {
    let country = "";
    try { const t = await db.collection("teachers").doc(teacherCode).get(); country = t.exists ? (t.data() || {}).country || "" : ""; } catch (e) { /* best effort */ }
    levelPatch = matchCore.levelFields(matchCore.schemeForCountry(country), d.yearLevel, d.schoolYear, Date.now());
  }
  await ref.update({
    firstName, surname, name, className,
    ...matchCore.stampFields({ firstName, surname, school: cur.school }),
    ...levelPatch,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: "teacher",
  });
  if (className !== String(cur.className || "").toUpperCase()) {
    try { await ensureClass(teacherCode, className); } catch (e) { /* best effort */ }
  }
  return { studentCode, firstName, surname, name, className, active: cur.active !== false };
});

/**
 * manageStudentsForTeacher({ studentCodes:[...], action, className? })
 *   action "archive" | "restore" | "move" (move needs className)
 *   → { action, updated:[codes], skipped:[codes], className? }
 * Teacher-only, up to MANAGE_STUDENTS_MAX at once. Codes that are missing or
 * belong to another teacher are SKIPPED (reported), never touched.
 */
exports.manageStudentsForTeacher = onCall(async (request) => {
  const teacherCode = requireTeacher(request);
  const d = request.data || {};
  const action = String(d.action || "");
  if (!["archive", "restore", "move"].includes(action)) throw new HttpsError("invalid-argument", "Unknown action.");
  const codes = [...new Set((Array.isArray(d.studentCodes) ? d.studentCodes : []).map(normaliseCode).filter(Boolean))];
  if (!codes.length) throw new HttpsError("invalid-argument", "Choose at least one student.");
  if (codes.length > MANAGE_STUDENTS_MAX) throw new HttpsError("invalid-argument", `Up to ${MANAGE_STUDENTS_MAX} students at a time.`);
  const className = action === "move" ? cleanClassName(d.className) : null;

  const refs = codes.map((c) => db.collection("students").doc(c));
  const snaps = await db.getAll(...refs);
  const updated = [], skipped = [];
  const now = admin.firestore.FieldValue.serverTimestamp();
  let batch = db.batch(), n = 0;
  const flushes = [];
  snaps.forEach((s, i) => {
    if (!s.exists || normaliseCode((s.data() || {}).teacherCode) !== teacherCode) { skipped.push(codes[i]); return; }
    let patch;
    if (action === "archive") patch = { active: false, archivedAt: now, archivedBy: "teacher", updatedAt: now };
    else if (action === "restore") patch = { active: true, archivedAt: admin.firestore.FieldValue.delete(), archivedBy: admin.firestore.FieldValue.delete(), restoredAt: now, updatedAt: now };
    else patch = { className, updatedAt: now, updatedBy: "teacher" };
    batch.update(refs[i], patch); updated.push(codes[i]); n++;
    if (n === 450) { flushes.push(batch.commit()); batch = db.batch(); n = 0; }
  });
  if (n) flushes.push(batch.commit());
  await Promise.all(flushes);
  if (action === "move" && updated.length) { try { await ensureClass(teacherCode, className); } catch (e) { /* best effort */ } }
  return { action, updated, skipped, ...(className ? { className } : {}) };
});

/* =========================================================================
 * TEACHER PROFILES + ADMIN EMAIL (2026-10-24)
 * ======================================================================= */
const { defineSecret } = require("firebase-functions/params");

// Resend API key, held in Secret Manager — never in code or the browser.
//   firebase functions:secrets:set RESEND_API_KEY
const RESEND_API_KEY = defineSecret("RESEND_API_KEY");

// MUST match isAdmin() in firestore.golive.claims.rules.
const ADMIN_UIDS = ["FQjmfFBvYrYPHljdX5pHfaYcdG82"];

// Who the emails come from (the domain must be verified in Resend) and where
// replies go. Change these two lines to change the sender or the reply inbox.
const MAIL_FROM = "Jeff Mills · Mills Maths Tools <hello@millsmathstools.au>";
const MAIL_REPLY_TO = "jeff.mills2@det.nsw.edu.au";
const SITE_URL = "https://millsmathstools.au";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function cleanEmail(v, required) {
  const s = String(v || "").trim().toLowerCase();
  if (!s) {
    if (required) throw new HttpsError("invalid-argument", "Enter your email address.");
    return "";
  }
  if (s.length > 254 || !EMAIL_RE.test(s)) throw new HttpsError("invalid-argument", "That email address doesn't look right.");
  return s;
}
function cleanText(v, max) { return String(v || "").replace(/\s+/g, " ").trim().slice(0, max); }

// School location (2026-10-24). Keep in step with portal/shared/location.js.
const AU_STATE_CODES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"];
const AU_STATE_NAMES = {
  "NEW SOUTH WALES": "NSW", "VICTORIA": "VIC", "QUEENSLAND": "QLD", "SOUTH AUSTRALIA": "SA",
  "WESTERN AUSTRALIA": "WA", "TASMANIA": "TAS", "AUSTRALIAN CAPITAL TERRITORY": "ACT", "NORTHERN TERRITORY": "NT",
};
/** { suburb, state, country } tidied; with `required`, suburb + country (+ state in Australia) must be there. */
function cleanLocation(d, required) {
  d = d || {};
  const suburb = cleanText(d.suburb, 80);
  let country = cleanText(d.country, 60);
  let state = cleanText(d.state, 60);
  if (/^(au|aus|australia)$/i.test(country)) country = "Australia";
  if (country === "Australia") {
    const up = state.toUpperCase().replace(/\./g, "");
    if (AU_STATE_CODES.includes(up)) state = up;
    else if (AU_STATE_NAMES[up]) state = AU_STATE_NAMES[up];
  }
  if (required) {
    if (!suburb) throw new HttpsError("invalid-argument", "Enter your school's suburb or town.");
    if (!country) throw new HttpsError("invalid-argument", "Choose your country.");
    if (country === "Australia" && !AU_STATE_CODES.includes(state)) throw new HttpsError("invalid-argument", "Choose your state or territory.");
  }
  return { suburb, state, country };
}
/**
 * What the school picker adds (2026-10-24): the official school's id/sector/
 * type/postcode when one was picked, and map coordinates (school, suburb
 * centre or country centre). All optional; anything malformed is dropped.
 */
const SECTORS = ["Government", "Catholic", "Independent"];
const LOC_SOURCES = ["school", "suburb", "country", "manual"];
function cleanSchoolMeta(d) {
  d = d || {};
  const schoolId = String(d.schoolId || "").trim().replace(/[^A-Za-z0-9-]/g, "").slice(0, 24);
  const sector = SECTORS.includes(d.sector) ? d.sector : "";
  const schoolType = cleanText(d.schoolType, 30);
  const postcode = String(d.postcode || "").trim().replace(/[^A-Za-z0-9 -]/g, "").slice(0, 10);
  const lat = Number(d.lat), lng = Number(d.lng);
  const ok = d.lat !== null && d.lat !== undefined && d.lat !== "" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const locSource = ok && LOC_SOURCES.includes(d.locSource) ? d.locSource : (ok ? "manual" : "");
  return { schoolId, sector, schoolType, postcode, lat: ok ? Math.round(lat * 1e5) / 1e5 : null, lng: ok ? Math.round(lng * 1e5) / 1e5 : null, locSource };
}
function formatLocation(o) {
  const parts = [o.suburb, o.state].filter(Boolean);
  if (o.country && o.country !== "Australia") parts.push(o.country);
  return parts.join(", ");
}

/** The profile the Teacher Platform is allowed to see about its own teacher. */
function safeTeacherProfile(doc) {
  return {
    teacherCode: doc.teacherCode,
    teacherName: doc.teacherName || "",
    school: doc.school || "",
    email: doc.email || "",
    position: doc.position || "",
    suburb: doc.suburb || "",
    state: doc.state || "",
    country: doc.country || "",
    schoolId: doc.schoolId || "",
    sector: doc.sector || "",
    schoolType: doc.schoolType || "",
    postcode: doc.postcode || "",
    lat: typeof doc.lat === "number" ? doc.lat : null,
    lng: typeof doc.lng === "number" ? doc.lng : null,
    locSource: doc.locSource || "",
    emailUpdates: doc.emailUpdates !== false,
    active: doc.active !== false,
  };
}

/**
 * updateMyTeacherProfile({ teacherName, email, school, position, emailUpdates })
 *   → { profile, studentsUpdated }
 *
 * Teacher-only. Writes the CALLER'S OWN teachers/{code} doc (code from the
 * verified claim, never client input) — identity stays server-written. If the
 * name or school changed, the copies stamped on that teacher's students are
 * updated too, so the student portal and the admin console agree.
 */
exports.updateMyTeacherProfile = onCall(async (request) => {
  const auth = request.auth;
  if (!auth || auth.token.role !== "teacher" || !auth.token.teacherCode) {
    throw new HttpsError("permission-denied", "Sign in with your teacher code first.");
  }
  const code = normaliseCode(auth.token.teacherCode);
  const d = request.data || {};
  const teacherName = cleanText(d.teacherName, 80);
  if (!teacherName) throw new HttpsError("invalid-argument", "Enter your name.");
  const email = cleanEmail(d.email, true);
  const school = cleanText(d.school, 120);
  const position = cleanText(d.position, 80);
  const emailUpdates = d.emailUpdates !== false;
  const loc = cleanLocation(d, true);
  if (!school) throw new HttpsError("invalid-argument", "Choose your school.");
  const meta = cleanSchoolMeta(d);

  const ref = db.collection("teachers").doc(code);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "Teacher account not found.");
  const before = snap.data() || {};
  if (before.active === false) throw new HttpsError("permission-denied", "This teacher code is not active.");

  const fields = {
    teacherName, email, school, position, emailUpdates, ...loc, ...meta,
    profileUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
    profileUpdatedBy: "teacher",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  await ref.update(fields);

  let studentsUpdated = 0;
  if ((before.teacherName || "") !== teacherName || (before.school || "") !== school) {
    const sSnap = await db.collection("students").where("teacherCode", "==", code).get();
    const docs = sSnap.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = db.batch();
      docs.slice(i, i + 400).forEach((s) => batch.update(s.ref, {
        teacherName, teacher: teacherName, school, schoolKey: rolloverCore.schoolKey(school),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }));
      await batch.commit();
    }
    studentsUpdated = docs.length;
  }
  return { profile: safeTeacherProfile({ ...before, ...fields, teacherCode: code }), studentsUpdated };
});

// ---- email building -------------------------------------------------------
function escHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/** Plain text → simple HTML: paragraphs, line breaks, **bold**, bare links. */
function textToHtml(text) {
  return String(text).replace(/\r\n/g, "\n").trim().split(/\n{2,}/).map((p) => {
    let h = escHtml(p);
    h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" style="color:#1d4ed8">$1</a>');
    h = h.replace(/\n/g, "<br>");
    return `<p style="margin:0 0 14px;line-height:1.6">${h}</p>`;
  }).join("");
}
function firstNameOf(name) { return String(name || "").trim().split(/\s+/)[0] || "there"; }
/** {firstName} {name} {code} {school} — the tokens the admin compose screen offers. */
function personalise(text, t) {
  const map = {
    firstname: firstNameOf(t.teacherName),
    name: t.teacherName || "there",
    code: t.teacherCode || "",
    school: t.school || "your school",
  };
  return String(text).replace(/\{(firstName|name|code|school)\}/gi, (m, k) => map[k.toLowerCase()]);
}
function footerText(kind) {
  if (kind === "admin") return "Sent by Mills Maths Tools to the site admin. Reply to answer the person who made the request.";
  if (kind === "request") return "You're receiving this because a teacher account was requested for this address on Mills Maths Tools (millsmathstools.au). Reply to this email to reach Jeff Mills.";
  const base = "You're receiving this because you have a teacher account on Mills Maths Tools (millsmathstools.au). Reply to this email to reach Jeff Mills.";
  return kind === "update"
    ? base + " To stop update emails, sign in to the Teacher Platform, open Profile and untick “Email me about updates”."
    : base;
}
function wrapHtml(bodyHtml, kind) {
  return `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden">
<tr><td style="background:#1d4ed8;padding:18px 24px;color:#ffffff;font-weight:800;font-size:18px;letter-spacing:.2px">Mills Maths Tools</td></tr>
<tr><td style="padding:24px 24px 10px;font-size:15px">${bodyHtml}</td></tr>
<tr><td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;line-height:1.5">${escHtml(footerText(kind))}</td></tr>
</table></td></tr></table></body></html>`;
}

const TEMPLATES = {
  welcome: {
    kind: "account",
    subject: "Your Mills Maths Tools teacher code",
    message: [
      "Hi {firstName},",
      "Welcome to Mills Maths Tools! Your teacher account is ready.",
      "Your teacher code is: **{code}**",
      `To sign in, go to ${SITE_URL}/portal/teacher/ and enter your code. From there you can add your classes and students, set quiz and Adventure tasks, and follow your students' results.`,
      "Please keep your code private — it is the key to your account. Once you're signed in, open Profile (top right) to check your details.",
      "If you need a hand with anything, just reply to this email.",
      "Jeff Mills\nMills Maths Tools",
    ].join("\n\n"),
  },
};

/** One email, personalised for teacher-like `t`, ready for Resend's batch API. */
function buildEmail({ subject, message, kind, t, to, test, replyTo }) {
  const body = personalise(message, t);
  return {
    from: MAIL_FROM,
    to: [to],
    reply_to: replyTo || MAIL_REPLY_TO,
    subject: (test ? "[TEST] " : "") + personalise(subject, t),
    html: wrapHtml(textToHtml(body), kind),
    text: body.replace(/\*\*(.+?)\*\*/g, "$1") + "\n\n—\n" + footerText(kind),
  };
}

function isAdminAuth(auth) { return !!(auth && ADMIN_UIDS.includes(auth.uid)); }

async function resendBatch(key, emails) {
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(emails),
  });
  let body = null;
  try { body = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    const m = (body && (body.message || body.name)) || `HTTP ${res.status}`;
    throw new Error(m);
  }
  return body;
}

/**
 * sendAdminEmail(...) — ADMIN ONLY (uid in ADMIN_UIDS).
 *
 *   { ping:true }                       → { configured, from, replyTo }
 *   { recipients:[teacherCode…], subject, message, respectOptOut?, test? }
 *   { recipients:[teacherCode], template:"welcome", test? }
 *     → { sent, failed, skipped:[{teacherCode, reason}], test }
 *
 * Recipient addresses are read from teachers/{code} SERVER-SIDE; the browser
 * only names which teachers. One email per teacher (never a shared To/CC
 * list), personalised with {firstName} {name} {code} {school}. Sent through
 * Resend's batch API, 100 at a time. Every real send is logged to emailLog;
 * a test goes only to the admin's own sign-in address and is not logged.
 */
exports.sendAdminEmail = onCall({ secrets: [RESEND_API_KEY] }, async (request) => {
  if (!isAdminAuth(request.auth)) throw new HttpsError("permission-denied", "Admin only.");
  const d = request.data || {};
  let key = "";
  try { key = String(RESEND_API_KEY.value() || "").trim(); } catch (e) { key = ""; }
  const configured = /^re_/.test(key);
  if (d.ping) return { configured, from: MAIL_FROM, replyTo: MAIL_REPLY_TO };
  if (!configured) {
    throw new HttpsError("failed-precondition", "Email sending isn't set up yet: the RESEND_API_KEY secret is missing or invalid.");
  }

  const tpl = d.template ? TEMPLATES[String(d.template)] : null;
  if (d.template && !tpl) throw new HttpsError("invalid-argument", "Unknown email template.");
  const kind = tpl ? tpl.kind : "update";
  const subject = tpl ? tpl.subject : cleanText(d.subject, 150);
  const message = tpl ? tpl.message : String(d.message || "").replace(/\r\n/g, "\n").trim().slice(0, 20000);
  if (!subject) throw new HttpsError("invalid-argument", "Add a subject.");
  if (!message) throw new HttpsError("invalid-argument", "Write a message.");
  const respectOptOut = kind === "update" && d.respectOptOut !== false;

  const codes = [...new Set((Array.isArray(d.recipients) ? d.recipients : []).map(normaliseCode).filter(Boolean))];
  if (!codes.length) throw new HttpsError("invalid-argument", "Choose at least one teacher.");
  if (codes.length > 1000) throw new HttpsError("invalid-argument", "That's too many recipients for one send.");

  const snaps = [];
  for (let i = 0; i < codes.length; i += 300) {
    snaps.push(...await db.getAll(...codes.slice(i, i + 300).map((c) => db.collection("teachers").doc(c))));
  }
  const eligible = [], skipped = [], seen = new Set();
  snaps.forEach((s, i) => {
    const code = codes[i];
    if (!s.exists) { skipped.push({ teacherCode: code, reason: "not found" }); return; }
    const t = { teacherCode: code, ...s.data() };
    const email = String(t.email || "").trim().toLowerCase();
    if (!email || !EMAIL_RE.test(email)) { skipped.push({ teacherCode: code, name: t.teacherName || "", reason: "no email" }); return; }
    if (respectOptOut && t.emailUpdates === false) { skipped.push({ teacherCode: code, name: t.teacherName || "", reason: "opted out" }); return; }
    if (seen.has(email)) { skipped.push({ teacherCode: code, name: t.teacherName || "", reason: "duplicate email" }); return; }
    seen.add(email);
    eligible.push({ ...t, email });
  });

  const build = (t, to) => buildEmail({ subject, message, kind, t, to, test: d.test });

  if (d.test) {
    const me = String((request.auth.token && request.auth.token.email) || "").trim();
    if (!me) throw new HttpsError("failed-precondition", "Your admin account has no email address to send a test to.");
    const sample = eligible[0] || { teacherCode: codes[0], teacherName: "Sample Teacher", school: "Sample School" };
    try { await resendBatch(key, [build(sample, me)]); }
    catch (e) { throw new HttpsError("internal", `Resend refused the test: ${e.message}`); }
    return { sent: 1, failed: 0, skipped: [], test: true, to: me };
  }

  const results = [];
  for (let i = 0; i < eligible.length; i += 100) {
    const chunk = eligible.slice(i, i + 100);
    try {
      await resendBatch(key, chunk.map((t) => build(t, t.email)));
      chunk.forEach((t) => results.push({ teacherCode: t.teacherCode, name: t.teacherName || "", email: t.email, status: "sent" }));
    } catch (e) {
      chunk.forEach((t) => results.push({ teacherCode: t.teacherCode, name: t.teacherName || "", email: t.email, status: "failed", reason: String(e.message || e).slice(0, 200) }));
    }
  }
  const sent = results.filter((r) => r.status === "sent").length;
  const failed = results.length - sent;

  try {
    await db.collection("emailLog").add({
      subject, message, template: d.template || null, kind, respectOptOut,
      sentBy: (request.auth.token && request.auth.token.email) || request.auth.uid,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      sentAtMs: Date.now(),
      counts: { sent, failed, skipped: skipped.length },
      recipients: [...results, ...skipped.map((s) => ({ ...s, status: "skipped" }))],
    });
  } catch (e) { /* logging is best effort */ }

  return { sent, failed, skipped, test: false };
});

/* =========================================================================
 * TEACHER ACCESS REQUESTS (2026-10-24)
 *   requestTeacherAccess  — PUBLIC. The "Request access" form on the teacher
 *                           sign-in page. Stores a pending request, emails the
 *                           admin.
 *   reviewAccessRequest   — ADMIN. Approve (creates the teacher code + sends
 *                           the welcome email) or decline.
 * ======================================================================= */
const crypto = require("crypto");

// Where "new request" alerts go. Replies to the alert go to the requester.
const ADMIN_NOTIFY_EMAIL = MAIL_REPLY_TO;
const ADMIN_REQUESTS_URL = `${SITE_URL}/portal/admin/#requests`;
const REQUESTS_PER_IP_PER_HOUR = 40;   // generous: a whole PD session shares one school IP
const ADMIN_ALERTS_PER_DAY = 20;       // protects the Resend free tier (100/day) and your inbox

TEMPLATES.declined = {
  kind: "request",
  subject: "Your Mills Maths Tools access request",
  message: declineMessage(""),
};
/**
 * The decline email, with the admin's reason (if any) as its own paragraph
 * between the opening and the "reply to this email" line. The admin console
 * mirrors this wording for its preview — keep the two in step.
 */
function declineMessage(reason) {
  const parts = [
    "Hi {firstName},",
    "Thank you for your interest in Mills Maths Tools. Unfortunately I'm unable to approve your request for a teacher account at this time.",
  ];
  const r = String(reason || "").replace(/\r\n/g, "\n").trim();
  if (r) parts.push(r);
  parts.push("If you think this might be a mistake, or you'd like to talk about it, just reply to this email.");
  parts.push("Jeff Mills\nMills Maths Tools");
  return parts.join("\n\n");
}

/** Same scheme as the admin console: surname (letters only, ≤12) + 4 digits. */
function teacherCodeStem(name) {
  const p = String(name || "").trim().split(/\s+/).filter(Boolean);
  const sur = p.length > 1 ? p.slice(1).join(" ") : (p[0] || "");
  return sur.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 12) || "TEACHER";
}
async function generateUniqueTeacherCode(name) {
  const stem = teacherCodeStem(name);
  for (let i = 0; i < 80; i++) {
    const code = stem + String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    const snap = await db.collection("teachers").doc(code).get();
    if (!snap.exists) return code;
  }
  throw new HttpsError("internal", "Could not generate a unique teacher code. Please try again.");
}

function resendKey() {
  try { const k = String(RESEND_API_KEY.value() || "").trim(); return /^re_/.test(k) ? k : ""; } catch (e) { return ""; }
}

async function logEmail(entry) {
  try {
    await db.collection("emailLog").add({
      ...entry,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      sentAtMs: Date.now(),
    });
  } catch (e) { /* best effort */ }
}

/** Sliding-window counter in rateLimits/{id}. Returns false once `max` is reached. */
async function takeToken(id, max, windowMs) {
  const ref = db.collection("rateLimits").doc(id);
  const now = Date.now();
  return db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const hits = ((s.exists && s.data().hits) || []).filter((t) => now - t < windowMs);
    if (hits.length >= max) return false;
    hits.push(now);
    tx.set(ref, { hits, expireAt: new Date(now + 2 * windowMs) });
    return true;
  });
}

/**
 * requestTeacherAccess({ teacherName, email, school, position?, message?,
 *                        emailUpdates?, website, elapsedMs }) → { ok:true }
 *
 * PUBLIC (no sign-in). Spam guards: a hidden "website" field and a minimum
 * time on the form (bots that trip either get a fake success and nothing is
 * stored), and a per-connection hourly cap (IP is hashed, never stored). A
 * second request from an address that already has one pending updates that
 * one instead of piling up. The answer never says whether the email already
 * belongs to a teacher — the admin sees that flag instead.
 */
exports.requestTeacherAccess = onCall({ secrets: [RESEND_API_KEY] }, async (request) => {
  const d = request.data || {};
  if (String(d.website || "").trim() || !(Number(d.elapsedMs) >= 2500)) return { ok: true };

  const teacherName = cleanText(d.teacherName, 80);
  if (!teacherName) throw new HttpsError("invalid-argument", "Enter your name.");
  const email = cleanEmail(d.email, true);
  const school = cleanText(d.school, 120);
  if (!school) throw new HttpsError("invalid-argument", "Enter your school.");
  const position = cleanText(d.position, 80);
  const message = String(d.message || "").replace(/\r\n/g, "\n").trim().slice(0, 600);
  const emailUpdates = d.emailUpdates !== false;
  const loc = cleanLocation(d, true);
  const meta = cleanSchoolMeta(d);

  const raw = request.rawRequest || {};
  const ip = String(raw.ip || (raw.headers && raw.headers["x-forwarded-for"]) || "unknown").split(",")[0].trim();
  const ipKey = crypto.createHash("sha256").update("mmt-access:" + ip).digest("hex").slice(0, 32);
  if (!(await takeToken(`accessRequest_${ipKey}`, REQUESTS_PER_IP_PER_HOUR, 3600000))) {
    throw new HttpsError("resource-exhausted", "Too many requests from this connection. Please try again later, or email Jeff directly.");
  }

  const now = Date.now();
  const fields = { teacherName, email, school, position, message, emailUpdates, ...loc, ...meta };
  const sameEmail = await db.collection("accessRequests").where("email", "==", email).get();
  const pending = sameEmail.docs.find((x) => (x.data() || {}).status === "pending");
  if (pending) {
    await pending.ref.update({ ...fields, resubmittedAtMs: now, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    return { ok: true };
  }

  const matches = await db.collection("teachers").where("email", "==", email).get();
  const ref = db.collection("accessRequests").doc();
  const doc = {
    requestId: ref.id, ...fields,
    status: "pending",
    matchesTeacher: matches.docs.map((x) => x.id),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    createdAtMs: now,
  };
  await ref.set(doc);

  // Tell the admin (best effort — the request is saved either way).
  const key = resendKey();
  if (key && await takeToken("accessRequestAlerts", ADMIN_ALERTS_PER_DAY, 86400000)) {
    const lines = [
      "A teacher has asked for access to Mills Maths Tools.",
      `**Name:** ${teacherName}\n**School:** ${school}${meta.schoolId ? ` (picked from the official list${meta.sector ? `, ${meta.sector}` : ""})` : " (typed in, not from the official list)"}\n**Location:** ${formatLocation(loc) || "—"}${loc.country === "Australia" ? ", Australia" : ""}\n**Email:** ${email}` + (position ? `\n**Role:** ${position}` : ""),
    ];
    if (message) lines.push(`**Their message:**\n${message}`);
    if (doc.matchesTeacher.length) lines.push(`Note: this email address already belongs to teacher code ${doc.matchesTeacher.join(", ")}.`);
    lines.push(`Approve or decline it in the admin console: ${ADMIN_REQUESTS_URL}`);
    try {
      await resendBatch(key, [buildEmail({
        subject: `Access request: ${teacherName}, ${school}${loc.suburb ? ` (${loc.suburb})` : ""}`,
        message: lines.join("\n\n"), kind: "admin",
        t: {}, to: ADMIN_NOTIFY_EMAIL, replyTo: email,
      })]);
      await ref.update({ notifiedAdmin: true });
    } catch (e) { /* the admin console still shows it */ }
  }
  return { ok: true };
});

/**
 * reviewAccessRequest({ requestId, decision:"approve"|"decline",
 *                       overrides?:{teacherName,email,school,position},
 *                       sendWelcome?:true, notify?:false })
 *   → { status, teacherCode?, emailed, emailError? }
 *
 * ADMIN ONLY. Approve creates teachers/{code} (same code scheme as the admin
 * console) inside a transaction that also flips the request, so a double
 * click can never make two codes; then sends the standard welcome email.
 * Decline marks it declined and, only if asked, sends a polite note.
 */
exports.reviewAccessRequest = onCall({ secrets: [RESEND_API_KEY] }, async (request) => {
  if (!isAdminAuth(request.auth)) throw new HttpsError("permission-denied", "Admin only.");
  const d = request.data || {};
  const requestId = String(d.requestId || "").trim();
  if (!requestId) throw new HttpsError("invalid-argument", "Missing requestId.");
  const decision = String(d.decision || "");
  if (!["approve", "decline"].includes(decision)) throw new HttpsError("invalid-argument", "Choose approve or decline.");
  const ref = db.collection("accessRequests").doc(requestId);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "That request no longer exists.");
  const r = snap.data() || {};
  if (r.status !== "pending") throw new HttpsError("failed-precondition", `That request has already been ${r.status}.`);
  const reviewedBy = (request.auth.token && request.auth.token.email) || request.auth.uid;
  const key = resendKey();

  if (decision === "decline") {
    // The reason is kept on the request either way (it shows in the admin's
    // Declined list); it is only emailed when notify is true.
    const reason = String(d.reason || "").replace(/\r\n/g, "\n").trim().slice(0, 1000);
    const reasonLabel = cleanText(d.reasonLabel, 60);
    await ref.update({ status: "declined", declineReason: reason, declineReasonLabel: reasonLabel, declineNotified: false,
      reviewedAt: admin.firestore.FieldValue.serverTimestamp(), reviewedAtMs: Date.now(), reviewedBy });
    let emailed = false, emailError = null;
    if (d.notify === true) {
      if (!key) emailError = "Email sending isn't set up.";
      else {
        try {
          const message = declineMessage(reason);
          await resendBatch(key, [buildEmail({ ...TEMPLATES.declined, message, t: { teacherName: r.teacherName, school: r.school }, to: r.email })]);
          emailed = true;
          await ref.update({ declineNotified: true });
          await logEmail({ subject: TEMPLATES.declined.subject, message, template: "declined", kind: "request", sentBy: reviewedBy,
            counts: { sent: 1, failed: 0, skipped: 0 }, recipients: [{ name: r.teacherName, email: r.email, status: "sent" }] });
        } catch (e) { emailError = String(e.message || e); }
      }
    }
    return { status: "declined", emailed, emailError };
  }

  const o = d.overrides || {};
  const pick = (k, max) => cleanText(o[k] !== undefined ? o[k] : r[k], max);
  const teacherName = pick("teacherName", 80);
  if (!teacherName) throw new HttpsError("invalid-argument", "Enter the teacher's name.");
  const email = cleanEmail(o.email !== undefined ? o.email : r.email, true);
  const school = pick("school", 120);
  const position = pick("position", 80);
  const loc = cleanLocation({
    suburb: o.suburb !== undefined ? o.suburb : r.suburb,
    state: o.state !== undefined ? o.state : r.state,
    country: o.country !== undefined ? o.country : r.country,
  }, false);
  const metaKeys = ["schoolId", "sector", "schoolType", "postcode", "lat", "lng", "locSource"];
  const meta = cleanSchoolMeta(Object.fromEntries(metaKeys.map((k) => [k, o[k] !== undefined ? o[k] : r[k]])));

  const teacherCode = await generateUniqueTeacherCode(teacherName);
  const tRef = db.collection("teachers").doc(teacherCode);
  await db.runTransaction(async (tx) => {
    const cur = await tx.get(ref);
    if (!cur.exists || (cur.data() || {}).status !== "pending") throw new HttpsError("failed-precondition", "That request has already been reviewed.");
    tx.create(tRef, {
      teacherCode, teacherName, email, school, position, ...loc, ...meta,
      emailUpdates: r.emailUpdates !== false, active: true,
      createdBy: "access-request", accessRequestId: requestId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    tx.update(ref, { status: "approved", teacherCode, reviewedAt: admin.firestore.FieldValue.serverTimestamp(), reviewedAtMs: Date.now(), reviewedBy });
  });

  let emailed = false, emailError = null;
  if (d.sendWelcome !== false) {
    if (!key) emailError = "Email sending isn't set up.";
    else {
      try {
        const t = { teacherCode, teacherName, school };
        await resendBatch(key, [buildEmail({ ...TEMPLATES.welcome, t, to: email })]);
        emailed = true;
        await logEmail({ subject: TEMPLATES.welcome.subject, message: "", template: "welcome", kind: "account", sentBy: reviewedBy,
          counts: { sent: 1, failed: 0, skipped: 0 }, recipients: [{ teacherCode, name: teacherName, email, status: "sent" }] });
      } catch (e) { emailError = String(e.message || e); }
    }
  }
  return { status: "approved", teacherCode, emailed, emailError };
});

// Bin Toss: Student Interactive (2026-11-28) — see binToss.js / binTossCore.js
exports.recordBinTossThrows = require("./binToss").recordBinTossThrows;

// Roll-over (2026-12-03): archive classes, join codes, add students by code,
// merge accounts, reissue codes. See rollover.js.
exports.rolloverTeacher = rollover.rolloverTeacher;
exports.rolloverStudent = rollover.rolloverStudent;
exports.shareTeacher = sharing.shareTeacher;
