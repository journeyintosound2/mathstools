# Same Angle, Same Shape: The Trigonometric Ratios (2026-12-17)

Stage 5 teaching tool, Tool 1 of the **Trigonometry** series (Phase 1 of the plan in project doc
`claude/trigonometry-series-plan.md`; design: `claude/same-angle-same-shape-design.md`). Filed under
**MA5-TRG-C-01** (Core), ideas `constancy` and `right-triangles`, and cross-listed at `?tab=1` under
**MA5-GEO-C-01** (`similar-properties`, `scale-factors`). Next: Phase 2, the Trigonometry A family (four quizzes:
Name the Sides and Ratios · Find a Side · Find an Angle · Mixed, and one worksheet creator).

- Page `interactive-tools/stage-5/measurement-space/same-angle-same-shape/`. Source
  `tools/tool-shell/src/same-angle-same-shape.html` (edit it directly; it was first put together from parts in the
  session scratch); build from `tools/tool-shell/`:
  `python3 build.py src/same-angle-same-shape.html ../../interactive-tools/stage-5/measurement-space/same-angle-same-shape/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.sameAngle.v1` (settings only); `?tab=1..5` opens a tab for one visit (not saved); test hook
  `window.__SAS__`. No Firebase. Every context is made up.
- Keys: → / ← step, Space start again, Enter new question, 1–5 tabs, **C** the calculator, **Y** your own, ↑ / ↓
  the live angle, the size or the estimate (Shift: bigger steps), P panel, F full screen.
- **Colours are the Unit Circle tool's**, so the series reads as one: opposite / sin orange `#ea580c`, adjacent / cos
  blue `#2563eb`, tan green `#16a34a`, hypotenuse ink, the angle purple `#7c3aed`, the unknown pink `#db2777`.
- **The engine keeps the shape a later `build.py` cut needs** (as the Data tools): STATE (`STORE`, `S`, `HIDE`), a
  MATHS section with no DOM (`fromAngle`, `fromSides`, `oneTri`, `ratioFor`, `toDMS`, `nearestMin`, `roundAng`,
  `numKeys`, `angKeys`, `CTX`, `makeQ`, `derive`, `okQ`), then THE STEPS (`buildSteps`, `tipOf`, `cardParts`), the
  board (`sc1`…`sc5`, `declutter`, `blend`, `renderSprite`), the overlays (`ovFor`), the working, motion and UI.
  `HIDE("tip:…")`, `HIDE("v:…")` wrap every answer token for the quizzes.

## The model
- Right angle at C, the angle θ at A: for θ the hypotenuse is AB, the opposite side BC, the adjacent side AC.
  `corners(opp, adj, ori)` with `ori = {r: quarter turns, m: mirror}` (eight orientations); `fitTo(points, box)`
  is a camera, so each step's scene fits its own triangles and the move between steps is a zoom.
- Angles are `{d, m}` (degrees and minutes). Sides round only at the end; answers to 1 or 2 decimal places, angles to
  the degree, the minute (`toDMS`, `nearestMin`) or 1 decimal place. A step's keys are the MMT-100AU's `data-k`
  names; `R.cres` is the calculator's own 10-significant-figure display (checked against the real calculator).
- Contexts (`CTX`): ladder, ramp, kite, tree and shadow ("the sun's rays make an angle with the ground"), guy wire,
  roof, slide; each with an angle range, a length range per role, an intro and a fact sentence per role, what is
  asked, and a picture (`sceneSVG`) drawn behind the triangle. Plain triangles are in cm and may be turned (Settings).

## Five tabs
1. **Same shape**: rise, run and sloping side (3, 4, 5 by default; 5, 12, 13 · 8, 15, 17 · 7, 24, 25) at ×1, then
   predict (doubles, halves, stays the same), ×2, ×3 nested with dimension lines and a table in the working; rise ÷
   run, then the other two ratios, the same for all three; why (the scale factor cancels); then **drag the corner**:
   Change the size (the three ratios stay) or Change the angle (they all change), live in a card; last step names them
   sine, cosine and tangent.
