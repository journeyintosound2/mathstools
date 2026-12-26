# Full screen on phones and tablets, every teaching tool (26 Dec 2026)

**The fault.** Press the full screen button (or F) on a phone or an upright tablet and, in 88 of the 127 tools
measured, the board had no height: only the tabs, the step text and the buttons were left. A page looked right until
Start was pressed, because the question card covers the board. Chat 2's change earlier the same day put the *width* right.

**Why.** At 980 px or less `.boardMain` stops growing (`flex:none`) and takes its height from the board; in full screen the
shell gives the board `height:auto`. Each waited for the other.

**What changed**
- `tools/relate/stage.css` and every source and page with a copy of it: up to 980 px wide the board gets the space that is
  left; on a phone held sideways (560 px high or less) it keeps a readable size and the page scrolls.
- The seven money tools, the three equation tools with the working under the board, and Factorising needed a line of
  their own.
- `tools/tool-shell/shell.css`, for the older tools: held sideways, the board is 300 px high and the page scrolls
  (it was squeezed to between 50 and 180 px). In the 27 pages this helps.
- Bin Toss, Unit Circle, Battle Royale and Coin Flip: a light surround in place of black, and the page scrolls when it
  doesn't fit (on a sideways phone the Next button could not be reached in Battle Royale and Coin Flip).

**Checked.** All 134 pages measured in full screen at 390 × 844, 820 × 1180, 844 × 390 and 1366 × 768, and looked at.
Seven tools with full screen code of their own were looked at only; they were fine. Area Model on a sideways phone is as it was
(small, but whole).

**Put right the same evening.** The line in `shell.css` also reached the newer tools, where the board sits in a row (`.boardMain`), and there it
made the board 0 px wide on a sideways phone. No page on the site showed it, because the line had only been put into the older pages; any newer tool would
have had it the next time it was built. Chat 2 found it too, and fixed `stage.css`. The rule in `shell.css` now leaves `.boardMain` alone. All 113 tools were
built again from their sources in a scratch folder and measured at three sizes. The line was also missing from Adding and Subtracting Fractions, Decimal Zoom
Rounding (its end numbers were cut off) and Constant Difference; they have it now.

**For a new tool:** nothing to add; it comes from the shell and `stage.css`. In a test, press F, *press Start*, then
measure the board's width and its height.
