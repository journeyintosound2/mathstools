# CIRCUMFERENCE OF A CIRCLE — ROLL IT BY HAND, SPIN FIXED, BOARD + SIDE PANEL

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-29. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-29, evening): CIRCUMFERENCE OF A CIRCLE — ROLL IT BY HAND, SPIN FIXED, BOARD + SIDE PANEL.**
`interactive-tools/stage-4/measurement-space/circumference-of-a-circle/index.html`, still one self-contained file.
Project doc `claude/circumference-tool-notes.md`. Test hook `window.__CIRC` (no test script in `tools/` yet).
* **The spin was wrong:** the old roll-out moved right while turning ANTICLOCKWISE (a wheel skidding at twice its speed).
  A wheel rolling right turns clockwise and lays down its rim anticlockwise from the start mark, so the diameters are now
  WOUND ON ANTICLOCKWISE (1 left, 2 bottom, 3 right, gap just right of start), in Test mode too. One constant: `DIR = -1`.
  Verified numerically: contact point always the right rim piece, zero slip, one turn ends exactly on π.
* **Roll it out is the class's:** the circle drops onto 0 (start mark on the line) and is rolled by dragging anywhere on the
  board (relative drag), the Roll slider, or Next/Space = "Roll it for me". The wrapped sticks stay faint; the wheel paints
  the circumference over them. Zooms unlock after one full turn. `goTo(S_GAP)` = already rolled (roll 1).
* **Shell like Area of a Trapezium:** mode tabs (Find the number / Test a number), New circle (R), Start again, panel (P),
  full screen (F; Esc leaves). Panel: diameter chips, Predict first, Show the measurements, story in 7 chapters (10 zooms =
  1 line). The live controls (#ctl) MOVE onto the board's dock when the panel is hidden. localStorage `mmt.circumference.v2`
  = `{panel}`; with nothing saved, 980–1099 px wide starts with the panel hidden. Settings keeps only Running count and Number line.
* Geometry: R 160 (was 188), number line starts at x = R + 24 so the wheel on 0 is whole.
* **Zooms are anchored on pi (same day, later).** `runZoom` keeps the window width geometric and slides pi's place ACROSS the
  line steadily (`fa → fb`). The old one moved the window CENTRE steadily, which threw pi to 183% of the line's width during
  the first zoom (the jolt Jeff saw). The wheel rides with pi and fades during the first zoom; new tick labels wait until
  e > .72. Bands and ticks are clamped to the line (LX..LX+LW).
* **Test a number is EXACT.** The typed number is kept as a string (`S.nStr`) and compared with pi held to 130 decimals
  (`PI_DIGITS`, BigInt: `bigOf`, `minusKPi`, `cmpPi`). Up to 100 decimal places may be typed (`MAX_DP`). The drawing takes
  only ONE exact number, the end angle `dEnd = 2(n − M·pi)`, and the rim uses `y = py − off + 2r·sin²(d/2)` so it stays
  right at any magnification — there is no zoom cap now (it was ×1,000,000, which is why 3.141592654 "overlapped by 0").
  Beyond ~10⁻⁴ of a diameter the verdict adds `scaleStory()` ("even on a circle as wide as the solar system, the gap would
  be about 2.1 mm"). Gaps print with their zeros grouped (`fmtExact`), past 23 zeros as "0.(32 zeros)288".
* **Test UI:** big guess box (× d), live decimal-place count, "Your squeeze" card (best too-few < C ÷ d < best too-many,
  "Pinned down: 3.14159…" = digits the class has PROVED from its own guesses via `pinned()`, tries as chips that re-wrap).
  No example anywhere says 3.14 (the error line now says "like 3 or 3.5").
* **2026-11-30 feedback round.** (1) **The board never changes height** within a mode: `.hint` is a FIXED strip (3.3em; 4.6em
  with the panel away) whose content sits in one `.hIn` wrapper (`setHint()`), `.dock` is a fixed 66px, and the statement's
  maths can't grow its line. Before: 582 → 496 → 467 → 582 px through drop, roll and first zoom (the "snap" and the "cut").
  Also fixed: `.dock .testCtl{display:grid !important}` beat `[hidden]`, so Test-a-number's box showed in the demonstration.
  (2) **Pops:** passing each whole diameter while rolling flashes that stretch, bursts a ring and pops "1 diameter" /
  "2 diameters" / "3 diameters" (`pops`, `popsSvg`, own rAF `popTick`). (3) The rolled-out sentence is gone (maths only).
  (4) **Zooms slower and seamless:** first zoom 3.2 s, others 2 s, all the way out 4.5 s; badges, start label, chips and the
  end label fade in as the wheel fades (`lift = 1 − wheel.vis`); the "zoomed in ×10" chip no longer blinks off mid-zoom.
  (5) **Test a number:** the zoom is the big Next button (orange, "🔍 Zoom to the join ▸" → "Closer still ×10 ▸", ◀ "Zoom
  out"; →/Space/← work), shown only after the wrap finishes. The squeeze card and the on-board "magnified" lines are gone.
  (6) **"Interesting facts!"** button (key I) beside New circle: `demoFacts()` / `testFacts()` build the facts for what is
  on screen (zoom factor, screens wide, mark spacing or miss as a real size with hair/blood cell/virus/atom comparisons,
  giant-circle story, digits proved, Archimedes, NASA 15 dp, ~40 dp for the universe, Jones 1706/Euler 1737, Zu Chongzhi
  355/113, Lambert 1761, Pi Day). List popover → big card over the board (◀ ▶, Esc). π history only from the naming step.
  Sources are listed in the code comment. A count badge waves when new facts arrive.
* **Back plays every step in reverse (2026-11-30).** `back()` (Back buttons, ←): a diameter unwinds off the rim and lies
  back down as the stick (the same lift/roll beats with `rev:true`), the circle rolls back to 0 and lifts off the line
  (`drive` beat for the roll, then the drop reversed), and each zoom zooms back out — out of the first zoom the rolled
  wheel fades back in. Every reverse ends in `goTo(to)`, so it lands exactly where a jump would (checked for all 15 steps).
  A second press mid-move finishes it. `runBeats` beats now take `rev`, `start()` and `drive(p)`. `goTo` stays instant.
* **A new number while zoomed in zooms back out first (2026-11-30, Test a number, Jeff's call).** `wrapNumber`: if the
  camera is zoomed in, `runPhases` zooms smoothly back to the whole circle still showing the OLD string
  (`strTween = {D}` holds its overshoot n − pi as a float while `S` already holds the new number), then the new string
  is wrapped from the start mark exactly as a fresh wrap, and the zoom button comes back for the class to zoom in again.
  A version that kept the zoom and slid the end to the new number was built and dropped the same morning in favour of
  this. Lands identical to a fresh wrap (checked); pressing Wrap it again mid zoom-out carries on from where it is.
