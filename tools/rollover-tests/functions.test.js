"use strict";
const M = require("./mockAdmin");
const core = require(process.env.FN ? process.env.FN + "/rolloverCore" : "../../game-platforms/mills-maths-adventure-source/functions/rolloverCore");
const idx = require(process.env.FN ? process.env.FN + "/index" : "../../game-platforms/mills-maths-adventure-source/functions/index");
const ro = require(process.env.FN ? process.env.FN + "/rollover" : "../../game-platforms/mills-maths-adventure-source/functions/rollover");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL:", m); } }
async function throws(p, code, m) { try { await p; fail++; console.log("FAIL (no throw):", m); } catch (e) { ok(!code || e.code === code, m + " [got " + e.code + ": " + e.message + "]"); } }
const asT = (tc, data) => idx.rolloverTeacher({ auth: { uid: "teacher:" + tc, token: { role: "teacher", teacherCode: tc } }, data });
const asS = (sc, data) => idx.rolloverStudent({ auth: { uid: "student:" + sc, token: { role: "student", studentCode: sc } }, data });
const exch = (code) => idx.exchangeStudentCode({ data: { studentCode: code } });

(async () => {
  // ---- core
  ok(core.nameMatches({ firstName: "Sam", surname: "Nguyen" }, "sam n"), "initial ok");
  ok(core.nameMatches({ firstName: "Sam", surname: "Nguyen" }, "Sam Nguyen"), "full ok");
  ok(!core.nameMatches({ firstName: "Sam", surname: "Nguyen" }, "Sam"), "surname needed");
  ok(!core.nameMatches({ firstName: "Sam", surname: "Nguyen" }, "Sam X"), "wrong surname");
  ok(!core.nameMatches({ firstName: "Sam", surname: "Nguyen" }, "Samuel Nguyen"), "first exact");
  ok(core.nameMatches({ name: "Zoë O'Brien" }, "zoe obrien"), "accents/punct");
  ok(core.nameMatches({ firstName: "Mia", surname: "" }, "Mia"), "no surname");
  ok(core.archivedName("8MA2", 2026, () => false) === "8MA2 (2026)", "archived name");
  ok(core.archivedName("8MA2", 2026, (n) => n === "8MA2 (2026)") === "8MA2 (2026 #2)", "archived name #2");
  ok(core.archivedName("X".repeat(40), 2026, () => false).length <= 40, "archived name length");
  ok(core.schoolKey("Coffs Harbour HS") === core.schoolKey("coffs harbour high school"), "school key");
  ok(core.sydneyYear(Date.parse("2026-12-31T14:00:00Z")) === 2027, "sydney year rolls at local midnight");

  // ---- fixtures
  M.put("teachers/AAA1", { teacherName: "Ann Able", school: "Coffs Harbour High School" });
  M.put("teachers/BBB1", { teacherName: "Bob Brown", school: "Coffs Harbour HS" });
  M.put("teachers/CCC1", { teacherName: "Cat Cole", school: "Other College" });
  const match = require(process.env.FN ? process.env.FN + "/matchCore" : "../../game-platforms/mills-maths-adventure-source/functions/matchCore");
  // Every student carries match keys, as in production since the 2026-12-21 backfill.
  const stu = (code, first, last, cls, t = "AAA1", extra = {}) => M.put("students/" + code, { studentCode: code, firstName: first, surname: last, name: first + " " + last, className: cls, teacherCode: t, teacherName: "Ann Able", school: "Coffs Harbour High School", active: true, ...match.stampFields({ firstName: first, surname: last, school: "Coffs Harbour High School" }), ...extra });
  stu("S1AAAA", "Sam", "Nguyen", "7MA1"); stu("S2AAAA", "Ava", "Li", "7MA1"); stu("S3AAAA", "Mia", "Patel", "7MA2");
  stu("S4AAAA", "Mia", "Patel", "7MA2"); stu("S5AAAA", "Tom", "Ray", "7MA3");
  M.put("classes/AAA1__7MA1", { classId: "AAA1__7MA1", name: "7MA1", teacherCode: "AAA1", active: true, year: 2026 });
  M.put("classes/AAA1__7MA2", { classId: "AAA1__7MA2", name: "7MA2", teacherCode: "AAA1", active: true });
  M.put("dashboardAssignments/t1", { teacherCode: "AAA1", className: "7MA1", active: true, toolId: "x" });
  M.put("dashboardAssignments/t2", { teacherCode: "AAA1", className: "7MA1", active: false, toolId: "y" });
  M.put("adventureProgress/S1AAAA", { studentCode: "S1AAAA", teacherCode: "AAA1", className: "7MA1" });
  M.put("achievements/a1", { studentCode: "S4AAAA", teacherCode: "AAA1", score: 3 });
  M.put("achievements/a2", { studentCode: "S3AAAA", teacherCode: "AAA1", score: 5 });

  // ---- exchange
  let r = await exch("s1aaaa"); ok(r.profile.studentCode === "S1AAAA" && r.profile.loginCode === "S1AAAA" && r.claims.className === "7MA1", "exchange by id");
  await throws(exch("NOPE12"), "not-found", "unknown code");
  ok(M.get("students/S1AAAA").loginCount === 1 && M.get("students/S1AAAA").lastLoginAt, "sign-in recorded");

  // ---- createClass year
  r = await idx.createClass({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { name: "8ma1", year: 2027 } });
  ok(r.year === 2027 && M.get("classes/AAA1__8MA1").year === 2027, "createClass year");

  // ---- permissions
  await throws(idx.rolloverTeacher({ auth: { token: { role: "student", studentCode: "S1AAAA" } }, data: { action: "listJoinRequests" } }), "permission-denied", "student can't call teacher");
  await throws(asT("AAA1", { action: "nope" }), "invalid-argument", "unknown action");
  await throws(asT("AAA1", { action: "constructor" }), "invalid-argument", "prototype action");

  // ---- archive keep + unarchive
  r = await asT("AAA1", { action: "archiveClass", className: "7MA1", studentsAction: "keep" });
  ok(r.archivedName === "7MA1 (2026)" && r.students === 2 && r.tasksClosed === 1, "archive keep result " + JSON.stringify(r));
  ok(!M.get("classes/AAA1__7MA1"), "original class doc gone");
  const ac = M.get("classes/AAA1__7MA1 (2026)");
  ok(ac && ac.archived && ac.active === false && ac.rosterSnapshot.length === 2 && ac.originalName === "7MA1", "archived doc");
  ok(M.get("students/S1AAAA").className === "7MA1 (2026)" && M.get("students/S1AAAA").active === true, "kept student renamed, still active");
  ok(M.get("dashboardAssignments/t1").active === false && M.get("dashboardAssignments/t1").className === "7MA1 (2026)", "task closed + renamed");
  ok(M.get("dashboardAssignments/t2").className === "7MA1", "inactive task untouched");
  r = await exch("S1AAAA"); ok(r.claims.className === "7MA1 (2026)", "student still signs in, archived class");
  await throws(asT("AAA1", { action: "archiveClass", className: "7MA1 (2026)" }), null, "can't archive an archived class twice");
  r = await asT("AAA1", { action: "unarchiveClass", classId: "AAA1__7MA1 (2026)" });
  ok(r.students === 2 && M.get("classes/AAA1__7MA1").active && !M.get("classes/AAA1__7MA1 (2026)"), "unarchive");
  ok(M.get("students/S2AAAA").className === "7MA1" && M.get("dashboardAssignments/t1").active === true && M.get("dashboardAssignments/t1").className === "7MA1", "unarchive restores students + tasks");

  // ---- archive move
  r = await asT("AAA1", { action: "archiveClass", className: "7MA1", studentsAction: "move", moveTo: "8ma1" });
  ok(M.get("students/S1AAAA").className === "8MA1" && M.get("students/S2AAAA").className === "8MA1", "archive move");
  // same name again next year: no clash
  await idx.createClass({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { name: "7MA1", year: 2027 } });
  r = await asT("AAA1", { action: "archiveClass", className: "7MA1", studentsAction: "keep" });
  ok(r.archivedName === "7MA1 (2027)", "second archive, other year " + r.archivedName);

  // ---- archive remove + unarchive restores
  r = await asT("AAA1", { action: "archiveClass", className: "7MA3", studentsAction: "remove" });
  ok(M.get("students/S5AAAA").active === false && M.get("students/S5AAAA").archivedVia === r.archivedClassId, "remove archives account");
  await throws(exch("S5AAAA"), "permission-denied", "removed student can't sign in");
  await asT("AAA1", { action: "unarchiveClass", classId: r.archivedClassId });
  ok(M.get("students/S5AAAA").active === true && M.get("students/S5AAAA").className === "7MA3", "unarchive restores removed");

  // ---- add by code
  M.revoked.length = 0;
  r = await asT("BBB1", { action: "addStudentsByCode", className: "8B", entries: [{ code: "S1AAAA", name: "Sam N" }, { code: "S2AAAA", name: "Ava Wrong" }, { code: "ZZZZZZ", name: "No One" }] });
  ok(r.added.length === 1 && r.failed.length === 2, "by code results");
  ok(r.failed[0].reason === r.failed[1].reason, "same message for wrong name and unknown code");
  ok(r.added[0].from === "Ann Able", "same school shows teacher name: " + r.added[0].from);
  const s1 = M.get("students/S1AAAA");
  ok(s1.teacherCode === "BBB1" && s1.className === "8B" && s1.teacherName === "Bob Brown" && s1.classHistory.length === 1 && s1.classHistory[0].t === "AAA1", "moved to B");
  ok(M.get("adventureProgress/S1AAAA").teacherCode === "BBB1", "adventure progress follows");
  ok(M.revoked.includes("student:S1AAAA"), "sign-in revoked");
  ok(M.get("classes/BBB1__8B") && M.get("classes/BBB1__8B").active, "target class ensured");
  ok([...M.store.keys()].some((k) => k.startsWith("studentMoves/") && M.get(k).studentCode === "S1AAAA" && M.get(k).via === "by-code"), "move logged");
  r = await exch("S1AAAA"); ok(r.claims.teacherCode === "BBB1" && r.claims.className === "8B", "new claims after move");
  r = await asT("CCC1", { action: "addStudentsByCode", className: "9C", entries: [{ code: "S2AAAA", name: "Ava Li" }] });
  ok(r.added[0].from === "a teacher at another school", "other school hides name");
  r = await asT("CCC1", { action: "addStudentsByCode", className: "9C", entries: [{ code: "S2AAAA", name: "Ava Li" }] });
  ok(r.added[0].already, "already in class");
  // rate limit
  for (let i = 0; i < 15; i++) await asT("CCC1", { action: "addStudentsByCode", className: "9C", entries: [{ code: "S3AAAA", name: "Wrong Name" }] });
  await throws(asT("CCC1", { action: "addStudentsByCode", className: "9C", entries: [{ code: "S3AAAA", name: "Mia Patel" }] }), "resource-exhausted", "rate limited after 15 wrong");
  ok(M.get("students/S3AAAA").teacherCode === "AAA1", "rate-limited teacher got nothing");

  // ---- join codes
  r = await asT("BBB1", { action: "setClassJoinCode", className: "8B" });
  const jc = r.joinCode; ok(/^[A-Z2-9]{6}$/.test(jc) && M.get("classJoinCodes/" + jc).open && M.get("classes/BBB1__8B").joinCode === jc, "join code made");
  await throws(asS("S5AAAA", { action: "joinClass", joinCode: "XXXXXX" }), "not-found", "bad join code");
  r = await asS("S5AAAA", { action: "joinClass", joinCode: jc.toLowerCase() });
  ok(r.status === "pending" && r.teacherName === "Bob Brown", "join pending");
  r = await asS("S5AAAA", { action: "myJoinRequest" }); ok(r.request && r.request.status === "pending", "my request");
  r = await asT("BBB1", { action: "listJoinRequests" });
  ok(r.requests.length === 1 && r.requests[0].name === "Tom Ray" && r.requests[0].from === "Ann Able", "teacher sees request");
  r = await asT("AAA1", { action: "listJoinRequests" }); ok(r.requests.length === 0, "other teacher doesn't");
  await asT("AAA1", { action: "reviewJoinRequests", studentCodes: ["S5AAAA"], approve: true }).then((x) => ok(x.skipped.length === 1, "A can't approve B's request"));
  r = await asT("BBB1", { action: "reviewJoinRequests", studentCodes: ["S5AAAA"], approve: true });
  ok(r.done.length === 1 && M.get("students/S5AAAA").teacherCode === "BBB1" && M.get("students/S5AAAA").className === "8B", "approved + moved");
  r = await asS("S5AAAA", { action: "myJoinRequest" }); ok(r.request.status === "approved", "student sees approved");
  r = await asS("S5AAAA", { action: "joinClass", joinCode: jc }); ok(r.status === "already", "already in class");
  // decline
  await asS("S3AAAA", { action: "joinClass", joinCode: jc });
  await asT("BBB1", { action: "reviewJoinRequests", studentCodes: ["S3AAAA"], approve: false });
  ok(M.get("joinRequests/S3AAAA").status === "declined" && M.get("students/S3AAAA").teacherCode === "AAA1", "declined");
  // closed code
  await asT("BBB1", { action: "setClassJoinCode", className: "8B", open: false });
  await throws(asS("S3AAAA", { action: "joinClass", joinCode: jc }), "failed-precondition", "closed code");
  // archiving closes requests + code
  r = await asT("BBB1", { action: "setClassJoinCode", className: "8B", regenerate: true });
  ok(r.joinCode !== jc && M.get("classJoinCodes/" + jc).open === false, "regenerated");
  await asS("S3AAAA", { action: "joinClass", joinCode: r.joinCode });
  await asT("BBB1", { action: "archiveClass", className: "8B", studentsAction: "keep" });
  ok(M.get("joinRequests/S3AAAA").status === "closed" && M.get("classJoinCodes/" + r.joinCode).open === false, "archive closes code + requests");
  await throws(asS("S3AAAA", { action: "joinClass", joinCode: r.joinCode }), "failed-precondition", "archived class code refused");

  // ---- moves log
  r = await asT("AAA1", { action: "listStudentMoves" });
  ok(r.moves.some((m) => m.dir === "out" && m.studentCode === "S1AAAA" && m.other === "Bob Brown"), "moves out listed");
  ok(!r.moves.some((m) => m.via === "class-change"), "own class changes not listed");
  r = await asT("BBB1", { action: "listStudentMoves" }); ok(r.moves.some((m) => m.dir === "in" && m.studentCode === "S5AAAA"), "moves in listed");

  // ---- duplicates
  r = await asT("BBB1", { action: "findPossibleDuplicates", names: [{ firstName: "mia", surname: "patel" }, { firstName: "Nobody", surname: "Here" }] });
  ok(r.matches[0].length === 2 && r.matches[0].every((m) => !m.yours && !m.studentCode && m.teacherName === "Ann Able"), "same-school dup, no codes " + JSON.stringify(r.matches[0]));
  ok(r.matches[1].length === 0, "no dup");
  r = await asT("CCC1", { action: "findPossibleDuplicates", names: [{ firstName: "Mia", surname: "Patel" }] });
  ok(r.matches[0].length === 0, "other school sees nothing");
  r = await asT("AAA1", { action: "findPossibleDuplicates", names: [{ firstName: "Mia", surname: "Patel" }] });
  ok(r.matches[0].length === 2 && r.matches[0][0].yours && r.matches[0][0].studentCode, "own dup with code");

  // ---- merge
  await throws(asT("BBB1", { action: "mergeStudents", keepCode: "S3AAAA", mergeCode: "S4AAAA" }), "permission-denied", "merge others denied");
  r = await asT("AAA1", { action: "mergeStudents", keepCode: "S3AAAA", mergeCode: "S4AAAA" });
  ok(r.moved.achievements === 1 && M.get("achievements/a1").studentCode === "S3AAAA" && M.get("achievements/a1").mergedFrom === "S4AAAA", "results re-pointed");
  ok(M.get("students/S4AAAA").mergedInto === "S3AAAA" && M.get("students/S4AAAA").active === false, "merged account archived");
  r = await exch("S4AAAA"); ok(r.profile.studentCode === "S3AAAA", "old code signs into kept account");
  await throws(asT("AAA1", { action: "mergeStudents", keepCode: "S3AAAA", mergeCode: "S4AAAA" }), "failed-precondition", "merge twice");
  r = await asT("AAA1", { action: "findPossibleDuplicates", names: [{ firstName: "Mia", surname: "Patel" }] });
  ok(r.matches[0].length === 1, "merged account no longer a duplicate");

  // ---- reissue
  await throws(asT("BBB1", { action: "reissueStudentCode", studentCode: "S3AAAA" }), "permission-denied", "reissue others denied");
  M.revoked.length = 0;
  r = await asT("AAA1", { action: "reissueStudentCode", studentCode: "S3AAAA" });
  const n1 = r.loginCode; ok(n1 && n1 !== "S3AAAA" && M.revoked.includes("student:S3AAAA"), "reissued");
  await throws(exch("S3AAAA"), "permission-denied", "old id code replaced");
  r = await exch(n1); ok(r.profile.studentCode === "S3AAAA" && r.profile.loginCode === n1, "new code signs in to same account");
  r = await exch("S4AAAA"); ok(r.profile.studentCode === "S3AAAA" && r.profile.loginCode === n1, "merged code still works after reissue");
  r = await asT("AAA1", { action: "reissueStudentCode", studentCode: "S3AAAA" });
  await throws(exch(n1), "permission-denied", "previous reissued code retired");
  const n2 = r.loginCode; r = await exch(n2); ok(r.profile.studentCode === "S3AAAA", "second reissue works");
  // add by the new login code
  r = await asT("BBB1", { action: "addStudentsByCode", className: "8C", entries: [{ code: n2, name: "Mia Patel" }] });
  ok(r.added.length === 1 && r.added[0].loginCode === n2 && M.get("students/S3AAAA").teacherCode === "BBB1", "add by reissued code");
  r = await asT("CCC1", { action: "addStudentsByCode", className: "9C", entries: [] }).catch((e) => e);
  ok(r.code === "invalid-argument" || r.code === "resource-exhausted", "empty entries refused");

  // ---- tasks for some students (2026-12-03)
  const ct = (tc, data) => idx.createDashboardTask({ auth: { token: { role: "teacher", teacherCode: tc } }, data });
  M.put("students/G1AAAA", { studentCode: "G1AAAA", firstName: "Gus", surname: "One", className: "9G", teacherCode: "AAA1", active: true });
  M.put("students/G2AAAA", { studentCode: "G2AAAA", firstName: "Gia", surname: "Two", className: "9G", teacherCode: "AAA1", active: true });
  M.put("students/G3AAAA", { studentCode: "G3AAAA", firstName: "Gil", surname: "Three", className: "9G", teacherCode: "AAA1", active: true });
  r = await ct("AAA1", { className: "9G", quizzes: [{ toolId: "q1", title: "Q1", launchUrl: "/q1?level=spicy" }], studentCodes: ["g1aaaa", "G2AAAA", "S5AAAA", "NOPE99"] });
  const gt = r.created[0];
  ok(gt.active === "some" && JSON.stringify(gt.studentCodes) === '["G1AAAA","G2AAAA"]' && gt.studentCount === 2, "group task keeps only own students: " + JSON.stringify(gt.studentCodes));
  await throws(ct("AAA1", { className: "9G", quizzes: [{ toolId: "q1" }], studentCodes: ["S5AAAA"] }), "invalid-argument", "group of only other teachers' students refused");
  r = await ct("AAA1", { className: "9G", quizzes: [{ toolId: "q2", title: "Q2" }] });
  ok(r.created[0].active === true && !r.created[0].studentCodes, "whole-class task unchanged");
  r = await asS("G1AAAA", { action: "myTasks" });
  ok(r.tasks.length === 1 && r.tasks[0].toolId === "q1" && !("studentCodes" in r.tasks[0]), "student gets own group task, no codes");
  r = await asS("G3AAAA", { action: "myTasks" }); ok(r.tasks.length === 0, "student outside the group gets nothing");
  await idx.setDashboardTaskActive({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { assignmentId: gt.assignmentId, active: false } });
  r = await asS("G1AAAA", { action: "myTasks" }); ok(r.tasks.length === 0, "removed group task gone");
  r = await idx.setDashboardTaskActive({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { assignmentId: gt.assignmentId, active: true } });
  ok(r.active === "some", "re-activated group task stays some");
  // archive + undo keeps it a group task
  await idx.createClass({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { name: "9G" } });
  r = await asT("AAA1", { action: "archiveClass", className: "9G", studentsAction: "keep" });
  ok(M.get("dashboardAssignments/" + gt.assignmentId).active === false, "archive closes group task");
  await asT("AAA1", { action: "unarchiveClass", classId: r.archivedClassId });
  ok(M.get("dashboardAssignments/" + gt.assignmentId).active === "some", "undo archive restores it as some, not true");
  // a student who moves to another teacher no longer sees the old teacher's group task
  await asT("BBB1", { action: "addStudentsByCode", className: "8B", entries: [{ code: "G1AAAA", name: "Gus One" }] });
  r = await asS("G1AAAA", { action: "myTasks" }); ok(r.tasks.length === 0, "moved student: old teacher's group task gone");

  // ---- scheduled tasks (2026-12-03)
  const ut = (data) => idx.updateDashboardTask({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data });
  const sa = (id, on) => idx.setDashboardTaskActive({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { assignmentId: id, active: on } });
  M.put("students/H1AAAA", { studentCode: "H1AAAA", firstName: "Hal", surname: "One", className: "9H", teacherCode: "AAA1", active: true });
  M.put("students/H2AAAA", { studentCode: "H2AAAA", firstName: "Hat", surname: "Two", className: "9H", teacherCode: "AAA1", active: true });
  M.put("students/H3AAAA", { studentCode: "H3AAAA", firstName: "Hob", surname: "Three", className: "9H", teacherCode: "BBB1", active: true });   // same class name, another teacher
  const T0 = Date.now(), MON = T0 + 3 * 86400000, DUE = T0 + 7 * 86400000;
  r = await ct("AAA1", { className: "9H", quizzes: [{ toolId: "s1", title: "S1" }, { toolId: "s2", title: "S2" }], showAt: MON, dueAt: DUE });
  const sch = r.created[0];
  ok(r.created.length === 2 && sch.active === "later" && sch.showAt === MON && sch.assignedAt === MON && sch.setAt >= T0, "scheduled task: later, assignedAt = showAt: " + JSON.stringify({ a: sch.active, s: sch.showAt === MON }));
  r = await ct("AAA1", { className: "9H", quizzes: [{ toolId: "s3" }], showAt: T0 + 20000 });
  ok(r.created[0].active === true && !r.created[0].showAt, "a time under a minute away = now");
  await throws(ct("AAA1", { className: "9H", quizzes: [{ toolId: "s4" }], showAt: MON, dueAt: MON - 3600000 }), "invalid-argument", "due before it shows refused");
  await throws(ct("AAA1", { className: "9H", quizzes: [{ toolId: "s4" }], showAt: T0 + 500 * 86400000 }), "invalid-argument", "more than a year ahead refused");
  r = await asS("H1AAAA", { action: "myTasks" }); ok(!r.tasks.some((t) => /^s[12]$/.test(t.toolId)), "before its time: students don't get it");
  // its time comes
  M.put("dashboardAssignments/" + sch.assignmentId, { ...M.get("dashboardAssignments/" + sch.assignmentId), showAt: T0 - 1000, assignedAt: T0 - 1000 });
  r = await asS("H1AAAA", { action: "myTasks" }); ok(r.tasks.some((t) => t.toolId === "s1") && !r.tasks.some((t) => t.toolId === "s2"), "after its time: the class's students get it (only that one): " + r.tasks.map((t) => t.toolId).join());
  r = await asS("H3AAAA", { action: "myTasks" }); ok(!r.tasks.some((t) => t.toolId === "s1"), "same class name, another teacher: not theirs");
  r = await asS("G3AAAA", { action: "myTasks" }); ok(!r.tasks.some((t) => t.toolId === "s1"), "another class: not theirs");
  // group + scheduled
  r = await ct("AAA1", { className: "9H", quizzes: [{ toolId: "s5" }], showAt: MON, studentCodes: ["H2AAAA"] });
  const gs = r.created[0];
  ok(gs.active === "some" && gs.showAt === MON, "group + scheduled stays some, keeps showAt");
  r = await asS("H2AAAA", { action: "myTasks" }); ok(!r.tasks.some((t) => t.toolId === "s5"), "scheduled group task hidden until its time");
  // change when it shows
  const s2 = M.get("dashboardAssignments/" + (await (async () => { const all = [...M.store.entries()].find(([k, v]) => k.startsWith("dashboardAssignments/") && v.toolId === "s2"); return all[1].assignmentId; })()));
  r = await ut({ assignmentId: s2.assignmentId, showAt: MON + 86400000 });
  let d2 = M.get("dashboardAssignments/" + s2.assignmentId);
  ok(d2.showAt === MON + 86400000 && d2.assignedAt === MON + 86400000 && d2.active === "later" && d2.dueAt === DUE, "moved a day later; due date kept (not sent)");
  await throws(ut({ assignmentId: s2.assignmentId, showAt: DUE + 86400000 }), "invalid-argument", "can't move it past its due date");
  r = await ut({ assignmentId: s2.assignmentId, showAt: null });
  d2 = M.get("dashboardAssignments/" + s2.assignmentId);
  ok(d2.active === true && d2.showAt <= Date.now() && d2.assignedAt === d2.showAt, "show now: active true");
  await throws(ut({ assignmentId: s2.assignmentId, showAt: MON }), "failed-precondition", "can't hide a task students can already see");
  r = await ut({ assignmentId: s2.assignmentId, dueAt: DUE + 86400000 });
  ok(M.get("dashboardAssignments/" + s2.assignmentId).dueAt === DUE + 86400000, "due date still editable");
  r = await ut({ assignmentId: gs.assignmentId, showAt: null });
  ok(M.get("dashboardAssignments/" + gs.assignmentId).active === "some", "group task shown now stays some");
  // remove + restore
  r = await ct("AAA1", { className: "9H", quizzes: [{ toolId: "s6" }], showAt: MON });
  const s6 = r.created[0].assignmentId;
  await sa(s6, false); r = await sa(s6, true); ok(r.active === "later", "restored before its time: later again");
  M.put("dashboardAssignments/" + s6, { ...M.get("dashboardAssignments/" + s6), showAt: T0 - 5000 });
  await sa(s6, false); r = await sa(s6, true); ok(r.active === true, "restored after its time: true");
  // archive + undo
  r = await ct("AAA1", { className: "9H", quizzes: [{ toolId: "s7" }], showAt: MON });
  const s7 = r.created[0].assignmentId;
  await idx.createClass({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { name: "9H" } });
  r = await asT("AAA1", { action: "archiveClass", className: "9H", studentsAction: "keep" });
  ok(M.get("dashboardAssignments/" + s7).active === false, "archive closes a scheduled task");
  await asT("AAA1", { action: "unarchiveClass", classId: r.archivedClassId });
  ok(M.get("dashboardAssignments/" + s7).active === "later", "undo archive: later again");

  // ---- sharing a class (2026-12-03)
  const sh = (tc, data) => idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: tc } }, data: { action: "share", ...data } });
  const ctT = (tc, data) => idx.createDashboardTask({ auth: { token: { role: "teacher", teacherCode: tc } }, data });
  M.put("teachers/OWN1", { teacherName: "Olive Owner", school: "Coffs Harbour High School", schoolId: "ACARA-1", suburb: "Coffs Harbour", email: "olive@school.edu.au", active: true });
  M.put("teachers/COT1", { teacherName: "Colin Cot", school: "Coffs Harbour High", schoolId: "ACARA-1", email: "colin@school.edu.au", active: true });
  M.put("teachers/HDT1", { teacherName: "Hana Head", school: "Coffs Harbour High School", suburb: "Coffs Harbour", email: "Hana@School.edu.au", active: true });
  M.put("teachers/FAR1", { teacherName: "Far Away", school: "Other High", schoolId: "ACARA-9", email: "far@school.edu.au", active: true });
  M.put("teachers/NOS1", { teacherName: "No School", email: "nos@school.edu.au", active: true });
  M.put("classes/OWN1__8X", { classId: "OWN1__8X", name: "8X", teacherCode: "OWN1", active: true });
  M.put("classes/OWN1__9X", { classId: "OWN1__9X", name: "9X", teacherCode: "OWN1", active: true });
  for (const [c, cl] of [["X1AAAA", "8X"], ["X2AAAA", "8X"], ["X3AAAA", "9X"]]) M.put("students/" + c, { studentCode: c, firstName: c.slice(0, 2), surname: "S", name: c.slice(0, 2) + " S", className: cl, teacherCode: "OWN1", active: true, lastLoginAt: { seconds: 1700000000 } });
  M.put("achievements/ax1", { studentCode: "X1AAAA", studentName: "X1 S", className: "8X", teacherCode: "OWN1", tool: "equations-student-quiz", score: 7, total: 10, percent: 70, createdAt: { seconds: 1764000000 } });
  M.put("achievements/ax2", { studentCode: "X3AAAA", studentName: "X3 S", className: "9X", teacherCode: "OWN1", tool: "equations-student-quiz", score: 9, total: 10, percent: 90 });
  M.put("achievements/ax3", { studentCode: "X1AAAA", studentName: "X1 S", className: "8X", teacherCode: "SOMEONE", tool: "equations-student-quiz", score: 2, total: 10, percent: 20 });
  await throws(sh("OWN1", { className: "8X", email: "far@school.edu.au", level: "view" }), "not-found", "another school's teacher: refused");
  await throws(sh("OWN1", { className: "8X", email: "nobody@school.edu.au", level: "view" }), "not-found", "unknown email: the same refusal");
  await throws(sh("OWN1", { className: "8X", email: "olive@school.edu.au" }), "invalid-argument", "own email refused");
  await throws(sh("NOS1", { className: "8X", email: "olive@school.edu.au" }), "failed-precondition", "a teacher with no school must add it first");
  await throws(sh("OWN1", { className: "7Z", email: "colin@school.edu.au" }), "not-found", "a class you don't have");
  r = await sh("OWN1", { className: "8x", email: " Colin@School.edu.au ", level: "view" });
  const sx1 = r.shares[0];
  ok(sx1.className === "8X" && sx1.level === "view" && sx1.sharedWithName === "Colin Cot" && !JSON.stringify(r).includes("COT1") && !JSON.stringify(r).includes("OWN1"), "shared by email (same school ID), no teacher codes in the reply: " + JSON.stringify(r));
  r = await sh("OWN1", { classNames: ["8X", "9X"], email: "hana@school.edu.au", level: "view" });
  ok(r.shares.length === 2 && r.sharedWithName === "Hana Head", "head teacher: both classes in one go (same name + suburb, email stored in another case)");
  r = await sh("OWN1", { className: "8X", email: "colin@school.edu.au", level: "view" });
  ok(r.shares[0].shareId === sx1.shareId, "sharing again with the same teacher doesn't duplicate");
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "OWN1" } }, data: { action: "list" } });
  ok(r.mine.length === 3 && r.withMe.length === 0 && r.mine.every((x) => x.sharedWithEmail && !("sharedWith" in x)), "owner's list");
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { action: "list" } });
  ok(r.withMe.length === 1 && r.withMe[0].ownerName === "Olive Owner" && !("sharedWithEmail" in r.withMe[0]), "shared teacher's list");
  // View data: no codes
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { action: "data" } });
  const v = r.shares[0]; const vj = JSON.stringify(r);
  ok(v.students.length === 2 && v.records.length === 1 && !/X1AAAA|X2AAAA|X3AAAA|OWN1|COT1/.test(vj), "view data: the class's students and its results only, no login or teacher codes");
  ok(v.records[0].studentCode === v.students.find((x) => x.firstName === "X1").studentCode && /^v[0-9a-f]{12}$/.test(v.records[0].studentCode), "stand-in codes join results to students");
  ok(v.records[0].createdAtClient && typeof v.students[0].lastLoginAt === "number", "dates as plain values: " + JSON.stringify([v.records[0].createdAtClient, v.students[0].lastLoginAt]));
  ok(!v.students.some((x) => "loginCode" in x), "no login codes at View");
  // View can't act
  await throws(ctT("COT1", { shareId: sx1.shareId, quizzes: [{ toolId: "q9" }] }), "permission-denied", "View can't set tasks");
  await throws(idx.createStudentForTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { shareId: sx1.shareId, firstName: "New", surname: "One" } }), "permission-denied", "View can't add students");
  // only the owner changes the level
  await throws(sh("COT1", { action: "setLevel", shareId: sx1.shareId, level: "coteach" }), "not-found", "shared teacher can't raise their own level");
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "OWN1" } }, data: { action: "setLevel", shareId: sx1.shareId, level: "coteach" } });
  ok(r.level === "coteach", "owner makes it Co-teach");
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { action: "data" } });
  ok(r.shares[0].students.some((x) => x.studentCode === "X1AAAA" && x.loginCode === "X1AAAA") && r.shares[0].records[0].studentCode === "X1AAAA" && !JSON.stringify(r).includes("OWN1"), "Co-teach data: real login codes, still no teacher code");
  // Co-teach acts as the owner
  r = await ctT("COT1", { shareId: sx1.shareId, className: "9X", quizzes: [{ toolId: "q9", title: "Q9" }], studentCodes: ["X1AAAA", "X3AAAA"] });
  const ct1 = r.created[0]; const stored = M.get("dashboardAssignments/" + ct1.assignmentId);
  ok(stored.teacherCode === "OWN1" && stored.className === "8X" && stored.setByName === "Colin Cot" && JSON.stringify(stored.studentCodes) === '["X1AAAA"]' && !("teacherCode" in ct1), "co-teacher's task: the owner's, for the shared class only (9X and its student ignored), no code back");
  r = await asS("X1AAAA", { action: "myTasks" }); ok(r.tasks.some((t) => t.toolId === "q9"), "the student gets the co-teacher's task");
  await idx.setDashboardTaskActive({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { assignmentId: ct1.assignmentId, active: false, shareId: sx1.shareId } });
  ok(M.get("dashboardAssignments/" + ct1.assignmentId).active === false, "co-teacher removes a shared-class task");
  r = await ctT("OWN1", { className: "9X", quizzes: [{ toolId: "q8" }] });
  await throws(idx.setDashboardTaskActive({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { assignmentId: r.created[0].assignmentId, active: false, shareId: sx1.shareId } }), "permission-denied", "but not one for another class");
  r = await idx.createStudentForTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { shareId: sx1.shareId, firstName: "New", surname: "Kid", className: "ZZZ" } });
  ok(M.get("students/" + r.studentCode).teacherCode === "OWN1" && r.className === "8X" && !("teacherCode" in r) && M.get("students/" + r.studentCode).addedByName === "Colin Cot", "co-teacher adds a student to the shared class, as the owner's");
  // school changes stop it
  M.put("teachers/COT1", { ...M.get("teachers/COT1"), schoolId: "ACARA-9" });
  await throws(ctT("COT1", { shareId: sx1.shareId, quizzes: [{ toolId: "q9" }] }), "permission-denied", "moved school: co-teach refused");
  r = await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { action: "data" } });
  ok(r.shares[0].schoolOk === false && r.shares[0].students.length === 0, "moved school: no data");
  M.put("teachers/COT1", { ...M.get("teachers/COT1"), schoolId: "ACARA-1" });
  // ending
  await throws(sh("FAR1", { action: "stop", shareId: sx1.shareId }), "not-found", "a stranger can't stop it");
  await idx.shareTeacher({ auth: { token: { role: "teacher", teacherCode: "COT1" } }, data: { action: "stop", shareId: sx1.shareId } });
  ok(M.get("classShares/" + sx1.shareId).active === false && M.get("classShares/" + sx1.shareId).endedReason === "left", "the shared teacher leaves");
  await throws(ctT("COT1", { shareId: sx1.shareId, quizzes: [{ toolId: "q9" }] }), "permission-denied", "after it ends: nothing");
  // archive ends the head teacher's share; undo brings it back
  const h8 = [...M.store.entries()].find(([k, x]) => k.startsWith("classShares/") && x.sharedWith === "HDT1" && x.className === "8X");
  r = await asT("OWN1", { action: "archiveClass", className: "8X", studentsAction: "keep" });
  ok(M.get(h8[0]).active === false && M.get(h8[0]).endedReason === "archived", "archiving the class ends its shares");
  await asT("OWN1", { action: "unarchiveClass", classId: r.archivedClassId });
  ok(M.get(h8[0]).active === true && !M.get(h8[0]).endedReason, "undoing the archive brings the share back");
  // removing a class ends its shares
  await idx.setClassActive({ auth: { token: { role: "teacher", teacherCode: "OWN1" } }, data: { classId: "OWN1__9X", active: false } });
  const h9 = [...M.store.entries()].find(([k, x]) => k.startsWith("classShares/") && x.sharedWith === "HDT1" && x.className === "9X");
  ok(M.get(h9[0]).active === false, "removing a class ends its shares");
  // rate limit
  M.put("rateLimits/share_OWN1", { windowStart: Date.now(), count: 30 });
  await throws(sh("OWN1", { className: "8X", email: "colin@school.edu.au" }), "resource-exhausted", "30 lookups an hour");

  // ---- createStudent still fine
  r = await idx.createStudentForTeacher({ auth: { token: { role: "teacher", teacherCode: "AAA1" } }, data: { firstName: "New", surname: "Kid", className: "7MA2" } });
  ok(/^[A-Z2-9]{6}$/.test(r.studentCode) && M.get("students/" + r.studentCode), "create student");

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
