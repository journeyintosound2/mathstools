/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "ml-part":"A part of a part of x", "ml-cut":"Cutting x into equal pieces", "ml-top":"Multiplying: what will be on top?", "ml-lots":"Lots of a part of x", "ml-area":"x times x: an area", "ml-xy":"x times y", "ml-same":"The same amount, written another way", "ml-x":"When x changes", "ml-pic":"Reading a picture", "ml-num":"Testing an answer with a number", "ml-simp":"Simplest form", "ml-first":"Simplifying before multiplying", "ml-miss":"Multiplying: what is missing?", "ml-make":"Making a multiplication", "ml-asn":"Multiplying: always, sometimes or never", "ml-mis":"Multiplying: explaining what went wrong",
  "dv-fit":"How many fit?", "dv-parts":"Cutting both into the same parts", "dv-left":"The bit left over", "dv-share":"Sharing a length", "dv-whole":"Finding the whole", "dv-turn":"Turning it over", "dv-top":"Dividing: what will be on top?", "dv-x":"Dividing: when x changes", "dv-num":"Checking a division", "dv-which":"Stories: which calculation?", "dv-side":"An area and one side", "dv-miss":"Dividing: what is missing?", "dv-make":"Making a division", "dv-asn":"Dividing: always, sometimes or never", "dv-mis":"Dividing: explaining what went wrong",
  "af-four":"The same two, + − × ÷", "af-top":"All four: what will be on top?", "af-same":"Which ones need the same denominator?", "af-gap":"Which sign is it?", "af-which":"Stories: + − × or ÷?", "af-two":"Two operations", "af-cmp":"The sum or the product?", "af-make":"Finding or making two fractions", "af-asn":"All four: always, sometimes or never", "af-mis":"All four: explaining what went wrong"
};
const SUB = {
  ml:"Ten questions about multiplying. x is a length, and nobody has said how long. A part of a length is still a length. A length times a length is an area.",
  dv:"Ten questions about dividing. A length divided by a length is how many fit: just a number. A length divided by a number is still a length.",
  all:"Ten questions with + − × and ÷. Before you work anything out, ask what will be on top: a number, an x or an x²?"
};
const DESC = {
  ml:{ sweet:"See it first. A strip or a square to cut up is beside every question.", mild:"Bigger tops, simplest form, and a number to test with. The picture is beside you.", medium:"Type each answer. Simplest form, x times y, and what is missing.", spicy:"Simplify first, squares, three at once, make one, and find the wrong line." },
  dv:{ sweet:"How many fit? The two lengths are drawn beside each question.", mild:"The bit left over, finding the whole, and turning it over.", medium:"Type each answer. Turn it over, check it, and find what is missing.", spicy:"An area and one side, bigger numbers, make one, and find the wrong line." },
  all:{ sweet:"The same two lengths, more than one way. The picture is beside you.", mild:"All four at once, two operations, and stories.", medium:"Type each answer. What comes first, brackets, and which sign it is.", spicy:"Two operations, puzzles, stories, make one, and explain one." }
};
