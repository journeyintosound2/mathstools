# Prove It in Circles: Circle Theorems — Stage 5 teaching tool (2026-12-23)

Phase 7 of the Circle Geometry series (Tool 5 of 5, the last teaching tool). Filed under **MA5-CIR-P-01** (Path), content statements
`angle-chord` and `tangent-secant`. Tool only: the quizzes (Which Theorem? · Circle Proofs) and the worksheet (Circle Proofs) are
Phase 8. Project docs: `claude/prove-it-in-circles-design.md`, `claude/circle-geometry-series-plan.md`.

**NESA's dot points do not name the individual theorems, so don't say that they do.** The fifteen theorems and their order are ours.

Jeff's decisions (23 Dec 2026): (1) in *What to draw in* the class **can draw in a wrong line**, and the tool shows what it gives;
(2) **a proof uses only the theorems proved before it**, the later ones greyed out, **with a setting to unlock them**; (3) *Spot the
flaw* includes **circular arguments, at Spicy only**.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/prove-it-in-circles.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/prove-it-in-circles.html ../../interactive-tools/stage-5/measurement-space/prove-it-in-circles/index.html`, then `node tools/build-links.mjs` for its menus |
| `interactive-tools/stage-5/measurement-space/prove-it-in-circles/index.html` | The built page (never edit it) |

On Just Touching's engine. localStorage `mmt.proveItCircles.v1` (settings only). `?tab=1..5` opens a tab for one visit; with `?tab=2`,
`&theorem=same` (or `&theorem=6`) opens that proof. Test hook `window.__PIC__`. No Firebase.

## The theorem wall (key W)

Each theorem is a brick standing on the ones its first proof here uses; the ground is equal radii, congruent and similar triangles,
angle facts, and tangent ⊥ radius. Tap a brick: what it says, what it rests on (blue), what it holds up (yellow), *Prove it*.

1 Perpendicular from the centre · 2 Centre to the midpoint · 3 Equal chords · 4 Angle at the centre · 5 Angle in a semicircle (4) ·
6 Angles on the same arc (4) · 7 Cyclic quadrilateral (4) · 8 Exterior angle (7) · 9 Two tangents · 10 Alternate segment (5, 6) ·
11 Circles that cross · 12 Circles that touch · 13 Chords that cross (6) · 14 Two secants (6) · 15 Tangent and secant (10).

**The order is a choice.** Theorem 5 can be proved with isosceles triangles alone, 7 with 6, and 10 with 4 (the tool shows those as
"another proof"). "Circular" in Spot the flaw is therefore judged by OUR wall, and the tool says "on our wall".

## The five tabs (keys 1 to 5)

1. **What to draw in** (`DRAW`, 13 figures). Three lines to try, in any order: one that helps, one that doesn't, and sometimes a
   second that works too (`also`) or one that would go round in a circle (`loop`). Each is drawn, and the marks it gives appear.
   Then four habits: the centre → join radii; a tangent → draw the radius; a point where lines cross → join ends; two circles → the
   common chord or the line of centres.
2. **Prove a theorem** (`PRO`, 15 theorems, 19 proofs). Given, to prove, what to draw in, then the builder: choose a line that can be
   written now, then choose why. A wrong line says "Not always true" and gives the reason; a true line that isn't justified yet says what is
   missing; a reason from a later theorem says that it isn't proved yet, or that it would go round in a circle. **Next writes a line for you, Back
   takes one away.** At the end the brick goes into the wall, and the points can be dragged while the result stays true.
3. **Which theorem?** (`WH`, 11 kinds, and 4 `TRAPS`). Five quick figures, one of them a trap where the answer is "None of these: we can't
   tell". All the choices have the same form, so the format never gives the trap away.
4. **Solve and prove** (10 problems). With a number first (setting), then with x: the same lines, now for every case. Tangent parallel to
   the base · parallel chords · equal chords bisect an angle · ∠APB = 2 × ∠OAB · bisecting to a tangent · PT = PC · a quadrilateral
   round a circle · two diameters · CE ∥ DF · tangents from the common chord.
5. **Spot the flaw** (`FLAW`, 20 proofs). Read, tap a line, name the fault, put it right. Sweet: a wrong reason. Mild: a wrong line. Medium:
   something we can't say yet. Spicy: a circular argument, shown on the wall with arrows that never reach the ground, then a proof
   that does. "Mixed" climbs Sweet to Spicy in turn.

Settings: figures, theorem, problems, flaws; **The class goes first**; **Use only the theorems before it** (tab 2); **Try a number first**
(tab 4).

## To copy into the Phase 8 quizzes

The maths part of the source is DOM-free: `TH`, `RS`/`CONF` (reasons and the ones confused with them), `FIG` + `figPts`, `PRO` (each
line has an id, a statement, and every set of earlier lines that justifies it), `canSay(P, w, have)`, `checkWhy`, `whyOpts`, `DRAW`, `WH`,
`TRAPS`, `FLAW`, `newZ`/`clearFig` (figures where no wrong line looks true).

## Gotchas

- **A wrong line must LOOK wrong.** `clearFig` throws away a figure on which any wrong line is true to within the eye's tolerance.
- A line can have two justifications. `whyOpts` offers only one that the lines written so far can support.
- A flaw whose repair needs the theorem's own figure sets a new figure at the "Put it right" step (`newFig`).
- Triangles are always named in matching order. Reasons are NESA's: SSS, SAS, AAS, RHS; AAA, SSS, SAS, RHS. Never ASA or AA.
- Statements with a middle dot or a slash go through `MH`; sentences go through `NB(MH2(…))`, which also keeps "x + y = 90°" on one line.
- More than 8 lines on the panel: the number lines (tab 4) leave when the proof is complete.

## Fixed at the same time in ten finished tools

The ENLARGED working kept every row on one line, so a long sentence ran off both sides of the card (Find the Centre, Follow the Arc, Just
Touching, Same Product, All the Way Round, Any Triangle, Squares on the Sides, Samples and Surveys, Standard Deviation, Two
Variables). One CSS rule after `.workCard.lensOn .wl` now lets it wrap. **Any new tool whose working has sentences needs that rule.**

## Checked

2,340 random figures: every proof line, mark, tick and goal true, every wrong line false and none nearly true. 3,480 random plays of
the builder all reach the goal. All 20 flaws × 25 figures: only the line named is at fault, and every repair is true. About 21,000 frames at
1366×768, 1280×720, 1024×768, 1920×1080, 820×1180 and 390×844, and about 14,000 with the panel hidden, larger text, and the class
not going first. Real mouse, touch and keyboard with animations on.

Known: at the largest text size, two number labels can touch while a point is dragged to an extreme place (2 frames in 3,800).
The proof text on a 1280 px laptop goes down to 13.5 px for the longest proofs: use the enlarge button.
