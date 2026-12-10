# ORDER OF OPERATIONS — SAY WHAT YOU SEE

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-16, redesigned 2026-10-19, refined same afternoon — being pushed): ORDER OF OPERATIONS — SAY WHAT YOU SEE.**
`interactive-tools/stage-4/number/order-of-operations-in-words/`, built from Jeff's
"Order of operations review" deck. Listed under **MA4-INT-C-01** and **MA3-MR-02**
(two rows in `resources/toolLinks.js`, one URL), homepage Interactive card.
Self-contained, no Firebase.
* **NO ACRONYM, ANYWHERE (teacher decision).** An expression describes a picture:
  `5 + 3 × 5` is "5 and 3 groups of 5"; the 3 counts groups and is never tiles.
  ÷ reads as a fraction of an amount: `10 − 4 ÷ 2` is "10 take away half of 4".
* **THE BOARD LOOKS LIKE THE SLIDES (teacher feedback 2026-10-19).** Tiles only —
  NO boxes, brackets, frames, labels or highlight glows (they were cognitive load
  and funnelled answers). Structure is spacing. The SYMBOLS for each top-level
  amount sit large ABOVE its tiles, the operator in the gap; the WORDS sit below
  (toggle). Teacher-talk prompts are OFF by default ("what do you notice?" is the
  teacher's to ask). Do not put explanatory text back on the board.
* **Pictures:** k × (plain number) is an ARRAY, one row per group (never repeated
  dice — dice-5 next to three dice-5s read as "4 groups of 5"). Groups of anything
  else stand apart as clusters (Example 2), up to 4 in one row. Literals ≤ 6 are
  dice. `a ÷ k` is the whole amount in k equal rows (columns when parts are
  small) with all but one part FADED — never a box around a part.
* **SUBTRACTION IS THE DECK'S MORPH: the part taken away comes OUT OF the first
  amount, then fades to white.** Never extra tiles laid on top (that was the
  "doubled-up squares" bug). `markTaken`: when the first amount already exists as
  tiles, the subtracted part is drawn from ITS tiles (ids remapped via
  `futureTiles(R)` → `lastOfSign(L)`), and picture-first opens on the whole amount
  so Next shows the split ("what just happened?"). Otherwise (3 × 5 − 4, or no red
  tiles to take) the part is drawn APART, ALREADY RED, until there are tiles: steps
  `zp` (zero pairs added) → `out` (tiles slide out, turning red) → `sub` (fade to white).
* **REFINEMENTS (teacher feedback 2026-10-19 pm):**
  - **Back animates** — `go(dir)` plays the same morph in reverse (`animate(…, "back")`:
    marks clear first, tiles slide home, removed tiles `appear` from white). Texts are
    KEYED by node (`TXT` map) and FLIP-morph between positions both ways.
  - **Subtraction labels follow Jeff's mock-up:** a taken-away group is ONE slot
    (`type:"group"`): the whole amount (24) first, then the part slides out and turns
    RED (`t.mark`; crossed out instead on an integer board, where red = −1). Words
    step: "24" over the WHOLE group (never over the 18), "2 groups of 3" under the red
    tiles (`wordsTexts`, kinds `lab`/`wlab`); these morph into the sentences
    "24 − 2 × 3" above and "24 take away 2 groups of 3" below (`from` points).
  - **Fade on first load:** `tileIn` animates scale only — animating opacity with
    fill-mode `both` overrode `.fade` and showed the faded half solid.
  - **"Bad grammar" brackets:** `grammar()` wraps the left operand when a ÷ or − sits
    in a run of the same kind of sign — (20 ÷ 5) × 2, (6 × 4) ÷ 2, (12 − 3) − 4.
    These grps carry `auto:true`; `otherReading` sees through them, so the
    other reading is 20 ÷ (5 × 2).
* **MORE (teacher requests 2026-10-19, late pm):**
  - **Positive tiles are GREEN** (`--posFill:#4ade80`), negatives red; legend and
    cues say "green". Whole-number taken-away tiles still turn red.
  - **Type your own = an equation editor** (`#typePanel`), in the spirit of the MMT
    Screen one but cut to what the board draws. `tidy()` rewrites as you type
    (* x → ×, / → ÷, - → −, spacing, caret kept); Backspace deletes through the
    spacing; on-screen keypad; `#tpRead` reads it back in words or explains why it
    can't be drawn. Unknown characters (2.5, ^) are KEPT so the error can say why —
    never silently changed.
  - **New problem** (bottom bar, R): `OO.variant(root)` re-picks numbers in the same
    tree (groups/divisors 2–5, divisions built from their answer, amounts near their
    size); the page keeps it only if signs, step kinds, tile count and a sensible
    answer match the current problem. Tag reads "New numbers".
* **ENGINE IS DOM-FREE** (`<script id="ooEngine">`, `var OO`): parse → tree; roles
  fixed at parse; each Next reduces ONE node, post-order left-first; stable tile
  ids, so the board moves rather than redraws. Kinds: mul, div, add, addmix →
  cancel, zp, out, sub, count. Negative count/divisor = "the opposite of": flip.
* **"The other reading"** (button / O): brackets dropped, left to right, or the end
  grouped first (boy with the telescope), drawn as its own run.
* Verified: 1181 Playwright checks (incl. animated Back from every step landing exactly); (1011 runs re-derived independently, value
  constant through every state, no answer early, symbols above every tile and
  words below, no frames, no tiles resting on each other even mid-animation,
  every lesson example + other reading at 1366/1024/1920/1280 with no scroll).
* **RED vs FADED (teacher feedback 2026-10-19, 4pm) — two meanings, never mixed:**
  red (`t.mark`) = being taken away; faded (`t.fade`) = the part of a fraction NOT
  counted. A take-away not yet out of the first amount ((16 − 5) − 4, 3 × 5 − 4) is
  red, not faint; 6 − (−4) ÷ 2 crosses out two tiles and fades the other half.
  (`subParts`/`layout`: `if(!t.fade) t.mark = true`.)
* **Settings:** question sets include **Stage 3: mixed** (`s3mix` = s3mul + s3div).
  Tools menu links only the Worksheet Creator (Student Quiz greyed).
