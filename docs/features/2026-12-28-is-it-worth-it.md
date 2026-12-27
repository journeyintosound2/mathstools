# Is It Worth It? Best Buys, Speed and Other Rates (2026-12-28)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01: content statement `rate-problems`, dot points 10 and 11, and the way into `distance-time`, dot points 12 to 14). Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/is-it-worth-it-design.md`.

**One idea: a rate is a pair that stays together, so the zeros go together too. To compare two rates, make one amount the same. If the zeros can't go together, doubling fails and it isn't a rate.**

- Page `interactive-tools/stage-4/ratios-rates/is-it-worth-it/`. Source `tools/tool-shell/src/is-it-worth-it.html` (edit it, then `python3 build.py src/is-it-worth-it.html ../../interactive-tools/stage-4/ratios-rates/is-it-worth-it/index.html` from `tools/tool-shell/`).
- Store `mmt.isItWorthIt.v1`, test hook `window.__IWI__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/trio.js` (after `rates.js`): three lines that share one, a price whose zeros are apart, two lines that stand up into a graph, and the packets.
- No quiz or worksheet of its own until Phase 5.

## Jeff's decisions (28 Dec)
- **Best buys: the class chooses** whether to make the size or the money the same, with **cost for 100 g first**. The choice is from Medium. Sweet makes the packets the same size; Mild finds the cost for 100 g.
- **"Is it a rate?" starts at Medium,** because "everything doubles" is such a common mistake. With the level on Sweet or Mild this tab gives a Medium question, and Settings says so.
- **The last tab stands the lines up** into a distance–time graph, and then links to Walk the Graph.

Kept from before: no speed triangle, no cross-multiplying; Walk the Graph stays the distance–time tool.

## The five tabs
1. **Best buy.** Both packets **share the line in the middle**: A's cost goes above it and B's below. So one place on that line is the same size for both. Slide the marker back to 100 g and read up and down. From Medium the class can share the money line instead, and slide back to $1. Then *Now the other way* shows the other picture: 100 g costs $0.80 or $1, and $1 buys 125 g or 100 g. **One wants the smaller number and the other wants the bigger one.** Spicy: 6 × 250 g, buy 2 get 1 free, or 1.2 kg against 500 g; and *Is it the one to buy?* when most of it would go off.
2. **Speed, distance, time.** What are you looking for? *80 km/h isn't a mark, it is a pair: 80 km with 1 h.* Then the same lines find any of the three. Mild: 2.5 h is 2 h 30 min, not 2 h 50 min. Medium: 45 min, through a stepping stone. Spicy: 1 h 20 min, or there at 60 km/h and back at 40 km/h: 48 km/h, not 50, because more of the time is at 40.
3. **Rates around us.** Sweet: which **1** do people use? 18 beats in 15 s is also 1.2 in 1 s and 4320 in 1 h. All true; people say 72 a minute. Mild: per 100 (petrol, food labels). Medium: you know the litres, so find what goes with 1 L. Spicy: **two rates that share an amount** (km and litres, litres and dollars): two pairs of lines slide together into three.
4. **Is it a rate?** Drag each story: *does it double?* A rate lines up. Shirts on a clothes line, a song and a bus trip lean, because only one amount doubled. Painters cross. Or a taxi: $4 to get in, then $3 for each km. **Slide the money line until $4 is above 0**: every pair lines up, and the two zeros aren't together. $19 doesn't become $38, because only the $15 doubles. Spicy: two trips, find what is paid first.
5. **Stand it up.** Take hold of the end of the km line and **swing it up**. Every pair stays joined and becomes a point. Join them: what goes with 1 h is how steep it is. A stop is flat, the steepest part is the fastest, coming home goes down. Spicy: the average speed, stop included.

Explore on every tab, with challenges: change a price until the two are the same value; find any of the three; six everyday rates; make doubling work; drag the corners of a trip. *Your own* on every tab (catalogue prices are fine: costs are rounded to the nearest cent and marked ≈).

## Things to know
- **The choice in Medium and Spicy changes the rest of the question.** `q.way` is `"g"` or `"$"`; choosing on the step `same` works the question again from there (`onVote` in the tool).
- The top and bottom lines in tab 1 have their own scales (each packet has its own price), so compare the numbers, not how far along they are. Along the middle line the two packets have one scale.
- In tab 5 the two lines are drawn to match the first speed, so a steady trip lines up all the way, as in tab 4. A trip that comes home has its own scale: its pairs cross, which is the reason to stand the line up.
- *Which 1 do people use?* is asked, not "which is best?", because all three are true.
- The heights, sprints and prices are made up. "About 165 cm" at 20 and "about 33 s" for 200 m are only there to show that they don't double.
- ACCC (unit prices): large supermarkets show a price per 100 g or 100 mL for most groceries, but drinks are per litre and fruit, vegetables and meat are per kilogram. So the packets are things that are sold by the 100 g or 100 mL.
- Tempting mistakes are off until they are switched on: "$1.25 is more than $1.15, so it is better", "it has the lower price", 200 × 80 for a time, a graph read as a hill.

## Checked
- 26,100 questions and 2,100 typed ones, worked out again in Python from the words on the page (about 1.5 million checks): 0 wrong in the final build. 2,000 wrong answers planted: every one that is worked out with numbers was caught; the fixed-wording questions were read by eye.
- About 8,500 screens in the final build at seven sizes, a phone held sideways, full screen, the side panel off and larger text: no overlaps, nothing cut off. 4,800 Explore cards after random presses and drags: what the card and the board say is right every time.
- 696 drags (cards, markers, the money line, the line that swings up, the corners of a trip) at four sizes, three with simulated touch: 0 wrong. 921 joins between steps: no jumps.
- **Not tested:** a real iPad or interactive whiteboard, or a class.
