/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "ec-let":"What a letter stands for", "ec-say":"Stories and words as equations", "ec-word":"Words as expressions", "ec-kind":"Expression or equation?", "ec-eq":"What = means", "ec-chk":"Checking by putting the number in", "ec-find":"Finding a number that makes it true", "ec-many":"One number, every number or none", "ec-build":"The same to both sides", "ec-make":"Making your own equation", "ec-mis":"Equations: explaining what is true",
  "sc-read":"Reading the scales", "sc-move":"Choosing a move", "sc-one":"Solving in one move", "sc-two":"Solving in two moves", "sc-both":"x on both sides", "sc-line":"The next line of working", "sc-same":"Equations with the same answer", "sc-chk":"Checking an answer", "sc-make":"Making an equation to solve", "sc-mis":"Solving: explaining what went wrong"
};
const SUB = {
  ec:"Ten questions about equations: what a letter stands for, how a story is written with one, what = means, and how to check a number by putting it in.",
  sc:"Ten questions about solving equations. Do the same to both sides until x is by itself: on the scales first, then in written working."
};
const DESC = {
  ec:{ sweet:"Stories, bags and scales. The model sits beside you.", mild:"Packs and loose ones, words in the right order, and a mistake to find.", medium:"Write the equations yourself. x on both sides, answers such as 2.5, and one, every or no number.", spicy:"Two letters, numbers less than 0, make your own, and explain what is always true." },
  sc:{ sweet:"Make the moves on the scales by hand, and see the working written beside them.", mild:"−1 tiles and zero pairs, parts of a bag, x on both sides, and which moves are fair.", medium:"Write each line of working yourself. Answers such as 2.5 and −4, and brackets.", spicy:"Working only: x taken away, everything divided, answers less than 0, and make one yourself." }
};
