# ALGEBRAIC FRACTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02): the tool's Path tab, a quiz,

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-09. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-09, latest): ALGEBRAIC FRACTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02): the tool's Path tab, a quiz,
worksheet sections.** Project docs `claude/algebraic-fractions-design.md` (Path tab), `claude/algebraic-fractions-quiz.md`,
`claude/algebraic-fractions-worksheet.md`.
* Teaching tool `interactive-tools/stage-5/algebra/algebraic-fractions/` (source `tools/tool-shell/src/algebraic-fractions.html`):
  a switch "x/3 Core C-01 | (x + 1)/2 Path P-02" (also Settings → On top; keys 3/4; `?tab=2` opens Path for one visit). Path draws
  two lanes, the x parts (left) and the numbers (right, a fixed scale): x stretches, 1 doesn't. Steps: read → join / take it
  all away (a taken-away number taken away again flips back) → rename (both lanes cut) → count each lane → (tempting mistake)
  → back together → (simplify) → true for every x. `derive()` sets r.bin, K1, K2, Kt, misKind; `genBin`, `okBin`, `numSpan`,
  `renderBin`, `stepTextBin`, `workLinesBin`. Core tab unchanged (checked frame by frame against the old build).
* Quiz `online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html`: the SAME quiz.js as the core quiz; `shell-bn.html`
  sets `window.AFQ = { scope:"bin" }`. `tools/algebraic-fractions-quiz/build.py` builds both pages; its hook asserts are now
  cnt 2, ans 2, ruler 2 (the two-lane board has its own). Registry `algebraic-fractions-binomial-quiz` (achievementToolName
  `algebraic-fractions-binomial-student-quiz`, `bn-*` categories, masteryTopic `algebraic-fractions-binomial`).
* Worksheet creator `worksheet-creators/stage-5/algebra/algebraic-fractions.html`: "On top" = a pronumeral / a binomial / both;
  five Path sections (M–Q in the source, lettered A–E on a binomial-only paper); `?tops=bin` opens it on binomial tops. The
  bank is at the end of `tools/worksheet-frame/src/_af_core.js` (`bComb`, `bSteps`, `laneSVG`, `qMean`, `qRenB`, `qAddB`, `qEveryB`, `qMisB`).
* toolLinks: three rows under MA5-ALG-P-02 / `binomial-numerators`; toolFamilies: the quiz in the Algebraic Fractions family;
  homepage quiz mini card; the tool's Tools menu links the new quiz and the worksheet with binomial tops.
