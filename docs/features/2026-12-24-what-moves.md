# What Moves? Outliers, Clusters and Gaps (2026-12-24)

Stage 4 teaching tool, Phase 2 of `claude/data-analysis-stage-4-plan.md`: the second of three for MA4-DAT-C-02 (content group `effect-of-points`).
Page `interactive-tools/stage-4/statistics-probability/what-moves/`, source `tools/tool-shell/src/what-moves.html`, hook `window.__WMV__`, store `mmt.whatMoves.v1`, `?tab=1..4`. No Firebase.

## The picture
Dots on a ruler that balances on a triangle. Each measure has a place of its own, so they never cover each other: the mean is the triangle under the ruler, the median comes down through the dots, the mode is picked out on the ruler's numbers, the range goes across the top. The old mean and median stay as pale marks after a change.

## Four tabs
1. **What stands out?** Mark a cluster (drag the ends of a band), tap the biggest gap, meet the outlier, choose a reason that fits the context, then decide from what was found out: a mistake (fixed, or taken out) or a real value (it stays). Also two clusters, and data where nothing stands out.
2. **Add or take away.** Three or four values join or leave at one end. Predict up, down or the same for each measure; the ruler tips; the mean moves, the median is counted again, then the mode and the range. Last step: puzzles such as "move the mean up, but keep the median the same".
3. **The far one.** One real value far from the rest. The same steps, then "what if it were even further away?" (only the mean and the range move again), then which measure says what is typical. Last step: drag the far value to hit a target mean.
4. **Which to use?** A question to answer and a dataset: the best argument for the mean, the median or the mode. One value far away (median), a total needed (mean), the most common size (mode), words (mode), balanced data (mean or median).

## Rules used (Jeff, 24 Dec)
- The class predicts before the change is shown (`pmove`; Settings can switch predictions off).
- A mistake is fixed or taken out; a real value stays, and the class says which measure suits.
- With our own data, tab 3 adds one made-up value the class chooses (`pfar`) and takes it out again at the end.
- Say "usually moves the median only a little", never "the median doesn't change". In generated data the median moves less than the mean.
- Outliers are judged by eye, with a reason. No 1.5 × IQR rule (Stage 5).
- No mode = every value turns up the same number of times.

## Our data
The same list as What's Typical? (`localStorage mmt.ourNumbers.v1`), in all four tabs. Tab 1 judges nothing: it shows what the class marked. Tab 4 gives facts and asks, with no verdict.

## For the family
DOM-free: `moves(before, after)`, `argsOf` (the best argument for each measure and what is wrong with it), `sayT`, `GOALS` and `solveGoal`, the context banks `OUT`, `TWO`, `PLAIN`, `GRP`, `FAR`, `USE`, and the makers `MAKER[1..4]`. Scenes: `beamGeo`, `rulerS`, `dotsS`, `meanS`, `medS`, `rangeS`, `tiltOf`.
