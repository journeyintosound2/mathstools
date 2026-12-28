# What Is It Made Of? Divisibility and Prime Factors (2026-12-28)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Indices series** (MA4-IND-C-01 `prime-factors`, and the start of `roots`). Plan: project doc `claude/indices-stage-4-plan.md`. Design: `claude/what-is-it-made-of-design.md`

**One idea: every whole number from 2 up is made from primes in only one way, and its primes tell you what goes into it, without dividing.**

- Page `interactive-tools/stage-4/number/what-is-it-made-of/`. Source `tools/tool-shell/src/what-is-it-made-of.html` (edit it, then `python3 build.py src/what-is-it-made-of.html ../../interactive-tools/stage-4/number/what-is-it-made-of/index.html` from `tools/tool-shell/`).
- Pages to print: `prime-tiles.html` in the same folder, edited directly. **Three** A4 pages: two sets of tiles to cut out, a page for students with a game (Cross It Out), a page for the teacher.
- Store `mmt.madeOf.v1`, test hook `window.__WMO__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/primes.js`: factor trees, prime tiles that glide between a tree, a tray and equal bags, blocks cut into groups with what is left over, digit cards with ticks, and a table of factors.
- No quiz or worksheet of its own until Phase 4.

## The four tabs
1. **Does it go in?** The class sees *why* each quick test works before it meets the rule. Take the 5s out of one ten, then one hundred: nothing is left, so only the ones matter. A ten leaves 2 when the 4s come out, but a hundred leaves nothing: the last two digits. For 3, each ten and each hundred leaves 1, so the digits count what is left over. 6 needs 2 and 3 (and 2 and 4 don't make a test for 8). At Medium all six tests on one number; at Spicy a digit is missing.
2. **Break it down.** Team A breaks up 24. The class is Team B and chooses its own first step. The trees look different, and the primes are the same. At Medium Team B takes the smallest prime each time, or a tree has stopped too soon at a number that looks prime (51, 57, 87, 91). At Spicy numbers are missing from the tree.
3. **Read it.** 180 = 2² × 3² × 5. Take out the tiles for 12: they are all there, and 15 is left. 8 needs three 2s, and there are only two. At Medium every factor in a table (none, one or two 3s; none to three 2s). At Spicy: is 13 × 17 prime? Which tiles are missing, so that 8 goes in?
4. **Square or cube?** Share the tiles equally between two bags, or three. 144 gives 12 and 12. 72 leaves a 2 over: multiply by one more 2, or divide by it.

Explore with challenges on every tab; on tab 2 a number in the tree can be pressed to break it up. Your own on every tab. **Tempting mistakes** are off to start with. Nothing typed is saved.

## Checked
Every sum, choice, reason, tick, tray and bag worked out again another way (0 wrong), for every question the lists can make and about 1,900 random ones; ten mistakes planted in the tool, and all ten found once two gaps in the checker were closed. All steps at eight screen sizes with no overlaps or cut-off labels; random moves in Explore; every challenge can be met; 103 typed entries. The three pages printed to a PDF. Not tried on a real iPad, on paper or with a class.
