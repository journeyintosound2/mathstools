# One In, One Out: Functions, Domain and Range — Stage 5 teaching tool (2026-12-24)

Phase 1 of the **Functions** series (`claude/functions-series-plan.md`), on the shared kit (`tools/relate/`). Tool only: its quizzes and worksheets come with the family in Phase 4. Project doc: `claude/one-in-one-out-design.md`.

Filed under **MA5-FNC-P-01** (Path): `relations-functions` (the tool) and `domain-range` (`?tab=4`, "Shadows: Domain and Range").

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/one-in-one-out.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/one-in-one-out.html ../../interactive-tools/stage-5/algebra/one-in-one-out/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/` | The kit: `util`, `bits`, `stage`, `graph`, `plane`, `bars`, `steps`, and since Move the Graph (24 Dec) `rule` and `curve`, which began here |
| `tools/grapher/src/1-maths.js` | **Also included**, in its own script block, as `GRM`: it reads every rule in the tool ("√(x − 2)", "12/x", "2^x"). If the grapher's maths changes, build this tool again |
| `interactive-tools/stage-5/algebra/one-in-one-out/index.html` | The built page (never edit it) |

localStorage `mmt.oneInOneOut.v1` (settings only). `?tab=1..5` and `&kind=` open a tab, or one kind of question, for one visit. Test hook `window.__OIOO__`. No Firebase.

## The tabs (keys 1 to 5)

1. **Two sets.** Press A2 twice on two vending machines. One always gives the same snack; the other doesn't. *Which would you use?* Then the machines are drawn as arrows, and a function is a relation that gives each input **exactly one** output. A1 and A4 both give chips: still a function. Turn the arrows round: not a function any more. Also people and things (birth months, sports, pets, words, prices) and numbers from ordered pairs, which become points on a plane. **Explore**: drag from one set to the other to draw an arrow, click one to rub it out, four challenges.
2. **One line up.** Predict; how many points have x = 3?; slide the vertical line across; the test, and why it works. Lines, parabolas, a cubic, |x|, y = 3, half a circle, a hyperbola, √x; a circle, x = y², x = |y|, a curve that turns back, x = 2; points; steps with open and filled ends. Extra questions: a level line that meets the graph twice (fine), a line that meets nothing (not an input), which part of a circle to keep. **Explore**: drag the line, or **draw a graph by hand**: is your initial a function? The tool puts the line where it fails.
3. **f(x).** A machine called f. What does f(3) mean (not f × 3); put it in; a negative input, with brackets; every input as a point, so the graph is y = f(x); where f(3) is on the graph; work backwards. Also from a table (f(0) + f(1) is not f(1)) and from a graph. **f(x + 1) is a setting, off by default.**
4. **Shadows.** Light goes straight up and down onto the x-axis: that shadow is the **domain** (blue). Light goes straight across onto the y-axis: the **range** (orange). Pieces of graphs with open and filled ends, points, graphs that go on for ever, graphs where some numbers don't work. **Explore**: drag the ends along the graph, click one to open it or fill it in, drag it off the side to let the graph go on, match a range.
5. **In context.** Tickets (points, not joined), a garden with 20 m of fence, a ball, a battery, hiring a bike (steps). What does C(4) = 48 mean; what can go in; the graph stops where the story stops; what can come out; work backwards; h(5) = −25 means nothing, because 5 is outside the domain.

**Your own** (the pencil) on tabs 1 to 4: pairs; points or a rule; a rule and a number to put in; a piece of a graph, with its ends. It says why if it can't use one.
**Settings**: the questions for each tab, Predict first (tab 2), The extra questions, Going further: f(x + 1).

## Decisions

- Domain and range are written as inequalities, sets or "all real x", **never interval notation**.
- An input with no arrow means it is **not** a function from that set (Sam has no pet), with "take Sam out of the first set" as a fix. On a graph, an x with no point is simply not an input, and that leads into the domain.
- Input blue, output orange, the graph teal, a conflict pink, right green.
- All people, prices and stories are made up, and the cards say so where it matters. The ball uses h(t) = 20t − 5t² ("about").

## Wrong answers, and what each one means

Two inputs can't share an output · an output that isn't used breaks it · each input needs *at least* one output · f(3) is f times 3 · 3 is what comes out · (−2)² is −4 · f(0) + f(1) is f(1) · f(x + 1) is f(x) + 1 · a level line that meets the graph twice breaks the test · an open circle counts · the range is the heights of the two ends · the domain is what you can see on the screen · ≤ and < swapped · domain and range swapped · points on a graph are always joined · the rule works for any number, whatever the story says.

## Useful parts

`exB(tree, size)` (now in `tools/relate/rule.js`) draws a rule as real maths on the board (stacked fractions, roots, indices), with the number in place of x. `shadS` draws a shadow; `drCut` works out the domain and range of any piece of a graph, including across a gap ("y ≤ −3 or y ≥ 2"). `wallsOf`, `crossD` and `firstBad` read a hand-drawn graph.

## Not in it

y = f(x) + c, f(x − b), kf(x) and f(ax) are Phase 2 (Move the Graph). Regions such as 2x + 3y > 6 are Phase 3 (Which Side?).

## Checked

On the finished version. **Every right answer worked out again another way, and every wrong option checked to be wrong**: 33,663 checks over every question in the banks and 500 random relations (arrows counted from the pairs, rules worked out by a separate reader, equations solved by scanning, domains and ranges by sampling each graph), and 5,589 more on 117 questions typed into *Your own*. 0 wrong.
Labels on each other, off the board, under a card, or text that doesn't fit: about 900 pictures at each of 1366×768, 1024×768, 1920×1080, 1280×720, 820×1180 and 390×844, with scenes part-way through a movement at four of the sizes, and large text at 1366 and 1024. Explore played with a real mouse at 1366, 1024, 820 and 390: thousands of random drags and clicks, with the card's verdict, domain and range worked out again each time; thirteen letters drawn by hand.
Played with the movement on: 60 frames a second in the browser used for the tests. **Not tried on a real iPad, phone or whiteboard**, so drawing by hand with a finger or a pen is the thing to try first.
