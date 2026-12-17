# CHECKERS — PASS AND PLAY: END TURN AND "SPOT THE MISSED JUMP"

**NEW (2026-12-17, Jeff's request): Pass and Play no longer hands over by itself, and jumping can be optional under the old huff rule.**
`games/checkers.html` only (one file, no `?v=` chain). Play the Computer and Play a Friend are unchanged: official rules, and a move is final.

* **End turn.** In Pass and Play a move goes on the board and waits. A row under the turn card holds **Undo** (or **Missed jump?**) and **End turn**.
  Until End turn, Undo takes the move back (a huff made this turn stays). The mover's clock keeps running until End turn, because End turn
  is the clock press; Black's first move stays untimed. "Turn the board each move in Pass and Play" now turns it at End turn. A move that
  ends the game ends it at once.
* **Why under the turn card and not in the player bars.** The bars were tried first. At 1024×768 and 1080×810 (iPad landscape) the bottom
  bar is below the fold (it already was), so Black's End turn needed a scroll. The turn card is on screen at every size. In one column
  (≤1080) the board gives up the row's height (`.chess-area.has-ta`, `--bs` − 54px) so its bottom edge stays where it was. On desktop the
  row sits in the side column and the board is unchanged. On a 390 phone the board keeps its size and sits 48px lower.
* **Jumps** (a setup choice, remembered in `mmtCheckersLocalRule`): **Spot the missed jump** (default) or **Must jump (official rules)**.
  A save from before v2 has no `rule`, so it continues under the official rules.
* **The huff.** No capture is forced (`D.anyMoves`), and a multiple jump may stop after any hop (End turn mid-jump → `D.prefixMove`).
  `D.missedJump(s, m)` is judged BEFORE the move. A miss is either a step while any capture was there (every piece that could have jumped
  can be huffed, and one that stepped instead is huffed on its new square), or a jump that stops while the same piece could go on (that
  piece). **Missed jump?** is offered at the start of EVERY turn after the first, whether or not anything was missed. Press it and every one
  of the other player's pieces is ringed the same way; tap one.
  - Right: the piece comes off free (`D.removePiece` keeps the hash and the forty-move count right), the missed jump flashes red for about
    3 s with "Spotted! Black missed the jump 15x22, so you take that piece…", and the claimant still has their move.
  - Wrong: "No: that piece had no jump to make."
  - One try a turn. Cancel, Esc or tapping your own piece cancels without using the try. Moving ends the chance (Undo brings it back).
  - If nobody spots it, nothing on screen says it happened. The end-of-game box counts **Missed jumps** and **Spotted** for each player.
* **Nothing gives a miss away.** There is no "You must capture" and no flashing movers. After a hop the message is the same whether or
  not the jump could go on. The "Show legal moves" setting still rings capture landings for the piece you pick up.
* **Notes.** A huff is written in front of the move that followed it: `H15 18-14` (`H15` alone if the huff ended the game). The move list
  shows it as a red H tag, and Rules → Pass and Play explains it. Saves add `rule, pending, turnHuff, claimUsed`, and `replayLocal()`
  rebuilds the board, who missed what, and the counts.
* **Arabic and Farsi** for every new string were drafted by Claude; a fluent speaker should check them ("huff" is left as هاف (huff)).
* **Verified.**
  - Engine: perft to depth 7 unchanged. 300 random games (52,876 moves) under the huff rule: `missedJump` matches the rule, notation
    round-trips, and the hash is right after every huff.
  - About 70 Playwright checks: End turn and Undo; right, wrong and cancelled claims; a jump stopped part-way; a huff that wins; the
    official rule's warning and refusal; clocks; the board turning; save and continue mid-turn and after a huff; v1 saves; End turn from
    the keyboard; Esc; resigning while a move waits; computer mode and Takeback unchanged.
  - Layout at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 in English and Farsi, with 20-character names and a clock: no
    sideways scroll, every turn button on screen, player bars unchanged.
  - Play a Friend was not re-tested against Firestore (its code path is unchanged).
* **Ideas not built.** The huff for Play the Computer (it would need to miss jumps sometimes and spot yours) and for Play a Friend (the
  room would need a rule field and the H notes).
