# Trigonometry B — three student quizzes, two worksheet creators and a clinometer lesson plan (2026-12-17)

Phase 5 of the trigonometry series. Everything here is for **MA5-TRG-C-02** (Core): *solves practical problems
involving right-angled triangles, including angles of elevation and depression and bearings* (content statements
`elevation-depression`, `bearings`). Built from the teaching tools **Look Up, Look Down** (Phase 3) and **Which Way?
True and Compass Bearings** (Phase 4). Project docs: `claude/trig-b-quiz-worksheet.md`, `claude/trigonometry-series-plan.md`.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/measurement-space/trigonometry/trig-b-elevation-depression.html` | Student quiz (scope `ed`) |
| `…/trigonometry/trig-b-bearings.html` | Student quiz (scope `br`) |
| `…/trigonometry/trig-b-mixed.html` | Student quiz (scope `mix`: ed and br in turn) |
| `…/trigonometry/trb/quiz.js`, `trb/quiz.css` | The one engine the three pages load |
| `worksheet-creators/stage-5/measurement-space/angles-of-elevation-and-depression.html` | Worksheet creator (frame; core `trel`) |
| `worksheet-creators/stage-5/measurement-space/bearings.html` | Worksheet creator (frame; core `trbe`) |
| `interactive-tools/stage-5/measurement-space/look-up-look-down/clinometer-lesson-plan.html` | 60-minute lesson plan, printable clinometer, recording sheet |

Registry `trig-b-{elevation-depression,bearings,mixed}-quiz` → tool `trig-b-<slug>-student-quiz`, masteryTopic
`trig-b-<slug>`, topic `measurement-space`. toolLinks rows under MA5-TRG-C-02 after the two tools (three quizzes, two
worksheets, the lesson plan); toolFamilies: Look Up folds in the ED quiz, the ED worksheet, Mixed and the lesson plan;
Which Way folds in the Bearings quiz, its worksheet and Mixed. MMT_MENU_TEXT labels; homepage mini cards (three quizzes,
two worksheets). The whole-topic `trigonometry-b.html` quiz and worksheet are unchanged and still listed.

## How it is built

`python3 tools/trig-b-quiz/build.py` (Trig A's pattern, two engines):
* cuts BOTH tools' engines out of `tools/tool-shell/src/look-up-look-down.html` and `which-way-bearings.html` into
  `ENG.lul` and `ENG.wwb` (stand-ins for the saved state; `HIDE` → `HOOK.hide`); asserts the hooks and every name the
  quizzes use. The SAS board CSS (identical in both tools) is shared; each tool's own CSS is scoped under
  `#boardCard[data-eng="lul"|"wwb"]`. **Change either tool's engine → re-run build.py** (and rebuild the tool).
* Which Way gained HIDE hooks in its board (identity in the tool): the distance (`v:dist`), east and north (`v:e`, `v:n`),
  the angle θ (`v:a`), the bearing label (`v:bear`) and the bearing back (`v:ret`).
* joins `parts/c1…c8` and `pics.js` (`PB.sight` side views with an exaggerated eye height, `PB.plan` plans with labels
  placed clear of each other and the lines, `o.tight` cropping, `PB.rose` compass roses with a live pointer and paper keys),
  writes the three pages from `shell.html`, stamps `?v=`.
* writes the worksheet sources `tools/worksheet-frame/src/{angles-of-elevation-and-depression,bearings}.html` and the banks
  `_trel_core.js`, `_trbe_core.js` (engines + pictures + the quizzes' makers + `ws/common.js` + `ws/el.js` or `ws/be.js` +
  `ws/paper.css`); then `python3 tools/worksheet-frame/rebuild.py . angles-of-elevation-and-depression bearings`.

## The quizzes

* **Elevation and Depression ladder:** Sweet — which lettered angle is the angle of elevation (from the horizontal), the
  angle of depression equals the angle of elevation (a number), which sketch matches the words (the wrong ones measure from
  the vertical, from the ground or at the other corner), a height or distance looking up, which equation, an angle to the
  nearest degree, looking down. Mild — the eye height (taken off or added back), 2 decimal places, the reason as a choice.
  Medium — words only, minutes, two sightings (walk towards a tower, two boats), spot the mistake. Spicy — two sightings
  across a street, minutes and 2 decimal places together, more mistakes.
* **Bearings ladder:** Sweet — read a bearing on a compass rose, set one by dragging the pointer (5° steps, arrow keys),
  true to compass (circle N/S, the angle, E/W) and back, back bearings turned round on the rose (below), which sketch (anticlockwise, from east
  anticlockwise as in maths class, from east clockwise), how far east and north, two legs given as directions. Mild —
  compass bearings to set, back bearings on the rose (true and compass), two legs on bearings, the bearing of the end.
  Medium — three digits typed, back bearings typed (true or compass, with the plan and both north lines), compass legs,
  the bearing back, spot the mistake. Spicy — everything from words, compass legs, the bearing back.
* **Back bearings at Sweet and Mild are DRAGGED** (Jeff, 17 Dec): "Standing at B, drag the pointer to show the bearing of
  A." No plan on the card (the rose is the picture of standing at B, drawn large; the model has both north lines). A
  readout under the rose names the pointer's bearing as it turns (`readout:"true"|"comp"`: three digits, or compass form
  for a compass question, so S50°E visibly becomes N50°W; due N/E/S/W by name). At Sweet a grey line already on the rose
  (`ref`) is the way you face on arriving at B, so turning round is pointing straight back along it; Mild has no grey line.
  5° steps (bearings are multiples of 5 there). Slips: the way you arrived, a quarter turn either way, the bearing
  reflected in the north line, one letter swapped (compass). `BEAR` gained `ref`, `readout`, `keyLab`; the card draws
  every rose through `roseSVG(s, o)` so the grey line survives a redraw.
