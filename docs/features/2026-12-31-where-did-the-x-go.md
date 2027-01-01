# Where Did the x Go? Multiplying and Dividing Algebraic Fractions (31 Dec 2026)

Stage 5 teaching tool, MA5-ALG-C-01, content statement `fractions-numerical` (*Apply the 4 operations to simplify algebraic fractions with numerical denominators*). Until now the site had + and − only (Adding and Subtracting Algebraic Fractions), and Suggested Teaching Order step 9 borrowed the number tool. Jeff's yes, 31 Dec. Design and reasons: project doc `claude/where-did-the-x-go-design.md`.

**One idea: say what will be on top before you work it out.** Half of x/3 is x/6: still a length. x/3 × x/2 is x²/6: an area. x/2 ÷ x/8 is 4: a count. The class calls it (only a number, x, x²), and the call is answered at the step *Where did the x go?*, where x stretches and the class sees what moves with it and what doesn't.

- Page `interactive-tools/stage-5/algebra/where-did-the-x-go/`, source `tools/tool-shell/src/where-did-the-x-go.html`. Edit it, then from `tools/tool-shell/`: `python3 build.py src/where-did-the-x-go.html ../../interactive-tools/stage-5/algebra/where-did-the-x-go/index.html`, then `node tools/build-links.mjs --page` on the page (a rebuild empties its menus).
- Store `mmt.whereXGo.v1`, test hook `window.__WXG__`, `?tab=1..5`, `?level=sweet|mild|med|spicy`.
- Lesson to print, paper first: `lesson-plan.html` beside it (*Everyone's x Is Different*): each pair folds and cuts strips that aren't all the same length, calls the length x, and compares. Plan, student sheet, strips (270, 234 and 198 mm, so thirds and sixths are whole millimetres; print at 100%).
- Built on `tools/relate/` (`util`, `bits`, `stage`, `steps`, `parts`). Nothing in the kit changed.

## The five tabs
1. **A part of a part.** 2/5 × 2x/3 is a part of a part of the bar called x: cut one way, then the other, count. Also lots of it (3 × 2x/5), and at Spicy *the bottoms can change places*: 5/6 × 3x/5 is 5/5 × 3x/6.
2. **x times x.** The sides are x/3 and x/2, so the answer is an area: x²/6. With x and y as well. Double x and the picture needs 4 copies (2 when only x doubles in xy). Spicy: a missing side, area ÷ length.
3. **How many fit?** x/2 ÷ x/8: the same parts, then count. The left over part is a fraction of a **piece**, not of x. The count doesn't change when x does, which is why the x has gone.
4. **Find the whole.** x/3 is 2/5 of a bar: ÷ 2, × 5, so × 5/2. Sharing (x/3 ÷ 4) is the same picture with a whole number.
5. **All four.** x/2 and x/3 with +, −, × and ÷ side by side. Which ones need the same bottoms? Medium: two operations and their order. Spicy: always, sometimes or never.

Every tab ends in Explore, with steppers for the fractions, challenges, and the teacher's own question (✎; it reads `x/3`, `2x/3`, `2/3x` and `3x`, and says why when it can't draw one).

## Things to know
- **2/3x is read as (2/3)x**, never 2/(3x). A divisor with no bottom is written (2x), because x/3 ÷ 2x can be read two ways.
- The end of x (violet) can be dragged at any step that is at rest, not only in Explore.
- `eachL` proves that every challenge can be made with the steppers that are on the screen. A challenge that is already done isn't offered.
- *Always, sometimes, never*: x is a positive length here, and the statements say so where it matters.
- Settings: Level, Predict first (on), The extra questions (on), Tempting mistakes (off), text size.

## Suggested Teaching Order (standing rule)
MA5-ALG-C-01: a new last part, *Where did the x go?* (steps 9 to 11), in place of the borrowed tool; *What can move*, *Short of time?* and *Before the screen* changed with it, and the estimate is 11 to 13 lessons. Three long names are shorter in `fixed.json` so that the page fits its sheet (MA5-ALG-P-02's page has the shorter name too). No other order opens it.

## Its quizzes and worksheet
Built the same day: three student quizzes and a worksheet creator, `docs/features/2026-12-31-multiplying-and-dividing-algebraic-fractions-family.md`. **They are cut from this tool's source: after a change here, run `python3 tools/algebraic-fractions-md-quiz/build.py` again.**

## Checked
- 1,280 lines of working, 1,328 sets of choices, 500 answers and 252 always, sometimes or never statements worked out again in Python from the printed words: none wrong. (Before that it found "x/3 ÷ 2x", which can be read two ways.)
- Layout, every step and every answer, tempting mistakes on: 6,175 screens on the final build at 1366 × 768, 1024 × 768, 820 × 1180 and 390 × 844, small and large text: 0 faults. 15,418 more at 1280 × 720, 1920 × 1080 and other text sizes, before the last changes of wording: only cards whose words had shrunk, since shortened.
- With movement on: an answer pressed 0.9 s after Next is never lost; 520 random presses, no errors; 134 drags of the end of x with a mouse and with touch, all right.
- Full screen on a phone held both ways; every combination of the two settings; 55 typed questions, with a reason for each one it can't draw; every challenge can be done.
- The lesson: three A4 pages, nothing cut off.
- `build-links --check` 0 problems, 19 gaps (one is this tool's own quiz and worksheet); teaching orders `--check` 0 differ, `check.py` fits its sheet.
- Not tried on a real iPad or whiteboard.
