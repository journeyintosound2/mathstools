# Non-linear Relationships: five student quizzes and two worksheet creators (2026-12-24)

Phase 8 of the Linear and Non-linear Relationships series. The Non-linear family is complete: three teaching tools (*Add or Multiply?*,
*Growing Steps*, *Outbreak*), the grapher, a lesson plan, five quizzes and two worksheet creators. Filed under **MA5-NLI-C-01** `connections`
and **MA5-NLI-C-02** `quadratic`, `exponential`, `distinguish`; two sections of a worksheet also under **MA5-FIN-C-02**. Project docs:
`claude/nonlinear-family-quiz-worksheet.md`, `claude/linear-nonlinear-series-plan.md`.

Jeff's decisions (24 Dec 2026):

1. **Outbreak Missions**: students see zombies and the viral video. The illness story appears only when the teacher's link says so (`?story=ill`).
2. **Parabolas** and **Exponential Graphs**: from Medium, students make the graph themselves, by dragging it or plotting its points.
3. **Which Relationship?**: every answer needs its reason as well (the same step, the same change in the step, or the same multiplier).

## Where it lives

| File | What it is |
|---|---|
| `tools/nonlinear-quiz/build.py` | Builds the five quizzes, the two worksheets' banks AND their page sources |
| `tools/nonlinear-quiz/engines.py` | Cuts the three tools' engines out of `tools/tool-shell/src/` and `tools/relate/` (`ENG.am`, `ENG.gs`, `ENG.ob`) |
| `tools/nonlinear-quiz/parts/` | `f0`–`f3` the head, relations (`LIN QUA EXP`, reading a typed equation), answers, shared pictures · `q_wr q_eg q_pb q_om q_mx` the questions · `z_plans`, `z_names` the papers and the words |
| `tools/nonlinear-quiz/ws/` | `ncom.js` curves on planes in mm, tables, the ladder of steps · `wrs.js`, `pae.js` the sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/algebra/non-linear-relationships/` | Built: five pages + `nlq/` |
| `worksheet-creators/stage-5/algebra/{which-relationship,parabolas-and-exponentials}.html` | Built: the worksheet creators |

It also uses the linear family's kit: the card, marking, papers and paper kit in `tools/linear-quiz/parts/` and `tools/linear-quiz/ws/common.js`.

**A change to one of the three tools, to `tools/relate/` or to the linear kit means**: `python3 tools/nonlinear-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . which-relationship` and `. parabolas-and-exponentials`, from the repo root, then
`node tools/build-links.mjs --page` for the pages. `NLQ_ONLY=wr,pb` builds only those quizzes, `NLQ_ONLY=none` only the worksheet banks.

Registry ids `nonlinear-{which-relationship,exponential-graphs,parabolas,outbreak-missions,mixed}-quiz`; saved names `…-student-quiz`;
masteryTopic the same without `-quiz`. Hooks `window.__NLQ__`, `window.__WS__`.

## The quizzes

Ten questions a level; the first check scores. The teaching tool's own board for THIS question is beside it at Sweet and Mild, its steps are on
request at Medium (recorded as `model:n/total`), and come only after checking at Spicy. No typed answer is saved.

- **Which Relationship?** Lists, tables, stories and graphs. The kind AND the reason. Two or three numbers are not enough; none of the three.
- **Exponential Graphs** y = aˣ and c × aˣ: the point they share, the asymptote, bases less than 1, doubling times and half-lives, make a graph
  by dragging its start and its next point, plot one, two points two steps apart, where a model stops.
- **Parabolas** y = kx² + c: growing squares, both sides the same, lift, stretch and flip, make one by dragging its vertex and the point 1 across,
  plot one, brakes, balls and bridges, an equation from two facts.
- **Outbreak Missions**: what happens the next day, who is ahead in the end, back one day, when is half the town reached, a plan that works
  (many right answers), does it keep up, a smaller multiplier, why it has to bend.
- **Mixed**: all four, and compound interest, areas, a chance of heads, a cube, an index law, a pizza and a car, sorted by what stays the same.

Typed equations are read, not matched as text: `y = 3x² − 4`, `5 − x²`, `x²/2`, `2^x`, `(½)ˣ`, `0.5^x`, `2^−x`, `100 × 1.1^x`.

## The worksheet creators

Fifteen sections each, Sweet to Spicy, with an answer key that draws every graph and gives the reason. A section never prints the same question
twice (`onceOnly` in `ncom.js`): it stops when it has run out of different ones.

- **Which Relationship?** A–O: take away then divide, the same start three ways, growing patterns, stories, read the graph, three graphs on one grid,
  which kind is the equation, two deals, a percentage every year, you have met these before, colour the town, **roll an outbreak** (hands-on, two
  dice), does it keep up, spot the mistake, fluency. *The outbreak's story* is zombies, a viral video or an illness (`?story=zom|vid|ill`).
- **Parabolas and Exponentials** A–O: grow a square, plot a parabola, stretch and flip, lift it, read the parabolas, without drawing it, parabolas at
  work, plot an exponential, mirror images, read the exponentials, doubling and halving, a line meets a curve, **fold a parabola** (hands-on: the
  strip prints at exactly 1 cm a dot at every spacing), spot the mistake, fluency.

## Checked

- Quizzes: 67,400 generated questions (200 papers a level) with no faults; 2,240 checks playing the real pages at every level (right, wrong, put right,
  skipped, dragged, plotted, typed, and what is saved), none failed; 4,461 answers worked out again in Python from the words on the card, all equal
  (choices and reasons are not in that count); keyboard and touch; every question at six screen sizes; the illness story never appears without the link.
- Worksheets: 126 papers (level sets, spacings, working space, all three stories) with nothing past a page or a card; 10,906 values and features on the
  answer keys worked out again in Python from the words on the paper, all equal; the PDF has the same pages as the preview.
- Facts used: iodine-131 has a half-life of about 8 days and carbon-14 of about 5700 years; the braking rule y = 0.0064x² is the teaching tool's.

## Fixed on 25 December: dragging with a finger

On an iPad or phone a graph being made stopped after its first small step: the point under the finger was taken away and drawn again, and the browser took the touch to scroll the page. In `f2_answers.js` the points now have a layer of their own and only move (`makeHands`, `makeAt`), and a touch that starts on one doesn't scroll. A mouse never showed it, so test every drag with real touch events. (Found by the Functions family's tests.)
