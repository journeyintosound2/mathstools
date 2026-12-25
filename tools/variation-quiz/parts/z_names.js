/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "kd-double":"Double one: what happens to the other?", "kd-table":"Test a table", "kd-sort":"Sort the stories", "kd-graph":"Which graph shows the story?", "kd-read":"Direct or inverse, from a graph", "kd-const":"What stays the same, and what it means", "kd-say":"Say it in words", "kd-words":"From words to an equation", "kd-odd":"The value that doesn’t fit", "kd-true":"True or false?", "kd-mis":"Spot the mistake (which kind?)",
  "fk-k":"Find k from a story", "fk-use":"Use one pair to find another", "fk-back":"Work backwards", "fk-abs":"Find k, with x and y", "fk-eq":"Write the equation", "fk-tab":"Finish the table", "fk-graph":"Find k from a graph", "fk-fact":"Multiply x: what happens to y?", "fk-two":"Two graphs, two values of k", "fk-make":"Make the graph", "fk-rule":"A rule given in words", "fk-left":"A job that changes part way", "fk-mis":"Spot the mistake (finding k)",
  "cg-more":"More, or fewer?", "cg-line":"Which line shows the fact?", "cg-scale":"What is a small square worth?", "cg-read":"Read the graph", "cg-back":"Read it back the other way", "cg-draw":"Draw the line", "cg-fit":"Choose a scale", "cg-edge":"Past the edge of the graph", "cg-eq":"Write the equation", "cg-swap":"Swap the axes", "cg-cur":"Currency", "cg-chain":"Two currencies, one graph", "cg-lin":"Linear, but is it direct?", "cg-comp":"Compare two amounts", "cg-mis":"Spot the mistake (conversion graphs)"
};
const DESC = {
  kd:{ sweet:"Two kinds only. Double one amount and see what happens to the other. The teaching tool’s board is beside some questions.",
    mild:"Some are neither: a taxi with a start fee, a candle burning down. Test every pair before you decide.",
    medium:"Tables with no story, graphs that go down but aren’t inverse, and what the number means. The steps on request.",
    spicy:"Near misses: the first two pairs fit and the third doesn’t, and sentences that don’t say enough. The steps come only after you check." },
  fk:{ sweet:"One pair of values gives you k. Then use it. The teaching tool’s board is beside some questions.",
    mild:"Both kinds mixed, tables to finish, and the equation from one pair of values.",
    medium:"Work backwards, read k from a graph, and make the graph yourself. The steps on request.",
    spicy:"Change by any multiplier, values of k that are fractions, and a job that changes part way through. The steps come only after you check." },
  cg:{ sweet:"Units you know: cups, inches, tablespoons. What a small square is worth, reading the graph both ways, and one line to draw.",
    mild:"Miles, pounds, acres and money. Draw the graph from one fact, choose a scale, and go past its edge.",
    medium:"Read both ways at once, write the equation, compare two currencies, and meet a graph that doesn’t start at zero.",
    spicy:"From one currency to another through the graph, back from past the edge, a graph from y = kx with a fraction, and an exchange office with a fee." }
};
const SUB = { kd:"Ten questions on one idea: what stays the same?", fk:"Ten questions on solving problems with direct and inverse variation: find k, then use it.", cg:"Ten questions on conversion graphs: read them both ways, draw them, and know when doubling works." };
