# Same Product: Chords, Secants and Tangents — Stage 5 teaching tool (2026-12-23)

Phase 5 of the Circle Geometry series (Tool 4 of 5). Filed under **MA5-CIR-P-01** (Path), content statements `tangent-secant` and
`angle-chord`. Tool only: the quizzes and worksheet creator for Tools 3 and 4 are Phase 6. Project docs:
`claude/same-product-design.md`, `claude/circle-geometry-series-plan.md`.

What it covers from the syllabus: proving chord, tangent and secant properties of circles, and applying them to find unknown
lengths. **NESA's dot points do not name the individual theorems, so don't say that they do.**

Jeff's decisions (23 Dec 2026): each rule is **proved with similar triangles in the main lesson**; for secants the class **tests the
usual wrong product** (outside part × inside part) before the right one; **whole-number answers are the default**, and square roots
are a setting.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/same-product.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/same-product.html ../../interactive-tools/stage-5/measurement-space/same-product/index.html`, then `node tools/build-links.mjs` for its menus |
| `interactive-tools/stage-5/measurement-space/same-product/index.html` | The built page (never edit it) |

On Just Touching's engine. localStorage `mmt.sameProduct.v1` (settings only). `?tab=1..5` opens a tab for one visit and is not
saved. Test hook `window.__SPR__`. No Firebase.

## The five tabs (keys 1 to 5)

**One idea runs through it: every length starts at P.** Colours are roles: P to the near point blue, P to the far point purple, a
tangent gold, the arc and P orange, matching angles teal, an unknown pink, the answer green.

1. **Crossing chords** (`stepsCh`). Turn AB about P and fill in a table (6 and 10, 5 and 12, 4 and 15) · which is the same every time?
   · PA × PB is the area of a rectangle: it changes shape while its area stays 60 · draw a second chord, join AD and CB · same
   arc, vertically opposite, AAA · △PCB folds over onto the same two lines, exactly twice the size · PA/PC = PD/PB, so
   PA × PB = PC × PD · *[four points with equal products are on one circle]*.
2. **Two secants** (`stepsSec`). How long is PB? (the whole length) · turn the secant · **test PA × AB (24, 44, 51: it changes),
   then PA × PB (60, 60, 60)** · put P back inside, then **slide it out through the circle: the angles at D and B still stand on
   the same arc, and only the angle at P is different** (vertically opposite becomes common) · fold, ratio, products.
3. **Tangent and secant** (`stepsTan`). Turn a secant until C and D meet at T: 3 × 12, 4 × 9, 6 × 6, and **the rectangle becomes a
   square** · join TA and TB · angle in the alternate segment, common angle, AAA · PT² = PA × PB · where the 36 comes from:
   Pythagoras in △OTP.
4. **Set it up** (`stepsAsk`). Five quick questions: which equation is true, which equation gives x, which length goes with this one,
   and "is it true?", where a line may stop short of the circle or at the centre. The letters change each time.
5. **Find the length** (`stepsUse`). One or two steps, three or more (the radius of an arch, a tangent with a secant and a chord, two
   circles with a common chord), or with x (linear and quadratic, with the negative root rejected and a check).

**At the end of tabs 1 to 4** P is dragged anywhere: inside, on the circle, outside. One number belongs to each point, and "Where does 60
come from?" shows r² − OP² or OP² − r². P settles where the product is a whole number; a line settles on whole-number
lengths, on the diameter and on the tangent.

**Your own** (Y) on tabs 1 to 3 (7 kinds, drawn to scale, with a message that says why when the lengths can't work).
**Settings:** question kind per tab, lengths, Predict first, Choose each reason, The other way round (tab 1, OFF), text size.

## How it is built

- **Circle core** (DOM-free, in MATHS): the same as the other three circle tools, plus `cutL` (where a line through P cuts the
  circle), `powP`, `turnFor` (the angle that gives a pair of lengths), `pairsAt` (the whole-number pairs a point can have) and
  `cen3` (the circle through three points).
- **Reasons** `RS` and `CONF`. **Figures** `USE` (8 makers: `ch`, `half`, `arch`, `sec`, `tan`, `tanX`, `two`, `alg`), each to scale with its
  chain of steps. **Phase 6 should cut these and `makeAsk`.** `HIDE("v:…")` masks are in the figure scene.
- `TOUR` holds the number sets for the three lessons. Each has a diameter in its table and whole numbers all the way.
- `lineAt`, `scL`: one scene draws tabs 1 to 3 and every picture that moves. A step's `ps` is where P and the two lines are, `tour` the
  table beside it, `hold` keeps the picture still until its card is there.
- **A card that is taller than the board gets smaller text** (`renderOverlay`, `fitZ`), so large text fits on a short screen. Added to
  Find the Centre, Follow the Arc and Just Touching the same day: at large text on a 768-high screen, some of their "Which fact gives
  x?" cards ran off the bottom.
- **An answer button (`.ovChip`) must never have a transition on its font size**: the fit then measures the text part-way through the
  change and shrinks the card far too much. Only its colours have one.
- **The docked calculator keeps its 10 : 19 shape** (`sizeDock`), so no keys are cut off on a tall board such as 1920 × 1080. Done in the
  four circle tools; other tools that dock it still lose the right-hand keys there (see `claude/layer-by-layer-design.md`).
- `tools/tool-shell/src/same-product.html` is the only copy to edit.

## Checked (Playwright)

- Maths: 120 rounds: every length measured again from the figure, 22,674 printed equations true, 8,640 answer options (the right
  one true, every wrong one false): 0 problems.
- Layout: 127 to 165 questions at every step at 1366 × 768, 1024 × 768, 1920 × 1080, 1280 × 720 and 390 × 844 (about 20,000 frames, moves
  included), and the large and medium text sizes: nothing off the board, no labels on each other or under a card, no page
  scroll on a desktop.
- 411 mouse and keyboard checks: the whole of each lesson with every answer chosen, 70 random drags with the product checked each
  time, every button, all settings, 24 own questions, Back in the middle of a move.
- Not tried on a real interactive whiteboard or iPad.
