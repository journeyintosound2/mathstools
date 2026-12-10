# QUIZ UI POLISH — EVERY QUIZ USES THE SCREEN (Jeff: "the question itself is very small")

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-01. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-01, later): QUIZ UI POLISH — EVERY QUIZ USES THE SCREEN (Jeff: "the question itself is very small").**
Swept every question of every quiz at 1366×768 (plus 1024×768 and 390) with screenshots and layout metrics.
* **Frame (`qframe.js/css`, all 12 frame quizzes re-stamped by `shells.py`):** a question with no model is set LARGE
  (`.work.noModel …` rules: text, answer boxes, choices, Check). `fitPlain()` sizes each plain question ONCE with room for its
  longest feedback (`--pk`, floor .7, cached per item in `it.fitK`), so it never shrinks or grows when Check is pressed.
  **A big answer row is ONE line of maths** (`.ansRow.big`: lab / box / unit at one size `--bs`; `fitBig()` shrinks it via `--bk`
  instead of wrapping) — so a missing number is written `−49 + [  ] = −42` (lab = left side, `unit` = right side). New item field
  `show` = a display line of maths under the question (`.qShow`). New num-field option **`over:D`** = a numerator box over a printed
  denominator (`7/10 = [ ]/20` as a real fraction). Four short-enough choices on a plain card go 2 × 2 (`auto2`, ≤ 64 chars).
  Inline fractions in sentences/choices/feedback are .82em (were .7em — 11px digits). **Tick labels on a board carry
  `class:"tk"`** and `declutter()` (after every `B.draw`) hides any that sit on another label.
  Quizzes fixed: integer-addition + integer-combined-signs missing numbers (box in place of the ?), "past zero" (`show`);
  combined-signs board pills slide clear of the walker; adding/subtracting fractions "rename" (`over`); fractions-number-line
  equivalents (`over`); fraction-to-percentage "drag me" gives way to 100% (`tk`).
* **Whole-topic engine (`engine.css/js`, `?v=` bumped in all 125 shells): THE CARD IS THE PAGE** — on ≥ 901 × 600 the card fills
  the screen, the question sits in its middle, Previous/Skip/Check along its foot; a no-picture question is set large in a
  centred column; pictures may be taller (52vh). `fitCard()` (after each question, on resize): a question that would run past
  the screen gets `.tight` (smaller gaps/keys), then its biggest picture shrinks (≥ 150 px), then `.tighter` (pre-polish text
  sizes); after an answer, Next is scrolled into view if the feedback pushed it off. **`fixRad()`** draws every typed `√28`,
  `√x`, `√(9 + 16)`, `∛…` in prompts, choices and feedback as a tick + bar (a typed √ hangs below the line in STIX).
  Overflow at 1366×768: 139 of 1,988 question types → 35 (all multi-part or tables; they scroll a little).
* **Older five (`legacy-skin.css/js`, bumped):** the card fills the screen (JS sets its height; content centred, buttons at the
  foot), question box/input larger, a hyphen before a number shown as − (display only), a diagram that would overflow is drawn
  smaller; **Angle Relationships with a reason: diagram left, answer + reasons right** (≥ 1100px).
* **September quizzes:** multiply-divide-by-ten (no board), constant-difference and addition-compensation (no model) put the
  question in the middle of the screen, set large (`.layout.plain`); division-grouping's bubble fit now refits when the answer
  card appears/disappears and for one-row groups too (it overflowed by 75px or left bubbles tiny); stacked-bar and ×10 topbars
  (`auto minmax(0,1fr) auto`, buttons nowrap) no longer squeeze "Tools ▾" onto two lines. Perimeter's `qframe.css ?v=` was stale.
* Harnesses (session scratch): `sweep.mjs` (frame), `swb.mjs` (September), `swt.mjs` (whole-topic, via `?assignment=1&level=`),
  `swo.mjs` (older five), `sheet*.py` contact sheets. qf.mjs: every frame quiz still 10/10 right accepted, wrong refused.
