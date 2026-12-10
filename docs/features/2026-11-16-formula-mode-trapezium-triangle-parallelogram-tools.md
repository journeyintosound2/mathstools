# FORMULA MODE in the trapezium, triangle and parallelogram tools

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-16, later): FORMULA MODE in the trapezium, triangle and parallelogram tools.** Settings →
Formula mode (`S.set.formula`, saved; off by default). Every length label becomes a letter (trapezium a, b, h;
triangle and parallelogram b, h; Rectangle mode l and b; rhombus diagonals x and y, half of one ½y — the NSW
formula-sheet letters), units drop out (`U()`/`U2()` return ""), the panel steps and the label beside the shape
build the expression ("Rectangle = (a + b) × h" → "Trapezium = ½ × (a + b) × h"), and the statement line shows
"Area = ?" until the last step, then the formula. Letters are maths italics (`.app.fm`). The pictures (cuts,
slides, rows lighting up) are unchanged; the parallelogram tool's running totals and counting digits hide.
Done with `sym(letter, number)` and a `fmt` that passes strings through. Verified: with Formula mode OFF all three
tools draw exactly what they drew before (314 frames compared with the old files, within half a pixel); ON: no
number, NaN or units on any board label over every step of every mode; trapezium layout audit 16,000 frames clean.
