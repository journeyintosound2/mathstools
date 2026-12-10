# Complete the Square: four tabs, Negative examples, and tiles that pop (2026-12-11)

Jeff's second feedback round on the rebuilt tool, `interactive-tools/stage-5/algebra/complete-the-square/`.
The source is `tools/tool-shell/src/complete-the-square.html`; build it with `build.py` from `tools/tool-shell/`.
The first round (equal areas, morphing algebra lines) is in `claude/complete-the-square-equal-areas.md`.

Jeff asked for three things:
1. The boxes should be "in between" the 2026-08-31 sticky-note look and the pale boxes, so they pop more, on every tab.
2. Completing the square is a graphical method, so negative areas get a tab of their own, and the other two working tabs show positive areas only.
3. In Negative examples, a switch between taking a strip away inside the square (as before) and joining negative pieces on outside it.

## 1. The tiles (`drawPiece`, `PAL` in the drawing section)
- The family colours stay the same: x² is violet, x terms blue, numbers amber, negative areas pink and hatched. They are now a little brighter.
- Borders are thicker (up to 2.7 px; thinner on small tiles), and corners are rounded (`rr`).
- Each piece is drawn slightly inside its edges (`gp`), so a white seam shows wherever two pieces touch.
- Solid pieces cast a soft shadow down the page, whatever their turn. Pink pieces get no shadow.
- Labels can grow larger (up to 1.6 × the type size, was 1.22).
- Areas are still worked out from the full width and height (`o.w`, `o.h`), so the equal-areas checks are unchanged.

## 2. Four tabs
The tabs are **1 Completed square form · 2 Solve · 3 Negative examples · 4 Prove the formula**. Keys 1–4 switch between them.
- **URLs:** `?tab=3` is now Negative examples and `?tab=4` is the proof. `?mode=proof` goes to the proof. `?neg=pieces|take` sets the switch.
- **A saved tab:** a tab of 3 saved before today opens the proof. Saves now carry `tabs:4`.
- **Inside a question, `q.tab` is unchanged** (1 form, 2 solve, 3 proof). `q.neg` marks a negative example, set by `classify()` / `isPos()` in the engine, and `uiTab(q)` gives the tab a question belongs on.
- **Positive (tabs 1 and 2):** the x term is positive, and
  - for completed square form, c ≥ a·h²;
  - for an equation, the number on the right is positive, so there is always one positive answer and x is drawn at it.
- **Everything else goes to Negative examples:** a minus x term, too few ones to fill the corner (a zero pair), a negative number on the right, one answer, no real solutions, or both answers negative (x is free there).
- **Your own** sends an expression or equation to the tab it belongs on.
- **Settings:**
  - Answers (Solve): one answer and no real solutions now come only in Negative examples.
  - New: Negative examples can ask for expressions and equations, completed square form only, or equations only (`negKind`).

### Completed square form with positive areas
- **"Fill the corner from the ones"** replaces the zero pair. With a = 1, whole tiles fly one by one from the end of the pile into the corner. A part of a tile, or the number outside the bracket when a ≠ 1, flies in as one piece (`fly` on a sprite in `blend()`).
  - The pile becomes c − h², and the tiles that are left do not move.
- **a = 1:** the working reads `= x² + 6x + 9 + 2`, then `= (x + 3)² + 2`. Reading the square gives the answer, so there is no "What's left" step.
- **a ≠ 1:** the working reads `= 2(x² + 6x + 9) + 23 − 18`, then `= 2(x + 3)² + 23 − 18`, then "What's left": `= 2(x + 3)² + 5`. There is no "Multiply back" step.
- **Tempting mistakes:** the "forgot" mistake now reads "the 9 in the corner came out of the 11 ones". The "no half" mistake has no pink copy.
- **Room for the number outside the bracket:** `layout()` keeps room for the widest text of that number (`pillPx`), so it never runs off a phone.

