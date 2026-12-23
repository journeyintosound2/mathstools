# Slant Heights: Pyramids, Cones and Spheres (2026-12-23)

Stage 5 teaching tool, Tool 5 of the Area, Surface Area and Volume series (Phase 7). Plan: `claude/area-volume-series-plan.md`.
`interactive-tools/stage-5/measurement-space/slant-heights/`, source `tools/tool-shell/src/slant-heights.html`
(build from `tools/tool-shell/`: `python3 build.py src/slant-heights.html ../../interactive-tools/stage-5/measurement-space/slant-heights/index.html`).
MA5-ARE-P-01 (Path), content statement `surface-areas`. No Firebase. localStorage `mmt.slantHeights.v1`; hook `window.__SLH__`; `?tab=1..5`.

Jeff's decisions (23 Dec): the tool names THREE lengths (perpendicular height, slant height, slant edge); rectangular pyramids, with two
different slant heights, are the harder option and show when the shortcut stops working; the main context is a grain silo.

## Tabs
1. **Which height?** A square or rectangular pyramid, or a cone → **click the slant height** (three lines, not named yet) → the three names →
   what we know → [how long is the bottom of the triangle?] → the right triangle lifts out and lies flat → Pythagoras' theorem, any way round
   (find the slant height, the perpendicular height, the side of the base or radius, or the slant edge) → does it make sense? → the slant edge
   as well → drag the apex, with the three lengths as bars. Three fixed views (Right, Left, Above; key V).
2. **Pyramids:** [is this the height we need?] → the slant height (two of them for a rectangular base) → the net opens (slider) → base,
   triangles, total → the four triangles in a row: half of a rectangle, ½ × perimeter × slant height; for a rectangular base, [can we do that
   here?] → no, two different heights → the rule → sliders → **more and more sides**: the pyramid turns into a cone.
3. **Cones:** [is this the length we need?] → the slant height → [what shape will it be?] → cut it and open it flat (slider) → [the radius of
   the sector?] → radius l, arc 2πr → the whole circle: r/l of it → πrl → the base → another way: 24 slices, turned around, close to a
   rectangle πr by l → sliders for r and l (when r = l the sector is a whole circle).
4. **Spheres:** a sphere in a can that just fits → [which has more area?] → one thin band, at any level: shorter around, but wider, the same
   area → why they match (two similar triangles) → push every band out onto the can → open the can: 2πr × 2r → four circles, 4πr². Then half
   spheres, closed (3πr²) or open (2πr²) → [double the radius?] → slider.
5. **In context** (all made up): grain silo (most often), tent, hut roof (a rectangular pyramid), party hat, glass dome, gas tank (two half
   spheres and a cylinder), buoy, glass bead (two pyramids), trophy base. Sketch → **which surfaces are covered?** → pull it apart, and the
   top piece tips over to show the face that is hidden → the slant height if it isn't given → each surface → total → litres of paint, rounded
   up. "Your own" makes your own silo.
Steps in brackets appear when "Predict first" is on (default). "Show another way" is on, "Show the tempting mistake" is off by default.
Settings also choose: which height is given, radius or diameter, whole numbers, decimals or slant heights that need a square root, π or decimals.

Keys: ↑ ↓ the slider or the next line · Shift ↑ ↓ the second slider · V the next view · C calculator · Y your own.

## The slant core (section SLANT CORE, DOM-free; copy it into Tool 6 and the Area B family)
- `LEN(square)` is a length kept as its exact square: `{ v, sq, ex }`. `ex` says it can be written with at most 2 decimal places. `lt(L)` writes
  it (13, or √61), `lk(L)` gives the calculator's keys. Nothing is rounded before the end. `vq` writes a square exactly (14.0625).
- `RT(A, B, C, un, …)` is a right triangle and which side we want. `derive(q)` works out every length and area, and the keys.
- `pyrFaces(w, d, h, t)`: the four triangles, each turning about its own edge of the base (t 0 closed, 1 flat).
- `coneAt(r, l, op)`: a cone cut and opened. Every line from the apex stays l long and the edge stays 2πr long, so it never stretches.
- `cam(az, el)` moves the camera, so the board can tilt over to look straight down as a net opens. `VIEWS` are the three fixed views.
- `CTX`: each context's pieces (`pc`), its surfaces with which ones are covered (`sf`), and its words.
- Four sprites: `fa` a flat piece in space, `cn` a cone's curved surface, `rv` anything turned on an axis (cylinder, ball, cone, a band; `pf` is
  its outline), `ro` a can's curved surface unrolling. `eq` is a circle around a ball. Pieces with a `dz` are drawn furthest first.
- `mini()` draws the question card's picture (for quizzes and worksheets too).
- Hide hooks for the family: `HIDE("v:x" | "v:l" | "v:lx" | "v:ly" | "v:l2" | "v:half" | "v:r" | "v:b" | "v:B" | "v:t1" | "v:t2" | "v:lat" |
  "v:C" | "v:S" | "v:H" | "v:a0…" | "v:tot" | "v:dec" | "v:cres" | "v:lit" | "v:L")` and `HIDE("tip:<step>")`.

## Colours
On every tab the perpendicular height is purple, the slant height orange and the slant edge teal. Curved surfaces and triangles are blue, a
second pair of triangles gold, a base orange; what is not covered is hatched. A length to work out is pink, the answer green.

## Checked
- Every answer against the school formulas written out again, and every equation in the steps, the working and the board, on about 2,000
  generated questions at 1366×768, 1024×768, 1280×720, 1920×1080 and 390×844 (and with the largest text): nothing off the board, no labels on
  top of each other or under a card, no answer before its step.
- The five opening pictures at 21 points each on 240 questions: nothing leaves the board.
- About 400 calculator key sequences on the real MMT-100AU, with square roots.
- About 325 checks with a real mouse and keyboard at 1366×768 and 390×844, with the animations running.
- Not checked: a real interactive whiteboard or iPad.

## Not done here (integrator)
`build-home`, `build-links` (all pages, so that the other four tools of the series list this one), `build-pwa`, the `?v=` re-stamp
(`toolLinks.js` and `toolFamilies.js` changed). The page's own menus are built. Its quizzes and worksheet come in Phase 8 (the Area B family).
