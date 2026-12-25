/* =====================================================================
   HOW IS IT CHANGING? — two questions make the name. Which way does it
   go? What do its steps do? Constant rates with their units, names and
   what they mean, trips with straight and curved parts, and the rate of
   change of direct and inverse variation.
   ===================================================================== */
const STEPW = "The orange lines are the steps: how much it changes each time.";
const factS = C => C.it.replace(/^./, m => m.toUpperCase());
/* why a name is right: the way, then the steps */
const whyNm = (C, D) => { const [d, t] = C.K || [Math.sign(C.m), 0]; return `${factS(C)} goes ${upR(d)}. Its steps ${stR(t)}${D ? `: ${listR(D)}` : ""}. So it is ${nmRB(d, t)}.`; };
const ptW = (C, o) => boardV(C, o.level, Object.assign({ key:C.fam }, o));

/* ---------- which way, and what the steps do (Sweet) ---------- */
function hcWay(level){
  const C = storyR(kindR("way" + level)), D = HC.difs(C.ys), [d, t] = C.K;
  return FORMQ(ptW(C, { level, cat:"hc-way", q:`${C.say} ${STEPW}`, why:() => whyNm(C, D) }), [
    rowKeep(`${factS(C)} goes`, d > 0 ? "u" : "d", [["u", "up", "Read the graph from left to right."], ["d", "down", "Read the graph from left to right."]]),
    rowKeep("Its steps", t > 0 ? "b" : "s", [["b", "get bigger", "Read the steps in order, from left to right."], ["s", "get smaller", "Read the steps in order, from left to right."], ["c", "stay the same", "Read the steps in order, from left to right."]])]);
}
/* ---------- the name: from the graph with its steps, or (from Medium) the graph alone ---------- */
function hcName(level){
  const K = kindR("nm" + level, true), con = K[1] === 0, C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), D = R.D, [d, t] = K; if(con) C.K = K;
  const o = { cat:"hc-name", key:C.fam, q:`${C.say} How is ${C.it} changing?`, why:() => whyNm(C, D) }, mk = con ? boardC(C, level, true, o) : ptW(C, Object.assign({ level }, o));
  return FORMQ(mk, [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}
/* ---------- the name, from a table: work the steps out first ---------- */
function hcTab(level){
  const gap = level === "spicy" && Math.random() < .35, K = gap ? pick(CONK) : kindR("tb" + level, true), C = K[1] === 0 ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), [d, t] = K; let xs = R.xs, ys = R.ys; C.K = K;
  /* near miss: the values along the top aren't the same distance apart */
  if(gap){ const I = [0, 1, 2, 4, 6].filter(i => i < xs.length); xs = I.map(i => xs[i]); ys = I.map(i => ys[i]); const D = HC.difs(ys);
    return FORMQ({ cat:"hc-name", key:C.fam, q:`${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => `Look along the top first: ${xs.slice(0, 3).map(x => vs(x)).join(", ")}, and then ${xs.slice(3).map(x => vs(x)).join(", ")}. The later steps are for twice as long. ${cap(everyR(C))}, ${C.it} changes by the same amount: ${valR(C, Math.abs(r6(C.m * C.dx)))}. So it is ${nmRB(d, 0)}.` },
      [rowWay(d, C.it), rowKeep("at", "c", [["i", "an increasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["s", "a decreasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["c", "a constant rate", null]])]); }
  const D = HC.difs(ys), v = K[1] === 0 ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "row", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "size", "name"] });
  return FORMQ(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-name", key:C.fam, same:false, q:`${C.say}${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => whyNm(C, D) }), [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}

/* ---------- a constant rate: how much, in which units, which way ---------- */
const uC = C => C.$ ? "dollars" : C.u === "%" ? "%" : C.u;
function hcRate(level){
  const li = LVN[level], sw = level === "sweet", C = conR((c, z) => z.fam !== "air" && (sw ? c.dx === 1 && isInt(c.m) : !/^pay/.test(z.fam) && (level === "mild" ? c.dx > 1 && isInt(c.m) || z.fam === "candle2" : level === "medium" ? !["fuel"].includes(z.fam) && c.dx > 1 : ["fuel", "bamboo", "candle2", "drain", "pump", "batt"].includes(z.fam)))), R = derR(C), a = Math.abs(C.m), st = Math.abs(r6(C.m * C.dx)), d = Math.sign(C.m), U = uC(C), one = C.x1, sayA = `${C.$ ? money(a) : vs(a, 3) + (C.u === "%" ? "%" : NBR + C.u)} every ${one}`;
  const F1 = F(a, { w:"co", neg:true, frac:false, al:"the size of the rate", slips:slipL(a, [C.dx === 1 ? null : [st, `That is how much it changes ${everyR(C)}, not every ${one}.`], C.c ? [C.c, `That is where it starts. How much does it change every ${one}?`] : null, R.ys[R.n] === 0 ? null : [Math.abs(R.ys[R.n]), `That is the last value. How much does it change every ${one}?`], [r6(st * C.dx), `Divide by ${vs(C.dx)}, not multiply.`], C.dx === 1 ? null : [r6(1 / a), `Divide the other way round: ${vs(st)} ÷ ${vs(C.dx)}.`]].filter(Boolean)), nudges:[{ x:-a, msg:"The minus sign says that it goes down. Type only the size of the rate here, and choose “decreasing” below." }] });
  const why = () => `${C.dx === 1 ? `Every ${one}, it goes ${upR(d)} by ${valR(C, a)}` : `${cap(everyR(C))}, it goes ${upR(d)} by ${valR(C, st)}, and ${NW(`${vs(st)} ÷ ${vs(C.dx)} = ${vs(a, 3)}`)}`}. ${factS(C)} is ${DNR[d]} at a constant rate of ${NW(sayA)}.`;
  const per = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} every ${one}`, wr = `${C.xn} for every ${C.$ ? "dollar" : C.u === "%" ? "1%" : { cm:"centimetre", m:"metre", L:"litre", kL:"kilolitre", "°C":"degree", pages:"page" }[C.u] || C.u}`, ex = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} in total`;
  const rows = [Object.assign({}, rowNum("The rate is", a, null), { field:Object.assign(F1, sw ? { unit:C.$ ? `dollars every ${one}` : `${C.u}${C.u === "%" ? "" : ""} every ${one}` } : {}) })];
  if(!sw) rows.push(rowPick("measured in", [[per], [wr, `That turns the rate upside down. ${factS(C)} is up the side, so its unit comes first.`], [ex, `A rate compares two amounts: how much for every ${one}.`]]));
  rows.push(rowWay(d, C.it));
  const n = Math.min(R.n, 4) + 1;
  return FORMQ(boardC(C, level, false, { cat:"hc-rate", key:C.fam, calc:true, only2:["draw", "step", "row", "rate"], q:`${C.say}${inQR(tabR(C, R.xs.slice(0, n), R.ys.slice(0, n)))}At what rate is ${C.it} changing?`, why }), rows);
}

/* ---------- steps in a table: fill them in ---------- */
function hcSteps(level){
  const K = kindR("st" + level), C = storyR(K, z => !["loan", "views"].includes(z.fam)), D = HC.difs(C.ys), n = Math.min(C.ys.length, 6), xs = C.ys.slice(0, n).map((_, i) => r6(i * C.dx)), ys = C.ys.slice(0, n), [d, t] = C.K, sw = level === "sweet", fields = [];
  const box = (ans, o) => { fields.push(F(ans, Object.assign({ w:"co", neg:true }, o))); return `@${fields.length - 1}@`; };
  /* Sweet: the steps. Mild: one step and one value are missing as well */
  const hideV = sw ? -1 : rnd(2, n - 2), stepB = i => { const a = Math.abs(D[i]); return box(a, { al:`the step from ${vs(xs[i])} to ${vs(xs[i + 1])}`, slips:slipL(a, [[ys[i + 1], "That is the value. The step is how much it changes from the one before."], [r6(ys[i] + ys[i + 1]), "Subtract: how far is it from one value to the next?"]]), nudges:[{ x:-a, msg:"Type how big the step is, without the minus sign." }] }); };
  const T = `<table class="tq bw stT"><tr><th>${cap(C.xn)}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map((y, i) => `<td>${i === hideV ? box(y, { al:`the value at ${vs(xs[i])}`, slips:slipL(y, [[r6(ys[i - 1] - (ys[i] - ys[i - 1])), `${factS(C)} goes ${upR(d)}, so ${d > 0 ? "add" : "take away"} the step.`], [Math.abs(D[i - 1]), "That is the step. Use it to find the next value."]]) }) : vs(y)}</td>`).join("")}</tr><tr class="stR"><th>Step</th><td class="no"></td>${ys.slice(1).map((_, i) => `<td>${!sw && (i === hideV - 1 || i !== hideV && i % 2) ? vs(Math.abs(D[i])) : stepB(i)}</td>`).join("")}</tr></table>`;
  const it = NUMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, view:"How Is It Changing?", only2:["draw", "steps", "size", "name"], cat:"hc-steps", key:C.fam, q:`${C.say} Fill in the table. A step is how much it changes from one value to the next.`, why:() => whyNm(C, D.slice(0, n - 1)) }), fields, T); it.wideTab = true; return it;
}

