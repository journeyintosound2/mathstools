# CONVERTING UNITS OF MEASUREMENT

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-31, session — being pushed): CONVERTING UNITS OF MEASUREMENT
— WORKSHEET CREATOR.** `worksheet-creators/stage-4/measurement-space/unit-conversion.html`,
the printable sibling of the tool above, built from Jeff's own Stage 3
“Converting units of capacity” sheet (a full double number line with values
missing down BOTH lines, then plain conversions). Same shell, spice ladder,
trilingual convention, measured-then-greedy pagination and answer key as the
Multiplying Fractions creator — read that one's notes first, this is the same
machine.

* **Five sections, scaffold fading left to right** (`line`, `jump`, `fluent`,
  `compare`, `word`), each independently toggled with its OWN question count
  and its OWN spice ladder. **A** fill a whole number line (the Stage 3
  opener) → **B** one jump from the 1 : ratio anchor → **C** bare conversions
  → **D** write `<` `=` `>` between two measurements → **E** short in-context
  problems.
* **TWO orthogonal controls, and they must stay orthogonal:** **Stage** picks
  the UNIT PAIRS (Stage 3 = neighbouring units only, and never mg or t;
  Stage 4 = any gap), **Level** picks the NUMBERS on them. So a Stage 3 class
  can still meet spicy decimals on L and mL.
* **Section D's whole point is the EQUAL pairs.** Roughly one comparison in
  four is genuinely equal (2.5 km vs 2500 m), because a student reading only
  the digits will always call it “<”. Do not “fix” the frequency down.
* **TWO multiplier pools, and the difference matters.** `poolFor(level, k,
  forPicture)`: the DRAWN pool obeys the teaching tool's constraints (0.25 ≤
  lam ≤ 12, |lam−1| ≥ 0.1) so the picture works; the TEXT pool is wider,
  which is where `8886 mL = 8.886 L` lives. Both cap decimal places at
  `log10(ratio)` so the smaller unit always lands whole.
* **The printed jump needs FOUR extra limits the board does not** — it gets a
  quarter of the width. Ratio ≤ 10 000, lam ≤ 6, |lam−1| ≥ 0.3, and its own
  620-unit viewBox (a 1000-unit one shrank the type to nothing). It also
  **draws no zeros**: the closed left end says zero already, and on a
  half-page card the two zero labels sat on top of the anchor.
* **Fill-the-line ticks are BUCKETED, not just min-gapped.** Random picks with
  a minimum gap still clump — five ticks landed at 1, 6, 7, 8, 9 and left half
  the line empty. One tick per bucket, jittered inside the middle of it, is
  irregular (the point) AND spread (legible). Grids must be fine enough to
  jitter in: with E=1 at tenths there are only 10 slots and four ticks are
  FORCED onto 2, 4, 6, 8, which put two identical lines on one page. Hence
  `SPAN_DEC` prefers finer grids and the dedupe key for a line is its TICK
  PATTERN ALONE, ignoring units.
* **The given side ALTERNATES down every line** — that is what makes one
  picture ask for both directions.
* **Reasoning prompts are TAGGED by measure** (`fam`), because a
  capacity-only sheet arguing about kilometres is a sheet nobody reads. Keep
  at least two per family so a one-measure paper can vary them.
* **The larger unit is on TOP**, matching the teaching tool. Jeff's original
  sheet had mL on top; consistency with the board won.
* **Nothing on the student half is coloured** — these get photocopied. The
  only colour is the answer key's green.
* **Gotchas:** every printed value is length-capped (≤ 9 characters) or a long
  one wraps and makes a card taller than the row the packer measured;
  comparisons use `baseOf()` (scale to whole thousandths FIRST) because
  `12.06 * 1e9` carries fuzz that made two genuinely equal amounts compare
  unequal; and the pagination heights are NaN-proofed so a zero-layout
  environment cannot produce a nonsense budget.
* **Verified headlessly** (jsdom, 71 checks): 2240 generated questions
  re-derived independently (including that every printed `<` `=` `>` is the
  true relation and never compares two values in the same unit), 5337
  multipliers for exactness and whole smaller-unit values, 672 number lines
  for tick spread/alternation/wholeness, rendered pages inspected for answer
  leaks on the student half, section lettering, question numbering, the
  trilingual rendering in all three languages, template completeness across
  EN/AR/FA, every option toggle and Reset. Audited again under Playwright for
  real layout: no page overflows its A4 box, no question is lost or
  duplicated when a section splits, non-final pages run 95–97% full, and the
  Arabic and Farsi papers were screenshotted.
* **Wired into the homepage** (`index.html`): a full *Interactive Tool* card
  and a *Worksheet Creator* mini card, so both appear under the nav's
  Interactive Tools / Worksheet Creator tabs and in search. Their
  `data-search` text spells the units out in FULL (millilitres, kilograms —
  a teacher does not type "mL") and carries all five outcome codes and both
  stage words, since a card can only hold one `data-stage`.
* **Housekeeping done at the same time:** the hardcoded `.group-count` pills
  on the homepage had drifted — worksheet-creator said 18 for 24 cards and
  online-quizzes said 20 for 23, both wrong BEFORE this change. All three
  (with interactive-tools 19 → 26) now match the cards. **They are hardcoded,
  not computed** — the live counts are only on the chooser tiles
  (`refreshCatCounts`), so a new card means editing the pill by hand.
* **TODO:** the AR/FA strings want a fluent proofread (same as the other
  creators). A **cubic-units section** (isometric cubes — how many small cubes
  fill the big one, leading to 1 cm³ = 1 mL) was scoped from Jeff's original
  sheet and deliberately left out of v1.
