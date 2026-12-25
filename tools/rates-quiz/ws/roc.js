  /* =====================================================================
     RATES OF CHANGE — the paper's sections (tools/rates-quiz/ws/roc.js).
     The rate with its units, from a graph (A). Constant or not, from the
     steps (B). Name the change (C). The four names, their graphs and their
     stories (D). Where is it changing fastest (E)? Tell the story of a
     trip with straight and curved parts (F). Draw it from the words: one
     part (G), then a story in parts (H). Containers and their graphs (I).
     10 more: inverse variation changes by less and less (J). Direct and
     inverse variation, side by side (K). A mistake (L). Fluency (M).
     Extensions, beyond the dot points for MA5-RAT-P-02: average rates (N)
     and changing the units of a rate (O).
     ===================================================================== */
  const PPR = (svg, k) => mmW(svg, k * DK()), PPN = (svg, k) => mmW(svg, k * Math.min(1, DK())), PCR = (C, how, k) => PPR(picR(C, how, { fs:14 }), k || .19), rtS = (C, v) => `${valR(C, Math.abs(v))} every ${C.x1}`;
  /* words to circle inside a table */
  const CWR = (labs, ok, key) => `<span class="rgC">${labs.map((w, j) => `<span class="cw${key && j === ok ? " hitC" : ""}">${w}</span>`).join("")}</span>`;
  const IDR = ["increasing", "decreasing"], RTW = ["an increasing rate", "a decreasing rate", "a constant rate"], tI = t => t > 0 ? 0 : t < 0 ? 1 : 2;
  /* the two circles that make a name; or a line to write it on */
  const NAMR = (it, [d, t], key, L_, lab) => L_ < 2 ? RING(lab || `${cap(it)} is`, IDR, d > 0 ? 0 : 1, key) + RING("at", t ? RTW.slice(0, 2) : RTW, tI(t), key) : PLK(lab || `${cap(it)} is`, nmR(d, t), key);
  /* a label that wraps, with its line underneath */
  const LNR = (lab, v, key) => key ? PLK(lab, v, key) : `<div class="mrow ind lq"><span class="wd">${lab}</span><span class="ln"></span></div>`;
  /* a table with a row of steps: blank says which rows are for the student */
  const STT = (rows, key) => TBi(rows.map(r => r.st ? { h:r.h, v:[""].concat(r.v), b:[false].concat(r.v.map(() => true)) } : r), key, "stpT");
  const sgS = v => `${v > 0 ? "+" : "−"}${vs(Math.abs(v), 2)}`;

  /* ---------- A: the rate, with its units ---------- */
  const TWOL = [
    { id:"candle", s:"Two candles are lit at the same time.", x1:"hour", xn:"hours", u:"cm", yt:"Height (cm)", A:[24, -4], B:[18, -2], X:6, Y:24, yg:2, at:3 },
    { id:"tank", s:"Tank A is being filled. Tank B is being emptied.", x1:"minute", xn:"minutes", u:"L", yt:"Water (L)", A:[0, 40], B:[300, -20], X:8, Y:350, yg:50, at:5 },
    { id:"bank", s:"Ana saves some money every week. Ben spends some of his every week.", x1:"week", xn:"weeks", $:true, yt:"Money ($)", A:[40, 20], B:[220, -10], X:10, Y:240, yg:20, at:6 },
    { id:"walk", s:"Ana walks from her home to school. At the same time, Ben walks from the school to Ana’s home.", x1:"minute", xn:"minutes", u:"m", yt:"Distance from Ana’s home (m)", A:[0, 80], B:[1000, -120], X:8, Y:1000, yg:100, at:5 },
    { id:"drone", s:"Drone A is going up. Drone B is coming down.", x1:"second", xn:"seconds", u:"m", yt:"Height (m)", A:[10, 5], B:[90, -15], X:6, Y:100, yg:10, at:4 }
  ];
  const twoP = (z, c) => { const ln = (L, col, n) => { const f = x => L[0] + L[1] * x, e = L[1] < 0 ? Math.min(z.X, -L[0] / L[1]) : z.X; return [{ fn:f, from:0, to:e, c:col, sw:3 }, { raw:g => { const x = z.X * .13, u = L[1] > 0 ? 1 : 1; return `<text x="${f1q(g.X(x))}" y="${f1q(g.Y(f(x)) - g.f * .75)}" font-size="${g.f + 4}" font-weight="800" class="halo ui" text-anchor="middle" fill="${col}">${n}</text>`; } }]; };
    return gridF({ win:[0, z.X, 0, z.Y], xg:1, yg:z.yg, ye:z.Y / z.yg > 8 ? 2 : 1, sq:clamp(330 / z.X, 34, 56), sqy:clamp(230 / (z.Y / z.yg), 19, 34), fs:14, xt:cap(z.xn), yt:z.yt, yf:z.$ ? money : null, aria:"Two straight-line graphs, A and B" }, [...ln(z.A, "#0f766e", "A"), ...ln(z.B, "#1d4ed8", "B"), c ? { dots:[[z.at, z.A[0] + z.A[1] * z.at]], c:GRN, r:5 } : null].filter(Boolean)); };
  function wRate(level, i, o, used){
    const li = LVI[level], n = nth(used, "A" + li);
    if(li === 3){
      const z = uniq(used, () => pick(TWOL), z => "A2" + z.id); if(!z) return null; const nm = L => `${DNR[L[1] > 0 ? 1 : -1]} at ${rtS(z, L[1])}`, y = z.A[0] + z.A[1] * z.at, fa = Math.abs(z.A[1]) > Math.abs(z.B[1]) ? "A" : "B";
      return drawnQ("two" + z.id, { cc:"wsRoc", ask:z.s, fig:() => PPR(twoP(z), .185), figKey:() => PPR(twoP(z, true), .185), steps:(L_, key) => PLK("A is", nm(z.A), key) + PLK("B is", nm(z.B), key) + LNR("Which one changes faster? How can you see that?", `${fa}: its line is steeper`, key) + PLK("They are the same after", `${xwR(z, z.at)}: ${valR(z, y)}`, key), why:"The gradient of each line is its rate of change. Read how far it goes up or down for 1 along." });
    }
    const up = n % 2 === 0, C = uniq(used, () => conR((c, z) => z.fam !== "air" && c.m > 0 === up && (li === 0 ? c.dx === 1 && isInt(c.m) : li === 1 ? isInt(c.m) : !isInt(c.m) || c.dx > 1)), c => "A" + c.fam); if(!C) return null;
    const a = Math.abs(C.m), st = r6(a * C.dx), d = up ? 1 : -1, U = C.$ ? "" : C.u, one = C.x1, dv = C.c === 0;
    return drawnQ("rt" + C.fam, { cc:"wsRoc", ask:C.say, fig:() => PCR(C, null), figKey:() => PCR(C, "at"), steps:(L_, key) => (L_ < 2 ? (C.dx > 1 ? LBX(key, `<span class="wdS">${cap(everyR(C))}, it goes ${upR(d)} by</span>`, C.$ ? "$" : "", B_(vs(st)), U) + LBX(key, `<span class="wdS">So the rate is</span>`, C.$ ? "$" : "", B_(vs(a, 3)), `<span class="wdS">${U} every ${one}.</span>`) : LBX(key, `<span class="wdS">The rate is</span>`, C.$ ? "$" : "", B_(vs(a, 3)), `<span class="wdS">${U} every ${one}.</span>`)) + RING(`${cap(C.it)} is`, IDR, up ? 0 : 1, key)
        : PLK("The rate, with its units:", rtS(C, a), key) + RING(`${cap(C.it)} is`, IDR, up ? 0 : 1, key)) + (li ? (L_ < 2 ? RING("Is it a direct variation?", ["yes", "no"], dv ? 0 : 1, key) : LNR("Is it a direct variation? How do you know?", dv ? "Yes: a constant rate that starts at 0" : up ? `No: it starts at ${valR(C, C.c)}, not at 0` : "No: it starts above 0 and goes down", key)) : ""),
      why:`${C.dx > 1 ? `${NW(`${vs(st)} ÷ ${vs(C.dx)} = ${vs(a, 3)}`)}. ` : ""}${factS(C)} is ${DNR[d]} at a constant rate, because the graph is a straight line.${li ? dv ? " It starts at 0, so it is a direct variation too." : ` It starts at ${valR(C, C.c)}, so it isn’t a direct variation.` : ""}` });
  }

  /* ---------- B: constant, or not? ---------- */
  function lstB(t, d, li){
    let D; if(t === 0) D = Array(4).fill(pick(li < 2 ? [3, 5, 8, 12, 20, 25] : [1.5, 2.5, 12.5, .4, 15])); else { const b = pick([[2, 4, 6, 8], [1, 3, 5, 7], [2, 4, 8, 16], [3, 6, 9, 12], [5, 10, 15, 20], [2, 5, 8, 11]].concat(li < 2 ? [] : [[.5, 1, 1.5, 2], [1, 2, 4, 8]])); D = t > 0 ? b : b.slice().reverse(); }
    const s = r6(D.reduce((a, v) => a + v, 0)), y0 = d > 0 ? pick([0, 4, 10, 25]) : r6(s + pick([0, 5, 10])), ys = D.reduce((a, v) => a.concat(r6(a[a.length - 1] + d * v)), [y0]); return { ys, D, t };
  }
  /* the times aren't equally spaced: [times, values, t]. The steps look one way, and the rate is another */
  const UNEV = [[[0, 1, 3, 6], [0, 4, 12, 24], 0], [[0, 1, 3, 6], [0, 6, 12, 18], -1], [[0, 1, 3, 4], [40, 30, 10, 0], 0], [[0, 3, 5, 6], [60, 45, 35, 30], 0], [[0, 4, 6, 7], [0, 8, 16, 24], 1], [[0, 2, 3, 5], [0, 2, 5, 15], 1], [[0, 1, 3, 6], [50, 40, 30, 21], -1], [[0, 2, 5, 9], [5, 11, 20, 32], 0]];
  function wCon(level, i, o, used){
    const li = LVI[level], g = v => NW(v.map(x => vs(x)).join(",&ensp;"));
    if(li === 3){
      const Z = shuffle([0, 0, 1, -1]).map(t => uniq(used, () => pick(UNEV.filter(z => z[2] === t)), z => "Bu" + z)); if(Z.some(z => !z)) return null;
      return drawnQ("bu" + Z, { full:true, cc:"wsRoc", ask:"The measurements weren’t taken at equal times. How much does it change every second, from each time to the next? Is the rate increasing, decreasing or constant?", steps:(L_, key) => TQ(["Seconds", "Metres", "Change every second", "The rate is"], Z.map(([x, y, t]) => [g(x), g(y), { a:g(y.slice(1).map((v, j) => r6(Math.abs(v - y[j]) / (x[j + 1] - x[j])))) }, CWR(["increasing", "decreasing", "constant"], tI(t), key)]), key, "conT unT"), why:"Divide each step in metres by its step in seconds. Equal steps in metres don’t mean a constant rate if the times are different." });
    }
    const kn = li === 0 ? [[0, 1], [0, -1], [1, 1], [-1, 1]] : [[0, 1], [0, -1], [1, 1], [-1, 1], pick([[1, -1], [-1, -1]])], R = shuffle(kn).map(([t, d]) => uniq(used, () => lstB(t, d, li), z => "B" + z.ys)); if(R.some(z => !z)) return null;
    return drawnQ("con" + R.map(z => z.ys), { full:true, cc:"wsRoc", ask:`Each list was measured once every minute. Write the steps. ${li ? "Is the rate increasing, decreasing or constant?" : "Is the rate constant?"}`, steps:(L_, key) => TQ(["The numbers", "The steps", li ? "The rate is" : "The rate is"], R.map(z => [g(z.ys), { a:g(z.D) }, li ? CWR(["increasing", "decreasing", "constant"], tI(z.t), key) : CWR(["constant", "not constant"], z.t ? 1 : 0, key)]), key, "conT"), why:"The rate is the size of each step. It is constant when every step is the same, whether the numbers go up or down." });
  }

  /* ---------- C: name the change ---------- */
  /* a story in two parts, with numbers. f when it changes fastest */
  const TWOP = [
    { id:"sun", s:"Scientists measured sunflowers as they grew. These are their average heights.", it:"the height", h:["Day", "Height (cm)"], xs:[0, 14, 28, 42, 56, 70], ys:[18, 68, 131, 206, 247, 254], k:[[1, 1], [1, -1]], f:"between day 28 and day 42" },
    { id:"tide", s:"It is low tide at a jetty. The water rises for 6 hours, until high tide.", it:"the depth", h:["Hours", "Depth (m)"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[.4, .5, .7, 1, 1.3, 1.5, 1.6], k:[[1, 1], [1, -1]], f:"between 2 and 4 hours" },
    { id:"hit", s:"A ball is hit straight up. It goes up, and it comes back down.", it:"its height", h:["Seconds", "Height (m)"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[0, 25, 40, 45, 40, 25, 0], k:[[1, -1], [-1, 1]], f:"in the first second and the last second" },
    { id:"flu", s:"A school keeps count of how many students have had the flu so far this winter.", it:"the total", h:["Week", "Total"], xs:[0, 1, 2, 3, 4, 5, 6], ys:[2, 6, 20, 52, 84, 98, 102], k:[[1, 1], [1, -1]], f:"between week 2 and week 4" },
    { id:"day", s:"The temperature is measured every 2 hours on a winter’s day, from 6 am.", it:"the temperature", h:["Hours after 6 am", "Temperature (°C)"], xs:[0, 2, 4, 6, 8, 10], ys:[4, 5, 8, 12, 15, 16], k:[[1, 1], [1, -1]], f:"between 10 am and 12 noon" }
  ];
  function wName(level, i, o, used){
    const li = LVI[level], n = nth(used, "C" + li);
    if(li === 3){ const Z = uniq(used, () => pick(TWOP), z => "C2" + z.id); if(!Z) return null; const D = HC.difs(Z.ys); return drawnQ("c2" + Z.id, { full:true, cc:"wsRoc", ask:Z.s, steps:(L_, key) => STT([{ h:Z.h[0], v:Z.xs }, { h:Z.h[1], v:Z.ys.map(v => vs(v)) }, { h:"Step", st:true, v:D.map(sgS) }], key) + PLK(`At first ${Z.it} is`, nmR(...Z.k[0]), key) + PLK(`Then ${Z.it} is`, nmR(...Z.k[1]), key) + PLK("It is changing fastest", Z.f, key), why:"Look for the place where the steps stop getting bigger, or stop getting smaller. That is where the name changes." }); }
    const C = uniq(used, () => storyR(KINDS[(n + (li === 1 ? 2 : li)) % 4], z => !["loan", "views"].includes(z.fam)), c => "C" + c.fam); if(!C) return null;
    const m = Math.min(C.ys.length, 6), xs = C.ys.slice(0, m).map((_, j) => r6(j * C.dx)), ys = C.ys.slice(0, m), D = HC.difs(ys);
    return drawnQ("nm" + C.fam, { cc:"wsRoc", ask:`${C.say}${li === 1 ? " Draw its steps on the graph." : ""}`, fig:li < 2 ? () => PCR(C, li ? null : "at", .165) : null, figKey:li < 2 ? () => PCR(C, "at", .165) : null,
      steps:(L_, key) => STT([{ h:cap(C.xn), v:xs }, { h:C.ax, v:ys.map(v => vs(v)) }, { h:"Step", st:true, v:D.map(sgS) }], key) + NAMR(C.it, C.K, key, L_) + (L_ >= 2 ? LNR("What does that mean here?", C.mean[0], key) : ""), why:li < 2 ? `${factS(C)} goes ${upR(C.K[0])}, and its steps ${stR(C.K[1])}.` : `The first word is about ${C.it}. The second is about its steps: ${listR(D)}.` });
  }

  /* ---------- D: four names ---------- */
  const MNP = { "1,1":"M10 56C40 54 62 40 70 10", "1,-1":"M10 56C15 30 36 13 72 10", "1,0":"M10 54L70 12", "-1,1":"M10 10C44 12 64 28 70 56", "-1,-1":"M10 10C16 40 36 53 72 55", "-1,0":"M10 12L68 54" };
  const mnR = (k, l, w) => `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${((w || 24) * DK()).toFixed(1)}mm" height="${((w || 24) * .825 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><path d="${MNP[k]}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`;
  function wFour(level, i, o, used){
    const li = LVI[level], K = li === 0 ? KINDS : li === 3 ? KINDS.concat(CONK) : KINDS.concat([pick(CONK)]), Z = K.map(k => uniq(used, () => pick(DST.filter(z => sameK(z.K, k))), z => "D" + z.id)); if(Z.some(z => !z)) return null;
    const S = shuffle(Z), G = shuffle(K), lt = k => "ABCDEF"[G.indexOf(k)], num = k => S.findIndex(z => z.K === Z[K.indexOf(k)].K) + 1, W = ["get bigger", "get smaller"].concat(li ? ["stay the same"] : []), R = shuffle(K);
    return drawnQ("four" + Z.map(z => z.id), { full:true, cc:"wsRoc", ask:li < 2 ? "Match each name with its graph and its story." : "Name the change in each story. Which graph is it?", body:() => `<div class="mnR">${G.map((k, j) => mnR(k.join(), "ABCDEF"[j], K.length > 5 ? 19 : 24)).join("")}</div><ol class="stL">${S.map(z => `<li>${z.s} ${z.p}</li>`).join("")}</ol>`,
      steps:(L_, key) => li < 2 ? TQ(["The name", "Its steps", "Graph", "Story"], R.map(k => [cap(nmR(...k)), CWR(W, tI(k[1]), key), { a:lt(k) }, { a:num(k) }]), key, "namT") : TQ(["Story", "What changes", "The name", "Graph"], S.map((z, j) => [String(j + 1), z.it, { a:nmR(...z.K) }, { a:lt(K.find(k => sameK(k, z.K))) }]), key, "namT nmS"), why:"The first word says whether it goes up or down. The second says whether its steps get bigger, get smaller or stay the same." });
  }

  /* ---------- E: where is it changing fastest? ---------- */
  function wFas(level, i, o, used){
    const li = LVI[level], it = freshIt(used, () => hcFast(level)); if(!it) return null; const op = it.steps[0].opts, a = op.findIndex(z => z.ok), lo = it.steps[0].lowI == null ? -1 : it.steps[0].lowI;
    const slow = li >= 2 && lo >= 0;
    return drawnQ("fas" + it.key, { it, cc:"wsRoc", ask:paperText(it.q), fig:() => PPR(it.pic, .185), figKey:() => PPR(typeof it.pic2 === "function" ? it.pic2() : it.pic2, .185), steps:(L_, key) => RING("Fastest at", ["A", "B", "C", "D"], a, key) + (slow ? RING("Slowest at", ["A", "B", "C", "D"], lo, key) : "") + LNR("How can you tell from the graph?", "Fastest is where it is steepest: the steps are biggest there", key), why:"How high the graph is doesn’t matter. Highest is most, and steepest is fastest." });
  }

  /* ---------- F: tell the story of a trip ---------- */
  function wTri(level, i, o, used){
    const li = LVI[level], R = uniq(used, () => tripR(li), r => "F" + r.C.sh) || uniq(used, () => tripR(li), r => "F" + r.C.sh + r.C.who); if(!R) return null; const C = R.C, who = C.who.replace(/^A /, "the "), He = cap(C.he), S = R.P.map((p, j) => sentT(R, j)), KW = ["speeding up", "steady speed", "slowing down", "not moving"], kx = p => ({ faster:0, steady:1, slower:2, stop:3 })[p.k];
    const ends = key => LBX(key, `<span class="wdS">${He} starts</span>`, B_(vs(R.P[0].d0)), `<span class="wdS">m from ${C.from}.</span>`) + LBX(key, `<span class="wdS">${He} ends</span>`, B_(vs(R.end)), `<span class="wdS">m from ${C.from}.</span>`);
    const far = Math.max(...R.P.map(p => Math.max(p.d0, p.d1 == null ? 0 : p.d1)), R.end);
    return drawnQ("tri" + C.id, { full:true, side:true, cc:"wsRoc wsTri", ask:li < 2 ? `This graph shows a trip. What is ${who} doing in each part?` : `This graph shows a trip. Tell its story, one sentence for each part.${li === 2 ? "" : " Say which way, and how the speed changes."}`, fig:() => PPN(tripPic(R, false, { fs:14 }), .175), figKey:() => PPN(tripPic(R, true, { fs:14 }), .175),
      steps:(L_, key) => (L_ < 2 ? `<table class="tblP ind triT${DK() > 1 ? " triW" : ""}">${R.P.map(p => `<tr><td class="tq"><b>${p.n}</b></td><td class="tc">${CWR(KW, kx(p), key)}</td></tr>`).join("")}</table>` + ends(key) : (li === 2 ? bankHTML(["sets off", "speeds up", "slows down", "stops", "steady speed", `away from ${C.from}`, `towards ${C.from}`], "Useful words:") : "") + R.P.map((p, j) => LNR(`<b>${p.n}</b>`, S[j], key)).join("") + PLK(`The furthest ${C.he} gets from ${C.from}:`, `${vs(far)} m`, key)),
      why:"Straight is a steady speed. A curve that gets steeper is speeding up, and one that gets flatter is slowing down. Flat is not moving." });
  }

  /* ---------- G: draw it from the words ---------- */
  const PLD = { fs:16 }, drwP = (D, k, F) => (F || PPR)(gridF(Object.assign(cvPlane(D), PLD), D.k.length > 1 && !D.bare ? [cvEdges(D)] : []), k), drwK = (D, k, st, F) => (F || PPR)(cvPic(D, D.ans, { c:GRN, steps:st, pl:PLD }), k);
  const PLN3 = (Z, key) => RING("It starts", CLS, Z.c, key) + RING("It goes", ["up", "down"], Z.K[0] > 0 ? 0 : 1, key) + RING("It is steepest", ["at the start", "at the end", "nowhere"], Z.K[1] < 0 ? 0 : Z.K[1] > 0 ? 1 : 2, key);
  function wDrw(level, i, o, used){
    const li = LVI[level], n = nth(used, "G" + li), kd = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0]][(n + li * 2) % 6];
    if(li === 3 && n % 2 === 0){ const Z = uniq(used, () => pick(DST.filter(z => OTHD[z.id])), z => "Go" + z.id); if(Z){ const [q, ax] = OTHD[Z.id], D = DofS(Z), t = Z.K[1], Dq = DofS(Z, { ans:{ y:[Z.v[0], Z.v[1]], L:D.ans.L } }), O = { X:6, ts:[0, 6], k:[[1, t]], ans:{ y:[0, r6(Z.v[0] - Z.v[1])], L:[t * 2.6] } };
      return drawnQ("go" + Z.id, { cc:"wsRoc", ask:`${Z.s} The graph shows ${Z.it}. On the same axes, draw ${q}. Then name both changes.`, fig:() => PPR(gridF(Object.assign(cvPlane(D), PLD, { yt:"Amount" }), [{ raw:g => cvLine(D, D.ans, g, "#334155") }]), .165), figKey:() => PPR(gridF(Object.assign(cvPlane(D), PLD, { yt:"Amount" }), [{ raw:g => cvLine(D, D.ans, g, "#334155") + cvLine(O, O.ans, g, GRN) }]), .165), steps:(L_, key) => PLK("The first graph:", nmR(...Z.K), key) + PLK("Your graph:", nmR(1, t), key), why:`${ax}: it starts at 0, and its steps are the same size as the first graph’s, so they ${stR(t)} too.` }); } }
    const Z = uniq(used, () => pick(DST.filter(z => sameK(z.K, kd))), z => "G" + z.id) || uniq(used, () => pick(DST), z => "G" + z.id); if(!Z) return null; const D = DofS(Z), named = li === 1 || li === 2 && n % 2 === 0;
    return drawnQ("dr" + Z.id + li, { cc:"wsRoc", ask:`${wordsD(Z, named)} Draw ${Z.it}.`, fig:() => drwP(D, .165), figKey:() => drwK(D, .165, true), steps:(L_, key) => L_ < 2 ? PLN3(Z, key) : named ? PLK("It is steepest", Z.K[1] ? Z.K[1] > 0 ? "at the end" : "at the start" : "nowhere: it is straight", key) : PLK("Name the change:", nmR(...Z.K), key), why:`${PLANW(D)} Only the shape matters, not the height.` });
  }

  /* ---------- H: a story in parts ---------- */
  function wLon(level, i, o, used){
    const li = LVI[level], n = nth(used, "H" + li), T = li === 3 || li === 2 && n % 2 === 1, Z = uniq(used, () => pick(T ? TRD.filter(z => !z.sp === (li < 3)) : li === 0 ? MLT.filter(z => z.k.length === 2 || ["dive", "bath"].includes(z.id)) : MLT), z => "H" + z.id) || uniq(used, () => pick(MLT.concat(TRD)), z => "H" + z.id); if(!Z) return null;
    const trip = TRD.includes(Z), D = DofM(trip ? Object.assign({ ax:cap(Z.it) }, Z) : Z, { bare:li >= 2 }), P = PARTW(Z.k.length), W = ["straight", "steeper", "flatter"];
    return drawnQ("lo" + Z.id + li, { full:true, side:true, cc:"wsRoc wsLon", ask:`${li === 1 && !trip ? namedM(Z) : `${Z.s} ${Z.p}`} Draw ${Z.it}.`, fig:() => drwP(D, .175, PPN), figKey:() => drwK(D, .175, false, PPN), steps:(L_, key) => L_ < 2 ? TQ(["Part", "It goes", "Its shape"], Z.k.map(([d, t], j) => [cap(P[j]), CWR(["up", "down", "flat"], d > 0 ? 0 : d < 0 ? 1 : 2, key), CWR(W, t > 0 ? 1 : t < 0 ? 2 : 0, key)]), key, "lonT") : li === 2 ? LNR("Mark each part of your graph with a letter. What happens in each part?", Z.k.map((k, j) => `${"ABCD"[j]} ${sayK(k)}`).join("; "), key) : LNR("Which part has a constant rate that isn’t zero? How does your graph show it?", Z.k.some(k => k[0] && !k[1]) ? `The ${P[Z.k.findIndex(k => k[0] && !k[1])]} part: it is straight` : "None: every part that moves is curved", key),
      why:WHYM(Z) });
  }

  /* ---------- I: containers ---------- */
  const jrP = (id, k) => PPR(jarS(id, { fill:0 }), k), jgP = (id, c) => gridF({ win:[0, 1, 0, 1], xg:1 / 6, yg:.2, sq:66, sqy:46, fs:16, xt:"Time", yt:"Depth of the water", xf:() => "", yf:() => "", aria:"The depth of the water against time" }, c ? [{ fn:t => .94 * fillR(id)(t), from:0, to:1, c:c === true ? "#334155" : c, sw:3.4 }] : []);
  const jgM = (id, l) => { const f = fillR(id), P = Array.from({ length:31 }, (_, j) => `${f1q(10 + 60 * j / 30)},${f1q(58 - 48 * f(j / 30))}`).join(" "); return `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${(25 * DK()).toFixed(1)}mm" height="${(20.6 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><polyline points="${P}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`; };
  function wJar(level, i, o, used){
    const li = LVI[level], n = nth(used, "I" + li);
    if(li < 2){ const J = shuffle(li === 0 ? ["straight", "cone", "wide"] : n % 2 ? ["bottle", "round", "waist", "cone"] : ["straight", "cone", "wide", "bottle"]), G = shuffle(J), sig = "jm" + li + J.slice().sort() + (used.has("jm" + li + J.slice().sort()) ? n : ""); if(n > 1) return null; used.add(sig);
      return drawnQ(sig, { full:true, cc:"wsRoc", ask:"A steady tap fills each container. Which graph shows the depth of its water?", body:() => `<div class="mnR jrG">${G.map((g, j) => jgM(g, "PQRS"[j])).join("")}</div>`, steps:(L_, key) => `<div class="jrR ind">${J.map(id => `<div class="jrC">${jrP(id, .24)}<span class="jrA">graph ${key ? gK("PQRS"[G.indexOf(id)]) : '<span class="ln sh xs"></span>'}</span></div>`).join("")}</div>` + RING("Where a container is narrow, the depth goes up", ["quickly", "slowly"], 0, key), why:J.filter(a => a !== "straight").slice(0, 2).map(a => `${cap(JARS[a].nm)}: the graph ${JW[a][0]}.`).join(" ") }); }
    if(li === 2){ const id = uniq(used, () => pick(["cone", "wide", "bottle", "round"]), z => "I2" + z); if(!id) return null; return drawnQ("jd" + id, { cc:"wsRoc", ask:`A steady tap fills ${JARS[id].nm}. Draw the depth of the water, from empty to full.`, fig:() => `<div class="jrS">${jrP(id, .2)}${PPR(jgP(id), .125)}</div>`, figKey:() => `<div class="jrS">${jrP(id, .2)}${PPR(jgP(id, GRN), .125)}</div>`, steps:(L_, key) => LNR("Where does the depth go up fastest?", { cone:"near the top, where it is narrowest", wide:"near the bottom, where it is narrowest", bottle:"in the neck, where it is narrowest", round:"at the bottom and the top, where it is narrowest" }[id], key), why:whyJ(id) }); }
    const id = uniq(used, () => pick(["bottle", "round", "waist", "wide", "cone"]), z => "I3" + z); if(!id) return null;
    return drawnQ("jb" + id, { cc:"wsRoc", ask:"A steady tap fills a container. This is the graph of the depth of the water. Draw a container that fits it.", fig:() => `<div class="jrS">${PPR(jgP(id, true), .125)}<span class="jrB"></span></div>`, figKey:() => `<div class="jrS">${PPR(jgP(id, true), .125)}${jrP(id, .2)}</div>`, steps:(L_, key) => LNR("How do you know?", `The graph ${JW[id][0]}, so it ${JW[id][1]}`, key), why:"There is more than one right answer. Where the graph is steep the container is narrow, and where it is flatter the container is wide." });
  }

  /* ---------- J: 10 more ---------- */
  const TNS = [
    { id:"d10", s:"A trip is 10 km long.", xs:[10, 20, 30, 40, 50, 60], k:600, h:["Speed (km/h)", "Time (min)", "Time saved"], it:"the time", more:"10 km/h more", u:" min", a:1 },
    { id:"d120", s:"A trip is 120 km long.", xs:[40, 60, 80, 100, 120], k:7200, h:["Speed (km/h)", "Time (min)", "Time saved"], it:"the time", more:"20 km/h more", u:" min" },
    { id:"bill", s:"Some friends share a $60 bill equally.", xs:[1, 2, 3, 4, 5, 6], k:60, h:["People", "Each pays ($)", "Saving"], it:"what each one pays", more:"1 more person", $:true, a:1 },
    { id:"hall", s:"Volunteers put out 240 chairs. They share the work equally.", xs:[1, 2, 3, 4, 5, 6], k:240, h:["Volunteers", "Chairs each", "Fewer chairs"], it:"the number of chairs each", more:"1 more volunteer", u:" chairs", a:1 },
    { id:"taps", s:"One tap takes 48 hours to fill a pool.", xs:[1, 2, 3, 4], k:48, h:["Taps", "Time (h)", "Time saved"], it:"the time", more:"1 more tap", u:" hours" },
    { id:"rect", s:"A rectangle has an area of 72 cm². Its length changes.", xs:[1, 2, 3, 4, 5, 6], k:72, h:["Length (cm)", "Width (cm)", "Step"], it:"the width", more:"1 cm more", u:" cm" }
  ];
  const SPD = [[10, 50, 60, 100, 110], [15, 50, 60, 90, 100], [30, 50, 60, 90, 100], [12, 30, 40, 80, 90], [20, 40, 50, 90, 100]];
  function wTen(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const z = uniq(used, () => pick(SPD), z => "J3" + z); if(!z) return null; const [d, a, b, c, e] = z, T = v => r6(d * 60 / v), S = [r6(T(a) - T(b)), r6(T(c) - T(e))], w = v => isInt(r6(v * 10)) ? `${vs(v)} min` : `about ${Math.round(v * 60)} s`, m = v => isInt(r6(v * 10)) ? vs(v) : `≈ ${vs(v, 2)}`;
      return drawnQ("sp" + z, { cc:"wsRoc", ask:`A road is ${d} km long. How much time does 10 km/h more save?`, steps:(L_, key) => TQ(["Speed", "Time (min)", "Time saved"], [[NW(`${a} km/h`), { a:m(T(a)) }, ""], [NW(`${b} km/h`), { a:m(T(b)) }, { a:w(S[0]) }], [NW(`${c} km/h`), { a:m(T(c)) }, ""], [NW(`${e} km/h`), { a:m(T(e)) }, { a:w(S[1]) }]], key, "spdT") + LNR("Why isn’t it the same both times?", "The time is decreasing at a decreasing rate", key), why:`Time in minutes is ${NW(`${d} ÷ speed × 60`)}. The time varies inversely as the speed, so the same extra speed saves less and less.` }); }
    const Z = uniq(used, () => pick(TNS.filter(z => li > 0 || z.a)), z => "J" + z.id); if(!Z) return null; const ys = Z.xs.map(x => r6(Z.k / x)), D = ys.slice(1).map((v, j) => r6(ys[j] - v)), f = v => vs(v), val = v => Z.$ ? money(v) : `${vs(v)}${Z.u}`;
    return drawnQ("tn" + Z.id + li, { cc:"wsRoc", ask:`${Z.s} Finish the table.`, steps:(L_, key) => STT([{ h:Z.h[0], v:Z.xs }, { h:Z.h[1], v:ys.map(f), b:ys.map((_, j) => j > (li ? 0 : 1)) }, { h:Z.h[2], st:true, v:D.map(f) }], key) + (L_ < 2 ? RING("The rate of change is", ["increasing", "decreasing", "constant"], 1, key) : PLK(`${cap(Z.it)} is`, nmR(-1, -1), key)) + LNR(`Is ${Z.more} always worth the same?`, `No: ${val(D[0])} the first time, but only ${val(D[D.length - 1])} the last time`, key), why:`This is an inverse variation: ${Z.it} goes down by less and less each time.` });
  }

  /* ---------- K: direct and inverse variation, side by side ---------- */
  function wDiI(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const n = nth(used, "K3"); if(n) return null; const R = shuffle(RXT).slice(0, 6); return drawnQ("rxt", { full:true, cc:"wsRoc", ask:`Is each sentence true for every direct or inverse variation where ${K_} is positive? Give a reason.`, steps:(L_, key) => sortT(R.map(r => [r[0], r[1] ? "t" : "f", r[2].replace(/\.$/, "")]), [["t", "true"], ["f", "false"]], key, "The sentence", "Because", L_), why:"Test each one with a table: go up by 1 each time, and look at the steps." }); }
    const z = uniq(used, () => [pick([2, 3, 4, 5].concat(li === 2 ? [1.5, 2.5] : [])), pick(li === 0 ? [12, 24] : [12, 24, 36, 48, 60])], z => "K" + z); if(!z) return null; const [m, k] = z, xs = [1, 2, 3, 4], A = xs.map(x => r6(m * x)), I = xs.map(x => r6(k / x)), dI = HC.difs(I);
    const tb = KEY => STT([{ h:X_, v:xs }, { h:vrH(DIRV(m)), v:A.map(v => vs(v)), b:true }, { h:"Step", st:true, v:HC.difs(A).map(sgS) }, { h:vrH(INVV(k)), v:I.map(v => vs(v)), b:true }, { h:"Step", st:true, v:dI.map(sgS) }], KEY); return drawnQ("di" + z, { full:true, side:true, cc:"wsRoc", ask:li < 2 ? "One is a direct variation, and the other is an inverse variation. Work out the steps." : "One is a direct variation, and the other is an inverse variation. How is each one changing?", fig:() => tb(false), figKey:() => tb(true), steps:(L_, key) => (L_ < 2 ? RING(`${vrH(DIRV(m))} is`, ["increasing at a constant rate", "decreasing at a constant rate", "decreasing at a decreasing rate"], 0, key) + RING(`${vrH(INVV(k))} is`, ["increasing at a constant rate", "decreasing at a constant rate", "decreasing at a decreasing rate"], 2, key) : PLK(`${vrH(DIRV(m))} is`, nmR(1, 0), key) + PLK(`${vrH(INVV(k))} is`, nmR(-1, -1), key)) + PLK("The constant rate is", `${vs(m)}, the value of ${K_} and the gradient of the line`, key), why:`Every direct variation is increasing at a constant rate, and every inverse variation is decreasing at a decreasing rate, when ${K_} is positive.` });
  }

  /* ---------- L: spot the mistake ---------- */
  function wMisR(level, i, o, used){ const n = nth(used, "L"), it = freshIt(used, () => { const z = [hcMis, dcLook][n % 2](level); return z && n % 2 && /Nothing/.test(z.steps[0].opts.find(p => p.ok).h) ? null : z; }); return it ? MIS(it, level, { fig:() => it.pic ? PPR(it.pic, .17) : "" }) : null; }

  /* ---------- M: fluency ---------- */
  function wFluR(level, i, o, used){
    const li = LVI[level], g = v => NW(v.map(x => vs(x)).join(", ")), [a, b] = pick([[60, 4], [75, 5], [96, 3], [84, 6]]), [c, e] = pick([[30, 5], [48, 8], [54, 6], [45, 9]]), [p, q, r] = pick([[80, 62, 6], [50, 35, 5], [90, 50, 8], [64, 36, 7]]), A = lstB(1, 1, 0), B = lstB(-1, -1, 0), E = lstB(li < 2 ? 0 : -1, li < 2 ? -1 : 1, 0), m = pick(li < 2 ? [3, 7, 9, 12] : [1.5, 2.5, 4.5]), [k, x] = pick([[24, 2], [60, 3], [48, 2], [120, 4], [36, 2]]);
    const parts = [[`${NW(`$${a}`)} for ${b} hours: the rate is`, `$${vs(a / b)} every hour`, "m"], [`${NW(`${c} L`)} in ${e} minutes: the rate is`, `${vs(c / e)} L every minute`, "m"], [`From ${NW(`${p} cm`)} to ${NW(`${q} cm`)} in ${r} hours: it is decreasing at`, `${vs((p - q) / r)} cm every hour`, "m"], [`${g(A.ys)}: increasing at`, "an increasing rate", "m"], [`${g(B.ys)}: decreasing at`, "a decreasing rate", "m"], [`${g(E.ys)}: ${li < 2 ? "decreasing" : "increasing"} at`, RNR[E.t], "m"], [`${vrH(DIRV(m))}: ${Y_} is increasing at a constant rate of`, vs(m), "xs"], [`${vrH(INVV(k))}, from ${axR(x)} to ${axR(x + 1)}: ${Y_} goes down by`, vs(k / x - k / (x + 1)), "xs"]];
    return drawnQ("flu" + [a, c, p, A.ys, B.ys, E.ys, m, k], { full:true, cc:"wsFlu wsRoc", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }
  const axR = x => EQ0(`${X_} = ${vs(x)}`);

  /* ---------- N: average rates. An extension: it is not in NESA's dot points for MA5-RAT-P-02 ---------- */
  const AVG = [
    { id:"drop", s:"A stone is dropped from a high cliff. The table shows how far it has fallen.", h:["Seconds", "Distance (m)"], x1:"second", u:"m", f:t => 5 * t * t, X:4 },
    { id:"car", s:"A car pulls away from the lights. The table shows how far it has gone.", h:["Seconds", "Distance (m)"], x1:"second", u:"m", f:t => 2 * t * t, X:5 },
    { id:"tank", s:"A tank has a hole near the bottom. The table shows the depth of the water.", h:["Minutes", "Depth (cm)"], x1:"minute", u:"cm", f:t => (6 - t) * (6 - t), X:4 },
    { id:"ramp", s:"A ball rolls down a ramp. The table shows how far it has gone.", h:["Seconds", "Distance (cm)"], x1:"second", u:"cm", f:t => 10 * t * t, X:4 }
  ];
  function wAvg(level, i, o, used){
    const li = LVI[level], Z = uniq(used, () => pick(AVG), z => "N" + z.id); if(!Z) return null; const xs = Array.from({ length:Z.X + 1 }, (_, j) => j), ys = xs.map(Z.f), D = HC.difs(ys), DD = D.slice(1).map((v, j) => r6(Math.abs(v) - Math.abs(D[j]))), P = Z.X === 5 ? [[0, 2], [2, 5], [0, 5]] : [[0, 2], [2, 4], [0, 4]], av = ([a, b]) => Math.abs((Z.f(b) - Z.f(a)) / (b - a));
    if(li >= 2) return drawnQ("dd" + Z.id, { cc:"wsRoc", ask:`${Z.s} Find the steps, then the steps of the steps.`, steps:(L_, key) => TBi([{ h:Z.h[0], v:xs }, { h:Z.h[1], v:ys }, { h:"Size of step", v:[""].concat(D.map(v => vs(Math.abs(v)))), b:[false].concat(D.map(() => true)) }, { h:"Step of the steps", v:["", ""].concat(DD.map(sgS)), b:[false, false].concat(DD.map(() => true)) }], key, "stpT") + LNR("What do you notice? What kind of relationship is it?", "The last row is all the same: it is quadratic", key) + PLK(`Average rate over all ${Z.X} ${Z.x1}s:`, `${vs(av([0, Z.X]), 2)} ${Z.u} every ${Z.x1}`, key), why:"In a linear relationship the steps are the same. In a quadratic one, the steps of the steps are." });
    return drawnQ("av" + Z.id, { cc:"wsRoc", ask:`${Z.s} An average rate is the total change divided by the time it took.`, steps:(L_, key) => TBi([{ h:Z.h[0], v:xs }, { h:Z.h[1], v:ys }], key, "stpT") + TQ([`From, to (${Z.x1}s)`, "Change", "Average rate"], P.map(p => [NW(`${p[0]} to ${p[1]}`), { a:`${vs(Math.abs(Z.f(p[1]) - Z.f(p[0])))} ${Z.u}` }, { a:`${vs(av(p), 2)} ${Z.u} every ${Z.x1}` }]), key, "avgT"), why:"The average rate is different in each part, because the rate isn’t constant." });
  }
  /* ---------- O: the units of a rate. An extension, like N ---------- */
  const CVR = [
    [["$15 every hour", "every 8-hour day", "$", 120, ""], ["3 L every minute", "every hour", "", 180, " L"], ["20 pages every day", "every week", "", 140, " pages"], ["2 cm every hour", "every day", "", 48, " cm"], ["$30 every week", "every year (52 weeks)", "$", 1560, ""], ["40 km every hour", "in 3 hours", "", 120, " km"], ["12 words every minute", "every hour", "", 720, " words"], ["6 L every hour", "every day", "", 144, " L"]],
    [["2 m every second", "every minute", "", 120, " m"], ["60 km every hour", "every minute", "", 1, " km"], ["1.5 L every minute", "every hour", "", 90, " L"], ["90 km every hour", "every minute", "", 1.5, " km"], ["250 mL every minute", "every hour", "", 15, " L"], ["$24 every hour", "every 30 minutes", "$", 12, ""], ["5 m every second", "every hour", "", 18, " km"], ["300 L every hour", "every minute", "", 5, " L"]],
    [["72 km/h", "every second", "", 20, " m"], ["36 km/h", "every second", "", 10, " m"], ["15 m/s", "every hour", "", 54, " km"], ["25 m/s", "every hour", "", 90, " km"], ["108 km/h", "every second", "", 30, " m"], ["0.5 L every second", "every hour", "", 1800, " L"], ["2.4 L every minute", "every second", "", 40, " mL"], ["10 m/s", "every hour", "", 36, " km"]],
    [["A tap drips 0.5 mL every second", "every day", "", 43.2, " L"], ["54 km/h", "every second", "", 15, " m"], ["Petrol is $1.80 a litre, and a car uses 8 L every 100 km", "every 100 km", "$", 14.4, ""], ["12 mm of rain every hour on a roof of 50 m²", "every hour", "", 600, " L"], ["A heart beats 70 times every minute", "every day", "", 100800, " beats"], ["8 m/s", "every hour", "", 28.8, " km"], ["A printer uses 5 mL of ink for every 200 pages", "for 5000 pages", "", 125, " mL"], ["Hair grows about 1.25 cm every month", "every year", "", 15, " cm"]]
  ];
  function wCnv(level, i, o, used){
    const li = LVI[level], R = [0, 1, 2, 3, 4].map(() => uniq(used, () => pick(CVR[li]), z => "O" + z[0] + z[1])); const Q = R.filter(Boolean); if(Q.length < 3) return null;
    return drawnQ("cnv" + Q.map(z => z[0] + z[1]), { full:true, cc:"wsRoc", ask:"The same rate, in other units.", steps:(L_, key) => TQ(["The rate", "How much is that", "Answer"], Q.map(([a, w, p, v, u]) => [a, w, { a:`${p === "$" ? money(v) : vs(v)}${u}` }]), key, "cnvT"), why:["Think: how many times does it happen in the longer time? Multiply.", "Multiply to go to a longer time, and divide to go to a shorter one.", "1 km/h is 1000 m in 3600 seconds, so divide by 3.6 to get metres every second, and multiply by 3.6 to go back.", "Write what each number is worth first: 1 mm of rain on 1 m² is 1 L."][li] });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 2, "The rate, with its units", "A straight-line graph: how much does it change every minute, hour or week? Is it a direct variation too? At Spicy, two lines on one graph.", "decreasing at 25 kL every hour", "How much does it change for every 1 along the bottom?", wRate, { max:10, setN:4 }),
    T_("B", "#1d4ed8", "#eff6ff", 1, "Constant, or not?", "Lists of measurements. Write the steps, then decide. At Spicy, the times aren’t equally spaced.", "4, 6, 10, 16: steps of 2, 4, 6", "Look at the steps.", wCon, { max:4 }),
    T_("C", "#6d28d9", "#faf5ff", 2, "Name the change", "A story with its numbers. Find the steps, then give NESA’s name. At Spicy, stories in two parts.", "decreasing at a decreasing rate", "Up or down? Then: are the steps getting bigger or smaller?", wName, { max:12, setN:4 }),
    T_("D", "#a21caf", "#fdf4ff", 1, "Names, graphs and stories", "Match each name with its graph and its story. At Medium and Spicy, write the names.", "increasing at a decreasing rate: a phone charging", "One name, one graph, one story.", wFour, { max:2 }),
    T_("E", "#0e7490", "#ecfeff", 2, "Where is it changing fastest?", "Four places on a graph. The highest one isn’t always the fastest.", "steepest is fastest", "Steepest, not highest.", wFas, { max:8 }),
    T_("F", "#c2410c", "#fff7ed", 1, "The story of a trip", "Distance–time graphs with straight and curved parts. Circle what happens at Sweet and Mild; write the story at Medium and Spicy.", "sets off, speeds up, slows down, stops, comes back", "Straight, or curved? Steeper, or flatter?", wTri, { max:6, setN:3 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Draw it from the words", "One change to draw on printed axes, with a plan to fill in first at Sweet and Mild. At Spicy, the other side of the story.", "It cools quickly at first, and then more and more slowly.", "Where does it start? Which way does it go? Where is it steepest?", wDrw, { max:12, setN:4 }),
    T_("H", "#b45309", "#fffbeb", 1, "Draw a story in parts", "An oven, a bath, a scuba diver, and trips: two, three or four parts on one pair of axes.", "fills, stays the same, empties", "One part at a time.", wLon, { max:8, setN:3 }),
    T_("I", "#0369a1", "#f0f9ff", 1, "Containers and their graphs", "A steady tap fills containers of different shapes. Match them at Sweet and Mild, draw the graph at Medium, and draw the container at Spicy.", "narrow: the depth goes up quickly", "Where is it narrow?", wJar, { max:4, setN:2 }),
    T_("J", "#be185d", "#fdf2f8", 2, "10 more", "Is 10 km/h more always worth the same? Tables of inverse variation, and the steps between their values.", "10 km: 30 min saved, then 10, then 5", "Find what each step saves.", wTen, { max:8 }),
    T_("K", "#4d7c0f", "#f7fee7", 1, "Direct and inverse, side by side", "The steps of y = 3x and of y = 24/x. At Spicy, true or false, with a reason.", "y = 3x: a constant rate of 3", "Go up by 1 in x. What does y do?", wDiI, { max:4 }),
    T_("L", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s thinking to put right: a flat part read as a steady speed, highest taken for fastest, “decreasing rate” taken to mean getting smaller.", "“The rate is decreasing, so it is getting smaller.”", "Find it, and say what is right.", wMisR, { max:8 }),
    T_("M", "#334155", "#f8fafc", 1, "Fluency", "Eight quick ones: rates with their units, names from lists of numbers.", "$60 for 4 hours: $15 every hour", "Quick ones.", wFluR, { off:true, max:4 }),
    T_("N", "#0e7490", "#ecfeff", 2, "Extension: average rates", "Beyond the syllabus dot points for this outcome. The average rate over part of a table, and (Medium and Spicy) the steps of the steps.", "80 m in 4 seconds: 20 m every second on average", "Total change ÷ time.", wAvg, { off:true, max:4 }),
    T_("O", "#6d28d9", "#faf5ff", 1, "Extension: other units", "Beyond the syllabus dot points for this outcome. The same rate for a different time or unit.", "72 km/h is 20 m every second", "The same rate, in other units.", wCnv, { off:true, max:2 })
  ];
  function exampleR(){
    const a = onlyOf("ABNO", "ABNO")(TYPES), g = onlyOf("GHI", "GHI")(TYPES);
    if(a){ const C = Object.assign({}, MORE_C.find(z => z.fam === "drain").mk(), { c:240, m:-20 }); C.id = "exA"; C.lv = ""; C.s = ""; C.Y = 280; if(!HC.CON.some(z => z.id === "exA")) HC.CON.push(C); return exStrip(PCR(C, "at", .15), "A pump empties a pool. At what rate?", [["One step", "40 kL", "every 2 hours, and every step is the same"], ["For 1 hour", "40 ÷ 2 = 20", "20 kL every hour"], ["Which way?", "down", "so it is decreasing"], ["The rate", "decreasing at 20 kL every hour", "a constant rate: the graph is a straight line"]]); }
    if(g){ const Z = DST.find(z => z.id === "batt"), D = DofS(Z); return exStrip(drwK(D, .125, true), "A flat phone is plugged in. It charges quickly at first, and then more and more slowly. Draw its charge.", [["Start", "at 0", "the phone is flat"], ["Which way?", "up", "the charge gets bigger"], ["Steepest?", "at the start", "the biggest steps come first"], ["Its name", "increasing at a decreasing rate", "it goes up, by less each time"]]); }
    const C = HC.VAR.find(z => z.id === "tea"); return exStrip(PCR(C, "at", .15), "A cup of tea cools. How is its temperature changing?", [["Which way?", "down", "so it is decreasing"], ["The steps", "19, 14, 10, 7, 5", "they get smaller"], ["The name", "decreasing at a decreasing rate", "both words together"], ["It means", "it keeps cooling, more and more slowly", ""]]);
  }
  startPage({ title:"Rates of Change", paper:"Rates of Change", code:() => "Stage 5 · MA5\u2011RAT\u2011P\u201102 (Path)",
    types:TYPES, levels:LV_(["one thing at a time, with the steps drawn, boxes to fill and words to circle", "the steps to find, and the full name to put together", "names and sentences to write, with less help", "stories in parts, uneven times, and both ways between words and graphs"]), example:exampleR,
    yourTurn:n => { const P = [["ABM", "Write three rates that you know, with their units. Is each one constant?"], ["CD", "Think of something that is decreasing at an increasing rate. How do you know?"], ["CD", "Make a list of five numbers that is increasing at a decreasing rate. Give it to someone to check."], ["E", "Draw a graph that is highest at the end and fastest in the middle."], ["F", "Draw a distance–time graph of your trip to school. Give each part a letter, and tell its story."], ["GH", "Draw how full your water bottle is during a school day. Label each part with its name."], ["I", "Draw a strange container, and the graph of its depth. Ask someone to match them."], ["JK", "Would 1 more friend make a big difference to what you pay? When would it, and when wouldn’t it?"], ["K", "Write a story for y = 3x and a story for y = 24/x. How is y changing in each one?"], ["L", "“The rate is decreasing, so it is going down.” Draw a graph that proves this is wrong."], ["NO", "How far do you walk in a day? What is that in metres every minute, on average?"]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[1][1]; },
    api:{ HC, T:{} } });
