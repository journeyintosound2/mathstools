# PERIMETER OF PLANE SHAPES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-01. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-01, session — being pushed): PERIMETER OF PLANE SHAPES —
WORKSHEET CREATOR.** `worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html`,
the printable sibling of the teaching tool and cross-listed under the same
outcome (**MA4-LEN-C-01**). Same shell, A4 machinery and trilingual EN/AR/FA
convention as the Unit Conversion creator; the tool's "Tools ▾" menu is now a
single live row pointing at it, with only Student Quiz still greyed out.

* **THE FIGURES ARE THE TEACHING TOOL'S OWN.** The whole geometry section is
  lifted from `interactive-tools/.../perimeter-plane-shapes/`, with
  `applyReasoning` taking the missing-side mode as an ARGUMENT instead of
  reading tool state. Fix a shape in one place and port it to the other.
* **FIVE SECTIONS, AND THE ORDER IS THE POINT.** **A Find the missing side**
  asks for one length and explicitly *no perimeter* — the commonest Year 7
  error is adding four numbers when the figure has six sides, so the sides
  get a section of their own. **B** is perimeter with every side labelled,
  pure addition. **C** puts the two steps together. **D Work backwards**
  gives the perimeter and takes a side away. **E Use it** is short Australian
  contexts. Teacher choice 2026-09-01: no "use the shortcut" section.
* **EQUAL SIDES ARE MARKED, NOT REPEATED — IN EVERY SECTION.** Teacher
  feedback 2026-09-01: three `17.5 cm` labels crammed into one notch. So
  `markEqualSides` groups edges by their LENGTH on the finished figure (not
  by the builder's `cls`, which composites do not set), gives each class its
  own tick count, and prints the value ONCE — the rest carry the marks alone
  (`e.hide`). Capped at three classes; nobody counts four tick marks. A side
  printed in another unit is left out of the grouping, because its text does
  not match its partners'.
* **THE MARKS ARE NOT OPTIONAL.** The toggles for equal-side and right-angle
  marks were REMOVED (teacher feedback 2026-09-01): without them an
  unlabelled side cannot be assumed equal and the question has no answer.
  Headless checks assert every hidden side has a visible equal partner with
  the same tick count, that no two different lengths share a tick count, and
  that everything printed is still enough to answer the question.
* **WORK BACKWARDS HAS TWO SHAPES.** An equal-sided figure (square, rhombus,
  equilateral, regular polygon) gets NO side labelled and P ÷ n is the
  question; everything else has every side but one, and the answer is P minus
  the rest.
* **THE ANSWER KEY GIVES THE REASON.** `whyOf` prints "equal to the 9 cm
  side", "4 + 3 = 7 cm" or "16 − 9 = 7 cm" under every answer, so the key can
  be handed to a student. Do not reduce it to bare numbers.
* **FOUR THINGS MAKE THE PAGE FILL, AND THE LAYOUT REPEATABLE.** Teacher
  feedback 2026-09-01 was that the spacing was hit and miss and re-generating
  gave a different fit each time. Measured, the causes were:
  (1) every figure had its OWN viewBox aspect, so one card was half again as
  tall as its neighbour and the grid row stretched to the tallest — now a
  FIXED `VBW × VBH` box, and every figure card is exactly the same height;
  (2) the worksheet and the key shared one pagination while a key card runs
  up to 138px taller than the blank one it mirrors (the reason line), so the
  worksheet reserved the KEY's height and left ~100mm of every page blank —
  the two halves are now paginated SEPARATELY, same questions, same order;
  (3) heights that varied per run — the randomly chosen reasoning prompt and
  the word cards — are now pinned (probe the TALLEST prompt, and
  `.qCard.word` has a min-height), which makes the page count identical on
  every press of Generate;
  (4) whatever the questions leave is taken by the reasoning box, or by a
  ruled **Working** box when the prompt is off, and neither carries a
  max-height any more. Worksheet waste is now 3mm in every configuration.
* **PACKING IS MAXIMIN, THEN DE-WIDOWED.** Rows only fit a page in whole
  numbers, so tightening the cap does nothing until it crosses a threshold —
  searching for the first cap that still fits just returns greedy. Every cap
  is tried and the packing with the FULLEST emptiest page wins. A uniform cap
  still cannot say "three rows here but stop before the word problems there",
  so `deWidow` then pulls whole rows back off the second-to-last page until
  the last one carries its weight, and re-derives the "continued" flags.
  9, 9, 6, 1 became 9, 9, 4, 3.
* **THE PACKER WALKS REAL ROW HEIGHTS.** Every card is measured in the probe,
  per half, and the pages are filled row by row. Sampling one row drops a
  card under the page footer.
* **NOT THE SAME SHAPE TWICE RUNNING**, and the Sweet tier is four shapes,
  not two — squares and rectangles were a third of every paper.
* **THE LABEL SOLVER IS THE TOOL'S, AND SO ARE ITS TRAPS.** Real metrics from
  a hidden `#probeText`; most-constrained-first placement with each label free
  to sit either side of its own line; then relaxation; then the type steps
  down. **`#probeText` MUST carry `text-anchor:middle; dominant-baseline:middle`**
  — a start-anchored probe hands the solver an offset of half the label width
  and every box lands wrong, which is exactly the bug that put labels outside
  their figures on the first run. And `PADX` must be wide enough to hold a
  whole label outside the figure, or the clamp drags numbers back over the
  shape's own edge.
* **Verified** through Playwright: 115 checks including every generated answer
  re-derived from the geometry at all four levels, the shape tick-list obeyed,
  nine different papers checked for label collisions / labels outside their
  figure / cards under the page footer, the answer key mirroring the worksheet
  question for question, all three languages with the units staying Western,
  and the control panel's warnings and reset. Harness: `check.mjs` in the
  session scratch, not the repo.
