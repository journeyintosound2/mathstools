# SHARE A CLASS WITH ANOTHER TEACHER. NEEDS A FUNCTIONS DEPLOY (shareTeacher new;

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, sharing): SHARE A CLASS WITH ANOTHER TEACHER. NEEDS A FUNCTIONS DEPLOY (`shareTeacher` new;
`createDashboardTask`, `updateDashboardTask`, `setDashboardTaskActive`, `createStudentForTeacher`, `setClassActive`,
`rolloverTeacher`, `rolloverStudent` changed). NO RULES CHANGE.**
* **Jeff's privacy decisions (2026-12-03), keep them:** same school only; the OWNER picks **View** (names, results, Skills,
  progress reports; never a login code, no changes) or **Co-teach** (also set/remove online tasks, add students, print
  login cards for that class); a head teacher is simply shared with as View, class by class (no faculty role); a share
  ends when the owner stops it, the colleague leaves it, the class is archived (undoing the archive brings it back) or
  removed. Moving students between classes stays with the owner (not built for co-teachers).
* **Server: `functions/sharing.js`, ONE callable `shareTeacher({action})`**: `list` (mine / withMe), `share {classNames,
  email, level}` (colleague found by SCHOOL EMAIL, case-insensitive; an unknown email and another school's teacher get the
  SAME "No teacher at your school has that email" message; 30 shares an hour (`rateLimits/share_<code>`); max 12 per class;
  the sharer must have a school on their profile), `setLevel` (owner), `stop` (owner = stopped, colleague = left), `data`
  (each active share's students, results and tasks, read with the Admin SDK and whitelisted field by field).
  Docs `classShares/{autoId}` = {ownerCode, ownerName, ownerSchool, className, sharedWith, sharedWithName, sharedWithEmail,
  level, active, createdAt, history[], endedAt/By/Reason, closedByArchive}. No client reads them: default-deny covers it.
* **Teacher codes are passwords, so the other teacher's code never reaches a browser.** `list`/`data` replies carry names
  only. At View level student ids are pseudonymous (`pid(shareId, code)` = "v" + 12 hex of sha256), login codes are left
  out and achievement records lose `teacherCode`/`studentPin`. Same school (`sameSchool`: schoolId if both have one, else
  `schoolKey(school)` and the suburb when both have one) is re-checked on EVERY `data` read and co-teach action, so a teacher
  who changes school loses access at once.
* **Co-teach acts as the owner** (`sharing.coteachShare(callerCode, shareId)`): `createDashboardTask/updateDashboardTask/
  setDashboardTaskActive/createStudentForTeacher` accept `shareId` and then use the OWNER's code and the shared class name
  (group task students limited to that class). Stamped `setByName`/`setVia` on tasks and `addedByName`, createdBy
  "co-teacher" on students; replies never include the owner's teacherCode. Students read these tasks as before.
* **Teacher Platform:** tile 🤝 **Share a Class** + a 🤝 Share button and a "Shared with … (view)" line in the Students
  strip (`openShareClass`: classes, email, View/Co-teach, "Shared now" with a level select and Stop sharing).
  Dashboard card **🤝 Shared with you** (`#sharedCard`, `paintShared`, loaded by `loadShares()` on sign-in and Refresh;
  a not-deployed server just hides it): Open → `openSharedClass` (students, averages, the class's tasks; co-teach adds
  codes, Set a task, ➕ Add students (new students only: existing ones come in by Bring Students In), 🖨️ Print cards,
  ✕ remove a task; Leave this class). Results & Analytics and Progress Reports run on `sharedCtx(list)`: the shared
  records only, the class labelled **"8MA1 · Ann Able"** so it never mixes with the teacher's own 8MA1. Set an Online
  Task lists co-taught classes as `share:<id>` (optgroup "Shared with you (co-teach)"; `coShare`, `clsLabel`; no Day Book
  box). Print cards takes `{list, label}` (`pcList`). Manage Tasks shows "set by Ben Bright (co-teacher)".
  reports.js: a student's `reportClass` / `teacherLabel` print as the class and "Teacher: <owner>".
  help.js: "Share a class with a colleague", "See a class a colleague shared with me" (action `share`).
  `portal/shared/rollover.js` gained `share(action, data)` and `taskActive(data)` (bumped in BOTH portals).
* Fixed on the way: `.ot-db[hidden]` had `display:grid` beating the hidden attribute (an empty Day Book strip showed in
  Set an Online Task for group tasks).
* Tests: functions.test.js 148 (refusals, idempotent share, View pseudonyms and no codes, school re-check, co-teach
  task/student as the owner, stop/leave, archive and unarchive), test_share.py 42 (two teachers in two browsers).
