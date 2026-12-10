# DIVISION BY GROUPING — WORKSHEET

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-05. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-05, session — being pushed): DIVISION BY GROUPING — WORKSHEET
CREATOR.** `worksheet-creators/stage-3/number/division-grouping.html`, the
printable sibling of the teaching tool and cross-listed under the same two
outcomes (**MA3-MR-01**, **MA3-MR-02**). Same shell, A4 machinery and
trilingual EN/AR/FA convention as the other creators; the tool's "Tools ▾"
menu is now a live row pointing at it, with only Student Quiz still greyed.

* **THE BUBBLES ARE PRINTED, AND THAT IS THE POINT.** A student shares out a
  chunk at a time on paper exactly as the class did on the board. **Draw the
  bubbles** is a toggle, because the same paper is wanted again once a class
  no longer needs the picture — with it off, every question becomes the table
  plus a ruled working box.
* **FOUR SECTIONS, AND THE PICTURE COMES OFF LAST** (teacher feedback
  2026-09-05). **A Share it out** — bubbles drawn, the student's own chunks.
  **B Some left over.** **C Draw your own bubbles** — an empty box and nothing
  else; a student who can draw the groups themselves owns the model, and one
  who cannot has only been filling in someone else's. **THE BOX GROWS TO FILL
  ITS CARD** (teacher feedback 2026-09-05) — cards in a grid row are as tall as
  the tallest, so a fixed height gave the ÷3 question visibly less room to draw
  in than the ÷5 beside it, and for a task that is entirely about drawing the
  space IS the question. Its MINIMUM still comes from how the tool would have
  packed them, so a ÷9 is never given less than three rows' worth, and the
  `.qFill` spacer is left off a draw card or the two would fight. **D Use it.**
  The paper opens on 4, 4, 2 and 2 questions.
  A "Finish the sharing" section that pre-filled the first round WAS built and
  was REMOVED: reading a worked round and then continuing it is more to hold
  in your head at once, not less. A "just the table" section went with it —
  the table is now an option on every question instead of a section of its own.
* **THE DEFAULTS ARE BARE: ONLY THE BUBBLES** (teacher decision 2026-09-05).
  The table, the check sentence, the fewer-rounds prompt and the answer key
  all start OFF, so the plainest paper is the one a teacher gets without
  asking and each extra is a deliberate choice.
* **WHATEVER A PAGE LEAVES IS A QUESTION OF THE STUDENT'S OWN** — "Design your
  own question", with a sentence to fill in and ruled room. A "Working" box was
  there first and says nothing; writing your own division question is the same
  skill read backwards.
* **ONLY THE REMAINDER SECTION HAS REMAINDERS.** Sprinkling them through the
  spicy questions in other sections was tried and it contradicts the section's
  own heading — "share it out" with an r-box on the end is a different question.
* **THE KEY'S CHUNKING IS PLACE VALUE, BIGGEST FIRST** — 43 is 40 then 3, not
  20 + 20 + 3. `chunksOf()` is checked over every quotient to 600: the parts
  sum to the quotient, each is a single digit times a power of ten, and they
  descend. That is what makes the ladder the bridge to short division rather
  than just a tidy record.
* **NOT THE SAME NUMBER OF GROUPS TWICE RUNNING.** Three ÷2 questions in a row
  is not a ladder, it is one question asked three times.
* **EVERY QUESTION ENDS WITH THE INVERSE** — `6 × ___ = 84` — so an answer can
  be tested rather than believed, and division and multiplication are written
  side by side. That is why the paper is cross-listed under MA3-MR-02.
* **A BUBBLE IS 27mm ACROSS, AND THE SAME SIZE ON EVERY QUESTION** (teacher
  feedback 2026-09-05: young hands write large numbers and must not run out of
  room). The SVG is capped at `per × 27mm` — capping it is also what stops a
  ÷4 question printing circles twice the size of a ÷6 one, which reads as
  though the groups were different. Seven or more groups spans TWO columns, or
  there is no room to write in them.
* **THE CHECK LINE IS PINNED TO THE BOTTOM OF ITS CARD** (`.qFill` grows).
  Cards in a grid row are as tall as the tallest, so without it a short
  question printed a hole in its middle instead of writing room.
* **PAGES ARE FILLED, NOT BALANCED.** Spreading rows evenly across the pages
  was tried and is worse on paper: it leaves a visible gap on EVERY page
  rather than one at the end. Rows are measured for real (a `.qGrid` sits
  flush against the next, so a row costs exactly its own height — a guessed
  gap is what made the packer break a page early), and whatever a page leaves
  becomes a ruled **Working** box, or on the last page the **fewer-rounds
  prompt**. Both boxes are capped, and a post-render pass measures the real
  page and takes any overshoot back off the filler, so the filler can never be
  what pushes a card past the print budget. The packing is done against
  **281mm**, not the 297mm the preview shows, because print margins take the
  difference.
* **THE PROMPT IS NEVER SILENTLY DROPPED.** If the last page cannot hold it,
  it gets a page of its own rather than vanishing.
* **THE WORD PROBLEMS ARE ALL SHARING QUESTIONS**, never "how many groups of
  6?" — that is a different picture and the bubbles do not model it. A check
  asserts every one of them asks how many in EACH group.
* **AR/FA WANT A FLUENT PROOFREAD**, as in the other creators.
* **Verified** through Playwright: 106 checks — the bare defaults and the 4/4/2/2
  counts and what Reset returns to, every drawing space in a row being the same
  size and reaching the bottom of its card, the draw-your-own space growing with the number of groups
  and drawing nothing for the student, every printed bubble measured between
  15mm and 25mm, a leftover box in the remainder section and nowhere else, no
  section asking the same number of groups twice running, no question ever
  printed as a bare sentence with nowhere to work, every quotient to 600 chunked
  and re-derived, 2500 generated questions satisfying d × q + r = dividend
  with their chunks summing to q and each section's own rules, the divisor
  tick-list obeyed, the key mirroring the worksheet question for question and
  every answer re-derived from its own question, nothing falling off a page at
  three densities and with the bubbles off, no page that could have held
  another question, each section alone, a 58-question paper, both refusals,
  all three languages with the numerals staying Western, and the word problems
  being sharing questions. Harnesses live in the session scratch, not the
  repo: `wscheck.mjs`, `wsshots.mjs`.
