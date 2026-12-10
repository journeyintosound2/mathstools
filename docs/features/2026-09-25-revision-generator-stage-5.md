# REVISION GENERATOR — STAGE 5

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-25. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-25, session — being pushed): REVISION GENERATOR — STAGE 5
COMPLETE.** `assessment/exam-builder/`. All 41 Stage 5 outcomes now have a
bank in `question-banks/stage-5/`, registered in `STAGE5_TOPICS` (app.js) in
syllabus order — 528 Stage 5 question types. Read
`assessment/exam-builder/docs/stage-5-syllabus-reference.md` first (coverage
table with type counts, content per focus area, engine notes). 29 NEW banks:
Algebraic Techniques B/C, Indices A/B/C (C = surds + fractional indices),
Equations B/C, Linear Relationships A/B/C, Non-linear C, Variation and Rates
of Change A/B, Polynomials, Logarithms, Functions and Other Graphs, Numbers
of Any Magnitude, Trigonometry D, Area and Surface Area B, Volume B,
Geometrical Figures A/B/C, Circle Geometry, Data Analysis A/B/C, Probability
A/B. Gap-fill `extra-types.js` on Algebraic Techniques A, Trigonometry A,
Volume A, Introduction to Networks (Networks has only NET-P-01 — no separate
"networks and paths" outcome). ENGINES: new `engines/plane/plane-engine.js`
(`MMT_PLANE_ENGINE`) is the ONE number plane for all Stage 5 graphs — curves
line/quadratic/poly/exp/log/hyperbola/circle/sin/cos/tan, regions, points,
segments, `polylines`, and `diagramType: "options"` (A–D cards, `columns: 2`
for a 2×2 grid); geometry `circles` + `localLabels`; solids `measured`
(pyramid, cone, cylinder, sphere, hemisphere, composites); statistics
`box-plot` (+ guides when blank) and `scatter`; probability `tree` + `venn`
(2/3 sets); algebra `area-grid`; markup token `[[sup:…]]`. Shared helpers:
`question-banks/_shared/algebra-helpers.js` (mono/poly/joinTerms, exact
rationals `Q`, surds, `fromRoots`). HARNESS: `node tools/stage5.mjs` (every
bank × type × 60: leak lint + independent re-derivations — polynomial
remainders, cubic roots, probabilities in [0,1], circle angles, lines
through points). Gotchas: the renderer trims every viewBox to its ink, so a
blank "draw here" diagram needs faint guides (box plot) or axes to keep its
size; the network engine draws at a fixed 720×420 frame (not trimmed), so
spread its nodes across that frame. Open items: network-engine labels print
small; algebraic-techniques-a/equations-a/fin-a/trig-b/trig-c generators
crash if `allowedTypes` is `null` (the app always passes an array).
