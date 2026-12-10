# UNIT CONVERSION — DOUBLE NUMBER

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-31, session — being pushed): UNIT CONVERSION — DOUBLE NUMBER
LINE.** A new Stage 4 teaching tool at
`interactive-tools/stage-4/measurement-space/unit-conversion-number-line/index.html`
(self-contained inline CSS/JS, same shell/tokens as the Stage 4 fraction
tools). Metric conversions are done by SCALING, not by a rule about zeros: the
larger unit runs along the top line, the smaller along the bottom, and every
value on the page is the same multiplier applied to the `1 : ratio` anchor.

* **The anchor never leaves the screen.** Step 1 is `1 km / 1000 m` and
  nothing else; every later position is drawn WITH it, because the whole
  argument is “2 is twice 1, so it is twice 1000”. This is why the drawn
  domain is `max(1.35, lam * 1.28)` rather than something that frames the
  target nicely — do not “improve” it into a view that drops the anchor.
* **Steps are anchor → (pose → reveal) × n**, endlessly, generated lazily and
  cached in `state.rounds` so Back replays the same numbers instead of
  re-rolling them. Each Next to a NEW position runs a two-phase tween in one
  animation (old target fades, line geo-zooms, new target arrives); pose →
  reveal does NOT zoom, so the eye stays on the position.
* **The blank ALTERNATES top and bottom** (`r % 2`), so the class converts in
  both directions. Big-to-small and small-to-big are deliberately told as the
  SAME act — the × arc is identical on both lines either way — with the
  × / ÷ rule carried only by the one line of maths underneath.
* **The scaling arc arrives in two halves:** the GIVEN line's `× lam` arc is
  there at the pose, and the other line's identical arc appears with the
  answer. “The same jump on both lines” is the reveal. The vertical green
  `× ratio` link is shown alone at the anchor step, then at the target on
  each reveal — two routes to the same answer, a commutative square.
* **The faint hop marks are NEVER labelled.** Labelling every anchor multiple
  on both lines would hand over the answer; unlabelled they let a child count
  hops. When the target falls between hops that ONE interval is subdivided,
  and the subdivision is chosen (2/4/5/8/10/16/20) so the target lands ON a
  mark — a target floating between sub-ticks reads as a drawing error. Skipped
  when the marks would come closer than 18px.
* **Three hard constraints on the multiplier `lam`,** all about the picture,
  enforced in `lamPool` and asserted headlessly: `lam >= 0.25` (closer to zero
  and the label collides with the 0), `lam <= 12` (further out and the anchor
  is squashed against the left edge), and `|lam - 1| >= 0.1` (a target sitting
  on the anchor hides the jump). **Big numbers come from a bigger unit gap
  (km → cm gives 1 : 100 000), never from a bigger multiplier.**
* **Tiers vary the VALUES, not the units** — Starter (whole 2–9) → Core (whole
  to 12 + halves) → Stretch (one decimal place, values under 1) → Challenge
  (awkward decimals — 0.375, 1.125, 11.25). A tier may carry at most
  `log10(ratio)` decimal places (`+1` at Challenge, which is the only tier
  allowed a decimal on the smaller-unit line).
* **Gotcha — floating point:** `8.2 * 1000000` is `8199999.999999999`. Every
  product goes through `mulK()` (scale to a whole number of thousandths
  FIRST), and `round9()` rounds to 12 SIGNIFICANT figures, not 12 decimal
  places — the bottom line reaches into the billions for mg and mL.
* **Gotcha — the settings menu must NOT scroll.** The Difficulty submenu is
  absolutely positioned outside the menu box, so any `overflow` but `visible`
  on `.settingsMenu` clips it away entirely. Keep the menu short instead.
* **Gotcha:** the stylesheet's `.nline text{font-family:var(--mathFont)}` beats
  a `font-family` presentation ATTRIBUTE, so UI-font labels go through
  `uiFont()` (inline `style.fontFamily`) — same trap as the area model.
* **Units:** length (km/m/cm/mm), mass (t/kg/g/mg), capacity (ML/kL/L/mL). The
  top list omits the smallest unit and the bottom list offers only the units
  BELOW the chosen top one, so the ratio always exceeds one.
* **Settings:** Measure / Top line / Bottom line, a Difficulty submenu, and
  four Display switches — Estimate first (default OFF; a typed prediction is
  locked in before Next unlocks, and is reported back at the reveal), Scaling
  arrows, Unit link, Faint hop marks.
* **Verified headlessly** (jsdom, 53 checks): 3080 multiplier/unit-pair
  combinations for exactness, decimal-place limits, whole smaller-unit values
  and label spacing; 480 pose/reveal pairs asserting the answer is NEVER on
  the line before the reveal (compared as whole `<text>` labels — substring
  matching false-positives, “375” lives inside “0.375”), that the empty box is
  there at the pose and gone at the reveal, the alternating blank, Back not
  re-rolling, the unit pickers, estimate mode, every Display toggle, Reset, and
  that the on-screen cue stays under 60 characters. Screenshotted through
  Playwright at every step including mid-zoom.
* **The Display defaults are all OFF except the hop marks** (teacher feedback,
  same session): the scaling arrows and the unit link are a REVEAL the teacher
  chooses to add, not scaffolding the class starts with. Do not switch them
  back on by default.
* **Cross-listed in `resources/toolLinks.js` under FIVE outcomes** — Stage 3
  **MA3-GM-02** (Length), **MA3-NSM-01** (Mass), **MA3-3DS-02** (Volume and
  capacity), and Stage 4 **MA4-LEN-C-01** and **MA4-RAT-C-01** (the double
  number line IS the ratio representation). Nothing is duplicated on disk;
  all ten rows point at the same two URLs. Its **“Tools ▾” menu holds two
  rows** — a live *Worksheet Creator* link and a greyed-out *Student Quiz*
  (the harness asserts that shape). No Firebase, no registry entry, no
  homepage card yet.
