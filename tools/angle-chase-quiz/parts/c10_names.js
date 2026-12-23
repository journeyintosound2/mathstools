/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the reasons, and what each
   level says in the level chooser
   ===================================================================== */
/* the answers, by kind of question */
const CAT_NAMES = {
  "an-find":"Find the angle from its name", "an-name":"Name the angle", "an-one":"Is one letter enough?", "an-marks":"Read the marks", "an-make":"What do the angles make?", "an-miss":"Angles at a point: find x", "an-two":"Two equal angles at a point",
  "an-comp":"Complement and supplement", "an-sort":"Complementary, supplementary or neither?", "an-vert":"Which angle is vertically opposite?", "an-cross":"Lines that cross", "an-bent":"Is it a straight line?", "an-ctx":"Angles in context", "an-mis":"Spot the mistake (angles at a point)",
  "al-name":"Name the pair", "al-tap":"Find the partner of an angle", "al-corr":"Corresponding angles", "al-alt":"Alternate angles", "al-coint":"Co-interior angles", "al-no":"Can x be found?", "al-all":"Several angles from one", "al-par":"Are the lines parallel?", "al-make":"Make the lines parallel", "al-which":"Which two lines are parallel?", "al-count":"How many are the same?", "al-sort":"Equal, or add to 180°?", "al-mis":"Spot the mistake (parallel lines)",
  "ao-two":"Two steps, a reason for each", "ao-three":"Three steps, a reason for each", "ao-reas":"Choose the reason for each line", "ao-flaw":"Which line has the mistake?", "ao-eqn":"Angles written with x"
};
/* the reasons */
const RCAT_NAMES = {
  "ag-eq":"The equation", "ag-vert":"Reason: vertically opposite angles", "ag-line":"Reason: angles on a straight line", "ag-right":"Reason: angles in a right angle", "ag-point":"Reason: angles at a point",
  "ag-alt":"Reason: alternate angles", "ag-corr":"Reason: corresponding angles", "ag-coint":"Reason: co-interior angles", "ag-oth":"Reason: adjacent, complementary and supplementary angles"
};
const DESC = {
  na:{ sweet:`Find an angle from its name, choose a name, and find one missing angle at a time. A reason from two choices. The model beside.`,
    mild:`Write the name with three letters, lines that cross, complements and supplements. A reason from three choices. The model beside.`,
    medium:`Two equal angles, three angles where lines cross, lines that only look straight, angles in context. A reason from four choices. The model on request.`,
    spicy:`More turned figures, contexts to sketch yourself, and mistakes that hide. The steps come only after you check.` },
  pl:{ sweet:`Name the pairs of angles, find the partner of an angle, and find x. A reason from two choices. The model beside.`,
    mild:`Find x if you can: sometimes nothing says that the lines are parallel. Two angles from one. A reason from three choices. The model beside.`,
    medium:`Turned figures, three angles from one, make the lines parallel, which two lines are parallel. A reason from four choices. The model on request.`,
    spicy:`The same ideas in the figures that are easiest to misread. The steps come only after you check.` },
  rs:{ sweet:`Two steps, with a reason for each from two choices. Choose the reasons for someone’s working. The model beside.`,
    mild:`Two or three steps, two transversals, a trapezium, and the line with the mistake. A reason from three choices. The model beside.`,
    medium:`Three steps, a bend between parallel lines, three parallel lines. A reason from four choices. The model on request.`,
    spicy:`Angles written with ${LT("x")}: the equation and its reason, then ${LT("x")}, then the angle. And the longest chains. The steps come only after you check.` },
  mix:{ sweet:`Names, angles at a point, parallel lines and two-step reasoning. A reason from two choices. The model beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The model beside.`,
    medium:`All of it, with three steps and lines that aren’t marked parallel. A reason from four choices. The model on request.`, spicy:`The hardest of all three, with angles written with ${LT("x")}. The steps come only after you check.` }
};
const SUB = { na:"Ten questions on naming angles, angles at a point and lines that cross.", pl:"Ten questions on corresponding, alternate and co-interior angles.", rs:"Ten questions where one angle leads to the next.", mix:"Ten questions: angles at a point, parallel lines, and reasoning." };
