/* =====================================================================
   RATES OF CHANGE — the stories, and the pictures: a graph with its
   steps, a trip with lettered parts, a container that fills. The stories
   are the teaching tool's own (HC.VAR, HC.CON) with more of the same kind
   added to its lists, so that its board can show any of them.
   A kind is [d, t]: d up (1) or down (−1); t the steps get bigger (1),
   get smaller (−1), or stay the same (0).
   ===================================================================== */
const DNR = { 1:"increasing", "-1":"decreasing" }, RNR = { 1:"an increasing rate", "-1":"a decreasing rate", 0:"a constant rate" };
const nmR = (d, t) => `${DNR[d]} at ${RNR[t]}`, nmRB = (d, t) => `<b>${nmR(d, t)}</b>`, stR = t => t > 0 ? "get bigger" : t < 0 ? "get smaller" : "stay the same", upR = d => d > 0 ? "up" : "down";
const KINDS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CONK = [[1, 0], [-1, 0]], sameK = (a, b) => a[0] === b[0] && a[1] === b[1];
const NBR = "\u00a0", ORA = "#c2410c", TEA = "#0f766e", PURR = "#6d28d9", BLUR = "#1d4ed8", INKR = "#334155", GRNR = "#15803d";
/* a value with its unit */
const valR = (C, v) => C.$ ? money(v) : C.k === true ? `$${vs(v)}${NBR}000` : vs(v, 3) + (C.u ? (C.u === "%" ? "" : NBR) + C.u : "");
const xwR = (C, x) => `${vs(x)}${NBR}${C.xs || (x === 1 ? C.x1 : C.xn)}`, everyR = C => C.dx === 1 ? `every ${C.x1}` : `every ${xwR(C, C.dx)}`;
const listR = D => D.map(v => vs(Math.abs(v), 2)).join(", ");

/* ---------- more stories that change at a rate that isn't constant ----------
   each one makes itself with friendly numbers. fam its name (one story once on a paper) · mean [what its name means, two that are wrong] · opp the other side of the same story */
