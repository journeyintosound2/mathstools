# Mixed numbers, From a whole, Exact or about? and the Settings menu (26 December 2026)

Phase 3 of the Fractions, Decimals and Percentages series, MA4-FRC-C-01. Two older tools have new tabs, and the Settings menu opens on the screen in every teaching tool. Design notes: project doc `claude/two-tools-grow-design.md`. Plan: `claude/fractions-decimals-percentages-plan.md`.

## Adding and Subtracting Fractions: two new tabs
Page `interactive-tools/stage-4/number/adding-fractions/`, source `tools/tool-shell/src/adding-fractions.html`. Tabs 1 and 2 are as they were. `?tab=3`, `?tab=4`, `?level=sweet|mild|med|spicy`.

- **Mixed numbers** (`add-subtract`): look at the parts first (less than 1, exactly 1, more than 1?), wholes with wholes, parts of the same size, count the parts, another whole. Taking away: is there enough to take from? If not, cut one whole: 3¼ is 2 and 5 quarters. Then count up on a number line to check. Extra question: move a little from one number to the other (or slide both) to make it easier.
- **From a whole**: 3 − 1⅖ both ways, as Jeff asked: cut one whole into fifths (3 is 2 and 5 fifths), and count up (⅗ to 2, then 1). The same answer, because what is left is the gap between them. Then: which way is quicker for 10 − 9¾?
- Sweet: parts of the same size. Mild: past a whole, or one easy change of parts. Medium: cut a whole when you need to, and stories. Spicy: any parts, missing numbers, 4 − 7/3.
- Tempting mistakes (off by default): add tops and bottoms; take the smaller part from the bigger one; 3 − 1⅖ = 2⅖.

## Decimal Zoom Rounding: Exact or about?
Page `interactive-tools/stage-4/number/rounding-decimals/`, source `tools/tool-shell/src/rounding-decimals.html`. Tabs 1 and 2 are as they were. `?tab=3`, `?level=`. One idea: **an answer needs to be as close as the job needs.**

- **How close is close enough?** A crowd in a headline, a shelf, a cake, petrol. The shaded part of the line is close enough; what is the most you can round it? Then ≈ or =. The same number for another job can need something else.
- **Exact.** Beds for a camp, a class counted back onto the bus, change, a house number (a name, not an amount). Round it, and see what goes wrong.
- **Two numbers that are close.** 5.87 m and 5.91 m are both 5.9 m. The closer they are, the less you can round. A count can be exact; a measurement is always to the nearest something.
- **Up, or down?** 36 ÷ 5 = 7.2: 8 cars, 7 full boxes, about 7 each. What does the 0.2 mean? The story decides, not the decimal.
- **Rounding too early.** 12 laps of ⅔ km is 8 km; 12 laps of 0.7 km is 8.4 km. The gap is 12 times as big. Round at the end.

All the people, prices and measurements are made up.

## How new tabs go on an older tool: `tools/relate/twin.js` and `twin.css`
The older tabs keep their own code and their own look. The new tabs use the relate kit (`stage.js`) in a function of their own. `TWIN` gives both sides one row of tabs, one top bar and one `MMTShell`: `TWIN.tab(3, "mode3", "new")`, `TWIN.shell("old")` in place of `MMTShell`, `TWIN.enter("new", f)`, and `TWIN.start({ old:"New pair", new:"New question" })` last of all. In the page, class `twA` is on what belongs to the older tabs, and `twB` on what belongs to the new ones. Hooks for tests: `__AFX__`, `__EOA__` (and `__ADDFRAC__`, `__ZR__` as before).

## The Settings menu, and full screen on a phone
- On a phone, and on a tablet held upright, the Settings menu hung off the left of the screen in every teaching tool. One rule in `tools/tool-shell/shell.css` (the lines dated 2026-12-26) puts it on the screen. It is in 132 pages. **The Unit Circle Applications page was left alone that day** (Jeff, 18 December: leave its code as it is). In Phase 4 it got the same rule and nothing else, with his yes (26 December).
- On a phone in full screen, 91 tools gave the side panel all the room and the board none. Now the board has the screen. The rule is in `tools/relate/stage.css` and in the 61 sources with a copy of their own.
- Only those lines changed in the other pages (`Claude outputs/lane2/swap-settings.py` puts them in, and can be run twice).

## Checked
See the design doc for the numbers. Not tested on a real iPad or phone.
