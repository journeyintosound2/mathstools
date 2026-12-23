# What Kind of Data? Classify It, Then Choose a Graph (2026-12-24)

Stage 4 teaching tool, the second of three built for MA4-DAT-C-01 (content statements `classify` and `display`). In teaching order it comes **first**, before
Build the Graph. `interactive-tools/stage-4/statistics-probability/what-kind-of-data/`, source `tools/tool-shell/src/what-kind-of-data.html` (build from
`tools/tool-shell/`: `python3 build.py src/what-kind-of-data.html ../../interactive-tools/stage-4/statistics-probability/what-kind-of-data/index.html`).
No Firebase. localStorage `mmt.whatKindOfData.v1` (settings) and `mmt.whatKindOfData.ours.v1` (the class's own cards); hook `window.__WKD__`; `?tab=1..3`.
Project docs: `claude/what-kind-of-data-design.md`, `claude/data-stage-4-plan.md`.

Jeff (24 Dec): sort by dragging along a branching path · include tricky cases with a reason for each · some datasets have more than one good graph, and the class
justifies its choice.

## Tabs (steps in brackets appear when "Class tries first" is on, the default)
1. **Sort it.** One card together: [what can change?] → the variable → [numerical or categorical?] → *would an average mean something?* (the five answers are
   added and shared out, or there is nothing to add) → [which way now?] → *could there be a value in between?* (the number line zooms in: nothing between 1 and
   2 pets; always another height between 162 cm and 163 cm) or *do the answers have an order?* (they slide into one order, or any order will do) → seven more
   cards to sort. A wrong drop goes back to the fork where it went wrong, with the reason. **Our cards**: up to eight of the class's own.
2. **Ask it four ways.** Ten topics, four questions each: [match the four labels] → the question decides the kind of data → what each kind lets us do, a column at
   a time (count them, put them in order, [which could we average?], find an average, look in between), which makes a staircase → practice: choose the question
   that gives the kind of data asked for.
3. **Which graph?** Nine datasets, two questions each: [what kind of data?] → [which graph would you choose?] the same data as four graphs → the good ones →
   [which reason fits?] → justify it → why not one of the others → change the question and see whether the best graph changes.

## Decisions
- **The test for numerical is whether an average means something** (the NESA glossary's idea that arithmetic makes sense). It sorts out numbers used as labels.
- **Tricky cards**: postcode, jersey, bus route and locker numbers are nominal; a place in a race is ordinal (the average place of five runners is always 3rd);
  shoe size is discrete (the Revision Generator already says so) and so are steps; age in whole years and minutes on the bus are continuous, because rounding is
  something we do to a measurement (the ABS lists age as continuous). Star ratings, money and year of birth are left out: good arguments go both ways.
- **Discrete is "separate values", continuous is "no gaps"**, not "whole numbers" and "decimals".
- Graph verdicts are *good*, *it works, but…* and *not for this question*, with a reason for all 72. At least one good and one not in every question; 8 of the
  18 questions have two good graphs.
- "It looks the best" is always one of the three reasons offered, and never the right one.
- All datasets are made up and say so.

## For the family (quizzes, worksheets)
- The maths section is DOM-free: `CARDS` (38, with the reasons `r1`, `r2`), `TOPICS`, `DATA`, `KIND`, `BEC` (what each graph is good for), `why1`, `why2`, `derive`.
- `pathGeo` and `pathS` draw the path sideways or top-down; `graphS(sp, key, box, data, derived, kind, scale)` draws any of eight graphs in any box.
- New for the kit: `place:"at"` puts an overlay card anywhere on the board; 40 layers instead of 5, so cards and rows pass over each other whole.

## Checked
- Every card, topic and verdict by rule; 4,500 generated questions; 500 cards dropped in the wrong place and then the right one.
- About 2,000 scenes at five sizes: no label on another, off the board, under a card or outside its slip; no NaN; no page errors.
- With a real mouse at 1366×768, 1024×768 and 390×844: every tab forwards and back, cards dropped at random until all were home, labels, rows, graphs, own cards
  (good and bad), settings, enlarged working. No sideways scroll, and no page scroll at laptop sizes.
- Not checked: a real iPad or whiteboard.
