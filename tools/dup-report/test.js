"use strict";
const assert = require("assert");
const { analyse, editDistance } = require("./analyse.js");
const NOW = Date.UTC(2026, 11, 21), D = 86400000, ago = (n) => ({ toMillis: () => NOW - n * D });
const S = (id, first, surname, extra) => ({ id, data: Object.assign({ firstName: first, surname, school: "Coffs Harbour HS", className: "7MA1", teacherName: "T", active: true, lastLoginAt: ago(10), createdAt: ago(400) }, extra) });
const rows = [
  S("A1", "Sam", "O'Brien-Smith"), S("A2", "sam", "OBrien Smith", { lastLoginAt: ago(400), createdAt: ago(500) }), // exact (punctuation/case), one idle
  S("B1", "Mia", "Nguyen"), S("B2", "Mia", "Nguyn"),                       // typo
  S("C1", "Leo", "Taylor"), S("C2", "Leo", ""),                            // missing surname
  S("D1", "Zoe", "Lee"), S("D2", "Zoe", "Li"),                             // short surnames: NOT similar
  S("E1", "Ava", "Jones", { school: "Other Primary School" }), S("E2", "Ava", "Jones", { school: "Coffs Harbour High School" }), // different schools: exact only if same school
  S("F1", "Kai", "Ray", { mergedInto: "F2" }), S("F2", "Kai", "Ray"),     // merged away is ignored
  S("G1", "Old", "Kid", { lastLoginAt: ago(800), createdAt: ago(900) }),   // 24m idle
  S("H1", "New", "Kid", { lastLoginAt: undefined, loginCount: 0, createdAt: ago(5) }), // never signed in
  S("I1", "Gone", "Kid", { active: false }),
];
const R = analyse(rows, NOW), T = R.totals;
assert.strictEqual(T.mergedAway, 1);
assert.strictEqual(T.exactGroups, 1, "only Sam O'Brien-Smith is an exact group");
assert.strictEqual(T.exactExtra, 1);
assert.strictEqual(T.exactWithIdleOne, 1);
assert.strictEqual(T.similarPairs, 2, "Nguyen/Nguyn and Leo Taylor/Leo (no surname); Lee/Li is too short");
assert.strictEqual(T.removed, 1);
assert.strictEqual(T.dormant12, 2, "A2 (400 days) and G1 (800 days)");
assert.strictEqual(T.dormant24, 1, "only G1");
assert.strictEqual(T.neverSignedIn, 1, "only New Kid");
assert.strictEqual(analyse([], NOW).totals.students, 0);
assert.strictEqual(editDistance("nguyen", "nguyn", 1), 1);
assert.ok(R.pairs.every((p) => p.a && p.b));
assert.strictEqual(R.exactPairs.sameTeacherSameClass, 0);
assert.strictEqual(R.exactPairs.differentTeachers, 1, "no teacherCode on the test rows counts as different");
assert.ok(R.oldestCreated > 0 && R.earliestLogin > 0 && Object.keys(R.createdByMonth).length > 0);
console.log("dup-report: all checks passed");
