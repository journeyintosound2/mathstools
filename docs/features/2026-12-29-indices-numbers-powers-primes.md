# Index Laws and The Powers Ladder with numbers, two quizzes and a worksheet creator (2026-12-29)

Phase 4 of the **Stage 4 Indices series** (MA4-IND-C-01). Plan: project doc `claude/indices-stage-4-plan.md`. Designs: `claude/index-laws-with-numbers-design.md`, `claude/indices-family-quiz-worksheet.md`.

## 1. Two number-only tools
Jeff (29 Dec): the number-only version goes inside the same tools, and the Stage 5 versions stay as they are. So each is a page in the older tool's own folder.

| Tool | Page | Source | Hook, store |
|---|---|---|---|
| **Index Laws with Numbers** | `interactive-tools/stage-5/number/index-laws/numbers.html` | `tools/tool-shell/src/index-laws-numbers.html` | `__ILN__`, `mmt.indexLawsNumbers.v1` |
| **The Powers Ladder with Numbers** | `interactive-tools/stage-5/number/powers-ladder/numbers.html` | `tools/tool-shell/src/powers-ladder-numbers.html` | `__PLN__`, `mmt.powersLadderNumbers.v1` |

Build from `tools/tool-shell/`: `python3 build.py src/index-laws-numbers.html ../../interactive-tools/stage-5/number/index-laws/numbers.html`, and the same for the ladder.

- **Old links still work.** The two Stage 5 pages (and their sources) gained one line in the head: `?stage=4` goes to `numbers.html` and keeps everything else in the link. The Powers Ladder's old tab 2 (Many ladders) is tab 3 on the new page. Nothing else in them changed, so their quizzes are still cut from the same engines.
- **The class works out both sides first**, at every level: 2³ × 2⁴ is 8 × 16 = 128, and 2⁷ is 128, before anything is joined. The law is said last, in words with numbers ("Three 2s and four 2s are seven 2s"), never in letters.
- **Index Laws with Numbers**, four tabs: *Join the rows* (multiply; Mild 2⁴ × 2 and three powers; Medium a missing index; Spicy 4 × 2³ by cutting each 4 into 2 × 2) · *Pair them up* (divide; each pair is 1; all pairs, so 5⁰ = 1; Spicy 4³ ÷ 2⁴) · *Copies of copies* ((2³)²; 2³ × 2² beside (2³)²; a missing index; 8² as a power of 2) · *Can you join them?* from Mild: 2³ × 3² can't be one power, 2³ × 5³ can (10³), 2³ + 2⁴ can't, 2³ + 2³ can (2⁴).
- **The Powers Ladder with Numbers**, three tabs: *Down to 0* (÷ 2 at each step, 16, 8, 4, 2, and then 1; 5³ ÷ 5³ two ways; 2³ + 2⁰) · *Climb and step down* (× 2³ is three rungs up; ÷ 2² is two down) · *Many ladders* (64 on the ladders of 2, 4 and 8, drawn to one scale, so equal numbers are level). It stops at the index 0: indices below 0 are Stage 5.
- New kit part `tools/relate/laws.js`: rows of tiles that join, pair up or turn into copies of copies, and ladders of powers. Both tools use it.

## 2. Two student quizzes
`online-quizzes/stage-4/number/powers-and-roots/`: **Powers and Index Notation** (`powers-and-index-notation.html`) and **Divisibility and Prime Factors** (`divisibility-and-prime-factors.html`). Built by `python3 tools/indices-quiz/build.py` from the engines of What Is the Little Number Doing? and What Is It Made Of? Ten questions a level, one mark each, first check scores.

- **Factor trees are built on the screen** (`parts/p4_tree.js`): click a number, then choose a pair (Sweet) or type two numbers (Mild). Any tree that ends in primes is right. From Medium the prime factors are typed in index form.
- The answer box takes powers: `^` goes up to the index, `x` types ×. 2 × 2 × 3 × 3 and 4 × 9 get a nudge, not a cross.
- The calculator is there from Medium, only where it doesn't do the thinking (5⁵, 12³). **Press** plays the keys with xʸ.
- `python3 build.py` changes the older families' shared parts through `PATCH2`, each checked. New here: the line under the picture now ends one sentence before it starts the next, so "150 = 10 × 15 10 = 2 × 5" can't happen.

## 3. Worksheet creator: Powers and Prime Factors
`worksheet-creators/stage-4/number/powers-and-prime-factors.html` (`tools/indices-quiz/ws/`, frame key `ppf`): 18 sections, A to H powers, I to N prime factors, O and P explain and make, Q quick questions, R cards to cut out and match. After `build.py`: `python3 tools/worksheet-frame/rebuild.py . powers-and-prime-factors` from the repo root.

- Tables to fill, boxes for a base and an index, squares and cubes to count, a table of divisibility tests to tick, factor trees to finish (Sweet and Mild) and to draw (Medium and Spicy).
- **Black and white paints every `circle` black**, so pictures for paper use `ellipse`.

## Checked
Both tools: every question in the banks worked out again another way, typed entries, random moves, nine screen sizes, largest text with the calculator open. That found four sums the tool called impossible to join that can be joined (5⁴ × 3² is 75², 2² + 2⁵ is 6²), now out of the banks. Quizzes: about 3 500 questions worked out again, wrong answers planted in the checker, every question answered right and wrong on a laptop and a phone, 1 440 screens at nine sizes, 21 000 random presses. Worksheet: about 2 300 questions and keys worked out again, every section at three spacings in three layouts, PDF, black and white. Not tried on a real iPad, on paper or with a class.
