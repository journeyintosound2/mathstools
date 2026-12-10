# COMPLETE THE SQUARE

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-31, session — being pushed): COMPLETE THE SQUARE.** A Stage 5
teaching tool at `interactive-tools/stage-5/algebra/complete-the-square/index.html`,
built directly from Jeff's own whiteboard lesson (the photos in
`Complete the square notes.pdf`). Self-contained inline CSS/JS, same shell and
tokens as the Stage 4 tools. **The tile colours are the sticky notes from the
board and must not change** — blue x², green x-terms, yellow the constant on
the right, pink the piece that completes the square. A class that saw the
board sees the same picture here.

* **TWO modes, one segmented control.** *Build it with tiles* (numbers) and
  *Prove the formula* (the same moves on ax² + bx + c = 0, ending on the
  quadratic formula). Steps 5–8 of the lesson notes ARE the proof mode.
* **Clicking the tile IS the move.** The glowing ring sits on the green
  rectangle (click → it halves and the second half slides underneath), then on
  the empty corner (click → the pink square drops in), then on the two
  right-hand tiles (click → they merge). Next/Back still walk the whole
  sequence, and every hotspot is a real `role="button"` with `tabindex` so it
  works from the keyboard.
* **ONE LAYOUT FOR BOTH SIGNS — the tiles are a TWO-WAY TABLE, not a cut-out.**
  Teacher feedback 2026-08-31 replaced the curly braces and their bracketed
  side lengths with plain **edge labels on the top and left**, the way an area
  model is normally labelled: `x` and `h` sit against the column and the row
  they measure (`EDGE_FS = 26`, `S.edges`), and every cell is simply the
  product of its two edges — `x²`, `hx`, `hx`, `h²`. That one change made the
  old cut-off-strips branch for negative b unnecessary and **it has been
  deleted**: for x² − 2x = 143 the edge label just reads `−1`, the two `−x`
  cells are hatched, and the corner reads a **positive** `1` because
  (−1)(−1) = 1. The sign arithmetic is now visible in the table instead of
  being narrated by a second story. Same four tile ids (`sq/gr/gb/pk`), same
  2×2 grid, both signs.
* **THE PROOF STARTS WITH THREE STEPS OF PURE ALGEBRA, BEFORE ANY TILE.**
  Teacher feedback 2026-08-31. The tiles can only ever show a MONIC quadratic,
  so the proof does the two moves that get there first, one arrow-press each:
  step 1 is ax² + bx + c = 0 on its own, step 2 takes c across, step 3 divides
  every term by a — and only on step 4 do the tiles appear. When a is divided
  out the monic equation slides up to become the headline
  (`proofHeadHTML(monic)` + a `.swap` class re-triggered with
  `void head.offsetWidth`); taking c across deliberately does NOT touch the
  headline, because the equation on the card is still the one being solved.
  That is why the three step constants are **functions of the mode, not
  numbers**: `TILE_FIRST()` (0 numbers / 3 proof), `DISPLAY_START()` (4 / 7)
  and `STEPS()` (7 / 10, from `NUM_STEPS` and `PROOF_STEPS`). Anything that
  indexes steps must CALL them — using `DISPLAY_START` as a constant is a real
  bug a headless check now catches.
* **THREE FINAL LINES IN THE PROOF, NOT FOUR.** Rooting both sides and then
  simplifying √(4a²) to 2a read as the same line twice on screen (teacher
  feedback 2026-08-31), so the perfect square comes out in the one move:
  (x + b/2a)² = (b²−4ac)/4a² → x + b/2a = ±√(b²−4ac)/2a → the formula. A check
  asserts the three lines are pairwise different and that the radical appears
  on exactly two of them.
* **FOUR TILE STEPS, THEN THE MODEL GETS OUT OF THE WAY.** The tile steps
  build the picture; from `DISPLAY_START()` the tiles vanish and the algebra
  takes the whole board at display size, one line at a time — 3 lines in
  numbers mode, 4 in the proof. Back and forward across that boundary is the
  point: the teacher can pull the picture back to show where a line came
  from. **Both solutions are always shown**; there is no toggle. The history
  note about negative roots is the optional **Explainer note** (Settings,
  default OFF) — the area/non-negative argument is a teacher-talk moment,
  not screen furniture.
