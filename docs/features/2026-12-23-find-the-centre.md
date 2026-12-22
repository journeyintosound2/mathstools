# Find the Centre: Chords of a Circle — Stage 5 teaching tool (2026-12-23)

Phase 1 of the Circle Geometry series (Tool 1 of 5). Filed under **MA5-CIR-P-01** (Path), content statement
`angle-chord`, and its first tab also under **MA4-LEN-C-01** (`circles`) at `?tab=1&stage=4`. Tool only: its quizzes and worksheet creator are Phase 3. Project docs: `claude/find-the-centre-design.md`,
`claude/circle-geometry-series-plan.md`.

NESA dot points it covers (from Jeff's screenshot of the syllabus page, 23 Dec 2026): apply terminology associated with
angles in circles · demonstrate that at any point on a circle there is a unique tangent, perpendicular to the radius at the
point of contact · prove chord properties of circles · apply chord properties to find unknown angles and lengths. The arc an
angle stands on is introduced here and taught properly in Tool 2. **NESA's dot points do not name the individual theorems, so
don't say that they do.**

Jeff's decisions (23 Dec 2026): five tools; reasons worded "angles standing on the same arc" (with "angles in the same
segment" also accepted, from Tool 2 on); tab 1 also listed under Stage 4.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/find-the-centre.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/find-the-centre.html ../../interactive-tools/stage-5/measurement-space/find-the-centre/index.html` |
| `interactive-tools/stage-5/measurement-space/find-the-centre/index.html` | The built page (never edit it) |

On All the Way Round's engine (keyed sprites, blending, overlays, working panel, calculator dock, lens). localStorage
`mmt.findTheCentre.v1` (settings only). `?tab=1..5` opens a tab for one visit and is not saved.
`?tab=1&stage=4` (`S.st4`): the parts of a circle without the two angles, in the tour and in Name it, tag MA4-LEN-C-01, also not
saved. Test hook `window.__FTC__`.
No Firebase.

## The five tabs (keys 1 to 5)

Colours are roles: chords purple, radii blue, the perpendicular or distance from the centre teal, tangents amber, an unknown
pink, the answer green, the arc an angle stands on orange.

1. **Name the parts** (`stepsTour`, `stepsName`). One line slides across one circle: outside, tangent, secant, the chord inside
   it, the diameter. Then arcs, segments, sectors, and the angle at the centre and at the circumference standing on arc AB. At
   the end the line is live: drag it and its name changes. **Name it** (setting) shows five pink parts to name.
2. **Halve a chord** (`stepsHalve`). Predict; fold along OM and A lands on B; then why: draw two radii, △OMA ≡ △OMB (RHS), so
   AM = MB. The other way round: M is the midpoint, so OM ⊥ AB (SSS). So the perpendicular bisector of any chord goes through O.
   Live: drag A, B or the chord. Questions: chord, distance or radius (Pythagoras' theorem) · water in a pipe · an arch · two
   parallel chords (**two answers**: the same side of O and opposite sides).
3. **Equal chords** (`stepsEqual`). Turn △OAB onto △OCD, then △OAB ≡ △OCD (SSS): equal angles at the centre; halve both chords,
   △OMA ≡ △ONC (RHS): equal distances. Slide the chord all the way round and the midpoints trace a circle. The converse. Live
   with the chords locked equal or free. Questions: an angle, a base angle, equal distances, a regular polygon in a circle.
4. **One tangent** (`stepsTangent`). A line turns about T: it cuts the circle again at S at every angle but one. S meets T
   when the angle with OT is 90°: one tangent at each point, perpendicular to the radius. Why it cuts again: OM ⊥ the line
   halves the chord TS, so unless M is at T there is a second point. Why 90° only touches: any other P on the line has OP > OT
   (OP is the hypotenuse of △OTP), so P is outside the circle. Questions: OP, PT or OT · the angle at O or P · a tangent and a chord.
5. **Three points** (`stepsThree`). A broken plate (find the centre, then its size), any three points, or a water tank the same
   distance from three campsites: OA = OB on one perpendicular bisector, OB = OC on another, so one centre and one circle.
   Three points in a line: the bisectors are parallel, no circle. Live: drag A, B, C; the centre is inside an acute-angled
   triangle, on the hypotenuse of a right-angled one, outside an obtuse-angled one.

**Your own** (Y) on tabs 2 to 4, checked for sense (a chord can't be longer than the diameter …). **Settings:** question kind per
tab, lengths (mixed / whole numbers only / square roots allowed), Predict first, Choose each reason and test, The other way
round, text size.

## How it is built

- **Circle core** (section CIRCLE CORE, DOM-free): `onC`, `footOf`, `otherPt`, `circum`, `bigAngle`, `lineName`. Points on a circle are
  headings in degrees. **Copy it into Tools 2 to 5.** Every figure is drawn from its own numbers, so it is always to scale.
- **Reason bank** `RS` (`t` the choice, `w` the reason written in the working, `full` the whole theorem) and `CONF` (which wrong
  reasons to offer). Congruence tests are NESA's SSS, SAS, AAS, RHS.
- **Figures** `figHalf, figPipe, figArch, figPar, figEq, figEqDist, figInscribed, figTan, figTanAng` return
  `{fig, chain}`; the chain drives the reasons, the working and the board. `makeUse(tab, fam, S.set)`, `derive(q)`, `okQ(q)`.
- **Room:** on a board 600 px or wider, questions, statements and live cards sit in a column on the right of the circle, so the
  circle keeps one size for the whole question; on a narrow board they are a strip on top (`topRes`).
- **Labels** (`declutter`): each label tries its places and avoids labels, points, lines and the circle itself.
- Long arcs are drawn in pieces of at most 115° (`arcPath`): one 359.9° arc between two rounded points puts the circle off centre.
- `HIDE(k, s)` hooks (`v:` values, `w:` working, `tip:` step text) are the identity here, ready for the Phase 3 quizzes.

## Checked (Playwright, 23 Dec 2026)

- 13,500 + 7,200 generated questions: every point on its circle, every length and angle equal to the one measured on the figure,
  every line of working evaluated, four different choices with one right.
- 122 questions, 3,834 frames a size (every step, and part-way through each move) at 1366×768, 1024×768, 1920×1080, 1280×720 and
  390×844: nothing off the board, no labels overlapping, no card over the circle, no page scroll on a desktop, working fits.
- 99 interaction checks with a real mouse and keyboard: every step, Back in the middle of a move, votes, dragging and snapping on
  all five tabs, 27 typed questions, settings kept, panel, full screen, calculator.

## Next

Phase 2: Tool 2, **Follow the Arc: Angles in Circles**. When it exists, add a `circle-geometry` series ("Circle Geometry") to
`MMT_SERIES` in `resources/toolMenus.js`. Phase 3 adds the `toolFamilies.js` line for this tool.
