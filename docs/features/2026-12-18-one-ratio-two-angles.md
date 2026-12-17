# One Ratio, Two Angles: Exact Values and Trigonometric Equations (2026-12-18)

Stage 5 teaching tool, **Tool 6 of the trigonometry series** (Phase 9), for **MA5-TRG-P-02** (Path, Trigonometry D):
*applies trigonometry to solve problems involving the unit circle and trigonometric equations*. Content statements
`trig-equations` (exact values, complementary and supplementary angles, solving for 0° to 360°) and `unit-circle`.
Project docs: `claude/one-ratio-two-angles-design.md`, `claude/trigonometry-series-plan.md`.

* Page `interactive-tools/stage-5/measurement-space/one-ratio-two-angles/` — source
  `tools/tool-shell/src/one-ratio-two-angles.html`; from `tools/tool-shell/`:
  `python3 build.py src/one-ratio-two-angles.html ../../interactive-tools/stage-5/measurement-space/one-ratio-two-angles/index.html`.
* Hook `window.__ORT__`; localStorage `mmt.oneRatio.v1`; `?tab=1|2|3|4` opens a tab for one visit. No Firebase.
* Listed: toolLinks row under MA5-TRG-P-02 after Unit Circle Applications; series `trigonometry` lists it seventh (after
  Unit Circle Applications); MMT_TOOL_RELATED: Any Triangle `?tab=5` and Surds, with the calculator as a teach row; MMT_MENU_TEXT;
  toolFamilies (empty until Phase 10); homepage Interactive card after Unit Circle Applications.

## The four tabs (keys 1–4)

1. **Special triangles** (30°, 45°, 60°). Half a square (side 1, cut on its diagonal) or half an equilateral triangle
   (side 2, cut down its height): the angles, Pythagoras (√2 or √3), read the three ratios from the asked corner (the
   other corner too: the sides swap), divide every side so the hypotenuse is 1, drop the triangle into the first quadrant
   of the unit circle (the point is (cos a, sin a)), then the axes (0° and 90°; tan 90° undefined) and a table of exact
   values in the working. **Your turn: eight exact value cards** (0, ½, 1/√2, √3/2, 1, 1/√3, √3, undefined): "Which
   card is cos 30°?", marked with a reason from the triangle, a tally, Another.
2. **Partner angles.** 90° − A: the stick reflected in y = x, across and up swap (sin A = cos(90° − A)); one triangle, two
   corners (the partner angle drawn at the top corner); sin and cos mirror images in x = 45°. 180° − A: reflected in the
   y-axis, the same sine, cos and tan change sign; the graph over 0° to 180°. The circle shows only the first quadrant
   (90° − A) or the top half (180° − A), so it is big. Drag the stick (1° steps); the reflection follows.
3. **Exact values anywhere.** Turn the stick (clockwise for a negative angle), the quadrant and its signs, the related
   angle, the same special triangle (the first-quadrant one shown faint), read it off, the graph, the calculator check.
   Angles 90° to 360°, the axes too, or −360° to 360° (Settings › Angles). Drag the stick (15° steps).
4. **Solve it: one ratio, two angles.** sin θ = k is the level line y = k on the circle and the graph; cos θ = k the
   upright line x = k (the level line on the graph of cos); tan θ = k a line through the centre with slope k. Count where
   it cuts (none past ±1; one at ±1; three for 0), the related angle (exact from the special triangles, or SHIFT sin on the
   calculator with ▶ Press), the two quadrants from the sign, the two angles, the graph, check one on the calculator.
   Kinds: exact values, with the calculator (rounded as Settings › Angles to says), one step first (2 sin θ + 1 = 0 and
   eleven more). Drag the line (snaps to the exact values); the live card lists the angles.

Predict first (Settings): which is bigger / the same, positive or negative, how many angles. The answer is never on the
board before its step (`HIDE` hooks `tip:`, `v:ans`, `v:ansT`, `v:ansM`, `v:ansB`, `v:cRes`, `v:relRes` for the Phase 10
quizzes). Exact values print as 1/√2 and 1/√3 by default, or √2/2 and √3/3 (Settings › Write).

## How it is drawn

Keyed sprites blended step to step (Any Triangle's engine; Back plays every move in reverse), with a small **SVG maths
typesetter** for exact values on the board: `{top|bottom}` is a drawn fraction, `√{…}` a drawn root (tick + vinculum),
measured for `declutter` (`mParse`, `mSize`, `mDraw`, `tW`, `tAD`). `layoutCG(k, graph, view, gy)` puts the circle beside
the graph on a wide board (decided from the whole board, so it never flips between steps) or above it on a tall one; when
the graph's values fit beside the circle at its own scale the graph's x-axis IS the circle's x-axis, so a height on one is
the same height on the other. A side card on any step of a question keeps its room for the whole question. tan's graph is
cut where each branch leaves the range (`tanSegs`), never drawn flat.

## Checked (Playwright)

* 1,200 generated questions (300 a tab over every setting) re-derived independently: exact values against sin/cos/tan,
  partner identities, the related angle, and every solution set against a fine scan of f(x) − k on 0° to 360° (counts
  included), each one-step-first equation evaluated as printed at its solutions.
* 4,341 frames at three progress values with no NaN on the board; 91 questions × every step at 1366×768, 1024×768,
  1920×1080, 1280×720 and 390×844: no label off the board, no two labels overlapping, no label under a card, no sideways
  scroll.
* 34 interaction checks: the question card, Start, → and ← with the real animation (Back mid-move), the eight cards (right,
  wrong with the reason, the tally, Another), a prediction answered at the quadrant step, real-mouse drags (the stick to
  135°, ↑ 15°, the level line dragged on the graph snapping to −½, past 1 no solutions, tab 2's stick), keys 1–4, Your own
  on every tab (accepted and refused), Show the graph off, `?tab=4` for one visit, the calculator docked, no page scroll.

## The older unit circle tool: renamed Unit Circle Applications, code left as it was (Jeff, 18 Dec)

`interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/` is now titled **Unit Circle Applications** (the page
title and top bar, its toolLinks row, the homepage card, its lesson plan's two mentions, and the Trigonometry D whole-topic
quiz's related link). The URL and everything else in the file are exactly as they were before 18 Dec: a −360° change made
that morning was reverted on Jeff's instruction ("two unit circle files: the one you made, and the older one untouched").
**Do not edit its code.** Negative angles are taught in this tool's tab 3 (−360° to 360°). Both tools are in the
`trigonometry` series: Unit Circle Applications sixth, One Ratio, Two Angles seventh.
