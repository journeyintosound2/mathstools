# Move the Graph: Transformations — Stage 5 teaching tool (2026-12-24)

Phase 2 of the **Functions** series (`claude/functions-series-plan.md`), on the shared kit (`tools/relate/`). Tool only: its quizzes and worksheets come with the family in Phase 4. Project doc: `claude/move-the-graph-design.md`.

Filed under **MA5-FNC-P-01** (Path), `domain-range` ("Find the domain and range of a function and graph functions"): y = f(x), y = f(x) + c, y = f(x − b), y = kf(x) and y = f(ax), and describing what each one does.

## The one idea

**Outside the brackets changes the height. Inside the brackets changes the input, so it goes the other way: each new point looks back to an old one.** Outside numbers are orange and their arrows go up or down. Inside numbers are blue and their arrows go across. The first graph is teal and dashed, the new one purple.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/move-the-graph.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/move-the-graph.html ../../interactive-tools/stage-5/algebra/move-the-graph/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/graphmove.js` | **New, shared: the mover for any graph** (a line, a parabola, corners, or a graph drawn by hand). The notes at the top of the file say what is in it |
| `tools/relate/rule.js`, `tools/relate/curve.js` | **New, shared**: rules, sets for a domain or a range, and any graph on the plane. They were part of One In, One Out, which now uses them from here |
| `tools/grapher/src/1-maths.js` | Also included, as `GRM`. If it changes, build this tool, One In, One Out and Which Side? again |
| `interactive-tools/stage-5/algebra/move-the-graph/index.html` | The built page (never edit it) |

localStorage `mmt.moveTheGraph.v1` (settings only). `?tab=1..5` opens a tab and `?level=sweet|mild|med|spicy` a level, for one visit. Test hook `window.__MTG__`. No Firebase.

## The tabs (keys 1 to 5)

1. **Higher**, y = f(x) + c. Drone A flies and draws its height–time graph, y = f(x). Drone B copies it from a stage 2 m high.
2. **Later**, y = f(x − b). Drone B takes off 3 seconds later. At 5 s it is where A was at 2 s: f(5 − 3) = f(2). That is why moving **right** has a **minus**.
3. **Taller**, y = kf(x). Drone B is always twice as high. On the floor, both are at 0, so points on the x-axis don't move.
4. **Faster**, y = f(ax). A video of drone A at double speed. After 3 s of watching you see second 6: f(2 × 3) = f(6). The whole flight takes **half** as long.
5. **Which move?** All four together: match four graphs to four rules; one point (4, 6) and four moves; from words to a rule. It ends with one table: add or multiply, outside or inside.

Each question goes: predict (held until the graph is drawn), watch, look at one moment, write the rule, then what stays still, the other way round, and what happens to the domain and the range.

## Levels (Settings › Level)

| Level | Tabs 1 to 4 | Tab 5 |
|---|---|---|
| **Sweet** | Two drones, small whole numbers | Match four, one of each move |
| **Mild** | A shape with four corners and no rule; left, down and halves | Match four with up and down, left and right; words to a rule |
| **Medium** | A graph with a rule: x², \|x\|, 2ˣ, √x, 6/x. What is f(x − 3)? | Halves and doubles, one point, flips in words |
| **Spicy** | The number is missing: y = f(x − b), what is b? Then work backwards on a graph you can't see | Flips, and negative numbers |
| **Mixed** (default) | All of them, starting with the drones | All of them |

**Going further** (a setting, off): y = f(−x) on Faster, and two moves at once on Which move?, with the question *does the order matter?* y = −f(x) is one of the extra questions on Taller.

## Explore

Drag the purple graph itself, or use − and +. Fly both drones. Change to corners, x², |x|, 2ˣ or √x. **Draw a graph by hand** and move that (the tool checks that it is a function first). *Give me a graph to match*: a pink graph to land on. On the grapher: f(x) on one row, y = f(x − b) on the next, and a slider for b.

**Your own** (the pencil, tabs 1 to 4): a rule or a list of corners, and a number.

## In the grapher (new with this tool)

A row such as `f(x) = x²` can now be used on any other row: `y = f(x) + 2`, `y = f(x − b)`, `y = 2f(x)`, `y = f(2x)`, `f(3)`, `(2, f(2))`, and `g(x) = f(x) + 1`. Without it, the row says "What is f? Add a row that says, such as f(x) = x²." A letter that is not f, g or h still means times: `y = k(x − 2)²`. New starting button on an empty page: **Move a graph**. When a graph like this is shared as a challenge, f is written out.

## Decisions

- The four moves are taught one at a time. Two at once is a setting, off.
- "Up 2", "left 3", "each height × 2", "each x ÷ 2" describe the moves. "Twice as tall" and "half as wide" are used with them.
- For some graphs two different moves look the same (|2x| = 2|x|, and (2x)² = 4x²). Then the tool asks *Which other move gives exactly this graph?* and says it is true for this f, not for every f. It never marks the twin wrong.
- Domain and range as inequalities, a set, or "all real x".
- The flights are made up, and the card says so.

## Wrong answers, and what each one means

+ 2 moves it across · f(x − 3) goes left · f(x + 3) goes right · × 2 adds 2 · 2f(x) is wider · f(2x) is twice as wide · f(2x) doubles the height · the graphs are closer where they are steep · points on the y-axis stay still when you multiply the height · −f(x) flips over the y-axis · b is the new number, not the change · k is the difference, not the multiplier · going forwards when the question asks for the old point · adding first, then multiplying.

## Kit changes (small)

`stage.js`: the white edge round a label is drawn first, because it was covering the f of f(x) on a phone. `steps.js`: the working is measured again when an answer brings a new line. `curve.js`: while something is dragged on a phone, the plane stays where it is. Other tools get these when they are next built.

## Not in it

Regions such as 2x + 3y > 6 are Phase 3 (Which Side?). Moving points and shapes, and symmetry, belong to the Linear series (Slide, Flip, Turn).

## Checked

On the finished version. **Every right answer worked out again another way, and every wrong option checked to be wrong**: 51,786 checks over every question in the banks with the settings on and off (each rule read back as mathematics and compared with the graph at 150 places, points moved by hand, domains and ranges by sampling, every sum in the words worked out), and 10,530 more on 110 questions typed into *Your own*. 0 wrong. The grapher's own tests: 74,669 checks, about 19,000 of them new, 0 wrong.
Labels on each other, off the board, under a card, or text that doesn't fit: every step of every question, 1,624 pictures at each of 1366×768, 1024×768, 1280×720, 1920×1080, 820×1180 and 390×844; scenes part-way through a movement at all but 1280×720, for one question in three or four; large text at 1366, 1024 and 390. Explore played with a real mouse at 1366, 1024, 820 and 390: thousands of random drags, buttons and hand-drawn graphs, with the rule, the domain and range and the match worked out again each time.
Played with the movement on: 60 frames a second in the browser used for the tests. **Not tried on a real iPad, phone or whiteboard**, so dragging a graph and drawing one with a finger or a pen are the things to try first.
