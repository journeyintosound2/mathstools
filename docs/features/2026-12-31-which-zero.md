# Which Zero? Measuring Angles with a Protractor (rebuilt 2026-12-31)

Older tools, phase 2 (`docs/older-tools-audit.md`). It was *Protractor Angle Explorer* / *Reading a Protractor* (June 2026), at the **same address**: `interactive-tools/stage-4/measurement-space/reading-a-protractor/`. MA3-GM-03 (`protractor`, `measure-angles`) and MA4-ANG-C-01 (`language-notation`).

## What was wrong with the old one
It put the protractor in place, lit up the right row of numbers and gave the answer. The one decision that matters, *which row do I read?*, was made for the class. A wrong reading was never seen, and there was nothing to drag to a purpose.

## One idea
**An angle is a turn, and the count starts at 0.** Find the 0 that is on the first arm, and count from there. "Use the inside numbers" is never a rule: it depends on which way the angle opens. A guess first (more or less than a square corner?) catches the wrong row every time.

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 About how big? | a square corner on the angle, then folded in half: estimate and name it | longer arms, the same angle | past a right angle: between which two, and about how much more? | "two acute angles make an obtuse angle": always, sometimes or never? |
| 2 Where does it go? | the centre mark, then the zero line, on either arm | a protractor in the wrong place, and what it says there | the arms are too short: carry them on; a smaller protractor says the same | the zero has snapped off: count from another number |
| 3 Which zero? | two numbers on the first arm: which one do you start from? | it opens the other way, and to 1° | "130° for that angle": how can you tell without measuring? | only one row is printed |
| 4 Past 180° | the arc goes round the outside: reflex | 360° take away the angle inside | a straight line and some more, or 360° take away: the same answer | no arc: which of the two angles is it? |

- **The class decides first** on every step, with a reply to every choice. A wrong reading is told where it came from (“That is the other row. You didn’t start there”).
- **Every tab ends in Explore**: drag an arm, the protractor or its turn (or use − and +, or the arrow keys). 15 kinds of challenge.
- **Your own**: any size, opening to the right or to the left.

## Built from
- Source `tools/tool-shell/src/reading-a-protractor.html` (`python3 build.py …` from `tools/tool-shell/`), store `mmt.whichZero.v1`, hook `window.__WZ__`.
- **New kit file `tools/relate/protractor.js`**. Its contract is at the top of the file. A step's answer can be checked from the picture: `onPr`, `rowV`, `crossPr`.
- Nothing is cut from this source: the quiz *Reading a Protractor* has its own engine.

## Checked
150 questions and 872 steps worked out again from the numbers printed in the picture; every step at nine screen sizes; drags with a mouse and with touch at five sizes; every challenge can be met; the largest text, the calculator open, full screen. Not yet tried on a real iPad or with a class.
