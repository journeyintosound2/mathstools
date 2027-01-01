# Slide It or Turn It? Angles on Parallel Lines (rebuilt 2026-12-31)

The first of the older teaching tools to be brought up to the standard of the newest ones (Jeff, 31 Dec: "audit all of the other tools and bring them up to the same quality as our more recent tools"). The audit and the order of the work: `docs/older-tools-audit.md`.

It was *Angle Relationships on Parallel Lines* (June 2026), at the **same address**: `interactive-tools/stage-4/measurement-space/angles-parallel-lines/`. MA4-ANG-C-01 (`transversals`). The tabs are in the old order, so links with `?tab=1` to `?tab=4` still open the right idea.

## What was wrong with the old one
It showed the pair, drew a letter F or Z over it, and gave the answer. The class never chose anything, "it makes an F" stood where a reason belongs, the lines were always parallel, and nothing showed *why* the angles are equal.

## One idea
**The angle is on tracing paper. It moves, and its size doesn't change.** The same idea as its quiz and worksheet, *Parallel Lines: Slide, Turn, Explain*.

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Slide it (corresponding) | slide it along the transversal: why does it fit? then what would change x | three names, one move | the second line is turned: what happens to the fit? | the two angles are given: are the lines parallel, and where do they meet? |
| 2 Turn it (opposite, alternate) | half a turn on the spot: opposite angles, parallel or not | half a turn about M, the middle of the piece between the lines | Ana slides and then turns, Ben turns about M: whose way is right? | alternate angles that differ: do the lines meet? |
| 3 Beside it (co-interior) | slide it beside its partner: a straight line | could they ever be equal? | one is a number of times the other | they don't add to 180°: on which side do the lines meet? |
| 4 All eight | one angle gives you all eight | a, b and c, each with its reason | only two sizes, from a total | the lines aren't parallel: which can you still find? |

- **The class decides first** on every step, and every choice has its own reply. F angles appear only as a tempting mistake ("a letter helps you find a pair; it isn't a reason").
- **Lines that aren't parallel** are in every tab at Medium or Spicy. The picture steps back until they meet: the part that misses is exactly the angle where they meet, and they meet on the side where the two angles add to less than 180°.
- **Every tab ends in Explore**: drag the end of the transversal, the end of the second line, or the tracing; or use − and +, or the arrow keys. 8 challenges a tab.
- **Your own**: the blue angle from 25° to 155°, and a second one 4° to 20° out for lines that aren't parallel.

## Built from
- Source `tools/tool-shell/src/angles-parallel-lines.html` (`python3 build.py …` from `tools/tool-shell/`), store `mmt.slideItTurnIt.v1`, hook `window.__SIT__`.
- **New kit file `tools/relate/tracing.js`**: two lines, a line across them, and an angle on tracing paper. Its contract is at the top of the file.
- Nothing is cut from this source: the quiz has its own engine (`tools/parallel-lines-quiz/parts/m1_lines.js`).

## Checked
415 questions worked out again another way (every size measured in the picture, the side the lines meet on from geometry), every step at nine screen sizes, drags with a mouse and with touch at five sizes, the largest text, the calculator open, full screen. Not yet tried on a real iPad or with a class.
