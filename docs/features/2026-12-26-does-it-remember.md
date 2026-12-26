# Does It Remember? Put It Back or Keep It (26 Dec 2026)

Stage 5 teaching tool, Phase 2 of the **Probability series** (MA5-PRO-C-01, Core: `multistage`, `multistage-problems`, `simulations`). Plan: project doc
`claude/probability-series-plan.md`. Design: `claude/does-it-remember-design.md`. It teaches independent and dependent events, and with and without replacement.

**One idea: keep the first one, and the second chance depends on which group you are in.** Two counters from a bag of 3 red and 3 blue. You win if they match.
Put the first one back and you win 18 of 36. Keep it and the same counter can't come out twice: those 6 squares go, and every one of them was a winner, so 12 of 30.

- Page `interactive-tools/stage-5/statistics-probability/does-it-remember/`, source `tools/tool-shell/src/does-it-remember.html` (edit it, then
  `python3 build.py src/does-it-remember.html ../../interactive-tools/stage-5/statistics-probability/does-it-remember/index.html` from `tools/tool-shell/`).
  Store `mmt.doesItRemember.v1`, test hook `window.__DIR__`, `?tab=1..5`, `?level=a|b|c`.
- Built on `tools/relate/` and `tools/chance/` (two new files, `play.js` and `bag.js`; README there).

## The five tabs
1. **Match or not?** Call it, then play both games side by side. The grid of every pair: 36 squares, then the diagonal falls off and 30 are left. Which of the squares that went
   were winners? Then the bag itself: one red fewer after a red.
2. **Follow the crowd.** 30 people take two each. The bag at each branch has an empty place where the kept counter was. Two reds, two blues, exactly one red, a matching pair.
   Multiply along a branch, add the groups. In the square, the second cut has a **step**; put the first one back and the step goes flat. Going further: 12 of 30 got two reds, so
   how many reds are in the bag? r(r − 1) = 12.
3. **Fair bag.** Two teams each build a bag that matches half the time when the first counter is kept. 100 people play each game, but the **exact** chance gives the points, so the
   better bag wins, not the luckier one. Every bag on one curve; the exactly fair ones are triangular numbers side by side (3 and 6, 6 and 10), and their total is a square number. Going further says why.
4. **First or last?** One prize, five envelopes, nobody looks. Every place in the line has the same chance: a bigger share of fewer lines. Then someone looks, and everything changes.
5. **Does it remember?** Sort things by thinking (a coin after five heads, a lolly eaten, a raffle). Some need results. So test it: did people do better on the second shot after getting
   the first in? The class's four counts, the square with its step, then 1,000 pretend classes: could a gap this big be luck?

## Things to know
- **Levels** Getting started, Core, Going further. **Your own** on tabs 1 to 4, with a reason when a bag or a line can't be used.
- **Class results** are the same four counts as Two Shots (`mmt.ourShots.v1`), so a class only has to do the shots once. No names. The words follow the exact chance (Fisher's test,
  two-sided by the size of the gap), and never say that a class has proved anything.
- "Remembers" is about chance, not cause: *Pick a captain, then a vice-captain* is dependent.
- **Look back at the call:** on a phone the line under the board had room for the reply to a question but not for what the class called at the start, so it was dropped. Steps can now
  carry `back` (`tools/relate/stage.js`, `calledBack` in `steps.js`). Two Shots was built again with it. Nothing changes for a tool that doesn't use it.

## Checked
Every question at every level, and typed-in ones, with fractions, decimals and percentages, worked out again in Python with exact fractions: 6,342 question sheets, 18,261 choices and
5,420 lines of working, 0 wrong (one typed-in question, 3 people and 2 prizes, has two choices, not three). Every step and every choice at eight screen sizes for a label off the board, under a
card or on another label: 0 left. 6,576 frames in the middle of moves: 0 faults. 138 button checks each with a mouse and with touch; 3,000 random presses. Every call at the start,
with what is said about it later, in this tool and Two Shots (724). Full screen measured, width and height, at 390 × 844, 820 × 1180, 844 × 390 and 1366 × 768.
