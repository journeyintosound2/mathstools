/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pn-stand":"What a letter stands for", "pn-any":"One number, some or any number", "pn-short":"Writing it the short way", "pn-val":"Putting a number in for a letter", "pn-parts":"Terms, coefficients and constants", "pn-words":"Words as an expression", "pn-back":"Saying an expression in words", "pn-order":"Which step comes first", "pn-story":"Stories as expressions", "pn-pat":"A pattern from an expression", "pn-in":"Is it in the pattern?", "pn-mis":"Letters and words: explaining what went wrong",
  "md-swap":"What can be swapped", "md-group":"Grouping numbers in a different way", "md-mul":"Multiplying terms", "md-sq":"3a × 2a beside 3a + 2a", "md-div":"Dividing terms", "md-frac":"Simple algebraic fractions", "md-mix":"Mixed operations", "md-test":"Testing with a number", "md-sign":"Which sign goes in?", "md-miss":"What is missing?", "md-asn":"Swapping and grouping: always, sometimes or never", "md-mis":"Multiplying and dividing terms: explaining what went wrong",
  "br-num":"Groups of a number in two parts", "br-grp":"What brackets mean", "br-exp":"Expanding brackets", "br-let":"A letter in front of the brackets", "br-col":"Expanding, then collecting", "br-like":"Like terms", "br-test":"Testing with a number", "br-miss":"Brackets: what is missing?", "br-neg":"A minus sign in front of the brackets", "br-same":"Using whichever form is quicker", "br-asn":"Brackets: always, sometimes or never", "br-mis":"Brackets: explaining what went wrong",
  "fz-fac":"Factors of a term", "fz-hcf":"The highest common factor", "fz-rows":"Taking out a number", "fz-let":"Taking out a letter", "fz-chk":"Is it right? Is it finished?", "fz-asn":"Factors: always, sometimes or never", "fz-mis":"Factorising: explaining what went wrong",
  "mx-like":"Collecting like terms", "mx-sub":"Putting numbers in for letters"
};
const SUB = {
  pn:"Ten questions about letters. A letter stands for a number, so when you aren’t sure, put a number in and see.",
  md:"Ten questions about multiplying and dividing with letters. A letter stands for a number, so whatever is true for every number is true for the letter.",
  br:"Ten questions about brackets. 3(x + 4) is 3 groups of x + 4, so everything in the brackets is there 3 times.",
  fz:"Ten questions about factorising. Find what goes into every term, and write it once, in front. Then expand it to check.",
  mix:"Ten questions from the whole topic. When you aren’t sure, put a number in and see."
};
const DESC = {
  pn:{ sweet:"One step at a time, with bars and numbers beside you.", mild:"Two steps, two letters, and words that go the other way round.", medium:"Type the expression yourself. Brackets, powers and the fraction bar.", spicy:"Stories, sentences with two meanings, make one that fits, and always, sometimes or never." },
  md:{ sweet:"Whole numbers first, then one letter. The model sits beside you.", mild:"Two letters, × beside +, and grouping that matters.", medium:"Type each answer. Squares, simple fractions, and × or ÷ before + and −.", spicy:"What is missing, terms that won’t join, find the wrong line, and always, sometimes or never." },
  br:{ sweet:"Numbers first, then one letter. Rows of bars beside you.", mild:"Test it with a number, find what is missing, and collect like terms.", medium:"Type each answer. A letter in front, three terms, and which part comes first.", spicy:"Two pairs of brackets, a minus sign in front, make one, and always, sometimes or never." },
  fz:{ sweet:"What is it made of? Equal groups, with tiles and rows beside you.", mild:"The highest number that goes into both. Is it right, and is it finished?", medium:"Type each answer. A letter in every term, and the 1 that is left.", spicy:"Three terms, collect first, make two terms that fit, and always, sometimes or never." },
  mix:{ sweet:"One step at a time, from every part of the topic.", mild:"Two steps, two letters, and a number to test with.", medium:"Type each answer.", spicy:"Make one, find the slip, and explain it." }
};
