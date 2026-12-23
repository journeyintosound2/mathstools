# Stack and Fill: Volume and Capacity (2026-12-23)

Stage 4 teaching tool for all of MA4-VOL-C-01: content statements `views`, `prisms`, `cylinder` and `units`.
Its quizzes and worksheet creator: `2026-12-23-stack-and-fill-family.md`.
`interactive-tools/stage-4/measurement-space/stack-and-fill/`, source `tools/tool-shell/src/stack-and-fill.html`
(build from `tools/tool-shell/`: `python3 build.py src/stack-and-fill.html ../../interactive-tools/stage-4/measurement-space/stack-and-fill/index.html`).
No Firebase. localStorage `mmt.stackAndFill.v1`; hook `window.__SAF__`; `?tab=1..6`.

Jeff (23 Dec): Stage 4 gets its own volume tool. It takes the place of Layer by Layer's `?tab=1&stage=4` row under MA4-VOL-C-01 (the page itself still
answers to that address). Layer by Layer stays the Stage 5 tool (composite solids, sectors).

## Tabs
1. **Views.** *Buildings of cubes:* walk round to the front, the right-hand side and above; each view lifts off the board and lands on squared paper →
   [which drawing from the right?] → [how many cubes?] → the hidden cubes (glass, with the hidden ones orange) → heights on the view from above, added →
   *another way:* from behind, the front view flipped → click to change the building: can all three views stay the same? *Prisms joined together* (six
   solids): the same walk, then the three drawings line up, then look from any of six places. *Build it from its views:* an empty mat and three
   drawings → stacks from the top view → your turn → the limit for each stack → the most cubes, the fewest cubes → so views alone don't fix the volume.
2. **Prisms.** *Boxes of cubes:* [how many cubes?] → one layer → stack the layers (slider) → area of the base × height → *another way:* the same box in
   upright slices → V = Ah → sliders. *Other prisms* (triangular, trapezoidal, parallelogram, L-shaped): [which way do we slice it?] → slices like a loaf
   (slider) → one slice laid flat on square units → area × length → *another way:* two together, cut and move, or take away (slider). *Is every slice the
   same?* seven solids, four that work and a pyramid, a cone and a tub that don't: slice, lay the slices on top of each other, cut the wrong way, then
   move the cut in any of three directions beside the cut face.
3. **Cylinders.** *One cylinder:* [radius?] → [how many boxes, r by r by h, fill it?] → four boxes pour in: three and a bit of the fourth, so π (slider) →
   from above, four squares on the radius → one layer → V = πr²h on the calculator → *another way:* a prism with 3, 4, 6, … 72 sides → sliders. *Which one
   holds more?* twice the radius against half the height; pour one into the other. *Two paper tubes:* one sheet rolled the long way and the short way.
4. **Units.** *Units of volume:* [how many mm³ in 1 cm³?] → a row, a layer, the whole cube (slider; 100 × 100 × 100 for 1 m³) → [bigger or smaller?] →
   convert → length, area and volume side by side → any amount. *Volume and capacity:* zoom out from 1 cm³ = 1 mL to 1 L, 1 kL and 1 ML, each cube 10
   times as long → [× 1000, ÷ 1000 or the same?] → convert → the ladder of cubes. *Choose the unit:* 16 things, four cubes to compare.
5. **Missing length.** A box's height, a prism's length, the area of a face, the edge of a cube (cube root), a cylinder's height, a cylinder's radius. The
   layers are stacked until the volume is reached, then dividing undoes it; put it back to check; then the same volume on another base.
6. **In context** (all made up): fish tank (litres), concrete slab (mm with m), rain on a roof (1 mm on 1 m² is 1 L, then the rise in the tank), a rock
   lowered into water, a carton poured into a tray, filling a pool with a hose.
Steps in brackets appear when "Predict first" is on (default). "Show another way" is on, "Show the tempting mistake" is off by default. Cylinders answer
with a decimal by default; Settings can add the exact answer in terms of π. "Your own" works on every tab.

Keys: ↑ ↓ the slider (or the ladder of cubes) · Shift ↑ ↓ the second slider · C calculator · Y your own. In a building: click adds a cube, Shift + click or
right click takes one away.

## Cube World (section CUBE WORLD CORE, DOM-free; copy it into the family)
- Bodies: `bx` a box, `pr` a face pushed along (three ways of lying), `ph` any solid with flat faces, `sh` a sheet of paper that rolls. `bodyF` gives the
  faces, `orderB` the order to draw them in (exact: two bodies are always kept apart by a plane; no sorting by distance).
- The eye goes only to fixed places (`EYE`) with smooth turns; to or from above it goes by the corner, so nothing spins. No free rotation.
- `clipB`, `sliceB`, `secAt`: a solid cut by a plane, a slice of it, and the shape of the cut. `taperF`: pyramids, cones and tubs. `regF`: a face with any
  number of sides, always 72 corners, so one can grow into the next.
- Buildings: `H[row][column]` cubes in each stack, row 0 at the front. `hiddenOf`, `limitsOf` (most and fewest cubes with the same views), `sameViews`,
  `topSpot` (where a number on a stack can be seen).
- `paperSvg`: a view drawn straight on from the same bodies, so a drawing can never disagree with the solid. `worldSvg`: a container is drawn in two halves
  with what is `in` it between them. `blend` moves the eye, the bodies and the flat drawings; `win` gives a sprite its own part of the move.
- Views follow the site's rule: from the right-hand side, the front row is on our left (as in the whole-topic quiz and the Revision Generator).
- `mini()` draws the question card's picture (for quizzes and worksheets too).
- A length on a face we can see is written on its far edge, outside the solid (`prisDims`); a height inside a narrow face is written a little smaller.
- Hide hooks for the family: `HIDE("v:A" | "v:r" | "v:rr" | "v:x" | "v:y" | "v:t" | "v:up" | "v:lit" | "v:min" | "v:cost" | "v:tot" | "v:dec" | "v:cres" | "v:run" | "v:okb" | "v:ck<view>")` and
  `HIDE("tip:<step>")`.

## Colours
A solid and water blue, a second piece gold, hidden cubes and the cut face orange. A length to work out is pink, the answer green. On the ladder each
cube keeps its own colour.

## Checked
- 2,040 generated questions at 1366×768, 1024×768, 1280×720, 1920×1080 and 390×844 (some with the larger text sizes): every answer against the school
  formulas written out again, and about 10,000 equations in the steps, the working and the board. Nothing off the board, no labels on top of each other or
  under a card, one right choice in every vote, and the calculator's keys give the same number.
- The most and the fewest cubes for 150 sets of views against every building that fits them; the cubes "we can see" against the picture itself.
- The pictures that play by themselves at 21 points each on 300 questions: nothing leaves the board.
- 224 checks with a real mouse and keyboard at 1366×768 and 1024×768, and 217 at 390×844, with the animations running: every kind of question played through
  with Next and Back, building with clicks, sliders, handles, the ladder, your own on every tab, settings, the enlarged working and the MMT-100AU.
- Not checked: a real iPad or classroom whiteboard.