/* ---------- constant, or not? lists of numbers ---------- */
function hcConst(level){
  const mild = level !== "sweet", mk = { up:() => { const a = rnd(2, 9), s = pick([3, 4, 5, 6, 8]); return [0, 1, 2, 3, 4].map(i => a + s * i); }, dn:() => { const s = pick([3, 4, 5, 7]), a = s * 5 + rnd(0, 9); return [0, 1, 2, 3, 4].map(i => a - s * i); }, dbl:() => { const a = pick([2, 3, 5]); return [1, 2, 4, 8, 16].map(v => v * a); }, grow:() => { const a = rnd(1, 6), s = rnd(1, 3); let v = a; return [v].concat([1, 2, 3, 4].map(i => v += s * i)); }, slow:() => { const a = rnd(0, 9); let v = a; return [v].concat([12, 8, 4, 2].map(i => v += i)); }, half:() => { const a = pick([48, 80, 64]); return [1, 2, 4, 8, 16].map(i => a / i); }, drop:() => { let v = rnd(60, 80); return [v].concat([3, 6, 9, 12].map(i => v -= i)); } };
  const L = z => z.map(v => vs(v)).join(", "), a = o => Math.abs(o);
  if(!mild){ const rows = [[L(mk.up()), "c"], [L(mk.dn()), "c"], [L(mk.dbl()), "n"], [L(mk[pick(["slow", "half"])]()), "n"]]; return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. Is each one changing at a constant rate?", why:() => "A constant rate means that every step is the same. Find the steps between the numbers. Going down by the same amount each time is a constant rate too.", nudge:"Find the step from each number to the next." }, rows, [["c", "constant"], ["n", "not constant"]]); }
  const rows = [[L(mk[pick(["up", "dn"])]()), "c"], [L(mk.grow()), "i"], [L(mk.drop()), "i"], [L(mk.slow()), "s"], [L(mk.half()), "s"]].slice(0, 5); return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. What is the rate of change of each one?", why:() => "Look at how big the steps are, not at which way the numbers go. Steps that get bigger are an increasing rate, even when the numbers go down.", nudge:"Find the steps first. Are they getting bigger, or smaller?" }, rows, [["i", "increasing"], ["s", "decreasing"], ["c", "constant"]]);
}

/* ---------- which graph shows the story? ---------- */
function hcGraph(level){
  const con = Math.random() < .25, K = con ? pick(CONK) : kindR("gr" + level), C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K, z => !z.tool || !["loan"].includes(z.fam)); C.K = K;
  const W = con ? [[K[0], 1], [K[0], -1], [-K[0], 0]] : [[K[0], -K[1]], [-K[0], K[1]], Math.random() < .5 ? [K[0], 0] : [-K[0], -K[1]]], sayD = con ? "" : C.tl || ["ramp", "rocket", "typing", "brake", "pie", "widen"].includes(C.fam) ? level === "sweet" ? ` ${factS(C)} goes ${upR(K[0])}, and its steps ${stR(K[1])}.` : ` ${factS(C)} is ${nmRB(...K)}.` : "";
  const v = con ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "name"] });
  return MC(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-graph", key:C.fam, gph:true, q:`${C.say}${sayD} Which graph could show ${C.it}?`, opts:[mgR(K)].concat(W.map(mgR)), whys:[null].concat(W.map(k => whyK(k, K, C.it))), why:() => whyNm(C) }));
}
/* ---------- what does the name mean? ---------- */
function hcMean(level){
  const C = storyR(kindR("mn" + level), z => { const c = z.tool ? z.mk() : 1; return c === 1 || !!c.mean; }), D = HC.difs(C.ys), [d, t] = C.K, M4 = d < 0 && t < 0 || d > 0 && t < 0 ? null : null;
  return MC(ptW(C, { level, cat:"hc-mean", q:`${C.say} ${factS(C)} is ${nmRB(d, t)}. What does that mean?`, opts:[C.mean[0], C.mean[1], C.mean[2]], whys:[null, `The steps ${stR(t)}: ${listR(D)}.`, d > 0 ? t < 0 ? `“A decreasing rate” is about the steps. ${factS(C)} still goes up, by less each time.` : `The steps ${stR(t)}: ${listR(D)}.` : `The first word says which way it goes: ${DNR[d]}.`], why:() => `“${cap(DNR[d])}”: ${C.it} goes ${upR(d)}. “At ${RNR[t]}”: its steps ${stR(t)}.` }));
}

