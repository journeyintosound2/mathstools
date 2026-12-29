# What Goes Into Every Term? Factorising (2026-12-29)

Stage 4 teaching tool, Phase 5 of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01 `factorise`). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/what-goes-into-every-term-design.md`

**The idea: factorising is finding what goes into every term, and writing it once, in front. Taking it out leaves something in every term, and when the whole term comes out, that is 1.**

- Page `interactive-tools/stage-4/algebra/what-goes-into-every-term/`. Source `tools/tool-shell/src/what-goes-into-every-term.html` (edit it, then `python3 build.py src/what-goes-into-every-term.html ../../interactive-tools/stage-4/algebra/what-goes-into-every-term/index.html` from `tools/tool-shell/`).
- Store `mmt.whatGoesIn.v1` (settings only), test hook `window.__WGI__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/takeout.js`: the tiles of a term, the highest common factor, what is left, is it finished; and the pictures `tlS` (tiles), `pkS` (a pile dealt into rows) and `lsS` (factor pairs).
- Seventh in the "Algebraic techniques" series in `resources/toolMenus.js`, after Groups of What?
- No quiz or worksheet of its own until Phase 6.

## The four tabs
1. **Made of.** 12x is 2 × 2 × 3 × x. Take some tiles out and they are a factor; the other tiles are what is left. 8x needs three 2s and 12x has only two, so the missing tile is drawn dashed. How many factors has 6x? Is 8a a factor of 12ab, is b²? What do 4a and 6b both go into?
2. **Equal rows.** 69 is 6 tens and 9 ones, dealt into 3 rows. The ten becomes x: 3 rows of 2x + 3, and the word factorising. **At Mild the class deals 12x + 18 into rows itself, with − and +, sees what is left over, and finds the most rows that work before anyone says highest common factor** (Jeff, 29 Dec). 20x − 12 at Medium, 6x + 9y + 3 at Spicy.
3. **A letter too.** 4 × 4 + 5 × 4, then x² + 5x: two rectangles that share the side x. Then the shared tiles in 6x² + 9x line up at the front and are written once, in front of the brackets. When the whole term comes out, 1 is left, not 0. 4ab + 6a + 2ac at Spicy.
4. **Finished?** Expand to check. 2(6x + 9) is right, but not finished: each of the 2 rows can be cut into 3 more. Which of three answers is finished? Find the slip in 6x + 3 = 3(2x).

Explore on every tab with challenges. On the first tab the tiles can be tapped on the board. **Your own** is one box that opens the tab that fits: a term (12ab), an expression (6x² + 9x), or an answer to check (12x + 18 = 2(6x + 9), or 6x + 3 = 3(2x)). Nothing typed is saved.

| | How you know | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|---|
| Sweet | see it with numbers | what is 12x made of? | 69 in 3 rows, then 6x + 9 | 4 × 4 + 5 × 4, then x² + 5x | expand 3(2x + 5): is it right? |
| Mild | call it, then test it | every factor of 6x | 12x + 18: the class chooses the rows | 4ab + 6a: which one is the same? | 2(6x + 9): is it finished? |
| Medium | say why first | is 4a, 8a or b² a factor of 12ab? | 20x − 12 | 6x² + 9x: is 3 all you can take out? | which of three is finished? |
| Spicy | explain or mend one | one term that 4a and 6b both go into | 6x + 9y + 3 | 4ab + 6a + 2ac | find the slip, and put it right |

**Settings:** Level; The extra questions (on); Tempting mistakes (off).

**Left out:** a negative common factor, such as −6x − 12 = −6(x + 2), waits for Stage 5 (Jeff, 29 Dec). Your own says so kindly.

## Also changed
- **The Stage 5 Factorising tool is off the MA4-ALG-C-01 list** (Jeff, 29 Dec). Its Common Factor quiz and its worksheet creator stay on that list until this series has its own (Phase 6). Expanding Brackets stays.
- **What Can n Be?** and **How Would You Say It?** now say “groups of” where they said “lots of”, so the whole series matches. “3 lots of n” can still be typed into Your own.

## Checked
Every answer, choice, reason, tile, row and line of working worked out again by a separate reader for more than 3,000 questions; mistakes planted, and every one that made something false was found; every sentence printed and read; all steps at nine screen sizes, with the largest text and with the calculator open; more than 28,000 random presses in Explore judged from the words alone, and every challenge can be met; tiles tapped with a mouse and with touch at four sizes; the rows dealt at four sizes; about 150 good and odd entries typed into Your own, and 75 of them checked at five screen sizes. The two reworded tools were checked again the same way. Not tried on a real iPad or with a class.
