# Quiz scan: checks for every whole-topic quiz

Made for the scan of 26 December 2026 (`docs/features/2026-12-26-whole-topic-quiz-scan.md`). Run the parts that fit after any change to a question bank, a
picture engine, `online-quizzes/stage-4/topic-quiz/` or `s1.js` … `s5.js`, `k.js`. They need Python with Playwright, and a plain server at the repo root:
`python3 -m http.server 8765`. Results go to `/tmp/quiz-scan` (`QS_OUT`). Nothing here is part of the site.

| Script | What it does | Try |
|---|---|---|
| `gen.py N [pages]` | makes N questions of every type and keeps their words and answers in `gen.json` | `gen.py 25` |
| `rules.py gen.json` | words that point at something not there: a picture, another part, a drawing task; junk text | after `gen.py` |
| `mc.py gen.json` | multiple choice: the same option twice, an answer that stands out by its length | after `gen.py` |
| **`own.py N [pages]`** | **types the answer the quiz shows back into its own marker.** Every one must be right. With a third word (`own.py 6 . var`) it types it in other ordinary ways: with the unit, `x` for ×, a comma, capitals | `own.py 12` |
| **`bad.py N [pages]`** | types answers that are nearly right. None may be marked right | `bad.py 12` |
| `dom.py N width height [pages]` | draws the questions on the real page: missing or empty pictures, labels cut off or on top of each other, small labels, sideways scroll | `dom.py 2 390 844` |
| `odd.py N [pages]` | pictures drawn much smaller or emptier than the others of their type | `odd.py 14 stage-5` |
| `graph-window.mjs N` | every point of a number-plane picture inside its grid, and the y-axis in it | `node graph-window.mjs 100` |
| `four.py N` | on a phone, four lettered graphs are four answer buttons: right one marked right, labels big enough, back to one picture when the screen grows | `four.py 5` |
| **`same.py N [pages]`** | two choices with the same picture, so that a right answer could be marked wrong | `same.py 300 stage-5` |
| `play.py [pages]` | start screen → skip through → result screen; the teacher's link → straight into question 1 | `play.py` |
| `many.py page type n out.png [width] [after]` | a sheet of n questions of one type, to look at | after `gen.py` |

`older-five/` is for the five Stage 4 quizzes with engines of their own (Integers, Fractions Decimals Percentages, Algebraic Techniques, Equations, Angle
Relationships): `g_*.py` work every answer out again from the words on the page, `t_*.py width height language` play them through, `t_first.py language` tries every way of winning back a mark after a wrong first try, and `saves.py` signs in to a
stand-in for the cloud and prints what each one saves (one record each, no typed answers).

**Look as well as run.** The rules find what they were told to look for; the pictures of a new or changed type still need a look (`many.py`).
