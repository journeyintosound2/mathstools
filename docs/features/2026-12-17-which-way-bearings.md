# Which Way? True and Compass Bearings (2026-12-17)

Stage 5 teaching tool, Tool 3 of the **Trigonometry** series (Phase 4 of the plan in project doc
`claude/trigonometry-series-plan.md`; design: `claude/which-way-bearings-design.md`). Filed under **MA5-TRG-C-02**
(Core), idea `bearings` ("Solve right-angled triangle problems involving bearings"). Next: Phase 5, the
Trigonometry B family (quizzes Elevation and Depression · Bearings · Mixed; worksheet creators; a clinometer lesson plan).

- Page `interactive-tools/stage-5/measurement-space/which-way-bearings/`. Source
  `tools/tool-shell/src/which-way-bearings.html` (edit it directly; it was first put together from Same Angle, Same
  Shape's source plus this tool's own parts by a script in the session scratch, as Look Up, Look Down was); build from
  `tools/tool-shell/`: `python3 build.py src/which-way-bearings.html ../../interactive-tools/stage-5/measurement-space/which-way-bearings/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.bearings.v1` (settings only); `?tab=1..4` opens a tab for one visit (not saved); test hook
  `window.__WWB__`. No Firebase. Every person, place and business is made up.
- Keys: → / ← step, Space start again, Enter new question, 1–4 tabs, **C** the calculator, **Y** your own, ↑ / ↓ turn
  the pointer (tab 1) or move B (tab 2) by 1° (Shift: 10°), P panel, F full screen.
- **Shared with Same Angle, Same Shape, copied verbatim** (fix in one, port to the others): the right-triangle
  engine, the board machinery (`layoutBoard`, `tsp`, `txW`, `fitTo`, the sprite makers, `declutter`, `renderSprite`),
  the overlays, the working, the question card, the motion, the docked calculator, the your-own parsers and the lens.
  Changes made in the copy: `keysLine`/`calcCard` take the keys to PLAY; key rows are left out of the working's width
  fit; the answer row is the `ans` step's row in every tab but 3 (`IDX.ans`, never a live row); `declutter` also keeps
  words out from under the cards on the board (`G.obst`, from `obstacles(k)`); lengths up to 20 000.
- **New sprites**: `nl` north line (arrowhead; its "N" is a separate label so it is decluttered), `leg` (a line with a
  direction arrow 64% along), `ray` (the pointer: bearing `ang`, length `len`), `ring` (the rose: ticks every 10°,
  longer every 30° and 90°), `pm` (parallel marks), `grid` (the map grid, Settings), plus Look Up's `pg` and `ci`.
- **Arcs are bearings**: `bArc(key, C, b0, sweep, r)` starts at bearing b0 and turns `sweep` degrees, clockwise when
  positive (the renderer draws reflex arcs). An arc grows from a zero-width copy in the step before, and a counting
  label (`cntLab`: polar `px py pr pa`, `cnt`, `fmt` b = 060°, a = 50°, `c:S:E` = S50°E) counts as it grows: `blend`
  lerps `cnt` and rewrites the text. A small arc's number sits halfway round; a big one's sits 22° before its end, so
  the number follows the turn. Counting labels have 10 alternative places; after `declutter` moves one, its polar
  place is updated so the next glide starts from there.
- **Colours**: north navy `#1e3a8a`, true bearings purple `#7c3aed`, compass bearings teal `#0e7490`, alternate
  angles and the right angle green `#16a34a`, the unknown pink; once named, opposite orange and adjacent blue.

## The maths (DOM-free)
- `tb(b)` three digits (360 → 000°); `compOf(b)` → `{f N|S, a, t E|W}` (or an axis: due north…); `fromComp`;
  `backB(b) = b + 180 mod 360`; `vecOf(b, d) = [d sin b, d cos b]` (x east, y north); `QUART`, `ruleT2C`, `eqT2C`, `eqC2T`.
