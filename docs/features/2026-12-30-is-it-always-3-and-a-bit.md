# Is It Always 3 and a Bit? π for Every Circle (2026-12-30)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Length series** (MA4-LEN-C-01 `circles`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/is-it-always-3-and-a-bit-design.md`

**One idea: once round is 3 and a bit diameters, for every circle, and there is a reason.** Measuring suggests it. A hexagon and a square trap it between 3 and 4. Making the picture bigger or smaller explains why it can’t change.

- Page `interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/`. Source `tools/tool-shell/src/is-it-always-3-and-a-bit.html` (edit it, then `python3 build.py src/is-it-always-3-and-a-bit.html ../../interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/index.html` from `tools/tool-shell/`).
- Test hook `window.__IB__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.isItAlways3.v1` (settings), `mmt.isItAlways3.v1:ours` (a class’s own measurements: names of circles, across, round).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, before Circumference of a Circle. **That tool stays exactly as it is** (Jeff, 29 Dec 2026), and is still where the digits of π are found. Only its menu changes.

## NESA dot points
*Define π as the ratio of the circumference to the diameter of any circle*, and *verify that π is constant and develop the formula*. Circumference of a Circle does the first with one drawn circle. This tool is about the word **any**, about why, and about 2πr, which had no teaching tool.

## The four tabs
1. **Round or up?** Sweet: a tube of three tennis balls. Which is further, once round or bottom to top? Mild: a glass, with numbers. Medium: tall things where 3 widths isn’t enough to decide, and something exactly as tall as it is round (how many balls fit inside?). Spicy: a sheet of A4 rolled two ways, and from up and round back to across. **Explore**: Round or up? (quick ones), Make one (with challenges), Cut the string (by eye).
2. **Between 3 and 4.** Sweet: a hexagon inside the circle is exactly 3 diameters round. Mild: a square outside is exactly 4, and which measurements can’t be right. Medium: does it depend on the size? Then more sides. Spicy: Archimedes’ two numbers on something big, and back from round to across. **Explore**: Squeeze it (which digits are certain?), Could it be?
3. **Any circle?** Sweet: four things measured with a string, a table, a graph through zero. Mild: five circles, one measured badly: which, and what went wrong? Medium: small things miss by more; and why a circle 3 times as big has the same answer. Spicy: something else that has its own number (squares, not rectangles), and a tree. **Your own**: type in the class’s circles. **Explore**: Measure one, Odd one out.
4. **Two ways to say it.** Sweet: wrap diameters, then radii. Mild: which rule for the length you were given? Medium: exact (9π cm) and about (28.3 cm). Spicy: from circumference to diameter; two small circles in a big one. **Explore**: Wrap it, Circles in a circle, Match it.

One or two teams, and **Your own** on every tab. Every length that can be dragged also has − and + buttons.

## Words and signs
*Round*, *across* and *up* come first, then circumference, diameter, radius. “=” is only printed when the numbers shown are exactly equal; otherwise it is “≈”.

## Paper: Round and Across
Four levels, seven A4 pages each: how to run it · the answers, with what to do next for the exit slips · eight round or up? cards · a measuring sheet with a table and a graph (Spicy chooses the scales) · Between 3 and 4, with a circle printed 10 cm across · matching cards (picture, sum, length) · exit slips (two to a page).

## Checked
- **The maths, by a second program** that reads the words and numbers off the questions: 960 questions and 2,880 Explore games on the finished version, 0 wrong. Fifteen mistakes were planted first: it caught ten, and the other five never reached a question.
- **Every challenge can be done.** 8,000 challenges against every place a handle can reach. One could not (a circle 109 cm round, when across moves in half centimetres); fixed.
- **The layout**, on the finished version: 15,926 screens at 1366, 1024 and 1920 wide and on a phone (390), with the largest text, two teams, full screen and the calculator open. No faults. “Your own” was looked at on 10,335 more screens; two long sums were a little too wide in the largest text, and now break before the = sign.
- **Hands**: 191 checks with a mouse at 1366 × 768 and 191 with touch at 390 × 844, 0 wrong. On a phone half a centimetre is about 2 pixels, so the − and + buttons were added.
- **Your own**: 103 entries, 58 taken, the rest refused with a reason. 0 wrong.
- **The lesson pages**: 378 checks, with the lengths measured on the drawings. 0 wrong. Eight mistakes were planted: seven were caught, and the eighth only put the cards in another order. Seven pages at each level, and every print button prints its own pages.
- An answer pressed while the picture is still arriving is kept: 53 early presses, none lost.

## Not checked
With a class, on a real phone or a classroom board, with real cans and string, or on a printer.
