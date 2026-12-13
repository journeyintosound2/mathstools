# KEEP IT TRUE: SOLVING EQUATIONS — teaching tool, Equations series tool 1, build 1 (tabs 1–3). Tool only

> Dated 2026-12-13. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Project docs `claude/keep-it-true-design.md`
> (this tool) and `claude/equations-series-plan.md` (the four-tool series).

`interactive-tools/stage-5/algebra/keep-it-true/` (tool-shell: edit `tools/tool-shell/src/keep-it-true.html`, then from
`tools/tool-shell/`: `python3 build.py src/keep-it-true.html ../../interactive-tools/stage-5/algebra/keep-it-true/index.html`).
No Firebase. localStorage `mmt.keepItTrue.v1`; `?tab=1|2|3` for one visit. Hook `window.__KIT__`.
MA5-EQU-C-01 (three-steps, one-fraction, word-problems); `?tab=2` is also listed under MA5-EQU-P-02 (fractions-more-steps).
The outcome tag turns to MA5-EQU-P-02 for two fractions, a fraction each side, or more than 3 moves (swap and collect not counted).
Third tool of the "Solving equations" series (after the two Stage 4 double number line tools).

* **THE IDEA: every line of working is true for the same answer, because every move is done to both sides.**
  The double number line is kept as the bridge, not the method (Jeff, 2026-12-13: "start on the double number line and fade it").
* **Tab 1 Choose the move** (kinds two, neg, brk, both, bbrk, always, mix). With Settings › Start on the double number line (on),
  the equation opens as ONE point (left side above, right side below, "LEFT SIDE / RIGHT SIDE" tags), the first moves are drawn on
  the line AND written (to scale at the answer's value; hops dashed for an x-term; ×/÷ show 0 and the equal parts; expand/collect
  keep the point and rename it), then "Over to the working" fades the line. `bridgeOf()` decides how many moves the line can carry
  (≤ 2 real moves, labels short, points ≥ 0.19 of the line apart, x-term jumps only when x > 0, ÷/× by 2–9 only); `dnlPlace()`.
* **Tab 2 Clear the fractions** (over, one, cross, two, mix): a "lowest common denominator" step rings every bottom, then ×LCD as a
  pill under EVERY term.
* **Tab 3 Words and formulas**: word problems (9 stories: consecutive numbers, think of a number ×2, ages, sharing, perimeter, gym
  fee, tickets, two hire plans) with let x = …, a bar model (to scale, labels kept readable; take-away end; two rows for the plans),
  the equation read from the bars, and the answer and check in the story. Formulas (v = u + at three ways, P = 2(l + w), trapezium
  area, F = 1.8C + 32 in decimals, C = 5(F − 32)/9, y = mx + c, I = PRN with R as a %, s = ½(u + v)t, P = 2l + 2w): the formula and
  its values as chips, substitute, tidy, solve, check.
* **THE BOARD IS A WINDOW ON THE WORKING**: the line being worked on is big; earlier lines rise and shrink above it; each move is a
  purple pill under both sides (dashed white for expand / collect / swap, and only under a side that changed). The = signs stay in
  one column for the whole question. Left side blue, right side green (the line's top and bottom).
* **CHOOSE THE MOVE**: at rest before a move, chips under the board: the move Next will make (filled), up to two other sensible
  moves (`altMoves`), and "Your own move…" (`parseMove`: −4, +3x, ×6, ÷(−2), expand, collect, swap; ×/÷ by the letter or 0 refused;
  a move that changes nothing refused; a path that gets long or huge refused). A choice is kept in `S.ch[line]`; the rest of the
  working follows the planner from there (`pathOf`). Key M opens your own move.
* After the moves: **Still true?** (substitute into the first equation, a wrong number one more, and a "which numbers make it true?"
  line of dots; for always/never, three numbers and all dots green or none), the optional **tempting mistake** (off: a move done
  to one side only, only the first term of a bracket multiplied, only the fractions multiplied by the LCD; each shown false at the
  answer), **Many paths, one answer** (on: your moves against the planned ones, or the planned path against the best other first
  move, preferring one with no fractions), the answer.
* Your own equation (tabs 1–2, `parseEq`): any one letter, brackets k(…), fractions (…)/d and x/d, decimals, up to 4 terms a side;
  true for every number / never true are recognised.
* Engine (MATHS section) is exact rationals; a side is a list of terms n / x / b (k(…)) / f (k(…)/d); `plan(eq)` is a good
  solver's next move; `applyMove`; `solveSet`. In decimal mode (formulas) a decimal coefficient is divided, not cleared.
* The board is keyframe scenes (`TL`, `blend`, `frameSprites`); Back reverses; `HIDE()` hooks are in for a later quiz.
* Verified: 13,500 generated questions (every line true at the answer, solved, alternatives true; harness in the session scratch),
  47 behaviour checks (start, choose a move, own moves and refusals, Back mid-flight, settings, tabs and keys, your own equation,
  lens, persistence, `?tab`), a layout walk of every step at 4 progress values for 3 questions of every kind at 1366×768, 1024×768,
  1920×1080, 1280×720 and 390 (nothing off the board, no text on text at rest, the chooser never on the picture, no NaN).
* Not built yet: tab 4 Inequalities and tab 5 Change the subject (build 2), the student quizzes and worksheet creator.