/* ---------- where does it change fastest? ---------- */
/* S: an S-shaped story, or a curve that only bends one way; four places on it */
function hcFast(level){
  const C = level === "sweet" ? storyR(kindR("fs")) : pick([HC.VAR.find(z => z.id === "sun"), HC.VAR.find(z => z.id === "tide"), null]) || storyR(kindR("fs" + level)), R = derR(C), n = R.n, f = R.f, X = R.X, S = C.part, e = X * .015, sl = x => Math.abs(f(Math.min(x + e, X)) - f(Math.max(x - e, 0)));
  const at = S ? C.id === "sun" ? [.1, .5, .8, .97] : [.07, .5, .78, .97] : [.05, .36, .68, .95], xs = at.map(q => q * X), sp = xs.map(sl), best = sp.indexOf(Math.max(...sp)), hi = xs.map(f).indexOf(Math.max(...xs.map(f))), lt = i => "ABCD"[i];
  const [Yt, yg] = topR(Math.max(...R.ys) * 1.06, 8), pl = plR(C, R, { win:[0, X, 0, Yt], yg, xt:C.xt || cap(C.xn) }), LB = c => ({ raw:g => xs.map((x, i) => { const up = i && f(x) > f(xs[Math.max(0, i - 1)]) ? 1 : 0, r = i === best && c; return `<circle cx="${f1q(g.X(x))}" cy="${f1q(g.Y(f(x)))}" r="6" fill="${r ? GRNR : INKR}" stroke="#fff" stroke-width="2"/><text x="${f1q(g.X(x) + (R.d > 0 ? -11 : 11))}" y="${f1q(g.Y(f(x)) - 9)}" font-size="19" font-weight="800" text-anchor="${R.d > 0 ? "end" : "start"}" class="halo ui" fill="${r ? GRNR : INKR}">${lt(i)}</text>`; }).join("") });
  const pic = c => gridF(Object.assign({ aria:"The graph of the story, with four places marked A, B, C and D" }, pl), [early(level) || c ? stepsR(R.xs, R.ys, "at") : null, { fn:f, from:0, to:X, c:TEA, sw:3.2 }, LB(c)].filter(Boolean));
  const low = sp.indexOf(Math.min(...sp));
  return withS(MC({ cat:"hc-fast", key:"f" + C.id, row:true, keep:true, q:`${C.say} Where is ${C.id === "sun" ? "the height" : C.it} changing fastest?`, pic:pic(false), pic2:() => pic(true), opts:["A", "B", "C", "D"], right:best, whys:xs.map((x, i) => i === best ? null : i === hi && R.d > 0 ? `That is where the graph is highest. Look for where it is steepest.` : i === hi ? `That is where ${C.it} is biggest. But the graph isn’t steepest there.` : i === low ? "The graph is flattest there, so the steps are smallest." : "The graph is steeper somewhere else."), why:() => `Fastest means steepest: the steps are biggest near ${lt(best)}. How high the graph is doesn’t matter.` }), { lowI:low });
}

