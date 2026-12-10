# FRACTION OF AN AMOUNT — DIVIDE, THEN MULTIPLY

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-03): FRACTION OF AN AMOUNT — DIVIDE, THEN MULTIPLY.** Teaching tool
`interactive-tools/stage-3/number/fraction-of-amount-division/` (self-contained, no Firebase, test
surface `window.__FOA__`). Listed under **MA3-RQF-02** fraction-of-quantity (home, tag on the board),
**MA3-RQF-01** fraction-division, **MA3-MR-02** brackets-order + equivalent-sentences, and
**MA4-FRC-C-01** multiply-divide; homepage Interactive card (pill 39 -> 40).
* **Steps:** whole bar holding the amount → cut into b parts ("?" in each, the amount lifts into a
  bracket above) → each part shows n ÷ b → (a > 1) the a parts turn orange → answer: bracket under
  them reads a × v = ans and a copy flies to the sentence's `?`. A unit fraction skips the take beat.
  The answer is never in the sentence before the last step (one part IS visible in the bar — that is
  the method).
* **Colour = role in BOTH notations:** amount blue, denominator/÷ purple, numerator/× orange, one
  part teal, answer green. **"Write it as"** switch (or T) FLIPs each number token (`data-k` a/b/n/
  eq/ans) from ⅖ of 20 to 2 × (20 ÷ 5); a unit fraction's ops form is just 20 ÷ 5 (the 1 fades out).
  In ops form the bracket carries its value underneath from the "one part" step (order of operations
  made visible). Both notations share one sentence height (`.sentence{height:2.2em}`) so the board
  never jumps. Settings: written as 2 × (20 ÷ 5) or 20 ÷ 5 × 2.
* **Numbers:** Stage 3 default = halves, quarters, fifths, tenths (the syllabus list); + thirds,
  sixths, eighths; or any 2–12. Random fractions are in simplest form; ONE PART is kept 2–10 (a
  tables fact) or 6–25, amount ≤ 300. "New amount" (A) keeps the fraction. "Your own" accepts
  a ≤ b ≤ 12 and refuses amounts that don't share into whole parts, suggesting the nearest two.
* **FIVE FORMS + FOCUS VIEW + SPACE (Jeff, 2026-11-03):** the switch has five forms (`NOTATIONS`) —
  frac ⅖ of 20 · unit 2 × ⅕ of 20 (2 groups of one part; the "⅕ of 20" is the `grp` that carries the
  value underneath; its "1" is token `one`) · ops 2 × (20 ÷ 5) · ops2 (20 ÷ 5) × 2 · quot 20⁄5 × 2 (the division written as a
  fraction; the fraction line groups it, so no brackets). For a unit fraction unit = frac and ops = ops2,
  so `avail()` drops unit and ops2 and `eff()` shows them as frac / ops. Keys 1–5 pick one, T
  cycles; in the focus view ←/→ (and ↑/↓) cycle the forms. The old Settings choice "20 ÷ 5 × 2" was
  removed (it nearly duplicated ops2). The panel has New amount · New question · Your own; the
  board row stays one line by compacting the form buttons, hiding the "Write it as" label (shown in the
  focus view) and showing "Your own" as its icon below 1400px. **Focus view** (corner icon or F): the sentence card
  morphs to the middle of the screen over a dark veil (`.focusVeil`, rgba(15,23,42,.82)); a
  placeholder `#eqPh` holds its place so nothing underneath moves, and closing morphs it back.
  Classes: `fx` = fixed/centred geometry, `big` = the large type (removed first on close so the
  fonts shrink while the box flies home). The closing WAAPI animation uses fill:forwards and MUST be
  cancelled in `finish()` — left on, its left/top act as relative offsets on the card. Next/Back and
  O are off while focused (the bar is hidden); Space, A, T, 1–5 still work. **Space = New
  question** (was Next); Next is → or Enter.
* **Ones** (O / board button): faint unit lines inside each part, amounts ≤ 120 only. Record panel
  on by default; "Check: the parts make the whole" and "The other order: multiply first" off.
  Settings saved in `mmt.fracOfAmount.v1`.
* Verified: 318 Playwright checks (generation rules at every setting, every step in both notations
  and both forms, answer hidden until the end, fit with no scroll at 1366×768 / 1280×800 / 1024×768 /
  1920×1080, labels and numbers inside the bar, input refusals, ones counts, animated Back mid-flight,
  390 px phone). Possible next: improper fractions (two bars).
