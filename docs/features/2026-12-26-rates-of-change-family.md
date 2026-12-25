# Rates of Change: three student quizzes, a worksheet creator and seven whole-topic types (2026-12-26)

**MA5-RAT-P-02** (Variation and Rates of Change B, Path), all three ideas: `constant-rate`, `variable-rates`, `construct-graphs`. *Mixed* also covers
**MA5-RAT-P-01**. Project doc: `claude/rates-family-quiz-worksheet.md`. Teaching tool: `docs/features/2026-12-25-how-is-it-changing.md`.

## The idea

**Two questions make the name.** Which way does it go: up or down? What do its steps do: get bigger, get smaller, or stay the same? “Rate” means the size of the
step, so a cup of tea that cools by 19, then 14, then 10 degrees is *decreasing at a decreasing rate*.

| What they think | What the pages do |
|---|---|
| The highest point is where it changes fastest | *Where is it changing fastest?*: the steepest point is sometimes the lowest one, and sometimes in the middle |
| It is going down, so its rate must be decreasing too | The two halves of the name are asked apart: which way, then what the steps do. A dropped ball goes down, and its steps get bigger |
| 10 km/h more always saves the same time | The same step at two places: 60 minutes, then 4. Inverse variation decreases at a decreasing rate |
| A graph of a trip is a picture of the road | Trips have flat parts, curved parts and parts that come back |

## Where it lives

| File | What it is |
|---|---|
| `tools/rates-quiz/build.py` | Builds the three quizzes, the worksheet's bank and its page source. It runs the first half of `tools/variation-quiz/build.py` (which runs the Non-linear Path family's), so the card, the marking and the moving grid are theirs |
| `tools/rates-quiz/engines.py` | Cuts the stories, the numbers and the board out of `tools/tool-shell/src/how-is-it-changing.html` |
| `tools/rates-quiz/parts/` | `r1` the stories and pictures · `r2` two new kinds of answer · `q_hc`, `q_dc`, `q_rx` the questions · `zr_plans`, `zr_names` the papers and the words. A part that isn't here is read from `tools/variation-quiz/parts/`, so *Mixed* asks that family's own questions |
| `tools/rates-quiz/ws/` | `roc.js` the worksheet's sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/ratios-rates/rates-of-change/` | Built: `how-is-it-changing.html`, `draw-the-change.html`, `mixed.html` + `roc/` |
| `worksheet-creators/stage-5/ratios-rates/rates-of-change.html` | Built: the worksheet creator (MAP `roc`) |

**A change to the tool, to `tools/variation-quiz/`, to `tools/nonlinear-path-quiz/` or to a kit they use means**: `python3 tools/rates-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . rates-of-change`, from the repo root, then `node tools/build-links.mjs --page` for the pages.
`ROC_NOWS=1` skips the worksheet; `ROC_ONLY=hc`, `dc` or `mix` builds one quiz.

Registry ids `rates-how-is-it-changing-quiz`, `rates-draw-the-change-quiz`, `variation-rates-mixed-quiz`; saved names `…-student-quiz`; masteryTopic the same
without `-quiz`. Hooks `window.__ROC__`, `window.__WS__`.

## The quizzes

Ten questions a level; the first check scores. The steps are on the graph at Sweet and Mild, on request at Medium (`model:n/total`), and come only after checking at
Spicy (Jeff, 26 Dec). No typed answer is saved.

- **How Is It Changing?** Which way, and what the steps do; a constant rate with its units; steps in a table; constant or not; name it; what a name means; which graph;
  where is it changing fastest; each part of a trip; the story of a trip in order; the same change more; two parts; which number could come next; the same story the
  other way round; direct against inverse; spot the mistake.
- **Draw the Change.** Plan it, bend it, draw it, plot it from its steps, finish it, two or three parts, containers, trips, the other side of a story, what a graph says,
  what is wrong with a graph.
- **Mixed.** Both outcomes in turn, then questions that need two ideas: which variation, and how it changes; is it true for every variation; find k, then compare two changes.

**Two new kinds of answer** (`parts/r2_answers.js`):

- `ord`: ready-made sentences put in order by tapping them (or with Tab and Enter); each one takes the next letter. No typing for a story, and nothing typed is kept (Jeff, 26 Dec).
- A curve drawn by dragging its ends and its bend. **It is marked on three things only: where it starts, which way it goes, and where it is steepest** (and an end, only
  when the words give one). Any graph with those three things is right.

## The worksheet creator

A rate with units · B constant or not · C name the change · D names, graphs and stories · E where is it changing fastest · F the story of a trip · G draw it from the
words · H a story in parts · I containers · J 10 more · K direct and inverse, side by side · L spot the mistake · M fluency (off) · **N average rates (off) · O other
units (off)**. N and O go beyond NESA's dot points for this outcome. They are never in a student quiz.

## The whole-topic pages

Seven new types in the Revision Generator's `variation-b` bank, so they are in the whole-topic quiz and worksheet too: a constant rate from a table · name the change from
the steps · a trip with a variable speed · where is it changing fastest · the rate of change in direct and inverse variation · does the same step always take off the
same (inverse) · match a description to a graph. Convert rates and the two average-rate types stay extensions: paper only, off until ticked.

**Fixed:** the whole-topic quiz's *Containers filling* asked about “the container shown” and didn't show it. The container is drawn with the words now
(`spec("variation-b", "container-filling")` in `s5.js`).

## Found and fixed in the Direct and Inverse Variation family

- After a question with a gate, the board could keep the picture of the question before it.
- Its results were saved under the topic “algebra”. They are saved under “ratios-rates” from now on; older results keep the old word.

## Checks (26 December 2026)

Quizzes: 3196 questions worked out again, 21 664 checks, 0 faults; 1564 graphs drawn by mouse and by touch, 0 faults; every level played right, wrong, wrong then right and
skipped, 1952 and 976 checks, with two false alarms in the test itself. Worksheet: 63 papers, 2531 questions, no layout faults; 5251 answers checked, 0 faults; the PDF has
the same pages as the preview. Whole-topic types: 11 000 answers worked out again, 0 wrong; `stage5.mjs`, and the whole-topic worksheet test, passed.

**Not perfect:** at 1280 × 720 a few long Spicy cards scroll by about 34 px. Some worksheet sections run out of different questions when one level is ticked with a high
count (B Spicy has 2, D has 2, K Spicy has 1).
