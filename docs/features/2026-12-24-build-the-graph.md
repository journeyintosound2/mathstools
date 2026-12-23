# Build the Graph: Displaying Data (2026-12-24)

Stage 4 teaching tool, the first of three for MA4-DAT-C-01 (content statement `display`). Tab 1 is also listed under MA3-DATA-01 (`tables-graphs`) at
`?tab=1&stage=3`, tagged MA3-DATA-01 for that visit. `interactive-tools/stage-4/statistics-probability/build-the-graph/`, source
`tools/tool-shell/src/build-the-graph.html` (build from `tools/tool-shell/`:
`python3 build.py src/build-the-graph.html ../../interactive-tools/stage-4/statistics-probability/build-the-graph/index.html`).
No Firebase. localStorage `mmt.buildTheGraph.v1` (settings) and `mmt.buildTheGraph.ours.v1` (the class's own data); hook `window.__BTG__`; `?tab=1..6`.
Project docs: `claude/build-the-graph-design.md`, `claude/data-stage-4-plan.md`.

Jeff (24 Dec): three tools for the outcome, this one first · teachers can type their own class data, category names included · the infographic is a tab here
**and** a printable planner in the worksheet creator (later).

Before this, MA4-DAT-C-01 had a whole-topic quiz and worksheet but no teaching tool.

## Tabs (steps in brackets appear when "Class tries first" is on, the default)
1. **Categories.** *Column graph*: the answers as they came in → [which column will be tallest?] → each answer goes above its category as a tile → count →
   [which scale works?] → scale → columns → finish → drag the columns, largest first, or see it as a pictogram. *Pictogram*: [what should one symbol stand
   for?] → key → rows → half a symbol → finish → change the key.
2. **Parts of a whole.** One bar for the whole, cut into equal pieces → [what fraction?] → the parts → *divided bar*: lengths in cm; *sector graph*: [the whole
   circle is…?] → the **same bar bends round** until its ends meet → one person's share of 360° → the angles → finish → drag a boundary; bend it back.
3. **In order.** *Dot plot*: [does an empty value get a place?] → number line → one dot for each value → shape → finish → add and take away dots.
   *Stem-and-leaf plot*: [which part is the leaf?] → split → stems, none left out → leaves → in order → finish with a key → tap a leaf to read it → turn it
   on its side.
4. **In classes.** Every value on a number line → cut into classes → [which class does a boundary value go in?] → count → columns that touch → middles →
   frequency polygon → finish → class-width slider; histogram, polygon or both. Or one column for each whole number, centred over it.
5. **Over time.** [which goes along the bottom?] → time axis → [where does the next one go when a reading is missing?] → scale → plot → join → between the
   points is only an estimate → finish → drag a point.
6. **Tell the story.** An infographic for somebody who needs it (six stories): [headline] → [one big number] → [graph] → source → try another graph or colour.

"Finish it" is on every graph: title, axis labels or key, source. [What does it still need?] lets the class tap each one on.

## Decisions
- **A class is a ≤ value < b**, written "145 to <150". A value on a boundary goes in the class it starts.
- **Histogram columns touch; column graph columns don't**, with the reason each time. A column for one whole number runs half a unit either side of it.
- **The polygon** joins the middles of the tops and comes down to 0 at the middle of the next class along, each end. The NESA glossary defines none of these.
- Axes start at 0; a scale goes up in 1s, 2s, 5s, 10s and so on. The number line under a histogram may start later and shows a break.
- Totals for sector and divided bar graphs share 360° and the bar's length exactly. With the class's own data the angles are rounded to the nearest degree, and
  the tool says so.
- **Own data**: short labels, a reminder to leave names out, on this computer only, **Clear our data**. Nothing is sent. Numbers from 0 up.
- All built-in data are made up and labelled "made-up data" on the graph.

## For the family (quizzes, worksheets)
- The maths section is DOM-free: `MAKERS`, `derive`, `niceScale`, `scaleOpts`, `pictKeys`, `keyWorks`, `classesOf`, `eachOf`, `barCm`, `STORY`.
- Scenes: `scCol`, `scPict`, `scShare`, `scDot`, `scStem`, `scHist`, `scLine`, `scStory`, `miniGraph`. A strip (`bp`) is one shape for a bar and a sector.
- Hide hooks: `HIDE("v:f<i>")` frequency, `v:a<i>` angle, `v:l<i>` length, `v:c<i>` class frequency, `v:s<i>` symbols, `v:one`, `v:btw`, `HIDE("tip:<step>")`.
- New for the kit: a sprite can have its own delay (`dl`) and share (`ds`) of a step's time, so values go one at a time and grey as they are used.

## Checked
- 4,400 made-up datasets: counts, scales, keys, angles (360°), lengths, classes, stems, and that every choice has exactly one right answer.
- Every step of about 1,000 generated questions at five sizes: no label on another, nothing off the board or under a card, no NaN, no page errors.
- With a real mouse at 1366×768, 1024×768 and 390×844: every kind forwards and back, every choice, drags to random positions, dots, leaves, slider, own data
  (good and bad), settings, enlarged working, calculator. No sideways scroll and no page scroll at laptop sizes.
- Not checked: a real iPad or whiteboard.
