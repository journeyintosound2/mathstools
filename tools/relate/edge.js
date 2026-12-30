  /* ================= relate/edge.js: every perimeter is one line, bent (Stage 4 Length) =================
     After parts.js. A shape is Z = { P:[points, anticlockwise, y up], L:[side lengths], c:[class of each side] }: sides of the same class are equal,
     and get the same marks and the same colour. Side 0 lies on the ground from (0, 0).
       shapes     SHP(kind, lengths, turn) sq rect rhom para kite itri etri itrap trap reg5 reg6 reg8 · SHN its name, SHC which sides are equal, needZ how few lengths fix the perimeter
       rolling    rollZ(Z, t) the shape after t sides have come down (t = n is one full turn), exactly as a wheel rolls: each side keeps its length and is left behind on the ground · rollB the room that takes
       cards      a W by H card with bits cut out: cutZ({ W, H, C:[…] }) → sides with where each one goes when it is pushed out (to), or that it can’t be (left:true)
                  C: { t:"c", at:0…3, u:[…], v:[…] } a corner (0 bottom right, then anticlockwise) cut in steps · { t:"n", at:0…3 side, p, w, d } a notch · { t:"s", at, u, v } a straight snip
       frames     frE(box, bounds, o) fits a picture and keeps it to scale · mixE glides between two (a camera, so nothing changes length on its own)
       drawing    fillE, sideE (a side, its marks, its number outside), linE (pieces on the edge line), brkE a bracket under it (lo: its words never start to the left of this), ropeE a string, flyE a side on its way from the shape to the line
       squares    cells as "x,y": edgesC the sides of the edge, openC how many of a square’s sides are open, perC, okC can it be taken and leave one piece
     Colours: classes amber, blue, teal, pink. Purple is kept for curved edges (later phases). */
  const EL = ["#d97706", "#2563eb", "#0d9488", "#db2777"], ET = ["#b45309", "#1d4ed8", "#0f766e", "#be185d"], EH = "#d97706", EV = "#2563eb", ELF = "#db2777", ROPE = "#92400e", CARD = "#fff7ed";
  const hyp = (a, b) => Math.sqrt(Math.max(0, a * a - b * b)), rad = d => d * Math.PI / 180, addP = (p, q, k) => [p[0] + q[0] * (k == null ? 1 : k), p[1] + q[1] * (k == null ? 1 : k)];
  const SHN = { sq:"square", rect:"rectangle", rhom:"rhombus", para:"parallelogram", kite:"kite", itri:"isosceles triangle", etri:"equilateral triangle", itrap:"isosceles trapezium", trap:"trapezium", reg5:"regular pentagon", reg6:"regular hexagon", reg8:"regular octagon" };
  const SHC = { sq:[0, 0, 0, 0], rhom:[0, 0, 0, 0], rect:[0, 1, 0, 1], para:[0, 1, 0, 1], kite:[0, 1, 1, 0], itri:[0, 1, 1], etri:[0, 0, 0], itrap:[0, 1, 2, 1], trap:[0, 1, 2, 3], reg5:Array(5).fill(0), reg6:Array(6).fill(0), reg8:Array(8).fill(0) };
  const anN = n => /^(isos|equi|oct)/.test(n) ? `an ${n}` : `a ${n}`;
  /* A = one length for each class. ang: the angle at the bottom left corner, where a shape has a choice */
  function SHP(k, A, ang){
    const [a, b, c, d] = A, cl = SHC[k], th = rad(ang || 65); let P;
    if(k === "sq") P = [[0, 0], [a, 0], [a, a], [0, a]]; else if(k === "rect") P = [[0, 0], [a, 0], [a, b], [0, b]];
    else if(k === "rhom" || k === "para"){ const s = k === "rhom" ? a : b, w = [s * Math.cos(th), s * Math.sin(th)]; P = [[0, 0], [a, 0], [a + w[0], w[1]], w]; }
    else if(k === "kite"){ const al = rad(ang || 96), D = [a * Math.cos(al), a * Math.sin(al)], M = [(a + D[0]) / 2, D[1] / 2], m = Math.hypot(...M), g = hyp(b, a * Math.sin(al / 2)); P = [[0, 0], [a, 0], [M[0] + M[0] / m * g, M[1] + M[1] / m * g], D]; }
    else if(k === "itri") P = [[0, 0], [a, 0], [a / 2, hyp(b, a / 2)]];
    else if(k === "itrap"){ const x = (a - c) / 2, h = hyp(b, x); P = [[0, 0], [a, 0], [a - x, h], [x, h]]; }
    else if(k === "trap"){ const p = a - c, x = (d * d - b * b + p * p) / (2 * p), h = hyp(d, x); P = [[0, 0], [a, 0], [x + c, h], [x, h]]; }
    else { const n = cl.length, e = 2 * Math.PI / n; P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(addP(P[i], [Math.cos(e * i), Math.sin(e * i)], a)); }
    return { k, P, c:cl, L:cl.map(i => A[i]), A:A.slice() };
  }
  /* can those lengths be drawn, and does the shape look like what it is called? */
  function goodS(k, A){ const [a, b, c, d] = A; if(A.some(v => !(v > 0))) return false; if(k === "rect" || k === "para") return a !== b; if(k === "kite") return b !== a && b > a * .78; if(k === "itri") return a !== b && b > a * .56; if(k === "itrap") return a > c && hyp(b, (a - c) / 2) > b * .55 && b !== a && b !== c; if(k === "trap"){ const p = a - c; if(p <= 0 || b + d <= p || Math.abs(b - d) >= p) return false; const x = (d * d - b * b + p * p) / (2 * p); return x >= -1e-9 && x <= p + 1e-9 && hyp(d, x) > 1.6 && new Set(A).size === 4; } return true; }
  const perZ = Z => r6(Z.L.reduce((a, b) => a + b, 0)), needZ = k => new Set(SHC[k]).size;
  /* ---- rolling ---- */
  const rotP = (p, o, a) => { const x = p[0] - o[0], y = p[1] - o[1], c = Math.cos(a), s = Math.sin(a); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
  const headA = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  function rollZ(Z, t){
    const n = Z.P.length, i = Math.min(n, Math.floor(t + 1e-9)), f = clamp(t - i, 0, 1), j = i % n, at = v => Z.P[(v + n) % n]; let S0 = 0; for(let m = 0; m < i; m++) S0 += Z.L[m % n];
    const h = headA(at(j), at(j + 1)), A = at(j); let P = Z.P.map(p => { const q = rotP(p, A, -h); return [q[0] - A[0] + S0, q[1] - A[1]]; });
    if(f > 0){ const o = [S0 + Z.L[j], 0]; let ex = headA(at(j + 1), at(j + 2)) - h; while(ex <= 0) ex += 2 * Math.PI; while(ex > 2 * Math.PI) ex -= 2 * Math.PI; P = P.map(p => rotP(p, o, -ex * f)); }
    return P;
  }
  const ROB = new Map();
  function rollB(Z){ const key = JSON.stringify(Z.P); let r = ROB.get(key); if(r) return r; r = { x0:0, x1:perZ(Z), y0:0, y1:0 }; const n = Z.P.length; for(let i = 0; i <= n * 6; i++) rollZ(Z, i / 6).forEach(p => { r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.y1 = Math.max(r.y1, p[1]); }); if(ROB.size > 60) ROB.clear(); ROB.set(key, r); return r; }
  const bndP = P => ({ x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) });

  /* ---- a card with bits cut out ---- */
  const DV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function cutZ(q){
    const { W, H } = q, C = q.C || [], S_ = [], V0 = [[0, 0], [W, 0], [W, H], [0, H]], len = [W, H, W, H], sum = A => A.reduce((a, b) => a + b, 0);
    const cor = at => C.findIndex(c => (c.t === "c" || c.t === "s") && c.at === at), use = at => { const i = cor(at); if(i < 0) return [0, 0]; const c = C[i]; return c.t === "s" ? [c.u, c.v] : [sum(c.u), sum(c.v)]; };   // [along the side coming in, along the side going out]
    for(let s = 0; s < 4; s++){
      const d = DV[s], n = DV[(s + 1) % 4], a = use((s + 3) % 4)[1], z = use(s)[0], from = addP(V0[s], d, a), o = s % 2 ? "v" : "h"; let p = from, x = a;
      const put = (dir, l, e) => { if(l <= 1e-9) return; const q2 = addP(p, dir, l); S_.push(Object.assign({ p, q:q2, len:r6(l) }, e)); p = q2; };
      C.map((c, i) => [c, i]).filter(([c]) => c.t === "n" && c.at === s).sort((u, v) => u[0].p - v[0].p).forEach(([c, i]) => { put(d, c.p - x, { o, on:true, s }); put(n, c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); const f = p; put(d, c.w, { o, cut:i, to:[addP(f, n, -c.d), addP(addP(f, d, c.w), n, -c.d)], s }); put([-n[0], -n[1]], c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); x = c.p + c.w; });
      put(d, len[s] - z - x, { o, on:true, s }); const i = cor(s); if(i < 0) continue; const c = C[i], K = V0[(s + 1) % 4];
      if(c.t === "s"){ const q2 = addP(K, n, c.v); S_.push({ p, q:q2, len:r6(Math.hypot(c.u, c.v)), o:"s", cut:i, gone:[c.u, c.v] }); p = q2; }
      else { let dn = 0, dd = 0; const tu = sum(c.u); c.u.forEach((u, j) => { const f = p; put(n, c.v[j], { o:o === "h" ? "v" : "h", cut:i, to:[addP(f, d, tu - dd), addP(addP(f, n, c.v[j]), d, tu - dd)], s:(s + 1) % 4 }); dn += c.v[j]; const g = p; put(d, u, { o, cut:i, to:[addP(g, n, -dn), addP(addP(g, d, u), n, -dn)], s }); dd += u; }); }
    }
    return { W, H, S:S_, P:S_.map(z => z.p), per:r6(S_.reduce((a, z) => a + z.len, 0)), box:2 * (W + H), ext:r6(2 * sum(C.filter(c => c.t === "n").map(c => c.d))), area:areaP(S_.map(z => z.p)) };
  }
  const areaP = P => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return r6(Math.abs(a) / 2); };
  /* the bits that come out, as outlines */
  function bitsZ(q){ const V0 = [[0, 0], [q.W, 0], [q.W, q.H], [0, q.H]]; return (q.C || []).map(c => { const d = DV[c.at], n = DV[(c.at + 1) % 4], K = V0[(c.at + 1) % 4]; if(c.t === "n"){ const a = addP(V0[c.at], d, c.p), b = addP(a, d, c.w); return [a, b, addP(b, n, c.d), addP(a, n, c.d)]; } if(c.t === "s") return [addP(K, d, -c.u), K, addP(K, n, c.v)]; const tu = c.u.reduce((a, b) => a + b, 0); let p = addP(K, d, -tu); const O_ = [p]; c.u.forEach((u, j) => { p = addP(p, n, c.v[j]); O_.push(p); p = addP(p, d, u); O_.push(p); }); O_.push(K); return O_; }); }

  /* ---- frames ---- */
  const frM = (s, ox, oy) => ({ s, ox, oy, X:x => ox + s * x, Y:y => oy - s * y, P:p => [ox + s * p[0], oy - s * p[1]], ix:x => (x - ox) / s, iy:y => (oy - y) / s });
  /* o = { l, r, t, b room kept for words, max the biggest one unit can be, foot:true stand it at the bottom } */
  function frE(b, B, o){ o = o || {}; const l = o.l || 0, r = o.r || 0, t = o.t || 0, z = o.b || 0, w = Math.max(20, b.w - l - r), h = Math.max(20, b.h - t - z), bw = B.x1 - B.x0 || 1, bh = B.y1 - B.y0 || 1, s = Math.min(w / bw, h / bh, o.max || 1e9), sy = h - bh * s; return frM(s, b.x + l + (w - bw * s) / 2 - B.x0 * s, b.y + t + h - (o.foot ? Math.min(sy, sy * (o.foot === true ? 0 : o.foot)) : sy / 2) + B.y0 * s); }
  const mixE = (A, B, t) => t <= 0 ? A : t >= 1 ? B : frM(lerp(A.s, B.s, t), lerp(A.ox, B.ox, t), lerp(A.oy, B.oy, t));

  /* ---- drawing ---- */
  const fillE = (sp, key, F, P, o) => { o = o || {}; const Q = P.map(F.P); sp.push(pgS(key, Q, { fill:o.f || CARD, c:o.c || "none", sw:o.sw || 1.5, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z || 0 })); };
  const elw = () => Math.max(3.4, G.u * .27);
  const ticksS = (p, q, n, c, w) => { if(!n) return ""; const d = unit2(p, q), m = lerp2(p, q, .5), g = G.u * .34, l = G.u * .46; let h = ""; for(let i = 0; i < n; i++){ const k = (i - (n - 1) / 2) * g, x = m[0] + d[0] * k, y = m[1] + d[1] * k; h += `M${f1(x - d[1] * l)} ${f1(y + d[0] * l)}L${f1(x + d[1] * l)} ${f1(y - d[0] * l)}`; } return `<path d="${h}" stroke="${c || COL.ink}" stroke-width="${f1(w || Math.max(2, G.u * .13))}" stroke-linecap="round" fill="none"/>`; };
  /* a side: p, q on the screen. o = { c, n ticks, h its number, hc colour of the number, side 1 or −1 (which side its number goes), o, sw, dash, ro how much of the number shows, gap further off the line (a dot to drag sits on it) } */
  function sideE(sp, key, p, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01) return; const sw = o.sw || elw(); sp.push(Object.assign(lnS(key, p, q, o.c, { sw, dash:o.dash, o:op, z:o.z == null ? 2 : o.z }))); if(o.n) sp.push(rawS(key + "k", ticksS(p, q, o.n), { z:3, o:op * (o.no == null ? 1 : o.no) }));
    if(o.h && (o.ro == null || o.ro > .02)){ const d = unit2(p, q), s = o.side || 1, nx = d[1] * s, ny = -d[0] * s, fs = o.fs || u * 1.12, w = txW(o.h, fs) / 2, g = sw / 2 + u * (o.n ? .62 : .34) + (o.gap || 0), off = Math.abs(nx) * w + Math.abs(ny) * fs * .42 + g, at = (t, k) => { const m = lerp2(p, q, t), z = k * off; return { x:m[0] + nx * z, y:m[1] + ny * z + fs * .35 }; }, A = [at(.5, 1), at(.36, 1), at(.64, 1)]; if(o.in !== false) A.push(at(.5, -1), at(.35, -1), at(.65, -1)); A.forEach((a, i) => { a.pen = i > 2 ? 6 : i ? 1 : 0; });
      sp.push(txS(key + "t", A[0].x, A[0].y, o.h, { fs, c:o.hc || o.c, alts:A.slice(1), pri:o.pri || 6, o:op * (o.ro == null ? 1 : o.ro), z:4, own:!!o.own, fix:!!o.fix })); }
  }
  /* pieces laid on the line. T = [{ x, l, c, h, n, o }] in units from 0; y the height of the line on the screen */
  function linE(sp, key, F, y, T, o){
    o = o || {}; const u = G.u, sw = o.sw || Math.max(7, u * .5), fs = o.fs || u; T.forEach((z, i) => { const op = z.o == null ? 1 : z.o; if(op <= .01) return; const x0 = F.X(z.x), x1 = F.X(z.x + z.l), yy = y - (z.up || 0); sp.push(rawS(key + i, `<rect x="${f1(x0)}" y="${f1(yy - sw / 2)}" width="${f1(Math.max(1, x1 - x0))}" height="${f1(sw)}" fill="${z.c}" stroke="#fff" stroke-width="1.6"/>` + (z.n ? ticksS([x0, yy], [x1, yy], z.n, "#fff", Math.max(1.8, u * .11)).replace(/<path/, `<path transform="translate(0 0)"`) : ""), { z:2, o:op, lines:[{ x1:x0, y1:yy, x2:x1, y2:yy }] }));
      if(z.h){ const w = txW(z.h, fs), f = Math.min(1, (x1 - x0 + fs * .5) / Math.max(1, w)); if(f > .62) sp.push(txS(key + "t" + i, (x0 + x1) / 2, yy + sw / 2 + fs * (.95 + (z.dn || 0)), z.h, { fs:fs * Math.min(1, f), c:z.hc || z.c, fix:true, own:true, o:op * (z.ho == null ? 1 : z.ho), z:4 })); } });
  }
  const brkE = (sp, key, F, y, a, b, h, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, x0 = F.X(a) + 2, x1 = F.X(b) - 2, d = o.up ? -1 : 1, g = u * .42 * d, m = (x0 + x1) / 2; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}V${f1(y + g)}H${f1(x1)}V${f1(y)}M${f1(m)} ${f1(y + g)}V${f1(y + g * 1.9)}" stroke="${o.c || COL.muted}" stroke-width="2" fill="none"/>`, { z:2, o:op })); if(h) sp.push(txS(key + "t", o.lo == null ? m : Math.max(m, o.lo + txW(h, o.fs || u * 1.05) / 2), o.up ? y + g * 1.9 - u * .3 : y + g * 1.9 + u * 1.02, h, { fs:o.fs || u * 1.05, c:o.c || COL.ink, fix:true, own:true, o:op, z:4 })); };
  /* a string round a shape, or straight: dashes that look twisted */
  const ropeE = (sp, key, Q, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const w = Math.max(3, G.u * .24), d = Q.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + (o.shut ? "Z" : ""); sp.push(rawS(key, `<path d="${d}" stroke="${ROPE}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#fcd9a8" stroke-width="${f1(w * .42)}" stroke-dasharray="${f1(w * 1.1)} ${f1(w * 1.3)}" fill="none" stroke-linejoin="round"/>`, { z:o.z == null ? 1 : o.z, o:op, lines:Q.map((p, i) => i || o.shut ? { x1:Q[(i || Q.length) - 1][0], y1:Q[(i || Q.length) - 1][1], x2:p[0], y2:p[1] } : null).filter(Boolean) })); };
  /* side i of a shape on its way to its place on the line: it slides and turns, and keeps its length. Screen points in, screen points out */
  function flyE(p, q, x, y, t){ if(t <= 0) return [p, q]; const L = dist(p, q), a = Math.atan2(q[1] - p[1], q[0] - p[0]), m = lerp2(p, q, .5), e = [x + L / 2, y], c = lerp2(m, e, t); let b = a; while(b > Math.PI / 2 + 1e-9) b -= Math.PI; while(b < -Math.PI / 2 - 1e-9) b += Math.PI; const g = b * (1 - t), f = [Math.cos(g) * L / 2, Math.sin(g) * L / 2]; return [[c[0] - f[0], c[1] - f[1]], [c[0] + f[0], c[1] + f[1]]]; }

  /* ---- unit squares ---- */
  const cK = (x, y) => x + "," + y, cXY = k => k.split(",").map(Number), N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], nbC = (T, k) => { const [x, y] = cXY(k); return N4.filter(d => T.has(cK(x + d[0], y + d[1]))).length; }, openC = (T, k) => 4 - nbC(T, k), perC = T => [...T].reduce((a, k) => a + openC(T, k), 0);
  const oneC = T => { const A = [...T]; if(!A.length) return true; const S0 = new Set([A[0]]), Q = [A[0]]; while(Q.length){ const [x, y] = cXY(Q.pop()); N4.forEach(d => { const k = cK(x + d[0], y + d[1]); if(T.has(k) && !S0.has(k)){ S0.add(k); Q.push(k); } }); } return S0.size === T.size; };
  const lessC = (T, k) => { const U = new Set(T); U.delete(k); return U; }, okC = (T, k) => T.has(k) && T.size > 1 && openC(T, k) > 0 && oneC(lessC(T, k));
  /* the four sides of a square, each as [p, q], anticlockwise from the bottom; and which are part of the edge */
  const sidesC = k => { const [x, y] = cXY(k); return [[[x, y], [x + 1, y], [0, -1]], [[x + 1, y], [x + 1, y + 1], [1, 0]], [[x + 1, y + 1], [x, y + 1], [0, 1]], [[x, y + 1], [x, y], [-1, 0]]]; }, edgesC = T => { const O_ = []; T.forEach(k => { const [x, y] = cXY(k); sidesC(k).forEach(s => { if(!T.has(cK(x + s[2][0], y + s[2][1]))) O_.push([s[0], s[1], k]); }); }); return O_; };
