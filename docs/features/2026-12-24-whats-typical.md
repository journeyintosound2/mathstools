# What's Typical? Mean, Median, Mode and Range (2026-12-24)

Stage 4 teaching tool, Phase 1 of `claude/data-analysis-stage-4-plan.md`: the first of three for MA4-DAT-C-02 (content group `measures-of-centre`).
Page `interactive-tools/stage-4/statistics-probability/whats-typical/`, source `tools/tool-shell/src/whats-typical.html`, hook `window.__WTY__`, store `mmt.whatsTypical.v1`, `?tab=1..5`. No Firebase.

## Five tabs
1. **Share it out** (the mean): towers of cubes, a cube's colour says whose it was. Predict the level (drag a line), share, cut up what is left over, 20 ÷ 5 = 4, x̄. A zero still counts. What is above the line fills the gaps below it, then the balance point. Last step: drag towers to hit a target mean.
2. **Line them up** (median, range): a bar for each value; tap the middle, put them in order, take one from each end, half way when two are left. The range is the gap between the tops of the shortest and the tallest. Last step: drag new bars into order, tap the median.
3. **Stack them** (mode): none (uniform), one, two, more than two, or categories (only the mode works). Last step: tap to build data with a given number of modes.
4. **All four**: from a list, a dot plot, a column graph or a stem-and-leaf plot. How many values, mode, range, median (counted along the graph), mean; then spreadsheet formulas and the calculator; then centre or spread. Last step: new data, four questions.
5. **Build it**: a missing value from the mean, or five marks out of 10 that fit 2 to 4 clues, one way to build them, and how many lists fit (all 3003 are checked).

## Rules used
- **No mode**: every value turns up the same number of times (Jeff, 24 Dec), in `modesOf`. Generated data never has only two different values tied.
- The median is counted from the ordered list; "at least half…" wording when values tie with it.
- Means in the quizzable data are exact (tab 4 to 1 decimal place). For our own data a rounded mean is marked ≈.
- Colours as in the Stage 5 data tools: mean orange, median green, range purple; mode teal; what the class chose pink.

## Our data
One list for all three Stage 4 data analysis tools: `localStorage mmt.ourNumbers.v1` = `{ title, u, raw }`, 3 to 30 numbers from 0 to 999. `readNums` checks what was typed, `ownQ(tab, o, v)` turns it into a question or says why it doesn't suit that tab. Changing tab takes the list along.

## Shared file
`calculator/index.html`: `MMTCalc.stats(list)` opens Statistics mode with a list in it and its results showing; the results fill the calculator when it is docked (`html.embed #statOvl`).

## For the family
DOM-free: `statsOf`, `modesOf`, `levelMap` (where each shared cube goes), `itemsOf` (a question for each measure, with the usual mistakes), `solutions(clues)`, `fitPlan`, and the makers `MAKER[1..5]`. Scenes: `towGeo`, `barGeo`, `stackGeo`, `graphS` (a place for every value in order), `fitGeo`.
