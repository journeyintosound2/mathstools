# UNIT CIRCLE — "TRIG NAMES" SIDE LABELS

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-19. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-19, later): UNIT CIRCLE — "TRIG NAMES" SIDE LABELS.** A fourth label mode `trig` (board switch button
"sin θ", Settings › Side labels › Trig names, L cycles all four): the sides read ±cos θ and ±sin θ (signs once the
whole circle is reached, like Letters), the point reads (cos θ, sin θ) and the tan readout is ±sin θ / ±cos θ.
Applications keep their own labels (9 cos θ, cos θ, 0.7 sin θ). `fitTop()` keeps the board's top row on one line
(classes `tight` / `tighter` shrink the switch and hide the quadrant tag beside the open panel); it re-runs when the
quadrant tag, label mode or panel changes. Audit: 1,320 frames (trig + letters × 12 steps × 5 viewports) clean.
