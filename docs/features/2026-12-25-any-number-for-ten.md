# Any Number for Ten: Polynomials — Stage 5 teaching tool (2026-12-25)

Phase 1 of the **Polynomials** series (`claude/polynomials-series-plan.md`), on the shared kit (`tools/relate/`). Tool only: its quizzes and worksheets come with the family in Phase 4. Project doc: `claude/any-number-for-ten-design.md`.

Filed under **MA5-POL-P-01** (Path), `define-operate` ("Define and operate with polynomials"): recognise a polynomial, name its degree, leading term, leading coefficient, constant term, monic and non-monic, use P(x) and P(c), and add, subtract and multiply polynomials.

## The one idea

**A polynomial is place value with any number for ten.** 325 is 3 hundreds, 2 tens and 5 ones. Make every ten an 8, then a 100, then any number at all, and it is 3x² + 2x + 5. So every polynomial has columns (ones, x, x², x³ …), and:

- what has no column is not part of a polynomial (1/x, √x, 2ˣ);
- a missing term is a 0 in its column, as in 305;
- P(3) is what the columns are worth when x is 3;
- like terms are in the same column, and nothing is carried, because we don't know how many ones make an x;
- a product is a grid, and its like terms are on the diagonals.

Each column keeps its colour everywhere: ones amber, x blue, x² purple, x³ teal, x⁴ water blue. Pink is what is not known yet, or has no column.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/any-number-for-ten.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/any-number-for-ten.html ../../interactive-tools/stage-5/algebra/any-number-for-ten/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/poly.js`, `polypic.js`, `poly.css` | Polynomials, their pictures and their styles, shared with What's Left Over? since the same day (they began here). After a change to one of them, build both tools again |
| `tools/relate/` | `util`, `bits`, `rule`, `stage`, `steps`: used as they are |
| `tools/grapher/src/1-maths.js` | Also included, as `GRM`: it reads what is typed. If it changes, build this tool again too |
| `interactive-tools/stage-5/algebra/any-number-for-ten/index.html` | The built page (never edit it) |

localStorage `mmt.anyNumberForTen.v1` (settings only). `?tab=1..5` opens a tab and `?level=sweet|mild|med|spicy` a level, for one visit. Test hook `window.__ANF__`. No Firebase.

**For Phases 3 and 4**, in `poly.js`: a polynomial is a list of its coefficients, the ones first (3x² + 2x + 5 is `[5, 2, 3]`). `polT` / `polH` write one on the board or on the page, `terms`, `degP`, `valP`, `linP` (aP + bQ) and `mulP` work with them; `EX(text)` reads any expression and says whether it is a polynomial and, if not, which part has no column and why; `nu` writes a value exactly (⅞, 0.0625), never rounded after an equals sign; `chartF` / `headS` (in `polypic.js`) draw the columns. The grid is `scMul` in this source, and `gridDiv` in What's Left Over? runs it backwards.

## The tabs (keys 1 to 5)

1. **What counts?** Sweet opens with a number taken apart in base-ten blocks: 325, then every ten an 8, then a 100, then x. What can the numbers in front be? (Any real number: no reason to stop at 9.) Which one has no column? (1/x.) From Mild on: three pairs, A and B, polynomial or not, chosen so that look-alikes sit together: x/2 and 2/x, √3x and √(3x), x⁴ + 3² and x⁴ + 3ˣ, (x + 1)/2 and (x + 1)/(x − 2). Then the rule, a sum of numbers times whole-number powers of x.
2. **Name the parts.** Leading term first, then the terms move into their columns in order (Mild and Medium write them out of order), then degree, leading coefficient, one more coefficient (often the missing one, 0), constant term, monic or non-monic. Spicy: a product, named before it is multiplied out: (2x² + x − 3)(x³ − 4).
3. **P of 3.** What does P(3) ask? What is each column worth at x = 3, then the total. The columns stay and what they are worth changes. Negatives from Mild, halves in Spicy. P(0) is the constant term and P(1) is the sum of the coefficients. Spicy: P(x) = x³ + kx − 4 and P(2) = 10, find k.
4. **Add, take away.** One column at a time. A missing term is a 0. Taking away Q changes the sign of every term of Q, not only the first. Do we carry? (12x stays 12x.) The degree can drop. Q − P. Spicy: 2P − 3Q, and P + Q = R with Q missing.
5. **Multiply.** Split both sides, fill the grid, find the like terms on the diagonals. The corners have no partner, so the first and last terms, and the degree, can be said straight away. Spicy: 3 by 3, and (2x + a)(x² + 3x − 1) with one term of the answer known, find a.

On tabs 4 and 5 every answer is **checked with x = 10**: the columns become place values and it is a sum the class can do.

## Levels (Settings › Level)

| Level | What it is |
|---|---|
| **Sweet** | Opens on place value; positive whole numbers; 2 by 2 grids |
| **Mild** | Terms out of order, one negative, a missing term, 2 by 3 grids |
| **Medium** | Negatives, missing terms, −x² as a leading term |
| **Spicy** | Work backwards: an unknown coefficient, a missing polynomial, a product before it is multiplied out; halves; 3 by 3 grids |
| **Mixed** (default) | All of them, starting with Sweet |

**The extra questions** (a setting, on): what the numbers and powers can be, what P(3) asks, P(0) and P(1), do we carry, Q − P, what you can say before you start. Off gives a shorter lesson. **Check with x = 10** (a setting, on; tabs 4 and 5).

## Explore

Slide x and watch the blocks or the columns change. Click any number on the board, then − and + (or the up and down keys). *Give me a challenge*: make 215 ones; make a monic polynomial of degree 3 with constant term −2; find an x that makes P(x) = −4; change Q so that the answer is …; change one number so that the answer has no x² term. On tab 1, build an expression from parts and see whether it stays a polynomial. If P(−2) is 0, the card says that −2 is a **zero**, which is where the next tool starts.

**Your own** (the pencil, every tab): any expression on tab 1; polynomials on the others, in any order or as two brackets.

## Decisions

- The tool never carries, and says why with x = 3: 10x² is 90, but x³ is 27.
- "No constant term" is written as a constant term of 0, and the zero polynomial has no degree.
- "Non-monic" is NESA's word and is used on the board.
- Fractions and decimals are exact. A question typed with halves that would give long decimals is refused.
- Long multiplication in columns is not shown: the grid carries the reason, and it is the same picture that Phase 2 runs backwards for division.

## Tested

The words of every step of the 61 questions and 47 typed ones read off the page and every answer, wrong answer, sum and board line worked out again with a computer algebra system (over 33,000 checks); every step at six sizes and three text sizes, and part-way through its movement; Explore played with a real mouse, the keys and touch events, with every total worked out again (over 80,000 checks); wrong answers, Back, settings, links with `?tab=` and `?level=`, and Your own by hand. That found one fault worth knowing about: on tab 4 the live state had a field called `q` for the polynomial Q as well as for the question, so every change was lost; the kit's other tools don't have it. Not tried on a real iPad, phone or whiteboard.
