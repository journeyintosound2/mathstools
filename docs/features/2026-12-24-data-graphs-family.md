# Data and Graphs: four student quizzes and two worksheet creators (24 December 2026)

Stage 4, MA4-DAT-C-01 (`classify`, `display`, `interpret`). The family of the three data tools: What Kind of Data?, Build the Graph, What Does the Graph Say?. It completes the Stage 4 data plan (project doc `claude/data-stage-4-plan.md`; design `claude/data-stage-4-quiz-worksheet.md`).

## Jeff's decisions (24 December 2026)
1. In the Build the Graph quiz **students draw on the screen**.
2. For true / false / can't tell, **full marks need both the right choice and the right evidence**. The same rule is used wherever a question asks for a choice and a reason.
3. The **infographic planner is an optional last page** of the classifying-and-drawing worksheet, not a separate download.

## What was built
| Page | What it asks |
|---|---|
| `online-quizzes/stage-4/statistics-probability/data-and-graphs/what-kind-of-data.html` | kind and reason, sort, name the variable, what makes sense with the answers, choose the question, who is right, odd one out, which graph and why |
| `…/build-the-graph.html` | draw a column graph, pictogram, dot plot, stem-and-leaf plot, histogram, frequency polygon, line graph, divided bar, sector graph; angles and lengths; scale or key; a value on an edge; what is missing; find the mistake; an infographic's headline and graph |
| `…/what-does-the-graph-say.html` | read (typed from Medium), tap, true/false/can't tell with evidence, name the pattern, drag a sensible range, how far to trust it, is it fair and why, what misleads, a fair headline, how big it looks and is |
| `…/mixed.html` | from all three |
| `worksheet-creators/stage-4/statistics-probability/classifying-and-drawing-data.html` | A to K, and L, the planner (off until ticked) |
| `worksheet-creators/stage-4/statistics-probability/reading-and-questioning-graphs.html` | A to I |

## Build
```
python3 tools/data-graphs-quiz/build.py
python3 tools/worksheet-frame/rebuild.py . classifying-and-drawing-data reading-and-questioning-graphs     (from the repo root)
node tools/build-links.mjs --page <each page>
```
`build.py` cuts THREE engines from `tools/tool-shell/src/` (`ENG.kd`, `ENG.bg`, `ENG.gs`) and stops if a tool has lost a function or a patched line. **Change a data tool's engine → rebuild the tool AND re-run this.** The Mixed quiz carries all three (650 KB); the others carry one.

- `parts/c5_dz.js` is **the drawing board**: `dzGeo` (where everything goes), `dzNew` / `dzAns` (an empty and a right drawing), `dzSVG` (the picture, on screen and on paper), `dzBind` (drag, tap, keys), `dzMark` (marking, with the slip named). Kinds: col, hist, pict, dot, stem, line, poly, bar, pie, rng (a range).
- Two lines close together on a bar or a circle: the nearest is taken, or the one on the side the pointer moves to.
- A missing reading has a place but no point, and the line goes straight on, as in the tool.
- `m0` / `m1`: the model before and after checking. Before it is the question's own graph, the path, or a **worked example with other data** (never this question's answer). After it is the tool's explanation of this question. `arrange()` keeps only the steps a question needs.
- Tolerances: a sector within 2°, a bar part within half a millimetre, everything else exact to the small gap. A range is right when it covers at least half of the sensible range and isn't more than about 2.6 times as wide.
- `fitTabs()`: a table that is too wide for a phone wraps, then shrinks; one with eight or more columns (twelve months) folds in two instead of going under 12 px.
- The band in a range question starts across the whole scale (always too wide), so a nudge never scores.
- Evidence: the question says how many parts to tap ("tap the two columns that show it"), and every one must be right. The number is also given when the answer is "can't tell", so it gives nothing away. For "can't tell" the evidence is what we would need to know.

## What is saved
Object `types[]` by kind of question, plus `dx-choice` and `dx-ev` for the two-part questions, and the tags `level`, `scope`, **`evidence:n/m`** (new in `quizInsights.js` STRATEGY_KEYS), `model`, `calc`. Never a drawing or anything typed.

## Checks
- 7,200 questions from the makers: one right answer each, every wrong one marked wrong, every model step draws. 2,400 Build the Graph questions worked out again in Python from the table or list on the card: no differences.
- Every quiz played with a real mouse at 1366×768, 1024×768 and 390×844 (1,200 checks), one question in four answered wrongly on purpose; scores, `evidence` and the payload checked. Six screen sizes: no sideways scroll, the top bar on one row, every open question on one laptop screen.
- Not checked: a real iPad or phone (touch was simulated), an interactive whiteboard, a printer.
- 1,700 worksheet cards at three spacings with keys: nothing outside its card or past the foot. PDF pages match. "Your turn" follows the ticked sections. The bar and the circle print at their true size.
