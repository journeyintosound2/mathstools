  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }
