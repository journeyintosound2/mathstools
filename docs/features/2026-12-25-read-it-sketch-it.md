# Read It, Sketch It: Parabolas from Their Equations — Stage 5 Path teaching tool (2026-12-25)

Phase 14 of the **Linear and Non-linear Relationships** series, and the first of two MA5-NLI-P-01 tools, on the shared kit (`tools/relate/`), which gained `para.js` and `cups.js`.
Project docs: `claude/read-it-sketch-it-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-NLI-P-01** `parabolas` (Path): dot points 2 to 5 of the outcome (intercepts, axis of symmetry, vertex, graphing from features without software). Dot point 1 (compare y = kx², kx² + c, k(x − b)², k(x − b)² + c) is Chat 2's **Move the Graph**, now listed under this outcome as well, for its exponentials and hyperbolas too (`?level=med`, which opens it on y = x²).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/read-it-sketch-it.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/read-it-sketch-it.html ../../interactive-tools/stage-5/algebra/read-it-sketch-it/index.html` |
| `tools/relate/para.js` | New in the kit: parabolas, exact, in all three forms. `readP(text)` reads one typed in any form, or says what is wrong with it |
| `tools/relate/cups.js` | New in the kit: the stories. `PRODS` (two amounts that multiply), `TWINS` (the same height twice), `USES` (a rule and three questions about it). **Add a story here** |
| `interactive-tools/stage-5/algebra/read-it-sketch-it/index.html` | The built page (never edit it) |

localStorage `mmt.readItSketchIt.v1` (settings only). `?tab=1..5`, `&kind=` (the values in Settings › Questions) and `&lvl=a|b|c|d` hold for one visit. Test hook `window.__RS__`. No Firebase.

## The idea

**A parabola is two lines multiplied. Where either line is zero, so is the product. Everything else follows from symmetry.** With no nice zeros, y = ax² + bx + c is x(ax + b) + c, so it is at height c at x = 0 and again at x = −b/a: the axis is halfway, x = −b/2a. That is why the formula works when there are no x-intercepts at all.

## The tabs (keys 1 to 5)

1. **Two lines.** 20 m of fence for a garden: how wide for the most room? No formula first. Drag a corner; every place you stop leaves a dot on the area graph. The dots make a curve that is 0 at both ends and turns halfway. Then fence against a wall, a cupcake stall, a bus, an orchard (their first zero is a negative number that means something). Then two lines on the plane, multiplied height by height.
2. **Halfway.** A ball is at the same height twice: when was it highest? The axis from two matching points, from the x-intercepts, from x = −b/2a, and backwards (find b).
3. **The vertex.** One vertex, three routes, and they agree. Read a(x − h)² + k. Three equations, one from each form: what does each show without any working, and are they the same parabola?
4. **Sketch it.** Click the y-intercept, its match, the x-intercepts and the vertex; the curve goes through them. How many x-intercepts, decided from the vertex and which way it opens. Explore: make a parabola to order.
5. **Use it.** A ball, a water spout, T-shirts, a seabird, an arch. The work is deciding which part of the graph answers which question.

The last step of each is **Explore**. *On the grapher* opens the same curve beside the tool.

## Levels (on the question card, and in Settings)

| | |
|---|---|
| **Sweet** | Stories first; whole numbers, opens up, zeros on the positive side |
| **Mild** | A negative zero; opens down; stories whose first zero is before the start |
| **Medium** | The number in front of x² isn’t 1; halves |
| **Spicy** | Fractions in the brackets, x-intercepts that are surds, or none; a letter to find |

## Decisions

- **The area before the algebra** (Jeff, 25 Dec). Nobody sees y = x(10 − x) until the class has a curve made of its own dots.
- **Not taught again:** solving with the zero product, factorising and completing the square have tools of their own (all in the menu). Growing Steps does y = kx² + c. Move the Graph does the moving.
- **Numbers that move are true as printed.** While a line slides, the caption snaps to the nearest half, so its product is exact; a rounded number in Explore says “about”.
- **Two “different” options can be the same answer.** (x + 2)(x − 2) with the signs swapped has the same zeros. Options are compared by value.
- `G.numGap` in `stage.js` is new and optional: a tool that sets it below 0 has an axis number give way before a label touches it. The other tools don’t set it, and nothing changes for them.
- The T-shirt numbers, the ball and the arch are made up, and the page says so.

## Not in this tool

Circles, reading a possible equation from a graph, where a line meets a curve, and odd and even powers: Phase 15. Quizzes and worksheets: `docs/features/2026-12-25-nonlinear-path-family.md`. **A change to this tool means building those again.**