* **The model** is the tool's board for THIS question (or for another bearing/sighting where showing this one would give
  the answer away: conversions and back bearings use another bearing, the sketch question another journey); beside the
  question at Sweet and Mild, behind "Show the model" at Medium, none at Spicy. It stops before the answer (`stop`), the
  answer values read "?" (`maskV`, `hideNums`); a wrong first answer plays it to the end.
* **No echo:** the generators never make a question whose answer is a number already in its words (`gen2`, `gen34`), and a
  tab-1 model never shows the answer's number (`modelTab1(stop, avoid)`).
* **Inputs:** `bear` (a rose with a draggable pointer, or three digits typed; 360 and fewer than three digits are free
  nudges), `comp` (N/S, the angle, E/W; an angle over 90° is a nudge), fields, degrees and minutes, choices, picture choices
  (sketches shrink together to fit a laptop screen, `--pcH`). A long explanation on a short screen is set smaller (`fbTight`).
* Payload: types[] in the object shape (ed-*/br-* categories) + `level:`, `scope:`, `model:`, `calc:`; no typed answer.

## The worksheets

* **Angles of Elevation and Depression:** A which angle (scene with lettered angles; Why from Mild) · B depression =
  elevation (the angle and the reason, or the reason as a choice) · C sketch it (choose the sketch at Sweet/Mild, draw your
  own at Medium/Spicy; Spicy writes the equation) · D a height or distance · E with the eye height · F the angle · G two
  sightings (drawn to scale by `twoPic`, frames for the two triangles) · H spot the mistake · I fluency (off). Frames fade:
  "Name the sides", the equation, the answer at Sweet; the equation at Mild; lines and a sketch box at Medium/Spicy.
  Worked example: Mia, a tree, 24 m, eyes 1.6 m, 35° → 18.4 m.
* **Bearings:** A read a bearing (true; compass too from Mild) · B draw bearings on a rose whose marks fade (every 10° with
  numbers, every 30°, N E S W, north only) · C true and compass both ways (one in each quarter) · D back bearings (both north
  lines at Sweet, draw the second at Mild, sketch at Medium/Spicy; compass bearings swap both letters) · E draw the journey
  from the words (the start and its north line printed in the right place at Sweet/Mild; the key draws the plan) · F east
  and north · G two legs (distance at Sweet; + the bearing at Mild; + the bearing back at Medium/Spicy; a drawn square root)
  · H spot the mistake · I fluency (off). Worked example: a ferry, 12 km on 060°, 5 km on 150° → 13 km, 083°.

## The lesson plan

`clinometer-lesson-plan.html` (the unit circle lesson plan's styling): hook on Up or down → make the clinometer → practise
inside (sighter, reader, recorder) → measure three objects outside → calculate (x = d × tan θ, then add e) and compare →
exit ticket (20 m, eyes 1.5 m, 38° → 17.1 m). Safety (never look at the Sun), differentiation (two sightings, percentage
error with the Absolute Percentage Error tool, why angles near 45° are the most reliable: 0.6 m per degree at 40° from
20 m, 0.9 m at 70° from 6 m), misconceptions table. The lesson itself runs to four pages; then the clinometer, two to a
page, its scale reading 0 in the middle (elevation on the eye-end half, depression on the other: the string hangs
straight down, the scale turns by θ); the recording sheet; and (Jeff, 17 Dec) a **two-sightings recording sheet** for
when the base can't be reached: a to-scale scene (A, B, the walk m, α, β, x, e), "How it works" (from A the base is
x ÷ tan α away, from B x ÷ tan β; they differ by m, so x = m ÷ (1 ÷ tan α − 1 ÷ tan β), height = x + e) with the
calculator keys, a table with a worked example row (10 m, 30°, 45°, e 1.5 m → 13.7 m → 15.2 m) and two objects, a
guess-check-and-improve table for students who don't use the algebra (example row: guess 12 → 20.8 − 12 = 8.8, too
small), and two reflection questions. Walk until β is at least 15° bigger than α. Seven printed pages. Built by a
one-off script (session scratch); edit the page directly (then `node tools/build-pwa.mjs --inject` if the PWA block is lost).

## Verified

Quizzes: 2,400 generated items with no bad output; every page × level played right (10/10) and with three wrong first
answers (7/10) at 1366×768, 1024×768 and 1280×720 with no page scroll and no answer on screen before checking (model
stepped to its limit), 390 wide; the rose dragged with a real mouse and stepped with the arrow keys; the save payload
(no typed answers). Worksheets: every type × level generated 20 times with no throw or bad text; 30 papers per creator
(every level set × 3 spacings × 2 answer spaces) with nothing past a page or wider than its card, key mirrors the paper,
no answers on student pages; PDF pages = preview; 390 with no sideways scroll. Lesson plan: 6 printed pages, no errors,
no sideways scroll at 1280 or 390.
Update (17 Dec, later): back bearings dragged at Sweet/Mild — 3,300 checks (every generated back bearing draggable, on a
5° step, grey line exactly opposite the answer at Sweet and none at Mild, no slip equal to the answer, the answer never in
the words; a real-mouse drag lands on the answer and the readout shows it in the right form; the arrival direction gets
its own message; 1366, 1024, 390); the earlier quiz and worksheet suites re-run with no failures. Lesson plan: 7 pages.
