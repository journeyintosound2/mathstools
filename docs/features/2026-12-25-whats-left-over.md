# What's Left Over? Division, Remainders and Factors — Stage 5 teaching tool (2026-12-25)

Phase 2 of the **Polynomials** series (`claude/polynomials-series-plan.md`), on the shared kit (`tools/relate/`). Tool only: its quizzes and worksheets come with the family in Phase 4. Project doc: `claude/whats-left-over-design.md`.

Filed under **MA5-POL-P-01** (Path), `divide` ("Divide polynomials") and `factor-remainder` ("Apply the factor and remainder theorems to solve problems"): NESA's dot points 6 to 12. The names in a number division; divide by a linear polynomial; P(x) = D(x)Q(x) + R(x); the remainder and factor theorems; factorise; solve P(x) = 0 up to degree 4; at most n zeroes.

## The one idea

**Dividing is finding the other side of a rectangle, and the remainder is the piece that won't fit.** 159 squares in columns of 12 make 13 columns, with 3 left over. Put x in place of ten and it is (x² + 5x + 9) ÷ (x + 2). Then slide x to −2: a side is 0, the rectangle has gone, and only the 3 is left. So P(−2) is the remainder. That is the remainder theorem, and a remainder of 0 is the factor theorem.

Colours are by power, as in Any Number for Ten. Pink is what is not known yet.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/whats-left-over.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/whats-left-over.html ../../interactive-tools/stage-5/algebra/whats-left-over/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/poly.js` | **New, shared by both polynomial tools** (moved out of Any Number for Ten, which was built again and says and does the same). Polynomials as lists of coefficients, exact sums, `divP` (long division, a round at a time), how they are written, reading what is typed, and the words of the steps |
| `tools/relate/polypic.js` | **New.** The colours by power, columns with coloured heads, a slider, labels that fit |
| `tools/relate/poly.css` | **New.** Their styles |
| `interactive-tools/stage-5/algebra/whats-left-over/index.html` | The built page (never edit it) |

localStorage `mmt.whatsLeftOver.v1` (settings only). `?tab=1..5` opens a tab and `?level=sweet|mild|med|spicy` a level, for one visit. Test hook `window.__WLO__`. No Firebase.

**After a change to `poly.js`, `polypic.js`, `poly.css` or `tools/grapher/src/1-maths.js`, build both polynomial tools again.**

## The tabs (keys 1 to 5)

1. **A number first.** 159 ÷ 12 as a rectangle 12 high: ten columns, then three more, then 3 squares in a column that can't be finished. Dividend, divisor, quotient, remainder. Which remainder can't happen? Then every ten becomes x. Medium: the four names in P(x) = D(x)Q(x) + R(x), why it stops there (the remainder has a lower degree), and the rectangle turned on its side. Spicy: the dividend or the divisor is missing.
2. **Divide.** The grid from Any Number for Ten run backwards. One side and the area are known. *x times what is x²?* fills a column; the row underneath says what is **still to make**. **Long division is written beside it, a line for each move**, and the line being worked on is picked out in yellow. A missing term gets a 0. Spicy: 2x − 1 and degree 4.
3. **Make a side 0.** x = 4 gives 6 × 7 + 3 = 45. Slide x until a side is 0: what is left? Check it the long way. Does it always work? Then a new divisor, with no dividing. Medium and Spicy: find k from a remainder; find a and b from two; ax − b and P(b/a).
4. **Is it a factor?** A factor leaves nothing over. Sweet and Mild: the number to test is given (one that fails, then one that works). **From Medium the class chooses**: which numbers divide the constant term, then click to test them. The lesson goes on with whichever zero the class finds. Then divide, factorise what is left, and write the whole product. Spicy: 2x³ + 3x² − 8x + 3, or find k first.
5. **Every zero.** Solve P(x) = 0. Find one, divide, finish with a quadratic. Could degree 3 have four zeroes? Why only two (a double zero), or only one (x² + 1 is never 0)? Spicy: degree 4, zeroes that are fractions, and exact surds such as 1 ± √2.

## Settings

Level (Sweet, Mild, Medium, Spicy, Mixed) · **The extra questions** (on): four names, how big a remainder can be, why it stops, does it always work, what makes a factor, could there be more · **Check with x = 10** (on; tabs 1, 2 and 4) · **Long division beside the grid** (on; tabs 2, 4 and 5).

## Explore

1: change the number or the divisor. 2: click any number in P(x) or the divisor; *change one number so that nothing is left over*. 3: slide x past the zero (a negative side runs the other way, and a negative area is pink with stripes); choose a divisor that leaves 15 over. 4: change the polynomial and watch the row of values; *make x − 2 a factor*. 5: build a polynomial by clicking its zeroes on a number line, up to degree 4; *degree 4 with exactly two zeroes*.

**Your own** (the pencil, every tab): any division of numbers; any polynomial of degree 2 to 4 and a linear divisor; a polynomial to factorise or solve, as long as a whole number makes it 0.

## Decisions (Jeff, 25 Dec)

- The grid is the main picture and long division is beside it. 2x − 1 is Spicy only. The class chooses what to test from Medium. Exact surds are in, at Spicy.
- Synthetic division is not in NESA's dot points and is not here.
- Rectangles are drawn to scale where they can be (Sweet, and tab 3 with a quadratic). With negatives, the cells are all one size, as in Factorising.
- "Zero" for P(x), "solution" for P(x) = 0. *Roots* comes with the graphs in Phase 3.
- An answer such as (x − 2)(x² + 5) + 3 always has brackets round the quotient, even one term: x(−x) + 4.

## Tested

The words of every step of the 69 questions and 58 typed ones read off the page, and every answer, wrong answer, line of long division and board line worked out again with a computer algebra system (over 64,000 checks). That found four faults, all fixed: (x − 1)(x + 1) marked wrong as a way to write (x + 1)(x − 1); a −⅓ that had been rounded; two sets of "wrong" solutions that were right. Explore and the number tests played with a mouse, keys and touch (over 70,000 checks), with the class finding a different zero each time. Every step at six sizes and three text sizes, and part-way through its movement. Not tried on a real iPad, phone or whiteboard.
