# DUPLICATE-STUDENT PREVENTION — match keys, year level, "Add to my class", Transfers (2026-12-21)

Design and decisions: project doc `claude/duplicate-students-design.md`. Needs a FUNCTIONS DEPLOY first, then the website. No Firestore rules change (new collections are default-deny).

**What it does.** When a teacher adds a student (one, or a pasted list), the server looks for the same student at the same school (same first name, same surname or a close one, ranked by year level). The review shows name, year level, class, teacher and last-active month. For a student of another teacher at the same school the teacher can press **Add to my class** without the student's code:
- student waiting in an archived class ("7MA2 (2026)"), or whose teacher's account is closed → moved at once (logged as `claim`), login code shown;
- student in another teacher's current class → a **transfer request** that teacher approves in Bring Students In › **Transfers** (badge on the tile). Approving moves the student (`via:"transfer"`); earlier results stay with the old teacher; requests close after 30 days.
Nothing blocks: "Tick to make a NEW account anyway" stays.

**Server** (`game-platforms/mills-maths-adventure-source/functions/`)
- `matchCore.js` (NEW, pure): `stampFields` (`firstKey`, `lastKey`, `nameKey`, `schoolKey`, `matchVersion`), year-level schemes AU/NZ/UK/US (`SCHEMES`, cut-over 1 Dec AU/NZ, 1 Jul UK/US), `levelFields`/`levelIn`/`levelNow`, `levelFromClassName`, `matchStudents` (all matching rules; bump `MATCH_VERSION` when they change), `isWaitingClassName`.
- `rollover.js`: `findPossibleDuplicates` rewritten (school-scoped query on `schoolKey`+`firstKey`, no more 300-record cap across all schools; legacy fallback while `LEGACY_FALLBACK` is true), new teacher actions `claimStudent`, `listTransfers`, `reviewTransfers`, `cancelTransfer`, `stampMine`, `setLevels`, `levelInfo`. New collections `claimCandidates/{token}` (20 min, handed out by the check; the browser NEVER receives another teacher's student code) and `transferRequests/{randomId}` (ids hold no codes; teacher codes are credentials). `moveStudent` re-stamps `schoolKey`.
- `index.js`: `createStudentForTeacher` stamps keys, `schoolId` and an optional level (`yearLevel`, `schoolYear`); `updateStudentForTeacher` re-stamps on rename and can re-base the level; `updateMyTeacherProfile` re-stamps `schoolKey` on a school change.
- Student fields: `entryLevel`, `entrySchoolYear`, `levelOffset`, `levelScheme` (facts, never "current level"; `levelNow()` computes it). Year level is for identification only: it never drives content (the site is stage and outcome based).

**Teacher Platform** (`portal/teacher/index.html`): Add Student has "Year level in 2027" (optional, pre-filled from the class name), the duplicate review has Add to my class, Bring Students In has Transfers, "Set year levels" (for older students) is offered from Add Student. `stampMine` runs quietly once per sign-in.

**Roll out**
1. `cd game-platforms/mills-maths-adventure-source && firebase deploy --only functions:rolloverTeacher,functions:createStudentForTeacher,functions:updateStudentForTeacher,functions:updateMyTeacherProfile --project mills-maths-tools`
2. Publish the website (GitHub Desktop).
3. `node tools/dup-report/backfill.js` (dry run) then `--write`: stamps match keys on every existing student (needs the service-account key, outside the repo; delete the key after).
4. Later: set `LEGACY_FALLBACK = false` in `rollover.js` and redeploy `rolloverTeacher`.
5. Optional: in the Firebase console add a TTL policy on `claimCandidates.expireAt` (expired tokens are ignored anyway).

**Tests.** `node tools/rollover-tests/match.test.js` (65), `claims.test.js` (50), `functions.test.js` (148, unchanged), `python3 tools/rollover-tests/test_dupes.py` (30; server running, re-seeds). `test_teacher_upgrades.py` has 2 date-dependent failures (its tasks were seeded around 2 Dec 2026).

**Not built (decided to wait):** the retention job (12 months inactive → notify → delete everything, no de-identified results kept; needs a reliable last-activity signal first: sign-in times only began on the 3 Dec deploy), a server-side refusal to create a strong duplicate without confirmation, removing existing Coffs Harbour duplicates (Jeff will do that himself), UK/US class-year labels.