/* ---------- trips ---------- */
const S3 = (R, o) => Object.assign({ eng:null, mq:null, pic:tripPic(R, false, { steps:o.steps }), pic2:() => tripPic(R, true, { steps:true }) }, o);
const sayP = p => p.k === "stop" ? `Part ${p.n} is flat: the distance doesn’t change` : p.k === "steady" ? `Part ${p.n} is a straight line, so the speed is steady` : `Part ${p.n} is a curve that gets ${p.k === "faster" ? "steeper" : "flatter"}`;
function hcTrip(level){
  const li = LVN[level], R = tripR(li), C = R.C, W = R.P.map(p => p.k), sp = { faster:"f", steady:"s", slower:"d", stop:"w" };
  return SORTQ(S3(R, { steps:early(level), keep:true, cat:"hc-trip", key:C.sh.join(""), q:`The graph shows a trip. What is ${C.who.replace(/^A /, "the ")} doing in each part?`, nudge:"Straight, or curved? Then: does it get steeper, or flatter?", why:() => "Straight is a steady speed. A curve that gets steeper is speeding up, and one that gets flatter is slowing down. Flat is not moving." }), R.P.map(p => [`Part ${p.n}`, sp[p.k]]), [["f", "speeding up"], ["s", "steady speed"], ["d", "slowing down"], ["w", "not moving"]]);
}
/* the sentence for a part */
function sentT(R, i){
  const p = R.P[i], C = R.C, he = C.he, He = cap(he), h = C.from, v = C.ped, first = i === 0, last = i === R.P.length - 1, z = C.sh[i][0], nxt = R.P[i + 1], away = p.dir > 0, ends = !nxt || nxt.k === "stop", V = C.verb;
  if(p.k === "stop") return `${He} stops for a while.`;
  if(z === "D") return `${He} slows down, but ${he} doesn’t stop.`;
  if(z === "o") return `${He} goes on at a slower, steady speed.`;
  if(p.k === "faster") return `${first ? `${He} sets off` : `${He} starts moving again`}${away ? `, away from ${h}` : v ? `, back towards ${h}` : ""}, and gets faster and faster.`;
  if(p.k === "steady") return `${He} ${V} ${away ? `away from ${h}` : `towards ${h}`} at a steady speed.`;
  return away ? `${He} slows down${ends ? " and stops" : ""}, still going away from ${h}.` : `${He} slows down${ends ? " and stops" : ""} as ${he} comes towards ${h}.`;
}
const missT = R => (a, z) => { const p = R.P[a]; return z.hill ? "The graph isn’t a picture of the road. It shows how far away " + R.C.he + " is." : `${sayP(p)}${p.k === "stop" ? "" : p.dir > 0 ? `. It goes up, so ${R.C.he} is getting further from ${R.C.from}` : `. It goes down, so ${R.C.he} is coming back towards ${R.C.from}`}.`; };
function hcStory(level){
  const li = LVN[level], R = tripR(li), C = R.C, L = R.P.map((p, i) => ({ h:sentT(R, i), k:kpR(p) })), He = cap(C.he), more = li < 2 ? [] : [{ h:C.ped ? `${He} ${C.verb} up a steep hill.` : `${He} ${C.verb} up a steep hill.`, hill:true }];
  return ORDQ(S3(R, { steps:early(level), cat:"hc-story", key:"o" + C.sh.join(""), q:`This is a trip. Put its story in order: what happens in part A, then in part B, and so on?${li < 2 ? "" : " One sentence doesn’t belong."}`, why:() => `Read one part at a time. Does it go up (away), down (coming back) or stay flat? Is it straight, or does it bend?` }), L, more, { miss:missT(R) });
}

