/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pw-note":"Index notation", "pw-word":"Base, index and exponent", "pw-val":"What a power is worth", "pw-next":"One more, or one less, on the index", "pw-shape":"Squared and cubed", "pw-ten":"Powers of 10", "pw-ord":"Powers in the order of operations", "pw-cmp":"Comparing powers", "pw-miss":"A missing base or index", "pw-make":"One number as a power in two ways", "pw-asn":"Powers: always, sometimes or never", "pw-mis":"Powers: explaining what went wrong",
  "pf-test":"Divisibility tests", "pf-gap":"A missing digit", "pf-prime":"Prime or composite", "pf-tree":"Factor trees", "pf-idx":"Prime factors in index form", "pf-read":"Reading a number from its prime factors", "pf-sq":"Square and cube numbers from their prime factors", "pf-make":"Making a number that fits", "pf-asn":"Prime factors: always, sometimes or never", "pf-mis":"Prime factors: explaining what went wrong",
  "rt-mean":"What a root asks", "rt-sq":"Square roots", "rt-cb":"Cube roots", "rt-undo":"Going back from a square or a cube", "rt-btw":"Which whole numbers a root is between", "rt-mark":"Marking a root on the times table chart", "rt-est":"Estimating a root", "rt-calc":"Roots on the calculator", "rt-exact":"Exact or about", "rt-cut":"The square of a product", "rt-prod":"The root of a product", "rt-ord":"How far the root sign goes", "rt-both":"Square and cube numbers", "rt-make":"Making a number with a given root", "rt-asn":"Roots: always, sometimes or never", "rt-mis":"Roots: explaining what went wrong",
  "il-both":"Working out both sides", "il-mul":"Multiplying powers", "il-div":"Dividing powers", "il-pow":"A power of a power", "il-zero":"An index of 0", "il-which":"Choosing what to do with the indices", "il-join":"Which powers can be joined", "il-miss":"Missing indices", "il-mix":"Two laws together", "il-base":"Changing the base", "il-make":"Making powers that fit", "il-asn":"Index laws: always, sometimes or never", "il-mis":"Index laws: explaining what went wrong"
};
const SUB = {
  pw:"Ten questions about powers. The little number counts how many of the base are multiplied.",
  pf:"Ten questions about what goes into a number, and what it is made of. Try each one without dividing first.",
  rt:"Ten questions about roots. A square root is how long the edge of a square is, and a cube root is how long the edge of a cube is.",
  il:"Ten questions about powers that are multiplied, divided and raised to a power. Every number is a number: there are no letters.",
  mix:"Ten questions from the whole topic: three on powers, two on prime factors, three on roots and two on the index laws."
};
const DESC = {
  pw:{ sweet:"Small powers, drawn as circles and squares. The model sits beside you.", mild:"Write powers yourself, powers of 10, and which power is larger.", medium:"Two bases in one answer, missing numbers, and powers with +, − and ×.", spicy:"Brackets, larger numbers, one number as a power in two ways, and always, sometimes or never." },
  pf:{ sweet:"Tests for 2, 5 and 10. Build factor trees on the screen for numbers up to 70.", mild:"Tests for 3, 4 and 6. Type the factors of larger numbers, and use the index form.", medium:"Type the index form yourself. Find missing digits and missing parts of a tree.", spicy:"Large numbers with no tree to start from, make a number that fits, and always, sometimes or never." },
  rt:{ sweet:"Whole number roots, and the two numbers a root is between. Mark one on a times table chart.", mild:"Closer marks on the chart, exact or about, and a square cut into four parts.", medium:"Estimate to one decimal place, use the calculator, and say which rules are true for roots.", spicy:"Large numbers and numbers less than 1, how far the bar goes, and always, sometimes or never." },
  il:{ sweet:"Rows of tiles, joined, paired up and copied. The model sits beside you.", mild:"Write single powers, climb the ladder, and spot which powers can’t be joined.", medium:"Missing indices, two laws in one question, and an index of 0 with + and −.", spicy:"Change 8 or 9 into a power first, add equal powers, and always, sometimes or never." },
  mix:{ sweet:"A little of everything, with the models beside you.", mild:"Powers, factor trees, roots and laws, with larger numbers.", medium:"Missing numbers, estimates and two steps in one question.", spicy:"The hardest questions from all four quizzes." }
};
