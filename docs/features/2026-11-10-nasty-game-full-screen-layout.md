# THE NASTY GAME — FULL SCREEN LAYOUT

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-10): THE NASTY GAME — FULL SCREEN LAYOUT.** In `html.mmt-focus` (above 700px) the page
fills the window under the slim banner and the game card is centred vertically with an equal gap above and
below (`--fsGap`, clamp(14px, 3.2vh, 36px)). `fillFocus()` (after every render) tries 1–5 board columns,
binary-searches the biggest `--cell` (≤ 136px) for which the REAL card height fits, then takes the FEWEST
columns within 15% of the biggest, so boards fill the height instead of a short strip. Every board keeps a
hidden placeholder pass button and foot (`.ph`) in full screen, so squares never change size or move
between rolling and choosing. Normal mode and phones are unchanged (`fitBoards()` as before).