### Negative examples: Take away | Negative pieces
- **The switch** (`#negRow` in the statement area, key G, `S.set.negMode`) only changes anything when the x term is negative. Otherwise it is greyed, with a tooltip.
- **Negative pieces (`pieceMode()`):**
  - The strips go outside the square (up geometry, `upG()`) but stay pink and hatched, labelled −3x.
  - The braces read −3 in pink.
  - The corner is "+9?", then +9 in amber: a negative times a negative is positive.
  - The completed square's side reads x − 3, as x + (−3), over the whole edge.
- **The true sign, `isUp()`,** still decides the smallest value, "another way" (the difference of two squares), pinning x and the drag limits there. Those pictures are the real square of side x − h.
- **The signed areas agree in both modes.** The drawn pieces sum to x² + bx (pieces to corner) and to (x + h)² (add, read). In Solve they equal the right side.
- **Text and mistakes for Negative pieces:** the step text has its own lines for pieces, L and corner. The "sign" mistake highlights the strips in red: "these strips are negative".
- **"Another way" in Solve:** with a minus x term, x is drawn 0.6h further, so that picture is not tiny.

## Menus and listings
- **toolLinks.js:**
  - The tab 1 and tab 2 notes now say positive areas.
  - New row: "Complete the Square (Negative examples tab)", `?tab=3`, under MA5-EQU-P-01 (idea monic-quadratic).
  - The Prove the formula row is now `?tab=4`.
- **toolFamilies.js:** a key for `?tab=3` and a key for `?tab=4`.
- **toolMenus.js `MMT_MENU_TEXT`:**
  - "Negative examples" for `?tab=3`;
  - the proof moved to `?tab=4`;
  - the example for tab 1 is now x² + 6x + 11 = (x + 3)² + 2.
- **Order of "Other versions":** it follows first appearance in toolLinks.js, so the Negative examples row sits only under MA5-EQU-P-01 (after Solve). Listing it under MA5-ALG-P-02 too put it second.
- **The source's own Tools menu** is now the generated `<!-- mmt-links -->` block, as on every tool.
- `?v=` bumped for toolLinks.js and toolFamilies.js (resources, teacher portal, Day Book). `node tools/build-pwa.mjs` run: `--check` 0 problems.

## Verified (Playwright)
- **Areas and scale:**
  - Signed areas in both modes for 12 negative examples, with Solve's sides equal where x is pinned.
  - Equal areas in pinned Solve: still exact.
  - Constant scale per question: 15 questions × 2 modes × 4 sizes.
- **Frame audit:** 1366, 1024, 1920, 1280, 390 and large type, with positive, negative take-away and negative pieces questions mixed. No NaN, nothing off the board, nothing over the statement, no labels on each other.
- **Maths check:** 303 questions, 2,439 lines of working and every number sentence in the step text.
- **Behaviour checks:** 49 + 15. These cover keys 1–4, the switch and G, routing of your own questions, URLs, the old saved tab, and no pink piece anywhere in 160 positive questions apart from "another way".
- **Question generator:** 24,000 random questions. The positive tabs are always positive and Solve is always pinned. Negative examples mostly have minus x terms (75–85%), with one answer, no real solutions and both-negative answers in the mix.
- **The page as built on Jeff's computer:** identical to the tested build apart from the generated menu. Topbar one row and the menu working at 1920, 1366, 1280, 1024 and 390. Behaviour checks pass on it too.

## Decisions to confirm with Jeff
- **"Another way" stays in Solve** (bridge setting on). It cuts the second square out of the corner: a hole, drawn pink. That is the only pink in the positive tabs. Turn it off in Settings if it should go.
- **Completed square form needs c ≥ h²** (enough ones to fill the corner) to count as positive. x² + 6x + 4 is now a Negative example.
- **Equations with both answers negative** (x² + 6x + 8 = 0) appear only in Negative examples, with x free. No positive length makes the two sides equal.
- **Shared links:** `?tab=3` now opens Negative examples. Any link to the proof shared before today as `?tab=3` needs `?tab=4`. The menus and listings have already been updated.

## Status
The source, the built page, the menu data, the `?v=` stamps and `precache-manifest.js` are on Jeff's computer, ready to push with GitHub Desktop.
