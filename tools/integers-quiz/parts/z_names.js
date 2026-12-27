/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "so-read":"Integers in words and pictures", "so-line":"Integers on a number line", "so-cmp":"Which is greater, and which is further from zero", "so-ord":"Putting integers in order", "so-clue":"Finding integers that fit", "so-mis":"Integers: explaining what is true",
  "ss-sign":"What each + and − is doing", "ss-add":"Adding integers", "ss-sub":"Subtracting integers", "ss-same":"Sums that are the same", "ss-miss":"The missing number in a sum", "ss-sto":"A number sentence for a story", "ss-make":"Making sums of your own", "ss-mis":"Adding and subtracting: explaining what is true",
  "md-grp":"Groups of a negative number", "md-neg":"Multiplying by a negative number", "md-div":"Dividing integers", "md-chn":"Several factors", "md-rat":"Rates that go up and down", "md-miss":"The missing number in × and ÷", "md-make":"Making products of your own", "md-mis":"Multiplying and dividing: explaining what is true",
  "bo-first":"What comes first", "bo-put":"Where the brackets go", "bo-need":"Brackets that are needed", "bo-bar":"The fraction bar", "bo-sto":"One line for a story", "bo-cal":"Estimating, and the calculator", "bo-make":"Making a number", "bo-mis":"Order of operations: explaining what is true",
  "mx-mean":"The mean of integers", "mx-sub":"Substituting integers", "mx-pln":"Integers on the number plane", "mx-rule":"Rules and tables with integers", "mx-money":"Profit, loss and difference"
};
const SUB = {
  so:"Ten questions about where an integer is: which side of zero, and how far. Then which is greater, and every integer that fits.",
  ss:"Ten questions about adding and subtracting integers: what each sign says, what happens on the number line, and the number sentence for a story.",
  md:"Ten questions about multiplying and dividing integers: groups, the opposite of groups, and undoing a multiplication.",
  bo:"Ten questions about the four operations with integers: what comes first, where the brackets go, and one line for a story.",
  mix:"Ten questions about all of it: size and order, adding and subtracting, multiplying and dividing, and the order of operations. Two of them use integers somewhere else."
};
const DESC = {
  so:{ sweet:"Read an integer from a picture. Which is greater, and which is further from zero? The model sits beside you.", mild:"Scales that don’t count in ones, five numbers to put in order, two clues, and a mistake to find.", medium:"Say why. Who owes more, three clues, and the integer halfway between two others.", spicy:"Make integers that fit, fix someone’s order, and decide what is always true." },
  ss:{ sweet:"Arrows and tiles. What does each sign say, where do you end up, and what does the story say?", mild:"Take out a negative number, follow a pattern, fill the gaps in a table, and find a mistake.", medium:"Larger numbers, a bank balance, and a number sentence that you write yourself.", spicy:"Make sums of your own, a square where every line matches, and the start of a story." },
  md:{ sweet:"Groups of a negative number, and the opposite of groups. The model sits beside you.", mild:"Patterns, missing numbers, three factors, and stories about now, later and ago.", medium:"The sign first and why. Then mistakes, larger numbers, and an estimate before the calculator.", spicy:"Make products of your own, decide what is always true, and explain why it has to be positive." },
  bo:{ sweet:"What comes first, what a pair of brackets changes, and what a fraction bar does.", mild:"Three operations, one line for a story, which brackets aren’t needed, and which keys to press.", medium:"Put the brackets in, write one line, estimate and then use the calculator.", spicy:"Two pairs of brackets, make a number, and work out what someone pressed." },
  mix:{ sweet:"Two from each quiz, and two about temperatures and points on the number plane.", mild:"Two from each quiz, and two about tables, rules and the mean.", medium:"Two from each quiz, and two about substituting, profit and loss.", spicy:"Two from each quiz, and two about rules and equations." }
};