/* ---------- 10 km/h more: inverse variation changes by less and less ---------- */
const DRV = [[10, 20], [20, 30], [30, 40], [30, 50], [40, 60], [50, 60], [50, 100], [60, 100], [60, 120], [20, 40]], INVS = [
  { id:"drive", k:600, say:"A trip is 10 km long.", x:v => `${v} km/h`, X:"Speed (km/h)", Y:"Time (min)", u:"min", it:"the time", more:"10 km/h more", pairs:[[[10, 20], [50, 60]], [[20, 30], [50, 60]], [[10, 20], [30, 40]], [[20, 30], [30, 40]]], win:[0, 120, 0, 60], xg:10, yg:10, how:([a, b]) => `From ${a} km/h to ${b} km/h` },
  { id:"bill", k:60, say:"Some friends share a $60 bill equally.", x:v => plur(v, "person", "people"), X:"Number of people", Y:"Each pays ($)", $:true, it:"what each person pays", more:"1 more person", pairs:[[[2, 3], [5, 6]], [[2, 3], [4, 5]], [[3, 4], [5, 6]], [[1, 2], [4, 5]]], win:[0, 12, 0, 60], xg:1, yg:10, how:([a, b]) => `From ${a} ${a === 1 ? "person" : "people"} to ${b}` },
  { id:"hall", k:240, say:"Volunteers put out 240 chairs. They share the work equally.", x:v => plur(v, "volunteer", "volunteers"), X:"Number of volunteers", Y:"Chairs each", u:"chairs", it:"the number of chairs each", more:"1 more volunteer", pairs:[[[2, 3], [5, 6]], [[3, 4], [5, 6]], [[2, 3], [4, 5]], [[1, 2], [4, 5]]], win:[0, 12, 0, 240], xg:1, yg:40, how:([a, b]) => `From ${a} ${a === 1 ? "volunteer" : "volunteers"} to ${b}` }
];
function hcTen(level){
  const Z = pick(level === "mild" ? INVS.slice(0, 2) : INVS), P = pick(Z.pairs), f = x => Z.k / x, s = P.map(([a, b]) => r6(f(a) - f(b))), m = v => Z.$ ? money(v) : `${vs(v)}${NBR}${Z.u}`, g = early(level);
  const pl = { win:Z.win, xg:Z.xg, yg:Z.yg, sq:Z.xg === 10 ? 34 : 34, sqy:34, fs:12.5, xt:Z.X, yt:Z.Y, yf:Z.$ ? money : null, xe:Z.xg === 10 ? 2 : 1 }, bars = () => ({ raw:gg => P.map(([a, b]) => `<path d="M${f1q(gg.X(a))} ${f1q(gg.Y(f(a)))}H${f1q(gg.X(b))}" stroke="${ORA}" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/><path d="M${f1q(gg.X(b))} ${f1q(gg.Y(f(a)))}V${f1q(gg.Y(f(b)))}" stroke="${ORA}" stroke-width="4.6" fill="none"/>`).join("") }), pic = b => gridF(Object.assign({ aria:`The graph of an inverse variation: ${Z.Y} against ${Z.X}` }, pl), [{ fn:f, from:Z.k / Z.win[3], to:Z.win[1], c:"#0369a1", sw:3.2 }, b ? bars() : null, { dots:P.flat().map(x => [x, f(x)]), c:"#0369a1", r:4.6 }].filter(Boolean));
  const fld = i => rowNum(`${Z.how(P[i])} ${Z.id === "hall" ? "is" : "saves"}`, s[i], { w:"co", unit:Z.$ ? null : Z.id === "hall" ? "fewer chairs each" : Z.u, post:"", slips:slipL(s[i], [[f(P[i][1]), `That is the new amount. How much less is it than ${m(f(P[i][0]))}?`], [f(P[i][0]), `That is the amount before. How much less is it after?`], [P[i][1] - P[i][0], `That is how far it goes along the bottom. Find the change up the side.`]]) }, Z.$ ? { pre:() => "$" } : {});
  const o = Object.assign(Z.id === "hall" ? { mq:null } : hcQ({ tab:4, kind:"q", id:Z.id, lvl:"b" }, { start:"one", stop:"one", after:true, same:false, only2:["one", "pairA", "pairB", "row", "name", "why"] }), { view:"How Is It Changing?", cat:"hc-ten", key:Z.id, calc:true, pic:level === "spicy" ? "" : pic(g), pic2:level === "spicy" ? null : () => pic(true), q:`${Z.say}${level === "spicy" ? Z.id === "drive" ? " At 10 km/h it takes 60 minutes. The time varies inversely as the speed." : "" : ` The graph shows ${Z.it}.`} Is ${Z.more} always worth the same?`, why:() => `${m(f(P[0][0]))} to ${m(f(P[0][1]))} is ${m(s[0])}. ${m(f(P[1][0]))} to ${m(f(P[1][1]))} is only ${m(s[1])}. This is an inverse variation: ${Z.it} is ${nmRB(-1, -1)}, so the same change along the bottom matters less and less.` });
  return FORMQ(o, [fld(0), fld(1), rowRate(-1, -1, Z.it, null, `So ${Z.it} is decreasing at`)]);
}

