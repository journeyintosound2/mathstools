# The Pythagoras family (2026-12-29)

MA4-PYT-C-01 (and `roots` of MA4-IND-C-01), Phase 6 of the Stage 4 Pythagoras series, and the last one. Everything asks about areas first, and then about the sides.

**Five quizzes** in `online-quizzes/stage-4/measurement-space/squares-on-the-sides/`: Squares, Areas and Sides (new), The Hypotenuse and the Theorem, Find a Side, Right-Angled? and Mixed. The four older ones keep their addresses, tool names and mastery topics, and a kind of question that was there before keeps its id (`py-…`), so earlier results and set tasks go on. Ten questions, Sweet to Spicy. Engine files are in `pyq/`; hook `window.__PYQ__`. The new one saves as `pythagoras-squares-areas-and-sides-student-quiz`.

**Two worksheet creators**: `worksheet-creators/stage-4/measurement-space/squares-on-dot-paper.html` (new, sections A to Q; M to P are whole pages) and `squares-on-the-sides.html` (Pythagoras' Theorem, same address, sections A to T; Q is cut and move, R is a recording sheet for testing corners, S goes further than the dot points). Dot paper prints at true size: 1 cm.

**Whole-topic question types**: 7 new in the quiz bank (`topic-quiz/banks/pythagoras.js`), used by the whole-topic worksheet too: area and side, the missing square, do the squares show a right angle, a tilted square, from the squares to a side, an exact length, more or less than a right angle. 5 new in the Revision Generator (`question-banks/pythagoras/extra-types.js`), checked by `tools/stage4-gapfill.mjs`, which measures the drawings.

**A one-page teaching order**: `interactive-tools/stage-4/measurement-space/squares-on-the-sides/teaching-order.html`. Edited directly, no source. It must stay ONE page: check with a PDF after any change. A tool, tab, quiz or worksheet section that is renamed or moved needs this page checked. It is the purple third of the whole-topic banner (`MMT_WHOLE_TOPIC_ORDERS`).

## Build
1. `python3 tools/pythagoras-quiz/engines.py` checks that the five teaching tools still give what the quizzes use.
2. `python3 tools/pythagoras-quiz/build.py` (`PYQ_ONLY=sa,th,fs,ra,mix` for some quizzes, `PYQ_ONLY=none` for the worksheets' banks alone, `PYQ_NOWS=1` for no worksheets). Don't pipe it into `head`: that stops it before the quizzes are written.
3. From the repo root: `python3 tools/worksheet-frame/rebuild.py . squares-on-dot-paper squares-on-the-sides`
4. `node tools/build-links.mjs --page` for each of the seven pages.

If `banks/pythagoras.js` changes: stamp its `?v=` in `pythagoras.html`, run `python3 tools/whole-topic-worksheets/assemble.py . pythagoras`, then `build-links --page` for that worksheet.

## Rules that are easy to break
- **`tools/pythagoras-quiz/extra.css` belongs to about 40 families.** Never edit it. This family's rules are in `more.css`.
- An area is inside a shape, in cm². A length is on an edge, in cm.
- The hypotenuse's length is never given before the area of its square.
- Say "right angle", never "is it square?".
- Areas are written in full at Sweet and Mild. x² starts at Medium.
- The squares are always there at Sweet and Mild. At Medium and Spicy a student asks for them, and the teacher can see that.
- A black-and-white paper has to make sense: no question on paper may depend on the name of a colour (so the "add the blue and the orange" mistake is left out of the worksheet).
- A list of wrong answers has to be checked against the right one by its value, not by its words: √(a + b) can be a whole number.

## Retired
`tools/tool-shell/src/squares-on-the-sides-find-a-side.html` (the old "Pythagoras' Theorem: Problems" tool), `pyq/quiz.js`, and the old `ws/common.js` and `ws/py.js`. Nothing is cut from them now. The old tool's address still sends people to The Short Cut.
