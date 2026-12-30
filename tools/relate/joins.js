  /* ================= relate/joins.js: shapes made of two shapes, and a walk round the edge (Stage 4 Length) =================
     After edge.js and disc.js. A shape is its edge, in order round it (LN and AC from disc.js), and what is inside.
       shapes     JN(z) → { E the edge · J the joins, which nobody walks along · F the two shapes, as corners to fill · C a piece that has been cut out }
                  z.k: sec a sector { r, a, o where it starts } · sem a semicircle { d } · qua a quarter circle { r } · win a rectangle with a semicircle on top { w, h } · bit the same semicircle cut out of it { w, h } · con a triangle with a semicircle on it { r, s } · qsq a square and a quarter circle { r }
                       trk two straights and two half circles { w a straight, d across } · rrc a rectangle with round corners { w, h, r } · two semicircles in a row { p:[diameters] } · dsg any two shapes { a, w, h, b, e, i which side, cut, fl turned over }
                  rec, tri (equal sides), sem and qua can be a or b of dsg; sdJ(z) its straight sides · okJ(z) does the cut-out fit?
       lengths    each part has v, its length as { n, k }: n + kπ · smV(E) all of them · nmV(v) a number · txV(v, u) "6π + 12 cm" · bxJ(Z) the room it needs
       walking    onE(E, s) → { p, h, i } a place s along the edge, the heading there, and which part it is · tmE(E) when each part is walked, and when it lands · antS an ant, seen from above
       the line   frJ(b, B, C, o) the picture above and the line below it (the picture can be bigger, up to 2.2 times: W.sl is the scale of the line. o.free: as big as it fits · o.l, o.r: room beside the line for a name and a total) · lnJ the parts laid end to end · flyJ a part on its way down
     Colours are roles, as in disc.js: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const kV = k => ({ n:0, k:r6(k) }), nV_ = n => ({ n:r6(n), k:0 }), adV = (a, b) => ({ n:r6(a.n + b.n), k:r6(a.k + b.k) }), nmV = v => v.n + v.k * Math.PI, smV = E => E.reduce((s, e) => adV(s, e.v), { n:0, k:0 });
  const pV = k => `${Math.abs(k - 1) < 1e-6 ? "" : vs(k)}π`, txV = (v, u) => `${v.k && v.n ? `${pV(v.k)} + ${vs(v.n)}` : v.k ? pV(v.k) : vs(v.n)}${u ? ` ${u}` : ""}`;
  const LNv = (p, q, n, v) => { const e = LN(p, q, n); e.v = nV_(v == null ? e.len : v); return e; }, ACv = (c, r, a0, a1, n) => { const e = AC(c, r, a0, a1, n); e.v = kV(r * Math.abs(a1 - a0) / 180); return e; };
  const TR3 = Math.sqrt(3) / 2;
  function JN(z){
    const k = z.k, C = [0, 0]; let E, J = [], F = null, X = null;
    if(k === "sec"){ const o = z.o || 0, r = z.r, A = onC(o, r), B = onC(o + z.a, r); E = [LNv(C, A, "radius", r), ACv(C, r, o, o + z.a), LNv(B, C, "radius", r)]; }
    else if(k === "sem"){ const r = z.d / 2; E = [LNv([-r, 0], [r, 0], "diameter", z.d), ACv(C, r, 0, 180)]; }
    else if(k === "qua"){ const r = z.r; E = [LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], C, "radius", r)]; }
    else if(k === "win"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, 180), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; F = [[[-r, -h], [r, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "bit"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, -180, "inner arc"), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; X = arcP(C, r, 180, 360); }
    else if(k === "con"){ const r = z.r, h = Math.sqrt(z.s * z.s - r * r); E = [LNv([0, -h], [r, 0], "straight", z.s), ACv(C, r, 0, 180), LNv([-r, 0], [0, -h], "straight", z.s)]; J = [LNv([-r, 0], [r, 0], "join", 2 * r)]; F = [[[0, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "qsq"){ const r = z.r; E = [LNv([-r, 0], C, "straight", r), LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], [-r, r], "straight", r), LNv([-r, r], [-r, 0], "straight", r)]; J = [LNv(C, [0, r], "join", r)]; F = [[[-r, 0], C, [0, r], [-r, r]], [C].concat(arcP(C, r, 0, 90))]; }
    else if(k === "trk"){ const w = z.w / 2, r = z.d / 2; E = [LNv([-w, -r], [w, -r], "straight", z.w), ACv([w, 0], r, -90, 90), LNv([w, r], [-w, r], "straight", z.w), ACv([-w, 0], r, 90, 270)]; J = [LNv([w, -r], [w, r], "join", z.d), LNv([-w, r], [-w, -r], "join", z.d)]; F = [[[-w, -r], [w, -r], [w, r], [-w, r]], arcP([w, 0], r, -90, 90), arcP([-w, 0], r, 90, 270)]; }
    else if(k === "rrc"){ const a = z.w / 2, b = z.h / 2, r = z.r, x = a - r, y = b - r; E = [LNv([-x, -b], [x, -b], "straight", 2 * x), ACv([x, -y], r, -90, 0), LNv([a, -y], [a, y], "straight", 2 * y), ACv([x, y], r, 0, 90), LNv([x, b], [-x, b], "straight", 2 * x), ACv([-x, y], r, 90, 180), LNv([-a, y], [-a, -y], "straight", 2 * y), ACv([-x, -y], r, 180, 270)]; }
    else if(k === "two"){ const D = z.p.reduce((s, v) => s + v, 0); let x = -D / 2; E = []; z.p.forEach(d => { E.push(ACv([x + d / 2, 0], d / 2, 180, 0, "arc")); x += d; }); }
    else return dsgJ(z);
    return { E, J, F:F || [outE(E)], C:X };
  }
  /* ---------------- any two shapes, joined along a whole side ---------------- */
  function bsJ(a, w, h){
    if(a === "rec") return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], [w, h], "straight", h), LNv([w, h], [0, h], "straight", w), LNv([0, h], [0, 0], "straight", h)];
    if(a === "tri"){ const T = [w / 2, w * TR3]; return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], T, "straight", w), LNv(T, [0, 0], "straight", w)]; }
    if(a === "sem") return [LNv([0, 0], [w, 0], "diameter", w), ACv([w / 2, 0], w / 2, 0, 180)];
    return [LNv([0, 0], [w, 0], "radius", w), ACv([0, 0], w, 0, 90), LNv([0, w], [0, 0], "radius", w)];
  }
  const sdJ = z => bsJ(z.a, z.w, z.h).map((e, i) => e.t === "l" ? i : -1).filter(i => i >= 0), okJ = z => !z.cut || z.a === "rec" && (z.b === "sem" || z.b === "qua") && (L => { const o = z.i % 2 ? z.w : z.h; return z.b === "sem" ? o > L / 2 + 1e-6 : o > L + 1e-6; })(z.i % 2 ? z.h : z.w);
  function dsgJ(z){
    const B = bsJ(z.a, z.w, z.h); if(!z.b || !B[z.i] || B[z.i].t !== "l") return { E:B, J:[], F:[outE(B)], C:null };
    const s = B[z.i], p = s.p, q = s.q, L = s.v.n, u = [(q[0] - p[0]) / s.len, (q[1] - p[1]) / s.len], g = z.cut ? -1 : 1, n = [u[1] * g, -u[0] * g], at = (a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b], hd = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DGR; let A;
    if(z.b === "sem"){ const c = at(L / 2, 0), a0 = hd(c, p); A = [ACv(c, L / 2, a0, a0 + 180 * g, z.cut ? "inner arc" : "arc")]; }
    else if(z.b === "qua"){ if(z.fl){ const a0 = hd(q, p); A = [ACv(q, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc"), LNv(at(L, L), q, "radius", L)]; } else { const a0 = hd(p, at(0, L)); A = [LNv(p, at(0, L), "radius", L), ACv(p, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc")]; } }
    else if(z.b === "rec") A = [LNv(p, at(0, z.e), "straight", z.e), LNv(at(0, z.e), at(L, z.e), "straight", L), LNv(at(L, z.e), q, "straight", z.e)];
    else { const T = at(L / 2, L * TR3); A = [LNv(p, T, "straight", L), LNv(T, q, "straight", L)]; }
    /* a quarter circle cut out of a corner takes a piece of the next side with it */
    if(z.cut && z.b === "qua"){ const m = B.length, k = z.fl ? (z.i + 1) % m : (z.i + m - 1) % m, c = z.fl ? q : p, t = z.fl ? at(L, L) : at(0, L), o = B[k], ad = outE(A), E = B.slice(); E[k] = z.fl ? LNv(t, o.q, "straight", o.v.n - L) : LNv(o.p, t, "straight", o.v.n - L); E[z.i] = A.find(e => e.t === "a"); return { E, J:[LNv(p, q, "join", L), LNv(c, t, "join", L)], F:[outE(E)], C:ad }; }
    const E = B.slice(0, z.i).concat(A, B.slice(z.i + 1)), ad = outE(A); return { E, J:[LNv(p, q, "join", L)], F:z.cut ? [outE(E)] : [outE(B), ad], C:z.cut ? ad : null };
  }
  const bxJ = (Z, m) => { const P = [].concat(...Z.F).concat(Z.E.length ? outE(Z.E) : []), X = P.map(p => p[0]), Y = P.map(p => p[1]), g = m || 0; return { x0:Math.min(...X) - g, x1:Math.max(...X) + g, y0:Math.min(...Y) - g, y1:Math.max(...Y) + g }; };

  /* ---------------- walking ---------------- */
  function onE(E, s){ let i = 0; while(i < E.length - 1 && s > E[i].len + 1e-9){ s -= E[i].len; i++; } const e = E[i], t = clamp(s / e.len, 0, 1); if(e.t === "l") return { p:lerp2(e.p, e.q, t), h:Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]) / DGR, i, t }; const a = e.a0 + (e.a1 - e.a0) * t; return { p:onC(a, e.r, e.c), h:a + (e.a1 > e.a0 ? 90 : -90), i, t }; }
  /* the walk takes most of the time, and each part goes down to the line as soon as it has been walked. t 0–1 → s how far the ant has gone, fl(i) how far down part i is */
  const tmE = E => { const T = E.reduce((a, e) => a + e.len, 0), W = .84, B = []; let c = 0; E.forEach(e => { c += e.len; B.push(c / T * W); }); return { T, s:t => Math.min(1, t / W) * T, fl:(i, t) => seg(t, B[i], B[i] + 1 - W) }; };
  /* an ant from above, w long, facing heading h. st: where its legs are (0–1, over and over) */
  function antS(sp, key, p, h, w, st, o){
    const a = Math.sin(st * Math.PI * 2) * .12, L = (x, d, s) => `M${f1(x * w)} 0L${f1((x + d + a * s) * w)} ${f1(-.2 * w)}L${f1((x + d * 1.5 + a * s) * w)} ${f1(-.32 * w)}M${f1(x * w)} 0L${f1((x + d - a * s) * w)} ${f1(.2 * w)}L${f1((x + d * 1.5 - a * s) * w)} ${f1(.32 * w)}`, c = "#7f1d1d";
    sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})"><path d="${L(.1, .1, 1)}${L(0, 0, -1)}${L(-.08, -.12, 1)}M${f1(.36 * w)} ${f1(-.05 * w)}L${f1(.52 * w)} ${f1(-.16 * w)}M${f1(.36 * w)} ${f1(.05 * w)}L${f1(.52 * w)} ${f1(.16 * w)}" stroke="${c}" stroke-width="${f1(Math.max(1.2, w * .045))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${f1(-.29 * w)}" rx="${f1(.21 * w)}" ry="${f1(.15 * w)}" fill="${c}"/><ellipse rx="${f1(.12 * w)}" ry="${f1(.09 * w)}" fill="${c}"/><circle cx="${f1(.27 * w)}" r="${f1(.12 * w)}" fill="${c}"/><circle cx="${f1(.31 * w)}" cy="${f1(-.05 * w)}" r="${f1(.025 * w)}" fill="#fff"/><circle cx="${f1(.31 * w)}" cy="${f1(.05 * w)}" r="${f1(.025 * w)}" fill="#fff"/></g>`, { z:6, o:o == null ? 1 : o }));
  }

  /* ---------------- the edge, laid out as one line ---------------- */
  function frJ(b, B, C, o){
    o = o || {}; const u = G.u, lh = u * (o.lh == null ? 5.6 : o.lh), tp = u * (o.tp == null ? 1.5 : o.tp), sw = u * (o.sw == null ? 6 : o.sw), L_ = u * (o.l || 0), R_ = u * (o.r || 0), sl = (b.w - (o.l || o.r ? L_ + R_ : u * (o.pw == null ? 3 : o.pw))) / C, sp = Math.min((b.h - lh - tp) / (B.y1 - B.y0), (b.w - sw) / (B.x1 - B.x0)), s = o.free ? sp : Math.min(sp, sl * 2.2), l = Math.min(sl, s);
    const F = frM(s, b.x + b.w / 2 - (B.x0 + B.x1) / 2 * s, b.y + tp + (b.h - lh - tp) / 2 + (B.y0 + B.y1) / 2 * s), x0 = b.x + L_ + (b.w - L_ - R_ - C * l) / 2; return { F, s, sl:l, x0, y:b.y + b.h - u * (o.yb == null ? 2.4 : o.yb), X:v => x0 + v * l };
  }
  function flyJ(W, e, x, y, t, F0){
    const F = F0 || W.F, M = F.P, m = (e.a0 + e.a1) / 2, up = e.t === "a" && e.a1 < e.a0 ? -1 : 1, sc = lerp(F.s, W.sl, t), L = e.len * sc; let c, h, k;
    if(e.t === "l"){ const p = M(e.p), q = M(e.q); c = lerp2(p, q, .5); h = Math.atan2(q[1] - p[1], q[0] - p[0]); k = 0; } else { c = M(onC(m, e.r, e.c)); h = Math.atan2(-Math.cos(m * DGR) * up, -Math.sin(m * DGR) * up); k = -up / (e.r * sc); }
    while(h > Math.PI / 2 + 1e-9){ h -= Math.PI; k = -k; } while(h < -Math.PI / 2 - 1e-9){ h += Math.PI; k = -k; }
    const q = lerp2(c, [x + e.len * W.sl / 2, y], t), g = h * (1 - t), kk = k * (1 - t), n = e.t === "l" || t >= 1 ? 1 : 40, P = []; for(let i = 0; i <= n; i++){ const s = (i / n - .5) * L; P.push(Math.abs(kk * L) < 1e-4 ? [q[0] + Math.cos(g) * s, q[1] + Math.sin(g) * s] : [q[0] + (Math.sin(g + kk * s) - Math.sin(g)) / kk, q[1] - (Math.cos(g + kk * s) - Math.cos(g)) / kk]); } return P;
  }
  const clE = e => e.t === "a" ? ARC : /^(radius|diameter)/.test(e.n) ? RADC : CHC, ctE = e => e.t === "a" ? ARCT : /^(radius|diameter)/.test(e.n) ? RADT : CHT;
  /* parts end to end. o = { key, y, x0 where they start (a length), t(i) 0–1 how far down part i is, F the picture they come from, lab(e, i) → words under it, lo how much of the words, tot words for all of it, to how much of that, max the longest it can be (a mark), op } */
  function lnJ(sp, b, W, E, o){
    const u = G.u, K = o.key || "l", y = o.y == null ? W.y : o.y, w = Math.max(9, u * .62), op = o.op == null ? 1 : o.op; let x = o.x0 || 0; const T = []; if(op <= .01) return x;
    E.forEach((e, i) => { const t = o.t ? o.t(i) : 1, a = W.X(x), z = W.X(x + e.len); if(t > 0 && t < 1) sp.push(plS(K + "f" + i, flyJ(W, e, a, y, ease(t), o.F), clE(e), { sw:elw() * 1.3, z:5, o:op })); if(t >= 1) sp.push(rawS(K + "r" + i, `<rect x="${f1(a + (i || o.x0 ? .8 : 0))}" y="${f1(y - w / 2)}" width="${f1(Math.max(1, z - a - .8))}" height="${f1(w)}" fill="${clE(e)}"/>`, { z:2, o:op })); const l = o.lab ? o.lab(e, i) : null; if(l) T.push([(a + z) / 2, l, ctE(e), op * (t >= 1 ? 1 : 0) * (o.lo == null ? 1 : o.lo), o.ui ? "ui" : "mt"]); x += e.len; });
    if(T.length) sprS(sp, K + "t", b, y + w / 2 + u * 1.3, T, u * (o.fs || 1.04));
    if(o.tot && o.to > .01){ const a = W.X(o.x0 || 0), z = W.X(x), h = y - w / 2 - u * .75; sp.push(rawS(K + "b", `<path d="M${f1(a)} ${f1(h + u * .4)}V${f1(h)}H${f1(z)}V${f1(h + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2.2"/>`, { z:2, o:op * o.to })); const t = o.tot, fs = u * 1.14, tw = txW(t, fs) / 2; sp.push(txS(K + "T", clamp((a + z) / 2, b.x + tw, Math.max(b.x + tw, b.x + b.w - tw)), h - u * .38, t, { fs, cls:"mt", c:t === "?" ? COL.unk : COL.ink, fix:true, own:true, o:op * o.to })); }
    return x;
  }
  /* words along a line that push each other apart instead of landing on top of each other. L = [[x, words, colour, how much, class], …] */
  function sprS(sp, key, b, y, L, fs, gap){
    const A = L.map((z, i) => ({ i, x:z[0], w:txW(z[1], fs, z[4] || "mt") })).filter(z => L[z.i][3] == null || L[z.i][3] > .01).sort((p, q) => p.x - q.x), g = gap || fs * .5; let f = 1; const tot = A.reduce((s, z) => s + z.w + g, -g); if(tot > b.w) f = b.w / tot; A.forEach(z => { z.w *= f; z.p = clamp(z.x, b.x + z.w / 2, b.x + b.w - z.w / 2); });
    for(let n = 0; n < 40; n++){ let mv = 0; for(let i = 1; i < A.length; i++){ const d = A[i - 1].p + A[i - 1].w / 2 + g * f + A[i].w / 2 - A[i].p; if(d > .2){ A[i - 1].p -= d / 2; A[i].p += d / 2; mv = 1; } } A.forEach(z => { z.p = clamp(z.p, b.x + z.w / 2, b.x + b.w - z.w / 2); }); if(!mv) break; }
    A.forEach(z => { const q = L[z.i]; if(q[3] != null && q[3] <= .01) return; sp.push(txS(key + z.i, z.p, y, q[1], { cls:q[4] || "mt", fs:fs * f, c:q[1] === "?" ? COL.unk : q[2] || COL.line, o:q[3] == null ? 1 : q[3], fix:true, own:true })); });
  }
