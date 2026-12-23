# Add or Multiply? Linear and Exponential — Stage 5 teaching tool (2026-12-24)

Phase 5 of the **Linear and Non-linear Relationships** series, on the shared kit (`tools/relate/`), which gained `grow.js` and `bars.js`. Tool only: its quizzes and worksheets
come with the Non-linear family. Project docs: `claude/add-or-multiply-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-NLI-C-02** `exponential` and `distinguish` (the tool), **MA5-NLI-C-01** `connections` (`?tab=4`) and **MA5-FIN-C-02** `compound-depreciation` (`?tab=5`).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/add-or-multiply.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/add-or-multiply.html ../../interactive-tools/stage-5/algebra/add-or-multiply/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/{grow,bars}.js` | New in the kit: **read its README**. `stage.js` also changed: a pressed button keeps the focus when its card is painted again, and a tool may have `onVote`. A change here reaches a tool only when that tool is built again (Walk the Graph, One Triangle and Start and Step were) |
| `interactive-tools/stage-5/algebra/add-or-multiply/index.html` | The built page (never edit it) |

localStorage `mmt.addMultiply.v1` (settings only; votes are never saved). `?tab=1..5` and `&kind=` open a tab, or one kind of question, for one visit. Test hook `window.__AMT__`. No Firebase.

## The idea

Every relationship is a **row of bars whose tops become its graph**. Each bar shows what was there (pale) and the last step (dark). Adding (orange) puts the same piece on every time, so the tops make a
line. Multiplying (purple) puts on a piece that depends on what is there, so the tops curve. Doubling is drawn as *another bar just like it on top*.

## The tabs (keys 1 to 5)

1. **Two offers.** Two jars ($100 every week, or 1 cent that doubles), spreading the word, new followers, two training plans (1 km more, or 10% more), two pay rises ($3,000, or 5%). **The class votes before any numbers**, with
   hands counted on the board, sees the first few weeks, and votes again. Then the week B goes past A, how far ahead it ends (both votes come back here), why (its last step is as much as everything it already had),
   the two equations, and *what if A's step were 10 times as big?* It only takes longer.
2. **Which is it?** Twelve lists: bacteria, sharing a post, the note A going up the piano, a knock-out competition, a medicine, money in the bank; a taxi, a candle, rows of seats; square tiles, a falling stone,
   handshakes; and numbers only. A first idea, held; then take away, then divide; what stays the same names it. The next number and its equation. *Something else* (the steps go up by the same amount) is named as quadratic and left for the next tool.
   Explore is mystery numbers, with a score.
3. **Doubling and halving.** Bacteria, a growing town, folding paper; iodine-131 and caffeine. 8 times as many is 3 doublings, not 4; **start at any time** and 20 minutes later it has doubled; going back halves it, so it never reaches 0;
   ten doublings are about 1,000 times; and can it go on? **The pond**: full on day 30, so half full on day 29, not day 15; one week before, less than 1% was covered; a second pond buys one day.
4. **y = aˣ.** A base more than 1 (go up by multiplying, so back down by dividing: a⁰ = 1, a⁻¹ = 1/a; the gaps filled in; does it ever touch the axis?; how high at x = 20?) · a base less than 1 (a reflection in the y-axis) · two bases · 2x, x² and 2ˣ.
5. **$1,000, two ways.** The same percentage of the first amount, or of what is there now: simple and compound interest over 20 years. *What is the car worth?* takes the same percentage off both ways, and one of them reaches $0.

Every tab ends in **Explore**, with a marker, a window or a point to drag, and **On the grapher** opens the same thing there. **Your own** (the pencil) on every tab: two offers, a list, a doubling or halving time, one base or two, a percentage. Each one says why if it can't use what was typed.
**Settings**: the questions for each tab, the class votes, Predict first, One more question at the end.

## Wrong answers, and what each one means

Built round: "the one that is ahead now will stay ahead" · multiplying once, then by the number of weeks (y = 0.01 × 2x) · adding the multiplier (y = 5 + 2x) · 8 times as many is 8 doublings, or 4 · half the pond at half the time ·
twice the room gives twice the time · halving reaches zero · before the start it was 0, or negative · 2⁰ = 0 · 2⁻¹ = −2 · the curve touches the axis · 10% twice is 20% · multiplying by 0.1 to add 10% · the last step again (415, not 1215).

## Facts used

Bacteria on food can double in about 20 minutes in the best conditions (NSW Food Authority). Iodine-131: a half-life of 8.02 days (ANSTO). Caffeine: about 5 hours in an adult (NCBI Bookshelf NBK223808). Paper folding: the record is 12 folds (Guinness World Records,
Britney Gallivan, 2002). Everest 8,848.86 m. World population about 8.3 billion in 2026 (UN). 2% a year doubles in about 35 years (1.02³⁵ = 2.00). All other numbers are made up.

## With it, in every tool on the shell (95 files)

- **Your own** opens whole, on the screen and on top of the cards at every width (it was cut off on phones and iPads).
- **A button or link reached with the Tab key keeps Enter and Space for itself** (`byTab` in `shell.js`). Before, Enter always meant New question, so someone using the keyboard could not press a button. One that was clicked still gives the keys back to the tool.

## Checked

On the finished version: 840 random questions, every step and every answer, 30,700 pictures at 1366×768, 1024×768, 1920×1080, 1280×720, 820×1180 and 390×844, and large text: no script errors, no labels on each other or off the board, and the
right answer to every question worked out again another way (it found one real fault: 3, 6, 9, 12 had two choices that were the same equation). Explore in 9,600 random positions. 97 steps played, turned back part way and played again, 15,300 frames, none broken.
52 drags with a mouse and a finger (which found that the marker on 2x, x² and 2ˣ could not be held). 296 checks of the settings, keys, votes and *Your own*. Walk the Graph, One Triangle and Start and Step were built again with the changed kit; Start and Step's own tests pass.
After the site build all 107 teaching tools loaded with no errors, and Tab then Enter opens Settings in all 93 that have the shell's menu. Not tried on a real iPad or whiteboard.

## Not in it

Transformations of exponentials (MA5-NLI-P-01, Path) and logarithms (MA5-LOG-P-01): Explore can turn y = aˣ over, and nothing else. Growth that slows down (an outbreak, a full pond) is *Outbreak*, later in the series. No quiz or worksheet yet.
