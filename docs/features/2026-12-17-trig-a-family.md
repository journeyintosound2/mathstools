# Trigonometry A — four student quizzes and the Right-Angled Trigonometry worksheet creator (2026-12-17)

Phase 2 of the trigonometry series. Everything here is for **MA5-TRG-C-01** (Core): *applies trigonometric ratios to
solve right-angled triangle problems* (content statements `constancy`, `right-triangles`). Built from the teaching tool
**Same Angle, Same Shape** (Phase 1, `interactive-tools/stage-5/measurement-space/same-angle-same-shape/`). Project docs:
`claude/trig-a-quiz-worksheet.md`, `claude/trigonometry-series-plan.md`.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/trigonometry/trig-a-name-the-sides.html` | Student quiz (scope `ns`) |
| `…/trigonometry/trig-a-find-a-side.html` | Student quiz (scope `side`) |
| `…/trigonometry/trig-a-find-an-angle.html` | Student quiz (scope `ang`) |
| `…/trigonometry/trig-a-mixed.html` | Student quiz (scope `mix`: ns, side, ang in turn) |
| `…/trigonometry/tra/quiz.js`, `tra/quiz.css` | The one engine the four pages load |
| `worksheet-creators/stage-5/measurement-space/right-angled-trigonometry.html` | Worksheet creator (frame; core `trra`) |

Registry `trig-a-{name-the-sides,find-a-side,find-an-angle,mixed}-quiz` → tool `trig-a-<slug>-student-quiz`, masteryTopic
`trig-a-<slug>`, topic `measurement-space`. toolLinks rows under MA5-TRG-C-01 (four quizzes and the worksheet, after the
teaching tool); toolFamilies folds them into the tool's row; MMT_MENU_TEXT labels; homepage mini cards (four quizzes and
the worksheet). The whole-topic `trigonometry-a.html` quiz and worksheet are unchanged and still listed.

## How it is built

`python3 tools/trig-a-quiz/build.py` (Data C's pattern):
* cuts the tool's engine out of `tools/tool-shell/src/same-angle-same-shape.html` into `ENG.tr`, with stand-ins for the
  saved state, `save` and `setTab`; `HIDE` → `HOOK.hide`; the Unit Circle link made absolute. It asserts the HIDE hooks
  and every name the quizzes use. **Change the tool's engine → re-run build.py** (and rebuild the tool).
* The tool gained these HIDE hooks (identity in the tool): the sweep label `v:sw`, the calculator cards `v:sc`, `v:cres`,
  `v:ans`, `v:dms`, the ratio card rows `v:r1/r2/r3`, the 1-triangle labels `v:s`, `v:c`, `v:t`, `v:big`.
* joins `parts/c1…c8` and `pics.js` (`PC.tri`: a triangle laid out by search so every label fits; clickable sides for
  naming, pick mode, paper slots), writes the four pages from `shell.html`, stamps `?v=`.
* writes the worksheet source `tools/worksheet-frame/src/right-angled-trigonometry.html` and the bank `_trra_core.js`
  (engine + pictures + the quizzes' makers + `ws/common.js` + `ws/tr.js` + `ws/paper.css`); then
  `python3 tools/worksheet-frame/rebuild.py . right-angled-trigonometry` (MAP entry added).

## The quizzes

* **Ladders (ten questions, lesson order):** Name the Sides and Ratios — name the three sides by clicking each side
  (cycles hyp → opp → adj, keys H/O/A), pick a side, ratios as fractions (boxes; equivalent fractions accepted), which
  ratio, why similar triangles share their ratios, ratios on the calculator, spot the mistake; Medium adds the triangle's
  own letters and Pythagoras first; Spicy one ratio from another, the other angle, compare without a calculator.
  Find a Side — unknown on top (multiply), then underneath (divide), the equation to write, minutes from Medium,
  contexts, two sides in a row, spot the mistake; a frame for each step at Sweet (`x = [ ] × sin A`, `x ≈ [ ]`).
  Find an Angle — the inverse key alone, then two sides to an angle (nearest degree, then nearest minute in two
  boxes), decimal degrees ↔ degrees and minutes, the other angle (90° − θ), contexts, spot the mistake.
* **The model** is the tool's own board for THIS question, beside it at Sweet and Mild, on request at Medium
  (`model:n/total`), none at Spicy. It stops before the answer (Sweet: at the calculator card; else at the equation;
  angles: at the inverse step / before the sweep lands) with every answer figure masked "?"; a wrong first answer plays
  it to the end. Naming questions use the tool's Name the sides tab on ANOTHER triangle, so it never names the sides of
  the one asked.
* **The calculator** is the MMT-100AU, docked beside the question (`/calculator/?embed=1` in an iframe; switch in the top
  bar, C key, draggable, sized 10:19). **Put in answer** copies `MMTCalc.value` (new getter, with `MMTCalc.form`) into the
  box last used; into a degrees-and-minutes pair it puts the degrees and the minutes to 2 d.p. Once a question is
  checked the model's "▶ Press them on the calculator" chip plays the keys on it (hidden while locked).
* **Marking:** first check scores; free nudges for unreadable input, radians (`RADMSG`), the ratio rounded to 2 d.p. too
  early, decimal degrees where minutes were asked, decimal minutes, repeated names; slips (each its own message): divided
  instead of multiplied and back, upside down, another ratio, the other angle, minutes typed as a decimal, the ratio
  rounded to 1 d.p. Slips are matched at the student's own precision. types[] object shape `tr-*` (21 categories) +
  `level:`, `scope:`, `model:`, `calc:`. No typed answer is saved. Test hook `window.__TRQ__`.

## The worksheet

Sections A name the sides (hyp/opp/adj in a box on each side of a triangle drawn in mm; Medium the triangle's letters;
Spicy two angles, named from α) · B write the ratios (fraction boxes Sweet/Mild; Medium Pythagoras first or letters;
Spicy one ratio from another) · C same angle, same ratios (a table: the triangle, 2× and 3× (Mild 3× and 10×), sides and
ratios to fill; Medium why; Spicy a similar triangle's side) · D the calculator (four values; minutes at Medium; Spicy
which is bigger) · E which ratio (circle) · F find a side, unknown on top · G unknown underneath · H find an angle (nearest
degree, then minute) · I degrees and minutes · J in context (drawn at Sweet/Mild; "sketch it first" box at Medium/Spicy)
· K spot the mistake (circle, then fix it) · L fluency (off). F–H fade: Sweet a frame for every step ("The 8 cm side is
the ___ · x is the ___ · So: ___ 63° = x ÷ ___ · x = ___ × ___ ≈ ___ cm"), Mild the equation, Medium/Spicy lines.
Worked example: a ladder 6 m at 70° (x = 6 × sin 70° ≈ 5.6 m) and back to the angle. Key with reasons; the naming key
writes hyp/opp/adj in the boxes.

## Verified

Quizzes: 60 papers per level per page with no problem (finite answers, one right MC option, distinct options, reasons);
every page × level played through the UI with questions 1, 4, 7 wrong then fixed (≈384 checks: no answer on screen before
checking, first-check scoring, 7/10, certificate); marking unit checks; the calculator dock (opens, MMT-100AU value,
Put in answer), the keys chip hidden before checking and playing the right value after; the save payload (tool,
masteryTopic, levelKey, object types, calc:used, whitelisted keys, no typed answers); no page scroll at 1024×768,
1280×720, 1366×768, 1920×1080, no sideways scroll at 390. Worksheet: 1,920 generated questions (every maker × level)
with no throw or bad text and every drill answer re-derived (calculator values, k × sin, k ÷ cos, inverses, degrees and
minutes, the similar-triangle table); 52 layouts (5 level sets × 3 spacings × 3 answer spaces × colour/B&W × 2) with
nothing past a page or wider than a card, the key mirroring the paper, no answers on student pages; PDF pages = preview;
390 wide with no sideways scroll.
