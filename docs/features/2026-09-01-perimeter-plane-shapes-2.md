# PERIMETER OF PLANE SHAPES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-01. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-01, session — being pushed): PERIMETER OF PLANE SHAPES.** A
Stage 4 teaching tool at
`interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/index.html`,
filed under **MA4-LEN-C-01**. Self-contained inline CSS/JS, same shell and
tokens as the Unit Conversion tool. It takes the perimeter trace from the
Area Model Splitter and drops the grid entirely: plane shapes drawn TO SCALE
from their own side lengths. Teacher choice 2026-09-01: its "Tools ▾" menu is
ONE live row — the **Worksheet Creator** — with Student Quiz greyed out; the
Splitter links back. No Firebase, no registry entry, no student quiz yet.

* **THE TRACE REFUSES TO WALK PAST AN UNLABELLED SIDE.** This is the whole
  tool. The walk stops dead at a `?` side, that side pulses, and the prompt
  asks for it to be clicked; resolving it resumes the walk automatically from
  the same index. The common Year 7 error is not adding wrongly, it is adding
  four numbers when the figure has six sides, so the tool makes that
  impossible rather than marking it afterwards. `S.waitingOn` holds the index;
  `resolveEdge` re-enters `runWalk()` only when it matches.
* **A MISSING SIDE IS FOUND, NOT GUESSED.** Clicking a `?` flies a GHOST of
  the side it comes from across the figure and lays it on top. THREE forms,
  all declared per shape as `derive`:
  `{type:'copy', from:[i]}` for an equal side; `{type:'sum', from:[i,j,...]}`
  for a long side, where the ghosts land END TO END so they visibly cover it;
  and `{type:'part', whole:w, others:[...]}` for a SHORT side, where the other
  pieces fly onto the (labelled) long side and stop short.
  **THE `part` SEQUENCE HAS FIVE BEATS AND THEY ARE ALL LOAD-BEARING**
  (teacher feedback 2026-09-01): the known pieces fly on → they slide TOGETHER
  and become ONE number with a pop (`5 + 6` becomes `11`) → the unknown flies
  ACROSS and takes the room that is left → `11 + ? = 15` → the answer pops in
  place and flies HOME with another pop. The pieces are packed to the START of
  the long side. **THE GAP NEVER MOVES** (teacher feedback 2026-09-02): it
  keeps the unknown's OWN slot, directly across the figure from the side it
  stands for. It does not have to move — the pieces TILE the long side, so
  taking the unknown's slot out always leaves one clear stretch. Packing them
  to the long side's `A` end is packing to a WINDING direction, not to a place
  on the screen, and on a U-shape it threw the gap to the opposite corner from
  the side being found, where it read as a different side altogether.
  What cannot always be drawn is the merged BAR: with the unknown at one END
  the known pieces are already side by side and merge where they truly are;
  with it in the MIDDLE they sit on either side of it, so nothing is merged
  and the prompt does the adding instead. A tidier picture is not worth a
  misleading one. Harness check 11 asserts the gap lands within 6% of the
  long side's length of the side it stands for, and it FAILS on the old
  packing — verified before the fix was accepted.
  Subtraction as "what room is left", never as a rule. The animation IS the
  justification; do not replace it with a printed one.
* **EVERY NUMBER IN A `part` RUN SITS INSIDE THE FIGURE.** The long side's own
  number is outside it, and two numbers on one line collide.
* **WHAT IS MISSING IS A SETTING, NOT A DIFFERENT SHAPE.** Every composite
  declares `groups {whole, parts[]}` (a long side and the shorter sides that
  tile it) and `pairs [i,j]` (simply equal sides); `applyReasoning` reads
  `S.missMode` — mix / whole / part — and decides what to hide. Groups and
  pairs NEVER share an edge, which is what guarantees the source of a
  derivation is itself labelled. Teacher feedback 2026-09-01: leaving only the
  long sides missing trains one move; the short-side case is the one that
  catches students out.
