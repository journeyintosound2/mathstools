# NUMBERS OF ANY MAGNITUDE — FOUR STUDENT QUIZZES AND THREE WORKSHEET CREATORS

> Dated 2026-12-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Read first: `2026-12-16-scientific-notation.md`, `2026-12-16-rounding-significant-figures.md`,
> `2026-12-16-absolute-percentage-error.md` (the three teaching tools).
> Project docs `claude/magnitude-quiz-worksheet.md`, `claude/numbers-of-any-magnitude-plan.md`.

**MA5-MAG-C-01** (Core). Each tool now has its own quiz and its own worksheet creator, and there is a Mixed quiz.
**The topic is complete: three tools, four quizzes, three worksheet creators.** Ideas: `small-large` and
`scientific-notation` (Scientific Notation), `rounding` (Rounding and Significant Figures), `error` (Absolute and
Percentage Error); Mixed takes all four.

## ONE BUILD FOR EVERYTHING: `python3 tools/magnitude-quiz/build.py`
It writes the four quiz pages, `nmq/quiz.js`, `nmq/quiz.css`, the three worksheet banks
`tools/worksheet-frame/src/_nm{sn,rs,er}_core.js` and the three worksheet sources
`tools/worksheet-frame/src/{scientific-notation,rounding-significant-figures,absolute-percentage-error}.html`.
Then `python3 tools/worksheet-frame/rebuild.py . scientific-notation rounding-significant-figures absolute-percentage-error`
and `node tools/build-pwa.mjs`. **Change a tool's maths → re-run both builds.**

* **The cut.** Each tool is cut from its tool-shell source from the first helper after `"use strict";`
  (the quizzes: to the bar `THE WORKING, THE QUESTION CARD, THE STEP TEXT`, so maths, state, steps, board and scenes;
  the worksheets: to `THE STEPS`, maths and state only) and wrapped in its own factory,
  `ENG.sn / ENG.rsf / ENG.err = (function(HOOK){ …; return { get makeQ(){…}, … }; })(HOOK)`, so the three engines
  share one page (the Mixed quiz) without their names clashing. Every top-level name is exported, including each name
  of a one-line `let ST = [], IDX = {}, WL = [];` (the build splits those at the top-level commas: missing them was a
  real bug, `IDX` undefined). The saved settings and the address are replaced with stand-ins, `$` comes from the hook
  and the tool's `HIDE` (identity in the tool) asks the quiz. The Size Line's estimate drag block is cut out (the quiz
  turns that step off). The build asserts the names it needs and that no localStorage or `location.` is left.
* **The Size Line's maths section has fewer decimal helpers** than the other two tools (no `addD`, `subD`, `roundAt`,
  `truncAt`, `fixStr`, `toF`, `absD`), so the Scientific Notation worksheet's bank also carries the rounding tool's
  maths, and every paper takes its decimal helpers from `ENG.rsf || ENG.err`. All three tools share one decimal shape
  `{ s, d, e }` (value = s × d × 10^e).

## The quizzes: four pages, one engine
`online-quizzes/stage-5/measurement-space/magnitude/{scientific-notation,rounding-significant-figures,absolute-percentage-error,mixed}.html`
+ `nmq/quiz.js` + `nmq/quiz.css`, from `tools/magnitude-quiz/parts/` (m1_head, m2_engines, m3_read, m4a_items (SN),
m4b_items (RSF, ERR), m4c_plans, m5_model, m6_marking, m7_card, m8_end), `shell.html`, `base.css` + `quiz-extra.css`.

* Registry `magnitude-<slug>-quiz` → tool `magnitude-<slug>-student-quiz`, masteryTopic `magnitude-<slug>`, topic
  measurement; `window.NMQ.scope` = sn | rsf | err | mix. Mixed takes questions from the three plans in turn, in a
  shuffled order. `spread()` keeps two of the same category apart.
