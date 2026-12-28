# What Is the Little Number Doing? Index Notation and Powers (2026-12-28)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Indices series** (MA4-IND-C-01 `prime-factors`, the index notation part). Plan: project doc `claude/indices-stage-4-plan.md`. Design: `claude/what-is-the-little-number-doing-design.md`

**One idea: the little number counts how many of the large number are multiplied. It isn't multiplied by the large number, and it belongs only to what it sits on.**

- Page `interactive-tools/stage-4/number/what-is-the-little-number-doing/`. Source `tools/tool-shell/src/what-is-the-little-number-doing.html` (edit it, then `python3 build.py src/what-is-the-little-number-doing.html ../../interactive-tools/stage-4/number/what-is-the-little-number-doing/index.html` from `tools/tool-shell/`).
- Page to print: `fold-it.html` in the same folder, edited directly. It must stay **two** A4 pages (a page for students, a page for the teacher).
- Store `mmt.littleNumber.v1`, test hook `window.__LND__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/powers.js`: rings that grow, rows, squares and cubes of small cubes, place value blocks, tile squares, and the powers in colour (base purple, index orange).
- No quiz or worksheet of its own until Phase 4.

## Jeff's decisions (28 Dec)
- 2³ is shown as **rings of dots that grow** (make 2 of everything, again and again), beside 2 × 3 as a row that is added to. The row, square and cube come on the next tab.
- **Letters come out** of the Stage 4 bank and whole-topic pages. **HCF and LCM stay, but unticked to start with.**
- Square roots are estimated later in the series on a **times table chart background** (Phase 3, not built).

## The four tabs
1. **Grow it.** 2, then 2 of that, then 2 of that. What does the little 3 count? How is 2 × 3 different? Which is bigger, 2⁵ or 5²? One set of 64 dots as 2⁶, 4³ and 8². Find the missing base or index.
2. **Row, square, cube.** Press + to stack rows until the front is a square, then squares until it is a cube: why we say "squared" and "cubed". 5³ from 5². The xʸ key on the MMT-100AU, after working it out. 3⁴, 3⁵ and 3⁶ as a row, a square and a cube of cubes.
3. **Powers of 10.** Why there is one more zero each time (place value, not a rule about zeros). One million as 10⁶. 3 × 10⁴. 5627 written with powers of 10. 20³ as 2³ × 10³.
4. **What does it belong to?** 2 × 3² is two squares; (2 × 3)² is one large one. 5 + 3², 17 − 4², 5 + 2 × 3². At Spicy the class puts one pair of brackets in, to make three different numbers.

Explore with challenges and Your own on every tab. **Tempting mistakes** are off to start with. Nothing typed is saved.

## The question bank and the whole-topic pages
- **Revision Generator** (`assessment/exam-builder/question-banks/indices/`): 21 types, all with number bases. **Spot the error could show a line that was right** (2² × 2² = 2⁴ was marked as the mistake "multiplied the indices"): it can't now, every choice is worth something different, and all three laws come up. More numbers for roots, prime factors, the zero index and order of operations. "Multiplied by itself 3 times" is now "three 2s multiplied together".
- **Whole-topic quiz** (`online-quizzes/stage-4/topic-quiz/banks/indices.js`): numbers only. The ids `e-alg-multiply`, `e-alg-divide` and `e-zero-alg` stay, so tasks already set still open; they now ask about two different bases, using the laws to evaluate, and what the index 0 belongs to. `e-hcf-lcm` is only there if a task link asks for it.
- **Whole-topic worksheet**: the same bank; HCF and LCM is a type of its own that starts unticked.
- New test `node assessment/exam-builder/tools/stage4-indices.mjs`.

## Checked
Every sum, choice and reason worked out again another way (0 wrong); all steps at eight screen sizes with no overlaps or cut-off labels; 840 random moves in Explore; every Your own box; Fold It printed to a PDF. Not tried on a real iPad, on paper or with a class.
