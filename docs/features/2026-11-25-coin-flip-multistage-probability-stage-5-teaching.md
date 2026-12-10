# COIN FLIP: MULTISTAGE PROBABILITY — Stage 5 teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-25. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-25): COIN FLIP: MULTISTAGE PROBABILITY — Stage 5 teaching tool** at
`interactive-tools/stage-5/statistics-probability/coin-flip/` (single file, vanilla JS, same MMT shell as Battle Royale; MA5-PRO-C-01).
* **Second "setting" in the multistage series.** The **Settings menu in both tools is now the scenario chooser** (Battle Royale / Coin Flip
  links, current one ticked) plus a short Options list. Rounds and Fractions/Percentages were removed from the Battle Royale menu because
  they are already on the board toolbar. **A new setting = a new sibling folder + one more link in every setting's menu.**
* **Questions model (2026-11-26).** `QS(n)` builds the questions the class can be asked for n flips (at least one head, at least
  one tail, all heads, no heads, exactly k heads, more heads than tails, a named order), dropping any two that pick out the same
  outcomes. ONE question drives the set-up card, the maths checker and the simulate tiles, so they cannot disagree. The set-up
  screen is just "How many flips?" + a Question dropdown; picking a question opens a "Make your prediction" card with the shared
  likelihood slider. Step 1 is the coin and the words "Click to flip the coin", nothing else.
* Steps: **The coin** (one coin, click to flip, nothing recorded — teacher discussion of a single stage) → **Flip** (a small
  "How many flips?" set-up card: 2/3/4 plus the optional class prediction, then the experiment) → The maths → Simulate.
  Options: fair or weighted coin (3/5, 3/4), flip speed, class questions. "New experiment" and `R` return to the set-up card.
* **The coin art is deliberately not the real 50c.** The Coat of Arms (reverse) and the monarch's effigy (obverse) are protected
  designs, so the faces carry raised lettering instead: HEADS / 50 CENTS / AUSTRALIA and 50 / CENTS / AUSTRALIA on a twelve-sided
  silver blank with a bevelled rim. Do not trace the real faces or embed photos of the coin.
* **One tree renderer `treeSVG(o)`** draws the live tree (levels appear as flips land; taken arm green, arm not taken grey, the two arms about
  to be decided identical) and the worked tree (reveal by flip, outcomes, leaf chances, event paths in green).
* Coin: stylised twelve-sided 50c drawn in SVG (generic silhouette + HEADS, "50" + TAILS; **no portrait or coat of arms on purpose**).
  Result is decided first, then the toss runs with the Web Animations API (`flip()`), so there is no CSS-transition reflow bug.
* Maths step has an event checker (exactly k heads / at least 1) with hints for one-path, one-flip and "k out of n" answers.
* localStorage `mmt.coinFlip.v1` (settings only). Test hook `window.__CF__`. Not built yet: lesson plan, worksheet, quiz, Firebase.
