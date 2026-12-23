# Layer by Layer: Volume (2026-12-23)

Stage 5 teaching tool, Tool 4 of the Area, Surface Area and Volume series (Phase 5). Plan: `claude/area-volume-series-plan.md`.
`interactive-tools/stage-5/measurement-space/layer-by-layer/`, source `tools/tool-shell/src/layer-by-layer.html`
(build from `tools/tool-shell/`: `python3 build.py src/layer-by-layer.html ../../interactive-tools/stage-5/measurement-space/layer-by-layer/index.html`).
MA5-VOL-C-01 (Core), content statement `composite-solids`. Tab 1 is also listed under MA4-VOL-C-01 (`prisms`, `cylinder`) at
`?tab=1&stage=4`, which shows the Stage 4 outcome for that visit. **Jeff (23 Dec): Stage 4 will get its own volume tool later; swap the
listing over then.**
No Firebase. localStorage `mmt.layerByLayer.v1`; hook `window.__LBL__`; `?tab=1..5`.

Jeff's decisions (23 Dec): the first tab is listed under Stage 4 for now; the main context is a pool with a shallow end and a deep end,
filled to a depth, in litres; students choose "cover or fill?" before they calculate in the context questions.

## Tabs
1. **One layer:** a rectangular, triangular or trapezoidal prism, or a cylinder → [how many cubes in one layer?] → one layer of cubes 1 unit
   high → the layers stack up → V = one layer × height → V = Ah (πr²h) → [which holds the most?] three solids with different bases, the same
   base area and the same height → [double the height or the base?] → a height slider (halves show a part layer) and doubling buttons.
2. **Uniform face:** a prism lying down (L, T, U, house, staircase, cut corner, arrow, barn) → [click the uniform face] → **slice it** from
   the front, the side or above: five slices are laid out flat, all the same or changing → stand it up → cut the face on dotted lines; every
   cut goes through the solid → missing lengths → each area → area × length → another way: one prism at a time, pulled apart.
3. **Sectors:** half, quarter or any other part of a cylinder → [what fraction?] → put the rest back → area → volume → another way: the whole
   cylinder first → θ/360 × πr²h → [which makes it 4 times as big?] → drag the angle, or slide the angle, radius and height.
4. **Composite:** cylinder on a box, two cylinders, half cylinder on a box, triangular prism on a box: [is it the two added?] → pull apart →
   add → another way: one uniform face, or slices that show there isn't one → sliders. Pipe, or box with a hole: [what does the hole do to the
   volume?] → whole − hole → area of the ring × length → [a hole half as wide takes out how much?] → sliders.
5. **In context** (all made up): pool, rainwater tank, fish tank, half-cylinder trough, trapezium trough (litres); skip bin, concrete steps,
   concrete pipe, stand (box and cylinder), shed, wedge of cheese (m³, cm³ or dollars). Sketch → **cover or fill?** (sort three jobs) → depth
   of the water → uniform face → volume → [how many litres in 1 m³?] → a cube of 1000 cubes → litres → the answer → [half as deep: half
   full?] → a depth slider with a graph of the volume. "Your own" makes your own pool.
Steps in brackets appear when "Predict first" is on (default). "Show another way" is on, "Show the tempting mistake" is off by default.
Keys: ↑ ↓ the slider, the next face or the next cut · Shift ↑ ↓ the second slider · X cuts the chosen line · C calculator · Y your own.

## The slice and fill core (section SLICE AND FILL CORE, DOM-free; copy it into Tool 6 and the Volume A family)
- `faceOf([...])` makes a face from corners `[x, y]` and arcs `{ arc:[cx, cy, r, from, to] }`: `{ out, cv, hole }`, where `cv` says which sides
  belong to a curve. `rectF`, `boxF`, `cirF`, `secF`, `withHole` are short cuts.
- `PRI(id, f, L, fr, at, ci)` is a prism: a face pushed a length L. `fr` is how it lies: `up`, `front`, `side`, `upS` (`side`, stood up).
  Volumes are always the exact area (a + bπ) × L from the formula, never from the drawing.
- `clipFace(f, y)` cuts a face off at a level (water in a prism lying down; its surface is marked −1). `spans` is where a line crosses a face
  (slices, unit squares). `farFirst(L, d)` puts sides or pieces in order, furthest first.
- `SOL` (the six composite solids), `BASE`, `CTX` (each context's `mod(q)` gives its solid, water, flat face and lengths; `at(q, d)` the volume at
  a depth). The pool's depths are stretched on screen so they can be seen; the numbers are the real ones.
- One sprite, `pr`, draws every prism: solid, glass (`gl`), with layers (`ly`), cubes (`gr`, `cu`), a hole, or cut off at a level (`lv`). Its
  turn is a quaternion, so a solid can tip over smoothly. `reorder` keeps the pieces of a turning solid in the right order.
- Cutting a flat face (`chords`, `cutUp`, `openCuts`, `wayOf`, `FAM`) is copied from Cut It Up.
- `mini()` draws the question card's picture (for quizzes and worksheets too).
- Hide hooks for the family: `HIDE("v:r" | "v:A" | "v:miss" | "v:p0…" | "v:l" | "v:u" | "v:w" | "v:h" | "v:tot" | "v:dec" | "v:cap" | "v:cost" | "v:cres" | "v:fin")`.

## Colours
Filling is blue; a second piece is orange, a third purple; the inside of a hole and the piece taken out are purple; a slice is orange. A length
to work out is pink, the answer green.

## Two faults found on the way (fixed here only)
- **The docked calculator lost its right-hand keys (=, AC, ON) on a tall board**, such as 1920×1080 in full screen: the dock stops at 330 px
  wide but the calculator keeps its 10 : 19 shape. Fixed here in `sizeDock`. The other 16 tools with the docked calculator still have it; one
  line in `calculator/index.html` (`html.embed .calc{ height:min(100%,190vw); }`) fixes them all (tried on Unroll It and Any Triangle). Not done: it is a shared page.
- With the calculator open at 1024×768, a slider card pushed the board over the step text. `growForCard` now runs only on a stacked (phone)
  page. Unroll It still has this.

## Checked
- Volumes against the school formulas written out again, the drawn solid's volume, every equation in the steps and the working, costs, litres
  and the volume of water at a depth, on about 1,200 generated questions (about 38,000 frames, at rest and mid-step) at 1366×768, 1024×768,
  1280×720, 1920×1080 and 390×844: nothing off the board, no labels on top of each other, no answer before its step.
- 195 calculator key sequences on the real MMT-100AU.
- 90 checks with a real mouse and keyboard, with the animations running: every tab forwards and back, clicking faces, slicing, cutting,
  dragging the angle, sliders pressed away from the knob, cover or fill, 11 "Your own" solids and a refused pool.
- Not checked: a real interactive whiteboard or iPad.

## Not done here (integrator)
`build-home`, `build-links` (all pages), `build-pwa`, the `?v=` re-stamp (`toolLinks.js` and `toolFamilies.js` changed). The page's own
menus are built. No quiz or worksheet yet: Phase 6, the Volume A family.
