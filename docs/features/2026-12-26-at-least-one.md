# At Least One: Who Is Left? (26 Dec 2026)

Stage 5 teaching tool, Phase 3 of the **Probability series** (MA5-PRO-C-01, Core: `multistage`, `multistage-problems`, `simulations`). Plan: project doc
`claude/probability-series-plan.md`. Design: `claude/at-least-one-design.md`. It teaches "at least one", "at most", and the opposite (complement).

**One idea: follow the people who still have no win, then take them from everyone.** One go at 2/5, or two goes at 1/5? Of 100 people, 20 win the first time, and 1/5 of the
80 who are left win the second time. 64 are left with nothing, so 36 have at least one win. Adding says 40, because it counts 4 people twice.

- Page `interactive-tools/stage-5/statistics-probability/at-least-one/`, source `tools/tool-shell/src/at-least-one.html` (edit it, then
  `python3 build.py src/at-least-one.html ../../interactive-tools/stage-5/statistics-probability/at-least-one/index.html` from `tools/tool-shell/`).
  Store `mmt.atLeastOne.v1`, test hook `window.__ALO__`, `?tab=1..5`, `?level=a|b|c`.
- Built on `tools/relate/` and `tools/chance/`. No kit file changed.

## The five tabs
1. **Who is left?** Call it, play both sides together, then follow a crowd of 100 or so. Say it with chances: 1 − (4/5)². Then *why not add?*: this time nobody stops, and
   the winners' second wins show up striped. Later: three goes, a different chance each time, counters that are kept, and backwards (64 of 125 have no win, so m³ = 64/125).
2. **Everybody up!** The class stands. A six and you sit down. How many rounds until half are sitting? Is a six certain in six rolls (about 1 in 3 people won't get one)? After ten
   misses, is it due? Then 1,000 pretend classes: when does the last person sit down?
3. **Best $10.** Two teams, or a team and the computer, spend $10 at two or three stalls. 100 people try each plan, but the **exact** chance gives the point. Every plan is then drawn
   in a row, with what adding says in pink: adding often chooses a plan that isn't the best one.
4. **At least, at most.** A crowd is sorted into piles by how many wins they had. Which piles are "at least two", "no more than one", "not every time"? Then the opposite, and the
   short way: everyone, take away one pile.
5. **Back-ups.** Two lights that each work 80% of the time, or one that works 95%? Then the other way round: five rides must *all* pass, so 90% each is only 59%. And when both
   lights are on one power board, they aren't independent.

## Things to know
- **Levels** Getting started, Core, Going further. **Your own** on every tab, with a reason when the numbers can't be used.
- **Class results** (tab 2) are how many were standing after each round and nothing else, in `mmt.ourStand.v1` on that computer. No names. *Start again* clears them.
- Wrong choices are the usual ones: adding, taking the share of everyone and not of the people left, the last go only, the opposite. Each says why.
- "At least" words: a wrong choice names one person who doesn't fit, for example *Someone with one win fits "at least one win" too.*

## Checked
Every question at every level, with fractions, decimals and percentages, and typed-in ones, worked out again in Python: 848 question sheets, 10,551 choices and 4,401 lines of
working, 0 wrong. Every step at eight screen sizes for a label off the board, under a card or on another label: 0 left. 5,616 frames in the middle of moves: 0 faults. 118 button checks
with a mouse, 116 with touch, 3,000 random presses. Every call at the start, with what is said about it later (282). Every Explore challenge can be done. Full screen measured at 390 × 844,
820 × 1180, 844 × 390 and 1366 × 768.
