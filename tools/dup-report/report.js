#!/usr/bin/env node
"use strict";
// READ-ONLY. Counts probable duplicate students and dormant accounts per school.
//   node tools/dup-report/report.js                      → counts only (no names) on screen
//   node tools/dup-report/report.js --detail ~/Desktop/dup-detail.csv
//                                                         → also writes a CSV WITH NAMES.
// The CSV holds children's names: write it OUTSIDE this repo (the repo is public).
// Needs Google credentials on this computer: `gcloud auth application-default login`
// (or GOOGLE_APPLICATION_CREDENTIALS), and the functions' node_modules (npm install there).
const fs = require("fs");
const path = require("path");
const { analyse } = require("./analyse.js");

const args = process.argv.slice(2);
const di = args.indexOf("--detail");
const detail = di >= 0 ? path.resolve(args[di + 1] || "") : null;
if (di >= 0 && (!args[di + 1] || args[di + 1].startsWith("--"))) { console.error("--detail needs a file path, e.g. --detail ~/Desktop/dup-detail.csv"); process.exit(2); }
if (detail && detail.startsWith(path.resolve(__dirname, "../.."))) { console.error("Refusing to write names inside the repo (it is public). Choose a path outside it."); process.exit(2); }

const admin = require("../../game-platforms/mills-maths-adventure-source/functions/node_modules/firebase-admin");
admin.initializeApp({ projectId: "mills-maths-tools" });
const db = admin.firestore();

const csv = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
const when = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : "");

(async () => {
  const snap = await db.collection("students")
    .select("firstName", "surname", "name", "school", "className", "teacherName", "active", "mergedInto", "lastLoginAt", "loginCount", "createdAt", "teacherCode")
    .get();
  const rows = snap.docs.map((d) => ({ id: d.id, data: d.data() }));
  const R = analyse(rows, Date.now());
  const T = R.totals;
  console.log(`\nStudent accounts read: ${rows.length} (${T.mergedAway} already merged away)`);
  console.log(`Schools: ${T.schools}   Live students: ${T.students}   Removed: ${T.removed}`);
  console.log(`Never signed in: ${T.neverSignedIn}   Idle 12+ months: ${T.dormant12}   Idle 24+ months: ${T.dormant24}`);
  console.log(`Same name twice in one school: ${T.exactGroups} groups (${T.exactExtra} extra accounts), ${T.exactWithIdleOne} of them with an account idle 6+ months`);
  console.log(`Similar names (typo / short or missing surname): ${T.similarPairs} pairs\n`);
  const X = R.exactPairs, dt = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : "none");
  console.log(`Exact-name pairs: same teacher + same class ${X.sameTeacherSameClass}, same teacher other class ${X.sameTeacherOtherClass}, different teachers ${X.differentTeachers}`);
  console.log(`  of those pairs: both never signed in ${X.bothNeverSignedIn}, one never signed in ${X.oneNeverSignedIn}`);
  console.log(`Oldest account created ${dt(R.oldestCreated)}; earliest recorded sign-in ${dt(R.earliestLogin)}`);
  console.log("Accounts created per month: " + Object.keys(R.createdByMonth).sort().map((m) => `${m}:${R.createdByMonth[m]}`).join("  ") + "\n");
  console.log("Top schools by likely duplicates (school name, students, extra exact, similar, idle 12m+):");
  R.schools.slice(0, 15).forEach((s) => console.log(`  ${s.school.slice(0, 40).padEnd(40)} ${String(s.students).padStart(5)} ${String(s.exactExtra).padStart(5)} ${String(s.similarPairs).padStart(5)} ${String(s.dormant12).padStart(5)}`));
  if (detail) {
    const head = ["kind", "school", "a_code", "a_name", "a_class", "a_teacher", "a_last_active", "b_code", "b_name", "b_class", "b_teacher", "b_last_active"];
    const lines = [head.join(",")].concat(R.pairs.map((p) => [p.kind, p.school,
      p.a.id, `${p.a.first} ${p.a.last}`.trim(), p.a.className, p.a.teacherName, when(p.a.lastActivityMs),
      p.b.id, `${p.b.first} ${p.b.last}`.trim(), p.b.className, p.b.teacherName, when(p.b.lastActivityMs)].map(csv).join(",")));
    fs.writeFileSync(detail, lines.join("\n") + "\n");
    console.log(`\nDetail (with names) written to ${detail}. Keep it private; delete it when finished.`);
  }
  process.exit(0);
})().catch((e) => { console.error(e && e.message ? e.message : e); process.exit(1); });