* **SIX COMPOSITES, FROM THE TEXTBOOK PAGES.** L, T and cross; then the
  harder group — staircase (3–4 steps), U (one notch) and E (two notches).
  The notch is the point of the last two: **P = 2(W + H) breaks there.** A
  step can be pushed out to the enclosing rectangle, a notch cannot, so each
  notch adds its depth TWICE and `boxFormula` says so on the card. A headless
  check asserts the box rule for L/T/cross/staircase and asserts it FAILS for
  U/E.
* **THE GHOSTS ARE ORDERED GEOMETRICALLY, NOT BY HAND.** `sortAlong` projects
  each piece's midpoint onto the long side's own unit vector; `slotsAlong`
  then lays the lengths end to end, rescaled to fill it exactly so rounding
  can never make a piece overshoot. That is what makes the `part` gap appear
  in its TRUE position, and it survives every rotation. Hand-listed ordering
  broke as soon as `rot90` was applied.
* **A LONG THIN FIGURE IS NEVER TURNED ON ITS SIDE.** `turnFor` allows the
  quarter turns only when the figure is roughly as wide as it is tall; a 2:1
  comb rotated to portrait is bound by the board's height, renders at half
  the size, and takes the room its numbers need with it. An elongated figure
  gets the half turn instead, which costs no scale. Related: the viewBox
  WIDTH follows the figure's own aspect ratio (`computeFit`) and the board's
  max-width is derived from it, so a portrait figure is never letterboxed
  inside a landscape box.
* **THE NOTCH MUST BE A BITE, NOT A SLOT.** A notch three deep and six wide
  has to hold three numbers in three units of depth. `comb().dims()` keeps
  each gap within one unit of the depth and derives H from W, so every notch
  has a roughly square mouth — which is also how a textbook draws one.
* **THE GHOST'S NUMBER IS OFFSET ALONG THE LINE'S OWN NORMAL** —
  `translate(0,-27) rotate(-ang)`, in that order. Offsetting in screen space
  (`rotate(-ang) translate(0,-25)`) puts the number on top of a vertical side.
* **A CSS `transform` REPLACES AN SVG `transform` ATTRIBUTE.** A pop keyframe
  put on the group that carries `translate()/rotate()` parks the ghost at the
  ghost layer's ORIGIN, and `animation-fill-mode: both` leaves it there for
  the rest of the lesson — the stray orange bar teachers reported. Every
  ghost is therefore built as `g` (position) > `.ghostInner` (scale) > line +
  label wrapper > `text` (its own pop), and a keyframe only ever touches
  `.ghostInner` or the `text`. Harness check 9 samples the whole sequence and
  fails if any flying number leaves the figure's box.
* **WHICH SIDE A FLYING NUMBER FACES IS A QUESTION ABOUT THE ANGLE IT LANDS
  AT.** A segment is symmetric, so `nearestAngle` may settle a ghost 180°
  round from the angle it was asked for; asking `labelSide` at the requested
  angle put two numbers of the same run on opposite sides of one line. A
  ghost carries `pin = {nx, ny, want}` (+1 outside, −1 inside) and `applyPin`
  recomputes the side from the RESTING angle inside `moveGhost`.
* **EVERY RESET RETIRES THE RUNNING ANIMATION.** `S.resolveToken` is bumped
  by `abandonAnimation()`, `resolveEdge` checks `alive()` after every await,
  and the ghost layer is swept — otherwise "New numbers" pressed mid-flight
  stranded the numbers on screen and the abandoned sequence carried on
  editing a figure that no longer existed. Harness check 10 covers it.
