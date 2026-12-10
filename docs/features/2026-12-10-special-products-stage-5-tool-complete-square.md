# SPECIAL PRODUCTS (new Stage 5 tool) + COMPLETE THE SQUARE REBUILT (same URL)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, last of the day): SPECIAL PRODUCTS (new Stage 5 tool) + COMPLETE THE SQUARE REBUILT (same URL).** Both on the
tool-shell kit (edit `tools/tool-shell/src/special-products.html` / `src/complete-the-square.html`, then from `tools/tool-shell/`:
`python3 build.py src/<name>.html ../../interactive-tools/stage-5/algebra/<name>/index.html`). Project doc `claude/special-products-design.md`
(design, as built, verification). No Firebase. Family colours: x²/a² violet, x/ab blue, numbers/b² amber, taken away pink hatched.
* **Special Products** `interactive-tools/stage-5/algebra/special-products/`, MA5-ALG-P-02 `special-products` (toolLinks row, homepage
  Interactive card; Factorising, Expanding Brackets and Simplifying Algebraic Fractions link it). Tabs (1–4): (a + b)² · (a − b)² ·
  (a + b)(a − b) · Spot the pattern; tabs 1–3 switch Prove it | Use it (U). Prove: a and b both draggable, every move a line of the proof.
  Use: expand, numbers (103², 47 × 53), factorise. localStorage `mmt.specialProducts.v1`; hook `window.__SP__`; `?tab=` `?use=1`.
* **Complete the Square** (same URL; the 2026-08-31 self-contained page and its notes further down are SUPERSEDED; the worksheet
  creator is unchanged). Tabs (1–3): **Completed square form** (zero pair: the corner added amber and taken away pink; a ≠ 1 taken
  out; the tempting mistake; the smallest value, the square shrinking to side 0) · **Solve** (the corner added to both sides; two, one
  or no real answers; a ≠ 1 divided; surds as simple as they go, √(7/4) = √7/2; the difference of two squares as another way; check)
  · **Prove the formula** (+ the discriminant). x is draggable (the corner never changes). Maths strings use two tokens: `⟨N¦D⟩`
  fraction, `√⟪R⟫` root (`F()`, `R()`); `MH` = HTML, `svgMath` = SVG. localStorage `mmt.completeSquare.v2`; hook `window.__CTS`;
  `?tab=1|2|3`, old `?mode=proof` = tab 3. toolLinks rows: MA5-ALG-P-01 (plain), MA5-ALG-P-02 `?tab=1`, MA5-EQU-P-01 `?tab=2`,
  MA5-EQU-P-02 `?tab=3` (+ toolFamilies keys for `?tab=2`/`?tab=3` so the worksheet folds in). `toolLinks.js?v=` / `toolFamilies.js?v=` bumped.
* **Complete the Square feedback round (2026-12-10, evening; Jeff). AN EQUATION'S TWO SIDES ARE DRAWN WITH THE SAME AREA AT EVERY
  STEP.** Project doc `claude/complete-the-square-equal-areas.md`. Prove the formula: −c/a is drawn with the area of x² + (b/a)x for
  the x on the board (`pA`, `rcS`; it follows a drag), the corner goes under it (`rcpAt`) and at "one fraction" spreads into the strip
  that makes it ONE square the size of the left one (id `rc` throughout). Solve: x is drawn AT THE ANSWER (`pinX(q)` → `q.pin`, the
  larger positive answer), so no handle and Vary is off (`pinned()`); "another way" still draws a bigger x (`xDos()`, `g.Xd`, per-step
  `setX` in `buildScenes`); Try a number draws its x and "=" turns red "≠" when it isn't a solution (`eqs.ne`). Random Solve questions
  always have a drawable positive answer or none (both answers negative only from Your own, which keeps the free x). The scale no
  longer changes when the statement grows (`stmtReserve()` measures it with every chip, with and without the answer). Pure-algebra
  steps: each line is keyed by its text (`al:`…): the large line moves up and fades back, the line above drifts up and goes, the new
  line fades in; the first comes off the question at the top (`fromQ` → `qFrom()`).
* Verified (Playwright): both tools frame-audited at 1366×768, 1024×768, 1920×1080, 1280×720, 390 (and large type for CTS); every
  working line re-evaluated (SP 1,151; CTS 2,417 + 659 numeric statements in the step text); tempting mistakes never true; behaviour
  checks (SP 21, CTS 36) incl. real-mouse drag, Back mid-flight, keys, persistence, the answer never early.
* Not done: a Complete the Square student quiz; portrait phone layouts. (Special Products' worksheet and quizzes: block above.)
