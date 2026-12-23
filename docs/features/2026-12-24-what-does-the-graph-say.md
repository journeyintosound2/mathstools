# What Does the Graph Say? Reading and Questioning Graphs (2026-12-24)

Stage 4 teaching tool, the last of three for MA4-DAT-C-01 (content statement `interpret`). It comes third in teaching order, after What Kind of Data? and Build
the Graph. `interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/`, source `tools/tool-shell/src/what-does-the-graph-say.html` (build from
`tools/tool-shell/`: `python3 build.py src/what-does-the-graph-say.html ../../interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/index.html`).
No Firebase. localStorage `mmt.whatDoesTheGraphSay.v1` (settings) and `mmt.whatDoesTheGraphSay.ours.v1` (the class's own data); hook `window.__WGS__`;
`?tab=1..4`. Project docs: `claude/what-does-the-graph-say-design.md`, `claude/data-stage-4-plan.md`.

Jeff (24 Dec): the misleading graphs are all made up, with no real companies or news stories · students choose true, false or can't tell, **then** point to the
evidence on the graph · predictions are a sensible range, and some patterns shouldn't be continued.

## Tabs (steps in brackets appear when "Class tries first" is on, the default)
1. **Read it.** Eight kinds of graph (column, pictogram, sector, divided bar, dot plot, stem-and-leaf, histogram, line). The words first (title, labels, source) →
   [what is one gap, one symbol, the whole circle, one dot, one leaf worth?] → [read one value] → [compare two] → [all of it, or between two readings] → questions
   on the same graph, answered by tapping it or choosing. Every wrong choice is a common slip and says what the slip is.
2. **What can we say?** Three statements about one graph, one of each: [true, false or can't tell; tap the evidence, or say what we would need to know] → the
   answer, with the evidence picked out → more statements.
3. **What's next?** The readings so far → [what is the pattern?] → steady, levelling off, repeating or no clear pattern → [drag a range for the next reading] → a
   sensible range, with its reason → what happened → [how far can we trust it?] → a battery can't go below 0%, a book ends, a plant stops growing, a canteen
   closes in the holidays → predict three more.
4. **Is it fair?** [at first look…] → what it seems to say, measured on the graph → [what makes it look that way?] → the trick → the graph changes into a fair one →
   [which headline is fair?] → a slider from unfair to fair, with "it looks" beside "the numbers".

## The seven tricks
Axis not from 0 · numbers up the side unevenly spaced · times along the bottom unevenly spaced · a picture that grows both ways · a tilted sector graph · a scale
far too high · only part of the data. Fifteen made-up examples (`FAIR`). `looks(c, p)` works out how big something looks; for the tilted graph `tiltAreas` adds
the front edge to the top face, so "looks like 47%" is the share of the coloured area you can see.

## Decisions
- **A sensible range has a rule for each pattern** (`sens`): steady = the last reading plus the smallest and the largest change so far; levelling off = no more
  than the last change; repeating = the matching readings in earlier rounds; no pattern = lowest to highest so far.
- Now and then (about one reading in twenty) what happened is outside the sensible range, and the tool says a prediction isn't a promise.
- **A range can be too wide**: catching the reading with a very wide range is said to be not much use.
- **Every reading can be read exactly.** A line graph's scale has small gaps between its numbers (5 is cut into 1s, 10 into 2s, 20 into 5s), and the readings sit
  on them, so "What is one small gap worth?" comes first. The class's own numbers are written on the columns when they don't sit on a line.
- **"Can't tell" has its own evidence**: what we would need to know. Two of the three choices are things the graph already shows.
- A histogram can't tell us the highest value, and a line graph can't tell us an exact value between readings: both come up as "can't tell".
- "At first look…" has no wrong answer: it asks what the graph seems to say.
- An unfair graph may be a mistake or may be drawn to persuade; the tool says both.
- Tab 3 is called What's next? on the button, so that four tabs and the buttons fit on one row on a laptop.

## Own data
Tabs 1 and 2: three to six categories, drawn as a column graph. Tab 3: up to 24 readings; the teacher says what the pattern is, and the last reading stays hidden
until the class has predicted it. On this computer only, with **Clear our data**.

## For the family (quizzes, worksheets)
- DOM-free: `readItems(R, rng)`, `tapItems`, `statements`, `three`, `sens`, `judge`, `looks`, `PAT`, `FAIR`, `CT` (what each context can't tell us). Questions are
  made from a seed, so the same question can be drawn again.
- `gx(sp, box, R, o)` draws any of the eight graphs, with parts picked out (`on`), values written (`vals`), and the way to read it (`gd`).
- Contexts and datasets are Build the Graph's, cut from its source when this tool is put together. If they change there, they must be changed here as well.

## Checked
- 1,280 graphs, 8,900 questions, 17,500 statements and 7,700 predictions: right answers, and every true or false, worked out a second time from the raw data by
  separate code.
- Every step of about 1,200 scenes at each of five sizes: no label on another, nothing off the board or under a card, no NaN, no page errors.
- With a real mouse at 1366×768, 1024×768 and 390×844: every tab forwards and back, wrong and right taps on every kind of graph, both handles dragged past each
  other and past the ends, sliders, own data (good and bad), settings. No sideways scroll, and no page scroll at laptop sizes.
- Not checked: a real iPad or whiteboard.
