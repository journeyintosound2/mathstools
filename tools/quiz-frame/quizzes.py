# The quizzes on the shared frame. shells.py reads this file.
quiz('integer-addition', 'online-quizzes/stage-4/number/integer-addition.html', 'integer-addition-quiz',
     'Adding and Subtracting Integers',
     'Ten questions on adding and subtracting integers, Sweet to Extra Hot. A move that crosses zero goes to zero first, then the rest; on Sweet and Mild the number line beside each question is a model.',
     [('/interactive-tools/stage-4/number/integer-addition/', 'Teaching Tool', 'Integer Add/Subtract — Explore'),
      ('/worksheet-creators/stage-4/number/integer-addition.html', 'Worksheet Creator', 'Adding and Subtracting Integers'),
      ('/online-quizzes/stage-4/number/integer-combined-signs.html', 'Combined Signs Quiz', '5 − (−3) on the number line')],
     board='A number line for this question')

quiz('integer-combined-signs', 'online-quizzes/stage-4/number/integer-combined-signs.html', 'integer-combined-signs-quiz',
     'Combined Signs',
     'Ten questions like 5 − (−3), Sweet to Extra Hot. Face, then walk: the sign in the middle sets which way you face, the sign of the number sets whether you walk forwards or backwards.',
     [('/interactive-tools/stage-4/number/integer-combined-signs/', 'Teaching Tool', 'Integer Add/Subtract — Vectors'),
      ('/interactive-tools/stage-4/number/integer-combined-signs/lesson-plan.html', 'Lesson Plan', 'ELPSA sequence for the vectors tool'),
      ('/online-quizzes/stage-4/number/integer-addition.html', 'Adding and Subtracting Integers Quiz', 'Moves on the number line')],
     board='The walker for this question')

quiz('negatives-on-the-number-line', 'online-quizzes/stage-4/number/negatives-on-the-number-line.html', 'negatives-on-the-number-line-quiz',
     'Number Line — Missing Value',
     'Ten questions on integers on a number line, Sweet to Extra Hot: find one jump, count to the box, place a number between the marks, compare and order.',
     [('/interactive-tools/stage-4/number/negatives-on-the-number-line/', 'Teaching Tool', 'Number Line — Missing Value'),
      ('/worksheet-creators/stage-4/number/negatives-on-the-number-line.html', 'Worksheet Creator', 'Number Line — Missing Value'),
      ('/online-quizzes/stage-4/number/integer-addition.html', 'Adding and Subtracting Integers Quiz', 'Moves on the number line')],
     board='The number line for this question')

quiz('factor-circles', 'online-quizzes/stage-4/number/factor-circles.html', 'factor-circles-quiz',
     'Products and Factors',
     'Ten questions on factors, factor pairs, primes and products of primes, Sweet to Spicy, with factor circles, arrays and factor trees as models.',
     [('/interactive-tools/stage-4/number/factor-circles/', 'Teaching Tool', 'Factor Circles'),
      ('/interactive-tools/stage-4/number/factor-circles/lesson-plan.html', 'Lesson Plan', 'ELPSA sequence for factor circles'),
      ('/worksheet-creators/stage-4/number/factor-circles.html', 'Worksheet Creator', 'Products and Factors')],
     board='The model for this question')

quiz('fraction-to-percentage', 'online-quizzes/stage-4/number/fraction-to-percentage.html', 'fraction-to-percentage-quiz',
     'Fraction to Percentage',
     'Ten fractions to write as percentages, Sweet to Spicy. Estimate on a double number line first, then split the whole and name one part.',
     [('/interactive-tools/stage-4/number/fraction-to-percentage/', 'Teaching Tool', 'Fraction to Percentage'),
      ('/worksheet-creators/stage-4/number/fraction-to-percentage.html', 'Worksheet Creator', 'Fraction to Percentage')],
     board='The double number line for this question')

