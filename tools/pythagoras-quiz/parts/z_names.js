/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says. A kind that was in the
   quizzes before keeps its id (py-…), so that results go on together.
   ===================================================================== */
const CAT_NAMES = {
  "sa-area":"How big is the square?", "sa-cut":"A tilted square: the box and its corners", "sa-side":"From an area to a side", "sa-root":"What a square root is", "sa-exact":"A side, exactly and as a decimal", "sa-bet":"Between two whole numbers", "sa-line":"Roots on a number line and in order", "sa-make":"Making a square on dot paper", "sa-dbl":"Sides and areas that grow", "sa-pat":"Across, up and area", "sa-next":"From one square to the next", "sa-mis":"Explaining mistakes with squares",
  "py-hyp":"Which side is the hypotenuse?", "py-long":"The longest side", "py-sq":"The squares on the sides", "py-fit":"Do the two smaller squares fill the biggest?", "py-puz":"Cut and move: why it is true", "py-frame":"Four triangles in a frame", "py-words":"The theorem in words", "py-rule":"The theorem in symbols", "py-asn":"Always, sometimes or never?", "py-two":"Two triangles that share a side", "py-tmis":"Explaining mistakes with the theorem",
  "py-farea":"The missing square", "py-fhyp":"Find the hypotenuse", "py-fshort":"Find a shorter side", "py-exact":"Exact answers (square roots)", "py-btw":"Between which whole numbers?", "py-dec":"As a decimal", "py-which":"Which equation finds the side?", "py-sense":"Does the answer make sense?", "py-story":"Find a side in a story", "py-more":"Two steps to a side", "py-fwork":"Which line goes wrong?", "py-fmis":"Explaining mistakes with a missing side",
  "py-ctest":"Is there a right angle?", "py-ckind":"Wider, narrower, or a right angle?", "py-clong":"Which square goes on its own?", "py-triad":"Pythagorean triads", "py-tcomp":"Complete a triad", "py-big":"Triads made bigger", "py-conv":"The theorem or its converse?", "py-cwork":"Which line goes wrong?", "py-cctx":"Is it a right angle? In a story", "py-cmis":"Explaining mistakes with the converse",
  "py-way":"Join, take away, or test?", "py-prob":"Problems: draw it first"
};
const SUB = {
  sa:"Ten questions on squares. How big is it? How long is its side?",
  th:"Ten questions on the three squares of a right-angled triangle.",
  fs:"Ten questions on finding a side. Find the missing square first.",
  ra:"Ten questions on testing a corner with three squares.",
  mix:"Ten questions from the whole topic: squares, the theorem, a missing side, and a corner to test."
};
const DESC = {
  sa:{ sweet:"Count the square centimetres. Go back from the area to the side.", mild:"Tilted squares, and sides that aren’t whole numbers.", medium:"Exact lengths and decimals. Across, up and area.", spicy:"Work backwards, and say what is always true." },
  th:{ sweet:"Find the longest side. Move the pieces of two squares.", mild:"Turned triangles, a missing square, and other letters.", medium:"Sides named by their corners, and the reason it works.", spicy:"Rearrange it, and use it twice." },
  fs:{ sweet:"Join two squares, or take one away. Whole answers.", mild:"Exact answers with a root sign, and about how long.", medium:"Equations, decimals and stories. A calculator is there.", spicy:"Two steps, roots for sides, and longer stories." },
  ra:{ sweet:"Too small, too big, or just right?", mild:"Triads, and triads made bigger.", medium:"Set out a test, and find the line that goes wrong.", spicy:"Measured sides, and why the converse needs its own reason." },
  mix:{ sweet:"Squares you can count, and whole answers.", mild:"Turned triangles and square roots.", medium:"Choose the way in. Stories and decimals.", spicy:"Several steps, and nothing says which theorem." }
};
