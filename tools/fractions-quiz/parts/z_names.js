/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "cm-fac":"The highest common factor", "cm-same":"Equivalent fractions", "cm-simp":"Simplest form", "cm-mix":"Mixed numbers, fractions and decimals", "cm-big":"Which fraction is bigger, and why", "cm-dec":"Comparing decimals", "cm-line":"Numbers on a number line", "cm-ord":"Putting numbers in order", "cm-btw":"Finding a number between two others", "cm-mis":"Explaining what is true and what isn’t",
  "mn-est":"Looking at the parts first", "mn-add":"Adding mixed numbers", "mn-sub":"Subtracting mixed numbers", "mn-whole":"Taking from a whole number", "mn-cut":"Cutting up a whole", "mn-miss":"Finding a missing number", "mn-prob":"Problems with mixed numbers", "mn-easy":"Finding an easier way", "mn-make":"Making mixed numbers that fit", "mn-mis":"Finding and explaining mistakes",
  "md-size":"More or less than you started with?", "md-rect":"Multiplying as an area", "md-mul":"Multiplying fractions and decimals", "md-fit":"Dividing: how many fit?", "md-recip":"Why we turn the fraction over", "md-est":"Estimating and checking", "md-prob":"Problems with × and ÷", "md-make":"Making numbers that fit", "md-mis":"Explaining mistakes with × and ÷",
  "mx-abt":"Exact or about?", "mx-way":"Round up, or round down?", "mx-chain":"When to round", "mx-eq":"In equations", "mx-chance":"In probability", "mx-mean":"In averages", "mx-area":"In perimeter and area"
};
const SUB = {
  cm:"Ten questions on comparing: the same amount written another way, which is bigger and why, and every kind of number on one line.",
  mn:"Ten questions on adding and taking away mixed numbers, and taking a fraction from a whole number.",
  md:"Ten questions on multiplying and dividing: more or less than you started with, a rectangle’s area, and how many fit.",
  mix:"Ten questions from all three, with exact or about, equations, chance, averages and area joined in."
};
const DESC = {
  cm:{ sweet:"Shade bars, read a number line, and see which part is bigger.", mild:"Count in the same parts. Simplest form, tenths and hundredths.", medium:"Say why first. Quick ways to compare, and numbers below zero.", spicy:"Find numbers that fit between, and say what is always true." },
  mn:{ sweet:"The parts are the same size. Count them, on bars and lines.", mild:"The parts can make another whole. Cut one whole up.", medium:"Not enough to take from, and parts of different sizes.", spicy:"Make numbers that fit, find the mistake, and longer problems." },
  md:{ sweet:"Is it more or less? Rectangles, glasses and pieces.", mild:"Tenths of tenths, and how many fit with nothing left over.", medium:"Some is left over. Estimate, then use the calculator.", spicy:"Make a question to fit the answer, and explain the rules." },
  mix:{ sweet:"Parts of bars, how many fit, and exact or about.", mild:"Count in the same parts, in stories and shapes.", medium:"Estimate, compare and explain, with a calculator for some.", spicy:"Rounding too early, equations, and numbers that fit." }
};
