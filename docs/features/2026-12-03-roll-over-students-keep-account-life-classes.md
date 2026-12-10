# ROLL-OVER — STUDENTS KEEP ONE ACCOUNT FOR LIFE; CLASSES CHANGE. NEEDS A FUNCTIONS DEPLOY (NO RULES CHANGE)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03): ROLL-OVER — STUDENTS KEEP ONE ACCOUNT FOR LIFE; CLASSES CHANGE. NEEDS A FUNCTIONS DEPLOY (NO RULES CHANGE).**
Project doc `claude/rollover-design.md`. Tests: `tools/rollover-tests/` (README there: 84 function checks, 43 end-to-end).
* **Server: `functions/rollover.js` + pure `rolloverCore.js`.** Two callables, each a dispatcher on `action`:
  `rolloverTeacher` (archiveClass, unarchiveClass, addStudentsByCode, setClassJoinCode, listJoinRequests,
  reviewJoinRequests, listStudentMoves, findPossibleDuplicates, mergeStudents, reissueStudentCode) and
  `rolloverStudent` (joinClass, myJoinRequest, cancelJoinRequest). New collections `studentLogins`, `classJoinCodes`,
  `joinRequests/{studentCode}`, `studentMoves` are written and read ONLY by these functions (default-deny for clients).
* **The account id (students doc id) never changes.** `exchangeStudentCode` resolves the typed code with
  `rollover.resolveStudent`: the id itself, a reissued code (`studentLogins/{code}` → account; the doc gets `loginCode` +
  `idRetired`, the old code is refused as "replaced"), or a merged account's code (`mergedInto` → the kept account). Claims
  always carry the account id; `profile.loginCode` is the code on the student's current card. **Show `loginCode ||
  studentCode` wherever a code is shown to a teacher or handed to the game/quizzes** (cards, CSV, Send Codes, roster,
  student portal `myCode()`, the Adventure link and the quiz hand-off already do).
* **Moving a student = `moveStudent()` only**: teacher/class/school on the student doc, `classHistory`, a `studentMoves` log
  doc, `adventureProgress` teacher/class, supersedes a pending join request, and REVOKES the student's refresh tokens so a
  signed-in device has to sign in again (or it would keep stamping results with the old teacher). Results are never
  re-stamped: new results carry the new teacher, old ones stay with the old teacher. Only `mergeStudents` (both accounts the
  caller's) re-points achievements / adventureAttempts / binTossThrows.
* **Archive a class**: the doc moves to `classes/T__NAME (YEAR)` (`archived:true`, `active:false`, `originalName`,
  `rosterSnapshot`, `closedTasks`), the original doc is deleted, open dashboard/adventure tasks close and take the archived
  name, its join code + pending requests close. Students: keep (className becomes "8MA2 (2026)" = "Not in a current
  class"), move, or remove (`archivedVia`). `unarchiveClass` undoes all of it. Classes now carry `year` (createClass takes it).
* **Safeguards**: add-by-code needs code AND name (first name exact, surname at least its first letter), the same message for
  a wrong name or unknown code, 15 wrong pairs per teacher per hour; joins 10 per student per hour, codes close after 30 days,
  every join approved by the teacher; another teacher is named only at the same school ("a teacher at another school");
  duplicate check gives codes only for the caller's own students.
* **Teacher Platform**: "Bring Students In" tile (requests · add by code · class join codes) with a badge; end-of-year banner
  (15 Nov–end Feb, or requests waiting) → Roll over guide (`openRollover`); Add Class has Year, 🔑 Join code, 🗄️ Archive;
  Add Student checks names first (`asCheckDupes`) and has an "Already on Mills Maths Tools" tab; Students & Classes chips
  📦 Not in a current class · 🗂️ Past classes (Undo archive) · ↪ Moved on, 🔗 Merge when two are ticked; the old
  "Archived" students chip is now **Removed**; student page has Login code (Give a new code), Earlier classes, Merge.
  Section `ROLL-OVER (2026-12-03)` in the page; client wrapper `portal/shared/rollover.js?v=` (bump in BOTH portals when it
  changes; it imports codeExchangeClient.js at the same `?v=ca0c5c39`).
  Also fixed: picking a class in the bulk bar's "Move to class…" was lost on redraw, so Move said "Choose a class".
* **Student Platform**: "New class? / Join a class" card (pending · approved → sign in again · declined); a student in an
  archived class sees "waiting for your next class".
* **Deploy**: from `game-platforms/mills-maths-adventure-source/`:
  `firebase deploy --only functions:rolloverTeacher,functions:rolloverStudent,functions:exchangeStudentCode,functions:createClass,functions:createStudentForTeacher --project mills-maths-tools`
  then push the website. Until then the new screens say a server update is needed; nothing else changes.
* Not done: Day Book's platform class list shows a waiting group like "7MA1 (2026)" (`day-book/cloud.js platformClasses`);
  analytics' class filter matches old results by the class name they were done in (a re-used name shows last year's within
  the time window).
