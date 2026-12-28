# Chance Experiments: the Stage 4 probability family (2026-12-28)

MA4-PRO-C-01, Phase 6 of the Stage 4 Probability series, and the last one.

**Five quizzes** in `online-quizzes/stage-4/statistics-probability/chance-experiments/`: Sample Space and Chance, Sharing Out 1, Complementary Events, Expected and Observed, and Mixed. Ten questions, Sweet to Spicy. Engine files are in `chq/`; hook `window.__CHQ__`. Saved as `<tool>-student-quiz` with mastery topics `sample-space-and-chance`, `sharing-out-1`, `complementary-events`, `expected-and-observed`, `chance-experiments-mixed`.

**Two worksheet creators**: `worksheet-creators/stage-4/statistics-probability/chance-and-complements.html` (sections A to S; Q is a class game, R is number cards) and `expected-and-observed.html` (sections A to P; M, N and O are recording sheets for a cup drop, a biased paper die and random numbers).

**Whole-topic question types**: 8 new in the quiz bank (`topic-quiz/banks/probability.js`), used by the whole-topic worksheet too: count it or try it, an early complement, fair or biased, putting results together, random numbers, a complement in several forms, pairs that aren't complementary, tables that can't be right. 6 new in the Revision Generator (`question-banks/probability/extra-types.js`). Playing-card events were replaced in both.

**A one-page teaching order**: `interactive-tools/stage-4/statistics-probability/bin-toss/teaching-order.html`. Edited directly, no source. It must stay ONE page: check with a PDF after any change. A tool, tab, quiz or worksheet section that is renamed or moved needs this page checked: 47 links. It is the purple third of the whole-topic banner (`MMT_WHOLE_TOPIC_ORDERS`).

## Build
1. `python3 tools/chance-quiz/engines.py` checks that the four teaching tools still give what the quizzes use.
2. `python3 tools/chance-quiz/build.py`
3. From the repo root: `python3 tools/worksheet-frame/rebuild.py . chance-and-complements expected-and-observed`
4. `node tools/build-links.mjs --page` for each of the seven pages.

If `banks/probability.js` changes: stamp its `?v=` in `probability.html`, run `python3 tools/whole-topic-worksheets/assemble.py . probability`, then `build-links --page` for that worksheet.

## Rules that are easy to break
- One stage only. Two dice, two coins and Venn diagrams of two attributes are Stage 5.
- What we expect is solid. What we got is striped.
- No playing cards, betting or gambling machines. A school fair with play money.
- **Never a "real" chance for a cup, a cap or a brick.** Nobody can look it up, so the answer is always an estimate from results.
- "In 60 rolls, a fair die gives 12 or more twos about 29 times in 100 tries" is true. "Gives one face 12 or more" isn't: it reads as any face, which is far more likely.
- Fair or biased has three answers: it looks fair, it looks biased, we can't tell yet.
