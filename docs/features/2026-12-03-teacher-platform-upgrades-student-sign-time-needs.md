# TEACHER PLATFORM UPGRADES. Student sign-in time needs the exchangeStudentCode deploy

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, later): TEACHER PLATFORM UPGRADES. Student sign-in time needs the `exchangeStudentCode` deploy.**
* **Dates read "Sat 5 Dec"** everywhere in the Teacher Platform and Results (`fmtDate(ms,{year})` in the page, `fmtDay` in
  analytics.js; the year only when it isn't this year). Fixed words, not `toLocaleDateString` (an en-US browser showed
  12/5/2026). Records get `dateLabel = fmtDate(time)` in loadData; CSV exports go through `csvOf` (year on every date).
  Chart axes use "5 Dec". **Use fmtDate for any new date in the page.**
* **Manage Tasks › Online tasks**: ✎ beside the due date edits it in place (`updateDashboardTask`; "No due date" clears it);
  the Done count and **View** open `openDashTaskDetail(t)`: Not started (Copy names) and Started (best %, tries, last
  attempt, lowest first), using the same `recordFitsTask` rule, plus **Full report** → `openResults({ view:{ quiz, task } })`.
* **Dashboard "Worth a look"** (`#worthCard`, `paintWorth()` after load and on Refresh): the top three from Results ›
  Overview, via `analytics.js` `dashboardInsights(ctx, n)` / `openInsight(ctx, go)`. Insights are now built by
  `buildInsights()` and carry `go` = { view } | { stu } | { need } instead of a closure. `openAnalytics(ctx, { tab, view })`
  opens straight onto a report. The page builds the ctx once in `anCtx()`; analytics.js is imported as `ANALYTICS_URL`
  (bump its `?v=` there when analytics.js changes).
* **Need support** = at least 2 attempts in the last four weeks (`RECENT_DAYS`) averaging under 50% (was all-time, which
  flagged 46 of 75 students in testing; now 15). Stat card says "under 50%, last 4 weeks".
* **Not signed in yet**: `exchangeStudentCode` now stamps `lastLoginAt` + `loginCount` on the student (best effort, as for
  teachers). Roster badge "not signed in yet" = no sign-in recorded AND no results (sign-ins are recorded from 3 Dec 2026,
  said in the tooltip); a class's summary has a "👋 n not signed in yet" filter (`ST.never`, reset whenever the list opens);
  Last active shows "Signed in Sat 5 Dec" when that is later than their last result; the student page shows last sign-in.
* Tests: `tools/rollover-tests/test_teacher_upgrades.py` (22 checks, 75 students). Deploy:
  `firebase deploy --only functions:exchangeStudentCode --project mills-maths-tools` (already in the roll-over deploy list).
