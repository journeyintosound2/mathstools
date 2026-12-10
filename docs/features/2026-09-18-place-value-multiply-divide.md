# PLACE VALUE — MULTIPLY AND DIVIDE

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-18. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-18, session — being pushed): PLACE VALUE — MULTIPLY AND DIVIDE
BY 10, REBUILT.** `interactive-tools/stage-3/number/multiply-divide-by-ten/index.html`
was an early tool on the old back-pill shell. It is now on the shared MMT
topbar with Settings and Tools menus, same tokens as the other Stage 3 tools,
and the model underneath was rewritten. Same URL, same three siblings (class
flash cards, student practice, worksheet creator); filed under **MA3-RN-01** as
before, which is the right outcome precisely because that outcome is about
place value AND THE ROLE OF ZERO.
* **THE DECIMAL POINT IS NOT A DIGIT AND IS NOT IN THE DIGIT LAYER.** It is
  painted into its own column band — a tinted strip with a vertical line
  running the full height of the grid and a "POINT STAYS" pin above it — so it
  is not merely that the point does not move, it is that no code path exists
  that could move it. That is the whole pedagogy of the tool: the digits change
  place, the point does not. **The harness asserts the point glyph is at the
  same pixel after every operation**, across four starting numbers, sixteen
  operations and five viewports. Do not make the point part of the number.
* **NOTHING MULTIPLIES A JAVASCRIPT NUMBER.** A number is a list of
  `{id, d, place}` digits and x10 is `place + 1` on every one of them. So
  523.146 x 10 is exactly 5231.46, never 5231.459999999 — the old tool did the
  arithmetic in floats. 78 shifts are re-derived in the harness against
  string-shifted expectations that owe nothing to floats.
* **THE DIGITS TRAVEL; THEY ARE NOT RE-RENDERED.** Each digit is one absolutely
  positioned element in a layer over the columns, animating its `left` between
  measured column centres. The old tool ran a CSS slide and THEN redrew the
  grid, so the digits slid and snapped. A digit crossing the point travels
  further in pixels than the others, because the point column sits between
  them — the harness checks the landing COLUMN, not a constant pixel step, and
  that is why.
* **PLACEHOLDER ZEROS ARE DERIVED, NOT CARRIED.** A zero that is only holding a
  column open is not one of the digits that travelled, so it never travels: it
  is recomputed after each hop, pops in when a column is left empty, and fades
  when it is no longer needed. It is drawn hollow/grey so a class can tell it
  from a digit that moved. This is the answer to "just add a zero" — 52 x 10
  shows the 5 and the 2 moving and a zero being WRITTEN IN behind them. An
  internal zero (the 0 in 5031) IS a digit of the number and does travel.
  **The old tool printed trailing zeros — 5231.46 displayed as 4 6 0 0 0 0.**
* **THE GRID IS A FIXED NINE-COLUMN WINDOW**, hundred thousands to thousandths,
  all on screen at once. The old one was nineteen columns with sideways
  scrolling and vertical labels, so the digits were tiny and the class had to
  scroll to follow the movement. A move that would push a digit off either end
  DISABLES that button rather than erroring afterwards, and a typed number past
  the window is refused at the input. The scientific-notation fallback is gone
  (teacher decision 2026-09-18) — it is a different lesson.
* **x100 AND x1000 ARE PLAYED AS SEPARATE HOPS OF TEN**, with a chip reading
  "x 10 — hop 2 of 3" (teacher decision 2026-09-18). Multiplying by 1000 IS
  multiplying by 10 three times and the tool should show that, not slide three
  columns in one motion. Settings › Speed › "Straight there" turns the
  animation off entirely, which is also what the harness runs at.
* **THE BOARD IS MEASURED TO FIT, TWICE.** `fitGrid()` binary-searches the
  column width against the real page, then binary-searches the box HEIGHT
  separately, because a projector usually leaves vertical room over and a
  guessed cap wastes it. Boxes are capped near square — a tall thin box stops
  reading as a place value column. Verified at 1920x1080, 1366x768, 1280x800,
  1024x768 and 1512x982 with no page scroll and no digit outside the grid.
* **The "POINT STAYS" pin has a lane of its own above the labels.** Tucking it
  into the labels row saves 20px and costs a collision with "ones" and "tenths"
  as soon as the columns narrow — it did, at 1024.
* **Verified** through Playwright: 59 checks — the point at the same pixel
  after every operation and at every viewport, 78 exact shifts with the
  out-of-range ones correctly disabled, the zero rules (no invented trailing
  zeros, a leading zero before the point, an internal zero travelling), every
  digit landing one column along, x1000 announced as three hops, the board
  edges and the four input refusals, the running expression accumulating and
  Reset clearing it, all five settings, 40 random numbers all still movable
  both ways, five viewports, and the arrow keys. Harness is in the session
  scratch, not the repo: `check.mjs` (it sets Speed and the switches through
  `dispatchEvent`, since both live inside menus or behind styled toggles).
* Left arrow multiplies and right arrow divides, because that is the way the
  digits go.
