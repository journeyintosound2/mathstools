# Rates: four student quizzes and a worksheet creator (28 December 2026)

Phase 5, second half, of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01, `simplify-rates`, `rate-problems` and `distance-time`). **MA4-RAT-C-01 is complete.** The first half is `2026-12-28-ratios-quizzes-worksheet.md`; both halves share one build. Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/ratios-family-quiz-worksheet.md`.

## The pages
All in `online-quizzes/stage-4/ratios-rates/`, ten questions, Sweet to Spicy.
- **Rates and Their Units** `rates-and-their-units.html`, from Can You Stack Them? Ratio or rate, what goes with 1 (and both of the 1s), a line and a table to fill, using a rate, a pair that doesn't belong, other units.
- **Best Buys, Speed and Other Rates** `best-buys-speed-and-other-rates.html`, from Is It Worth It? The better buy two ways, distance, time and speed along the line, who is faster, average speed there and back, something to pay first, is it a rate at all.
- **Distance–Time Graphs** `distance-time-graphs.html`, from Is It Worth It? Read, find speeds, match stories, two people, whole trips, and draw.
- **Ratios and Rates: Mixed** `ratios-and-rates-mixed.html`: always four on ratios and six on rates.
- **Rates and Distance–Time Graphs** `worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html`: 19 sections, A to S. R (double number lines to cut out and slide) and S (fluency) are off until ticked.
- **Revision Generator** `ratios-rates` (26 types to 31): ratio or rate, two unit rates from one pair, best buys by the cost of 100 g or by what $1 buys, compare two rates, does the rate work here. Simplified rates have five stories, not two; two new mistakes to spot; five more true or false statements.
- **Whole-topic quiz and worksheet**: ratio or rate, two unit rates from one pair, compare two rates, what $1 buys, when twice as far isn't twice the cost.

## What Jeff decided (28 December)
- Best buys: the student chooses what to make the same (100 g, or $1) from Medium. Sweet and Mild give the method.
- km/h and m/s start at Medium. Sweet and Mild change one unit.
- Graphs are read at Sweet and Mild, and drawn by dragging their points from Medium.
- Mixed covers the whole outcome, about four in ten on ratios.
- No speed triangle and no cross-multiplying, on screen or on paper.

## How it is built
`python3 tools/ratios-quiz/build.py` (scopes `cs`, `rp`, `ru`, `br`, `dt`, `mix`; `RRQ_ONLY` and `RRQ_NOWS=1` build less), then `python3 tools/worksheet-frame/rebuild.py . stacked-bar-ratio rates-and-distance-time-graphs` from the repo root (MAP `sbr`, `rdt`), then `node tools/build-links.mjs --page` for the pages.
- `parts/p3_rates.js`: the packs, the small graphs, a graph on a card, and `DRAWQ`, a trip drawn by dragging its points (the drag grid is the functions family's, `tools/functions-quiz/parts/g2_answers.js`; `g_pad.js` is cut from it when the build runs).
- `ALTQ` and `swapAlt`: a question whose first choice changes the rest. In a best buy, choosing 100 g or $1 changes the boxes, the working and the picture beside it.
- `parts/q_ru.js`, `q_br.js`, `q_dt.js`: the questions. `z_plans.js`: the levels, and `MIXPAT`, where each Mixed question comes from.
- `ws/rdt.js`: the worksheet's sections.

## Faults found and fixed with it
- **Multiple choice in the Revision Generator, every topic** (`assessment/exam-builder/utils/multiple-choice.js`). When a bank gives no wrong answers of its own, this file makes them. It could offer "260 m" and "260m", which are both right; treat words as algebra ("6 g²r²o²u²p²s²"); offer less than nothing (−260 m); and write the wrong amounts differently from the right one, which gave the answer away. About 1 in 19 of all the questions it made had two right choices, over 77 question types. Now two choices can't be the same answer, amounts are never negative and are all written the same way. Six types that ask "this one or that one?" only ever had nonsense choices, so they are no longer offered as multiple choice (they still print as ordinary questions). New test for every bank: `node assessment/exam-builder/tools/multiple-choice.mjs`.
- Algebraic techniques, *Multiplying terms*: 9 × w × w × 7 had the answer 63ww. It is 63w² now.
- Whole-topic Ratios and Rates quiz: "During which time was the walker stopped?" could offer both stops, so one of two right answers was marked wrong.
- Revision Generator best buys: the two prices for the same amount could look equal once they were rounded to the cent.
- In Can You Stack Them? and Is It Worth It?: "Per" is explained as "for each one", a picture no longer shows "60 s" before it is asked, and a few captions are reworded.

## Checked
- 15,000 questions with their reasons, hints, slips and answers, worked out again by other code from the words, the packs, the lines and the graphs: 0 wrong. The same code was given 886 wrong answers on purpose and caught 814; the rest are kinds where it reads a different part of the question. 24,000 graphs drawn at random were marked the same way by both.
- The four quizzes played through with a mouse, real touches and the keys only, drags included: right answers marked right, wrong ones wrong, one record saved each, with no typed answers in it. 800 Mixed quizzes made: always four and six.
- About 6,000 screens at up to seven sizes, open, wrong and right. One fault found and fixed: a table of four pairs ran past the card at 1024 wide. Random presses: no errors.
- The worksheet: every section at every level with as many questions as it allows, normal, roomy and tight, in black and white, and printed to A4 (all sections and keys: 18 pages). Its answer keys solved again from the printed words and pictures.
- Revision Generator: `stage4-ratios.mjs` (31 types), `multiple-choice.mjs` (every bank), `verify.mjs` and every other test in that folder pass. The five new whole-topic questions solved again 20,000 times.
- Not tested on a real iPad or on paper, or with a class.
