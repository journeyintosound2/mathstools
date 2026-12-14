# KEEP IT TRUE — TAB 5 CHANGE THE SUBJECT (Equations series, build 3)

> Dated 2026-12-14. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/keep-it-true-design.md` (the tool) and `claude/equations-series-plan.md` (the series).
> Earlier notes: `2026-12-13-keep-it-true-solving-equations.md` (tabs 1–3), `2026-12-14-keep-it-true-quizzes-worksheet.md`
> (the family), `2026-12-14-keep-it-true-inequalities.md` (tab 4).

**MA5-EQU-P-02**, content statement `literal`: "Rearrange literal equations". NESA's only dot point under it is
"Change the subject of a formula" (fetched this session). Teaching tool only for now (no quiz or worksheet sections yet).
Same page and URL; `?tab=5` opens it for one visit; key 5. Tag "MA5-EQU-P-02", purple ("Path: Equations C").

## The idea
Changing the subject IS solving: the same moves, done to both sides. Three things make it visible.
* **The numbers twin** (Settings › "The numbers twin", on): beside the letters the SAME formula is worked with numbers
  (v = u + at with u = 4, t = 3, v = 19 is 19 = 4 + 3a), with the same move pills ("−4" beside "−u"). With numbers a line
  works out (19 − 4 = 15); with letters it can't, so it stays v − u. The tip says so on every move.
  Factorising shows as "collect" on the numbers side (5x − 2x = 3x beside ax − cx = x(a − c)).
* **Build it from the subject** (Settings › "Build it from the subject first", on): the formula as a chain from the subject
  (a → ×t → at → +u → u + at = v), orange arrows; then the undo, purple dashed arrows numbered last thing first (−u, then
  ÷t). Only when every move keeps the subject on one side and is +, −, ×, ÷, square or root (`litChain`); else no step.
  Down the board instead of across on a narrow screen.
* **Still true?** puts the numbers into the new formula (a = (19 − 4)/3 = 5 ✓) and back into the first one (19 = 4 + 5 × 3 ✓).

## Steps (`buildSteps5` → `stepsOf`, tab 5)
card → [build] → start → the moves (`m{i}`) → [check] → [mis] → [first] → ans.
* **mis** (Settings › Show the tempting mistake): one term divided (`(v − u)/t` written as `v − u/t`), the sign kept,
  the root or the square forgotten. Shown with the numbers, which give the wrong value; "but with numbers a = 5".
* **first** (the paths switch, relabelled "Formula first or numbers first?" on tab 5): three more sets of numbers in a
  table; numbers first means solving three equations, formula first means changing the subject once.
* **ans:** boxed in both columns; "a is the subject, on its own on one side and nowhere on the other".
* No move chooser on tab 5 (the moves are shown, not chosen): `nextMoveAt` −1, `chooserRoom` 0.

## Engine (`/home/claude/kit/p4b_lit.js`, in the MATHS section, so the quiz and worksheet carry it)
* Trees: `{t:"n", q, pk}` (a number; π is a number with pk = 1), `{t:"v", s}`, `{t:"s", ts:[{g, e}]}` (a sum),
  `{t:"m", fs}` (a product), `{t:"d", n, d}` (a fraction), `{t:"w", b}` (a square), `{t:"r", a}` (a square root).
  `lnorm` tidies (joins numbers, coefficient first, cancels).
* Moves: lsub {e, g}, lmul, ldiv, lsq, lrt, lfac (take the subject out as a factor), lswap. `lplan` picks the next move
  (subject on both sides → move its term; in two terms → factorise; in a sum → take away the rest; in a product → ÷;
  in a fraction → ×; squared → root; rooted → square; alone on the right → swap). `lpath` runs it.
* `lval` exact (PQ = rational × π^k), `lfloat` for checks, `lfold` the numbers twin. Formatters `lK` (board tokens),
  `lH` (HTML; a radical is DRAWN: an SVG tick + the radicand's top border, `RTH`), `lT` (text).
* `parseLit`: ½ ⅓ ¼, sqrt / √, pi / π, ^2 only ("Only squares (²) are used here"), implicit × tighter than /.
* `LITS`: 36 formulas in five kinds (`KINDS[5]`): one (C = πd, d = st, F = ma, V = lwh…), two (v = u + at, y = mx + c,
  P = 2l + 2w, A = ½bh, F = 1.8C + 32, A = ½(a + b)h…), frac (s = d/t, D = m/V, m = (a + b)/2…), pow (A = πr²,
  v² = u² + 2as, c² = a² + b², V = πr²h, A = 4πr²…), twice (ax + b = cx + d, y = ax + bx, A = ab + ac…). Mix weights
  one 10, two 30, frac 24, pow 22, twice 14. Every generated question is checked (`litOk`): exact twin, six random float
  checks of the answer, readable numbers, at most 60 characters.
* Your own: a formula and a subject `<select>` (`#ownSubj`); refused: the subject already, cubes, no equals sign, a
  subject that can't be isolated with these moves (e.g. y = x² + x). The twin is made from the formula when it can be.

