/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "po-ten":"Any number in place of ten", "po-is":"Which are polynomials?", "po-why":"Is it a polynomial, and why?", "po-name":"Degree, coefficients, constant term", "po-which":"Which one has these parts?", "po-make":"Make a polynomial of your own", "po-val":"Find P(3)", "po-zero":"P(0) and P(1)", "po-k":"Find a missing coefficient", "po-add":"Add polynomials", "po-sub":"Take away polynomials", "po-back":"Work backwards from a sum", "po-mul":"Multiply polynomials", "po-miss":"Find a missing number in a bracket", "po-lead":"The parts of a product", "po-can":"The degree of a sum and a product", "po-mis":"Spot the mistake (operations)",
  "dv-num":"Divide a number", "dv-word":"Dividend, divisor, quotient, remainder", "dv-rem":"What can a remainder be?", "dv-top":"What goes on top?", "dv-still":"How much is still to make?", "dv-grid":"Divide a polynomial", "dv-long":"Read a long division", "dv-write":"Write it as D(x)Q(x) + R", "dv-back":"Find what was divided", "dv-gap":"A term that is missing", "dv-ten":"Check with x = 10", "dv-exact":"Make nothing left over", "dv-swap":"Divide by the other side", "dv-find":"Find a missing number (division)", "dv-mis":"Spot the mistake (division)",
  "fz-zero":"Make a side 0", "fz-which":"Which value is the remainder?", "fz-rem":"Find a remainder without dividing", "fz-tab":"Factors from a table of values", "fz-is":"Is it a factor?", "fz-cand":"Which numbers are worth testing?", "fz-k":"Find an unknown coefficient", "fz-fac":"Factorise completely", "fz-solve":"Solve P(x) = 0", "fz-max":"The most zeroes it can have", "fz-could":"How many zeroes could it have?", "fz-count":"How many zeroes does it have?", "fz-build":"A polynomial from its zeroes", "fz-box":"A box and its volume", "fz-mis":"Spot the mistake (factors)",
  "gr-zero":"Zeroes from the factors", "gr-word":"Zeroes or roots?", "gr-strip":"Above or below: the signs", "gr-kind":"Crosses, touches or bends", "gr-ends":"What do the two ends do?", "gr-lead":"The leading term from the factors", "gr-pick":"Which graph is it?", "gr-eq":"From a graph to its equation", "gr-y":"Where it meets the y-axis", "gr-skz":"Sketch: the zeroes", "gr-skk":"Sketch: crosses, touches or bends", "gr-ske":"Sketch: the two ends", "gr-mv":"Which zeroes move?", "gr-mvp":"Which graph is −P(x), P(−x)?", "gr-up":"P(x) + c: how many zeroes?", "gr-odd":"Does it have to have a zero?", "gr-mis":"Spot the mistake (graphs)",
  "mx-area":"The area of a rectangle", "mx-eleven":"Powers of 11", "mx-side":"Find the missing side", "mx-cube":"The volume of a box", "mx-meet":"Where two graphs meet", "mx-boxz":"The open box: which cuts work?", "mx-dis":"A quadratic factor with no zeroes"
};
const DESC = {
  po:{ sweet:"What a polynomial is, its parts, P(3), and adding, taking away and multiplying with the grid drawn. The teaching tool’s board is beside some of them.",
    mild:"Terms in any order, negative numbers, and the first mistakes.",
    medium:"Terms that are missing, a polynomial of your own, and working backwards. The steps on request.",
    spicy:"Fractions, 2P(x) − 3Q(x), and numbers that are missing. The steps come only after you check." },
  dv:{ sweet:"A number first, then a polynomial. Fill in the grid, one piece at a time. The teaching tool’s board is beside some of them.",
    mild:"Longer polynomials, negative numbers, and how to read a long division.",
    medium:"Choose the grid or long division. A missing term gets a 0. The steps on request.",
    spicy:"Divide by 2x − 1, find what was divided, and find what is missing. The steps come only after you check." },
  fz:{ sweet:"Make a side 0 to find a remainder. Nothing left over means a factor. The teaching tool’s board is beside some of them.",
    mild:"Cubics: test a number, factorise, solve, and count the zeroes.",
    medium:"Choose which numbers to test, find k, and factorise with no help. The steps on request.",
    spicy:"2x − 1, degree 4, two unknowns, and exact answers with roots. The steps come only after you check." },
  gr:{ sweet:"Zeroes, signs and ends from the factors, then a sketch. The teaching tool’s board is beside some of them.",
    mild:"Double and triple zeroes, a sketch from the start, and graphs that flip.",
    medium:"Factorise first, then sketch. Which zeroes move? The steps on request.",
    spicy:"Degree 4, brackets the other way round, and from a graph to its equation. The steps come only after you check." },
  mix:{ sweet:"All four papers, with area and powers of 11 joined in.",
    mild:"The same mix, with volume and where two graphs meet.",
    medium:"All four papers and earlier topics together. The steps on request.",
    spicy:"The hardest of each, with the open box and exact answers. The steps come only after you check." }
};
const SUB = { po:"Ten questions about polynomials: numbers times powers of x, added together.", dv:"Ten questions about dividing: find the other side of the rectangle, and what is left over.", fz:"Ten questions about remainders, factors and zeroes: when a side is 0, only the remainder is left.", gr:"Ten questions about graphs. A sketch is worth 3 marks, one for each feature.", mix:"Ten questions from all four papers, and some from earlier topics. A sketch is worth 3 marks." };