/* ---------- direct and inverse variation: the rate of change of each ---------- */
function hcVs(level){
  const k = pick([12, 24, 36, 60]), m = pick([2, 3, 4, 5]), xs = [1, 2, 3, 4], D = xs.map(x => m * x), I = xs.map(x => k / x), T = tabQ([[X_].concat(xs.map(x => vs(x))), [vrH(DIRV(m))].concat(D.map(v => vs(v))), [vrH(INVV(k))].concat(I.map(v => vs(v)))]), dI = HC.difs(I);
  return FORMQ({ cat:"hc-vs", key:"vs", q:`One of these is a direct variation, and one is an inverse variation. How does each one change as ${X_} goes up by 1?`, pic:T, why:() => `Direct: ${m}, ${m}, ${m}, always the same step up. Inverse: ${listR(dI)}, a smaller step down each time. That is true for every direct variation and every inverse variation where ${K_} is positive.` }, [
    rowKeep(`${vrH(DIRV(m))} is`, "a", [["a", "increasing at a constant rate"], ["b", "increasing at an increasing rate", `The values get bigger, but the step is ${m} every time.`], ["c", "decreasing at a decreasing rate", "Read its row from left to right: it goes up."]]),
    rowKeep(`${vrH(INVV(k))} is`, "c", [["a", "decreasing at a constant rate", `Its steps are ${listR(dI)}. They aren’t the same.`], ["b", "decreasing at an increasing rate", `Its steps are ${listR(dI)}. They get smaller.`], ["c", "decreasing at a decreasing rate"]])]);
}

/* ---------- which number could come next? ---------- */
function hcNext(level){
  const C = storyR(kindR("nx" + level), z => ["tea", "cold", "typing", "widen", "pie", "charge", "pages", "savemore", "cliff", "ramp", "car", "germs", "lolly"].includes(z.fam)), n = Math.min(4, C.ys.length - 2), ys = C.ys.slice(0, n + 1), D = HC.difs(ys), [d, t] = C.K, last = Math.abs(D[n - 1]), a = Math.abs(D[0]), g = Math.max(1, Math.round(Math.abs(Math.abs(D[n - 1]) - Math.abs(D[n - 2])))), y = ys[n];
  const ok = r6(y + d * Math.max(t > 0 ? last + g : last - g > .4 ? last - g : last * .5, .5)), same = r6(y + d * last), wr = r6(y + d * (t > 0 ? Math.max(last - g * 1, last / 2) : last + 2 * g)), op = r6(y - d * Math.max(last * .8, 1)), rn = v => isInt(ys[0]) && isInt(D[0]) ? Math.round(v) : r6(Math.round(v * 10) / 10), O = [ok, same, wr, op].map(rn); if(new Set(O).size < 4 || O.some(v => v < 0 || C.u === "%" && v > 100)) return null; const stp = v => Math.abs(r6(v - y)); if((t > 0 ? stp(O[0]) <= last : stp(O[0]) >= last) || (t > 0 ? stp(O[2]) >= last : stp(O[2]) <= last)) return null;
  const xs = ys.map((_, i) => r6(i * C.dx)), T = `<table class="tq"><tr><th>${cap(C.xn)}</th>${xs.concat(r6((n + 1) * C.dx)).map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map(v => `<td>${vs(v)}</td>`).join("")}<td class="ask">?</td></tr></table>`, U = v => valR(C, v);
  return MC(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "size", "name"], view:"How Is It Changing?", cat:"hc-next", key:C.fam, row:true, q:`${factS(C)} is ${nmRB(d, t)}.${inQR(T)}Which number could come next?`, opts:O.map(U), whys:[null, `That is a step of ${vs(stp(O[1]))}, the same as the one before. The steps ${stR(t)}.`, `That is a step of ${vs(stp(O[2]))}, and the one before was ${vs(last)}. The steps should ${stR(t)}.`, `It goes the wrong way. ${factS(C)} is ${DNR[d]}.`], why:() => `The steps so far are ${listR(D)}. The next one has to be ${t > 0 ? "bigger" : "smaller"} than ${vs(last)}, going ${upR(d)}. ${U(O[0])} is a step of ${vs(stp(O[0]))}.` }));
}

