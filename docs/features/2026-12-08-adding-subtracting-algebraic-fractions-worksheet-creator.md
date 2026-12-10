# ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-08. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-08, latest): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR** at
`worksheet-creators/stage-5/algebra/algebraic-fractions.html`. Source `tools/worksheet-frame/src/algebraic-fractions.html` + `_af_core.js`
(question bank); `python3 tools/worksheet-frame/rebuild.py . algebraic-fractions` (MAP entry added). Frame contract as Compound
Interest. Project doc `claude/algebraic-fractions-worksheet.md`.
* Types A-L (L off by default): bars, same denominator, rename, different denominators, whole and fraction, simplify, two pronumerals,
  "true for every value" table, work backwards, word problems, find the mistake, fluency. Sweet to Spicy.
* The bar model is printed in mm (`modelSVG`); students shade the join; the key shades it (B&W: solid vs hatched). Every bar question
  says x can be any length; Mild and up ask "if x were twice as long...". Spicy wrong answer works only when x = 0.
* Scaffold fades: Sweet/Mild boxes over the printed common denominator, Medium denominator boxes, Spicy lines only. Settings `boxSel`
  and `workSel`. `lucky()` rejects questions where a known wrong method gives the right answer. Key equations carry `data-at` values.
* Tools menus (tool and quiz) now link this as "Worksheet Creator"; Algebraic Techniques A stays as "Whole-topic Worksheet".
  toolLinks "Worksheet maker" row after the quiz row; toolFamilies line [worksheet, quiz]; homepage worksheet mini card; stamps bumped.
* Verified: 23,040 questions re-derived; 252 paper setups (3,567 pages) with no overflow, no answers on student pages; 9,291 key
  equations evaluated true; PDF page count equals preview; no sideways scroll at 390.
