# BIN TOSS STUDENT INTERACTIVE — "CHANGE CHARACTER" WHILE PLAYING

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28, evening): BIN TOSS STUDENT INTERACTIVE — "CHANGE CHARACTER" WHILE PLAYING.** Topbar button `#charBtn`
(the current character's face cropped from `chars.webp` by `paintCharBtn()`/`FACE_Y`; words beside it only from 1800px,
a ⇄ badge below that; hidden under 340px) plus a "Change character" link in the practice status card. `ACT.chars` works in
`CHAR_OK` phases (intro, spot, predict, aim, power, results, price); mid-throw or mid-stall it toasts "You can change
character between throws". `charPanel(back)` remembers where you were and `ACT.charBack` returns there (same spot, same
throw count, same angle); the chooser has a Back button. Topbar fix at the same time: from 1500px down the grid is
`auto minmax(0,1fr) auto`, so the buttons can no longer slide under the title (they did at 1024–1100 before). Test: `t5.py`.
