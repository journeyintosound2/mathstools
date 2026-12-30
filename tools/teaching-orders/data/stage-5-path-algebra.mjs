export default [
{ code: 'MA5-POL-P-01', slug: 'polynomials', name: 'polynomials', lessons: '14 to 16', after: ['MA5-ALG-P-02', 'MA5-EQU-P-01'], next: ['MA5-FNC-P-01'],
  idea: '325 is 3 hundreds, 2 tens and 5 ones. Put x in place of ten and it is 3x² + 2x + 5: columns, grids and remainders still work the way they did with numbers.',
  groups: [
    { t: 'Any number for ten', ids: ['define-operate'], steps: [
      ['What if ten were x?', 'any-number-for-ten 1* 2*', '', 'polynomials-operations-and-division A,B', '3 squares, 2 strips and 5 ones.'],
      ['What is it worth when x is 3?', 'any-number-for-ten 3*', '', 'polynomials-operations-and-division C', 'Put 3 in every column.'],
      ['How do we add them? Multiply them?', 'any-number-for-ten 4* 5*', 'parts-and-operations', 'polynomials-operations-and-division D,E', 'Column by column, then piece by piece.'] ] },
    { t: 'What is left over?', ids: ['divide'], steps: [
      ['159 ÷ 12: how many columns?', 'whats-left-over 1* 2*', 'polynomials/division', 'polynomials-operations-and-division F,G,H,I', '13 columns, and 3 left over.'] ] },
    { t: 'When nothing is left over', ids: ['factor-remainder'], steps: [
      ['What if one side is 0?', 'whats-left-over 3*', '', 'polynomials-factors-and-graphs A', 'Only the remainder is left.'],
      ['When is nothing left over?', 'whats-left-over 4* 5*', 'factors-and-zeroes', 'polynomials-factors-and-graphs B,C,D', 'P(2) is 0, so x − 2 is a factor.'] ] },
    { t: 'What the factors tell the graph', ids: ['graph'], steps: [
      ['Where does the graph have to be?', 'cross-touch-bend 1* 2*', '', 'polynomials-factors-and-graphs E,F,G', 'It’s a double zero, so it touches.'],
      ['What happens a long way out?', 'cross-touch-bend 3* 4*', '', 'polynomials-factors-and-graphs H,I', 'Only the first term matters there.'],
      ['Which zeroes move?', 'cross-touch-bend 5; grapher', 'polynomial-graphs', 'polynomials-factors-and-graphs J,K,M', 'Times 2 leaves them where they are.'] ] } ],
  why: 'Place value gives a new kind of expression an old meaning, so the operations need no new rules. The remainder theorem comes from the division picture: make one side 0 and only the remainder is left. The graph then uses the factors.',
  move: 'Steps 7 and 8 can come before the division, if you start from polynomials that are already factorised. Long division can be shown beside the grid, or left for later.',
  short: 'Do steps 1, 3, 4, 5, 6, 7 and 8, and only the tabs in bold.',
  hand: 'Make an [open box from an A4 sheet](/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html?types=L): cut the same square from each corner. Which cut holds the most? The volume is a cubic.',
  levels: '**Support**: do the same division with numbers beside it. **Stretch**: find k so that x − 2 is a factor, or build a cubic that touches at 1 and crosses at 4.',
  words: 'Say **dividend, divisor, quotient, remainder** with numbers first. Say “**crosses, touches or bends**” for single, double and triple zeroes.' },

{ code: 'MA5-LOG-P-01', slug: 'logarithms', name: 'logarithms', lessons: '9 to 11', after: ['MA5-IND-C-01', 'MA5-NLI-C-02'], next: [],
  idea: 'A logarithm counts steps. log₂ 32 asks: start at 1 and keep doubling, so how many steps to 32? Multiply the numbers, and you add the steps.',
  groups: [
    { t: 'How many steps?', ids: ['examine'], steps: [
      ['How can they both fit on one line?', 'what-power 1*', '', 'logarithms-meaning-graphs-and-scales A', 'Make every step times 10.'],
      ['How many steps to 32?', 'what-power 2* 3*', '', 'logarithms-meaning-graphs-and-scales B,C,D,E', 'Double 5 times, so it’s 5.'],
      ['What is log₂ 10?', 'what-power 4*', 'logarithms/what-power', 'logarithms-meaning-graphs-and-scales F', 'A bit more than 3.'],
      ['What if we swap x and y?', 'what-power 5*; grapher', '', 'logarithms-meaning-graphs-and-scales G,H,I', 'The same curve, in a mirror.'] ] },
    { t: 'Add the steps', ids: ['laws'], steps: [
      ['Slide the ruler. What did it do?', 'add-the-steps 1*', '', 'logarithms-laws-and-equations A', 'The steps add, so they multiply.'],
      ['Which index law is this one?', 'add-the-steps 2* 3*', 'logarithms/laws', 'logarithms-laws-and-equations B,C,E,H', 'Times inside is add outside.'],
      ['How do we get x down from there?', 'add-the-steps 4*', '', 'logarithms-laws-and-equations I,J,K', 'Take the log of both sides.'],
      ['How much bigger is 2 more on the scale?', 'add-the-steps 5', 'graphs-equations-and-scales', 'logarithms-meaning-graphs-and-scales J; logarithms-laws-and-equations L', 'Two steps of 10, so 100 times.'] ] } ],
  why: 'Counting steps on a line gives a logarithm a meaning before it has a definition. Values between the marks show that it is a number, not only a question. The laws then come from sliding one ruler along another, one index law at a time.',
  move: 'The graph (step 4) can wait until after the laws. Scales (step 8) also work as an opening: why does one more on an earthquake scale matter so much? Step 5 has to come before step 6.',
  short: 'Do steps 1, 2, 3, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Make a [paper slide rule](/worksheet-creators/stage-5/algebra/logarithms-laws-and-equations.html?types=N) before step 5, and multiply 4 by 8 by adding 2 steps and 3 steps.',
  levels: '**Support**: base 2 and base 10, on the step line. **Stretch**: between which two whole numbers is log₃ 50, and how close can you get without a calculator?',
  words: 'Read log₂ 32 as “**what power of 2 is 32?**” Say every fact both ways: 2⁵ = 32, and log₂ 32 = 5.' },

{ code: 'MA5-FNC-P-01', slug: 'functions-and-other-graphs', name: 'functions and other graphs', lessons: '12 to 14', after: ['MA5-LIN-C-02', 'MA5-NLI-C-02'], next: [],
  idea: 'Press the same button twice and get the same snack: that is a function. One thing goes in, and only ever one thing comes out.',
  groups: [
    { t: 'One in, one out', ids: ['relations-functions'], steps: [
      ['Same button, a different snack?', 'one-in-one-out 1* 2*', '', 'functions-domain-and-range A,B,C', 'One in, two out, so it isn’t one.'],
      ['What does f(3) ask for?', 'one-in-one-out 3*', '', 'functions-domain-and-range D,E,F', 'Put 3 in. What comes out?'] ] },
    { t: 'What can go in, and what can come out', ids: ['domain-range'], steps: [
      ['Where does its shadow fall?', 'one-in-one-out 4* 5', 'functions/one-in-one-out', 'functions-domain-and-range G,H,I,J', 'x can be anything from −2 to 5.'],
      ['Higher, or later?', 'move-the-graph 1* 2*', '', 'moving-graphs-and-regions A,B', 'It looks back 3 seconds.'],
      ['Taller, or faster?', 'move-the-graph 3* 4* 5', 'functions/moving-graphs', 'moving-graphs-and-regions C,D,F,G', 'Outside changes the height.'] ] },
    { t: 'Which side?', ids: ['inequality-regions'], steps: [
      ['Which orders can you pay for?', 'which-side 1* 2*', '', 'moving-graphs-and-regions H,I', 'All of these, and on the edge it’s exactly $24.'],
      ['Which side? Is the edge in it?', 'which-side 3 4*', 'functions/regions', 'moving-graphs-and-regions J,K,L', 'Dashed, so the edge isn’t in.'] ] } ],
  why: 'A machine that can be trusted comes before any notation, so f(3) is a thing you do and not f times 3. Domain and range are shadows on the axes. Moving graphs then separates what is outside the brackets, the height, from what is inside, the input.',
  move: 'Steps 6 and 7 need only linear graphs, so they can go anywhere, even with linear inequalities. Steps 4 and 5 can be shared with Non-linear relationships C. Step 5 has to follow step 4.',
  short: 'Do steps 1, 2, 3, 4, 6 and 7, and only the tabs in bold.',
  hand: 'Play [Guess my rule](/worksheet-creators/stage-5/algebra/functions-domain-and-range.html?types=L) in pairs before step 2. Then [slide a tracing](/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html?types=N) of a graph before step 4.',
  levels: '**Support**: arrows between two short lists, then points on a graph. **Stretch**: a graph with this domain and this range, or a rule where some numbers can’t go in.',
  words: 'Read f(3) as “**f of 3**”. Say “**what can go in**” for domain and “**what can come out**” for range.' },
];
