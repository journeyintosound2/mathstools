export default [
{ code: 'MA4-DAT-C-01', slug: 'data-classification-and-visualisation', name: 'data classification and visualisation', lessons: '10 to 12', after: [], next: ['MA4-DAT-C-02'],
  idea: 'Start with what you want to know. The question decides what kind of data you get, the data decide the graph, and the graph decides what people see.',
  groups: [
    { t: 'What kind of data is it?', ids: ['classify'], steps: [
      ['Would an average mean anything?', 'what-kind-of-data 1*', '', 'classifying-and-drawing-data A,B', 'A postcode is a label, not an amount.'],
      ['Same topic. What else could we ask?', 'what-kind-of-data 2*', '', 'classifying-and-drawing-data C,D', '“How many” gives us discrete data.'] ] },
    { t: 'Build the graph from the data', ids: ['display'], steps: [
      ['How many said each one?', 'build-the-graph 1*', '', 'classifying-and-drawing-data F', 'One tile for each person.'],
      ['How much of the whole is that?', 'build-the-graph 2*', '', 'classifying-and-drawing-data J', 'It’s the same bar, bent round.'],
      ['What if the data are numbers?', 'build-the-graph 3* 4*', '', 'classifying-and-drawing-data G,H', 'Nobody got 6, but leave the gap.'],
      ['What happened over time?', 'build-the-graph 5*', 'data-and-graphs/build-the-graph', 'classifying-and-drawing-data I,K', 'Between the dots we’re only guessing.'],
      ['Which graph answers our question?', 'what-kind-of-data 3*; build-the-graph 6', 'data-and-graphs/what-kind-of-data', 'classifying-and-drawing-data E,L', 'This one, because we want to compare.'] ] },
    { t: 'What does it really say?', ids: ['interpret'], steps: [
      ['What does it say? What can’t it say?', 'what-does-the-graph-say 1* 2*', '', 'reading-and-questioning-graphs A,B', 'Can’t tell. It doesn’t say why.'],
      ['What comes next?', 'what-does-the-graph-say 3*', '', 'reading-and-questioning-graphs C,D', 'About 30, if nothing changes.'],
      ['Is this graph fair?', 'what-does-the-graph-say 4*', 'data-and-graphs/what-does-the-graph-say', 'reading-and-questioning-graphs E,F,H', 'The axis doesn’t start at 0.'] ] } ],
  why: 'The kind of data settles which graphs make sense, so classifying comes first. Building a graph from tiles and dots shows what each mark stands for, and only then can a class say what a finished graph leaves out.',
  move: 'Step 8 makes a good first lesson if your class already draws graphs well. The kinds of graph in steps 3 to 6 can come in any order. Step 7 needs at least two of them.',
  short: 'Do steps 1, 3, 4, 5, 7, 8 and 10, and only the tabs in bold.',
  hand: 'Ask the class one question and make the graph with people: line up in columns, then join hands in a ring for a sector graph. Keep names off anything you type.',
  levels: '**Support**: one graph, one question, and the scale chosen. **Stretch**: two good graphs for the same data. Which one, and what does it hide?',
  words: 'Discrete means **separate values**, and continuous means **no gaps**, not “whole numbers” and “decimals”. Answer “true”, “false” or **“can’t tell”**.' },

{ code: 'MA4-DAT-C-02', slug: 'data-analysis', name: 'data analysis', lessons: '9 to 11', after: ['MA4-DAT-C-01'], next: ['MA5-DAT-C-01'],
  idea: '“What’s typical?” has three answers. The mean shares it out, the median lines them up, and the mode stacks them. Which one is fair depends on the data.',
  groups: [
    { t: 'What’s typical?', ids: ['measures-of-centre'], steps: [
      ['What if everyone had the same?', 'whats-typical 1*', '', 'mean-median-mode-and-range A,F', 'Level them out: that’s the mean.'],
      ['Who is in the middle?', 'whats-typical 2*', '', 'mean-median-mode-and-range B,D', 'Put them in order first.'],
      ['Which one turns up most?', 'whats-typical 3 4*', 'analysing-data/whats-typical', 'mean-median-mode-and-range C,E,I', 'They’re all different: no mode.'],
      ['Can you build data that fit?', 'whats-typical 5*', '', 'mean-median-mode-and-range G,H', 'The middle one has to be 7.'] ] },
    { t: 'What if one value moves?', ids: ['effect-of-points'], steps: [
      ['What stands out?', 'what-moves 1*', '', 'outliers-shape-and-conclusions A,B', 'It’s a long way off. Is it a mistake?'],
      ['If this one moves, what else moves?', 'what-moves 2* 3*', '', 'outliers-shape-and-conclusions C,D', 'The mean goes up. The median stays.'],
      ['Which one would you tell someone?', 'what-moves 4*', 'analysing-data/what-moves', 'outliers-shape-and-conclusions E', 'The median. One value pulls the mean.'] ] },
    { t: 'What can we conclude?', ids: ['analyse'], steps: [
      ['What shape is it?', 'what-can-we-conclude 1*', '', 'outliers-shape-and-conclusions F', 'The tail goes off to the right.'],
      ['Which group did better?', 'what-can-we-conclude 2*', '', 'outliers-shape-and-conclusions G', 'Better typically, but more spread out.'],
      ['Can 10 people speak for 120?', 'what-can-we-conclude 3* 4', 'analysing-data/what-can-we-conclude', 'outliers-shape-and-conclusions H,I,J', 'Another ten gives another mean.'] ] } ],
  why: 'Each measure is met as an action before it is a calculation: level, line up, stack. Building data to fit the clues comes next, because it can’t be done by rote. Then moving one value shows why there is more than one measure.',
  move: 'The first three steps can come in any order, though the mean needs the most time. Step 8 can go with graphs in the topic before. Sampling (step 10) can wait for a class survey.',
  short: 'Do steps 1, 2, 3, 6, 7, 9 and 10, and only the tabs in bold.',
  hand: 'Give five students towers of cubes and level them without counting. Then line up by height: who is the median? What happens when somebody much taller joins?',
  levels: '**Support**: five or seven values, with the cubes or dots on show. **Stretch**: change the mean but not the median, in one move.',
  words: 'Say which one you mean: **the mean**, not “the average”. Compare **centre, then spread, then shape**, and finish with “so…”' },
];
