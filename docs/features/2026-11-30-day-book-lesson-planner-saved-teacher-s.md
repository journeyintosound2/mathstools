# DAY BOOK — A LESSON PLANNER, SAVED TO THE TEACHER'S ACCOUNT. NEEDS A RULES PUBLISH

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-30. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-30): DAY BOOK — A LESSON PLANNER, SAVED TO THE TEACHER'S ACCOUNT. NEEDS A RULES PUBLISH.**
`day-book/index.html` (one file, noindex, PWA-injected) + `day-book/cloud.js` (loaded by dynamic `import('./cloud.js?v=')`).
Linked as a **"Day Book" nav-feature after MMT Screen** (`.f-daybook`, teal) in BOTH `index.html` and `resources/index.html`
(a 1081–1130 px rule tightens the five feature links so the bar stays one row). Test hook `window.__DB__`.
* **Guest = local only** (localStorage `mmt.dayBook.v1`, Download/Load backup .json). **Signed in = account + local cache**
  (`mmt.dayBook.v1.t.<CODE>`); the guest copy is untouched, so signing out brings it back. Sign-in is the Teacher Platform's:
  `initPortal("teacher")` (named app "mmt-teacher", cached profile `mmt-portal-session-teacher`), so a teacher signed in to the
  Teacher Platform or MMT Screen in that browser is signed in here, and signing out here signs out of those (the menu says so).
  PIN box appears when the server asks for one. If cloud.js cannot load (offline, gstatic blocked, file://) the page is local-only
  and the Sign in button never appears.
* **Firestore:** `dayBooks/{CODE}` = {teacherCode, version, settingsJson, updatedAt} (everything but lessons and ui);
  `dayBooks/{CODE}/lessons/{YYYY-MM-DD_p}` = {key, json, updatedAt}. Rules block `match /dayBooks/{teacherCode}` in
  `firestore.golive.claims.rules` (path-scoped to the claim, keys whitelisted, size caps, no listing) — **paste the whole file
  into the Console**; until then saving says the rules may need updating and everything stays local.
* **Sync = diff against `SYNC.base`** (the JSON strings the account is known to hold): only changed lesson docs are written,
  1.5 s after an edit, batches of 400. A pending flag + per-lesson fingerprints of the base (`mmt.dayBook.v1.pending/.base.<CODE>`)
  make offline edits survive a closed tab: on the next open it merges three ways (a lesson changed on THIS computer keeps this
  computer's copy, everything else takes the account's). Re-pulls when the tab returns after 60 s hidden; "Sync now" in the
  account menu. First sign-in on a computer with a guest day book offers "Copy it to my account".
* Planner itself: setup wizard (terms with NSW public 2026/2027 presets, bell times, classes, 10-day A/B timetable painted on a
  grid), week / class program / syllabus coverage views, lesson editor (LI, SC, timed sequence, syllabus picker from
  `contentStatements.js`, MMT resources suggested from `toolLinks.js` + manifest by statement), push/pull lessons, days off,
  cancelled periods, drag/Alt-drag, 40-step undo, A4 prints. Data scripts load with the same `?v=` as resources/index.html —
  bump them there too when those files change. cloud.js change → bump its `?v=` in day-book/index.html.
* Tested (Playwright, stubbed Firebase enforcing the rules): 28 sync checks (two "computers", offline merge, PIN, sign-out,
  cloud missing) + 19 planner operation checks + layouts 390/1024/1280/1366/1920.
* Also linked from: a homepage "Platforms and dashboards" tile (`.g-daybook`, indigo, after MMT Screen; the grid now has 7
  tiles and `.goto-tile:last-child:nth-child(3n+1)` / `(odd)` in the 2-column layout makes a lone last tile span the row;
  `tools/home/check.py` expects 7) and a Teacher Platform "Plan and teach" tile row (Day Book + MMT Screen, `a.tile.plan`).
* **LINKS TO MMT TOOLS (2026-12-01, Jeff: "easy to select, not overriding").** The lesson editor's Resources card has
  "+ Mills Maths Tools": a picker over EVERY toolLinks row + manifest file (`catalogue()`, deduped by url; search, stage and
  kind filters; lessons' own syllabus matches listed first; an interactive's toolFamilies.js members folded under it).
  Under an attached interactive, "Goes with" chips add its worksheet / quiz / lesson plan in one click (`goWithHTML`,
  `MMT_TOOL_FAMILIES`, so day-book now also loads `toolFamilies.js?v=`). Each lesson step has a link button: one resource per
  step (`seq[i].res = url`), shown as a chip under the step, printed on the lesson plan; removing the resource clears it.
  Week cards and the class program show attached resources as small coloured icons that open the tool directly (a click on
  any `a[href]` never opens the lesson). No setting; nothing appears until a resource is attached.
* **SET AS TASK (2026-12-01).** An attached student quiz (url under /online-quizzes/ or kind "Student quiz") gets a
  "Set as task" pill (`taskLink()`) → `/portal/teacher/?settask=<quiz url>&class=<Day Book class>&title=<title>` in a new
  tab. The Teacher Platform reads it (`PENDING_TASK`, top of its module), says "Sign in to set … as a task for …" on the
  login page, and after sign-in opens Set an Online Task (`openPendingTask` → `openDashTask(cls, pref)` → `otApplyPref`):
  the class matched ignoring case and spaces (no match = NO class chosen, never a remembered one, plus a note), the quiz
  found by `normUrl` and ticked with `toggleWholeQuiz` (a whole-topic quiz opens its level builder instead), its stage and
  topic shown. The query string is cleared. Unknown quiz = a note, choose another. Nothing is set until Set task is pressed.
* **THE TEACHER PLATFORM INSIDE THE DAY BOOK (2026-12-01, later).** Signed in, the Day Book reads the teacher's own platform
  classes + active students, online tasks and (per task) results through `day-book/cloud.js` (`platformClasses`, `dashTasks`,
  `taskDone` = the platform's `normaliseAchievement` + `recordFitsTask`, `quizFor` = registry by launchUrl, `setTask` = the
  SAME `createDashboardTask` callable). No rules or function change. cloud.js imports mmtToolRegistry / resultUtils /
  quizInsights at the platform's `?v=`: bump them in cloud.js too when those change, then bump `cloud.js?v=` in day-book.
  * `PLAT` (5-minute cache, refreshed on sign-in, opening a lesson, opening Settings). A Day Book class is linked to a
    platform class by `c.plat` (name; '' = same name ignoring case/spaces, '-' = not linked): Settings › Classes has a
    "Teacher Platform class" select per class, and an unlinked lesson asks inline. That NAME is the only platform data in S.
  * **Set as task** on an attached quiz now opens a panel IN the lesson (class, due date defaulting to the lesson day, chips);
    the new assignment id is kept on the resource (`r.task`) and the lesson shows "Set for 8MA2 · due … · n of N done ·
    Results ↗" (`taskFor`: that id, else a task for the quiz + class set 30 days before to 15 days after the lesson).
    Whole-topic quizzes (`MMT_WHOLE_TOPIC_QUIZZES`, = the platform's BUILDER_QUIZZES) and signed-out teachers still hand off
    to the platform's `?settask=` link.
  * **ADJUSTMENTS ARE ON THIS COMPUTER ONLY (Jeff's choice: sensitive student information, until the school confirms cloud
    storage is allowed).** localStorage `mmt.dayBook.v1.adj.<TEACHERCODE>` = `{names, std, rec}`, NEVER in S, the account or the
    backup file. `std[studentCode]` = usual adjustments (quick picks `ADJ_OPTIONS` or own text); a lesson's card lists students
    with any, as chips to tick (+ one-off); `rec[L.aid]` = what was done (L.aid is a random id made on the first tick, so the
    record follows the lesson when lessons are pushed/moved; copies get `aid:''`). `names` keeps only students who have an
    entry. "Students and adjustments" window per platform class: add/remove usual adjustments, Download record (CSV: date,
    period, classes, lesson, student, Usual/One-off, adjustment; formula-safe), Clear from this computer. Prompt in the UI:
    record what you do, not the diagnosis. Tests: session scratch t7.py (stubbed platform collections + createDashboardTask).
* **ONE TEACHER SIGN-IN FOR THE SITE + "ADD TO LESSON" (2026-12-01, latest). NEEDS A RULES PUBLISH (inbox block).**
  * `portal/shared/mmtAccount.js` (plain, defer) on the homepage, Resources by Stage, the Teacher Platform and the Day Book.
    It reads the "mmt-teacher" session the platform client caches (`mmt-portal-session-teacher`) WITHOUT loading Firebase,
    sets `html.mmt-teacher`, and on pages with `.nav-signin` turns the amber Sign in menu into the account menu (Teacher
    Platform, Day Book, MMT Screen, Sign out; signed out it adds "Sign in as a teacher" → its own dialog). The nav MARKUP is
    unchanged on both pages; the script repaints it. Firebase (codeExchangeClient at the same `?v=ca0c5c39`) is imported only
    to sign in/out. **Shared computer** (tick on every sign-in form): `mmt-teacher-shared` {on,last,day}; any page with the
    script signs out everywhere after 2 h without use or on a new day. Unticked = stays signed in (Jeff's default).
  * The Teacher Platform now OPENS SIGNED IN when Firebase restores the teacher (`restoreSession`, `manualLogin` guard), and
    returns to sign-in if signed out in another tab.
  * `day-book/plan.js` (plain, defer, after mmtAccount.js): `<button data-plan="href" data-title data-kind>` on homepage rows
    (`rowHTML`, `.act.plan`) and Resources by Stage rows (`resourceHTML`, `.plan-btn`), hidden unless `html.mmt-teacher`. The
    picker lists **every class's lessons in the coming fortnight (14 days) — no stage filter (Jeff: lower-stage material is often
    set to older students; further ahead = plan in the Day Book)**; lessons tagged with the resource's content statements are
    "Suggested" (ideas match, else outcome match); companions (toolFamilies / homepage data-fam) as "Also add" ticks; "Save to
    <class> ideas". Choosing a lesson sets the **planning target** (`mmt-plan-target`): a chip ("Planning 8MA2 · Fri 5 Feb · P1 ·
    n added · Open lesson") and every later Add is ONE click into that lesson (buttons read "+ 8MA2" via `--mmt-plan-q`); the
    toast has Undo and Another lesson. Day Book data: this computer's cache first, then `cloud.pullWindow` (settings + lessons
    in the window). **plan.js COPIES the Day Book's calendar (allWeeks + slots) as `slotsOf`** — t8.py asserts they agree.
  * Writes go to an INBOX, never to lessons: `dayBooks/{CODE}/inbox/{id}` = {json:{op add|remove, key, cid, items, at}, createdAt}
    (`cloud.inboxAdd/inboxDrop`); the Day Book `takeInbox()` applies them (url-deduped by path, urls mapped to the catalogue's;
    a lesson gone from the timetable → the class's ideas), pushes, then `inboxClear`. Triggered after reconcile, on
    BroadcastChannel 'mmt-day-book', and on returning to the tab. Rules block `match /inbox/{itemId}` inside dayBooks
    (owner read/delete/create with keys json+createdAt, json < 20000, no update); emulator 102/102.
  * Day Book: `S.ideas[classId]` (synced) shown in the lesson's Resources card as "Saved for 8MA2" (+ Add moves it in);
    "Find resources for this lesson ↗" sets the target and opens `/resources/?plan=1#<first tagged statement>` (or `#stage-N`);
    `/day-book/?lesson=<key>` opens that lesson (the chip's Open lesson).
  * **`?v=` chain:** cloud.js → its stamp in day-book/index.html AND day-book/plan.js; plan.js → homepage + Resources by
    Stage; mmtAccount.js → homepage, Resources by Stage, Day Book, Teacher Platform. Tests: session scratch t8.py.
  * **SET TASK FROM ANY QUIZ (2026-12-01, evening).** `<button data-task="href" data-title [data-whole]>` on student quizzes:
    homepage rows (`.act.task` on a quiz row, `kitTask()` pill after a quiz kit chip), Resources by Stage (`taskBtnHTML`
    on quiz rows, inside the family dropdown (`.fam-menu`, which also got Add-to-lesson buttons; `window.MMTCloseFamMenu`
    lets plan.js close it) and beside the Whole Topic Quiz band (`.wq-wrap`)). plan.js `openTask`: the teacher's platform
    classes (cloud.platformClasses) as radio chips, "✓ set" on classes that had this quiz in the last 30 days + a warning,
    due date (Next school day / This Friday / In a week (default) / No due date), Set task → cloud.setTask
    (createDashboardTask). Remembers the class in `mmt-ot-class` (the Teacher Platform's own key). Whole-topic quizzes
    (`data-whole` on homepage items, MMT_WHOLE_TOPIC_QUIZZES on Resources by Stage) hand over to `?settask=`. With a
    teacher signed in, Resources by Stage idea columns are 360px min so titles don't squeeze. Tests: t9.py.
  * **A TASK CAN GO STRAIGHT INTO A DAY BOOK LESSON (2026-12-02).** Teacher Platform › Set an Online Task: the cart has
    "Also add to a lesson" (`#otDb`; `DBK`, `dbInit`, `renderDb`, `dbAddTasks`) using `window.MMTPlan` from plan.js, which the
    portal loads with `data-quiet` (no planning chip). Lessons = the fortnight's lessons of the Day Book class LINKED to the
    chosen platform class (`MMTPlan.lessonsFor`), next one preselected; no linked class → "Choose a lesson…" from all classes
    plus a note. After Set task each created quiz goes to that lesson's inbox WITH its `assignmentId` (`task` on the item), so
    the lesson shows "Set for 8MA2 · due …" at once; the success line links to `/day-book/?lesson=KEY`. The same checkbox +
    lesson select is in plan.js's own Set task panel (homepage, Resources by Stage). The switch is remembered in
    `mmt-ot-daybook` (shared by both). From a Day Book lesson, "Set as task" passes `&lesson=` so the portal preselects that
    lesson. Day Book `takeInbox` keeps the incoming task id (updates an existing link's `task`) and reloads `PLAT`.
    No rules change (same inbox). Tests: t10.py.
  * **YOUR OWN SCHOOL DAY, DUTIES, CALENDAR FILE (2026-12-02).** Settings › School day (tab `bells`) and Settings › Duties.
    - State: `S.periods` (the usual day, unchanged shape) + `S.breaks` [{name,start,end}] + `S.days[1..5]` = {periods, breaks}
      for a weekday with its own times + `S.duties` [{id, what, where, at:'brk:<name>'|'time', part:'all'|'first'|'second',
      start, end, days:['A1'..'B5']}] + `S.calId` (random, for .ics UIDs). All sync with the settings doc (cloudShape takes all of S).
    - **A PERIOD IS STILL INDEX p EVERYWHERE (lessons are keyed date|p).** A weekday's `periods[p] = null` = no Period p+1 that
      day; its lessons are hidden, never deleted. Only the LAST period can be removed. Helpers: `layout(dow)`, `per(dow,p)`,
      `perAt(date,p)`, `nPer()` (max over all days, cap `MAXP` 10), `periodLen(p, date)`. **Anything that loops periods must use
      nPer() and skip `!per(dow,p)`** — slots(), weekStats, both week views, print, timetable painting (`.ttCell.no`, painting
      only hits `.ttCell[data-tt]`). plan.js `slotsOf` copies the same rule (t8 compares them).
    - `fixShape(o, src)` after every load/adopt/import: a day book saved before breaks gets Recess/Lunch from the gaps
      (`inferBreaks`: gaps ≥ 15 min, the longest is Lunch, the one before it Recess).
    - Duties follow their break by NAME (`dutyTime`): lunch moves → lunch duty moves; renaming a break on Every day renames the
      duties' `at`. Week view: `weekRows()` interleaves band rows (gap g = after period g, -1 before school) with period rows;
      `placeItems()` puts a break/duty inside a period that is off that day (Sport in P5's time) or in the band after the last
      period starting at or before it. A band shows when the usual day has a break there or any day has an item. Cells show a
      time chip (`opts.time` → `.ptime`) when that day's period time differs. Print week shrinks period rows so bands fit one page.
    - **Calendar file** (Print & calendar › Add to my calendar, or Duties › Put them in my calendar): `openIcs/renderIcs/icsEvents/
      icsText/icsDownload`. Lessons (title, room, plan in DESCRIPTION, link `/day-book/?lesson=`), duties (VALARM reminder),
      breaks (TRANSP:TRANSPARENT). Times in UTC from the computer's own clock (daylight saving right), lines folded at 75 octets,
      UIDs `<l|d|b…>-<calId>@millsmathstools.au` stable across exports. Choices in localStorage `mmt.dayBook.v1.ics`. It is a
      SNAPSHOT (static site, no live feed); the help text says to import into a calendar of its own. Tests: t11.py.
* **"OTHER" TIMES (2026-12-10).** Settings › School day has a green "Add other" beside Add a period / Add a break (roll call,
  assembly...). An Other is a `S.breaks` entry (or a per-day one) with `other:true`, so bands, per-day times, duties, undo, sync,
  printing and the .ics all treat it as a break; it is only coloured green (`.oth`), and in the .ics it is busy (breaks are free).
  `brkName()` shows an unnamed one as "Other". Anything new that lists breaks should keep the flag. No rules change.
* **DRAG TO REORDER (2026-12-10).** School day rows (grip `.sdGrip`, or the blank part of a row; arrow keys on the grip) and
  timeline blocks drag with pointer events. `sdMove` re-times the layout on screen: lengths kept, the first period keeps its
  start, gaps stay by position, items above it end where it begins. Periods are numbered by time, so moving a period moves
  its LENGTH between numbers; lessons stay keyed to the period number.
* **RULES AUDIT (2026-11-30).** The LIVE rules Jeff pasted were missing the Bin Toss blocks (never published since 2026-11-28,
  so Bin Toss reads were refused) and dayBooks. The audited file is `firestore.golive.claims.rules`: claims read with
  `request.auth.token.get(k, '')` (helpers `claim()`, `myClass()`), achievements and adventureAttempts creates must carry
  `teacherCode == the student's own teacher claim` (every quiz writes it from the profile; a student could previously put a
  record into ANY teacher's results), Bin Toss + Day Book added. Verified in the real Firestore emulator: 89 allow/deny checks
  pass (the live file failed 18). Harness: session scratch `rules/test.mjs` (npm firebase-tools@13 + @firebase/rules-unit-testing).
