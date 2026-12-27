# Same People, Two Pictures: Venn Diagrams and Two-Way Tables (27 Dec 2026)

Phase 8 of the **Probability series**: MA5-PRO-P-01 (Path), idea `venn-two-way`. Plan: project doc `claude/probability-series-plan.md`. Design: `claude/same-people-two-pictures-design.md`.

- Page `interactive-tools/stage-5/statistics-probability/same-people-two-pictures/`, one file. Source `tools/tool-shell/src/same-people-two-pictures.html`; build from `tools/tool-shell/`:
  `python3 build.py src/same-people-two-pictures.html ../../interactive-tools/stage-5/statistics-probability/same-people-two-pictures/index.html`.
- New kit file `tools/chance/twopics.js`: the people (a blue hat is yes to the first question, an orange balloon is yes to the second), a table with any number of rows and columns, a Venn with room for its people, and the change from one to the other at any moment.
- Hook `window.__SAME__`; localStorage `mmt.twopics.v1`; `?tab=1` to `5`, `?level=a|b|c`, `?crowd=mix|fair|class`. No Firebase.
- New menu series *Venn diagrams and two-way tables* (`venn-tables` in `resources/toolMenus.js`): Venn Diagrams, then this. Phases 9 and 10 join it.

## One idea
**Two yes or no questions make four groups.** A Venn diagram and a two-way table are two pictures of the same four. Nobody is counted twice, and nobody is left out.

| Tab | What happens |
|---|---|
| Too many hands | 14 hands and 17 hands, but only 24 people. Slide the ribbons to find the fewest and the most in both. Then the people walk into a Venn. Going further: give the middle a letter, or use percentages |
| Two pictures | Sort the people. The blue circle squares up into the left column, the orange circle into the top row, and the middle is where they cross. Then change a table into a Venn, or a Venn into a table |
| Fewest clues | Every number is covered. Opening one costs $1 of play money; working one out is free; a wrong number costs $1. Four groups, so four clues (six for a 2 by 3 table). One team or two |
| Which is quicker? | Team Venn and Team Table race to answer with fewer numbers. "How many have a hat?" suits the table; "a hat or a balloon, or both?" suits the Venn. Then a chance, then a question with three answers, which needs a table |
| Can it be right? | Reports, a Venn made with totals in the "only" places, and a typed table with one wrong number. Find it from the row and the column that don't add up |

**Your own** on every tab: choose two questions from 17 and type the counts from a class (counts only, no names, kept on that computer). Fewest Clues hides any four numbers. The last tab takes reports that can't be right.

## Things to know
- Groups are numbers in the code: 1 yes to the first only, 2 yes to the second only, 3 both, 0 neither. `twoS(…, t, …)` draws the picture `t` of the way from the Venn (0) to the table (1).
- "Neither … nor" is used for the outside group ("can neither whistle nor juggle"), because "can't whistle or juggle" uses *or* in a way that clashes with *A or B*.
- Never "open the last box in a row": opening the four totals keeps that rule and still isn't enough. The rule is **never open a box that you could work out**. The four totals are one of the wrong choices.
- A class can have one empty group (everyone who can juggle can also whistle). Two pictures then asks about the 0. Two empty groups are refused on Two pictures and Which is quicker, with a reason.
- Worksheets and quizzes for this outcome come in Phase 12. The whole-topic quiz and worksheet cover it now.
