# Slide, Flip, Turn: Moves and Symmetry — Stage 5 Path teaching tool, with a Stage 3 opening (2026-12-25)

Phase 12 of the **Linear and Non-linear Relationships** series, and the third of the three MA5-LIN-P-01 tools, on the shared kit (`tools/relate/`), which gained `moves.js`.
Project docs: `claude/slide-flip-turn-design.md`, `claude/linear-path-plan.md`.

Filed under **MA5-LIN-P-01** (Path) `symmetry` “Identify line and rotational symmetries” and `transformations` “Describe translations, reflections in an axis, and rotations through multiples of 90 degrees on the Cartesian plane, using coordinates”; and, as `?tab=1&stage=3`, under **MA3-2DS-01** `dissect-transform` “Dissect two-dimensional shapes and rearrange them using translations, reflections and rotations” and `classify-shapes`.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/slide-flip-turn.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/slide-flip-turn.html ../../interactive-tools/stage-5/algebra/slide-flip-turn/index.html` |
| `tools/relate/moves.js` | New in the kit: slides, flips and turns of points and shapes; any chain of moves as one, and the single move that does the same job; the symmetry of a polygon from its corners; two pieces joined edge to edge |
| `tools/relate/stage.js`, `steps.js` | Two small additions: a question can have more than one right answer (`ask.also`), and any step can have things to press or drag (`hands:true`) |
| `interactive-tools/stage-5/algebra/slide-flip-turn/index.html` | The built page (never edit it) |
| `interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html` | Pages to print, written by hand (edit it here). `?stage=3` for the Stage 3 set. Its answers are worked out from the same first questions as the tool: change `FIRST` in one, change it in the other |

localStorage `mmt.slideFlipTurn.v1` (settings only). `?stage=3|5`, `?tab=1..6` (6 opens Stage 3), `&kind=` (the values in Settings › Questions) and `&lvl=a|b|c|d` hold for one visit. Test hook `window.__SFT__`. No Firebase.

## The idea

**The hand makes the move, the record finds the rule.** A sheet of tracing paper is laid over the plane. It slides, it turns over, or it turns about a pin. The plane underneath doesn’t move, so each point has a *before* and an *after*. Written in a table, those pairs show the rule, before anybody states one. The same sheet then asks the other question: which moves put a shape, or a graph, exactly back on itself? That is symmetry.

## The first question is made with real tracing paper

The first question under Slide, Flip and Turn has an *On paper first* step: trace, move, read where P is now. Then the board makes the same move. *First question on tracing paper* in Settings turns that off. `tracing-paper.html` prints the same questions with room to trace.

## The tabs (keys 1 to 5, and 6 in Stage 3)

1. **Slide.** Click where P will land; the sheet slides across, then up or down. Every corner moves the same way. (x, y) → (x + a, y + b), tested on a point that isn’t on the flag. Also two slides in either order, and undoing a slide.
2. **Flip.** The sheet turns over the x‑axis or the y‑axis. Each point goes straight across the mirror and stays the same distance from it. Which number changes sign, and why it isn’t the one named by the axis. A point on the mirror stays put. Also: find the missing numbers in P′.
3. **Turn.** The pin is at the origin. The path to P (right 5, up 2) turns with the sheet (up 5, left 2), and that is where the swap and the sign come from. **Every turn is named both ways** and either is accepted: 90° anticlockwise is 270° clockwise. Also undoing a turn, and turns of more than 360°.
4. **Which move?** *Name the move:* is it back to front, which way does it point, then all of it. *Is one point enough?* Try all six moves: several take P to P′, and a second point decides. *Two moves, one name:* two flips make a half-turn. *Does the order matter?*
5. **Symmetry.** Fold a shape along each line somebody might choose, then turn it about its centre and count the fits. A diagonal of a rectangle makes two congruent halves and isn’t an axis. Then graphs: which flip or half-turn leaves the whole graph the same, and one point that shows it doesn’t. y = 2x + 1 has a half-turn about any of its own points.
6. **Cut and move** (Stage 3 only). Cut a shape in two and move one piece to make another shape. What can’t have changed?

The last step of each is **Explore**. Your own question can be typed or chosen for every tab.

## Levels (on the question card, and in Settings)

| | Stage 5 | Stage 3 |
|---|---|---|
| **Sweet** | Flags that start in the first quadrant; moves in words; simple shapes; y = x² and y = x | Turn about the foot of the flag; the mirror beside it; rectangles, triangles, parallelograms and kites |
| **Mild** | Any quadrant; 270° turns; two slides; is one point enough? | The pin beside the flag; more shapes; right-angled triangles to rectangles |
| **Medium** | The move given as a rule, or two moves with one name; letters and arrows; cubics and hyperbolas; y = 2x + 1 | Two slides; three-quarter turns; triangles and trapeziums to cut |
| **Spicy** | Work backwards; turns past 360°; does the order matter?; graphs with their symmetry off the origin | Undo a move; the mirror through the flag; cuts that need two moves |

## Choices worth keeping

- The words are *slide, flip, turn* first and *translate, reflect, rotate* beside them, on both stages.
- A flip is the only move that leaves a shape back to front. That is the first thing to look for.
- The syllabus says rotations through multiples of 90° and reflections in an axis. Mirrors other than an axis are only in the Stage 3 opening (no coordinates) and in the symmetry of graphs. Two moves with one name, and order, are not in the dot point; they are the Medium and Spicy way to practise describing a move.
- One flag, not a triangle: it shows which way it points and whether it is back to front, and it has no symmetry of its own.
- Wrong symmetry lines are offered on purpose: the diagonal of a rectangle, both diagonals of a parallelogram.

## Checking it

Every answer was worked out a second way in Python from the words on the page (36,009 checks), the cuts with a geometry library, and Explore by dragging and pressing at random. What the printed pages say was read back and checked the same way.