* **Levels** (10 questions; the model fades and the questions move from the tool's own pictures to words):
  - Scientific Notation: **Sweet** km to m, write a big number, back to a decimal, a calculator display, the largest
    of four, multiply · **Mild** what a prefix means (µ, n), a measurement with a prefix in scientific notation, the
    smallest of four (negative powers), divide and negative powers, spot the mistake · **Medium** bigger prefix steps,
    which order (some decimals; four numbers lettered P–S, choices are orders of letters), tidy the answer, estimate,
    how many times bigger · **Spicy** real measurements in order, light, cells and planets to 3 significant figures
    (calculator), estimate, spot the mistake. No model.
  - Rounding and Significant Figures: **Sweet** nearest 10, 100, whole, 1 d.p., exactly halfway, a real measurement,
    count significant figures, 1–2 s.f., truncate · **Mild** 2 d.p., numbers that carry, a 0 at the end that counts,
    three units, truncate or round, spot the mistake · **Medium** 3 d.p., zeros that count (0.0996 ≈ 0.10), every
    kind of zero, round at the end (calculator) · **Spicy** carrying, zeros, s.f. in scientific notation, two
    round-at-the-end problems, truncate, spot the mistake.
  - Absolute and Percentage Error: **Sweet** precision of a ruler, cylinder, scale and digital display, reading,
    absolute error and the limits, which is more precise · **Mild** thermometers, digital displays, first percentage
    errors (exact), spot the mistake · **Medium** instruments in words, percentage errors to 2 d.p., which is more
    accurate, precision from ± · **Spicy** percentage errors, which is more accurate, the measurement from its
    percentage error, the shortest length for 1%, spot the mistake.
* **The model** is the tool's board for THIS question (the size line, the digits travel, the number line, the digit
  tiles, the instrument or the double number line), beside it at Sweet and Mild, behind "Show the model" at Medium
  (`model:n/total`), none at Spicy. Each item names a `stop` step (a step id, a list of ids = the furthest one
  present, or "last"); `limitStep()` holds the model there until the question is settled, so the answer is never
  drawn early (a rounding model at its stop shows the two marks either side, which is the method). A wrong first
  answer plays it to the end. The tag and "Stuck? You can ask for the …" use one `viewName(it)`.
* **Answers.** A number box (thin spaces, commas, ≈ and a unit are all fine), two boxes for the limits, a percentage,
  a whole number, or scientific notation in a maths box (× 10, then ^ goes up into the power, the right arrow comes
  back down; the keypad has × 10ⁿ, the power key, − and the arrows) with a live "reads as". Free nudges: unreadable,
  calculator E notation, a decimal where scientific notation was asked (and the reverse), a front number outside 1 to
  10, too few significant figures in the front number, unrounded, the wrong number of decimal places (7.5 for 7.50),
  an unrounded percentage, two limits the wrong way round. Slips with their own message: counting the zeros, the wrong
  sign on the power, multiplying the powers, truncating, the other side of halfway, the wrong level, counting every
  digit, ignoring a 0 at the end, the gap between the numbers as the precision, a whole division as the error,
  dividing the wrong way, forgetting × 100.
* **The calculator** (top bar switch, C key, "Calculator" beside Check; `?calc=0` hides it): + − × ÷, brackets,
  `×10ˣ` (types ×10^; "e" on the keyboard too), x^y, Ans, results past 10¹⁰ or under 10⁻⁴ shown in scientific
  notation, and Put in answer (into a plain box, or split into front number and power in the maths box). Choice
  remembered in `mmt.magnitudeQuiz.calc`; `calc:used|unused|off` saved.
* Payload: types[] in the object shape (sn-*, rd-*, sf-*, er-* categories, labels in `CAT_NAMES`) + `level:`,
  `scope:`, `model:`, `calc:`. No typed answer is saved. Test hook `window.__NMQ__`.
* Plain-text powers in the tools' context sentences (1 × 10⁻⁷) are set as maths by `mathText()`, in the question and
  the feedback.

