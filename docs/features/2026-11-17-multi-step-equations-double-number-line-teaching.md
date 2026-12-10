# MULTI-STEP EQUATIONS ON THE DOUBLE NUMBER LINE — new teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-17. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-17, latest): MULTI-STEP EQUATIONS ON THE DOUBLE NUMBER LINE — new teaching tool** at
`interactive-tools/stage-4/algebra/multi-step-double-numberline/index.html`, on the rebuilt one-step tool's shell
(single self-contained file, no Firebase). Under **MA4-EQU-C-01** (ideas two-steps, verify; toolLinks row, homepage
Interactive card, pill 42 → 43); the one-step tool's Tools menu links to it. Its own Tools menu has Worksheet / Quiz
greyed. localStorage `mmt.multiStepDNL.v1`; test surface `window.__MS__`. Project doc `claude/multi-step-double-number-line.md`.
* **STARTS FROM THE FINISHED EQUATION (Jeff): the equation is ONE POINT.** Top line = LEFT side, bottom line = RIGHT
  side (blue / green, also in the equation above the board). 3x + 4 = 13 opens as one tick with 3x + 4 above and 13
  below. With pronumerals on both sides the bottom label is an expression too (5x + 2 over 3x + 10).
* **Steps (`stepIds`): `s` → per move `[t{i}]` `m{i}` `r{i}` → `check`.** `m` = the line opens out and the SAME purple
  move is made on both lines; `r` = RESET: the line pans so the new, simpler equation is one point in the centre and
  everything else fades (`mix()` slides coming/going elements with the shared tick `p{i}` so it reads as one pan).
  `t` (Settings › Top line first) pauses with "?" underneath. Check puts the answer into the FIRST equation.
  Above the board: the ORIGINAL equation sits in a subtle bordered card (`#origCard`, measured behind row 0) and the
  WORKING runs down under it (`workHTML`, one 3-column grid so every = lines up): the move pill under BOTH sides, then
  the simpler equation, the last one highlighted (`#finHi`). Every row is laid out from the start (hidden until reached)
  so the board never changes size mid-question; `fitStmt` keeps the working under ~47% of the stage height.
* **Engine:** a side is `num` / `ops` (things done to x in order: [mul 3, add 4] = 3x + 4, [add 2, mul 3] = 3(x + 2)) /
  `lin` (mx + k, for both-sides and 10 − 2x). `solve()` undoes the LAST op on both sides; with x on both sides it takes
  the smaller x-term from both (adds it when negative, so 10 − 2x = 4 becomes 10 = 4 + 2x). All values are exact
  fractions (`R`). Pictures: + − moves = two points and one hop (unit ticks between; an x-term hop is DASHED, length
  unknown); × ÷ moves = 0 plus n equal parts, mirrored when the value is negative.
