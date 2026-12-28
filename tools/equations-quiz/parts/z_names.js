/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "ec-let":"What a letter stands for", "ec-say":"Stories and words as equations", "ec-word":"Words as expressions", "ec-kind":"Expression or equation?", "ec-eq":"What = means", "ec-chk":"Checking by putting the number in", "ec-find":"Finding a number that makes it true", "ec-many":"One number, every number or none", "ec-build":"The same to both sides", "ec-make":"Making your own equation", "ec-mis":"Equations: explaining what is true",
  "sc-read":"Reading the scales", "sc-move":"Choosing a move", "sc-one":"Solving in one move", "sc-two":"Solving in two moves", "sc-both":"x on both sides", "sc-line":"The next line of working", "sc-same":"Equations with the same answer", "sc-chk":"Checking an answer", "sc-make":"Making an equation to solve", "sc-mis":"Solving: explaining what went wrong",
  "sf-let":"What x stands for in a story", "sf-bar":"Bar models for a story", "sf-eq":"Writing a story as an equation", "sf-ans":"Solving a story, and answering it", "sf-for":"Putting numbers into a formula", "sf-fit":"Does the answer fit the story?", "sf-make":"Making a story fit an answer", "sf-mis":"Stories and formulas: explaining what went wrong",
  "sq-area":"x² as the area of a square", "sq-two":"Two answers, one or none", "sq-exact":"Exact with √, or about", "sq-ax":"Solving ax² = c", "sq-for":"Squares in formulas", "sq-make":"Making an equation with x²", "sq-mis":"x² = c: explaining what went wrong"
};
const SUB = {
  ec:"Ten questions about equations: what a letter stands for, how a story is written with one, what = means, and how to check a number by putting it in.",
  sc:"Ten questions about solving equations. Do the same to both sides until x is by itself: on the scales first, then in written working.",
  sf:"Ten questions about stories and formulas. A bar shows one amount said in two ways. Then write the equation, solve it, and answer what the question asks.",
  sq:"Ten questions about x² = c. Think of a square with that area, standing on the number line. Where could x be?",
  mix:"Ten questions from all four quizzes: three on what an equation says, three on solving, two on stories and formulas, and two on x² = c."
};
const DESC = {
  ec:{ sweet:"Stories, bags and scales. The model sits beside you.", mild:"Packs and loose ones, words in the right order, and a mistake to find.", medium:"Write the equations yourself. x on both sides, answers such as 2.5, and one, every or no number.", spicy:"Two letters, numbers less than 0, make your own, and explain what is always true." },
  sc:{ sweet:"Make the moves on the scales by hand, and see the working written beside them.", mild:"−1 tiles and zero pairs, parts of a bag, x on both sides, and which moves are fair.", medium:"Write each line of working yourself. Answers such as 2.5 and −4, and brackets.", spicy:"Working only: x taken away, everything divided, answers less than 0, and make one yourself." },
  sf:{ sweet:"Choose the bar, then the equation. Whole numbers, and a picture for each formula.", mild:"Added once, or to every one? Answer what is asked, and choose the unit.", medium:"Build the bar by hand, write the equation, and set out each line of working.", spicy:"The same amount on both sides, numbers in a row, stories that can’t be right, and make one yourself." },
  sq:{ sweet:"The square stands on the number line. Find both answers.", mild:"Two answers, one or none. √10 and what it is close to.", medium:"Exact answers with √, and rounded ones with the calculator. Divide first, then two answers.", spicy:"No calculator for which is bigger. A minus in front, formulas with squares, and make one yourself." },
  mix:{ sweet:"Scales, bags, bars and squares, with the model beside you.", mild:"One or two moves, stories, and two answers.", medium:"Working by hand: equations, lines, bars and √.", spicy:"A bit of everything, with less help." }
};
