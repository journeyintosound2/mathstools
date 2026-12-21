"use strict";
// Duplicate prevention (2026-12-21): match keys, year level, school-scoped check, claim + transfer paths.
// Run from the repo root: node tools/rollover-tests/claims.test.js
const M = require("./mockAdmin");
const FNDIR = process.env.FN || "../../game-platforms/mills-maths-adventure-source/functions";
const core = require(FNDIR + "/rolloverCore");
const match = require(FNDIR + "/matchCore");
const idx = require(FNDIR + "/index");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL:", m); } }
async function throws(p, code, m) { try { await p; fail++; console.log("FAIL (no throw):", m); } catch (e) { ok(!code || e.code === code, m + " [got " + e.code + ": " + e.message + "]"); } }
const asT = (tc, data) => idx.rolloverTeacher({ auth: { uid: "teacher:" + tc, token: { role: "teacher", teacherCode: tc } }, data });
const create = (tc, data) => idx.createStudentForTeacher({ auth: { uid: "teacher:" + tc, token: { role: "teacher", teacherCode: tc } }, data });
const upd = (tc, data) => idx.updateStudentForTeacher({ auth: { uid: "teacher:" + tc, token: { role: "teacher", teacherCode: tc } }, data });
const NOW = Date.now(), YEAR = match.schoolYearOf("AU", NOW);

