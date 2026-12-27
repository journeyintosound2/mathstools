# Multistage Probability: five quizzes, two worksheet creators, and people on the trees (27 Dec 2026)

Phase 6 of the **Probability series** (MA5-PRO-C-01, Core: `multistage`, `multistage-problems`, `simulations`). **Probability A is complete.** Plan: project doc
`claude/probability-series-plan.md`. Family: `claude/probability-a-family-quiz-worksheet.md`. How it is built, and what each file is: `tools/probability-a-quiz/README.md`.

| Page | From | Asks |
|---|---|---|
| `online-quizzes/stage-5/statistics-probability/multistage-probability/every-outcome.html` | Two Shots, Does It Remember? | lists, grids and trees; is every outcome equally likely; make a game fair |
| `…/a-share-of-a-share.html` | the same two | people on a tree, a share of a share as an area, both, exactly one, put back or keep, a price that breaks even |
| `…/at-least-one.html` | At Least One | at least and at most, who is left, how many goes, at least two of three, is it due? |
| `…/simulations.html` | Stand-In | a stand-in, one go, random digits, estimate, luck or a mistake, what is wrong with the plan |
| `…/mixed.html` | all four | which way to use; chance with area, money and algebra |
| `worksheet-creators/stage-5/statistics-probability/multistage-experiments.html` | the first three tools | sections A to P (O, a stall of your own, and P, fluency, are off until ticked) |
| `…/plan-run-and-judge-a-simulation.html` | Stand-In | sections A to O (M spinners to cut out, N random digits, O a recording sheet: off until ticked) |

Registry ids `multistage-probability-<page>-quiz`; saved names `…-student-quiz`; masteryTopic `multistage-probability-<page>`. Hooks `window.__PAQ__`, `window.__WS__`.

## To rebuild

    python3 tools/probability-a-quiz/build.py
    python3 tools/worksheet-frame/rebuild.py . multistage-experiments plan-run-and-judge-a-simulation
    node tools/build-links.mjs --page <each page>

Run all three after a change to one of the four tools' sources, `tools/chance/`, `tools/relate/`, `tools/fractions-quiz/`, `tools/linear-quiz/` or a kit they use.

## What to keep

- **The levels.** Sweet: a crowd that splits into whole people. Mild: the same crowds, as fractions. Medium: chances only, unequal, some missing. Spicy: work backwards, three stages, make one.
- **The board** beside a question is the tool's own, for that question: there at Sweet and Mild, on request at Medium (`model:n/total`), after checking at Spicy. It stops before the answer.
- **Always say** that one doesn't change the next, or that the first is put back or kept. A right answer that isn't ours is marked right: what is made is tested.
- A school fair with play money. No cards, no betting, no poker machines.

## Battle Royale and Coin Flip: people on the trees

The last step ("the maths") has a **With people / Chances only** switch in the Working panel (on by default, remembered). A crowd sets off along the tree: the width of each stream is its share of the
crowd, each end has a number of people, and the Working says it in words ("64 people each play the whole tournament. ¾ of 64 is 48. Then …"). The crowd is chosen so that everybody is a whole person
where that takes 1,000 people or fewer; otherwise the numbers are rounded and say "about". Coin Flip keeps the total off the board until the class has the answer.

Fixed on the way: Battle Royale's tree was cut off at the bottom when the side panel was closed, and its top bar went to two rows after "Random fighter" appeared.
**A limit to know about:** `FIT_JS` in `tools/build-links.mjs` only watches buttons that come before it in the bar, so a button shown later isn't noticed. Battle Royale sends a `resize` when its button
appears. The general fix would touch about 750 pages, so it waits.

## The Probability A bank (Revision Generator, whole-topic quiz, whole-topic worksheet)

Six new types under `simulations`: **choose-stand-in, one-go, random-digits** (Basic and Expected), **repeated-number** (without replacement), **judge-simulation** and **design-simulation** (Expected; the
last is written work, so it is on paper only). Mapped in `online-quizzes/stage-5/topic-quiz/s5-map.js` and `tools/whole-topic-worksheets/stage5.py`.
`stage5.py` rewrites the engine order of other pages in `pages.json`: keep only this page's change.

## Also

- **"One of the boxes is right"** was said when two or three were right. It now counts them: fixed in `tools/linear-quiz/parts/c8_marking.js`, and in one line of 51 older built quiz scripts (their
  pages' `?v=` with them). Those families were not rebuilt, because a rebuild brings in newer shared code.
- `tools/chance/crowd.js`: people stay on small boards.
- `tools/worksheet-frame/frame.js`: `yourTurn` also gets the sections that are on the page, so a page's "Your turn" can match its questions.

## Checked

800 made questions and 200 played through the page after the last change, with right and wrong answers (the saved record has no typed answer); the worksheets' keys worked out again in Python from the
printed words (4,066 checks); 30 questions asked for in every section and level with no repeats; paper = preview in black and white at three spacings; every crowd on 832 Battle Royale and 108 Coin Flip
trees adds up at three screen sizes; the bank's 41-topic check and the whole-topic worksheet test pass.
