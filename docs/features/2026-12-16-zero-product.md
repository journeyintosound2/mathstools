# ZERO PRODUCT — QUADRATIC EQUATIONS (Equations series, Tool 3)

> Dated 2026-12-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/zero-product-design.md` (the tool) and `claude/equations-series-plan.md` (the series).

Base page and `?tab=2` under **MA5-EQU-P-01** `monic-quadratic`; `?tab=3` and `?tab=4` under **MA5-EQU-P-02**
`quadratic-methods`. NESA dot points (fetched 2026-12-16): P-01 "Solve quadratic equations of the form ax² + bx + c = 0,
limited to a = 1, using factors"; P-02 "by factorisation and by completing the square", "apply the quadratic formula",
"apply the most appropriate method", "substitution into formulas", "word problems", "equations that are reducible to
quadratics". Teaching tool only for now: its quizzes and worksheet are the next stage (`build-links --check` lists them as gaps).

Page `interactive-tools/stage-5/algebra/zero-product/`. Source `tools/tool-shell/src/zero-product.html` (edit it, then from
`tools/tool-shell/`: `python3 build.py src/zero-product.html ../../interactive-tools/stage-5/algebra/zero-product/index.html`).
Built on Where the Two Sides Meet: its engine, typesetter, plane and shell are the same code (copied), so a fix to the
plane in one wants porting to the other. No Firebase. localStorage `mmt.zeroProduct.v1`; `?tab=1..4` for one visit.
Test hook `window.__ZP__`. Fifth tool of the "Solving equations" series in `resources/toolMenus.js` (after Where the Two
Sides Meet, before Two Lines, One Point); Factorising, Complete the Square and Special Products list it as related.

## The idea
The left side is the area of a rectangle whose sides are the factors. A product is 0 only if a factor is 0, because a
rectangle has no area only if a side is 0. The board shows two pictures side by side (or stacked, whichever gives each
more room): the **area model** and the **graph** (Tool 2's plane: the left side blue, the right side green). The height
of the graph at any x is the same number as the rectangle's area at that x. Click the graph to try an x: the probe reads
the height and the rectangle redraws at that x.

## The area model (`drawArea`, section "THE AREA MODEL")
A step's `ar` state, blended from the step before by the step's progress (same key = numbers blend; else a crossfade):
- `rect` {f1, f2, xv, vO}: the sides at one x, **to scale**, from one corner. A negative side runs the other way and a
  negative area is pink and hatched. Side 1 teal (across), side 2 orange (up); labels "x − 2 = 3", area "3 × 10 = 30"
  (vO 0 = "area ?"). A side of 0 collapses the rectangle to a segment ("0 × 7 = 0"). The scale is fixed per question
  (extents over every step that draws that rectangle), so moving x never rescales. Labels are placed one at a time at the
  first spot that overlaps nothing (`put`).
- `grid` {P, fac, corner, split, sides}: the area model of ax² + bx + c, not to scale: x² violet, x terms blue, numbers
  amber, negatives pink and hatched; the two middle pieces "?" until split; sides "?" until read; caption "the middle two
  add to −2x" → "3x − 5x = −2x" → "x² − 2x − 15 = (x + 3)(x − 5)".
- null (before factorising): a dashed rectangle with "?" sides.
The grid's split comes from `factorOf(P)`: m + n = b, mn = ac, the grid [[ax², mx], [nx, c]] has top side a'x + m' and
left side gx + r (g = gcd(a, m)). c = 0 gives one row (x is in every term).

## Tabs (keys 1–4)
1. **Zero product** (P-01): kinds two factors, x(x − a), kx(x + a), (2x − 1)(x + 3), (x − a)² (one answer) and
   "= a number that isn't 0". Numbers first (? × ? = 12 has many answers, ? × ? = 0 needs a 0), try two values of x
   (one gives a negative area), then each factor = 0: the rectangle collapses (no width, then no height), the two
   branches written side by side (an "or" row), both answers on the graph, Still true?. "= 8": the tempting mistake
   (x − 2 = 8 makes the area 120, shown), expand, make one side 0, factorise with the area model, then the zero product.
2. **Factorise first** (P-01): already = 0, make one side 0 first, x² − a² (the middle pieces add to 0), x² = ax
   ("Don't divide by x": the graphs meet twice, dividing loses x = 0), perfect squares, word problems (a rectangle 3 m
   longer than wide; two numbers in a row: the story's rectangle is on the area model, and "Does it fit the story?").
   Factor pairs are chips, the pair that works green (only the pairs with the right signs are listed).
3. **Non-monic** (P-02): ax² + bx + c (a × c, two numbers, each row and column shares a factor), a number divides every
   term (÷ it: 0 ÷ 2 is 0), a missing term, a negative x² (× (−1): the parabola turns over), make one side 0 first.
4. **Choose a method** (P-02): a row of methods above the board (Best for this one · Factorise · Complete the square ·
   The formula · Graph it; key M cycles; Factorise is disabled when it doesn't factorise with whole numbers). Steps: the
   quick test b² − 4ac (setting) → the method → its working → answers → "Many paths, one answer" (setting) → Still true?
   Kinds: it factorises, answers with surds (exact, drawn radicals, and 2 d.p.), one answer, no answer, from a formula or
   a story (a ball thrown up, h = vt − 5t², the letter t; a path round a lawn), and reducible (x⁴ − 13x² + 36 = 0 with
   u = x²; the quartic is drawn with a new curve field `fq`, the x² coefficient).

## Code
Sections in the source, in order: KIT maths (engine), SIDES AS GRAPHS (helpers only), ZERO PRODUCT maths (`s3z`:
factors {a, b} = ax + b, polynomials {a, b, c}, `splitOf`, `factorOf`, `pairsOf`, KINDS, generators `zpQ`/`eqQ`/`m4Q`,
`fillZ`/`fillE`/`fillM`, STORIES, FORMS, `makeQ`, `qSig`), THE STEPS (`mkB`: **whatever is set before `B.step(...)` is
that step's picture; rows added after it belong to it**; `B.area(o)` merges into the area state), THE STEPS FOR ZERO
PRODUCT (`factorSteps`, `zpTail`, `deriveT1`, `deriveT23`, `deriveT4`, `bestDoor`, `doorOf`, `formulaAns`), the
typesetter, the plane, curves, THE AREA MODEL, then the UI (rows incl. "or", the card, `layoutPics`, doors, settings,
your own, boot). The layout classes are `.pics.sbs` / `.pics.stk` — **never `side`**: the shell hides `.side` when the
steps panel is folded.

Your own: tab 1 a product of two factors = a number (`productIn`; = k must factorise after expanding); tabs 2 and 3 any
sides, terms or a product (`polyIn`; tab 2 needs x² alone once one side is 0, both need whole-number factors); tab 4 any
quadratic not too far out. The steps panel starts folded below 1500 px (the area model, the graph and the working need
the width).

## Verified (Playwright, 2026-12-16)
575 generated questions (25 per kind) under every method on tab 4: the answers make the first equation true, the factors
multiply back to the standard form, no undefined/NaN in the working, steps or either picture, every step drawn at
progress 0, .5 and 1 with no error. Area model label audit over ~3,370 frames at 1366×768, 1920×1080, 1024×768, 1280×720
and 390×844: nothing outside the panel, no two labels overlapping. 59 behaviour checks (keys, Back mid-flight reverses,
clicking the graph redraws the rectangle at that x, settings incl. "at least one picture stays on", the method row and M,
23 typed equations accepted or refused with a message, your own through the UI, Enter for a new question).
