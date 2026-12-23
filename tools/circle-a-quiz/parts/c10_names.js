/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the reasons, and what each
   level says in the level chooser
   ===================================================================== */
/* the answers, by kind of question */
const CAT_NAMES = {
  "ch-part":"Name the part of a circle", "ch-half":"Half a chord", "ch-equal":"Equal chords", "ch-pyth":"Chord, radius and distance (Pythagoras’ theorem)", "ch-chain":"Equal chords, several steps",
  "ch-tan":"A tangent and its radius", "ch-ctx":"Circles in context", "ch-cen":"Find the centre", "ch-true":"Chords: always, sometimes or never?", "ch-mis":"Chords: spot the mistake",
  "ar-arc":"Which arc does the angle stand on?", "ar-cc":"Angle at the centre and at the circumference", "ar-ref":"The reflex angle at the centre", "ar-same":"Angles on the same arc", "ar-semi":"Angle in a semicircle",
  "ar-chain":"Angles on an arc, several steps", "ar-alg":"Angles on an arc, written with x", "ar-true":"Angles: always, sometimes or never?", "ar-mis":"Angles: spot the mistake",
  "cy-is":"Is it a cyclic quadrilateral?", "cy-opp":"Opposite angles of a cyclic quadrilateral", "cy-ext":"Exterior angle of a cyclic quadrilateral", "cy-cen":"A cyclic quadrilateral and the centre", "cy-test":"Are the four points on a circle?",
  "cy-chain":"Cyclic quadrilaterals, several steps", "cy-alg":"Cyclic quadrilaterals, written with x", "cy-true":"Cyclic: always, sometimes or never?", "cy-mis":"Cyclic: spot the mistake"
};
/* the reasons, by theorem */
const RCAT_NAMES = {
  "cr-perp":"Reason: perpendicular from the centre to a chord", "cr-equal":"Reason: equal chords", "cr-tan":"Reason: tangent ⊥ radius", "cr-cc":"Reason: angle at the centre is twice", "cr-same":"Reason: angles standing on the same arc",
  "cr-semi":"Reason: angle in a semicircle", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-cyce":"Reason: exterior angle, cyclic quadrilateral", "cr-gen":"Reason: triangles, turns and parallel lines", "cr-draw":"Choose the line to draw in"
};
const DESC = {
  chord:{ sweet:`Name the parts of a circle, halve a chord, equal chords, a tangent and its radius. One step each, and a reason from two choices. The model beside.`,
    mild:`Turned diagrams, a chord with Pythagoras’ theorem, two steps, find the centre, spot the mistake. A reason from three choices. The model beside.`,
    medium:`Isosceles triangles on equal chords, a polygon in a circle, water in a pipe, tangents, several steps. A reason from four choices. The model on request.`,
    spicy:`An arch, two parallel chords (two answers), a tangent and a chord, lengths that aren’t whole. Choose the line to draw in. The steps come only after you check.` },
  arc:{ sweet:`Which arc does the angle stand on? Click it. Then the angle at the centre, the same arc and the semicircle, one step each, with a reason from two choices. The model beside.`,
    mild:`Turned diagrams, crossed chords, a diameter, two radii, spot the mistake. One, two or three steps with a reason for each, from three choices. The model beside.`,
    medium:`The reflex angle, the centre outside the angle, a radius drawn in, several steps with a reason for each, from four choices. The model on request.`,
    spicy:`Angles written with x, parallel chords, a radius to draw in, working backwards, several theorems. The steps come only after you check.` },
  cyc:{ sweet:`Is it a cyclic quadrilateral? Opposite angles and the exterior angle, one or two steps, with a reason from two choices. The model beside.`,
    mild:`The centre as well, the exterior angle both ways, are the four points on a circle?, spot the mistake. A reason from three choices. The model beside.`,
    medium:`A diameter or equal sides in the quadrilateral, several steps, angles written with x. A reason from four choices. The model on request.`,
    spicy:`Angles written with x, three steps with different theorems, always, sometimes or never, mistakes that hide. The steps come only after you check.` },
  mix:{ sweet:`Chords, angles on an arc and cyclic quadrilaterals in turn, one or two steps, with a reason from two choices. The models beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The models beside.`,
    medium:`All three, with the diagrams that are easy to misread, and a reason from four choices. The models on request.`, spicy:`The hardest of all three. The steps come only after you check.` }
};
const SUB = { chord:"Ten questions on chords, the centre, and the tangent at a point.", arc:"Ten questions on angles at the centre and at the circumference.", cyc:"Ten questions on cyclic quadrilaterals.", mix:"Ten questions: chords, angles on an arc, and cyclic quadrilaterals." };
/* a note under the level chooser’s first line */
const SUBX = scope => scope === "chord" ? "" : " “Angles standing on the same arc” is sometimes called “angles in the same segment”.";
