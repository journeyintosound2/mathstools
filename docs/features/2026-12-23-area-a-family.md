# Area and Surface Area A — four student quizzes and two worksheet creators (2026-12-23)

Phase 4 of the Area, Surface Area and Volume series, for its first three teaching tools (*Cut It Up*, *Open It Out*, *Unroll It*). Filed under
**MA5-ARE-C-01** (Core): `areas-surface-areas`, `cylinder-formula`, `cylinder-composite`. Project docs: `claude/area-a-quiz-worksheet.md`,
`claude/area-volume-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. Nets quiz: **choose** the net at Sweet; from Mild **drag a face, and it folds up** to check.
2. Cylinders are sections **inside** the Nets and Surface Area worksheet, so there are two worksheet creators.
3. The worksheet prints **true-size nets**: a cube, a box, a triangular prism and a cylinder, one to an A4 page, with glue tabs.
4. From the series plan: tools show why a formula works, quizzes and worksheets ask students to apply it; answers in terms of π are mixed in from
   Medium (decimals at Sweet and Mild); a calculator switch in every quiz.

## Where it lives

| File | What it is |
|---|---|
| `tools/area-a-quiz/build.py` | Builds the four quizzes AND both worksheets' banks. Run it after a change to any of the three tools' maths, steps, board or hands, or to `parts/`, `pics.js` or `ws/` |
| `tools/area-a-quiz/parts/` | The quiz: head and hiding (`c1`), engine host (`c2`), inputs (`c3`), items (`c4`), question makers (`m_comp`, `m_net`, `m_cyl`), plans (`c6`), model panel (`c7`), marking (`c8`), card (`c9`), end (`c10`) |
| `tools/area-a-quiz/ws/` | The paper: `common.js`, `comp.js`, `nets.js` (with the true-size nets), `paper.css` |
| `online-quizzes/stage-5/measurement-space/area-and-surface-area/` | Built: `composite-areas`, `nets-and-prisms`, `cylinders-and-composite-solids`, `mixed` + `aaq/quiz-<scope>.js`, `aaq/quiz.css` |
| `tools/worksheet-frame/src/{composite-areas,nets-and-surface-area}.html` + `_cpa_core.js`, `_nsa_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . composite-areas nets-and-surface-area` FROM THE REPO ROOT |
| `worksheet-creators/stage-5/measurement-space/{composite-areas,nets-and-surface-area}.html` | Built: the worksheet creators |

Registry ids `area-a-<slug>-quiz`, saved names `area-a-<slug>-student-quiz`, masteryTopic `area-a-<slug>`. Test hooks `window.__AAQ__`, `window.__WS__`.

## Work done on the board

New for this site's quizzes: each engine is cut **with its HANDS section**, so the tool's own cutting, dragging and clicking works in the quiz.

- Every `addEventListener` in HANDS is rewritten to `HOOK.on(engine, element, type, fn)`. The quiz passes the event on only when that tool is on the
  board, its step is live and the question is open (`boardLive`). Three tools share one board without hearing each other.
- An item's `keepLive` names the step a student works on: `cut`, `move` or `whichq`. What they did (`WS` in `c7_model.js`) is kept with the question
  and put back when they return to it.
- **Cut it your way** (all levels): any way of cutting is right; the steps are written again for the way they chose, and so is the working.
- **Make it a net** (from Mild): Check marks the net with the tool's `checkNet` and then folds it up. Folding is put away until then, because it is the check.
- **Which aren't needed?**: click faces or surfaces; Check compares them with the context's `off` list.

## Exact answers

An area is `{ a, b }`, meaning a + bπ. `readPi` reads 36π, 48 + 33π, 9π/2, 4.5 pi, 2π × 5 and so on; `markPi` compares a and b, so the order and the
collecting don't matter. A decimal typed where the exact answer was asked (or the other way round), an unrounded answer, and 3.14 or 22/7 used for π
are free nudges. Known slips have their own message: the diameter for the radius, one hidden circle instead of two, the volume instead of the surface,
a triangle not halved, the path added on one side only.

A wrong line of working offered as a choice is worked out (`workVal`) and thrown away if it happens to come to the right number.

## The worksheet creators

- **Composite Areas**: A missing lengths · B cut it up, then add · C parts of circles · D shapes with curves · E shaded areas · F paths and borders · G
  plans and costs · H which working? (off) · I spot the mistake · J back to a length (Medium, Spicy) · K design it on a centimetre grid (off) · L fluency (off).
- **Nets and Surface Area**: A lengths on a net · B is it a net? · C finish the net on a grid (the key draws every place the face can go) · D face by
  face · E one strip and two ends · F the label · G cylinders · H joined solids · I pipes and holes (Medium, Spicy) · J in context (tick what counts) ·
  K spot the mistake · L backwards (Medium, Spicy) · **M make it: true-size nets (off)** · N fluency (off).

**True-size nets** (`netMM`, `svgNet`, `svgCyl`): cube 4 cm; box 5 × 3 × 6 cm; triangular prism with ends 5, 5, 6 cm (height 4), 7 cm long; cylinder radius
2.5 cm, height 7 cm. Each pair of edges that meet gets one tab, never over another face. The lengths are marked at Sweet; from Mild students measure
them. A 5 cm line on each page checks the print scale.

## Changed in Open It Out

- `docksFor`: a face carrying others could be offered several times in one place, turned different ways, and a drag took the first one. Now one
  place has one choice, the way that turns it least; turning on the spot isn't offered. Every net can still be reached (cube 11 of 11).
- "Is it a net?" gives the lengths room at the edge of the board.

## Checked

- About 6,300 generated questions in the last full run (8,400 before it): one right choice and four different ones, no slip that equals the answer, the right answer accepted (decimals; exact
  answers in both orders), no "?" left after checking, and no answer on the board before it.
- 442 "which working?" questions worked out separately; every wrong line comes to a different number.
- Every quiz and level played right through, right and alternately wrong: scores and payloads right, nothing typed in the payload.
- 57 checks with a real mouse and keyboard: cutting, "take away instead", dragging and clicking a face, wrong nets opened and fixed, surfaces, the π key.
- 1366×768, 1024×768, 1280×720, 1920×1080, 390×844: no sideways scroll, and no page scroll on a laptop.
- About 1,700 worksheet pages across levels, spacing and black and white: nothing past a card or a page. The nets measured in the browser (40, 50, 60, 70 and
  157.1 mm; circle 50 mm) and printed to PDF, one to an A4 page.
- Not checked: saving with a signed-in student, and a net printed on paper and folded.

## Not done here (integrator)
`build-home`, `build-links` (all pages), `build-pwa`, and the `?v=` re-stamp (`toolLinks.js`, `toolFamilies.js` and `mmtToolRegistry.js` changed). The menus of
this family's own nine pages are built; `build-links --check` shows 0 problems.
