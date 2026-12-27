# Can You Stack Them? From Ratios to Rates (2026-12-28)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01: content statement `simplify-rates`, dot points 7 to 9, and the start of `rate-problems`). Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/can-you-stack-them-design.md`.

**One idea: if one box fits both amounts, they stack, and that is a ratio. If it can't, each gets its own line, with the zeros together, and that is a rate.** From then on a rate is a pair of marks that slide together.

- Page `interactive-tools/stage-4/ratios-rates/can-you-stack-them/`. Source `tools/tool-shell/src/can-you-stack-them.html` (edit it, then `python3 build.py src/can-you-stack-them.html ../../interactive-tools/stage-4/ratios-rates/can-you-stack-them/index.html` from `tools/tool-shell/`).
- Store `mmt.canYouStackThem.v1`, test hook `window.__CYS__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`, `?rates=speed` (speeds only, tabs 2 to 4).
- New kit part `tools/relate/rates.js` (after `dnl.js`): the stories and units of rates, `80 km/h` and `80 km per hour`, a ratio table, and the whole picture on two lines. Phase 4 uses it.
- No quiz or worksheet of its own until Phase 5.

## Jeff's decisions (28 Dec)
- **Students drag each pair** onto the stacked bars or the two lines.
- **Both unit rates** (80 km in 1 h, and the time for 1 km) start at Medium.
- **3.6 appears only at the end of Spicy**, as something the class finds.

Kept from before: along first, then what goes with 1, then across; no speed triangle, no cross-multiplying; Walk the Graph stays the distance–time tool.

## The four tabs
1. **Stack or line up?** A story with two or three pairs in it. *160 km of highway and 80 km of small roads* stack: 2 : 1, no units needed, and together they make 240 km. *240 km and 3 h* don't: a box would have to be 1 km and 1 h at the same time. *30 min and 3 h* look different but stack once 3 h is 180 min. Then: which one still makes sense with the units left out? Spicy: tricky pairs (a ramp, 25 g of sugar in 250 mL, 3 goals in 90 min), or one amount that has to be put in a ratio and then in a rate.
2. **What goes with 1?** Slide the pair back to 1 h along both lines. ÷ 3 on one line is ÷ 3 on the other. Write it with both units. Medium: 1.5 h needs a stepping stone (0.5 h or 3 h: both are right), or both unit rates (400 g for each dollar, $2.50 for each kilogram) and which one helps. Spicy: quarters, and why the two rates multiply to 1.
3. **Along, then across.** × 3 on both lines, or × the unit rate from one line to the other. Both land on the same mark. A ratio table grows beside the board. Medium: 4 kg to 6 kg by a stepping stone. Spicy: which way uses only whole numbers? Which of four pairs leans?
4. **New names.** 72 km in 1 h. 72 km is also 72 000 m, and 1 h is also 3600 s: nothing moves. Then ÷ 60 to 1 min and ÷ 60 to 1 s, looking 60 times closer each time: 20 m/s. Spicy goes the other way, and ends with a table where the class finds × 3.6 and says where it comes from.

Explore on every tab, with challenges: choose any two amounts from a day out; slide a pair; get to 14 kg with × and ÷ and *+ the first pair*; the same speed with other units on the lines. *Your own* on every tab.

## Things to know
- **A wrong place can be tried again,** as in What Is One Box Worth? The reason says why, and the right place isn't shown.
- **The slide is judged by where it lands.** Below Medium every mark is there to count. From Medium only 0 and the pair are marked, so the class judges how far back 1 is (5 or 6 hundredths of the line either way is near enough). *Marks* in Settings changes that. *Slide it for me* does it.
- Two rows of a ratio table are always in the order of the lines, amount on top, so km/h is the km line over the h line.
- A pair is drawn from its amount on the bottom line only, so it can't be drawn in two places. The one pair that "leans" is the wrong one, on purpose.
- *How can you tell?* The answer the tool gives is **"they can both be written in the same unit"**. Two things that are counted (36 girls and 24 boys) stack because both are students. In *Your own*, the class types the one name for both; without one it is treated as a rate.
- "Which way uses only whole numbers?" is asked, not "which way is easier?", because the second can be argued.
- Amounts are made up. Speeds are ones a car, a train, a bike or a runner could do.
- Tempting mistakes are off until they are switched on: dividing the wrong way round (0.0125 km/h), adding the same to both lines, and rounding too soon.

## Checked
- 9,600 questions were answered again from the words on the page only, in another language, with every sum, every change of units and the working: about 461,000 checks, 0 wrong. 638 typed ones too. 2,000 wrong answers were planted in that check. It found all of the ones that are worked out with numbers; the questions with fixed wording were read instead.
- 384 drags of the cards and of the pair, to right places, wrong places and near misses, at four sizes, three of them with touch: each one landed as it should, and could be done again after a miss.
- About 10,000 screens at seven sizes, in full screen, with the side panel off, on a phone held sideways and with large text; 6,480 Explore cards after random presses and drags, with what they say worked out again; 741 joins between one step and the next.
- Not tested on a real iPad or an interactive whiteboard, or with a class.
