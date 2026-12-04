# Earning Money — Wages and Salaries (Stage 5 teaching tool)

**Built 2026-12-04.** `interactive-tools/stage-5/number/earning-money/index.html`, on the tool-shell kit
(source `tools/tool-shell/src/earning-money.html` — edit the source, then from `tools/tool-shell/`:
`python3 build.py src/earning-money.html ../../interactive-tools/stage-5/number/earning-money/index.html`).
Filed under **MA5-FIN-C-01**, idea `earning`. localStorage `mmt.earningMoney.v1` (settings only).
Test hook `window.__EM__`. No Firebase, no registry entry; Tools menu has greyed Worksheet Creator /
Student Quiz rows plus live links to the Financial Mathematics A whole-topic quiz, Counting Strategies
for Linear Relationships and the Financial Expectation Spinner.

## The pedagogy (Jeff's brief, 2026-12-04)
Pay built as a MULTIPLICATIVE idea that is also a LINEAR RELATIONSHIP: **the rate is the gradient.**
The side panel holds the linear lens — a live graph, the table of values and the equation — building
as the steps run on the board (the counting-strategies idea inside the trapezium shell).

- **Wages** (mode 1): each hour is a BLOCK whose height is the money it earns. A penalty hour is a
  taller block: the ordinary hour's blue base plus a day-coloured top piece (×1.5 = half as much
  again). Steps: one hour → count on (only the first 3 hours — then "too slow") → multiply instead
  (remaining blocks appear OUTLINED; the line and P = 57.75n appear before the answer) → the answer
  (blocks fill, read-off guides on the graph) → compare the days (one hour of each day side by side;
  the graph zooms out to the family of lines ×1, ×1.5, ×2, ×2.5). The answer is never on screen
  before its step (the count stops at 3 hours precisely so the running total cannot reach it).
- **Overtime** (mode 2): a week past the ordinary hours (35/38/40, default 38). The first 38 thin
  blocks are blue; hours past the threshold grow orange tops. THE GRAPH BENDS at the threshold —
  gradient jumps from the ordinary to the overtime rate; the equation goes piecewise
  (P = 32n for n ≤ 38; P = 1,216 + 48(n − 38) after). Last step compares a flat rate (dashed line,
  "overtime paid $x more").
- **Salary** (mode 3): the year as a BAR cut into 52 / 26 / 12 equal slices (aligned bars, same
  year). The graph is EARNED-SO-FAR vs WEEKS: one line y = (A ÷ 52)w with weekly beads, fortnightly
  and monthly dots all ON the line — the pay period only decides where the dots sit. The trap step
  (step-local, like the trapezium's ghost): 4 × weekly falls SHORT of a month — a red bracket under
  4 week-slices ends before the first month slice, and the wrong point falls below the line on the
  graph. Check step: 52 × wk = 26 × fn = 12 × mo = the salary. Directions: given the salary (cut
  down) or given a weekly pay (stack up ×52). 1 year = 52 weeks is stated on the question line.

## Decisions to keep
- Jeff chose (2026-12-04): BOTH overtime forms (family of lines AND the piecewise week); the
  cumulative salary line with paydays as dots; friendly numbers by default with a realistic-cents
  setting; multipliers ×1.5 Saturday / ×2 Sunday / ×2.5 public holiday.
- **All money is integer CENTS.** Friendly rates end .00/.50 (so every penalty rate is exact);
  friendly salaries are 156k dollars, so weekly (3k), fortnightly (6k) and monthly (13k) are whole.
  Realistic mode rounds to the nearest cent and the working says "(to the nearest cent)".
- Colour = role: blue ordinary, day colour the penalty loading (Sat orange, Sun purple, PH pink),
  green answers, purple gradient talk, red the trap. An overtime hour's BASE stays blue — the orange
  is only the loading, in both Wages and Overtime modes.
- The graph frame is FIXED per scenario (never resizes between steps); only the family step zooms
  out, animated, and Back zooms back in.
- SVG `text-anchor` must be set as an inline STYLE on `.brkT` texts (the class's CSS beats the
  presentation attribute — the same trap as the Perimeter tool's labels).
- A hidden table must have its innerHTML cleared, not just `hidden` — stale text leaks into
  `textContent` audits.
- Short screens (max-height 880px): smaller graph, keyHint hidden, compact chips — so the question
  card, graph card AND steps panel all fit at 1366×768. `.side` is overflow:auto as a safety net.

## Verified (Playwright, session scratch harness t1.mjs)
148 checks: 600 friendly generations (rates .00/.50, penalty rates exact, salaries ÷52/26/12 whole),
realistic rounding, answer-never-early at EVERY step of all three modes (wage $346.50, overtime
$1,456, salary fortnightly $3,300, weekly before its step, and the ×52 direction), next/back walks,
settings toggles (compare/flat/trap remove their steps; symbols hides P = 57.75n), day chips, rate
input refusals, steppers, threshold change keeping a valid week, given/ask chips, keys (1/2/3,
arrows, P, F), persistence across reload, no sideways scroll at 1366×768 / 1024×768 / 1920×1080 /
390×844 over every step of every mode, Next button on screen at 1366×768, and an animated pass with
real tweens and zero page errors.

## Not built yet
Worksheet creator and student quiz (greyed in the Tools menu); commission/piecework/leave loading
(the whole-topic quiz covers them); a second overtime bend (double time after more hours);
Arabic/Farsi.
