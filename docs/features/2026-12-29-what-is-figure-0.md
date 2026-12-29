# What Is Figure 0? From a Pattern to a Graph (2026-12-29)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Linear relationships series** (MA4-LIN-C-01 `plot-linear`). Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Design: `claude/what-is-figure-0-design.md`

**One idea: the pattern, the list, the table, the rule and the graph are the same thing.** The pieces of each figure fly into a column, and the tops of the columns are the graph. What was there before figure 1 is the start: the blue part of every figure, the first column, and the number on its own in the rule.

- Page `interactive-tools/stage-4/algebra/what-is-figure-0/`. Source `tools/tool-shell/src/what-is-figure-0.html` (edit it, then `python3 build.py src/what-is-figure-0.html ../../interactive-tools/stage-4/algebra/what-is-figure-0/index.html` from `tools/tool-shell/`).
- Test hook `window.__WF__`, `?tab=1..5` with `?level=sweet|mild|med|spicy`. localStorage `mmt.whatIsFigure0.v1`.
- **It draws from `visual-patterns/patterns.js`, which didn't change.** Loaded as `patterns.js?v=<md5 8>`: if that file changes, change the stamp here too. Patterns with cubes hidden behind others aren't used, because a hidden piece can't be counted.
- New kit parts `tools/relate/figures.js` (the figures of a pattern, and which step each piece came with) and `tools/relate/columns.js` (pieces stacked into columns, with the table underneath). Phases 3 to 5 use the same two.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- **Stage 4 linear has its own series now:** `linear-4` in `resources/toolMenus.js` (What's Between? → Visual Patterns → What Is Figure 0? → Counting Strategies). The Stage 5 series `linear` begins with Walk the Graph. Counting Strategies links on to Start and Step and Walk the Graph (Jeff, 29 Dec). A new Stage 4 linear tool goes in `linear-4`.

## The five tabs
1. **Stack it.** What gets added? What is figure 4? What is figure 0? Then the pieces stack into columns, and the class says whether the tops will line up. Medium and Spicy also have a pattern that doesn't add the same each time: its tops curve. Spicy has patterns whose figure 0 is −1, which can't be drawn. Going the other way: three patterns, one set of columns (or only the dots). Which pattern made them?
2. **Say the rule.** In words first (what stays, and what gets added), then figure 4 worked out, then figure 10, 20, 100 or 1000, and then with *x* and *y*. Also: is figure 10 twice figure 5? Which figure has 62? We have 38: how far can we go?
3. **Where does it start?** From a table: with *x* = 0 there, then missing, then with gaps. Going down: a tower of blocks that runs out, and what the rule says after that. One list that is figures 1, 2, 3 and 4 of a pattern, and is also a count that starts at 0: the same numbers, and two rules.
4. **The secret rule.** Nine doors, one number behind each. Say the rule with as few doors open as you can. From Medium, some doors are locked, so door 0 has to be worked out. One player, or two teams (Settings): one door and one try each turn. Two doors are always enough.
5. **Make your own.** Paint the squares that stay and the squares that get added, and watch it grow. The goal is given in words, as a list, as a rule, or with figures missing. Then somebody else's pattern for the same rule: what is the same about them?

**Explore** on every tab with challenges, and **Your own** on every tab (on tab 4 the rule is typed hidden).

## Words and colours
- *Start* and *step*. Not *gradient*, *y-intercept* or *y = mx + c*: those are Stage 5.
- "Figure", as in Visual Patterns.
- Start blue, steps two oranges in turn, graph and right answers green, a hidden or missing number pink.
- The dashed line shows that the dots line up. There is no figure 2½, and Explore says so. (Joining the dots up properly is Phase 4, where the points in between mean something.)

## Paper: Build It, Swap It
Four levels, seven pages each: how to run it with answers · 12 build cards · Our pattern · Two visits · Stack it (columns to colour) · Take some away · exit slips. Each pair builds a pattern from a secret card and swaps. **Every rule is on two cards, said two ways, so every pair has a twin to find.** One pair of cards is the odd one out: its steps grow.

## Checked
6,000 questions made and worked out again by a separate script (every answer, every wrong answer, and the reason beside it), with planted mistakes to show that the script finds them; every Explore challenge can be done; mouse and touch; phone, tablet, laptop and big-board sizes, the largest text, two teams, the calculator open; pictures part-way through every move; odd things typed into Your own; and every card and answer on the print pages. Not yet checked with a class, or on a real phone or board. Painting squares on tab 5 needs a mouse, a pen or a finger: there is no keyboard way to do it.
