export default [
{ code: 'MA5-DAT-C-01', slug: 'data-analysis-a', name: 'data analysis A', lessons: '10 to 12', after: ['MA4-DAT-C-02'], next: ['MA5-DAT-C-02', 'MA5-DAT-P-01'],
  idea: 'What is typical, and how spread out is it? Quartiles go with the median, and the standard deviation goes with the mean. A fair comparison needs one of each.',
  groups: [
    { t: 'The middle half', ids: ['quartiles-iqr'], steps: [
      ['Where does the middle half start and end?', 'quartiles-box-plots 1* 2', '', 'quartiles-box-plots A,B,F', 'Halve it, then halve each half.'],
      ['Which part has the most people in it?', 'quartiles-box-plots 1*', '', 'quartiles-box-plots C,D,E', 'They all have a quarter.'],
      ['One value is huge. What changes?', 'quartiles-box-plots 3* 4', 'data-analysis/quartiles-box-plots', 'quartiles-box-plots G,H', 'The range does. The IQR hardly moves.'] ] },
    { t: 'How far from the mean?', ids: ['standard-deviation'], steps: [
      ['Where would it balance?', 'standard-deviation 1*', '', 'standard-deviation A', 'The two sides pull the same.'],
      ['How far away are they, typically?', 'standard-deviation 2* 4', '', 'standard-deviation B,C,D', 'About 4 away from the mean.'],
      ['Who is more consistent?', 'standard-deviation 3*', 'data-analysis/standard-deviation', 'standard-deviation E,F,G', 'Smaller σ, so closer to their mean.'] ] },
    { t: 'Which is better?', ids: ['box-plots', 'standard-deviation'], steps: [
      ['Which bus would you catch?', 'comparing-datasets 1*', '', 'comparing-datasets A,B,C,D', 'Usually faster, but you can’t rely on it.'],
      ['Which pair of numbers is fairer here?', 'comparing-datasets 2*', '', 'comparing-datasets E,F', 'The median and the IQR: it’s skewed.'],
      ['Can we really say that?', 'comparing-datasets 3*', 'data-analysis/comparing-datasets', 'comparing-datasets G,H', 'Can’t tell. It only shows five numbers.'] ] } ],
  why: 'NESA lists standard deviation first. Quartiles open here because they carry on from the median, by halving again, and the box plot gives spread a picture. A typical distance from the mean is the harder idea, and it is easier to want once there is something to compare.',
  move: 'Standard deviation (steps 4 to 6) can go first, straight after the mean. Step 7 can come right after step 3, using medians and IQRs only. Leave how σ is worked out until its meaning is clear.',
  short: 'Do steps 1, 2, 3, 5, 6, 7 and 9, and only the tabs in bold.',
  hand: 'Line the class up by hand span. Find the median person, then the middle of each half. Hold a rope round the middle half: that is the box.',
  levels: '**Support**: 7 or 11 values, with the dots showing behind the box. **Stretch**: two datasets with the same box plot that look nothing alike.',
  words: 'Say “**a quarter of them**” for each section, whatever its length. Say “**typically**” and “**more consistent**”, and finish with “so…”' },

{ code: 'MA5-DAT-C-02', slug: 'data-analysis-b', name: 'data analysis B', lessons: '8 to 10', after: ['MA5-DAT-C-01', 'MA5-LIN-C-02'], next: ['MA5-DAT-P-01'],
  idea: 'Every dot is one thing with two numbers. Look at the whole cloud first, then draw the line, then ask how far you can trust it.',
  groups: [
    { t: 'Two numbers about one thing', ids: ['describe-bivariate'], steps: [
      ['One variable, or two?', 'two-variables 1*', 'variables-and-cause', 'two-variables A,B,C', 'Hot days cause both of them.'] ] },
    { t: 'Plot it, then look at the cloud', ids: ['scatter-plots', 'interpret-bivariate'], steps: [
      ['What is one dot?', 'two-variables 2*', '', 'two-variables D,E', 'One car: 5 years old, $14 000.'],
      ['Do they go together? How closely?', 'two-variables 4*', '', 'two-variables H,I,J', 'As one goes up, the other goes down.'],
      ['Where would you put the line?', 'two-variables 3*', 'data-analysis/scatter-plots', 'two-variables F,G', 'Through the middle of the cloud.'] ] },
    { t: 'How far can you trust it?', ids: ['interpret-bivariate'], steps: [
      ['What would you predict? How sure are you?', 'two-variables 5*', 'describe-and-predict', 'two-variables K,L', 'Past the last dot, I’m not sure.'],
      ['What do our own data say?', 'two-variables 2 4 5', 'data-b-mixed', 'two-variables M,O', 'It’s not strong, but it’s there.'] ] } ],
  why: 'The tool draws the line of best fit before it describes the cloud. Here the describing comes first: whether the dots go together, and how closely, decides whether a line is worth drawing. Cause is raised in the first lesson and again with every prediction.',
  move: 'Steps 3 and 4 can swap back. Step 6 can open the topic instead: collect the data first, and let the class ask what to do with it. The equation of the line can wait, or be left out.',
  short: 'Do steps 1 to 5, and only the tabs in bold.',
  hand: 'Measure arm span and hand span, put both on one sticky note, and build the scatter plot on the wall. No names. What does your own dot say?',
  levels: '**Support**: axes drawn, and two or three dots to plot. **Stretch**: find two variables that go together where neither one causes the other.',
  words: 'Say “**as one goes up, the other tends to go up**”. Say **association**, and keep _cause_ for when there is a reason to believe it.' },

{ code: 'MA5-DAT-P-01', slug: 'data-analysis-c', name: 'data analysis C', lessons: '9 to 12', after: ['MA5-DAT-C-01', 'MA5-DAT-C-02'], next: [],
  idea: 'Before you believe a number, ask who was asked, how they were chosen and what the question was. Then ask the same things about your own.',
  groups: [
    { t: 'Who did they ask, and how?', ids: ['plan-inquiry', 'media-reports'], steps: [
      ['Ask everybody, or only some?', 'samples-and-surveys 1*', '', 'samples-and-surveys A,B,E', 'You’d crash every car to test them all.'],
      ['Who gets left out?', 'samples-and-surveys 2*', '', 'samples-and-surveys C,D', 'Everyone who isn’t at the pool.'],
      ['Is 40 people enough?', 'samples-and-surveys 3*', 'samples-and-sampling', 'samples-and-surveys F', 'Bigger samples jump around less.'],
      ['What does that question want you to say?', 'samples-and-surveys 4*', '', 'samples-and-surveys G,H', 'It tells you the answer it wants.'] ] },
    { t: 'What did the report leave out?', ids: ['media-reports'], steps: [
      ['What doesn’t the report tell you?', 'samples-and-surveys 5*', 'surveys-and-reports', 'samples-and-surveys I,J,K', 'Who paid for it, and how many people.'] ] },
    { t: 'Now ask a question of your own', ids: ['plan-inquiry'], steps: [
      ['What do we want to find out?', '@[Statistical Inquiry Planner](/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-planner.html)', '', 'samples-and-surveys M', 'Which variable is that, exactly?'],
      ['What do our data say?', 'quartiles-box-plots 1; comparing-datasets 1; two-variables 2', 'data-c-mixed', '', 'It’s only about people like us.'] ] } ],
  why: 'NESA lists planning an inquiry first. Here students judge other people’s surveys first, in one made-up town where the truth is known, so each way of going wrong can be seen. Then they plan their own, with those mistakes in mind.',
  move: 'Step 5 also works as an opening, with a report from this week. Step 6 can start early and run alongside. Swap the tools in step 7 for the ones that suit your question.',
  short: 'Do steps 1, 2, 3, 5 and 6, and only the tabs in bold.',
  hand: 'Put 200 counters in a bag, some of them red. Take 10, guess, and put them back. Then take 40. The inquiry has its own five-lesson [plan](/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-lesson-plan.html).',
  levels: '**Support**: a question with one variable, and a sample of the class. **Stretch**: write a leading question and a fair one, and predict what each will find.',
  words: 'Say **population** and **sample** every time. Ask “**who isn’t in it?**” Say “our sample suggests”, not “this proves”.' },
];
