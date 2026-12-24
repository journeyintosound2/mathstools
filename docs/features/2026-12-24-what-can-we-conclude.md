# What Can We Conclude? Shape, Comparing and Samples (2026-12-24)

Stage 4 teaching tool, Phase 3 of `claude/data-analysis-stage-4-plan.md`: the last of three for MA4-DAT-C-02 (content group `analyse`, and comparing with all four measures from `measures-of-centre`).
Page `interactive-tools/stage-4/statistics-probability/what-can-we-conclude/`, source `tools/tool-shell/src/what-can-we-conclude.html`, hook `window.__WCC__`, store `mmt.whatCanWeConclude.v1`, `?tab=1..4`. No Firebase.

## Four tabs
1. **What shape?** A dot plot or column graph is folded: do the two sides match, or are values left over? A stem-and-leaf plot is turned on its side. Then the name (symmetrical, positively skewed, negatively skewed), an outline with the tail marked, and a reason that fits.
2. **Compare two.** Two dot plots on one scale, or a back-to-back stem-and-leaf plot. Centre first, then spread, then all four measures side by side, then which one would you choose and why. When both centre and spread differ there are two good arguments.
3. **Everyone or some?** A made-up school of 120. A census gives the true mean; a sample of 10 lands near it; 20 samples gather around it; ten from one group land far from it. Then census or sample for real situations.
4. **Decide.** A short report (a graph, a table, and how the data were collected), three statements (one true, one false, one we can't tell), then a decision built as a sentence: what, why, and how sure.

## Rules used
- Shape is judged by the tail, never by comparing the mean and the median.
- "Roughly symmetrical" when one or two values have no partner.
- Samples are truly random: `sampleOf(R, k)` picks the k-th sample from the question's seed, and nothing is picked to look good. The words use the counts that came up.
- A sample gives an estimate, never an exact number for the whole group.
- The statement about the range is used only when the range is at least 2 away from the mean and the median, so it can't be right by accident.

## Our data
Tabs 1 and 3 use the same list as the other two tools (`mmt.ourNumbers.v1`). Tab 2 also takes a second list with a name for each (`mmt.ourNumbers2.v1` = `{ n1, n2, raw }`, kept apart so the other tools never lose it). In tab 3 the class's list is the population and samples are of 5. Tab 4 has no own data. Numbers only; it stays on that computer. No written answer is stored: the decision sentence is built from choices.

## Listing change
The Balance point tab of Standard Deviation (`?tab=1`) and the Shape tab of Quartiles and Box Plots (`?tab=4`) are no longer listed under MA4-DAT-C-02. Both tools are still in the data series, as what comes next in Stage 5, and the links still work.

## For the family
DOM-free: `skewOf`, `bestFold`, `stickOut`, `pickArgs`, `centreT`, `spreadT`, `sampleOf`, `smMean`, `smStats`, `statesOf` (three statements for any report), `decideOf`, `decT`, banks `SHP`, `SHS`, `PAIR`, `PAIRS`, `POP`, `CS`, `CSI`, `REP`, makers `makeShape`, `makePair`, `makeSchool`, `makeReport`. Scenes: `stemS`, `outlineS`, `tailS`, `pairS`, `backS`, `popGeo`, `pile`, `peopleS`, `catS`.
