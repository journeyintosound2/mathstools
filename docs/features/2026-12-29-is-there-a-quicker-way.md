# Is There a Quicker Way? Perimeter, Cuts and Methods (2026-12-29)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Length series** (MA4-LEN-C-01 `perimeter`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/is-there-a-quicker-way-design.md`

**One idea: every perimeter is one line, bent.** Roll a shape along the ground and its edge comes out as one straight line. Cut a corner out of a card, and the new sides push out to where the old ones were. That is why some lengths are not needed, and why one way can be quicker than another.

- Page `interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/`. Source `tools/tool-shell/src/is-there-a-quicker-way.html` (edit it, then `python3 build.py src/is-there-a-quicker-way.html ../../interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/index.html` from `tools/tool-shell/`).
- Test hook `window.__QW__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.isThereAQuickerWay.v1`.
- New kit part `tools/relate/edge.js` (shapes that roll, cuts, methods, unit squares).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, between Perimeter of Plane Shapes and Circumference of a Circle. **Both of those stay exactly as they are** (Jeff, 29 Dec 2026).

## NESA dot points
- *Solve problems involving the perimeter of various quadrilaterals and simple composite figures*: tabs 1 and 2 (parallelogram, trapezium, rhombus, kite; corners, steps, notches, T, U, plus).
- *Compare methods of solution for finding perimeter and evaluate the efficiency of those methods*: tab 3. Nothing on the site did this before.

## The four tabs
1. **Roll it out.** How few sides do you need to measure? Vote, then the shape rolls and leaves its edge on the ground, equal sides in the same colour. Put the pieces together the quick way, and work it out. A height that isn’t needed from Medium. Backwards from the perimeter from Mild. Spicy: one wire, two shapes. “Finish with letters” is a setting for Medium and Spicy. **How few?**: quick ones.
2. **Cut and push.** A string fits exactly round a card. A piece comes out. Too long, too short or just right? Corners and steps push out; a notch leaves two walls; a straight snip is shorter than going round the corner (3, 4, 5). Then “what if?”: the cut changes, and does the edge? Spicy: a corner and a notch together, or how deep is the notch? **Does it fit?**: quick ones.
3. **Which way is quicker?** Ana adds every side, Ben uses the box, Cal uses equal sides. Do they get the same? How many lengths does each need? Then the shape changes: does the quick way still work? From Medium one of them has made a mistake (Ben forgets the walls of a notch, or Cal doubles sides that have no partner). **Perimeter golf**: every length is covered; uncover as few as you can and still be sure.
4. **Nibble.** Take one square from a block: the edge gets 2 longer, stays the same, or gets 2 shorter, and it depends on how many of its sides were on the edge. Spicy: find the square that does what you want. **Long v Short**: six bites from a 4 by 4 block, against the computer or another team. If nobody makes a mistake it is a draw.

**Explore** on every tab with challenges, one or two teams, and **Your own** on every tab.

## Words
*Edge* and *how far round* come first, then *perimeter*. *Push out*, *left over*, *walls*, *box*. Lengths are whole or one decimal place; centimetres, with metres in the stories.

## Paper: String and Scissors
Four levels, seven pages each: how to run it · the answers, with what to do next for three kinds of exit slip · six real-size cards to cut (print at actual size: every card is 6 cm by 10 cm, so one 32 cm string does them all) · a record sheet · six cards that compare two ways · boards for Long v Short · exit slips (two to a page). On Spicy, four of the cards have a target instead of a cut.

## Also fixed
**“Print all” did nothing** on eight lesson pages (Who’s in Front?, Where Is the 3?, What’s Between?, Is There Room for One More?, What Is Figure 0?, The Short Cut, Is the Corner Right?, The Missing Square). The button said `data-p="all"`; the script needs `data-p=""`. Worth doing on every new lesson page: press each print button and make sure a print starts.

## Checked
* **The maths, by a second program** that reads the question from the page and works it out its own way (shapely for the shapes): 5,760 questions in five runs (the last 1,920 on the final version), with about 30,000 steps with a choice and 9,000 written sums, all good. 400 wrong answers planted in it: 400 found.
* It found one real fault: *What if the notch were deeper?* could cut right through the card, so the card fell into two pieces. The question is only asked now when the card stays whole.
* **Layout:** about 10,000 screens of the final version (every tab and level, part-way through each movement, Explore, two teams) at 1366 × 768, 1024 × 768 and 390 × 844, with the largest text, and with the calculator open: nothing cut off, no labels on top of each other. The version just before it (one label moved since) also at 1920 × 1080 in full screen and at 820 × 1180.
* **By hand:** 71 things to press, drag and type, with a mouse and with touch, all as expected. 93 entries typed into *Your own*, odd ones among them.
* **The games:** 240 golf shapes solved again another way; every challenge can be done; 240 games of Long v Short.
* **The pages to print:** 383 checks of the cards and answers against a second program (5 of 5 planted faults found); seven A4 pages at every level.

Not yet checked with a class, on a real phone or board, or with real string and scissors.
