  /* ================= relate/missing.js: the missing square, and its side (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js, sqline.js, dots.js and sides.js. Blue is the first side, orange the second, purple the third (the one that faces the right angle).
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t).
       stS  { m:"st", A:[blue, orange, purple], miss, pos, free, ms, al, cell, pc }   the three squares pulled out into strips, all equally wide, so a strip is as long as its square is big
              miss which one isn't known · pos "w" the loose strip waits underneath, where the missing one will be drawn, "e" at the end of the other one, "c" laid on top of it · free:[along, down] while it is in a hand · ms 0 the missing strip isn't drawn, 1 dashed, 2 filled in · pc the loose strip can be dragged (G.st)
       mqS  from the triangle to the strips and back: every square changes its shape and keeps its share of the area
       btS  { m:"bt", S, L:[parts of blue, parts of orange], d, cut, al, one }   the biggest square as a strip, cut into equal parts (and one part of a different size, d), over the two smaller ones
       rlS  { m:"rl", a, b, miss, hi, sw, tri, val, sl, zn, mk, lens, xl, hd }   the triangle stands on a ruler, one side along it. sw 0 → 1: the hypotenuse swings down onto the ruler · zn:[6, 7] a part of the ruler, with the areas for its ends · lens:[6.3, 6.5] that part again, ten times as big · mk:[{ x, lab }] places marked on the lens
              hd the end of the hypotenuse can be dragged (G.rg)
       lnS  { m:"ln", k:[a, b] | [known, longest], miss, zn, bars, cl:[{ v, lab, ok }] }   how long could the missing side be? the lengths laid along a line, the part where it could be, and claims */
  const missMv = m => m === 2 ? 1 : 1 - m, missFx = m => m === 2 ? 0 : 2, posOK = m => m === 2 ? "e" : "c";
  function stG(b, S1){
    const u = G.u, A = S1.A, m = S1.miss, mv = missMv(m), fx = missFx(m), tot = A[fx] + A[mv], k = (b.w - u * 2.4) / tot, th = clamp(b.h * .24, u * 2.2, u * 5), gp = clamp(b.h * .13, u * 1.7, u * 3.2), y0 = b.y + (b.h - 2 * th - gp) * .46, x0 = b.x + (b.w - tot * k) / 2, row = i => y0 + i * (th + gp);
    const P = { fix:[x0, row(0)], w:[x0 + (tot - A[mv]) * k * (m === 2 ? .3 : .5), row(1)], e:[x0 + A[fx] * k, row(0)], c:[m === 0 ? x0 + A[0] * k : x0, row(0)], miss:[m === 1 ? x0 + A[0] * k : x0, row(1)] };
    return { u, k, th, gp, x0, tot, mv, fx, m, P, row };
  }
  /* the three strips of a state, as boxes: middle, width, height, turn, how solid, how dashed */
  function stB(b, S1){
    const g = stG(b, S1), A = S1.A, L = [], put = (i, p, h, o) => { L[i] = { cx:p[0] + A[i] * g.k / 2, cy:p[1] + g.th / 2, w:A[i] * g.k, h, ro:0, o:1, d:0, i, ...o }; };
    put(g.fx, g.P.fix, g.th); const fr = S1.free, p = fr ? [g.P.w[0] + fr[0] * g.k, g.P.w[1] + fr[1] * g.th] : g.P[S1.pos || "w"]; put(g.mv, p, !fr && S1.pos === "c" ? g.th * .66 : g.th, { up:fr ? 1 : 0 });
    put(g.m, g.P.miss, g.th, { o:S1.ms ? 1 : 0, d:S1.ms === 1 ? 1 : 0 }); return { L, g };
  }
  const mixB = (p, q, t) => { const e = (a, c) => Math.exp(lerp(Math.log(Math.max(.01, a)), Math.log(Math.max(.01, c)), t)); return { cx:lerp(p.cx, q.cx, t), cy:lerp(p.cy, q.cy, t), w:e(p.w, q.w), h:e(p.h, q.h), ro:lerp(p.ro, q.ro, t), o:lerp(p.o, q.o, t), d:lerp(p.d, q.d, t), up:lerp(p.up || 0, q.up || 0, t), i:p.i }; };
  function boxB(sp, key, B, op, cell, k, z){
    if(B.o * op < .02) return; const c = cs_(B.ro), s = sn_(B.ro), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [B.cx + x * B.w / 2 * c - y * B.h / 2 * s, B.cy + x * B.w / 2 * s + y * B.h / 2 * c]), C = SDC[B.i]; let g = "";
    if(cell && k > 6.5 && B.d < .5){ const n = Math.round(B.w / k); for(let i = 1; i < n; i++){ const x = B.cx - B.w / 2 + i * k; g += `M${f1(x)} ${f1(B.cy - B.h / 2)}V${f1(B.cy + B.h / 2)}`; } }
    sp.push(rawS(key, (B.up > .02 ? pathP(P.map(p => [p[0] + 3 * B.up, p[1] + 6 * B.up]), "rgba(15,23,42,.18)", "none", 0) : "") + pathP(P, mixC(C.f, "#ffffff", B.d * .8), C.s, 2.6, B.d > .5 ? "8 6" : null) + (g ? `<path d="${g}" stroke="${C.s}" stroke-opacity=".3" stroke-width="1.1" fill="none"/>` : ""), { z, o:B.o * op }));
  }
  /* a strip's area: inside it, or beside it when it is too short. up: above it, or under it */
  function labB(sp, key, B, h, op, under, b){ if(!h || op * B.o < .02) return; const u = G.u, C = SDC[B.i], fs = Math.min(u * 1.25, B.h * .52), w = txW(h, fs) + fs * 1.1; if(w < B.w) sp.push(pillS(key, B.cx, B.cy + fs * .33, h, fs, "#fff", C.s, C.k, { o:op * B.o })); else { const f2 = u * 1.05, w2 = txW(h, f2) / 2 + u * .5; sp.push(pillS(key, clamp(B.cx, b.x + w2, b.x + b.w - w2), under ? B.cy + B.h / 2 + u * 1.15 : B.cy - B.h / 2 - u * .5, h, f2, "#fff", C.s, C.k, { o:op * B.o })); } }
  function stS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, a = stB(b, A), c = stB(b, B), g = c.g, L = c.L.map((q, i) => mixB(a.L[i], q, t)), cell = B.cell;
    const gd = lerp(A.ms ? 1 : 0, B.ms ? 1 : 0, t); if(gd > .02){ const M = c.L[g.m], x = [M.cx - M.w / 2, M.cx + M.w / 2], y = g.row(0) + g.th; sp.push(rawS("stg", x.map(v => `<path d="M${f1(v)} ${f1(y)}V${f1(g.row(1))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`).join(""), { z:0, o:gd * op })); }
    [g.fx, g.m, g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], op, cell, g.k, n < 2 ? 0 : 2));
    [0, 1, 2].forEach(i => swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { let Q = L[i]; const cov = i === 2 && g.m !== 2 && B.pos === "c" && !B.free; if(cov){ const v = B.A[g.mv] * g.k; Q = Object.assign({}, Q, { w:Q.w - v, cx:Q.cx + (g.m === 1 ? v / 2 : -v / 2) }); }
      labB(sp, "stl" + i + k, Q, cov ? h : h, p * op, i === g.mv && (B.pos === "w" || !B.pos) || i === g.m, b); }));
    if(B.pc && z && op === 1 && !G.card){ const M = L[g.mv]; G.st = { g, b, M, S:B }; sp.push(rawS("sth", `<g fill="${SDC[g.mv].s}">${[-1, 0, 1].map(j => `<circle cx="${f1(M.cx + j * G.u * .5)}" cy="${f1(M.cy + M.h / 2 - G.u * .42)}" r="${f1(G.u * .13)}"/>`).join("")}</g>`, { z:3 })); }
  }
  /* the squares of the triangle picture, as boxes in the same form */
  function sqB(b, S1){ const F = sdF(b, S1.W, S1.mg == null ? 1.35 : S1.mg), Z = sqsT(ptsT(S1.T)).map(Q => Q.map(F.P)); return Z.map((Q, i) => { const c = cenP(Q), s = dist(Q[0], Q[1]), e = vS(Q[1], Q[0]); let a = Math.atan2(e[1], e[0]) / RADN; a = ((a % 90) + 135) % 90 - 45; return { cx:c[0], cy:c[1], w:s, h:s, ro:a, o:S1.sq ? S1.sq[i] : 1, d:S1.da && S1.da[i] ? 1 : 0, i }; }); }
  function mqS(sp, b, A, B, t){
    const back = A.m === "st", S1 = back ? A : B, S0 = back ? B : A, v = back ? 1 - t : t, tr = seg(v, 0, .3), q = sqB(b, S0), s = stB(b, S1), L = s.L.map((z, i) => mixB(q[i], z, ease(seg(v, .12, 1)))); L[s.g.m].o = lerp(q[s.g.m].o, S1.ms ? 1 : 0, S1.ms ? 1 : seg(v, .05, .4));
    if(tr < 1) sdS(sp, b, Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), 1, { o:1 - tr });
    [s.g.fx, s.g.m, s.g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], 1, false, s.g.k, n < 2 ? 1 : 2));
    [0, 1, 2].forEach(i => { const h = lz(S1, "al", i) || lz(S0, "al", i); labB(sp, "stl" + i, L[i], h, L[i].o, i !== s.g.fx, b); });
  }

  /* ---------------- equal parts ---------------- */
  function btS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, [m, n] = B.L, d = B.d || 0, one = (B.S - d) / (m + n), k = (b.w - u * 2.4) / B.S, x0 = b.x + u * 1.2, th = clamp(b.h * .22, u * 2.4, u * 4.8), gp = clamp(b.h * .1, u * 1.6, u * 3), y0 = b.y + (b.h - 2 * th - gp) / 2 + u * .3, y1 = y0 + th + gp, X = v => x0 + v * k, cut = lerp(A.cut ? 1 : 0, B.cut ? 1 : 0, t), w0 = m * one, C = SDC;
    sp.push(rawS("bt2", boxR(x0, y0, B.S * k, th, C[2].f, C[2].s, 2.8), { z:0, o:op }), rawS("bt0", boxR(x0, y1, w0 * k, th, C[0].f, C[0].s, 2.8), { z:0, o:op }), rawS("bt1", boxR(X(w0), y1, (B.S - w0) * k, th, C[1].f, C[1].s, 2.8), { z:0, o:op }));
    sp.push(rawS("btg", `<path d="M${f1(x0)} ${f1(y0 + th)}V${f1(y1)}M${f1(X(B.S))} ${f1(y0 + th)}V${f1(y1)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0, o:op }));
    if(cut > .02){ let p = ""; for(let i = 1; i <= m + n - (d ? 0 : 1); i++) p += `M${f1(X(i * one))} ${f1(y0)}v${f1(th)}${i === m ? "" : `M${f1(X(i * one))} ${f1(y1)}v${f1(th)}`}`; sp.push(rawS("btc", (d ? boxR(X(B.S - d), y0, d * k, th, "#fef3c7", "#d97706", 2.2) + boxR(X(B.S - d), y1, d * k, th, "#fef3c7", "#d97706", 2.2) : "") + `<path d="${p}" stroke="${COL.ink}" stroke-width="2.4" stroke-dasharray="7 5" fill="none"/>`, { z:1, o:cut * op })); }
    const fs = Math.min(u * 1.2, th * .46), lab = (key, x, y, h, c, w, dy) => { const W = txW(h, fs) + fs; if(W < w) sp.push(pillS(key, x, y + fs * .33, h, fs, "#fff", c.s, c.k, { o:op })); else sp.push(pillS(key, clamp(x, b.x + W / 2, b.x + b.w - W / 2), dy, h, fs, "#fff", c.s, c.k, { o:op })); };
    const E = S1 => { const e = {}; const q = []; [[S1.al && S1.al[2], x0 + B.S * k / 2, y0, C[2], B.S * k, -1], [S1.al && S1.al[0], X(w0 / 2), y1, C[0], w0 * k, 1], [S1.al && S1.al[1], X(w0 + (B.S - w0) / 2), y1, C[1], (B.S - w0) * k, 1]].forEach(([h, x, y, c, w, s], i) => { if(!h) return; const sp0 = sp.length; lab("btl" + i, x, s < 0 ? y - u * 1.1 : y + th + u * .95, h, c, 1e9); q.push(sp.pop()); void sp0; e["l" + i + h] = [q.pop()]; });
      if(S1.one){ const L = []; for(let i = 0; i < m + n; i++) if(one * k > txW(S1.one, fs * .9) + 8) L.push(txS("bto" + i, X((i + .5) * one), y0 + th / 2 + fs * .33, S1.one, { fs:fs * .9, c:C[2].k, fix:true, own:true, z:3 })); if(d && d * k > txW(cmA(d), fs * .8) + 6) L.push(txS("btd", X(B.S - d / 2), y0 + th / 2 + fs * .3, cmA(d), { fs:fs * .8, c:"#92400e", fix:true, own:true, z:3 })); e["o" + S1.one] = L; } return e; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }

  /* ---------------- on a ruler ---------------- */
  function rlF(b, S1){ const u = G.u, ht = S1.b, hi = S1.hi, bot = u * 4.7, U = Math.min((b.w - u * 2.6) / hi, (b.h - bot - u * 1.7) / (ht + .1)), w = U * hi, x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - u * 1.7 - (ht + .1) * U) * .35; return { U, x0, y, X:v => x0 + v * U, Y:v => y - v * U, P:p => [x0 + p[0] * U, y - p[1] * U] }; }
  const rlX = S1 => S1.miss === 2 ? Math.hypot(S1.a, S1.b) : S1.a;   // the side being measured. For a shorter side, a is that side and it lies along the ruler already
  function tickP(F, y, lo, hi, st, len){ let p = ""; const n = Math.round((hi - lo) / st); for(let i = 0; i <= n; i++){ const v = lo + i * st, l = len(i, n9(v)); if(l) p += `M${f1(F(v))} ${f1(y)}v${f1(l)}`; } return p; }
  function rlS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, F = rlF(b, B), x = rlX(B), hy = B.miss === 2, ph0 = Math.atan2(B.b, B.a) / RADN, sw = lerp(A.sw || 0, B.sw || 0, t), C = SDC, tri = lerp(A.tri == null ? 1 : A.tri, B.tri == null ? 1 : B.tri, t) * op, big = Math.hypot(B.a, B.b);
    const mm = F.U >= 34, h2 = u * 2.15, e = u * .55;
    sp.push(rawS("rlR", `<rect x="${f1(F.x0 - e)}" y="${f1(F.y)}" width="${f1(B.hi * F.U + 2 * e)}" height="${f1(h2)}" rx="4" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><path d="${tickP(F.X, F.y, 0, B.hi, mm ? .1 : .5, (i, v) => isInt(v) ? u * .85 : isInt(n9(v * 2)) ? u * .58 : u * .34)}" stroke="#713f12" stroke-width="${mm ? 1.25 : 1.6}" fill="none"/>`, { z:0, o:op }), { t:"nums", k:"rlN", list:Array.from({ length:B.hi + 1 }, (_, i) => ({ x:F.X(i), y:F.y + u * 1.82, h:String(i), a:"middle" })), fs:u * .92, o:op, z:1 });
    if(F.U > u * 2.4) capS(sp, "rlc", F.X(.5), F.y + u * 1.75, "cm", { fs:u * .9, c:"#854d0e", o:op });
    const Pa = [F.X(B.a), F.y], Pb = [F.X(B.a), F.Y(B.b)], P0 = [F.x0, F.y], c1 = hy ? C[0] : C[1], c0 = hy ? C[0] : C[0]; void c1; void c0;
    const cr = hy ? [0, 1, 2] : B.miss === 0 ? [0, 1, 2] : [1, 0, 2];   // colours of: along the ruler, up, the slope
    if(tri > .02){ const g = 1 - .62 * (hy ? sw : 0); sp.push(rawS("rlT", pathP([P0, Pa, Pb], TRF.f, "none", 0) + `<path d="${raD(Pa, P0, Pb, Math.min(u * .9, Math.min(B.a, B.b) * F.U * .3))}" fill="#fff" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:1, o:tri * g }), lnS("rlb", Pa, Pb, C[cr[1]].s, { sw:4, z:2, o:tri * g }), lnS("rla", P0, Pa, C[cr[0]].s, { sw:hy ? 4 : 6, z:2, o:tri * (hy ? g : 1) })); if(!hy) sp.push(lnS("rlh", P0, Pb, C[2].s, { sw:4, z:2, o:tri })); }
    const ph = ph0 * (1 - sw), E = hy ? F.P([big * cs_(ph), big * sn_(ph)]) : Pb;
    if(hy){ if(sw > .01 || B.hd) sp.push(rawS("rlA", `<path d="M${f1(Pb[0])} ${f1(Pb[1])}A${f1(big * F.U)} ${f1(big * F.U)} 0 0 1 ${f1(F.X(big))} ${f1(F.y)}" fill="none" stroke="${C[2].s}" stroke-opacity=".5" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:1, o:op * (tri > .02 ? 1 : tri) })); sp.push(lnS("rlh", P0, E, C[2].s, { sw:Math.max(5, u * .34), z:3, o:op })); }
    const mx = F.X(x), on = hy ? seg(sw, .97, 1) : B.xl || A.xl ? 1 : 0; if(on > .02) sp.push(rawS("rlM", `<path d="M${f1(mx)} ${f1(F.y - u * .35)}V${f1(F.y + h2)}" stroke="${C[hy ? 2 : B.miss].s}" stroke-width="2.8"/>`, { z:3, o:on * op }));
    /* words */
    const L3 = S1 => { const Q = {}, sl = S1.sl || [], sL = S1.sw || 0, fT = S1.tri === 0 ? 0 : 1; if(fT){ if(sl[0]) Q["a" + sl[0]] = [pillS("rl0", (P0[0] + Pa[0]) / 2 + (hy ? B.a * F.U * .16 : 0), F.y - u * .55, sl[0], Math.min(u * 1.02, B.a * F.U / (txW(sl[0], 1) + 1.4)), "#fff", C[cr[0]].s, C[cr[0]].k)]; if(sl[1]){ const w = txW(sl[1], u * 1.02) + u, r = Pa[0] + w + 4 < b.x + b.w; Q["b" + sl[1]] = [pillS("rl1", Pa[0] + (r ? w / 2 + u * .2 : -w / 2 - u * .2), (Pa[1] + Pb[1]) / 2 + (hy && sL ? -u * .8 : 0), sl[1], u * 1.02, "#fff", C[cr[1]].s, C[cr[1]].k)]; } }
      if(sl[2] && (fT || sL)){ const w = txW(sl[2], u * 1.1) / 2 + u * .55; let p; if(sL >= 1) p = [clamp(F.X(big) + w * .2, b.x + w, b.x + b.w - w), F.y - u * 1.25]; else { const m = midP(P0, Pb), n = unit2([0, 0], [P0[1] - Pb[1], Pb[0] - P0[0]].map((v, i) => i ? -Math.abs(v) : -Math.abs(v))); p = [Math.max(b.x + w, m[0] + n[0] * (u * .9 + w * .7)), m[1] + n[1] * u * 1.2 + u * .3]; } if(sL === 0 || sL >= 1) Q["h" + sl[2] + (sL >= 1 ? "s" : "")] = [pillS("rl2", p[0], p[1], sl[2], u * 1.1, "#fff", C[2].s, C[2].k)]; }
      if(S1.zn){ const [p, q] = S1.zn; Q["z" + p + q] = [rawS("rlz", `<rect x="${f1(F.X(p))}" y="${f1(F.y)}" width="${f1((q - p) * F.U)}" height="${f1(h2)}" fill="${C[hy ? 2 : B.miss].s}" fill-opacity=".2"/>`, { z:0 })].concat([p, q].map((v, i) => { const h = `${nS(v)}^{2} = ${nS(sqA(v))}`, fs = u * .95, w = txW(h, fs) + u, gap = (q - p) * F.U, dx = gap < w + 6 ? (i ? 1 : -1) * (w + 8 - gap) / 2 : 0; return pillS("rlq" + i, clamp(F.X(v) + dx, b.x + w / 2, b.x + b.w - w / 2), F.y + h2 + u * 1.35, h, fs, "#fff", COL.soft, COL.ink); })); }
      if(S1.xl && !S1.zn){ const w = txW(S1.xl, u * 1.05) / 2 + u * .5; Q["x" + S1.xl] = [pillS("rlx", clamp(mx, b.x + w, b.x + b.w - w), F.y + h2 + u * 1.35, S1.xl, u * 1.05, C[hy ? 2 : B.miss].f, C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k)]; }
      if(S1.lens) Q["l" + JSON.stringify([S1.lens, S1.mk, S1.hf])] = lensE(b, F, S1, x, C[hy ? 2 : B.miss], h2); return Q; };
    mixK(sp, A === B ? {} : L3(A), L3(B), A === B ? 1 : t, op);
    if(B.hd && z && op === 1 && !G.card){ G.rg = { F, big, ph0, p:E }; sp.push(hdlS("rlH", E, C[2].s, u * .62)); }
  }
  /* a part of the ruler, much bigger. The numbers under it, and the areas of the squares with those sides under them */
  function lensE(b, F, S1, x, c, h2){
    void h2; const u = G.u, [lo, hi] = S1.lens, fs = u * .98, mk = S1.mk || [], wM = m => Math.max(txW(nS(m.x), fs * 1.08), m.lab ? txW(m.lab, fs * .88) : 0) / 2, eg = Math.max(u * .6, ...mk.filter(m => m.x === lo || m.x === hi).map(m => wM(m) + u * .4)), x0 = b.x + eg + 2, x1 = b.x + b.w - eg - 2, k = (x1 - x0) / (hi - lo), X = v => x0 + (v - lo) * k, top = b.y + u * 1.2, room = F.y - top, y = top + Math.max(u * 2.7, Math.min(room * .42, u * 5.4)), H1 = u * 3.7, st = n9((hi - lo) / 20) <= .0101 ? .01 : .1, yb = Math.min(y + H1, F.y - u * .7);
    const E = [rawS("lnA", `<path d="M${f1(F.X(lo))} ${f1(F.y)}L${f1(x0 - eg)} ${f1(yb)}H${f1(x1 + eg)}L${f1(F.X(hi))} ${f1(F.y)}Z" fill="${c.s}" fill-opacity=".08" stroke="${c.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`, { z:0 }), rawS("lnB", `<rect x="${f1(x0 - eg)}" y="${f1(y)}" width="${f1(x1 - x0 + 2 * eg)}" height="${f1(yb - y)}" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.2"/><path d="${tickP(X, y, lo, hi, st, (i, v) => isInt(n9(v * 10)) ? u * 1.05 : isInt(n9(v * 20)) ? u * .75 : u * .42)}" stroke="#713f12" stroke-width="1.8" fill="none"/>`, { z:1 }), lnS("lnX", [X(x), y - u * 1.5], [X(x), y + u * 1.05], c.s, { sw:3.4, z:3 })];
    const w = txW(S1.val, u * 1.15) / 2 + u * .55; E.push(pillS("lnV", clamp(X(x), b.x + w, b.x + b.w - w), y - u * 1.75, S1.val, u * 1.15, "#fff", c.s, c.k));
    mk.forEach((m, i) => { const cl = m.c || (sqA(m.x) < n9(x * x) ? "#1d4ed8" : "#c2410c"), h = nS(m.x), w1 = wM(m) + 2, px = clamp(X(m.x), b.x + w1 + 2, b.x + b.w - w1 - 2); E.push(txS("lnm" + i, px, y + u * 2.02, h, { fs:fs * 1.08, c:COL.ink, fix:true, own:true, z:3 })); if(m.lab) E.push(txS("lna" + i, px, y + u * 3.18, m.lab, { fs:fs * .88, c:cl, fix:true, own:true, z:3 })); });
    return E;
  }

  /* ---------------- how long could it be? ---------------- */
  const lnR = S1 => S1.miss === 2 ? { lo:Math.max(...S1.k), up:n9(S1.k[0] + S1.k[1]) } : { lo:n9(S1.k[1] - S1.k[0]), up:S1.k[1] };
  function lnGS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, hy = B.miss === 2, { lo, up } = lnR(B), M = Math.ceil(up * 1.42), x0 = b.x + u * 1.4, x1 = b.x + b.w - u * 1.8, k = (x1 - x0) / M, X = v => x0 + v * k, bh = clamp(b.h * .1, u * 1.25, u * 2.1), y0 = b.y + clamp(b.h * .1, u * .8, u * 3), y1 = y0 + bh + u * 1.3, y = Math.min(b.y + b.h - u * 6.2, Math.max(y1 + bh + u * 2.6, b.y + b.h * .6)), C = SDC, big = B.k[0] >= B.k[1] ? 0 : 1, kn = hy ? null : 1 - B.miss;
    const st = [1, 2, 5, 10].find(s => s * k > txW(String(M), u * .92) + u * .6) || 20, L = []; let g = ""; for(let i = 0; i <= M; i++){ g += `<path d="M${f1(X(i))} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="1.7"/>`; if(i % st === 0) L.push({ x:X(i), y:y + u * 1.5, h:String(i), a:"middle" }); }
    sp.push(rawS("lnL", `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + u * .9)}m${f1(-u * .55)} ${f1(-u * .35)}l${f1(u * .55)} ${f1(u * .35)}l${f1(-u * .55)} ${f1(u * .35)}" stroke="${COL.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${g}`, { z:1, o:op }), { t:"nums", k:"lnN", list:L, fs:u * .92, o:op, z:1 });
    const bar = (key, a, c, yy, col, h, z1) => { const fs = Math.min(u * .98, bh * .66), wd = (c - a) * k, E = [rawS(key, boxR(X(a), yy, wd, bh, col.f, col.s, 2.4), { z:0 })]; if(wd > txW(h, fs) + 6) E.push(txS(key + "t", X((a + c) / 2), yy + bh / 2 + fs * .34, h, { fs, c:col.k, fix:true, own:true, z:3 })); void z1; return E; };
    const Q = S1 => { const E = {}; if(S1.bars){ const [p, q] = S1.k; if(hy){ E.b1 = bar("lb1", 0, lo, y0, C[big], cmL(lo)); if(S1.bars > 1){ E.b2 = bar("lb2", 0, p, y1, C[0], cmL(p)).concat(bar("lb3", p, up, y1, C[1], cmL(q))); } } else { E.b1 = bar("lb1", 0, up, y0, C[2], cmL(up)); if(S1.bars > 1) E.b2 = bar("lb2", lo, up, y1, C[kn], cmL(p)); }
        const dr = (key, v, yy) => rawS(key, `<path d="M${f1(X(v))} ${f1(yy + bh)}V${f1(y)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0 }); E.d1 = [dr("ld1", hy ? lo : up, y0)]; if(S1.bars > 1) E.d2 = [dr("ld2", hy ? up : lo, y1)]; }
      if(S1.zn){ const w = (up - lo) * k; E.zn = [rawS("lz", `<rect x="${f1(X(lo))}" y="${f1(y - u * .75)}" width="${f1(w)}" height="${f1(u * 1.5)}" fill="#86efac" fill-opacity=".55" stroke="#16a34a" stroke-width="2"/>`, { z:0 })]; if(w > txW("could be", u * .86, "ui") + 8 && S1.zn > 1) E.zn.push(txS("lzt", X((lo + up) / 2), y - u * 1.05, "could be", { cls:"ui", fs:u * .86, c:"#14532d", fix:true, own:true, z:3 })); }
      let row = [-1e9, -1e9]; (S1.cl || []).slice().sort((p, q) => p.v - q.v).forEach(c => { const off = c.v > M, x = off ? x1 + u * .4 : X(c.v), h = c.lab, fs = u * 1.02, w = txW(h, fs) + u * .9, i = x - w / 2 > row[0] + 5 ? 0 : 1; const px = clamp(x, b.x + w / 2, b.x + b.w - w / 2); row[i] = px + w / 2; const cc = c.ok == null ? ["#fff", C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k] : c.ok ? ["#dcfce7", "#16a34a", "#14532d"] : ["#ffe4e6", "#e11d48", "#9f1239"], yy = y + u * (3.1 + i * 1.75); E["c" + c.v + c.ok] = [rawS("lc" + c.v, `<path d="M${f1(lerp(x, px, .5))} ${f1(y + u * 1.78)}L${f1(px)} ${f1(yy - u * .7)}" stroke="${cc[1]}" stroke-width="2.4"/>`, { z:0 }), off ? rawS("lo" + c.v, "", { z:0 }) : dotS("lq" + c.v, [x, y], cc[1], u * .4, { z:4 }), pillS("lp" + c.v, px, yy, off ? `${h} →` : h, off ? fs * .96 : fs, cc[0], cc[1], cc[2])]; });
      return E; };
    mixK(sp, A === B ? {} : Q(A), Q(B), A === B ? 1 : t, op);
  }

  /* ---------------- someone's working, a line at a time, beside the triangle it is about: { m:"wk", L:[lines], bad: which line is wrong (null: not said yet), S: the sdS picture } ---------------- */
  function wkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, L = B.L, n = L.length, w1 = fs => Math.max(...L.map(h => txW(h, fs))) + fs * 3.6, fS = Math.min(u * 1.4, (b.w - u * 13.5) / w1(1)), side = fS > u * .92, wide = b.w, fs = side ? fS : clamp(wide / w1(1), u * .8, u * 1.4), pw = Math.min(w1(fs), wide), lh = fs * 2.05, ph = lh * n + fs * .9, b2 = side ? { x:b.x + pw + u * .8, y:b.y, w:b.w - pw - u * .8, h:b.h } : { x:b.x, y:b.y + ph + u * .6, w:b.w, h:b.h - ph - u * .6 }, px = side ? b.x : b.x + (b.w - pw) / 2, py = side ? b.y + Math.max(0, (b.h - ph) * .42) : b.y;
    let g = `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${f1(ph)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M${f1(px + fs * 1.9)} ${f1(py)}V${f1(py + ph)}" stroke="#fca5a5" stroke-width="1.8"/>`; for(let i = 0; i < n; i++) g += `<path d="M${f1(px + 2)} ${f1(py + lh * (i + 1) + fs * .3)}H${f1(px + pw - 2)}" stroke="#dbeafe" stroke-width="1.6"/>`;
    sp.push(rawS("wkP", g, { z:0, o:op })); L.forEach((h, i) => { const y = py + lh * (i + 1); sp.push(txS("wkn" + i, px + fs * .95, y - fs * .1, String(i + 1), { fs:fs * .86, c:"#64748b", cls:"ui", fix:true, own:true, z:2, o:op }), txS("wkl" + i, px + fs * 2.5, y - fs * .1, h, { fs, a:"start", c:COL.ink, fix:true, own:true, z:2, o:op })); });
    const E = S1 => { if(S1.bad == null) return {}; const y = py + lh * S1.bad; return { ["b" + S1.bad]:[rawS("wkb", `<rect x="${f1(px + 3)}" y="${f1(y + fs * .42)}" width="${f1(pw - 6)}" height="${f1(lh - fs * .24)}" rx="5" fill="#fecdd3" fill-opacity=".6" stroke="#e11d48" stroke-width="2"/>`, { z:1 })] }; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
    if(B.S && b2.h > u * 8.5 && b2.w > u * 8) sdS(sp, b2, A.S || B.S, B.S, t, o);
  }