- Tab 1 `makeQ1`: a whole-degree bearing at least 6° from N, E, S, W; `dir` t2c or c2t (Settings › Convert). Tab 2
  `makeQ2`. Tabs 3–4 `makeQ34`: **parts** (one leg d on bearing b, at least 10° from an axis; east/west = d sin α,
  north/south = d cos α, α the compass angle) or **legs** (d1 on b1, then d2 at right angles, `turn` ±1; `words`
  bear = true bearings (060°), comp = compass bearings (N60°E then S30°E; added 2026-12-17 on Jeff's request), dir =
  directions when b1 is on an axis; a third of them Pythagorean triples, so the distance is exact and written with =).
  Compass legs draw teal arcs from north or south (`legArc`), the leg steps say "from south at B, turn 30° towards
  east", the right angle and the bearing first write both legs as true bearings (`asTrue`: S30°E is 180° − 30° = 150°),
  and the answer always gives the compass bearing too. Legs are refused if the angle at the start is under 8° or over 82°, the bearing would pass 000°
  (random questions only), or the answer bearing is within 3° of an axis.
- Legs: dist = √(d1² + d2²), θ = tan⁻¹(d2 ÷ d1), bearing = b1 ± θ (± by the turn; ± 360° when it passes 000°, your own
  questions only), back = bearing ± 180°. Calculator keys (all verified on the MMT-100AU, 288 sequences):
  dist `√ d1 x² + d2 x² =` (√ opens a box), θ `SHIFT tan d2 ÷ d1 =`, bearing `b1 + Ans =` (then `Ans − 360 =`),
  back `Ans ± 180 =`; ▶ Press plays the whole chain so Ans is right (`R.chainB`, `R.chainR`).
- Contexts: tab 1 `CTX1` (lookout and lighthouse, jetty and yacht, campsite and fire tower…), tab 2 `CTX2`, parts
  `CTXP` (bushwalker, kayaker, light plane, orienteering runner, survey drone), legs by bearings `CTXB` (ferry, yacht,
  hiker, plane, rescue boat), legs by directions `CTXD` (Mia cycling, a drone, a delivery van, a lifesaver). The
  question is a list of clauses (`clauses(R)`), which tab 3 highlights one at a time.

## Four tabs
1. **True and compass** (a compass rose): North first (the pointer faces north, 000°) → turn clockwise (the pointer
   turns, the purple arc counts up to 130°) [or, compass to true: face south, turn towards west, the teal arc counts]
   → predict (four choices, each a real slip: N130°E, E40°S…) → the other bearing (the teal arc from the nearer of N
   and S, or the purple arc all the way from north) → the quarter shaded and named, its rule → the answer → **Your
   turn**: drag the pointer anywhere (or ↑ / ↓), the card shows both bearings and the rule → the four quarters
   (N a E = a, S a E = 180° − a, S a W = 180° + a, N a W = 360° − a).
2. **Turn around**: stand at A (the bearing of B from A grows from north) → stand at B, its own north line, "?" →
   predict → alternate angles (the south extension at B, or at A for a bearing over 180°; parallel marks on both north
   lines; green arcs) → add 180° (or take it away): the arc at B counts to the back bearing → [the compass letters
   swap: N60°E → S60°W] → the answer → **Your turn**: drag B around A, the two bearings always 180° apart.
3. **Draw it from the words**: the question sits on the board, the clause being drawn highlighted (`sentCard`; the
   camera keeps its room while the class predicts, `res34`). Start (the start and its north line) → the first leg (its
   bearing grows from north, the leg draws, the length) → the second leg (a new north line at the corner) → what is
   asked (the line back, pink "?" arcs for the bearings asked) → predict → the right angle (the bearing back along the
   first leg and the new bearing are 90° apart: e.g. 240° − 150° = 90°) → the right triangle, shaded. One leg:
   start → the leg → the north–south line and the line across (the right angle at F, "east ?", "south ?") → predict
   → the angle in the triangle (from north or south: 180° − 130° = 50°) → the right triangle.
4. **Solve it**: sketch (the whole tab 3 picture at once) → [the right angle] → predict → the right triangle (named
   from θ at the start) → Pythagoras → θ → into a bearing (the purple arc grows from the first leg's bearing to the
   answer, θ shown between them) → [turn around: the arc at the end counts to the back bearing] → the answer (with
   the compass bearings too, Settings). One leg: sketch → predict (which part is longer) → the angle → the triangle →
   name the sides → how far east (d × sin α) → how far north (d × cos α) → the answer back on the picture.

## Settings
Convert both ways / true to compass / compass to true (tab 1); Problems mixed / one leg / two legs, Legs given as
mixed / true bearings / compass bearings / directions, Find the distance / bearing / bearing back (tabs 3–4); lengths to 1 or 2 decimal places
(tab 4); Predict first (on), Give compass bearings too (on; tabs 2 and 4), Map grid (on), SOH CAH TOA (off); text size.

## Your own
Tab 1 one bearing, true (130, 130°, 130T) or compass (S50E, S 50° E); tab 2 the bearing of B from A; tabs 3–4 one leg
(distance + bearing) or two legs (each a bearing or a direction: east, north…; both given as compass bearings makes a
compass question; the second must be at right angles to the first, or it is refused with the two bearings it could be), units km or m, what to find. Whole degrees.

## Verified (Playwright, session scratch `/tmp/trig/wwb_*.mjs`)
- Engine: 3,000 generated questions over every setting (compass round trip for every bearing, back bearings, parts
  against the vector, legs: distance, bearing and back bearing re-derived from the end point, the right angle by dot
  product, no wrap, prediction choices distinct with one right, every step and working line free of
  undefined/NaN, every sprite finite).
- Calculator: 288 key sequences on the real MMT-100AU (east, north, distance with √, θ, bearing and back bearing
  chains, including your own questions that pass 000°): 0 wrong.
- Layout audit: every step of 10 questions × 4 setting sets × 4 tabs at 1366×768, 1024×768, 1920×1080, 1280×720 and
  390×844 (5,000+ frames): no word off the board, no answer before its step (prediction chips aside), a handful of
  near-overlaps of a leg's length with a point's letter in cramped phone cases; no page scroll on desktop.
- Mid-animation frames (2,187 at 1366 and 390): no NaN. UI: 43 checks (keys, vote and the tip that answers it, Back
  mid-flight, drag the pointer and B with the mouse, ↑ / ↓ and Shift, your own in every tab and its refusals, every
  setting, persistence, `?tab=`, Show all, Space, Enter, the docked calculator playing 8 × sin 50°, no sideways scroll at 390).