const HALF4 = n => [n, n / 2, n / 4, n / 8, n / 16];
const MORE_V = [
  { fam:"savemore", K:[1, 1], mk:() => { const a = pick([2, 4, 5, 10]); return { say:`Ruby saves $${a} in the first week, $${2 * a} in the second week, $${3 * a} in the third week, and so on.`, t:"Saving more each week", th:"coins", xn:"weeks", x1:"week", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => v * a), $:true, it:"her total", ax:"Total ($)", mean:["She saves more each week than the week before", "She saves the same amount every week", "She saves less each week than the week before"] }; } },
  { fam:"ramp", K:[1, 1], mk:() => { const a = pick([4, 5, 10, 20]); return { say:"A ball rolls down a long ramp. Someone measures how far it has gone every second.", t:"Down a ramp", xn:"seconds", x1:"second", dx:1, ys:[0, 1, 4, 9, 16, 25].map(v => v * a), sq:x => a * x * x, u:"cm", it:"the distance", ax:"Distance (cm)", mean:["It goes further every second than the second before", "It goes the same distance every second", "It goes less far every second"] }; } },
  { fam:"germs", K:[1, 1], mk:() => { const c = pick([5, 10, 20, 25]); return { say:`There are ${c} bacteria in a dish. Every hour, the number doubles.`, t:"Bacteria", xn:"hours", x1:"hour", dx:1, ys:[1, 2, 4, 8, 16].map(v => v * c), sq:x => c * Math.pow(2, x), u:"", it:"the number of bacteria", ax:"Number of bacteria", mean:["More new bacteria appear every hour than the hour before", "The same number of new bacteria appear every hour", "Fewer new bacteria appear every hour"] }; } },
  { fam:"rocket", K:[1, 1], mk:() => ({ say:"A rocket lifts off. Its height is measured every second.", t:"Lift-off", xn:"seconds", x1:"second", dx:1, ys:[0, 5, 20, 45, 80, 125], sq:x => 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It rises further every second than the second before", "It rises the same distance every second", "It rises less far every second"] }) },
  { fam:"brake", K:[1, -1], mk:() => { const a = pick([1, 2, 3]); return { say:"A driver brakes, and the car comes to a stop. The graph shows how far it goes while it is stopping.", t:"Braking", xn:"seconds", x1:"second", dx:1, ys:[0, 7, 12, 15, 16].map(v => v * a), sq:x => a * (8 * x - x * x), u:"m", it:"the distance", ax:"Distance (m)", mean:["It goes less far every second than the second before", "It goes further every second than the second before", "It goes backwards"] }; } },
  { fam:"typing", K:[1, -1], mk:() => { const s = pick([10, 12, 15]), D = pick([[8, 6, 4, 2], [9, 6, 3, 1], [10, 6, 4, 2]]); return { say:"Tom is learning to type. Every week, he counts how many words he can type in a minute.", t:"Learning to type", xn:"weeks", x1:"week", dx:1, ys:D.reduce((a, v) => a.concat(a[a.length - 1] + v), [s]), u:"", it:"his speed", ax:"Words a minute", mean:["He keeps getting faster, but by less each week", "He gets faster by more each week", "He gets slower each week"] }; } },
  { fam:"widen", K:[1, -1], mk:() => ({ say:"A steady tap fills a vase that gets wider and wider towards the top.", t:"A vase that gets wider", xn:"seconds", x1:"second", dx:5, ys:pick([[0, 9, 15, 19, 22], [0, 8, 13, 16, 18], [0, 6, 10, 13, 15]]), u:"cm", it:"the depth", ax:"Depth (cm)", mean:["It keeps filling, and the depth goes up by less each time", "It keeps filling, and the depth goes up by more each time", "Water is leaking out"] }) },
  { fam:"cliff", K:[-1, 1], mk:() => { const n = pick([3, 4, 5]), H = 5 * n * n; return { say:`A stone is dropped from a cliff that is ${H} m high.`, t:"Dropped from a cliff", xn:"seconds", x1:"second", dx:1, ys:Array.from({ length:n + 1 }, (_, i) => H - 5 * i * i), sq:x => H - 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It falls faster and faster", "It falls more and more slowly", "It goes back up"] }; } },
  { fam:"pages", K:[-1, 1], mk:() => { const [N, a] = pick([[75, 5], [150, 10], [200, 10]]); return { say:`A book has ${N} pages. Ella reads ${a} pages on the first day, ${2 * a} on the second day, ${3 * a} on the third day, and so on.`, t:"Reading a book", xn:"days", x1:"day", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => N - v * a), u:"", it:"the number of pages left", ax:"Pages left", mean:["She reads more pages each day than the day before", "She reads the same number of pages every day", "She reads fewer pages each day than the day before"] }; } },
  { fam:"lolly", K:[-1, -1], mk:() => { const n = pick([48, 64, 80, 96]); return { say:`A jar has ${n} lollies in it. Every day, half of the lollies that are left get eaten.`, t:"A jar of lollies", xn:"days", x1:"day", dx:1, ys:HALF4(n), sq:x => n * Math.pow(.5, x), u:"", it:"the number of lollies left", ax:"Lollies left", mean:["Fewer lollies get eaten each day than the day before", "The same number of lollies get eaten every day", "More lollies get eaten each day than the day before"] }; } },
  { fam:"med", K:[-1, -1], mk:() => { const n = pick([40, 80, 160]); return { say:`A patient is given ${n} mg of a medicine. Every 4 hours, half of what is left in the body is used up.`, t:"Medicine", xn:"hours", x1:"hour", dx:4, ys:HALF4(n), sq:x => n * Math.pow(.5, x / 4), u:"mg", it:"the amount left", ax:"Amount left (mg)", mean:["It keeps going down, by less each time", "It keeps going down, by more each time", "It goes down, and then back up"] }; } },
  { fam:"pie", K:[-1, -1], mk:() => ({ say:"A hot pie is left on the bench. The room is at 20 °C.", t:"A hot pie", xn:"minutes", x1:"minute", dx:10, ys:pick([[80, 56, 42, 33, 28], [90, 62, 45, 35, 29]]), u:"°C", it:"its temperature", ax:"Temperature (°C)", mean:["It keeps cooling, more and more slowly", "It cools faster and faster", "It starts to warm up again"] }) }
];
/* the tool's own stories (not the ones in two parts), and the other side of a story */
const TOOL_V = HC ? HC.VAR.filter(z => !z.part && z.id !== "vase").map(z => { const D = HC.difs(z.ys), k = HC.kindD(D); return { fam:z.id, K:[k.d, k.t], tool:true, mk:() => z }; }) : [];
const ALL_V = MORE_V.concat(TOOL_V);
let nR = 0; const seenR = [];
/* the top of an axis for these numbers, and a step for its grid */
const topR = (m, n) => { const g = HC.niceN(m * 1.02, n || 8); return [r6(Math.ceil(m * 1.02 / g - 1e-9) * g), g]; };
function addV(z){ const C = z.mk(); if(C.id) return Object.assign(C, { K:z.K, fam:z.fam, tl:true }); C.id = `q${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.verb = "change"; C.K = z.K; C.fam = z.fam; C.Y = topR(Math.max(...C.ys), 9)[0]; HC.VAR.push(C); return C; }
/* a story of this kind, one that hasn't just been used */
function storyR(K, ok){
  const L = ALL_V.filter(z => sameK(z.K, K) && (!ok || ok(z))), F1 = L.filter(z => !seenR.includes(z.fam)), z = pick(F1.length ? F1 : L.length ? L : ALL_V.filter(z => sameK(z.K, K)));
  seenR.push(z.fam); if(seenR.length > 7) seenR.shift(); return addV(z);
}
/* the four names in turn, so that a paper has all of them */
const bagR = {}; const turnR = (key, L) => { const B = bagR[key] = bagR[key] && bagR[key].length ? bagR[key] : shuffle(L); return B.pop(); };
const kindR = (key, con) => turnR(key, con ? KINDS.concat(CONK) : KINDS);

/* ---------- constant rates: the tool's own, and some more ---------- */
const MORE_C = [
  { fam:"plane", mk:() => ({ say:"A plane comes in to land. It is 900 m up, and it comes down by the same amount every minute.", t:"Coming in to land", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:900, m:-150, it:"its height", ax:"Height (m)" }) },
  { fam:"walkC", mk:() => { const m = pick([60, 70, 80]); return { say:"Ana walks along a straight path from her front gate. She never speeds up or slows down.", t:"A steady walk", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:0, m, it:"her distance from the gate", ax:"Distance (m)" }; } },
  { fam:"book", mk:() => { const m = pick([20, 30, 40]); return { say:`Sam has ${m * 7} pages left to read. He reads the same number every night.`, t:"A few pages a night", xn:"nights", x1:"night", dx:1, X:6, u:"pages", c:m * 7, m:-m, it:"the number of pages left", ax:"Pages left" }; } },
  { fam:"printer", mk:() => { const m = pick([15, 20, 25]); return { say:"A printer prints at the same rate all the time.", t:"Printing", xn:"minutes", x1:"minute", dx:1, X:6, u:"pages", c:0, m, it:"the number of pages", ax:"Pages printed" }; } },
  { fam:"pump", mk:() => { const c = pick([40, 50, 60]), m = pick([12, 15, 25]); return { say:`There is already some water in a tank. A pump adds more at the same rate all the time.`, t:"Filling a tank", xn:"minutes", x1:"minute", dx:2, X:10, u:"L", c, m, it:"the water in the tank", ax:"Water (L)" }; } },
  { fam:"drain", mk:() => { const m = pick([15, 20, 25]); return { say:"A pump empties a pool at the same rate all the time.", t:"Emptying a pool", xn:"hours", x1:"hour", dx:2, X:10, u:"kL", c:m * 12, m:-m, it:"the water in the pool", ax:"Water (kL)" }; } }
];
const ALL_C = MORE_C.concat(HC ? HC.CON.map(z => ({ fam:z.id, tool:true, mk:() => z })) : []);
function conR(ok){
  const L = ALL_C.map(z => [z, z.mk()]).filter(([z, C]) => !ok || ok(C, z)), F1 = L.filter(([z]) => !seenR.includes(z.fam)), [z, C] = pick(F1.length ? F1 : L); seenR.push(z.fam); if(seenR.length > 7) seenR.shift();
  C.fam = z.fam; if(!C.id){ C.id = `c${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.Y = topR(Math.max(C.c, C.c + C.m * C.X), 9)[0]; HC.CON.push(C); } return C;
}

/* ---------- the tool's board for a story ---------- */
const hcQ = (mq, o) => Object.assign({ eng:"hc", mq }, o), tab2 = C => ({ tab:2, kind:"q", id:C.id, lvl:"a" }), tab1 = C => ({ tab:1, kind:"q", id:C.id, lvl:"b" });
/* Sweet and Mild: the steps are drawn. Medium: the graph alone, its steps on request. Spicy: after checking */
const boardV = (C, level, o) => { const s = early(level); return hcQ(tab2(C), Object.assign({ start:s ? "steps" : "draw", stop:"steps", view:"How Is It Changing?", pic:ePic("hc", tab2(C), s ? "steps" : "draw", { scn:{ skip:["lev", "lev0", "mk"] }, aria:s ? "The graph of the story, with its steps" : "The graph of the story" }), scn:{ skip:["lev", "lev0", "mk"] }, only2:["draw", "steps", "size", "name"] }, o || {})); };

/* the same for a constant rate. nums: the steps say how big they are */
const NOLAB = Array.from({ length:12 }, (_, i) => "st" + i), boardC = (C, level, nums, o) => { const s = early(level), scn = { skip:["lev", "lev0", "mk"].concat(nums ? [] : NOLAB) }; return hcQ(tab1(C), Object.assign({ start:s ? "step" : "draw", stop:"step", open:["step"], view:"How Is It Changing?", pic:ePic("hc", tab1(C), s ? "step" : "draw", { votes:{ step:"a" }, scn, aria:s ? "The graph of the story, a straight line, with its steps" : "The graph of the story, a straight line" }), scn, only2:["draw", "step", "row", "name"] }, o || {})); };

/* ---------- a graph with its steps, on a grid ---------- */
function plR(C, R, o){ const [Y, yg] = topR(Math.max(...R.ys), 8), nx = Math.round(R.X / C.dx), ny = Math.round(Y / yg); return Object.assign({ win:[0, R.X, 0, Y], xg:C.dx, yg, sq:clamp(330 / nx, 34, 74), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:C.xt || cap(C.xn), yt:C.ax, yf:C.$ ? money : null }, o || {}); }
const derR = C => HC.derive(C.ys ? tab2(C) : tab1(C));
/* the steps: across, then up or down (how "at"), or standing in a row on the axis ("row") */
const stepsR = (xs, ys, how, o) => ({ raw:g => { o = o || {}; let h = ""; const c = o.c || ORA, bw = clamp((g.X(xs[1]) - g.X(xs[0])) * .34, 6, 24);
  for(let i = 0; i < xs.length - 1; i++){ const a = ys[i], b = ys[i + 1], x0 = g.X(xs[i]), x1 = g.X(xs[i + 1]), D = Math.abs(b - a); if(D < 1e-9 && how === "row") continue;
    if(how === "row"){ const y0 = g.Y(0), y1 = g.Y(D); h += `<rect x="${f1q(x1 - bw)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(y0 - y1, 1))}" rx="2" fill="#fed7aa" fill-opacity=".85" stroke="${c}" stroke-width="1.6"/>`; if(o.lab) h += `<text x="${f1q(x1 - bw / 2)}" y="${f1q(y1 - 4)}" font-size="${g.f}" text-anchor="middle" class="halo ui" fill="${c}">${vs(D, 2)}</text>`; continue; }
    const ya = g.Y(a), yb = g.Y(b); h += `<path d="M${f1q(x0)} ${f1q(ya)}H${f1q(x1)}" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`; if(D > 1e-9) h += `<path d="M${f1q(x1)} ${f1q(ya)}V${f1q(yb)}" stroke="${c}" stroke-width="4" fill="none"/>`;
    if(o.lab){ const m = (ya + yb) / 2 + g.f * .35; h += `<text x="${f1q(x1 + 5)}" y="${f1q(Math.abs(ya - yb) < g.f * 1.2 ? (b > a ? ya - 3 : ya - 3) : m)}" font-size="${g.f}" class="halo ui" fill="${c}">${b > a ? "+" : "−"}${vs(D, 2)}</text>`; } }
  return h; } });
const picR = (C, how, o) => { const R = derR(C), L = [{ fn:R.f, from:0, to:R.X, c:TEA, sw:3.2 }, { dots:R.xs.map((x, i) => [x, R.ys[i]]), c:TEA, r:4.2 }]; if(how) L.unshift(stepsR(R.xs, R.ys, how, { lab:true })); const g = plR(C, R, o); g.win = [0, r6(R.X + C.dx), g.win[2], g.win[3]]; g.sq = clamp(330 / Math.round(g.win[1] / C.dx), 34, 74); /* one more column, so that the last step has room for its number */ return gridF(Object.assign({ aria:`The graph of ${plainT(C.ax).toLowerCase()} against ${C.xn}` }, g), L); };
/* a table: along, then up; more: a row of steps */
const tabR = (C, xs, ys, o) => { const D = HC.difs(ys); return tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(ys.map(y => vs(y, 3)))].concat(o && o.steps ? [["Step", ""].concat(D.map(v => (v > 0 ? "+" : "−") + vs(Math.abs(v), 2)))] : [])); };

const inQR = h => h.replace('class="tq"', 'class="tq inQ"');
/* ---------- small graphs to choose from, one for each kind ---------- */
const EXR = (a, b, L) => HC.EXPO(a, b, L), MGK = k => { const [d, t] = k, a = d > 0 ? .4 : 9.2, b = d > 0 ? 9.2 : .4, g = EXR(a, b, t * 3); return x => g(x / 10); };
const NMG = { "1,1":"A graph that goes up and gets steeper", "1,-1":"A graph that goes up and gets flatter", "1,0":"A straight line that goes up", "-1,1":"A graph that goes down and gets steeper", "-1,-1":"A graph that goes down and gets flatter", "-1,0":"A straight line that goes down" };
const mgR = k => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:MGK(k), a:0, b:10, c:INKR }] }), NMG[k.join()]), mgF = (f, nm) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f, a:0, b:10, c:INKR }] }), nm);
/* why a graph of kind k is wrong when the right one is a */
const whyK = (k, a, it) => k[0] !== a[0] ? `That one goes ${upR(k[0])}. ${cap(it)} goes ${upR(a[0])}.` : k[1] === 0 ? "That one is straight, so every step would be the same." : a[1] === 0 ? `That one gets ${k[1] > 0 ? "steeper" : "flatter"}. Here every step is the same.` : `That one gets ${k[1] > 0 ? "steeper" : "flatter"}, so its steps ${stR(k[1])}. Here they ${stR(a[1])}.`;

