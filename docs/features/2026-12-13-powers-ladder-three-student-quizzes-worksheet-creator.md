# THE POWERS LADDER — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Dated 2026-12-13. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/powers-ladder-quiz-worksheet.md` (this family) and `claude/powers-ladder-design.md` (the tool).
> The tool's notes: `2026-12-13-powers-ladder-between-the-rungs-fractional-indices.md` and the earlier Powers Ladder notes.

Indices series, tool 2: **MA5-IND-C-01** (index form, the zero index, negative indices; content statements
`negative-numerical`, `variables-zero`) and Path **MA5-IND-P-02** (fractional indices, `fractional-indices`). One
picture runs through the tool, the quizzes and the paper: **a ladder whose rungs are the powers of one base**. Up a rung
is × the base, down a rung is ÷ it, the ground rung is 1, the rungs below the ground are the negative indices; lined up
by value, one number sits on several ladders; cut each rung into n equal small steps and the index counts small steps.
The tool's Letters tab (MA5-IND-P-01, negative indices with a pronumeral) is left to the Index Laws family's Negative
Indices quiz and worksheet.

## Quizzes
`online-quizzes/stage-5/number/powers-ladder/{index-form,fractional-indices,mixed}.html` + `plq/quiz.js` +
`plq/quiz.css`, **built by `python3 tools/powers-ladder-quiz/build.py`** from `tools/powers-ladder-quiz/parts/q1…q7`
(+ `base.css` = the Surds quiz's, `quiz-extra.css`, `shell.html`).
* build.py cuts the TOOL's MATHS (to STATE), THE LAWS … THE WORKING (the steps) and THE BOARD … TRY NUMBERS out of
  `tools/tool-shell/src/powers-ladder.html` and asserts the `HIDE("tip:"` / `HIDE("t:"` hooks and every function the
  quiz calls. **Change the tool's engine → re-run build.py** (then `node tools/build-pwa.mjs`). It keeps an existing
  generated `mmt-links:quiz` menu when it rewrites a page.
* `window.PLQ.scope` = form | frac | mix. Registry `powers-ladder-<slug>-quiz` → tool `powers-ladder-<slug>-student-quiz`,
  masteryTopic `powers-ladder-<slug>`.
* **Exact values** (`parts/q2_values.js`): BigInt rationals and prime-power maps, so 4^(3/2) and 2³ are the same value
  and nothing is compared as a decimal (a recurring decimal is accepted only where the question allows it).
* **The model:** the tool's board for THIS question — tab 1 the ladder (value, the ground, a number as a power, two
  ways, up and down), tab 2 many ladders (one number on several, changing the base), tab 4 between the rungs (a root,
  m over n, below the ground, surd form). Beside the question at Sweet and Mild, on request at Medium (gate, recorded
  `model:n/total`), **none at Spicy**. It stops at `it.stop` until the question is settled; where the stop step would
  still show the answer, a mask (`maskF`) hides it: the rungs above the target on the climb (`maskUp`), the second
  ladder below the ground (`maskDown`), or the value on the answer rung (`maskVal`, "?"). A wrong first answer plays it
  to the end. Compare questions have no model (the ladders would show both values).
* **Answers:** whole numbers, a fraction (top and bottom; a decimal where asked), an index (one box, raised), a
  fractional index (two raised boxes), a root with its small number, or a power typed in a **maths box** (`^` goes up
  into the index, `/` makes it a fraction, `-` at the start, → comes back down). Free nudges: right value in the wrong
  form (not in lowest terms, the − on the bottom, a fraction where a decimal was asked, the wrong base for "as a power
  of 4", a positive index where it must be negative). Named slips (3⁻² = −9, 9^½ = 4.5, adding the indices when
  changing the base, …). Only the first check scores; Next on an unanswered question = wrong. Kinds `types[]` `pl-*`
  (zero, neg, pow, many, change, move, cmp, back, ctx, mis, root, mn, fneg, form, near, two, fback, fmis) + `level:`,
  `scope:`, `model:`. No typed answer is saved. Test hook `window.__PLQ__`.
* **The ladder (10 a page, `PLANS`):** Index form — Sweet 4⁰, 5⁻¹, 1/5 and 0.01 as powers, 64 as a power of 4, 9² as a
  power of 3, up and down, which is bigger, a mistake · Mild 10⁻³ as a decimal, 1/32 as a power, two ways, compare,
  work backwards · Medium c × b⁰, harder values, mixed moves · Spicy two different negative powers of 1/256, a change of
  base across ladders, different bases in one move, contexts (paper halved, a photo shrunk, game rounds). Fractional —
  Sweet what b^½ means, roots, m over n, surd ↔ index form · Mild below the ground, two ways, find the index · Medium
  625^¾, between two whole numbers · Spicy typed powers (√32 as a power of 2), combos, compare, mistakes. Mixed = the
  plan in `MIXP`.

