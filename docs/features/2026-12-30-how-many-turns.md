# How Many Turns? Using the Circumference (2026-12-30)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Length series** (MA4-LEN-C-01 `circles`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/how-many-turns-design.md`

**One idea: a wheel lays its edge down on the road.** One turn is one circumference, so round and across can each be found from the other, forwards and backwards.

- Page `interactive-tools/stage-4/measurement-space/how-many-turns/`. Source `tools/tool-shell/src/how-many-turns.html` (edit it, then `python3 build.py src/how-many-turns.html ../../interactive-tools/stage-4/measurement-space/how-many-turns/index.html` from `tools/tool-shell/`).
- Test hook `window.__HT__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.howManyTurns.v1` (settings).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, after Circumference of a Circle. **That tool stays exactly as it is** (Jeff, 29 Dec 2026). Only its menu changes.

## NESA dot point
Dot point 7 in the plan: using C = πd and C = 2πr to solve problems. The Circumference quiz and worksheet already asked these questions. There was no teaching tool for them, forwards or backwards.

## The four tabs
1. **One turn.** Sweet: a chalk mark on a tyre. Where will it touch the ground again? Mild: one turn from the diameter: 3 widths first, then π, then metres. Medium: from the radius, exactly (66π cm) and about (207.3 cm), and which one is better for which job. Spicy: an old bike with a big wheel and a little one. **Explore**: Roll it, Where will it land?
2. **Many turns.** Sweet: a line with turns on one side and metres on the other. Mild: how far in 20 turns? Medium: how many turns in 200 m? Spicy: rounding one turn too early, then turning 1,000 times; or a bike computer that was told the wrong wheel. **Explore**: Turns, Stop on the Line.
3. **Back to the middle.** Sweet: will it go through? (A netball is 70 cm round; a ring is 38 cm wide.) Mild: how far across is a tree with a tape round it? Medium: back to the radius, to set a compass or cut a rope for a peg. Spicy: how wide must a table be for 8 people, or how many people fit round this one? **Explore**: The tape, Will it go through?
4. **One more metre.** Sweet: a small circle and a big one, each made 1 cm wider. Mild: one rope, one ball, 1 m more. Medium: a rope round a ball and another round the Earth. Spicy: why is it always the same (start with corners)? Running lanes; feet and head. **Explore**: Let it out, Who fits under?

One or two teams, and **Your own** on every tab. Every length that can be dragged also has − and + buttons.

## Words and signs
*Round* and *across* come first, then circumference and diameter. “=” is only printed when the numbers shown are exactly equal; otherwise it is “≈”. Answers are worked out from the unrounded length, and one Spicy question is about what happens when they aren’t. The Earth, the Moon and Jupiter use their radius at the equator, rounded to the nearest kilometre (6378, 1738 and 71 492), and are treated as smooth.

## Paper: Five Turns
A lesson in the yard for a bike, with a trundle wheel as the backup. Four levels, eight A4 pages each: how to run it (in four parts, over two lessons) · the answers, with what to do next for the exit slips · yard sheet · eight job cards, some of them sitting down · eight wheel cards to sort before anybody calculates · the game Stop on the Line · One more metre with string, a ball and a hoop · exit slips (two to a page).

## Checked
- **The maths, by a second program** that reads the words and numbers off the questions: 960 questions and 2,880 Explore games on the finished version, and 1,920 questions and 5,760 games just before it. 0 wrong. Fifteen mistakes were planted first, and it caught all fifteen.
- **Every challenge can be done.** 8,400 challenges against every place a handle can reach. 0 impossible.
- **The layout**, on the finished version: 14,850 screens at 1366, 1024 and 1920 wide and on a phone (390), with the largest text, two teams, full screen and the calculator open. No faults.
- **Hands**: 196 checks with a mouse at 1366 × 768 and 196 with touch at 390 × 844, 0 wrong. The board keeps still while a length is dragged.
- **Your own**: 87 entries, 46 taken, the rest refused with a reason. 0 wrong.
- **The lesson pages**: 163 checks, with the lengths measured on the drawings. 0 wrong. Eight mistakes were planted, and all eight were caught. Nothing runs past a page or a card, and every print button prints its own pages.
- An answer pressed while the picture is still arriving is kept: 24 early presses, none lost.

## Not checked
With a class, on a real phone or a classroom board, with a real bike, or on a printer.
