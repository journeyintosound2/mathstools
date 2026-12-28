# Equations: Stories and Formulas, Solving x² = c, Mixed, and a second worksheet creator (28 December 2026)

Phase 5, second half, of the **Stage 4 Equations series**. With it, **MA4-EQU-C-01 is complete**: four tools, five quizzes, two worksheet creators, the Revision Generator bank and the whole-topic pages. First half: `2026-12-28-scales-to-working-family.md`. Plan: project doc `claude/equations-stage-4-plan.md`. Design: `claude/equations-family-quiz-worksheet.md`.

## The pages
- **Stories and Formulas** `online-quizzes/stage-4/algebra/solving-equations/stories-and-formulas.html`, from *What's the Equation?* What x stands for, bar models, which equation fits, write it and solve it, answer the question that was asked, numbers into a formula, does the answer fit the story, make your own, mistakes.
- **Solving x² = c** `.../solving-x-squared-equals-c.html`, from *Two Ways Back*. Squares on the number line, two answers, one or none, closing in on a root, exact and rounded answers, ax² = c, squares in formulas (A = s², A = πr², S = 6s², c² = a² + b²), mistakes.
- **Equations: Mixed** `.../equations-mixed.html`: always three on what an equation says, three on solving, two on stories and formulas, two on x² = c.
- **Equations: Stories, Formulas and Squares** `worksheet-creators/stage-4/algebra/stories-formulas-and-squares.html`: 19 sections, A to S. R (quick ones) and S (cards to cut out and match: story, bar, equation, answer) are off until ticked. M (exact and rounded) needs Medium or Spicy.

## What Jeff decided (28 December, "yes to all")
- Mixed is 3, 3, 2, 2.
- For x² = 10, decimals are to two places with ≈ in front, and the MMT calculator is there from Medium.
- Bar models are chosen at Sweet and Mild and built by dragging from Medium.
- ±√10 is accepted; the answer is still shown as x = √10 or x = −√10.

## How it is built
`python3 tools/equations-quiz/build.py` (scopes `ec`, `sc`, `sf`, `sq`, `mix`), then `python3 tools/worksheet-frame/rebuild.py . stories-formulas-and-squares` from the repo root (MAP `sfs`), then `node tools/build-links.mjs --page` for the pages.
- `parts/p4_bars.js`: a bar model to build. Drag a box to a row, or click it and then the row.
- `parts/p5_roots.js`: reads and writes answers with √, ± and "or", and gives a reason for the common wrong ones (half of c, one answer only, √ of a negative, a decimal called exact).
- `tools/quiz-frame/mathbox/`: typing "or", "and" or a comma now gives " or "; words about keyboard keys are hidden on a touch screen.
- `ws/sws.js`: the second worksheet's sections.

## The gaps, filled
- **Revision Generator bank `equations`, 28 types (23 before):** what x stands for, which equation fits a story, solve and say what the answer means, how many solutions x² = c has, and formulas that lead to x² = c. Bar models can have the number beside every x.
- **Whole-topic quiz `equations.html`, four new types at Expected:** substitute into a formula and solve, how many solutions, exact answers, decimal answers. Stories are in *Representing equations* too. English, Farsi and Arabic (the new Farsi and Arabic were written by Claude and need a reader).
- **Whole-topic worksheet:** the new bank types.

## Fixed with it
- *What's the Equation?*: "Let x be… what?" could offer "Lollies" for a story about stickers. A formula such as 45 = l × 4.5 was written 45 = 9l/2; the number in front of the letter is a whole number now. "1 muffins have no box".
- The digit keys of the maths box had small circles on them on a touch screen (first half's quizzes).
- Whole-topic quiz: in English, "A rectangle is 14 cm long and x cm wide" was broken over five lines.
- Revision Generator and whole-topic worksheets: in "5x + 5 = 55", the part after the + was in another font (`question-renderer.js`).

## Checked
- About 7,000 questions and their reasons worked out again by separate code from the printed words: 0 wrong. Then the word list was read, which found faults the code had passed (212.5 students on a trip).
- Both new quizzes and Mixed answered through the page, right and wrong, at every level, by mouse and by touch on a phone screen: every answer marked as it should be, one record each time, nothing typed in it.
- About 70 odd ways of typing an answer (√(10), +-√10, 3.16 or -3.16, no x =).
- Mixed made 240 times: always 3, 3, 2, 2, and no kind of question twice.
- The worksheet: 650 questions with their answer keys worked out again; 3,400 cards at every level and spacing with nothing out of place; printed to A4.
- The Revision Generator bank's own test (every type, thousands each) and the whole bank test for multiple choice; the whole-topic quiz's questions worked out again in three languages.
- Not tested on a real iPad, on paper or with a class.
