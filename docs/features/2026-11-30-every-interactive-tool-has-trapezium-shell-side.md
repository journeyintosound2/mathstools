# EVERY INTERACTIVE TOOL HAS THE TRAPEZIUM SHELL — SIDE PANEL (P) + FULL SCREEN (F)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-30. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-30): EVERY INTERACTIVE TOOL HAS THE TRAPEZIUM SHELL — SIDE PANEL (P) + FULL SCREEN (F).**
Jeff: tools with the side panel and full screen (Area of a Trapezium) are complete; everything else was legacy. 31 legacy
tools were audited against their outcome and content statements and upgraded. Project doc `claude/tool-upgrade-audit.md`
(one row per tool: outcome, what changed, test hook).
* **THE SHELL KIT: `tools/tool-shell/`** = `shell.css`, `shell.js` (`MMTShell({store, layout, render, next, back, again, all,
  newQ, modes, key})` → `{S, setPanel, toggleFs, story(steps, k, opt), compact}`), `build.py` (inlines the shell plus the HEAD
  marker = the Cloudflare line and PWA tags, so a published tool stays ONE file), `src/<tool>.html` for every rebuilt or
  transplanted tool, `light/` for mature tools that only gained controls. **Edit `src/`, run
  `python3 build.py src/<tool>.html interactive-tools/<stage>/<strand>/<tool>/index.html`, never edit the built page.**
  A change to shell.css or shell.js → rebuild every file in `src/`. The shell must contain NO head tags: on 2026-11-30 it
  had picked up a second Cloudflare line and PWA block (inside the CSS) and every rebuilt tool carried two; fixed.
* **Conventions:** board card (mode tabs, outcome tag, icons ↺ / panel P / full screen F), side panel = inputs card + a
  "story" of numbered step lines with Back / Start again / Show all / Next. Panel hidden or full screen → the hint strip
  shows the step and mini Back/Next sit on the board. Steps are data; `render()` is a pure function of step + progress, so
  Back plays each animation in reverse. → / ← step, Space start again, Enter new, F, P, Esc. The answer never appears
  before its step.
* **Rebuilt (new tool, same URL):** Addition by Compensation, Constant Difference, Division by Grouping, Halve and Halve Again,
  Partition Splitter, Ratio Table Division, Fraction Bar + Number Line, Integer Add/Subtract Explore + Vectors, Number Line
  Missing Value, Factor Circles, Angles on Parallel Lines, **Protractor** (`__PR__`: guided measuring, reflex = 360° − the
  small angle), **Substitution** (`__SUB__`: was a Polypad link page; now a function machine and the written working built
  from ONE parsed tree, values fly into every letter, the hidden × reappears in purple, negatives bracketed, input/output
  table, type your own; Polypad stays in Tools), **Ratio Splitter** (`__RS__`: Equivalent / Simplify / Share on one bar),
  **Probability Spinner Simulator** (`__FES__`: Chance = observed vs expected; Money = average prize − cost, 100 imagined
  spins as dots, 500-spin balance with the expected line; the old client-side password gate is gone).
  **Transplanted** (own drawing kept, controls replaced): Fraction of an Amount, Multiply/Divide by 10, Fraction Grid,
  Fraction to Percentage, Adding/Subtracting Fractions, Multiplying Fractions, Decimal Zoom Rounding, Unit Conversion.
* **Light touch (`light/fskit.py`: `body.mmtFs` hides the top bar, F / Esc, the same icon; `window.MMTPanel {get,set}` hands
  a tool's own panel switch to the panel icon):** Perimeter (full screen; the Working pad is its panel), Complete the
  Square (full screen), Stacked Bar (full screen + the icon flips Written working), Number Sum Chain (full screen),
  Counting Strategies (panel toggle P, `mmt.countingLinear.panel`), Order of Operations (panel toggle). Visual Patterns
  unchanged on purpose (full screen already; no panel by the 16 Oct "nothing on screen but the figures" decision).
* Verified: every tool at 1366×768, 1920×1080, 1024×768, 390×844 (no sideways scroll, no script errors, stable when idle,
  every step both ways). Every `interactive-tools/stage-*/…/index.html` has full screen and exactly one Cloudflare line
  (the Bin Toss student game excepted: a game, out of scope). No toolLinks / registry / homepage changes, so no `?v=` bumps.
