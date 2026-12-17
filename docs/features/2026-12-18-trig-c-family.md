# Trigonometry C — four student quizzes and two worksheet creators (2026-12-18)

Phase 8 of the trigonometry series. Everything here is for **MA5-TRG-P-01** (Path): *applies trigonometry to solve
problems involving non-right-angled triangles and three-dimensional problems* (content statements `three-dimensional`,
`sine-cosine-area`). Built from the teaching tools **Inside the Box: Trigonometry in 3D** (Phase 6) and **Any Triangle:
Sine, Cosine and Area Rules** (Phase 7). Project docs: `claude/trig-c-quiz-worksheet.md`, `claude/trigonometry-series-plan.md`.

Jeff's decisions (18 Dec 2026):
1. **Right-angle trigonometry stays one of the four choices in Which rule?** (with the sine, cosine and area rules).
2. **At Sweet and Mild the 3D quiz has students click the three corners of the right triangle first.**
3. **No dropped height on the sine and cosine rules worksheet**: it is for proving the rules, not for using them. The
   paper asks for the pairs, the rule and the answer.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/trigonometry/trig-c-3d.html` | Student quiz (scope `td`) |
| `…/trigonometry/trig-c-sine-cosine.html` | Student quiz (scope `sc`) |
| `…/trigonometry/trig-c-area-which-rule.html` | Student quiz (scope `ar`) |
| `…/trigonometry/trig-c-mixed.html` | Student quiz (scope `mix`: td, sc and ar in turn) |
| `…/trigonometry/trc/quiz.js`, `trc/quiz.css` | The one engine the four pages load |
| `worksheet-creators/stage-5/measurement-space/trigonometry-in-3d.html` | Worksheet creator (frame; core `trtd`) |
| `worksheet-creators/stage-5/measurement-space/sine-cosine-and-area-rules.html` | Worksheet creator (frame; core `trsc`) |

Registry `trig-c-{3d,sine-cosine,area-which-rule,mixed}-quiz` → tool `trig-c-<slug>-student-quiz`, masteryTopic
`trig-c-<slug>`, topic `measurement-space` (the `?v=` chain bumped). toolLinks rows under MA5-TRG-P-01 after the two tools
and before the whole-topic Trigonometry C quiz and worksheet (which are unchanged). toolFamilies: Inside the Box folds in
its worksheet, the 3D quiz and Mixed; Any Triangle folds in its worksheet, Sine and Cosine Rules, Area Rule and Which Rule?
and Mixed; `any-triangle/?tab=5` has its own empty family. MMT_MENU_TEXT labels; homepage mini cards (four quizzes, two
worksheets).

## How it is built

`python3 tools/trig-c-quiz/build.py` (Trig B's pattern, two engines):
* cuts BOTH tools' engines out of `tools/tool-shell/src/inside-the-box.html` and `any-triangle.html` into `ENG.itb` and
  `ENG.any` (stand-ins for the saved state, `qKey`, `curStep`, `wake`; `HIDE` → `HOOK.hide`); asserts the hooks and every
  name the quizzes use. **Change either tool's engine → re-run build.py** (and rebuild the tool).
* joins `parts/c1…c8` and `pics.js` (`PC.solid` + `PC.solidLabels` boxes, pyramids and tents in the ITB camera, with
  labels placed along an edge by `at`; `PC.tri` triangles with the longest side as the base, `o.keyVal` green answers;
  `PC.tower` towers on flat ground, the view chosen so A, B and T are well apart, the north arrow in the corner away from
  the tower), writes the four pages from `shell.html`, stamps `?v=`.
* writes the worksheet sources `tools/worksheet-frame/src/{trigonometry-in-3d,sine-cosine-and-area-rules}.html` and the
  banks `_trtd_core.js`, `_trsc_core.js` (engines + pictures + the quizzes' makers + `ws/common.js` + `ws/td.js` or
  `ws/sc.js` + `ws/paper.css`); then `python3 tools/worksheet-frame/rebuild.py . trigonometry-in-3d sine-cosine-and-area-rules`.
* After `dropSteps` the model calls `E.linkLifts()` (Inside the Box's corner labels were drawn twice otherwise).

## The quizzes (ten a level)

* **Trigonometry in 3D:** Sweet — boxes and tents: click the three corners of the right triangle (a wrong right triangle is
  named and refused with the reason; after one wrong try "Show me the triangle" shades it; recorded as `td-find`), the
  first length squared kept exact, the diagonal, the angle with the floor. Mild — pyramids (edge, height, face angle), 2
  decimal places, a tower's height. Medium — no triangle given, minutes, a tower seen from two places (the distance apart,
  the angle after a walk). Spicy — **words first: choose the sketch that matches from four** (added 18 Dec, Jeff: "as in
  Trig B"; see below), bearings from a tower, the lengths in words only, spot the mistake (an edge used for the
  line on the floor, θ from the vertical, a face's slant height for the edge, rounding too early).
* **Sine and Cosine Rules:** Sweet — which side faces which angle, acute/right/obtuse from three sides, the sine rule with
  a full pair, the cosine rule, which equation. Mild — the third angle first, 2 decimal places. Medium — obtuse angles in
  the cosine rule, minutes, problems in words, spot the mistake. Spicy — words only, no picture, more mistakes.
* **Area Rule and Which Rule?:** Sweet — which angle goes in ½ab sin C, the area, which rule from a picture (right-angle
  trigonometry, the sine rule, the cosine rule, the area rule). Mild — 2 decimal places. Medium — obtuse angles, which rule
  from the words, a side from the area, spot the mistake. Spicy — all of it from the words.
* **Mixed:** td, sc, ar in turn at the level chosen.
* **The model** is the tool's board for THIS question; beside the question at Sweet and Mild, behind "Show the model" at
  Medium, none at Spicy. It stops before the answer (`limitStep`; the 3D model stops before the calculator step so no
  decimal is on screen), the answer values read "?" (`maskV`); a wrong first answer plays it to the end.
* **No echo:** never a question whose answer is a number already in its words (`echoes`).
* **Square roots are drawn** (`radify`: an SVG tick and a bar), never a typed √, in questions, working and explanations.
* Slips have their own messages (radians, an angle not opposite its side, rounding too early, the cosine rule's sign, the
  angle that is not between the two sides). Radian slips are only offered where they give a believable value.
* Payload: types[] in the object shape (td-*/sc-*/ar-* categories) + `level:`, `scope:`, `model:`, `calc:`; no typed answer.

## The worksheets

* **Trigonometry in 3D:** A find the right triangle (shade it; at Sweet "Its right angle is at □", from Mild "Triangle □,
  right angle at □" and "Why is that angle 90°?"; the key shades it) · B the first length squared, kept exact · C two steps
  in a box or a tent (a frame per triangle at Sweet: its name, then `AG² = □ + □² = □`, `AG = √□ ≈ □`) · D two steps in a
  pyramid · E angles in 3D · F towers and bearings (drawn at Sweet/Mild, a sketch box from Medium; the key draws the
  tower with the answer) · G spot the mistake · H fluency (off). At Spicy the pictures carry no lengths ("Write the lengths
  on the picture first."). Worked example: a 30 × 20 × 12 shoebox, triangle ACG shaded.
* **Sine, Cosine and Area Rules:** A sides and angles · B the sine rule, a side · C the sine rule, an angle · D the cosine
  rule, a side · E the cosine rule, an angle (acute, right or obtuse from the squares on alternate questions at Mild and
  Medium) · F the area rule (a side from the area on alternate questions at Medium/Spicy) · G which rule from a picture ·
  H which rule from the words · I spot the mistake · J fluency (off). Frames fade: the pair row (`side □ = □ faces ∠□ =
  □°`), the rule and the answer as boxes at Sweet; the lines named at Mild; lines from Medium; a box to sketch in at Spicy.
  **No dropped height anywhere.** Worked example: a = 9.5, A = 42°, B = 71° → b ≈ 13.4.

## Verified

Quizzes: 4,000 generated items (N = 25 per page × level) with no bad output; 1,290 answers re-derived independently;
every page × level played right (10/10) and with three wrong first answers at 1366×768, 1280×720, 1024×768 and 390 wide
(1,522 checks at 1366 with no fails), no page scroll and no answer on screen before checking; corner picking through the
real UI (a wrong triangle refused with its reason, "Show me the triangle"); the save payload (no typed answers).
Worksheets: 302 checks (every level × sections generated, nothing past a page or wider than its card, key = paper count,
no answers on student pages, no bad text); PDF pages = preview (5/5 and 10/10; 6/6 and 11/11); 390 with no sideways
scroll. After listing: build-links `--check` 0 problems; one Cloudflare line on every new page.


## Added later on 18 Dec: Spicy 3D starts with the sketch (Jeff)

At Spicy the 3D quiz gives the words only, so every Spicy 3D question now opens with **"First, sketch it: which sketch
matches the words? Click it."** Four sketches (`sketchOf`, `solidSketches`, `towerSkOpts` in `parts/c4a_td.js`):
* a solid: the right one and three wrong ones with a message each (the line taken along an edge instead of across the
  floor, the angle at the wrong corner, the height drawn up an edge);
* a tower: the right one, its mirror image (the bearing turned the wrong way), the angles drawn at the top (from the
  vertical), and the angles or the distances swapped (`PC.tower` options `mirror`, `top`, `swap`, `east`).
The picture and the answer box stay hidden until the sketch is chosen (`sketching(s)` in `c7_card.js`); a wrong choice is
refused with its message, and after one wrong try "Show me the sketch" picks it. Only the first choice counts, recorded as
`td-sketch` ("Sketch it first (3D)"). On a screen 981 px or wider the words sit on the left and the four sketches on the
right (`.qBody.sketching`, the card up to 1120 px). Labels on `PC.solid` and `PC.tower` now clear their edge by the
label's own width (they sat on near-upright edges).
