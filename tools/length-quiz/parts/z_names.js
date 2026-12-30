/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says. These are saved with a
   student's result, so an id never changes.
   ===================================================================== */
const CAT_NAMES = {
  "cm-need":"Which lengths do you need?", "cm-per":"Perimeter of a shape", "cm-back":"From a perimeter to a side", "cm-cut":"Perimeter when a piece is cut out", "cm-what":"What a cut does to perimeter and area", "cm-nib":"Take away a square", "cm-rect":"Make a rectangle", "cm-two":"Two methods", "cm-sum":"Which sum?", "cm-rule":"Which rule?", "cm-wire":"The same wire, bent again", "cm-cost":"Edging and its cost", "cm-asn":"Always, sometimes or never? Perimeter", "cm-mis":"Explaining mistakes with perimeter",
  "cp-tap":"Parts of a circle", "cp-name":"Naming parts of a circle", "cp-rad":"Radius and diameter", "cp-up":"Round or up?", "cp-btw":"Between 3 and 4 diameters", "cp-scale":"Circles that grow", "cp-circ":"Circumference", "cp-back":"From round to across", "cp-tab":"A circle measured badly", "cp-turn":"Turns of a wheel", "cp-more":"A little more rope", "cp-rule":"Which ones give the circumference?", "cp-two":"Two circles or one?", "cp-asn":"Always, sometimes or never? Circles", "cp-mis":"Explaining mistakes with circles",
  "ae-frac":"What fraction of the way round?", "ae-arc":"Length of an arc", "ae-ang":"From an arc to its angle", "ae-gate":"The same angle, further out", "ae-what":"What is the edge made of?", "ae-tap":"Which lines are on the edge?", "ae-edge":"Perimeter of a sector", "ae-join":"Perimeter of joined shapes", "ae-cut":"Stuck on or cut out", "ae-track":"Running tracks", "ae-twice":"Twice the angle", "ae-sum":"Which sum? Arcs", "ae-back":"Wire made into a sector", "ae-asn":"Always, sometimes or never? Arcs", "ae-mis":"Explaining mistakes with arcs and edges",
  "mx-ord":"Put perimeters in order", "mx-kind":"Which length do you need?", "mx-same":"The same perimeter?", "mx-rule":"Match the rule", "mx-cost":"Problems with a fence", "mx-ex":"Exact, or about?"
};
const SUB = {
  cm:"Ten questions on perimeter. Which lengths do you need, and what does a cut do to the edge?",
  cp:"Ten questions on circles. How many times its width is it round?",
  ae:"Ten questions on arcs, sectors and joined shapes. What is on the edge?",
  mix:"Ten questions from the whole topic: perimeters, circles, arcs and joined shapes."
};
const DESC = {
  cm:{ sweet:"Tap the sides you need. Cut a corner off, and see what the edge does.", mild:"Staircases, two methods, and wire bent into new shapes.", medium:"Notches, heights that aren’t on the edge, and rules with letters.", spicy:"Work back to a depth, and say what is always true." },
  cp:{ sweet:"Name the parts. Round a circle is 3 and a bit times across it.", mild:"Circumference to 1 decimal place, wheels, and a table with a mistake in it.", medium:"Exact answers with π left in, and going back from round to across.", spicy:"Circles that touch, wheels on wheels, and one more metre of rope." },
  ae:{ sweet:"Fractions of the way round, and what an ant walks along.", mild:"Arcs in terms of π, windows, and running tracks.", medium:"Exact and about. Twice the angle isn’t twice the edge.", spicy:"Find the angle, cut a curve out, and give lane 2 a fair start." },
  mix:{ sweet:"Whole numbers, and things to tap.", mild:"Choose the way in, to 1 decimal place.", medium:"Exact lengths, and choosing which length matters.", spicy:"Several steps, and nothing says which rule." }
};
