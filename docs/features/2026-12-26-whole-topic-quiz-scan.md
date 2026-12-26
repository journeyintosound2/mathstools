# Every whole-topic quiz scanned and fixed (2026-12-26)

Jeff: "do a scan of every whole topic quiz for missing pictures and other problems and fix". 130 quizzes: 125 on the shared engine
(`online-quizzes/stage-4/topic-quiz/`, Early Stage 1 to Stage 5, 1,418 question types) and the five older Stage 4 ones with engines of their own.
The scripts are kept in **`tools/quiz-scan/`** (README there): run the parts that fit after changing a bank, a picture engine or the quiz engine.

## What was wrong, and is fixed

### Wrong answers and wrong marking
| Where | What happened |
|---|---|
| Algebraic Techniques (Stage 4) | **The question typed back again was marked right** (12x + 18 for "factorise 12x + 18"). It now uses the shared typed-algebra checker: equal but not finished is a free hint |
| Numbers of Any Magnitude | A very small answer was compared with 1, so **any small number was right**: 2.99 × 10⁻¹² for 1.99 × 10⁻¹². Judged by its own size now (`compare()` in `algebra.js`) |
| Time (Stage 3), starting times | When the question used am and pm, the right answer (4:45 pm) was turned away with "write it in 24-hour time" |
| Typed algebra (Stage 5) | The unit typed after a right answer (216π m³, √58 cm) was marked wrong, and so was `x` for × in 7.02 x 10^5. Both are read now; a different unit gets a free hint |
| Financial Mathematics | Answers that did not follow from the rounded numbers a student sees: compound interest from a rounded rate, overtime, leave loading by a cent, "after how many years" one year short; the tax table was out of date |
| Area, surface area, trigonometry | Composite area and prism surface area, lengths that cannot make a prism, sine and cosine rule angles from rounded lengths, bearing working, map scale units |
| Integers | Retry added a second question to the total (9/19 on a 12-question quiz) |

### Pictures
- A polynomial's y-intercept was drawn out in empty space when both roots were on one side of the axis (`graphWindow`), and some touching points could not be told from crossings.
- The pool with a path was never to scale and its numbers sat on the lines; Volume A showed only the first kind of solid.
- A quadrilateral in Properties of Geometrical Figures could shrink to a triangle with two corners on top of each other (`roomy()` in `figure-helpers.js`); an angle of elevation and a
  bearing were printed on top of each other in the 3D pictures; a length beside an upright side touched it (`geometry-engine.js`).
- Labels on top of each other, on lines or cut off; names of points and lines on graphs are placed where they are clear (`plane-engine.js`, `grid.js`).
- Volume, Non-linear and Trigonometry C pages did not load every picture engine they use.
- Tables wider than a phone: smaller cells, then a short table turned on its side (`fitTables`).

### Pages
- Patterns with a lookbehind stop a page loading on iPads before iPadOS 16.4: taken out of the engine and the pages that had one. **Don't write `(?<=` or `(?<!` in page code.**
- Skip on a click-the-grid question, workings a line at a time, rounding halves up, wording that spoke of a picture or a part that is not there.
- The five older quizzes: the result is **saved by itself** (in Integers and Algebraic Techniques the student also had to press a button, and closing the page lost it), the words say
  "Saved" only once it is, and **Try saving again** shows when it is not; Skip works with no internet; blank answers are not marked; the answer shows only after the second try; Arabic and
  Farsi pages keep the maths left to right; the instruction above an equation shows again; Angle Relationships puts the reasons beside the picture.

## Checked

Counts are the ones the runs printed on 26 December.

| Check | Result |
|---|---|
| Questions made and read by rule | 85,080 (60 of each of 1,418 types), then 35,450 after the last big changes: no question failed to generate |
| The shown answer typed back in, every quiz (`own.py`) | 8,696 typed; 3 kinds got a free hint, all because the shown answer has words in it ("about 41 (290 ÷ 7)"). None marked wrong |
| Nearly right answers (`bad.py`) | 69,515 typed: found the very small numbers fault above; after the fix, none marked right |
| Drawn on the real page | 7,090 questions at 1366 × 768, 2,836 at 1024 × 768, 2,836 at 390 × 844; every picture type looked at |
| The larger picture scan at 1366 × 768 (30 of each type) | 42,540 questions: 6 pictures with labels on top of each other, in 4 types. Three types fixed, and 6,600 measurement questions drawn again; one parabola type can still put its vertex label on an axis number (1 in 30) |
| Played from start screen to result, and the teacher's link (`play.py`) | 125 of 125, no script errors |
| Older five: answers worked out again from the words | Integers 26,400 · Fractions, Decimals and Percentages 30,000 · Equations 10,800 · Algebraic Techniques 10,800: no faults left |
| Older five: what is saved (stand-in for the cloud) | one record each, with the task's id and no typed answers; the saving-failed words shown when the cloud refuses |
| Whole-topic worksheets (same banks and pictures), all 130 built again | `test.py`: 130 of 130 OK |
| Revision Generator tests | `verify.mjs`, `stages.mjs` and all the stage tests pass |

## Added the same day (Jeff: "both yes, go for it")

- **Only the first try scores in every whole-topic quiz.** Integers, Algebraic Techniques, Equations and Angle Relationships used to give the mark for a right answer on Retry. Retry
  is still there, to put it right: the result line says *Only your first try scores*, then *Correct now* in amber, with no confetti (English, Arabic and Farsi). The first try's record stays
  while the question is open again (`again` in the record; `first` in Integers), so Retry, Skip, a change of language, going back or submitting early can't win the mark back
  (`older-five/t_first.py`). The start screen says so (`data-lead` on `legacy-start.js`). In the quizzes for Early Stage 1 to Stage 2 the second go already scored nothing.
- **Four graphs to choose from, on a phone:** each graph is on its own answer button, under the question (`graphChoices` in `engine.js`; 11 question types). A question about one of them
  ("Which equation best matches Graph C?") shows only that graph. Numbers on the graphs were 6.8 px high and are now 8.9 px or more at 320 px wide, bigger on a 390 px phone. Bigger screens keep the one picture.
  Choices that are only letters (A, B, C, D) are in one row on a phone, so the picture and the letters fit together.
- **Two choices could be the same graph**, found while testing that: Polynomials (*Which graph could be y = x(x − 2)(x + 2)?*: changing the sign of every zero gives the same graph, so a right answer could
  be marked wrong, about 1 time in 40) and circles in Non-linear Relationships C (two of the wrong choices). Both fixed; `same.py` looks for it.
- "Which graph does show a function?" is now "Which graph shows a function?". Result lines in Arabic and Farsi read from right to left.

## Left as it is

- Integers results saved before this, after a Retry, have a total larger than the quiz.
- On a phone some picture labels are still small, 7.3 to 9.5 px: graphs with many numbers, box plots, networks. Laptops and iPads are fine.
- After Skip, a few long Stage 5 types (tax tables, a 3D problem, a proof, two graphs) are 120 to 260 px taller than a 1366 × 768 screen; the page scrolls to the feedback.
- The new Arabic and Farsi wording in the older quizzes wants a fluent proofread.
