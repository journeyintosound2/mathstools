# Inside the Box: Trigonometry in 3D (2026-12-17)

Stage 5 teaching tool, Tool 4 of the **Trigonometry** series (Phase 6 of the plan in project doc
`claude/trigonometry-series-plan.md`; design: `claude/inside-the-box-design.md`). Filed under **MA5-TRG-P-01**
(Path), idea `three-dimensional` ("Solve 3-dimensional problems involving right-angled triangles"). Next: Phase 7,
Tool 5 "Any Triangle: Sine, Cosine and Area Rules" (MA5-TRG-P-01, plus a Trig D tab).

- Page `interactive-tools/stage-5/measurement-space/inside-the-box/`. Source
  `tools/tool-shell/src/inside-the-box.html` (edit it directly; it was first put together from Which Way's source plus
  this tool's own parts by a script in the session scratch); build from `tools/tool-shell/`:
  `python3 build.py src/inside-the-box.html ../../interactive-tools/stage-5/measurement-space/inside-the-box/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.insideBox.v1` (settings only); `?tab=1..4` opens a tab for one visit (not saved); test hook
  `window.__ITB__`. No Firebase. Every context is made up.
- Keys: → / ← step, Space start again, Enter new question, 1–4 tabs, **V** turn to the next view, **C** the calculator,
  **Y** your own, P panel, F full screen.

## Jeff's decisions (17 Dec 2026)
- **Three fixed views, never free rotation**: front right (az −34°, el 22°), front left (az 34°, el 22°) and from above
  (el 90°). The solid turns smoothly between them (the camera's azimuth and elevation are interpolated). A step can name
  its view; the view buttons (bottom left of the board) and V turn it for that step only.
- **Tab 4 shows the ground as a plan with north lines**, as Which Way does: the from-above view of the tower scene IS
  the plan; the front views are the 3D scene.
- **Open on a real object**, with the solid revealed underneath (Settings › Start from the real object, on).

## The 3D engine (DOM-free part)
- A solid is named points (x east, y north, z up) and faces (`mkSolid`): edges with their faces, outward normals, the
  centre, and which faces each corner is on. `boxSolid(l, w, h)` ABCD floor (A front left), EFGH top; `pyrSolid(s, h)`
  base ABCD, top V over the centre O, M the middle of BC; `tentSolid(w, h, L)` front ABC (C the top), back DEF, M and N
  the middles of AB and DE; `towerSolid(P)` the tower FT, observers A and B, a ground patch g1–g4.
- Orthographic camera `camOf({az, el})`: c (towards the camera), r (screen right), up = c × r. A face is seen when
  n · c > 0; `fvOf` turns that into a smooth 0–1 so faces and edges fade as the solid turns (solid edges where seen,
  dashed grey behind, Settings › Show the hidden edges).
- **The scale never changes** for a solid: `extOf` measures how far the points reach in all three views and the turns
  between them, so a box is the same size from every side. A tower scene is fitted to the view in front of it
  (`extNow`), because the plan and the side view are different pictures.
- Right-angle marks (`ra3`) and angle arcs (`arc3`, 18 points, an arm may be a direction such as north) are drawn in the
  plane of their arms, so they look right from every view.

## The board
- Keyed sprites blended between steps (Which Way's machinery). The camera for a frame is `camNow()`: a manual turn
  (`S.vtw`), else the step's view, else the turn between the last step's view and this one's. Both blended scenes are
  drawn with the same camera, so a step and a turn play together and Back reverses both.
- **Lifted out and laid flat**: a step's `sc.lift` is a triangle in the solid that glides to a flat box (right of the
  solid on a wide board, below it on a narrow one); `flatGeom` lays it flat with the right angle square: a triangle lying
  flat uses the plan's own orientation (north up), otherwise the leg that climbs most is drawn upright and the other runs
  the way it runs in the picture (taken from the step's named view, so a turn never flips it). `linkLifts()` adds each
  lift, flat but unseen, to the steps either side so it glides out of the solid and back; labels and marks on a lifted
  triangle wait until it lands (`late` sprites).
- The real objects are drawn from the same projection (`decorSVG`): carton with a lid and label, fish tank with water and
  a fish, timber crate, glass pyramid with mullions, pyramid tent, ridge tent with a door and guy ropes, A-frame cabin,
  lighthouse, radio mast. People are small figures that become dots seen from above.
- Lengths on the solid go on an edge on the outline of the picture (`cand` lists, silhouette test) and fade when the edge
  is seen end-on.

## Four tabs (steps)
1. **Find the triangle** (box, pyramid or tent): the object → the solid → right angles at a corner / in the base / on
   the floor → a triangle on the floor (or a face) → from above → predict where the right angle of a standing triangle
   is → upright meets the floor → turn it (front left) → lift it out → **Your turn**: click any three corners; a right
   triangle lifts out with a reason and a Pythagoras check, otherwise the three angles are given; Show me one; Clear.
2. **Two steps**: box corner to corner (exact AC², then AG; a third of boxes are whole-number "Pythagorean quadruples"),
   pyramid height from a slant edge (OA² = AC² ÷ 4), pyramid slant edge from its height (via the slant height VM), across
   a tent's roof (AC up the front, then AF). The first length squared stays exact; √ is pressed once.
3. **Angles in 3D**: a box's space diagonal with the floor (its shadow AC, seen from above), a pyramid's edge with the
   base, a pyramid's face with the base (measured at right angles to BC: VM and OM), a tent's roof with the floor.
   AC or OA is left in the calculator as Ans for tan⁻¹.
4. **Towers and bearings**: A due south of the foot and B due east or west, with two angles of elevation (height, BF,
   AB across the ground, the bearing of B from A); or a walk due east from A (BF by Pythagoras, the angle of elevation from
   B, the bearing of the tower from B as 360° − ψ by alternate angles). Values carried in Ans; BF typed to 2 d.p. where a
   step can't use Ans (the bearing), and those questions are made again if 2 d.p. would change the rounded answer.

## Verified (Playwright, 17 Dec 2026)
- 390 generated questions re-derived independently; every step of 130 questions drawn in all three views and part way
  through (5,750 frames): no NaN, nothing off the board, the answer never on the board, hint or working before its step;
  all 75 key sequences pressed on the real MMT-100AU give the right value.
- Label audit at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 (360 frames each): no overlaps, nothing off the board.
- 35 interaction checks with a real mouse and keyboard: Start, Back mid-flight lands on the same picture, the camera
  part way through a turn, view buttons and V, a step's own view, the guess answered in the next step, clicking corners
  (A, B, H right at A; A, C, F not right), Clear, Show me one, settings removing steps, ▶ Press on the docked calculator,
  your own question in every tab (and refusals), the tab remembered, `?tab=4`. No sideways scroll anywhere; no page
  scroll on desktop.

## Your turn: find the triangle (added 17 Dec 2026, on Jeff's answer)
Tabs 2 and 3 now open their working with a "Your turn: find the triangle" step (after the prediction, before the
triangle is shown): the line or angle we need is drawn on the solid, and students click the three corners of the right
triangle that has it (`findStep` in the steps; `st.pick = { tri, ra, hint }`). The exact triangle glows green with its
right angle; a different right triangle is named and refused with the reason ("…but AG isn't its hypotenuse", "θ must
be one of its angles"); anything else gets the tab 1 message. "Show me" shows it; the next step begins "You found it."
when it was found. Settings › Find the triangle yourself first (on; tabs 2 and 3). Checked: 48 checks over all eight
question types (a wrong right triangle refused, the right one found, the glow, the next step), plus the earlier suites.
