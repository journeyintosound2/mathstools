# Does the Order Matter? Laws, Multiplying and Dividing (2026-12-29)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01 `laws-properties`). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/does-the-order-matter-design.md`

**The idea: what is added can be swapped and grouped, and so can what is multiplied. That is why the numbers go together and the letters go together.**

- Page `interactive-tools/stage-4/algebra/does-the-order-matter/`. Source `tools/tool-shell/src/does-the-order-matter.html` (edit it, then `python3 build.py src/does-the-order-matter.html ../../interactive-tools/stage-4/algebra/does-the-order-matter/index.html` from `tools/tool-shell/`).
- Store `mmt.orderMatter.v1` (settings only), test hook `window.__DOM__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/terms.js`: reads, multiplies, divides and joins terms, and draws seven pictures.
- Third in the "Algebraic techniques" series in `resources/toolMenus.js`.
- No quiz or worksheet of its own until Phase 6.

## The five tabs
1. **Swap them.** 3 rows of 5, turned: 5 rows of 3, and the same squares. Then the ones that fail: the class slides two numbers and finds its own pair for a − b and b − a (Jeff, 29 Dec: from Sweet). One pair is enough. The pairs it found stay on the board. Which expressions are always the same, and which only match once? 8 − 3x with the 3x first: the minus sign goes with it. Three the same and one different.
2. **Group them.** A box of cubes cut into slices one way, then the other. 25 × 7 × 4 the easy way. 2 × 3x as rows of blocks. 20 − 8 − 5 grouped in two ways, and why only one of them is meant.
3. **Multiply.** 3a by 2b as a rectangle: small squares first, then tiles of ab. 3a × 2a beside 3a + 2a. Three terms at once, with one minus sign at times. 3a × ☐ = 12ab.
4. **Divide.** 12x ÷ 4 shares the blocks; 12x ÷ 4x asks how many fit, so there is no x in the answer, and sliding x shows it. 12xy over 8x: a 4 over a 4 is 1, and an x over an x is 1. Find the slip in 6x ÷ 2x = 3x. **One or two pairs only** (Jeff, 29 Dec): a³ ÷ a is left to Stage 5.
5. **All together.** 4 × 5 + 3 × 5 is 7 fives, and then any number. 10x − 6x ÷ 2: each × and ÷ makes one term, and then + and − join the terms. Going from left to right is shown beside it.

Explore with challenges, and Your own, on every tab. Nothing typed is saved.

| | How you know | Tab 1 | Tab 2 | Tab 3 | Tab 4 | Tab 5 |
|---|---|---|---|---|---|---|
| Sweet | see it with numbers | turn it; find one that fails | a box cut two ways | 3a × 2b | 12x ÷ 4 | 4 × 5 + 3 × 5 |
| Mild | call it, then test it | always the same? | an easier order | 3a × 2a and 3a + 2a | 12x ÷ 4x | 10 × 4 − 6 × 4 ÷ 2 |
| Medium | say why first | 8 − 3x with the 3x first | 2 × 3x | 2a × 3b × 4 | 12xy ÷ 8x | 10x − 6x ÷ 2 |
| Spicy | explain or mend one | one of four is different | where grouping matters | what is missing? | find the slip | two letters; do they join? |

Mixed operations with letters start at Medium, and the answers have whole numbers until Spicy (Jeff, 29 Dec). Mild has the same questions with numbers only.

**Settings:** Level; The extra questions (on); Tempting mistakes (off): "you can swap it, because 6 − 6 is the same both ways", 3a × 2b = 5ab, 12x ÷ 4x = 3x.

## Also changed
- `tools/relate/letters.js`: **6x ÷ 2x was worked out from left to right**, as 6 × 5 ÷ 2 × 5 = 75. What is written side by side after a ÷ is one number, so it is now 6 × 5 ÷ (2 × 5) = 3, and the brackets are shown. No question of its own in What Can n Be? or How Would You Say It? had one, but a teacher could type one there (12 ÷ 2n). Both were built again. When two letters stand on the same number, the lower one can now be read.

## Checked
Every answer, choice, reason, picture label and line of working worked out again by a separate reader for more than 2,000 questions; eleven mistakes planted, all found; every word printed and read; all steps at nine screen sizes, with the largest text and with the calculator open; every state that the Explore buttons can reach (more than 7,000), so every challenge can be met; the knobs dragged with a mouse and with touch; good and odd entries typed into all five Your own boxes. Not tried on a real iPad or with a class.
