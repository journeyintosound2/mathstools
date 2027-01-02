# How Big Is the Bit? Circumference and π (rebuilt 2027-01-02)

Older tools, phase 7, first half (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/measurement-space/circumference-of-a-circle/`. It was *Circumference of a Circle* (Sep 2026, and refined with Jeff on 29 and 30 Nov). The old name stays in the search words. MA4-LEN-C-01 (`circles`).

## What was kept, and what was wrong
Kept: three diameters wound on with a gap, a wheel the class rolls, the line that is pulled ten times wider about π, a string whose two ends are looked at close up, and **every number worked out exactly** (π is held to 130 decimal places; a typed number can have 100). What was wrong: after the rolling, the class watched it zoom and read what it said.

## One idea
One turn is **3 diameters and a bit**, and the bit never lands on a mark.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Find the number | Wrap three strings on, close the gap with a fourth, roll the wheel | Pull the line wider: which tenths, then which hundredths? | Will it ever land on a mark? 3.125 does | 10 ÷ 3 never lands either, but it repeats. Does π? |
| 2 Test a number | Drag the string's end until it closes: 3.1 is short, 3.2 is long | Hundredths, then thousandths: which digits are certain? | 3.14 or 22/7: which is closer? | Find a closer fraction. Does any fraction close it? |
| 3 Close enough? (new) | Ribbon round a plate: will 3 do? | Add digits until it's less than 1 mm out | 100 times as wide: how many more digits? | A rope round the Earth: 10 decimal places |

## Hands first
Jeff said on 2 January that the newer tools had started to feel like a quiz that a teacher talks a class through. So here the class **does it first, and answers afterwards**:
- Every question has a part that is done by hand (in *3.14 or 22/7?*, pulling in until the two ends can be seen apart): wrap, roll, pull the line wider, drag the string's end, add a digit. The card says what to do and reads out what is happening. The step is finished when they get there.
- Everything that can be dragged has a button that does the same, and **Show me** does it for them.
- **Explore is on the opening card** (or press X): straight to the board, with nothing to answer. Wrap, roll or zoom; seven numbers to pull in on; challenges; and the facts about π that were in the old tool.
- On a phone the board is the same height for every step, so nothing jumps.

## Where it stops
Any circle, and polygons inside and outside it: *Is It Always 3 and a Bit?* Using the circumference, and working backwards: *How Many Turns?*

## Built from
- Source `tools/tool-shell/src/circumference-of-a-circle.html` (the old page had none), store `mmt.bigBit.v1`, hook `window.__BIT__`.
- **New kit files**: `tools/relate/roll.js` (a wheel on a line, a string round a circle, two ends to scale with a ruler; exact numbers near π) and `tools/relate/hands.js` + `hands.css` (steps done by hand, for any tool).
- The facts: NASA JPL, *How Many Decimals of Pi Do We Really Need?* (15 places; about 40 for the observable universe); MacTutor, *A history of Pi* (William Jones 1706; Lambert 1761); Archimedes, *Measurement of a Circle* (3 10/71 < π < 3 1/7); Zu Chongzhi (355/113). 100 decimal places were known in 1706 (John Machin).
- The quiz and the worksheet creator have their own engines and are as they were, except that the worksheet creator names the tool.

## Checked
Every question and about 40 typed ones worked out again from the words on the page, with π worked out separately to 150 places; three mistakes were planted to see that the check finds them. Every step at nine screen sizes; every hand step dragged to its end with a mouse and with touch at four sizes; 1,440 presses at random; the largest text, the calculator open and full screen. Not yet tried on a real iPad or with a class.
