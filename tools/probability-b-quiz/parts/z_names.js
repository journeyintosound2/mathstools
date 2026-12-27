/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "vn-place":"Placing something in a Venn diagram", "vn-region":"Reading a Venn diagram", "vn-fill":"Filling in a Venn diagram", "vn-pic":"Which picture tells the truth?", "vn-sym":"Sets and their symbols", "vn-chance":"A chance from a Venn diagram", "vn-rule":"Finding the rule", "vn-make":"Finding something that fits", "vn-least":"The fewest and the most in both", "vn-mis":"Explaining what is true about Venn diagrams",
  "tw-read":"Reading a two-way table", "tw-fill":"Filling in a two-way table", "tw-venn":"Between a table and a Venn diagram", "tw-clue":"Which clue is worth having?", "tw-right":"Finding what can’t be right", "tw-chance":"A chance from a two-way table", "tw-least":"The fewest in one box", "tw-mis":"Explaining what is true about tables",
  "ao-tap":"Who fits the words?", "ao-up":"Following and, or, not", "ao-count":"Counting who fits", "ao-opp":"The opposite, and saying it another way", "ao-exc":"Mutually exclusive and complementary", "ao-add":"Counted twice?", "ao-tix":"One rule or another", "ao-least":"At least, at most and exactly", "ao-ind":"Mutually exclusive or independent?", "ao-make":"Choosing tickets that fit", "ao-mis":"Explaining mistakes with and, or, not",
  "gv-group":"Who is still in?", "gv-ch":"A chance when we know something", "gv-way":"The other way round", "gv-turn":"If, then, turned round", "gv-ind":"Does the clue change the chance?", "gv-base":"A small share of a big group", "gv-tree":"Given, on a tree", "gv-pct":"Shares of a group", "gv-claim":"Valid, not valid, or can’t tell", "gv-make":"Making a crowd that fits", "gv-mis":"Explaining mistakes with given",
  "mx-way":"Choosing the way in", "mx-alg":"Algebra in a Venn diagram or a table"
};
const SUB = {
  vn:"Ten questions on Venn diagrams. Everything has one place, and the whole circle counts.",
  tw:"Ten questions on two-way tables. Every row and every column adds up.",
  ao:"Ten questions on three little words. Who counts, and who was counted twice?",
  gv:"Ten questions on what we already know. Who is still in?",
  mix:"Ten questions from the whole topic: Venn diagrams, tables, and, or, not, conditions and claims."
};
const DESC = {
  vn:{ sweet:"Where does it go? How many are in the circle?", mild:"Fill in the regions, and meet ∩, ∪ and ′.", medium:"Fewest and most, three circles, and the picture that is always true.", spicy:"Work backwards, and find numbers that fit." },
  tw:{ sweet:"Read a box or a total, and count the people yourself.", mild:"Fill in the gaps. Change a table into a Venn diagram.", medium:"Percentages, three columns, and a report that can’t be right.", spicy:"Choose the clue that is worth having, and make a table of your own." },
  ao:{ sweet:"Who goes up? Tap the ones that fit the words.", mild:"Tickets with two rules. Which ones were counted twice?", medium:"Mutually exclusive, complementary, at least and at most.", spicy:"Work backwards from the chances, and choose your own tickets." },
  gv:{ sweet:"We know something now. Who is still in?", mild:"The same words, the other way round. Is the claim valid?", medium:"Does the clue change the chance? Emails that say FREE.", spicy:"Conditions on a tree, and a crowd of your own." },
  mix:{ sweet:"Pictures and people from the whole topic.", mild:"Diagrams, tables, tickets and claims.", medium:"Choose the way in. Percentages and chances.", spicy:"Work backwards, use algebra, and judge a claim." }
};