* **The right-hand side is a SQUARE, and the same size as the completed one.**
  196 is the area of a square of side 14, so drawing it as a wide rectangle
  quietly contradicted the next step (teacher feedback 2026-08-31). At step 4
  the merged tile is a square of side `XS + hS`, top-aligned with the left —
  "square = square" is what makes rooting BOTH sides obvious. It also keeps
  the yellow tile's id (`yc`) so it GROWS into that square rather than
  cross-fading, and the pink piece beside it is drawn h by h because it is
  literally the corner that was just added.
* **Crossing into the algebra is a MORPH, not a fade.** The pieces are already
  on screen — the two TOP EDGE LABELS naming the side, and the number in the
  square — so on the last tile step → first display step they FLY into their
  places in `(x + 13)² = 196` while the brackets, the ² and the = fade in
  around them, and they fly back on the way in reverse. Three things make the
  handoff seamless and must stay true: `sideParts()` builds `x + h` out of the
  very nodes the edges draw and spaces it with measured `SP()`s, so each edge
  label lands exactly on its own slot inside the bracket (the negative case
  drops the `+` and uses one wider spacer instead); `line1Spec(true)` returns
  the line with those
  two pieces wrapped in `GH()`, which MEASURES identically but draws nothing,
  so the frame has holes exactly where they land; and each piece is painted
  twice mid-flight, its tile colour fading into its equation colour, so
  neither end pops. Headless checks assert the flight's destination equals
  what `layoutLines` gives the static line, to the pixel.
* **The maths line states the CURRENT EQUATION, not the move just made.**
  Halving a tile does not change the equation, so step 2's line is identical
  to step 1's in BOTH modes. An earlier build printed
  `(b/a)x = (b/2a)x + (b/2a)x` at that step and it did not describe the
  picture on screen; teacher feedback 2026-08-31. The cue carries the move,
  the maths line carries the state.
* **The randomiser picks the ROOTS, not the coefficients.** With roots p and
  q: b = −(p+q), c = −pq, side = |p−q|/2, so the side is always exact and no
  random equation ever needs a surd. Roots are given **opposite signs**, which
  forces c > 0 (a positive yellow tile, the picture the lesson used) and
  guarantees the second-solution step always has something to say. Tiers:
  Starter (small even positive b) → Core (even, either sign) → Stretch (odd b,
  so half of it is a half) → Challenge (big, either sign).
* **Typed equations are freer than random ones:** any b and c, with a surd
  side rendered exactly (`sideOf` pulls the 4 out — √t = √(4t)/2 — so odd b
  still lands exactly), and **a negative completed area is reported as "no
  real solutions" rather than drawn**. That guard is where the discriminant
  lives; do not let it silently draw a square with negative area.
* **The tiles are SCHEMATIC and must stay so.** x is unknown, so a true-to-
  scale picture is impossible (in x² + 26x = 27 the answer is 1 and the
  x-square would be a speck). `hSize()` still grows the h-side with √|h| so 13
  looks bigger than 3, clamped to 58–122 against a fixed x-side of 168.
* **The viewBox is computed per equation** (`computeVB`, over the TILE steps
  only, never mid-tween) so the tiles fill the card and the algebra display is
  then centred inside that same box — the card does not resize when the model
  steps aside. It must also reserve the MEASURED extent of the EDGE labels:
  once `b/2a` is a real fraction a fixed padding is not enough. The left-hand
  labels hang 20px clear of the tiles (raised after a clash on the vertical
  axis, teacher feedback 2026-08-31).
* **The `=` column starts after whatever the left side actually reaches**, per
  step. With a fixed column the wide b-by-x tile at step 1 sat on top of the
  equals sign and the yellow tile (teacher feedback 2026-08-31); a headless
  check now asserts the clearance at every tile step.