## Worksheet
`worksheet-creators/stage-5/number/powers-ladder.html` on the worksheet frame: `tools/worksheet-frame/src/powers-ladder.html`
+ `src/_pl_core.js` (MAP `'powers-ladder'`, core `pl`; rebuild with `python3 rebuild.py ../.. powers-ladder` from
`tools/worksheet-frame`). The core is the worksheet's own bank: exact values p/q, the maths on paper (an index fraction is
a small stacked fraction, never a mixed number; answer boxes for an index are raised by position, so a flex row never
drops the base), **the ladders drawn in SVG in mm** (`ladderSVG`: rungs, rails, the ground rung green, the soil below,
labels with raised or stacked indices, value pills or boxes to write in, a × brace; `sub` cuts each rung into small
steps; `twoLadderSVG`: two ladders lined up by value) and one maker per section. No foreignObject.
* Work switches Index form / Fractional indices (one stays on); ladders and boxes faded by level (printed at Sweet and
  Mild, lines at Medium and Spicy) / always / lines. Section A is always a ladder: the ladder is the question.
* Sections: A fill in the ladder (Sweet the values above the ground given; Mild a missing index or two, base 10 below
  the ground as decimals; Medium only the top two values; Spicy the ladder of an unknown a from a² and a³) · B the zero
  index and negative indices (1 over b^□ = 1 over □ at Sweet and Mild; c × b⁻ⁿ at Medium; (2/3)⁻² at Spicy) · C write as
  a power (Spicy: two bases) · D one number, many ladders (two ladders printed at Sweet and Mild; Spicy across ladders,
  16³ = 8⁴) · E up and down the ladder (Medium: then its value; Spicy: 9² × 3⁻³) · F which is bigger (pairs, then order
  four) · G a root as an index (the rung cut into n small steps, × ? on the first) · H m over n ((ⁿ√b)^m with boxes;
  below the ground from Medium) · I surd form and index form (both ways; √32 as a power of 2; 1/∛4) · J between two whole
  numbers · K work backwards (2ˣ = 1/32, 9ˣ = 27, 8ˣ = 1/4) · L spot the mistake (from the work ticked) · M in context
  (paper halved, a photo shrunk to a tenth, bacteria after half an hour) · N fluency (off). Worked example follows the
  first part ticked (the ladder of 2 down to 2⁻², or 8^⅓ and 8^⅔ on the ladder of 8). URL
  `?levels=&work=form,frac&types=&key=1`. Test hook `window.__WS__`.

## Also fixed
* **The hint strip's reserved height now includes the lock line.** "Check your answer to see the rest." is added to the
  step text at the model's stop step, but the strip's minimum height was measured without it, so on a 768-high screen a
  two-line hint could push the page 7–16 px past the window at Sweet and Mild. Fixed in the quiz sources of Index Laws,
  Real Numbers, Surds, Simplifying Algebraic Fractions and the Powers Ladder (`fitHint`), and those quizzes rebuilt.
* The tool's tab-4 climb said "One small steps"; now "One small step".

## Listings
toolLinks MA5-IND-C-01: the worksheet, Index Form and Mixed after the tool row; MA5-IND-P-02: the worksheet
(`?work=frac`), Fractional Indices and Mixed after the Between the rungs row. toolFamilies: the tool and its `?tab=4`
row, so its Practise menu is its own family (the Index Laws / Indices C stand-ins removed from toolMenus). MMT_MENU_TEXT
words for the five pages. Registry entries (stage 5, topics number); the `?v=` chain bumped registry → resultUtils →
quizInsights → analytics / reports → day-book cloud.js → plan.js (65 pages). Homepage worksheet + three quiz mini cards.

## Verified
Quizzes: papers generated and checked per scope × level (2,400 items structurally; 3,000 with every printed equation
re-evaluated with an independent number check; 1,980 fields marked: canonical accepted, wrong refused, non-lowest
nudged, decimals and fractions where allowed, every slip with its own message); a model leak check (every step up to
the stop at two progress values: no answer on a visible pill, no answer box, no answer in the hint); every page × level
played through the UI with real keystrokes (maths box included) to 10/10, and with a wrong first answer on every other
question (5/10, the model at its end at Sweet to Medium); payload whitelisted; no page scroll at 1366×768, 1280×720,
1024×768 and 1920×1080, none sideways at 390. Worksheet: 2,880–4,320 questions per section re-derived numerically
(ladder values, b⁻ⁿ, changes of base, moves, roots, m over n, between, find x, contexts), 58 layouts (every level set ×
spacing × scaffold, each part alone, black and white) with nothing past a page or wider than its card, key mirrors the
paper, no answers on student pages, PDF pages = preview, 390 wide with no sideways scroll.
