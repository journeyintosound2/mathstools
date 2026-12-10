# SIMPLIFYING ALGEBRAIC FRACTIONS — Stage 5 Path teaching tool (factor tiles)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-09. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-09): SIMPLIFYING ALGEBRAIC FRACTIONS — Stage 5 Path teaching tool (factor tiles)** at
`interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/` (tool-shell: edit `tools/tool-shell/src/simplifying-algebraic-fractions.html`,
then from `tools/tool-shell/`: `python3 build.py src/simplifying-algebraic-fractions.html ../../interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/index.html`).
MA5-ALG-P-01 idea `fractions-pronumerals` (both dot points: simplify with indices; the four operations with pronumerals and/or indices
in the denominator). localStorage `mmt.simplifyAlgFractions.v1`; hook `window.__SAF__`; `?tab=1|2|3` for one visit. No Firebase.
Project doc `claude/simplifying-algebraic-fractions-design.md`.
* THE IDEA: every number and pronumeral as its factors (a letter is a factor that can't be broken down). A factor on top and the same
  factor underneath make a pair; each pair is 1 ("a over a is 1, for every a except 0"); what's left stays on its own side, so the
  index law is seen. The board never says "cancel". Tabs: Simplify · Multiply and divide (turn the second over, one fraction) ·
  Add and subtract (the common denominator built in a tray from each bottom's factors, ×k/×k pills, then "Can it simplify?": a sum on
  top goes in trays, and a factor only divides out if it is in every tray).
* The board is keyframe scenes (`TL[step] = [{p, sc:Map of sprites}]`), blended by `frameSprites()`: steps are pure functions of
  step + progress, so Back reverses. Maths section first (monomials {c,e}, `factorsOf`, `pairUp`, `simplest`, BigInt `qVal`/`fracVal`,
  `derive`, `mistakeOf`, `okQ`, `makeQ`, `parseOwn`), then steps/words/working, then the board. HIDE hooks are in for a later quiz.
* Test it with numbers: values for each letter, exact fractions, "no value" where a bottom is 0 (or ÷ by a fraction that is 0); the
  numbers go on the board as badges, and a pair at 0 reads "0 ÷ 0: no value". Settings: kinds per tab, indices up to 3/5/8,
  negatives, letters, tempting mistake (off), the answer also with negative indices (off).
* Listed: toolLinks row in MA5-ALG-P-01 after the AT-B worksheet (`toolLinks.js?v=` bumped in resources, Day Book, teacher portal);
  homepage Interactive card after Adding and Subtracting Algebraic Fractions; that tool's Tools menu links it (rebuilt).
* Verified: 14,400 generated questions re-derived exactly; 3,075 working lines read back as algebra and evaluated; 5,562 frames with no
  NaN, nothing off the board and no overlaps at rest (1366, 1024, 390, 1920); 100 interaction checks (keys, Back mid-flight, Your own).
