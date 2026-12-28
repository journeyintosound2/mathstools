# Every double number line is one line (28 December 2026)

Jeff: "instead of having two separate lines for the double number line, can we make it so that it is one single line and putting the values above and below". The model is the one-step equations double number line.

**The rule for anything new:** a double number line is ONE line. The first amount is written above it, the second below it, and a full mark crosses the line at each pair. The same move is drawn above and below. Never draw two lines one above the other.

- **Three amounts** (paid hours and hours worked, years and months, two rates that share an amount): the shared amount is written ON the line on a white patch, one of the others above and one below.
- **Names of the amounts** sit at the left end, above and below. The zero stays where it is; a box near it moves along with a leader line.
- **A line that stands up into a graph:** the amounts above the line stand up from their own zero (Is It Worth It?, One Line, Two Units, Start and Step).
- **A price with something to pay first** (the taxi): the money above slides along the one line, with an amber stretch between the two zeros.

## Changed
- **Kit:** `tools/relate/dnl.js`, `rates.js`, `trio.js` (README rows updated).
- **Teaching tools:** Can You Stack Them?, Is It Worth It?, What Is One Box Worth?, Earning Money, Commission Piecework and Royalties, Leave Loading, Simple Interest, Compound Interest (the small simple interest picture), Paying Over Time (the rate picture), Absolute and Percentage Error, Same Shape Any Size (the ratio picture in the side panel), Start and Step (stories, °C and °F), One Line, Two Units.
- **Student quizzes** rebuilt from those tools: Earning Money, Commission, Leave Loading, Simple Interest, Compound Interest, the Magnitude family, Same Shape, Geometrical Figures B (Areas and Volumes, Mixed), Linear Relationships (Start and Step, Parallel and Perpendicular, Mixed), Conversion Graphs, Rates of Change Mixed.
- **Worksheet creators:** Earning Money, Commission, Leave Loading, Simple Interest, Absolute and Percentage Error, and three whose engines hold the picture (Same Shape, Congruent and Similar Triangles, Linear Relationships). On paper a pair takes about 16 mm instead of 31 mm, so more questions fit on a page.
- **Revision Generator:** the double number lines in `engines/fdp/fdp-engine.js` and `engines/rates/rates-engine.js`.

Already one line, so left alone: the equations double number lines, Keep It True, Unit Conversion, Fraction to Percentage. Not changed: `earning-money/index-1.html` (an old copy that nothing links to) and the Adventure game's own copy of the rates engine.

## Put right on the way
- **Revision Generator:** the two double number line questions printed their own answer on the line. The rates one now shows the pair in the question and a "?"; the percentage one shows 0 and 100% only, with ten marks when the percentage is a multiple of 10.
- **Absolute and Percentage Error quiz:** a long thermometer, ruler or scale ran out of its box and over the question. It now stops at the edge.
- **Finance pictures with three amounts:** the zeros show together or not at all, so "1 h" can't sit over a lone "0".

## For the site build
The engines and `mmtToolRegistry.js` / `toolLinks.js` changed, so their `?v=` stamps need the usual re-stamp.
