# Similar figures and scale — four student quizzes and a worksheet creator (2026-12-19)

Phase 2 of the Properties of Geometrical Figures series. Everything here is for **MA5-GEO-C-01** (content statements
`similar-properties`, `scale-factors`), built from the Stage 5 teaching tool **Same Shape, Any Size** (Phase 1). The
worksheet's section K (areas and volumes, off by default) also serves MA5-GEO-P-01 `similar-shapes-solids`. Project docs:
`claude/geo-a-quiz-worksheet.md`, `claude/same-shape-any-size-design.md`, `claude/geometrical-figures-series-plan.md`.

Jeff's decisions (19 Dec 2026):
1. **Scale Drawings at Sweet and Mild has a draggable on-screen ruler** that students lay along the line on the plan.
2. **"Same Angle, Same Shape (Same shape tab)" stays listed under MA5-GEO-C-01**, second, after the new tool.
3. **No year levels anywhere** — only the stage and the outcome.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/same-shape-any-size/similar-figures.html` | Student quiz (scope `sim`) |
| `…/same-shape-any-size/scale-factor.html` | Student quiz (scope `side`) |
| `…/same-shape-any-size/scale-drawings.html` | Student quiz (scope `scale`) |
| `…/same-shape-any-size/mixed.html` | Student quiz (scope `mix`) |
| `…/same-shape-any-size/sfq/quiz.js`, `sfq/quiz.css` | The one engine the four pages load |
| `worksheet-creators/stage-5/measurement-space/same-shape-any-size.html` | Worksheet creator "Similar Figures and Scale Drawings" (sections A–L) |

Registry `geo-a-{similar-figures,scale-factor,scale-drawings,mixed}-quiz` → tool `geo-a-<slug>-student-quiz`, masteryTopic
`geo-a-<slug>`, topic `measurement-space`, Stage 5 (the `?v=` chain bumped). The older whole-topic quiz and worksheet for
Properties of Geometrical Figures A are unchanged and still listed. toolLinks under MA5-GEO-C-01: the tool, Same Angle (Same
shape tab), the four quizzes, the worksheet maker, then the whole-topic quiz and worksheet. toolFamilies: Same Shape, Any Size
folds in the worksheet and the four quizzes. MMT_MENU_TEXT labels for all five. Homepage mini cards (one worksheet, four quizzes).

## How it is built

`python3 tools/geo-a-quiz/build.py` (the Pythagoras pattern): it cuts the tool's engine out of
`tools/tool-shell/src/same-shape-any-size.html` by section comments into an `ENG.ss` factory (asserting each hook), joins
`parts/c1…c8` (c4 is split into `c4_items` helpers, `c4a_sim`, `c4b_side`, `c4c_scale`, `c4d_plans`), `pics.js`, `shell.html`,
`extra.css`, and writes the four pages, `sfq/`, and the worksheet core `tools/worksheet-frame/src/_ssa_core.js` (engine +
`pics.js` + the quiz's makers + `ws/common.js` + `ws/ss.js`). Then
`python3 tools/worksheet-frame/rebuild.py . same-shape-any-size` (run from the repo root; MAP entry `ssa`).
**Change the tool's engine → rebuild the tool, then re-run build.py and rebuild.py.**

Hooks the build asserts: `HIDE("tip:" + id, tip)`, `HIDE("v:ans", R.ansT)` and `HIDE("v:k", kt)` (the last added to the
tool's Find a side tab this phase, so the scale factor reads "?" in the quiz until the question is settled).

## The quizzes

Ten questions a level; the tool's model for THIS question beside the card at Sweet and Mild, on request at Medium
(`model:n/total`), none at Spicy; it stops before the answer and a wrong first answer plays it to the end. Where the
question's own picture is the model's first frame, the card's picture is hidden (`picInModel`) so it is not drawn twice.
The MMT-100AU calculator docks beside the question (C; Put in answer). First check scores; free nudges (unreadable, the wrong
units, a recurring scale factor rounded where a fraction is asked); every known slip has its own message.

* **Similar Figures:** which copy of a photo is the same shape (multiply, don't add) and how many times as wide and as tall;
  always similar? (squares, circles, rectangles, rhombuses; Spicy "which is NOT always similar"); **enlarge from a centre on
  a grid** — click where the image's corner goes (arrow keys + Enter too; rays drawn at Sweet; Spicy puts O inside); the
  scale factor of an enlargement (reductions written as fractions, never 0.5); a side of the image; matching angles;
  match the corners; **the similarity statement** — chosen at Sweet, built from letter chips or typed at Mild and above
  (`△ABC ~ △☐☐☐`, Backspace works); read a statement; are they similar?; spot the mistake.
* **Scale Factor and Missing Sides:** bigger or smaller; k from a pair of matching sides; x on the bigger figure (× k) or the
  smaller (÷ k) with a frame at Sweet (`k = ☐ ÷ ☐`, `x = ☐ ○ ☐` with the operation to circle); which calculation finds x;
  circles; contexts (photo, shadow at Sweet; nested and crossed triangles, a ramp at Medium and Spicy); work backwards;
  spot the mistake (adding the difference).
* **Scale Drawings:** what 1 : 200 means; read a scale bar; **measure a plan with the ruler** (Sweet and Mild only): a 10 cm
  ruler drawn to the plan's own scale — drag its body, turn it with the knob that hangs below its middle (snaps flat within
  9°), R / Shift+R quarter turns, arrows 1 mm, Shift + arrows 1 cm; it snaps its 0 to a line's end. The measured length is
  accepted within 2 mm (Jeff, 19 Dec), and the real length is marked against what the student measured. Plan to real life and back; change
  the units; a scale as a ratio in the same units; find the scale; which drawing is bigger; choose a scale that fits the
  page; real areas from a plan (Spicy); spot the mistake. 1 : 100 only at Sweet (and for measuring), so answers are never
  just the question's own number.
* **Mixed:** ten in turn from the three pools; never the same kind of question twice on one paper.

types[] in the object shape (`sf-*`, `sk-*`, `sd-*` categories with labels) + `level:`, `scope:`, `model:`, `calc:` facets.
No typed answer is saved. Test hook `window.__GFQ__`.

## The worksheet

Sections A Same shape? · B Always similar? · C Enlarge it on a grid (printed grid paper; rays at Sweet; the key draws the
image; the rays stop at the grid's edge) · D The scale factor and the angles · E Match the corners (statement boxes) ·
F Find a missing side (Sweet frame with an operation to circle) · G In context · H Measure the plan (printed TRUE SIZE —
checked 10 cm = 378 px; Medium and Spicy measure a second line too, and the key gives both) · I Scale drawings · J Spot the
mistake · K Areas and volumes of similar figures (Path, off) · L Fluency (off). Worked example: a 1.5 m stick and a tree's
shadows. Real lengths on the paper are exact to two decimal places (4.375 m is never printed as 4.38 m).

## Checked (Playwright)

* 12–25 papers × 4 levels × 4 pages: own answer accepted, a wrong one refused, MC one right and distinct, no undefined/NaN,
  the answer not in the question text (the only flag left is Sweet 1 : 100, "10 cm on the plan → 10 m", by design).
* Every page × level played through the UI at 1366×768, 1024×768, 1920×1080 and 1280×720: right first time, wrong then
  fixed, the save payload's keys and tags; no page or card scroll; 390 wide with no sideways scroll.
* Models stepped to their stop for 183 items: no answer shown early.
* 20 interaction checks: the ruler (drag, snap to a line's end, lies along the line, knob turns and snaps flat, R, arrows,
  2 mm off accepted), cm-for-m nudge, grid keyboard and slip message, statement typing and Backspace, rounded recurring k
  nudge, the Medium gate and model use recorded, Show me stops short.
* Worksheet: 14 configurations (levels × density × answer space × colour, every section on, key on): nothing past a page
  or card, no key on student pages, key count = paper count; PDF pages = preview; 390 wide.

Next: Phase 3, Tool 2 "Enough to Be Sure: Congruent and Similar Triangles" (MA5-GEO-P-01) — and change the Revision
Generator banks geometrical-figures-b/-c from "AA" to "AAA".
