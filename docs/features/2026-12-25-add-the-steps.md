# Add the Steps: Log Laws, Equations and Scales (25 Dec 2026)

Stage 5 teaching tool, Phase 2 of the **Logarithms series** (MA5-LOG-P-01, Path: content statement `laws`). Plan: project doc `claude/logarithms-series-plan.md`. Design: `claude/add-the-steps-design.md`. Tool 1 is What Power? (`2026-12-25-what-power.md`).

**One idea: on these rulers the lengths add and the numbers multiply. Every law of logarithms is that sentence.**

- Page `interactive-tools/stage-5/algebra/add-the-steps/`, source `tools/tool-shell/src/add-the-steps.html` (edit it, then `python3 build.py src/add-the-steps.html ../../interactive-tools/stage-5/algebra/add-the-steps/index.html` from `tools/tool-shell/`). Store `mmt.addTheSteps.v1`, test hook `window.__ATS__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit parts: **`tools/relate/slide.js`** (rulers that slide, lengths laid end to end) and **`tools/relate/lawbook.js/.css/.html`** (the Law Book, for any tool).
- `tools/relate/logs.js`: a choice with two or more logarithms may break onto a second line after a sign, never inside a logarithm.

## The five tabs
1. **Slide the rulers** (the button says Slide). Two ordinary rulers first (5 + 2). Then every step is × 2: put the top ruler’s 1 above 8 and look under its 4. 3 steps and 2 steps are 5 steps, so 8 × 4 = 32. No law is written until the class has counted. Mild divides. Medium is a slide rule from 1 to 10 (2.5 × 3.2), with the lengths from the log key. Spicy uses fractions, or goes off the end and comes back one step.
2. **The laws.** A logarithm is a length. A product, a quotient, a power: numbers first (Sweet), then with letters from the index law (Mild). Spicy: 1 over a number, a square root, logₐ aˣ, and a to the power logₐ x. “Careful” steps: there is no law for log (m + n), and (log m)ᵏ is not log (mᵏ). Each law goes into the Law Book beside the index law it comes from (button on this tab, or L; it can be printed).
3. **One logarithm.** log₆ 4 + log₆ 9: neither is whole, and the answer is exactly 2. A number in front goes inside as a power first (Mild). Medium: pull one apart, and find someone’s mistake. Spicy: write log 12 with p and q; which number can’t be written that way?
4. **Solve it.** Find the number, the power or the base (Sweet). Use a law first (Mild). 2ˣ = 20 (Medium): estimate, take the logarithm of both sides, bring x down, and count how many lengths of log 2 fit into log 20. Spicy: savings, a town, a debt, a medicine, and 5 × 2ˣ = 60.
5. **Scales.** Earthquakes, sound and acidity. How many steps of × 10? Work backwards. Two mowers aren’t twice as many decibels. Which change multiplies by more? What does the scale hide?

Explore on every tab with challenges, and Your own on every tab. Tab 4’s Explore opens on the grapher.

## The grapher learned logarithms
`y = log_2(x)`, `log₂ x`, `log2(x)`, `log(x)` (base 10), `log_a(x)` with a base slider, `log_{1/2} x`, `x = 2^y` and `log_2 y = x` (drawn, and it says which y = … is the same graph). **Swap x and y** draws y = x dashed and the swapped graph. A table can go up by × 2 each row. A Logarithms set in Make this graph. A `log□` key on the maths keypad.
- `tools/grapher/src/1-maths.js`: `GR.logs(true)` turns it on; **it is off in every tool and quiz that uses the reader**, which say “Logarithms can’t be used here.” New: `GR.logQ`, `GR.swap`, `GR.bases`. Curves are followed right up to where they stop, and **crossings very close to an asymptote are now found** (y = x³ + 2x and y = 1/(x − 7) at x ≈ 7.003 was missed before).
- So the six tools, nine quizzes and four worksheet creators that contain the reader were built again. Old and new readers were compared on 72 000 results: the only differences are those extra crossings and a finer line near an asymptote.

## The calculator learned a log key with a box for the base
`log□` is where `x` was; in TABLE mode the key is still `x`, with log□ on SHIFT. Type the base, then ▶, then the number. Exact when it can be: log₈ 4 = 2/3. Keyboard: `l`. In code: `MMTCalc.play(['logb','2','right','2','0','pc','eq'])`.

## What Power? changed too
Tab 5’s Explore has **On the grapher** (both graphs, the mirror and a base slider). Tab 4 says how to use the log□ key.

## Things that were decided
- Two rulers slide before any law is written; log□ on the calculator (Jeff, 25 Dec).
- **NESA’s dot point 7, “a variety of logarithmic results”, uses our own list** (logₐ a = 1, logₐ 1 = 0, logₐ aˣ = x, a^(logₐ x) = x, 1/x, √x): check it against the syllabus page.
- The two sides of an equation are given log₁₀, because that is the key a class has. The log□ answer comes last, as a check.
- No natural logarithms, no change of base rule, no moved logarithm graphs, no quadratics inside a logarithm.
- Real values are rounded. Earthquakes: Geoscience Australia (one more is waves 10 times as high at the same distance, about 32 times the energy; Newcastle 1989 was 5.4, Meckering 1968 was 6.5). Sound: SafeWork SA, Safe Work Australia, Federation University. pH: US Geological Survey, US EPA. Savings, the town, the debt and the medicine are made up, and the card says so.

## Checked
Every answer and every wrong answer worked out again from the words on the page: 89 questions, with and without the extra steps, and about 390 of the teacher’s own at a time. That found three wrong choices that happened to be true (such as log₃ 81 ÷ log₃ 9 for log₃ 9) and choices that were the same twice: fixed, and guarded for typed questions. 180 swapped answers put in on purpose: 164 caught, and the other 16 are word questions, read by hand. Explore with a mouse and with touch; six screen sizes and three text sizes; grapher maths 206 000 checks. Not tried on a real iPad, whiteboard or with a class.
