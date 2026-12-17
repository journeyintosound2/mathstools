# Look Up, Look Down: Angles of Elevation and Depression (2026-12-17)

Stage 5 teaching tool, Tool 2 of the **Trigonometry** series (Phase 3 of the plan in project doc
`claude/trigonometry-series-plan.md`; design: `claude/look-up-look-down-design.md`). Filed under **MA5-TRG-C-02**
(Core), idea `elevation-depression`. Next: Phase 4, Tool 3 "Which Way? Bearings" (MA5-TRG-C-02 `bearings`).

- Page `interactive-tools/stage-5/measurement-space/look-up-look-down/`. Source
  `tools/tool-shell/src/look-up-look-down.html` (edit it directly; it was first put together from Same Angle, Same
  Shape's source plus this tool's own parts by a script in the session scratch); build from `tools/tool-shell/`:
  `python3 build.py src/look-up-look-down.html ../../interactive-tools/stage-5/measurement-space/look-up-look-down/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.lookUpDown.v1` (settings only); `?tab=1..3` opens a tab for one visit (not saved); test hook
  `window.__LUL__`. No Firebase. Every person, place and business is made up.
- Keys: → / ← step, Space start again, Enter new question, 1–3 tabs, **C** the calculator, **Y** your own (tabs 2 and
  3), ↑ / ↓ the drone (tab 1) or the estimate (Shift: bigger steps), P panel, F full screen.
- **Shared with Same Angle, Same Shape, copied verbatim** (fix in one, port to the other): the right-triangle engine
  (`fromAngle`, `fromSides`, `ratioFor`, `toDMS`, `roundAng`, `numKeys`, `angKeys`, `calcShow`), the board
  (`layoutBoard`, `tsp`, `txW`, `fitTo`, the sprite makers, `declutter`, `renderSprite`), the overlays, the working,
  the question card, the motion, the docked calculator, your-own parsers and the lens. Changes made in the copy:
  `keysLine`/`calcCard` take a fourth argument (the keys to PLAY when they differ from the keys shown), the working
  leaves key rows out of its width fit (`keysL`, they wrap), lengths up to 20 000 m, and five new sprite types (`pg`
  polygon/polyline in model points, `ci` circle, `rs` rows of rectangles (windows), `eye`, `gl` small pictures:
  boat, ship, car, tent, kite, drone, plane). `blend` also glides equal-length point lists (`pts`, `rects`).
- **Colours**: as the series (opposite orange, adjacent blue, hypotenuse ink, unknown pink), plus elevation purple
  `#7c3aed`, depression teal `#0e7490`, the horizontal grey and dashed, the shared side green `#16a34a`.

## The model
- Model metres, y up, the ground or sea at y = 0. A sighting's triangle is `{V, Cr, Bp}`: V has the angle used to
  solve it, Cr the right angle, Bp the third corner. The adjacent side is always the horizontal, the opposite side the
  vertical, the hypotenuse the line of sight (the string, for the kite). Up: V is the eye E = (0, e). Down: the
  observer O = (0, H) is Bp, and V is the target P = (d, 0), because the angle of depression at O equals the angle at
  P (alternate angles). `geo2(R)` builds it; the engine test checks the angle at V and the right angle at Cr.
- **Eye height**: a person's eyes (or the kite flyer's hand) are e above the ground; the triangle's vertical side is
  the height minus e. Given the height: a "Start at eye level" step subtracts it (`R.subE`). Asked for the height: an
  "Add the eye height back" step (`R.addE`). Settings › Eye height: sometimes / always / never.
- Contexts `CTX2` (tab 2): up = tree (eyes), flagpole, building, kite (hand, string), drone; down = cliff and boat,
  lighthouse and ship, balcony and car, plane and runway, lookout and tent. Each has an angle range, a range per
  quantity (`d` horizontal distance, `H` height, `L` line of sight), the pairs it may ask (`sides`, `angs`) and a
  `text(R)` that writes the question. Lengths are nice numbers; a question is kept only if the answer is in range,
  the angle is in range and the known and unknown sides differ.
