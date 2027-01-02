# Partition Splitter is back, and worked by hand (2027-01-02)

MA3-RN-01 (`partition-billion`) and MA3-AR-01 (`mental-written`). On 1 January it was replaced, at its own address, by *Same Number, New Name*. Jeff wanted it back, and wanted it hands-on: "drag the position of the splitter … and then it will show it in the answer field" (2 Jan 2027). Both tools are now listed, each at its own address.

| | Address |
|---|---|
| Partition Splitter | `interactive-tools/stage-3/number/partition-splitter/` (its old address) |
| Same Number, New Name | `interactive-tools/stage-3/number/same-number-new-name/` (moved). Yesterday's links still work: the old address sends any link with `stage`, `part`, `level` or `n` on, and so does the old lesson plan page |
| Flash cards | unchanged, in the Partition Splitter folder |

## Rename: drag the splitter
- The purple splitter waits at the right-hand end. **Drag it between the digits and the name changes as it moves**: 628 = 62 tens + 8 ones, then 6 hundreds + 28 ones. Tapping between two digits moves it there too.
- **More than one splitter** (the + and − under the board, or the + and − keys): 628 = 6 hundreds + 2 tens + 8 ones. Each part has its own colour, and a brace with its name.
- The panel keeps a list of the names found ("2 of 3 found"). **Rename** (the Next button) shows one nobody has found yet. *Predict first* puts ? in the name until Show is pressed.

## Regroup: drag to trade
- Drag a number left: ten of these for one of those. Drag it right: one of those for ten of these. So 465 can be made as 3 hundreds, 15 tens and 15 ones, or any other way, and it is always 465.
- While it is held, the board shows what is leaving and what will arrive. If there aren't ten, it says so: "Ten hundreds make one thousand. There are only 3."
- Typing any groups, random groups and trading a step at a time with Next are as they were. Back takes one trade back. Start again goes to the groups you began with.

## For whoever edits it
- Source `tools/tool-shell/src/partition-splitter.html`, built with the tool shell. Same Number, New Name is built by `tools/primary/build.py new-name`.
- The splitters are kept elements (never redrawn while held) with a 46 px wide place to hold. **The board must not change size while one is held**: the sentence is one line of fixed height (`fitStmt`), and `busyResize` stops the board re-fitting.
- `S.home` is where Start again goes; `S.hist` is for Back; `S.names` are the names found; `S.pos` is the place each splitter is after (5 = waiting at the end).
- Phones show the places as H, T and O; the full names don't fit. Numbers are written the NESA way (2100, 10 000).
- No quiz or worksheet of its own on purpose (`MMT_FINISHED`): its menu borrows Same Number, New Name's.

## Checked
Names, braces, working and trades worked out again by a separate program on 170 numbers; dragged by mouse, by touch and with the arrow keys; twelve screen sizes and three text sizes with nothing overlapping or off the board.

## Not done
- Since later on 2 January it goes to nine digits (Settings, Size of number). Random numbers with millions in them are whole thousands.
- The blocks show the size of one of each place, not how many there are.
- There are no Stage 3 teaching orders to change yet (Phase 10 of the series).
