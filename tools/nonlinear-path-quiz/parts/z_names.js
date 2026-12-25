/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "sk-story":"The most you can make", "sk-two":"Two lines, multiplied", "sk-zero":"Where it crosses the x-axis", "sk-glance":"What you can see straight away", "sk-axis":"The axis of symmetry", "sk-vert":"Find the vertex", "sk-read":"Read the vertex form", "sk-forms":"What each form shows", "sk-count":"How many x-intercepts, and why", "sk-sketch":"Sketch the parabola", "sk-graph":"Which graph is it?", "sk-eq":"The equation of a parabola", "sk-use":"Parabolas in a story", "sk-mis":"Spot the mistake (parabolas)",
  "cc-far":"The same distance away", "cc-test":"Is the point on the circle?", "cc-read":"Centre and radius", "cc-eq":"The equation of a circle", "cc-draw":"Put the circle in place", "cc-sq":"Complete the square, twice", "cc-is":"Is it a circle?", "cc-why":"Where the equation comes from", "pw-draw":"Draw a power by hand", "pw-ends":"Odd or even powers", "pw-move":"A power that has moved", "cv-kind":"What sort of graph?", "cv-which":"Which equation could it be?", "cv-feat":"Features, from the equation", "cc-mis":"Spot the mistake (circles and powers)",
  "mt-count":"How many times do they meet?", "mt-read":"Where they meet, from the graph", "mt-solve":"Where they meet, with algebra", "mt-story":"Crossing a circle, in a story", "mt-line":"Which line misses, touches or cuts?", "mt-check":"Do they meet there?", "mt-other":"The other meeting point", "mt-touch":"A line that only just touches", "mt-put":"The equation they make together", "mt-mis":"Spot the mistake (meetings)",
  "ex-vals":"Values of an exponential", "ex-feat":"Where it crosses, and its asymptote", "ex-way":"Up or down?", "ex-draw":"Draw the exponential", "ex-eq":"The equation of an exponential", "ex-back":"A negative index", "ex-x":"Does it reach the x-axis?", "ex-story":"Exponentials in a story", "hy-vals":"Values of a hyperbola", "hy-cmp":"Compare two hyperbolas", "hy-where":"Which corners is it in?", "hy-asym":"The asymptotes of a hyperbola", "hy-draw":"Draw the hyperbola", "hy-int":"Where it crosses an axis", "hy-eq":"The equation of a hyperbola", "hy-story":"Hyperbolas in a story", "eh-graph":"Which graph is it? (exponentials, hyperbolas)", "eh-move":"Which way has it moved?", "eh-sort":"Compare the two kinds", "eh-mis":"Spot the mistake (exponentials, hyperbolas)",
  "mx-point":"One point, many curves", "mx-move":"A curve that has moved", "mx-vert":"A circle centred on a vertex", "mx-tri":"A triangle in a parabola", "mx-tan":"Lines that touch a circle", "mx-who":"Who am I?", "mx-pair":"Two curves on one grid"
};
const DESC = {
  sk:{ sweet:"A roll of fence, then two lines multiplied. Place the points and see the curve go through them. The teaching tool’s board is beside some questions.",
    mild:"Negative numbers, curves that open downwards, and an equation with no brackets.",
    medium:"A number in front of x², and how many x-intercepts there are. The steps on request.",
    spicy:"Exact answers with a √, curves that never meet the axis, and working backwards. The steps come only after you check." },
  cc:{ sweet:"Every place 5 km from a tower, then its equation. Odd and even powers, drawn from three points. The teaching tool’s board is beside some questions.",
    mild:"Centres with negative numbers, one or two squares to complete, and powers that are stretched or turned over.",
    medium:"Circles that are multiplied out, circles that aren’t circles, and what a graph is like before you draw it. The steps on request.",
    spicy:"Exact radii, fractions, diameters, and the equations that are easy to mix up. The steps come only after you check." },
  mt:{ sweet:"How many times do they meet? Then read where, and see the same answer in the algebra. The teaching tool’s board is beside some questions.",
    mild:"Say how many first, then solve. Parabolas, and circles centred at the origin.",
    medium:"Sketch it yourself, say how many, then solve. Hyperbolas as well, and lines that only just touch. The steps on request.",
    spicy:"Any circle, any gradient, and finding the line that touches. The steps come only after you check." },
  eh:{ sweet:"Values first, then asymptotes: the lines a curve gets close to and never reaches. Drag the graph into place. The teaching tool’s board is beside some questions.",
    mild:"Negative numbers, curves that have moved up, down, left or right, and tea that cools.",
    medium:"A negative index, the equation from the graph, and what the two kinds share. The steps on request.",
    spicy:"Work backwards in a story, exponentials that reach the axis and ones that can’t. The steps come only after you check." },
  mix:{ sweet:"Questions on parabolas, circles, exponentials and lines that meet curves, and two that mix them.",
    mild:"Any order, negative numbers, and curves that have moved.",
    medium:"Choose the idea yourself: a circle on a vertex, a triangle in a parabola. The steps on request.",
    spicy:"Two ideas at once, exact answers, and curves known only from their clues." }
};
const SUB = { sk:"Ten questions about parabolas: find the points that matter, and sketch the curve through them.", cc:"Ten questions about circles, powers and telling graphs apart.", mt:"Ten questions about a line and a curve: how many times do they meet, and where?", eh:"Ten questions about two kinds of curve that have asymptotes: lines they get closer and closer to, and never reach.", mix:"Ten questions from the whole of non-linear relationships." };
