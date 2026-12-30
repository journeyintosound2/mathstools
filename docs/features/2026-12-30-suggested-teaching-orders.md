# Suggested teaching orders for every Stage 4 and 5 outcome (2026-12-30)

Jeff: every Stage 4 and 5 outcome gets a teaching order, in "the best teaching order for conceptual understanding", and the name becomes
**Suggested Teaching Order**, because teachers will choose their own. 9 outcomes had one (8 pages); 48 new ones were written.

- **Where:** `teaching-orders/stage-4/*.html` (9), `teaching-orders/stage-5/*.html` (39), `teaching-orders/index.html` (all 57, by stage and strand,
  with the big idea of each). Purple part of the whole-topic banner on Resources by Stage; "All suggested teaching orders" beside Expand all at
  Stages 4 and 5; "Suggested teaching order" under Teach it in the Explore menu of every tool an order opens.
- **Built, not written by hand:** `tools/teaching-orders/` (README there). The words are in `data/*.mjs`; names of tools, tabs, quizzes and worksheet
  sections are looked up, and the build stops if one has gone or a content statement isn't covered.
- **What a page has:** the big idea; steps in coloured groups (each with NESA's content statements): ask the class · open together, tabs not to skip in
  bold · practise · listen for; then Why this order? · What can move · Short of time? · Before the screen · Support and stretch · Say it the same way;
  the outcomes it comes after and leads to. Six long ones (integers, FDP, ratios, area, equations C, circle geometry) use the back of the sheet,
  five of them with a table for the teacher's own order.
- **Where the order isn't NESA's listing order**, the page says so and why: MA5-ALG-C-01 and P-01 (brackets and factorising before fractions), ALG-P-02,
  EQU-P-01 (inequalities, then x² = 9 and x³ = 8, then the zero product), EQU-P-02, LIN-P-01 (moves before symmetry), MAG-C-01, DAT-C-01 (quartiles
  before standard deviation; `claude/data-series-plan.md` has it the other way), DAT-C-02 (describe before the line of best fit), DAT-P-01, NET-P-01.
- **The eight older pages** keep their address and layout; the name, the footer line and an "All orders" button are new.
- `tools/build-links.mjs` finds the orders itself (it reads which tools each page opens); 54 hand-written rows came out of `toolMenus.js`.
- **Estimates:** "Allow about N lessons" is a judgement. **Gap found:** no teaching tool for × and ÷ of algebraic fractions with a number underneath
  (MA5-ALG-C-01); step 9 borrows the fraction area model and the whole-topic worksheet.
- Checked: every statement of the 48 outcomes is in a group (the build), pages measured and printed (`check.py`), every link opened (`check.py --links`).
