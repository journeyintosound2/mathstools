# EXPANDING BRACKETS — Stage 5 teaching tool (the area model)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-08. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-08, last): EXPANDING BRACKETS — Stage 5 teaching tool (the area model)** at
`interactive-tools/stage-5/algebra/expanding-brackets/` (tool-shell: edit `tools/tool-shell/src/expanding-brackets.html`, then
`python3 build.py src/expanding-brackets.html ../../interactive-tools/stage-5/algebra/expanding-brackets/index.html` from
`tools/tool-shell/`). MA5-ALG-C-01 idea `distributive` (toolLinks row, homepage Interactive card) and MA4-ALG-C-01 `distributive`
through `?stage=4`. No Firebase. localStorage `mmt.expandingBrackets.v1`; hook `window.__EXB__`. Project doc `claude/expanding-brackets-design.md`.
* Jeff's decisions: three tabs, one per Stage 5 dot point (One bracket · Expand and simplify · Two brackets); negatives "taken away,
  to scale" by default, signed areas as a setting; the working splits one bracket first; collecting like terms = turn and join;
  built in phases. NOT BUILT YET (phases 2–3): a special products tab with the Path tag MA5-ALG-P-02, two letters, three-term brackets.
* **THE SIDE PANEL IS THE WORKING AND NOTHING ELSE (Jeff).** Test it with numbers is a popover from the board (`#testBtn`, key T;
  ✕ or Esc closes it, a second Esc lets x vary again); the button reads "x = 10" while a value is on the board. The panel starts open
  even at 980–1099 px (the tool seeds `mmt.expandingBrackets.v1:shell`, because the shell would fold it there). `fitChrome()` turns
  the board's buttons into icons and puts the hint above the steps when the board card is under 760 px (`.tightA`), and hides the
  outcome tag if the row is still too wide (`.tightB`); it measures with the popovers put away.
* The board is cut along every piece edge into cells; a cell's look is its net count (pieces minus taken-away pieces): solid, a pale
  ghost at 0, pink hatch at −1, cross-hatch where taken twice. The (−)(−) "given back" piece stays out until it is named, so the
  corner reads "taken away twice" first. Colours by kind: x² violet, x blue, numbers amber, negative pink, answer green.
* x is never a fixed size: handles, Vary (V), and it breathes; the scale is fixed per question at the largest x allowed (`xRange`).
* `?stage=4` = One bracket, no negatives, x only, tag MA4-ALG-C-01, and it is NOT saved over the teacher's own settings (`URLKEYS`;
  changing that control makes it theirs). `?tab=1|2|3` opens a tab the same way.
* Working (`fitWork`): each line is measured on one row in a hidden copy; a line may shrink to 24px (scaled), then wraps between
  terms at `<wbr>`; a line with no `<wbr>` (the question) must fit, down to 15px. In the products line + is spaced wider than ×,
  so 3 × x + 3 × 4 can never read as 3 × (x + 3) × 4.
* Verified (Playwright): 528 generated questions, 11,808 frames, 2,688 working lines evaluated, 1,440 net-area checks at
  1366/1024/390/1920; interaction checks (drag, click to name, Back mid-flight, Your own, Vary, the popover and Esc order, panel,
  keys, no sideways scroll). Algebraic Fractions' Tools menu links it.