2. **Name the sides**: hypotenuse, opposite, adjacent from θ; from the other angle the opposite and adjacent swap;
   sin, cos, tan as ratio cards (SOH CAH TOA only with the setting, off); the triangle's own letters (random letter
   sets, setting on); then **Your turn**: a turned or flipped triangle, click each side to cycle ? / hypotenuse /
   opposite / adjacent, Check, a score, Another one.
3. **The 1-triangle** (default 40°): shrink to hypotenuse 1 (the old one stays as a ghost), the opposite side IS
   sin θ (ruler in tenths), the adjacent side cos θ, the keys on the calculator, stretch to adjacent 1 for tan θ (the
   gradient), then turn the angle (drag, ↑ / ↓, Sweep 0° to 90°) with tan θ drawn on the line x = 1, then any
   triangle is the 1-triangle scaled (12 × sin 40°) and a link to the Unit Circle tool.
4. **Find a side**: sketch, name the sides from the angle, which ratio (chips, Predict first), estimate (a pink bar on
   the drawing; the camera makes room for up to 1.75 times the side), the 1-triangle at the angle (zoomed in when it is
   less than 1 ÷ 2.5 of ours), scale it up into ours (× the side, or × side ÷ fn θ when x is underneath), the equation,
   the keys, the answer with a check and the estimate judged.
5. **Find an angle**: sketch, name, which ratio, estimate (a pink line from the angle), shrink until the bottom side
   is 1 (so fn θ = top ÷ bottom), a 1-triangle turning from 0° until its ratio matches (`sweep` step), SHIFT fn⁻¹,
   degrees and minutes (when rounding to the minute: × 60 and the °′″ key), the answer with a check (90° − θ; the
   smaller angle faces the shorter side).

## The calculator
- `#calcBtn` (or C) docks the MMT-100AU (`/calculator/?embed=1` in an iframe) beside the board; under 980 px wide it
  opens the calculator's own window instead. Every keys line in the working and every calculator card has a ▶ Press
  button that plays the keys through `iframe.contentWindow.MMTCalc.play(keys, {clear:true, deg:true})` (or the popup
  route `?play=…#keys=…`).
- The calculator gained a **°′″ key** the same day (the old % key; % is now SHIFT), degrees-minutes-seconds entry
  and display, `?embed=1` and `window.MMTCalc` — see `claude/scientific-calculator-design.md`.

## Labels never collide
- Every board label is a sprite with a priority and alternative places (`alts`); `declutter()` places the most
  needed first and moves or drops the rest (side names drop, angle labels move outside an arm). Text widths are
  measured with the page's fonts (`txW`, cached, cleared when the fonts arrive). Overlays reserve their measured
  height (`resFor`), so a card never covers the triangle.

## Settings
New questions: triangles (tabs 1–2), contexts or plain triangles, which ratio, which side unknown, angles in degrees /
degrees and minutes / either, answer decimal places, angles rounded to the degree / minute / 1 dp, turn the triangle
round. Steps: Predict first, Estimate first, Scale the 1-triangle, The triangle's own letters, SOH CAH TOA (off).
Your own (Y): tab 1 rise and run, tab 3 an angle (40, 38.5, 38°41′ or "38 41"), tab 4 an angle, a known side and the
side to find, tab 5 two sides (a hypotenuse shorter than another side is refused).

## Tested (Playwright, session scratch)
Engine: 3,600 generated questions (Pythagoras, the ratio equals fn θ, the known side kept, settings obeyed, okQ) and
38 key sequences played on the real calculator (every result and every °′″ display matches). Layout: 744 frames at
each of 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 (no NaN, no label off the board, no two labels
touching, nothing under an overlay, the answer never shown early, no page scroll on desktop) and 1,968 frames part-way
through a move. 47 interaction checks with a real mouse and keys (predict, Back mid-move, drag size and angle, the
side-labelling practice and score, sweep, calculator dock and Press, estimate drag and keys, your own questions and
refusals, settings remembered, ?tab not saved).
