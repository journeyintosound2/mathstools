# STAGE 3 MULTIPLICATIVE RELATIONS

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-17. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-17, session — being pushed): STAGE 3 MULTIPLICATIVE RELATIONS
+ GEOMETRIC MEASURE.** Two more Stage 3 banks, taking the stage to **6 of 8**
topics. **Geometric Measure** (18 types) reuses the linear, angle and length
engines. **Multiplicative Relations** (21 types) needed the one genuinely new
engine, `engines/array-area/array-area-engine.js`, which draws four things:
an array, an area model (build it, read it), a factor-rectangle set, and a
hundred chart with multiples shaded. Twelve of its twenty-one types carry a
figure, because "use partitioning and place value to multiply" is a claim
about a picture. Division reuses the SAME rectangle with the quotient
missing, so the inverse is visible rather than asserted.
Every Stage 3 bank now has its own harness in `assessment/exam-builder/tools/`
(`node tools/stage3-<topic>.mjs`) that re-derives every answer independently
of the bank — the new `stage3-multiplicative.mjs` caught a live defect, where
`a − b × c` could evaluate negative (Stage 3 has no integers yet); the bank
now builds the product first and places the start number above it.
