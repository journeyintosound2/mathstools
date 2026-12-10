# THE UNIT CIRCLE AND THE TRIGONOMETRIC RATIOS

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-18. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-18, latest; reworked twice on Jeff's feedback): THE UNIT CIRCLE AND THE TRIGONOMETRIC RATIOS —
Stage 5 teaching tool** at `interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/index.html` (single
file, trapezium shell, no Firebase), under **MA5-TRG-P-02** (Trigonometry D, ideas unit-circle + trig-equations;
toolLinks row, `?v=` bumped in resources + teacher portal; homepage Interactive card, pill 42 → 43). Tools menu =
Worksheet / Quiz greyed. localStorage `mmt.unitCircle.v2` (settings only — every load starts at the stick); test
surface `window.__UC__`. Project doc `claude/unit-circle.md`.
* **FOUR MAIN STEPS (+ the sunrise branch below):** (1) a wooden stick, "1 unit"; (2) it lands on the plane ZOOMED IN ON QUADRANT 1 and turns to 40°;
  drag 0–90° only; (3) zoom out to the whole unit circle, graphs' x-axis 90° → 360°, side labels gain signs (±x, ±y);
  (4) **THE FERRIS WHEEL** (the first "real-world scene"): the stick swings to the bottom, the unit circle morphs into
  the wheel (dashed circle → rim, spokes, 12 gondolas, A-frame, ground, sky, stairs + platform; the x-axis becomes
  the dashed "halfway up (11 m)" line), a stick figure walks in and climbs into the bottom gondola, and the wheel turns
  90° to the start, halfway up on the right. Diameter 18 m, the ground drawn 2 m below the bottom. **HEIGHT IS
  MEASURED FROM THE CENTRE OF THE WHEEL (Jeff, 2026-11-18): h = 9 sin θ, d = 9 cos θ** (`FW`, `fh`, `fd`; one board
  unit = 9 m), so both graphs run −9 to 9 about zero. The triangle stays, in metres (9 sin θ / 9 cos θ / 9 m), with a
  height scale on the right whose 0 is the centre (−9 bottom, 9 top, −11 ground) and the rider's height marked on it.
  Two turns, 0°–720°: dragging unwraps (keeps counting past 360°). Panel in the wheel: Height from the centre · Across
  from the centre · a TABLE of the textbook positions (halfway up, top, halfway down, bottom … every 90° to 720°) whose
  h and d cells stay "?" until the wheel has reached that angle (`S.fmax`). Settings › Show the rules adds "= 9 sin θ".
* **"More applications ▾"** (`#appsBtn` / `#appsMenu`, opens upward) beside the Next/Done button: The Ferris wheel ·
  Sunrise over the year · a greyed "Coming soon" row. **Applications BRANCH off the whole unit circle (step 2):** every
  step has a `prev`; `nextOf(k)` gives its next; app steps carry `app`/`appName`. Next from step 2 = the Ferris wheel;
  the menu's `goApp(t)` backs out to the whole circle and enters the chosen app. Indices: K_Q1 1, K_ALL 2, K_FW 3,
  K_S1–K_S3 4–6. Show all = the end of the current app's chain. Back always returns to `prev`.
