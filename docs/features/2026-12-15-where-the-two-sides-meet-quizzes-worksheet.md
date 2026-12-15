# WHERE THE TWO SIDES MEET — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR

> Dated 2026-12-15. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Read first: `2026-12-14-where-the-two-sides-meet.md` (the teaching tool, Equations series Tool 2).
> Project docs `claude/where-the-two-sides-meet-quiz-worksheet.md`, `claude/where-the-two-sides-meet-design.md`,
> `claude/equations-series-plan.md`.

**MA5-EQU-P-01** `cubic` `inequalities` `monic-quadratic` (Path). Also listed: the Solve by Graphing quiz and the
worksheet's line sections (`?types=A,B,C`) under **MA5-EQU-C-01** `three-steps`; the Squares and Cubes quiz and the
worksheet's parabola sections (`?types=E,G,H&levels=medium,spicy`) under **MA5-EQU-P-02** `quadratic-methods`.
The family is complete: tool, three quizzes, one worksheet creator.

## The quizzes: three pages, one engine, BUILT from the tool
`online-quizzes/stage-5/algebra/where-the-two-sides-meet/{solve-by-graphing,squares-and-cubes,mixed}.html` +
`tsq/quiz.js` + `tsq/quiz.css`, written by **`python3 tools/two-sides-quiz/build.py`** from `parts/` (t1_head,
t2_read, t3_questions, t3b_sq, t3e_plans, t4_model, t5_marking, t6_card, t7_end), `shell.html`, `base.css` +
`kit-extra.css` (the Keep It True quiz's) + `quiz-extra.css`.

* **The cut.** build.py cuts the tool's engine out of `tools/tool-shell/src/where-the-two-sides-meet.html` from the
  section bar `MATHS (` to `THE WORDS, THE CARD, MOTION` (maths, sides as graphs, the steps, the board typesetter,
  the plane, the working) and the tool CSS between the `@QUIZ-CSS` markers, and asserts the names it uses (makeQ,
  derive, powSol, solveSet, subSideH, rootH, …). **Change the tool's engine → re-run build.py** (it also rewrites the
  worksheet's core). Fixed in the tool on the way: a cube root after a shift printed "−3 + −∛10" and "2 + −2"; the new
  `cubeAt(h, t)` writes "−3 − ∛10" and "2 − 2" (tool, quiz and worksheet all use it).
* Registry `two-sides-<slug>-quiz` → tool `two-sides-<slug>-student-quiz`, masteryTopic `two-sides-<slug>`; slugs
  solve-by-graphing, squares-and-cubes, mixed; `window.TSQ.scope` = graph | sq | mix. Mixed alternates the two
  pages' plans at the chosen level (graph on 1, 3, 5, 7, 9; squares and cubes on 2, 4, 6, 8, 10).
* **Levels** (10 questions). Solve by Graphing: **Sweet** values of each side, is this a solution, click where they
  meet, read x, a table · **Mild** brackets and negatives inside, the x between two values, how many (a picture),
  inequalities read from the graphs and the number line, keep it true · **Medium** parabolas (count, read), how many
  from the equation, inequalities solved · **Spicy** × or ÷ by a negative, how many from the completed square,
  estimating between grid lines, the k that makes lines parallel or the same. Squares and Cubes: **Sweet** x² = k
  (perfect squares, two answers), x³ = k (perfect cubes, one answer, negatives too), how many from a picture ·
  **Mild** ax² = k, x² + c = k, surds exact and 2 d.p., the first move, spot the mistake · **Medium** (x − h)² = k,
  ax³ + c = k, cube roots that aren't whole, complete the square (two answers / moved) · **Spicy** a(x − h)² + c = k,
  no solution, completing the square with surds, the k that gives one answer.
* **The model** is the tool's own board for THIS question, beside it at Sweet and Mild, behind "Show the model" at
  Medium (recorded `model:n/total`), none at Spicy. It stops before the answer (`stop` "answer" | "before:kind" |
  "nth:kind:n" | "last"); a graph that would show a meeting point stays locked until checked. Squares items from Mild
  may be a **Worked example** (other numbers, starting at "Solve it" in the working view) that swaps to the student's
  own question once it is checked. A wrong first answer plays it to the end. Feedback shows the working only at Spicy
  (the model shows it below that).
* **Answers**: a set typed with a ± √ ∛ or keypad (`readSet`: "3 or −3", "±3", "2 ± √5", "∛10", "x = …", No solution
  button; any order; preview drawn as maths), an inequality (sign buttons + a number), a point clicked on the plane, a
  number, or a choice. Exact where asked (a decimal for a surd is a free nudge); 2 d.p. where asked (an exact form or
  the wrong number of places is a free nudge; a cut-off decimal gets "Round, don't cut off"). Slips with their own
  message: only one of two square roots, ± on a cube root, ÷ a forgotten, c not undone, the wrong sign or h direction,
  an inequality sign not turned round, open vs closed.
* **Kinds** (types[] object shape): ts-values, ts-read, ts-howmany, ts-ineq, ts-moves, ts-estimate, sq-square,
  sq-cube, sq-howmany, sq-decimal, sq-moves, sq-mistake, sq-complete + `level:`, `scope:` and the model tag. No typed
  answer is saved. Test hook `window.__TSQ__`.
* The question card's plane is drawn by the quiz (`planeGeom`/`planeSVG`); `fitPlane` shrinks it (to 128 px) until
  the page fits on a laptop.

## The worksheet creator
`worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html` on the worksheet frame: source
`tools/worksheet-frame/src/where-the-two-sides-meet.html` + `src/_tsm_core.js` (MAP `'where-the-two-sides-meet'`,
core `tsm`). **`_tsm_core.js` is GENERATED by `tools/two-sides-quiz/build.py`**: a small head + the tool's MATHS,
SIDES AS GRAPHS and STEPS sections (so `derive` writes the key) + `tools/two-sides-quiz/ws_paper.js` (the makers, the
key working `kWork`/`wRow`, `gridC` graphs in mm, `nlW` number lines). Edit ws_paper.js or the src page, then
build.py, then `python3 tools/worksheet-frame/rebuild.py . where-the-two-sides-meet`, then `node tools/build-links.mjs`.

* Sections: **A** Each side is a rule (a table of five x values; Sweet prints the first column) · **B** Read where
  they meet (full width; Sweet both graphs drawn, Mild the left drawn, Medium/Spicy both to draw; x box + check line)
  · **C** One, none or every number (chips + why; small graphs at Sweet/Mild) · **D** Inequalities (Sweet/Mild from
  the graphs, Medium solve, Spicy × ÷ a negative; sign box, number box and a number line to draw on) · **E** Squares
  (Sweet "x = □ or x = □", Mild first move + lines, exact and 2 d.p. from Mild, Spicy no solution) · **F** Cubes
  (Sweet "x = □", negatives, ∛ exact and 2 d.p.) · **G** Parabolas (Sweet/Mild: graphs drawn, count and read, two
  columns wide; Medium: from the completed square, how many and why; Spicy: complete the square) · **H** Estimate then
  exact (extra; a zoomed grid with tenths, any estimate within 0.1) · **I** Spot the mistake (Sweet/Mild only +√, ± on
  a cube root; Medium/Spicy √ of each part, an inequality sign not turned round) · **J** Fluency (extra).
* Working space select: faded by level (default) · always the frames · lines only. The key draws every graph, rings
  where they meet, fills the tables (the matching column highlighted), draws the number line and sets out the tool's
  own working = under = with the check.
* Worked example: x² − 1 = 8 with graphs (meet at ±3) and by keeping it true, and one line on cubes.
* URL presets `?levels=…&types=…&key=1`. Test hook `window.__WS__`.

## Verified (Playwright)
Quizzes: 1,600 generated items per page (paper length, no undefined/NaN, one right MC with distinct options, the
canonical answer accepted, wrong answers refused, model present below Spicy), every level of all three pages played
right (120 items) and with a wrong first answer on every other item (score 5/10, the worked example swapping to the
student's question), the save payload whitelisted; no card or page overflow at 1366×768, 1920×1080, 1280×800 and
1024×768. Worksheet: 1,600 generated questions (linear answers substituted back, every square/cube/quadratic root
put back into its equation, Sweet roots whole), 40 configurations (levels × spacing × working space × colour × type
sets) with nothing past a page or card, key mirrors the paper, no answers on student pages; PDF pages = preview;
390 wide with no sideways scroll.
