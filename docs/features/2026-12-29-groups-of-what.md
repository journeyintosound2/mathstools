# Groups of What? Brackets, and One Law (2026-12-29)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01 `distributive`, `laws-properties`). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/groups-of-what-design.md`

**The idea: 3(x + 4) is 3 groups of x + 4. Count the same bars down the columns and it is 3x + 12. Collecting, expanding and factorising are one law: two parts that share a side make one rectangle.**

- Page `interactive-tools/stage-4/algebra/groups-of-what/`. Source `tools/tool-shell/src/groups-of-what.html` (edit it, then `python3 build.py src/groups-of-what.html ../../interactive-tools/stage-4/algebra/groups-of-what/index.html` from `tools/tool-shell/`).
- Store `mmt.groupsOfWhat.v1` (settings only), test hook `window.__GOW__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/rows.js`: reads an expression with brackets (`readB`, `exB`, `vB`) and draws the rows, the columns and the closed rectangle (`rwS`).
- Sixth in the "Algebraic techniques" series in `resources/toolMenus.js`, after Bubbles.
- No quiz or worksheet of its own until Phase 6.

## The four tabs
1. **Brackets.** 3 rows of 14 are 3 rows of 10 and 4. The 10 becomes x. Count across: 3(x + 4). Count down the columns: 3x + 12. Slide x and both answers stay the same. At the end the rows close up into a rectangle, which is the picture in Expanding Brackets. The slip 3x + 4 is three x bars and only one 4, with the missing 4s dashed.
2. **More brackets.** 3 × 18 is 3 × 20 − 3 × 2, so 3(x − 2) is 3x − 6, and 3 × 98 is quick. x(x + 5) can’t be rows, because nobody knows how many rows to draw, so it is a rectangle (Jeff, 29 Dec: from Medium). a(b + 3) as well. **−2(x + 3)** turns the rows over to the other side of 0. It has its own switch in Settings, off at first, and comes at Medium and Spicy.
3. **Then collect.** 2(x + 3) + 4x: the loose x’s stand under the groups, so counting down the columns is collecting. 8 + 2(x + 3): what does the 2 belong to? 2(x + 3) + 3(x + 1) at Spicy only (Jeff, 29 Dec). When both brackets are the same, count the groups.
4. **One law.** 7 × 8 + 3 × 8, then 7x + 3x: two rectangles that share a side. 3x + 12 shares the side that is 3. Which is quicker when x is 96, 3(x + 4) or 3x + 12? And when x is 100?

Explore with challenges, and Your own, on every tab. An expression typed on any tab opens on the tab that fits it. Nothing typed is saved.

| | How you know | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|---|
| Sweet | see it with numbers | 3 × 14, then 3(x + 4) | 3 × 18, then 3(x − 2) | 2(x + 3) + 4x | 7 × 8 + 3 × 8, then 7x + 3x |
| Mild | call it, then test it | 4(x + 5) | 4(x − 3) | 3(x + 2) + 2x + 5; 5(x + 2) − 3x | what do the two parts share? |
| Medium | say why first | 3(2x + 5); 2(a + b + 3) | x(x + 5); a(b + 3); −2(x + 3) if switched on | 8 + 2(x + 3) | which is quicker, and when? |
| Spicy | explain or mend one | find the slip | find the slip | 2(x + 3) + 3(x + 1) | choose the number; 9 × 98; one law or three rules? |

**Settings:** Level; The extra questions (on); Tempting mistakes (off); Minus outside the brackets (off).

**Wording:** “groups of”, to match Number Groups (Jeff, 29 Dec).

## Also changed
- **Does the Order Matter?** now says “groups of” where it said “lots of”.
- **The level chooser and the certificate in the quizzes** kept `aria-hidden="true"` while they were open, so a screen reader couldn’t find them. They are `display:none` when they are closed, so the attribute has gone from 448 files (the pages, and the shells in `tools/` that make them). Whole-topic quizzes set it from their own script and were already right. A new quiz shell shouldn’t put it back.

## Checked
Every answer, choice, reason, brace, column label and line of working worked out again by a separate reader for more than 2,000 questions; mistakes planted, and every one that made something false was found; every sentence printed and read; all steps at nine screen sizes, with the largest text and with the calculator open; every Explore challenge can be met; knobs dragged with a mouse and with touch; about a hundred good and odd entries typed into Your own; all 402 quiz pages opened to see that the chooser and certificate still hide and show. Not tried on a real iPad, with a real screen reader, or with a class.
