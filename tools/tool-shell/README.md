# Tool shell kit (interactive tool upgrades, from 30 Nov 2026)

The legacy interactive tools are being rebuilt on the Area of a Trapezium shell:
board + side panel (P) + full screen (F), a numbered step story in the panel, mini Back/Next on the board when the panel is hidden.

- `shell.css` — the trapezium's shell CSS (topbar, menus, board card, mode tabs, icon group, side panel, story lines, step row, responsive) plus a few extras (`.chipBtn`, `.numIn`, `.typeTag.purple|green|blue|orange`, fixed-height `.hint`).
- `shell.js` — `MMTShell(hooks)`: menus, panel toggle (saved in `<store>:shell`), full screen, font size (`#fszSel`), keys
  (→ ← step, Space start again, Enter/N new, F, P, digits = modes, Esc), and `shell.story(steps, k, {busy, idle})`
  which draws the step lines 0..k, the step count, button states, mini steps and the hint strip.
- `build.py src/<tool>.html <out>` inlines the shell and the head/brand/icon/step-row snippets, so every published tool
  stays ONE self-contained file (the site convention). Markers: `/*@SHELL_CSS@*/`, `/*@SHELL_JS@*/`, `<!--@HEAD@-->`,
  `<!--@BRAND@-->`, `<!--@ICONS@-->`, `<!--@MINISTEPS@-->`, `<!--@STEPROW@-->`, `<!--@FSZ@-->`.
- `src/` — the sources of the upgraded tools. Editing the published `index.html` directly is fine too; the source is a convenience.

Run from this folder: `python3 build.py src/constant-difference.html ../../interactive-tools/stage-3/number/constant-difference/index.html`

Rules learned:
- Never size anything that sets the board's height from the board's own measured size (a font size from the tile size made a resize loop).
  Statement sizes come from CSS clamp() on the viewport.
- Steps are states: `go(k)` must land exactly where a jump to k would; Back plays the move in reverse.
- On a phone the words on a board should be 10 px or more at 390 px wide. `assets/phone-labels.js` (in every tool page, through the links block) makes smaller ones bigger where there is room, but it is a safety net: draw for the phone first (28 Dec 2026, `docs/features/2026-12-28-phone-labels.md`).
