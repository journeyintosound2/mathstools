# Non-linear Path: five student quizzes and three worksheet creators (2026-12-25)

Phase 16, the last of the **Linear and Non-linear Relationships** series. Two teaching tools (*Read It, Sketch It*, *Does It Fit?*), with *Move the Graph* from the functions series, five quizzes and three
worksheet creators cover **MA5-NLI-P-01** (Non-linear Relationships C, Path), all six ideas: `parabolas`, `exponentials`, `hyperbolas`, `circles`, `distinguish`,
`polynomial-curves`. Project doc: `claude/nonlinear-path-family-quiz-worksheet.md`.

Jeff's decisions (25 Dec 2026):

1. **Sketch a Parabola**: the curve goes through whatever points students place, even wrong ones, so they can see the mistake for themselves.
2. **Lines Meet Curves**: how many times they meet is asked, and marked, before the algebra, at every level.
3. **Circles worksheet**: students draw the circles with a pair of compasses on a printed grid.
4. *Moving Graphs* (quiz and worksheet, made for MA5-FNC-P-01) is listed under this outcome too. A listing only.
5. **Exponentials and Hyperbolas** has a quiz and a worksheet creator of its own (added later the same day).

## Where it lives

| File | What it is |
|---|---|
| `tools/nonlinear-path-quiz/build.py` | Builds the five quizzes, the three worksheets' banks AND their page sources |
| `tools/nonlinear-path-quiz/engines.py` | Cuts the two tools' engines out of `tools/tool-shell/src/` and `tools/relate/` (`ENG.rs`, `ENG.df`) |
| `tools/nonlinear-path-quiz/parts/` | `p0` the head · `p1` curves on a grid · `p2` the new kinds of answer · `q_sk q_cc q_mt q_eh q_mx` the questions · `z_plans`, `z_names` the papers and the words |
| `tools/nonlinear-path-quiz/ws/` | `ncom2.js` grids in mm, curves, boxes · `spa.js`, `coc.js`, `eah.js` the sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/algebra/non-linear-path/` | Built: five pages + `nlq/` |
| `worksheet-creators/stage-5/algebra/{parabolas-from-equations,circles-and-other-curves,exponentials-and-hyperbolas}.html` | Built: the worksheet creators |

The card, the marking and the paper kit are the linear family's (`tools/linear-quiz/`); reading an equation, and a grid with something to move on it, are the
linear path and functions families'.

**A change to either tool, to `tools/relate/` or to those kits means**: `python3 tools/nonlinear-path-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . parabolas-from-equations`, `. circles-and-other-curves` and `. exponentials-and-hyperbolas`, from the repo root, then
`node tools/build-links.mjs --page` for the pages. `NLP_NOWS=1` skips the worksheets.

Registry ids `nonlinear-path-{sketch-a-parabola,circles-and-curves,lines-meet-curves,exponentials-and-hyperbolas,mixed}-quiz`; saved names `…-student-quiz`; masteryTopic the same
without `-quiz`. Hooks `window.__NLQ__`, `window.__WS__`.

## The quizzes

Ten questions a level; the first check scores. The teaching tool's own board for THIS question is beside it at Sweet and Mild, its steps are on request at
Medium (recorded as `model:n/total`), and come only after checking at Spicy. No typed answer is saved.

- **Sketch a Parabola**: two lines multiplied, where it crosses the x-axis, halfway, the vertex, what each form shows, how many x-intercepts and why, sketch it
  from points placed on the grid, its equation from a graph, stories.
- **Circles and Other Curves**: the same distance away, is the point on it, centre and radius, put the circle in place, write its equation, complete the square
  twice, equations that aren't circles, a power from three points, odd or even, a power that has moved, which equation could it be.
- **Lines Meet Curves**: how many times first (at every level), then read where, put one equation into the other, solve, check, the other meeting point, a line
  that only just touches. Parabolas, circles, hyperbolas.
- **Exponentials and Hyperbolas**: values of each curve (none where it means dividing by 0), its asymptotes, which axis it can't cross and why, up or down, which
  two corners, how it has moved, its equation from its graph, cooling and sharing. To draw one, students drag the asymptotes into place first, then the points; the
  curve goes through whatever they place.
- **Mixed**: parabolas, circles, powers and meetings, and questions that need two ideas: one point on many curves, a circle centred on a vertex, a triangle in a parabola, *Who am I?*

Any equation of the right curve is accepted; a free nudge says when it isn't in the form asked for. Exact answers can have a √.

## The worksheet creators

Sweet to Spicy, with an answer key that draws the answer and gives the reason. A section never prints the same question twice.

- **Parabolas from Their Equations** A–L: two lines multiplied, where does it cross the x-axis, halfway, the vertex, what can you see, sketch it, how many
  x-intercepts, write its equation, in a story, spot the mistake; off until ticked: the same parabola or not, fluency.
- **Circles and Other Curves** A–L: is it that far away, centre and radius, draw it with compasses, write its equation, complete the square, draw a power, which
  equation could it be, a line and a curve, spot the mistake; off until ticked: which way do the ends go, what is it like, fluency.
- **Exponentials and Hyperbolas** A–L: build y = 3 × 2ˣ − 4 one change at a time, read it from its equation, draw it asymptote first, values far away and close to 0,
  a hyperbola's two asymptotes, draw it, how each has moved, write its equation from its graph, does it reach the axis, in a story, spot the mistake, fluency.
- **Compasses:** students open them along the squares of the printed grid, not to a length in centimetres, so a page printed at another size still works. For a
  radius such as √5 they open them from the centre to a corner of a square.

## The whole-topic quiz and worksheet

The Revision Generator's Non-linear Relationships C bank gained three types: `power-curve-ends` (Basic and Expected), `compare-power-curves` and
`line-and-hyperbola` (Expected). Mapped in `tools/whole-topic-worksheets/stage5.py` and `online-quizzes/stage-5/topic-quiz/s5-map.js`; the wording is in `s5.js`.

## Changed in Does It Fit?

The tower stories used 10 km again and again from Mild up. Mild now has 10 and 13, Medium ten places given by their coordinates ("as far as the school"), so
r² can be 13, 29 or 65, and Spicy has halves and places. The list is `FARS` in the source. Where it talks about the line a curve gets closer and closer to, it now adds “its asymptote”, the word the quiz uses.

## Changed on Resources by Stage

A tool listed with a setting in its link (`…/move-the-graph/?level=med`) showed its worksheet and quiz twice: in its dropdown and as rows of their own. One line
in `foldFamilies` (`resources/index.html`) now treats it as the tool itself. Checked on all 387 content statements: 8 rows folded, each one in a dropdown beside it.

## Not in it

- A sketch on paper isn't marked by anyone but the teacher; the key draws it.
- Inequalities with circles and parabolas, and a line that touches a hyperbola with algebra.
- English only.
