#!/usr/bin/env python3
"""Add the Simplifying Algebraic Fractions quizzes + worksheet block to CLAUDE.md (run from the repo root)."""
p = "CLAUDE.md"
t = open(p, encoding="utf-8").read()
if "SIMPLIFYING ALGEBRAIC FRACTIONS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR" in t:
    print("CLAUDE.md: already there"); raise SystemExit
old = "> **NEW (2026-12-09, latest): SIMPLIFYING ALGEBRAIC FRACTIONS — Stage 5 Path teaching tool (factor tiles)**"
assert t.count(old) == 1, "CLAUDE.md anchor"
BLOCK = """> **NEW (2026-12-09, latest): SIMPLIFYING ALGEBRAIC FRACTIONS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR.** Project doc
> `claude/simplifying-algebraic-fractions-quiz-worksheet.md`. MA5-ALG-P-01 (Path) idea `fractions-pronumerals`, both dot points.
> * **Quizzes** `online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/{simplify,multiply-and-divide,add-and-subtract,mixed}.html` + `safq/quiz.js`,
>   `safq/quiz.css`, BUILT by `python3 tools/simplifying-algebraic-fractions-quiz/build.py` from `quiz-src.js` (+ `base.css` = the Algebraic Fractions
>   quiz's, `quiz-extra.css`, `shell.html`). **build.py cuts the teaching tool's MATHS, STEPS and BOARD sections out of
>   `tools/tool-shell/src/simplifying-algebraic-fractions.html`** and asserts the `HIDE("tip:"…)` / `HIDE("t:"…)` hooks: change the tool's engine → re-run it.
>   Registry `simplifying-algebraic-fractions-{simplify,multiply-divide,add-subtract,mixed}-quiz` → tool `simplifying-algebraic-fractions-<page>-student-quiz`,
>   masteryTopic `simplifying-algebraic-fractions-<page>`. One engine, `window.SAFQ.scope` = simp | md | as | mix (Mixed = 3 + 3 + 4 at the chosen level).
>   * **The factor tiles** (the tool's board for THIS question) **beside the question at Sweet and Mild, on request at Medium and Spicy** (recorded as
>     `model:n/total`). Before checking they stop short of the answer (simplify and × ÷: the factors; + −: the common denominator); after checking the
>     whole story unlocks. Mistake, which-is-equal and true-for-every-value items show the full tiles (stop "last"); index, back and three-fraction items have none.
>   * Answers typed as a fraction (top and bottom inputs; an empty bottom = 1). Free nudges: index form (x·x), uncollected like terms, a negative bottom,
>     not simplest. Every usual slip has its own message (`slipsOfQ`); a wrong value is never accepted (`fEq` cross-multiplies).
>   * Kinds (`types[]` object shape): sf-simplify, sf-multiply, sf-add, sf-index (missing index), sf-hcf, sf-lcd (LCD and renaming), sf-working
>     (missing values in a worked solution: one box a line, never the answer line), sf-value (check with numbers; where it has no value), sf-context,
>     sf-back (missing top, bottom or fraction), sf-mistake (which is equal / what went wrong / a factor divided out of a sum), sf-extra (negative indices,
>     three fractions). Test hook `window.__SAFQ__`.
> * **Worksheet** `worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html` on the worksheet frame: `tools/worksheet-frame/src/simplifying-algebraic-fractions.html`
>   + `src/_saf_core.js` (MAP `'simplifying-algebraic-fractions'`, core `saf`). **The core is ASSEMBLED**: the tool's MATHS section verbatim, five helpers from its
>   steps (listAnd, ordKeys, lettersOf, lettersTxt, negIdxH), the quizzes' algebra + worked solution + slips verbatim (`quiz-src.js` from ALGEBRA FOR THE QUIZ
>   to the end of `slipsOfQ`), then the worksheet's own bank. Keep the copies in step. Settings: levels, **The operations** (Simplify / Multiply and divide /
>   Add and subtract; one stays on; mixed sections deal the ticked ones in turn), pronumerals (x at Sweet then others / only x and y), **answer space** for
>   B, D, F (faded: Sweet and Mild print rows to fill (the factors written as a fraction, then the answer as boxes; dividing: turn it over; adding: rename
>   over the LCD, then add the tops), Medium and Spicy lines · rows every level · lines · answer only), **the factor tiles** (faded: printed Sweet/Mild,
>   bottoms to write Medium, every tile Spicy · always printed). Sections A factor tiles (SVG in mm, the tool's colours; key joins and strikes every
>   pair) · B simplify · C the index law as pairs (raised index boxes `.pwB`; Spicy: the box in the question) · D multiply and divide · E the common
>   denominator (the tool's tray: each bottom's tiles in their columns, the LCD row to fill, then rename) · F add and subtract · G fill the working ·
>   H true for every value (table + where it has no value; Spicy: a wrong answer that agrees at one value) · I work backwards · J worded questions ·
>   K spot the mistake · L negative indices and three fractions (off) · M fluency (off). Long key chains shrink to fit (`fitAll`). Every key chain and
>   filled box line is an `.eqn`. Test hook `window.__WS__`.
> * Fixed in the quiz the same day: "work backwards" with − said the missing fraction was target + first; it is first − target (why text and slip message).
> * Tool fixes the same day (in Jeff's commit): the index after an italic letter is spaced (.sp margin; SVG tspan dx), and Test it with numbers
>   stays on the board card (`placeTest()`). The tool's Tools menu now opens with the Worksheet Creator and the four quizzes.
> * Verified (Playwright): quizzes 4,800 generated items (answers re-derived, slips refused with a message) and 1,035 play checks at 1366×768,
>   1024×768 and 390; worksheet 49,920 generator calls (every section × level × operation set × letters) with no failure, 112 configurations
>   (levels × operations × answer space × tiles × spacing × colour × letters): nothing past a page or card, key mirrors the paper, no answers on
>   student pages, 7,340 key equations (20,900+ sides) read back off the page as algebra and true, every "mistake" really wrong; PDF pages = preview; 390 wide.
>
"""
t = t.replace(old, BLOCK + old.replace("(2026-12-09, latest)", "(2026-12-09)"))
open(p, "w", encoding="utf-8").write(t)
print("CLAUDE.md: block added")