quiz('adding-subtracting-fractions', 'online-quizzes/stage-4/number/adding-subtracting-fractions.html', 'adding-subtracting-fractions-quiz',
     'Adding and Subtracting Fractions',
     'Ten questions on adding and subtracting fractions, Sweet to Extra Hot, in English, Arabic or Farsi. Estimate first, then the bars rename the pieces into a common unit.',
     [('/interactive-tools/stage-4/number/adding-fractions/', 'Teaching Tool', 'Adding and Subtracting Fractions'),
      ('/worksheet-creators/stage-4/number/adding-subtracting-fractions.html', 'Worksheet Creator', 'Adding and Subtracting Fractions')],
     board='The bars for this question')

quiz('substitution', 'online-quizzes/stage-4/algebra/substitution.html', 'substitution-quiz',
     'Substitution in Algebra',
     'Ten questions on substitution, Sweet to Extra Hot, in English, Farsi or Arabic. A function machine and the written working show each step; the answer stays hidden until you have answered.',
     [('/interactive-tools/stage-4/algebra/substitution/', 'Teaching Tool', 'What Comes Out? Substitution in Algebra'),
      ('/interactive-tools/stage-4/algebra/substitution/lesson-plan.html', 'Lesson Plan', 'Function machines to substitution'),
      ('/worksheet-creators/stage-4/algebra/substitution.html', 'Worksheet Creator', 'Substitution in Algebra')],
     board='The function machine for this question', css=True)

quiz('reading-a-protractor', 'online-quizzes/stage-4/measurement-space/reading-a-protractor.html', 'reading-a-protractor-quiz',
     'Reading a Protractor',
     'Ten angles to measure with a protractor you drag and turn, Sweet to Spicy, with angle types and reflex angles.',
     [('/interactive-tools/stage-4/measurement-space/reading-a-protractor/', 'Teaching Tool', 'What’s the Difference? Measuring Angles with a Protractor'),
      ('/online-quizzes/stage-4/measurement-space/angle-relationships.html', 'Angle Relationships Quiz', 'Angles at a point, parallel lines')],
     board='The protractor and the angle', css=True)

quiz('decimal-zoom', 'online-quizzes/stage-4/number/decimal-zoom.html', 'decimal-zoom-quiz',
     'Rounding Decimals',
     'Ten decimals to round, Sweet to Spicy, on a number line that zooms in one place at a time, with halfway marked.',
     [('/online-quizzes/stage-3/number/whole-number-zoom.html', 'Rounding Whole Numbers Quiz', 'The same zoom on whole numbers'),
      ('/interactive-tools/stage-4/number/fraction-bar-number-line/', 'Fraction Bar + Number Line', 'Fractions, decimals and the number line')],
     board='The zoom number line', pre=['/online-quizzes/shared/zoom-rounding.js'])

quiz('whole-number-zoom', 'online-quizzes/stage-3/number/whole-number-zoom.html', 'whole-number-zoom-quiz',
     'Rounding Whole Numbers',
     'Ten whole numbers to round, Sweet to Spicy, on a number line that zooms in one place at a time, with halfway marked.',
     [('/online-quizzes/stage-4/number/decimal-zoom.html', 'Rounding Decimals Quiz', 'The same zoom on decimals'),
      ('/interactive-tools/stage-3/number/multiply-divide-by-ten/', 'Multiply and Divide by 10', 'Every digit moves; the point stays')],
     board='The zoom number line', pre=['/online-quizzes/shared/zoom-rounding.js'])

quiz('fractions-number-line', 'online-quizzes/stage-4/number/fraction-thinking-quest.html', 'fractions-number-line-quiz',
     'Fractions on the Number Line',
     'Ten questions on fractions as numbers, Sweet to Spicy: place a fraction, name a point, equivalent fractions, a fraction in between, comparing and ordering, fractions as division and decimals that stop or recur. English, Arabic and Farsi.',
     [('/interactive-tools/stage-4/number/fraction-bar-number-line/', 'Teaching Tool', 'Fraction Bar + Number Line'),
      ('/online-quizzes/stage-4/number/fraction-to-percentage.html', 'Fraction to Percentage Quiz', 'On a double number line'),
      ('/online-quizzes/stage-4/number/adding-subtracting-fractions.html', 'Adding and Subtracting Fractions Quiz', 'Rename the pieces, then count')],
     board='The number line for this question', css=True)
