# PROGRESS REPORTS — ONE A4 PAGE PER STUDENT, A CLASS AT ONCE. Website only (no functions, no rules)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, last): PROGRESS REPORTS — ONE A4 PAGE PER STUDENT, A CLASS AT ONCE. Website only (no functions, no rules).**
`portal/teacher/reports.js` (`openReports(ctx, pre)`, dynamic import `REPORTS_URL="./reports.js?v=…"` in the Teacher
Platform, like analytics.js — **bump that `?v=` when reports.js changes**). Opened from a dashboard tile (📄 Progress
Reports), the class strip and the bulk bar in Students & Classes, and a student's page. Test hooks: the pure exports.
* **Built only from what the platform already loaded** (`all`, `students`, `dashAssignments`): nothing new is read,
  nothing is saved, and **no login code is ever printed** (page or CSV). Options in localStorage `mmt-report-opts`.
* **Periods (`periodChoices`):** this year's terms (current one first, "(this term)"), this year, last 4 / 10 weeks,
  all results, custom dates. Term dates come from the teacher's Day Book (`MMTPlan.load` → `S.terms`) when they are
  this year's, else `NSW_TERMS` (NSW public, Eastern Division — the Day Book's presets; **add 2028 there**).
* **The numbers are Results & Analytics':** a quiz's best = its best counted attempt (part-finished under the
  coverage floor never counts), shown with the level it was earned at, other levels tried as "also Spicy 70%".
  Topics come from the Set an Online Task catalogue (`buildCatalogue`, which now also keeps `codes` on each quiz and
  topic); unfiled quizzes go under "Other quizzes"; Adventure is one line.
* **Strengths** = a question type at 80%+ over 4+ questions, then whole quizzes at 85%+. **Where marks were lost** = a
  type under 60% over 3+ questions **unless the latest attempt with that type got it all right**, then quizzes under 50%.
  Labels: the fullest name a quiz saved for that type. **Summary sentence:** facts only, first name repeated (no
  pronouns, no praise words); "in A and in B" because topic names contain "and".
* **Online tasks:** set in the period, for the student's class (or a class they have results in) or a group naming
  them; Done / Part done / Not done / Not yet, by `recordFitsTask`.
* **One page, always:** each page is measured in an off-screen probe and drawn at the first `DENSITY` step that fits
  (276 mm): all quizzes → the most recent 16 / 10 → ONE ROW PER TOPIC → fewer topics. The comment box takes what's left.
  Printed through `#printSheet` (the print-cards mechanism). Tests: `reports.test.mjs` (63), `test_reports.py` (30).
