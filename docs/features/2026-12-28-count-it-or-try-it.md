# Count It or Try It? Expected and Observed Probability (28 Dec 2026)

Phase 4 of the **Stage 4 Probability series**, MA4-PRO-C-01 (`chance-experiments`): theoretical (expected) probability under fair conditions, observed probability as a relative frequency, and a random number generator used many times. Plan: project doc `claude/probability-stage-4-plan.md`. Design: `claude/count-it-or-try-it-design.md`.

- Page `interactive-tools/stage-4/statistics-probability/count-it-or-try-it/`, one file. Source `tools/tool-shell/src/count-it-or-try-it.html`; build from `tools/tool-shell/`:
  `python3 build.py src/count-it-or-try-it.html ../../interactive-tools/stage-4/statistics-probability/count-it-or-try-it/index.html`, then `node tools/build-links.mjs --page interactive-tools/stage-4/statistics-probability/count-it-or-try-it/index.html`.
- `count-it-or-try-it/sheets.html` is written by hand (no build). Its questions are in `LV`, one entry for each level; the answers and percentages are worked out from them in the page. `?level=a|b|c`. Print one part or all of it (5 pages): how to run it, three sheets, and two paper dice.
- New kit file: `tools/chance/tries.js` (see the README there).
- Hook `window.__CI__`; localStorage `mmt.countTry.v1` (the pages keep only the level, `mmt.countTry.pages`); `?tab=1` to `4`, `?level=a|b|c`. No names, no Firebase.
- Menu series *Probability* (`chance`): Bin Toss, Are You In?, Which Bag?, Everyone Else, then this.

| Tab | What happens |
|---|---|
| Count it or try it? | Sort six chances: which can you work out at your desk? A die can be counted, because its faces are equally likely. A cup can't. Drop it in groups: every group gets a different answer, and everybody together gives the best estimate. Then what the next 50 drops will give. Then the *estimate game* (two teams, 500 more drops), or *our own drops*, one tap each |
| Fair or loaded? | A die in a box. Six rolls, then 20, then 60, beside what 100 fair dice and 100 loaded ones do. Then a secret die for two teams: call it, or roll again (every ten rolls take a point out of the pot). Or *our paper die*, one tap for each roll |
| 10 or 100? | You win with at least 60% heads. Would you rather have 10 flips (38%) or 100 (3%)? Now you win with 40% to 60%: 10 flips (66%) or 100 (96%)? More goes bring you nearer to what you expect, so it depends if that is in the winning zone. Then *pick your number* |
| Our machine | A whole number from 1 to 10, and 1, 2 or 3 wins. Set it up on a calculator or in a spreadsheet, have 20 goes each, then put the class together. Run it in the tool, or type in how many each student won |

**Your own** on every tab: your groups' counts, your die's rolls, a rule of your own, or a machine of your own.

## Things to know
- **The tool never shows a "real" chance for a cup, a bottle cap or a brick,** because nobody can look one up. The pretend drops use a chance the kit has made up, and only the results are shown. The estimate game is scored on the next 500 drops.
- "Loaded" here means that one number comes up a third of the time (half of the time at Getting started). At Going further, students aren't told which number it is.
- A real die with a coin taped inside is different from die to die, so the page says nobody knows how often its 6 comes up until they roll it.
- The observed probability is always striped and the expected one is solid, as in the rest of the series.
- **Random numbers on the MMT calculator:** SHIFT 0 is RanInt#, SHIFT · is Ran# (see `2026-12-16-scientific-calculator.md`). *Press it on the calculator* in tab 4 presses the keys.

## Checked
Every choice, reason and line of working was worked out again from the words on the page, by a separate program with its own rules, at every level and in fractions, decimals and percentages. Every tab, hands-on step and game was played with real mouse presses and real touches, with the scores worked out separately. The answers on the printed page were worked out again from the sheets, and the paper die was checked to fold up with opposite faces adding to 7.
