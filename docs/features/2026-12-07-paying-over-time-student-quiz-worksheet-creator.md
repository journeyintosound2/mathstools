# PAYING OVER TIME — STUDENT QUIZ AND WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-07. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-07): PAYING OVER TIME — STUDENT QUIZ AND WORKSHEET CREATOR.** Project doc `claude/paying-over-time-quiz-worksheet.md`.
Both are about JUDGING the deal as well as calculating it (Jeff): two plans from one store (the cheaper one often has the BIGGER
payments), three ways to pay for one thing, and a person with conditions (needs it now / can wait / can only pay so much a
fortnight), where the right way always follows from the numbers. The teaching tool's Tools menu now links both.
* **Quiz** `online-quizzes/stage-5/number/paying-over-time.html` + `paying-over-time-quiz/quiz.js` + `quiz.css`, BUILT by
  `python3 tools/paying-over-time-quiz/build.py` from `tools/paying-over-time-quiz/quiz-src.js` (+ `base.css`, `quiz-extra.css`,
  `shell.html`). **build.py cuts the teaching tool's engine out of `tools/tool-shell/src/paying-over-time.html`** (money and dates,
  businesses and rules, items, schedules, `prep()`, `buildOptions()`, the step builder and the staircase graph) and asserts each
  hook, so a fix in the tool reaches the quiz the next time it is built. Registry `paying-over-time-quiz` →
  `paying-over-time-student-quiz`, masteryTopic `paying-over-time`. Income Tax quiz pattern: one question + one answer per card with
  the offer documents on it; the panel is the tool's own staircase for that question, stepped with Show me as far as the step that
  finds the answer (`upTo`), every answer token masked "?" until settled (`MASK`; axis labels are `rawTxt`, never masked). First
  check scores; unreadable input, a missing cent or a decimal for a count are free nudges; a slip that matches a named mistake says
  so (the NEAREST named slip within a cent wins). Calculator switch. types[] object shape `pot-terms/rate/bnpl/loan/save/compare/
  back/mistake` + `level:x`, `calc:used|unused`. No typed answers. Test hook `window.__POTQ__`.
  Ladder: Sweet reading an offer in whole dollars (each pay-in-4 payment, total and extra on terms, a $12 late fee, a loan's fees, a
  year's rent, how long saving takes, two plans) · Mild cents and fortnights (extra as a %, flat rate over 1 year, $18 a week later
  and the 25% cap rounded DOWN, a loan's total and repayment, renting vs buying) · Medium rates and time (flat rate over 2–3 years,
  I = Prn repayments, "interest free" with fees, a monthly account fee, a loan as a rate a year, the renting limit, three ways)
  · Spicy the rate on what is really owed (the average owed shown TO THE CENT so the working is exact), the price/loan worked
  backwards, a quote checked against the law, paying more a month, choosing for a person.
  Long questions on a 981–1180 px laptop get a wider card (`.work.wide`, kept for the whole question) before they may scroll.
* **Worksheet creator** `worksheet-creators/stage-5/number/paying-over-time.html`, on the worksheet frame: `src/paying-over-time.html`
  + `src/_pot_core.js` (rebuild.py MAP `'paying-over-time'`, core `pot`). The core COPIES the tool's engine (helpers, money, dates,
  BIZ and the rules, items, `savePlan`, `prep`, `buildOptions`): change the tool's rules → re-copy. Sections A buying on terms ·
  B read the payment staircase (graphs drawn in mm: pay in 4, a late payment, deposit + 12 months, terms vs saving on one graph) ·
  C flat interest · D buy now pay later (pay in 4, late fees and the cap, a Lyrebird account) · E small loans (Spicy: a Bandicoot
  quote against the law) · F renting · G saving up · H compare and choose (Spicy: four ways in a table, cross out with reasons) ·
  I draw the staircase (grid + dates + price line printed; the KEY draws it) · J work backwards · K spot the mistake (11 slips) ·
  L fluency (off). Offers printed beside each question in the tool's key-facts style; two columns of parts beside an offer, one
  beside a graph (`q.rpc`). Answer space lines/answer only; dates from the day it is made. `stairSVG(g)` (mm): ticks thin out when
  crowded, a step label near the y-axis goes right of its dot, legend bottom-right. Test hook `window.__WS__`.
* Verified: quiz 320 generated questions re-derived + 4,968 printed equations true + every level played to 10/10 with the payload
  checked, nudges, slips, Next = wrong, every card fits at 1366×768, 1024×768 (wide card), 1180×800, 1920×1080, 390. Worksheet
  3,840 generated questions (every section × level) with 10,500 printed equations true and answers re-derived from the PRINTED offers, 72 papers (every
  level set × spacing × answer space × colour) with nothing past a page or card, key mirrors the paper, no answers or staircases on
  student pages, PDF pages = preview, 390 with no sideways scroll.
