  /* ================= relate/curve.js: any graph on the plane, its ends, its shadows, and what a line meets (24 Dec 2026, Functions series) =================
     After stage.js, graph.js, bits.js, plane.js, steps.js and rule.js. A graph is a list of pieces { p:t → [x, y], a, b, ea, eb } (FP and YP in rule.js make them); fx:rule on a piece means its t is x. at:[x …] corners to keep sharp.
       colours    CT the graph · CI in (blue) · CO out (orange) · CP purple · CB a conflict (pink)
       room       boxNow(k) the box for step k as it glides · sideBy(b) two pictures side by side? (always on a phone, or they jump when a card comes or goes) · planeAt, planeNow, plane3 (two scales when the outputs are much bigger) · WO([x0, x1, y0, y1]) a window
       graphs     gpS(sp, key, F, pieces, o) draws them, with an arrowhead where a graph goes on and circles at its ends  o = { c, o, d how much is drawn, ends:false, go:false, dash } · runsOf what can be seen · dotsS · zigF a graph made of straight pieces, as a function
       lines      vertS a vertical line and what it meets · upS across to x, up to the graph, across to the height · backS the same, backwards
       marks      axC a number marked on an axis · endL the same, clear of the thick bar of a shadow and of anything in endNear(F, points) · shadS a shadow on one axis: the domain (0) or the range (1)
       by hand    crossD(strokes, x) where a vertical line meets what was drawn ("all" along a part that goes straight up) · firstBad(strokes) the first place it stops being a function, or null ================= */
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.tealD, CI = COL.start, CO = COL.step, CP = COL.times, CB = COL.unk;
  const bxMix = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  /* a box as it moves from the step before to this one */
  let LASTB = null;   /* while something is dragged the box stays as it was: on a phone the card below can grow a line, and the plane would slip under the finger */
  const boxNow = (k, f) => { const g = f || boxAt; if(G.e >= 1 || k === 0){ const id = qKey + "/" + k, my = !f && k === S.step; if(my && S.drag && LASTB && LASTB.id === id) return LASTB.b; const b = g(k); if(my) LASTB = { id, b }; return b; } return bxMix(g(k - 1), g(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7))); };
  const rcOf = b => { G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; };
  const lblS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.line, fix:true, z:3 }, o || {})));
  /* two pictures side by side, or one above the other? On a phone the room changes from step to step, so there it is always side by side */
  const sideBy = b => !G.wide || b.w > b.h * 1.05;
  /* =====================================================================
     GRAPHS: the pieces of a graph, its ends, and what a vertical line meets
     ===================================================================== */
  /* where a piece can be seen: runs of points in graph units, and whether each end is a real end or goes on */
  function runsOf(F, pc){
    let a = pc.a, b = pc.b, n = pc.ring ? 150 : 110; const lim = (lo, hi) => { a = Math.max(a, lo); b = Math.min(b, hi); };
    if(pc.fx) lim(F.x0, F.x1); else if(!pc.ring && pc.b - pc.a > 5) lim(F.y0, F.y1); if(b <= a) return [];
    const inW = p => isFinite(p[0]) && isFinite(p[1]) && p[1] >= F.y0 - 1e-9 && p[1] <= F.y1 + 1e-9 && p[0] >= F.x0 - 1e-9 && p[0] <= F.x1 + 1e-9, edge = (t0, t1) => { for(let i = 0; i < 24; i++){ const m = (t0 + t1) / 2; if(inW(pc.p(m))) t0 = m; else t1 = m; } return pc.p(t0); }, R = []; let cur = null, pt = null;
    /* a corner (pc.at) is always one of the points, so it stays sharp */
    const Ts = pc.at && pc.at.some(x => x > a && x < b) ? [...Array(n + 1).keys()].map(i => lerp(a, b, i / n)).concat(pc.at.filter(x => x > a && x < b)).sort((p, q) => p - q) : null; if(Ts) n = Ts.length - 1;
    for(let i = 0; i <= n; i++){ const t = Ts ? Ts[i] : lerp(a, b, i / n), p = pc.p(t); if(inW(p)){ if(!cur){ cur = { P:[], s:i === 0 && a === pc.a, e:false }; R.push(cur); if(pt != null) cur.P.push(edge(t, pt)); } cur.P.push(p); if(i === n) cur.e = b === pc.b; } else if(cur){ cur.P.push(edge(pt, t)); cur = null; } pt = t; }
    return R.filter(r => r.P.length > 1);
  }
  const headA = (P, Q, c, s) => { const d = unit2(P, Q), n = [-d[1], d[0]]; return `<path d="M${f1(Q[0])} ${f1(Q[1])}L${f1(Q[0] - d[0] * s + n[0] * s * .5)} ${f1(Q[1] - d[1] * s + n[1] * s * .5)}L${f1(Q[0] - d[0] * s - n[0] * s * .5)} ${f1(Q[1] - d[1] * s - n[1] * s * .5)}Z" fill="${c}"/>`; };
  /* the graph: o = { c, o, d how much of it is drawn, ends:false, go:false no arrows where it goes on, dash } */
  function gpS(sp, key, F, pcs, o){
    o = o || {}; const u = G.u, c = o.c || CT, op = o.o == null ? 1 : o.o, d = o.d == null ? 1 : o.d, sw = o.sw || lw() * 1.08, R = pcs.flatMap((pc, i) => runsOf(F, pc).map((r, j) => Object.assign(r, { pc, k:`${key}${i}_${j}` }))), tot = R.reduce((s, r) => s + r.P.length, 0); let used = 0, h = "";
    R.forEach(r => { const m = clamp(d * tot - used, 0, r.P.length); used += r.P.length; if(m < 2) return; const P = r.P.slice(0, Math.ceil(m)).map(p => F.P(p)); sp.push(plS(r.k, P, c, { sw, o:op, z:2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null })); if(o.go !== false && !r.pc.ring){ const s = u * .62; if(!r.s && P.length > 2) h += headA(P[Math.min(2, P.length - 1)], P[0], c, s); if(!r.e && m >= r.P.length - .5 && P.length > 2) h += headA(P[P.length - 3], P[P.length - 1], c, s); } });
    if(h) sp.push(rawS(key + "go", h, { z:2, o:op }));
    if(o.ends !== false && d >= 1) pcs.forEach((pc, i) => [["a", pc.a, pc.ea], ["b", pc.b, pc.eb]].forEach(([w, t, m]) => { if(m) endS(sp, key + i + w, F, pc.p(t), m, c, op); }));
  }
  const endS = (sp, key, F, p, m, c, op) => { if(p[0] < F.x0 || p[0] > F.x1 || p[1] < F.y0 || p[1] > F.y1) return; sp.push(dotS(key, F.P(p), c, G.u * .38, { z:3, o:op == null ? 1 : op, fill:m === "o" ? "#fff" : c })); };
  const dotsS = (sp, key, F, D, c, o) => D.forEach((p, i) => sp.push(dotS(key + i, F.P(p), c || CT, G.u * .42, { z:3, o:(o && o.o != null ? o.o : 1) * (o && o.d != null ? seg(o.d, i / D.length * .8, i / D.length * .8 + .2) : 1) })));
  const planeAt = (b, w) => Object.assign(planeF(b, w), { pl:true });
  /* the plane for step k: its box glides when the room changes */
  function planeNow(k, W){ const F = planeAt(boxNow(k), W); G.rc = { x0:F.x, x1:F.R, y0:F.y, y1:F.B }; return F; }
  const WO = a => ({ x0:a[0], x1:a[1], y0:a[2], y1:a[3] });
  /* one unit the same both ways if that fits; if the outputs are much bigger, the two axes have different scales */
  function plane3(b, W){ const rt = ((W.y1 - W.y0) / b.h) / ((W.x1 - W.x0) / b.w); const F = rt > 1.75 || rt < .4 ? Object.assign(plotF(b, W), { s:1, uq:true }) : planeF(b, W); return Object.assign(F, { pl:true }); }
  const tidyV = a => a.every(v => isInt(r6(v * 8)) || FRX.some(z => Math.abs(z[0] - (Math.abs(v) % 1)) < 1e-6));
  /* a vertical line and what it meets. ys: heights, "all" or [] */
  function vertS(sp, F, x, ys, o){
    o = o || {}; const u = G.u, X = F.X(x), t = o.t == null ? 1 : o.t, n = ys === "all" ? 9 : ys.length, bad = n > 1, c = bad ? CB : n ? CP : COL.soft, op = o.o == null ? 1 : o.o, ay = axAt(F).ay;
    if(n === 9){ sp.push(lnS("vl", [X, lerp(ay, F.B, t)], [X, lerp(ay, F.y, t)], CB, { sw:Math.max(7, u * .5), z:1, o:.35 * op, own:true })); }
    else sp.push(lnS("vl", [X, lerp(ay, F.B - 2, t)], [X, lerp(ay, F.y + 2, t)], c, { sw:Math.max(2.6, u * .16), z:2, o:op }));
    if(n < 9) ys.forEach((y, i) => { if(y < F.y0 || y > F.y1) return; const oo = op * seg(t, .6, 1); if(o.names) ptS(sp, "c" + i, F, [x, y], { h:PTn([r6(x), r6(y)]), c:bad ? CB : COL.ans, o:oo, off:[x >= (F.x0 + F.x1) / 2 ? -1 : 1, y >= 0 ? -1 : 1], z:4, r:u * .4 }); else sp.push(dotS("c" + i, F.P([x, y]), bad ? CB : COL.ans, u * .4, { o:oo, z:4 })); });
    if(o.chip !== false) chipS(sp, "cx", F, 0, r6(x), nv(Math.round(x * 100) / 100), COL.start, { s:{ o:op } });
    if(o.count){ const w = n === 9 ? "too many to count" : n === 0 ? "no points" : n === 1 ? "1 point" : `${n} points`, fs = u * .98, W = txW(w, fs, "ui"), side = X + W + u * 1.4 < F.R ? 1 : -1, xc = X + side * (u * .6 + W / 2), low = Math.abs(xc - axAt(F).ax - u * .62) < W / 2 + u * .75; sp.push(txS("vc", xc, F.y + u * (low ? 2.45 : 1.25), w, { cls:"ui", fs, c:"#fff", bg:bad ? CB : n ? COL.ans : COL.muted, fix:true, own:true, cnt:true, z:4, o:op * o.count })); }
  }
  /* where the axes are, and something marked on one of them */
  const axP = F => F.pl ? axAt(F) : { ax:F.x, ay:F.B, fs:G.u * .82 };
  function axC(sp, key, F, i, v, t, c, o){
    if(F.pl){ chipS(sp, key, F, i, v, t, c, o); return; } const u = G.u, f = u * .9, w = txW(t, f); o = o || {};
    sp.push(txS(key, i ? F.x - u * .72 - w / 2 : F.X(v), i ? F.Y(v) + f * .35 : F.B + f * 1.28, t, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a graph or a handle: a number keeps off it */
  const endNear = (F, P) => { const u = G.u, used = F.used || (F.used = {}); P.forEach((p, j) => { if(p && isFinite(p[1])){ const Q = F.P(p), r = u * .42; used["end" + j] = { x0:Q[0] - r, x1:Q[0] + r, y0:Q[1] - r, y1:Q[1] + r }; } }); };
  /* a number at the end of a shadow: like chipS, but clear of the thick bar and its circle */
  function endL(sp, key, F, i, v, c, op){
    if(!F.pl){ axC(sp, key, F, i, v, nv(v), c, { s:{ o:op } }); return; }
    const u = G.u, a = axP(F), f = a.fs * 1.06, t = nv(v), w = txW(t, f), P = i ? F.Y(v) : F.X(v), near = Math.abs(P - (i ? a.ay : a.ax)) < u * .9, X = i ? a.ax - u * .84 - w / 2 : P, Y = i ? P + f * .35 : a.ay + u * .62 + f, st = i ? u * 1.05 : w / 2 + u * .5, used = F.used || (F.used = {}), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 });
    const at = (near ? (i ? [-1, 1, -2] : [1, -1, 2]) : [0, 1, -1, 2]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })), alt = i ? { x:2 * a.ax - X, y:Y } : { x:X, y:a.ay - u * .72 }, _ = at.splice(1, 0, alt), p = at.find(q => !Object.keys(used).some(k => k !== key && hitB(used[k], bx(q)))) || at[0]; used[key] = bx(p);
    sp.push(txS(key, p.x, p.y, t, { fs:f, c:"#fff", bg:c, own:true, fix:true, z:4, o:op }));
  }
  /* across to x, up (or down) to the graph, then across to the height */
  function upS(sp, F, x, y, z, key, o){
    const u = G.u, X = F.X(x), Y = F.Y(y), a = axP(F), t1 = clamp(z / .5, 0, 1), t2 = clamp((z - .5) / .4, 0, 1), sw = Math.max(2.2, u * .14); o = o || {};
    if(Math.abs(Y - a.ay) > 2) sp.push(lnS(key + "u", [X, a.ay], [X, lerp(a.ay, Y, t1)], CI, { sw, dash:"7 5", z:2, fi:[0, .01] })); if(t2 > 0 && Math.abs(X - a.ax) > 2) sp.push(lnS(key + "l", [X, Y], [lerp(X, a.ax, t2), Y], CO, { sw, dash:"7 5", z:2, fi:[0, .01] }));
    if(t1 >= 1) sp.push(dotS(key + "d", [X, Y], COL.ans, u * .44, { z:4 })); if(F.pl) endNear(F, [[x, y]].concat(F.pts || [])); if(!o.nox){ if(F.pl) endL(sp, key + "x", F, 0, x, CI, 1); else axC(sp, key + "x", F, 0, x, nv(x), CI); } if(t2 >= 1 || z >= .9){ if(F.pl) endL(sp, key + "y", F, 1, y, CO, 1); else axC(sp, key + "y", F, 1, y, o.yt || nv(y), CO); }
  }
  function backS(sp, F, y, X, z, yt){
    const u = G.u, a = axP(F), sw = Math.max(2.2, u * .14); axC(sp, "by", F, 1, y, yt || nv(y), CO); if(z <= 0) return; const xs = X.map(x => F.X(x)), lo = Math.min(...xs, a.ax), hi = Math.max(...xs, a.ax), t1 = clamp(z / .5, 0, 1), t2 = clamp((z - .5) / .4, 0, 1);
    if(hi > a.ax + 2) sp.push(lnS("bl", [a.ax, F.Y(y)], [lerp(a.ax, hi, t1), F.Y(y)], CO, { sw, dash:"7 5", z:2 })); if(lo < a.ax - 2) sp.push(lnS("bm", [a.ax, F.Y(y)], [lerp(a.ax, lo, t1), F.Y(y)], CO, { sw, dash:"7 5", z:2 }));
    X.forEach((x, i) => { if(t1 >= 1) sp.push(dotS("bd" + i, [xs[i], F.Y(y)], COL.ans, u * .44, { z:4 })); if(t2 > 0 && Math.abs(F.Y(y) - a.ay) > 2) sp.push(lnS("bu" + i, [xs[i], F.Y(y)], [xs[i], lerp(F.Y(y), a.ay, t2)], CI, { sw, dash:"7 5", z:2 })); if(t2 >= 1) axC(sp, "bx" + i, F, 0, x, nv(x), CI); });
  }
  /* the shadow on one axis: i = 0 across (blue), 1 up (orange). P: points of the graph for the light to pass through · t from 0 to 1 · o.lab words at the ends */
  function shadS(sp, key, F, i, V, P, t, o){
    if(t <= 0) return; o = o || {}; const u = G.u, c = i ? CO : CI, a = axP(F), op = o.o == null ? 1 : o.o, lo = i ? F.y0 : F.x0, hi = i ? F.y1 : F.x1, at = v => i ? [a.ax, F.Y(v)] : [F.X(v), a.ay], th = Math.max(6, u * .42), R = [];
    /* the light: from each point of the graph straight to the axis */
    const Q = P.slice().sort((p, q) => p[i] - q[i]), n = Q.length; let ray = "", bar = "";
    Q.forEach((p, j) => { const z = seg(t, j / n * .55, j / n * .55 + .3); if(z <= 0) return; const A = F.P(p), B = at(p[i]), E = lerp2(A, B, z); ray += `M${f1(A[0])} ${f1(A[1])}L${f1(E[0])} ${f1(E[1])}`; });
    if(ray) sp.push(rawS(key + "r", `<path d="${ray}" stroke="${c}" stroke-width="${o.pts ? 2.2 : 1.6}" fill="none" stroke-dasharray="${o.pts ? "6 5" : "none"}"/>`, { z:1, o:op * (o.pts ? .55 : lerp(.42, .16, seg(t, .85, 1))), fi:[0, .01] }));
    const g = seg(t, .22, .92), mark = (v, m, z, big) => { if(z <= 0) return; const p = at(v); R.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * (big ? .5 : .36))}" fill="${m ? c : "#fff"}" stroke="${m ? "#fff" : c}" stroke-width="${m ? 1.8 : 2.8}"/>`); };
    if(V.set){ V.set.forEach((v, j) => mark(v, true, seg(t, .3 + j / V.set.length * .4, .5 + j / V.set.length * .4) > .5 ? 1 : 0, !F.pl)); }
    else { const L = V.parts || [V.not != null ? ALL : V], A = Math.max(lo, L[0].lo), B = Math.min(hi, L[L.length - 1].hi), M = lerp(A, B, g); L.forEach(I => { const p = Math.max(lo, I.lo), q = Math.min(hi, I.hi, M); if(q <= p) return; const X = at(p), Y = at(q); bar += `<path d="M${f1(X[0])} ${f1(X[1])}L${f1(Y[0])} ${f1(Y[1])}" stroke="${c}" stroke-width="${f1(th)}" stroke-opacity=".62" fill="none"/>`; const s = u * .8, dir = i ? [0, -1] : [1, 0], hd = (T, d) => `<path d="M${f1(T[0] + d * dir[0] * s * .5)} ${f1(T[1] + d * dir[1] * s * .5)}l${f1(-d * dir[0] * s - dir[1] * s * .55)} ${f1(-d * dir[1] * s - dir[0] * s * .55)}l${f1(dir[1] * s * 1.1)} ${f1(dir[0] * s * 1.1)}z" fill="${c}"/>`; if(I.lo < lo - 1e-9) bar += hd(at(lo + u * .55 / (i ? F.sy : F.sx)), -1); if(I.hi > hi + 1e-9 && g >= 1) bar += hd(at(hi - u * .55 / (i ? F.sy : F.sx)), 1); if(I.lo >= lo - 1e-9) mark(I.lo, I.lc, 1); if(I.hi <= hi + 1e-9 && g >= 1) mark(I.hi, I.hc, 1); }); if(V.not != null && g > .5) mark(V.not, false, 1); }
    sp.push(rawS(key, bar + R.join(""), { z:2, o:op, fi:[0, .01] }));
    if(o.lab){ const E = V.set ? V.set : (V.parts || [V]).flatMap(I => I.not != null ? [I.not] : [I.lo, I.hi]).filter((v, j, a) => isFinite(v) && v >= lo && v <= hi && a.indexOf(v) === j); E.forEach((v, j) => endL(sp, key + "l" + j, F, i, v, c, op * o.lab)); }
  }
  /* =====================================================================
     TAB 4: a graph and its shadows
     ===================================================================== */
  const zigF = z => x => { for(let i = 1; i < z.length; i++) if(x <= z[i][0] + 1e-9) return lerp(z[i - 1][1], z[i][1], clamp((x - z[i - 1][0]) / (z[i][0] - z[i - 1][0]), 0, 1)); return z[z.length - 1][1]; };
  /* freehand: the parts that go (nearly) straight up */
  const WALL = new WeakMap();
  function wallsOf(s){
    let r = WALL.get(s); if(r && r.n === s.length) return r.w; const w = []; let i = 0;
    while(i < s.length - 1){ let lo = s[i][0], hi = lo, best = -1; for(let j = i + 1; j < s.length; j++){ lo = Math.min(lo, s[j][0]); hi = Math.max(hi, s[j][0]); const dy = Math.abs(s[j][1] - s[i][1]); if(hi - lo > .9) break; if(dy >= 1.1 && hi - lo <= Math.max(.06, dy * .085)) best = j; } if(best > 0){ const Q = s.slice(i, best + 1); w.push({ x:Q.reduce((t, p) => t + p[0], 0) / Q.length, y0:Math.min(...Q.map(p => p[1])), y1:Math.max(...Q.map(p => p[1])) }); i = best; } else i++; }
    WALL.set(s, { n:s.length, w }); return w;
  }
  /* where a vertical line meets what was drawn: heights, or "all" along a part that goes straight up. Two places count as two only when they are far enough apart to see */
  function crossD(st, x){ if(st.some(s => wallsOf(s).some(w => Math.abs(w.x - x) < .13))) return "all"; const Y = []; st.forEach(s => { for(let i = 1; i < s.length; i++){ const [x0, y0] = s[i - 1], [x1, y1] = s[i], lo = Math.min(x0, x1), hi = Math.max(x0, x1); if(x < lo - 1e-9 || x > hi + 1e-9) continue; if(hi - lo < 1e-6){ Y.push(y0, y1); continue; } Y.push(lerp(y0, y1, (x - x0) / (x1 - x0))); } }); Y.sort((a, b) => b - a); const R = []; Y.forEach(y => { if(!R.length || R[R.length - 1] - y > .38) R.push(y); }); return R; }
  /* the first place where it stops being a function: a part that goes straight up, or a stretch where the line meets it twice */
  function firstBad(st){ const X = st.flat().map(p => p[0]); if(!X.length) return null; const w = st.flatMap(wallsOf)[0]; if(w) return r6(w.x); const a = Math.min(...X), b = Math.max(...X); let run = null, best = null; for(let i = 0; i <= 500; i++){ const x = lerp(a, b, i / 500), n = crossD(st, x).length; if(n > 1){ if(run == null) run = x; if(!best || x - run > best[1] - best[0]) best = [run, x]; } else run = null; } return best && best[1] - best[0] > .16 ? r6((best[0] + best[1]) / 2) : null; }
