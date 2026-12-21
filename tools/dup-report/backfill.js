#!/usr/bin/env node
"use strict";
// One-off: stamp the match keys (nameKey, firstKey, lastKey, schoolKey, matchVersion) on EVERY student that
// lacks them, so the school-scoped duplicate check finds them. Does NOT invent year levels.
//   node tools/dup-report/backfill.js            → dry run: says how many it WOULD stamp, writes nothing
//   node tools/dup-report/backfill.js --write    → stamps them
// Needs the same credentials as report.js. Safe to run twice (it skips students already stamped).
// After it has run on live data, set LEGACY_FALLBACK = false in functions/rollover.js (see the design doc).
const path = require("path");
const FN = path.resolve(__dirname, "../../game-platforms/mills-maths-adventure-source/functions");
const match = require(FN + "/matchCore.js");
const core = require(FN + "/rolloverCore.js");
const admin = require(FN + "/node_modules/firebase-admin");
const write = process.argv.includes("--write");
admin.initializeApp({ projectId: "mills-maths-tools" });
const db = admin.firestore();

(async () => {
  const snap = await db.collection("students").select("firstName", "surname", "name", "school", "matchVersion", "schoolKey").get();
  const todo = snap.docs.filter((d) => {
    const v = d.data();
    return v.matchVersion !== match.MATCH_VERSION || (v.schoolKey || "") !== (core.schoolKey(v.school) || "");
  });
  console.log(`${snap.size} students read; ${todo.length} need match keys${write ? "" : " (dry run: nothing written, add --write to stamp)"}.`);
  if (write) {
    for (let i = 0; i < todo.length; i += 400) {
      const batch = db.batch();
      todo.slice(i, i + 400).forEach((d) => batch.update(d.ref, match.stampFields(d.data())));
      await batch.commit();
      console.log(`  stamped ${Math.min(i + 400, todo.length)} / ${todo.length}`);
    }
    console.log("Done.");
  }
  process.exit(0);
})().catch((e) => { console.error(e && e.message ? e.message : e); process.exit(1); });