* **There is a small SVG MATHS TYPESETTER in here** (`MT/MI/MR/MF/MS/MP/MB/SP/GH`,
  `mSize`, `mDraw`) — real fraction rules, real radicals with a vinculum, and
  brackets that grow. Slash notation was rejected on teacher feedback.
  Every variable goes through `MI()`, and **it is set the way WORD SETS IT**:
  Word's equation editor does not slant an upright face, it draws variables
  from Cambria Math's own italic alphabet, which lives in Unicode's
  **Mathematical Alphanumeric Symbols** block (x → U+1D465, and ℎ from U+210E
  because the block has a hole there). `mathItalic()` does that mapping and
  `detectMathAlpha()` decides ONCE at boot whether to use it — it measures a
  run of those code points against a run of private-use ones, and equal widths
  mean both came back as notdef boxes, so it falls back to ASCII plus a
  synthesised `font-style:italic` and nothing ever tofus. `--mathFont` leads
  with **Cambria Math** for exactly that reason, then the other real maths
  faces, then serifs that at least own a genuine italic. Everything
  mathematical also dropped from weight 800 to `--mathWeight` 500 — an
  equation editor sets regular weight, and 800 was most of why it did not look
  like one (teacher feedback 2026-08-31). Numbers and operators stay upright in
  `MT()`, and `coefX(v)` writes the coefficient of x and **never prints a 1**,
  so it reads `−x`, not `−1x`. Two
  traps it exists to avoid: **SVG collapses leading and trailing whitespace**,
  so every gap is an explicit measured `SP()` spacer and never a space inside
  a text node (a text node's rendered and measured widths disagree, which put
  the `=` on top of the following fraction rule); and **display lines are
  stacked on their measured ascent and descent**, because a fixed line step
  makes a fraction-inside-a-radical-inside-a-fraction land on the line above.
  Widths come from `getComputedTextLength` with an `approxWidth` fallback, so
  it still lays out under jsdom.
* **Gotchas:** the proof's tiles carry a typeset NODE and no plain label, so
  the label guard has to test `t.label != null || t.node` or every green and
  pink tile prints blank; a hyphen is not a minus sign, so labels go through
  `neat()`; and the hatch fill for negative cells is a `<pattern>` with a
  `patternTransform`, which `getBBox` ignores — so a naive overflow audit has
  to measure the cell, not the paint.
* **Verified headlessly** (jsdom, 151 checks): 7560 equations re-derived
  independently (both roots substituted back into x² + bx = c), 2000 random
  equations against their tier rules, every surd squared back to its target,
  the scene geometry (the corner exactly fills the L-shape's gap and is h by
  h; the wide tile is exactly twice the halved one), the negative-b branch,
  the answer never leaking before its step, the click targets actually
  advancing, both modes rendering cleanly over 720 steps, no hyphen ever used
  as a minus, the mode-dependent step constants, the three opening algebra
  steps revealing one line each with no tiles on screen, the divide-by-a
  headline matching the monic tiles, the three final proof lines being
  pairwise different, every cell of the two-way table equal to the product of
  its edge labels in both signs, and every variable set correctly in BOTH
  typography paths — italic in the fallback, real math-alphanumeric glyphs and
  nothing synthetically slanted when the alphabet is there. Screenshotted
  through Playwright at every step of both modes with an out-of-viewBox audit.
* **Wired in:** cross-listed in `resources/toolLinks.js` under **MA5-EQU-P-01**,
  **MA5-EQU-P-02** and **MA5-ALG-P-01**, plus a homepage Interactive Tool card
  (interactive count 26 → 27). Its **"Tools ▾" menu holds two greyed-out
  rows** — Worksheet Creator and Student Quiz, neither built.
* **Deliberately not built (v1):** non-monic a ≠ 1 in the TILE mode — the
  PROOF mode now does the rearranging explicitly (steps 1–3 above), but the
  numbers mode still opens monic; and same-sign roots / c < 0, which would put
  a negative on the yellow tile.
