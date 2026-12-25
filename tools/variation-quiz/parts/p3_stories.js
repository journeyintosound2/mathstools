/* =====================================================================
   THE WORDS THAT GO WITH THE TOOL'S STORIES. The stories, their numbers
   and their questions are in the tool (T4W, T4N). Here: what k is in each
   one, and sentences with a box for a number.
   ===================================================================== */
/* K: before and after the box for k · U: the same for y at another x · R: what k means · W: what it doesn't mean */
const KSAY = {
  paint:{ K:["One painter alone takes", "hours"], U:x => [`${x} painters would take`, "hours"], R:"the hours one painter alone would take", W:["the hours each painter works", "how many painters there are"] },
  cover:{ K:["Each litre covers", "m²"], U:x => [`${x} litres cover`, "m²"], R:"the area one litre covers", W:["the litres each square metre needs", "the area of the whole wall"] },
  tap:{ K:["One tap alone takes", "hours"], U:x => [`${x} taps would take`, "hours"], R:"the hours one tap alone would take", W:["the hours each tap runs", "how many taps there are"] },
  pay:{ K:["Each hour pays $", ""], U:x => [`${x} hours pay $`, ""], R:"the pay for one hour", W:["the hours for one dollar", "the pay for one week"] },
  hen:{ K:["One hen would have feed for", "days"], U:x => [`${x} hens would have feed for`, "days"], R:"the days the bag would last one hen", W:["how many hens there are", "how much one hen eats in a day"] },
  volt:{ K:["Each amp needs", "volts"], U:x => [`${x} amps need`, "volts"], R:"the volts for one amp", W:["the amps for one volt", "the volts when there is no current"] },
  train:{ K:["The trip is", "km long"], U:x => [`At ${x} km/h it takes`, "hours"], R:"the length of the trip in kilometres", W:["the kilometres it goes in one hour", "the hours for one kilometre"] },
  cook:{ K:["One serve needs", "g"], U:x => [`${x} serves need`, "g"], R:"the grams of flour in one serve", W:["the serves you get from 1 gram", "the grams of flour in the bag"] },
  prize:{ K:["The whole prize is $", ""], U:x => [`With ${x} winners, each one gets $`, ""], R:"the whole prize", W:["what one winner gets", "how many winners there are"] },
  gear:{ K:["The front gear has", "teeth"], U:x => [`A back gear with ${x} teeth turns`, "times"], R:"the teeth on the front gear", W:["the teeth on the back gear", "how many gears the bike has"] },
  map:{ K:["Each centimetre stands for", "km"], U:x => [`${x} cm stands for`, "km"], R:"the kilometres that 1 cm stands for", W:["the centimetres for 1 km", "how wide the map is"] },
  step:{ K:["In one minute you take", "steps"], U:x => [`In ${x} minutes you take`, "steps"], R:"the steps in one minute", W:["the minutes for one step", "the steps in one hour"] }
};
/* short names for the two amounts, for "winners × amount each" */
const NMW = { cover:["litres", "area"], prize:["winners", "amount each"], gear:["back teeth", "turns"], map:["cm on the map", "km on the ground"], train:["speed", "time"], hen:["hens", "days"], step:["minutes", "steps"] };
const nmX = w => NMW[w.id] ? NMW[w.id][0] : lc1(w.xt.replace(/ \(.*/, "")), nmY = w => NMW[w.id] ? NMW[w.id][1] : lc1(w.yt.replace(/ \(.*/, ""));
/* names that take "is", for "the number of teeth is doubled" */
const ONEN = { gear:{ xn:"number of teeth on the back gear", yn:"number of turns" }, pay:{ xn:"number of hours" } };
/* the two amounts as a sentence names them, "The time varies inversely as the number of painters": the tool's own names */
const SNW = w => w.sn || [w.yn, w.xn], theS = s => /^the /i.test(s) ? s : `the ${s}`;
/* a job that changes part way: [who, the job, how many, hours, hours done, how many stop] */
const LEAVE = [["painters", "paint a hall", 6, 8, 2, 2], ["painters", "paint a hall", 8, 6, 3, 2], ["people", "pick a paddock of pumpkins", 10, 6, 2, 2], ["people", "clean up a beach", 12, 4, 1, 3], ["people", "plant a row of trees", 6, 10, 4, 3], ["machines", "print a set of books", 5, 12, 4, 1], ["volunteers", "sort a truck of food", 10, 4, 1, 4], ["students", "paint a mural", 6, 8, 3, 1], ["machines", "pack the orders", 8, 5, 2, 2]];
const leaveW = ([who, job, p, h, t, g]) => { const m = who === "machines", tot = p * h, left = tot - p * t, q = p - g; return { who, p, h, t, g, tot, left, q, ans:left / q, say:`${p} ${who} would take ${h} hours to ${job}. After ${t} ${t === 1 ? "hour" : "hours"}, ${g} of them ${m ? (g === 1 ? "breaks down" : "break down") : g === 1 ? "leaves" : "leave"}. How much longer ${m ? "does the job take" : "do the others need"}?` }; };
const stW = (ok, i) => { const L = T4W.flatMap(z => z.N.map((n, j) => [z, n, j])).filter(([z, n]) => !ok || ok(z, n, whichOf(z.id, n))); if(!L.length) return null; const ids = [...new Set(L.map(z => z[0].id))], id = pick(ids), [z, n] = pick(L.filter(q => q[0].id === id)); return Object.assign({}, whichOf(z.id, n), ONEN[z.id] || {}); };
const unitW = (w, o) => { const u = KSAY[w.id].U(1); return Object.assign(w.$ ? {} : {}, o || {}); };
/* the working for a story: 3 × 8 = 24, then 24 ÷ 4 = 6 */
const kWork = w => w.inv ? NW(`${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.k)}`) : NW(`${vs(w.y0)} ÷ ${vs(w.x0)} = ${vs(w.k)}`), uWork = w => w.inv ? NW(`${vs(w.k)} ÷ ${vs(w.x1)} = ${vs(w.y1)}`) : NW(`${vs(w.k)} × ${vs(w.x1)} = ${vs(w.y1)}`);
const whyKd = w => w.inv ? `The product stays the same, so this is inverse variation.` : `${cap(w.yn)} ÷ ${w.xn} stays the same, so this is direct variation.`;

/* one-line stories to sort: [words, why] */
const LINES = {
  dir:[["The mass of mandarins you buy, and the cost at $4 a kilogram", "twice the mass, twice the cost"], ["How long a tap runs at a steady rate, and the water that comes out", "twice the time, twice the water"], ["The number of identical books in a pile, and the height of the pile", "twice the books, twice the height"], ["A distance on a map, and the real distance", "twice as far on the map, twice as far on the ground"], ["Hours worked at $25 an hour, and the pay", "twice the hours, twice the pay"], ["The side of a square, and its perimeter", "the perimeter is always 4 times the side"], ["The diameter of a circle, and its circumference", "the circumference is always π times the diameter"]],
  inv:[["The speed of a car, and the time it takes to go 100 km", "speed × time is always 100"], ["The number of people sharing a 2 kg cake equally, and the size of each piece", "people × size is always 2 kg"], ["The length and the width of a rectangle with an area of 36 m²", "length × width is always 36"], ["The number of taps filling a pool at the same rate, and the time it takes", "twice the taps, half the time"], ["The number of equal parts a ribbon is cut into, and the length of each part", "parts × length is always the whole ribbon"], ["The number of friends sharing a $1200 holiday house equally, and what each one pays", "friends × payment is always $1200"]],
  no:[["The distance of a taxi ride, and its cost with $6 to start", "0 km doesn’t cost $0"], ["Your age, and the age of a cousin who is 5 years older", "the cousin is always 5 more, not a number of times as old"], ["How long a candle has burned, and its height", "it goes down by the same amount every hour, and it gets to 0"], ["The number of singers, and how long the song takes", "more singers don’t change the time"], ["The side of a square, and its area", "twice the side gives 4 times the area"], ["The length and the width of a rectangle with a perimeter of 36 m", "they add up to 18: it is the sum that stays the same, not the product"], ["A temperature in °C, and the same temperature in °F", "0 °C is 32 °F, not 0 °F"]]
};
/* small graphs to choose from */
const MGV = { dir:{ nm:"A straight line up from (0, 0)", f:x => .92 * x, a:0, b:10 }, start:{ nm:"A straight line up that doesn’t start at (0, 0)", f:x => 3.6 + .56 * x, a:0, b:10 }, inv:{ nm:"A curve that goes down and gets closer and closer to each axis", f:x => 9 / x, a:.95, b:10 }, down:{ nm:"A straight line down to the horizontal axis", f:x => 9 - x, a:0, b:9 }, up:{ nm:"A curve from (0, 0) that gets steeper", f:x => .092 * x * x, a:0, b:10 }, flat:{ nm:"A level line", f:() => 5, a:0, b:10 } };
const mgV = t => GOPT(SG.miniGraph({ win:[10.6, 10], lines:[{ f:MGV[t].f, a:MGV[t].a, b:MGV[t].b, c:"#334155" }] }), MGV[t].nm);
/* someone's working, and what went wrong with it */
const MISV = (cat, key, q, lines, right, wr, why, o) => MC(Object.assign({ cat, key:"mis" + key, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why }, o || {}));
