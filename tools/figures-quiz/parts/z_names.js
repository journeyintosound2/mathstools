/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "tr-label":"Naming sides and angles", "tr-marks":"Reading the marks", "tr-sides":"Triangles by their sides", "tr-angles":"Triangles by their angles", "tr-both":"Both names of a triangle", "tr-mark":"Putting marks on a triangle", "tr-must":"What must be true, and what only looks it", "tr-poss":"Can there be one?", "tr-make":"Making a triangle to fit", "tr-always":"Triangles: always, sometimes, never", "tr-ctx":"Triangles around us", "tr-mis":"Explaining mistakes with triangles",
  "qu-names":"Naming a quadrilateral in order", "qu-convex":"Convex and non‑convex", "qu-marks":"A name from the marks", "qu-facts":"Properties of the special quadrilaterals", "qu-mark":"Putting marks on a quadrilateral", "qu-clues":"Which names still fit?", "qu-more":"More than one name", "qu-diag":"What the diagonals tell you", "qu-make":"Making a quadrilateral to fit", "qu-always":"Quadrilaterals: always, sometimes, never", "qu-ctx":"Quadrilaterals around us", "qu-count":"How many quadrilaterals?", "qu-mis":"Explaining mistakes with quadrilaterals",
  "fd-tri":"The three angles of a triangle", "fd-iso":"Isosceles and equilateral triangles", "fd-ext":"The exterior angle", "fd-quad":"The four angles of a quadrilateral", "fd-spec":"Angles in special quadrilaterals", "fd-side":"Sides and diagonals", "fd-two":"Two lines of reasons", "fd-three":"Three lines of reasons", "fd-can":"Could these be its angles?", "fd-enough":"Is there enough to work it out?", "fd-keep":"What must stay true?", "fd-proof":"Proving it", "fd-flaw":"Which line goes wrong?", "fd-ways":"Another way", "fd-always":"Angles: always, sometimes, never", "fd-alg":"x in the angles", "fd-mis":"Explaining mistakes with angles",
  "mx-perim":"Sides and perimeter", "mx-plane":"Shapes on the number plane", "mx-ratio":"Angles in a ratio", "mx-mean":"Angles and averages", "mx-chance":"Shapes and chance"
};
const SUB = {
  tr:"Ten questions on triangles: their marks, their names, and what must be true.",
  qu:"Ten questions on quadrilaterals: their properties, and why one shape can have more than one name.",
  fd:"Ten questions on finding angles and sides. A question is right when the size <b>and</b> the reason are right.",
  mix:"Ten questions from the whole topic. When a reason is asked for, it counts as well."
};
const DESC = {
  tr:{ sweet:"Read the marks, and click on the figure. One name at a time.", mild:"Triangles that are turned round, and both of their names.", medium:"Say why first. Can there be one? What must be true?", spicy:"Make one to fit, find every place, and always, sometimes or never." },
  qu:{ sweet:"Upright shapes. One property at a time.", mild:"Turned round. Clues, marks, and a list to check.", medium:"Which names still fit? What do the diagonals tell you?", spicy:"One more clue, an example that proves someone wrong, and ones to make." },
  fd:{ sweet:"One fact, and its reason in full.", mild:"Turned round. Is there enough to work it out?", medium:"Two or three lines, each with its reason.", spicy:"x in the angles, the line that goes wrong, and what makes a proof." },
  mix:{ sweet:"Pictures and marks from the whole topic.", mild:"Turned round, with a reason to choose.", medium:"Two lines of reasons, clues, ratios and coordinates.", spicy:"Prove it, make it, or explain it." }
};
