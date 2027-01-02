/* One entry an outcome. steps: [ask the class, open (tool tab tab*; tool …  * = don't skip), quizzes, worksheets (page A,B), listen for]
   See ../README.md for the short names. Bold **…**, italics _…_, links [words](/page or tool name) work in every box. */
export default [
{ code: 'MA4-INT-C-01', back: true, slug: 'integers', name: 'computation with integers', lessons: '12 to 14', after: [], next: ['MA4-ALG-C-01', 'MA4-LIN-C-01'],
  idea: 'An integer says two things: which way from zero, and how far. A minus sign can say three: this is negative, take it out, or the opposite of.',
  groups: [
    { t: 'Which way, and how far?', ids: ['compare-order'], steps: [
      ['Which way from zero, and how far?', 'how-far-which-way 1* 2*', 'negatives-on-the-number-line', 'integers-size-order-and-stories A,B,C', 'Further from zero, but less.'],
      ['What could it be?', 'how-far-which-way 3 4*', 'size-and-order', 'integers-size-order-and-stories D,E', 'It has to be less than −3.'] ] },
    { t: 'Put it in, take it out', ids: ['add-subtract'], steps: [
      ['What is this minus sign telling us?', 'what-is-the-minus-doing 1*', '', 'integers-size-order-and-stories F', 'Negative 5, subtract negative 3.'],
      ['Put it in. Which way do we go?', 'what-is-the-minus-doing 2*; integer-addition', 'integer-addition', 'integer-addition A,B,C', 'Adding a negative takes us down.'],
      ['Is there a −3 there to take out?', 'what-is-the-minus-doing 3*', 'integer-combined-signs', 'integers-size-order-and-stories H,I', 'No, so put in zero pairs first.'],
      ['What happened in the story?', 'what-is-the-minus-doing 4 5*', 'signs-and-stories', 'integers-size-order-and-stories J,K,L', 'It changed by −5, so it went down.'] ] },
    { t: 'Groups of, and the opposite of', ids: ['multiply-divide'], steps: [
      ['What are 4 groups of −3?', 'why-is-it-positive 1*', '', 'multiplying-and-dividing-integers A', '−3, four times. That’s −12.'],
      ['So what are −4 groups of −3?', 'why-is-it-positive 2*', '', 'multiplying-and-dividing-integers B,C,G', 'The opposite of 4 groups of −3.'],
      ['What was it before we multiplied?', 'why-is-it-positive 3 4*', 'integers/multiplying-and-dividing; /flip-cards/multiply-divide-integers.html', 'multiplying-and-dividing-integers D,E,F', 'What times −3 makes 12?'] ] },
    { t: 'All four together', ids: ['four-operations'], steps: [
      ['What picture does this sentence draw?', 'order-of-operations-in-words', 'order-of-operations-in-words', 'order-of-operations-in-words A,B,C,D', '5 and 3 groups of 5.'],
      ['What changes if the brackets move?', 'where-do-the-brackets-go 1* 2*', '', 'multiplying-and-dividing-integers I,J,K', 'They say which part comes first.'],
      ['Two steps. Can you write one line?', 'where-do-the-brackets-go 3* 4', 'integers/order-of-operations', 'multiplying-and-dividing-integers L,M', 'We add first, so it needs brackets.'] ] } ],
  why: 'Direction and size come first, because every rule after them uses both. Subtracting follows adding: to take out a number that isn’t there you put in zero pairs, and adding has just made them. Multiplying by a negative then reuses “the opposite of”.',
  move: 'Step 10 starts with whole numbers, so it can open the topic or go in an earlier unit. Arrows and tiles can swap: begin with the one your class knows. Steps 1 and 2 have to stay in front of step 4.',
  short: 'Do steps 1, 3, 4, 5, 8, 10 and 11, and only the tabs in bold.',
  hand: 'Fold a [strip of paper at zero](/worksheet-creators/stage-4/number/integers-size-order-and-stories.html?types=P): every integer lands on its opposite. Put out counters in two colours before step 4, and make some zero pairs.',
  levels: '**Support**: keep the arrows and tiles on show, and stay within 10 of zero. **Stretch**: two different sums with the same answer, or “always, sometimes or never?”',
  words: 'Say **negative 5** for the number and **subtract** for the job. Say **the opposite of**. Never “two minuses make a plus”: it isn’t true of −2 + −3.' },

{ code: 'MA4-FRC-C-01', back: true, split: 3, slug: 'fractions-decimals-percentages', name: 'fractions, decimals and percentages', lessons: '18 to 22', after: ['MA4-INT-C-01'], next: ['MA4-RAT-C-01', 'MA5-ALG-C-01'],
  idea: 'Every fraction, decimal and percentage says how much of **one whole**. So first ask what one is, then count in pieces of the same size.',
  groups: [
    { t: 'How much of one whole?', ids: ['equivalence', 'fdp-conversions', 'order-fdp'], steps: [
      ['How much of one whole is it?', 'fraction-bar-number-line 1* 2', 'fraction-thinking-quest', 'fraction-grid-number-line A,B', 'Cut one into 4, and take 3 of them.'],
      ['Is it still the same amount?', 'which-is-bigger 1 2*', '', 'comparing-fractions-and-decimals A,B,C', 'More pieces, but smaller ones.'],
      ['How else could we write it?', 'fraction-grid-number-line; fraction-to-percentage 1* 2* 3*', 'fraction-to-percentage', 'fraction-to-percentage A,B,C', '¾ is 75 out of every 100.'],
      ['Which is bigger? How do you know?', 'which-is-bigger 3* 4*', 'compare-and-order', 'comparing-fractions-and-decimals D,E,G', 'Same number of pieces, bigger pieces.'] ] },
    { t: 'Close, or never-ending?', ids: ['round-decimals', 'terminating-recurring', 'irrational'], steps: [
      ['Which one is it closer to?', 'rounding-decimals 1* 3*', 'decimal-zoom', 'comparing-fractions-and-decimals J', '5.87 is closer to 5.9 than to 5.8.'],
      ['Will this decimal ever stop?', 'real-numbers?stage=4 1* 2', 'fraction-to-decimal', 'real-numbers?stage=4 A,B,C', 'That remainder came back.'],
      ['Where exactly is √2?', 'real-numbers?stage=4 3*', 'rational-or-irrational', 'real-numbers?stage=4 G,I', 'It never stops and never repeats.'] ] },
    { t: 'Join, take a part, see how many fit', ids: ['add-subtract', 'multiply-divide'], steps: [
      ['Can we count these together yet?', 'adding-fractions 1* 2*', 'adding-subtracting-fractions', 'adding-subtracting-fractions A,B,C', 'Not until the pieces match.'],
      ['How do you take 1⅖ from 3?', 'adding-fractions 3 4*', 'mixed-numbers-and-from-a-whole', 'operating-with-fractions-and-decimals A,B,C', 'Cut up one whole, or count up.'],
      ['What is ⅔ of ¾?', 'multiplying-fractions-area-model 1* 2; how-many-fit 1*', 'multiplying-fractions', 'operating-with-fractions-and-decimals G,H; multiplying-fractions A,B', 'A part of a part, so it’s smaller.'],
      ['How many of these fit?', 'how-many-fit 3* 4* 5', 'multiply-and-divide', 'operating-with-fractions-and-decimals J,K,L', 'Smaller pieces, so more of them fit.'] ] },
    { t: '100% of what?', ids: ['one-as-another', 'percentages'], steps: [
      ['What is the whole here?', 'percent-of-what 1* 2*', 'parts-and-percentages', 'working-with-percentages A,B,C,D,E', '45 minutes out of 120 minutes.'],
      ['Up 20%, then down 20%. Are we back?', 'percent-of-what 3* 4*', 'up-down-and-back-to-the-start', 'working-with-percentages F,G,H,I', 'No, it’s 20% of a bigger amount.'],
      ['Is that a good profit?', 'percent-of-what 5', 'gst-profit-and-loss', 'working-with-percentages K,L,M', '$20, but out of what?'] ] } ],
  why: '“Pieces of the same size” does four jobs: comparing, adding, dividing, and lining up decimals. So comparing comes before calculating. Percentages come last: they need the whole named first, and then they multiply.',
  move: 'Steps 5 to 7 can go anywhere after step 3. The topic also splits well: steps 1 to 9, then 10 to 14 later in the stage. [How Much Is One Part?](fraction-of-amount-division) is the way in to step 10 if your class needs it.',
  short: 'Do steps 2, 4, 6, 8, 10, 11, 12 and 13, and only the tabs in bold.',
  hand: 'Cut out [fraction strips](/worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html?types=N) before step 2, and make a [percentage fan](/worksheet-creators/stage-4/number/working-with-percentages.html?types=Q) before step 12.',
  levels: '**Support**: halves, quarters, fifths and tenths, with the bar on show. **Stretch**: find a number between two others, or write a question that has this answer.',
  words: 'Say **pieces of the same size** before “common denominator”. Name the whole every time: 20% **of what**? “Turn it over” waits until step 11 has shown why.' },
];
