# Does It Fit? Circles, Powers and Crossings — Stage 5 Path teaching tool, and circles in the grapher (2026-12-25)

Phase 15 of the **Linear and Non-linear Relationships** series, and the second of two MA5-NLI-P-01 tools (after Read It, Sketch It), on the shared kit (`tools/relate/`), which gained `rings.js`. With it, **the grapher reads and draws circles**.
Project docs: `claude/does-it-fit-design.md`, `claude/linear-nonlinear-series-plan.md`, `claude/grapher-design.md`.

Filed under **MA5-NLI-P-01** (Path) `circles`, `distinguish`, `polynomial-curves`. The grapher now has a row under this outcome too.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/does-it-fit.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/does-it-fit.html ../../interactive-tools/stage-5/algebra/does-it-fit/index.html` |
| `tools/relate/rings.js` | New in the kit: any curve of this outcome (line, parabola, power, hyperbola, exponential, circle), exact: `readK(text)` reads one typed in any usual form, or says what is wrong with it; writing it, its features, drawing it, and where a line meets it |
| `tools/relate/stage.js` | Two optional additions: a root written `√{21}` on the board gets its bar, and a label with `drop:true` is left out when every place it could go is taken. Nothing changes for a tool that uses neither |
| `tools/grapher/src/` | Circles, in all five files (see below), then `python3 tools/grapher/build.py` |
| `interactive-tools/stage-5/algebra/does-it-fit/index.html` | The built page (never edit it) |

localStorage `mmt.doesItFit.v1` (settings only). `?tab=1..5`, `&kind=` (the values in Settings › Questions) and `&lvl=a|b|c|d` hold for one visit. Test hook `window.__DF__`. No Firebase.

## The idea

**An equation is a test. Its graph is every point that passes, and no others.** A circle is every point at one distance from the centre; two graphs meet at the points that pass both tests. That is also how a possible equation is checked against a graph.

## The tabs (keys 1 to 5)

1. **Circles.** A phone tower reaches 5 km. Click places that are exactly 5 km away; what do they share? Pythagoras' theorem gives x² + y² = 25, and the circle is every place that fits. Then: read a circle's equation, a circle through a given point, inside or outside, twice the radius.
2. **Move it.** (x − a)² + (y − b)² = r² from the distance between two points. Read the centre and radius. Complete the square twice for x² + y² + … form. When there is no circle.
3. **Powers.** Plot y = kxⁿ by hand at −1, 0 and 1 first. Then odd or even n decides the left side. Then + c and (x − b)ⁿ.
4. **Which one?** Features from an equation; a possible equation from a graph, tested with a point.
5. **They meet.** Sketch first and say how many times, then solve. A ferry crosses a radar's edge; a line meets a parabola, a hyperbola or a circle. *Make it touch* finds the line that just touches.

The last step of each is **Explore**. *On the grapher* opens the same graphs beside the tool.

## Levels (on the question card, and in Settings)

| | |
|---|---|
| **Sweet** | Whole-number radius and positive centres; y = x³ and x⁴ up or down; a line with x² + y² = 25 or y = x² |
| **Mild** | A 10 or 13 km reach; negative centres, radius 1.5; higher powers, (x − b)ⁿ; a parabola with a middle term |
| **Medium** | “As far as the school”: ten places given by coordinates, so the radius has a square root in it; a centre and one point; k other than 1; a line that just touches; a line and a hyperbola |
| **Spicy** | A reach of 2.5, 6.5 or 7.5 km; the ends of a diameter, halves, equations with one point or none; k a fraction; a line and a circle anywhere |

## The grapher

`x² + y² = 25`, `(x − 2)² + (y + 1)² = 9` and `x² + y² − 4x + 6y − 12 = 0` are exact: there is a *Centre and radius* chip, and crossings with lines, curves and other circles. The same equation with letters makes sliders. An equation with no points says so (two squares can't add up to a negative number), and one with a single point says which. *Make this graph* has a **Circles** set. Ellipses, x = y² and shading inside a circle aren't there, and it says so. Two old faults were fixed on the way: a long equation lost its end in the list, and the page stopped when zoomed very far in.

**After a change to `tools/grapher/src/1-maths.js`** build again: the three functions tools, the three polynomial tools, `tools/functions-quiz/build.py`, `tools/polynomials-quiz/build.py`, and their four worksheets with `tools/worksheet-frame/rebuild.py`, then `build-links --page` on the worksheets. That was done with this change; the only difference in them is what is said when someone types a circle.

## Decisions

- **The places before the equation; the points before the shape; the sketch before the algebra** (Jeff, 25 Dec).
- **Not taught again:** how to complete the square (Complete the Square), how many times a parabola meets a level line (Where the Two Sides Meet), and moving graphs (Move the Graph) have tools of their own, all in the menu.
- **The discriminant is only in Explore**, as a number that goes to 0 when they touch.
- **A “possible” equation is tested, not trusted:** three points can't prove a graph, but one that doesn't fit rules it out.
- The first tab has a tower, an earthquake heard at one station and a lighthouse: each knows a distance and not a direction. **Add a story in `FAR`** in the source; the distances and places at each level are in `FARS` (changed 25 Dec: they were nearly always 10 km from Mild up).

## Not in this tool

Quizzes and worksheets have pages of their own: `docs/features/2026-12-25-nonlinear-path-family.md`. **A change to this tool means building those again.**
