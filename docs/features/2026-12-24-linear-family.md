# Linear Relationships — five student quizzes and two worksheet creators (2026-12-24)

Phase 4 of the Linear and Non-linear Relationships series. The Linear family is complete: three teaching tools (*Walk the Graph*,
*One Triangle, Three Questions*, *Start and Step*), the grapher, a lesson plan, five quizzes and two worksheet creators. Filed under
**MA5-LIN-C-01**, **MA5-LIN-C-02**, **MA5-LIN-P-01** (Path), **MA4-RAT-C-01** `distance-time` and **MA5-RAT-P-02** (Path). Project docs:
`claude/linear-family-quiz-worksheet.md`, `claude/linear-nonlinear-series-plan.md`.

Jeff's decisions (24 Dec 2026):

1. Five quizzes (Reading Graphs, Intervals on the Plane, Start and Step, Parallel and Perpendicular, Mixed) and two worksheet creators.
2. **The tool's own board is beside the question at Sweet and Mild only.** Medium and Spicy keep the figure without its steps: on request at
   Medium (recorded), after checking at Spicy.
3. Start and Step's *Read and draw* tab is listed under Stage 4 too (MA4-LIN-C-01 `plot-linear`), opening on *From a table*.

## Where it lives

| File | What it is |
|---|---|
| `tools/linear-quiz/build.py` | Builds the five quizzes, the two worksheets' banks AND their page sources |
| `tools/linear-quiz/engines.py` | Cuts the three tools' engines out of `tools/tool-shell/src/` and `tools/relate/` (`ENG.wt`, `ENG.ot`, `ENG.ss`) |
| `tools/linear-quiz/parts/` | `c*` the card, marking, model panel, papers · `m_rg m_ip m_ss m_pp m_mx` the questions of each quiz · `m_ln` lines |
| `tools/linear-quiz/ws/` | `common.js` the paper kit · `iop.js`, `lrs.js` the sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/algebra/linear-relationships/` | Built: five pages + `lrq/` |
| `worksheet-creators/stage-5/algebra/{intervals-on-the-plane,linear-relationships}.html` | Built: the worksheet creators |

**A change to one of the three tools, or to `tools/relate/`, means**: `python3 tools/linear-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . intervals-on-the-plane` and `. linear-relationships`, from the repo root, then
`node tools/build-links.mjs --page` for the pages. `LRQ_ONLY=rg,ip` builds only those quizzes; `LRQ_NOWS=1` leaves the worksheets out.

Registry ids `linear-{reading-graphs,intervals,start-and-step,parallel-perpendicular,mixed}-quiz`; saved names `…-student-quiz`;
masteryTopic the same without `-quiz`. Hooks `window.__LRQ__`, `window.__WS__`.

## The quizzes

Ten questions a level. Answers are choices, numbers and fractions, **equations typed any way round** (`y = 2x + 1`, `y = 1 + 2x`,
`2x − y = −1`: read as a line and compared as a line), points clicked on a plane, or things to sort. An empty or unreadable answer is free,
and so is the right line in a form the question didn't ask for. Each usual slip has its own message.

- **Reading Graphs**: stories and graphs, speeds, two travellers, draw the graph by clicking, how much for every 1, what the gradient means in
  17 stories from other subjects; from Medium glasses filling, two scales, average speed, a graph nobody could walk, the tax graph.
- **Intervals on the Plane**: how steep, halfway, how far. Real slopes and contour maps. Formulas at Spicy only (they are Path content).
- **Start and Step**: a start and a step from a story, a table, a graph or two points; draw; level and upright lines; join the dots?;
  does doubling work?; when the line stops telling the truth. Drawing `ax + by = c` is at Spicy only (Path).
- **Parallel and Perpendicular**: the gap, the quarter turn, neither, through a point, right angles and quadrilaterals from gradients.
- **Mixed**: all of those, and the ones that need two ideas: two deals, simple interest, shadows and scale factors, working back to the start,
  and *a line from (0, 0), a line with a start, or not a line?* for relationships from other topics.

## The worksheet creators

*Intervals on the Plane* A–M: a real slope to measure is a hands-on page (off until it is ticked). *Linear Relationships* A–O: from the story of
a graph to two plans; it opens on a five-page paper (C, D, F, G, N) and *A bit of everything* ticks the rest. The key draws every triangle and line. **The outcome codes at the top of the page,
the worked example and the *Your turn* prompts follow the sections that are ticked.**

## Links for one visit

Start and Step now takes `&kind=` (the question list on that tab) and `&stage=4` (the Stage 4 outcome tag, whole-number rules, no *What if…?*).
`urlSet(key, value)` in `tools/relate/stage.js` sets a setting for this visit and keeps the teacher's own until they change it.
