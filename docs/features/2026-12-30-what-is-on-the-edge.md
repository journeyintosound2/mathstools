# What Is on the Edge? Sectors, Semicircles and Joined Shapes (2026-12-30)

Stage 4 teaching tool, Phase 6 of the **Stage 4 Length series** (MA4-LEN-C-01 `circles`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/what-is-on-the-edge-design.md`

**One idea: the perimeter is a walk round the outside.** Which lines would an ant walk along? A line with the shape on both sides of it is not on the edge.

- Page `interactive-tools/stage-4/measurement-space/what-is-on-the-edge/`. Source `tools/tool-shell/src/what-is-on-the-edge.html` (edit it, then `python3 build.py src/what-is-on-the-edge.html ../../interactive-tools/stage-4/measurement-space/what-is-on-the-edge/index.html` from `tools/tool-shell/`).
- New kit file `tools/relate/joins.js` (after `disc.js`): shapes made of two shapes, their edges in order with exact lengths, and a walk round the edge.
- Test hook `window.__WE__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, after What Fraction of the Way Round?. It and How Much of the Circle? (the area inside the same shapes, Stage 4 Area) are in each other’s Related tools.

## NESA dot points
Dot points 9 and 10 in the plan: perimeters of sectors, exactly or approximately; and perimeters of quadrants, semicircles and shapes made of two shapes, in contexts and with digital tools.

## The four tabs
1. **Walk the edge.** Sweet: a slice of pizza, in whole numbers with no π. Mild: half or a quarter of a circle (is its edge half as long?). Medium: any sector, exactly and roughly, and what happens when the angle doubles. Spicy: cut a slice into more slices, or bend a wire into a sector and find the angle. **Explore**: Make a slice, Which edge?
2. **Join two.** Sweet: push two shapes together and see what stops being on the edge. Mild: a rectangle with half a circle on top. Medium: two ways to do it (walk round it, or start with both edges and take off the join twice). Spicy: the same half circle stuck on or cut out; or one big half circle against several small ones. **Explore**: Join it, Tap the edge.
3. **Round the bends.** Sweet: a track in whole numbers. Mild: a track, or a belt round two rollers. Medium: how much further is it in the outside lane? or round corners. Spicy: the staggered start of a real 400 m race. **Explore**: Two lanes, Fair start.
4. **Design studio.** Is there enough edging for this garden? Then design one: two shapes stuck together, or one cut out of the other. Sweet shows the total. At Mild the lengths of the parts are given, at Medium only the sizes, and students type the edge: a wrong total gets a hint about what probably happened (the join counted, a whole circle, the radius for the diameter). Spicy asks for an exact edge, such as 10π + 20 m.

**The studio on students’ own devices.** The **Devices** button shows a QR code and a link (`?studio=1&level=…&m=…`). That page is only the studio: no tabs, steps or menus. Nobody signs in, and nothing is saved or sent. **Print** puts up to four designs on paper, with room for the working; the teacher’s copy also has a page of answers.

## The real track
Measurements of a standard 400 m track: straights 84.39 m, inside radius 36.50 m, lanes 1.22 m wide; lane 1 is measured 0.30 m out from its inside edge, and the other lanes 0.20 m out. Lane 1 is 400.00 m, lane 2 is 407.04 m, and each lane after that is 7.67 m longer.

## Words and signs
*The edge* and *all the way round* come first, then perimeter, sector, arc, semicircle and quadrant. “=” is only printed when the numbers shown are exactly equal; otherwise it is “≈”. In whole-number questions a curved part is “about 22 cm”.

## Paper: Fair Start
A lesson for the oval, then a table. Four levels, eight A4 pages each: how to run it (in four parts, over two lessons) · the answers, with what to do next for the exit slips · Fair Start (two lanes round two posts, marked with a knotted rope and raced with trundle wheels) · The real track · shape cards · edge cards (two shapes share a card, and one card is somebody’s mistake) · Design a garden, on centimetre squares · exit slips (two to a page).

## Checked
- **The maths, by a second program** that reads the words and numbers off the questions: 1,920 questions and 4,320 Explore games. 0 wrong. Twenty-two mistakes were planted first. It caught 17. Three only change how long a drawn line is; a second program that compares 1,055 shapes with their own outlines (closed, every part as long as it says, the right area inside) now catches those. The last two were numbers that nothing used, and they have been taken out.
- **Every challenge can be done**: each of 1,080 was compared with every place a handle can reach.
- **The layout**, on the finished version: 16,242 screens at 1366, 1024 and 1920 wide and on a phone (390), with the largest text, two teams, full screen and the calculator open. No faults.
- **Hands**: 235 checks with a mouse at 1366 × 768 and 236 with touch at 390 × 844, 0 wrong. The board keeps still while a length, an angle or a garden is dragged.
- **Your own**: 98 entries, 63 taken, the rest refused with a reason. 0 wrong.
- **The lesson pages**: 222 checks, with the edges measured on the drawings. 0 wrong. Eighteen mistakes were planted, and all were caught. Every level prints on eight A4 pages, and nothing runs past the foot of a page.
- An answer pressed while the picture is still arriving is kept: 24 early presses, none lost.

## Not checked
With a class, on a real phone, a student’s device or a classroom board, on a real oval, or on a printer.
