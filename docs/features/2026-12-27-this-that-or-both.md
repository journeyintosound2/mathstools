# This, That or Both? And, Or, Not (27 Dec 2026)

Phase 9 of the **Probability series**: MA5-PRO-P-01 (Path), ideas `mutually-exclusive` and `venn-two-way`. Plan: project doc `claude/probability-series-plan.md`. Design: `claude/this-that-or-both-design.md`.

- Page `interactive-tools/stage-5/statistics-probability/this-that-or-both/`, one file. Source `tools/tool-shell/src/this-that-or-both.html`; build from `tools/tool-shell/`:
  `python3 build.py src/this-that-or-both.html ../../interactive-tools/stage-5/statistics-probability/this-that-or-both/index.html`.
- New kit files: `tools/chance/survey.js` (the hands-up questions, crowds and class counts, moved out of Same People, Two Pictures; both tools include it) and `tools/chance/andor.js` (the words, the announcer, the stage, the tickets, the paint, three circles).
- Hook `window.__ANDOR__`; localStorage `mmt.andor.v1`; `?tab=1` to `5`, `?level=a|b|c`, `?crowd=mix|fair|class`. No Firebase.
- Menu series *Venn diagrams and two-way tables* (`venn-tables`): Venn Diagrams, Same People, Two Pictures, then this. Phase 10 joins it.

## One idea
**Hear the words, then find the people.** The words choose the groups. Once the right groups are painted, the count and the chance follow, and so does the rule for adding.

| Tab | What happens |
|---|---|
| Come on up | An announcer calls "a hat or a balloon". Ash (hat), Bo (balloon), Cam (both) and Dee (neither) decide who goes up. The people on stage never disagree with the words, so students find out that *or* lets Cam up. Then the same words with the whole crowd |
| Paint it | Team Venn and Team Table paint the same words. Both have to match. Count it, find the chance, then the other way round: a painting that needs its words |
| Just add? | 10 even tickets and 4 multiples of 5, but not 14 winners. The two in both were counted twice. Swap one rule for a rule that shares no ticket: mutually exclusive, so just add. Going further: from chances alone, find the overlap, or show that there can't be one |
| Best two rules | Five rule cards, one ticket in the barrel. Choose the pair with the best chance. The two biggest rules often overlap too much. For *and* the overlap is the prize, and for *but not both* it is the loss. Two teams, five rounds |
| How many things? | A hat, a balloon, a scarf. At least, at most, more than, fewer than, exactly, and the opposite of each |

**Your own** on every tab: a class's hands-up counts (counts only, no names, kept on that computer), tickets 10 to 30 with any rules, or how many people have 0, 1, 2 or 3 things.

## Things to know
- **"Or" means one, the other, or both** everywhere in this series, unless "but not both" is said. Both kinds are met side by side.
- Groups are numbers in the code: 1 the first only, 2 the second only, 3 both, 0 neither (as in `twopics.js`).
- "Not both" (three groups) and "neither" (one group) are asked near each other on purpose.
- In Best Two Rules a card shows how many tickets fit its rule, so the thinking is about the overlap, not the counting. **The better pair scores, not the luckier ticket.** Tickets can be drawn afterwards to see that.
- A set of rules is never used if two pairs tie for best. A typed set that ties is refused, with the reason.
- *Mutually exclusive* is named after students have seen two rules that share no ticket. The rule P(A or B) = P(A) + P(B) − P(both) comes last, as a record of what happened.
- A chance with no exact decimal stays a fraction whatever the setting.
- `Also in sets` (Settings) adds ∩, ∪ and a complement sign to the working. Off by default.
- Worksheets and quizzes for this outcome come in Phase 12. The whole-topic quiz and worksheet cover it now.
