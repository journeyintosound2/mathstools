export default [
{ code: 'MA5-FIN-C-01', slug: 'financial-mathematics-a', name: 'financial mathematics A', lessons: '14 to 16', after: ['MA4-RAT-C-01', 'MA4-FRC-C-01'], next: ['MA5-FIN-C-02'],
  idea: 'A pay slip, a loan and a payment plan all ask the same thing: what is the rate, and how many times? Put the pair on a number line and count along.',
  groups: [
    { t: 'What am I paid for?', ids: ['earning'], steps: [
      ['How much for 1 hour? For 7½?', 'earning-money 1*', '', 'earning-money A,B,G', '$28 for every hour.'],
      ['What is an hour at double time worth?', 'earning-money 1*', '', 'earning-money D,E,F', 'It’s like working two hours.'],
      ['Which job pays more?', 'earning-money 2*', 'number/earning-money', 'earning-money C,H', 'Make them both a week first.'],
      ['What if there is no hourly rate?', 'commission-piecework-royalties 1* 2* 3', 'commission-piecework-royalties', 'commission-piecework-royalties A,C,E,G', '$3 for every $100 they sell.'],
      ['Why is holiday pay a bit more?', 'leave-loading 1* 2', 'leave-loading', 'leave-loading A,C,D', '17.5% extra on four weeks’ pay.'],
      ['Can a higher tax rate leave you with less?', 'income-tax 1* 2 3*', 'income-tax', 'income-tax A,B,D,H', 'No. Only the part over the line is taxed more.'] ] },
    { t: 'The same amount, every year', ids: ['simple-interest'], steps: [
      ['What is 6% of it, every year?', 'simple-interest 1*', '', 'simple-interest A,B,C', '$120 a year, and it doesn’t change.'],
      ['How long until it reaches that?', 'simple-interest 2', 'number/simple-interest', 'simple-interest D,E,I', 'How many lots of $120?'] ] },
    { t: 'What does it really cost?', ids: ['spending'], steps: [
      ['Is the smaller payment the cheaper deal?', 'paying-over-time 1* 2*', '', 'paying-over-time A,B,C,D', 'Smaller payments, but more of them.'],
      ['Which way would you pay?', 'paying-over-time 3 4*', 'number/paying-over-time', 'paying-over-time E,G,H', 'Save up. Nothing extra to pay.'] ] } ],
  why: 'Wages come first, because 1 hour for $28 is the easiest rate to picture. Every other kind of pay only changes what the rate is for. Simple interest is a percentage that repeats, and buying on terms is that interest with the total hidden.',
  move: 'Tax (step 6) can wait until students have a job in view. Steps 9 and 10 can stand alone as a unit on spending, but step 7 helps. Steps 4 and 5 can swap.',
  short: 'Do steps 1, 2, 3, 4, 6, 7, 9 and 10, and only the tabs in bold.',
  hand: 'Bring job ads, a store catalogue and a payment plan. Guess first: who earns more, and which costs less? Use made-up people: don’t ask what anybody’s family earns.',
  levels: '**Support**: whole hours and friendly rates, with the number line on show. **Stretch**: work backwards from the pay, or find what makes two offers equal.',
  words: 'Say **for every**: $28 for every hour, $3 for every $100. Always ask “**of what?**” about a percentage, and “how much altogether?” about a payment.' },

{ code: 'MA5-FIN-C-02', slug: 'financial-mathematics-b', name: 'financial mathematics B', lessons: '6 to 8', after: ['MA5-FIN-C-01'], next: ['MA5-NLI-C-02'],
  idea: 'Compound interest is a percentage of what is there **now**, so 100% is a new amount every year. Adding 10% is multiplying by 1.1, again and again.',
  groups: [
    { t: 'A percentage of what is there now', ids: ['compound-depreciation'], steps: [
      ['The same 10%. Why aren’t they equal?', 'add-or-multiply 5*', '', 'which-relationship H,I', 'One is 10% of what’s there now.'],
      ['What is 100% this year?', 'compound-interest 1*', '', 'number/compound-interest A', 'Last year’s interest earns some too.'],
      ['Is there a quicker way than year by year?', 'compound-interest 1*', '', 'number/compound-interest B,C', 'Times 1.1, three times over.'],
      ['Why is it a curve?', 'compound-interest 1', '', 'number/compound-interest F,G', 'Every step is bigger than the last.'],
      ['What if it’s added every month?', 'compound-interest 1', '', 'number/compound-interest D', 'A smaller rate, but 12 times a year.'] ] },
    { t: 'Losing a percentage every year', ids: ['compound-depreciation'], steps: [
      ['What is the car worth now?', 'compound-interest 2*', '', 'number/compound-interest E', 'It keeps 85% of it every year.'],
      ['How long until it doubles, or halves?', 'compound-interest 3', 'number/compound-interest', 'number/compound-interest H,I,J', 'Try 7 years, then 8.'] ] } ],
  why: 'It starts by letting the simple interest idea fail: the class predicts year 2 and is a little short. Working a few years by hand shows the same move every time, and that move is the multiplier. The formula is then a short way to write it.',
  move: 'Step 5 can wait until the formula feels safe. Depreciation can come straight after step 3, as the same idea with a multiplier under 1. The graph (step 4) also belongs with exponentials.',
  short: 'Do steps 1, 2, 3, 6 and 7, and only the tabs in bold.',
  hand: 'Fold a sheet of paper in half, and again. How many layers after 5 folds, and after 10? Or ask for a vote: $100 more a week, or 1 cent that doubles?',
  levels: '**Support**: keep the year-by-year table, with friendly percentages. **Stretch**: work back to the principal, or compare monthly with yearly at the same rate.',
  words: 'Say **of what is there now**. Say “**times 1.06**”, not only “add 6%”, and “keeps 85%”, not only “loses 15%”.' },

{ code: 'MA5-ALG-C-01', slug: 'algebraic-techniques-a', name: 'algebraic techniques A', lessons: '11 to 13', after: ['MA4-ALG-C-01'], next: ['MA5-EQU-C-01', 'MA5-ALG-P-01'],
  idea: 'x is a length that can stretch. 3(x + 4) is a rectangle, 3 by x + 4, and a third of x is a piece of that length.',
  groups: [
    { t: 'Brackets are the side of a rectangle', ids: ['distributive'], steps: [
      ['What are the two sides?', 'expanding-brackets 1*', 'expanding-brackets/one-bracket', 'expanding-brackets A,B', '3 groups of x, and 3 groups of 4.'],
      ['Is it true for every x?', 'expanding-brackets 1*', '', 'expanding-brackets F,G,H', 'x stretches, and they still match.'],
      ['What if we take a rectangle away?', 'expanding-brackets 2*', 'expand-and-simplify', 'expanding-brackets C', 'Take off the −4, so 4 comes back.'],
      ['How many pieces this time?', 'expanding-brackets 3*', 'expanding-brackets/two-brackets', 'expanding-brackets D,E', 'Four, and two of them are alike.'],
      ['Where would we use it?', 'multi-step-double-numberline 5', 'expanding-brackets/mixed', 'expanding-brackets I', 'Expand first. The point doesn’t move.'] ] },
    { t: 'Pieces of x', ids: ['fractions-numerical'], steps: [
      ['What is a third of x, and a quarter of x?', 'algebra/algebraic-fractions 1*', '', 'algebraic-fractions A,B,C', 'Cut them both into twelfths.'],
      ['What if x were longer?', 'algebra/algebraic-fractions 1*', '', 'algebraic-fractions D,E,F,H', 'The pieces stretch. The count doesn’t.'],
      ['Can x pieces and y pieces join?', 'algebra/algebraic-fractions 1', 'algebra/algebraic-fractions', 'algebraic-fractions G,K', 'Cut the same, but not like terms.'] ] },
    { t: 'Where did the x go?', ids: ['fractions-numerical'], steps: [
      ['What is half of a third of x?', 'where-did-the-x-go 1* 2', 'multiplying-algebraic-fractions', 'multiplying-and-dividing-algebraic-fractions A,C,D,E', 'A sixth of x. But x × x is an area.'],
      ['How many of these fit along that?', 'where-did-the-x-go 3* 4', 'dividing-algebraic-fractions', 'multiplying-and-dividing-algebraic-fractions F,G,H,I', '3, however long x is.'],
      ['What will be on top this time?', 'where-did-the-x-go 5*', 'algebraic-fractions-all-four', 'multiplying-and-dividing-algebraic-fractions K,L,M', 'x, x², or only a number.'] ] } ],
  why: 'NESA lists the fractions first. Brackets come first here because they carry on from Stage 4, where one law joined and split groups, and collecting like terms is then ready when the fractions need it. Negatives wait until the area picture is safe.',
  move: 'The two halves don’t depend on each other, so steps 6 to 11 can go first. Step 5 can wait for the equations topic. If ⅔ × ¾ isn’t safe yet, open Multiplying Fractions before step 9.',
  short: 'Do steps 1, 3, 4, 6, 7, 9 and 10, and only the tabs in bold.',
  hand: 'Give everyone a paper strip and call it x. Fold a third and a quarter: can you count them together? Step 9’s lesson plan has strips to print.',
  levels: '**Support**: keep the area model and the paper strips, and test with a number. **Stretch**: find the missing number in a bracket, or write two expressions that expand to the same thing.',
  words: 'Say **3 lots of everything in the brackets**. Read x/3 as “a third of x”. A number can show that something is wrong, but not that it is always right.' },

{ code: 'MA5-ALG-P-01', slug: 'algebraic-techniques-b', name: 'algebraic techniques B', lessons: '10 to 12', after: ['MA5-ALG-C-01', 'MA5-IND-C-01'], next: ['MA5-ALG-P-02', 'MA5-EQU-P-01'],
  idea: 'Factorising is expanding run backwards: you have the area, so find the sides. Then use the factors: the same one above and below the line is a pair, and a pair is 1.',
  groups: [
    { t: 'One side goes into every piece', ids: ['common-factor'], steps: [
      ['What goes into every term?', 'algebra/factorising 1*', 'factorising/common-factor', 'algebra/factorising A,B,C', '3 goes into both, and so does x.'],
      ['Is it finished?', 'algebra/factorising 1', '', 'algebra/factorising J', 'There’s still a 2 in both.'] ] },
    { t: 'Two sides, four pieces', ids: ['binomial-monic'], steps: [
      ['What are the four pieces?', 'expanding-brackets 3*', '', 'expanding-brackets D,J', 'The two middle ones join.'],
      ['Can you make a rectangle with these?', 'algebra/factorising 2*', '', 'algebra/factorising D', 'Add to 7 and multiply to 12: 3 and 4.'],
      ['What is missing from this square?', 'algebra/complete-the-square 1', 'factorising/monic', 'algebra/factorising G,I,L', 'The corner. It’s 3 by 3.'] ] },
    { t: 'Each pair is 1', ids: ['fractions-pronumerals'], steps: [
      ['What pairs up?', 'simplifying-algebraic-fractions 1*', 'simplifying-algebraic-fractions/simplify', 'algebra/simplifying-algebraic-fractions A,B,C', 'One x over one x is 1.'],
      ['Multiply them. Now what pairs up?', 'simplifying-algebraic-fractions 2*', 'simplifying-algebraic-fractions/multiply-and-divide', 'algebra/simplifying-algebraic-fractions D', 'Pair first, and there’s less to do.'],
      ['What do both bottoms go into?', 'simplifying-algebraic-fractions 3*', 'simplifying-algebraic-fractions/add-and-subtract', 'algebra/simplifying-algebraic-fractions E,F', '6x: it needs a 2, a 3 and an x.'],
      ['Is it true for every x?', 'simplifying-algebraic-fractions 3', 'simplifying-algebraic-fractions/mixed', 'algebra/simplifying-algebraic-fractions H,I,K', 'Every x except 0.'] ] } ],
  why: 'NESA lists the fractions first. Factorising comes first here because simplifying is about factors: a class that sees 6x² as 2 × 3 × x × x can say why a pair is 1, and why a term in a sum can’t be paired off.',
  move: 'Steps 6 to 9 use single terms only, so they can go first if your class is fresh from the index laws. Step 3 can be skipped after a recent Algebraic techniques A. Step 5 also opens the way to completing the square.',
  short: 'Do steps 1, 4, 6, 7 and 8, and only the tabs in bold.',
  hand: 'Give pairs 12 squared-paper tiles: how many different rectangles? Then an x² tile, seven x strips and 12 ones. Now how many?',
  levels: '**Support**: algebra tiles on, and everything positive. **Stretch**: how many values of b let x² + bx + 12 factorise?',
  words: 'Say “**what are the sides?**” for factorise, and “**a pair is 1**”, not “cancel”. Finish by expanding it back.' },

{ code: 'MA5-ALG-P-02', slug: 'algebraic-techniques-c', name: 'algebraic techniques C', lessons: '12 to 14', after: ['MA5-ALG-P-01'], next: ['MA5-EQU-P-02', 'MA5-POL-P-01'],
  idea: 'Special products are pictures worth knowing: a square with two strips and a corner, and two squares cut and turned into one rectangle.',
  groups: [
    { t: 'Patterns you can see', ids: ['special-products'], steps: [
      ['What is missing from a² + b²?', 'algebra/special-products 1* 2*', 'perfect-squares', 'algebra/special-products A,B,C', 'The two strips, ab and ab.'],
      ['Where did the middle go?', 'algebra/special-products 3*', 'difference-of-two-squares', 'algebra/special-products D', 'One strip went on, and one came off.'],
      ['Which pattern is it, if any?', 'algebra/special-products 4*', 'special-products/mixed', 'algebra/special-products E,H,I,J', 'The middle isn’t twice ab, so no.'],
      ['What if there is a number in front?', 'algebra/factorising 3*', 'factorising/non-monic', 'algebra/factorising E,F,J', 'Multiply to −36, and add to 5.'],
      ['Can we always make it a square and a bit?', 'algebra/complete-the-square 1*', 'completed-square-form', 'algebra/complete-the-square A,B,C,D', 'Make the square, then fix the rest.'],
      ['Have we finished factorising?', 'algebra/factorising 3', 'factorising/mixed', 'algebra/factorising K,M; algebra/special-products K', 'There’s a common factor still in it.'] ] },
    { t: 'The whole top goes with it', ids: ['binomial-numerators'], steps: [
      ['What gets multiplied when we rename?', 'algebra/algebraic-fractions 2*', '', 'algebraic-fractions?tops=bin M,N', 'The x and the 1, both of them.'],
      ['What are we taking away?', 'algebra/algebraic-fractions 2*', 'algebraic-fractions-binomial', 'algebraic-fractions?tops=bin O,P,Q', 'All of it, so the −2 comes back as 2.'] ] } ],
  why: 'NESA lists the binomial numerators first. The special products come first here because they carry on from the area model of Algebraic techniques B. Seeing the two strips is what stops (a + b)² = a² + b², and the non-monic grid is that model again.',
  move: 'Steps 7 and 8 need only Algebraic techniques A, so they can go first. Step 5 can wait until the parabola or the quadratic formula needs it. Keep step 3 after both patterns.',
  short: 'Do steps 1, 2, 3, 4, 7 and 8, and only the tabs in bold.',
  hand: 'Cut a small square out of the corner of a big one, then cut what is left once and turn it into a rectangle. What are its sides?',
  levels: '**Support**: numbers first: 13² as 10 and 3. **Stretch**: 47 × 53 in your head, or a quadratic made to look like a pattern when it isn’t.',
  words: 'Say **first squared, twice the product, last squared** while pointing to the pieces. For a fraction, say “**the whole top**”.' },

{ code: 'MA5-IND-C-01', slug: 'indices-a', name: 'indices A', lessons: '8 to 10', after: ['MA4-IND-C-01'], next: ['MA5-IND-P-01', 'MA5-MAG-C-01'],
  idea: 'An index counts factors, so the laws are only counting. When an index can’t count (0, or a negative), ask what it must mean for the law to keep working.',
  groups: [
    { t: 'Count the factors', ids: ['variables-zero', 'products-quotients'], steps: [
      ['How many factors altogether?', 'number/index-laws 1*', 'index-laws/multiply', 'number/index-laws A,B,C', '5 of them and 3 of them, so 8.'],
      ['What is left when they pair up?', 'number/index-laws 2*', 'index-laws/divide', 'number/index-laws D', 'Each pair is 1. Two are left.'],
      ['So what must x⁰ be?', 'number/index-laws 2*', '', 'number/index-laws H', 'Everything paired up, so it’s 1.'],
      ['How many in 3 copies of that row?', 'number/index-laws 3*', 'index-laws/powers', 'number/index-laws E,F', '3 rows of 2, so 6.'],
      ['Which law? How do you know?', 'number/index-laws 3', 'index-laws/mixed', 'number/index-laws G,I,J,K', 'The 5 is a number, not an index.'] ] },
    { t: 'Below 1, still going', ids: ['negative-numerical'], steps: [
      ['What comes after 2⁰?', 'number/powers-ladder 1*', '', 'number/powers-ladder A,B', 'Halve it again. It never reaches 0.'],
      ['Is 3⁻² a negative number?', 'number/powers-ladder 1 2*', 'powers-ladder/index-form', 'number/powers-ladder C,D,F', 'No, it’s one ninth.'],
      ['Do the laws still work down there?', 'number/powers-ladder 2', 'powers-ladder/mixed', 'number/powers-ladder E,L,M', 'Up 5 and down 2 is up 3.'] ] } ],
  why: 'Multiplying, dividing and powers are counted with tiles before any law is written. Zero then comes out of dividing: the picture says 1 and the law says x⁰. The ladder does the same for negatives: each step down divides again.',
  move: 'The ladder (steps 6 to 8) can come first if your class is about to use scientific notation. Step 3 has to follow step 2. Powers of a power can wait a lesson.',
  short: 'Do steps 1, 2, 3, 4, 6 and 7, and only the tabs in bold.',
  hand: 'Write 2, 4, 8, 16 up the board and ask what comes above, then what comes below. Keep going down past 1 before anybody says “negative”.',
  levels: '**Support**: write it out in full, then count. **Stretch**: how many products make x¹²? Or, which is bigger, 2⁻³ or 3⁻²?',
  words: 'Say “**the index counts the factors**” and “**a pair is 1**”. Say “2 to the negative 3 is one over 2 cubed”, never “negative 8”.' },

{ code: 'MA5-IND-P-01', slug: 'indices-b', name: 'indices B', lessons: '4 to 5', after: ['MA5-IND-C-01'], next: ['MA5-IND-P-02', 'MA5-LOG-P-01'],
  idea: 'A negative index says the factors are on the other side of the fraction line. Find it two ways, by pairing the factors and by the law, and the answers have to agree.',
  groups: [
    { t: 'The other side of the line', ids: ['negative-algebraic'], steps: [
      ['What is one step below x⁰?', 'number/powers-ladder 3*', '', 'number/powers-ladder A,E', 'Divide by x again: 1 over x.'],
      ['x² over x⁵. What is left, and where?', 'number/index-laws 4*', '', 'index-laws?laws=neg', 'Three x’s, all underneath.'],
      ['Does the 3 go underneath too?', 'number/powers-ladder 3', '', 'number/index-laws L', 'No. Only the x has the index −2.'],
      ['Which way of writing it is clearer?', 'number/index-laws 4*', 'index-laws/negative-indices', 'number/index-laws K,L', 'This one: there’s nothing negative left.'] ] } ],
  why: 'The ladder comes first, because it was right for numbers and only the base has changed. The tiles then show the same thing for dividing. Step 3 stops the commonest slip, 3x⁻² as one over 3x², before practice makes it a habit.',
  move: 'Steps 1 and 2 can swap. The whole of this topic can sit straight after the ladder in Indices A for a class that is going on to the Path outcomes.',
  short: 'Do steps 1, 2 and 3, and only the tabs in bold.',
  hand: 'Write x⁵, x⁴, x³ down the board. What happens each time? Carry on past x⁰, and give x a value to check.',
  levels: '**Support**: put a number in for x and check both sides. **Stretch**: a fraction to a negative power, or write one answer three different ways.',
  words: 'Say “**on the other side of the line**”. Ask “**what does the index belong to?**” before anything moves.' },

{ code: 'MA5-IND-P-02', slug: 'indices-c', name: 'indices C', lessons: '14 to 16', after: ['MA5-IND-C-01', 'MA4-PYT-C-01'], next: ['MA5-TRG-P-02', 'MA5-LOG-P-01'],
  idea: 'A surd is an exact length: the side of a square. Keep the square in view, and every rule for surds is something you can see.',
  groups: [
    { t: 'Numbers that no fraction can name', ids: ['describe-surds'], steps: [
      ['Which fractions go on for ever?', 'number/real-numbers 1* 2', 'real-numbers/decimal-to-fraction', 'number/real-numbers A,B,E', 'The remainder came back.'],
      ['Can √2 be a fraction?', 'number/real-numbers 3*', 'real-numbers/rational-or-irrational', 'number/real-numbers G,H,I,K', 'It never stops, and it never repeats.'],
      ['How long is the side?', 'number/surds 1*', '', 'number/surds A', 'Between 4 and 5. Exactly √20.'] ] },
    { t: 'Work with the exact length', ids: ['surd-problems'], steps: [
      ['Can you cut it into equal squares?', 'number/surds 2*', 'surds/roots-and-simplify', 'number/surds B', '6 of them along the side: 6√2.'],
      ['Which ones can we count together?', 'number/surds 3*', 'surds/add-and-subtract', 'number/surds C', '√2 + √3 isn’t √5. It’s longer.'],
      ['Two surds for sides. What is the area?', 'number/surds 4*', 'surds/multiply-and-divide', 'number/surds D,E,F', '√2 by √8 is √16, so 4.'],
      ['What are the four pieces?', 'number/surds 5*', 'surds/expand', 'number/surds G,H,J', 'The surds in the middle add to 0.'] ] },
    { t: 'Steps in between', ids: ['fractional-indices'], steps: [
      ['What is half a step of × 9?', 'number/powers-ladder 4*', 'powers-ladder/fractional-indices', 'number/powers-ladder G,H,I,J', '× 3, because two of them make × 9.'],
      ['Root, or power? Can it be both?', 'number/powers-ladder 4', 'surds/mixed', 'number/surds I; number/powers-ladder K,L', '√x is x to the half.'] ] } ],
  why: 'It starts with why surds are needed: a fraction’s decimal has to stop or repeat, and √2 does neither. Then the square does the explaining, from simplifying to rationalising. Fractional indices come last, because they join roots back to the index laws.',
  move: 'Step 1 can be left out if your class met recurring decimals recently. Step 8 needs only roots, so it can follow Indices B. Keep simplifying before adding: it is how like surds are found.',
  short: 'Do steps 2, 3, 4, 5, 6 and 8, and only the tabs in bold.',
  hand: 'Draw a tilted square on dot paper with an area of 5. How long is its side? Measure it, square the measurement, and see that it isn’t quite 5.',
  levels: '**Support**: squares on grid paper, and numbers with one square factor. **Stretch**: rationalise two ways, or find two surds whose product is a whole number.',
  words: 'Say “**the side of a square of area 20**” for √20. Say **exactly** for a surd and **about** for a decimal.' },

{ code: 'MA5-EQU-C-01', slug: 'equations-a', name: 'equations A', lessons: '10 to 12', after: ['MA4-EQU-C-01', 'MA5-ALG-C-01'], next: ['MA5-EQU-P-01', 'MA5-LIN-C-02'],
  idea: 'An equation says that two things are equal. Do the same to both sides and it stays true, so the answer at the end still fits the first line.',
  groups: [
    { t: 'Keep it true', ids: ['three-steps'], steps: [
      ['Which move would you make first?', 'multi-step-double-numberline 5; keep-it-true 1*', 'pronumerals-both-sides', 'algebra/keep-it-true A,B', 'Take x from both sides.'],
      ['Divide first, or expand first?', 'keep-it-true 1*', 'keep-it-true/choose-the-move', 'algebra/keep-it-true C,I', 'Both work. This one is shorter.'],
      ['Could it be true for every number?', 'where-the-two-sides-meet 1*', 'where-the-two-sides-meet/solve-by-graphing', 'algebra/keep-it-true E; algebra/where-the-two-sides-meet A,B,C', 'The lines never meet, so there’s no answer.'] ] },
    { t: 'Clear the fraction', ids: ['one-fraction'], steps: [
      ['What could we multiply both sides by?', 'keep-it-true 2*', 'keep-it-true/clear-the-fractions', 'algebra/keep-it-true D', 'By 3, but every term, not just one.'] ] },
    { t: 'Where equations come from', ids: ['word-problems'], steps: [
      ['What shall we call x?', 'keep-it-true 3*', '', 'algebra/keep-it-true F', 'Let x be the number of tickets.'],
      ['Which letter don’t we know?', 'keep-it-true 3*', 'keep-it-true/words-and-formulas', 'algebra/keep-it-true G', 'Put the others in, then solve it.'],
      ['Does the answer fit the story?', 'keep-it-true 3', 'keep-it-true/mixed', 'algebra/keep-it-true H,J', 'You can’t buy 4.5 tickets.'] ] } ],
  why: 'The number line that ended Stage 4 opens the topic, then hands over to written lines. Seeing each side as a graph comes early: it explains “no answer” and “every number”, which no list of steps can. Words come last, when solving is safe.',
  move: 'Step 3 can wait until your class graphs lines easily. Step 5 can come first as a reason for the topic: write the equation now, and solve it later. Fractions can follow step 2.',
  short: 'Do steps 1, 2, 4, 5 and 6, and only the tabs in bold.',
  hand: 'Write a solved equation on strips, one line on each. Shuffle them and ask pairs to put them in order, and to name the move between every two.',
  levels: '**Support**: suggested moves on, and whole-number answers. **Stretch**: solve it two ways and say which you would teach, or write an equation with this answer.',
  words: 'Say “**do the same to both sides**”, not “move it across”. Finish with “**is it still true?**” and put the answer into the first line.' },

{ code: 'MA5-EQU-P-01', slug: 'equations-b', name: 'equations B', lessons: '12 to 14', after: ['MA5-EQU-C-01', 'MA5-ALG-P-01'], next: ['MA5-EQU-P-02'],
  idea: 'An equation or inequality asks: which values of x make this true? Sometimes one number does, sometimes two, and sometimes a whole run of them.',
  groups: [
    { t: 'A whole run of answers', ids: ['inequalities'], steps: [
      ['Which numbers make it true?', 'keep-it-true 4*', '', 'keep-it-true?work=ineq', 'All of these, but not 5 itself.'],
      ['Why did the sign turn round?', 'keep-it-true 4*; where-the-two-sides-meet 3', 'keep-it-true/inequalities', 'algebra/where-the-two-sides-meet D', 'Times −1 swaps which one is bigger.'] ] },
    { t: 'Two, one or none', ids: ['cubic'], steps: [
      ['How many answers has x² = 9?', 'where-the-two-sides-meet 2*', '', 'algebra/where-the-two-sides-meet E', 'Two: 3 and −3.'],
      ['And x³ = 8? And x³ = −8?', 'where-the-two-sides-meet 2*', 'squares-and-cubes', 'algebra/where-the-two-sides-meet F', 'One each. A cube can be negative.'] ] },
    { t: 'Make one side 0', ids: ['monic-quadratic'], steps: [
      ['The area is 0. What must be true?', 'algebra/zero-product 1*', '', 'algebra/zero-product A,B', 'One of the sides is 0.'],
      ['Can we divide both sides by x?', 'algebra/zero-product 2*', 'zero-product-and-monic', 'algebra/zero-product C,D,I', 'We’d lose the answer 0.'],
      ['What if it won’t factorise?', 'algebra/complete-the-square 2*', 'complete-the-square/solve', 'algebra/complete-the-square A,E', 'Make it a square, then ±.'],
      ['Do both answers fit the story?', 'algebra/zero-product 2', 'zero-product/mixed', 'algebra/zero-product H,J', 'A width can’t be −6 metres.'] ] } ],
  why: 'NESA lists quadratics first. Inequalities open here because they carry on from linear equations and need no factorising. x² = 9 and x³ = 8 then show that an equation can have two answers or one, before the zero product gives a way to find them.',
  move: 'Steps 1 and 2 can go with Equations A. Step 7 can wait until Equations C. Steps 5 and 6 need factorising, so teach Algebraic techniques B first.',
  short: 'Do steps 1, 2, 3, 4, 5 and 6, and only the tabs in bold.',
  hand: 'Stand ten students along a number line from −4 to 5. “Sit if 2x > 6 is true for you.” Then multiply everyone by −1, and walk to the new place: who is bigger now?',
  levels: '**Support**: read the answers from the graph first. **Stretch**: write a quadratic equation with answers 3 and −5, then another one.',
  words: 'Say “**which numbers make it true?**” Say “**one of them must be 0**”, and why that works for 0 and for no other number.' },

{ code: 'MA5-EQU-P-02', back: true, slug: 'equations-c', name: 'equations C', lessons: '16 to 20', after: ['MA5-EQU-P-01', 'MA5-ALG-P-02'], next: ['MA5-POL-P-01', 'MA5-NLI-P-01'],
  idea: 'Every method here does one job: it turns an equation into one you can already solve, without changing what makes it true.',
  groups: [
    { t: 'More steps, same moves', ids: ['fractions-more-steps', 'literal'], steps: [
      ['What could we multiply everything by?', 'keep-it-true 2*', 'keep-it-true/clear-the-fractions', 'keep-it-true?work=fractions&levels=medium,spicy', '12: 3 and 4 both go into it.'],
      ['The same moves, but with letters?', 'keep-it-true 5*', 'keep-it-true/change-the-subject', 'keep-it-true?work=subject', 'Undo the last thing first.'] ] },
    { t: 'Two facts, one pair', ids: ['simultaneous'], steps: [
      ['How many pairs make it true?', 'two-lines-one-point 1* 2*', 'two-lines-one-point/graphically', 'algebra/two-lines-one-point A,B,C', 'Lots, but only one fits both.'],
      ['What else could we write for y?', 'two-lines-one-point 3*', 'two-lines-one-point/substitution', 'algebra/two-lines-one-point D', 'y is 2x + 1, so put that in.'],
      ['What if we take one from the other?', 'two-lines-one-point 4*', 'two-lines-one-point/elimination', 'algebra/two-lines-one-point E,F,G', 'Same y in both, so only x is left.'],
      ['What are x and y in this story?', 'two-lines-one-point 5*', 'two-lines-one-point/word-problems', 'algebra/two-lines-one-point H,I', 'x is the price of one pie.'] ] },
    { t: 'Any quadratic', ids: ['quadratic-methods'], steps: [
      ['How many times will they meet?', 'where-the-two-sides-meet 4*', '', 'where-the-two-sides-meet?levels=medium,spicy E,G,H', 'Twice, once or not at all.'],
      ['Which two numbers split the middle?', 'algebra/zero-product 3*', 'zero-product/non-monic', 'zero-product?levels=medium,spicy A,E', 'They multiply to a times c.'],
      ['Can we solve them all at once?', 'algebra/complete-the-square 3*', 'complete-the-square/mixed', 'algebra/complete-the-square I', 'That’s the formula. We just made it.'],
      ['Which way would you choose?', 'algebra/zero-product 4*', 'zero-product/choose-a-method', 'zero-product?levels=mild,medium,spicy F,G,K', 'It’s a square already, so take the root.'] ] } ],
  why: 'Everything linear comes before the quadratics, so it splits neatly in two. Changing the subject goes early: substitution needs it, and so does proving the formula. The formula itself comes near the end, as something the class has made.',
  move: 'NESA lists simultaneous equations last, and steps 3 to 6 work there too. They can also go with linear graphs. Steps 7 and 8 can swap. Keep step 9 in front of step 10.',
  short: 'Do steps 1 to 5, then 8, 9 and 10, and only the tabs in bold.',
  hand: 'Two receipts on the board: 2 pies and 1 drink cost $13, and 1 pie and 1 drink cost $8. What does a pie cost? Let students find elimination for themselves.',
  levels: '**Support**: graph it first, so the answer has something to agree with. **Stretch**: one equation, four methods: which is quickest, and when does it stop working?',
  words: 'Say “**which pair makes both true?**” Say “**solve for**” or “**on its own**” before “change the subject”.' },

{ code: 'MA5-MAG-C-01', slug: 'numbers-of-any-magnitude', name: 'numbers of any magnitude', lessons: '9 to 11', after: ['MA5-IND-C-01'], next: ['MA5-TRG-C-01', 'MA5-LOG-P-01'],
  idea: 'Two questions about any measurement: how big is it, and how sure are you? Count steps of × 10 for the size, and look for the nearest mark for the accuracy.',
  groups: [
    { t: 'How big?', ids: ['small-large'], steps: [
      ['How many times as big is it?', 'measurement-space/scientific-notation 1*', '', 'scientific-notation D,H', '6 steps of ten: a million times.'] ] },
    { t: 'The nearer mark', ids: ['rounding'], steps: [
      ['Which mark is it nearer to?', 'measurement-space/rounding-significant-figures 1*', '', 'rounding-significant-figures A,B', 'Past halfway, so it goes up.'],
      ['Which digits tell you something?', 'measurement-space/rounding-significant-figures 2*', '', 'rounding-significant-figures C,D,E', 'Those zeros only hold the place.'],
      ['Round now, or at the end?', 'measurement-space/rounding-significant-figures 3*', 'magnitude/rounding-significant-figures', 'rounding-significant-figures F,G', 'At the end, or the gap grows.'] ] },
    { t: 'A short way to write it', ids: ['scientific-notation'], steps: [
      ['How far do the digits travel?', 'measurement-space/scientific-notation 2*', '', 'scientific-notation A,B,C', '5 places, so it’s 10 to the 5.'],
      ['Which is bigger? Where do you look?', 'measurement-space/scientific-notation 3* 4', 'magnitude/scientific-notation', 'scientific-notation E,F,G', 'The power first, then the front.'] ] },
    { t: 'How sure?', ids: ['error'], steps: [
      ['How close can this ruler get?', 'measurement-space/absolute-percentage-error 1* 2*', '', 'measurement-space/absolute-percentage-error A,B', 'Half a division, either way.'],
      ['1 mm out. Does it matter?', 'measurement-space/absolute-percentage-error 3*', 'magnitude/absolute-percentage-error', 'measurement-space/absolute-percentage-error C,D,F', 'It does on 3 mm, not on 3 m.'] ] } ],
  why: 'A sense of size comes before any notation, so 10⁶ means six steps and not six zeros. Significant figures come before scientific notation, which uses them. Error comes last: it is rounding seen from the other side, then a percentage.',
  move: 'NESA lists error second. Steps 7 and 8 can go anywhere after step 2, and they fit well beside a measuring lesson in Science. Step 6 can wait until the index laws are secure.',
  short: 'Do steps 1, 2, 3, 5, 7 and 8, and only the tabs in bold.',
  hand: 'Everyone measures the same desk, to the nearest millimetre, without telling. Write up all the answers. Who is right? How far apart are they?',
  levels: '**Support**: powers from 10³ to 10⁶, with a place value chart. **Stretch**: estimate something nobody can count, such as the grains in a bag of rice, and say how sure you are.',
  words: 'Say “**the digits travel**”: the decimal point stays where it is. Say “**about**” whenever a number has been rounded, and write ≈.' },
];
