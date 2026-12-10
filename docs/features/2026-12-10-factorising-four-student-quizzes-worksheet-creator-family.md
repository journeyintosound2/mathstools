# FACTORISING — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, latest): FACTORISING — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
Project doc `claude/factorising-quiz-worksheet.md`. Listings: registry `factorising-{common-factor,monic,non-monic,mixed}-quiz`
(achievementToolName `factorising-<slug>-student-quiz`, masteryTopic `factorising-<slug>`, the registry `?v=` chain bumped through
resultUtils → quizInsights → analytics / reports → day-book cloud.js → plan.js); toolLinks rows under MA5-ALG-P-01 (worksheet, Common
Factor, Monic, Mixed), MA5-ALG-P-02 `special-products` (Non-monic, worksheet, Mixed) and **MA4-ALG-C-01 `factorise`** (the tool at
`?tab=1`, the Common Factor quiz and the worksheet, each saying "for Stage 4, Sweet and Mild"); toolFamilies entries for the tool and
its `?tab=1` / `?tab=3` rows; homepage worksheet + four quiz mini cards; the tool's Tools menu opens with all five.
* **Quizzes** `online-quizzes/stage-5/algebra/factorising/{common-factor,monic,non-monic,mixed}.html` + `fq/quiz.js` + `fq/quiz.css`,
  **built by `python3 tools/factorising-quiz/build.py`** from `tools/factorising-quiz/quiz-src.js` (+ `base.css`, `quiz-extra.css`,
  `shell.html`): build.py cuts the TOOL's maths, steps, algebra tiles and board out of `tools/tool-shell/src/factorising.html` by section
  comments and asserts the hooks (`HIDE("tip:"`, `HIDE("t:"`, `HIDE("lock:"`: the tool's lock message, so its Check never says the
  sides before marking). **Change the tool's engine → re-run build.py.** One question + one answer per card; the panel is the
  tool's board for THIS question: algebra tiles taken from the panel and built (quadratics), factor tiles (a common factor), the
  pairs or the grid when the tiles would be too many (`toolQ`, `TILE_CAP` A ≤ 6, |B| ≤ 16, |C| ≤ 24). Sweet and Mild: beside the
  question; Medium and Spicy: "Show the model" gate, use recorded (`model:n/total`). The model stops short of the sides (`limitStep`)
  until the question is settled; a wrong first answer plays it to the end. Questions it can't draw (two letters, grouping, quartics,
  A > 8, the perfect-square box) have no model.
  Ladder per page (10 questions): Sweet everything positive (the HCF, pairs that multiply and add, read the area model's sides, true
  for every value at x = 10, one side given, fill the working) · Mild negatives inside, perfect squares, 4x² − 9 · Medium a negative or
  a number taken out first, bigger numbers, does it factorise, work backwards · Spicy factorise fully, two pronumerals, grouping,
  quartics, the perfect-square box, "find a b so it factorises". Answers: a frame of boxes at Sweet and Mild (brackets printed, ±
  buttons at Mild; non-monic Sweet prints the x terms), typed from Medium (any order; equal but not a product or NOT FULLY factorised
  is a free nudge, `notFully`); a wrong answer is expanded back (`explainWrong`: "Expand yours: … It should come to …", the
  ends/middle analysis, "divide EVERY term by …"). Spot the mistake uses `wrongProducts` (a wrong product is a different area; only
  "not fully factorised" is the same area). types[] object shape `fq-*` (factorise, hcf, pairs, model, working, value, mistake,
  none, side, back, extra) + `level:`, `scope:`, `model:`. Hook `window.__FQ__`.
* **Worksheet** `worksheet-creators/stage-5/algebra/factorising.html`, on the worksheet frame: `tools/worksheet-frame/src/factorising.html`
  + `src/_fac_core.js` (MAP `'factorising'`, core `fac`). **`_fac_core.js` is GENERATED**: its middle is the quiz's algebra, templates,
  `workOf`/`solHTML`, `wrongProducts`, `slipWords`, `sideOf`, `noneQ`, copied verbatim (keep in step); the worksheet's own part is at
  the end (ladders `LAD`, `SPL`, `HCF_L`, `DOES_L`, `XL`, the grid `gridSVG`, `frameHTML`, `pairLineHTML`, `extraWork`, the makers).
  Kinds: Common factor / Monic / Non-monic switches (a cf-only Sweet/Mild paper is coded MA4-ALG-C-01). Sections: A read the area
  model (pieces all → the two corners at Medium → none at Spicy) · B the HCF (factor rows at Sweet/Mild) · C common factor · D monic ·
  E non-monic · F special products (circle the pattern at Sweet/Mild) · G fill the working · H true for every value (Spicy: a wrong
  factorisation checked at the one value where it works) · I work backwards (Spicy: every b that makes x² + bx + c factorise) ·
  J spot the mistake · K in context (an area with one side given at Sweet/Mild, the perimeter, the sides at x = v; Spicy the smallest
  whole x) · L does it factorise (off) · M grouping, two pronumerals, powers (off) · N fluency (off). Answer space in C–F faded:
  Sweet the area model with the corners printed and "Multiply to …, add to …: □ and □", Mild the frame, then lines. A long paper
  that uses up the x-numbers at Sweet switches letter (`specFor`).
* Verified: quizzes 4 pages × 4 levels played right (10/10) and wrong, 1,920 papers generated with no throw or undefined, every
  Sweet/Mild item has a model, the model at its limit never shows a factor of the answer, payload, 1366/1024/390. Worksheet:
  3,682 key chains re-evaluated at three values, 3,276 questions checked (answer expands to the area and is fully factorised, no
  repeats, slips, sides, Sweet all positive), 90 layouts (3 spacings × 5 answer spaces × 5 level sets) with nothing past a page or
  card, no answers on student pages, key mirrors the paper, PDF pages = preview, 390 with no sideways scroll.
