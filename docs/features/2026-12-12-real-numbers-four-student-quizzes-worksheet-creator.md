# REAL NUMBERS — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Dated 2026-12-12. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project doc `claude/real-numbers-quiz-worksheet.md`. The tool is in `2026-12-12-real-numbers-rational-irrational-indices.md`.

Indices series, tool 3: **MA5-IND-P-02** (Path, describe surds) with **MA4-FRC-C-01** (terminating and recurring
decimals, irrational numbers, fraction–decimal–percentage conversions) at Sweet and Mild.

## Quizzes
`online-quizzes/stage-5/number/real-numbers/{fraction-to-decimal,decimal-to-fraction,rational-or-irrational,mixed}.html`
+ `rnq/quiz.js` + `rnq/quiz.css`, **built by `python3 tools/real-numbers-quiz/build.py`** from `quiz-src.js`
(+ `base.css` = the Index Laws quiz's, `quiz-extra.css`, `shell.html`).
* build.py cuts the TOOL's MATHS section, "maths as HTML" up to THE WORKING, and THE BOARD up to MOTION, QUESTIONS
  out of `tools/tool-shell/src/real-numbers.html`, and asserts the `HIDE("tip:"` / `HIDE("t:"` hooks and the board
  functions it calls. **Change the tool's engine → re-run build.py** (then `node tools/build-pwa.mjs`).
* `window.RNQ.scope` = f2d | d2f | irr | mix (Mixed = 3 + 3 + 4). Registry `real-numbers-<slug>-quiz` → tool
  `real-numbers-<slug>-student-quiz`, masteryTopic `real-numbers-<slug>`.
* **The model:** the tool's board for THIS question (short division + remainder dial; place value chart, or the
  shifted tapes; the number line, the tilted square, pi rolled out, the sort). Beside the question at Sweet and Mild,
  on request at Medium (gate "Show the model", recorded `model:n/total`), **none at Spicy**. It stops at a limit step
  (`it.stop`) until the question is settled — before the whole number for a decimal, before the place value fraction,
  before the root lands, before the cards are placed — and a wrong first answer plays it to the end.
* **The ladder (10 a page):**
  - Fraction to decimal: Sweet halves to tenths, thirds and ninths, stop or repeat, dot notation, a percentage, which is
    larger · Mild sixths, elevenths, a block of two, a digit before the repeat, which fractions stop · Medium why 2s and
    5s, the longest block (q − 1), bigger denominators · Spicy a numerator that makes 7ths stop, a fraction between two
    decimals, spot the mistake.
  - Decimal to fraction: Sweet/Mild decimals that stop (place value, simplest form, a whole number part, a percentage,
    match, a ninths pattern) · Medium recurring by shift and subtract (which number to multiply by, fill the working,
    0.999… = 1) · Spicy a part that doesn't repeat, blocks of three, a sum of two recurring decimals.
  - Rational or irrational: Sweet/Mild a root between whole numbers, then between decimals using squares, classify,
    pi and 22/7, a point on the line, sort six · Medium exact lengths as roots, a surd between whole numbers, a rational
    number between two roots · Spicy squeeze to 2 places, why root 2 can't be a fraction, 3√5, products of roots.
* **Answers:** decimals are TYPED and the repeating digits TAPPED to put dots on them (a dot row under the box; bar
  notation follows the same taps). Fractions in top/bottom boxes (+ a whole box when mixed). Free nudges: the right
  digits with no dots, a rounded answer, a longer block than needed or dots started late, digits after the last dot,
  not simplest, a pair in the wrong order. A settled decimal shows with its dots (`.decShow`). Kinds `types[]` `rn-*`
  (dec, stop, dots, pct, why, order, mistake, frac, rec, shift, nine, root, class, pi, exact, proof) + `level:`,
  `scope:`, `model:`. No typed answer is saved. Test hook `window.__RNQ__`.

## Worksheet
`worksheet-creators/stage-5/number/real-numbers.html` on the worksheet frame: `tools/worksheet-frame/src/real-numbers.html`
+ `src/_rn_core.js` (MAP `'real-numbers'`, core `rn`; rebuild with `python3 rebuild.py ../.. real-numbers` from
`tools/worksheet-frame`). **The core is ASSEMBLED**: the tool's MATHS section verbatim, then the worksheet's own bank.
* Work switches Fraction → decimal / Decimal → fraction / Rational or irrational (one stays on); Stage 5 | Stage 4
  (`?stage=4`: E and K not offered, code MA4-FRC-C-01); dot or bar; answer space faded / full scaffold / lines.
* Sections A short division (the bracket and the remainder dial at Sweet/Mild; the key draws the dial's arrows and
  loops) · B stops or repeats (a table) · C dot notation · D terminating decimal to fraction (place value chart) ·
  E recurring decimal to fraction (Path; a frame of boxes) · F fraction, decimal, percentage table · G squeeze a square
  root (number line at Sweet, squares at Mild, lines after) · H on the number line (Spicy zooms to 3.1–3.2) · I rational
  or irrational (circle R or I) · J spot the mistake · K exact lengths on a dot grid (Path; Spicy draws them) ·
  L fluency (off). Worked example follows the first part ticked. URL `?stage=4&levels=&work=&types=&key=1`.
  Test hook `window.__WS__`.

## Listings
toolLinks: MA5-IND-P-02 (worksheet + the four quizzes); MA4-FRC-C-01 (worksheet `?stage=4` and the three single quizzes,
"for Stage 4, set at Sweet or Mild"). toolFamilies for the tool and `?stage=4`; MMT_MENU_TEXT words for the five pages;
homepage worksheet + four quiz mini cards. Registry `?v=` chain and toolLinks/toolFamilies stamps bumped.

## Verified
Quizzes: every page × level played right (10/10) and wrong with no answer on screen early, no model at Spicy, the gate
at Medium (play.py 0 fails); the dot-tapping flow (nudges for missing dots and a trailing digit); 0 layout faults at
1366×768, 1024×768, 1920×1080, 1280×720 and 390 (no card or page sideways scroll, no card scroll on desktop, no NaN),
open and settled. Worksheet: 7,040 generated questions re-derived (exact decimal values, canonical blocks, round trips,
squeezes, Stage 4 rules); 45 random layouts + a deterministic sweep with nothing past a page or card, key mirrors the
paper, no answers on student pages.