* **LABEL PLACEMENT IS SOLVED, NOT COMPUTED.** A twelve-sided figure with
  3 cm sides puts its numbers on top of each other. `solveLabels` sizes the
  type from the SHORTEST side, then places most-constrained-first over three
  sweeps — each label choosing which SIDE of its own line to sit on (the
  inside of a notch is often the only place a number fits, which is where a
  textbook puts it) and how far to slide along it — then relaxes the rest
  apart, `out` being allowed to go NEGATIVE so the two walls of a notch can
  pass back across their own lines instead of deadlocking. If nothing packs,
  the type steps down until it does. Verified at zero collisions and zero
  spill over 2160 generated figures.
* **TWO TRAPS COST HOURS HERE; BOTH ARE STILL LIVE.**
  (1) `.sideLabel` MUST NOT declare `font-size` in CSS — a CSS declaration
  beats an SVG presentation attribute, so the solver sized every label at
  16px and the browser drew all of them at 27px, and the solver reported
  success while the screen showed overlaps.
  (2) `measureText`'s probe returns `getBBox()` in the PROBE'S OWN user
  space, so its parked x/y must be subtracted from the offsets — leave them
  in and every label inherits the probe's parking spot and the layout is
  silently wrong. The probe is parked at (200,290) rather than the origin
  only so its hidden box does not hang off the left edge and read as spill.
* **EVERY OUTLINE IS COUNTER-CLOCKWISE IN y-UP, AND MUST STAY SO.** Outward
  normals are `(-Dy, Dx)` from the winding, NOT "away from the centroid" —
  the centroid rule puts the L-shape's step labels inside the notch. Builders
  hand back CCW polygons; `rot90` preserves it, reflections do not, which is
  why the L has two hand-written outlines (notch top-right, notch top-left)
  and only ever gets rotated. A non-CCW outline logs a console warning.
* **THE L IS PARAMETRISED BY ITS FOUR LABELLED SIDES** (`a` top, `b` step
  across, `c` step down, `d` short right), so `W = a + b` and `H = c + d` are
  exactly the two sides to find, every labelled side is independently
  editable, and no edit can produce an invalid figure. Its formula reveal is
  `2 × (W + H)` — the same perimeter as the rectangle around it.
* **THE TRAPEZIUM IS PARAMETRISED BY WHAT IS DRAWN** (`a`, `b`, `h`) and the
  sloping side is COMPUTED, never stored. Storing `L` alongside `a` and `b`
  let an edit change the base while the slant kept its old label. Defaults
  come from Pythagorean triples so the slant starts whole.
* **THE FORMULA COMES LAST.** The addition builds term by term as the walk
  goes; only when it closes does `2(l + w)` / `4s` / `n × s` appear, so the
  shortcut is a compression of something already seen. Settings toggles:
  missing sides, running total, formula reveal, predict first, edit lengths,
  equal-side marks, right-angle marks.
* **THE FIGURE YIELDS TO THE NUMBERS ON A SHORT SCREEN.** The board's WIDTH is
  capped from the height budget (`--boardH × 1.7241`, the viewBox is
  1000×580) — capping height alone letterboxes a small figure inside a wide
  box. Under `max-height:820px` the hint and the eyebrow go and the reserve
  drops, so the running total and the formula reveal stay above the fold at
  1366×768.
* **Verified headlessly** (jsdom, ~274k checks over all three missing-side
  modes: CCW winding, simple polygons, every drawn side equal to its label,
  every derived side equal to its copy / sum / whole-minus-others sources,
  the pieces of a long side genuinely TILING it end to end, outward normals
  genuinely outward, each mode producing only its own kind of thinking, the
  enclosing-rectangle rule holding for L/T/cross/staircase and failing for
  U/E, and the same again after every legal edit) and driven through
  Playwright: 43 behaviour checks across three viewports (the walk pausing
  and resuming, predict-first, the length editor refusing an impossible
  triangle, every display toggle), all 18 shapes traced end to end, and a
  dedicated label sweep of 2160 figures. Harnesses live in the session
  scratch, not the repo: `check.mjs`, `behave.mjs`, `shots.mjs`, `labels.mjs`.
