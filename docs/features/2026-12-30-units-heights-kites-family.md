# Units, heights and kites: three quizzes and a worksheet creator (2026-12-30)

Phase 6, first half, of the **Stage 4 Area series** (MA4-ARE-C-01). Plan: project doc `claude/area-stage-4-plan.md`. Design: `claude/area-family-quiz-worksheet.md`. The second half (Composite Shapes, Sectors and Joined Shapes, Area: Mixed, the worksheet Kites and Composite Shapes, sectors in the Area of a Circle worksheet, the Revision Generator, the whole-topic pages and a teaching order) is still to do.

## Three student quizzes
`online-quizzes/stage-4/measurement-space/area-of-shapes/`, built by `python3 tools/area-4-quiz/build.py`.

| Quiz | Page | From | Scope |
|---|---|---|---|
| **Units of Area** | `units-of-area.html` | How Big Is a Hectare? | `un` |
| **Base, Height and Any Side** | `base-height-and-any-side.html` | Which Height Goes with It? | `bh` |
| **Kites, Rhombuses and Trapeziums** | `kites-rhombuses-and-trapeziums.html` | How Many Formulas Do You Need? | `kt` |

Ten questions a level, one mark each, first check scores. The teaching tool's own picture is beside the question and stops before the answer: free at Sweet and Mild, on request at Medium, after checking at Spicy. The MMT-100AU is there from Medium, on the few questions that need it.

- **Jeff, 30 Dec: more than one unit can be right.** A student picks a unit and then a reason, and the mark goes to the reason (`UWY` in `parts/p3_units.js`: 17 situations, each unit with the reasons that go with it and what is said about the others). For painting 50 desk tops, when a tin covers 12 m², it is m². For choosing between two desks in a shop, cm² or m² will do, as long as both desks are in the same one.
- **Jeff, 30 Dec: the height is found with a set square** that slides along the base at Sweet and Mild (`parts/p4_square.js`: drag it, or press − and +, or the arrow keys), and chosen from the lengths from Medium.
- **Jeff, 30 Dec: lengths that aren't needed** are in every quiz from Mild. A wrong answer that uses one is told which length it was.
- Heights are outside the triangle from Medium. ½ × the diagonals for other shapes is at Spicy only. A trapezium is its middle width × its height, with the usual formula beside it.
- **Any right answer is right.** A made shape (`parts/p5_drag.js`: a corner dragged on centimetre squares) and a made hectare are worked out, not compared with ours.
- 4 cm for 4 cm² is a free nudge, not a cross: an area is a number of squares. cm^2, cm2 and "square centimetres" are all read as cm².
- `parts/p3_shapes.js` (`SHP`) draws every shape to scale and finds a clear place for every length; a picture that can't has `data-bad`, so a test can find it. On paper it is black and white.
- Nothing typed, moved or chosen is saved. `types[]` carries a result for each kind of question (`un-…`, `bh-…`, `kt-…`), with `level:x`, `scope:x`, `model:n/total` and `calc:n`.

## A worksheet creator
**Units and Heights**, `worksheet-creators/stage-4/measurement-space/units-and-heights.html` (`tools/area-4-quiz/ws/`: `page.py`, `uah.js`, `paper.css`). After `build.py`, from the repo root: `python3 tools/worksheet-frame/rebuild.py . units-and-heights`, then `node tools/build-links.mjs --page <page>`.

A fill a big square · B draw the area (true size) · C the same, or not? · D change the sides first · E change the unit · F choose a unit, and say why · G about how big is it? · H compare them · I units in a job · J draw the height (true size, with a set square) · K which line is the height? · L which lengths do you need? · M any side can be the base (measure it, true size) · N a frame and a stack · O triangles on a grid (true size) · P work backwards · Q twice as big? · R spot the mistake · S make one to fit · T quick ones (off) · **U cut out and fold the heights** (off).

B, J, M, O and U are printed at their true size: print at 100%, not "fit to page".

## Checked
Quizzes: more than 17 000 questions worked out again from their words by a separate reader, with 2 996 wrong answers planted in it and all of them found; every length on about 9 500 pictures measured; papers answered right and wrong through the page on a laptop, an iPad size and a phone with touch; every level at nine screen sizes, and with the calculator open; odd typed entries; 16 280 random presses. Worksheet: about 10 000 questions and keys worked out again from the words on the paper, planted mistakes, every section full at three spacings in three layouts, true sizes within 0.2%, PDF, large print, black and white. Not tried on a real iPad, on paper or with a class.
