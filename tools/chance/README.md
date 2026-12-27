# tools/chance: the picture kit for the Probability series

One idea carries the whole series: **a chance is a share of a crowd**. The same people are used in every picture, and they walk from one picture to the
next, so a tree, a square, a list of outcomes and a row of piles are seen as four ways to organise one set of results.

Include these after `tools/relate/` `util.js`, `bits.js`, `stage.js`, `steps.js` and `parts.js`, in this order. Used by **Two Shots: Both, One or None**
(`tools/tool-shell/src/two-shots.html`, without `play.js` and `bag.js`), **Does It Remember? Put It Back or Keep It** (`does-it-remember.html`) and **At Least One: Who Is Left?**
(`at-least-one.html`), all 26 December 2026, and **Stand-In: Design a Simulation** (`stand-in.html`, 27 December 2026), which adds `share.js` and `standin.js`. **Venn Diagrams: Guess My Rules** (`venn-diagrams.html`, 27 December 2026) uses `chance.js`, `play.js` and `share.js`, with `decks.js` and `venn.js`. **Same People, Two Pictures** (`same-people-two-pictures.html`, 27 December 2026) uses `chance.js`, `crowd.js`, `play.js`, `share.js` and `venn.js`, with `twopics.js`. Plan for the series: project doc `claude/probability-series-plan.md`.

| File | What it is |
|---|---|
| `chance.js` | Chances as exact fractions (`qx` × , `qp` +, `qn` 1 −), written as a fraction, a decimal or a percentage by `S.set.form` (`cT`, `cH`, `cS`, `cEq`). Real random goes (`luck`, `tally`) and an order that stays the same for one question (`kept`). `askN`: a question whose choices are numbers, smallest first; choices worth the same are dropped. `ft(k)`: small words on the board, never too small to read on a phone |
| `crowd.js` | People cut into strips, one strip for each go: first **blue**, second **orange**, third **purple**, white when it didn't come off (`figH`, `look`, `crowdS`). Where they stand and how they walk (`blockIn`, `seat`, `walk`, `late`), a tree with the crowd at its ends (`treeG`, `branchS`, `pillS`), the square cut across and down (`squareG`, `braceS`) |
| `things.js` | The fair: a hoop, a bin, a ring toss, their balls and rings (`TARGET`, `ballH`, `standT` puts one on the ground), a stall, a coin, a die, a spinner. All drawn here. **Nothing copies a real coin, product or brand** |
| `luck.js` | What many goes look like: one dot is one day, or one pretend class (`dotsF`, `dotsS`, `axisS`). A row of dots that isn't full is centred on its value |
| `play.js` | Trying it by hand, then many at a time: a run that counts up on the board (`goRun`, `runOf`, `stopRun`; what one go is comes from the tool), people waiting on a tray and walking in (`trayP`, `inP`, `trayS`), and words for luck (`farW`: often, sometimes, rarely; `in100`). Two Shots has its own older copies of these |
| `bag.js` | Counters, lollies and socks (`thingH`; a dashed ring is the one that was kept, `goneH`), and what holds them: a bag, a jar, a drawer (`bagF`, `bagS`). The grid of every pair (`pairF`, `pairG`: `d` makes the same-counter-twice squares fall off, `s` colours the winners). The square with a step (`stepF`, `stepS`): the second cut is at a different height on each side when the second chance depends on the first |
| `share.js` | Small things a run of goes needs. Words and numbers: `kn` writes 1,000 everywhere, `p1n`, `p1c`, `p1e` a percentage to one place (rounded, or said to be about), `kOf`, `gosW`. The share so far as a line (`gridF`, `axesG`, `lineG`, `tagG`, `runS`), columns that count goes (`barsF`, `barsS2`, `countM`), `atLeast` (n goes, at least k), and `nextCh`: the next Explore challenge, never one that is already done |
| `standin.js` | What can stand in: a coin, a die, digits 0 to 9, numbers 00 to 99, a spinner with 3 to 5 parts (`DEV`, `faceF`, `facesS`, `faceH`, `rollD`), painted green for yes. Ten stickers (`STK`, `stickerH`), each with its own shape and colour, and a packet (`packH`) |
| `decks.js` | Cards and rules for sorting: numbers, fractions, quadrilaterals (real corners, so every property is worked out), graphs and expressions. Each rule has a test (`t`), its words (`lab`), and why a card fits (`y`) or does not (`n`); `whyR` picks one. `relOf` says whether two rules overlap, are apart, or sit one inside the other, for every card there could be. Used by Venn Diagrams |
| `venn.js` | The Venn picture with two or three circles: overlapping, apart, inside, or the same circle. `fitV` gives every region room for its cards, `slotV` the place of each one, `midV` the middle of a region; shaded, hatched (impossible) and outlined regions |
| `twopics.js` | The same people in a Venn diagram and in a two-way table. `twoP` makes room for both, `twoS` draws them at any moment of the change (`t` 0 the Venn, 1 the table), `pplS` walks the people across, `litS` lights a group in either. `tabP` and `tabS` draw a table with any number of rows and columns. The groups are 1 (first only), 2 (second only), 3 (both) and 0 (neither) |
| `survey.js` | Two hands-up questions and the people who answered (`PR`: 17 questions with every way of saying them; `sayG` says each group, `crowdR` works out how many are in it). `mkC` makes a crowd whose numbers can't be mixed up, `askZ` a question whose choices are numbers, `halves` and `tit2` room for two pictures. Used by Same People, Two Pictures, This, That or Both? and Who Is It? |
| `andor.js` | The words *and, or, but not both, neither, not both, only* and the groups each one chooses. The announcer's bubble, the stage and the people who go up, tickets in a barrel with number rules (`RL`), paint on a Venn and on a table at once, and three circles for how many things (at least, at most, exactly) |
| `given.js` | *Given: only these count now.* `placeP` and `fieldS` stand a crowd in a field and step some of it back; `labF` is a fraction that says what its two numbers are; `chLine` a chance on a line from 0 to 1, and where it was before; `onlyP` lights who is still in (yellow, `GVC.w`) and who we count (green, `GVC.p`) on a Venn or a table; `panF`, `panO`, `panS` two groups side by side with their shares; `mailF`, `mailS`, `treeS` emails and their tree. `giv` says a conditional chance in five ways (of, given, if, know, pick) and `hiG` picks out the words that say who is still in. Used by Who Is It? |

## Rules for the series
- **Say it the same way everywhere**: *a share of a share* (multiply), *put the groups together* (add), *who is left?* (take from 1).
- Everyone commits before anything is shown. By hand first, then 10, then 100 or 1,000.
- **The better call wins, not the luckier one**: scores are the profit on an average day, never one day's luck.
- A school fair with play money, and students run the stalls. No poker machines, betting or playing cards.
- Class results are counts only, no names, kept on that computer.
- **It remembers** (dependent) and **it doesn't remember** (independent) are always said with *kept* and *put back*, and with *without replacement* and *with replacement*.
- **Look back at the call.** A question answered before anything is shown is answered again later: `verdict` in the step's `tipNow`, and `back:calledBack(…)` for a phone (`tools/relate/steps.js`).
- One line of words above the board, and at most two pictures at once.

A change to a file here → rebuild every tool that includes it (`python3 build.py src/<tool>.html …` from `tools/tool-shell/`).
