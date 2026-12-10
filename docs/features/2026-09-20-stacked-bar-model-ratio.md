# STACKED BAR MODEL — RATIO,

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-20. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-20, session — being pushed): STACKED BAR MODEL — RATIO,
RESTYLED.** `interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/index.html`
(an early tool) rebuilt on the `.mmtTopbar` shell, same URL, under
**MA4-RAT-C-01**. Self-contained, no Firebase.
* **THE THREE TYPES MOVED INTO SETTINGS** (teacher request) as radio cards —
  Share a total / One share is known / The difference is known / Mixed — with
  a chip beside the mode switch that opens Settings. Demo / Practice / Quiz is
  a segmented control. Also in Settings: ratio numbers up to 5/8/10, money-only
  contexts, and toggles for the given amount on the model, the working, the check.
* **ONE GRID FOR BOTH BARS** so a box in each bar is the same width by
  construction. **The given amount sits on the part of the model it measures**:
  a brace over both bars (Type 1), a bracket over the known bar (Type 2), a
  bracket over the dashed gap boxes (Type 3). Top bar's bracket above, bottom
  bar's below. On a phone the totals column goes and the Type 1 brace turns
  into a bracket under the bars.
* **Stages 0–3 (question, model, one part, answer) and everything is drawn from
  `S.stage`**; Back is `stage--`. A side card writes the working line by line
  (parts, parts = amount, 1 part = ÷, then ×, then a check).
* Ratios are simplest form and never 1 : 1; totals 40–400. Practice: type one
  part into any glowing box (all mirror), then the answers; "Show me" skips a
  stuck step. Quiz: 15 questions, first check scores, a wrong answer shows the
  right one. Old full-screen button dropped (the layout fills the screen).
* **THE WRITTEN WORKING IS OFF BY DEFAULT** (teacher decision 2026-09-21), like
  every other optional layer on this site: the plainest board is the one a
  teacher gets without asking, and with the side card off the bars take the
  whole width. Settings &rsaquo; Written working brings it back.
* **THE AMOUNT IN THE QUESTION IS A FULL PALE CHIP, NOT A HIGHLIGHTER STRIPE**
  (teacher feedback 2026-09-21): a `linear-gradient(transparent 62%, …)` underline
  covers only the bottom of the text and reads as distracting. It is now the same
  amber as the label that amount becomes on the model, which is what ties the
  question to the bracket.
* **THE NUMBER IN A BOX IS SIZED FROM THE BOX'S MEASURED WIDTH** (`fitBoxText`),
  not from a breakpoint — a 13-part ratio on a 1024×768 projector clipped its
  digits otherwise. Short screens (`max-height:800px`) also shrink the bar, the
  question and the bracket labels, because Type 3's bracket row and Practice's
  answer row both pushed the controls under the fold at 1024×768.
* Types 2 and 3 get NO total brace at the answer: with ten boxes the extra
  column squeezes the bars, and the answer line already states the total.
* `prefers-reduced-motion` turns every animation off.
* **TWO ANIMATIONS IN DEMO MODE (teacher design, 2026-09-22).** *Find one
  part*: the given amount flies out of its label on the model to the middle of
  the screen, grows to about 64px type (a set SIZE, not a multiple — on a short
  projector the label starts small), and POPS into one copy of the one-part
  value per box it is spread over, which scatter into those boxes — so 63
  visibly becomes nine 7s. *Show the answer*: each bar's values gather (as
  chips, so they read over the numbers still in the boxes), pop into that bar's
  share, and the share flies to its pill at the end of the bar — blue, then
  red, about a second each; the answer line appears last.
  - **Both are OVERLAYS on a board `render()` has already drawn in its final
    state**, with only the landing spots hidden (`visibility:hidden`) until
    something lands. So `abortAnim()` — called by Back, Start again, New
    question, a mode change and the given-amount toggle — just clears the fly
    layer and redraws, and the board is simply correct. Every step checks
    `alive()` against `ANIM_ID` so an aborted run cannot reveal anything later.
  - `S.busy` locks Next and the keys while it plays. Off entirely under
    `prefers-reduced-motion`. Practice mode is unchanged (the student types the
    one part there). The harnesses set `S.noAnim = true`; `anim.mjs` drives the
    real animations (151 checks: what flies from where, the pop count and
    value, blue landing before red starts, ~2 s for the answer, clean aborts,
    keys locked, reduced motion).
* Verified in Playwright: 9000 generated problems, every stage of every type
  (box counts, what is filled, answer never early), practice and quiz flows,
  and no overflow at 390/1024/1280/1366/1920 over 540 questions.
