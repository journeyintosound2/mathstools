# The Square Draws the Parabola (2026-12-31)

Growing Steps (Stage 5, MA5-NLI-C-01 and C-02) and Two Ways Back (Stage 4, MA4-EQU-C-01). Jeff's idea (31 Dec): take the square from Two Ways Back, which stands on the number line
from 0 to x, and as x is dragged let a dot trace its area, on axes that scale themselves, so that students see that the parabola is the areas of squares.
A change to two tools, not a new one: Growing Steps already asked "what does the area of a growing square do?", but its **Both ways** tab started from points in a table.
Project docs: `claude/growing-steps-design.md`, `claude/two-ways-back-design.md`.

## Growing Steps › Both ways (`?tab=2`), y = x²

| Step | What happens |
|---|---|
| `sqr` | **Hands on.** A square stands on the number line, from 0 to x. Drag x, either side of 0. The card says the side and the area |
| `neg` | x = −2. What is x²? (the square is there to look at, on the left of 0) |
| `corn` | *Predict first:* drag x from one side to the other. What will the top corner of the square draw? A curve, a V, or a line |
| `vee` | It draws a **V**. The corner is as high as the **side** is long, not as high as the area. This is the wrong answer worth having, so it is shown, not only marked |
| `area` | **Hands on.** A second picture, lined up above the square: a dot as high as the **area**. Drag x and it traces the curve. The axes go from ±4 to ±6 to ±10, and only when the hand lets go at the edge (a graph must not change under a hand). *Slide it along* does it without dragging; *Zoom out*, *Zoom in* |
| `bord` | From side 3 to side 4: the side grows by 1, the area by 7 (3 + 3 + 1, coloured) |
| `half` | Side ½. Is the area more or less than ½? A quarter, so between 0 and 1 the curve is **under** the V, and it is flat at 0 (Settings: *The extra questions*) |
| `left` … | Call the area y. Fold it over, then the axis, the zoom on the vertex, the steps and the features, as before |

- Only y = x² has this start. y = −x² and y = kx² on this tab keep the older steps (points in a table).
- **`fold:true` on a question asks for the older, shorter start for y = x² as well.** The Parabolas quiz and worksheet use it (`GBOTH` in `tools/nonlinear-quiz/parts/q_pb.js`), because their model
  begins at the points. So the quizzes and worksheets look the same as before. Their built pages were **not** built again: tested with the new source (120 questions, no errors), and the next `tools/nonlinear-quiz/build.py` will bring it in.
- Two pictures, one x: the graph of the area is drawn exactly above the number line, so the dot is always over the corner of the square. The two scales up are different, and the graph says so in its numbers.
- `boxQ` keeps the layout still while a hand is on it; `.vFix` keeps the side card's height (one more line of words on a phone moved the picture under the finger).
- The numbers shown while it moves are rounded first and then squared, so every line on the card is true as printed.

## Growing Steps › Stretch and flip (`?tab=3`), k = 2, 3, ½ and ¼

A new hands-on step, `sqs`, between the prediction and the stretch: **2x² is two squares.** They stand one on top of the other at x, the column under the dot is cut into two equal parts, y = x² is there as a dashed curve,
and dragging x traces y = 2x². For ½ and ¼ it is part of one square. Then the older step stretches the curve. Not for a negative k: an area can't be less than 0, so the flip stays a flip.

## Two Ways Back › Explore

On *Why two?* and *Share first*, a line leads on to Growing Steps ("Stage 5: the area of this square draws a curve", "the graph of two squares"), and Growing Steps leads back. The two are in each other's Explore more menu (Two Variables gave up its place in Growing Steps' list).

## The teaching orders (Jeff's rule, the same day)

"Make sure to adjust the teaching order document accordingly for all changes we make to tools in this project." It is now a standing rule in `CLAUDE.md` (Resource family standard, 4) and `tools/teaching-orders/README.md`.
- **Non-linear Relationships A:** step 2 is now *A square goes from 0 to x. What does its area draw?* ("The side draws a V. The area draws a curve."), with new words in *Why this order?*, *Before the screen* and *Support and extend*.
- **Non-linear Relationships B:** step 1 is *What does the 2 do in y = 2x²?* ("It's two squares, so every height doubles.").
- **Stage 4 Equations** (`is-it-true/teaching-order.html`): *To finish* says where the square from x² = c goes next.

## Tested
Label and overlap audit of every step, answer and random place at seven screen and text sizes: 4,494 checks, 0 problems. Real mouse drags at 1366 × 768 and touch drags at 390 × 844. The links from Two Ways Back at four sizes.
Test hook `window.__GST__`. Source `tools/tool-shell/src/growing-steps.html`; nothing in `tools/relate/` changed.

## The Parabolas quiz asks about it (later the same day; Jeff's yes, 12:04 pm)

Five new kinds of question in `tools/nonlinear-quiz/parts/q_pb.js`; run `python3 tools/nonlinear-quiz/build.py`. The quiz is still 10 questions a level; where two older kinds asked much the same thing, a paper now takes one of them.

| Kind | Level | What it asks |
|---|---|---|
| `pb-side` | Sweet | A square stands from 0 to −3. How long is its side, and what is its area? (A side of −3, or an area of −9, gets its own reply.) |
| `pb-draw` | Sweet, Mild | Slide x from −4 to 4. What does the corner draw, and what does the dot as high as the area draw? Four small drawings to choose from |
| `pb-half` | Mild, Medium | A side less than 1: its area, and which graph is higher there |
| `pb-two` | Mild, Medium | Which picture has an area of 2x²? Of (2x)²? |
| `pb-less` | Medium | For which values of x is x² less than x? |

- The board beside a question is Growing Steps' own square. It stands still where the question put it (`live` on an item), and the dot and the curve come only after the answer is checked.
- A step that is left out of a model now keeps its place between its neighbours, so "is this before step …?" is still answered rightly (`c7_model.js` patch in `build.py`).
- `tools/data-quiz/quiz-extra.css`: one rule, a space that was missing after bold words in the line under the board.
- The Non-linear A teaching order's *What can move* says that the quiz's Sweet level starts with its steps 1 and 2.
- The two worksheet cores built from the same sources are unchanged. The worksheet creator has no questions on this yet.
- Checked: 3,363 play checks of the five quizzes, 0 wrong; 4,593 questions worked out again in Python, 0 wrong; 1,920 screens at six sizes, 0 faults.
