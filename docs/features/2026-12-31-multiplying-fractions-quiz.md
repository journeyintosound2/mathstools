# Multiplying Fractions: The Area Model — student quiz (2026-12-31)

The last missing piece of an older family: the teaching tool and the worksheet creator were made in August 2026. Stage 4, MA4-FRC-C-01.

- Page: `online-quizzes/stage-4/number/multiplying-fractions.html`, with `multiplying-fractions-quiz/quiz.js` and `quiz.css`. Results: `multiplying-fractions` (registry `multiplying-fractions-quiz`).
- Built by `python3 tools/multiplying-fractions-quiz/build.py`, then `node tools/build-links.mjs --page online-quizzes/stage-4/number/multiplying-fractions.html`.

## One idea
A fraction times a fraction is **a part of a part of one whole**. The square is the whole; it is cut both ways, and the dark part is counted out of **all** the pieces.
The *Multiply and Divide* quiz (from How Many Fit?) covers mixed numbers, decimals, dividing and estimating. This one stays with two fractions and asks why the tops and the bottoms are multiplied.

| | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| Make it | shade 1/2 **of the blue part** (any pieces) · shade a square that is cut already | cut the rows and shade them | cut and shade a blank square | any square with the answer 1/6 |
| One piece of the whole | only the blue column is cut, so the pieces aren't equal | the same, with more shaded | | a piece of a piece of a piece |
| Read it, say it | which picture, which words | write the multiplication | one part, three names: fraction, decimal, percentage | |
| Work it out | count all, count dark, name it | think of the square | in simplest form · beside adding the same two fractions | two fractions with this answer |
| Short ways | | 3/4 of 4/5 needs no new cuts | do you have to cut again? | 7/8 of 8/9, 6/7 of that, 5/6 of that |
| Of what? | a story | 2/3 of what? | a part of what is left | what is left at the end · what part of the blue part? |
| Size, order, form | less than you started with · the square turned over | greatest and least · bigger parts | who eats more? · bigger parts · missing numbers | greatest, with one number more than 1 · which make 1/4? · always, sometimes, never |
| What went wrong? | unequal pieces, adding, "it gets bigger" | only the blue pieces counted, the bottom left alone | "make the bottoms the same first" | a part of what is left, taken as a part of the whole |

## Decisions
- **The words are the square's:** columns, rows, pieces, blue, dark. "Simplest form" is **bigger parts**: the same pieces moved together, as in the tool. Never "cancel".
- **Only c/d is blue** (`nb`) in the questions about "the blue part" and in the stories. In the others the rows are blue right across too, as in the tool, and what is blue both ways is dark. A question must not say "the blue pieces" beside the second kind of picture.
- **No calculator.** It would do the whole job, and the numbers are small.
- No boxes for the working (Jeff's decision for the worksheet, August): only the answer has a top and a bottom to fill in.

## Answers that are made (`parts/m2_make.js`)
- **Cut and shade:** columns, rows and how many are blue, with − and + buttons, by dragging on the square, or with the arrow keys. 2/3 of 3/4 is right either way round and with more cuts (4/6 of 6/8). The right amount from other fractions gets a free nudge.
- **Shade some pieces:** any pieces of the blue part, as long as there are enough. Half of the whole square, in place of half of the blue part, gets its own message.

## The model (`parts/m1_square.js`)
Drawn here, in the tool's steps, words and colours, because the tool is an older page with its own drawing code. How small pieces go into bigger parts (`blockSplit`, `targetCell`, `sourceCell`) is cut from the tool's source, and the build stops if that has moved. A step is a list of amounts from 0 to 1 (`P0M`), so any picture can turn into the next one.
Where it would give the answer it is another one of the same kind, and this question's own comes after checking. Beside the question at Sweet and Mild, on request at Medium (recorded), only after checking at Spicy.

## Where the rest comes from
The card, the marking and the page are the linear family's, with the fractions family's changes (`PATCH` in `tools/fractions-quiz/build.py`) and its fraction boxes. `PATCH2` in `build.py` lists the few lines of our own. **After a change to `tools/fractions-quiz/` or `tools/see-it-quiz/parts/e_vp.js` (`mkEng`), build this one again too.**
