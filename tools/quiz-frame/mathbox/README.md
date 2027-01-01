# The maths box

An answer box that shows maths as it is written: stacked fractions, square roots, powers, brackets, `±`, `π`, and "or" between two answers. Made for the Stage 4 equations quizzes (28 December 2026) so that every later quiz can use one box.

`mathbox.js` and `mathbox.css` are read by a quiz's `build.py` and put inside its own bundle. No page loads them, so there is no `?v=` to change: change the box, then run the build of each family that uses it (`tools/equations-quiz/build.py`).

## Use
```js
MMT_MATHBOX.html({ al:"Your equation", cls:"big", lock:false }, 0)     // the box, for the page. al: what a screen reader says
MMT_MATHBOX.keys(["x", "(", ")", "/", "+", "−", "="], { back:false })  // the keys under it. Also "√" "^" "²" "×" "π" "±" " or "
MMT_MATHBOX.wire(card)                                                // the keys work on whichever box is in use
MMT_MATHBOX(input, { row, letters:"x", root, pow, or, also, frac, noEq, change, enter, eq, gone, leave, bad })
```
- `letters`: the letters that can be typed. Any other letter goes to `bad(c)`, which says why.
- `root:true` allows `√` (the `r` key too, if `r` isn't one of the letters); `pow:true` allows `^`; `or:true` allows "or" (its key, typing "or" or "and", or a comma); `noEq:true` stops `=`.
- `change(row, text)`: after every change. `row` is the tree (keep it to draw the box again: `row:`). `text` is plain, for a reader: `3x+2=14`, `(x+3)/2`, `√(10)`.
- `enter()`, `eq()` (= was typed), `gone()` (Backspace in an empty box) and `leave("ArrowRight")` let a page move between boxes.
- `MMT_MATHBOX.row(text)`, `.text(row)`, `.view(row)`: from text to a tree, back again, and to HTML with no box.

## What it does for the student
- `/` takes what is just before it: `3x/2` puts all of `3x` on top, and `2 1/2` with a space is a mixed number. → comes out of a fraction, a root or a power. A `+`, `−` or `=` typed in a denominator, a root or a power comes out by itself. So does a letter after a number in a denominator (`5/3x` is five thirds of x), unless the box is made with `low:true`: then the letter stays underneath (`5/3x` is 5 over 3x).
- `*` and `x`: `*` is ×. A letter next to a number means times.
- On a tablet or a phone the tablet's own keyboard stays away (`inputmode="none"`). The keys are there with digits on the left, seven to a row.
- Click or tap to put the caret anywhere. The arrow keys go through fractions and roots.

## Rules
- The box only reads and shows. Whether an answer is right is up to the quiz (`readX`, `readQ` in `tools/equations-quiz/parts/p1_base.js`).
- **What is typed is never saved.** Keep it in the page.
- An empty place reads as `☐`. A quiz should ask for it, not mark it wrong.
