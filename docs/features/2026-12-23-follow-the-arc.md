# Follow the Arc: Angles in Circles — Stage 5 teaching tool (2026-12-23)

Phase 2 of the Circle Geometry series (Tool 2 of 5). Filed under **MA5-CIR-P-01** (Path), content statement `angle-chord`.
Tool only: its quizzes and worksheet creator are Phase 3. Project docs: `claude/follow-the-arc-design.md`,
`claude/circle-geometry-series-plan.md`.

What it covers from the syllabus: the arc on which an angle at the centre or circumference stands; proving angle properties of
circles; applying them to find unknown angles (and lengths, in a semicircle). **NESA's dot points do not name the individual
theorems, so don't say that they do.**

Jeff's decisions (23 Dec 2026): prove the angle at the centre for every position of the centre (on an arm, inside, outside); the
reflex angle is part of the main lesson, not an extra; reasons worded "angles standing on the same arc" ("angles in the same
segment" is mentioned once, on tab 3).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/follow-the-arc.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/follow-the-arc.html ../../interactive-tools/stage-5/measurement-space/follow-the-arc/index.html`, then `node tools/build-links.mjs` for its menus |
| `interactive-tools/stage-5/measurement-space/follow-the-arc/index.html` | The built page (never edit it) |

On Find the Centre's engine. localStorage `mmt.followTheArc.v1` (settings only). `?tab=1..5` opens a tab for one visit and is
not saved. Test hook `window.__FTA__`. No Firebase.

## The five tabs (keys 1 to 5)

Colours are roles: the arc an angle stands on is orange (its opposite arc dark blue), the angle at the circumference and its
arms purple, radii and the angle at the centre blue, x teal and y gold, an unknown pink, the answer green.

1. **Which arc?** (`stepsArc`, `stepsAsk`). Two runners leave the vertex along the arms and the arc between them lights up. The
   angle at the centre does the same. Slide P: the same arc. Slide P past A: now it is the major arc, and the angle at the
   centre standing on it is the reflex angle. New question gives **five questions**: the arc (named by two letters or three),
   the other angle on the same arc, ∠AOB or its reflex, and an angle that is at neither the centre nor the circumference.
2. **At the centre** (`stepsCentre`). Predict, measure, then prove: the centre **on an arm** (isosceles triangle, exterior angle),
   **inside** (draw the diameter: 2x + 2y), **outside** (2x − 2y) and the **reflex** angle (2x + 2y again).
3. **Same arc** (`stepsSame`). Both angles are half of ∠AOB; the second pair in the bow tie; P inside the circle (bigger) and
   outside (smaller); the semicircle; the other way round, with the corner of a sheet of paper finding the centre.
4. **Cyclic quadrilaterals** (`stepsCyclic`). ∠A and ∠C stand on two arcs that make the whole circle, so 2a + 2c = 360°. The exterior
   angle. OBCD, with a corner at the centre, is not cyclic.
5. **Find the angle** (`stepsUse`). One to four steps, a reason chosen for each; some with x in the angles (`alg`, with a check).

At the end of every tab the points are live. A point snaps where something changes: the centre on an arm (tab 2), AB a diameter
(tabs 1 to 3), D back on the circle (tab 4). **Your own** (Y) on tabs 2 to 4. **Settings:** question kind per tab, lengths (tab 3),
Predict first, Choose each reason, The other way round, text size.

## How it is built

- **Circle core** (DOM-free, in MATHS): `onC`, `hdg`, `angN`, `md`; `arcNot(a, b, p)` = the arc ∠APB stands on; `arcW`; `insA` = half
  of it; `angQ(P)` = the four angles of a cyclic quadrilateral from its corners; `meetP`.
- **Reasons** `RS` (name on the chip, the fact, how it is written in working) and `CONF` (the wrong reasons offered). "Angle at the
  centre" is never offered beside "angle in a semicircle": it is also true there.
- **Figures that ask for an angle**: `USE` (figCC, figIso, figRefl, figArrow, figBow, figSemi, figSemiD, figSemiL, figOpp, figExt, figCenQ,
  figDiaQ, figIsoQ, figPar, figAlg), each returning a figure to scale and a chain of steps with a reason, the values it uses and
  the arc it stands on. **Phase 3 should cut these for the quizzes.**
- **Scenes** are poses that glide, so every point stays on the circle while it moves, and Back plays every move in reverse.
- A label gives way when a line, an angle mark or another label is in the way; "x = 51°" falls back to "51°" if there is no room.

## Checked (Playwright)

- Maths: 1,500 rounds (7,500 arc questions, about 18,000 figures): every point on the circle, every angle and length measured again from the
  drawing, every number in the wording, every step uses only what is known, 43,511 equations in the working evaluated. 0 wrong.
- Layout: 158 questions, every step and three moments of every move (about 23,000 frames) at 1366×768, 1024×768, 1920×1080, 1280×720
  and 390×844: nothing off the board, no labels overlapping, no card over the circle, no page scroll on a desktop.
- Labels crossed by a line or an angle mark: 6 in 17,476.
- Mouse and keyboard: 134 checks (drags, snaps, buttons, Back mid-move, settings, your own angles, full screen, calculator).
