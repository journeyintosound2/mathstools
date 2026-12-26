# 100% of What? Percentages, GST, Profit and Loss (2026-12-26)

Stage 4 teaching tool, Phase 5 of the **Fractions, Decimals and Percentages series** (MA4-FRC-C-01: content statements `percentages`, `one-as-another`, and `multiply-divide` for fractions and decimals of quantities; NESA dot points 32 and 34 to 40 in the plan's list). Plan: project doc `claude/fractions-decimals-percentages-plan.md`. Design: `claude/percent-of-what-design.md`.

**One idea: a percentage is a percentage OF something, so say what 100% is first.** A percentage ruler sits beside a bar of the amount. Its 100% is pinned to the end of the whole. When the whole changes, the ruler stretches or moves, and the percentage changes even when the money doesn't.

- Page `interactive-tools/stage-4/number/percent-of-what/`, source `tools/tool-shell/src/percent-of-what.html` (edit it, then `python3 build.py src/percent-of-what.html ../../interactive-tools/stage-4/number/percent-of-what/index.html` from `tools/tool-shell/`). Store `mmt.percentOfWhat.v1`, test hook `window.__POW__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/pct.js`: the ruler (`rulS`), the bar (`amtS`), labels that keep apart, units (`sameU`, `readAmt`), how a percentage is built (`planP`), and `askV`, a question that leaves out a wrong choice worth the same as the right one. The Phase 6 quizzes will use it.

## The five tabs
1. **Part of what?** 45 min of a 2 h film. What is 100%? The same units, then a fraction, a decimal and a percentage. Then keep the 45 minutes and halve the film: the ruler shrinks and the percentage doubles. Medium has two parts and no whole (8 red and 12 blue marbles). Spicy goes past 100%.
2. **A percentage of it.** 35% of $80 from 10%, 10%, 10% and half of 10%, then 0.35 × 80: the ruler turns into decimals, with 1 where 100% was. Fractions and decimals of an amount are in the same tab (Jeff, 26 Dec), so 3/4, 0.75 and 75% are one picture. *Which is more money, 40% of $60 or 25% of $100?*
3. **Up and down.** Find the change, then add it or take it off; then × 1.2 or × 0.8 as the quicker way (Jeff, 26 Dec, in that order). Or what percentage change was it, and what is it going back? Spicy: up 20% then down 20%. The ruler moves to the second bar, because 100% has moved.
4. **Back to the start.** 80% is $60. Back to 10%, then 100%; to 1% when 10% doesn't fit; then ÷ 0.8. GST: the bar shows that the price is 110%, so 11 parts, and only then ÷ 11 (Jeff, 26 Dec).
5. **Profit and loss.** The ruler sits between the cost and the selling price and stretches from one to the other: $10 is 25% of the cost and 20% of the selling price. Spicy: *"The profit is 20%." 20% of what?* Two answers.

Explore on every tab has things to drag and a challenge (undo a 25% rise; lose exactly 4% with the same percentage up and down; find a profit where one percentage is double the other).

## Things to know
- Names, prices and contexts are made up. GST is 10%.
- Only easy numbers come up by themselves. In *Your own* any amount can be typed, so an answer that isn't exact has ≈, and 1% is written with more decimal places so that × 100 comes back to the right amount.
- A number written while something moves is true for where it is at that moment.
- Tempting mistakes (Settings, off): +20% and −20% cancel out; put the 20% back on; take 10% off to remove GST.
- One small change in `tools/relate/stage.css` (`flex:1 1 auto` in the sideways full screen rule): any tool built with it and the newest `shell.css` had a board 0 px wide on a phone held sideways in full screen.
- Left out, because they aren't in the dot points: simple and compound interest, ratio.

## Checked
About 420,000 answers, wrong answers, reasons and lines of working worked out again in Python with exact fractions, from 30,000 questions, with the right answer worked out from the question and not from the page: 0 faults. That check also found the faults that were put right: 1% rounded to the cent and then × 100 (now written with more places), and questions with only two choices because two wrong ones were worth the same. About 25,000 screens at eight sizes, in full screen, in large text and with the extra questions off: 0 faults. 9,500 random presses and drags in Explore, each compared with the numbers on the card, the ruler and the bar: 0 faults. Every handle dragged with a mouse and with real touch at four sizes. About 960 typed questions; the ones it can’t draw are refused with a reason. Not tested: a real iPad, or a class.
