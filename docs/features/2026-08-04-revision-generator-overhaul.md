# REVISION GENERATOR overhaul +

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-04. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-04, session — being pushed): REVISION GENERATOR overhaul +
Stage 3.** Big session on `assessment/exam-builder/` (the "Revision Generator"
on the homepage). Three strands:

1. **Print/layout rules, all universal across the five templates.** Stacked
   fractions no longer spill into the line above (`--frac-scale` /
   `--frac-leading` in `hsc-template.css`); diagrams are sized at a CONSTANT
   SCALE from their own ink so a label is the same physical size in every
   question (`fitDiagramSvg()`); tables, diagrams and answer rules all align
   with the prompt text via `--content-indent`; topic bands can never be
   stranded from their questions; an expression that ends a prompt is set on
   its own line and is never split; thousands separators are non-breaking.
   `styles/print.css` now suppresses the "A4 preview" watermark.
2. **The worksheet template was rebuilt.** Answer space is a KIND, not a
   t-shirt size — see `utils/answer-space-rules.js` `resolveAnswerSpace()`:
   a short answer gets a small inline box, working gets ruled lines sized by
   marks, and a question answered on its diagram gets nothing. Same paper went
   from 61 pages to 20. Two columns, like the textbook template.
3. **STAGE 3 (Years 5–6) added.** Stages are now DATA (`STAGES` registry in
   `app.js`) rather than hardcoded pairs, so a new stage is one entry. **Five**
   banks built so far — Represents Numbers, Additive Relations, Fractions,
   2D Space and Area, and **Geometric Measure** (18 types: coordinate plane in
   one and four quadrants, metric length, perimeter, protractor reading, and
   angles on a straight line / at a point — reusing the linear, angle and
   length engines, no new engine needed). See
   `assessment/exam-builder/docs/stage-3-syllabus-reference.md`, which is the
   source of truth for scope, outcome mapping and the calibration conventions
   every further Stage 3 bank should follow.

New `assessment/exam-builder/tools/` harnesses (plain `node`, no deps except
`picker.mjs` which needs jsdom and skips without it), plus `layout-check.html`
which renders real questions in the browser and measures the boxes.