/* ---------- a graph in two parts ---------- */
const nmOpt = (k, a) => [k.join("/"), cap(nmR(...k)), sameK(k, a) ? null : k[0] !== a[0] ? `It goes ${upR(a[0])} in that part.` : `In that part it gets ${a[1] > 0 ? "steeper" : a[1] < 0 ? "flatter" : "neither steeper nor flatter"}.`];
function rowNm(lab, a, o3){ const L = o3 || [a, [a[0], -a[1] || 1], [-a[0], a[1]]], S = L.slice().sort((x, y) => y[0] - x[0] || y[1] - x[1]); return rowKeep(lab, a.join("/"), S.map(k => nmOpt(k, a))); }
function hcTwo(level){
  const jar = Math.random() < .55;
  if(!jar){ const C = pick(["sun", "tide", "hit"].map(id => HC.VAR.find(z => z.id === id))), k = C.part.k; return FORMQ(hcQ({ tab:2, kind:"q", id:C.id, lvl:"c" }, { start:"draw", stop:"steps", view:"How Is It Changing?", only2:["draw", "steps", "nameA", "nameB", "when"], cat:"hc-two", key:C.id, pic:ePic("hc", { tab:2, kind:"q", id:C.id, lvl:"c" }, "draw", { aria:"The graph of the story, in two parts" }), q:`${C.say} The graph has two parts, and the second starts after ${xwR({ x1:C.x1, xn:C.xn }, C.part.at)}.`, why:() => `First ${C.it} is ${nmRB(...k[0])}. Then it is ${nmRB(...k[1])}.` }), [rowNm("In the first part it is", k[0]), rowNm("In the second part it is", k[1])]); }
  const id = pick(["bottle", "round", "waist"]), J = JARS[id], f = fillR(id), k = J.k, tn = turnJ(id), pl = { win:[0, 10, 0, 10], xg:1, yg:1, sq:28, sqy:22, fs:12, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:"The depth of the water against time" }, sp = level === "spicy", ln = c => [{ raw:g => `<path d="M${f1q(g.X(tn * 10))} ${f1q(g.Y(0))}V${f1q(g.Y(10))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5"/>` }, c ? stepsR([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => f(x / 10) * 9.4), "at") : null, { fn:x => f(x / 10) * 9.4, from:0, to:10, c:TEA, sw:3.2 }].filter(Boolean), pic = c => `<div class="jarG">${jarS(id)}${sp && !c ? "" : gridF(pl, ln(c))}</div>`;
  return FORMQ({ cat:"hc-two", key:id, q:`A steady tap fills ${J.nm}. ${sp ? "Think about the depth of the water, from empty to full." : "The graph shows the depth of the water."}`, pic:pic(false), pic2:() => pic(true), why:() => `${{ bottle:"The sides are straight at first, so the depth goes up by the same amount each time. In the neck there is less space, so it goes up faster and faster.", round:"It gets wider up to the middle, so the depth goes up more and more slowly. Then it gets narrower, so the depth goes up faster and faster.", waist:"It gets narrower up to the middle, so the depth goes up faster and faster. Then it gets wider, so the depth goes up more and more slowly." }[id]}` },
    [[0, "At first the depth is"], [1, "Then the depth is"]].map(([i, l]) => rowNm(l, k[i], [[1, 1], [1, 0], [1, -1]])));
}
/* ---------- the same story, told the other way ---------- */
const OPPS = { tower:["how far it has fallen", "The distance fallen"], cliff:["how far it has fallen", "The distance fallen"], loan:["how much they have paid off", "What they have paid off"], lolly:["how many lollies have been eaten", "The number eaten"], pages:["how many pages she has read", "The number of pages read"], tank:["how much the depth has dropped", "The drop"], med:["how much of the medicine has been used up", "The amount used up"] };
function hcOpp(level){
  const C = storyR(pick([[-1, 1], [-1, -1]]), z => !!OPPS[z.fam]), [q, W] = OPPS[C.fam], D = HC.difs(C.ys), [, t] = C.K, O = C.ys.map(y => r6(C.ys[0] - y)), DO = HC.difs(O), xs = C.ys.map((_, i) => r6(i * C.dx)), T = tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(C.ys.map(y => vs(y)))]);
  return FORMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "name"], view:"How Is It Changing?", cat:"hc-opp", key:C.fam, q:`${C.say}${inQR(T)}${factS(C)} is ${nmRB(-1, t)}. Now think about ${q}. How does that change?`, why:() => `${W}: ${O.map(v => vs(v)).join(", ")}. That goes up, by ${listR(DO)}. The steps are the same size as before, so the rate is the same. Only the way it goes is different: it is ${nmRB(1, t)}.` }), [
    rowKeep(`${W} is`, "u", [["u", "increasing", null], ["d", "decreasing", `It starts at 0, and it gets bigger as time goes on.`]]), rowRate(1, t, W.toLowerCase(), DO)]);
}