* Types (select on the board, keys 1–7): ax ± b = c · x/a ± b = c · a(x ± b) = c · (x ± b)/a = c · b − ax = c ·
  ax + b = cx + d · Mixed. Panel: Solutions whole / can be non-whole (W; only where it can happen), Negative solutions
  none / some / always (N). "None" = no negative number anywhere. Settings: division as fraction or ÷, non-whole as
  fraction / mixed / decimal (decimal limits denominators to 2, 4, 5, 10), write it another way, other letters,
  top line first, check, written working, moves, units and parts, line names. Type your own (`parseOwn`).
  * **MORE TYPES + EQUATION-TYPE PICKER (2026-11-17, Jeff):** two families. Two-step: axb, xab, brk, frc, bax, `mix`
    (now two-step only). Pronumerals on both sides: `both` (Simple), `bbrk` (brackets: a(x+b)=cx+d, a(x+b)=c(x+d),
    a(x+b)+e=cx+d), `bfrc` (one fraction: (ax+b)/c=dx+e, x/c+b=dx+e), `bhard` (a(x+b)−c(x+d)=ex+f, (x+a)/b=(x+c)/d,
    b−a(x+c)=dx+e, x/a+b=x/c+d, a(x+b)=c(x+d)+e), `bmix`. Also listed under **MA5-EQU-C-01** (toolLinks row).
    * Engine: a new side kind `{t:"ex", terms:[{s, f}]}` (f = x, n, br c(mx+k), fr top/d). `exSolve`: clear fractions
      (× LCD both sides: a side with a fraction is multiplied term by term, any other side gets a bracket) → expand
      (`exp`) → collect (`col`) → `plainSide` turns each side back into num/lin and the ORIGINAL `solve` finishes it.
      Generators build each form from its answer and solve for the last constant (`genBoth`). `hasX(ex)` uses `linOf`.
    * `exp`/`col` are REWRITES, not moves: one step id `w{i}` (no t/r), the point stays; `rewriteScene` shrinks the old
      side into a grey note above/below its label with a grey "expand"/"collect" pill (`keyT/keyB` keep an unchanged
      side's key so it doesn't flicker). Working/step card show the pill (dashed, `.trOp.rw`) only under the side that changed.
    * Picker (`#typeBtn` + `#typePop`): button shows family chip (blue Two-step / purple Both sides), name, example
      (`.compact` drops the example when the board's top row would wrap); menu = family tabs + example cards (`OPTS`).
      Keys: T open/close, 1–6 within the current family, B swap family (remembers `lastTwo`/`lastBoth`), arrows in the menu.
    * Type your own reads all of these (`parseEx`, e.g. 5(x+2)−2(x−1)=x+20, (x+6)/4=(x+3)/3, 3(x+2)+4=19).
    * Verified: every type × negatives × non-whole generated and re-checked (each line balances, ends on x alone);
      27,284 audit frames incl. the new types at 5 viewports; 64 UI checks; current-line card 3,200 and working panel
      2,880 frames with the new equations. On a phone with ÷ notation, a × 20 step drops the 0 labels when the first
      part would collide; inside a fraction a fractional answer is written (3/2) on one line in the check.
* Verified (Playwright): 20,000+ step frames over all types × settings at 1366×768, 1280×800, 1024×768, 1920×1080,
  390×844 (both sides equal at every stage, nothing off the board or overlapping, no page scroll on desktop), 50 UI
  checks (keys, settings, typed equations, answer never shown before the last move, full screen, persistence).
  * **WORKING PANEL (2026-11-17, Jeff):** icon button `#wpBtn` between ↺ and the panel button (key V, saved as
    `S.set.wpanel`). On: the side panel closes and the whole `#work` grid MOVES (same element, `applyPanel`) from
    `#stmt` into `#workSide > #wsBody`, so the number line gets the full board. Never both panels: turning it on
    remembers `panelBefore` and hides the side panel; the panel button or turning it off brings the side panel back.
    Kept in full screen (`.app.fs.wpOn`). Morph (`snapWork` / `morphWork`): the first equation's `.wt` spans + card
    FLIP to their new place (720ms), the other rows fade in row by row after it, `.app.morphing` lifts the clipping.
    `boxBehind` measures OFFSETS, not screen rects, because a resize re-fit can land mid-flight. Panel fit measures
    the cells (the grid is panel-wide) + .9em for the card. Panel spacing is looser and its pills .36em (board .23em).
    Verified: 1,566 panel frames (11 equations × split × 5 viewports + full screen) inside the panel, no overlaps.
  * **CURRENT-STEP HIGHLIGHT (2026-11-17, Jeff):** the yellow box on the final line is gone. A GREEN box (`#curHi`)
    sits behind the line of working the number line is showing: `hiRow()` = `stageAt(id)` (s → 0, t{i} → i, m{i}/r{i}
    → i + 1), except `check` → row 0, because the check substitutes into the first equation. `paintStmt` remembers
    the box's old left/top/size and animates it to the new row (650ms); stepping back, a line that was shown and is
    now hidden fades out (visibility held visible by the WAAPI keyframes) instead of vanishing. Not across a new question.
  * **BOARD = FIRST EQUATION + ONE CURRENT-LINE CARD (2026-11-17, Jeff; supersedes the vertical working on the board):**
    the full working lives ONLY in the working panel now (`#work` is permanently in `#wsBody`). Above the number line:
    `#bOrig` (the first equation in its white card; turns green, `.cur`, when it IS the current line: step s and the
    check) and `#stepWin`, a green card that is a WINDOW (`#stepVp`, overflow hidden, faded edges) onto `#stepList`, a
    3-column grid holding every line (pill row + equation row, built once per question by `stepHTML`). `scrollWin`
    translates the list so line `hiRow()` sits in the window (.62s), so Next scrolls up to the next line and Back scrolls
    down; on row 0 the card gets `.rest` and tucks up under the first equation. Pill rows carry a margin so neighbouring
    lines never peek into the window. `fitBoard(force)`: a re-fit that changed the size only RE-AIMS a running scroll
    (`scrollWin("keep")`) — the hint wraps to two lines on some steps, the stage height changes, and a plain re-fit was
    snapping every scroll to its end. Working panel on: a COPY of `#bOrig` flies into the panel (the board keeps its own);
    panel lines slide down into place (`rowIn`) and slide back up on Back. Verified: 1,740 window frames (11 equations ×
    split × panel on/off × 5 viewports; no other line visible, current line never cut, nothing over the number line).
