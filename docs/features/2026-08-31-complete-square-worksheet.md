# COMPLETE THE SQUARE — WORKSHEET

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-31, session — being pushed): COMPLETE THE SQUARE — WORKSHEET
CREATOR.** `worksheet-creators/stage-5/algebra/complete-the-square.html`, the
first Stage 5 worksheet creator. Same shell, same A4 machinery and the same
trilingual EN/AR/FA convention as the Unit Conversion creator; cross-listed
under the SAME three outcomes as the teaching tool (**MA5-ALG-P-01**,
**MA5-EQU-P-01**, **MA5-EQU-P-02**), and the tool's "Tools ▾" menu row 1 is now
a live link to it (only Student Quiz is still greyed out).

* **FIVE SECTIONS, and the scaffold fades across them.** **A Label the area
  model** is the screen from the teaching tool with the two edge labels and the
  corner missing, and the identity underneath to finish — the picture and the
  symbols on one card, which is the whole point of the pairing. **B Fill the
  two boxes** is `x² + bx + ☐ = (x + ☐)²` and nothing else. **C Completed
  square form** adds a constant to carry. **D Solve the equation** is the whole
  method with ruled room to work. **E Use it** asks the three things completing
  the square is actually FOR: the minimum point, the smallest value, and "show
  this is always positive".
* **THE LEVEL LADDER IS THE SIGN, NOT THE SIZE, IN SECTION A.** b is ALWAYS
  even there — half of an odd number is a length nobody can draw on a schematic
  — so Sweet and Mild are positive and **Medium and Spicy are the NEGATIVE
  models**, hatched strips and a positive corner. That is where the thinking
  is. Elsewhere the ladder is even b → either sign → odd b (fractions and
  surds) → big numbers and a ≠ 1.
* **EVERY ANSWER IS EXACT.** Nothing on the paper is a rounded decimal:
  `fr()` keeps p as a half and q as a quarter, `simpSurd()` pulls every square
  factor out, and roots print as `(−b ± k√m)/2a` reduced by
  `gcd(gcd(|b|, k), |2a|)`. Checks substitute both roots of 5304 quadratics
  back into the equation and assert no card ever contains a "." or a hyphen
  used as a minus.
* **The discriminant is CHOSEN, not hoped for.** `makeSolveQ` builds Sweet and
  Mild from the ROOTS (integers, sum even so b stays even, neither root 0 —
  that would be a factorising question); Medium picks p and a non-square m so
  the answer is `−p ± √m`; Spicy either brings a ≠ 1 or an odd b. No generated
  equation is ever unsolvable, and 2400 of them are verified per run.
* **a is always a factor of b when a ≠ 1**, so taking it out leaves a half at
  worst rather than an unreadable sixth. And **"show it is always positive" is
  only ever asked when it IS** — c is built up from the square so q > 0.
* **A RADICAL IS DRAWN, NOT TYPED.** The √ glyph's metrics differ wildly
  between maths fonts — in Latin Modern it hangs below the baseline and the
  vinculum floats off to the left. So the tick is a stretched inline `<svg>`
  and the vinculum is the radicand's own `border-top`, with
  `align-items:stretch` making the svg exactly as tall as what it covers.
  Font-independent, and it survives inside a fraction numerator.
* **`<sup>` inside a FLEX row is a flex item**, so `gap` pushed it sideways and
  `vertical-align` stopped applying — `x²` printed as "x 2". Expressions are
  `display:block` text; only the boxes, fractions and radicals are inline-flex.
* **Same typography as the teaching tool:** `mathItalic()` + `detectMathAlpha()`
  for Word's real italic alphabet with an ASCII fallback, weight 500 not 800,
  and `mathify()` italicises the algebra inside every `<bdi>` in the prose (it
  parks entities first so `&sup2;` survives, and uses no lookbehind, which old
  Safari does not have). The "use it" placeholders are `{1}` and `{2}` — DIGITS
  — precisely so the italiciser walks past them.
* **Verified headlessly** (jsdom, 67 checks) and screenshotted through
  Playwright at three densities, five levels, both scopes and all three
  languages, with an audit for cards or sections running under the page footer.
