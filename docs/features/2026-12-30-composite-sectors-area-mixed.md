# Composite shapes, sectors and Mixed: three quizzes and a worksheet creator (2026-12-30)

Phase 6, second half, the last of the **Stage 4 Area series** (MA4-ARE-C-01, now complete). Plan: project doc `claude/area-stage-4-plan.md`. Design: `claude/area-family-quiz-worksheet.md`. First half: `2026-12-30-units-heights-kites-family.md`.

## Three student quizzes
`online-quizzes/stage-4/measurement-space/area-of-shapes/`, built by `python3 tools/area-4-quiz/build.py` (`ARQ_ONLY=cs,sc` builds only those).

| Quiz | Page | From | Scope |
|---|---|---|---|
| **Composite Shapes** | `composite-shapes.html` | How Do You See It? | `cs` |
| **Sectors and Joined Shapes** | `sectors-and-joined-shapes.html` | How Much of the Circle? | `sc` |
| **Area: Mixed** | `area-mixed.html` (results: `area-4-mixed`) | all five tools | `mix` |

- **Jeff, 30 Dec: draw your own cuts from Medium.** At Sweet and Mild a student chooses from cuts that are drawn. From Medium they draw them, with a mouse, a finger or the arrow keys (`parts/p6_cut.js`), and any cut that works is right: every piece must be a shape with a formula, and its lengths must be ones that the picture gives. A piece with five sides is told that there is no formula for that.
- **Jeff, 30 Dec: Mixed is two questions from each of the five quizzes**, never the same kind twice (`MIX5`, `MIXPAT` in `parts/z_plans.js`).
- Halves, quarters and three quarters of circles at Sweet and Mild, any angle from Medium, answers in terms of π at Spicy only. Taking a piece away starts at Mild; costs start at Medium.
- `parts/p3_comp.js` draws the joined shapes and works out the lengths that aren't written; `parts/q_cs.js` and `q_sc.js` are the questions. Kinds in the reports: `cs-…`, `sc-…`.
- A right number typed with too many decimal places (190.90 for 190.9) gets a free nudge, in all six quizzes.
- Nothing typed, drawn or chosen is saved.

## Worksheet creator: Kites and Composite Shapes (`kcs`)
`worksheet-creators/stage-4/measurement-space/kites-and-composite-shapes.html`; questions in `tools/area-4-quiz/ws/kcs.js` (shared parts in `ws/acom.js`). After `build.py`, from the repo root: `python3 tools/worksheet-frame/rebuild.py . units-and-heights kites-and-composite-shapes`, then `node tools/build-links.mjs --page <page>` for each.

A half of its box · B the same area, a different shape · C kites and rhombuses · D trapeziums · E which lengths do you need? · F which way will you use? · G draw one with this area · H a length is missing · I how did they see it? · J draw your cuts · K cut it two ways · L here is the sum, draw the cut · M lengths that aren't written · N join the pieces · O take a piece away · P move a piece · Q jobs · R work backwards · S counted twice · T spot the mistake · U make one to fit · V quick ones (off).

A, G, J, K, L, S and U are on centimetre squares at their true size: print at 100%.

## Area of a Circle worksheet creator
`worksheet-creators/stage-4/measurement-space/area-of-a-circle.html` is one file and its own source. Five new sections, **off until they are ticked**: J what fraction of the circle? · K open a slice out · L joined shapes · M cut-out shapes · N twice as far, twice as big? Also a row of topic sets, and `?types=J,K` in a link chooses the sections. Two old faults put right: section H rounded on the way to its answer (100 − 79 ≈ 22), and the estimate line had 3 mm to write on in the compact layout.

## Revision Generator, bank `area`
Same 23 types, so saved exams still open. Test: `node assessment/exam-builder/tools/stage4-area.mjs`.
- **“Choose a unit” is now “Which one can't be right?”** (Jeff, 30 Dec). A desk top can be 0.7 m², 7000 cm² or 700 000 mm²; it can't be 70 cm². No unit is wrong for a thing. A size can be.
- **False lines of working:** a courtyard of 35 m² and tiles of 4 m² said “35 ÷ 4 = 9 tiles”. Pavers now fit exactly along both sides, at real sizes and prices. Costs come out in whole cents. A sector's answer in terms of π is exact, not rounded to 1.333π.
- **Pictures that said another length:** the notched rectangle's arrow was drawn from the top edge down to the cut and labelled with the depth of the cut; the arrow shape's label for how far the point sticks out sat on its sloping side; the height of a roof had no line. In `engines/area/area-engine.js` those three, and the rings, running tracks and round-ended shapes, are now drawn close to their own proportions, with every length on its own line.
- A sloping side that isn't needed, on half of the triangles, parallelograms and trapeziums. Triangles, parallelograms, trapeziums and L shapes to count on squares. A kite cut out, and a parallelogram on a rectangle, in the composite figures. True or false: 19 (was 5). Spot the error: 7 kinds (was 3), and the "wrong" answer is never right by accident (a 4 cm square has an area and a perimeter of 16). Garden paths are in metres.
- “Find the shaded area” had an English word in its Arabic and Farsi. **Those two lines were written by Claude and need a speaker to check them.**

## Whole-topic quiz and worksheet
- `online-quizzes/stage-4/topic-quiz/banks/area.js`: “choose a unit” (`b-units`) is now “which of these could be the area of …?”. New at Basic: areas when one length isn't needed, what changes the area, what fraction of the circle. New at Expected: use another side as the base, why the formulas work, which calculation is right, back to the angle of a sector, twice as long, which one can't be right. Composite shapes also has a kite cut out, a parallelogram on a rectangle and a triangle on an end. The old ids are unchanged, so tasks that are already set still open.
- The worksheet (`tools/whole-topic-worksheets/pages/area.js`) has the same, and *One triangle, three heights*.

## Suggested teaching order
`teaching-orders/stage-4/area.html` was already there (`2026-12-30-suggested-teaching-orders.md`). Its steps 9 to 15 now have the new quizzes and worksheet sections, and *How do you see this shape?* is two steps (15 in all). The words are in the MA4-ARE-C-01 entry of `tools/teaching-orders/data/stage-4-ratios-space.mjs`; then `node tools/teaching-orders/build.mjs`.

## How Do You See It? (teaching tool, Phase 4)
Two shapes had two dimension lines on top of each other, so “8 cm” and “5 cm” couldn't both be read. They now sit side by side (`tools/tool-shell/src/how-do-you-see-it.html`).

## Checked
Quizzes: more than 9 000 questions worked out again from the corners of the drawn shapes by a separate program, with 3 000 wrong answers planted in it and all of them found; papers answered right and wrong through the page on a laptop, an iPad size and a phone with touch, with cuts drawn by mouse, touch and keys; every level at nine screen sizes, and with the calculator open; odd typed entries; random presses; 600 Mixed papers. Worksheets: 6 290 questions (kites and composite shapes) and 10 560 answers (circle) worked out again; every section full at three spacings in three layouts; true sizes; PDF; black and white. Revision Generator: 34 500 questions worked out again from the print and the picture. Whole-topic quiz: the site's own scan, and 4 400 new questions worked out again. Not tried on a real iPad, on paper or with a class.
