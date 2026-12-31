/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "vp-next":"Building a figure", "vp-new":"Finding what is new", "vp-zero":"Going back to figure 0", "vp-sum":"Matching a sum with a way of seeing it", "vp-part":"The parts of a far figure", "vp-say":"Describing a far figure", "vp-far":"How many in a far figure", "vp-back":"Which figure is it?", "vp-same":"Patterns that add the same number", "vp-sort":"The same number each time, or not", "vp-non":"Patterns that grow by more each time", "vp-any":"Expressions that fit a pattern", "vp-exp":"Writing an expression for any figure", "vp-make":"Making up a pattern", "vp-asn":"Patterns: always, sometimes or never", "vp-mis":"Patterns: explaining what went wrong",
  "oo-see":"Matching a picture and a number sentence", "oo-say":"Saying a number sentence in words", "oo-write":"Writing a number sentence from words", "oo-amt":"Finding the amounts first", "oo-val":"Working out a number sentence", "oo-chain":"Signs of the same kind, in order", "oo-same":"Same answer, or not", "oo-story":"Stories and number sentences", "oo-fit":"A missing number", "oo-make":"Making a number sentence", "oo-asn":"Order of operations: always, sometimes or never", "oo-who":"Order of operations: who is right, and why"
};
const SUB = {
  vp:"Ten questions about patterns made of tiles, dots and matchsticks. What stays the same? What grows?",
  oo:"Ten questions. A number sentence says what is in a picture, so say it in words first."
};
const DESC = {
  vp:{ sweet:"Build the next figure, find what is new, and match a sum with the colours. The model sits beside you.", mild:"Figure 10 and beyond, going back to figure 0, and two ways of seeing one pattern.", medium:"Missing figures, figure 30, and expressions for any figure. Ask for the model if you need it.", spicy:"Figure 100, patterns that grow by more each time, and one that you make up. The model comes after you check." },
  oo:{ sweet:"Groups of tiles, with + and −. Match pictures, words and number sentences.", mild:"Now with ÷ (half of, a third of) and brackets. The model sits beside you.", medium:"Three amounts, signs in a row and missing numbers. Ask for the model if you need it.", spicy:"Positive and negative numbers. The model comes after you check." }
};
