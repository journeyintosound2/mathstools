# Cross, Touch, Bend: Graphs of Polynomials — Stage 5 teaching tool (2026-12-25)

Phase 3 of the **Polynomials** series (`claude/polynomials-series-plan.md`), on the shared kit (`tools/relate/`). The third and last tool: the quizzes and worksheets come in Phase 4. Project doc: `claude/cross-touch-bend-design.md`. The grapher learned `P(x)` at the same time (below).

Filed under **MA5-POL-P-01** (Path), `graph` ("Graph polynomials"): NESA's dot points 13 to 18. Zeroes and roots; single, double and triple zeroes; the leading term and the ends; sketching from factored form; −P(x), P(−x), P(x) + c and kP(x).

## The one idea

**The factors tell you where the graph is before you draw it.** Each factor is 0 at one number, and changes sign there. So the zeroes cut the number line into parts, and in each part the signs multiply to say whether the graph is above or below the axis. Shade those parts, and there is only one way through. Then: a single zero crosses, a double zero touches, a triple zero bends, and a long way out only the leading term matters.

Colours: blue is above the axis, orange is below, green is what the question says is right, purple is what the class chose or can drag.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/cross-touch-bend.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/cross-touch-bend.html ../../interactive-tools/stage-5/algebra/cross-touch-bend/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/polygraph.js` | **New.** Polynomials in factored form, `{ k, Z:[[a, m, s], …], q }`: their coefficients, zeroes with how many times each, signs, ends, turning points; how they are written; the graph, the rows of signs, the shading, and the small pictures to choose from |
| `tools/relate/poly.js`, `polypic.js` | Small changes. A choice can hold a picture. `ringS` in `polypic.js` is now **`ringB`**, because `plane.js` has a `ringS` too |
| `interactive-tools/stage-5/algebra/cross-touch-bend/index.html` | The built page (never edit it) |

localStorage `mmt.crossTouchBend.v1` (settings only). `?tab=1..5` opens a tab and `?level=sweet|mild|med|spicy` a level, for one visit. Test hook `window.__CTB__`. No Firebase.

**After a change to `tools/grapher/src/1-maths.js`: build the three polynomial tools, the three functions tools, then `python3 tools/functions-quiz/build.py` and the two functions worksheets.** After a change to `polygraph.js`: this tool only.

## The tabs (keys 1 to 5)

1. **From the factors.** Which x makes x − 3 equal to 0? Every zero. The function has *zeroes*, the equation P(x) = 0 has *roots*. Then a row of signs for each factor, multiplied down into a row for P(x), and the plane is shaded where the graph must be. P(0). Draw it.
2. **One, two, three.** Two zeroes slide together: the part between them closes up, and a graph that crossed twice now touches. A third slides in and it bends. Zoom in to see why (close to 1, (x + 2)(x − 1)² looks like 3(x − 1)²). Medium: say what happens at each zero. Spicy: from a graph to its equation, with k found from the y-intercept.
3. **Both ends.** How big is each term at x = 1, and at x = 100? Zoom out until only the leading term can be seen. Odd degree: the ends go opposite ways. Even: the same way. Medium and Spicy: the leading term straight from the factors, and working backwards from the ends. Must an odd degree have a zero?
4. **Sketch it.** The class clicks the zeroes on the axis, chooses *crosses*, *touches* or *bends* at each, and chooses the ends. **Their graph is drawn from what they chose, right or wrong**, and if their choices can't go together the tool says why ("It starts below the axis on the left. It crosses at −2. So it has to finish above it, but your right-hand end goes down."). Then P(x) is drawn over it and each choice is checked.
5. **Which zeroes move?** Predict before each one. −P(x) and kP(x): none. P(−x): every zero changes sign. P(x) + c: all of them can move, and some can disappear. Medium and Spicy: −P(−x), and a value of c that leaves exactly two zeroes.

## Settings

Level (Sweet, Mild, Medium, Spicy, Mixed) · **The extra questions** (on): zeroes or roots, why it changes sides, does an odd degree always have a zero, and the like.

## Explore

1: drag a zero along the axis; add one, take one away, put − in front. 2: drag two or three zeroes together. 3: change the degree and the leading coefficient; zoom out. 4: any sketch, with an equation for it. 5: any of the moves, with its number. Each has challenges (*Use at least two zeroes, and never go above the axis*; *degree 3 and exactly two zeroes*). **On the grapher** opens the same graph there. **Your own** (the pencil, every tab): a polynomial in factored form or not, up to degree 6.

## The grapher

- **`P(x) = x³ − 4x`** works like f, g and h, and so does any capital letter but X and Y. `P(3)` is a value when P is a function, and `P(2, 3)` is still a point.
- **Kinds of zero**, on any polynomial: single, double or triple, with *crosses*, *touches* or *bends*. **Off until it is ticked**, so that it doesn't answer a question a class is working on. It is worked out exactly from the coefficients, not read from the picture.
- **Compare with −P(x), P(−x), P(x) + c, kP(x)**: adds the row, with a slider for c or k.
- Listed under MA5-POL-P-01. Source `tools/grapher/src/` (`1-maths.js` to `4-panel.js`, `style.css`); its test has a new section (about 154,000 checks, 0 wrong).

## Decisions (Jeff, 25 Dec)

- Students **choose** the features of a sketch; they don't draw freehand. A line drawn with a finger can't be marked fairly, and the choices are the mathematics.
- Kinds of zero in the grapher is off until ticked.
- All the moves of P(x) are in one tab, asking the same question each time.
- NESA's spelling, *zeroes*, and *factored form*. *Zeroes* for P(x), *roots* for P(x) = 0.
- A triple zero does cross. Choosing *crosses* there is told so: "It does cross, but x − 1 is there three times. So it flattens on the way through."
- The plane never hugs the zeroes before they are found, and the numbers of the moved graph wait for the vote.

## Tested

The words of every step of the 80 questions, each played twice, and 55 typed ones, read off the page and worked out again with a computer algebra system: zeroes, how many times each, signs, ends, P(0), each graph's points and every wrong answer (over 43,000 checks, 0 wrong). Explore and the sketch played at random with a mouse, keys and real touch events at six sizes (over 24,000 checks). Every step at six sizes, and at three text sizes, for labels that touch, words that don't fit and sideways scroll. The other polynomial tools, the functions tools and their quizzes were built again and tested again. Not tried on a real iPad, phone or whiteboard.
