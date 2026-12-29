# The Patterns and Lines family (2026-12-29)

MA4-LIN-C-01, Phase 6 of the Stage 4 Linear relationships series, and the last one. Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Everything asks the same two things: what is the start, and what is the step?

**Five quizzes** in `online-quizzes/stage-4/algebra/patterns-and-lines/`, ten questions each, Sweet to Spicy:

| Quiz | Page | From | Saves as |
|---|---|---|---|
| Points on the Plane | `points-on-the-plane.html` | What's Between? | `patterns-and-lines-points-on-the-plane-student-quiz` |
| Patterns and Rules | `patterns-and-rules.html` | What Is Figure 0? | `patterns-and-lines-patterns-and-rules-student-quiz` |
| One Relationship, Five Ways | `one-relationship-five-ways.html` | Where Is the 3? | `patterns-and-lines-five-ways-student-quiz` |
| Lines and Solutions | `lines-and-solutions.html` | Is There Room for One More?, Who's in Front? | `patterns-and-lines-lines-and-solutions-student-quiz` |
| Mixed | `mixed.html` | all five | `patterns-and-lines-mixed-student-quiz` |

The teaching tool's own model is beside the question at Sweet and Mild, and on request at Medium and Spicy (recorded as `model:n/total`). Engine files in `l4q/`; hook `window.__L4Q__`. Equations are typed any way round (`y = 3x + 2`, `2 + 3x`). First check scores; no typed answer is saved.

**Two worksheet creators:** `worksheet-creators/stage-4/algebra/points-and-patterns.html` (sections A to S) and `lines-and-where-they-meet.html` (A to U). `?types=A,C&levels=sweet,mild` opens them set up.

**Whole-topic pages:** 10 new types in `topic-quiz/banks/linear-relationships.js`, used by the whole-topic worksheet too: points between the lines, figure 0, the start and the step, a step race, which one is lying, room for more, the same step, solve with two graphs, which figure, which deal.

**Revision Generator** (`question-banks/linear-relationships/`): 9 new types in `extra-types.js`. The five types about gradient and intercepts are Stage 5 content, so they are `extension: true` now: off until a teacher ticks them. The Stage 4 types say *start* and *step*. Put right on the way:
- "Which line is steeper?" gave a wrong answer when one line went down, and could be a tie. Now the size of the step decides, and it is never a tie.
- "Use the graph to find x" could ask for a point that was off the graph.
- Negative numbers were printed with a hyphen. They have a minus sign now.
- `engines/linear/linear-engine.js`: with two lines on one graph, their names could print on top of each other. Each name now has its own clear place beside its line. One line is drawn as before.

**A one-page teaching order:** `interactive-tools/stage-4/algebra/whats-between/teaching-order.html`. Edited directly, no source. It must stay ONE page: check with a PDF after any change. A tool, tab, quiz or worksheet section that is renamed or moved needs this page checked. It is the purple third of the whole-topic banner (`MMT_WHOLE_TOPIC_ORDERS`).

**Our grapher** is listed under MA4-LIN-C-01 as well (Jeff, 29 Dec 2026).

## Build
1. `python3 tools/patterns-lines-quiz/build.py` (`L4Q_ONLY=pt,pr,fw,ls,mix` for some quizzes, `L4Q_ONLY=none` for the worksheets' banks alone, `L4Q_NOWS=1` for no worksheets). It cuts the engines from the five tools and the kit in `tools/relate/`.
2. From the repo root: `python3 tools/worksheet-frame/rebuild.py . points-and-patterns lines-and-where-they-meet`
3. `node tools/build-links.mjs --page` for each of the seven pages.

If `banks/linear-relationships.js` changes: stamp its `?v=` in `linear-relationships.html`, run `python3 tools/whole-topic-worksheets/assemble.py . linear`, then `build-links --page` for that worksheet. `node assessment/exam-builder/tools/stage4-gapfill.mjs` works every new Revision Generator answer out again.

## Rules that are easy to break
- *Start*, *step*, *steeper*, *level*, *cross*, *meet*. Not *gradient*, *y-intercept*, *parallel* or *y = mx + c*: those are Stage 5. (They are in the search words, so teachers can find the pages.)
- Start blue, step orange, answer green. The first of two lines is green, the second violet, and where they meet is pink. On paper nothing may depend on a colour's name.
- A pattern's graph is dots. Draw the line only when the points in between mean something.
- A new step must never be the same number as the start: then two answers are right. With a step of −1, "up 2" and "right 2" are the same move.
- On a phone the "which one doesn't belong" picture is drawn tall, with the graph under the other four. At its laptop size its numbers were too small to read.
