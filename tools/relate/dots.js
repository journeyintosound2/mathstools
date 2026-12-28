  /* ================= relate/dots.js: squares on a grid and on dots (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js and sqline.js. A length is written on an edge, in cm. An area is written inside a shape, in cm². Everything is true to scale unless it says so.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       grS  { m:"gr", wd, rs, s, cell, sb, al, rows, rt, gh, blk, dc, hd }   an upright square with a side of s. wd: the longest side there has to be room for · rs room beside it, in cm
              cell the 1 cm squares are drawn · sb its side, as words (on two edges) · al its area, as words · rows how many rows have been counted · hd the corner can be dragged (G.cg is then the square under the hand)
              rt:{ w, h, al, sb, sl } a shape beside it · gh:[{ s, lab, at:"r" in the corner | "t" above | "i" inside }] dashed squares · blk:{ d, k, n } k by k smaller squares with a side of d, n of them picked out · dc:{ w, f, L:[main, side strip, top strip, corner] } its four parts when the side is w + f
       gnS  { m:"gn", n, d, L:[square, strip, strip, corner], tot }   one more on each side (d 1), or one less (d −1); not to scale, and it says so
       twS  { m:"tw", s, p, al, sl }   two equal squares: p 0 as they are, 1 cut along a diagonal, 2 the four pieces make one square
       dtS  { m:"dt", nx, ny, ox, oy, a, b, … }   a square on dots 1 cm apart: its side goes a across and b up from the dot (ox, oy)
              gl grid lines · ru how far across and up, ri the same on a triangle that has swung in · al its area · sl its side · sq false: only its side · bx the upright square around it, bs the side of that, ba its area · tr the four corner triangles, tl the area of each · out they are taken away
              rc the rectangle one of them is half of · sw 0 → 1 they swing in, half a turn about the middle of each side · md the area of the square left in the middle · hd its corner can be dragged (G.dg) · ch:{ lo, hi, got:{ area:[a, b] }, on, no } the areas made so far */
  const cmL = v => `${nS(v)} cm`, cmA = v => `${nS(v)} cm²`, LNC = { a:COL.start, b:COL.step }, TRC = { f:"#ffe4e6", s:"#e11d48", k:"#9f1239" }, TGC = { f:"#fef3c7", s:"#d97706", k:"#92400e" };
  const pathP = (P, f, c, sw, d) => `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${f}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const halfT = (p, c, t) => { const r = t * Math.PI, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; }, midP = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  /* an area, as large as its shape has room for; null when there is no room */
  function areaS(key, x, y, h, w, ht, o){ o = o || {}; const u = G.u, fs = Math.min(o.mx || u * 1.45, w / (txW(h, 1) + .55), ht / 1.35); return fs < Math.max(9.5, u * (o.mn || .66)) ? null : o.bare ? txS(key, x, y + fs * .34, h, Object.assign({ fs, c:SQC.k, fix:true, own:true, z:4 }, o)) : pillS(key, x, y + fs * .32, h, fs, "#fff", o.bc || SQC.s, o.c || SQC.k, Object.assign({}, o)); }
  /* the words that change between two states: the old ones go, then the new ones come */
  const swapW = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .35), "~"); if(b) f(b, seg(t, .55, 1), ""); };

  /* ---------------- an upright square on a grid ---------------- */
  function grF(b, M){
    const u = G.u, mL = txW(M.wl || "10 cm", u * 1.15) + u * 1.1, gp = M.rs ? u * 2.6 : 0, mB = u * (M.bb || 2.2), mT = u * (M.tp || 1.1), H = M.wd, fU = m => Math.max(.5, Math.min((b.w - mL - m - gp) / (M.wd + (M.rs || 0)), (b.h - mB - mT) / H, u * 7)), mR = M.rs ? Math.max(u * .8, u * 2.7 - M.rs * fU(u * .8) / 2) : u * 1.8;
    const U = fU(mR), w = U * (M.wd + (M.rs || 0)) + gp, x0 = b.x + mL + Math.max(0, b.w - mL - mR - w) / 2, y = b.y + b.h - mB - Math.max(0, b.h - mB - mT - H * U) / 2;
    return { U, gp, x0, y, rx:x0 + M.wd * U + gp, X:v => x0 + v * U, Y:v => y - v * U, V:p => Math.max((p[0] - x0) / U, (y - p[1]) / U) };
  }
  function cellP(x0, y0, w, h, U){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x0 + i * U)} ${f1(y0)}V${f1(y0 - h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x0)} ${f1(y0 - i * U)}H${f1(x0 + w * U)}`; return g; }
  function grE(F, M){
    const u = G.u, E = {}, U = F.U, s = M.s, X = F.X, Y = F.Y;
    if(M.gh) M.gh.forEach((g, i) => { const c = g.c || COL.line, q = g.s * U, L = [rawS("ghr" + i, boxR(F.x0, Y(g.s), q, q, "none", c, 2.2, "7 5"), { z:2 })], fs = Math.min(u, Math.max(9.6, U * .62)); if(g.lab && (g.at === "t" || g.at === "i" || U > 12)){ const at = g.at || "r"; L.push(at === "t" ? txS("ghl" + i, X(g.s), Y(g.s) - u * .42, g.lab, { fs:u, a:"end", c, fix:true, own:true }) : at === "i" ? txS("ghl" + i, X(0) + u * .5, Y(g.s) + u * 1.2, g.lab, { fs:u, a:"start", c, fix:true, own:true }) : txS("ghl" + i, X(g.s) - U * .5, Y(g.s - .5) + fs * .35, g.lab, { fs, c, fix:true, own:true })); } E["gh" + g.s] = L; });
    if(M.rt){ const r = M.rt, w = r.w * U, h = r.h * U, x = M.s == null ? F.rx : X(M.s) + F.gp, fs = Math.min(u * 1.1, 28); E.rt = [rawS("rtB", boxR(x, F.y - h, w, h, TGC.f, TGC.s, 2.6) + (M.cell && U > 6 ? `<path d="${cellP(x, F.y, r.w, r.h, U)}" stroke="${TGC.s}" stroke-opacity=".4" stroke-width="1.2" fill="none"/>` : ""), { z:1 })];
      if(r.al){ const p = areaS("rtA", x + w / 2, F.y - h / 2, r.al, w, h, { bc:TGC.s, c:TGC.k, mx:u * 1.2 }) || pillS("rtA", x + w / 2, F.y - h - u * .75, r.al, u * 1.05, "#fff", TGC.s, TGC.k); E.rt.push(p); }
      if(r.sb) E.rt.push(txS("rtS", x + w / 2, F.y + u * 1.45, r.sb, { fs, c:COL.ink, fix:true, own:true })); if(r.sl) E.rt.push(txS("rtL", x - u * .45, F.y - h / 2 + fs * .35, r.sl, { fs, a:"end", c:COL.ink, fix:true, own:true })); }
    if(M.blk){ const { d, k, n } = M.blk, D = d * U; let g = ""; for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) g += boxR(X(i * d), Y((j + 1) * d), D, D, n == null ? "none" : "rgba(124,58,237,.2)", SQC.s, 2.4); E["blk" + (n == null ? "" : n)] = [rawS("blk", g, { z:2 })];
      if(D > u * 1.3) for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) E["blk" + (n == null ? "" : n)].push(txS("bk" + (j * k + i), X((i + .5) * d), Y((j + .5) * d) + Math.min(u * 1.2, D * .4) * .35, String(j * k + i + 1), { fs:Math.min(u * 1.2, D * .42), c:SQC.k, fix:true, own:true })); }
    if(M.dc){ const { w, f, L } = M.dc, W = w * U, D = f * U, C = [["#ede9fe", SQC.s], ["#fef3c7", TGC.s], ["#fef3c7", TGC.s], ["#dcfce7", SQC.gs]], fs = Math.min(u * 1.15, D * .62);
      E.dc = [rawS("dcB", boxR(X(0), Y(w), W, W, C[0][0], C[0][1], 2.2) + boxR(X(w), Y(w), D, W, C[1][0], C[1][1], 2.2) + boxR(X(0), Y(w + f), W, D, C[2][0], C[2][1], 2.2) + boxR(X(w), Y(w + f), D, D, C[3][0], C[3][1], 2.2) + (M.cell && U > 9 ? `<path d="${cellP(X(0), F.y, w + f, w + f, U)}" stroke="${SQC.s}" stroke-opacity=".22" stroke-width="1.1" fill="none"/>` : ""), { z:1 })];
      if(L[0]) E.dc.push(txS("dc0", X(w / 2), Y(w / 2) + u * .5, L[0], { fs:Math.min(u * 1.5, W * .5), c:SQC.k, fix:true, own:true })); const inn = Math.max(...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)) * Math.max(9.6, u * .8) < D - 4, f2 = Math.min(fs, (D - 4) / Math.max(.5, ...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)));
      if(L[1]) E.dc.push(inn ? txS("dc1", X(w + f / 2), Y(w / 2) + f2 * .35, L[1], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc1", X(w + f) + u * .45, Y(w / 2) + u * .35, L[1], { fs:u, a:"start", c:TGC.k, fix:true, own:true })); if(L[2]) E.dc.push(inn ? txS("dc2", X(w / 2), Y(w + f / 2) + f2 * .35, L[2], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc2", X(w / 2), Y(w + f) - u * .4, L[2], { fs:u, c:TGC.k, fix:true, own:true }));
      if(L[3]) E.dc.push(txW(L[3], u * .72) < D - 3 ? txS("dc3", X(w + f / 2), Y(w + f / 2) + Math.min(u, D / txW(L[3], 1.15)) * .35, L[3], { fs:Math.min(u, D / txW(L[3], 1.15)), c:SQC.gk, fix:true, own:true }) : txS("dc3", X(w + f) + u * .45, Y(w + f / 2) + u * .35, L[3], { fs:u, a:"start", c:SQC.gk, fix:true, own:true })); }
    return E;
  }
  function grS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = grF(b, B), at = (p, q) => lerp(p == null ? q : p, q, t), s = A.s == null || B.s == null ? B.s : at(A.s, B.s), U = F.U, z = t >= 1;
    if(s != null){
      const q = s * U, x = F.x0, y = F.y - q, fd = B.dc ? .0 : A.dc && !z ? seg(t, .3, .9) : 1, fd2 = B.dc && !z ? 1 - seg(t, .1, .6) : fd;
      if(fd2 > .01) sp.push(rawS("grB", boxR(x, y, q, q, B.f || SQC.f, SQC.s, 2.8) + (B.cell && U > 6 ? `<path d="${cellP(x, F.y, s, s, U)}" stroke="${SQC.s}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : ""), { z:0, o:op * fd2 }));
      const r0 = A.rows || 0, r1 = B.rows || 0; if(r0 || r1){ const r = z ? r1 : at(r0, r1), n = Math.min(s, r), fs = Math.min(u * 1.02, U * .7); if(n > .01) sp.push(rawS("grR", `<rect x="${f1(x)}" y="${f1(F.y - n * U)}" width="${f1(q)}" height="${f1(n * U)}" fill="${SQC.s}" opacity=".18"/>`, { z:0, o:op })); for(let i = 1; i <= n + 1e-6; i++) sp.push(txS("grc" + i, F.X(s) + u * .4, F.Y(i - .5) + fs * .35, nS(n9(i * s)), { fs, a:"start", c:i === s ? SQC.k : COL.muted, fix:true, own:true, o:op })); }
      const fs = Math.min(u * 1.2, 30); swapW(A.sb, B.sb, t, (h, p, k) => { if(p > .02) sp.push(txS("grS" + k, x + q / 2, F.y + u * 1.5, h, { fs, c:COL.ink, fix:true, own:true, o:op * p }), txS("grT" + k, x - u * .5, F.y - q / 2 + fs * .35, h, { fs, a:"end", c:COL.ink, fix:true, own:true, o:op * p })); });
      swapW(A.al, B.al, t, (h, p, k) => { if(p < .02) return; const a = areaS("grA" + k, x + q / 2, F.y - q / 2, h, q, q, { o:op * p }) || pillS("grA" + k, x + q / 2, y - u * .8, h, u * 1.1, "#fff", SQC.s, SQC.k, { o:op * p }); sp.push(a); });
      if(B.hd && z && op === 1 && !G.card){ G.cg = { F, s, wd:B.wd }; sp.push(hdlS("grH", [F.X(s), F.Y(s)], SQC.s, u * .62)); }
    }
    mixK(sp, grE(F, A), grE(F, B), t, op); if(B.cap) capS(sp, "grC", b.x + b.w / 2, F.y + u * 2.9, B.cap, { o:op });
  }

  /* ---------------- one more, or one less, on each side ---------------- */
  function gnS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, M = B, N = 8, less = M.d < 0, mL = u * 3, mB = u * 3.6, mT = u * 2.4, U = Math.min((b.w - mL - u * 2.6) / (N + 1), (b.h - mB - mT) / (N + 1), u * 2.6), S0 = N * U, T = S0 + U, x0 = b.x + mL + (b.w - mL - u * 2.6 - T) / 2, y0 = b.y + mT + T + Math.max(0, b.h - mB - mT - T) / 2, fs = Math.min(u * 1.15, U * .72), L = M.L || [], G1 = {}, C = less ? TRC : TGC, dash = "6 5";
    const E = Q => { const e = {}, l = Q.L || []; 
      const add = (k, h, x, y, f, c) => { if(h) e["l" + k + h] = [txS("gn" + k, x, y + f * .35, h, { fs:f, c, fix:true, own:true })]; }; add(0, l[0], x0 + S0 / 2, y0 - S0 / 2, u * 1.5, SQC.k); if(Q.ex !== 0){ add(1, l[1], x0 + S0 + U / 2, y0 - S0 / 2, fs, C.k); add(2, l[2], x0 + S0 / 2, y0 - S0 - U / 2, fs, C.k); if(!less) add(3, l[3], x0 + S0 + U / 2, y0 - S0 - U / 2, fs, SQC.gk); }
      return e; };
    void G1; void L; const eA = A.ex === 0 ? 0 : 1, ex = lerp(eA, M.ex === 0 ? 0 : 1, t), bx = (id, x, y, w, h, f, k, d, g) => { if(g > .01) sp.push(rawS(id, boxR(x, y, w, h, f, k, 2.2, d), { z:1, o:op * Math.min(1, g * 2.2) })); }, g1 = seg(ex, 0, .5), g2 = seg(ex, .2, .7), g3 = seg(ex, .65, 1), far = U * 1.6;
    /* the strips slide on, one beside the square and one on top, and then the corner drops into the gap */
    if(less){ bx("gnR", x0 + S0, y0 - T, U, T, C.f, C.s, dash, 1); bx("gnU", x0, y0 - T, S0, U, C.f, C.s, dash, 1); } else { bx("gnR", x0 + S0 + far * (1 - ease(g1)), y0 - S0, U, S0, C.f, C.s, "", g1); bx("gnU", x0, y0 - T - far * (1 - ease(g2)), S0, U, C.f, C.s, "", g2); bx("gnC", x0 + S0 + far * .6 * (1 - ease(g3)), y0 - T - far * .6 * (1 - ease(g3)), U, U, SQC.g, SQC.gs, "", g3); }
    sp.push(rawS("gnB", boxR(x0, y0 - S0, S0, S0, SQC.f, SQC.s, 2.8), { z:1, o:op }));
    mixK(sp, E(A), E(B), eA === (M.ex === 0 ? 0 : 1) ? t : seg(t, .75, 1), op); const nm = less ? [nS(M.n - 1), "1"] : [nS(M.n), "1"], one = ex > .75, o1 = op * seg(ex, .75, 1); sp.push(txS("gnx", x0 + S0 / 2, y0 + u * 1.5, nm[0], { fs:u * 1.15, fix:true, own:true, o:op }), txS("gny", x0 - u * .5, y0 - S0 / 2 + u * .4, nm[0], { fs:u * 1.15, a:"end", fix:true, own:true, o:op })); if(one) sp.push(txS("gnx1", x0 + S0 + U / 2, y0 + u * 1.5, nm[1], { fs:u * 1.15, fix:true, own:true, o:o1 }), txS("gny1", x0 - u * .5, y0 - S0 - U / 2 + u * .4, nm[1], { fs:u * 1.15, a:"end", fix:true, own:true, o:o1 }));
    capS(sp, "gnc", b.x + b.w / 2, y0 + u * 3, "Not drawn to scale", { fs:u * .9, o:op });
  }

  /* ---------------- two equal squares make one ---------------- */
  function twS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, s = B.s, p = A.p == null ? B.p : lerp(A.p, B.p, t), g = .35 * s, c = s * Math.SQRT2, mB = u * 2.6, mT = u * 2, U = Math.min((b.w - u * 5) / (2 * s + g), (b.h - mB - mT) / c, u * 14 / s), cx = b.x + b.w / 2, y0 = b.y + mT + (b.h - mB - mT + c * U) / 2, w = (2 * s + g) * U, x1 = cx - w / 2, q = s * U, x2 = x1 + q + g * U, yb = y0 - (c * U - q) / 2, m = ease(clamp(p - 1, 0, 1)), C = [cx, y0 - c * U / 2], H = c * U / 2;
    /* a piece: where its right angle is, which way the middle of its long side is from there, and where that has to go */
    const P = [[[x1 + q, yb], 135, 180], [[x1, yb - q], 315, 360], [[x2 + q, yb], 135, 90], [[x2, yb - q], 315, 270]], F = [SQC.f, "#ddd6fe", "#dbeafe", "#bfdbfe"], K = [SQC.s, SQC.s, COL.start, COL.start]; let svg = "";
    if(p < 1 - 1e-9 || (p <= 1 && m === 0)){ svg += boxR(x1, yb - q, q, q, SQC.f, SQC.s, 2.6) + boxR(x2, yb - q, q, q, "#dbeafe", COL.start, 2.6); }
    if(p > .02){ if(m === 0){ const cu = clamp(p, 0, 1); [[x1, SQC.s], [x2, COL.start]].forEach(([x, k]) => { svg += `<path d="M${f1(x)} ${f1(yb)}L${f1(x + q * cu)} ${f1(yb - q * cu)}" stroke="${k}" stroke-width="3" stroke-dasharray="8 6" fill="none"/>`; }); } else svg = ""; }
    if(m > 0) svg = P.map(([R, a0, a1], i) => { const an = lerp(a0, a1, m) * Math.PI / 180, r = [lerp(R[0], C[0], m), lerp(R[1], C[1], m)], hx = Math.cos(an), hy = -Math.sin(an), M0 = [r[0] + hx * H, r[1] + hy * H]; return pathP([r, [M0[0] - hy * H, M0[1] + hx * H], [M0[0] + hy * H, M0[1] - hx * H]], F[i], K[i], 2.4); }).join("");
    sp.push(rawS("twB", svg, { z:1, o:op })); const fs = Math.min(u * 1.2, 30), e0 = 1 - seg(p, 1, 1.25), e2 = seg(p, 1.75, 2);
    if(e0 > .02){ sp.push(txS("tw1", x1 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 }), txS("tw2", x2 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 })); if(B.a1) [x1, x2].forEach((x, i) => sp.push(pillS("twa" + i, x + q / 2, yb - q / 2 + u * .4, B.a1, u * 1.1, "#fff", i ? COL.start : SQC.s, i ? "#1e3a8a" : SQC.k, { o:op * e0 }))); }
    if(e2 > .02){ if(B.al) sp.push(pillS("twA", C[0], C[1] + u * .45, B.al, u * 1.35, "#fff", SQC.s, SQC.k, { o:op * e2 })); if(B.sl) sp.push(txS("twS", C[0], y0 + u * 1.55, B.sl, { fs, c:COL.ink, fix:true, own:true, o:op * e2 })); }
    if(B.dg && m === 0) sp.push(txS("twD", x1 + q * .5 - u * .5, yb - q * .5 - u * .5, B.dg, { fs:u * 1.05, a:"end", c:SQC.k, fix:true, own:true, o:op, rot:0 }));
  }

  /* ---------------- a square on dots ---------------- */
  function dtF(b, M){
    const u = G.u, mL = u * 1.6, mB = u * 2.4, mT = u * (M.mt || 1.9), h = b.h - mB - mT, fR = m => Math.min((b.w - mL - m) / M.nx, h / M.ny, u * 5); let mR = u * (M.mr || 1.6);
    /* room on its right for what is written there (nd) */
    if(M.nd) for(let i = 0; i < 4; i++){ const s = u * M.nd - mR - (M.nx - M.ox - M.a) * fR(mR); if(s > 0) mR += s; } const w = b.w - mL - mR, U = fR(mR), nx = Math.max(M.nx, Math.floor(w / U + .02)), ny = Math.max(M.ny, Math.floor(h / U + .02)), dx = Math.floor((nx - M.nx) / 2), dy = Math.floor((ny - M.ny) / 2), x0 = b.x + mL + (w - nx * U) / 2 + dx * U, y0 = b.y + mT + h - (h - ny * U) / 2 - dy * U;
    return { U, X:x => x0 + x * U, Y:y => y0 - y * U, P:(x, y) => [x0 + x * U, y0 - y * U], V:p => [(p[0] - x0) / U, (y0 - p[1]) / U], lo:[-dx, -dy], hi:[nx - dx, ny - dy] };
  }
  const sqP = M => { const { ox, oy, a, b } = M; return [[ox, oy], [ox + a, oy + b], [ox + a - b, oy + a + b], [ox - b, oy + a]]; }, bxP = M => { const { ox, oy, a, b } = M; return [[ox + a, oy], [ox + a, oy + a + b], [ox - b, oy + a + b], [ox - b, oy]]; };
  function dtE(F, M){
    const u = G.u, E = {}, U = F.U, { a, b, ox, oy } = M, P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = a + b, fs = Math.min(u * 1.15, 28), T = (k, x, y, h, c, an, z) => txS(k, x, y, h, Object.assign({ fs, c, a:an || "middle", fix:true, own:true, z:4 }, z || {}));
    if(!n) return E; const lin = (p, q, c) => `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
    if(M.bx) E.bx = [rawS("dtX", boxR(F.X(ox - b), F.Y(oy + n), n * U, n * U, M.tr ? "none" : "rgba(148,163,184,.1)", COL.line, 2.8, "9 6"), { z:2 })];
    if(M.ru){ E.ru = []; if(a) E.ru.push(rawS("dtRa", lin(P[0], C[0], LNC.a), { z:3 }), T("dtA", (P[0][0] + C[0][0]) / 2, P[0][1] + u * 1.35, cmL(a), LNC.a)); if(b) E.ru.push(rawS("dtRb", lin(C[0], P[1], LNC.b), { z:3 }), T("dtBl", C[0][0] + u * .8, (C[0][1] + P[1][1]) / 2 + fs * .35, cmL(b), LNC.b, "start", { bg:"#fff" })); }
    if(M.bs && b){ E.bs = [T("dtB2", F.X(ox - b / 2), F.Y(oy) + u * 1.35, cmL(b), LNC.b), rawS("dtR2", lin(F.P(ox - b, oy), P[0], LNC.b), { z:3 })]; const y = F.Y(oy + n) - u * .5, xa = F.X(ox - b), xb = F.X(ox + a); E["bt" + M.bs] = [rawS("dtBr", `<path d="M${f1(xa)} ${f1(y + u * .3)}V${f1(y)}H${f1(xb)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:2 }), T("dtBs", (xa + xb) / 2, y - u * .38, M.bs, COL.ink)]; }
    if(M.ri){ const c = F.P(ox, oy + b); E.ri = [rawS("dtRi", lin(c, P[1], LNC.a) + lin(c, P[0], LNC.b), { z:3 }), T("dtIa", c[0] + a * U * .36, c[1] + u * 1.2, cmL(a), LNC.a), T("dtIb", c[0] - u * .45, (c[1] + P[0][1]) / 2 + fs * .35 - b * U * .12, cmL(b), LNC.b, "end")]; }
    if(M.rc) E.rc = [rawS("dtRc", boxR(P[0][0], P[1][1], a * U, b * U, "rgba(253,230,138,.55)", TGC.s, 2.4, "6 4"), { z:2 })];
    if(M.md != null && a !== b){ const x0 = Math.min(ox, ox + a - b), y0 = Math.min(oy + a, oy + b), k = Math.abs(a - b), p = M.md ? areaS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, k * U, k * U, { bare:true, c:SQC.gk, mx:u * 1.25, mn:.6 }) : null; E["md" + M.md] = [rawS("dtMb", boxR(F.X(x0), F.Y(y0 + k), k * U, k * U, SQC.g, SQC.gs, 2.6), { z:2 })]; if(M.md) E["md" + M.md].push(p || txS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, { fs:u, c:SQC.gk, fix:true, own:true, z:4 })); }
    return E;
  }
  function dtS(sp, b0, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, fsL = Math.min(u * 1.15, 28); let b = b0;
    if(B.ch){ const [bd, bc] = splitB(b0, B.ch); b = bd; chS(sp, bc, B.ch, op); }
    const F = dtF(b, B), U = F.U, l = k => lerp(A[k] == null ? B[k] : A[k], B[k], t), M = Object.assign({}, B, { a:l("a"), b:l("b"), ox:l("ox"), oy:l("oy") }), P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = M.a + M.b;
    /* the dots, and the grid if it is wanted */
    let g = "", d = ""; const r = clamp(U * .055, 1.7, 3.6); if(B.dots !== false){ for(let i = F.lo[0]; i <= F.hi[0]; i++) for(let j = F.lo[1]; j <= F.hi[1]; j++) d += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(j))}" r="${f1(r)}"/>`; if(B.gl){ for(let i = F.lo[0]; i <= F.hi[0]; i++) g += `M${f1(F.X(i))} ${f1(F.Y(F.lo[1]))}V${f1(F.Y(F.hi[1]))}`; for(let j = F.lo[1]; j <= F.hi[1]; j++) g += `M${f1(F.X(F.lo[0]))} ${f1(F.Y(j))}H${f1(F.X(F.hi[0]))}`; } sp.push(rawS("dtD", (g ? `<path d="${g}" stroke="${COL.grid}" stroke-width="1.4"/>` : "") + `<g fill="${COL.soft}">${d}</g>`, { z:0, o:op })); }
    if(!n) return;
    /* its square */
    const oA = A.sq === false ? 0 : 1, oB = B.sq === false ? 0 : 1, oS = z ? oB : lerp(oA, oB, t); if(oS > .02) sp.push(rawS("dtQ", pathP(P, B.tr && B.sw === 1 ? "none" : "rgba(221,214,254,.82)", SQC.s, 3), { z:1, o:op * oS })); if(oS < .98) sp.push(rawS("dtQ1", `<path d="M${f1(P[0][0])} ${f1(P[0][1])}L${f1(P[1][0])} ${f1(P[1][1])}" stroke="${SQC.s}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${f1(P[0][0])}" cy="${f1(P[0][1])}" r="6" fill="${SQC.s}"/><circle cx="${f1(P[1][0])}" cy="${f1(P[1][1])}" r="6" fill="${SQC.s}"/>`, { z:2, o:op * (1 - oS) }));
    /* the corner triangles: where they are, and on their way in */
    const tA = A.tr ? 1 : 0, tB = B.tr ? 1 : 0, wA = A.sw || 0, wB = B.sw || 0, fA = A.out ? .28 : 1, fB = B.out ? .28 : 1, nw = !tA && tB && wB !== wA, od = tA && !tB && wB !== wA, /* new corners are seen in their places first, and then swing; going back, they swing out before they go */
      sw = z ? wB : lerp(wA, wB, nw ? seg(t, .3, 1) : od ? seg(t, 0, .7) : t), oT = z ? tB * fB : nw ? fB * seg(t, 0, .25) : od ? fA * (1 - seg(t, .75, 1)) : lerp(tA * fA, tB * fB, t);
    if(oT > .02 && M.a && M.b){ const mT = Math.max(4, u * .3), kT = B.tl == null ? "" : String(Array.isArray(B.tl) ? B.tl[0] : B.tl), fT = kT ? Math.min(u * 1.05, 26, ...[[M.a, M.b], [M.b, M.a]].map(([h, v]) => (1 - mT / (h * U) - mT / (v * U)) / (txW(kT, 1) / (h * U) + .82 / (v * U)))) : 0; P.forEach((p, i) => { const q = P[(i + 1) % 4], c = C[i], m = midP(p, q), w = clamp(sw * 1.6 - i * .2, 0, 1), e = ease(w), Q = [p, q, c].map(v => halfT(v, m, -e)), k = B.tl == null ? null : Array.isArray(B.tl) ? B.tl[i] : B.tl; sp.push(rawS("dtT" + i, pathP(Q, TRC.f, TRC.s, 2.4, B.out ? "6 5" : ""), { z:2, o:op * oT }));
      /* its area: beside its right angle, where there is most room, or else outside that corner */
      if(k && (z || k === (Array.isArray(A.tl) ? A.tl[i] : A.tl) && wA === wB)){ const op2 = op * (B.out ? .55 : 1) * (z ? 1 : oT); if(fT > Math.max(9.5, u * .7)){ const d1 = unit2(Q[2], Q[0]), d2 = unit2(Q[2], Q[1]), sx = d1[0] + d2[0] > 0 ? 1 : -1, sy = d1[1] + d2[1] > 0 ? 1 : -1, wd = txW(k, fT); sp.push(txS("dtL" + i, Q[2][0] + sx * (mT + wd / 2), Q[2][1] + sy * (mT + fT * .4) + fT * .36, k, { fs:fT, c:TRC.k, fix:true, own:true, z:4, o:op2 })); } else if(!sw){ const sx = i === 0 || i === 1 ? 1 : -1, up = i === 1 || i === 2; if(c[0] + sx * (u * .35 + txW(k, u)) > 2 && c[0] + sx * (u * .35 + txW(k, u)) < G.W - 2) sp.push(txS("dtL" + i, c[0] + sx * u * .35, c[1] + (up ? -u * .3 : u * 1), k, { fs:Math.min(fsL, u * .95), a:sx > 0 ? "start" : "end", c:TRC.k, fix:true, own:true, z:4, o:op2 })); } } }); }
    mixK(sp, A.a === B.a && A.b === B.b && A.ox === B.ox && A.oy === B.oy ? dtE(F, A) : {}, dtE(F, B), t, op);
    /* its area, its side, and the area of the square around it */
    const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2, inn = Math.hypot(M.a, M.b) * U; swapW(A.al, B.al, t, (h, p, k) => { if(p < .02 || oS < .5) return; const s = areaS("dtS" + k, cx, cy, h, inn * .92, inn * .7, { mx:u * 1.4, o:op * p }); if(s) sp.push(s); else { const y = Math.min(...P.map(q => q[1])) - u * .9; sp.push(pillS("dtS" + k, cx, y, h, u * 1.05, "#fff", SQC.s, SQC.k, { o:op * p })); } });
    swapW(A.sl, B.sl, t, (h, p, k) => { if(p < .02) return; const m = midP(P[2], P[3]), v = unit2([cx, cy], m), alt = [midP(P[1], P[2]), midP(P[3], P[0])].map(q => { const w = unit2([cx, cy], q); return { x:q[0] + w[0] * u * .9 + (w[0] > 0 ? txW(h, fsL) / 2 : -txW(h, fsL) / 2), y:q[1] + w[1] * u * .9 + fsL * .35 }; }); sp.push(txS("dtSl" + k, m[0] + v[0] * u * .9 - txW(h, fsL) / 2 * (v[0] < -.2 ? 1 : v[0] > .2 ? -1 : 0), m[1] + v[1] * u * .9 + fsL * .35 * (v[1] < -.5 ? 0 : 1), h, { fs:fsL, c:SQC.k, own:true, z:4, o:op * p, alts:alt, pri:2 })); });
    swapW(A.ba, B.ba, t, (h, p, k) => { if(p > .02) sp.push(pillS("dtBa" + k, F.X(B.ox + B.a) + u * .7, F.Y(B.oy + n) + u * .9, h, u * 1.1, "#fff", COL.line, COL.ink, { a:"start", o:op * p })); });
    if(B.hd && z && op === 1 && !G.card){ G.dg = { F, M:B, P }; sp.push(dotS("dtO", P[0], SQC.s, u * .34), hdlS("dtH", P[1], SQC.s, u * .62)); }
  }

  /* ---------------- the areas made so far ---------------- */
  function splitB(b, ch){ const n = ch.hi - ch.lo + 1, u = G.u; if(b.w > b.h * 1.25){ const w = clamp(b.w * .36, u * 9, u * 17); return [{ x:b.x, y:b.y, w:b.w - w - u, h:b.h }, { x:b.x + b.w - w, y:b.y, w, h:b.h, col:n > 30 ? 6 : n > 10 ? 4 : 2 }]; } const h = Math.min(b.h * .34, u * (n > 10 ? 7.6 : 5.6)); return [{ x:b.x, y:b.y, w:b.w, h:b.h - h - u * .4 }, { x:b.x, y:b.y + b.h - h, w:b.w, h, col:n > 30 ? 13 : n > 10 ? 10 : 10 }]; }
  function chS(sp, b, ch, op){
    const u = G.u, n = ch.hi - ch.lo + 1, col = b.col, row = Math.ceil(n / col), hd = u * (ch.ab === false ? 1.7 : 2.7), g = Math.max(3, u * .28), w = Math.min((b.w - g * (col - 1)) / col, u * 5), h = Math.min((b.h - hd - g * (row - 1)) / row, w * .92, u * 3.4), T0 = ch.t || "Areas we have made, in cm²", ttl = b.w / txW(T0, 1, "ui") < Math.max(9.6, u * .8) ? "Areas made, in cm²" : T0, W = col * w + (col - 1) * g, ab = ch.ab !== false && h * .3 > 9.4 && w > u * 2.1, x0 = b.x + (b.w - W) / 2, y0 = b.y + hd + Math.max(0, b.h - hd - row * h - (row - 1) * g) / 2; let s = "";
    capS(sp, "chT", b.x + b.w / 2, y0 - u * (ab ? 1.5 : .55), ttl, { fs:Math.min(Math.max(9.6, u * .92), b.w / txW(ttl, 1, "ui")), o:op });
    if(ab) capS(sp, "chU", b.x + b.w / 2, y0 - u * .45, "[b]across[/], [o]up[/]", { fs:Math.max(9.6, u * .84), o:op });
    for(let i = 0; i < n; i++){ const v = ch.lo + i, x = x0 + (i % col) * (w + g), y = y0 + Math.floor(i / col) * (h + g), p = ch.got[v], no = !p && ch.no, two = p && ab, f = Math.min(h * (two ? .44 : .56), w * .46, u * 1.35); s += boxR(x, y, w, h, p ? SQC.g : no ? "#f1f5f9" : "#fff", v === ch.on ? SQC.s : p ? SQC.gs : COL.faint, v === ch.on ? 3.4 : 1.8, "", 7) + (no ? `<path d="M${f1(x + w * .2)} ${f1(y + h * .22)}L${f1(x + w * .8)} ${f1(y + h * .78)}" stroke="${COL.faint}" stroke-width="2.4"/>` : "");
      sp.push(txS("ch" + v, x + w / 2, y + (two ? h * .46 : h / 2 + f * .35), String(v), { fs:f, c:p ? SQC.gk : no ? COL.soft : COL.ink, fix:true, own:true, halo:false, o:op })); if(two) sp.push(txS("cp" + v, x + w / 2, y + h * .86, `[b]${p[0]}[/]  [o]${p[1]}[/]`, { fs:Math.min(h * .3, u * .95), fix:true, own:true, halo:false, o:op })); }
    sp.push(rawS("chB", s, { z:1, o:op }));
  }
