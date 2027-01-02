# What's the Difference? Measuring Angles with a Protractor (2 January 2027)

`interactive-tools/stage-4/measurement-space/reading-a-protractor/` (the same address). MA3-GM-03 (`protractor`, `measure-angles`) and MA4-ANG-C-01 (`language-notation`). It takes the place of *Which Zero?* (31 December 2026), which took the place of *Protractor Angle Explorer*.

## Why it was made again
Jeff, 2 January 2027:
1. The older tool let you pick the protractor up, turn it, and drag the arms. That went on 30 November 2026, when the tool became a list of steps, and the rebuild of 31 December didn't bring it back. It felt like a quiz that runs on Next.
2. **The size of an angle isn't a number read from the correct side. It is the difference between the two numbers that the arms point to.** Starting at 0 is only the easiest way, because there is nothing to take away.

*Which Zero?* had the second idea backwards: a class that said "you can start from 180" was told it was wrong. 180 − 130 is 50.

## How it works
- **Everything can be picked up**: the protractor (drag it), its turn (the red knobs, or a second finger), the end of either arm, and the whole angle. The centre mark catches on the corner when it is close. There are buttons and keys for everything too.
- **From [35] to [87] is [52°].** Each number can be pressed to cover it or show it. Once the difference is showing it stays, so the class sees the two numbers change and the 52 not change.
- **Our readings**: keep one, turn the protractor, keep another. After three, the card asks what is the same in every row.
- **Two rows, one size.** Each arm has a button for its row. Read both from the outside row and the difference is the same. Read one arm from each row and you get Sam's mistake, 128° for 52°.
- **Straighten the edge**: the rim of the protractor unrolls into a number line with both rows on it. Turn the protractor and the green piece slides along, always the same length. It is the same idea as *Constant Difference*, and the two tools lead to each other.
- **Try this**: 32 things to try, at four levels, and any way that works is right. The card says so when it has been done. Nothing has to be pressed to go on.
- **So how do you measure an angle?** Four lines, for the end of the lesson.

| | Sweet (tens) | Mild (fives) | Medium (1°, numbers covered) | Spicy |
|---|---|---|---|---|
| Measure | put it on; keep three; nothing to take away; from the other arm | start from 30; both rows; the blue arm on 180 | the 0 has snapped off; make Sam's mistake; slide the centre off the corner | the numbers add to 180; one is double the other; how far can it turn? |
| Make | 40°; again with no arm on 0; both numbers past 90 | blue arm on 30; two places for the orange arm; a right angle without 0 or 90 | 17 and 94, say it first; move both on by 30; one arm on 180 | the biggest angle a broken piece can measure; two numbers that add to 200; by eye, then measure |
| Past 180° | measure the other part, then take it from 360° | a full-circle protractor: 0 on one arm, then on the other | when is the gap the marked angle? when does it jump? | no arc: which two angles could it be? |

## The questions
The questions of 31 December are on a page of their own, `questions.html` (the Questions tab; source `tools/tool-shell/src/protractor-questions.html`). Changed there: *Read it* starts with both rows giving the same size, and then which is easier; every reply that said "that is the other row" now says where the other arm is on that row, and takes away; a protractor whose zero line isn't on an arm is no longer called wrong; and one question had two right answers ("which number is the second arm on?").

## Built from
- Source `tools/tool-shell/src/reading-a-protractor.html` (`build.py`, from `tools/tool-shell/`). Plain SVG on the tool shell: no steps and no `tools/relate/` stage. Hook `window.__PRO__`, store `mmt.protractor.v1`. Links: `?tab=1..3`, `?level=`, `?a=52`.
- What can be held is never drawn again while it is held: only its `transform` changes (`drawHold`). The numbers, the gap and the edge are drawn over it (`drawOver`), and can't be pressed.
- A finger on something that can be held doesn't scroll the page; a finger on the empty board does (a `touchstart` that isn't passive; `touch-action` on shapes inside the SVG didn’t stop the scrolling).
- Both readings are rounded together (`info`), so the difference is exact at every moment of a turn.

## Found on the way
Turning a protractor about its own centre never changes the gap, even when the centre is off the corner; only sliding it does. A first version of one thing to try said the opposite, and the test that had to do it by hand couldn't.

## Checked
All 32 things to try were done by dragging, with a mouse and with touch, at four sizes. 830 pictures after random drags and presses were measured again from the page (arms, printed numbers, tiles): every number and difference was right. 1,700 layouts at nine sizes, down to 1280 × 600. Two fingers, keys, full screen, largest text. Not tried on a real iPad or with a class.

## Teaching order
Stage 4 Angle relationships, step 1: Measure and Make are the main parts now, and a student might say "From 35 to 87 is 52. I can start anywhere."
