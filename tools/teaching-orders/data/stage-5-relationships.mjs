export default [
{ code: 'MA5-LIN-C-01', slug: 'linear-relationships-a', name: 'linear relationships A', lessons: '10 to 12', after: ['MA4-LIN-C-01', 'MA4-PYT-C-01'], next: ['MA5-LIN-C-02', 'MA5-TRG-C-01'],
  idea: 'Two points make one right-angled triangle. How steep, how far and halfway all come from it. Then a line is a start and a step.',
  groups: [
    { t: 'One triangle, three questions', ids: ['midpoint-gradient', 'distance'], steps: [
      ['How far up for every 1 across?', 'one-triangle-three-questions 1*', '', 'intervals-on-the-plane A,B,C,H', 'Up 3 for 2 across, so 1½ for 1.'],
      ['Where is halfway?', 'one-triangle-three-questions 2*', '', 'intervals-on-the-plane D,G', 'Half the run, and half the rise.'],
      ['How far is it, straight there?', 'one-triangle-three-questions 3*', 'intervals-on-the-plane', 'intervals-on-the-plane E,F,I,J', 'Two squares make the big one.'] ] },
    { t: 'A start and a step', ids: ['graph-equations'], steps: [
      ['Where are all the 10s?', 'start-and-step 1*', '', 'algebra/linear-relationships C', 'They line up: x + y = 10.'],
      ['What does every step do?', 'start-and-step 2* 3*', '', 'algebra/linear-relationships D,E', 'It starts at 5 and goes up 2.'],
      ['Can you see the equation in the graph?', 'start-and-step 4*; grapher', 'linear-relationships/start-and-step', 'algebra/linear-relationships F,G', 'It crosses at 3 and goes up 2.'],
      ['How many pairs fit this equation?', 'two-lines-one-point 1* 2', 'two-lines-one-point/graphically', 'algebra/two-lines-one-point A,B', 'A whole line of them.'] ] },
    { t: 'Flat, straight up, never meeting', ids: ['parallel-horizontal-vertical'], steps: [
      ['What if only the height matters?', 'start-and-step 1*', '', 'algebra/linear-relationships C', 'y is always 4, so the line is flat.'],
      ['What is the same about these lines?', 'start-and-step 5*', 'parallel-and-perpendicular', 'algebra/linear-relationships H,N', 'Same step, so the gap never changes.'] ] } ],
  why: 'Gradient comes first as “for every 1 across”, because the step of a line is the same number. Distance is Pythagoras’ theorem on the same triangle. “Where are all the 10s?” then gives a line a meaning: every point that fits the rule.',
  move: 'Step 3 can sit with Pythagoras. Steps 4 to 6 can come before steps 2 and 3 if your class is keen on graphs. Step 9 needs step 1. Perpendicular lines belong to the next outcome, but the same tab has them.',
  short: 'Do steps 1, 2, 3, 4, 5, 6 and 9, and only the tabs in bold. Do step 8 with step 4.',
  hand: 'Measure [a real slope](/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html?types=L) with a tape: a ramp, a stair rail, a path. How far up for every metre along? Which is steepest?',
  levels: '**Support**: whole numbers in the first quadrant, with the triangle drawn. **Stretch**: one end and the middle are given: where is the other end?',
  words: 'Say “**across, then up or down**” and “**for every 1 across**” before _rise_, _run_ and _gradient_. Say **interval** for a piece and **line** for all of it.' },

{ code: 'MA5-LIN-C-02', slug: 'linear-relationships-b', name: 'linear relationships B', lessons: '7 to 9', after: ['MA5-LIN-C-01'], next: ['MA5-NLI-C-01', 'MA5-LIN-P-01'],
  idea: 'In y = mx + c, c is where it starts and m is what happens for every 1 across. Every story, table and graph of a line has both.',
  groups: [
    { t: 'A start, and something for every 1', ids: ['gradient-intercept'], steps: [
      ['What happens for every 1?', 'walk-the-graph 5*', 'linear-relationships/reading-graphs', 'algebra/linear-relationships C', '$28 for every hour.'],
      ['Where does it start?', 'start-and-step 3*', '', 'algebra/linear-relationships D,E', '$4 before you’ve gone anywhere.'],
      ['What could this graph be about?', 'same-graph-different-story?kind=start 1*', '', 'algebra/linear-relationships L,M', 'A plant: 5 cm now, 2 cm a week.'],
      ['Can you read it? Can you draw it?', 'start-and-step 4*; grapher', 'linear-relationships/start-and-step', 'algebra/linear-relationships F,G', 'Start at −1, then up 3 for each 1.'] ] },
    { t: 'The same step, or a quarter turn', ids: ['parallel-perpendicular'], steps: [
      ['How do you know they’ll never meet?', 'start-and-step 5*', '', 'algebra/linear-relationships H', 'Same m, different start.'],
      ['What does a quarter turn do?', 'start-and-step 5*', 'parallel-and-perpendicular', 'algebra/linear-relationships I,J', 'They swap, and one changes sign.'],
      ['Which line goes through here?', 'start-and-step 5', 'linear-relationships/mixed', 'algebra/linear-relationships K,N', 'We know m, so find c.'] ] } ],
  why: 'The rate comes with its units before it is called m, so “the gradient is 28” means $28 for every hour. One graph with several stories then shows that m and c belong to all of them. Turning the triangle gives perpendicular gradients without a rule to memorise.',
  move: 'Step 3 is a good first lesson for a class that finds graphs dry. Steps 5 to 7 can wait until Linear relationships C for students who are going on. Step 6 has to come before step 7.',
  short: 'Do steps 1, 2, 4, 5 and 6, and only the tabs in bold.',
  hand: 'Light a candle, or watch a tap drip into a measuring cylinder. Record it every minute, plot it, and ask what the start and the step mean.',
  levels: '**Support**: a start of 0 first, then a small one. **Stretch**: write a story that breaks after a while. When does the line stop being true?',
  words: 'Say **the start** and **the step**, then _y-intercept_ and _gradient_. Give the units each time: dollars **for every** hour.' },

{ code: 'MA5-LIN-P-01', slug: 'linear-relationships-c', name: 'linear relationships C', lessons: '14 to 16', after: ['MA5-LIN-C-02', 'MA5-ALG-C-01'], next: ['MA5-NLI-P-01', 'MA5-FNC-P-01'],
  idea: 'Choose any point on the line and nothing changes. Any two points give the gradient, any one of them gives the equation, and any form shows you something the others don’t.',
  groups: [
    { t: 'The triangle, with letters', ids: ['midpoint-gradient-formulas', 'distance-formula'], steps: [
      ['Does it matter which point is first?', 'one-triangle-three-questions 4*', 'formulas-on-the-plane', 'intervals-on-the-plane?levels=spicy D,E,G,K', 'No. Both differences change sign.'] ] },
    { t: 'Any point, any form', ids: ['forms-of-a-line'], steps: [
      ['We don’t know the start. Can we still do it?', 'any-point-any-form 1* 2*', '', 'equations-of-lines A,B,C', 'It works from this point too.'],
      ['Which form shows you that?', 'any-point-any-form 3* 4*', '', 'equations-of-lines E,F,G', 'Cover x, and there’s the y-intercept.'],
      ['Parallel, perpendicular or neither?', 'any-point-any-form 5*', 'any-form', 'equations-of-lines H,I,J', 'Get both gradients first.'] ] },
    { t: 'Is it really?', ids: ['coordinate-problems'], steps: [
      ['It looks like a rectangle. Is it?', 'is-it-really 1* 2*', '', 'shapes-on-the-plane C,D,E,G', 'These two sides aren’t perpendicular.'],
      ['Where could the other corner be?', 'is-it-really 3* 4 5', 'shapes-and-proofs', 'shapes-on-the-plane F,H,I,J', 'There are three places.'] ] },
    { t: 'Moves, and what they leave alone', ids: ['transformations', 'symmetry'], steps: [
      ['Where does every point land?', 'slide-flip-turn 1* 2* 3*', '', 'moves-and-symmetry A,B,C,D', 'Swap them, and one changes sign.'],
      ['Which move was it?', 'slide-flip-turn 4*', '', 'moves-and-symmetry E,F,G', 'One point isn’t enough to tell.'],
      ['Which moves change nothing?', 'slide-flip-turn 5* 6', 'linear-path/moves-and-symmetry', 'moves-and-symmetry H,I,J,K', 'A quarter turn, and it looks the same.'] ] } ],
  why: 'The formulas come first, read straight off a triangle the class already knows. Finding a line from any point follows, and proofs then use all of it. Symmetry is last, because it is a move that changes nothing, so the moves have to come before it.',
  move: 'Steps 7 to 9 stand alone and need no algebra, so they can open the topic. NESA lists symmetry before the moves. Step 6 can be cut short: three corners of a parallelogram are enough.',
  short: 'Do steps 1, 2, 3, 4, 5, 7 and 9, and only the tabs in bold.',
  hand: 'Slide, flip and turn a flag on [tracing paper](/interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html) before step 7. For step 5, hand out a quadrilateral that is nearly a rectangle and ask for a vote.',
  levels: '**Support**: a sketch every time, before any formula. **Stretch**: the fewest checks that prove it is a rhombus, or two moves that make one.',
  words: 'Say “**from any point on the line**”. Ask “**is that enough?**” of every proof. Name a turn in full: the centre, the angle and the direction.' },

{ code: 'MA5-NLI-C-01', slug: 'non-linear-relationships-a', name: 'non-linear relationships A', lessons: '6 to 8', after: ['MA5-LIN-C-02', 'MA5-IND-C-01'], next: ['MA5-NLI-C-02'],
  idea: 'Ask what stays the same from one step to the next. The step? It’s a line. The change in the step? A parabola. The multiplier? An exponential.',
  groups: [
    { t: 'What stays the same?', ids: ['connections'], steps: [
      ['1, 3, 5, 7: how many tiles next?', 'growing-steps 1*', '', 'parabolas-and-exponentials A,B', 'Each border is 2 more than the last.'],
      ['A square goes from 0 to x. What does its area draw?', 'growing-steps 2*', '', 'parabolas-and-exponentials M', 'The side draws a V. The area draws a curve.'],
      ['Which offer would you take?', 'add-or-multiply 1* 3', '', 'which-relationship A,B,H', 'Slow at first, then it takes off.'],
      ['What happens before 0?', 'add-or-multiply 4*', '', 'parabolas-and-exponentials H,I', 'Halve it each time. It never gets to 0.'],
      ['Three towns. What is each one doing?', 'outbreak 1* 2*', 'non-linear-relationships/which-relationship', 'which-relationship C,D,G', 'That one doubles every day.'],
      ['Same story. Will the graphs match?', 'same-graph-different-story 2*; grapher', '', 'which-relationship E,F', 'The length is a line. The area curves.'],
      ['Where does the graph show the answers?', 'where-the-two-sides-meet 4', '', 'algebra/where-the-two-sides-meet G', 'It meets y = 4 twice, so two answers.'] ] } ],
  why: 'Both curves are built from things a class can count, before either has an equation. The square grows by adding more each time, and on both sides of 0 its area draws the whole parabola. The doubling multiplies. Outbreak then puts all three side by side, and “what stays the same?” picks the equation.',
  move: 'Steps 3 and 4 can come before steps 1 and 2. Outbreak also makes a strong first lesson: vote, watch, and come back to it. Step 7 can wait for quadratic equations. The [Parabolas quiz](/online-quizzes/stage-5/algebra/non-linear-relationships/parabolas.html?level=sweet) starts with steps 1 and 2; its later questions belong to non-linear relationships B.',
  short: 'Do steps 1, 2, 3, 4 and 5, and only the tabs in bold.',
  hand: 'Before step 2, draw squares on a number line from 0 to 1, 2 and 3, and to −1, −2 and −3. Put a dot above each one, as high as its area. For step 3, put 1, 2, 4, 8… grains of rice on the squares of a chessboard. Where do you stop? Before step 5, play the [outbreak on paper](/worksheet-creators/stage-5/algebra/which-relationship.html?types=L), with dice and in pairs.',
  levels: '**Support**: meet the square on a number line first, in [Two Ways Back](/interactive-tools/stage-4/algebra/two-ways-back/). Build with tiles or bars, and record every step. **Stretch**: give two numbers, 2 then 6, and make a linear, a quadratic and an exponential pattern from them.',
  words: 'Ask “**what stays the same?**” every time: the step, the change in the step, or the multiplier. Curving upwards isn’t enough to call it exponential.' },

{ code: 'MA5-NLI-C-02', slug: 'non-linear-relationships-b', name: 'non-linear relationships B', lessons: '9 to 11', after: ['MA5-NLI-C-01'], next: ['MA5-NLI-P-01', 'MA5-RAT-P-02'],
  idea: 'One number makes the curve taller, and another lifts it. Know y = x² and y = 2ˣ well, and the others are those two, changed.',
  groups: [
    { t: 'Parabolas', ids: ['quadratic'], steps: [
      ['What does the 2 do in y = 2x²?', 'growing-steps 3*', '', 'parabolas-and-exponentials C', 'It’s two squares, so every height doubles.'],
      ['What does + 4 do?', 'growing-steps 4*', 'non-linear-relationships/parabolas', 'parabolas-and-exponentials D,E,F', 'It all goes up 4, the vertex too.'],
      ['Why does 10 km/h matter so much?', 'growing-steps 5*', '', 'parabolas-and-exponentials G', 'Twice as fast, 4 times as far to brake.'] ] },
    { t: 'Exponentials', ids: ['exponential'], steps: [
      ['What do 2ˣ and 3ˣ have in common?', 'add-or-multiply 4*', '', 'parabolas-and-exponentials I,J', 'They both go through (0, 1).'],
      ['How long does it take to double?', 'add-or-multiply 3*', 'non-linear-relationships/exponential-graphs', 'parabolas-and-exponentials K', 'The same time, wherever you start.'],
      ['Can the doses keep up?', 'outbreak 3* 4* 5', 'outbreak-missions', 'which-relationship K,M', 'A line can’t keep up with doubling.'] ] },
    { t: 'Which one is it?', ids: ['distinguish'], steps: [
      ['Line, parabola or exponential?', 'add-or-multiply 2*; same-graph-different-story 3*', 'non-linear-relationships/which-relationship', 'which-relationship E,F,G', 'The steps change by 2 each time.'],
      ['Where else have you seen it?', 'same-graph-different-story 1 5; grapher', 'non-linear-relationships/mixed', 'which-relationship D,J,N', 'It’s compound interest again.'] ] } ],
  why: 'Each family is learnt well before the two are compared. A stretch comes before a lift, because the stretch is read 1 across from the vertex and a lift moves the vertex. Sorting comes last, and every answer needs its reason, not only a name.',
  move: 'Steps 4 to 6 can come before steps 1 to 3. Step 3 stands alone and works well for road safety. Step 7 is worth a second visit after compound interest.',
  short: 'Do steps 1, 2, 4, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Fold y = x² along its axis, on [paper](/worksheet-creators/stage-5/algebra/parabolas-and-exponentials.html?types=M). Then hang a chain and shine a torch at a wall: which curves could be parabolas? Test one before you say so.',
  levels: '**Support**: one change at a time, from a table. **Stretch**: a list that looks exponential for three terms, but isn’t. What do you need to be sure?',
  words: 'Say “**every height, times 2**” and “**every point, up 4**”. Say **multiplies by** for an exponential, not “goes up a lot”.' },

{ code: 'MA5-NLI-P-01', slug: 'non-linear-relationships-c', name: 'non-linear relationships C', lessons: '14 to 18', after: ['MA5-NLI-C-02', 'MA5-EQU-P-02'], next: ['MA5-FNC-P-01', 'MA5-POL-P-01'],
  idea: 'An equation is a test, and its graph is every point that passes. Read what the equation tells you, and you can sketch the graph before you work anything out.',
  groups: [
    { t: 'Parabolas from their equations', ids: ['parabolas'], steps: [
      ['How wide for the most room?', 'read-it-sketch-it 1* 2*', '', 'parabolas-from-equations A,B,C', 'Halfway between the two zeros.'],
      ['What can you see without working?', 'read-it-sketch-it 3* 4*', 'sketch-a-parabola', 'parabolas-from-equations D,E,F,G', 'This form shows me the vertex.'],
      ['Which form is the useful one?', 'read-it-sketch-it 5', '', 'parabolas-from-equations H,I,K', 'The factors: we want where it lands.'] ] },
    { t: 'Move it', ids: ['exponentials', 'hyperbolas'], steps: [
      ['Up 2, or 3 across?', 'move-the-graph?level=med 1* 2*', 'functions/moving-graphs', 'moving-graphs-and-regions A,B,D', 'x − 3 looks back, so it moves right.'],
      ['Which lines does it never touch?', 'move-the-graph?level=med 3 5*; grapher', 'non-linear-path/exponentials-and-hyperbolas', 'exponentials-and-hyperbolas A,B,C,D,E,F,H', 'You can’t divide by 0, so x isn’t 2.'] ] },
    { t: 'The same distance away', ids: ['circles'], steps: [
      ['Which places are exactly 5 km away?', 'does-it-fit 1* 2*', '', 'circles-and-other-curves A,B,C,D,E', 'x² + y² is 25 for all of them.'] ] },
    { t: 'Odd, even, and which is which', ids: ['polynomial-curves', 'distinguish'], steps: [
      ['Odd power or even power?', 'does-it-fit 3*', '', 'circles-and-other-curves F,G', 'Even, so both ends go up.'],
      ['Which equation fits this point?', 'does-it-fit 4*', 'non-linear-path/circles-and-other-curves', 'circles-and-other-curves H,I', 'Put it in, and see if it’s true.'],
      ['Where do they meet?', 'does-it-fit 5*', 'lines-meet-curves', 'circles-and-other-curves J,K', 'Both have to be true there.'] ] } ],
  why: 'Parabolas come first: three forms of one equation each show something different, and every later curve is read the same way. Moves are learnt once, then used on exponentials and hyperbolas. Circles need the distance idea, so they stand apart.',
  move: 'Circles (step 6) can come any time after Pythagoras. Step 7 goes well with polynomials. Steps 4 and 5 can be shared with Functions and other graphs, which uses the same tool.',
  short: 'Do steps 1, 2, 4, 5, 6, 8 and 9, and only the tabs in bold.',
  hand: 'Loop 20 m of string round four people and make the rectangle with the most room. Then all stand 3 m from one person. What shape?',
  levels: '**Support**: test points and plot them before sketching. **Stretch**: two different equations for the same graph, or one parabola with no x-intercepts.',
  words: 'Ask “**does this point fit?**” Say “**it gets closer and never arrives**” for an asymptote. Say what moved, how far and which way.' },

{ code: 'MA5-RAT-P-01', slug: 'variation-and-rates-of-change-a', name: 'variation and rates of change A', lessons: '7 to 9', after: ['MA4-RAT-C-01', 'MA5-LIN-C-02'], next: ['MA5-RAT-P-02'],
  idea: 'Double one amount and watch the other. If it doubles, they divide to the same number: direct. If it halves, they multiply to the same number: inverse.',
  groups: [
    { t: 'Double one. What does the other do?', ids: ['variation-problems'], steps: [
      ['Twice as many people. How much each?', 'same-graph-different-story 4*', '', 'direct-and-inverse-variation A,B', 'Half as much. It’s 24 every time.'],
      ['Is everything that goes down inverse?', 'same-graph-different-story 4*', 'direct-inverse-or-neither', 'direct-and-inverse-variation C,D', 'No, the products aren’t the same.'] ] },
    { t: 'What does the graph look like?', ids: ['variation-graphs'], steps: [
      ['One fact. Can you draw the whole graph?', 'one-line-two-units 1* 2*', '', 'direct-and-inverse-variation I,J', '0 miles is 0 km, so join them.'],
      ['Does it have to start at 0?', 'one-line-two-units 4* 3', 'conversion-graphs', 'direct-and-inverse-variation F,G', '0 °C isn’t 0 °F, so it’s not direct.'] ] },
    { t: 'One fact is enough', ids: ['solve-variation'], steps: [
      ['What is k in this story?', 'same-graph-different-story 4*; grapher', 'find-k-then-use-it', 'direct-and-inverse-variation E,H', 'It’s the cost of 1 kg.'],
      ['Which way round is the graph?', 'one-line-two-units 5', '', 'direct-and-inverse-variation K,M', 'Swap the axes, and k turns over.'] ] } ],
  why: 'Problems come before graphs and equations, so k is met as something in a story: the price of one, or the total being shared. “Neither” arrives early, because most students decide that anything going down must be inverse.',
  move: 'Steps 3 and 4 can go first, or go with units in Science. Step 6 can be left out. Keep step 2 before step 5, or k will be found for things that aren’t in variation at all.',
  short: 'Do steps 1, 2, 3 and 5, and only the tabs in bold.',
  hand: 'Cut 24 squares and make every rectangle you can. Plot width against length, and join the corners. Then hand out story cards to sort: direct, inverse or neither.',
  levels: '**Support**: a table, and “double it” every time. **Stretch**: “twice as many painters, half the time”: when does that stop being true?',
  words: 'Say “**they divide to the same number**” or “**they multiply to the same number**” before _varies directly_ and _varies inversely_.' },

{ code: 'MA5-RAT-P-02', slug: 'variation-and-rates-of-change-b', name: 'variation and rates of change B', lessons: '7 to 9', after: ['MA5-RAT-P-01', 'MA5-NLI-C-02'], next: [],
  idea: 'Two questions name any change. Is it going up or down? And are the steps getting bigger, getting smaller or staying the same?',
  groups: [
    { t: 'The same every time', ids: ['constant-rate'], steps: [
      ['How much does it change each time?', 'how-is-it-changing 1*', '', 'rates-of-change A,B', '4 degrees every minute, all the way.'] ] },
    { t: 'Bigger steps, or smaller ones', ids: ['variable-rates'], steps: [
      ['Which glass makes this graph?', 'walk-the-graph 4*', '', 'rates-of-change I', 'It’s narrow there, so it rises faster.'],
      ['Are the steps getting smaller?', 'how-is-it-changing 2*', '', 'rates-of-change C,D,E', 'It’s falling, but more and more slowly.'],
      ['When were they going fastest?', 'how-is-it-changing 3*', 'rates-of-change/how-is-it-changing', 'rates-of-change F', 'Where it’s steepest, not highest.'],
      ['Does 10 more always save the same?', 'how-is-it-changing 4', '', 'rates-of-change J,K', 'It saves less each time.'] ] },
    { t: 'Draw it from the words', ids: ['construct-graphs'], steps: [
      ['Can you draw it from the words?', 'how-is-it-changing 5*', 'draw-the-change', 'rates-of-change G,H,L', 'Quickly at first, so start it steep.'] ] } ],
  why: 'A straight line comes first, as the change that stays the same. Water in a glass then gives a reason for a curve, because you can see why the narrow part rises faster. Only after that are the four kinds of change named, and drawn from words.',
  move: 'Step 2 is the best place to start if your class has met constant rates recently. Step 5 can be left out. Steps 3 and 4 can swap.',
  short: 'Do steps 1, 2, 3, 4 and 6, and only the tabs in bold.',
  hand: 'Pour 50 mL at a time into different containers and plot the height, with the [lesson plan](/interactive-tools/stage-5/algebra/how-is-it-changing/lesson-plan.html). Swap graphs with another group: whose container is it?',
  levels: '**Support**: lay the steps in a row and compare them. **Stretch**: draw a graph that is falling at an increasing rate, and tell its story.',
  words: 'Say “**going down, and the steps are getting smaller**” before “decreasing at a decreasing rate”. Steep means fast, not high.' },
];
