# Stack and Fill — four student quizzes and a worksheet creator (2026-12-23)

The family of the Stage 4 volume tool *Stack and Fill*. Filed under **MA4-VOL-C-01** `views`, `prisms`, `cylinder`, `units`. With it the Stage 4 volume family is complete.
Project docs: `claude/stack-and-fill-quiz-worksheet.md`, `claude/stack-and-fill-design.md`.

Jeff's decisions (23 Dec 2026):

1. **Four quizzes**: Views and Prisms · Cylinders and Capacity · Missing Lengths and Problems · Mixed.
2. At **Sweet and Mild** students **choose the view from pictures**; from **Medium** they **draw it** by clicking squares on a grid.
3. The worksheet has a **hands-on page: one sheet of A4 paper rolled two ways**, to compare how much each tube holds.

## Where it lives

| File | What it is |
|---|---|
| `tools/stack-and-fill-quiz/build.py` | Builds the four quizzes AND the worksheet's bank. Run it after a change to Stack and Fill's maths, steps, board or hands, or to `parts/` or `ws/` |
| `tools/stack-and-fill-quiz/parts/` | `c1` to `c10` as in the Volume B family, with the question makers `m_view` (views), `m_pris` (prisms), `m_cyl` (cylinders), `m_unit` (units, capacity), `m_miss` (missing lengths), `m_ctx` (in context) |
| `tools/stack-and-fill-quiz/ws/` | The paper: `common.js`, `saf.js`, `paper.css` |
| `online-quizzes/stage-4/measurement-space/stack-and-fill/` | Built: `views-and-prisms`, `cylinders-and-capacity`, `missing-lengths-and-problems`, `mixed` + `sfq/quiz-<scope>.js` (scopes `vp`, `cc`, `mp`, `mix`), `sfq/quiz.css` |
| `tools/worksheet-frame/src/volume-and-capacity.html` + `_vac_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . volume-and-capacity` FROM THE REPO ROOT |
| `worksheet-creators/stage-4/measurement-space/volume-and-capacity.html` | Built: the worksheet creator |

**The bank is `_vac_core.js`, not `_saf_core.js`**: that name already belongs to Simplifying Algebraic Fractions. After `build.py` or `rebuild.py`, run
`node tools/build-links.mjs --page <page>` (or the full build): a rebuilt page loses its menus until then.

Registry ids `stack-and-fill-<slug>-quiz`, saved names `stack-and-fill-<slug>-student-quiz`, masteryTopic `stack-and-fill-<slug>`. The whole-topic quiz `volume-quiz` is a different
page and is unchanged. Test hooks `window.__SFQ__`, `window.__WS__`.

## The ladder

| | Views and Prisms | Cylinders and Capacity | Missing Lengths and Problems |
|---|---|---|---|
| Sweet | choose the view; count the cubes; one layer, then all of them; a triangle | how many boxes fill it; the circle, then the volume; mL and L | the area of the base is given; the edge of a cube; a tank in steps |
| Mild | a plan with heights; solids joined together; trapeziums and L-shapes | diameters; choose the unit; litres in a can; which holds more | base first, then height; the length of a prism; slabs and rain |
| Medium | draw the view; build it from its views; parallelograms; a length doubled | rolled paper; glasses to fill; cubic units; which is the most | the height of a cylinder; a carton poured into a tray; the same clay reshaped |
| Spicy | draw it from the left or from behind; the most and the fewest cubes | exact answers in π; ML and mm³; trips with a bucket | a radius; the height of the face; rain into a tank; backwards |

## What is new here

- **Draw a view on squared paper** (`GRIDQ`, `m_view.js`). A 4 × 4 grid to click or use with the arrow keys. It is right wherever it sits on the grid; a view that is mirrored,
  upside down or from another side is named in the feedback. What was drawn is not saved.
- **Build it from its views** (`BOARDQ`): on the tool's own board, any building that fits the three views is right. On a phone this board is taller (`.boardCard.tall`), so the cubes are big
  enough to tap, and a click on the top view works as well as a click on the mat.
- **The cross-section comes first** (`faceq`, `pickers()` in build.py): at Sweet and Mild a prism starts by clicking the face that is the same all the way through. A wrong side is refused with
  its reason. Recorded as `faces:n/m` (right first time), never scored.
- **Units keep all their figures** (`nU` in `m_unit.js`): the tool rounds to 3 decimal places, which turned 0.0025 into 0.003.
- **Teacher reports** (`portal/shared/quizInsights.js`): `STRATEGY_KEYS` gained `faces` and `heights`. Until then `heights:n/m` from Area B and Volume B was counted as a kind of question.

## The worksheet

A the three views · B from a plan to the views · C count the cubes · D build it from its views (not at Sweet) · E is every slice the same? · F layers and slices · G prisms · H cylinders ·
I units · J how much does it hold? · K the missing length · L in context · M spot the mistake · N doubled, and reshaped (Medium or Spicy) · **O roll it** (off until ticked) · P fluency (off).

O is one page. Two sheets of A4 paper, one rolled each way: 29.7 cm around and 21 cm high (radius 4.73 cm, about 1474 cm³), and 21 cm around and 29.7 cm high (radius 3.34 cm, about 1042 cm³).
Predict, then stand the tall tube inside the wide one, fill the tall one with rice, and lift it. Then work out both volumes: the wide tube holds 29.7 ÷ 21 ≈ 1.41 times as much. The last question
changes with the level (half sheets, square sheets, 29.7 ÷ 21, two strips end to end).

## The teaching tool changed too

`tools/tool-shell/src/stack-and-fill.html`: a side whose face we can see has its length on the **far** edge, outside the solid; a height inside a narrow face is written a little smaller, and
triangles with the height inside are never narrower than they are high; a radius or diameter label that would cross the rim goes above it; the "?" for a missing length is bigger. More hide hooks
for the quizzes: `v:run`, `v:okb`, `v:ck<view>`, `v:A` in the pouring, `v:r` for the paper tubes.

## Tests

Quizzes: about 860 typed answers in 92 kinds against school formulas written separately from the makers, and about 370 choices, drawings and units against the cubes themselves: 0 wrong. Every step
of every model before checking: no answer shown. All four quizzes played right and wrong at every level: scores and saved payloads right, nothing typed or drawn in them. Mouse and keyboard at
1366×768, 1024×768 and 390×844. No scrolling at 1366×768, 1024×768, 1280×720 and 1920×1080, and no sideways scroll at 390.
Worksheet: about 1,370 pages (2,270 questions) at three densities, in colour and black and white: nothing past a card or a page. The most and fewest cubes in D against every building that fits.
In A, B and C no whole stack is ever hidden, so every count has one answer.
Tool, after its changes: 2,040 questions at five sizes and about 440 mouse and keyboard checks: 0 wrong.

Not checked: a real iPad or whiteboard, and the paper tubes actually rolled and filled.
