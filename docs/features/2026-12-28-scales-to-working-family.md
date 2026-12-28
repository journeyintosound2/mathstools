# Equations: two student quizzes and a worksheet creator (28 December 2026)

Phase 5, first half, of the **Stage 4 Equations series** (MA4-EQU-C-01, `two-steps` and `verify`). The second half is *Stories and Formulas*, *Solving x² = c*, *Mixed*, a second worksheet creator and the gaps in the Revision Generator and the whole-topic pages. Plan: project doc `claude/equations-stage-4-plan.md`. Design: `claude/equations-family-quiz-worksheet.md`.

## The pages
- **Expressions, Equations and Checking** `online-quizzes/stage-4/algebra/solving-equations/expressions-equations-and-checking.html`, from *Is It True?* What a letter stands for, expression or equation, stories and words into algebra, putting a number in, finding a number that works, one number, every number or none, the same to both sides, make your own, mistakes.
- **Solving on the Scales** `.../solving-on-the-scales.html`, from *Keep It Level*. At Sweet and Mild the student makes the moves on the scales. From Medium the student writes each line of working.
- **Equations: Scales to Working** `worksheet-creators/stage-4/algebra/equations-scales-to-working.html`: 19 sections, A to S. R (fluency) and S (scales, bags and tiles to cut out) are off until ticked. F, K and N need Medium or Spicy.

## What Jeff decided (28 December)
- Two halves. The √ and "or" keys come with *Solving x² = c* in the second half.
- Moves on the scales at Sweet and Mild, dragging zero pairs too; lines of working from Medium.
- A maths box that can take square roots and the other signs, like the other quizzes.

## How it is built
`python3 tools/equations-quiz/build.py` (scopes `ec`, `sc`; `EQQ_ONLY` and `EQQ_NOWS=1` build less), then `python3 tools/worksheet-frame/rebuild.py . equations-scales-to-working` from the repo root (MAP `esw`), then `node tools/build-links.mjs --page` for the pages.
- `tools/quiz-frame/mathbox/`: **the shared maths box** (README there). The next families should use this one.
- `parts/p3_scales.js`: scales to work with, drawn by the tool's own engine. Drag a tile off a pan, across to the other pan, or a 1 onto a −1. The buttons do the same to both pans. A fair move writes the next line of working; an unfair one tips the scales and writes nothing.
- `parts/p2_answers.js`: `MBQ` (one maths box) and `WKQ` (lines of working). A line is right when it is true for the number that solves the equation, so any order of moves is accepted, and lines can be the other way round or not simplified yet.
- `ws/ews.js`: the worksheet's sections. `SCP` draws the scales in black ink.
- The tiles use the colours that the teacher chose in the tools on that computer.
- No calculator in these two quizzes.

## Marking, in short
- Nothing is taken off for: the answer with no working (asked for the line before it), a true line that isn't finished, a line that is true for every number, or the right answer after a slip (asked to look at that line once).
- A line that isn't true is marked wrong, with the reason if it is a common one: the number went across, only one part was divided, × for ÷.
- "Which move gets closer?" never calls a move "no closer" if it leaves fewer moves to make (÷ 3 first in 3x − 2 = 4 is awkward, but it is closer).

## Fixed with it
- **26 quiz families, 104 pages: a button you had just chosen turned pale with white words while the mouse stayed on it**, so it looked empty. It stays blue now. One rule in each `quiz.css`, and in the sources they are built from.
- *Is It True?*: "a 8 kg bag" is "an 8 kg bag".

## Checked
- About 8,000 questions with their reasons, hints and answers worked out again by separate code from the printed words: 0 wrong. The same code was given 399 wrong answers on purpose and noticed all but one, which was a move that can be argued either way; that move is no longer offered.
- Both quizzes answered through the page with a mouse, right and wrong, at every level, and on a phone screen with touch drags: every answer marked as it should be, one record saved each time, and nothing typed in it.
- 60 ways of writing the working, typed key by key (sides swapped, fractions, brackets written out or divided, lines not finished).
- About 1,300 screens at nine sizes, before and after answering. 5,280 random presses: no errors.
- The worksheet: 900 questions with their answer keys worked out again; about 2,700 cards at every level, spacing and scaffold setting, in colour and in black and white, with nothing out of place; printed to A4.
- Not tested on a real iPad, on paper or with a class.
