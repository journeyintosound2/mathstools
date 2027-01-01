# What Is It Out of 100? Fractions and Percentages (rebuilt 2027-01-02)

Older tools, phase 5 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/number/fraction-to-percentage/`. It was *Fraction to Percentage* (Aug 2026). The old name stays in the search words. MA4-FRC-C-01 (`fdp-conversions`).

## What was wrong with the old one
The model was right, and it is kept: one line, with the fraction above and the percentage below. But the class only watched. Nobody had to say how much one part is, or whether 3/5 is past halfway, and the mistakes that matter (5 parts of 5%; 25% is 1/25; 0.5% is a half) never came up. Some words were 7 px on a laptop.

## One idea
**A fraction and a percentage are two names for one place. The whole is 100%, so first ask how much one part is.** One line, never two: the bar that is cut up lies on it.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Fraction to % | 3/5: more or less than half, share 100%, count on | 3/8: parts of a percent (12% eight times leaves 4% over) | 2/3: 33% three times leaves 1%. Share that too | 7/5: past the whole. One whole is still 100% |
| 2 % to fraction | 60%: 60 of 100 small parts, joined in groups of 20 | A student says 25% is 1/25. Is it ever true? | 37.5%: cut the 100 parts in two | 0.5% (the first 1% of the line, made bigger), or 140% |
| 3 Use one you know | 1/5 is 20%, so 1/10 and 1/20 | 1/8 is 12.5%, so 7/8 is the rest | 11/20 is a half and a twentieth; or go past and come back | Any fraction, such as 3/7: about how much, then a calculator, then round at the end |

- **The class decides first** on every step, with a reply to every choice. Wrong choices are drawn: five parts of 5% stop at 25%.
- **Every part ends in Explore**: slide the end of the shaded part (past 100% as well), and challenges.
- **Your own**: any fraction up to 3 with a bottom number up to 100, or any percentage from 0.1% to 300%. What is typed stays on the page.
- **Settings**: 7/5 or 1 2/5; the extra questions; tempting mistakes.
- Calculator questions use the MMT-100AU.

*100% of What?* is the next tool: a percentage **of an amount**. *Which Is Bigger?* is for comparing.

## Built from
- Source `tools/tool-shell/src/fraction-to-percentage.html`, store `mmt.outOf100.v1`, hook `window.__HUND__`.
- `tools/relate/route.js`, which can now lay a cut bar on its line (`bd`), write a mixed number as a name (`#1 2/5`) and give the knob two arrows instead of a letter. The two double number line tools use the same file and were built again (nothing on them has changed).
- The quiz and the worksheet creator have their own engines and are as they were.

## Checked
Every question twice (7/5 and 1 2/5), and about 490 typed ones: the answers, the lines of working, the sums in the replies, and that no two choices are worth the same, all worked out again from the words on the page. Every step at nine screen sizes; drags with a mouse and with touch at five sizes; 1,080 presses at random; every challenge can be met; the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
