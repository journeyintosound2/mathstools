# ORDER OF OPERATIONS — WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-19. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-19): ORDER OF OPERATIONS — WORKSHEET CREATOR.**
`worksheet-creators/stage-4/number/order-of-operations-in-words.html`. toolLinks
"Worksheet maker" rows under MA4-INT-C-01 and MA3-MR-02; homepage mini card in
"Worksheet Creators linked to Interactives".
* **The tool's engine (`#ooEngine`) and GEN generators are copied VERBATIM** — a
  paper picture is the board picture. Change the tool's engine → re-copy it here.
* Six problem types (checkboxes + counts, each with a worked example): A See it
  (picture → sentence), B Say it (→ words), C Write it (words → sentence), D Draw it
  (dot paper), E Work it out, F Argue it (two readings, two pictures, who's right).
* Levels: Sweet, Mild, Stage 3 mixed, Medium, Spicy (integers), Mixed S3 ladder,
  Mixed S3+4 ladder; each section climbs its own ladder. Spacing: Spacious (default,
  2 per row, for younger students) / Standard / Compact. Colour or B&W (taken tiles
  crossed, faded parts dashed). Toggles: diagrams, "Say it in words" strip,
  working space, name/date, answer key.
* **G Fluency** (off until ticked, default 12): number sentences only, "= ____", no
  pictures or working; 2/3/3 per row (`FLU_COLS`). Ticked alone it is a warm-up page.
* **Paper pictures use `OO.layout(root, {paper:true})`:** a part taken OUT of the first
  amount is drawn TOUCHING what is left of it (holes closed up, tile spacing), so
  10 − 3 × 2 shows ten tiles, six red — never "4 and 6 apart" (Jeff spotted the 10
  reading as 4). A part that can't come out yet (2 × 6 − 5) stays apart. The board
  keeps its gap (labels and the slide need it).
* Pages 196×281 mm, measured then packed; leftover space → "Your turn" box;
  `fitPass()` shrinks anything that overflows; print page count = preview.
* Verified: 162 Playwright checks (every level × spacing, with and without fluency, no overflow, key mirrors
  questions, values re-derived, no negatives below Spicy, PDF pages = preview).
* Possible next: student quiz.
