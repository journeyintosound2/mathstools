# Trigonometry D — four student quizzes and the worksheet creator extended (2026-12-18)

Phase 10 of the trigonometry series. Everything here is for **MA5-TRG-P-02** (Path): the unit circle, exact values and
trigonometric equations (content statements `unit-circle`, `trig-equations`). Built from the teaching tools **One Ratio,
Two Angles** (Phase 9), **Any Triangle**'s Two answers? tab (Phase 7) and the older **Unit Circle Applications** (whose
code is NOT touched: only its build-links menus changed). Project docs: `claude/trig-d-quiz-worksheet.md`,
`claude/trigonometry-series-plan.md`.

Jeff's decisions (18 Dec 2026):
1. The Unit Circle and Graphs quiz and the Mixed quiz are listed under **Unit Circle Applications** (filling its empty quiz
   row); the Exact Values and Trigonometric Equations quizzes under **One Ratio, Two Angles**. All four only READ the tools'
   engines; neither tool changes.
2. **Trigonometric Equations at Sweet and Mild: click every solution** on the circle first. Typing the angles starts at Medium.
3. **Exact Values at Sweet: 30°, 45°, 60° and the axes only**; the other quadrants from Mild.
4. (Earlier) exact values are **chosen from cards at Sweet and Mild** (0, ½, 1/√2, √3/2, 1, 1/√3, √3, undefined, with a
   sign where it matters) and **typed at Medium and Spicy** in the Surds family's maths box with the √ key.
5. (Earlier) the existing Unit Circle worksheet creator is extended (special triangles, partner angles, two answers in a
   triangle), not a new one.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/trigonometry/trig-d-unit-circle-graphs.html` | Student quiz (scope `uc`, calculator on) |
| `…/trigonometry/trig-d-exact-values.html` | Student quiz (scope `ex`, **no calculator**) |
| `…/trigonometry/trig-d-equations.html` | Student quiz (scope `eq`, calculator on) |
| `…/trigonometry/trig-d-mixed.html` | Student quiz (scope `mix`: uc, ex, eq in turn) |
| `…/trigonometry/trd/quiz.js`, `trd/quiz.css` | The one engine the four pages load |
| `worksheet-creators/stage-5/measurement-space/unit-circle-trig.html` | Worksheet creator, extended (edited directly: its build parts are gone) |

Registry `trig-d-{unit-circle-graphs,exact-values,equations,mixed}-quiz` → tool `trig-d-<slug>-student-quiz`, masteryTopic
`trig-d-<slug>`, topic `measurement-space` (the `?v=` chain bumped). toolLinks: four "Student quiz" rows under MA5-TRG-P-02
after the worksheet creator (whose note now lists the new sections). toolFamilies: Unit Circle Applications folds in its
worksheet, The Unit Circle and Graphs and Mixed; One Ratio, Two Angles folds in Exact Values, Equations and the worksheet
at `?types=D,E,F,G,J`; `any-triangle/?tab=5` folds in Equations and the worksheet at `?types=J`. MMT_MENU_TEXT labels (the
two worksheet links with a query have their own). Homepage mini cards for the four quizzes.

## How it is built

`python3 tools/trig-d-quiz/build.py` (Trig C's pattern):
* cuts One Ratio, Two Angles (`ENG.ort`) and Any Triangle (`ENG.any`) out of their tool-shell sources by section comments
  (stand-ins for the saved state, `qKey`, `curStep`, `wake`; `HIDE` → `HOOK.hide`; refuses `localStorage`/`location.`);
  asserts every name the quizzes use. **Change either tool's engine → re-run build.py** (and rebuild the tool).
* joins `parts/d1…d8` and `pics.js`, writes the four pages from `shell.html` (keeping each page's mmt-links block),
  stamps `?v=`. quiz.css = the data quizzes' base.css + quiz-extra.css + both tools' CSS (scoped by
  `#boardCard[data-eng]`) + `extra.css` (the cards, the maths box, the circle to click, the list of angles).
* `pics.js` (PD): `circle` (the stick and P), `graph` (sin, cos, tan 0°–360°; axis numbers drawn AFTER the curves on a
  halo), `incl` (a line at θ, m = tan θ), `half` (the special triangles, sized to the triangle), `pick` (the circle with a
  point at every multiple of 30° and 45° to click). **A label with √ in it is drawn** (`radTxt`: a tick and a bar over the
  number), because the maths font's √ glyph sits high with no bar.

## The quizzes (ten a level)

