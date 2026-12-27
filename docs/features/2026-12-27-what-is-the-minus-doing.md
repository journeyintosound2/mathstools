# What Is the Minus Doing? Adding and Subtracting Integers (2026-12-27)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Computation with Integers series** (MA4-INT-C-01: content statement `add-subtract`). Plan: project doc `claude/integers-stage-4-plan.md`. Design: `claude/what-is-the-minus-doing-design.md`.

**One idea: a minus sign says one of three things.** This number is negative, take something out, or the opposite of. All three send you the other way.

- Page `interactive-tools/stage-4/number/what-is-the-minus-doing/`, source `tools/tool-shell/src/what-is-the-minus-doing.html` (edit it, then `python3 build.py src/what-is-the-minus-doing.html ../../interactive-tools/stage-4/number/what-is-the-minus-doing/index.html` from `tools/tool-shell/`). Store `mmt.whatIsTheMinusDoing.v1`, test hook `window.__WMD__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`, `?pictures=both|arr|til`.
- New kit part `tools/relate/zpairs.js`: arrows above a number line, and tiles of 1 and −1 under it, each tile under the step it matches.
- New kit part `tools/relate/places.js`: the thermometer, the sea, the building and the bar of money, moved out of How Far, Which Way?. That tool was built again: 558 of its pictures were compared with the old ones, and none is different.

## Jeff's decisions (27 Dec)
- −5 − (−3) is read aloud as "negative 5 **subtract** negative 3". "Minus" is only the name of the symbol.
- **Arrows and zero pairs, side by side**, so that a class can compare the two. (The plan had tiles only as an optional second view.)
- The tabs should work while the opening question card is up, in every tool (below).

## Arrows and zero pairs
A tile of 1 or −1 sits under each step of an arrow. So a zero pair (a 1 and a −1) is one step one way and one step back, and both pictures say the same thing at every moment. In 5 − (−3) there is no −3 to take out, so 3 zero pairs go in: 3 steps right and 3 steps back, still at 5. Take out the three −1s, and three 1s stay. The last step starts at 5 again and turns the arrow for −3 round: it lands on the same three steps.

The switch at the bottom left of the board (Both, Arrows, Zero pairs; key Z; also in Settings) can be used in the middle of a question. The words change with it, and it stays at the step that does the same work.

## The five tabs
1. **What does it say?** Name the job of each sign, then read it aloud. Mild: from words to signs. Medium: −(−4), the opposite of negative 4; one sign that can be read both ways. Spicy: count the signs that do one job; −x when x is negative.
2. **Put it in.** Positive or negative? Put in both numbers, find the zero pairs, see what is left, and say which number decides the sign. Spicy: −6 + ? = 2.
3. **Take it out.** More or less than you started with? Are they there to take out? If not, put in zero pairs, then take them out, then the arrow that turns round. A pattern (5 − 2, 5 − 1, 5 − 0, 5 − (−1)) at Mild and Medium. Spicy: 5 − ? = 8.
4. **Story to sentence.** Temperature, sea level, a lift and money. Which two of start, change and end does the story give? Which number sentence says it? Then find it on the line. The end, the change, the start, or how far apart two values are. Spicy: from a number sentence to the story that fits it.
5. **Same or different?** Two that look alike: 5 − (−3) and 5 + 3; −4 − 3 and −(4 + 3); 7 − 2 and 2 − 7. Then always, sometimes or never, for any positive whole numbers a and b (12 pairs).

Explore on every tab: drag the ends, put in or take out, play it again, make a sign say what you want, make a story; challenges. *Your own*: a sum such as −5 − (−3), a story, or a pair with your numbers.

## A tab under the opening card can be chosen
The dark cover behind the opening question card hid the tabs from a click. One line in `tools/relate/stage.js` passes a click on a tab to that tab. This tool and How Far, Which Way? have it. The other 100 teaching tools with this card get the same line from `Claude outputs/lane2/tabs-under-card.py "<repo>" check | go` (safe to run twice; it goes into the sources with their own copy of the stage too). Tested on a copy of all 102 tools with a mouse and with touch: 880 tab clicks. On a 1366 × 768 laptop the card of seven tools is so tall that it covers a tab or two; those tabs can't be seen or chosen until Start, as before.

## Things to know
- "Two negatives make a positive" is never said. Neither is "smaller" for a number: it is less, or it has the smaller size.
- Above 12 the tiles join into one bar with its number on it.
- In a story with a missing start, the thermometer and the money bar show only what the story has told us so far.
- The three older integer tools are as they were. Until Phase 5, this tool's Practise menu offers their worksheet and quizzes.
- Tempting mistakes (Settings, off): −7 + 4 = −11, 5 − (−3) = 2, and an answer that gives the change instead of the end.

## Checked
- About 8,900 questions from the bank and 5,300 typed ones were answered again from the words on the page only, in another language, with about 3,500 first guesses that are judged later: 0 wrong. (It first found one typed question where a wrong choice was also right: −8 − (−8).) 1,190 wrong answers were planted in that check: it caught 1,134; the other 56 were two kinds of question whose choices are only words, and those were read by eye.
- About 8,800 screens at seven sizes, in full screen, with the side panel off and with large text: no words on top of each other and nothing cut off. On a phone held sideways one opening card is taller than the screen and scrolls, as in the other tools.
- 4,860 explore cards after presses at random, with what the card says worked out again each time: 0 wrong. 522 drags to a named number at four sizes, three of them with real touches: 0 wrong.
- 960 challenges: every one can be done, and none is done already when it is given. 38 entries in *Your own* at two sizes, the wrong ones refused with a message that says what to change.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 3, Why Is It Positive? (multiplying and dividing integers).
