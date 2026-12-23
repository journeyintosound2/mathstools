# Open It Out: Nets and Surface Area (2026-12-23)

Stage 5 teaching tool, Tool 2 of the Area, Surface Area and Volume series (Phase 2). Plan: `claude/area-volume-series-plan.md`.
`interactive-tools/stage-5/measurement-space/open-it-out/`, source `tools/tool-shell/src/open-it-out.html`
(build from `tools/tool-shell/`: `python3 build.py src/open-it-out.html ../../interactive-tools/stage-5/measurement-space/open-it-out/index.html`).
MA5-ARE-C-01 (Core), content statement `areas-surface-areas`: edge lengths and faces of prisms · recognise and justify nets of right
prisms · create and rearrange nets · surface areas from nets · problems with surface areas of prisms (no curved surfaces: that is Tool 3).
No Firebase. localStorage `mmt.openItOut.v1`; hook `window.__OIO__`; `?tab=1..5`.

Jeff left the design choices to Claude (23 Dec: "make the best decisions as always"): faces are DRAGGED onto edges, because a wrong net then
visibly fails to fold; the solids are cubes, rectangular prisms, right-angled and isosceles triangular prisms, trapezoidal, L-shaped and
house-shaped prisms.

## Tabs
1. **Open it out:** the solid → [how many faces?] → it opens into its net → faces that match → click an edge, the edge it joins lights up
   (Show every pair puts a letter on each) → [how long is the pink edge?] → fold it and the two edges meet → a fold slider.
2. **Is it a net?** a plain card diagram (one colour, letters in reading order, so nothing gives the answer away) → yes or no → it folds →
   why: the right number of faces, edges that meet are the same length, every face has its own place → fix it, or make a different net.
   Half of the questions are nets. The others: two faces in the same place (the most common), one too few or too many, or a wrong size.
3. **Make a net:** drag a face (and the faces beyond it) to another edge; the places it fits light up; Fold it up checks it; different nets
   are collected; then every net at once, with ours marked. Turning a net round or over is not a new one.
4. **Surface area:** [how many faces?] → lengths not marked (an L's, or a slope with Pythagoras) → the net → each different face → the
   total → another way: one long strip, (distance around the end) × length, and two ends → slide to make it longer: each extra cm adds
   one more band.
5. **In context:** fish tank, gift box, chocolate box, tent, room, ramp, skip bin, shed, steps. Click the faces that DON'T count, then the
   areas, then a cost for each m² or whole litres of paint (rounded up).
Steps in brackets appear when "Predict first" is on (default). "Show the tempting mistake" is off by default.
Keys: V turn · U fold up or open · ↑ ↓ the slider, an edge or a face · M moves the chosen face on · X marks a face (tab 5) · C calculator · Y your own.

## The fold core (section FOLD CORE, DOM-free; copy it into Tools 3 and 5)
- `makeSol({ cs, p, d })`: faces as seen from the INSIDE, so a net lies on the table and folds up. Sides 0 … n − 1, then the front and back
  ends. Each edge knows its length, the edge it meets and how far to fold there (an L's inside corner folds the other way).
- A net is a tree `[{ f }, { f, par, pe, ce }, …]`. `layNet` lays it out, `foldNet(L, f)` folds it (0 flat, 1 closed), `stripTree` is the usual
  net, `rndNet` a random one, `docksFor` every place a face could go.
- **`checkNet` never looks a net up.** It folds the net and checks that every edge meets exactly one other and no two faces land together.
  It returns the pairs in the same place, the open edges and the gap.
- `allNets` cuts the solid open in every way; `netKey` is the same for a net turned round or over. Counts: cube 11, box 54, square prism 29,
  isosceles triangle 23, right-angled 42, trapezium 104 (isosceles) or 200.
- `poseNet`: one picture for the net and the solid. The camera is overhead when flat and at the front corner when closed, and moves with the
  fold. Two fixed views (Turn it), plus one from behind to show a gap at the back. No free rotation (standing decision).
- Between steps `frame()` draws both steps in the same in-between pose, so the net really folds and Back closes it again.
- `paintOrder` sorts faces by which side of each other's planes they are on, only where they overlap on the board.
- `mini("solid" | "net")` draws the question card's picture (for quizzes and worksheets too).
- Hide hooks for the family: `HIDE("v:miss" | "v:py" | "v:len" | "v:g" | "v:sa" | "v:per" | "v:st" | "v:n" | "v:packs" | "v:buy" | "v:cost")`.

## Colours
Ends orange; sides blue, purple, teal, gold, lime; the same size, the same colour. The edge or gap we are looking at is pink; two faces in the
same place red hatching; a face that doesn't count grey hatching; the answer green.

## Checked
- The net counts above, against a separate program (cube 11, box 54, square prism 29), and thousands of random cuts of every solid: all close.
- About 2,800 generated questions and 67,000 frames across builds (at rest and mid-fold) at 1366×768, 1024×768, 1280×720, 1920×1080 and 390×844: surface
  areas against the drawn faces, face by face = strip and ends, costs and whole litres, nothing off the board, no answer before its step.
- 956 random moves of a face: every one that closed is on the list of nets, and the rest say why.
- 60 calculator key sequences on the real MMT-100AU. 64 checks with a real mouse and keyboard, with the animations running.

## Not done here (integrator)
`build-home`, `build-links` (all pages), `build-pwa`, the `?v=` re-stamp (`toolLinks.js` and `toolFamilies.js` changed). The page's own
menus are built. No quiz or worksheet yet: Phase 4, with Tools 1 and 3.

## Later the same day (with Unroll It)
Pressing a slider away from its knob moved it once and then lost the drag. `pointerdown` on `#bOv` now gives the slider focus first.

## Later again (with the Area A family)
A face that carries others could be offered several times in the same place, turned different ways, and a drag took the first. `docksFor` now
gives one choice for each place (the way that turns it least). "Is it a net?" also gives its lengths room at the edge of the board.
