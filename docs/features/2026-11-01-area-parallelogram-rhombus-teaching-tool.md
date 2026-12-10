# AREA OF A PARALLELOGRAM & RHOMBUS — new teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-01. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-01): AREA OF A PARALLELOGRAM & RHOMBUS — new teaching tool** at
`interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/index.html`, built on the triangle tool's
shell and conventions (green shape, scissors cut → thin white gap → slide, every animation reversible on Back,
shape locked after step 1, formula only with Settings → Show the calculation, Space = start again, Enter = new
shape, →/← step, 1–3 modes, F full screen). Modes: **Rectangle** (array: count one row square by square, then
the rows with running totals b, 2b, 3b…; squares included) · **Parallelogram** (base b, height h, lean d; one
cut along the height + slide one base along when |d| < b, strips one base wide when it leans further — `plan()`;
a rhombus preset uses 3-4-5 / 6-8-10 / 5-12-13 so the sides are whole numbers and get equal-side marks; the
sloping side is labelled as a distractor when it is a whole number) · **Diagonals** (rhombus p × q: cut along
both diagonals, the two bottom pieces slide up into the top corners → p × q/2, half the dashed p × q
rectangle). Every story ends with an extra reveal step (`withReveal()`): the area pops up as a bubble in
the middle of the shape ("28 square units" / "40 cm²"). Rectangle mode starts pale green and each square
darkens as it is counted. localStorage `mmt.paraArea.v1`. Test surface `window.__PA__`. Quiz and worksheet generator below.
