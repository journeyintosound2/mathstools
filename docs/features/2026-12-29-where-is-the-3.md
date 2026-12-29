# Where Is the 3? One Relationship, Five Ways (2026-12-29)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Linear relationships series** (MA4-LIN-C-01 `plot-linear`). Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Design: `claude/where-is-the-3-design.md`

**One idea: a number pattern, a table, a set of pairs, a graph and an equation can all say the same thing, and the start and the step are in every one of them.** These are the five representations NESA lists. All five are on the board at once, always in that order, with the start in blue and the step in orange.

- Page `interactive-tools/stage-4/algebra/where-is-the-3/`. Source `tools/tool-shell/src/where-is-the-3.html` (edit it, then `python3 build.py src/where-is-the-3.html ../../interactive-tools/stage-4/algebra/where-is-the-3/index.html` from `tools/tool-shell/`).
- Test hook `window.__W3__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.whereIsThe3.v1`.
- New kit part `tools/relate/wall.js` (the five panels). Two small additions to kit parts that other tools use: `parts.js` lets a question have five or six choices, and `figures.js` `rowL` takes a gap and a smallest size. Nothing changes in a tool that doesn't use them.
- It draws from `visual-patterns/patterns.js?v=<md5 8>` (unchanged) when a picture is one of the cards.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- Last in the series `linear-4` in `resources/toolMenus.js`, after Counting Strategies.

## The four tabs
1. **Point to it.** Where is the 3 in the number pattern? In the table, the pairs, the graph and the equation? Then the 2. Whole-board pointing: say it, then tap it. From Medium, tables skip *x* = 0 or go up by 2s, so the first number isn't the start and the jump isn't the step.
2. **Change one.** The step goes from 3 to 4, or the start goes up 2, or everything is doubled. Which of the five change? Which pair stays? Say it before it moves; then all five change together, with a purple label on each number for what was added.
3. **Who is lying?** Four agree and one doesn't. Find it, say what it says instead, and put it right. Then quick rounds with a streak. **Set a trap:** a student changes one of the five, hides which, and the class finds it.
4. **Start anywhere.** From any one to any other: 20 moves, on a map to fill in. Alone, or two teams for four in a row (Settings).

**Explore** on every tab with challenges, and **Your own** on every tab: type a rule such as y = 3x + 2, 20 − 3x, ½x + 1 or x/2.

## Words and colours
- *Start* and *step*, as in What Is Figure 0?. Not *gradient*, *y-intercept* or *y = mx + c*: those are Stage 5.
- Start blue, step orange, what a change added purple, right green, wrong red, not found yet pink.

## Paper: Find Your Family
Four levels, ten pages each: how to run it with answers · 30 cards · six strangers · Our family · blank cards · exit slips. **Families of six: the five representations plus a picture, a story or some words** (Jeff, 29 Dec 2026), so 30 students make five families. Students may only say "My start is …" and "My step is …" until six of them match. The families share numbers on purpose (at Mild, 12 − 2x, 2x + 12, 3x + 2 and 2x + 3), so one number isn't enough to match by. Then "One of you lies": each family makes a new set with one wrong card for another table to catch.

## Checked
8,000 questions made and worked out again by a separate script from the words on the page (24,449 things asked), with planted mistakes to show that the script finds them; 3,840 Explore challenges, and all can be done; mouse and touch; about 9,800 screens at ten set-ups (phone, tablet, laptop, big board, the largest text, the calculator open, two teams) with nothing overlapping or cut off; pictures part-way through every move; odd things typed into Your own; and every card and answer on the print pages.
Not yet checked with a class, or on a real phone or board.
