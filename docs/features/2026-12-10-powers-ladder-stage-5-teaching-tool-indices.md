# THE POWERS LADDER — Stage 5 teaching tool, Indices series tool 2. Tool only (no quiz or worksheet yet)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, final): THE POWERS LADDER — Stage 5 teaching tool, Indices series tool 2. Tool only (no quiz or worksheet yet).**
`interactive-tools/stage-5/number/powers-ladder/` (tool-shell: edit `tools/tool-shell/src/powers-ladder.html`, then from `tools/tool-shell/`:
`python3 build.py src/powers-ladder.html ../../interactive-tools/stage-5/number/powers-ladder/index.html`). No Firebase. localStorage
`mmt.powersLadder.v1`; shares the Law Book `mmt.lawBook.v1` with Index Laws (same 8 law keys and rule text). Hook `window.__PL__`.
`?tab=1|2|3` for one visit; `?stage=4` = ground-rung questions and many ladders only, no letters tab, tag MA4-IND-C-01, not saved over
the teacher's settings. Project doc `claude/powers-ladder-design.md`. Index Laws' Tools menu now opens with a link to it.
* **THE IDEA: a power is a rung on a ladder.** Up a rung is × base, down a rung is ÷ base. Down past the ground rung (b⁰ = 1, green,
  with soil below it) the values keep shrinking (1/2, 1/4, 1/8) but never reach 0: a negative index counts rungs below the ground, and
  the mirror rung above gives b⁻ⁿ = 1/bⁿ.
* **Tabs: 1 Down the ladder** (kinds value b⁻ⁿ · two ways bᵐ ÷ bᵏ with factor tiles · up and down bᵐ × bᵏ / ÷ · as a power 1/32, 0.001)
  · **2 Many ladders** (one number on the ladders of 2, 4, 8 lined up by value with dashed guides; change the base 4⁵ = 2¹⁰ with braces
  "2 rungs"; below the ground 1/81 = 3⁻⁴ = 9⁻²; which is bigger, 2⁵ or 3³, on ONE log scale of value) · **3 Letters** (Path: each rung a
  row of letter tiles, below the ground they go under a fraction line; move, 1/x² as a power, 3x⁻² = 3/x²; Try numbers gives the letter
  2, 3, 5 or 10 and every rung becomes a number).
* Beside the ladder (tabs 1 and 3) a picture card: **the area picture** (bⁿ squares as nested blocks, the one square ringed; below the
  ground the one square cut again and again, the kept part green, caption "1/8 of the square"), or the tiles, or **where the values sit**
  (a number line 0 to 1, a red "less than 0" region with no rung in it), or the tempting mistake. Letters: the tiles as a big fraction.
* Steps are keyframe scenes (`TL[step]`, `blend`, `frameSprites`), so Back plays in reverse. Settings: kinds per tab, bases (2, 3, 5, 10 /
  any 2–10), how far down (3/4/5), values below the ground (auto = decimals for base 10 / fractions / decimals), letters, "still more than
  0" step (on), the law (on), tempting mistake (off), text size. Your own uses the quizzes' maths box (^ up into the index, → down) and the
  tab follows what is typed (2^-3, 2^3÷2^5, 1/32, 0.001, 64, 4^5, 2^5 or 3^3, a^-3, 3x^-2).
* Layout: widths are solved per board (`layout13`, `layout2`, the compare solver), shrinking text and rails to fit; the "ground" label
  hides on phones. The working lens sizes from its own width (also fixed in Index Laws the same day).
* Verified (Playwright): 3,600 generated questions with every answer re-derived independently (and no mistake equal to the answer), a
  frame audit of every step at four progress values over 7,600+ frames at 1366, 1024, 1920, 1280 and 390 plus Stage 4 (no NaN, nothing off
  the board, no overlapping labels, no hyphen used as a minus), 40 behaviour checks (keys, Back mid-flight, settings, persistence, Try
  numbers, Your own typed with real keys, Law Book, URL tabs, Stage 4).
* Listed: toolLinks rows under MA5-IND-C-01 (negative-numerical, variables-zero), MA5-IND-P-01 at `?tab=3` and MA4-IND-C-01 at
  `?stage=4` (`toolLinks.js?v=` bumped in resources, teacher portal, Day Book); homepage Interactive card after Index Laws.
