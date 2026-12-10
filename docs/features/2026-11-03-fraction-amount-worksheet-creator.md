# FRACTION OF AN AMOUNT — WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-03, later): FRACTION OF AN AMOUNT — WORKSHEET CREATOR.**
`worksheet-creators/stage-3/number/fraction-of-amount-division.html`, on the Area of a Parallelogram
generator's frame (same base CSS copied, bands, level chips, lettered types with counts, measured rows
packed into 196 × 281 mm pages, "Your turn" fill, answer key, `fitPass`). Test surface `window.__WS__`.
Listed as "Worksheet maker" beside the tool under MA3-RQF-02 (fraction-of-quantity + build-whole),
MA3-RQF-01, MA3-MR-02, MA4-FRC-C-01; first row of the tool's Tools menu; homepage Worksheet Creator
card (pill 36 -> 37). `toolLinks.js?v=` bumped in resources/index.html and portal/teacher.
* **Levels set the size of ONE PART** (Sweet 2–5, Mild to 10, Medium 6–12, Spicy 11–25, amount ≤ 300);
  the **Fractions** select (Stage 3 halves/quarters/fifths/tenths default, + thirds/sixths/eighths, any to
  twelfths) sets the denominators. Random fractions are simplest form; A is unit fractions, B–F never.
* **Sections (the bar fades):** A One part is a division (bar cut, fill each part, ⅕ of 20 = 20 ÷ __ = __)
  · B Divide, then multiply (cut + shaded: one part, then a parts) · C Draw the bar (uncut bar, whole
  bracketed) · D Write it five ways (from the fraction to a × 1/b of n, a × (n ÷ b), (n ÷ b) × a, n/b × a; and
  from a form back to the fraction; "fill the gaps" or "write each form on a line") · E True or false (2 true
  from a × (n ÷ b), (n ÷ b) × a, n/b × a, a × 1/b of n, n ÷ b × a, (a × n) ÷ b; 2 false: swapped top/bottom, one part
  only, never divided — all whole-valued, never two "swapped" on one card) · F Spot the mistake (swap /
  stop at one part / never divided / added the top number) · G Use it (12 contexts, bike ≤ 120, movie ≤
  180) · H Build the whole (bracket under the shaded parts, "?" on the whole) · I Fluency (off; five
  forms rotating, 3 a row). D/E/G never go 3 across.
* **Gaps are ruled lines, never boxes** (teacher rule from the multiplying-fractions creator); a fraction
  to write in is just the fraction line with room above and below. Colour = role (amount blue, parts
  purple, taken orange) as on the tool; E and F statements are plain ink so colour can't give it away.
* Bars are SVG in mm (`barSVG`): whole bracket above, optional bracket under the taken parts, ⅕ names,
  ones lines only where they are ≥ 1.5 mm apart.
* Verified (Playwright): 1,920 generated questions per run re-checked (sets, ranges, divisibility,
  simplest form, unit/non-unit per section, every E statement re-evaluated from its own text), six
  configurations with nothing past a page or wider than its card, key mirrors the paper, every answer in
  its key card, no answers or values on student pages, PDF pages = preview.