## Board (`/home/claude/kit/p6d_lit.js`)
* `boxes5`: twin left / letters right (width shared by how wide each column's lines are, 30–50%), stacked under 620px,
  letters only with the twin off. `addWin5` = tab 1's window (previous lines shrink and fade; pills between) per column,
  one line height for both columns so they stay level. Headings "WITH NUMBERS" + the values, "WITH LETTERS".
* `addBuild`, `addCheck5`, `addMis5`, `addFirst`; `buildTL5`. Subject colour orange `#c2410c` (`LCOL`, `.sbj`).
* Board text tokens: `radt` (a drawn radical) and `sup` (an index, now placed at +.07h, −.31h, .58h).
* The working panel: a 7-column grid (`.wgrid.w5`): twin | gap | letters, with column headings.

## Also fixed
* The worksheet's spot-the-mistake answer key now carries on from the last true line ("Carry on from line 5:") instead of
  solving from the start: about 1 paper in 10 at Mild + fractions + roomy + lines ran a key card past the page footer.
* The quiz build asserts each `HIDE("tip:" + id` hook once, so both tabs now build their steps through one `stepsOf`.

## Verified (Playwright, 2026-12-14)
* Engine (`t/lit.test.js`): all 36 formulas solved; 60 generations each pass `litOk`; twins, chains, mistakes, rows.
  Tabs 1–3 13,500 questions and tab 4 7,200 still clean.
* Every tab 5 step at four progress values, 3 questions a kind × 5 kinds × 3 settings sets (twin on / off, build and
  checks off), at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844: nothing off the board, no text overlaps, no NaN.
* 95 behaviour checks at 1366 and 390 (key 5, ?tab=5 default and its step list, every step with the real animation, Back,
  no move chooser, the working's two columns, settings rows and labels, each toggle, the mistake, all five kinds, your own
  with the subject picker and four refusals, an example chip, tab 1 rows back). Tabs 1–3 47 and tab 4 68 checks still pass.
* Quiz rebuilt (mark 800 items 0 fails, play every level right and wrong, leak 1 false positive: a fraction x/3 read as
  "3 = x"); worksheet rebuilt (1,760 generated, 24 layouts, 0 bad).
* Listings: toolLinks row "Keep It True (Change the subject tab)" under MA5-EQU-P-02 (`?tab=5`, idea `literal`); the tool's
  own row and homepage card mention it (build-home adds MA5-EQU-P-02/literal). `toolLinks.js?v=` bumped in resources,
  Day Book and teacher portal.

## Next
The family: an Inequalities quiz and a Change the Subject quiz (scopes in the same quiz engine, added to Mixed), and
worksheet sections for both. Then Tool 4, Simultaneous equations.
