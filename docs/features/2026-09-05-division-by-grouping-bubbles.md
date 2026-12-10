# DIVISION BY GROUPING — BUBBLES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-05. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-05, session — being pushed): DIVISION BY GROUPING — BUBBLES.**
A Stage 3 teaching tool at
`interactive-tools/stage-3/number/division-grouping-bubbles/index.html`,
cross-listed under **MA3-MR-01** and **MA3-MR-02**. Self-contained inline
CSS/JS, same shell and tokens as the Stage 4/5 tools. The teacher types how
many go in EACH group; the number flies to the first bubble and then copies
itself into every other one while a running tally counts up. No Firebase, no
registry entry, no worksheet creator and no student quiz yet — its "Tools ▾"
menu points at the two other Stage 3 number tools and Factor Circles, with
both siblings greyed out.

* **THE BUBBLE SIZE IS THE ANSWER, WHICH MAKES THIS SHARING, NOT MEASURING.**
  `84 ÷ 6` is drawn as SIX bubbles and the question is how many go in each —
  the partitive reading. The quotitive one ("how many groups of 6?") is a
  different picture and is deliberately not what this tool shows; if it is
  ever wanted it needs a second mode, not a relabelled arena.
* **THE DUPLICATION IS WHAT ENFORCES EQUALITY.** A teacher cannot put a
  different amount in a different bubble, because one entry fans out to all of
  them. Equal groups are a property of the mechanic, not a rule anyone has to
  remember, and that is why there is no per-bubble editing.
* **THE TALLY COUNTS AS EACH COPY LANDS, NOT ONCE AT THE END** — 10, 20, 30,
  40, 50, 60 for a round of 10 into six groups. That IS skip counting, and it
  is the whole reason the copies are staggered rather than fired together.
  Anything that batches the landings destroys it.
* **THE GROUPS ARE AN ARRAY, NOT A STRIP** (teacher feedback 2026-09-05).
  `GRID` maps the divisor to a shape — 6 is 3 × 2, 4 is 2 × 2 — and 2, 3 and 5
  stay in one row because they have no second factor worth drawing. The width
  a strip of six was wasting goes into the bubbles instead.
* **HOW BIG A BUBBLE CAN BE IS A QUESTION ABOUT HEIGHT, AND IT IS MEASURED.**
  `fitArena()` binary-searches `--bubMax` against the real page: grow until the
  entry bar would drop below the fold, then step back. A guessed `vh` cap left
  39px of a 1366×768 screen unused and overflowed a shorter one; the measured
  fit gives 155px bubbles at 1366×768 and the full 186px at 1080p, from the
  same code. It re-fits on a rebuild and on a debounced resize, and is a no-op
  when nothing that matters has changed.
* **THE QUESTION IS READ BEFORE THE BOARD EXISTS** (teacher decision
  2026-09-05). Every new question opens on a veil carrying the sentence alone
  and a **Next** button. Pressing Next does NOT swap one sentence for another:
  `dismissIntro()` FLIPs the SAME element down onto the card (measure both
  rects, translate + scale, fade the backdrop out from under it), so the thing
  the class just read is the thing the bubbles are about. The veil sits at
  `z-index:30`, UNDER the topbar, and `showIntro()` closes any open menu —
  the Settings menu is at 120 and would otherwise sit on top of it. Settings
  toggle: **Read the question first**, on by default.
* **THE CARD HOLDS THE SENTENCE AND NOTHING ELSE** (teacher feedback
  2026-09-05). The "84 shared equally into 6 groups" line is gone — the prompt
  bar, the `6 equal groups` chip and the entry's "Put in **each** group" all
  carry the partitive reading already. The outcome tag and the dice button are
  taken out of the flow, and `fitEqCard()` pads the card by their width on BOTH
  sides so the sentence's centre and the card's centre are the same point
  whatever the numbers do. Below 1180px the dice button drops its words rather
  than let a three-digit sentence collide with it; if it still cannot fit, the
  card stacks.
* **THE STRATEGY IS PARTIAL QUOTIENTS.** Rounds accumulate, so 10 then 4 into
  six groups reaches 84 and the ladder records `6 × 10 = 60`, `6 × 4 = 24`,
  then `10 + 4 = 14 in each group`. That column IS the bridge to short and
  long division: the chunks a student chooses are the digits they will later
  write above the bracket. Do not "help" by suggesting the efficient chunk —
  the rounds counter is there so a class can be asked whether it could have
  been done in fewer.
