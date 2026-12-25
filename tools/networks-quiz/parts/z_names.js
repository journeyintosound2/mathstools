/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "nw-what":"What it stands for", "nw-count":"Count vertices and edges", "nw-deg":"The degree of a vertex", "nw-tap":"Find vertices by degree", "nw-sum":"Degrees and the number of edges", "nw-can":"Could there be one? (degrees)", "nw-list":"From a list to a picture", "nw-same":"Are they the same network?", "nw-match":"Match two drawings", "nw-make":"Draw a network", "nw-cut":"Who is cut off?", "nw-map":"From a map to a network", "nw-tab":"From a table to a network", "nw-all":"Everyone with everyone", "nw-word":"Vertex, edge or degree?", "nw-mis":"Spot the mistake (networks)",
  "tb-con":"Is it connected?", "tb-cut":"The edge that breaks it", "tb-join":"Join the pieces", "tb-seq":"Follow a walk", "tb-three":"Three questions about a walk", "tb-name":"Name the walk", "tb-make":"Make a walk", "tb-odd":"Find the odd vertices", "tb-can":"Can every edge be used once?", "tb-start":"Where to start", "tb-trace":"Trace every edge once", "tb-deg":"From the degrees alone", "tb-fix":"One new edge", "tb-kon":"The bridges of Königsberg", "tb-ctx":"Trails around us", "tb-least":"The fewest streets to do twice", "tb-true":"Always true?", "tb-mis":"Spot the mistake (trails)",
  "pl-cross":"Count the crossings", "pl-is":"Is it planar?", "pl-unt":"Untangle it", "pl-one":"Untangle it in one move", "pl-pick":"The same graph, untangled", "pl-never":"Never planar", "pl-face":"Count the faces", "pl-tab":"Vertices, edges and faces", "pl-eul":"Use Euler’s formula", "pl-add":"One new edge: what changes?", "pl-could":"Could there be one? (faces)", "pl-build":"Draw one to fit", "pl-deg":"From degrees to faces", "pl-sol":"Solids as graphs", "pl-two":"In two pieces", "pl-ctx":"Regions around us", "pl-alg":"Euler’s formula with algebra", "pl-proof":"Finish the proof", "pl-mis":"Spot the mistake (planar graphs)",
  "mx-prob":"Networks and chance", "mx-mean":"Networks and averages", "mx-prism":"Networks and solids", "mx-eq":"Networks and equations", "mx-rate":"Networks and rates", "mx-subj":"Change the subject"
};
const DESC = {
  nw:{ sweet:"Count vertices and edges, find a degree, and draw a network from a list. Click on the network itself.",
    mild:"Maps, double edges, a story to draw, and who is cut off when one place closes.",
    medium:"Loops, a missing degree, and which vertex is which in another drawing. The steps on request.",
    spicy:"Make one to fit, and two networks with the same degrees that may not be the same. The steps come only after you check." },
  tb:{ sweet:"Walk along the edges, trace a shape without lifting your pen, and find the odd vertices.",
    mild:"Name the walks, and say whether every edge can be used once.",
    medium:"Say so before you trace it, from a picture or from the degrees alone. The steps on request.",
    spicy:"A trail that isn’t a path, one new edge, and a street sweeper that has to come home. The steps come only after you check." },
  pl:{ sweet:"Drag the vertices until nothing crosses, count the faces, and see that v − e + f is 2.",
    mild:"More to untangle, loose ends, and find the missing number.",
    medium:"One move only, faces from the degrees, and graphs that can never be drawn. The steps on request.",
    spicy:"Finish the proof about the three houses, and draw one to fit. The steps come only after you check." },
  mix:{ sweet:"All three papers, with chance and averages joined in.",
    mild:"The same mix, with more to name and more to untangle.",
    medium:"All three papers, with equations, rates and solids. The steps on request.",
    spicy:"The hardest of each. The steps come only after you check." }
};
const SUB = { nw:"Ten questions on networks: vertices, edges and degree. Only the joins matter.", tb:"Ten questions on walks, trails and circuits, and the bridges of Königsberg.", pl:"Ten questions on planar graphs, their faces and Euler’s formula.", mix:"Ten questions from all three papers, and some from earlier topics." };
