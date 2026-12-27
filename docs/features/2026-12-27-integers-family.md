# Integers: five student quizzes and two worksheet creators (27 December 2026)

Phase 5, and the last, of the **Stage 4 Computation with Integers series** (MA4-INT-C-01). The four teaching tools show why; these pages put it to work. Plan: project doc `claude/integers-stage-4-plan.md`. Design: `claude/integers-family-quiz-worksheet.md`.

## The pages
- **Student quizzes** `online-quizzes/stage-4/number/integers/`: `size-and-order.html`, `signs-and-stories.html`, `multiplying-and-dividing.html`, `order-of-operations.html`, `mixed.html` (the whole outcome, with the number plane, substitution, averages, rules and money) + `itq/`. Registry `integers-<size-and-order | signs-and-stories | multiplying-and-dividing | order-of-operations | mixed>-quiz`.
- **Worksheet creators** `worksheet-creators/stage-4/number/`: `integers-size-order-and-stories.html` (17 sections; P is a strip to fold at zero) and `multiplying-and-dividing-integers.html` (18 sections; I to M are brackets, fraction bars and stories).
- **Revision Generator** `integers` (17 types to 24): which side of zero and how far, every integer that fits, what each minus says, a number sentence for a situation, groups of a negative number, missing numbers in × and ÷, brackets to put in. Division with remainders, rounding, estimation and place value are whole-number work, so they are `extension: true` and start unticked. A number line no longer has a dot with no number under it.
- **Whole-topic quiz** `computation-with-integers.html`: five new kinds of question (how far from zero, a situation at each level, a missing number in × and ÷, which placement of the brackets) in English, Farsi and Arabic. **Whole-topic worksheet:** seven new sections.
- The three older quizzes (Negatives on the Number Line, Adding and Subtracting Integers, Combined Signs) stay with their own tools. In Combined Signs the arrow in 5 − (−3) now reads **− (−3)**, not (−3), as its tool does since Phase 3.

## Jeff's decisions (27 December)
1. **Brackets to put in:** every placement that works is right, not only one.
2. **The model beside the question:** free at Sweet and Mild, on request at Medium, none at Spicy until the answer is checked.
3. **Brackets and stories** are part of *Multiplying and Dividing Integers*, not a third worksheet creator.

## How it is built
`python3 tools/integers-quiz/build.py` from the engines of all four tools (`ENG.hf` How Far, Which Way?, `ENG.wm` What Is the Minus Doing?, `ENG.wp` Why Is It Positive?, `ENG.wd` Where Do the Brackets Go?; `engines.py` cuts them from the tool-shell sources with `tools/relate/{ints,zpairs,groups,brk}.js`), on top of the linear family's parts, with the non-linear family's form. Then `python3 tools/worksheet-frame/rebuild.py . integers-size-order-and-stories multiplying-and-dividing-integers` from the repo root (MAP `iso`, `mdi`), then `node tools/build-links.mjs`. `ITQ_ONLY=so,ss,md,bo,mix` and `ITQ_NOWS=1` build less.
- `parts/p2_answers.js`, new kinds of answer: **bd** (drag numbers onto a line; put cards in order; click every integer that fits), **row** (write a row with a keypad; it is read and worked out, so any row that is right is right), **brk** (click the first and the last number in the brackets).
- `parts/q_so.js`, `q_ss.js`, `q_md.js`, `q_bo.js`, `q_mx.js`: the questions. `z_plans.js`: which ones at each level. `z_names.js`: what the teacher's report calls them.
- `ws/icom.js` sets the new answers out on paper; `ws/iso.js` and `ws/mdi.js` are the sections.
- `gapN` (quizzes) and `ws/gap.js` (keys): a sentence that ends in a number, then one that starts with a number, reads as a decimal ("The greatest is 5. 2 is …"), so the second one goes on a new line. The same words were put right in three of the tools.
- Hook `window.__ITQ__` when `window.__ITQ_DEBUG__` is set.

**Change one of the four tools and re-run this build.** It stops if a part it needs has moved.

## Things to know
- "Size" always means distance from zero, and the words are least and greatest, never smallest and biggest. "Two negatives make a positive" is only ever said by somebody who is wrong. There is no acronym for order of operations.
- The MMT-100AU is there from Medium, only on the questions that need it, and the sign and the rough size are asked for first.
- An answer that breaks the rules of the question (other numbers than the ones in the story, a card used twice) gets a nudge and costs nothing.
- The Farsi and Arabic of the new whole-topic questions were written by Claude and still need a speaker of each to check them.

## Checked
- About 10,400 questions with their reasons, choices and nudges worked out again by other code: 9,700 written sums, 0 wrong.
- All five quizzes played through at every level with a mouse, with real touches and with the keys only: right answers marked right, wrong ones wrong, one record saved each, with no typed answers in it.
- About 3,700 screens at seven sizes, open, wrong and right: nothing cut off, no sideways scroll. About 5,800 random presses: no errors. 67 rows of keys played on the real MMT-100AU: each gave the answer.
- The worksheets: every section at every level, 1,150 sums in the keys worked out again, normal, roomy and tight, black and white, and printed to A4.
- `node assessment/exam-builder/tools/stage4-integers.mjs` (new); `tools/whole-topic-worksheets/test.py integers`; `tools/quiz-scan/older-five` `g_int.py`, `t_int.py` and `saves.py`.
- Not tested on a real iPad or on paper, or with a class.