- Tab 3 kinds (`makeQ3`): **walk** (from A, D from the tower, angle a1; from B, closer, a2 > a1; AB = D − h ÷ tan a2
  with h = D tan a1), **boats** (cliff H, depressions a1 > a2; gap = H ÷ tan a2 − H ÷ tan a1), **across** (from the
  top of a building H1: depression a1 to the foot of the second, elevation a2 to its top; d = H1 ÷ tan a1,
  H2 = H1 + d tan a2). `okQ` refuses answers that are too small or a street too narrow or wide.
- **Carry full values**: the calculator keys use Ans (`ansk`) so nothing is rounded between triangles. `R.chain[i]` is
  what ▶ Press plays (every line before it too), so Ans is right on the real calculator; boats is one line with
  brackets (`pc`) after each angle. All 132 tested key sequences give the expected value on the MMT-100AU.

## Three tabs
1. **Up or down** (Ava, a tree, a cliff): the horizontal at eye level, the line of sight, **predict** (angle A from
   the horizontal or B from the vertical), the angle of elevation; then down from the cliff at a boat: the angle of
   depression, from the horizontal (with Settings › Show the angle from the vertical, a red ✗ arc on the cliff face
   and "not from the vertical"); from the boat it is an angle of elevation; the Z between the two horizontals:
   alternate angles, equal; **Your turn**: drag the drone (or ↑ / ↓) above and below eye level, the card says
   elevation or depression and the angle; the last step shades the right triangle that is always there.
2. **Find the triangle**: sketch it (the picture with the horizontal, the line of sight and the angle; measurements in
   the world), [start at eye level], find the right triangle, [move the angle of depression in: alternate angles; the
   arc glides from the top to the target and turns half a turn], lift it out (the camera fits the triangle, the
   picture fades), name the sides from the angle, which ratio (chips), estimate (a pink bar or line on the triangle,
   drawn to scale), the equation and the keys (or the ratio, fn⁻¹ and degrees and minutes), [add the eye height back],
   the answer back in the picture with a check and the estimate judged.
3. **Two sightings**: sketch, [boats: both angles move in], two right triangles (purple and teal, the shared side
   green), lift out triangle 1 and solve it, carry the shared side (Ans), lift out triangle 2 and solve it, put them
   together (the dimensions under the picture show the pieces: AB and x make D; d₁, d₂ and the gap), the answer.

## Your own
- Tab 2: looking up from a person's eyes / up from the ground / down from the top; eye height (up to 3 m); an angle
  and one length to find a side, or two lengths and no angle to find the angle. Refusals say why (the height below the
  eyes, the line of sight shorter than a leg, the length you want also given, …).
- Tab 3: the kind and three numbers, with refusals for angles the wrong way round and answers that would not draw.
- Tab 1 has no Your own (it has the drone).

## Checked (Playwright, 2026-12-17)
- Engine: 9,000 generated questions (every setting combination) re-derived with independent formulas, every picture's
  angle and right angle measured, ranges and settings obeyed, no NaN in any question or text.
- Calculator: 132 key sequences (sides, angles, degrees and minutes, every tab-3 line with its Ans chain and the
  boats one-liner) played on the real MMT-100AU: all give the expected value.
- Layout: 4,911 frames at 1366×768, 1024×768, 1920×1080 and 390×844 plus 2,194 at 1280×720 (every step of 14
  questions a tab and four setting sets): nothing off the board, no labels overlapping, nothing under an overlay, no
  answer before its step, no page scroll on desktop. Mid-animation frames: no NaN.
- 47 interaction checks: votes, a real-mouse drone drag below eye level and ↑ back above, Back mid-flight, keys,
  pick chips, estimate by keys and by drag, the calculator dock playing the keys, your own (6 refusals and good
  questions on tabs 2 and 3), every setting, persistence, `?tab=`, the lens.
