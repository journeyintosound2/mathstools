# WHERE THE TWO SIDES MEET — SOLVING EQUATIONS WITH GRAPHS (Equations series, Tool 2)

> Dated 2026-12-14. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/where-the-two-sides-meet-design.md` (the tool) and `claude/equations-series-plan.md` (the series).

Base page under **MA5-EQU-P-01** (`cubic`, `inequalities`, `monic-quadratic`). Also listed: **MA5-EQU-C-01** `three-steps`
at `?tab=1`, **MA5-EQU-P-02** `quadratic-methods` and **MA5-NLI-C-01** `connections` at `?tab=4`. NESA dot points
(fetched 2026-12-14): for any value of k there is a unique x that solves ax³ = k; solve ax³ = k, answers in exact form and
as decimal approximations; an inequality has infinitely many solutions; solve quadratics by a variety of methods.
Teaching tool only for now: its quizzes and worksheet are the next stage (`build-links --check` lists them as gaps).

Page `interactive-tools/stage-5/algebra/where-the-two-sides-meet/`. Source `tools/tool-shell/src/where-the-two-sides-meet.html`
(edit it, then from `tools/tool-shell/`:
`python3 build.py src/where-the-two-sides-meet.html ../../interactive-tools/stage-5/algebra/where-the-two-sides-meet/index.html`).
No Firebase. localStorage `mmt.twoSides.v1` (settings and the tab); `?tab=1..4` opens a tab for that visit only.
Test hook `window.__TSM__`. Fourth tool of the "Solving equations" series in `resources/toolMenus.js` (after Keep It True,
before Two Lines, One Point).

## The idea
Each side of an equation is a rule: put in any x and it gives a number. So each side has a graph, y = that side, and the
answer is the x where the two graphs meet. A move that keeps the equation true (the same to both sides) changes both
graphs, but never where they meet: the board shows the meeting point sliding straight up or down while both graphs move,
so "a safe move keeps the answer" is seen, not told. Left side blue, right side green, the meeting point and the answers
on the x-axis purple.

## Tabs (keys 1–4)
1. **Lines** (MA5-EQU-C-01 tag). The left side drawn, the right side drawn, try two values of x (a probe reads both
   heights; a table of x, left, right fills in; the left side changes from smaller to bigger, so they are equal in
   between), where they meet (ring, drop to the x-axis, x = 3 and "the two sides meet at (3, 13)"), then "The same
   answer, keeping it true": Keep It True's own moves (`pathOf`), each one morphing both lines. Parallel lines never
   meet (the gap stays the same; the moves end on 3 = 7); one line on the other is every number (the whole x-axis lights
   up; the moves end on 6 = 6). Still true? substitutes into the first equation.
2. **Squares and cubes** (MA5-EQU-P-01). a(x − h)ⁿ + c = k: a parabola or a cubic against the flat line y = k. How many
   answers? moves the flat line: two, one or none for a square, exactly one for a cube at any height. Where they meet
   (exact, or ≈ to 2 decimal places), then solve: − c, ÷ a, the square root of both sides (the parabola bends into the
   line y = x − h and the flat line splits into y = √t and y = −√t: that is the ±; at the answers the two blended
   graphs agree all the way through the move), + h. Cube roots have no ±. A square can't be negative: no answer.
   Answers exact (2 + √3, ∛10) with decimals.
3. **Above and below** (MA5-EQU-P-01). An inequality asks where one graph is above (or below) the other. Try values
   (true or false), the boundary where they meet, then the band where it is true, the ray with an open or closed circle
   ("infinitely many answers"). The moves keep the band; dividing by a negative turns both graphs upside down (they pass
   through flat), what was below is now above, so the sign turns round. Still true? tests the boundary, one inside and
   one outside.
4. **How many?** (MA5-EQU-P-02). ax² + bx + c = k: a parabola and a line; count the meetings (the graph shows whole
   answers, estimates others), what decides how many (move the line past the turning point), then solve: make one side
   0, ÷ a, complete the square (the turning point is marked; the same rule written another way, so the graph does not
   move), + q, the square root (±, two flat lines), + p. Setting: the quick test b² − 4ac (off).

## Also
* **Try an x:** click the plane (snaps to 1, ½ or tenths by zoom); a card gives the left and right side with the number
  substituted, and equal ✓ or which is bigger (true/false for an inequality). Esc clears it.
* **Your own** (Y): tab 1 a linear equation in x (brackets, fractions, x on both sides; parallel and every-number cases
  allowed); tab 3 an inequality (<, >, <=, >=); tab 2 a(x − h)^n + c = k with whole (k − c) ÷ a; tab 4 any whole-number
  quadratic (x terms on the right are moved across; a negative x² term is turned over). Refused with a reason.
* **Settings:** kind of question per tab, answers (whole above 0 / some negative / some fractions on tabs 1 and 3; whole
  or surds and cube roots on tab 2), try some values first, how many answers (move the right side), then solve it with
  moves (tabs 1 and 3), the quick test b² − 4ac (tab 4), Still true?, text size.
* Topbar title shortens to "Where the Two Sides Meet" below 1560 px wide (the long one ran into the buttons at 1024).
* Fixed first question per tab: 3x + 4 = x + 10 · (x − 2)² = 9 · 2x + 1 < 7 · x² − 6x + 5 = 0.

## Source map (section comments in the src)
MATHS (Keep It True's one-letter engine, verbatim) · SIDES AS GRAPHS (`fn` rules A(x − H)^N + Mx + C, `fnLin`, `fnPow`,
`fnQuad` (completed-square form), `flat`, `spV`, surds and cube roots `rootH`/`rootK`, `pwH`, `qdH`, `powSol`, `KINDS`,
`linQ`, `powQ`, `quadQ`, `makeQ`) · THE STEPS (`mkB`, `fitFree`, `deriveLin`, `derivePow`, `deriveQuad`, `powSubH`,
`quadSubH`) · the typesetter · THE PLANE (Two Lines' frame, grid, labels) + curves (`drawCv`, `cvLab`, guides, drops,
the band, the answers on the x-axis `drawTr`, the turning point, the probe) · THE WORKING · BOOT. A quiz can cut MATHS,
SIDES AS GRAPHS and THE STEPS the way the other quiz builds do.

## Checked (2026-12-14)
Engine harness (node): 9,360 generated questions (every tab × kind × answer setting): no throw, no undefined/NaN, and at
every step, and at 30 %, 50 % and 80 % of every move, each meeting point lies on the blended left graph and on a blended
right graph. Layout: every step of 22 kinds × 3 settings at three progress values at 1366×768, 1024×768, 1920×1080,
1280×720 and 390×844: no label off the board, no label on another label at rest, the working never wider than its pane,
no sideways scroll, no page scroll at 1366×768. Behaviour (43 checks): keys, Back mid-move, Show all, tabs and their
outcome tags, Enter, try an x and Esc, Your own accepted and refused on every tab, settings that add and remove steps,
the tab and settings remembered, `?tab=`, a real click-through of every tab, full screen, no page errors. One Cloudflare
line. A frame draws in about 3 ms.
