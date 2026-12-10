# SCHEDULED TASKS + "HOW DO I…?" + GETTING STARTED. NEEDS THE FUNCTION DEPLOY

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, final): SCHEDULED TASKS + "HOW DO I…?" + GETTING STARTED. NEEDS THE FUNCTION DEPLOY
(`createDashboardTask`, `updateDashboardTask`, `setDashboardTaskActive`, `rolloverTeacher`, `rolloverStudent`). No rules change.**
* **Scheduled tasks:** `createDashboardTask({…, showAt})` with a time more than a minute away stores `showAt`, `setAt`,
  **`assignedAt = showAt`** (only attempts after it appears count) and **`active:"later"`** (a group task stays "some").
  "later" is the security model, like "some": the class query (`active == true`) and the student read rule never return it.
  `rolloverStudent({action:"myTasks"})` also returns the student's class's "later" tasks (and group tasks) once `showAt`
  has passed. `updateDashboardTask` now changes only the keys sent: `dueAt`, and `showAt` while the task is still hidden
  (null = show now → active true / "some"); refuses a due date before it shows. `setDashboardTaskActive(true)` and undoing
  an archive put a still-future task back to "later". Every teacher-side reader uses `active !== false`, so "later" counts.
* Teacher Platform: Set an Online Task has **Students see it: Now / ⏰ Later** (`DT_WHEN`, `#otWhen`): date + time,
  Tomorrow / Monday chips, and **At the lesson** when a Day Book lesson is chosen (its period's start, `lessonStart()`);
  quick due dates count from the show date. Manage Tasks: "⏰ Students see it from Mon 7 Dec, 8:00 am · Change" (date,
  time, Save, Show now) through `RO.updateTask` (new export in `portal/shared/rollover.js`), Done shows "—" until then.
  analytics.js: `pendingT`, taskState label "Appears …", left out of "haven't started" insights and Need attention.
* Day Book: **Set as task** on a future lesson offers **Students see it: When the lesson starts / Now** (default: the
  lesson's start time); `cloud.setTask(cls, quiz, dueAt, showAt)`; the lesson's task line says "⏰ students see it …".
  `?v=` chain done: cloud.js → day-book/index.html + plan.js; plan.js → homepage, Resources by Stage, Teacher Platform.
* **How do I…?** `portal/teacher/help.js` (dynamic import `HELP_URL`, bump its `?v=`): 25 answers in 6 groups, searchable,
  each with buttons that open the place it describes, and Email Jeff at the foot. **Every answer names buttons as they are
  labelled on screen: when a screen's wording changes, change help.js.** Opened from ❓ Help (top bar), the Help &
  support card and the checklist.
* **Getting started** (`#startCard`, `paintStart()` from `refreshStats`): Add a class → Add students → Give students
  their codes → Set an online task, ticked from the account (step 3: printed/CSV/an email opened on this computer
  `mmt-tp-codes-given.<CODE>`, a student signed in, or any result). Hidden when all four are done or by **Hide**
  (`mmt-tp-start-hide.<CODE>`, this computer); Help › "Show the getting-started checklist again" brings it back.
* Tests: functions.test.js 115, help.test.mjs 24, test_schedule_help.py 34, test_daybook_schedule.py 7.
