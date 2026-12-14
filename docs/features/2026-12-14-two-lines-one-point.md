# TWO LINES, ONE POINT — SIMULTANEOUS EQUATIONS (Equations series, Tool 4)

> Dated 2026-12-14. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/two-lines-one-point-design.md` (the tool) and `claude/equations-series-plan.md` (the series).

**MA5-EQU-P-02**, content statement `simultaneous`: "Solve linear simultaneous equations, both algebraically and
graphically". The NESA dot points (fetched 2026-12-14): find the point of intersection of their graphs; algebraic
techniques including substitution and elimination; model and solve word problems and interpret their solutions.
Also listed under **MA5-LIN-C-01** `graph-equations` at `?tab=1` (a line of pairs, drawing lines, parallel lines).
Teaching tool only for now: no quiz or worksheet yet (they are the next stage; `build-links --check` lists them as gaps).

Page `interactive-tools/stage-5/algebra/two-lines-one-point/`. Source `tools/tool-shell/src/two-lines-one-point.html`
(edit it, then from `tools/tool-shell/`:
`python3 build.py src/two-lines-one-point.html ../../interactive-tools/stage-5/algebra/two-lines-one-point/index.html`).
No Firebase. localStorage `mmt.twoLines.v1` (settings and the tab); `?tab=1..5` opens a tab for that visit only.
Test hook `window.__TLOP__`. Fourth tool of the "Solving equations" series in `resources/toolMenus.js`.

## The idea
An equation in x and y has a whole line of answers. A second equation is a second line. The answer to both is the one
point on both lines. Every method is shown on the same plane as the working, so the algebra is seen doing something
to the lines: the graph is not a separate topic.

## The board
Plane (SVG, left) beside the working (HTML, right; a lens enlarges it; stacked at 980px and below). Steps are states:
step k−1 and step k are blended by progress, so Back plays every move in reverse. A line blends a, b and c, which is
what gives the "pencil" of lines through the point. Colours: ① blue, ② green, the point and every move purple.

## Tabs (keys 1–5)
1. **Many answers.** x + y = 10: try a pair, one that doesn't work (a red mark above the line), more pairs in a
   staggered table and on the plane, they line up, not just whole numbers (halves), a second fact, the pair that works
   for both (its column lit in the table), Still true?, the point.
2. **Graphically.** Draw ① and ② from a table (x = 0, 1, 2) or where they cross the axes; read where they cross.
   Kinds: both y = mx + c, both ax + by = c, one of each, **parallel** (rise/run triangles: same gradient, no solution),
   **the same line** (infinitely many), and **a crossing between grid points** (the plane zooms to tenths, "about
   (0.6, 5.2)" in decimals, then "Exactly, with algebra" gives the fraction).
3. **Substitution.** y = … and y = …, y = … into the other, x = … into the other (brackets), change the subject first.
   While the one-letter equation is solved an upright (or flat) line on the plane shows the two heights, and it moves
   to the answer. Then find the other letter, Still true? in the equation not used, the point.
4. **Elimination.** Receipts first: two receipts as bar models (line them up, the extra drink, one drink, the pies),
   then the same with letters. Then take one from the other, add them, multiply one first, multiply both first
   (③ ④ rows with "① × 2" pills), parallel or the same line (0 = 5 never true, 0 = 0 always true). The combined
   equation is drawn as a dashed purple line through the point ("2y = 6"). **Why elimination works**: every
   combination is a line through the same point; elimination picks the flat or upright one.
5. **Word problems.** Tickets, two numbers (sum and difference), coins, ages, two plans that cost the same, a
   rectangle. The story stays above the working with each fact lit in turn; let x and y be; two equations; choose a
   method; answer in words; Still true? in the story (12 + 18 = 30 tickets ✓, $180 + $144 = $324 ✓).

After the point on tabs 3 and 4: **Many paths, one answer** shows the other method on a page of its own (the working
turns over; Back turns it back).

## Also
* **Test a point:** click the plane; the card (in the corner away from the point) puts it into each equation drawn,
  ✓ or ✗, "On both lines". Esc clears it.
* **Your own** (Y; tabs 2–4): two linear equations in any form, fractions allowed, no brackets. Tab 2 takes parallel and
  same lines, and a crossing that is not whole becomes an estimate question; tab 3 needs a letter on its own or with 1
  in front; tab 4 keeps the numbers small. Clear messages when refused.
* **Settings:** kind of question (per tab), answers (whole above 0 / some negative / some fractions, tabs 3–4),
  Still true?, graph beside the working (tabs 3–5), many paths, why elimination works, text size.
* Fixed first question per tab on the first visit (tab 1 x + y = 10 and y = x + 4; tab 2 and 3 y = 2x + 1 with
  x + y = 7 / 3x + 2y = 16; tab 4 the pies and drinks receipts; tab 5 tickets $15 and $8, 30 sold, $324).

## Source map (section comments in the src)
MATHS (Keep It True's one-letter engine, verbatim) · TWO LETTERS (`T2`, `abc`, `meet`, forms `yF`/`xF`/`sF`, `subInto`,
`subjectPath`, the stories, `KINDS`, `makeQ`) · THE STEPS (`mkB` builder, `bySub`, `byElim`, `elimPlan`, `subPlan`,
`derive`, `deriveT1`, `deriveT2`, `recSteps`, `deriveT5`) · the typesetter · THE PLANE (`frameOf`, `drawPlane`, labels
placed clear of each other through `BOXES`) · THE WORKING (rows, pages, `fitWork`) · BOOT. A quiz can cut MATHS,
TWO LETTERS and THE STEPS the way Keep It True's quiz build does.

## Checked (2026-12-14)
Engine harness: 11,160 generated questions over every tab, kind and answer setting (no throw, no undefined/NaN, the
method's answer equals the question's point, none/all found, the answer row and the point label never before the point
step). Layout: every step of every kind at three progress values at 1366×768, 1024×768, 1920×1080, 1280×720 and
390×844 (7,400 frames): nothing off the board, no label on another label at rest, no page scroll on desktop, no
sideways scroll. Behaviour (43 checks): keys, Back mid-move, tabs, Show all, Space, Enter, Your own accepted and
refused, the question card stepping aside for Your own, test a point and its card, every setting, the lens, full
screen, fraction answers, the tab remembered, `?tab=` not saved, one Cloudflare line, no page errors.
