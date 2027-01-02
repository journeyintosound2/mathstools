# Roll-over tests (2026-12-03)

Design: project doc `claude/rollover-design.md`. Code: `game-platforms/mills-maths-adventure-source/functions/rollover.js`
(+ `rolloverCore.js`, and the resolver in `exchangeStudentCode`), `portal/shared/rollover.js`, the Teacher and Student Platforms.

1. **Functions** (real index.js + rollover.js on an in-memory Firestore, `mockAdmin.js`):
   `node tools/rollover-tests/functions.test.js` from the repo root (148 checks).
2. **End to end** (both portals in Chrome, the REAL functions behind a local server, stand-in Firebase
   browser modules in `stubs/`): from the repo root
   `FN=$PWD/game-platforms/mills-maths-adventure-source/functions SITE=$PWD node tools/rollover-tests/server.js &`
   then `python3 tools/rollover-tests/test_ui.py` (43 checks; needs Playwright + Chrome; screenshots in `shots/`).
   The stubs don't enforce Firestore rules; the functions do their own checks.
3. **Teacher Platform upgrades** (Worth a look on the dashboard, Need support over 4 weeks, due-date edit and task view
   in Manage Tasks, "not signed in yet", "Sat 5 Dec" dates): with the server from step 2 running,
   `python3 tools/rollover-tests/test_teacher_upgrades.py` (22 checks). It re-seeds the server's store.
4. **Tasks for some students** (Who: Whole class / Some students in Set an Online Task, ticked students from
   Students & Classes, one task per class when they span classes, Manage Tasks and Results counting only the
   group, the student portal showing it only to them): with the server running (restart it first: this test
   re-seeds), `python3 tools/rollover-tests/test_group.py` (20 checks; screenshots in `shots3/`).
5. **Progress reports** (Teacher Platform › Progress Reports): `node tools/rollover-tests/reports.test.mjs` (63 checks on
   the pure parts: periods and NSW term dates, bests, levels, topics, strengths, where marks were lost, tasks, the
   summary sentence, the page, the CSV), then with the server running (restart it: this test re-seeds)
   `python3 tools/rollover-tests/test_reports.py` (30 checks: every page fits one A4 sheet, a 30-quiz student
   switches to one row per topic, no login codes, options remembered, CSV, PDF page count; screenshots in `shots4/`).
6. **Scheduled tasks, How do I…? and Getting started:** `node tools/rollover-tests/help.test.mjs` (24 checks: every help
   button opens a known place, the search finds the right answer), then with the server running (restart it: these re-seed)
   `python3 tools/rollover-tests/test_schedule_help.py` (34: the checklist for a new teacher, help search and buttons, a task
   set for Monday 8 am stored "later", hidden from students until its time, Change / Show now in Manage Tasks, "Appears"
   in Results) and `python3 tools/rollover-tests/test_daybook_schedule.py` (7: Day Book "Set as task" on a future lesson
   waits until the lesson starts).
7. **Sharing a class** (owner AAA1 shares 8MA1 with BBB2 at the same school, View then Co-teach; another school's
   teacher refused with the same message as an unknown email; no owner login code anywhere in a View page or its progress
   reports; the co-teacher's task stored as the owner's and seen by a student; students added; cards printed; a task removed;
   leaving; archive ends and unarchive restores the share; 390 px): with the server running (restart it: this re-seeds)
   `python3 tools/rollover-tests/test_share.py` (42 checks; screenshots in `shots6/`).
8. **Worth a look** (✕ marks an item as read and the next one moves up, remembered after Refresh and a new sign-in, a
   read mark lapses after 14 days, Show them again, the heading folds the card with an "n unread" chip, 390 px): with the
   server running (restart it: this re-seeds) `python3 tools/rollover-tests/test_worth.py` (19 checks; screenshots in `shots7/`).
9. **Dashboard design** (greeting, account menu with keyboard focus and Esc, masthead buttons, Need support opening
   Results, Your classes rows and their buttons, the tool rows, no emoji anywhere on the dashboard or in window titles,
   a brand-new teacher's dashboard, no sideways scroll at 390 and 1024): with the server running (restart it: this
   re-seeds) `python3 tools/rollover-tests/test_dashboard.py` (34 checks; screenshots in `shots8/`).
10. **Set an Online Task design** (the three steps in order, the Set button in the task summary on a wide window and in
   the foot on a phone, the quiet 0 count, amber Set button, navy chosen stage, no emoji in the window, the builder opening
   with step 3 in view, stage names on one line at 1024 and 390, no sideways scroll): with the server running
   `python3 tools/rollover-tests/test_task_ui.py` (20 checks).

10. **Duplicate prevention** (2026-12-21): `node tools/rollover-tests/match.test.js` (65, pure matching and year level),
    `node tools/rollover-tests/claims.test.js` (50, the real functions: keys, school-only matching, claim, transfer, consent,
    rate limits, backfill), then with the server running (restart it: this re-seeds) `python3 tools/rollover-tests/test_dupes.py`
    (30: Add Student year level, review with Add to my class, a waiting student claimed, a transfer approved from the Transfers
    tab, no codes in the page, 390 px; screenshots in `shots8/`).

11. **Stage 2 and 3 practices as online tasks** (2027-01-02, `tools/primary/`): with the server running, `python3 tools/rollover-tests/test_primary_tasks.py`
    (181 checks; it re-seeds, and pictures go to `$SHOTS` if set). All twelve, beside a Stage 4 and a Stage 5 quiz: set from Set an Online Task and from
    a tool's Tools panel, opened from the student dashboard (already signed in), saved by the live rule, and seen in Manage Tasks and Results; a task and a
    result have the same fields as the Stage 4 and 5 ones. A new practice needs its line in `S3` or `Q` at the top.
