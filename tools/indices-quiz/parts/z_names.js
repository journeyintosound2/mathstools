/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pw-note":"Index notation", "pw-word":"Base, index and exponent", "pw-val":"What a power is worth", "pw-next":"One more, or one less, on the index", "pw-shape":"Squared and cubed", "pw-ten":"Powers of 10", "pw-ord":"Powers in the order of operations", "pw-cmp":"Comparing powers", "pw-miss":"A missing base or index", "pw-make":"One number as a power in two ways", "pw-asn":"Powers: always, sometimes or never", "pw-mis":"Powers: explaining what went wrong",
  "pf-test":"Divisibility tests", "pf-gap":"A missing digit", "pf-prime":"Prime or composite", "pf-tree":"Factor trees", "pf-idx":"Prime factors in index form", "pf-read":"Reading a number from its prime factors", "pf-sq":"Square and cube numbers from their prime factors", "pf-make":"Making a number that fits", "pf-asn":"Prime factors: always, sometimes or never", "pf-mis":"Prime factors: explaining what went wrong"
};
const SUB = {
  pw:"Ten questions about powers. The little number counts how many of the base are multiplied.",
  pf:"Ten questions about what goes into a number, and what it is made of. Try each one without dividing first."
};
const DESC = {
  pw:{ sweet:"Small powers, drawn as circles and squares. The model sits beside you.", mild:"Write powers yourself, powers of 10, and which power is larger.", medium:"Two bases in one answer, missing numbers, and powers with +, − and ×.", spicy:"Brackets, larger numbers, one number as a power in two ways, and always, sometimes or never." },
  pf:{ sweet:"Tests for 2, 5 and 10. Build factor trees on the screen for numbers up to 70.", mild:"Tests for 3, 4 and 6. Type the factors of larger numbers, and use the index form.", medium:"Type the index form yourself. Find missing digits and missing parts of a tree.", spicy:"Large numbers with no tree to start from, make a number that fits, and always, sometimes or never." }
};