* **The Unit Circle and Graphs:** Sweet — read sin, cos, tan off P (2 dp), positive or negative, the related angle (Q2),
  negative angles, read a graph, 180° − A (from the acute stick to its obtuse partner), the gradient. Mild — Q3 and Q4, tan,
  which quadrant from two signs, the other angle on a graph, more partners. Medium — any angle, past 360°, how many times a
  line crosses a graph (the line NOT drawn on the card: picture it from the axis), where tan is undefined, spot the mistake.
  Spicy — one coordinate and Pythagoras, where sin x = cos x, the angle from a gradient (negative too), no model.
* **Exact Values (no calculator):** Sweet — the diagonal and the height of the special triangles, a ratio read off the
  triangle, exact values at 30°, 45°, 60° and the axes from **cards** (no sign), the angle from its value, sin 30° = cos __°.
  Mild — cards with a **sign** (Q2–Q4), sin x = cos A, spot the mistake. Medium — **typed** in the maths box (1/√2 and √2/2
  both right; a decimal, √12, 2/4 or √3/√3 is a free nudge), negative angles, the axes (`undefined` key). Spicy — past 360°,
  expressions (sin²45° + cos²45°, tan 135° × tan 315°…), no model.
* **Trigonometric Equations:** Sweet — **click every solution** on the circle with the line drawn (sin and cos, positive
  values), how many solutions, which two quadrants (no model: a line shows them). Mild — click without the line (negative
  values, tan, the axes), the related angle. Medium — **type every angle** as a list (or No solutions): exact, calculator to
  the nearest degree (radians nudged), one step first (2 sin θ + 1 = 0), the sine rule's ambiguous case (two triangles or
  one), spot the mistake. Spicy — no model, no triangle at all, an angle from the area (both fit).
* Marking as Trig C: first check scores; a wrong first answer plays the model to the end; a free nudge never uses the
  attempt; every known slip has its own message (the sign, sin for cos, the other special angle, one angle of two, the wrong
  quadrants, 0° without 360°). Models: beside the question at Sweet and Mild, on request at Medium, none at Spicy; they stop
  before anything that would answer the question (partner angles stop at the acute stick; the related angle is masked when
  it IS a solution). The angle-from-a-value question (ex-ang) has no model before the answer: every special triangle shows
  its own angles. Wrong options in "what went wrong?" carry a reason as long as the right one.
* Payload: types[] object shape (`uc-*`, `ex-*`, `eq-*`) + `level:`, `scope:`, `model:n/total`, `calc:used|unused|off`.
  No typed answer is saved. Test hook `window.__TDQ__`.

## The worksheet creator (extended)

The printed letters now run A–L (`LT`); the internal keys never changed (the draw switches C, D, F still work).
* **D The special triangles** (new, key `K`, on): Sweet half a square (the diagonal, then every ratio of 45°), Mild half an
  equilateral triangle (the height, three ratios of 30° and 60°), Medium draw it yourself (the key draws it), Spicy exact
  sides of a bigger triangle (hypotenuse given, or the side next to the angle). Triangles in mm (`triSVG`; `labMM` draws roots).
* **F Partner angles** (was "Complementary and supplementary", key `E`): + tan(180° − A) = −tan A from Medium.
* **J Two answers in a triangle** (new, key `L`, off): Sweet both values from an exact sine; Mild the acute value, the
  obtuse value, can it fit; Medium the sine rule with one or two triangles (a sketch "not to scale"; the key draws the swing
  and B₁, B₂, `ambSVG`); Spicy no triangle, and the area rule backwards.

## Verified (Playwright, session scratch `/tmp/trig/tdq_*.mjs`, `ucw_*.mjs`)

* 3,200 generated items (four pages × four levels × 20 papers): exact values re-derived from sin/cos/tan, every clicked
  point and every typed solution checked against a 0.01° scan of the function, the ambiguous case and the area rule
  re-derived, no slip equal to the answer, no hyphen as a minus, cards only at Sweet/Mild and typed only at Medium/Spicy.
* Every page × level played right and wrong through the card (cards and sign, the maths box typed with the keyboard,
  clicking the circle, the list and No solutions): 930 checks at 1366×768, 1024×768, 1280×720 and 390×844; no answer on the
  card or the model before checking; score 7/10 with three wrong firsts; no typed answer in the payload.
* Worksheet: 480 K/L/E questions re-derived; 30 layouts (5 level sets × 3 spacings × colour/B&W, every type on, key on) with
  nothing past a page or wider than its card; no answers on student pages; PDF pages = preview; 390 with no sideways scroll.
