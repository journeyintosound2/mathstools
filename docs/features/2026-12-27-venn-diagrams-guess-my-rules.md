# Venn Diagrams: Guess My Rules (rebuilt 27 Dec 2026)

Phase 7 of the **Probability series**: MA5-PRO-P-01 (Path), ideas `venn-two-way` and `mutually-exclusive`. Plan: project doc `claude/probability-series-plan.md`.
Design: `claude/venn-diagrams-rebuilt-design.md`. It replaces *Venn Diagrams: Sorting Numbers* (19 Nov) **at the same address**.

- Page `interactive-tools/stage-5/statistics-probability/venn-diagrams/`, one file. Source `tools/tool-shell/src/venn-diagrams.html`; build from `tools/tool-shell/`:
  `python3 build.py src/venn-diagrams.html ../../interactive-tools/stage-5/statistics-probability/venn-diagrams/index.html`.
- New kit files in `tools/chance/`: `decks.js` (six decks of cards, every rule, and the reason a card fits or doesn't) and `venn.js` (the picture: overlap, apart, inside, the same circle, three circles; where every card sits).
- Hook `window.__VENN__`; localStorage `mmt.venns.v2`; `?tab=1` to `5`, `?level=a|b|c`, `?topic=fm|pp|fd|qu|gr|ex|mix`. No Firebase.

## One idea
**A circle is a rule, and the picture has to be true for every card there could ever be**, not only the ones on the board. An empty region means "we haven't found one yet" until there is a reason.

| Tab | What happens |
|---|---|
| Guess my rules | Two secret rules. Give a card, see where it goes, cross rules out. Fewest cards wins. Then: which first card tells you most? |
| Sort it | Two separate hoops, and one card that belongs in both. That is why circles overlap. Then: what is true of everything in the overlap? |
| Which picture? | Overlap, apart, or one inside the other? Try to break it with cards, then find the reason. Words: mutually exclusive, *if … then*, only if |
| Say it in sets | List a set, paint a statement (∩, ∪, A′), count each card once, then the chance |
| Every region | Two circles, then three: find something for every region, or say why it can't be done |

**Topics to review**: factors and multiples · primes and powers · fractions and decimals · quadrilaterals (inclusive) · lines and parabolas · expressions. **Levels**: Getting started, Core, Going further.
**Your own** on every tab: a topic and any two rules (three on the last tab). "Not in A" is A′, or Ā or Aᶜ in Settings.

## Things to know
- `relOf` decides overlap, apart or inside from the maths, by testing a large set of possible cards (`DOM`) as well as the cards on the board. A pair of rules with no possible card for a region says so.
- A new rule goes in `decks.js` with its test, its words and its reason. Quadrilaterals carry their real corners, and every property is worked out from them.
- Cards never sit on a circle's line or a label; if a region is crowded the cards in it get smaller (`o.each`), and on a phone graphs are shown as equations.
- Not carried over from the old tool: the slow step-by-step reveal of one circle at a time, the "big numbers" set, and typing your own number cards. Tab 5 with factors still takes any number up to 9999.
- Worksheets and quizzes for this outcome come in later phases. The whole-topic quiz and worksheet cover it now.

## Also delivered
`run-the-stall/teacher-guide.html`: one A4 page for the student game (how to run the lesson, which level, what to listen for, what to open next). In the *Explore* menu of the four multistage tools and on Resources by Stage as a lesson plan.
