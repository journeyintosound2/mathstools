# Same Shape, Any Size: Similar Figures and Scale — Stage 5 teaching tool (2026-12-19)

Phase 1 of the Properties of Geometrical Figures series (Tool 1 of 5). Filed under **MA5-GEO-C-01** (content statements
`similar-properties`, `scale-factors`), and tab 6 under **MA5-GEO-P-01** `similar-shapes-solids` through `?tab=6`.
Tool only: the quizzes and worksheet creator are Phase 2. Project docs: `claude/same-shape-any-size-design.md`,
`claude/geometrical-figures-series-plan.md`.

Jeff's decisions (18–19 Dec 2026):
1. Five tools in the series (this is the first).
2. The NSW list-style proof layout for the proof tools (Tools 3–5).
3. NESA naming: the similarity tests are **AAA, SSS, SAS, RHS**. **AA is not accepted** anywhere on the site (the
   Revision Generator banks geometrical-figures-b and -c still print "AA": change them to AAA in Phase 3).
   Special quadrilaterals: the inclusive definitions (a square is a rectangle and a rhombus; a trapezium has at least
   one pair of parallel sides), as in the AMSI TIMES modules and AAMT materials. Used from Tool 3 on.
4. NESA's glossary meaning of similar: "the enlargement of one figure is congruent to another figure". The tool says it
   in student words: the same shape, every length multiplied by the same scale factor, the angles unchanged.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/same-shape-any-size.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/same-shape-any-size.html ../../interactive-tools/stage-5/measurement-space/same-shape-any-size/index.html` |
| `interactive-tools/stage-5/measurement-space/same-shape-any-size/index.html` | The built page (never edit it) |

localStorage `mmt.sameShapeAnySize.v1` (settings only). URL `?tab=1..6` opens a tab for one visit; tab 6 shows the
outcome tag MA5-GEO-P-01 (Path). Test hook `window.__SSA__`.

## The six tabs

Colours: the original figure ink and grey, the image (the enlargement) and the scale factor **teal** (never green,
which is kept for the answer), matching parts in pairs of colours (blue, orange, purple, pink), the unknown pink, a
wrong copy red.

1. **Same shape?** A photo and three copies: one stretched one way, one with the same amount ADDED to each side, one
   multiplied. Vote first (setting). Look at the sun: round in a copy that is the same shape, an oval in the others.
   Line them up: the copies stacked on the photo's corner; only the similar one has its corner on the photo's diagonal.
   Multiply, don't add: "wide × 2, tall × 1.67" under each. Similar figures (the definition, k, right angles). Make your
   own copy: drag the corner (↑ ↓ nudge); the card says when it is similar. Always similar?: choose a family (squares,
   rectangles, circles, rhombuses, equilateral and isosceles triangles, regular hexagons, right-angled triangles,
   right-angled isosceles triangles), decide always / not always, Check, and Another pair draws two more.
2. **Enlarge it.** A centre O and a shape on a grid; rays from O; the first corner twice as far from O (the steps
   across and up drawn), the other corners, join them; the angles stay the same; every side × k. Then drag the k
   slider (fractions reduce, k < 1 a reduction) and drag O (anywhere, even inside the shape). Your turn: click where
   the image's corners go, then Check.
3. **Match the corners.** Two similar triangles (or quadrilaterals, setting), the second turned and flipped. Which
   corner matches A? Match the equal angles (arcs), turn the second to match (an animated flip and turn), name them in
   matching order (△ABC ~ △QRP), the matching sides, one scale factor (QR/AB = RP/BC = PQ/CA = k). Clues: angles,
   sides or a mix (setting). Your turn: click the corners in matching order, then Check.
4. **Find a side.** Figures (triangles or quadrilaterals) or contexts: nested triangles (DE ∥ BC, corresponding
   angles), crossed triangles (vertically opposite angles, alternate angles), a shadow (the sun's rays), a ramp, a
   photo enlarged, two circles. Match the sides, bigger or smaller (predict), the scale factor from a known pair, a
   ratio table (× k down, ÷ k up), the missing side (multiply, or divide when it is on the smaller figure), Check.
   The tempting mistake (setting, off): adding the difference instead.
5. **Scale drawings.** A backyard, a house plan or a map, with a scale (1 : 200) and a scale bar. Real from drawn:
   measure with the ruler, multiply by the scale, change the units, check with the scale bar, then click any side to
   measure it. Drawn from real: the same scale, divide, draw it. Find the scale from a drawn and a real length.
   Choose a scale to fit a page (two tries). A double number line card shows the scale at the multiply and
   divide steps.
6. **Areas and volumes** (Path, MA5-GEO-P-01). Enlarge a square (a cube) by 2; how many small ones fit (predict);
   fill it; any shape (a triangle, an L) the same; lengths × k, areas × k², volumes × k³ (a table); the question;
   drag k. Forwards (the area or volume of the copy) and backwards (from two areas or volumes to k, then a length).

Settings (each shows only on its tab): scale factors (whole / fractions / mixed), pictures, shapes, rays, clues,
figures, contexts, unknown on the bigger or smaller figure, question kinds, plans, angle marks, predict first,
tempting mistake (off). Type your own (tabs 1, 2, 4, 5, 6; refused with a reason when it is not a triangle or the
numbers do not fit). The MMT-100AU calculator docks beside the board (C).

## Engine notes

- Built from parts in the session scratch (`assemble.py` joins the maths, state, steps, scenes, overlays, UI and the
  shared engine cut from Squares on the Sides). Keyed sprite scenes per step, blended: Back plays every motion in reverse.
  Sprites marked `own` are drawn at their own in-between position (the turn in tab 3, the ruler sliding in).
- `declutter()` places labels by priority with alternatives (`alts`); side labels (`sLab`) slide along their side or
  step further out; step-leg and scale-bar labels have their own alternatives.
- Questions never let an answer equal a number already on the screen (`clash()`), including the illustration's numbers
  in tab 6 (2, 4, 8).
- `HIDE(k, s)` hooks are in place for the Phase 2 quizzes, as in the other tools.

## Verified (Playwright)

- Maths: the generators re-derived over every setting (similar copies, enlargement images, matching orders, missing
  sides by both routes, scale conversions, area and volume factors): 0 failures.
- Layout: every step of 8 random questions a tab at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844: no label
  outside the board, no overlapping labels, no answer on the board before its step; frames mid-animation at four
  points of each move with no NaN and nothing off the board. No page scroll at 1024, 1180, 1280, 1366 or 1920.
- Interaction (31 checks): Start, the vote and the tip that follows it, dragging a copy and ↑ nudge, the families check
  and Another pair, keys, the k slider, dragging O, Your turn right and wrong with the score, tab 3 picks and the
  statement, tab 5 click a side, tab 6 slider, own questions on five tabs and a refusal, the animated turn and Back
  mid-turn, the calculator toggle. Reduced motion steps every tab.

## Next

Phase 2: the Properties of Geometrical Figures A family (student quizzes Similar Figures · Scale Factor and Missing
Sides · Scale Drawings · Mixed, and one worksheet creator), built from this tool's engine.
