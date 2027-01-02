# Boards: something to work on, and no Next

Jeff, 2 January 2027: the tools rebuilt as steps had lost the hands-on feel of the older ones, and ran on a Next button like a quiz. **A tool opens on something that can be picked up, and the answer changes as it moves.** The questions come afterwards, on a page of their own.

The first one is *What's the Difference? Measuring Angles with a Protractor* (one page, `tools/tool-shell/src/reading-a-protractor.html`). The rest use this kit.

| File | What it is |
|---|---|
| `board.js` | `MMTBoard({ store, hook, tabs })`: dragging, the sentence, the readings kept, things to try, the panel, keys |
| `board.css` | how all of that looks |
| `shapes.js` | shapes true to scale on squares, cut into pieces that slide or swing about a pin |
| `circles.js` | circles rolled, wrapped, sliced and opened out |
| `bars.js` | bars cut into equal parts, fractions, number lines, colours that are used everywhere |
| `groups.js` | piles of equal bars, boxes, and how 3x, −x and x are written |
| `eqline.js` | `EQtab({…})`: an equation on one line, the left side above it and the right side below, the same move done to both sides, and the working that writes itself |
| `slideline.js` | `SLtab({…})`: one line and one handle; what is above the line and the number below it change together, by 1s or by x's |
| `balance.js` | `BALtab({…})`: scales with a shelf of bags, 1s and −1s; pieces are dragged on and off, and shared into piles |
| `tiles.js` | the colours of the 1 and −1 tiles, from Settings (the same choice as in the other tools) |
| `storybar.js` | `BARtab({…})`: a story built from pieces of bar on two rows, and the equation written from them |
| `pick.js` | `PICK({items, put, key, over})`: cards and tiles that are picked up and put somewhere, pressed, or moved with the arrow keys |
| `page.py` | `python3 tools/board/page.py <name>` writes `tools/tool-shell/src/<name>.html` from `tools/board/<name>/` and builds the page |
| `<name>/page.json`, `<name>/tool.js` | one tool: its words, and its tabs |
| `tests/` | `bt.py` does every thing to try **by dragging**, with a mouse and with touch, then uses the tool at random at nine sizes and measures the picture again from the page |

Change `tools/board/<name>/`, never `tools/tool-shell/src/<name>.html` for these tools: that file is written by `page.py`. A change to `board.js`, `board.css` or any of the picture files means running `page.py` for every tool here that uses it.

To add one: make the folder, run `page.py`, write its tests, and put a row in `resources/toolLinks.js`. If there was a stepped tool at the address, keep it as `questions.html`.

## What every board has
- **Something to hold.** What is held is never drawn again while it is held: only its place changes. A finger on it doesn't scroll the page; a finger on the empty board does. Everything that can be dragged also has arrow keys.
- **A sentence that changes as it moves**, and any number in it can be pressed to cover it or show it. The answer starts covered. At Medium and Spicy, one more number does too.
- **Try this**: two or three things to try at each of four levels, on each tab. Any way that works is right, and nothing has to be pressed to go on.
- **What we found**: keep one, change something, keep another. After three, the card asks what is the same.
- **Your own** (the pencil), and a few buttons to save time.
- **New …** is always a different one. If the thing to try has a picture of its own, it's put aside and the new one is the class's to work on (`T.free` is what the card says then); *Things to try* goes back.
- **Questions**: the multiple-choice sequence, with A, B, C. It never opens first (Jeff, 2 January 2027). It's the tool that was at this address before, now `questions.html`. The same **Explore / Questions** switch is in the top bar of both pages (`tools/relate/mode-explore.html`, `mode-questions.html`).

## Found on the way
- The scale never changes while something is dragged, or two areas can't be compared. If a shape needs more room, the board moves along after it is let go.
- Work out how every thing to try can be met, at every size, by doing it. Ours found four that couldn't be.
- When a shape swings about a pin, add up how far the finger has gone round. Reading its angle afresh makes it jump.
- A tile that isn't refused out loud looks broken. If a piece can't go somewhere, say what is wrong with that place, and put it back.
- Words that grow to a second line push the board down, and the hand holding something with it. Keep the line under the sentence short.

## The tests
Serve the repo root on port 8779, then from `tools/board/tests/`:
```
python3 bt.py para goals        every thing to try, by hand, at four sizes (one file a tool: para tri trap circ circa pct mul amt grps bub sub eq1 eqm parl kl itb web twb wcb hwb dob gob wgb)
python3 bt.py para fuzz 5 120   random use at nine sizes, 120 things each, from seed 5
python3 bt.py para big          the largest text
python3 bt.py para sheet d      pictures of every start and end, in /tmp/sh*.png (p for a phone)
```
Each tool's file has `SOL`, one way to do each thing to try, and `CHECK`, which measures the picture on the page.
