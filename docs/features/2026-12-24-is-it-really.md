# Is It Really? Shapes on the Plane — Stage 5 Path teaching tool (2026-12-24)

Phase 11 of the **Linear and Non-linear Relationships** series, and the second of the three MA5-LIN-P-01 tools, on the shared kit (`tools/relate/`), which gained `shapes.js`.
Project docs: `claude/is-it-really-design.md`, `claude/linear-path-plan.md`.

Filed under **MA5-LIN-P-01** `coordinate-problems` (Path): “Solve problems including those involving geometrical figures by applying coordinate geometry formulas”. It uses the outcome’s midpoint, gradient and distance formulas and its perpendicular test.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/is-it-really.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/is-it-really.html ../../interactive-tools/stage-5/algebra/is-it-really/index.html` |
| `tools/relate/shapes.js` | New in the kit: quadrilaterals and triangles from their corners. `trueNames` what a shape is; `factsOf(z, E)` what a set of measurements says; `infer(z, E)` **what those facts prove and rule out, with the reason**; `fewest(z, goal, E)` the least that would do |
| `interactive-tools/stage-5/algebra/is-it-really/index.html` | The built page (never edit it) |

localStorage `mmt.isItReally.v1` (settings only). `?tab=1..5` (6 shows Going further for that visit), `&kind=` (the values in Settings › Questions) and `&lvl=a|b|c|d` hold for one visit. Test hook `window.__IIR__`. No Firebase.

## The idea

A picture can only make you wonder. The formulas decide. **What would you check, and is that enough?** The first question looks like a rectangle, and it isn’t: its angles are about 88° and 92°.

## The tabs (keys 1 to 5)

1. **What is it?** *It looks like a rectangle. Is it really?* Decide by eye, then choose the evidence: a tool (gradient, length, midpoint), then a side or a diagonal on the board. The working is written as each one is chosen, and the panel says what two of them say together (AB ∥ DC, ∠B ≠ 90°). “Is that enough?” is judged by the facts the class has, and says what is still missing. Then a conclusion with a reason that is enough, what it is instead, and **the least that would have done**. Also: triangles, *the most special name you can prove*, and *find k* for a right angle.
2. **Is it enough?** *Four plans.* Which plan proves it with the least work? A plan that isn’t enough is broken on the board: the shape leans, stretches, slides or turns while everything that was measured stays true. When two plans tie, both are right. *Clues*: two facts about ABCD; click every place D could be; is it enough?
3. **Missing corner.** Three corners of a parallelogram: the fourth can be in three places. Then ABCD in order, by steps and by midpoints. Two corners of a square: three squares.
4. **In line?** Four pieces make a triangle, and then the same four pieces make it with a hole. The two slopes are 2/5 and 3/8, so the long side was never straight. Then three points in line or not, and find k.
5. **Equally far.** Which school is closer? Where would they be the same? Click places until the line appears: the perpendicular bisector, then its equation (from Mild), and k. A third school leads to Find the Centre.
6. **With letters** (off until *Going further* is on in Settings). Four proofs with letters for the corners: the middles of the sides of any quadrilateral, the diagonals of a parallelogram, the middle of the longest side of a right-angled triangle, joining two middles. The dot point doesn’t ask for these, and the tag says so.

The last step of each is **Explore**. *Set me a challenge* asks for a shape by name and says what is still wrong. Your own points can be typed for every tab but the last.

## Levels (on the question card, and in Settings)

| | |
|---|---|
| **Sweet** | Parallelograms and rectangles; right-angled and isosceles triangles; four plans for a parallelogram; the three places for D, then D in order; the missing square; which is closer |
| **Mild** | Rhombuses too; four plans for a rectangle; are they in line?; the equation of the perpendicular bisector |
| **Medium** | Squares, kites and equilateral triangles, and *the most special name you can prove*; plans for a rhombus; the corners of a square; find k so that three points are in line |
| **Spicy** | No name is given: what can you prove?; find k for a right angle; plans for a square; clues that don’t settle it; the bisector from PA² = PB²; find k so that P is equally far from both |

## Decisions (Jeff, 24 Dec 2026)

- **Any set of checks that proves it is accepted**, and then the fewest that would do are shown. The judging is by `infer`, from the facts the class has found, not from a list of approved methods.
- ***Equally far* stays in this tool.**
- **Proofs with letters are here, off by default**, and marked *Going further*.
- Names are inclusive, as in Definitions, Properties and Tests: a square is a rectangle, and a parallelogram is a trapezium. “What is it?” asks for the most special name.
- “No” needs one failed check. “Yes” needs a whole test.
- In a sentence a length stays exact (√37). The working can show the formula or only the value (Settings).
- Settings › *The class chooses the checks* off gives a guided version: the tool chooses, one pair at a time.

## Checked

The numbers are in the project doc. Two of the faults the checks caught are worth remembering: a generator that picked the sign of each coordinate separately, so that a “right angle” wasn’t one (found by working every answer again in Python from the words on the page), and two plans that tied for the least work when only one was marked right.

## Not in this tool

Symmetry and transformations: Phase 12. Tests with circles: Find the Centre and Prove It in Circles. A quiz and worksheet for this outcome: Phase 13 (the whole-topic ones are there now).
