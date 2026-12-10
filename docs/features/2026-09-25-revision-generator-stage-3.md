# REVISION GENERATOR — STAGE 3

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-25. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-25, session — being pushed): REVISION GENERATOR — STAGE 3
COMPLETE, WITH VISUALS.** `assessment/exam-builder/`. Four new Stage 3 banks
(`question-banks/stage-3/`): **3D Space and Volume** (20 types — name solids
from a picture, faces/edges/vertices, nets, which nets fold into a cube,
skeletal models, top/front/side views of cube stacks, capacity, reading a
jug, displacement, counting cubes, layers, V = lwh in cm³/m³), **Mass and
Time** (17 — dial scales, g/kg/t, analogue clocks read and drawn, 12/24-hour,
durations on a time line, timetables), **Data** (16 — many-to-one column
graphs, pictograms, dot plots, side-by-side columns, line graphs, two-way
tables, time lines, misleading media graphs, construct-a-graph on blank
axes) and **Chance** (12). Registered in `STAGE3_TOPICS` in `app.js`.
Four new engines: `engines/measure/` (clock, digital, dial scale, jugs, time
line), `engines/solids/` (3D prisms/pyramids with COMPUTED hidden edges,
nets, cube stacks + view options), `engines/grid/` (transformations,
mirror lines, grid MAPS), `engines/bar-model/`. `statistics-engine` gained
`grouped-column`. Visual gap-fill: each older Stage 3 bank has an
`extra-types.js` spread into its registry (+28 types: drawn shapes, grid
transformations, symmetry, composite area, drawn angles, construct an
angle, grid maps, hundred grids, thermometers, fraction bars, prime/composite
arrays, bar-model word problems). Fixed "a equilateral triangle".
`geometrical-figures/index.js` now EXPORTS `buildTriangle`, `quadFigure`,
`sidesFor` (reused by Stage 3). New harnesses `tools/stage3-three-d.mjs`,
`stage3-mass-time.mjs`, `stage3-data-chance.mjs`, `stage3-visual-gaps.mjs`
re-derive answers from the diagrams with independent methods; the older
Stage 3 harnesses were updated for the new type counts. Gotcha found: the
renderer trims every diagram to its INK (getBBox), so reserved empty space
(e.g. room to draw an angle) must be "inked" with invisible text.
