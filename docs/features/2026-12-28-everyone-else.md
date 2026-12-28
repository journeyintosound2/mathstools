# Everyone Else: The Complement (28 Dec 2026)

Phase 3 of the **Stage 4 Probability series**, MA4-PRO-C-01 (`complementary`): the complement of an event, the probabilities of an event and its complement adding to 1, and problems with complementary events. Plan: project doc `claude/probability-stage-4-plan.md`. Design: `claude/everyone-else-design.md`.

- Page `interactive-tools/stage-4/statistics-probability/everyone-else/`, one file. Source `tools/tool-shell/src/everyone-else.html`; build from `tools/tool-shell/`:
  `python3 build.py src/everyone-else.html ../../interactive-tools/stage-4/statistics-probability/everyone-else/index.html`, then `node tools/build-links.mjs --page interactive-tools/stage-4/statistics-probability/everyone-else/index.html`.
- `everyone-else/pairs.html` is written by hand (no build). Its questions are in `LV`, one entry for each level; the answers are worked out from them in the page. `?level=a|b|c`, `?class=15` to `32`. Print one part or all of it (4 pages).
- New kit file: `tools/chance/rest.js` (see the README there). One word was changed in `calls.js` (a call now knows its own code), and Are You In? was rebuilt with it.
- Hook `window.__EE__`; localStorage `mmt.everyoneelse.v1` (the pages keep only the level and the class size, `mmt.everyoneelse.pages`); `?tab=1` to `4`, `?level=a|b|c`, `?class=15` to `32`. A new browser starts with the class size saved in Are You In?, or 28. No names, no Firebase.
- Menu series *Probability* (`chance`): Bin Toss, Are You In?, Which Bag?, then this.

| Tab | What happens |
|---|---|
| Everyone else | Two calls. Is everybody in exactly one of them? Find one person who is left out, or in twice: one is enough. Then the chances, end to end on the bar, and the call that really is the complement. Everyday events too (win or lose, and what about a draw?). Game: *Catch me out* |
| Count the rest | Which side is quicker to count? Count it, then 1 take away. Then with only a chance to go on, in fractions, decimals and percentages, and a trap: red is 0.3, so is blue 0.7? Game: *Make 1*. Some cards have no partner, and there are two points for saying when no pairs are left |
| I cut, you choose | One team cuts the class with a rule. The other team chooses in, or everyone else, and gets a point for each person. So the best cut is the fairest one. Core and Going further: can a cut ever be exactly fair here? Game: the same, with a new rule every round |
| Five pictures | One event as a list, a bar, a wheel, a circle in a box and a table, each one turning into the next. Then read a circle in a box with numbers only. Game: *One is lying* |

**Your own** on every tab: two calls, a call and a chance, a cut, or your own outcomes and event (3 to 12 of them).

## Things to know
- **Adding up to 1 isn't enough.** With 28 people, "even" and "less than 15" have chances that add up to 1, but 2 is in both and 15 is in neither. This is in Going further, and on the printed sheet.
- "More than", "less than", "even" and "odd" aren't allowed in *I cut, you choose*, because they make a fair cut too easily.
- "The complement" is always said with the event it belongs to, and the tool says "everyone else" for people and "everything else" for outcomes.
- A circle in a box is only used for **one** event here. Two circles are Stage 5.
- Nobody has to stand. A hand or a number card works as well. The number cards are printed from Are You In?.
- The questions about lights, buses and weather give a chance and ask for what is left of 1. They aren't real data.

## Checked
Every choice, reason and line of working was worked out again from the words on the page, by a separate program with its own rules, at every level and in fractions, decimals and percentages. It was then given planted mistakes to see that it finds them. Every tab, hands-on step and game was played with real mouse presses and real touches, with the scores worked out separately. The answers on the printed page were worked out again from the sheets and the cards, for every class size.