* **SUNRISE OVER THE YEAR (Jeff's design, 2026-11-18):** looking east from Jetty Beach, Coffs Harbour — stylised
  Muttonbird Island + northern breakwall left, the jetty in the middle, southern breakwall right; dawn sky, sea. The
  x-axis IS the horizon, scaled −1…1 (±1 ≈ 27° either side of due east: north to the left, south to the right). The
  stick is a MONTH HAND, 30° a month, **December (summer solstice, furthest south) at 0°**, so the sun rises at the foot
  of the triangle: position = cos θ. (1) `sun1` the scene; (2) `sun2` a PHOTO A MONTH: 13 strips (`SUNS`) stack DOWN
  the page below the scene, each kept when the hand reaches its month (`S.smax`), a red line joins the suns;
  (3) `sun3` the year fills and the record TURNS a quarter-turn (`P.turn`, −90°) into the graph of cos θ over 12
  months (labels counter-rotate). Panel: only the cos row ("Sunrise position") + a table Dec 0 … Dec 12 in two
  blocks of months. **The panel graph is LIVE from step 1 and STANDS UP (Jeff, 2026-11-18):** months run UP the panel
  and the position runs across with +1 (south) on the LEFT, so the curve climbs as the hand turns. That is the cos
  graph turned a quarter-turn anticlockwise; at "Turn it on its side" it turns a quarter-turn CLOCKWISE (with
  `P.turn`, together with the photo stack, which turns anticlockwise) into the usual view. `sunGraph()` draws it
  through one mapping C + u·a·dT + v·b·dV, shrunk mid-turn so the frame stays inside the panel. Shift + ↑/↓ = one month. P keys added: `sr`, `stk`, `turn`; views R4/R5.
* **THE TIDE (Jeff, 2026-11-18):** Coffs Harbour Jetty side on (not to scale): harbour floor, Jetty Beach rising to the
  right with the strip between the tide marks and "high tide mark", the jetty on piles with a TIDE BOARD on the seaward
  pile, Muttonbird Island behind, a fishing boat and a yacht on moorings (lines go slack as the water falls). The circle
  becomes a TIDE CLOCK (white face, HIGH TIDE / LOW TIDE / rising / falling) and **the water is always level with the
  tip of the hand**: h = 0.7 sin θ m from mean sea level (Coffs: range about 1.4 m), one turn = 12 h 25 min (`TIDE`,
  `tH`, `tHours`). θ = 0 is mid-tide rising. `tide1` the morph (drag 0–1080°, unwraps like the wheel; Shift + ↑ = one
  hour); `tide2` "Three tides" runs the clock to 1080° (37 h 15 min, `fillTide`). Panel: only the sine row (orange,
  "Height of the tide", hours on the x-axis) + a table every quarter turn (Mid ↑ / High / Mid ↓ / Low, time h:mm, h),
  filled as the clock passes (`S.tmax`). A time chip and rising/falling chip sit top-left of the board. P key `td`,
  view R6; steps K_T1 7, K_T2 8; menu row `data-app="7"`.
* The Ferris graphs' ±9 spec had been lost in the sunrise change (it plotted ±1); restored in `gspec`.
* **THE PENDULUM (Jeff, 2026-11-18, evening):** a bob on a long string from a lab stand; released from the right, its
  horizontal displacement is x = cos θ — the bob always hangs directly below the foot of the triangle (the shadow of
  the point on the reference circle), a ruler under it (−1 … 1, left / right). `PEND`, `bobY`, `pendBack` (wall,
  stand, string, ruler, dashed reference circle) and `pendFront` (drop line, bob, ruler mark). Steps `pen1` (morph,
  P key `pd`, view R7), `pen2` "A photo every twelfth of a swing" (strobe photos stack down the page, view R8, blue
  line), `pen3` fill to 1080° + turn. Panel: the upright live graph (`sunGraph`, shared with the sunrise; "right" /
  "left", time in swings) + a quarter-turn table (Far right / Centre ← / Far left / Centre →). Menu `data-app="9"`;
  steps K_P1–K_P3 = 9–11. `drawStack` is now shared: `stkTop()`, blue for the pendulum, red for the sunrise.
* **SWITCHING APPLICATIONS MORPHS STRAIGHT ACROSS (Jeff, 2026-11-18):** from another application, `goApp(t)` no longer
  unwinds to the unit circle. The photo record fades (`stk`), the hand is set within one turn and comes the short way
  to 0°, the rider is already seated (`walk` set at once), and every P key tweens in ONE 2.6 s tween to `END[t]`.
  `apply()` takes `win: {key:[a,b]}`: keys rising use [0, .55], keys falling [.45, 1], so the new scene is at full
  strength before the old one fades (a plain crossfade was washed out at the midpoint). `S.morph` swaps the hint to
  "Over to <app>…". From the unit circle (step ≤ 2) an application still plays its own way in (walk-in, etc.).
* **LESSON PLAN** `lesson-plan.html` beside the tool (Tools menu: "Lesson plan – intro to the unit circle"; toolLinks
  "Lesson plan" row under MA5-TRG-P-02; toolFamilies folds it into the tool's row). 60-minute ELPSA first lesson:
  notice and wonder in quadrant 1, the whole circle, signs by quadrant built by students, mini-whiteboard checks,
  hinge question, exit ticket, 16 cut-out sign flip cards with an answer table. Same styling as the Number Groups
  lesson plan; prints as 6 A4 pages (5 + the cards).
* **EVERY APPLICATION RUNS FOR THREE TURNS (`TURNS`, `MAXA` = 1080°) AND STARTS AGAIN PAST THEM (Jeff):** dragging or
  ↑ past 1080° wraps to the same angle minus 1080° and clears the records (`wrapPast`: fmax/smax/tmax = 0, flash
  "Three turns done"); dragging below 0° holds at 0°. Ferris table 13 positions in one row (short names, `.many`).
  Sunrise: the hand starts at the December 2025 solstice, so the three turns are 2026, 2027, 2028 (`monthYear`), a
  date chip on the board, 37 photo strips (labels every 6 months), table every 3 months Dec 2025 … Dec 2028. Tide:
  clock times from Saturday 6:00 am (`tClock`; high tide Sat 9:06 am, three tides end Sun 7:15 pm), graph ticks
  6 am / noon / 6 pm / Sun. Leaving an application from its first step brings the hand back within 360° first.
* **Tick numbers and axis letters carry class `tk`; `declutter()` hides any that sit on another label** after every
  render — the safety net for collisions. `tk2` (the words on the tide clock's face) gives way to both. SVG drops a text run's leading spaces, so `runSVG` turns them into an x offset.
* **ADDING ANOTHER SCENE:** steps with `prev`/`app`/`appName`, a P parameter (like `fw`, `sr`), a view (like
  `L.R3/ox3/oy3`, blended in `view()`), `if(<param>)` branches in render(), gspec()/renderGraphs() and
  renderPanel()/exprH(), and a live row in `#appsMenu` (`data-app` = its first step).
* Steps are segments tweening `P` (m, ax, ang, tri, z, sg, fw, walk); Back plays them in reverse (from the wheel it
  first takes off whole turns; from the whole circle it first turns back to ≤ 90°).
* **The graphs draw from 0 UP TO THE STICK'S ANGLE** (`curvePath(G, a)`), so turning back winds them back. On the
  whole circle dragging holds at 0° and 360°; a click goes straight to where it lands. ▶ Sweep = back to 0 then steady.
* **Side labels: Letters / Numbers / Names (L cycles).** Names = "Opposite" / "Adjacent", "−Opposite" when negative.
  Readouts in letters mode keep the fraction over 1 with the sign: sin 303° = (−y)/1 = −y.
* **Settings, optional layers OFF by default:** label the point (cos θ, sin θ) · related angle · quadrant summaries ·
  tan θ on the circle (no filled green triangle) · radians to 1 d.p. · Ferris rules. Also exact values (on), turn
  steps, sweep speed, whole curve faintly.
* **Radicals are drawn** (SVG path / `.rad` span), never a typed √. `rich()` clamps every label onto the board.
* The step text reserves the height of the longest step (`fitCue`) and the hint is one line: the board never resizes
  between steps or mid-drag. `#board` is `overflow:hidden`. Narrow screens use short table/row names (`.ln` / `.sn`).
* Pendulum + three turns verified: 28 behaviour checks (bob below the foot to the pixel, readouts, wrap past 1080°
  in every application and the records clearing, photos, turn, Back, sunrise dates, tide clock times, Ferris table);
  label audit 1,980 frames over all twelve steps at 5 viewports, no overlaps.
* Tide verified: water surface level with the tip to the pixel, readouts, unwrap and 1080° cap, Shift + ↑ one hour,
  typed angles, the run to 37 h 15 min filling the table, Back to the circle from 820°, Show all, sweep; label audit
  1,155 frames over all nine steps, no overlaps.
* Sunrise verified: menu switching Ferris → Sunrise, readouts and north/south chip, photos kept when turning back,
  the turn ending inside the board as cos θ (Dec +1, June −1), Back ×3 to the circle; label audit 765 frames
  (7 steps × letters/numbers/names × up to 10 angles × 5 viewports): nothing off the board, no overlaps.
* Verified (Playwright): every step forward/back lands on its end state; label audit over all four views × letters /
  numbers / names × 4 setting combinations × 5 viewports (nothing off the board, no overlaps on desktop); Ferris:
  boarding blocks dragging, lands at 0°, drag unwraps to 420°, table fills to the angle reached, sweep fills it, curve
  ends at the wheel, 720° cap, rules toggle, typed 450°, Back to the unit circle.
