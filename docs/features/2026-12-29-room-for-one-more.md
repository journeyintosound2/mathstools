# Is There Room for One More? Every Point on a Line (2026-12-29)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Linear relationships series** (MA4-LIN-C-01 `plot-linear` and `graphical-solutions`). Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Design: `claude/room-for-one-more-design.md`

**One idea: a line is every point that makes its equation true.** Between any two of them there is always another, so nobody can draw them as dots, and that is why we draw a line. Testing a point and solving an equation from the graph both follow from it.

- Page `interactive-tools/stage-4/algebra/room-for-one-more/`. Source `tools/tool-shell/src/room-for-one-more.html` (edit it, then `python3 build.py src/room-for-one-more.html ../../interactive-tools/stage-4/algebra/room-for-one-more/index.html` from `tools/tool-shell/`).
- Test hook `window.__RM__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.roomForOneMore.v1`.
- New kit parts `tools/relate/every.js` (the line and the zoom) and `tools/relate/dotline.js` (22 situations that are dots or a line).
- `tools/relate/between.js` changed: a value marked on an axis now stays on the board when the axis is close to the edge. **What's Between?** was rebuilt with it.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- Last in the series `linear-4` in `resources/toolMenus.js`, after Where Is the 3?.

## The four tabs
1. **Room for one more?** Two points are on the board. Choose an *x* between them, work out *y*, put the point in. Is there room for one more? The class holds its answer while the board closes in: tenths, then hundredths. Then it steps back, and the dots are a line. Where is *x* = 100? Off the board, and still on the line. **Squeeze** (alone or two teams): each turn puts a point between the last two.
2. **On it or off it?** Decide by eye, ask the equation, then look closer. Near misses are 0.1 or 0.2 off, so eyes aren't enough. Off the line, is it above or below? (Settings can leave that out.) **The hidden line**: tap points, the board says on, above or below, and the class works out the line. Spicy also asks which of four lines goes through P, and how many lines could.
3. **Read it backwards.** Where is the 7? Across to the line, down to *x*, put it back in the equation. That is 2x + 3 = 7 solved. The same line solves other equations. At Spicy the answer isn't on a mark: the graph gives 2.7, the working gives 2⅔, so a graph can be close and not exact.
4. **Dots or a line?** A taxi, a candle, books in a box, tables of chairs. Does *x* = 2.5 mean anything here? Should the dots be joined? Where does it stop? Then use it. Quick rounds with a streak, or two teams.

**Explore** on every tab with challenges, and **Your own** on every tab.

## Words
*On the line*, *makes the equation true*, *every point*, *never stops*. Not *infinite*, *continuous*, *discrete*, *gradient* or *y-intercept*: those are later. The search words include them, so teachers can find the tool.

## Paper: The Wall Graph
Four levels, thirteen pages each: how to run it with the answers · **six A4 sheets that tape together** into a graph 36 cm by 81 cm (Jeff, 29 Dec 2026: no A3 printer needed) · 30 cards with a different *x* each, and six that are off the wall · a Between us slip for neighbours · a student sheet · exit slips. One unit is 4.5 cm both ways, so the point for *x* = 100 on y = 2x + 1 would be 4.5 m along and about 9 m up.

## Checked
6,400 questions made and worked out again by a separate script from the words on the page (22,376 things asked, 18,807 sums), with 18 planted mistakes, all found; 6,000 Explore challenges, and all can be done; 76 things done with a mouse and 75 with touch; about 21,000 screens at ten set-ups (phone, tablet, laptop, big board, the largest text, the calculator open, two teams), and with Your own questions, with nothing cut off or overlapping; about 7,000 pictures part-way through the moves; odd things typed into Your own; and 1,228 checks of the pages to print, every card and answer worked out again and all four levels made as PDFs. What's Between? was checked again after the change to `between.js` (about 3,000 screens).
Not yet checked with a class, or on a real phone or board, and the six sheets haven't been printed and taped on a real wall: they were joined as pictures.
