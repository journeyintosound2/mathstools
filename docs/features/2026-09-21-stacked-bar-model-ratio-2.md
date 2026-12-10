# STACKED BAR MODEL — RATIO

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-21. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-21, session — being pushed): STACKED BAR MODEL — RATIO —
WORKSHEET CREATOR.** `worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html`
(a new folder), listed under **MA4-RAT-C-01** beside the teaching tool, whose
"Tools ▾" menu is now ONE live row pointing at it — the two related-tool links
were removed on teacher request (2026-09-21) — with only Student Quiz greyed.
Same shell, bands, spice chips, measured A4 pagination and answer key as the
other creators; **no trilingual layer** (same deliberate omission as the
multiply/divide-by-ten creator — a clean addition whenever it is wanted).
* **FIVE SECTIONS, AND THE PICTURE COMES OFF LAST.** **A** share a total ·
  **B** one share known · **C** the difference known — the tool's three types
  with the bars drawn — then **D draw the bars yourself** (an empty box and
  nothing else) and **E use it** (words, no picture). D is the section that
  matters: a student who can draw the bars owns the model.
* **THE GIVEN AMOUNT IS BRACKETED ONTO THE PART OF THE MODEL IT MEASURES**, as
  on screen: a brace around both bars (A), a bracket over the known bar (B), a
  bracket over the dashed gap boxes (C). Top bar's bracket above it, bottom
  bar's below, so it never sits between the two bars.
* **A BOX IS AT LEAST 9mm ACROSS AND AT MOST 13mm**, and a question whose ratio
  needs more width than its column has is printed across **two or more columns**
  automatically (`spanFor`) — the alternative is a 9 : 7 ratio drawn at 5mm a
  box, which nobody can write a number inside. The model is one SVG per
  question in millimetres, so a box is a known size on paper.
* **NOTHING ON THE STUDENT HALF IS COLOURED** (these get photocopied) — the two
  bars are told apart by their labels. The key fills every box in green and
  gives the reasoning, not just the totals.
* **Defaults are bare: only the bars.** The one-part line, check line, thinking
  prompt and answer key all start off.
* **Two pagination traps, both fixed here:** a section that carries over prints
  a "continued" chip, and on a long heading that chip is what wraps the heading
  to a second line — so the packer measures the heading WITH it. And every
  `.section` carries a bottom margin including the last one on a page, so a new
  section costs heading + rows + that margin. The "write your own question"
  filler is removable when it will not fit; the thinking prompt never is (it
  gets a page of its own).
* **Verified** through Playwright: 2400 generated questions (simplest form,
  never 1 : 1, level ranges, every amount exact, the word problem's type
  matching its sentence), the drawn box counts against the printed ratio, the
  amount on the model being the one in the question, the key mirroring the
  worksheet question for question with every answer re-derived, no page over
  the print budget at three densities × five levels × three option sets, and
  ratios never wrapping across two lines. Harness in the session scratch:
  `wscheck.mjs`.
