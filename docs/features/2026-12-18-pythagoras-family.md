# Pythagoras' theorem — four student quizzes and a worksheet creator (2026-12-18)

Phase 12 of the trigonometry series. Everything here is for **MA4-PYT-C-01** (content statements `define`, `problems`),
built from the Stage 4 teaching tool **Squares on the Sides** (Phase 11). Project docs: `claude/pythagoras-quiz-worksheet.md`,
`claude/squares-on-the-sides-design.md`, `claude/trigonometry-series-plan.md`.

Jeff's decisions (18 Dec 2026):
1. **Four quizzes:** The Hypotenuse and the Theorem · Find a Side · Right-Angled? (the converse and triads) · Mixed, with
   word problems spread through all four at Medium and Spicy.
2. **At Sweet and Mild the cut-and-move proof is a puzzle:** students drag the pieces of the square on the shorter side
   (cut through its centre into four) and the other small square into the square on the hypotenuse, without turning them.
3. **Year 8 answers are decimals;** an exact square root (√41) is asked for, and accepted, from Medium.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-4/measurement-space/squares-on-the-sides/the-theorem.html` | Student quiz (scope `thm`) |
| `…/squares-on-the-sides/find-a-side.html` | Student quiz (scope `side`) |
| `…/squares-on-the-sides/right-angled.html` | Student quiz (scope `conv`) |
| `…/squares-on-the-sides/mixed.html` | Student quiz (scope `mix`: thm, side, conv in a fixed pattern) |
| `…/squares-on-the-sides/pyq/quiz.js`, `pyq/quiz.css` | The one engine the four pages load |
| `worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html` | Worksheet creator (sections A–M) |

Registry `pythagoras-{the-theorem,find-a-side,right-angled,mixed}-quiz` → tool `pythagoras-<slug>-student-quiz`,
masteryTopic `pythagoras-<slug>`, topic `measurement-space`, Stage 4 (the `?v=` chain bumped). The older whole-topic quiz
(`pythagoras-quiz`, tool `pythagoras-student-quiz`) is unchanged and still listed. toolLinks: the worksheet maker and four
"Student quiz" rows under MA4-PYT-C-01 before the whole-topic quiz. toolFamilies: Squares on the Sides folds in the
worksheet and the four quizzes. MMT_MENU_TEXT labels for all five. Homepage mini cards (one worksheet, four quizzes).

## How it is built

`python3 tools/pythagoras-quiz/build.py` (the Trig A pattern): it cuts the tool's engine out of
`tools/tool-shell/src/squares-on-the-sides.html` by section comments (asserting each hook), joins `parts/c1…c8`, `pics.js`,
`shell.html`, `extra.css`, and writes the four pages, `pyq/`, and the worksheet core `tools/worksheet-frame/src/_sqs_core.js`
(engine + `pics.js` + the quiz's makers + `ws/common.js` + `ws/py.js`). Then
`python3 tools/worksheet-frame/rebuild.py . squares-on-the-sides` (run from the repo root; MAP entry `sqs`).
**Change the tool's engine → rebuild the tool, then re-run build.py and rebuild.py.**

Tool changes for this phase (in the tool source, tool rebuilt):
* `HIDE("v:…")` hooks on the answers the model would show (tab 4's x and the calculator card, tab 2's side lengths and
  areas, tab 3's fill card). Identity in the tool; "?" in the quiz until the question is settled.
* **Bug fixed:** a builder's corner or a garden-frame question could put the diagonal in any position, so "Is the corner a
  right angle?" was sometimes answered about a different angle. The diagonal (the measurement across the corner) is now
  always the third and longest; only the shade sail's three edges come in any order.

## The quizzes

Ten questions a level; the tool's model for THIS question beside the card at Sweet and Mild, on request at Medium
(`model:n/total`), none at Spicy; it stops before the answer and a wrong first answer plays it to the end. The MMT-100AU
calculator docks beside the question (Put in answer). First check scores; free nudges (unreadable, too few or too many
decimal places, a rounded decimal where √n was asked, √n where a decimal was asked); every known slip has its own message.

* **The Hypotenuse and the Theorem:** click the hypotenuse (Sweet and Mild, turned and flipped), by its letters (Medium),
  from words or two angles (Spicy, including a triangle with no right angle); why it is the longest side; the squares on the
  sides (areas, then side lengths, then a side from two areas); the tilted square on a grid (big square less four triangles);
  **the puzzle** (Sweet and Mild): drag five pieces into the purple square (snap within a tolerance, arrow keys and Enter,
  "Do it for me" which marks it helped), then the question; the theorem for any letters, rearranged, in words; contexts;
  spot the mistake. `puzzle:n/m` records puzzles done by hand.
* **Find a Side:** triads with a frame for each step (x², then x) at Sweet; whole sides to 1 decimal place, a shorter side,
  between which whole numbers at Mild; decimals to 1 or 2 decimal places, **exact square roots** (a √ key beside the box;
  √41, 2√10 and sqrt(41) accepted), contexts, problems in words from Medium; two steps and spot the mistake at Spicy.
* **Right-Angled?:** which side to test, square and compare (frames), right-angled or not, then right, acute or obtuse with
  decimal sides, which angle is the right angle, triads (multiples, decimals that fit but aren't a triad, complete a triad),
  a builder's corner, a garden frame, a shade sail, spot the mistake.
* **Mixed:** thm, side, conv in turn.

types[] object shape `py-*` (26 categories) + `level:`, `scope:`, `model:`, `calc:`, `puzzle:`. No typed answer is saved.
Test hook `window.__PYQ__`.

## The worksheet creator

Sections A The hypotenuse (trace it; letters; words) · B Squares on the sides · C The tilted square on a grid (full width,
picture beside the frame) · D **Cut and move, to cut out and paste**: the triangle, the square on one shorter side printed
with dashed cut lines through its centre into pieces 1–4, the other small square as piece 5, the empty purple square on the
hypotenuse; the key shows the pieces in place · E The theorem in symbols and words · F Find the hypotenuse and G a shorter
side (Sweet: x² = □² + □², x² = □ + □ = □, x = √□ = □ with a drawn radical; Mild: two lines; then working lines) ·
H Exact values and estimates (□ < √40 < □; x exactly and to 1 decimal place) · I Is it right-angled? (frame + circle right /
not; right, acute, obtuse from Medium; contexts at Spicy) · J Pythagorean triads · K Problems (a labelled triangle at Sweet
and Mild; a box to draw the diagram first at Medium and Spicy) · L Spot the mistake (+ Fix it) · M Fluency (off). Worked
example: a ladder 5 m long with its foot 1.4 m out (h² = 25 − 1.96 = 23.04, h = 4.8 m). Test hook `window.__WS__`.

## Verified (Playwright)

* Quizzes: 4,800 generated items over every page and level (text, one right distinct MC option, surd rules, sides
  re-derived, no slip equal to the answer, Sweet all whole numbers); every page × level played through the card (every
  third question wrong first; 698 checks, score 7/10, payload has no typed answer); a real-mouse puzzle drag (a wrong drop
  doesn't snap, every piece snaps home, the answer appears after, Do it for me, Enter on a focused piece) at 1366, 1024 and
  390; the calculator's Put in answer; 800 frames at 1366×768, 1280×720, 1024×768, 1920×1080 and 390 with no page scroll on
  desktop and no sideways scroll.
* Worksheet: every section × level generated (no undefined/NaN), papers at every level × density × answer space with
  nothing past a page or card, key = paper, no answers on student pages; PDF pages = preview; 390 with no sideways scroll.
* The tool: Phase 11's smoke and maths harnesses re-run (no fails).