## The worksheet creators
`worksheet-creators/stage-5/measurement-space/{scientific-notation,rounding-significant-figures,absolute-percentage-error}.html`
on the worksheet frame (rebuild.py MAP cores `nmsn`, `nmrs`, `nmer`). The sources are GENERATED: `ws/page.html` (the
Zero Product page's controls, with the subtitle and notes filled in per sheet by build.py) + `ws/paper.css`; the
cores = the tool's maths + `ws/common.js` (gen, the generic card `card(q0)` with `ans(L)` by scaffold level, the
answer helpers LINE / NUMB / SCIB, the spot-the-mistake working, `startPage()` = the WSFrame call and the
`?levels=&types=&key=1` presets) + `ws/sn.js`, `ws/rsf.js` or `ws/err.js` (the makers, pictures and TYPES).

* Scaffold: "Working space" faded by level (Sweet the fullest frame, Mild frames, Medium and Spicy lines), always the
  frames, or lines only.
* **Scientific Notation:** A the digits travel (a place value strip in mm; the key draws the move) · B write in
  scientific notation (prefix measurements at Medium; 45 × 10³ to tidy at Spicy) · C back to a decimal (calculator
  displays from Medium) · D prefixes (a printed prefix line at Sweet and Mild; the key draws the steps) · E put them
  in order (four lettered numbers) · F multiply and divide (estimate first at Spicy) · G in context · H how many times
  bigger · I spot the mistake · J fluency (off).
* **Rounding and Significant Figures:** A the nearer mark (a zoomed number line; halfway printed at Sweet; the key
  marks halfway and the arrow) · B round to a level of accuracy · C count significant figures (digit tiles to shade
  at Sweet and Mild; the key shades them) · D round to significant figures (scientific notation at Spicy) · E one
  measurement, three units (a table) · F truncate or round (a table) · G round now or at the end (someone's early
  rounding to compare) · H spot the mistake · I fluency (off).
* **Absolute and Percentage Error:** A read the scale (rulers, cylinders, thermometers, scales zoomed in between two
  numbered marks; digital displays from Medium) · B absolute error and the limits (the scale printed at Sweet and
  Mild; the key shades half a division either side) · C percentage error (a double number line at Sweet; exact at
  Sweet and Mild, 2 d.p. after) · D which is more accurate (a table) · E which is more precise · F work backwards ·
  G spot the mistake · H fluency (off).
* Beside a picture a label gets its own line and the boxes go under it (`.gfig .col .ptAns > .wd:first-child`).
  Unit labels sit above the right end of a horizontal scale (they collided with the end number).

## Listings
toolLinks "Student quiz" and "Worksheet maker" rows under MA5-MAG-C-01 (before the whole-topic quiz and worksheet);
`MMT_TOOL_FAMILIES`: each tool = its worksheet, its quiz and Mixed; `MMT_MENU_TEXT` for the seven pages; homepage quiz
and worksheet mini cards; registry `?v=` chain bumped.

## Verified
Quizzes: 1,600 generated items over every page and level (no undefined/NaN, one right choice, distinct choices, every
model drawn to its stop and none stopping at its last step), every page × level played to 10/10 and with a wrong
answer on every other question (5/10, an int box refusing a decimal as a free nudge), the answer never on the board
at the stop (the two neighbouring marks of a rounding line are the method), 24 marking rules (scientific notation
forms, decimal places, percentages, units, commas), the payload keys, the calculator (keyboard, ×10ˣ, Put in answer
into the maths box), layouts at 1366×768, 1024×768, 1920×1080, 1280×720 and 390 (1,600 frames, no page scroll on
desktop before or after checking; a short-screen rule, `max-height:760px`, tightens a card with no model so a settled
Spicy question and its feedback fit at 1280×720).
Worksheets: every level, three spacings and three scaffolds, key on, twice each (nothing past a page or wider than its
card, no undefined/NaN), 390 with no sideways scroll, pages looked at for all three.
