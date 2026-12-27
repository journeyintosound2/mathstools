# RESOURCES BY STAGE — WHOLE-TOPIC QUIZ BANDS + ONE ROW PER INTERACTIVE

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-11. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**The bands described here are one banner since 28 Dec 2026: see `2026-12-28-whole-topic-banner.md`.**

**NEW (2026-11-11): RESOURCES BY STAGE — WHOLE-TOPIC QUIZ BANDS + ONE ROW PER INTERACTIVE.**
`resources/index.html` + a new data file `resources/toolFamilies.js` (loaded as `?v=<md5 8>`; read
ONLY by this page, not the teacher picker).
* **Whole-topic quizzes sit OUTSIDE the content statements**: a light-yellow band at the foot of
  their outcome, "Whole Topic Quiz – <topic>". Names come from `MMT_WHOLE_TOPIC_QUIZZES` (url → topic,
  all 16 Stage 4); a toolLinks row tagged `"whole topic"` gets the same treatment with its title.
  They still count in the topic/Show-pill totals and show under Show › Quizzes.
* **An interactive is ONE row** with a small dropdown button on its right (tinted icons of what is
  inside + chevron) listing its worksheet creator, quiz(zes), and its own lesson plan / flash cards.
  `MMT_TOOL_FAMILIES` = tool url → member urls (each must be a row in toolLinks.js — title/kind come
  from there). Members filed under the SAME content statement as the tool are folded into it
  (`foldFamilies`); filed somewhere the tool is not, they still show as their own row. Show ›
  Worksheets/Quizzes lists them on their own (the tool is filtered out). The menu is one shared
  `position:fixed` `<ul class="fam-menu">` so no card clips it; Esc/outside click/scroll close it.
  **A new tool with a worksheet or quiz needs a line in toolFamilies.js** (and bump its `?v=`).
