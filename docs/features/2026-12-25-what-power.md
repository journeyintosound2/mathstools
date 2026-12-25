# What Power? Logarithms and Their Graphs (25 Dec 2026)

Stage 5 teaching tool, Phase 1 of the **Logarithms series** (MA5-LOG-P-01, Path: content statement `examine`; NESA’s dot points 1 to 5). Plan: project doc `claude/logarithms-series-plan.md`. Design: `claude/what-power-design.md`.

**One idea: a ruler where equal steps multiply. A logarithm is how many steps a number is from 1.**

- Page `interactive-tools/stage-5/algebra/what-power/`, source `tools/tool-shell/src/what-power.html` (edit it, then `python3 build.py src/what-power.html ../../interactive-tools/stage-5/algebra/what-power/index.html` from `tools/tool-shell/`). Store `mmt.whatPower.v1`, test hook `window.__WP__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit part **`tools/relate/logs.js`** + `logs.css`: numbers as exact fractions, `exLog`, `rootQ`, the writing (`PW`, `LG`, `eqPW`, `eqLG`), the ruler (`rulF`, `rulS`, `hopsS`, `bandS`, `pinS`), a sentence whose numbers move (`sentS`) and the graph that turns over y = x (`expS`, `foldP`). Phases 2 and 3 use it. Not with `poly.js` (some names are the same); no grapher maths needed.
- `tools/relate/stage.js`: board text can now have something below the line, `log_{2}`, and italics inside `^{~x~}`. Nothing else changes, so other tools don’t need building again.

## Colours, everywhere
The base is purple, the power (the logarithm) is orange, the number is blue. What is asked about is pink.

## The five tabs
1. **Too big for the ruler** (the button says Too big): real things on an ordinary number line. Where does the car go? Almost at 0. Four of the five end up in one heap. What could we change? A longer line would be 10 km long. Make every step × 10, and the marks 1, 10, 100 … spread out of the heap. Count the steps from 1: that number is the logarithm. Then: n steps apart is × 10ⁿ, not × n (Mild), between two marks (Medium), less than 1, work backwards (Spicy).
2. **What power?** `log₂ 32` asks “What power of 2 is 32?”. Start at 1, count the steps. 1 is no steps; ⅛ is three steps back; `log₈ 4` cuts each step into three smaller ones; base ½; 0 and −8 are never reached.
3. **Say it both ways** 3⁴ = 81 and log₃ 81 = 4 are one picture. The class finds the base, then the power, and each number moves across to its place. Medium: find x by writing the other form. Spicy: letters.
4. **Between the marks** `log₂ 10` is between 3 and 4. Half a step is × √2, not + 4. Zoom in to tenths, then hundredths, then the calculator. Spicy: less than 1, and from the logarithm to the number.
5. **Swap x and y** Fill in y = 2ˣ, swap every pair, find the mirror, flip the graph. Domain, range, asymptote, side by side. Medium: find the base from one point. Spicy: a base between 0 and 1, and why the base can’t be 1.

Explore on every tab, with challenges: zoom an ordinary line in and out, hop along any ruler (halves and thirds of a step too), cover one of the three numbers, close in on a logarithm with one ruler for each digit, drag (1, a) to change the base of both graphs.

## Things that were decided
- Opens on the things that are too big for an ordinary line (Jeff, 25 Dec), with the Powers Ladder’s idea laid on its side in tab 2.
- Sound, earthquakes and acidity wait for Tool 2 (scales), beside the laws.
- Values are rounded, and the card says so. Sources for the magpie, kangaroo, Olympic pool, Sydney Harbour, snail and space station are in the source file.
- No natural logarithms, no change of base rule, no moved logarithm graphs.
- “On the grapher” is not in this tool yet: the grapher learns logarithms in Phase 2.
- Icons: Tabler Icons (MIT licence, credited in the source), and five drawn for this tool.

## Checked
Every answer and every wrong answer worked out again from the words on the page (84 questions, with and without the extra questions, and 58 of the teacher’s own); Explore with a mouse and with touch; six screen sizes and three text sizes. Not tried on a real iPad, whiteboard or with a class.
