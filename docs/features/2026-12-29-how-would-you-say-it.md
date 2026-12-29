# How Would You Say It? Words, Expressions and Patterns (2026-12-29)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01 `expressions-substitution`). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/how-would-you-say-it-design.md`

**The idea: the words say what happened to the number, and in what order. Try a number first, write what you did, then swap the number for n.**

- Page `interactive-tools/stage-4/algebra/how-would-you-say-it/`. Source `tools/tool-shell/src/how-would-you-say-it.html` (edit it, then `python3 build.py src/how-would-you-say-it.html ../../interactive-tools/stage-4/algebra/how-would-you-say-it/index.html` from `tools/tool-shell/`).
- Store `mmt.howSayIt.v1` (settings only), test hook `window.__HWS__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/words.js`: reads a sentence such as "5 less than double n" into every meaning it can have, works it out, writes it short or in full, says an expression back in every clear way, and draws the five pictures.
- Second in the "Algebraic techniques" series in `resources/toolMenus.js`.
- No quiz or worksheet of its own until Phase 6.

## The four tabs
1. **Build what you hear.** "5 less than n" with 20 is 15. How do you write what you did? Then swap the 20 for n. A line runs from every word to its place in the maths, so the class sees the 5 and the n change places. A strip under it shows the expression, and n slides. Stories at Spicy: what does the letter stand for, and what does each part of the expression tell you?
2. **Which comes first?** Add 2 then multiply by 3, or multiply by 3 then add 2. The same number, the same steps, two answers, and the strips show why: in one of them the 2 is multiplied as well. So brackets, and the long bar, say what is kept together. At Spicy, "Double n plus 4" is heard in two ways, and both students are right; and think-of-a-number tricks, with why they always work.
3. **Say it back.** Four sentences: three say the same and one doesn't. At Spicy, one of the four can be read in two ways, and the class mends it; or three stories, and one of them fits the expression.
4. **Make a pattern.** Put 1, 2, 3 into 3n + 2. How much does it go up by, and why? What is the 10th number, without writing them all? Does 50 ever come up? At Spicy, 2n, n + 2 and n² side by side: the same at 2, and nowhere else. **Only from an expression to its numbers** (Jeff, 29 Dec): from a pattern to its rule belongs to the linear series.

Explore with challenges, and Your own, on every tab. On the first tab a class types a sentence: one that can be read in two ways goes to the second tab with both meanings, and one that can't be read gets a sentence that says why. Nothing typed is saved.

| | How you know | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|---|
| Sweet | see it with a number | one step | + and × | + and × | n + 4, 3n |
| Mild | call it, then test it | turned round: less than, take away from, divide by | − and × | turned round | 3n + 2 |
| Medium | say why first | two steps | ÷ and the long bar | two steps | 4n − 1, 20 − 2n |
| Spicy | explain or mend one | stories | two meanings; tricks | not clear; which story? | 2n, n + 2, n² |

**Settings:** Level; The extra questions (on); **Students and teachers (Spicy), off at first**: "There are 4 students for each teacher", s = 4t or 4s = t?; Tempting mistakes (off).

## Also changed
- `tools/relate/letters.js`: a strip doesn't name a piece that is covered by what is taken away, and a number is written on it in place of the letter when the strip shows numbers. **What Can n Be?** was built again with it.
- `tools/relate/stage.js`: when a new question's first picture is empty, the last question's picture is cleared. Only this tool had such a question, so no other tool was built again.

## Checked
Every sentence read again by a second reader written for the test, and every value, choice, reason and verdict worked out again for more than 4,000 questions; eight mistakes planted, all found; every word printed and read; all steps at nine screen sizes, with the largest text and with the calculator open; more than 6,000 random presses in Explore; every challenge can be met; the knobs dragged with a mouse and with touch; good and odd entries typed into all four Your own boxes. Not tried on a real iPad or with a class.
