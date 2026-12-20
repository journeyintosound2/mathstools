# Properties of Geometrical Figures B — five student quizzes and two worksheet creators (2026-12-20)

Phase 5 of the Properties of Geometrical Figures series. Everything here is for **MA5-GEO-P-01** (Path; content statements
`congruence`, `congruent-triangles`, `similar-triangles`, `similar-shapes-solids`, `numerical-reasoning`), built from three
teaching tools: **Enough to Be Sure** (Phase 3), **Same Shape, Any Size** (its Areas and volumes tab, Phase 1) and **All the
Way Round** (Phase 4). Project docs: `claude/geo-b-quiz-worksheet.md`, `claude/geometrical-figures-series-plan.md`.

Jeff's decisions (20 Dec 2026):
1. **The Angles in Polygons model fades:** the triangle cut (tab 1) beside the question at Sweet, the walker (tabs 2 and 3)
   at Mild, on request at Medium, none at Spicy.
2. **In a chain of reasoning students choose a reason for EVERY step, at every level** (Spicy too). A chain question is
   right only when every angle AND every reason is right.
3. **The Congruent and Similar Triangles worksheet has cut-out triangles to move on top and compass constructions.**

Standing rule: NESA names only. Congruence tests SSS, SAS, AAS, RHS (never ASA); similarity tests AAA, SSS, SAS, RHS (AA is
never accepted). SSA and AAA (for congruence) are the "not enough" cases.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/geometrical-figures-b/congruent-triangles.html` | Student quiz (scope `cong`, engine `etb`) |
| `…/geometrical-figures-b/similar-triangles.html` | Student quiz (scope `simt`, engine `etb`) |
| `…/geometrical-figures-b/areas-and-volumes.html` | Student quiz (scope `av`, engine `ss`) |
| `…/geometrical-figures-b/angles-in-polygons.html` | Student quiz (scope `poly`, engine `awr`) |
| `…/geometrical-figures-b/mixed.html` | Student quiz (scope `mix`, all three engines), "Geometrical Figures B: Mixed" |
| `…/geometrical-figures-b/gbq/quiz-<scope>.js`, `gbq/quiz.css` | One bundle per scope (each carries only the engines it needs) + shared css |
| `worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html` | Worksheet creator "Congruent and Similar Triangles" (A–J) |
| `worksheet-creators/stage-5/measurement-space/angles-in-polygons.html` | Worksheet creator "Angles in Polygons" (A–J) |

Registry `geo-b-{congruent-triangles,similar-triangles,areas-and-volumes,angles-in-polygons,mixed}-quiz` → tool
`geo-b-<slug>-student-quiz`, masteryTopic `geo-b-<slug>`, topic `measurement-space`, Stage 5 (`?v=` chain bumped). The older
whole-topic quiz and worksheet for Properties of Geometrical Figures B are unchanged and still listed. toolLinks under
MA5-GEO-P-01: the three tools, then the five quizzes and two worksheet makers, then the whole-topic pair. toolFamilies:
Enough to Be Sure folds in the triangles worksheet, Congruent, Similar and Mixed; All the Way Round folds in the polygons
worksheet, Angles in Polygons and Mixed; Same Shape, Any Size `?tab=6` folds in the triangles worksheet opened on section I
(`?types=I`), Areas and Volumes and Mixed. MMT_MENU_TEXT labels for all eight urls. Homepage mini cards (five quizzes, two
worksheets).

## How it is built

`python3 tools/geo-b-quiz/build.py`. It cuts THREE engines out of the tool-shell sources by section comments — `etb`
(`enough-to-be-sure.html`), `ss` (`same-shape-any-size.html`) and `awr` (`all-the-way-round.html`) — and wraps each as
`ENG.<key> = (function(HOOK){ … })(HOOK)` with getters for every top-level name (asserting each hook). Then it joins
`parts/c1_head, c2_engine, c3_inputs, c4_items`, the scope's makers (`m_tri` + `m_cong` / `m_simt`, `m_av`, `m_poly`),
`c6_plans … c10_end`, `pics.js`, `shell.html`, `extra.css`, and writes the five pages, `gbq/`, and the two worksheet cores:
`tools/worksheet-frame/src/_csq_core.js` (etb + ss + the triangle makers + `ws/common.js` + `ws/tri.js`) and `_aip_core.js`
(awr + `m_poly` + `ws/common.js` + `ws/poly.js`), each with `ws/paper.css`. Then, FROM THE REPO ROOT:
`python3 tools/worksheet-frame/rebuild.py . congruent-similar-triangles angles-in-polygons` (MAP `csq`, `aip`).
**Change a tool's engine → rebuild the tool, then re-run build.py and rebuild.py.**

Hooks added to the tools this phase (kept by the build's asserts): All the Way Round `HIDE("v:a{i}")`, `v:e{i}`, `v:S`,
`v:n`, `v:int`, `v:e`; Enough to Be Sure draws its arc overlays only while the step is live (`ST[k].live`), so a picture of a
finished build never shows the pencils.

Pictures: `ePic(key, mq, set, stepId, o)` renders an engine's board at a step into a trimmed svg (W, H, u, skip, and `o.hide`
= the masks the picture is drawn with, as the model before checking: a value shown as x, a label left off). The worksheet
uses it with the same masks, so a printed polygon never shows the angle the student is finding.

## The quizzes

Ten questions a level, no two of a kind in a row (`spread`), the same question never twice (`sigOf`). The tool's model for
THIS question beside the card at Sweet and Mild, on request at Medium (`model:n/total`), none at Spicy; it stops before the
answer (answer values read "?", tips swapped where a tip names the matching order) and a wrong first answer plays it to the
end. Only the steps that teach are kept in the model (per-engine DROPS; every step `live=false`). The MMT-100AU calculator
docks beside the question (C; Put in answer). First check scores; empty, unreadable and wrong-units are free nudges; every
known slip has its own message.

* **Congruent Triangles** (`ct-*`): which moves put it on top (slide, turn, flip), congruent or a look-alike, congruent
  circles, match the corners, the congruence statement (chosen at Sweet, built/typed at Mild+, ≡), matching sides and
  angles, enough to be sure? (SSS, SAS, AAS, RHS; SSA from Mild and AAA from Medium as "not enough"), which test (apart,
  a common side, crossing lines; the second triangle's letters are SCRAMBLED so the matching order is not read off the
  picture), find a side or an angle, pick the congruent pair, spot the mistake.
* **Similar Triangles** (`st-*`): the scale factor from three pairs of sides, the third angle, similar or not, enough to be
  sure (AAA, SSS, SAS, RHS; SSA not), which test, the similarity statement (~), k (a fraction where it recurs), find a
  side, congruent or only similar, spot the mistake. Option texts are parallel (no worked value only in the right option).
* **Areas and Volumes of Similar Figures** (`av-*`): lengths × k → areas × k², volumes × k³; the area or volume of the copy;
  ratios a : b, a² : b², a³ : b³; k back from two areas (√) or two volumes (∛), then a length; realistic contexts with units
  (cm², cm³, mL, L, kg, g; a fish tank is litres, not 8 cm³); surface area or volume?; spot the mistake (k used for an area).
* **Angles in Polygons** (`ap-*`): cut it into triangles (two boxes: number of triangles, angle sum), the angle sum, a
  missing angle (Spicy: x and x + d), exterior angles add to 360°, a missing exterior angle, a regular polygon's angles,
  each interior angle, how many sides?, can it?, back from the angle sum, **reason it out** (a chain: each row an angle and a
  reason from the NSW bank, the first row printed at Sweet and Mild), spot the mistake.
* **Mixed:** cong, poly, simt, av in turn (`MIXPAT`), a different kind each time where it can.

Saves `types[]` in the object shape (ct-/st-/av-/ap- categories) + `level:`, `scope:`, `model:` and `calc:` facets. No typed
answer is saved.

## The worksheets

Same frame as every creator: bands, level tick-chips (ladder), lettered sections with counts, measured A4 packing, Your turn,
worked example, name/date, answer key (off by default) with one-line reasons. `?levels=`, `&types=`, `&key=1` presets.

**Congruent and Similar Triangles** — A Move it on top (cut it out): △ABC and a dashed copy printed at TRUE SIZE (sides
3–5.5 cm), "Does it fit exactly? Yes / No", circle the moves, Mild+ the statement; the key names the moves and the
statement · B Match and name · C Enough for congruent? Build it: three facts, build △ABC with a ruler, protractor and
compass in a drawing box beside the question (the steps printed at Sweet and Mild), circle "Only one triangle / More than one"
and the test; SSS and SAS at Sweet, AAS and RHS at Mild, SSA and AAA from Medium; every construction fits its box at true
size (≤ 10 cm across, ≤ 6 cm high, no side over 9.5 cm, `consFits`), and the KEY DRAWS THE TRIANGLE (both, for SSA) AT ITS
TRUE SIZE · D Which test? (congruent; from Medium also "show they are congruent, then find x") · E Similar triangles ·
F Find x · G Pick the congruent one · H Spot the mistake · I Areas and volumes of similar figures (off) · J Fluency (off).

**Angles in Polygons** — A Cut it into triangles (the polygon with its angles marked but not numbered; the key draws the
diagonals and the triangles in colour) · B The angle sum (a table; rows worked backwards from Medium; the n-sided row) ·
C A missing angle (a frame at Sweet) · D Measure the exterior angles (every side extended, drawn to scale, the angles
lettered a, b, c…: measure with a protractor and add them; the key gives the measures, "within a degree or two is fine") ·
E Missing exterior angles · F Regular polygons (a table, and backwards) · G How many sides? / can it? · H Reason it out
(a reason for every step; a bank of reasons to choose from at Sweet and Mild) · I Spot the mistake · J Fluency (off).

## Verified (Playwright, 20 Dec)

* Quizzes: 160 generated items per page (4 papers × 4 levels): right answers accepted, wrong refused, MC options distinct
  with one right, no undefined/NaN, model stop/start steps exist and render. Every page × level played to 10/10 and with
  every second answer wrong (5/10); payload keys whitelisted with level/scope/model/calc tags. No answer on the board before
  checking (Congruent, Similar, Angles: 0; Areas and Volumes: only the general k table, which is the method). No page
  overflow or sideways scroll on any question at 1366×768, 1280×720, 1024×768 and 1920×1080; 10/10 at 390 wide.
* Worksheets: 21 configurations each (7 level sets × 3 spacings, every section on) with nothing past a page or card and no
  undefined text; key mirrors the paper question for question at every level; no answers on student pages; PDF pages =
  preview; 390 wide with no sideways scroll. Every construction key triangle re-derived from its facts (4,000: sides,
  angles, the right angle at C for RHS, both SSA triangles).
