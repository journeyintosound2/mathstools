# The Length family (2026-12-30)

MA4-LEN-C-01, Phase 7 of the Stage 4 Length series, and the last one. Plan: project doc `claude/length-stage-4-plan.md`. Everything asks the same three things: what is on the edge, what is the same, and how far round?

**Four quizzes** in `online-quizzes/stage-4/measurement-space/length/`, ten questions each, Sweet to Spicy:

| Quiz | Page | From | Saves as |
|---|---|---|---|
| Cuts and Methods | `cuts-and-methods.html` | Is There a Quicker Way? | `length-cuts-and-methods-student-quiz` |
| Circles and π | `circles-and-pi.html` | How Far from the Middle?, Is It Always 3 and a Bit?, How Many Turns? | `length-circles-and-pi-student-quiz` |
| Arcs and Edges | `arcs-and-edges.html` | What Fraction of the Way Round?, What Is on the Edge? | `length-arcs-and-edges-student-quiz` |
| Length: Mixed | `mixed.html` | all six | `length-mixed-student-quiz` |

Sweet is whole numbers with no π, as in the tools (Jeff, 30 Dec 2026). The teaching tool's own model is beside the question at Sweet and Mild, and on request at Medium and Spicy (recorded as `model:n/total`). Engine files in `lnq/`; hook `window.__LNQ__`. First check scores; no typed answer is saved. The two older quizzes, Perimeter of Plane Shapes and Circumference and Sectors, keep their addresses and their results.

**Worksheets: new sections in the two creators we already had**, so that there aren't four to choose from:
- `perimeter-plane-shapes.html`, G to P: as few lengths as you can, what a cut does, centimetre squares, a shorter way to say it, two ways, back from the edge, mistakes, always/sometimes/never, Nibble (a game), one string with many rectangles.
- `circumference-of-a-circle.html`, L to W: how the parts are related, 3 and a bit, exactly and about, turns, a bit bigger, what fraction, what is on the edge, tracks, furthest round, whose mistake, always/sometimes/never, measure your own circles.

They are off until ticked, and buttons tick a set. The older sections make exactly the same papers as before (checked with the same random numbers). `?types=G,H&levels=sweet,mild&key=1` opens a page set up.

**Whole-topic pages:** 13 new types in `topic-quiz/banks/length.js` (27 in all), used by the whole-topic worksheet too.

**Revision Generator** (`question-banks/length/extra-types.js`): 9 new types (30 in all).

**A one-page teaching order:** `interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/teaching-order.html`. Edited directly, no source. It must stay ONE page: check with a PDF after any change. A tool, tab, quiz or worksheet section that is renamed or moved needs this page checked. It is the purple third of the whole-topic banner (`MMT_WHOLE_TOPIC_ORDERS`).

**The design studio** in What Is on the Edge? has no sign-in and saves nothing (Jeff, 30 Dec 2026).

**Put right on the way:** the Pythagoras and the Patterns and Lines quizzes said "Fractions are quicker here" when a question has no calculator. Those words belong to the probability quizzes. They now say "You can do it without."

## Build
1. `python3 tools/length-quiz/build.py` (`LNQ_ONLY=cm,cp,ae,mix` for some quizzes, `LNQ_NOWS=1` for no worksheets). It cuts the engines from the six tools and the kit in `tools/relate/`, and `ws/page.py` writes the new sections: into `tools/worksheet-frame/src/perimeter-plane-shapes.html`, and straight into the Circumference page, between marks.
2. From the repo root: `python3 tools/worksheet-frame/rebuild.py . perimeter-plane-shapes`
3. `node tools/build-links.mjs --page` for each of the six pages.

If `banks/length.js` changes: stamp its `?v=` in `length.html`, run `python3 tools/whole-topic-worksheets/assemble.py . length`, then `build-links --page` for that worksheet. `node assessment/exam-builder/tools/stage4-gapfill.mjs` works every new Revision Generator answer out again.

## Rules that are easy to break
- `=` only when the numbers printed are exactly equal. A rounded length has ≈.
- A join is never on the edge of the new shape. An apothem, a height inside the shape or a diagonal is never on it either.
- Always check a picture's lengths against the numbers in its answer: a wrong length in a picture passes every test of the sums. That is how the trapezium in section J was found.
- Curved part purple, straight edges gold, a join grey and dotted, the answer green. On paper nothing may depend on a colour's name.
