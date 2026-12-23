# Walk the Graph: What Graphs Say — Stage 5 teaching tool (2026-12-23)

Phase 1 of the **Linear and Non-linear Relationships** series, and the first tool on the series' shared kit, `tools/relate/`. Tool only: its quizzes
and worksheets come with Phase 4. Project docs: `claude/walk-the-graph-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA4-RAT-C-01** `distance-time` (the tool), **MA5-RAT-P-02** `constant-rate`, `variable-rates`, `construct-graphs` (`?tab=4`, Path) and
**MA5-LIN-C-02** `gradient-intercept` (`?tab=5`).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/walk-the-graph.html` | The source. It holds include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/walk-the-graph.html ../../interactive-tools/stage-5/algebra/walk-the-graph/index.html`, then `node tools/build-links.mjs` for its menus |
| `tools/relate/` | The shared kit: **read its README**. A change there reaches a tool only when that tool is built again |
| `tools/tool-shell/build.py` | Now expands `/*@INC relate/x@*/` and `<!--@INC relate/x@-->`. A source without marks builds exactly as before |
| `interactive-tools/stage-5/algebra/walk-the-graph/index.html` | The built page (never edit it) |

localStorage `mmt.walkTheGraph.v1` (settings only). `?tab=1..5` opens a tab for one visit. Test hook `window.__WTG__`. No Firebase.

## The five tabs (keys 1 to 5)

1. **Walk it.** The street from above and a walk on it (a sentence, an arrow for each part). *Predict*: four graphs, held until the real one is
   drawn; each wrong one is the graph of a real misreading (below). *Turn the street on its end*: home is at the bottom, so higher means further from home,
   and the graph draws level with the walker. Each second's distance stands up as a bar, with its step written: +2, +2, +0. *What the graph says*,
   then *What if…?* (a different speed for one part). *Your turn*: walk live (below).
2. **Match it.** The graph first: where does it start, and how would you walk each part (words, or words with a speed). *Now walk it* live, against
   the dashed line: the tool gives one piece of advice (the start, a direction, a speed, or a change made late or early). Some questions are
   *Can it be walked?*: four graphs, one of them impossible (two places at one time).
3. **Read the trip.** One traveller (bike, car or walking; a stop is a stop, not a flat road; the steepest part, not the highest or the longest; speed for
   60 minutes; the way home; total distance; "how many times is she 6 km from home?") · two travellers on one road (who leaves first, who is faster, what the
   crossing means) · **real data**: Usain Bolt's 10 m times, Berlin 2009, beside a runner who keeps the average speed.
4. **Fill it.** A steady tap and eight glasses. Every second's water is a slice of the same volume; its height is the step on the graph. *Half as deep* for the
   cone (an eighth of the water). *Which glass?* starts from the graph. *Shape your own glass*: drag five handles and the graph follows; five shapes to try for.
5. **What does steep mean?** 17 stories from other subjects. Across, then up; share it equally, "for every 1"; any triangle gives the same answer; what is the $28?;
   what would a steeper line mean? One graph really does look like its hill (both axes are distances). *Two graphs, two scales*: the line that looks steeper has the
   smaller rate; drag the numbers up the axis and the line leans, but the rate stays. *Tax and income* (2026–27, the Income Tax tool's rates): $50,000 pays
   $5,520 and $100,000 pays $20,520; the steepness is the tax on the next dollar.

**Your own** (the pencil): a walk of up to four parts, a trip from a list of points, a glass, or a graph with your own names, units, start and rate.

**Settings**: the kind of question for each tab, a subject (tab 5), Predict first, What if…?, Average speed, how a part is described (tab 2), bars, a tick each second.

## Walking live

Drag the walker (it follows at up to 4 m each second, so no line can go straight up), or set the speed with a lever and the ↑ ↓ keys. Space starts and
stops. `judgeMatch` finds the settled speed of each part first, so a change made late isn't called a wrong speed. A finger works: on a live step the board takes
the drag; on every other step a swipe on the board scrolls the page.

## The wrong graphs (tab 1), and what each one means

`flat` the street is flat, so the graph is flat · `map` the path seen from above · `total` the distance walked, not the distance from home · `speed` how fast, not
how far · `zero` drops to 0 for the stop · `nostop` leaves the stop out · `swap` the parts in the other order · `opp` goes the other way · `st0` starts at home when the
walk doesn't · `bend` faster and faster when the speed is steady · `straight`, `other` for a walk that changes speed all the way.
Every set of four is four different pictures (checked for 10,000 walks).

## Also in this change

- **Pages past the foot.** In Angles in Polygons, Congruent and Similar Triangles, Congruence and Similarity Proofs, and Definitions, Properties and Tests (worksheet
  creators) the strip at the top of page 1 could push its first card past the page's foot, and a tall card wasn't measured with its final width. Fixed in
  `tools/geo-b-quiz/ws/common.js` and `tools/geo-c-quiz/ws/common.js` and the four cores. 360 papers, about 4,000 pages, none past the foot.
- **Titles under buttons on a tablet.** With the tablet held upright (820 px wide) the title in the top bar ran under the first button in 64 of 99 teaching tools.
  `tools/build-links.mjs` (`FIT_CSS`, `FIT_JS`) now sees that, puts the title on two lines (`html.mmtl-t2`) and, if that isn't enough, shortens the menu buttons. After the site
  build: none of the 100 tools at 820, 768 or 1366 px. Two older quizzes (Angle Relationships; Fractions, Decimals and Percentages) still hide their small title at that
  width; the large title on the page shows.
- **A line that runs into a number on the axis** can make 2 look like −2. `ynumS` in `tools/relate/graph.js` picks the number out as a pill instead.

## Added with Phase 2 (same day)

A lesson plan, `walk-the-graph/lesson-plan.html`: one page that starts with a real walk along a 10 m line, and a student sheet (in the Explore menu under Teach it). And at 1024 × 768 with
large text the height label of a step could be cut off: fixed. See `2026-12-23-one-triangle-three-questions.md`.

## Checked

Makers in Node: 6,000 walks and 4,000 typed walks (four different graphs each time), 5,000 trips (every corner on the grid, every crossing at a friendly time and place),
2,000 glasses, 2,000 rates. In the browser: 2,000 random questions, 49,000 frames, at 1920×1080, 1366×768, 1280×720, 1024×768, 820×1180 and 390×844, with small and
large text and the settings mixed: no script errors, nothing that isn't a number, no labels on top of each other. Every tab forward and back with real
animation (Back gives the same picture), every live part with a mouse, the keys and a finger.

## Not in it

A motion sensor or a phone's camera · speed–time graphs · a curve to draw freehand. Quizzes and worksheets: Phase 4.
