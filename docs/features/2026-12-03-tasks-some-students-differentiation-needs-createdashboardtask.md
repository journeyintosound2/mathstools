# TASKS FOR SOME STUDENTS (differentiation). NEEDS THE createDashboardTask,

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, latest): TASKS FOR SOME STUDENTS (differentiation). NEEDS THE `createDashboardTask`,
`setDashboardTaskActive` AND `rolloverStudent` FUNCTION DEPLOY. No rules change.**
* **Set an Online Task has a "Who" row:** Whole class (n) / Some students → a tick list of the class (All, None,
  "Need support (n)" = averaging under 50% over 4 weeks). Also reached by ticking students in Students & Classes →
  **📋 Set task**, and from a student's own page ("Set a task for Ava"). Ticked students from more than one class →
  the class select shows "Ticked students (n)" and ONE TASK PER CLASS is made. Everyone ticked = a normal class task.
  After setting, the ticks clear so the next group can get a different quiz or level.
* **Data:** a `dashboardAssignments` doc gains `studentCodes` (sorted, the CALLER'S OWN students only, ≤ 300,
  merged accounts dropped) + `studentCount`, and is stored with **`active: "some"`, never `true`**. That is the
  whole security model: the student portal's class query is `where active == true` and the student read rule
  requires `active == true`, so classmates can never read the task or the list of codes. Each student gets
  their own through `rolloverStudent({action:"myTasks"})` (server-side `array-contains`, only tasks from the
  student's CURRENT teacher, never returns `studentCodes`); the student portal merges them into its task list.
  `setDashboardTaskActive(true)` and `unarchiveClass` put such a task back to `"some"`. Every reader of the
  collection uses `active !== false`, so "some" counts as active for teachers and the Day Book.
* **Counting:** `dashCompleters`, Manage Tasks (class cell "8MA1 · 👥 5 students", Done n/5), the task view
  (roster = the group, "only these students see it"), classic analytics and `analytics.js` (`forSome`,
  `taskRoster`, `taskRecs`, `taskWho`) count ONLY the chosen students' attempts, whatever class they are in now.
* **Not put in a Day Book lesson** (the Day Book counts a lesson's task against the whole class): the Day Book
  switch hides in Some-students mode, and `taskFor` in `day-book/index.html` matches a group task only by its own id.
  Day Book plan.js "✓ set" chips may still mark a class that only had a group task (a warning only).
* **Fixed on the way:** Results › Tasks showed NO task cards whenever `html.mmt-teacher` was not set, because
  plan.js hides every `[data-task]` for signed-out visitors and catches clicks on it. analytics.js task cards now
  use `data-axtask`. **Never use `data-task` or `data-plan` for anything but plan.js's buttons.**
* The student portal's dates now read "Sat 5 Dec" too (`dueLabel`, `dayMonth`).
* Tests: `tools/rollover-tests/test_group.py` (20) + functions.test.js (95). analytics.js `?v=087f97e6`.
