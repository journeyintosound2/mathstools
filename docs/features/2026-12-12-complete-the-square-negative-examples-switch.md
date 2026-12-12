# Complete the Square: three tabs and a Negative examples switch (2026-12-12)

The tool is `interactive-tools/stage-5/algebra/complete-the-square/`. Its source is `tools/tool-shell/src/complete-the-square.html`; build it with `build.py` from `tools/tool-shell/`.

This note replaces `claude/complete-the-square-four-tabs.md` (11 Dec), which had Negative examples as a tab of its own. The equal-areas round is in `claude/complete-the-square-equal-areas.md`.

## What Jeff asked for
- **11 Dec, round 2:** tiles that pop on every tab. Completing the square is a graphical method, so the working tabs show positive areas only. Negative examples get a switch between taking a strip away and joining negative pieces on outside the square.
- **11 Dec, round 3:**
  - Where both sides of an equation are squares, draw them the same size. This is a general rule, because unequal squares feed a misconception.
  - Remove the tempting-mistake steps, because they break the flow of a lesson. A teacher can explore mistakes separately.
- **12 Dec:** take out the Negative examples tab. Instead, give Completed square form and Solve a Negative examples switch, off by default.

## Tabs
**1 Completed square form · 2 Solve · 3 Prove the formula**. Keys 1–3 switch between them.
- **Links:**
  - `?tab=3` is the proof again, as it was before 11 Dec.
  - `?tab=4` (the proof's link for one day) also opens the proof.
  - `?mode=proof` opens the proof.
  - `?neg=1` (or `on`) turns the switch on; `?neg=0` turns it off; `?neg=pieces` or `?neg=take` turns it on and picks the drawing.
  - None of these link settings is saved.
- **Saved settings:** saves now carry `tabs:3`. A save from the 4-tab day opens its proof tab (4) on the proof, and its Negative examples tab (3) on Completed square form with the switch on.
- **Inside a question, `q.tab` is 1 for form, 2 for solve, 3 for proof.** `q.neg` marks a negative example, and `uiTab(q)` is now just `q.tab`.

## The Negative examples switch
- **Where it is:** `S.set.neg`, saved, off by default. There are two copies of the switch:
  - one above the question on the board (`#negRow`), shown in tabs 1 and 2;
  - one on the question card, beside New question and Your own (`#qNegSw`). The card covers the board until Start, so this copy lets a teacher choose before starting.
- **Other ways to use it:** the − key toggles it. Turning it on or off gives a new question at once (`setNeg`), and the switch blurs itself so the arrow keys keep working.
- **Off:** the question has positive areas only. The x term is positive and:
  - in Completed square form, there are enough ones to fill the corner (c ≥ a·h²);
  - in Solve, the number on the right is positive, so x is drawn at the positive answer.
- **On:** `makeForm(set, true)` or `makeSolve(set, true)` gives a negative example. It can have:
  - mostly minus x terms;
  - too few ones to fill the corner (a zero pair);
  - a negative number on the right;
  - one answer, no real solutions, or both answers negative (x is free there).
- **Take away | Negative pieces** (`S.set.negMode`, key G) shows beside the switch when the question is a negative example. It only acts when the x term is negative; otherwise it is greyed.
  - **Take away:** the negative strip is taken away inside the square.
  - **Negative pieces:** the strip is joined on outside the square, pink and hatched. The corner is +h², because a negative times a negative is positive. The side reads x − h, as x + (−h).
- **Your own:** a question goes to its tab. A negative one turns the switch on, and a positive one turns it off.
- **Removed:** the Settings choice "Negative examples: expressions / equations / both" is gone, because the tab now decides which.

## Positive areas (switch off)
**Completed square form:**
- **"Fill the corner from the ones":** h² of the ones fly into the corner, so the working has no zero pair.
  - a = 1: `= x² + 6x + 9 + 2`, then `= (x + 3)² + 2`.
  - a ≠ 1: the corner comes from the number outside the bracket: `= 2(x + 3)² + 23 − 18`, then "What's left".
- **Room for the number outside the bracket:** `layout()` keeps room for its text on narrow screens (`pillPx`).

**Solve:** x is drawn at the answer, so the two sides have the same area at every step. "Another way" (the difference of two squares) stays, behind the bridge setting.

## Equal squares (a general rule)
- **When both sides are squares** (`read`, `root`, `solve`, the proof's `one` onwards), the right-hand square is drawn as big as the left one (`kSide()`). Its label still says the area.
- **Where x is pinned at the answer,** the two squares were already equal.
- **Where x is free** (both answers negative), the right square now follows the left square's side, x + h, instead of being drawn at √k. Unit lines on it show only when its side is the true √k.

## Tempting mistakes removed
- `mistakeOf()` returns null, so no step "mis" is built in any tab.
- The setting "Show the tempting mistake" is gone. Its input stays, hidden, so old saves still load.
- The mistake column of Try a number goes with it.
- The old code is kept as `mistakeOfOld()` in case a teacher wants it back as an option.

## The tiles (11 Dec, every tab)
- **Colours:** the same family colours, a little brighter.
- **Pieces:** thicker borders (thinner on small tiles), rounded corners, a white seam where pieces touch, and a soft shadow under the solid pieces.
- **Labels:** larger, up to 1.6 × the type size.
- **Areas:** still worked out from the full width and height.

## Menus and listings
- **toolLinks.js:**
  - The tab 1 and tab 2 notes mention the switch.
  - The Negative examples row is gone.
  - The Prove the formula row is `?tab=3` again.
- **toolFamilies.js:** the `?tab=4` key is gone.
- **toolMenus.js:** `?tab=3` is Prove the quadratic formula; the `?tab=4` entry is gone.
- **Built files:** `?v=` bumped for toolLinks.js and toolFamilies.js. `node tools/build-pwa.mjs` gives `--check` 0 problems.

## Verified (Playwright)
- **Behaviour (55 + 15 checks):** three tabs; the switch off by default and turned on from the card; the − key; the proof without the switch; your own question setting the switch; every link and saved-state case above; Take away | Negative pieces and G; no pink piece in 160 positive questions apart from "another way".
- **Areas and scale:**
  - equal areas in pinned Solve;
  - signed areas in both negative drawings;
  - a constant scale over every step: 15 questions × 2 drawings × 4 window sizes.
- **Maths check:** 303 questions and 2,169 lines of working.
- **Frame audit at 1366, 1024, 1920, 1280, 390 and large type:** no NaN, nothing off the board, nothing over the statement, no labels on each other.
- **Layout:** the question card's buttons fit on one row, or wrap tidily at 390.
- **The built page on Jeff's computer:**
  - identical to the tested build apart from the generated menu;
  - topbar on one row and the menus working at 1920, 1366, 1280, 1024 and 390;
  - the behaviour checks pass on it.

## Status
The source, the built page, the menu data, the `?v=` stamps and `precache-manifest.js` are on Jeff's computer, ready to push with GitHub Desktop.
