# One Triangle, Three Questions: Gradient, Midpoint and Distance — Stage 5 teaching tool (2026-12-23)

Phase 2 of the **Linear and Non-linear Relationships** series, on the series' shared kit (`tools/relate/`) and the first tool on its new **number plane**
(`plane.js`), for the tools of this series. (The grapher, built next, has its own board: see `2026-12-24-grapher.md`.) Tool only: its quizzes and worksheets come with Phase 4. With it: a lesson plan for Walk the Graph.
Project docs: `claude/one-triangle-three-questions-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-LIN-C-01** `midpoint-gradient` (the tool) and `distance` (`?tab=3`), and **MA5-LIN-P-01** `midpoint-gradient-formulas`, `distance-formula`
(`?tab=4`, Path).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/one-triangle-three-questions.html` | The source. It holds include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/one-triangle-three-questions.html ../../interactive-tools/stage-5/algebra/one-triangle-three-questions/index.html`, then `node tools/build-links.mjs` for its menus |
| `tools/relate/plane.js` | New: the number plane. **Read the kit's README.** A change in `tools/relate/` reaches a tool only when that tool is built again (`grep -l "@INC relate" tools/tool-shell/src/*.html`) |
| `interactive-tools/stage-5/algebra/one-triangle-three-questions/index.html` | The built page (never edit it) |
| `interactive-tools/stage-5/algebra/walk-the-graph/lesson-plan.html` | The lesson plan (edit it directly) |

localStorage `mmt.oneTriangle.v1` (settings only). `?tab=1..4` opens a tab for one visit. Test hook `window.__OTQ__`. No Firebase.

## The idea

The interval between two points is the longest side of one right-angled triangle, and all three answers are read from it: **gradient** = rise ÷ run, **midpoint** =
half the run and half the rise from A, **distance** = Pythagoras' theorem. The same two points go from tab to tab. Always across first, then up or down, from the
left-hand point: blue A, teal B, orange run and rise, purple what is dragged, green the answer.

## The tabs (keys 1 to 4)

1. **How steep?** *One interval*: plot and join, up or down?, predict (against a dashed line that goes up 1 for every 1 across), across then up, **for every 1 across** (the run
   is cut into ones and the rise shared), the gradient, any triangle on the line, what if…?, then drag both points and compare with a real slope (access ramp 1 in 14,
   ladder 4 in 1, Baldwin Street, the Scenic Railway). *Which is steeper?*: two ramps, then **make them just as steep** and find all the ramps on the grid that are.
   *Level and upright*: bring B down until the interval is level (0 ÷ 4 = 0), keep going, then stand it up (4 ÷ 0: how many zeros make 4?), and a dial to turn it round.
   *Positive, negative, zero or undefined?*: five intervals. *An access ramp* (1 in 14), *a roof* (two sides, one ridge), *a hill on a map* (contours close together; turn the
   hill side on; run from the map, rise from the contours).
2. **Halfway.** *Any interval*: click your guess, one triangle, half the run and half the rise, then the quicker way: walk in from both ends along each axis and meet at
   the mean. *Level or upright* first, for one number at a time. *Find the other end*: the same step again. Live: drag the ends, and a circle through A and B.
3. **How far?** Predict, the triangle, a square on each side, Pythagoras' theorem, then **swing the interval flat** onto the grid to check. *Streets and drones* (along the
   streets or straight across), *Which is closer?* (to zero, checked with a circle). Live: every point that is the same distance from A.
4. **With formulas** (Path). The points become (x₁, y₁) and (x₂, y₂): name the numbers, then each formula from its side of the triangle, and swap which point is number 1.
   Or one at a time: which formula is it?

**Your own** (the pencil): two points, whole numbers or halves from −40 to 40. **On a grapher**: the same two points opened in our own grapher beside the tool (24 Dec), or the lines to type into Desmos.

**Settings**: the questions for each tab, all four quadrants or the first only, intervals that go up or down, midpoints with halves, Predict first, What if…?, squares on the
sides, gradients as fractions or decimals.

## Wrong answers, and what each one means

A wrong choice says what was done instead. The ones the questions are built round: the run ÷ the rise · the same amount added to both ("Steepness compares by dividing, not by
adding") · 4 ÷ 0 = 0, or 4 · −¾ less steep than ¾ · 1 in 8 gentler than 1 in 14 · half the run given as the middle ("how far to go from A, not where you end up") · the midpoint
moving as far as the one end that moved · how far a point is from zero, not from the other point · the sign of a gradient changing when the points swap.

## The number plane (`tools/relate/plane.js`)

One unit is the same length both ways, always, so a gradient on the screen is a true gradient. `winOf` picks a window that holds the points and leaves room for their names;
`planeMix` glides from one window to another; `triS` draws the triangle; `chipS` puts a mark on an axis (marks step aside for each other, and the two zeros at the
origin share one); `ringS` draws the part of a circle that is on the plane. In `stage.js`, labels now keep off the axes and their numbers, and `~x~` in a label is an italic x.

## The lesson plan for Walk the Graph

Jeff's request: one page that starts with a real walk. A 10 m chalk line, a card put down on every beat, then the cards become a graph. 55 minutes, groups of four, a student sheet on
page 2. Filed under MA4-RAT-C-01 and in the tool's Explore menu under Teach it.

## Also in this change

- **Walk the Graph rebuilt.** At 1024 × 768 with large text the height label of a step could be cut off ("+0.6 cm"); two more places for it in `graph.js`.

## Checked

Every tab, several hundred random questions, about 900 frames a run at 1920×1080, 1366×768, 1280×720, 1024×768, 820×1180 and 390×780, with small and large text and the settings
mixed: no script errors, nothing that isn't a number, no labels on top of each other. Every step backwards gives the same picture as forwards. Every live part with a mouse
and a finger, every control and every message of *Your own*. The rise on the hill's picture and on its card agree at 480 places. Every sentence of every question read
through. The top bar with its menus at seven widths. The lesson plan prints on two A4 pages.

## Not in it

Equations of lines (Phase 3) · parallel and perpendicular lines (Phase 3) · triangles and quadrilaterals on the plane (Phase 10) · quizzes and worksheets (Phase 4).