* **THE GROUPS PACK LIKE STACKED PIPES, AND THE DIVISOR GOES TO TEN** (teacher
  feedback 2026-09-05). `PACK` maps the divisor to rows — 5 is 3 over 2, 7 is
  4 over 3, 9 is 3+3+3, 10 is 5+5 — and every row is CENTRED, so a short row
  sits in the gaps of the row above. Rows are equal wherever the number allows
  it (4, 6, 8, 9, 10), because equal rows are what "equal groups" should look
  like. 2, 3 and 5 across in one row have no second factor worth drawing.
* **"TYPE YOUR OWN" IS TYPED ON THE LOAD SCREEN** (teacher feedback
  2026-09-05): the intro's sentence becomes an input plus a row of 2–10 chips,
  and the numbers the teacher types are what flies onto the card — there is no
  second copy of the question anywhere to disagree with it. The Settings
  inputs that used to do this are GONE; they closed the menu the moment the
  level changed and could not be reached. Choosing that level forces the intro
  on and disables its toggle, or there would be nowhere to type.
* **AN OVERSHOOT FLIES OUT AND BOUNCES BACK.** Teacher decision 2026-09-05:
  blocking the entry before it moves hides the very thing worth seeing. The
  copies fly, the tally goes red AT THE GROUP THAT TIPS IT OVER (so a class can
  see 4 groups of 20 was fine and the fifth was not), then everything flies
  home and NOTHING is kept. `S.rounds.pop()` is the entire undo, because…
* **EVERY DISPLAY IS DERIVED FROM `S.rounds`.** `bubbleValue(i)`, `usedTotal()`,
  `eachTotal()` and `remaining()` are all folds over that one array, and a
  round carries `landed` = how many groups have received it so far. So a
  half-finished flight, an undo and a bounced overshoot are the same operation
  and cannot disagree with each other. Never cache a total.
* **A MID-OVERSHOOT TALLY NEVER SHOWS A NEGATIVE.** "Still to share − 36" is
  not a number this class has met; the row relabels itself to "Too many by 36",
  and to "Left over" once a remainder question finishes.
* **AN EXACTLY-DIVIDING QUESTION CAN NEVER STRAND A PART-GROUP.** Used is
  always a multiple of the divisor, so what is left is too — a teacher can
  never be left holding fewer than one each. That property is what lets the
  finish rule be the single line `left === 0 || left < divisor`, which also
  gives the remainder levels their ending for free. Checked exhaustively.
* **THE COUNTERS ARE COLOURED BY ROUND, NOT BY PLACE.** With counters on, a
  bubble holding 43 after rounds of 40 and 3 shows four blue rods and three
  green dots — the chunks stay visible inside the total. Hundreds become flats
  so a 3-digit bubble stays compact.
* **THE CHECK SENTENCE LIVES INSIDE THE LADDER CARD.** As its own card the
  right-hand column ran 42px past the fold at 1366×768 exactly when it
  mattered — the moment a question is finished. Two cards became one; the
  ladder card is shown when EITHER the ladder or the check sentence is wanted.
* **THE TALLY STAYS BESIDE THE BUBBLES DOWN TO 960px.** A 1024×768 projector
  is a real classroom, and a running total you have to scroll to is not a
  running total. The side column is `clamp(266px,24vw,336px)` and the topbar
  drops its brand text at 1180px so it never wraps to two rows.
* **Verified** through Playwright: 232 checks — 3600 generated questions across
  the three levels for range, exactness and no back-to-back repeats; the
  divisor lock; scripted solves in one round, two rounds and fourteen rounds of
  1 agreeing; the tally, the ladder rows, the "left" column and both check
  sentences re-derived; the overshoot keeping nothing and the question still
  finishing afterwards; undo and start-again; remainders and the leftover tray;
  the answer absent from the screen until the question is done; the counters
  drawn in every bubble summing to that bubble's number; input guarding
  (empty, non-numeric, zero, negative, decimal, absurd); custom numbers and the
  refusal of more than six groups; a real flight sampled mid-animation to prove
  the groups fill one at a time and the tally climbs with them; the array
  shape, bubble sizing and reading order at every divisor; the intro veil
  covering the board, holding the entry shut, flying the sentence to within
  40px of its landing place and leaving nothing stranded; and the sentence
  staying centred and clear of the tag for four question widths at five
  viewports. Harnesses live in the session scratch, not the repo:
  `check.mjs`, `shots.mjs`.
