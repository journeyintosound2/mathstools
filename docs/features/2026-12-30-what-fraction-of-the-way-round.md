# What Fraction of the Way Round? Arc Length (2026-12-30)

Stage 4 teaching tool, Phase 5 of the **Stage 4 Length series** (MA4-LEN-C-01 `circles`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/what-fraction-of-the-way-round-design.md`

**One idea: an arc is a part of the whole edge.** Whatever fraction of 360° the angle is, the arc is the same fraction of the circumference.

- Page `interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/`. Source `tools/tool-shell/src/what-fraction-of-the-way-round.html` (edit it, then `python3 build.py src/what-fraction-of-the-way-round.html ../../interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/index.html` from `tools/tool-shell/`).
- Test hook `window.__FW__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, after How Many Turns?.
- **The perimeter of a sector is not here on purpose.** It is Phase 6, What Is on the Edge?

## NESA dot points
Dot points 8 and 9 in the plan: establish the arc length formula, and find arc lengths exactly or approximately.

## The four tabs
1. **The gate.** Sweet: three people push one gate. Who walks furthest? Who turned the most? Mild: how far does the end of the gate go? Medium: one person’s walk from another’s. Spicy: two gates and the same walk. **Explore**: Swing the gate, Who walked further?
2. **What fraction?** Sweet: a part of a cup that is 24 cm round. Mild: the crust of a slice of pizza. Medium: the tip of a clock hand in 20 minutes. Spicy: one arc is 7 cm, so how long is the rest of the circle? **Explore**: Along the line, How much of the way?
3. **Any angle.** Sweet: the arc for 1°, then for 40°. Mild: any angle, from the radius. Medium: put the steps together into l = θ/360 × 2πr, and use it. Spicy: what went wrong, or which one is equal? **Explore**: Sweep it, Stop the sweep.
4. **Back again.** Sweet: from the arc to the angle. Mild: a swing, from an exact arc to the angle. Medium: how far away is the middle of a bend in the road? Spicy: how Eratosthenes measured the Earth; or a string as long as the radius. **Explore**: The same string, Which angle?

One or two teams, and **Your own** on every tab. Every length and angle that can be dragged also has − and + buttons.

## Words and signs
*All the way round* and *how much of the way* come first, then circumference, arc and angle. “=” is only printed when the numbers shown are exactly equal; otherwise it is “≈”. In “How big is the Earth?” the angle is drawn bigger than it is, and the board says so. The figures there: about 800 km, 7.2°, and so about 40,000 km round.

## Paper: The Gate
A lesson with a knotted rope on the corner of a court, then at a table. Four levels, nine A4 pages each: how to run it (in five parts, over two lessons) · the answers, with what to do next for the exit slips · yard sheet · Once round a tub (a paper strip folded into a ruler of angles and lengths) · the target (circles 2 cm to 8 cm out, with a 10 cm line to check the size) · Which arc is longest? (eight cards to put in order before anybody calculates) · the game Cut an Arc · The same string · exit slips (two to a page).

## Checked
- **The maths, by a second program** that reads the words and numbers off the questions: 1,920 questions and 5,760 Explore games. 0 wrong. Eighteen changes were planted first; it caught sixteen. The other two only take a checking step out of the question, so nothing on the screen is wrong.
- **Every challenge can be done**: each one was compared with every place a handle can reach.
- **The layout**, on the finished version: 16,005 screens at 1366, 1024 and 1920 wide and on a phone (390), with the largest text, two teams, full screen and the calculator open. No faults.
- **Hands**: 197 checks with a mouse at 1366 × 768 and 197 with touch at 390 × 844, 0 wrong. The board keeps still while a length or an angle is dragged.
- **Your own**: 131 entries, 81 taken, the rest refused with a reason. 0 wrong.
- **The lesson pages**: 310 checks, with the arcs and angles measured on the drawings. 0 wrong. Fifteen mistakes were planted and thirteen were caught; the other two only change a card and its answer together. Nothing runs past a page or a card, and every print button prints its own pages.
- An answer pressed while the picture is still arriving is kept: 24 early presses, none lost.

## Not checked
With a class, on a real phone or a classroom board, with a real rope, or on a printer.
