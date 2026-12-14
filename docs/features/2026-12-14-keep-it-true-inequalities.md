# KEEP IT TRUE — TAB 4 INEQUALITIES (Equations series, build 2)

> Dated 2026-12-14. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/keep-it-true-design.md` (the tool) and `claude/equations-series-plan.md` (the series).
> Earlier notes: `2026-12-13-keep-it-true-solving-equations.md` (tabs 1–3), `2026-12-14-keep-it-true-quizzes-worksheet.md` (the family).

**MA5-EQU-P-01**, content statement `inequalities`: "Solve linear inequalities and graph their solutions on a number line".
Teaching tool only for now (no quiz or worksheet sections yet). Same page and URL; `?tab=4` opens it for one visit; key 4.
The syllabus wording was matched from the content-statement file; the NESA page itself was not fetched this session.

## The idea
An inequality has a RUN of answers, not one. A line of the numbers that make it true (green dots, white rings for the
rest) sits under the working on every step, and **it never changes**: every move keeps it true, exactly as tabs 1–3 keep
one answer true. "line 3: the same numbers" says so.

## Steps (`buildSteps`, tab 4)
card → **test** (which numbers make it true? the dots fill in from left to right; the tip tries one in and one out) →
the moves (`m{i}`, an `lcd` step before × the LCD, as tab 2) → **why** (after the FIRST move that × or ÷ by a negative;
Settings › "Why the sign turns round", on by default) → **check** → [mis] → [paths] → **ans** (graph the answer).
* **A flip move** (× or ÷ by a negative, `isFlip`) plays in two beats: the new line first keeps the sign (red, `Ef{j}`
  mirrored) and the dots change, ringed in red, "sign kept: some numbers changed!"; then the sign mirrors round (purple,
  a curved arrow `Ta{j}`) and the dots come back, "sign turned round: the same numbers again". Title adds "and turn the
  sign round"; the tip names the rule (> becomes <…).
* **why:** a number line −7…7 (or so); two numbers a < b (a = |k| up to 4, b = a + 3) and × (−1) as dashed half-turn arcs
  about 0 to −a, −b; "a < b" then "−a > −b" and "the order turned round, so the sign turns round". The tip says
  ÷ (−3) = ÷ 3 (keeps the order) and × (−1).
* **check:** the boundary (both sides equal: included for ≤ ≥, not for < >), a number inside (✓) and one outside (✗), each
  put into the FIRST inequality (`addCheck4`, `testNums()`).
* **mis (the tempting mistake):** the sign kept at the first flip (`misSign()`); "Try x = t: it fits that, but the first
  inequality says … not true". Only when the plan has a flip; with no flip there is no mis step.
* **paths:** the second path prefers one that differs in turning the sign (move the x-term so it stays positive), else
  a different first move. Each line shows its sign; a turned sign is purple.
* **ans:** the working, then the answer on a larger number line: the dots fade, a ray with an arrowhead, an open circle
  (< >) or a closed one (≤ ≥) at the boundary, and the label x ≤ 3.

## Engine (`p2_engine.js` … in `/home/claude/kit` parts → `tools/tool-shell/src/keep-it-true.html`)
* An equation object may carry `rel`: "lt" <, "le" ≤, "gt" >, "ge" ≥ (no `rel` = an equation). `FLIPR`, `relHolds`
  (exact), `sameSet`, `isFlip`. `solveSet` returns `{x, rel}` (all / none for an inequality are refused as questions).
  `applyMove` keeps `rel` and turns it for × / ÷ / × LCD by a negative and for swap.
* Formatting: `RELS`, `relS(e)`, `relH(e)`; `eqH`/`eqT` print the sign. Equations print exactly as before.
* Kinds (`KINDS[4]`, `make4`): two (ax + b rel c, either way round) · neg (a negative x-term: b − ax) · brk (k(x + b) [+ e],
  k negative about half the time) · both (x on both sides) · frac (x/a + b, (x + b)/a, −x/a + b) · mix (default; neg weighted
  up). `DEFAULTQ[4]` = 15 − 3x ≥ 6. Answers: positive, negative or fraction boundaries (Settings › Answers).
* `okQ` for tab 4: every line has the same set, the last line is x rel b. `derive` alt paths must have the same set.
  Non-whole boundaries in alt paths are allowed only on tab 1 now (tab 4 alt paths stay whole).
* Your own: `parseEq` takes =, <, >, ≤, ≥ (and <=, >=), exactly one. A typed inequality opens tab 4; on tab 4 a typed
  equation goes to tab 2 (fractions) or tab 1. Refused: two signs, already solved, always/never true.

## Board, layout
* `boxes("iq" | "iqend")`: the working above the truth line; `addTL(add, box, o)` modes test / dots / wrong / turn / graph.
  Integer dots `tG{k}` / `tW{k}` cross-fade; rings `tM{k}` (changed numbers), `tR{k}` (the mistake's number); the graph
  has `tRay`, `tB` (circle), `tBl` (label). The graph box is ~40% of the board height at the end (`big`).
* `addWhy`, `addCheck4`, `addMis4`. NUMK has `fx` (horizontal mirror of a maths sprite); a `turnA` sprite draws the
  curved arrow.
* Tag "MA5-EQU-P-01" (purple, "Path: Equations B"). Mode button "Inequal." with "a run of answers".

## The quiz and worksheet
They cut the same MATHS and BOARD sections, so they now carry the tab 4 code unused (the quiz's settings have no `why`,
so no why step). Re-built: quiz build.py, worksheet rebuild.py; both families' harnesses still pass.

## Verified (Playwright, 2026-12-14)
* Engine: 7,200 generated inequalities (every kind × positive / negative / fraction answers): every line has the same set,
  the first inequality re-tested at quarter steps either side of the boundary, boundary included only for ≤ ≥, the sign
  turns exactly at × ÷ by a negative and at a swap, alt paths keep the set, no NaN/undefined text. Tabs 1–3: 13,500 still clean.
* Every tab 4 step at four progress values, 3 questions a kind × 6 kinds × 3 answer settings, at 1366×768, 1024×768,
  1920×1080, 1280×720 and 390×844: nothing off the board, no text overlaps at rest, no NaN. Tabs 1–3 re-walked.
* 68 behaviour checks at 1366 and 390 (key 4, ?tab=4 default, every step played with the real animation, closed and open
  circles and the ray, Back through the flip, check wording, the mistake board, why toggle, no why without a flip, own
  inequalities and refusals, a typed equation going to tab 1, a fraction inequality, ten new questions); tabs 1–3 47 checks.
* Listings: toolLinks row "Keep It True (Inequalities tab)" under MA5-EQU-P-01 (`?tab=4`); the tool's own row and homepage
  card mention inequalities (build-home adds MA5-EQU-P-01/inequalities to the card). `toolLinks.js?v=` bumped in
  resources, Day Book and teacher portal.

## Next
Tab 5 Change the subject (build 3, MA5-EQU-P-02 `literal`). Then the family gains Inequalities and Change the Subject
quizzes and worksheet sections.
