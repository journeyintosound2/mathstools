# What Can n Be? Pronumerals and Notation (2026-12-29)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01 `pronumerals`). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/what-can-n-be-design.md`

**One idea, for the whole series: a letter stands for a number. So whatever is true for every number is true for the letter.**

- Page `interactive-tools/stage-4/algebra/what-can-n-be/`. Source `tools/tool-shell/src/what-can-n-be.html` (edit it, then `python3 build.py src/what-can-n-be.html ../../interactive-tools/stage-4/algebra/what-can-n-be/index.html` from `tools/tool-shell/`).
- Store `mmt.whatCanNBe.v1` (settings only), test hook `window.__WCN__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/letters.js`: expressions written on the page and on the board, worked out, and checked when typed; strips on a number line with a knob to slide; rows of a letter; an expression that gets shorter; terms on cards.
- The series "Collecting like terms" in `resources/toolMenus.js` is now **"Algebraic techniques"**: this tool, Number Groups, Bubbles. Later phases join it.
- No quiz or worksheet of its own until Phase 6.

## The four tabs
1. **One, some or any?** Slide n along a line, with n + 3 as a bar over it. n + 3 = 8 is true once. n + 3 on its own is a different number each time, so n is a variable. n + n = 6 against a + b = 6. From Mild: always, sometimes or never? A ✓ or ✗ stays under every number tried, and then the class needs a **reason**, because the numbers on the line aren't every number. At Medium: does a = b ever happen? At Spicy: finish an equation so that it is always, never or once true.
2. **A number, not a thing.** Pies cost p dollars each, so 3p is what 3 pies cost and p is a price. Price tags change; the number of pies doesn't. c cars have 4c wheels. 3 m is a length and 3m is 3 × m. "4a + 3b means 4 apples and 3 bananas": what went wrong?
3. **Write it short.** Say it in full, then watch it shrink: every sign has a place to go. Rows of n show 3 × n and n × n; a bar of n is cut for n ÷ 4. Why the number goes first; why 3n is 15 and not 35 when n is 5; why 1n is written n. Two expressions tested side by side: 2n and n² match only at 0 and 2.
4. **Name the parts.** Terms on cards, each with the sign in front of it, so the cards can change places and the expression is worth the same. Coefficient and constant, with the 1 that isn't written (−x has a coefficient of −1).

Explore with challenges, and Your own, on every tab. Typed expressions are read in a box; anything it can't use gets a sentence that says why. **Tempting mistakes** are off to start with. Nothing typed is saved.

| | How you know | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|---|
| Sweet | see it, with numbers beside it | one operation | one price | 3 × n; 3n, 2n, n | two terms |
| Mild | test it with a number | always, sometimes, never | two prices; how many | n ÷ 4, n × n | three terms and their signs |
| Medium | say why first | brackets; two letters | n pies at p dollars; units | brackets, the bar, 2n² | hidden 1 and −1 |
| Spicy | make one, or explain one | finish the equation | change; make up a story | which one is different? write it in full | three clues, one expression |

## With it: the Revision Generator's Algebraic Techniques bank
- Factorise answers never print 6(1a + 6) now, and always take out the **highest** common factor (some negative and three-term answers took out a smaller one).
- Algebraic fractions never print 1x/4, always have something to simplify, and say "divide the top and the bottom".
- Expand and simplify answers no longer start with a + sign.
- Small types have more in them: 12 sentence patterns for words to expressions (was 5 sentences), 14 stories (6), 13 true or false (5), 9 mistakes to spot (4), 9 perimeters (2), 15 kinds of introduction question.
- The new sentences have Arabic and Farsi drafted by Claude. **They need a speaker to check them.**
- New lasting test: `node assessment/exam-builder/tools/stage4-algebra.mjs`.
- Collecting Like Terms – Bubbles has its own name in the browser tab (it said Number Groups).

## Checked
Every sum, value, verdict and choice worked out again another way for thousands of questions; 10 mistakes planted in the tool, all found; every word printed and read; all steps at nine screen sizes, with the largest text, and with the calculator open; random presses in Explore; every challenge can be met; the knobs dragged with a mouse and with touch; the bank's 31,500 questions of 21 types. Not tried on a real iPad or with a class.
