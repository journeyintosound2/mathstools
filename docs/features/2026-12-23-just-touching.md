# Just Touching: Tangents to a Circle — Stage 5 teaching tool (2026-12-23)

Phase 4 of the Circle Geometry series (Tool 3 of 5). Filed under **MA5-CIR-P-01** (Path), content statements `tangent-secant` and
`angle-chord` (the common chord). Tool only: its quizzes and worksheet creator are Phase 6, after Tool 4. Project docs:
`claude/just-touching-design.md`, `claude/circle-geometry-series-plan.md`.

What it covers from the syllabus: proving tangent (and chord) properties of circles; applying them to find unknown angles and
lengths. **NESA's dot points do not name the individual theorems, so don't say that they do.** That matters most for tab 3: the
common chord of two crossing circles is included because Jeff asked for it, not because a dot point names it.

Jeff's decisions (23 Dec 2026): the reason is worded **"angle in the alternate segment"**, and "follow the arc" explains it; two
crossing circles and their common chord get their own tab; the converses are a setting that starts OFF.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/just-touching.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/just-touching.html ../../interactive-tools/stage-5/measurement-space/just-touching/index.html`, then `node tools/build-links.mjs` for its menus |
| `interactive-tools/stage-5/measurement-space/just-touching/index.html` | The built page (never edit it) |

On Follow the Arc's engine. localStorage `mmt.justTouching.v1` (settings only). `?tab=1..5` opens a tab for one visit and is not
saved. Test hook `window.__JT__`. No Firebase.

## The five tabs (keys 1 to 5)

Colours are roles: tangents gold, radii blue, the chord and the angle in the segment purple, the arc orange, the second circle
green, an unknown pink, the answer green.

1. **Two tangents** (`stepsTwo`). Predict · PA swings round P like a compass and lands on PB · draw the radii · two right angles, a
   common side, equal radii: RHS, and one triangle folds onto the other · PA = PB · OP bisects both angles · *[a line
   perpendicular to a radius at its end is a tangent]* · pull P onto the circle (one tangent) and inside it (none). At the end P
   is dragged anywhere, and "How to draw them" shows the circle on OP as diameter.
2. **Alternate segment** (`stepsAlt`, `stepsAsk`). Which segment? · follow the arms of ∠ACB to the arc AB · **slide C round into A:
   the angle stays the same size, and the chord CA becomes the tangent** · prove it with the diameter through A · same arc, so
   it is true for every C · the obtuse angle on the other side · *[the converse]*. New question can give **five quick
   questions**: the equal angle, in a triangle or a quadrilateral, forwards and backwards, and "can we say so?", where the line
   may really cut the circle or the angle may not be at the point of contact.
3. **Crossing circles** (`stepsCross`). The kite: △OAP ≡ △OBP (SSS), then the two small triangles (SAS), so OP bisects AB at right
   angles · pull the circles apart until A and B meet: they touch. At the end the circles are dragged through all six cases
   (apart, touching, crossing, touching inside, one inside the other, the same centre).
4. **Touching circles** (`stepsTouch`). The common tangent makes 90° with each radius, so O, T and P are in a straight line · add
   the radii · slide the small circle inside: subtract them · roll one round the other.
5. **Find it** (`stepsUse`). One step, three or more, or with x in the angles or lengths. A reason is chosen for every step.

**Your own** (Y) on tabs 1 to 4 (11 kinds, always drawn to scale, and a message that says why when the numbers can't work).
**Settings:** question kind per tab, lengths, Predict first, Choose each reason, The other way round (tabs 1 and 2, OFF), text size.

## How it is built

- **Circle core** (DOM-free, in MATHS): Follow the Arc's, plus `tanPts` (the two points of contact), `tanV` (the direction of a
  tangent), `again2` (where a line cuts the circle again), `comM` and `comH` (the common chord of two circles).
- **Reasons** `RS` and `CONF`. `clashR` and a step's `no:[…]` keep a wrong reason that is also true off the list.
- **Figures** `USE` (23 makers), each to scale with its chain of steps, a reason for each, the values it uses and the arc it stands on.
  **Phase 6 should cut these.** `HIDE("v:…")` masks are in the scenes.
- **An angle's label never sits where it could be read as the angle next door.** `gapsAt` finds every angle that the lines make at that
  corner, marked or not, and `arcSp` keeps the label out of them: it goes inside its own angle, or outside the figure.
- The camera backs off before the circle rolls over the top (`cam`), so nothing leaves the board.
- Esc in Settings lets go of the switch that was clicked, so the keys 1 to 5 work straight away.

## Checked (Playwright)

- Maths: 800 rounds: every length and angle measured again from the figure, 35,085 printed equations and 28,463 lines of working
  checked, every wrong option really wrong: 0 problems.
- Layout: 152 questions at every step at 1366 × 768, 1024 × 768, 1920 × 1080, 1280 × 720 and 390 × 844, converses on (about 22,000
  frames, moves included): nothing off the board, no labels on each other or under a card, no page scroll on a desktop.
- Angle labels: about 8,500 at each of four sizes; none inside another marked angle, none of the wide ones outside its own.
- 187 mouse and keyboard checks: every handle dragged, every button, all settings, 35 own questions, Back in the middle of a move.
- Not tried on a real interactive whiteboard or iPad. On a phone the tab 4 circles are small.
