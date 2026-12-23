/* =====================================================================
   THIS FAMILY'S WORDS
   ===================================================================== */
const CAT_NAMES = {
  "wt-ang":"One step: angles in circles", "wt-tan":"One step: tangents", "wt-len":"One step: lengths, and two circles", "wt-none":"No theorem fits: we can’t tell", "wt-two":"Two steps", "wt-three":"Three steps or more", "wt-draw":"A line to draw in first",
  "pf-draw":"What to draw in", "pf-next":"Which line comes next?", "pf-gap":"Fill the gaps in a proof", "pf-write":"Write the whole proof", "pf-flaw":"Spot the flaw", "pf-use":"May a proof use this theorem?"
};
const RCAT_NAMES = {
  "cr-perp":"Reason: perpendicular from the centre, midpoint of a chord", "cr-equal":"Reason: equal chords", "cr-cc":"Reason: angle at the centre is twice", "cr-semi":"Reason: angle in a semicircle", "cr-same":"Reason: angles standing on the same arc", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-cyce":"Reason: exterior angle, cyclic quadrilateral",
  "cr-tan":"Reason: tangent ⊥ radius", "cr-teq":"Reason: two tangents from a point", "cr-alt":"Reason: angle in the alternate segment", "cr-two":"Reason: circles that cross or touch", "cr-chp":"Reason: intersecting chords", "cr-sec":"Reason: secants from an external point", "cr-tanp":"Reason: tangent and secant",
  "cr-none":"No theorem fits", "cr-giv":"Reason: given, or common to both", "cr-rad":"Reason: equal radii", "cr-con":"Reason: congruent or similar triangles (SSS, SAS, AAS, RHS, AAA)", "cr-mat":"Reason: matching sides and angles", "cr-gen":"Reason: triangles, lines and Pythagoras’ theorem", "cr-draw":"Choose the line to draw in", "cr-flaw":"What is wrong with the line"
};
const DESC = {
  wt:{ sweet:`One step, in the usual position. Choose the theorem from three, or “none of these”, then find the angle or the length. The model beside.`,
    mild:`Turned figures, four theorems to choose from, and three questions with two steps. The model beside.`,
    medium:`Two or three steps from different theorems, with a reason for each from one list. The model on request.`,
    spicy:`Three steps or more, two circles, and a line to draw in first. The steps come only after you check.` },
  pf:{ sweet:`What should we draw in? Which line comes next? Then a proof with a few gaps to fill. The model beside.`,
    mild:`More gaps, longer proofs, tangents and two circles. The model beside.`,
    medium:`Write the proof: choose every line and its reason. Some lines aren’t true. Find the flaw in someone’s proof. The model on request.`,
    spicy:`Longer proofs and problems, what to draw in first, and arguments that go round in a circle. The steps come only after you check.` }
};
const SUB = { wt:"Ten questions, with all the circle theorems mixed. Choose the <b>theorem</b> as well as the <b>answer</b>: the two are marked separately, so you get two scores.", pf:"Ten questions on proving things about circles. The <b>lines</b> and the <b>reasons</b> are marked separately, so you get two scores." };
const SUBX = () => "";