/* ---------- what went wrong? ---------- */
/* what somebody said, inside the box of a mistake */
const SAYM = (who, t) => `<span class="sayM"><b>${who}:</b> ${t}</span>`;
function hcMis(level){
  const w = pick(PEOPLE), t = pick({ sweet:["flat", "line"], mild:["high", "units", "flat"], medium:["down", "slow", "high"], spicy:["down", "slow", "both"] }[level]);
  if(t === "flat"){ const R = tripR(Math.max(1, LVN[level])), i = R.P.findIndex(p => p.k === "stop"), p = R.P[i], C = R.C; if(i < 0) return null; return MISV("hc-mis", "flat", "The graph shows a trip.", [SAYM(w, `“Part ${p.n} is a straight line, so ${C.who.replace(/^A /, "the ")} is going at a steady speed.”`)], "In a flat part the distance doesn’t change, so there is no movement", [["A straight line means getting faster", "Getting faster makes a curve that gets steeper."], [`Part ${p.n} shows a flat road`, "The graph isn’t a picture of the road. It shows the distance."], ["Nothing went wrong", "How far does it go in that part?"]], () => `A steady speed is a straight line that slopes. In part ${p.n} the distance stays at ${NW(`${vs(p.d0)} m`)}, so ${C.he} isn’t moving.`, { pic:tripPic(R, false), pic2:() => tripPic(R, true) }); }
  if(t === "line"){ const C = conR(c => isInt(c.m) && c.dx === 1), R = derR(C); return MISV("hc-mis", "line", C.say, [SAYM(w, `“It is a constant rate, so ${C.it} stays the same.”`)], `The rate stays the same, but ${C.it} changes by that much every ${C.x1}`, [[`It isn’t a constant rate`, `Every step is ${valR(C, Math.abs(C.m))}. That is a constant rate.`], ["A constant rate means that it goes up", `It can go up or down. What matters is that the steps are the same.`], ["Nothing went wrong", `${factS(C)} goes from ${valR(C, R.ys[0])} to ${valR(C, R.ys[1])} in the first ${C.x1}.`]], () => `A constant rate means the same change every time: here ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "units"){ const C = conR(c => c.dx === 2 && isInt(c.m)), st = Math.abs(C.m * C.dx), U = valR(C, st); return MISV("hc-mis", "units", C.say, [SAYM(w, `“${factS(C)} changes at a rate of ${U} every ${C.x1}.”`)], `That is the change for 2 ${C.xn}. For 1 ${C.x1} it is half as much`, [[`It should be ${C.xn} for every ${C.$ ? "dollar" : "1 " + C.u}`, `The question is how much it changes every ${C.x1}.`], ["The rate isn’t constant", "Every step on the graph is the same."], ["Nothing went wrong", `Look along the bottom: how many ${C.xn} is one step?`]], () => `One step on the graph is 2 ${C.xn}: ${U}. So it is ${NW(`${vs(st)} ÷ 2 = ${vs(Math.abs(C.m))}`)}, or ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "high"){ const C = pick(["sun", "tide"].map(id => HC.VAR.find(z => z.id === id))), sun = C.id === "sun", R = derR(C); return MISV("hc-mis", "high" + C.id, C.say, [SAYM(w, sun ? "“It is growing fastest at the end, because that is where the graph is highest.”" : "“The water is rising fastest at high tide, because that is where the graph is highest.”")], sun ? "Highest is tallest. Fastest is where the graph is steepest, in the middle" : "Highest is deepest. Fastest is where the graph is steepest, in the middle", [[sun ? "It grows fastest at the start, where the graph is lowest" : "It rises fastest at the start, where the graph is lowest", "The first step is small. Look for the biggest step."], [sun ? "It grows at the same rate all the time" : "It rises at the same rate all the time", "Then the graph would be a straight line."], ["Nothing went wrong", "How big are the steps near the end?"]], () => `The steps are ${listR(HC.difs(C.ys))}. The biggest ones are in the middle, where the graph is steepest.`, { pic:picR(C, early(level) ? "at" : null), pic2:() => picR(C, "at") }); }
  if(t === "down"){ const C = storyR([-1, 1]), D = HC.difs(C.ys); return MISV("hc-mis", "down" + C.fam, `${C.say} ${factS(C)} is measured: ${NW(C.ys.slice(0, 5).map(v => vs(v)).join(", "))}${C.ys.length > 5 ? " …" : ""}`, [SAYM(w, "“The numbers go down, so it is decreasing at a decreasing rate.”")], "The numbers go down, but the steps get bigger: it is an increasing rate", [["It should be increasing at a decreasing rate", `${factS(C)} goes down, so “decreasing” comes first.`], ["The numbers go down, so there isn’t a rate", "A rate can go with something that goes down."], ["Nothing went wrong", `Work out the steps: ${NW(`${vs(C.ys[0])} − ${vs(C.ys[1])}`)}, then ${NW(`${vs(C.ys[1])} − ${vs(C.ys[2])}`)}.`]], () => `The steps are ${listR(D)}. ${factS(C)} is ${nmRB(-1, 1)}. The first word is about ${C.it}, and the second is about its steps.`); }
  if(t === "slow"){ const C = storyR([1, -1]), D = HC.difs(C.ys), y = C.ys; return MISV("hc-mis", "slow" + C.fam, `${C.say} ${factS(C)} is increasing at a decreasing rate.`, [SAYM(w, `“The rate is decreasing, so ${C.it} is getting smaller.”`)], `${factS(C)} still goes up. It goes up by less each time`, [["It should say “an increasing rate”, because the numbers go up", `The steps are ${listR(D)}. They get smaller.`], ["It isn’t changing any more", `It still goes up, from ${valR(C, y[y.length - 2])} to ${valR(C, y[y.length - 1])}.`], ["Nothing went wrong", `The values are ${NW(y.slice(0, 4).map(v => vs(v)).join(", "))} …`]], () => `The steps are ${listR(D)}. They get smaller, but every one of them is a step up.`); }
  /* both: a straight line isn't an increasing rate, even when it is steep */
  const C = conR(c => c.m > 0 && isInt(c.m)), R = derR(C); return MISV("hc-mis", "both", C.say, [SAYM(w, `“The graph goes up steeply, so ${C.it} is increasing at an increasing rate.”`)], "It is steep all the way, but it never gets steeper, so the rate is constant", [["It should be “increasing at a decreasing rate”", "Then the graph would get flatter."], ["A steep graph can’t have a rate", "Every graph like this has a rate: how much for every 1 along the bottom."], ["Nothing went wrong", `The steps are ${listR(R.D.slice(0, 4))}. Do they get bigger?`]], () => `The steps are ${listR(R.D.slice(0, 4))}: always the same. Steep means a big rate. Getting steeper means an increasing rate.`, { pic:picR(C, null), pic2:() => picR(C, "at") });
}
