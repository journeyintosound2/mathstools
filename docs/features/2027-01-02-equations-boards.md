# The equations boards (2 January 2027)

Phase 2 of `claude/explore-and-questions-plan.md`. Jeff, 2 January: explore a double number line, starting with an equation like x + 5 = 7 and moving a slider to see x + 6 = 8; and drop items on either side of the scales, and see if they balance. Later the same day: **the opening page of every interactive has to be something for the teacher to explore with the class, and the multiple-choice sequence goes under Questions.**

MA4-EQU-C-01 is the first outcome where every tool opens on a board. All are on the kit in `tools/board/`.

| Tool | Tabs | Picture |
|---|---|---|
| One-Step Equations | **Slide it** (new, first) · One jump · Equal jumps · Equal parts · Which move? | `slideline.js`, `eqline.js` |
| Multi-Step Equations | **Slide it** (new, first) · Two steps · Brackets · Both sides · More steps | the same |
| Is It True? | Drop it · Change n · Make it true | `balance.js`, `tiles.js` |
| Keep It Level | Drop it · Share it · Both sides · Take-aways | the same |
| What's the Equation? | Build it · Take some off · Same amount · Change the story | `storybar.js` |
| Two Ways Back | Stretch it · In between · Some squares · How many? | its own `tool.js` |

## What each one does
- **Slide it.** What is above the line and the number below it are two names for one place. One handle moves both, by 1s or by x's. Every stop is a true equation, so the question is which stop is worth stopping at. The jump is drawn above and below the line with the same words on it (− 5 and − 5). A flag can be put up where the class thinks x is, and the line says so if it's wrong. At Medium and Spicy the number below is covered.
- **The scales.** Bags, 1s and −1s on a shelf, and two pans. The scales tip as a piece is lifted, by what is really there. Nobody is told what is in a bag: it's found, and then opened. A 1 taken off one pan only, or moved across, tips it, and the line under the sentence says why. Every time it comes level, a line of working is written with what was done to both pans. *Share it* puts both pans into equal piles, and says so if they won't share.
- **Change n** (Is It True?): the pans stay as they are and every bag changes. Some sentences are true once, some never, some always.
- **Build it.** Pieces as long as what they're worth. The equation is read from the bars: a pattern that repeats is a bracket. If the bars don't fit the story, they say what they do mean ("3 tickets, $6 once"). Then x is stretched until the rows are the same length. In *Change the story* the words follow the bars.
- **The square.** x is a place on the line, so the square can stand on either side of 0. *In between* narrows a gap and zooms in by tens. *How many?* has a dot for every square, and a line for the area we want.

## For whoever changes these next
- The stepped tools are the `questions.html` beside each board. Their sources are `tools/tool-shell/src/is-it-true-questions.html`, `keep-it-level-questions.html`, `whats-the-equation-questions.html` and `two-ways-back-questions.html`. `tools/equations-quiz/engines.py` cuts its quizzes from those now.
- `keep-it-level/?eq=3x + 6 = 24` (from a quiz or a worksheet) goes on to `questions.html`, which can show any equation.
- Tab numbers went up by one on the two line tools. The two Stage 5 orders that opened tab 4 now open tab 5.
- `board.js`: letters that stand for numbers are italic (`itH` in words, `itS` in the picture), on all 18 boards. A tab can name its own table (`keep.title`). A page can have a story across the top (`"story":1` and `T.story`).
- `page.json`: `"tiles":1` puts the two tile colours in Settings. The choice is the same one that the other tools use.
- The teaching order (`is-it-true/teaching-order.html`) and the One-Step lesson plan now start each step on the board.

## Checked
Every thing to try was done by dragging, with a mouse and with touch, at four sizes. Then each tool was used at random at nine sizes, and the picture was measured again and compared with its own sentence: pieces on a pan weighed, bars measured, squares and dots measured, every line of working put back. Largest text as well. The tests are `kl`, `itb`, `web`, `twb`, `eq1` and `eqm` in `tools/board/tests/`.

Not tried on a real iPad or with a class.
