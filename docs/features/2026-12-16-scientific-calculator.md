# 2026-12-16 · SCIENTIFIC CALCULATOR — THE MMT‑100AU

One self-contained page, `calculator/index.html` (no build step, no separate .js/.css, so no
`?v=` chain). A scientific calculator in the familiar hand-held layout — its own arrangement
and MMT colours, not a copy of any brand's — that opens from the homepage in a small
calculator-shaped window (430×820) so it can sit beside any quiz or worksheet.

## Natural display
- The expression is a tree of tokens. Structural tokens (fraction `frac`, mixed number `mix`,
  `sqrt`, any-index `root`, superscript `sup`) hold child token lists; everything else is a flat
  character. The cursor is `{list, i}`; parent maps are rebuilt after every change (`reindex`).
- Rendering is recursive DOM: stacked fractions, a stretching SVG radical, raised indices,
  dashed placeholder boxes for empty slots, a blinking caret. The same renderer draws results.
- Pressing the fraction key pulls a trailing digit run into the numerator (mixed: into the
  whole), like the real thing. ◀▶ walk the tree; ▲▼ hop numerator/denominator, and on a result
  or empty screen they replay history (last 20, kept in localStorage `mmtCalc` with the
  DEG/RAD setting). After `=`, an operator key continues from Ans; a digit starts fresh.

## Arithmetic
- Exact rational arithmetic on BigInt `{n, d}` wherever possible — `1⌟3 + 1⌟6 = 1⌟2` exactly —
  promoted to float past 40 digits or for irrational functions. √ and ʸ√ try exact integer
  roots first; ∛ of a negative works; `−3² = −9`; implicit multiplication binds like ×.
- Results show as a fraction when numerator+denominator ≤ 10 digits (like the 10-digit
  hand-helds), otherwise 10 significant figures, ×10ˣ form past 1e10 or below 1e−4, capped at
  1e100 → Math ERROR. S⇔D swaps fraction/decimal; SHIFT S⇔D shows a mixed number.
- SHIFT is one-shot (gold labels; the whole keypad glows while armed). ON clears; SHIFT AC
  = OFF puts the screen to sleep (and closes the window where the browser allows it).
- Functions: trig + inverses in DEG/RAD (the indicator chip on screen toggles it, and SHIFT
  MODE opens set-up), log/ln/10ˣ/eˣ, x², x³, xʸ, x⁻¹, x!, %, π, e, ×10ˣ, Ans, M+/M−/MR/MC,
  nPr/nCr (SHIFT × and ÷). tan(90°) and friends throw Math ERROR.

## Modes (MODE key: 1 Calculate · 2 Statistics · 3 Table)
- **Statistics:** data entered with the same natural editor (fractions welcome), optional FREQ
  column, live n/x̄/σx strip, and a Results sheet with n, Σx, Σx², x̄, σx, sx, min, Q1, median,
  Q3, max, range, IQR. Quartiles leave the median out of both halves when n is odd — the same
  convention as the Quartiles and Box Plots tool. Data survives mode switches, not reloads.
- **Table:** f(x) with the x key (disabled outside Table mode), Start/End/Step fields, = steps
  through the fields then generates; 40 rows at most; a bad row shows ERROR, not a crash.

## Keyboard
Digits, + − * ( ) % ! . Enter Backspace Esc and arrows as expected; `/` makes a fraction,
`^` a power, `q` a square root, `p` π; `x` is × in Calculate mode and the variable in Table mode.

## Linked in
- Homepage catalogue card only (data-type="interactive", data-for-stages="3 4 5"), by Jeff's
  choice — deliberately NOT in toolLinks/toolFamilies and it has no quiz or worksheet family,
  so build-links knows nothing of it and lists no gap. No mmt-links markers on the page.
- A delegated click handler in index.html (just before </body>) opens any `/calculator/` link
  in the named window `mmtCalculator`; pop-up blocked or modified-click → the normal tab.
- The page carries the Cloudflare line and the PWA block (`build-pwa.mjs --inject` done).

Tested with Playwright: 28 behaviour checks plus edge cases (nested-fraction navigation,
sleep/wake, persistence, exact vs sci display) at 430×800/820, 390×740 and 1366×768.

## Top-banner icon (2026-12-17)
A small teal calculator chip sits right of Day Book in the one-row site nav (before Sign in), in BOTH
`index.html` and `resources/index.html` (the only two pages with `.site-nav`; keep them in step).
Link `/calculator/` with `class="nav-feature nav-calc f-calc"`, `data-label="Scientific Calculator"`,
icon-only on desktop (`.nc-label` visually hidden, aria-label + title set) and a labelled
"Calculator" row inside the mobile Menu sheet. A 1081-1130px media rule tightens spacing so the nav
stays ONE row with no sideways scroll (checked at 1081/1090/1100/1130/1180/1280/1920 and 390).
The popup handler (opens `/calculator/` as a 430x820 window) is now in both pages.

## Random numbers (2026-12-28)
- **SHIFT 0 is RanInt#**: two boxes, from and to, both ends in. ▶ moves to the second box. SHIFT 0, 1, ▶, 10, = gives a whole number from 1 to 10.
- **SHIFT · is Ran#**: one of 0.000 to 0.999.
- Press = again for a new number. Both work inside a sum, such as RanInt#(1, 6) + RanInt#(1, 6) for two dice.
- On a keyboard: r for RanInt#, R for Ran#.
- The numbers are the browser's own (`Math.random`), and every one is equally likely.
- Used by Count It or Try It? (`docs/features/2026-12-28-count-it-or-try-it.md`), which can press the keys for the class.
