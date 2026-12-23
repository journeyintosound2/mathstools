  /* =====================================================================
     LINEAR RELATIONSHIPS — the paper's sections
     (tools/linear-quiz/ws/lrs.js). Graphs that tell a story come first
     (A, B), then what a line is: what stays the same (C), a start and a
     step (D), a table, a graph and an equation (E); read a line (F) and
     draw one (G); parallel and perpendicular (H to K); lines in other
     subjects (L, M); a mistake to find (N); fluency (O).
     ===================================================================== */
  const c3L = [PLN.teal, PLN.purple, PLN.orange], DS = ["", "9 5", "2.5 4.5"];
  const mmFit = (win, mm, maxW, maxH, xg, yg) => Math.min(mm, (maxW || 76) / ((win[1] - win[0]) / (xg || 1) + 1), (maxH || 78) / ((win[3] - win[2]) / (yg || 1)));
  const W6 = [-6, 6, -6, 6], blank6 = (o, mm) => PLP(Object.assign({ win:W6, aria:"A number plane" }, o || {}), mm || 5.2);
  /* where a line's name goes: near the end of what can be seen, beside it */
  function lineLab(L, win, n, c, k){ const P = clipLine(L, win); if(!P) return ""; const [a, b] = P, t = k == null ? .93 : k, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, g = planeGeo({ win, sq:20, fs:11 }), up = L.k || L.m.v > 0, st = !!L.k || Math.abs(L.m.v) > 1; return `<text x="${clamp(g.X(x) + (st ? 8 : 0), 10, g.W - 8).toFixed(1)}" y="${clamp(g.Y(y) + (st ? 5 : -8), 12, g.H - 4).toFixed(1)}" font-size="15" class="halo" font-style="italic" text-anchor="${st ? "start" : "middle"}" fill="${c}">${n}</text>`; }
  const triL = (A, B, c) => [SEG(A, [B[0], A[1]], c || PLN.orange, { sw:2 }), SEG([B[0], A[1]], B, c || PLN.orange, { sw:2 })];
  const chOf = (used, k) => { if(used.has(k)) return false; used.add(k); return true; };
  const uniq = (used, f, key) => { for(let t = 0; t < 60; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } return f(); };
  /* ---------- A: tell the story ---------- */
  const doing = (q, R, p) => { const c = R.c; return p.dir > 0 ? `${c.ing} away from home at a steady speed` : p.dir < 0 ? "coming back towards home at a steady speed" : "stopped"; };
  function tripFig(R, o){ const A0 = WT.axOf(R), hi = Math.max(...R.lines[0].pts.map(p => p[1])), A = Object.assign({}, A0, { Y:hi > A0.Y - .6 * A0.yg ? A0.Y + A0.yg * (A0.Y / A0.yg > 9 ? 2 : 1) : A0.Y }), win = [0, A.X, 0, A.Y], c = R.c, nx = A.X / A.xg, ny = A.Y / A.yg, L = R.lines[0], g0 = { win, xg:A.xg, yg:A.yg, sq:20, sqy:20, fs:nx > 11 || ny > 11 ? 14 : 12, xe:nx > 10 ? 2 : 1, ye:ny > 8 ? 2 : 1, xt:`time (${c.tn})`, yt:`distance from home (${{ km:"km", m:"m" }[c.dn] || c.dn})`, lines:[{ pts:L.pts, c:PLN.ink, sw:3 }], aria:"A distance-time graph" }, g = planeGeo(g0);
    const inner = L.parts.map(p => { const x = (p.t0 + p.t1) / 2, y = (p.d0 + p.d1) / 2, lft = p.dir > 0 && g.X(x) - 22 > g.X(0), dx = !p.dir ? 0 : lft ? -9 : 9, dy = !p.dir ? -8 : p.dir > 0 && !lft ? 9 : -4; return `<text x="${(g.X(x) + dx).toFixed(1)}" y="${(g.Y(y) + dy).toFixed(1)}" font-size="15" class="halo ui" text-anchor="${!p.dir ? "middle" : lft ? "end" : "start"}" font-weight="900" fill="${PLN.teal}">${p.n}</text>`; }).join("");
    return PLP(g0, Math.min(5.4, (o && o.maxW || 74) / (nx + 2.4), 56 / ny), inner); }
  function wTale(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => trip(level, (R, P) => P.length >= 3 && P.length <= (li === 0 ? 4 : 5)), z => "A" + JSON.stringify(z.q.pts) + z.q.ctx), { q, R } = z, { c, tm, un, P } = TW(R), w = q.who, mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], gK = v => `<b class="gK">${v}</b>`;
    const table = (L, key) => `<table class="tblP taleT ind"><tr><th>Part</th><th>time taken<br>(${c.tn})</th>${li >= 1 ? `<th>distance<br>(${c.dn})</th><th>speed<br>(${c.su})</th>` : ""}<th class="tw">What is happening?</th></tr>${P.map(p => `<tr><td class="tn">${p.n}</td><td>${key ? gK(vs(p.dt)) : ""}</td>${li >= 1 ? `<td>${key ? gK(vs(Math.abs(p.dd))) : ""}</td><td>${key ? gK(vs(p.v)) : ""}</td>` : ""}<td class="tw">${key ? gK(doing(q, R, p)) : ""}</td></tr>`).join("")}</table>`;
    const avg = r6(R.total / R.T * c.per), one = `Part ${top.n} is the steepest: ${un(Math.abs(top.dd))} in ${tm(top.dt)}.`;
    return { it:{ q:"tale", steps:[{}] }, full:true, side:true, cc:"wsTale", ask:`${HEADT(q, R)} The graph shows how far ${w} is from home. Tell the story, part by part.`, fig:() => tripFig(R),
      steps:(L, key) => table(L, key) + (key ? row(`<span class="wt">Fastest: </span>${gK(`part ${top.n}, the steepest`)}`) + (li === 3 ? row(`<span class="wt">Average speed: </span>${gK(NW(`${vs(R.total)} ${c.dn} in ${vs(R.T)} ${c.tn}: ${isInt(avg * 10) ? "" : "about "}${vs(avg, 1)} ${c.su}`))}`) : "") : PLINE(`In which part is ${w} going fastest?`) + PLINE("How can you tell from the graph?") + (li === 3 ? PLINE("Average speed for the whole trip, stops included:") : "")),
      why:`${one} ${P.some(p => !p.dir) ? "A flat part means the distance from home isn’t changing: a stop, not a flat road." : ""}${c.per === 60 && li >= 1 ? " For km/h, find how far in 1 minute, then in 60." : ""}` };
  }
  /* ---------- B: draw the graph of a story ---------- */
  const glassMM = (q, g) => mmW(glassPic(q, g).replace("<svg viewBox", '<svg class="pcPic glsP" viewBox'), .24 * DK());
  function glassAx(f, T){ const W = 170, H = 118, x0 = 24, y0 = H - 20, w = W - x0 - 12, h = y0 - 12; let d = ""; if(f){ const a = []; for(let i = 0; i <= 60; i++){ const t = T * i / 60; a.push(`${(x0 + w * .92 * i / 60).toFixed(1)},${(y0 - h * .92 * f(t) / 12).toFixed(1)}`); } d = `<polyline points="${a.join(" ")}" fill="none" stroke="${PLN.green}" stroke-width="2.6" stroke-linejoin="round"/>`; }
    return mmW(`<svg class="pcPic glsA" viewBox="0 0 ${W} ${H}" role="img" aria-label="Empty axes: height of the water against time"><path d="M${x0} 6V${y0}H${W - 6}" fill="none" stroke="${PLN.axis}" stroke-width="1.7"/><path d="M${x0} 2l-3.600 7h7.200zM${W - 2} ${y0}l-7 -3.600v7.200z" fill="${PLN.axis}"/><text class="ui" x="${x0 + w / 2}" y="${H - 4}" font-size="11.5" text-anchor="middle" fill="${PLN.axis}">time</text><text class="ui" transform="translate(13 ${y0 - h / 2}) rotate(-90)" font-size="11.5" text-anchor="middle" fill="${PLN.axis}">height of the water</text>${d}</svg>`, .24 * DK()); }
  function wPlot(level, i, o, used){
    const li = LVI[level], k = nxt(used, "B" + level, [["walk"], ["walk", "walk"], ["walk", "glass"], ["glass", "walk"]][li]);
    if(k === "glass"){ const G = li === 2 ? [["cyl", "two"], ["owt", "cone"], ["flask", "two"]] : [["cone", "flask"], ["ball", "waist"], ["tulip", "cone"], ["waist", "flask"]], gs = nxt(used, "Bg" + level, G), D = gs.map(g => { const q = { tab:4, kind:"curve", g, k:3, h1:6, T:(WT.GLASS[g].T || [8])[0] }, R = WT.derive(q); return { g, q, R }; });
      const pair = key => `<div class="twoG">${D.map(z => `<div class="gls">${glassMM(z.q, z.g)}<div class="glN">${WT.GLASS[z.g].s}</div>${glassAx(key ? z.R.h : null, z.R.T)}</div>`).join("")}</div>`;
      return { it:{ q:"glass" + gs, steps:[{}] }, cc:"wsGls", ask:"Water runs steadily into each one. Sketch the height of the water as time goes by.", fig:() => pair(false), figKey:() => pair(true), ans:() => PLINE("Where is the graph steepest? Why?") + wls(1), key:"", why:D.map(z => `${cap(WT.GLASS[z.g].s)}: ${lc(WT.fillWords(z.g))}`).join(" ") }; }
    const z = uniq(used, () => { const q = Object.assign(tryQ(() => WT.makeWalk(pick([["one", "stop"], ["stop", "back"], ["back", "change"], ["back", "change"]][li])), q => { const F0 = WT.walkFacts(q); return q.parts && F0.pts.every(p => isInt(p[0]) && isInt(p[1])) && F0.pts.length >= (li === 0 ? 2 : 4); }), { tab:1 }); return { q, R:WT.derive(q) }; }, z => "B" + z.R.story), { q, R } = z, P = R.pts, win = [0, 10, 0, 10];
    const fig = key => PLP({ win, xt:"time (seconds)", yt:"distance from home (metres)", lines:key ? [{ pts:P, c:PLN.green, sw:2.8 }] : [], pts:key ? P.map(p => [p[0], p[1], "", PLN.green]) : [], aria:"Axes for a walk" }, 5.6);
    return { it:{ q:R.story, steps:[{}] }, ask:`${R.story} Draw the graph.`, fig:() => fig(false), figKey:() => fig(true), steps:(L, key) => L <= 1 ? `<div class="stp ind">${P.slice(1).map(p => BL("", vs(p[1]), key, "xs", "").replace('<span class="blk">', `<span class="blk"><span class="wt">after ${vs(p[0])} s:</span>`) + `<span class="wd">m</span>`).join("")}</div>` : key ? "" : PLINE("Where is the graph flat? Why?"), why:walkWhy(q, R) };
  }
  /* ---------- C: what stays the same? ---------- */
  function wSame(level, i, o, used){
    const li = LVI[level], k = nxt(used, "C" + level, [["sum", "y", "diff", "x"], ["diff", "x", "sum", "quo", "y"], ["quo", "sum", "x", "prod", "y"], ["prod", "quo", "sum"]][li]), OPN = { sum:`${X_} + ${Y_}`, diff:`${Y_} − ${X_}`, quo:`${Y_} ÷ ${X_}`, prod:`${X_} × ${Y_}` };
    if(k === "prod"){ const v = nxt(used, "Cp", [12, 18, 24]), xs = [1, 2, 3, 4, 6, 12].filter(x => v % x === 0).slice(0, 6), ys = xs.map(x => v / x), Y = v, yg = v === 12 ? 1 : 2, win = [0, 12, 0, Y], fig = key => PLP({ win, yg, xe:2, ye:2, lines:key ? [{ pts:Array.from({ length:45 }, (_, j) => 1 + j * .25).map(x => [x, v / x]), c:PLN.green, sw:2.2 }] : [], pts:key ? xs.map((x, j) => [x, ys[j], "", PLN.green]) : [], aria:"A plane from 0 to " + v }, 4.9);
      return { it:{ q:"prod" + v, steps:[{}] }, ask:`Here ${NW(`${X_} × ${Y_} = ${v}`)} for every pair. Fill in the table and plot the points. Do they make a straight line?`, fig:() => fig(false), figKey:() => fig(true), steps:(L, key) => `<div class="ind">${tbl(xs, ys, key)}</div>` + (key ? "" : PLINE("A straight line? Why, or why not?") + wls(1)), key:"Not a straight line", why:`As ${X_} goes up by 1, ${Y_} goes down by a different amount each time: ${ys[0]} to ${ys[1]} is ${ys[0] - ys[1]} less, but ${vs(ys[1])} to ${vs(r6(v / 3))} is only ${vs(r6(ys[1] - v / 3))} less. The curve is called a hyperbola.` }; }
    const v = uniq(used, () => k === "x" || k === "y" ? (li === 0 ? pick([2, 3, 4, 5]) : pick([-4, -3, -2, 2, 3, 4])) : li >= 2 && k !== "quo" ? pick([5, 7, 8, -2, -3, 4]) : pick(SS.OPS[k].vals.filter(z => k !== "diff" || z <= 4)), z => "C" + k + z), q = { tab:1, kind:"chart", op:k, v }, R = SS.derive(Object.assign({}, q, { v:Math.abs(v) })), L = k === "x" ? UP(v) : k === "y" ? LN(0, v) : k === "sum" ? LN(-1, v) : k === "diff" ? LN(1, v) : LN(v, 0), neg4 = v < 0 || k === "x" || k === "y" || li >= 1, win = neg4 ? [-6, 6, -6, 6].map((z, j) => k === "sum" && v > 5 ? [-2, 9, -2, 9][j] : z) : [0, 10, 0, 10];
    const pts = k === "x" ? [-2, 0, 1, 3].map(y => [v, y]) : k === "y" ? [-3, 0, 2, 4].map(x => [x, v]) : (() => { const a = []; for(let x = win[0]; x <= win[1]; x++){ const y = yOf(L, x); if(isInt(y) && y >= win[2] && y <= win[3] && (k !== "quo" || x)) a.push([x, y]); } const n = a.length; return n <= 4 ? a : [a[Math.floor(n * .15)], a[Math.floor(n * .4)], a[Math.floor(n * .65)], a[n - 2]]; })();
    const what = k === "x" ? X_ : k === "y" ? Y_ : OPN[k];
    return { it:{ q:"same" + k + v, steps:[{}] }, ask:"Four points are marked on this line. Read them. What stays the same at every one?", fig:() => PLP({ win, lines:[{ L, c:PLN.teal, sw:2.6 }], pts:pts.map(p => [p[0], p[1], "", PLN.ink]), aria:"A line with four points marked" }, mmFit(win, 5.2)),
      steps:(Lv, key) => `<div class="ind">${tbl(pts.map(p => p[0]), pts.map(p => p[1]), key, true)}</div>` + (key ? "" : PLINE("What stays the same:") + PLINE("Equation:")), key:`${NW(`${what} = ${vs(v)}`)}${k === "sum" || k === "diff" || k === "quo" ? `, so ${E_(L)}` : ""}`, why:k === "x" ? "The line is vertical: every point is the same distance along." : k === "y" ? "The line is horizontal: every point is at the same height." : `Check with one point: ${NW(PT(pts[1]))}. The equation is the rule that every point fits.` };
  }
  /* a table of values: ys blank for the student (both: both rows blank) */
  const tbl = (xs, ys, key, both, hx, hy) => `<table class="tq valT"><tr><th>${hx || X_}</th>${xs.map(x => `<td>${both ? key ? `<b class="gK">${vs(x)}</b>` : "" : vs(x)}</td>`).join("")}</tr><tr><th>${hy || Y_}</th>${ys.map(y => `<td>${key ? `<b class="gK">${vs(y)}</b>` : ""}</td>`).join("")}</tr></table>`;
  /* ---------- D: a start and a step ---------- */
  const unX = s => s.x.n === s.x.u ? s.x.u : `${s.x.n} (${s.x.u.replace("kilometres", "km")})`, unY = s => s.y.$ ? `${s.y.n} ($)` : s.y.u && !s.y.n.includes(s.y.u) ? `${s.y.n} (${s.y.s || s.y.u})` : s.y.n;
  function wStory(level, i, o, used){
    const li = LVI[level];
    if(li === 3 && nth(used, "D3") % 2 === 0){ const it = freshIt(used, () => mBack("spicy")); if(it) return fromNum(it, { n:2, fig:"" }); }
    const z = uniq(used, () => startQ(li === 0 ? false : Math.random() < (li === 1 ? .5 : .7), s => !s.below || li >= 2), z => "D" + z.s.id + (li < 2 ? "" : z.m + "/" + z.c)), { s, m, c, L, R } = z, st = s.id === "tank" ? 2 : 1, xs = [0, 1, 2, 3, 4], ys = xs.map(x => c + m * x), n = m < 0 ? r6(-c / m) : pick([8, 10, 12]);
    const extra = li === 0 ? null : m < 0 ? [({ "water left":"When is the tank empty?", "pages left":"When are there no pages left?", "battery left":"When is the battery flat?" })[s.y.n] || `When does the ${nmY(s)} reach 0?`, `after ${XUs(s, n)}`] : [s.y.n === "savings" ? `How much is saved after ${XUs(s, n)}?` : `What is the ${nmY(s)} ${s.x.n === "time" ? "after" : "for"} ${XUs(s, n)}?`, YUs(s, c + m * n)];
    return { it:{ q:"story" + s.id + m + c, steps:[{}] }, ask:`${s.say(m, c)} Fill in the table, then write the equation.`, fig:"",
      steps:(Lv, key) => `<div class="ind">${tbl(xs, ys, key, false, unX(s), unY(s))}</div>` + (Lv <= 1 ? row(BL("the start", YUs(s, c), key, ""), BL("the step", `${m < 0 ? MINUS : "+"}${YUs(s, Math.abs(m))}`, key, "")) : "") + (Lv === 0 ? row(`<span class="mpre">${Y_} =</span>`, BB(vs(m), key, "n1"), `<span class="mpre">${X_} +</span>`, BB(vs(c), key, "n1")) : key ? row(`<b class="gK">${E_(L)}</b>`) : PLINE(`${Y_} =`)) + (extra ? key ? row(`<b class="gK wdK">${cap(extra[1])}</b>`) : PLINE(extra[0]) : "") + (li >= 2 && !key ? PLINE(m < 0 ? "Does the line still make sense after that? Why?" : `What does the ${vs(m)} tell us?`) : ""),
      why:`${YUs(s, c)} is ${s.start}: it happens once. Every ${s.x.one} ${m < 0 ? "takes away" : "adds"} ${YUs(s, Math.abs(m))}, so the step goes with ${X_}.${li >= 2 ? m < 0 ? ` ${s.stop}` : ` The gradient is in ${s.per}.` : ""}` };
  }
  /* ---------- E: table, graph, equation ---------- */
  function wTab(level, i, o, used){
    const li = LVI[level], L = uniq(used, () => { const L = lineFor(level, li === 0 ? { c1:3 } : {}, L => Math.abs(L.c.v) <= 4 && Math.abs(L.m.v) <= 3 && L.m.d <= 3); return L; }, L => "E" + JSON.stringify(L)), d = L.m.d, giveEq = li === 0 || li === 1 && nth(used, "E1") % 2 === 1, dx = li >= 2 && d === 1 ? 2 : d;
    let xs = li === 0 ? [0, 1, 2, 3] : [-2, -1, 0, 1, 2].map(x => x * dx); if(li === 3) xs = (d > 1 ? [-2, -1, 1, 2] : [-3, -2, 1, 2, 5]).map(x => x * d); xs = xs.filter(x => Math.abs(yOf(L, x)) <= 8); const ys = xs.map(x => yOf(L, x)), Y = Math.max(6, ...ys.map(Math.abs)), X = Math.max(li === 0 ? 5 : 4, ...xs.map(Math.abs)) + (li === 0 ? 0 : 0), win = li === 0 ? [0, 6, 0, Math.max(8, ...ys) + 1] : [-Math.max(6, X), Math.max(6, X), -Y, Y].map(v => v % 1 ? Math.round(v) : v), on = (key) => PLP({ win, lines:key ? [{ L, c:PLN.green, sw:2.4 }] : [], pts:key ? xs.map((x, j) => [x, ys[j], "", PLN.green]) : [], aria:"A number plane" }, mmFit(win, 5.2, 74, 72));
    const T = key => giveEq ? tbl(xs, ys, key) : tabQ(xs, ys).replace('class="tq"', 'class="tq valT"');
    return { it:{ q:"tab" + JSON.stringify(L), steps:[{}] }, ask:giveEq ? `Fill in the table for ${E_(L)}. Plot the points, then draw the line.` : `Plot the points and draw the line. What is the equation?${li === 3 ? ` Look carefully at the ${X_} row.` : ""}`, fig:() => on(false), figKey:() => on(true),
      steps:(Lv, key) => `<div class="ind">${T(key)}</div>` + (giveEq ? key ? "" : PLINE(`From one point to the next, ${Y_} goes`) : key ? row(`<b class="gK">${E_(L)}</b>`) : (Lv <= 2 ? row(BL("the start", ratT(L.c), false, ""), BL("the step", "", false, "")) : "") + PLINE(`${Y_} =`)),
      why:giveEq ? `The start is ${ratT(L.c)}, where ${X_} = 0. Then ${Y_} goes ${L.m.n < 0 ? "down" : "up"} ${vs(Math.abs(r6(ys[1] - ys[0])))} every time${li === 0 || dx === 1 ? "" : ` ${X_} goes up ${vs(xs[1] - xs[0])}`}: the gradient is ${ratH(L.m)}.` : `When ${X_} = 0, ${Y_} = ${ratT(L.c)}: the start. ${Y_} goes ${L.m.n < 0 ? "down" : "up"} ${vs(Math.abs(r6(ys[1] - ys[0])))} when ${X_} goes up ${vs(xs[1] - xs[0])}, so ${NW(`${M_} = ${ratH(L.m)}`)}.` };
  }
  /* names for several lines: each one where it is clear of the other lines, the axes and the other names */
  function labsFor(Ls, win, nm, cols){
    const g = planeGeo({ win, sq:20, fs:11 }), seg = Ls.map(L => clipLine(L, win).map(p => [g.X(p[0]), g.Y(p[1])])), put = [];
    const dS = (p, [a, b]) => { const u = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]), 0, 1); return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t); };
    const axes = [[[g.X(win[0]), g.Y(0)], [g.X(win[1]), g.Y(0)]], [[g.X(0), g.Y(win[2])], [g.X(0), g.Y(win[3])]]];
    return Ls.map((L, j) => {
      const [a, b] = seg[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; let best = null;
      [.95, .9, .84, .78, .06, .11, .17, .7].forEach((t, i) => [1, -1].forEach(sd => {
        const p = [a[0] + (b[0] - a[0]) * t + nx * 11 * sd, a[1] + (b[1] - a[1]) * t + ny * 11 * sd]; if(p[0] < 9 || p[1] < 11 || p[0] > g.X(win[1]) - 4 || p[1] > g.Y(win[2]) - 5) return;
        const d = Math.min(26, ...seg.filter((x, k) => k !== j).map(x => dS(p, x) * 1.1), ...axes.map(x => dS(p, x) * .9), ...put.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]) * .8)) - i * .7; if(!best || d > best.d) best = { d, p };
      }));
      const p = best ? best.p : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; put.push(p);
      return `<text x="${p[0].toFixed(1)}" y="${(p[1] + 4.5).toFixed(1)}" font-size="15" class="halo" font-style="italic" text-anchor="middle" fill="${cols[j]}">${nm[j]}</text>`;
    }).join("");
  }
  /* ---------- F: read the lines ---------- */
  function setOf(level, n, used, key){ /* n lines that can be told apart on one plane */
    const li = LVI[level], out = []; let t = 0; while(out.length < n && t++ < 500){ let L; if(li >= 1 && out.length === n - 1 && Math.random() < .6) L = pick([UP(pick([-4, -3, 3, 4, 5])), LN(0, pick([-4, -3, 3, 4]))]); else L = lineFor(level, li === 0 ? { c1:3 } : {}, L => Math.abs(L.c.v) <= 4 && Math.abs(L.m.v) <= 3); const P = clipLine(L, W6); if(!P || out.some(M => sameL(M, L) || !M.k && !L.k && Math.abs(M.m.v - L.m.v) < .3 && Math.abs(M.c.v - L.c.v) < 3 || !M.k && !L.k && M.c.v === L.c.v) || t < 350 && used.has(key + JSON.stringify(L))) continue; used.add(key + JSON.stringify(L)); out.push(L); } return out; }
  function wRead(level, i, o, used){
    const li = LVI[level], Ls = setOf(level, li === 0 ? 2 : 3, used, "F"), nm = ["p", "q", "r"], order = shuffle(Ls), g = PLP({ win:W6, lines:order.map((L, j) => ({ L, c:c3L[j], sw:2.5, dash:DS[j] })), aria:"Lines on a number plane" }, 5.4, labsFor(order, W6, nm, c3L));
    const say = L => L.k ? `${E_(L)}` : !L.m.n ? E_(L) : `starts at ${ratT(L.c)}, then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}`;
    return { it:{ q:"read" + JSON.stringify(Ls), steps:[{}] }, ask:`Write the equation of ${order.length === 2 ? "each line" : "each of the three lines"}.`, fig:() => g,
      steps:(Lv, key) => order.map((L, j) => Lv === 0 ? row(`<span class="lnN">${nm[j]}</span>`, BL("start", ratT(L.c), key, "xs"), BL("step", vs(L.m.v), key, "xs")) + (key ? row(`<b class="gK">${E_(L)}</b>`) : PLINE(`${Y_} =`)) : row(`<span class="lnN">${nm[j]}</span>`, key ? `<b class="gK">${E_(L)}</b>` : `<span class="ln"></span>`)).join(""),
      why:order.map((L, j) => `${LV(nm[j])}: ${L.k ? "vertical, so every point is the same distance along" : !L.m.n ? "horizontal, so every point is at the same height" : say(L)}.`).join(" ") };
  }
  /* ---------- G: draw the lines ---------- */
  function wDrawL(level, i, o, used){
    const li = LVI[level], Ls = setOf(level, li === 0 ? 1 : 2, used, "G"), nm = ["p", "q"], sg = v => v < 0 ? "−" : "+";
    const std = L => { const a = -L.m.n, b = L.m.d, k = L.c.v * b, s = a < 0 ? -1 : 1, co = (v, t) => (Math.abs(v) === 1 ? "" : vs(Math.abs(v))) + t; return `<span class="nw eqn">${co(a * s, X_)} ${sg(b * s)} ${co(b * s, Y_)} = ${vs(k * s)}</span>`; };
    const eq = Ls.map((L, j) => L.k || !L.m.n ? E_(L) : li === 3 && isInt(L.c.v * L.m.d) ? std(L) : E_(L, { flip:li >= 1 && L.c.n && j === 1 }));
    return { it:{ q:"draw" + JSON.stringify(Ls), steps:[{}] }, ask:Ls.length === 1 ? `Draw the line ${eq[0]}.` : `Draw both lines and label them. &ensp;${NW(`${LV("p")}: ${eq[0]}`)} &ensp; ${NW(`${LV("q")}: ${eq[1]}`)}`, fig:() => blank6(null, 5.4), figKey:() => PLP({ win:W6, lines:Ls.map((L, j) => ({ L, c:j ? PLN.purple : PLN.green, sw:2.5, dash:DS[j] })) }, 5.4, Ls.length > 1 ? labsFor(Ls, W6, nm, [PLN.green, PLN.purple]) : ""),
      steps:(Lv, key) => li === 0 ? row(`<span class="wt">Start at</span>`, `<span class="mpre g">(0,</span>`, BB(ratT(Ls[0].c), key, "n1"), `<span class="mpre g">)</span>`) + row(`<span class="wt">For every 1 across, go up</span>`, BB(vs(Ls[0].m.v), key, "n1")) : "", ans:() => "",
      why:Ls.map((L, j) => `${Ls.length > 1 ? LV(nm[j]) + ": " : ""}${L.k ? "vertical" : !L.m.n ? "horizontal" : `${li === 3 && isInt(L.c.v * L.m.d) ? `${E_(L)}: ` : ""}start at ${NW(PT([0, L.c.v]))}, then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}`}.`).map(cap).join(" ") };
  }
  /* ---------- H: parallel ---------- */
  function wPar(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const A = lineFor(li === 0 ? "sweet" : level, li === 0 ? { c1:3 } : {}, L => Math.abs(L.m.v) <= 3 && Math.abs(L.c.v) <= 3), P = li === 0 ? [0, pick([-4, -3, -2, 5])] : [pick([-3, -2, -1, 1, 2, 3]), rnd(-4, 4)], c = rat(P[1] * A.m.d - A.m.n * P[0], A.m.d); return Math.abs(yOf(A, P[0]) - P[1]) >= 2 && Math.abs(c.v) <= 8 && (li >= 2 || c.d === 1) ? { A, P, B:{ m:A.m, c } } : null; }, z => "H" + JSON.stringify(z)), { A, P, B } = z, gap = ratT(absR(rat(A.c.n * B.c.d - B.c.n * A.c.d, A.c.d * B.c.d))), pp = [PTL(P, "P", PLN.purple, A.m.v > 0 ? 9 : -9, 15)];
    return { it:{ q:"par" + JSON.stringify(z), steps:[{}] }, ask:`Draw the line through P that is parallel to ${E_(A)}. What is its equation?`, fig:() => blank6({ lines:[{ L:A, c:PLN.teal, sw:2.5 }], pts:pp }), figKey:() => blank6({ lines:[{ L:A, c:PLN.teal, sw:2.5 }, { L:B, c:PLN.purple, sw:2.5, dash:DS[1] }], pts:pp }),
      steps:(L, key) => (L <= 1 ? row(BL("gradient of the first line", ratH(A.m), key, "xs"), BL("gradient of the new line", ratH(B.m), key, "xs")) : "") + (key ? row(`<b class="gK">${E_(B)}</b>`) : PLINE(`${Y_} =`)) + (li >= 1 ? key ? row(`<b class="gK wdK">The gap is always ${gap}.</b>`) : PLINE(`How far apart are they, straight up, at ${NW(`${X_} = 100`)}?`) : ""), why:`The same step, ${ratH(A.m)}, so neither line ever catches the other. ${P[0] === 0 ? `P is on the ${Y_}-axis, so its height is the start.` : `Step back from P to the ${Y_}-axis to find the start: ${ratT(B.c)}.`}` };
  }
  /* ---------- I: a quarter turn ---------- */
  function wPerp(level, i, o, used){
    const li = LVI[level], M0 = [[[2, 1], [1, 2], [3, 1]], [[-2, 1], [3, 1], [-1, 2], [1, 3], [-3, 1]], [[3, 2], [-2, 3], [2, 3], [-3, 2]], [[-3, 2], [4, 3], [-3, 4], [3, 4]]][li], [n, d] = nxt(used, "I" + level, M0), m = rat(n, d), P = pick([[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0]]), big = Math.max(Math.abs(n), d), k = big <= 2 ? 2 : 1, A = LNW2(m, P), mp = perpOf(m), B = LNW2(mp, P), Q = [P[0] + d * k, P[1] + n * k], T = n > 0 ? [P[0] - n * k, P[1] + d * k] : [P[0] - n * k, P[1] + d * k], c1 = [Q[0], P[1]], c2 = [P[0], T[1]];
    const base = { lines:[{ L:A, c:PLN.teal, sw:2.5 }, SEG(P, c1, PLN.orange, { sw:2 }), SEG(c1, Q, PLN.orange, { sw:2 })], pts:[PTL(P, "P", PLN.ink, -9, n > 0 ? 15 : -7)] };
    return { it:{ q:"perp" + n + d + P, steps:[{}] }, ask:`The triangle on this line goes ${vs(d * k)} across and ${vs(Math.abs(n) * k)} ${n < 0 ? "down" : "up"}. Turn it a quarter turn about P, then draw the perpendicular line.`, fig:() => blank6(base), figKey:() => blank6({ lines:base.lines.concat([{ L:B, c:PLN.purple, sw:2.5, dash:DS[1] }, SEG(P, c2, PLN.green, { sw:2 }), SEG(c2, T, PLN.green, { sw:2 })]), pts:base.pts }),
      steps:(L, key) => row(BL(LV("m") + "<sub>1</sub>", ratH(m), key, "xs"), BL(LV("m") + "<sub>2</sub>", ratH(mp), key, "xs"), BL(`${LV("m")}<sub>1</sub> × ${LV("m")}<sub>2</sub>`, "−1", key, "xs")) + (key || li === 0 ? "" : PLINE("What happened to the run and the rise?")), why:`${vs(d * k)} across became ${vs(d * k)} up, and ${vs(Math.abs(n) * k)} ${n < 0 ? "down" : "up"} became ${vs(Math.abs(n) * k)} ${n < 0 ? "to the right" : "to the left"}. The run and the rise swap places, and one of them changes sign.` };
  }
  const LNW2 = (m, A) => ({ m, c:rat(A[1] * m.d - m.n * A[0], m.d) });
  /* ---------- J: parallel, perpendicular or neither? ---------- */
  function wKind(level, i, o, used){
    const li = LVI[level], rows = []; let t = 0; const need = shuffle(["par", "perp", "no", pick(["par", "perp", "no"]), "perp"]).slice(0, li === 0 ? 4 : 5);
    need.forEach(w => { const q = tryQ(() => kindQ(level === "sweet" ? "sweet" : level), q => { const R = SS.derive(q); return R.ok === w && (li >= 2 || q.A.m.d === 1) && Math.abs(q.A.m.v) !== 1 && !used.has("J" + JSON.stringify([q.A, q.B])); }); if(q){ used.add("J" + JSON.stringify([q.A, q.B])); rows.push(q); } });
    if(li >= 1){ const v = pick([2, 3, 4]), w = pick([-1, 1, 5]); rows.splice(rnd(0, rows.length), 1, { spec:true, a:E_(UP(v)), b:E_(LN(0, w)), ok:"perp" }); }
    const lab = { par:"Parallel", perp:"Perpendicular", no:"Neither" }, R = rows.map(q => q.spec ? { a:q.a, b:q.b, ok:"perp", g:"vertical, horizontal" } : { a:E_(q.A), b:E_(q.B, { flip:li >= 1 && q.flipB }), ok:SS.derive(q).ok, g:`${ratH(q.A.m)} and ${ratH(q.B.m)}` });
    return { it:{ q:"kind" + R.map(r => r.a + r.b).join(), steps:[{}] }, full:true, cc:"wsKind", ask:"Compare the gradients. Are the two lines parallel, perpendicular or neither?", fig:"", steps:(L, key) => `<table class="tblP kindT ind"><tr><th>Two lines</th><th>their gradients</th><th>Circle one</th></tr>${R.map(r => `<tr><td class="tq">${r.a} &ensp;and&ensp; ${r.b}</td><td class="tg">${key ? `<b class="gK">${r.g}</b>` : ""}</td><td class="tc">${CW(Object.values(lab), key ? Object.keys(lab).indexOf(r.ok) : -1)}</td></tr>`).join("")}</table>`,
      why:"The same gradient: parallel. Two gradients that multiply to −1: perpendicular. Changing only the sign, or only turning the fraction upside down, isn’t enough." };
  }
  /* ---------- K: a line through a point ---------- */
  function wThrough(level, i, o, used){
    const li = LVI[level], rel = li === 0 ? "par" : nxt(used, "K" + level, li === 1 ? ["par", "perp"] : ["perp", "par"]), it = freshIt(used, () => eqnItem(li === 0 ? "mild" : level, rel)); if(!it) return null; const L = it.steps[0].L, q = it.mq;
    return { it, ask:it.q, fig:li <= 1 ? () => blank6({ lines:[{ L:q.A, c:PLN.teal, sw:2.5 }], pts:[PTL(q.P, "P", PLN.purple, 9, 15)] }, 4.8) : "", figKey:li <= 1 ? () => blank6({ lines:[{ L:q.A, c:PLN.teal, sw:2.5 }, { L, c:PLN.purple, sw:2.5, dash:DS[1] }], pts:[PTL(q.P, "P", PLN.purple, 9, 15)] }, 4.8) : null,
      steps:(Lv, key) => (Lv <= 2 ? row(BL("gradient of the new line", ratH(L.m), key, "xs")) : "") + (key ? "" : wls(li >= 2 ? 2 : 1)) + (key ? row(`<b class="gK">${E_(L)}</b>`) : PLINE(`${Y_} =`)), why:it.steps[0].why() };
  }
  /* ---------- L: two plans ---------- */
  function wPlans(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => dealOf(), z => "L" + z.D.id), W = z.D.n, one = n => plur(n, z.D.one, z.D.u), n1 = Math.max(1, Math.floor(z.x) - 2), n2 = Math.ceil(z.x) + 2, cA = n => z.ca + z.ma * n, cB = n => z.cb + z.mb * n, X = Math.max(8, Math.ceil(z.x) + 3), topY = Math.max(cA(X), cB(X)), yg = topY > 100 ? 20 : topY > 45 ? 10 : 5, Y = Math.ceil(topY / yg) * yg, win = [0, X, 0, Y], cut = L => { const x = Math.min(X, (Y - L.c.v) / L.m.v); return [[0, L.c.v], [x, yOf(L, x)]]; };
    const fig = on => PLP({ win, yg, xt:z.D.xn, yt:"cost ($)", lines:on ? [{ pts:cut(z.A), c:PLN.teal, sw:2.5, h:"A", dx:-13, dy:3 }, { pts:cut(z.B), c:PLN.purple, sw:2.5, dash:DS[1], h:"B", dx:-4, dy:19 }] : [], pts:on === 2 ? [[z.x, z.y, "", PLN.green]] : [], aria:"Cost against " + z.D.xn }, Math.min(5.6, 72 / (X + 2)));
    const G = (v, key) => key ? `<b class="gK">${v}</b>` : `<span class="ln sh xs"></span>`;
    return { it:{ q:"plans" + z.D.id, steps:[{}] }, full:true, side:true, cc:"wsPlans", ask:`${dealW(z)}${li === 0 ? "" : " Draw both lines and label them A and B."}`, fig:() => fig(li === 0 ? 1 : 0), figKey:() => fig(2),
      steps:(L, key) => (li >= 1 ? row(`<span class="wt">A:</span>`, key ? `<b class="gK">${E_(z.A)}</b>` : `<span class="mpre g">${Y_} =</span><span class="ln sh"></span>`, `<span class="wt">B:</span>`, key ? `<b class="gK">${E_(z.B)}</b>` : `<span class="mpre g">${Y_} =</span><span class="ln sh"></span>`) : "") + [n1, n2].map(n => row(`<span class="wt">${one(n)}:</span>`, `<span class="blk"><span class="wt">A costs $</span>${G(vs(cA(n)), key)}</span>`, `<span class="blk"><span class="wt">B costs $</span>${G(vs(cB(n)), key)}</span>`)).join("") + (key ? row(`<span class="wt">They cost the same for</span><b class="gK">${one(z.x)} (${money(z.y)} each)</b>`) + row(`<b class="gK wdK">A for fewer than ${vs(z.x)} ${z.D.u}, B for more.</b>`) : PLINE("They cost the same for") + PLINE("Who should choose A, and who should choose B?") + (li >= 2 ? wls(1) : "")),
      why:`B costs ${money(z.cb - z.ca)} more to start with, and A costs ${money(z.ma - z.mb)} more for every ${z.D.one}: ${NW(`${z.cb - z.ca} ÷ ${z.ma - z.mb} = ${vs(z.x)}`)}.` };
  }
  /* ---------- M: which relationship? ---------- */
  function wWhich(level, i, o, used){
    const li = LVI[level], T = shuffle(["zero", "start", "no", "zero", "start", "no"]).slice(0, 6).slice(0, li === 0 ? 4 : 5), seen = {}, rows = T.map(t => { const L = RELS[t].filter(r => !seen[r[0]] && !used.has("M" + r[0])), r = pick(L.length ? L : RELS[t].filter(r => !seen[r[0]])); seen[r[0]] = 1; used.add("M" + r[0]); return [r[0], t, cap(r[1])]; });
    return { it:{ q:"which" + rows.map(r => r[0]).join(), steps:[{}] }, full:true, cc:"wsWhich", ask:"What would the graph of each one look like? Say how you know.", fig:"", steps:(L, key) => sortT(rows, [["zero", "a line from (0, 0)"], ["start", "a line with a start"], ["no", "not a line"]], key, "The relationship", "How do you know?"), why:"Two questions settle it. Is it 0 when the other one is 0? Does it change by the same amount every time?" };
  }
  /* ---------- N: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const lv0 = level === "sweet" ? "mild" : level, f = nxt(used, "N" + level, LVI[level] <= 1 ? [sMis, gMis, pMis] : [pMis, sMis, gMis]), it = freshIt(used, () => f(lv0)); if(!it) return null; const s = it.steps[0], ok = s.opts.find(x => x.ok), trip0 = it.eng === "wt" && it.mq && it.mq.tab === 3;
    const F0 = () => { if(trip0 && it.mq.kind === "one") return tripFig(WT.tripFacts(it.mq), { maxW:70 }); if(it.pic) return mmW(it.pic, .19 * DK()); if(!it.mq || it.after) return ""; return SCN(it, it.eng === "ss" ? it.stop : null, { maxW:80 }); };
    return { it, ask:it.q.replace(/ What is wrong with that\?$/, ""), cc:"wsFlaw", fig:F0, ans:L => PLINE("What is wrong?") + wls(1) + (f === gMis ? "" : PLINE("It should be")), key:`<span class="kw">${ok.h}</span>`, why:s.why() };
  }
  /* ---------- O: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = LVI[level], ln = (ok) => lineFor(level, { c:true }, L => Math.abs(L.m.v) !== 1 && (!ok || ok(L))), mk = [
      () => { const L = ln(); return [`the gradient of ${E_(L, { flip:li > 0 && Math.random() < .5 })}`, ratH(L.m)]; },
      () => { const L = ln(); return [NB(`where ${E_(L)} crosses the ${Y_}-axis`), NW(PT([0, L.c.v]))]; },
      () => { const L = ln(L => L.m.d === 1), x = rnd(li ? -3 : 2, 5) || 2; return [`${E_(L)}: ${Y_} when ${X_} = ${vs(x)}`, vs(yOf(L, x))]; },
      () => { const m = pick(li ? [-2, 3, -3, 4] : [2, 3, 4]), c = pick(li ? [-5, -1, 6] : [1, 4, 5]); return [`starts at ${vs(c)}, ${m < 0 ? "down" : "up"} ${Math.abs(m)} for every 1 across`, E_(LN(m, c))]; },
      () => { const v = pick([3, 5, -2]); return Math.random() < .5 ? [`horizontal, through ${NW(PT([1, v]))}`, E_(LN(0, v))] : [`vertical, through ${NW(PT([v, 1]))}`, E_(UP(v))]; },
      () => { const L = ln(); return [`the gradient of a line parallel to ${E_(L)}`, ratH(L.m)]; },
      () => { const L = li < 2 ? LN(pick([2, 3, 4, -2, -3]), pick([1, 5, -4])) : ln(L => L.m.d > 1); return [`the gradient of a line perpendicular to ${E_(L)}`, ratH(perpOf(L.m))]; },
      () => { const m = pick([2, 3, 5]), a = pick([4, 6, 7]); return [`${E_(LN(m, 0))}. ${X_} goes from ${a} to ${2 * a}. What happens to ${Y_}?`, "it doubles"]; },
      () => { const L = ln(L => L.m.d === 1), x = 2, y = yOf(L, x) + pick([0, 0, 1]); return [`Is ${NW(PT([x, y]))} on ${E_(L)}?`, y === yOf(L, x) ? "yes" : "no"]; }
    ];
    const parts = shuffle(mk).slice(0, 6).map(f => f()), rw = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${p[0]}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.join(), steps:[{}] }, full:true, cc:"drl", ask:"Quick ones: just the answer.", fig:"", steps:(L, key) => `<div class="fGrid ind">${parts.map((p, j) => rw(p, j, key)).join("")}</div>`, why:"" };
  }
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:mk(make), card }, x || {});
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Tell the story", "A distance–time graph in parts: how long, how far, how fast, and what is happening. Includes the average speed at Spicy.", `flat: stopped, 400 m from home`, "Tell the story of the graph.", wTale, { off:true, mix:true, max:4 }),
    T_("B", "#0369a1", "#f0f9ff", 1, "Draw the graph of a story", "A walk to draw on axes. From Medium, glasses that fill with water: wide, narrow, or changing.", `2 m each second for 3 seconds: up to 6 m`, "Draw the graph.", wPlot, { setN:2, off:true, mix:true }),
    T_("C", "#7c3aed", "#f5f3ff", 2, "What stays the same?", "Read four points on a line and find the rule that every one fits, with horizontal and vertical lines too. From Medium, a rule that does not give a line.", `(1, 7), (3, 5), (6, 2): x + y = 8`, "What stays the same at every point?", wSame),
    T_("D", "#c2410c", "#fff7ed", 4, "A start and a step", "A story, its table and its equation: taxis, plants, candles, savings, phone batteries. When does it reach 0, and does the line still make sense after that? Spicy starts from two facts.", `$5 to get in, then $3 a kilometre: y = 3x + 5`, "From a story to an equation.", wStory, { allN:2 }),
    T_("E", "#1d4ed8", "#eff6ff", 2, "Table, graph and equation", "Fill in a table and draw the line, or go from a table to its graph and equation. From Medium, x goes up in steps bigger than 1.", `x: 0, 1, 2 and y: 1, 3, 5 gives y = 2x + 1`, "A table, a graph and an equation.", wTab, { off:true, mix:true }),
    T_("F", "#be185d", "#fdf2f8", 2, "Read the lines", "Two or three lines on one plane, with an equation to write for each: up, down, horizontal, vertical, and fractions from Medium.", `starts at 2, 1 across and 3 down: y = −3x + 2`, "Write the equation of each line.", wRead),
    T_("G", "#a21caf", "#fdf4ff", 4, "Draw the lines", "Draw lines from their equations. From Mild, two on one plane, some written the other way round. Spicy has equations like 2x + 3y = 6 (Path content).", `y = 2x − 3: start at −3, up 2 for every 1`, "Draw the line.", wDrawL, { allN:1 }),
    T_("H", "#15803d", "#f0fdf4", 1, "Parallel lines", "Draw a parallel line through a point and write its equation. How far apart are the two lines at x = 100?", `the same step, so the same gap for ever`, "The same step, a different start.", wPar, { setN:2, off:true, mix:true }),
    T_("I", "#6d28d9", "#faf5ff", 1, "A quarter turn", "Turn a line’s triangle a quarter turn and draw the perpendicular line. Multiply the two gradients.", `2 becomes −½: 2 × (−½) = −1`, "Turn the triangle a quarter turn.", wPerp, { setN:2, off:true, mix:true }),
    T_("J", "#334155", "#f8fafc", 1, "Parallel, perpendicular or neither?", "Pairs of equations to compare by their gradients, some written the other way round.", `y = 2x + 1 and y = 4 − ½x: perpendicular`, "Parallel, perpendicular or neither?", wKind, { off:true, mix:true, max:3, off:true }),
    T_("K", "#0d9488", "#f0fdfa", 1, "A line through a point", "The equation of a line that is parallel or perpendicular to a given line and goes through a given point.", `parallel to y = 2x, through (1, 5): y = 2x + 3`, "A line through a point.", wThrough, { setN:2, off:true }),
    T_("L", "#b45309", "#fffbeb", 1, "Two plans", "Two prices with different starts and different steps. Draw both, find where they cost the same, and give advice.", `$10 and $4 an hour, or $6 an hour: the same at 5 hours`, "Two plans: which one, and when?", wPlans, { off:true, mix:true, max:4 }),
    T_("M", "#0e7490", "#ecfeff", 1, "Which relationship?", "Pay, shadows, circles, interest, speed and time: a line from (0, 0), a line with a start, or not a line?", `simple interest: a line with a start`, "Which relationship is it?", wWhich, { off:true, mix:true, max:3 }),
    T_("N", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s answer to put right: the start and the step swapped, a graph seen as a picture, a doubled start, a wrong perpendicular gradient.", `“the line goes down, so she is slowing down”`, "What is wrong?", wMis),
    T_("O", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones with no picture: gradients, starts, points and parallel lines.", `the gradient of y = 5 − 2x: −2`, "Quick ones.", wFlu, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyT = ks => { const on = TYPES.map(T => T.k).filter(onT); return on.length > 0 && on.every(k => ks.includes(k)); };   // the example and the prompts follow the sections that are ticked
  const exStrip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${NW(m)}</span><span class="w">&ensp;${w}</span></div>`).join("")}</div></div>`;
  function example(o){
    if(onlyT("AB")) return exStrip(PLP({ win:[0, 9, 0, 250], xg:1, yg:50, ye:2, sqy:16, xt:"time (minutes)", yt:"distance from home (m)", lines:[{ pts:[[0, 0], [4, 200], [6, 200], [8, 0]], c:PLN.teal, sw:2.6 }], aria:"A distance-time graph" }, 5.4), "Ben walks 200 m to the shop, waits, then walks home.",
      [["Going up", "200 ÷ 4 = 50", "200 m in 4 minutes is 50 m each minute"], ["Flat", "200 m", "still 200 m from home for 2 minutes, so he has stopped"], ["Coming down", "200 ÷ 2 = 100", "100 m each minute: faster, so steeper"], ["Check", "4 + 2 + 2 = 8", "the graph ends at 8 minutes"]]);
    if(onlyT("HIJK")) return exStrip(PLP({ win:[-4, 4, -4, 4], sq:20, lines:[{ L:LN(2, 1), c:PLN.teal, sw:2.6 }, { L:LN(2, -3), c:PLN.violet, sw:2.6, dash:"7 5" }, { L:{ m:rat(-1, 2), c:rat(1, 1) }, c:PLN.orange, sw:2.6 }], pts:[[0, 1, "", PLN.blue], [0, -3, "", PLN.blue]], aria:"y = 2x + 1, a parallel line and a perpendicular line" }, 4.4), `one line parallel to ${E_(LN(2, 1))} and one perpendicular to it.`,
      [["Parallel", E_(LN(2, -3)), "the same step, 2 up for every 1 across, from a different start"], ["Quarter turn", "1 across, 2 up", "turns into 2 across, 1 down"], ["Perpendicular", E_({ m:rat(-1, 2), c:rat(1, 1) }), "1 down for every 2 across is a gradient of −½"], ["Check", "2 × (−½) = −1", "so the lines meet at a right angle"]]);
    OPTS = o; const L = LN(3, 5), W = t => `<span class="w">${t}</span>`, win = [0, 5, 0, 20];
    return `<div class="exStrip">${PLP({ win, yg:5, sqy:16, xt:"kilometres", yt:"cost ($)", lines:[{ L, c:PLN.teal, sw:2.6 }], pts:[[0, 5, "", PLN.blue]], aria:"y = 3x + 5" }, 5.4)}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a taxi costs $5 to get in, then $3 for every kilometre.</span></div>${[["The start", "$5", "it happens once: the cost before you have gone anywhere"], ["The step", "+ $3", `it happens for every kilometre, so it goes with ${X_}`], ["The equation", E_(L), `${X_} kilometres, ${Y_} dollars`], ["Check", NW("3 × 4 + 5 = 17"), "4 kilometres cost $17"]].map(r => `<div class="exLine"><span class="k wk">${r[0]}</span><span class="nw">${r[1]}</span>${W("&ensp;" + r[2])}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Linear Relationships", paper:"Linear Relationships", code:o => { const up = o.levels.includes("medium") || o.levels.includes("spicy"), c1 = () => "MA5-LIN-C-01", c2 = () => "MA5-LIN-C-02", both = () => ["MA5-LIN-C-01", "MA5-LIN-C-02"],
      c = codesOf(o, { A:() => "MA4-RAT-C-01", B:() => up ? ["MA4-RAT-C-01", "MA5-RAT-P-02"] : "MA4-RAT-C-01", C:c1, D:c2, E:c1, F:c2, G:c2, H:c1, I:c2, J:both, K:c2, L:c2, M:c2, N:both, O:both }), st = [4, 5].filter(n => c.some(x => x[2] === String(n)));
      return `Stage${st.length > 1 ? "s" : ""} ${st.join(" and ")} · ${c.join(", ").replace(/-/g, "\u2011")}`; },
    types:TYPES, levels:LV_(["whole steps that go up, boxes to fill", "lines that go down, starts below zero", "fractions, written another way, less help", "two facts, where a model stops, 2x + 3y = 6"]), example,
    yourTurn:n => { const P = [
      ["DELMN", "Write a story for the line y = 4x + 10. What does the 4 mean in your story? What does the 10 mean?"],
      ["AB", "Draw a distance–time graph for your trip to school. Label each part with what is happening."],
      ["CFGJKO", "Write the equations of three lines that all go through (0, 3). What is the same about them?"],
      ["DEL", "Find something that costs a fixed amount and then the same for each one. Write its equation."],
      ["HIJK", "Draw four lines that make a rectangle. What do you notice about their gradients?"],
      ["AB", "Draw a distance–time graph that nobody could walk. Why couldn’t they?"],
      ["CFGN", "Draw a line that goes down from left to right. Write its equation, then check it with two of its points."],
      ["M", "Think of two things that change together but do not make a straight line. How do you know?"],
      ["AB", "Draw a graph with two flat parts. Write the story that goes with it."],
      ["HIJK", "Write the equations of two lines that never meet. How do you know they never meet?"]
    ], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ ePic, SS, WT } });
