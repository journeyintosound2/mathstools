  /* ================= relate/four.js: quadrilaterals, their marks, and what stays true when they are pulled (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js and tri.js. A quadrilateral is P = [[x, y] × 4], anticlockwise, y up. Side 0 is AB, 1 BC, 2 DC, 3 AD, so that AB ∥ DC and AD ∥ BC are written the same way round.
       making     sqQ(a) · reQ(w, h) · rhQ(a, deg) · paQ(a, b, deg) · kiQ(w, down, up) A at the bottom, AB = AD · trQ(a, c, h, x) AB = a, DC = c, starting x along · QD(p, q, r, s, f, g) from its diagonals: AM, BM, CM, DM, the angle AMB and the heading of AC · all with their middle at (0, 0)
       changing   dOf(P) its diagonals (null when they don’t cross inside it) · mixQ(P, Q, t) part of the way from one to the other: equal halves, equal diagonals, a right angle where they cross and AB ∥ DC stay true all the way, if they are true at both ends · turnQ(P, d)
       facts      fxQ(P) → { par:[AB ∥ DC, AD ∥ BC], len, dia, half, ang, eqo, all, adj:[AB = AD, CB = CD, BA = BC, DA = DC], ra, bis:[AC is cut in half, BD is], deq, dpp } · namesQ(P) every name it has · bestQ(P) the one that says the most · shapeQ(P) "c" convex, "n" a corner points in (v: which), "x" two sides cross, "f" a flat corner
       names      INCLUSIVE: a trapezium has at least one pair of parallel sides, a kite two pairs of equal sides next to each other. UPN a name’s own list of names, KIN[name] the kinds inside it
       pulling    pullQ(P, i, T, cons) corner i goes towards T, and the others move only as much as the facts need: ["eq", [0, 1], [0, 3]] two equal lengths · ["par", [0, 1], [3, 2]] · ["ra", i] · ["perp"] · ["mid"] the diagonals bisect each other · ["eqd"] equal diagonals.  CONQ[name] what makes that name true
                  snapQ(P, i, T, cons, tol) the same, landing exactly on a fact that it is close to · resQ(P, cons) how far from true
       drawing    quadS draws only the marks it is given: letters n, ticks t and arrows ar on the sides, arcs a, boxes box, diagonals dg with ticks dt and a box db where they cross, half angles dh, lengths sl, angles al · thumbQ a small one for a choice */
  const mean4 = P => [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4], mid0 = P => { const m = mean4(P); return P.map(p => [p[0] - m[0], p[1] - m[1]]); };
  const dir = d => [Math.cos(d * DEG), Math.sin(d * DEG)], add2 = (a, b, k) => [a[0] + b[0] * (k == null ? 1 : k), a[1] + b[1] * (k == null ? 1 : k)], crs = (a, b) => a[0] * b[1] - a[1] * b[0], sb = (a, b) => [a[0] - b[0], a[1] - b[1]], dt2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  const QD = (p, q, r, s, f, g) => mid0([add2([0, 0], dir(g), -p), add2([0, 0], dir(g + 180 + f), q), add2([0, 0], dir(g), r), add2([0, 0], dir(g + f), s)]);
  const reQ = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], sqQ = a => reQ(a, a), paQ = (a, b, d) => { const v = add2([0, 0], dir(d), b); return mid0([[0, 0], [a, 0], [a + v[0], v[1]], v]); }, rhQ = (a, d) => paQ(a, a, d);
  const kiQ = (w, dn, up) => mid0([[0, -dn], [w, 0], [0, up], [-w, 0]]), trQ = (a, c, h, x) => mid0([[0, 0], [a, 0], [x + c, h], [x, h]]);
  const turnQ = (P, d) => P.map(p => turnP(p, d));
  /* the diagonals: where they cross, the four parts, the angle AMB and the heading of AC */
  function dOf(P){
    const a = sb(P[2], P[0]), b = sb(P[3], P[1]), z = crs(a, b); if(Math.abs(z) < 1e-9) return null; const t = crs(sb(P[1], P[0]), b) / z, u = crs(sb(P[1], P[0]), a) / z; if(t <= 1e-6 || t >= 1 - 1e-6 || u <= 1e-6 || u >= 1 - 1e-6) return null;
    const A = Math.hypot(...a), B = Math.hypot(...b), ga = Math.atan2(a[1], a[0]) / DEG, gb = Math.atan2(b[1], b[0]) / DEG; let f = ((gb - ga) % 360 + 360) % 360; return { p:A * t, q:B * u, r:A * (1 - t), s:B * (1 - u), f, g:ga, m:add2(P[0], a, t) };
  }
  function mixQ(P, Q, t){
    if(t <= 0) return P; if(t >= 1) return Q; const a = dOf(P), b = dOf(Q); if(!a || !b) return P.map((p, i) => lerp2(p, Q[i], t));
    const L = (x, y) => lerp(x, y, t), g = a.g + (((b.g - a.g) % 360 + 540) % 360 - 180) * t, on = D => Math.abs(D.r / D.p - D.s / D.q) < 1e-6, p = L(a.p, b.p), q = L(a.q, b.q); let r = L(a.r, b.r), s = L(a.s, b.s); if(on(a) && on(b)){ const z = L(a.r / a.p, b.r / b.p); r = p * z; s = q * z; }
    const m = lerp2(mean4(P), mean4(Q), t); return QD(p, q, r, s, L(a.f, b.f), g).map(z => add2(z, m));
  }
  /* ---------------- what is true ---------------- */
  const same2 = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(a, b), S4 = [[0, 1], [1, 2], [3, 2], [0, 3]], turnA = (P, i) => { const p = P[i], a = sb(P[(i + 1) % 4], p), b = sb(P[(i + 3) % 4], p), d = Math.atan2(crs(a, b), dt2(a, b)) / DEG; return d < 0 ? d + 360 : d; };
  const angsQ = P => [0, 1, 2, 3].map(i => turnA(P, i)), parQ = (P, s, t) => { const a = sb(P[s[1]], P[s[0]]), b = sb(P[t[1]], P[t[0]]); return Math.abs(crs(a, b)) < 2e-5 * Math.hypot(...a) * Math.hypot(...b); };
  function fxQ(P){
    const L = S4.map(([a, b]) => dist(P[a], P[b])), A = angsQ(P), d = dOf(P), D = [dist(P[0], P[2]), dist(P[1], P[3])], par = [parQ(P, S4[0], S4[2]), parQ(P, S4[1], S4[3])], h = d ? [d.p, d.q, d.r, d.s] : null, nA = (x, y) => Math.abs(x - y) < .01;
    return { len:L, ang:A, dia:D, half:h, par, both:par[0] && par[1], eqo:same2(L[0], L[2]) && same2(L[1], L[3]), all:L.every(x => same2(x, L[0])), adj:[same2(L[0], L[3]), same2(L[1], L[2]), same2(L[0], L[1]), same2(L[2], L[3])], opA:[nA(A[0], A[2]), nA(A[1], A[3])], ra:A.map(x => nA(x, 90)), bis:h ? [same2(h[0], h[2]), same2(h[1], h[3])] : [false, false], deq:same2(D[0], D[1]), dpp:!!d && nA(d.f, 90) };
  }
  const QN = ["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], UPN = { square:["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], rectangle:["rectangle", "parallelogram", "trapezium"], rhombus:["rhombus", "parallelogram", "kite", "trapezium"], parallelogram:["parallelogram", "trapezium"], kite:["kite"], trapezium:["trapezium"], quadrilateral:[] };
  const KIN = {}; QN.forEach(n => { KIN[n] = Object.keys(UPN).filter(k => UPN[k].includes(n)); });
  function namesQ(P){ if(shapeQ(P).k !== "c") return []; const f = fxQ(P), R = f.ra.every(x => x), K = f.adj[0] && f.adj[1] || f.adj[2] && f.adj[3], T = { square:R && f.all, rectangle:R, rhombus:f.all, parallelogram:f.both, kite:K, trapezium:f.par[0] || f.par[1] }; return QN.filter(n => T[n]); }
  const bestQ = P => namesQ(P)[0] || "quadrilateral";
  const segX = (a, b, c, d) => { const s = (p, q, r) => crs(sb(q, p), sb(r, p)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  function shapeQ(P){ if(segX(P[0], P[1], P[2], P[3]) || segX(P[1], P[2], P[3], P[0])) return { k:"x", s:segX(P[0], P[1], P[2], P[3]) ? 0 : 1 }; let A = angsQ(P); const back = A.reduce((a, b) => a + b, 0) > 500; if(back) A = A.map(x => 360 - x); const f = A.findIndex(x => Math.abs(x - 180) < .3); if(f >= 0) return { k:"f", v:f }; const v = A.findIndex(x => x > 180); return v >= 0 ? { k:"n", v, a:A, back } : { k:"c", a:A, back }; }

  /* ---------------- pulling a corner while some facts stay true (least squares, as in Definitions, Properties and Tests) ---------------- */
  const EQa = ["eq", [0, 1], [0, 3]], EQc = ["eq", [2, 1], [2, 3]], PAR1 = ["par", [0, 1], [3, 2]], PAR2 = ["par", [0, 3], [1, 2]];
  const CONQ = { square:[["mid"], ["perp"], ["eqd"]], rectangle:[["mid"], ["eqd"]], rhombus:[["mid"], ["perp"]], parallelogram:[["mid"]], kite:[EQa, EQc], trapezium:[PAR1], quadrilateral:[] };
  function res1(P, c){
    const v = s => sb(P[s[1]], P[s[0]]), n = a => { const z = Math.hypot(...a) || 1e-9; return [a[0] / z, a[1] / z]; }, l = s => dist(P[s[0]], P[s[1]]);
    switch(c[0]){ case "eq": return [l(c[1]) - l(c[2])]; case "par": return [4 * crs(n(v(c[1])), n(v(c[2])))]; case "ra": return [4 * dt2(n(sb(P[(c[1] + 1) % 4], P[c[1]])), n(sb(P[(c[1] + 3) % 4], P[c[1]])))]; case "perp": return [4 * dt2(n(sb(P[2], P[0])), n(sb(P[3], P[1])))]; case "eqd": return [dist(P[0], P[2]) - dist(P[1], P[3])]; case "mid": return [(P[0][0] + P[2][0] - P[1][0] - P[3][0]) / 2, (P[0][1] + P[2][1] - P[1][1] - P[3][1]) / 2]; } return [];
  }
  const resQ = (P, C) => Math.max(0, ...[].concat(...C.map(c => res1(P, c))).map(Math.abs));
  function gaussQ(M, b){ const n = b.length, A = M.map((r, i) => r.concat([b[i]])); for(let c = 0; c < n; c++){ let p = c; for(let r = c + 1; r < n; r++) if(Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if(Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]]; for(let r = 0; r < n; r++){ if(r === c) continue; const f = A[r][c] / A[c][c]; if(f) for(let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } } return A.map((r, i) => r[n] / r[i]); }
  function lsQ(p0, f, it){
    let p = p0.slice(), r = f(p), e = r.reduce((s, x) => s + x * x, 0), lam = 1e-3;
    for(let k = 0; k < it && e > 1e-24; k++){ const J = p.map((_, j) => { const q = p.slice(); q[j] += 1e-6; return f(q).map((x, i) => (x - r[i]) / 1e-6); }), A = J.map(a => J.map(b => a.reduce((s, x, i) => s + x * b[i], 0))), g = J.map(a => a.reduce((s, x, i) => s + x * r[i], 0)); let mv = false; for(let t = 0; t < 10; t++){ const d = gaussQ(A.map((w, i) => w.map((v, j) => i === j ? v + lam * (v + 1e-9) : v)), g.map(x => -x)); if(d){ const q = p.map((v, i) => v + d[i]), rq = f(q), eq = rq.reduce((s, x) => s + x * x, 0); if(eq < e){ const small = e - eq < 1e-13 * (1 + e); p = q; r = rq; e = eq; lam = Math.max(1e-9, lam / 4); mv = !small; break; } } lam *= 8; } if(!mv) break; }
    return p;
  }
  const un4 = q => [0, 1, 2, 3].map(k => [q[2 * k], q[2 * k + 1]]);
  function pullQ(P, i, T, C){
    if(!C.length) return P.map((p, k) => k === i ? T.slice() : p.slice());
    let p = lsQ(P.flat(), q => { const Q = un4(q), r = [Q[i][0] - T[0], Q[i][1] - T[1]]; for(let k = 0; k < 4; k++) if(k !== i) r.push(.3 * (Q[k][0] - P[k][0]), .3 * (Q[k][1] - P[k][1])); C.forEach(c => res1(Q, c).forEach(x => r.push(40 * x))); return r; }, 24);
    const p1 = p.slice(); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-4 * (v - p1[k]))); return r; }, 18); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-7 * (v - p1[k]))); return r; }, 8);
    const Q = un4(p); return resQ(Q, C) < 1e-6 ? Q : null;
  }
  const XTRA = [["mid"], ["eqd"], ["perp"], PAR1, PAR2, EQa, EQc, ["eq", [1, 0], [1, 2]], ["eq", [3, 0], [3, 2]], ["ra", 0], ["ra", 1], ["ra", 2], ["ra", 3]];
  /* close to a fact is on it: "equal" and "90°" are exact, or clearly not */
  function snapQ(P, i, T, C, tol, no){
    const P1 = pullQ(P, i, T, C); if(!P1) return null; const far = Q => Math.max(...Q.map((p, k) => dist(p, P1[k]))), X = XTRA.filter(c => !(no || []).includes(c[0])).map(c => [c, resQ(P1, [c])]).filter(z => z[1] > 1e-6 && z[1] < tol * 1.6).sort((a, b) => a[1] - b[1]).slice(0, 5); let cur = C.slice(), best = P1;
    X.forEach(([c]) => { if(resQ(best, [c]) < 1e-6) return; const Q = pullQ(best, i, T, cur.concat([c])); if(Q && far(Q) < tol) { best = Q; cur = cur.concat([c]); } }); return best;
  }

  /* ---------------- drawing ---------------- */
  /* a segment’s marks: n short strokes across it, or n arrowheads along it. at: how far along */
  function markS(sp, key, p, q, n, o){
    const u = G.u, L = dist(p, q), d = [(q[0] - p[0]) / (L || 1), (q[1] - p[1]) / (L || 1)], v = [-d[1], d[0]], at = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at], w = Math.max(2.2, u * .165), K = []; if(!n || L < u * 1.1) return; let h = "";
    for(let j = 0; j < n; j++){ const z = (j - (n - 1) / 2) * u * (o.arrow ? .5 : .36), x = m[0] + d[0] * z, y = m[1] + d[1] * z, g = u * (o.arrow ? .36 : .42); K.push({ x1:x - v[0] * g * 1.35, y1:y - v[1] * g * 1.35, x2:x + v[0] * g * 1.35, y2:y + v[1] * g * 1.35 }); h += o.arrow ? `M${f1(x - d[0] * g - v[0] * g)} ${f1(y - d[1] * g - v[1] * g)}L${f1(x + d[0] * g * .2)} ${f1(y + d[1] * g * .2)}L${f1(x - d[0] * g + v[0] * g)} ${f1(y - d[1] * g + v[1] * g)}` : `M${f1(x - v[0] * g)} ${f1(y - v[1] * g)}L${f1(x + v[0] * g)} ${f1(y + v[1] * g)}`; }
    sp.push(rawS(key, `<path class="tk" d="${h}" fill="none" stroke="${o.c || TRC.eq}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:3, o:o.o == null ? 1 : o.o, lines:K }));
  }
  const hdS = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) / DEG, onS = (p, g, r) => [p[0] + r * Math.cos(g * DEG), p[1] - r * Math.sin(g * DEG)];
  const arcQ = (p, h, d, r) => { const s = onS(p, h, r), e = onS(p, h + d, r); return `M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 ${d > 180 ? 1 : 0} 0 ${f1(e[0])} ${f1(e[1])}`; };
  const PARC = "#0f766e";
  function quadS(sp, key, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), c = mean4(q), len = [0, 1, 2, 3].map(i => dist(q[i], q[(i + 1) % 4])), H = [0, 1, 2, 3].map(i => hdS(q[i], q[(i + 1) % 4])), back = o.back, A = [0, 1, 2, 3].map(i => { const h0 = back ? hdS(q[i], q[(i + 3) % 4]) : H[i], h1 = back ? H[i] : hdS(q[i], q[(i + 3) % 4]); return [h0, ((h1 - h0) % 360 + 360) % 360]; });
    if(o.fill !== "none") sp.push(pgS(key + "f", q, { fill:o.fill || TRC.fill, c:"none", sw:0, o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    const M = o.dg || o.db ? (() => { const a = sb(q[2], q[0]), b = sb(q[3], q[1]), z = crs(a, b); return Math.abs(z) < 1e-6 ? c : add2(q[0], a, crs(sb(q[1], q[0]), b) / z); })() : null;
    if(o.dg) [[0, 2], [1, 3]].forEach(([a, b], i) => { const z = o.dg[i]; if(!(z > 0)) return; const t = o.dgt ? o.dgt[i] : 1; sp.push(lnS(key + "d" + i, q[a], lerp2(q[a], q[b], t), o.dc && o.dc[i] || COL.start, { sw:lw_ * .86 * (o.dsw || 1), dash:o.dd && o.dd[i] ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * z, z:1 })); });
    if(o.dt && M) [0, 1, 2, 3].forEach(i => markS(sp, key + "h" + i, q[i], M, o.dt[i], { o:op, c:TRC.eq }));
    if(o.db && M){ const h = hdS(M, q[1]), r = u * .8, d = ((hdS(M, q[2]) - h) % 360 + 360) % 360, s = onS(M, h, r), e = onS(M, h + d, r); sp.push(rawS(key + "db", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - M[0])} ${f1(s[1] + e[1] - M[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op * (o.db === true ? 1 : o.db), keep:{ x0:Math.min(M[0], s[0], e[0], s[0] + e[0] - M[0]), x1:Math.max(M[0], s[0], e[0], s[0] + e[0] - M[0]), y0:Math.min(M[1], s[1], e[1], s[1] + e[1] - M[1]), y1:Math.max(M[1], s[1], e[1], s[1] + e[1] - M[1]) } })); }
    if(o.m && M) sp.push(txS(key + "M", M[0] + u * 1.15, M[1] + u * .4, o.m, { fs:u * .98, o:op, c:COL.line, pri:5, z:3, alts:[[-1.15, .4], [0, -.75], [0, 1.4], [1.3, 1.1], [-1.3, -.5]].map(([x, y]) => ({ x:M[0] + x * u, y:M[1] + y * u })) }));
    [0, 1, 2, 3].forEach(i => {
      const p = q[i], [h, d] = A[i], rr = Math.min(u * 1.7, len[i] * .4, len[(i + 3) % 4] * .4), box = o.box && o.box.includes(i), n = o.a ? o.a[i] : 0, hot = o.ac && o.ac[i], col = hot || (box ? TRC.ra : TRC.eq);
      if(hot && d > .5) sp.push(rawS(key + "w" + i, `<path d="${arcQ(p, h, d, rr)}L${f1(p[0])} ${f1(p[1])}Z" fill="${hot}" opacity=".16"/>`, { z:1, o:op }));
      if(box){ const r = Math.min(u * .92, rr * .7), s = onS(p, h, r), e = onS(p, h + d, r); sp.push(rawS(key + "b" + i, `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
      else if(n || hot){ let z = ""; for(let j = 0; j < Math.max(1, n); j++) z += `<path d="${arcQ(p, h, d, rr - j * u * .32)}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .78)}"/>`; if(d > .5) sp.push(rawS(key + "a" + i, z, { z:2, o:op })); }
      /* the two halves of a corner that a diagonal cuts: the same arcs, one a little larger */
      if(o.dh && o.dh[i]){ const g = hdS(p, q[(i + 2) % 4]), d1 = ((g - h) % 360 + 360) % 360, r = rr * 1.02; let z = ""; for(let j = 0; j < o.dh[i]; j++) z += `<path d="${arcQ(p, h + 1, d1 - 2, r * .84 - j * u * .28)}${arcQ(p, h + d1 + 1, d - d1 - 2, r - j * u * .28)}" fill="none" stroke="${TRC.eq}" stroke-width="${f1(lw_ * .72)}"/>`; sp.push(rawS(key + "dh" + i, z, { z:2, o:op })); }
      const al = o.al && o.al[i]; if(al){ const fs = (o.fs || u) * .98, w = txW(al, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, r0 = box ? u * 1.25 : n || hot ? rr : 0, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs)), at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), z0_ = at(dd); sp.push(txS(key + "A" + i, z0_.x, z0_.y, al, { fs, c:hot || (box ? TRC.ra : COL.line), o:op, pri:6, z:3, alts:(d > 150 ? [at(dd, 1.2), at(dd, -1.2)] : []).concat([at(dd, .25), at(dd, -.25), at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]), drop:!!o.dropA })); }
    });
    [0, 1, 2, 3].forEach(i => {
      const a = q[i], b = q[(i + 1) % 4], hs = o.hs && o.hs.includes(i), t = o.t ? o.t[i] : 0, ar = o.ar ? o.ar[i] : 0, col = o.sc && o.sc[i] || (t ? TRC.eq : TRC.edge), z = o.so == null ? 1 : o.so; if(z <= 0) return; sp.push(lnS(key + "s" + i, a, b, col, { sw:lw_ * (hs ? 1.9 : 1), o:op * z, z:2 }));
      if(t) markS(sp, key + "t" + i, a, b, t, { o:op, c:TRC.eq, at:ar ? .4 : .5 }); if(ar) markS(sp, key + "r" + i, i > 1 ? b : a, i > 1 ? a : b, ar, { o:op, arrow:1, c:PARC, at:t ? (i > 1 ? .4 : .6) : .52 });
      const s = o.sl && o.sl[i]; if(s && len[i] > 4){ const fs = o.fs || u, w = txW(s, fs), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = (H[i] + (back ? 90 : -90)) * DEG, v = [Math.cos(g), -Math.sin(g)], e = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]], off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (t || ar ? .72 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + e[0] * j * len[i], y:m[1] + v[1] * off * k + e[1] * j * len[i] + fs * .35 }), p0 = at(1, 0); sp.push(txS(key + "S" + i, p0.x, p0.y, s, { fs, c:o.sc && o.sc[i] || COL.ink, o:op, pri:7, z:3, drop:!!o.dropA, alts:[at(1, .16), at(1, -.16), at(1.35, 0), at(1.35, .2), at(1.35, -.2), at(-1, 0)] })); }
    });
    if(o.dl) [[0, 2, 1], [1, 3, 0]].forEach(([a, b], i) => { const s = o.dl[i]; if(!s) return; const fs = o.fs || u, w = txW(s, fs), e = unit2(q[a], q[b]), v = [-e[1], e[0]], L = dist(q[a], q[b]), off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (o.dt && (o.dt[a] || o.dt[b]) ? .75 : .4), at = (t, k) => ({ x:q[a][0] + e[0] * L * t + v[0] * off * k, y:q[a][1] + e[1] * L * t + v[1] * off * k + fs * .35 }), p0 = at(i ? .28 : .38, 1); sp.push(txS(key + "D" + i, p0.x, p0.y, s, { fs, c:o.dc && o.dc[i] || COL.start, o:op, pri:6, z:3, drop:!!o.dropA, alts:[at(i ? .28 : .38, -1), at(i ? .38 : .28, 1), at(i ? .38 : .28, -1), at(.72, 1), at(.72, -1), at(.62, 1), at(.62, -1), at(.2, 1), at(.2, -1), at(.8, 1), at(.8, -1)] })); });
    if(o.n) [0, 1, 2, 3].forEach(i => { const p = q[i], [h, d] = A[i], v = onS([0, 0], h + d / 2 + 180, 1), fs = (o.fs || u) * 1.12, z = o.hd && o.hd.includes(i) ? u * 1.55 : u * .98, at = k => ({ x:p[0] + v[0] * z * k, y:p[1] + v[1] * z * k + fs * .35 }), sd = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(w => ({ x:p[0] + w[0] * z * 1.12, y:p[1] + w[1] * z * 1.12 + fs * .35, pen:2 })); sp.push(txS(key + "N" + i, at(1).x, at(1).y, o.n[i], { fs, c:o.nc && o.nc[i] || COL.ink, o:op * (o.no == null ? 1 : o.no), pri:8, z:4, alts:[at(1.3)].concat(sd, [at(1.7)]) })); });
    return M;
  }
  /* a small picture for a choice */
  function thumbQ(P, o, m){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:150, H:112, u:16, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:16, y:5, w:118, h:102 }, tiltW([[P, 0]], m == null ? .2 : m)), L = [[], [], [], [], []]; quadS(sp, "t", P.map(V.pt), o); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 150 112" class="thb" role="img" aria-label="${esc(o.alt || "A quadrilateral with marks")}">${out}</svg>`;
  }
