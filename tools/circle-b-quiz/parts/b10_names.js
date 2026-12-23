/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the reasons, and what each
   level says in the level chooser
   ===================================================================== */
/* the answers, by kind of question */
const CAT_NAMES = {
  "ta-how":"What is a tangent?", "ta-eq":"The two tangents from a point", "ta-rad":"A tangent and its radius", "ta-kite":"Two tangents and two radii", "ta-pab":"The triangle made by two tangents", "ta-bis":"The line from the centre", "ta-len":"Lengths of tangents (Pythagoras’ theorem)", "ta-tri":"A triangle round a circle",
  "ta-com":"Circles that cross", "ta-tou":"Circles that touch", "ta-belt":"A tangent to two circles", "ta-alg":"Tangents, written with x", "ta-true":"Tangents: always, sometimes or never?", "ta-mis":"Tangents: spot the mistake",
  "sg-seg":"Which is the alternate segment?", "sg-which":"Which angle is equal?", "sg-can":"Can we use the alternate segment here?", "sg-one":"Angle in the alternate segment, one step", "sg-two":"A tangent and a triangle", "sg-ob":"The obtuse angle and its segment", "sg-cen":"The alternate segment and the centre",
  "sg-chain":"The alternate segment, several steps", "sg-alg":"The alternate segment, written with x", "sg-true":"Alternate segment: always, sometimes or never?", "sg-mis":"Alternate segment: spot the mistake",
  "pr-eq":"Which equation? Which length?", "pr-can":"Can we use the equation here?", "pr-ch":"Chords that cross", "pr-half":"A chord cut in half", "pr-sec":"Two secants", "pr-tan":"A tangent and a secant", "pr-rad":"Find the radius from a product", "pr-two":"Two products", "pr-alg":"Products with x (linear)", "pr-quad":"Products with x (quadratic)", "pr-true":"Products: always, sometimes or never?", "pr-mis":"Products: spot the mistake"
};
/* the equations and the reasons, by theorem */
const RCAT_NAMES = {
  "cr-eq":"Choose the equation", "cr-tan":"Reason: tangent ⊥ radius", "cr-teq":"Reason: two tangents from a point", "cr-alt":"Reason: angle in the alternate segment", "cr-two":"Reason: circles that cross or touch", "cr-chp":"Reason: intersecting chords", "cr-sec":"Reason: secants from an external point", "cr-tanp":"Reason: tangent and secant",
  "cr-perp":"Reason: perpendicular from the centre to a chord", "cr-cc":"Reason: angle at the centre is twice", "cr-semi":"Reason: angle in a semicircle", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-gen":"Reason: triangles, quadrilaterals and parallel lines", "cr-draw":"Choose the line to draw in"
};
const DESC = {
  tan:{ sweet:`One circle: what a tangent is, a tangent and its radius, and the two tangents from a point. One or two steps, with a reason from two choices. The model beside.`,
    mild:`Still one circle, turned round: the triangle and the quadrilateral that two tangents make, a triangle round a circle, spot the mistake. A reason from three choices. The model beside.`,
    medium:`Two circles as well: circles that cross and circles that touch. Lengths with Pythagoras’ theorem, linear equations. A reason from four choices. The model on request.`,
    spicy:`A tangent to two circles, a circle inside a triangle, three circles that touch, lengths written with x. Choose the line to draw in. The steps come only after you check.` },
  seg:{ sweet:`Which is the alternate segment? Click it. Which angle is equal? Then one step at a time, with a reason from two choices. The model beside.`,
    mild:`Turned diagrams, triangles with a tangent, the angle at the centre as well, spot the mistake. A reason from three choices. The model beside.`,
    medium:`The obtuse angle, a diameter, a parallel chord, a cyclic quadrilateral, linear equations. A reason from four choices. The model on request.`,
    spicy:`Several theorems in one question, a chord to draw in, angles written with x. The steps come only after you check.` },
  prod:{ sweet:`Chords that cross, two secants, a tangent and a secant. Choose the equation from three, and its reason from two. Then solve it. The model beside.`,
    mild:`The part inside the circle, a chord cut in half, spot the mistake. Choose the equation from four, and its reason from three. The model beside.`,
    medium:`Write the equation yourself. Find a radius, two products in one question, linear equations. A reason from four choices. The model on request.`,
    spicy:`Quadratic equations, square roots, two circles, two products in one question. The steps come only after you check.` },
  mix:{ sweet:`Tangents, the alternate segment and products of lengths in turn, one or two steps, with a reason from two choices. The models beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The models beside.`,
    medium:`All three, with two circles, the obtuse angle and the radius, and a reason from four choices. The models on request.`, spicy:`The hardest of all three, with quadratic equations. The steps come only after you check.` }
};
const SUB = { tan:"Ten questions on tangents to one circle and to two.", seg:"Ten questions on the angle between a tangent and a chord.", prod:"Ten questions on the lengths made by chords, secants and tangents.", mix:"Ten questions: tangents, the alternate segment, and products of lengths." };
/* a note under the level chooser’s first line */
const SUBX = scope => scope === "prod" || scope === "mix" ? " At Sweet and Mild you also <b>choose the equation</b> before you type a length, and that is marked by itself." : "";
