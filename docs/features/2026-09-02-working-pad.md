# THE WORKING PAD

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-02. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-02, session — being pushed): THE WORKING PAD.** A drag-and-drop
scratchpad beside the figure, shared by the teaching tool (Settings → **Working
pad**, off by default) and the student quiz (always on, every level). One
source: it lives in the TOOL between sections 5 and 6 and the quiz's extractor
carries it across with the engine — edit it in the tool, re-cut, rebuild.

* **WHAT IT IS FOR.** Adding a dozen sides is not the skill; keeping track of
  WHICH ONES YOU HAVE ALREADY USED is where the marks go, and on paper it is
  invisible. Drag a side off the figure and it lands in the pad as a number
  and the side turns GREEN, so what is left to count is obvious at a glance.
* **THE PAD NEVER ADDS FOR YOU.** Dropping one number on another opens "What
  is the sum?" and the two only become one when the student says what they
  make — the same combine-by-answering rule as the **Row & Column
  Challenge** (`games/row-column-challenge.html`), deliberately, so a class
  meets the mechanic twice. A wrong sum shakes the box and changes nothing.
* **A `?` CANNOT BE DRAGGED IN.** It has to be found first, which keeps the
  sides-before-adding order intact even at the levels where the animation is
  switched off. Dropping a number outside the pad sends it back to the figure.
* **THE DROP TEST IS CENTRE TO CENTRE, NOT POINTER-IN-BOX** (teacher feedback
  2026-09-02). Asking whether the CURSOR is inside the target's rectangle is
  far too mean: two numbers can sit visibly on top of each other while the
  pointer is off the edge of both, and nothing happens. `nearestTile` measures
  centre to centre with a 58px reach — wide enough that a visible overlap
  always counts, tight enough that numbers merely parked side by side do not
  ask to be added — and a tile drag is judged from the DRAGGED TILE'S own
  centre, not from where the student grabbed it.
* **A SIDE CAN BE DROPPED STRAIGHT ONTO A NUMBER.** Landing it in a space
  first and dragging it again is a step nobody wants. If the pairing is then
  cancelled the newcomer is moved to a space of its own, so it is not left
  sitting on top of the number it did not join.
* **THE PAD IS TOGGLED ON SCREEN, NOT IN A MENU** (teacher feedback
  2026-09-02): a `.padOpenBtn` beside the figure in both hosts, plus a slim
  fold-away rail down the side of the panel. **FOLDING IS NOT SWITCHING OFF** —
  `collapse()` keeps every tile and every green side, because a student who
  wants a bigger figure for a moment must not lose their counting; only
  `enable(false)` (or a new figure) clears it. The tool starts folded, the
  quiz starts open.
* **THE HOST HANDS IT `SRC`** — `{edges, unit, busy, render}` — so nothing in
  the pad knows which page it is on. `render()` is how the green gets back
  onto a rebuilt board: the engine's `render()` ends with
  `if (window.__PAD__) window.__PAD__.paint()`, and `resetWalk()` calls
  `PAD.reset()` so a new figure starts a clean pad.
* **TWO TRAPS.** (1) The pad can be switched on BEFORE the first figure
  exists, so `repaint()` must not call `render()` with `S.shape` null.
  (2) A drag that starts on a side also arrives as a CLICK on it when you let
  go — which opens the side editor — so any click within 320 ms of a real
  drag is swallowed in the capture phase.
* **Verified**: `padcheck.mjs`, 19 checks driving the real mouse — every side
  dragged in, the green count, no side twice, the sum prompt refusing a wrong
  answer, joining down to one tile that equals the perimeter, undo, a new
  figure clearing the pad, a `?` refused, and switching the pad off clearing
  the green. Plus 20 more inside the quiz's own harness.