/* ---------- the two rows that make a name ---------- */
const rowWay = (d, it, lab) => rowKeep(lab || `${cap(it)} is`, d > 0 ? "u" : "d", [["u", "increasing", d > 0 ? null : "Read it from left to right."], ["d", "decreasing", d < 0 ? null : "Read it from left to right."]]);
function rowRate(d, t, it, D, lab){
  /* the usual mix-up: what gets bigger or smaller is the amount, not its steps. (The steps themselves are in the explanation that follows) */
  const say = "Look at how big each step is.", up = d > 0 ? `It is ${it} that gets bigger, not the steps.` : say, dn = d < 0 ? `It is ${it} that gets smaller, not the steps.` : say;
  return rowKeep(lab || "at", t > 0 ? "i" : t < 0 ? "s" : "c", [["i", "an increasing rate", t > 0 ? null : up], ["s", "a decreasing rate", t < 0 ? null : dn], ["c", "a constant rate", t === 0 ? null : say]]);
}

/* ---------- trips ----------
   parts [seconds, speed at the start, speed at the end, which way]. A part where the speed changes is a curve; every other part is straight */
const WHO = [["Mia", "she", "her", "home", "rides", "ride"], ["Leo", "he", "his", "home", "jogs", "jog"], ["Zara", "she", "her", "home", "rides", "ride"], ["Noah", "he", "his", "home", "rides", "ride"]];
const VEH = [["A bus", "it", "its", "the first stop", "drives", "drive"], ["A tram", "it", "its", "the depot", "goes", "go"], ["A train", "it", "its", "the station", "goes", "go"]];
/* the shapes of a trip, as [kind, way, slow]: f faster, s steady, d slowing down, w waiting */
const TSH = {
  a:[["f1", "s1", "d1"], ["s1", "d1", "w"], ["f1", "s1", "w"]],
  b:[["f1", "s1", "d1", "w"], ["f1", "d1", "w", "s-1"], ["s1", "d1", "w", "f1"]],
  c:[["f1", "s1", "d1", "w", "s-1"], ["s-1", "d-1", "w", "f1"], ["f1", "d1", "w", "f-1", "s-1"]],
  d:[["f1", "s1", "d1", "w", "f-1", "d-1"], ["f-1", "s-1", "d-1", "w", "f1"], ["f1", "s1", "D1", "o1", "d1"]]
};
function tripR(li, pickS){
  const sh = pickS || pick(TSH["abcd"[li]]), away = sh[0].endsWith("-1"), ped = Math.random() < .6 || away || sh.some(z => z.endsWith("-1")), W = pick(ped ? WHO : VEH), jog = W[4] === "jogs", V = ped ? jog ? 3 : pick([5, 6]) : pick([10, 15]), P = [];
  /* f and d: from 0 to V. If the part next to one of them isn't steady, it is still smooth where it can be */
  sh.forEach(z => { const k = z[0], d = z.endsWith("-1") ? -1 : 1, T = 20; if(k === "f") P.push([T, 0, V, d]); else if(k === "d") P.push([T, V, 0, d]); else if(k === "s") P.push([pick([20, 30]), V, V, d]); else if(k === "w") P.push([pick([10, 20]), 0, 0, 0]); else if(k === "D") P.push([T, V, V / 2, d]); else if(k === "o") P.push([30, V / 2, V / 2, d]); });
  /* the last part of a trip that slows down after a slower part starts from the slower speed */
  for(let i = 1; i < P.length; i++) if(sh[i][0] === "d" && sh[i - 1][0] === "o") P[i][1] = V / 2;
  const dd = p => p[3] * (p[1] + p[2]) / 2 * p[0]; let d0 = 0, z = 0, lo = 0; P.forEach(p => { z += dd(p); lo = Math.min(lo, z); }); if(lo < -1e-9) d0 = -lo + (away && Math.random() < .5 ? 0 : 0);
  let m = d0, q = d0; P.forEach(p => { q += dd(p); m = Math.max(m, q); }); const [Y0, yg] = topR(m, 7), Y = m > Y0 - yg * .9 ? r6(Y0 + yg) : Y0, X = P.reduce((a, p) => a + p[0], 0), C = { id:`t${++nR}`, lv:"", t:"", who:W[0], he:W[1], his:W[2], from:W[3], verb:W[4], vb:W[5], ped, d0, parts:P, sh, X, Y, yg, xg:10, ax:`Distance from ${W[3]} (m)`, say:"" };
  HC.TRIP.push(C); const R = HC.derive({ tab:3, id:C.id }); HC.TRIP.pop(); R.X = X; R.xg = 10; return R;
}
const KWR = { faster:"speeding up", slower:"slowing down", steady:"going at a steady speed", stop:"not moving" }, kpR = p => p.k === "stop" ? null : [p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0];
/* its graph: the parts have letters, and a dotted line where one part changes to the next. col: curved parts in purple (once it is checked) */
function tripPic(R, col, o){
  const C = R.C, X = R.X, pl = Object.assign({ win:[0, X, 0, C.Y], xg:10, yg:C.yg, xe:X > 100 ? 2 : 1, sq:clamp(420 / (X / 10), 26, 60), sqy:clamp(220 / (C.Y / C.yg), 24, 44), fs:12.5, xt:"Time (s)", yt:C.ax, aria:"A distance–time graph with lettered parts" }, o || {});
  const L = o && o.steps ? [stepsR(Array.from({ length:X / 10 + 1 }, (_, i) => i * 10), Array.from({ length:X / 10 + 1 }, (_, i) => r6(R.f(i * 10))), "at")] : []; L.push(...R.P.flatMap(p => { const cur = p.k === "faster" || p.k === "slower"; return [{ fn:R.f, from:p.t0, to:p.t1, c:col && cur ? PURR : TEA, sw:3.4 }]; }));
  L.push({ raw:g => R.P.map((p, i) => `${i ? `<path d="M${f1q(g.X(p.t0))} ${f1q(g.Y(0))}V${f1q(g.Y(C.Y))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>` : ""}<text x="${f1q(g.X((p.t0 + p.t1) / 2))}" y="${f1q(g.Y(C.Y) + g.f * 1.35)}" font-size="${g.f + 3}" font-weight="800" text-anchor="middle" class="halo ui" fill="${BLUR}">${p.n}</text>`).join("") });
  L.push({ dots:R.P.map(p => [p.t0, p.d0]).concat([[R.T, R.end]]), c:INKR, r:3.4 });
  return gridF(pl, L);
}

/* ---------- containers that a steady tap fills ----------
   r the inside radius at each height (0 the bottom, 1 the top) · k its kind, or two kinds with where one changes to the other */
const JARS = {
  straight:{ nm:"a glass with straight sides", r:() => .62, k:[[1, 0]] },
  tall:{ nm:"a narrow glass with straight sides", r:() => .36, k:[[1, 0]] },
  cone:{ nm:"a jar that gets narrower towards the top", r:h => .94 - .72 * h, k:[[1, 1]] },
  wide:{ nm:"a glass that gets wider towards the top", r:h => .22 + .72 * h, k:[[1, -1]] },
  bottle:{ nm:"a bottle with straight sides and a narrow neck", r:h => h < .58 ? .6 : .6 - .44 * (1 - Math.cos((h - .58) / .5 * Math.PI)) / 2, k:[[1, 0], [1, 1]] },
  round:{ nm:"a round vase", r:h => .3 + .58 * Math.sin(Math.PI * clamp(h * .94 + .03, 0, 1)), k:[[1, -1], [1, 1]] },
  waist:{ nm:"a vase with a narrow middle", r:h => .86 - .56 * Math.sin(Math.PI * h), k:[[1, 1], [1, -1]] }
};
/* the depth as it fills: time from 0 to 1, depth from 0 to 1 */
function fillR(id){ const J = JARS[id]; if(J.f) return J.f; const n = 240, V = [0]; for(let i = 1; i <= n; i++){ const r = J.r((i - .5) / n); V.push(V[i - 1] + r * r / n); } const T = V[n]; J.f = t => { const v = clamp(t, 0, 1) * T; let i = 1; while(i < n && V[i] < v) i++; return (i - 1 + (v - V[i - 1]) / (V[i] - V[i - 1])) / n; }; return J.f; }
/* where it changes from one kind to the other, as a time */
const turnJ = id => { const J = JARS[id], h = id === "bottle" ? .58 : .5, f = fillR(id); let a = 0, b = 1; for(let i = 0; i < 40; i++){ const m = (a + b) / 2; f(m) < h ? a = m : b = m; } return a; };
function jarS(id, o){
  o = o || {}; const J = JARS[id], H = 118, W = 122, tp = 20, y = h => tp + H * (1 - h), x = r => W / 2 + r * 46, n = 36, P = Array.from({ length:n + 1 }, (_, i) => i / n), fl = o.fill == null ? .3 : o.fill;
  const side = (a, b) => P.filter(h => h >= a - 1e-9 && h <= b + 1e-9), q = (L, s) => L.map(h => `${f1q(x(s * J.r(h)))} ${f1q(y(h))}`).join("L"), wl = side(0, fl);
  return `<svg class="pcPic jarS" viewBox="0 0 ${W} ${H + tp + 8}" role="img" aria-label="${esc(cap(J.nm))}">${fl ? `<path d="M${q(wl, 1)}L${q(wl.slice().reverse(), -1)}Z" fill="#7cc4f0"/>` : ""}<path d="M${q(P.slice().reverse(), -1)}L${q(P, 1)}" fill="none" stroke="#475569" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${W / 2 - 17} ${3}h13q6 0 6 7v5h-6v-4q0-2-3-2h-10z" fill="#94a3b8"/>${fl ? `<path d="M${W / 2 - 1} 15V${f1q(y(fl))}" stroke="#55b3ea" stroke-width="3"/>` : ""}</svg>`;
}
