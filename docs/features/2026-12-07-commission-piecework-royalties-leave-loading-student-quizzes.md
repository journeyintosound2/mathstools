# COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — STUDENT QUIZZES AND WORKSHEET CREATORS

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-07. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-07): COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — STUDENT QUIZZES AND WORKSHEET CREATORS.**
Both families are complete (MA5-FIN-C-01 idea `earning`: toolLinks "Student quiz" + "Worksheet maker" rows, `MMT_TOOL_FAMILIES`
lines folding both into each tool's row, homepage quiz and worksheet mini cards, the tools' Tools menus). Project docs
`claude/commission-piecework-royalties-quiz-worksheet.md`, `claude/leave-loading-quiz-worksheet.md`.
* **Quizzes** `online-quizzes/stage-5/number/commission-piecework-royalties.html` + `…-quiz/` and `…/leave-loading.html` + `…-quiz/`
  (registry `commission-piecework-royalties-quiz` → tool `commission-piecework-royalties-student-quiz`; `leave-loading-quiz` →
  `leave-loading-student-quiz`; masteryTopic = the slug). **Built by `python3 tools/commission-quiz/build.py` and
  `tools/leave-loading-quiz/build.py`** exactly as the Simple Interest quiz: the tool's engine is cut from its tool-shell source by
  section comments with asserted hooks (`MASK`, `PH`, `probeHide`, `q.hideLast`, `q.patch`), then `quiz-src.js` is joined on and
  `?v=` stamped. **Change a tool's engine → re-run its build.py.** 10 questions, Sweet → Spicy; the tool's number lines for THIS
  question beside every card (answer masked until settled); first check scores; named slips (rate as a whole number, one
  week / one copy only, a rate for every 100 used for each one, the retainer forgotten, the whole sales at the higher rate,
  a fortnight or an hour used as a week, the loading on the whole salary, 48 weeks, a month as 4 weeks…) and free nudges.
  Calculator switch (`mmt.commissionQuiz.calc` / `mmt.leaveLoadingQuiz.calc`, `?calc=0` hides it). types[] object shape
  `cpr-commission|retainer|tiered|piece|two|hourly|royalty|back|compare|mistake` and `ll-loading|holiday|hourly|salary|year|back|
  compare|mistake`, + `level:x` + `calc:x`. No typed answer saved. Hooks `window.__CPRQ__` / `window.__LLQ__`.
* **Worksheets** `worksheet-creators/stage-5/number/commission-piecework-royalties.html` and `…/leave-loading.html`, on the
  worksheet kit: `tools/worksheet-frame/src/<name>.html` + `src/_cpr_core.js` / `src/_ll_core.js` (MAP entries `cpr`, `ll` in
  `rebuild.py`); edit them, then `python3 tools/worksheet-frame/rebuild.py . <name>`. Both follow Simple Interest's page:
  bands, level tick-chips, a benchmark / decimal setting (`pcSel`, re-rolls), working lines, every key reason in `.eqn` spans.
  - CPR sections: A commission (Spicy: an agency's share, three sales) · B the tool's number lines (percent; piecework counted
    up; royalties as two pairs) · C retainer + commission (tables of weeks) · D sliding scale (Medium three bands in a table,
    Spicy a real estate scale worked backwards) · E piecework (per 100 / 1,000, two jobs, a week's tally, a bonus rate past a
    target, a guaranteed hourly minimum) · F piecework as an hourly rate · G royalties (each time, % of sales, % of each copy, an
    advance) · H pay as a linear graph (Spicy: two offers crossing, rules solved together) · I work backwards · J compare
    offers (the break-even sales are built as a round figure; the retainer follows) · K spot the mistake · L fluency (off).
  - LL sections: A the loading (Sweet 10% + 5% + 2.5%; weekly pay in $40 steps so every benchmark is whole dollars) · B the
    number lines (weeks then percent with the leave pay carried to 100%; hours → a week; 52 weeks → a salary) · C holiday pay
    (× 1.175) · D pay periods (fortnight, 38-hour week, salary, monthly with "why not ÷ 4") · E the year's income (Spicy: the
    loading as a % of the year) · F other rates, leave in two parts, a shift worker, part weeks · G tables · H holiday pay as a
    graph (normal and holiday-pay lines; the gap is the loading) · I work backwards (17.5% = 7 × 2.5%) · J compare jobs (Spicy:
    the salary that matches, and why it is not 17.5% more) · K spot the mistake · L fluency (off).
  - Rounding: anything with a part of a cent is rounded BEFORE it is used again (the question says so), and shown with ≈, so
    every printed equation is true. LL graphs use `free:true` (cells need not be square) so the pay lines are not needle-thin.
* Verified (Playwright): quizzes 560 / 480 generated items and 53 play checks each; worksheets 5,760 questions each
  (16k / 22k equations re-evaluated, 9k / 11k part values traced), 360 layout checks each (every level × spacing × setting:
  nothing past a page or card, key mirrors the paper, no answers on student pages), PDF pages = preview, 390 px no sideways
  scroll. The registry `?v=` chain was bumped through resultUtils → quizInsights → analytics / reports → day-book cloud.js →
  plan.js (homepage, Resources by Stage, Teacher Platform).