(async () => {
  M.put("teachers/AAA1", { teacherName: "Ann Able", school: "Coffs Harbour High School", schoolId: "40123", country: "Australia", active: true });
  M.put("teachers/BBB1", { teacherName: "Bob Brown", school: "Coffs Harbour HS", country: "Australia", active: true });
  M.put("teachers/CCC1", { teacherName: "Cat Cole", school: "Other College", country: "Australia", active: true });
  M.put("teachers/DDD1", { teacherName: "Dan Dole", school: "Coffs Harbour High School", country: "Australia", active: false });
  M.put("classes/AAA1__7MA1", { classId: "AAA1__7MA1", name: "7MA1", teacherCode: "AAA1", active: true, year: 2026 });
  M.put("classes/BBB1__8MA1", { classId: "BBB1__8MA1", name: "8MA1", teacherCode: "BBB1", active: true, year: 2027 });
  M.put("classes/DDD1__7MD1", { classId: "DDD1__7MD1", name: "7MD1", teacherCode: "DDD1", active: true });

  // ---- create stamps keys and level
  const sam = await create("AAA1", { firstName: "Sam", surname: "Nguyen", className: "7MA1", yearLevel: 7, schoolYear: YEAR });
  const doc = M.get("students/" + sam.studentCode);
  ok(doc.nameKey === "sam|nguyen" && doc.firstKey === "sam" && doc.schoolKey === core.schoolKey("Coffs Harbour High School") && doc.matchVersion === match.MATCH_VERSION, "keys stamped on create");
  ok(doc.entryLevel === 7 && doc.entrySchoolYear === YEAR && doc.levelScheme === "AU" && doc.levelOffset === 0 && doc.schoolId === "40123", "level and school id stamped");
  const noLevel = await create("AAA1", { firstName: "Mia", surname: "Patel", className: "7MA1" });
  ok(M.get("students/" + noLevel.studentCode).entryLevel === undefined, "no level when none given");
  const bad = await create("AAA1", { firstName: "Bad", surname: "Level", className: "7MA1", yearLevel: 99 });
  ok(M.get("students/" + bad.studentCode).entryLevel === undefined, "out-of-range level ignored");

  // ---- the check: same school, other teacher, with a claim token and never the code
  let r = await asT("BBB1", { action: "findPossibleDuplicates", schoolYear: YEAR, names: [{ firstName: "sam", surname: "NGUYEN", level: 7 }, { firstName: "Nobody", surname: "Here" }] });
  let h = r.matches[0][0];
  ok(r.matches[1].length === 0, "no match for a stranger");
  ok(h && !h.yours && h.kind === "exact" && h.fit === "same" && h.levelLabel === "Year 7" && h.teacherName === "Ann Able" && h.claimToken, "other teacher at same school: exact, same level, token");
  ok(!JSON.stringify(r).includes(sam.studentCode), "the other student's code is never sent");
  ok(!("studentCode" in h) && !("loginCode" in h), "no code fields on another teacher's student");
  r = await asT("BBB1", { action: "findPossibleDuplicates", schoolYear: YEAR, names: [{ firstName: "Sam", surname: "Nguyen", level: 11 }] });
  ok(r.matches[0][0].fit === "far", "very different level is flagged far");
  r = await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Sam", surname: "Nguyn" }] });
  ok(r.matches[0][0] && r.matches[0][0].kind === "similar", "typo is similar");
  r = await asT("CCC1", { action: "findPossibleDuplicates", names: [{ firstName: "Sam", surname: "Nguyen" }] });
  ok(r.matches[0].length === 0, "a teacher at another school sees nothing");
  r = await asT("AAA1", { action: "findPossibleDuplicates", names: [{ firstName: "Sam", surname: "Nguyen" }] });
  ok(r.matches[0][0].yours === true && r.matches[0][0].loginCode === sam.studentCode, "own student: code shown");

  // an inactive student of another teacher is not offered
  const gone = await create("AAA1", { firstName: "Ivy", surname: "Gone", className: "7MA1" });
  M.put("students/" + gone.studentCode, Object.assign({}, M.get("students/" + gone.studentCode), { active: false }));
  r = await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Ivy", surname: "Gone" }] });
  ok(r.matches[0].length === 0, "removed students are not offered to other teachers");

  // legacy student with no keys is still found
  M.put("students/LEGACY", { studentCode: "LEGACY", firstName: "Leo", surname: "Old", name: "Leo Old", className: "7MA1", teacherCode: "AAA1", teacherName: "Ann Able", school: "Coffs Harbour High School", active: true });
  r = await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Leo", surname: "Old" }] });
  const ro = require(FNDIR + "/rollover");
  if (ro.LEGACY_FALLBACK) ok(r.matches[0][0] && r.matches[0][0].kind === "exact", "unstamped legacy student still matched (fallback on)");
  else ok(r.matches[0].length === 0, "an unstamped student is not matched once the fallback is off (they are all stamped)");
  await asT("AAA1", { action: "stampMine" });
  r = await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Leo", surname: "Old" }] });
  ok(r.matches[0][0] && r.matches[0][0].kind === "exact", "stamped student is matched either way");

  // ---- claim: student in another teacher's CURRENT class → request, nothing moves
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Sam", surname: "Nguyen" }] })).matches[0][0];
  let c = await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8ma1" });
  ok(c.status === "requested" && c.fromTeacherName === "Ann Able", "claim becomes a request " + JSON.stringify(c));
  ok(M.get("students/" + sam.studentCode).teacherCode === "AAA1", "student did not move yet");
  ok(!JSON.stringify(c).includes(sam.studentCode), "claim reply holds no code for a request");
  await throws(asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" }), "failed-precondition", "a token works once");
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Sam", surname: "Nguyen" }] })).matches[0][0];
  await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" });
  let l = await asT("AAA1", { action: "listTransfers" });
  ok(l.incoming.length === 1 && l.incoming[0].toTeacherName === "Bob Brown" && l.incoming[0].toClassName === "8MA1", "asking again does not double up");
  ok(!JSON.stringify(l).includes("BBB1") && !JSON.stringify(l).includes(sam.studentCode), "inbox holds no teacher or student code");
  l = await asT("BBB1", { action: "listTransfers" });
  ok(l.outgoing.length === 1 && l.outgoing[0].status === "pending" && l.incoming.length === 0, "requester sees it pending");
  // only the current teacher can answer
    const reqId = (await asT("AAA1", { action: "listTransfers" })).incoming[0].id;
  let rv = await asT("BBB1", { action: "reviewTransfers", ids: [reqId], approve: true });
  ok(rv.done.length === 0 && rv.skipped.length === 1 && M.get("students/" + sam.studentCode).teacherCode === "AAA1", "the requester cannot approve their own request");
  rv = await asT("CCC1", { action: "reviewTransfers", ids: [reqId], approve: true });
  ok(rv.done.length === 0 && M.get("students/" + sam.studentCode).teacherCode === "AAA1", "another teacher cannot approve");
  rv = await asT("AAA1", { action: "reviewTransfers", ids: [reqId], approve: true });
  const moved = M.get("students/" + sam.studentCode);
  ok(rv.done.length === 1 && moved.teacherCode === "BBB1" && moved.className === "8MA1" && moved.teacherName === "Bob Brown", "approve moves the student");
  ok(moved.schoolKey === core.schoolKey("Coffs Harbour HS"), "school key re-stamped on move");
  ok(moved.classHistory && moved.classHistory.length === 1 && moved.classHistory[0].t === "AAA1", "class history kept");
  l = await asT("BBB1", { action: "listTransfers" });
  ok(l.outgoing[0].status === "approved", "requester sees approved");

  // ---- decline and cancel
  const tia = await create("AAA1", { firstName: "Tia", surname: "Ray", className: "7MA1" });
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Tia", surname: "Ray" }] })).matches[0][0];
  await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" });
  const tiaReq = (await asT("AAA1", { action: "listTransfers" })).incoming[0].id;
  rv = await asT("AAA1", { action: "reviewTransfers", ids: [tiaReq], approve: false });
  ok(rv.done.length === 1 && M.get("students/" + tia.studentCode).teacherCode === "AAA1" && M.get("transferRequests/" + tiaReq).status === "declined", "decline leaves the student");
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Tia", surname: "Ray" }] })).matches[0][0];
  await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" });
  const tiaReq2 = (await asT("BBB1", { action: "listTransfers" })).outgoing.find((x) => x.status === "pending").id;
  await asT("BBB1", { action: "cancelTransfer", id: tiaReq2 });
  ok(M.get("transferRequests/" + tiaReq2).status === "cancelled", "requester can cancel");
  ok(!/__/.test(tiaReq2) && !tiaReq2.includes("BBB1") && !tiaReq2.includes(tia.studentCode), "request ids hold no codes");

  // ---- waiting student (archived class): claimed at once, and gets a level if it had none
  const mia = noLevel;
  await asT("AAA1", { action: "archiveClass", className: "7MA1", studentsAction: "keep" });
  ok(match.isWaitingClassName(M.get("students/" + mia.studentCode).className), "kept in an archived class");
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Mia", surname: "Patel" }] })).matches[0][0];
  ok(h.waiting === true, "reported as waiting");
  c = await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1", level: 8, schoolYear: YEAR });
  ok(c.status === "moved" && c.loginCode === mia.studentCode && c.className === "8MA1", "waiting student is claimed at once " + JSON.stringify(c));
  const mm = M.get("students/" + mia.studentCode);
  ok(mm.teacherCode === "BBB1" && mm.entryLevel === 8 && mm.entrySchoolYear === YEAR, "level filled in on claim");
  ok([...M.store.entries()].filter((e) => e[0].startsWith("studentMoves/")).map((e) => e[1]).some((x) => x.studentCode === mia.studentCode && x.via === "claim"), "move logged as a claim");

  // ---- the previous teacher's account is closed: claimed at once
  const dd = await create("AAA1", { firstName: "Kai", surname: "Dee", className: "7MD1" });
  M.put("students/" + dd.studentCode, Object.assign({}, M.get("students/" + dd.studentCode), { teacherCode: "DDD1", teacherName: "Dan Dole", className: "7MD1" }));
  h = (await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "Kai", surname: "Dee" }] })).matches[0][0];
  c = await asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" });
  ok(c.status === "moved", "student of a closed teacher account is claimed at once");

  // ---- tokens are tied to the teacher and expire
  const zed = await create("AAA1", { firstName: "Zed", surname: "Zhu", className: "7MD1" });
  const mk = async (tc) => (await asT(tc, { action: "findPossibleDuplicates", names: [{ firstName: "Zed", surname: "Zhu" }] })).matches[0][0];
  h = await mk("BBB1");
  await throws(asT("AAA1", { action: "claimStudent", token: h.claimToken, className: "7MD1" }), "failed-precondition", "someone else's token is refused");
  const tok = M.get("claimCandidates/" + h.claimToken); M.put("claimCandidates/" + h.claimToken, Object.assign({}, tok, { expiresAtMs: Date.now() - 1 }));
  await throws(asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" }), "failed-precondition", "expired token refused");
  await throws(asT("BBB1", { action: "claimStudent", token: "NOPE", className: "8MA1" }), "failed-precondition", "unknown token refused");
  // a student who moved to another school since the check cannot be claimed
  h = await mk("BBB1");
  M.put("students/" + zed.studentCode, Object.assign({}, M.get("students/" + zed.studentCode), { school: "Elsewhere" }));
  await throws(asT("BBB1", { action: "claimStudent", token: h.claimToken, className: "8MA1" }), "failed-precondition", "school changed since the check");

  // ---- rate limit
  let limited = false;
  for (let i = 0; i < 35 && !limited; i++) { try { await asT("BBB1", { action: "claimStudent", token: "x" + i, className: "8MA1" }); } catch (e) { if (e.code === "resource-exhausted") limited = true; } }
  ok(limited, "claim attempts are rate limited");

  // ---- stampMine and setLevels
  M.put("students/OLD1", { studentCode: "OLD1", firstName: "Eve", surname: "Old", className: "9X", teacherCode: "CCC1", teacherName: "Cat Cole", school: "Other College", active: true });
  r = await asT("CCC1", { action: "stampMine" });
  ok(r.stamped === 1 && r.needLevel === 1 && M.get("students/OLD1").nameKey === "eve|old" && M.get("students/OLD1").schoolKey, "stampMine stamps the caller's students");
  r = await asT("CCC1", { action: "stampMine" });
  ok(r.stamped === 0, "stampMine is idempotent");
  r = await asT("CCC1", { action: "setLevels", schoolYear: YEAR, items: [{ studentCode: "OLD1", level: 9 }, { studentCode: sam.studentCode, level: 9 }, { studentCode: "OLD1x", level: 9 }] });
  ok(r.updated.length === 1 && r.skipped.length === 2 && M.get("students/OLD1").entryLevel === 9, "setLevels only touches own students");
  ok(M.get("students/" + sam.studentCode).entryLevel === 7, "another teacher's student unchanged");

  // ---- rename and re-base through updateStudentForTeacher
  await upd("BBB1", { studentCode: sam.studentCode, firstName: "Samuel", surname: "Nguyen", className: "8MA1", yearLevel: 8, schoolYear: YEAR });
  const u = M.get("students/" + sam.studentCode);
  ok(u.nameKey === "samuel|nguyen" && u.entryLevel === 8 && u.entrySchoolYear === YEAR, "rename re-stamps keys; level re-based");
  await upd("BBB1", { studentCode: sam.studentCode, firstName: "Samuel", surname: "Nguyen", className: "8MA1" });
  ok(M.get("students/" + sam.studentCode).entryLevel === 8, "no level given = level kept");

  // ---- profile school change re-stamps students' school key
  let pe = null;
  await idx.updateMyTeacherProfile({ auth: { token: { role: "teacher", teacherCode: "CCC1" } }, data: { teacherName: "Cat Cole", school: "New College Name", suburb: "Coffs Harbour", state: "NSW", country: "Australia", email: "c@example.com", position: "Teacher" } }).catch((e) => { pe = e; });
  ok(!pe, "profile update ran in the mock: " + (pe && pe.message));
  ok(!pe && M.get("students/OLD1").schoolKey === core.schoolKey("New College Name") && M.get("students/OLD1").school === "New College Name", "school change re-stamps the students' school key");

  // ---- UK scheme
  M.put("teachers/UKT1", { teacherName: "Uma Kay", school: "Leeds Grammar", country: "United Kingdom", active: true });
  M.put("classes/UKT1__Y6", { classId: "UKT1__Y6", name: "Y6", teacherCode: "UKT1", active: true });
  const uk = await create("UKT1", { firstName: "Ned", surname: "Fox", className: "Y6", yearLevel: 6, schoolYear: match.schoolYearOf("UK", NOW) });
  ok(M.get("students/" + uk.studentCode).levelScheme === "UK", "UK scheme stamped");

  console.log(`claims.test.js: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
