# What Is One Box Worth? The Stacked Bar Model (2026-12-28)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01: content statement `ratio-problems`, dot points 4 to 6). Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/what-is-one-box-worth-design.md`.

**This is the Stacked Bar Model, rebuilt at its own address.** `interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/` keeps its student quiz, its worksheet creator, every link to it and every past result. Nothing in the quiz or the worksheet changed.

**One idea: find which boxes the amount goes with, then find one box.** The old page put the amount in the right place for the class. Now the class puts it there.

- Source `tools/tool-shell/src/stacked-bar-ratio.html` (edit it, then `python3 build.py src/stacked-bar-ratio.html ../../interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/index.html` from `tools/tool-shell/`). The page used to be a one-file page edited by hand; it isn't now.
- Store `mmt.whatIsOneBoxWorth.v1`, test hook `window.__WBW__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`, `?know=part|gap` (tab 3).
- New kit parts: `tools/relate/worth.js` (the amount on a card, the places it can go, what the boxes are worth) and `tools/relate/dnl.js` (a double number line, which Phases 3 and 4 use).

## Jeff's decisions (28 Dec)
- **The amount is dragged before anything is worked out, at every level.**
- **Three shares start at Medium.**
- **The page's own Quiz mode is gone**, and Demo and Practice with it. The student quiz, which saves results, is in the Practise menu.
- **Ratio Splitter** (`divide-a-ratio/`) is off the Stage 4 list and the homepage, because Phases 1 and 2 do its job. Its link still opens.

## The five tabs
1. **Where does it go?** Mia and Zoe share some prize money in the ratio 2 : 3. *Altogether they get $60. Zoe gets $60. Zoe gets $60 more than Mia.* The same $60 goes in three places, and one box is worth $12, $20 or $60. At the end the three $60s are laid side by side and cut: fewer boxes, so each one is worth more. Spicy: the card is placed already. Which story is it?
2. **Share it.** The total is known. Two shares, then three; money and measures; 2 L in the ratio 3 : 5, where millilitres are easier. Spicy: the total isn't told (a triangle, a straight line, a day, half of a perimeter), or the ratio comes first (a raffle prize shared by what each one paid). Two checks: the shares must add up **and** be in the ratio.
3. **Part or gap.** One share is known, or the difference is. In Settings, *You know* chooses one of them. Spicy: *Mia gets 2/3 as much as Zoe*, so the ratio comes first.
4. **Mixes and changes.** How much more blue to match the tin. How much you can make before something runs out: share each amount between its own boxes, and the smaller box is the one that works. A club of 30, then 6 more juniors: 6 juniors is 1 box, not 6. Spicy: before and after, with only the change known.
5. **Too many boxes.** At 1 : 25 000 nobody can draw the boxes, so the two bars become two lines with their zeros together. Map to real life, real life to map, and find the scale.

Explore on every tab, with challenges. *Your own* on every tab: a ratio and an amount, one part or the difference, a mix, a scale.

## Things to know
- **A wrong place can be tried again.** It is explained with the sentence it would mean ("That would mean *Zoe gets $60*…"), and the right place is not shown. Pressing Next puts the card in the right place.
- The card can be dragged with a mouse or a finger, a place can be tapped, or a button chosen.
- Below Medium the board shows the division before the answer. From Medium it doesn't.
- Tempting mistakes are off until they are switched on: dividing by every box when the amount is only one part; dividing by one person's boxes when both share it; keeping the numbers the same distance apart in a mix; reading a scale in metres.
- For three people, the gap is always up to the longest bar, so there is only one gap for each name.
- Amounts are made up. There is never more cement than sand.
- Until Phase 5, its student quiz and worksheet cover sharing, one part and the difference for two people. Three shares, mixes and scales aren't in them yet.

## Checked
- 9,600 questions were answered again from the words on the page only, in another language, with every sum in the working and the reasons: about 131,000 checks, 0 wrong. 315 typed ones too. 2,500 wrong answers were planted in that check. It found all of the ones that are worked out with numbers; the questions with fixed wording were read instead.
- 448 drags of the card, to every place, right and wrong, at four sizes, three of them with touch: each one landed where it was dropped.
- About 10,000 screens at seven sizes, in full screen, with the side panel off, on a phone held sideways and with large text: no words on top of each other and nothing cut off.
- 4,200 cards after presses and drags at random in Explore: what each says was worked out again, 0 wrong.
- Nothing jumps between the end of one step and the start of the next (827 joins).
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 3, *Can You Stack Them? From Ratios to Rates*.
