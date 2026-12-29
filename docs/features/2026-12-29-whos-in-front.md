# Who’s in Front? Comparing Lines and Where They Meet (2026-12-29)

Stage 4 teaching tool, Phase 5 of the **Stage 4 Linear relationships series** (MA4-LIN-C-01 `plot-linear` and `graphical-solutions`). Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Design: `claude/whos-in-front-design.md`

**One idea: where two lines meet, two stories have the same answer at the same moment.** It starts as a race, so “level” means something before “the lines cross” does. A point is only where they meet if it works in both equations.

- Page `interactive-tools/stage-4/algebra/whos-in-front/`. Source `tools/tool-shell/src/whos-in-front.html` (edit it, then `python3 build.py src/whos-in-front.html ../../interactive-tools/stage-4/algebra/whos-in-front/index.html` from `tools/tool-shell/`).
- Test hook `window.__WF__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.whosInFront.v1`.
- New kit parts `tools/relate/race.js` (the race, two lines, tables) and `tools/relate/deals.js` (eight contexts).
- `tools/relate/every.js`: `skY` leaves out a number on the *y*-axis that has something round on top of it. **Is There Room for One More?** was rebuilt with it and looks the same.
- **NESA’s “graphing applications” is our own grapher** (Jeff, 29 Dec 2026), not Desmos: `MMTBeside.open("grapher", rows, window)` from `grapher/beside.js`, with the same equations in colours close to the board’s.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- Last in the series `linear-4` in `resources/toolMenus.js`, after Is There Room for One More?.

## The four tabs
1. **The race.** Two people on floor tiles, one step for every clap. Say what will happen, then watch the gap. Each clap leaves a mark, and the marks are two lines. When are they level, and where is that on the graph? Move one start by a tile and they are never level: they pass each other between two claps. Spicy works backwards to a missing step. **Who’s in front?**: quick races, called before they walk. Claps can be heard (Settings, off).
2. **Same or different?** Three equations. Guess the picture, type them into the grapher, then see them drawn step by step. The same step: never meet. The same start: all from one place. Spicy: four equations, some with the start written first, and one that doesn’t belong. **Make this graph**: give the start and the step of each line in a picture.
3. **Where do they meet?** Look down a table for the row where they are the same. When there isn’t one, see where they swap over, and look a tenth at a time. Then the graph, and then both equations. **Near misses**: lines that look as if they cross at a grid point and don’t. Spicy works backwards. **Through the flag**: eight goes at different lines through one point.
4. **Which deal?** Two gyms, bikes, candles, saving, swimming, phone plans, printing shirts, water tanks. Work both out, match an equation, find when they are the same, give one sentence of advice that works for everybody, and then change a number. **Choose for people** (or **Who’s in front?**).

**Explore** on every tab with challenges, one or two teams, and **Your own** on every tab.

## Words
*Start*, *step*, *steeper*, *level*, *cross*, *meet*. Not *gradient*, *y-intercept*, *parallel*, *simultaneous* or *point of intersection*: those are later. The search words include them, so teachers can find the tool.

## Colours
The first line is green with round marks, and the second is violet with diamonds. The gap and the place where they meet are pink.

## Paper: The Step Race
Four levels, seven pages each: how to run it · the answers · numbers for the lanes · eight race cards and six races to make · a record sheet with two tables and two graphs · exit slips (two to a page). It needs floor tiles, or a chalk ladder outside.

## Checked
2,400 questions made and worked out again by a separate script from the words on the page (about 10,000 things asked, 7,700 sums), with 36 planted mistakes, all found; 3,840 Explore challenges, and all can be done; 61 things done with a mouse and 59 with touch, with the grapher opened and its three equations read back; about 13,000 screens at ten set-ups (phone, tablet, laptop, big board, the largest text, the calculator open, two teams) and 3,000 with Your own questions, with nothing cut off or overlapping after fixes; about 6,900 pictures part-way through the moves; 103 things typed into Your own; and 305 checks of the pages to print: every race worked out again, every missing number on the Spicy cards has one answer, and all four levels made as PDFs. Is There Room for One More? was checked again after the change to `every.js` (about 1,300 screens).
Not yet checked with a class, on a real floor, or on a real phone or board.
