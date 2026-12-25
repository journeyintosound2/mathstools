  /* ================= relate/kinds.js: the five kinds of relationship, and where each one turns up (shared by the Linear and Non-linear series) =================
     After util.js, bits.js and grow.js. A kind is named by what stays the same: y ÷ x, the step, the change in the step, the multiplier, or the product.
       KINDS  id, name, same (what stays the same), test (how to check), c and b its colours, f the shape of its small graph · kindBy(id)
       DECK   story cards from other subjects (one for each kind in each subject) · MINE the same relationships in the tools on this site (tool: where)
              { k kind, sub subject or strand, t name, say the story, x, y { n the quantity, $ money, s the unit after a number }, xs, ys the first numbers, eq the equation as HTML, w what stays the same in this story's words }
       kMini(id) the small graph of a kind · numsMini(card) the card's own numbers as a graph · whatSame(xs, ys) → the kind of a list of numbers, or null · proofH(card, kind) the check for a kind, worked with the card's numbers
     Made-up numbers are made up. Facts used: the air is on average about 6.5 °C colder for each km up (Penn State METEO 3), here about 6; an octave doubles the number of vibrations (A is 110, 220, 440, 880 a second);
     the half-life of iodine-131 is about 8 days (ANSTO) and of carbon-14 about 5700 years; wavelength × frequency = speed (NESA Science 7–10 Data Book); a ball falls about 5t² m in t seconds.
     **Add a card here and it appears in the sorting deck and on the wall.** */
  const KINDS = [
    { id:"every", name:"For every", eq:"y = mx", same:"y ÷ x", test:"y ÷ x is always the same", dbl:"Double x, and y doubles.", c:"#0f766e", b:"#ccfbf1", f:x => x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=1" },
    { id:"start", name:"A start and a step", eq:"y = c + mx", same:"the step", test:"The step is always the same", dbl:"Double x, and y does not double: the start is there only once.", c:"#c2410c", b:"#ffedd5", f:x => .34 + .6 * x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=2" },
    { id:"quad", name:"Growing steps", eq:"y = kx²", same:"the change in the step", test:"The change in the step is always the same", dbl:"Double x, and y is 4 times as big.", c:"#854d0e", b:"#fef3c7", f:x => x * x, tool:"/interactive-tools/stage-5/algebra/growing-steps/" },
    { id:"mul", name:"Multiply", eq:"y = c × aˣ", same:"the multiplier", test:"The multiplier is always the same", dbl:"Add 1 to x, and y is multiplied.", c:"#6d28d9", b:"#ede9fe", f:x => .06 * Math.pow(16, x), tool:"/interactive-tools/stage-5/algebra/add-or-multiply/" },
    { id:"share", name:"Share", eq:"y = k ÷ x", same:"x × y", test:"x × y is always the same", dbl:"Double x, and y is half as big.", c:"#0369a1", b:"#e0f2fe", f:x => .13 / x, path:true }
  ];
  const kindBy = id => KINDS.find(k => k.id === id);
  const kE = t => `<span class="nw eqn">${t}</span>`, kX = LV("x"), kY = LV("y"), kF = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const C_ = (k, sub, t, say, x, y, xs, ys, eq, w) => ({ k, sub, t, say, x, y, xs, ys, eq:kE(`${kY} = ${eq}`), w });
  const X4 = [0, 1, 2, 3], X1 = [1, 2, 3, 4];
  const DECK = [
    C_("every", "Science", "A resistor", "A resistor needs 5 volts for every amp of current.", { n:"current (amps)" }, { n:"voltage", s:"V" }, X4, [0, 5, 10, 15], `5${kX}`, "It is always 5 volts for every amp."),
    C_("start", "Science", "A candle", "A candle is 12 cm tall. It burns down 2 cm every hour.", { n:"time (hours)" }, { n:"height", s:"cm" }, X4, [12, 10, 8, 6], `12 ${MINUS} 2${kX}`, "It loses the same 2 cm every hour."),
    C_("quad", "Science", "A falling ball", "Let go of a ball. It falls about 5 m in the first second, and it keeps getting faster.", { n:"time (seconds)" }, { n:"distance fallen", s:"m" }, X4, [0, 5, 20, 45], `5${kX}<sup>2</sup>`, "Each second it falls 10 m further than in the second before."),
    C_("mul", "Science", "A medical isotope", "Iodine-131 is used in hospitals. About every 8 days, half of what is left is gone.", { n:"8-day periods" }, { n:"amount left", s:"mg" }, X4, [80, 40, 20, 10], `80 × (½)<sup>${kX}</sup>`, "Every 8 days, what is left is multiplied by ½."),
    C_("share", "Science", "Ripples", "Ripples cross a pond at 12 cm a second. More ripples each second means they are closer together.", { n:"ripples a second" }, { n:"distance between them", s:"cm" }, X1, [12, 6, 4, 3], kF(12, kX), "How many × how far apart is always 12 cm a second."),
    C_("every", "Geography", "A map", "On a map, every centimetre stands for 2 km on the ground.", { n:"on the map (cm)" }, { n:"on the ground", s:"km" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 km for every centimetre."),
    C_("start", "Geography", "Up a mountain", "It is 18 °C at the bottom of a mountain. The air is about 6 °C colder for every kilometre up.", { n:"kilometres up" }, { n:"temperature", s:"°C" }, X4, [18, 12, 6, 0], `18 ${MINUS} 6${kX}`, "It loses the same 6 °C every kilometre."),
    C_("quad", "Geography", "Land on a map", "On a map, every centimetre stands for 2 km. Draw a square on the map. How much land is inside it?", { n:"side of the square (cm)" }, { n:"area of land", s:"km²" }, X4, [0, 4, 16, 36], `4${kX}<sup>2</sup>`, "Each centimetre wider adds 8 km² more than the last one did."),
    C_("mul", "Geography", "A growing town", "A town has 1000 people. Every 10 years there are 20% more.", { n:"decades" }, { n:"people" }, X4, [1000, 1200, 1440, 1728], `1000 × 1.2<sup>${kX}</sup>`, "Every 10 years the number is multiplied by 1.2."),
    C_("share", "Geography", "How crowded?", "600 people live on an island. How crowded would it be if the island were bigger or smaller?", { n:"area (km²)" }, { n:"people in each km²" }, X1, [600, 300, 200, 150], kF(600, kX), "Area × people in each km² is always 600 people."),
    C_("every", "PDHPE", "A steady run", "A runner goes 4 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 4, 8, 12], `4${kX}`, "It is always 4 metres for every second."),
    C_("start", "PDHPE", "Getting fitter", "You start by running for 10 minutes a day. Every week you make it 5 minutes longer.", { n:"weeks" }, { n:"running", s:"min" }, X4, [10, 15, 20, 25], `10 + 5${kX}`, "It goes up by the same 5 minutes every week."),
    C_("quad", "PDHPE", "Everyone plays everyone", "In a competition, every team plays every other team once.", { n:"teams" }, { n:"games" }, X1, [0, 1, 3, 6], `½${kX}(${kX} ${MINUS} 1)`, "Each new team adds 1 more game than the last new team did."),
    C_("mul", "PDHPE", "A knock-out", "64 players enter a knock-out. Half of them go out in every round.", { n:"rounds played" }, { n:"players left" }, X4, [64, 32, 16, 8], `64 × (½)<sup>${kX}</sup>`, "Every round, the number left is multiplied by ½."),
    C_("share", "PDHPE", "A bike ride", "You ride 24 km. The faster you go, the less time it takes.", { n:"speed (km/h)" }, { n:"time", s:"h" }, [6, 8, 12, 24], [4, 3, 2, 1], kF(24, kX), "Speed × time is always 24 km."),
    C_("every", "Technology", "A recipe", "A recipe needs 60 g of flour for every serve.", { n:"serves" }, { n:"flour", s:"g" }, X4, [0, 60, 120, 180], `60${kX}`, "It is always 60 g for every serve."),
    C_("start", "Technology", "Printing T-shirts", "It costs $20 to set up the printer, then $6 for every T-shirt.", { n:"T-shirts" }, { n:"cost", $:1 }, X4, [20, 26, 32, 38], `20 + 6${kX}`, "Every T-shirt adds the same $6."),
    C_("quad", "Technology", "A square courtyard", "You pave a square courtyard with square tiles.", { n:"tiles wide" }, { n:"tiles in all" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    C_("mul", "Technology", "Folding paper", "Fold a sheet of paper in half. Fold it again, and again. How many layers are there?", { n:"folds" }, { n:"layers" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every fold multiplies the layers by 2."),
    C_("share", "Technology", "Bike gears", "The front gear of a bike has 48 teeth. A smaller back gear makes the back wheel turn more times.", { n:"teeth on the back gear" }, { n:"back wheel turns" }, [12, 16, 24, 32], [4, 3, 2, 1.5], kF(48, kX), "Teeth × turns is always 48."),
    C_("every", "Commerce", "A casual job", "A casual job pays $25 an hour.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 25, 50, 75], `25${kX}`, "It is always $25 for every hour."),
    C_("start", "Commerce", "A taxi", "A taxi costs $5 to get in, then $2 for every kilometre.", { n:"distance (km)" }, { n:"cost", $:1 }, X4, [5, 7, 9, 11], `5 + 2${kX}`, "Every kilometre adds the same $2."),
    C_("quad", "Commerce", "A cake stall", "At $1 you would sell 36 cakes. Every dollar more on the price, and you sell 4 fewer. How much money do you take?", { n:"price ($)" }, { n:"money taken", $:1 }, X1, [36, 64, 84, 96], `40${kX} ${MINUS} 4${kX}<sup>2</sup>`, "Each dollar on the price brings in $8 less than the last one did."),
    C_("mul", "Commerce", "Savings", "You put $500 in a savings account that grows by 10% every year.", { n:"years" }, { n:"savings", $:1 }, X4, [500, 550, 605, 665.5], `500 × 1.1<sup>${kX}</sup>`, "Every year the savings are multiplied by 1.1."),
    C_("share", "Commerce", "A holiday house", "A holiday house costs $1200. Friends share the cost equally.", { n:"friends" }, { n:"each one pays", $:1 }, X1, [1200, 600, 400, 300], kF("$1200", kX), "Friends × what each one pays is always $1200."),
    C_("every", "Creative arts", "A song", "A song has 90 beats every minute.", { n:"minutes" }, { n:"beats" }, X4, [0, 90, 180, 270], `90${kX}`, "It is always 90 beats for every minute."),
    C_("start", "Creative arts", "Hanging pictures", "You leave 30 cm at the end of a wall. Then every picture takes up 50 cm.", { n:"pictures" }, { n:"wall used", s:"cm" }, X4, [30, 80, 130, 180], `30 + 50${kX}`, "Every picture adds the same 50 cm."),
    C_("quad", "Creative arts", "A bigger poster", "A small poster uses 3 mL of ink. Make it twice as wide and twice as high, then 3 times, then 4 times.", { n:"times as wide and high" }, { n:"ink", s:"mL" }, X1, [3, 12, 27, 48], `3${kX}<sup>2</sup>`, "Each time, it needs 6 mL more extra ink than the time before."),
    C_("mul", "Creative arts", "Up an octave", "A low A is 110 vibrations a second. Every octave higher, there are twice as many.", { n:"octaves up" }, { n:"vibrations a second" }, X4, [110, 220, 440, 880], `110 × 2<sup>${kX}</sup>`, "Every octave multiplies the vibrations by 2."),
    C_("share", "Creative arts", "A guitar string", "Press a guitar string so that only part of it moves. A shorter string vibrates faster.", { n:"length that moves (cm)" }, { n:"vibrations a second" }, [15, 20, 30, 60], [800, 600, 400, 200], kF("12\u202F000", kX), "Length × vibrations is always 12\u202F000."),
    C_("every", "English and History", "A timeline", "On a timeline, every centimetre stands for 50 years.", { n:"length (cm)" }, { n:"time", s:"years" }, X4, [0, 50, 100, 150], `50${kX}`, "It is always 50 years for every centimetre."),
    C_("start", "English and History", "Reading a novel", "A novel has 240 pages. You read 30 pages every night.", { n:"nights" }, { n:"pages left" }, X4, [240, 210, 180, 150], `240 ${MINUS} 30${kX}`, "It loses the same 30 pages every night."),
    C_("quad", "English and History", "Letters", "In a group, every student writes a letter to every other student.", { n:"students" }, { n:"letters" }, X1, [0, 2, 6, 12], `${kX}(${kX} ${MINUS} 1)`, "Each new student adds 2 more letters than the last new student did."),
    C_("mul", "English and History", "Your family tree", "You have 2 parents. Each of them has 2 parents, and so on.", { n:"generations back" }, { n:"people in that generation" }, X1, [2, 4, 8, 16], `2<sup>${kX}</sup>`, "Every generation back, the number is multiplied by 2."),
    C_("share", "English and History", "Typing an essay", "You have 1200 words to type. The faster you type, the less time it takes.", { n:"words a minute" }, { n:"time", s:"min" }, [10, 20, 30, 40], [120, 60, 40, 30], kF(1200, kX), "Words a minute × minutes is always 1200 words.")
  ];
  const M_ = (k, sub, t, url, say, x, y, xs, ys, eq, w) => Object.assign(C_(k, sub, t, say, x, y, xs, ys, eq, w), { tool:"/interactive-tools/" + url }), T5 = "stage-5/algebra/", N5 = "stage-5/number/", M4 = "stage-4/measurement-space/", M5 = "stage-5/measurement-space/";
  const MINE = [
    M_("every", "Money", "Earning Money", N5 + "earning-money/", "A job pays $26 for every hour of work.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 26, 52, 78], `26${kX}`, "It is always $26 for every hour."),
    M_("start", "Money", "Commission", N5 + "commission-piecework-royalties/", "A shop pays you $200 a week, and $15 more for every phone you sell.", { n:"phones sold" }, { n:"pay", $:1 }, X4, [200, 215, 230, 245], `200 + 15${kX}`, "Every phone adds the same $15."),
    M_("start", "Money", "Simple Interest", N5 + "simple-interest/", "You invest $1000. It earns $50 every year, always on the $1000.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1050, 1100, 1150], `1000 + 50${kX}`, "Every year adds the same $50."),
    M_("mul", "Money", "Compound Interest", N5 + "compound-interest/", "You invest $1000. Every year it earns 10% of everything that is there.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1100, 1210, 1331], `1000 × 1.1<sup>${kX}</sup>`, "Every year the total is multiplied by 1.1."),
    M_("mul", "Money", "Depreciation", N5 + "compound-interest/", "A $10 000 car loses 20% of its value every year.", { n:"years" }, { n:"value", $:1 }, X4, [10000, 8000, 6400, 5120], `10\u202F000 × 0.8<sup>${kX}</sup>`, "Every year the value is multiplied by 0.8."),
    M_("every", "Number", "Unit Conversion", M4 + "unit-conversion-number-line/", "Every metre is 100 centimetres.", { n:"metres" }, { n:"centimetres" }, X4, [0, 100, 200, 300], `100${kX}`, "It is always 100 cm for every metre."),
    M_("start", "Number", "Counting Strategies", "stage-4/algebra/counting-strategies-linear/", "Start at 5 and count up by 3s.", { n:"jumps" }, { n:"number reached" }, X4, [5, 8, 11, 14], `5 + 3${kX}`, "Every jump adds the same 3."),
    M_("quad", "Number", "Times Table Chart", "stage-3/number/timestable-chart/", "Go down the diagonal of the times table chart: 1 × 1, 2 × 2, 3 × 3 …", { n:"number" }, { n:"number × itself" }, X1, [1, 4, 9, 16], `${kX}<sup>2</sup>`, "Each step along the diagonal is 2 more than the one before."),
    M_("mul", "Number", "The Powers Ladder", N5 + "powers-ladder/", "Go up the ladder of powers: every rung is 10 times the one below.", { n:"index" }, { n:"power of 10" }, X4, [1, 10, 100, 1000], `10<sup>${kX}</sup>`, "Every rung multiplies by 10."),
    M_("every", "Algebra", "Walk the Graph", T5 + "walk-the-graph/", "Someone walks away from the door at 2 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 metres for every second."),
    M_("start", "Algebra", "Visual Patterns", "stage-4/algebra/visual-patterns/", "Make a row of squares from matchsticks. Each new square needs 3 more.", { n:"squares" }, { n:"matchsticks" }, X1, [4, 7, 10, 13], `1 + 3${kX}`, "Every new square adds the same 3."),
    M_("quad", "Algebra", "Growing Steps", T5 + "growing-steps/", "Grow a square of tiles, one border at a time.", { n:"tiles wide" }, { n:"tiles" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    M_("mul", "Algebra", "Outbreak", T5 + "outbreak/", "Every day, each person who has it passes it on to 1 more.", { n:"days" }, { n:"people" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every day the number is multiplied by 2."),
    M_("share", "Algebra", "Variation (this tool)", T5 + "same-graph-different-story/?tab=4", "A garden bed has an area of 24 m². Make it wider, and it gets shorter.", { n:"width (m)" }, { n:"length", s:"m" }, X1, [24, 12, 8, 6], kF(24, kX), "Width × length is always 24 m²."),
    M_("every", "Measurement", "Circumference", M4 + "circumference-of-a-circle/", "Every circle is about 3.14 times as far around as it is across.", { n:"diameter (cm)" }, { n:"around", s:"cm" }, X4, [0, 3.14, 6.28, 9.42], `3.14${kX}`, "Around ÷ across is always π, about 3.14."),
    M_("quad", "Measurement", "Area of a Circle", M4 + "area-of-a-circle/", "Make the radius of a circle longer, one centimetre at a time. Use π ≈ 3.14.", { n:"radius (cm)" }, { n:"area", s:"cm²" }, X4, [0, 3.14, 12.56, 28.26], `3.14${kX}<sup>2</sup>`, "Each centimetre adds 6.28 cm² more than the last one did."),
    M_("quad", "Measurement", "Same Shape, Any Size", M5 + "same-shape-any-size/", "Enlarge a photo with an area of 6 cm². Make its sides 2, 3, then 4 times as long.", { n:"scale factor" }, { n:"area", s:"cm²" }, X1, [6, 24, 54, 96], `6${kX}<sup>2</sup>`, "Each time, it adds 12 cm² more than the time before."),
    M_("share", "Measurement", "Same Product", M5 + "same-product/", "Two chords cross at the same point inside a circle. Turn one: when one part gets longer, the other gets shorter.", { n:"one part (cm)" }, { n:"other part", s:"cm" }, [2, 3, 4, 6], [6, 4, 3, 2], kF(12, kX), "One part × the other part is always 12."),
    M_("start", "Data and chance", "Two Variables", "stage-5/statistics-probability/two-variables/", "A line of best fit through some data goes up 2 for every 1 across, from 10.", { n:"first variable" }, { n:"second variable" }, X4, [10, 12, 14, 16], `10 + 2${kX}`, "The line goes up the same 2 every time."),
    M_("mul", "Data and chance", "Coin Flip", "stage-5/statistics-probability/coin-flip/", "Flip a coin again and again. What is the chance that every flip is heads?", { n:"flips" }, { n:"chance", s:"%" }, X4, [100, 50, 25, 12.5], `100 × (½)<sup>${kX}</sup>`, "Every flip multiplies the chance by ½.")
  ];
  DECK.forEach((c, i) => { c.id = "d" + i; }); MINE.forEach((c, i) => { c.id = "m" + i; c.mine = true; });
  const SUBS = ["Science", "Geography", "PDHPE", "Technology", "Commerce", "Creative arts", "English and History"], STRANDS = ["Money", "Number", "Algebra", "Measurement", "Data and chance"];
  /* a value of a card, with its unit */
  const cv_ = (y, v) => y.$ ? money(v) : vs(v) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : "");
  /* what stays the same in a list of numbers? The first test that works, strongest first */
  function whatSame(xs, ys){
    const eq = a => a.every(v => Math.abs(v - a[0]) < 1e-6 * Math.max(1, Math.abs(a[0]))), n = xs.length, dx = xs.slice(1).map((x, i) => x - xs[i]), even = eq(dx);
    const st = ys.slice(1).map((y, i) => y - ys[i]), nz = xs.map((x, i) => [x, ys[i]]).filter(p => p[0] !== 0);
    if(even && eq(st)) return Math.abs(ys[0] - st[0] / dx[0] * xs[0]) < 1e-6 && Math.abs(st[0]) > 1e-9 ? "every" : "start";
    if(!even && nz.length > 1 && eq(nz.map(p => p[1] / p[0])) && xs.every((x, i) => x !== 0 || ys[i] === 0)) return "every";
    if(n > 2 && xs.every(x => x !== 0) && eq(xs.map((x, i) => x * ys[i])) && Math.abs(ys[0]) > 1e-9) return "share";
    if(even && ys.every(y => Math.abs(y) > 1e-9) && eq(ys.slice(1).map((y, i) => y / ys[i]))) return "mul";
    if(even && n > 3 && eq(st.slice(1).map((s, i) => s - st[i]))) return "quad";
    return null;
  }
  /* the small graph of a kind */
  function kMini(id, o){
    o = o || {}; const K = kindBy(id), W = 100, H = 66, X = x => 12 + 80 * x, Y = y => 57 - 48 * y, P = []; for(let i = 0; i <= 40; i++){ const x = i / 40, y = K.f(x); if(y <= 1.0001) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); }
    return `<svg class="mg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M12 5V57H96" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="${o.sw || 4}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  /* the numbers of a card as a graph: its points, and a curve through them when that is asked for */
  function numsMini(c, o){
    o = o || {}; const W = 150, H = 100, hi = Math.max(...c.ys), xh = Math.max(...c.xs), X = x => 14 + 124 * x / (xh * 1.06), Y = y => 88 - 76 * y / (hi * 1.06), K = kindBy(c.k), fx = curveOf(c); let h = `<path d="M14 6V88H144" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(fx && o.line !== false){ const P = []; for(let i = 0; i <= 60; i++){ const x = xh * 1.04 * i / 60; if(c.k === "share" && x < c.xs[0] * .96) continue; const y = fx(x); if(y <= hi * 1.06 && y >= -1e-9) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); } h += `<polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="3" opacity=".45" stroke-linecap="round" stroke-linejoin="round"/>`; }
    c.xs.forEach((x, i) => { h += `<circle cx="${X(x).toFixed(1)}" cy="${Y(c.ys[i]).toFixed(1)}" r="4.6" fill="${o.plain ? "#334155" : K.c}"/>`; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The first numbers as points on a graph">${h}</svg>`;
  }
  /* the rule that goes through a card's numbers */
  function curveOf(c){
    const [x0, x1, x2] = c.xs, [y0, y1, y2] = c.ys;
    if(c.k === "every" || c.k === "start"){ const m = (y1 - y0) / (x1 - x0); return x => y0 + m * (x - x0); }
    if(c.k === "mul"){ const a = Math.pow(y1 / y0, 1 / (x1 - x0)); return x => y0 * Math.pow(a, x - x0); }
    if(c.k === "share") return x => x0 * y0 / x;
    const A = (y2 - 2 * y1 + y0) / 2, B = y1 - y0 - A; return x => { const t = x - x0; return y0 + B * t + A * t * t; };
  }
  /* one test, worked with the card's own numbers: what you get each time */
  function proofH(c, k){
    const n = c.xs.length, v = z => vs(z, 2), st = c.ys.slice(1).map((y, i) => y - c.ys[i]), sgn = z => (z < 0 ? MINUS : "+") + v(Math.abs(z)), rt = c.ys.slice(1).map((y, i) => c.ys[i] ? y / c.ys[i] : NaN), fr = r => { const f = FRA.find(q => Math.abs(q[0] - r) < 1e-6); return f ? f[1] : (Math.abs(r * 100 - Math.round(r * 100)) < 1e-6 ? "" : "about ") + v(r); }, L = a => a.join(", ");
    if(k === "every") return `<span class="mth">${c.xs.map((x, i) => x ? `${v(c.ys[i])} ÷ ${v(x)} = ${v(c.ys[i] / x)}` : null).filter(Boolean).slice(0, 3).join(" &nbsp; ")}</span>`;
    if(k === "start") return `The steps are <span class="mth">${L(st.map(sgn))}</span>`;
    if(k === "quad") return `The steps are <span class="mth">${L(st.map(sgn))}</span>, and they change by <span class="mth">${L(st.slice(1).map((s, i) => sgn(s - st[i])))}</span>`;
    if(k === "mul") return `The multipliers are <span class="mth">${L(rt.map(r => isFinite(r) ? "× " + fr(r) : "none (you can’t multiply 0 to get there)"))}</span>`;
    return `<span class="mth">${c.xs.map((x, i) => `${v(x)} × ${v(c.ys[i])} = ${v(x * c.ys[i])}`).slice(0, 3).join(" &nbsp; ")}</span>`;
  }
