# How Is It Changing? Rates of Change, and the lesson Pour, Measure, Plot (25 Dec 2026)

Stage 5 Path teaching tool with a practical lesson. **Phase 4 of Variation and Rates of Change.** MA5-RAT-P-02, all three ideas:
`constant-rate`, `variable-rates`, `construct-graphs`.

`interactive-tools/stage-5/algebra/how-is-it-changing/`, built from `tools/tool-shell/src/how-is-it-changing.html`:

```
cd tools/tool-shell && python3 build.py src/how-is-it-changing.html ../../interactive-tools/stage-5/algebra/how-is-it-changing/index.html
node tools/build-links.mjs --page interactive-tools/stage-5/algebra/how-is-it-changing/index.html
```

Kit: `tools/relate/`. STORE `mmt.howIsItChanging.v1`. Hook `window.__HIIC__`. No Firebase.
Design doc: project doc `claude/how-is-it-changing-design.md`.

## The one idea
**Two questions make the name.** Which way does it go: up or down? What do its steps do: get bigger, get smaller, or stay the same?
The steps slide straight down from the graph and stand in a row on the axis. That row is the reason for the name.

## The tabs (keys 1 to 5)
1. **Constant.** Every step is the same, so the gradient is the rate of change. Direct variation has a constant rate too, and it starts at 0. What would bend the line? (Not a different start, and not looking more often.)
2. **Name it.** Predict when it changes the most, watch it, then the two questions. Going further: the same story told the other way (height, then distance fallen), and graphs in two parts, where fastest is steepest, not highest.
3. **Take a trip.** A graph, a road and a speedometer move together. The board zooms in on a curved part so its steps can be seen.
4. **10 more.** From 50 to 60 km/h saves 2 minutes on 10 km; from 100 to 110 saves about 33 seconds. Inverse variation decreases at a decreasing rate, and direct variation increases at a constant one.
5. **Draw it.** Draw the graph from its words. The tool says what to change. Then Zoe's graph: what does it say?

URL options, for one visit: `?tab=1..5&lvl=a|b|c&id=<story>`. Your own: a rate (tab 1), a list of measurements (tab 2), a trip (tab 4).

## Rules to keep
- **"Rate" means its size** (Jeff's plan, 25 Dec). *Decreasing at a decreasing rate* means that the steps get smaller. A calculus student would say the rate of change is negative and increasing: that is a note for the teacher, not something on the board.
- **No tangents.** The steps do the work.
- **The speedometer has a needle between slow and fast, and no numbers** (Jeff, 25 Dec).
- **A drawing is checked for three things only:** where it starts, which way it goes, and where it is steepest (Jeff, 25 Dec).
- **Nothing here makes speeding look worthwhile.** Tab 4 is about how little time is saved.
- **Real numbers.** Sunflower heights: Reed and Holland, 1919, to the nearest centimetre, from their first measurement (day 7) and every 14 days after it. The home loan: $500 000 at 6% a year over 30 years. The tide: the rule of twelfths, said only after the class has predicted.
- **Measured numbers are never exact.** `kindM` lets a step be out by a little. `twoM` sees straight sides and then a neck (about the same, then bigger) as two parts, with two names.

## Pour, Measure, Plot (`lesson-plan.html`)
55 minutes. Page 1 the plan, with the four graphs to expect and heights to use if there is no water. Page 2 the student sheet. Page 3 the graph that goes on the wall, with a letter and no name.
The expected heights were worked out from the shapes drawn on the page (inside radius at each height), so a real container will differ, and the page says so.

## Learned here, worth using elsewhere
- **A live card that changes height moves the graph under a finger.** On a phone the card sits under the graph, so one more line of words made the graph 18 pixels shorter in the middle of a drag. Give the words a fixed space (`.vSay.ln2`), and don't change a card at all while something is being drawn (`still()`). Test it: step a hand through its whole range and check that the graph's box never changes.
- **A field name used twice.** `k` was "thousands of dollars" in one list and the constant of variation in another, so 20 L was shown as "$20 000" in one story. It only showed when every answer was read as words.
- **Check the source, not the memory of it.** The first sunflower list had a height for day 0. The table starts at day 7.
- **A unit must never get a capital letter.** "mL" became "ML", which is a megalitre.
- **The question card can give the answer away.** The tide card listed the twelfths above "When will it change the most?"
- **A drawing that stops just short of the edge should carry on the way it was going**, not go flat.
