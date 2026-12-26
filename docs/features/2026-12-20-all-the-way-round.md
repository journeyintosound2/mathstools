# All the Way Round: Angles in Polygons — Stage 5 teaching tool (2026-12-20)

Phase 4 of the Properties of Geometrical Figures series (Tool 3 of 5). Filed under **MA5-GEO-P-01** (Path), content
statement `numerical-reasoning`, and its first tab also under **MA4-GEO-C-01** (`apply-properties`) at
`?tab=1&stage=4`. Tool only: the quizzes and worksheet creator are Phase 5 (the Geometrical Figures B family).
Project docs: `claude/all-the-way-round-design.md`, `claude/geometrical-figures-series-plan.md`.

Jeff's decisions (20 Dec 2026):
1. The thing that walks round the polygon and turns at each corner is a **little walker** (a top-down figure), not an
   arrow or a turtle.
2. **Reason it out** uses NSW reason wording, and each reason is **chosen from a bank** before the angle is found.
3. The **Cut it into triangles** tab is also listed under Stage 4 **MA4-GEO-C-01** (triangle and quadrilateral sums). That listing was taken away on 27 Dec 2026, when Must It Be? came in; the link still opens.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/all-the-way-round.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/all-the-way-round.html ../../interactive-tools/stage-5/measurement-space/all-the-way-round/index.html` |
| `interactive-tools/stage-5/measurement-space/all-the-way-round/index.html` | The built page (never edit it) |

Built on Same Shape, Any Size's engine (keyed sprites, blending, overlays, working panel, calculator, lens), like
Enough to Be Sure. localStorage `mmt.allTheWayRound.v1` (settings only). `?tab=1..4` opens a tab for one visit.
`?stage=4` (with `?tab=1`): triangles and quadrilaterals only, outcome tag MA4-GEO-C-01, and nothing saved over the
teacher's own settings (choosing another Polygons option ends it). Test hook `window.__AWR__` (`polyGen`, `walkPlan`,
`walkAt`, `makeQ`, `makeFam`, `derive`, `RS`, `sceneAt`, …).

## The four tabs

Colours: each corner its own colour (12, no green or pink); the unknown pink; a found angle teal; the answer green;
"what it uses" purple.

1. **Cut it into triangles** (`steps1`). Predict the angle sum (four chips), measure the angles (rounded so they add
   exactly), then: a triangle gets a line through C parallel to AB, ∠A and ∠B are copied to C (alternate angles) and
   make a straight line, 180°; any other polygon is cut from A into n − 2 triangles (one colour each), sum
   (n − 2) × 180°. A table (3 to 8 sides and n). Setting "Another way": a point inside joined to every corner, n × 180° −
   360°. Your turn: drag any corner (kept convex), − / + corner, ↑ / ↓, the side card adds the angles live.
   Polygons: Mixed (4 to 8) · triangles and quadrilaterals · 5 to 8 · 9 to 12.
2. **Exterior angles** (`steps2`). Each side extended; the walker walks all the way round, turning through each exterior
   angle, and a dial adds the turns ("turned 360°"). Shrink the polygon towards a point: the exterior angles close up
   into a full turn. Interior + exterior = 180° at each corner, so n × 180° − 360° = (n − 2) × 180°. A triangle adds the
   exterior angle of a triangle (= the two opposite interior angles). Your turn as tab 1, and Walk round (W).
3. **Regular polygons** (`steps3`). Find the angles (each exterior 360° ÷ n, each interior 180° − that; the walker shows
   it), How many sides? (from an interior or an exterior angle, worked backwards: 180° − interior, then 360° ÷ exterior),
   and Can it? (can a regular polygon have angles of 130°? the walker turns 50° each time and never comes back to the
   start: the path is drawn open, the dial shows the extra turn, "about 7.2 sides").
4. **Reason it out** (`steps4`). Find an unknown one angle (or side) at a time. For each step the class first chooses the
   reason from four (setting "Choose each reason first"), then it is found, with the reason in NSW wording under the
   working. Figures: polygon angle sum, exterior angles, regular polygon (with an isosceles triangle), two regular
   polygons sharing a side (a square and a regular polygon), parallel lines, isosceles triangle with an extended base,
   an unknown side (sides opposite equal angles), quadrilateral with a side extended. The chain of reasoning is drawn with
   numbered arrows at the end.

## The walker (`walkPlan`, `walkAt`)

The turns come from the geometry of the shape being walked, not the rounded labels, so a dragged shape still turns
exactly 360°. 55% of the time is walking, 45% turning. For Can it? the path is `openPath(e, m)` with m = floor(360 ÷ e)
sides and a last turn; the walker ends away from the start.

## Reasons (`RS`)

One bank: line, point, vert, alt, corr, coint, tri, quad, poly, ext, triExt, iso, isoS, reg, sq, equi, each with a short
name, the full NSW sentence and the working. `CONF` holds the three distractors for each. Tool 4 (the proof builder)
should use this same bank.

## Verified (Playwright, 20 Dec)

- 400 polygons (3 to 12 sides), 1,200 regular-polygon questions, 800 reasoning figures and 1,900 chain steps: angles =
  their values, sums, every walk turns exactly 360°, rounded angles add to the sum, regular angles, open paths on the
  board, every drawn angle = its value, every expression evaluates, every step uses only what is known before it, four
  different reason choices, equal ticks equal, parallel lines parallel, straight lines straight.
- Every step of every tab at 30%, 65% and 100% at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844: no NaN,
  nothing off the board, no label on another, no duplicate sprite keys.
- No page scroll on desktop, no sideways scroll at 390.
- Real mouse and keys: prediction votes, corner drag (kept convex), − / + corner and ↑ / ↓ (3 to 12), Start again, Walk
  round and W, tab 3 votes, ← back, reason choice with the full reason, Your own (refusals: 13 sides; an interior angle
  of 130° gives 7.2), settings kept after a reload, `?stage=4` tag and the saved tab untouched.
