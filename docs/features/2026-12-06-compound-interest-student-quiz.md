# COMPOUND INTEREST — STUDENT QUIZ

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): COMPOUND INTEREST — STUDENT QUIZ.** `online-quizzes/stage-5/number/compound-interest.html` + `compound-interest-quiz/`
(registry `compound-interest-quiz`, tool `compound-interest-student-quiz`, masteryTopic `compound-interest`, MA5-FIN-C-02 idea
`compound-depreciation`). **Built by `python3 tools/compound-interest-quiz/build.py`**: the teaching tool's bar engine is cut from
`tools/tool-shell/src/compound-interest.html` by its section comments (money, `series`→`who`, the steps, the drawing) and gets three
asserted hooks (`MASK` in `text()` and `pill()`, no text-size setting), then `quiz-src.js` is joined on. **Change the tool's engine →
re-run build.py** (it stamps `?v=` in the shell). Same pattern as the Simple Interest quiz; project doc `claude/compound-interest-quiz.md`.
* Levels (10 questions), a ladder of what is asked: Sweet = the next year, year-by-year tables (one box marked ?), the multiplier for an
  increase, two and three years. Mild = multipliers for a decrease and back to a rate, amounts and interest with a power, depreciation,
  overall change, a mistake. Medium = rate per period and number of periods, half-yearly/quarterly/monthly amounts, depreciation with any
  numbers, compound minus simple, the principal, a mistake. Spicy = monthly, find the time (target, doubling, half value), the principal,
  two offers (MC), a mistake.
* Model panel = the tool's bars for THIS question, stepped with Show me. `it.mEnd` is where the story stops before the question is
  settled (`A1`, `A2`, `y3`, `mul`, `rate`, `pow`, `int`); `it.mEndS` is where it runs to afterwards (find the time and the principal
  stop at the multiplier until settled, because the bars would give the answer away). `cutAt()` trims `ST` and resets `IX`.
  Answer tokens read "?" everywhere until settled.
* Marking as the other quizzes (first check scores; known slips get their own message: simple interest used, × m × n, one period only,
  yearly rate used each period, years used as the power, × 1.15 for a loss…). Free nudges: more than 2 decimal places, a decimal for a
  percentage, 106 for × 1.06. **Calculator has a power key** (`^`, right-associative; `−2^2 = −4`). `?calc=0` hides it.
  types[] object shape `ci-next, ci-table, ci-mult, ci-amount, ci-interest, ci-dep, ci-period, ci-compare, ci-overall, ci-principal,
  ci-time, ci-mistake` + `level:x` + `calc:…`. No typed answer saved. Test hook `window.__CIQ__`.
* Verified (Playwright): 400 generated questions / 8,698 model frames (arithmetic re-derived, own answer accepted, slips refused, every
  reason equation true, answer never drawn early, no label off the board), 151 behaviour checks (all four levels to 10/10 twice with the
  save payload, marking rules, model both ways, calculator, no page or card scroll at 1366×768, 1280×720, 1024×768, 1920×1080, 390 wide).
