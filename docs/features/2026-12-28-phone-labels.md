# Small labels on phones (2026-12-28)

Jeff asked for the small labels on phones in the older tools to be fixed. Every teaching tool draws its board to fit the screen, so on a phone the words on a board shrink with it. Measured first: all 151 teaching tool pages at 390 × 844, every tab and up to 14 steps of each (4,567 screens). 100 of them had some words under 9 px, 53 had some under 7 px.

## Two parts
1. **`assets/phone-labels.js`**, one small script in every teaching tool page (`tools/build-links.mjs` writes the tag, stamped `?v=`, in the links block). On a phone only (700 px wide or less, or a phone held sideways) it waits until the page is still, then makes any label under 10 px bigger, up to 10 px, and only as far as it stays clear of the other labels, the strong lines and bars, its own box and the edge of the picture. On any larger screen it does nothing.
2. **Hand fixes where there was no room to grow** (the drawing itself changes on a phone):
   - Circumference of a Circle: the zoomed number line labels long numbers by their last three digits (…535, …536; the sentence under the board has them in full), and the notes on the board are bigger. That sentence now wraps; it used to run off both sides.
   - Visual Patterns: "Fig. 3" under each figure, bigger, with less space between the figures.
   - Start and Step: the opening card shows a smaller grid with bigger numbers; the numbers on the board are bigger.
   - The Powers Ladder: the two red notes ("less than 0", "no rung here") go on two lines.
   - Reading a Protractor: a shorter base line, longer arms, bigger scale numbers.
   - Two Lines, One Point: on phones and upright tablets the graph was squeezed into a strip 25 px wide on two tabs. Fixed.
   - Bin Toss: "Throw line" on the opening picture.
   - One Triangle, Three Questions · Is It Really? · Does It Fit? · Start and Step · Same People, Two Pictures: the picture on the opening card is drawn narrower and larger (440 wide, not 560), so its axis has fewer numbers and they are bigger.
   - The Powers Ladder: the "goes in the Law Book" message wraps instead of running off both sides.

**Result** (4,567 screens again, same questions): words under 9 px in 394 places before, 88 after; under 7 px 97 before, 11 after (in 8 tools); no new overlaps, no page errors. What is still small is mostly small raised numbers, letters drawn on coins, and the four little graphs in What Kind of Data?.

The student quizzes that cut their model from these tools were not rebuilt: nothing changed for them on a larger screen, and a rebuild will bring the phone sizes in. **The quizzes don't load the script yet.**

## How the script behaves (read before changing it)
- **Labels of one kind grow together** (same class and size), so the numbers along an axis stay even. A family of more than 7 may leave up to 8% behind.
- **Numbers in a row keep their spaces.** Without this rule −1 and 0 on an axis closed up and read as −10.
- A label's white edge, the parts of one short fraction or expression (with the bar of the fraction), and the pill behind a label are scaled as one thing, and never past 13.5 px for the biggest number in it.
- **Everything is put back** on a press, a key, a turn of the phone, a finger on the picture, and as soon as the tool redraws, so the tool always measures its own sizes. Nothing in a tool may depend on it. At most 12 runs after a touch.
- Words in cards (HTML) go up to 10 px, small raised numbers to 8.5; things of one size in one line or table change together, and may wrap. They stay up while the picture redraws: putting them back changed the card's height, which made the tool draw again.
- Test hook `window.__MMT_LABELS__` = `{ go, undo, runs }`.
- A label a tool animates with a CSS `transform` in `style` is left alone.

## Rules for new tools
Design the phone board first: words on a board at 390 px wide should be 10 px or more without this script. It is a safety net, not a plan.
