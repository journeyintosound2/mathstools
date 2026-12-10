# EARNING MONEY — STUDENT QUIZ

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): EARNING MONEY — STUDENT QUIZ.** `online-quizzes/stage-5/number/earning-money.html` + `earning-money-quiz/`
(registry `earning-money-quiz`, tool `earning-money-student-quiz`, MA5-FIN-C-01 idea `earning`). **Built by
`python3 tools/earning-money-quiz/build.py`** — the teaching tool's number-line engine is cut from
`tools/tool-shell/src/earning-money.html` and joined to `quiz-src.js` with asserted hooks (every drawn string goes
through `MASK`, so the answer reads "?" until settled; the marker hides a rate/hours answer everywhere via `PH`).
Change the tool's engine → re-run build.py. Sweet → Spicy; tier-2 overtime in Medium/Spicy; calculator switch (`?calc=0` hides it).
Project doc `claude/earning-money-quiz.md`.
