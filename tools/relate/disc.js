  /* ================= relate/disc.js: circles, their parts, and pieces cut from them (Stage 4 Length) =================
     After edge.js. A place on a circle is a heading in degrees, anticlockwise from the right; the centre is (0, 0) unless it says otherwise.
       places     onC(a, r, c) the point at heading a · swp(a, b) how far round from a to b, anticlockwise, 0 to 360 · gapA(a, b) the smaller way, 0 to 180 · chL(d, r) the length of a chord that takes d degrees
       edges      an edge is a list of parts, in order round the shape: LN(p, q, name) a straight part, AC(c, r, a0, a1, name) an arc (a1 < a0 goes clockwise: a hollow edge)
                  PCE({ k, r, a, o, … }) → { E:the parts, J:joins that are no longer on the edge, S:how much of it is straight }
                  k: sec a sector · seg a segment · wip part of a ring · bit a semicircle with a semicircle bitten out · win a rectangle and a semicircle · con a triangle and a semicircle · trk two semicircles and a rectangle · qsq a square and a quadrant
       drawing    diskS a circle · arcS an arc · wedD, segD a sector or segment shaded · rimS a point on the circle with its letter outside it (out: further out, when a dot to drag sits on the point · turn: radians clockwise, to keep clear of the letter next to it) · pieceS a piece with its edge · flyD a part of the edge on its way to the line: an arc straightens and keeps its length · thumbD a small picture
     Colours are roles: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const RADC = "#2563eb", RADT = "#1d4ed8", CHC = "#d97706", CHT = "#b45309", ARC = "#7c3aed", ARCT = "#6d28d9", PCF = "#f5f3ff", JNC = "#94a3b8", DGR = Math.PI / 180;
  const onC = (a, r, c) => [(c ? c[0] : 0) + r * Math.cos(a * DGR), (c ? c[1] : 0) + r * Math.sin(a * DGR)], nrm = a => ((a % 360) + 360) % 360, swp = (a, b) => nrm(b - a), gapA = (a, b) => { const d = swp(a, b); return d > 180 ? 360 - d : d; }, chL = (d, r) => 2 * r * Math.sin(d * DGR / 2), hdg = (x, y) => nrm(Math.atan2(y, x) / DGR);
  const arcP = (c, r, a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), P = []; for(let i = 0; i <= n; i++) P.push(onC(a0 + (a1 - a0) * i / n, r, c)); return P; };
  const LN = (p, q, n) => ({ t:"l", p, q, n, len:Math.hypot(q[0] - p[0], q[1] - p[1]) }), AC = (c, r, a0, a1, n) => ({ t:"a", c, r, a0, a1, n:n || "arc", len:r * Math.abs(a1 - a0) * DGR }), ptsE = e => e.t === "l" ? [e.p, e.q] : arcP(e.c, e.r, e.a0, e.a1), outE = E => { const P = []; E.forEach(e => { ptsE(e).forEach((p, i) => { if(!P.length || i > 0 || Math.hypot(P[P.length - 1][0] - p[0], P[P.length - 1][1] - p[1]) > 1e-6) P.push(p); }); }); return P; };
  function PCE(z){
    const { k, r } = z, a = z.a, o = z.o || 0, C = [0, 0]; let E, J = [];
    if(k === "sec"){ const A = onC(o, r), B = onC(o + a, r); E = [LN(C, A, "radius"), AC(C, r, o, o + a), LN(B, C, "radius")]; }
    else if(k === "seg"){ const A = onC(o, r), B = onC(o + a, r); E = [AC(C, r, o, o + a), LN(B, A, Math.abs(a - 180) < 1e-6 ? "diameter" : "chord")]; }
    else if(k === "wip"){ const i = z.i; E = [AC(C, r, o, o + a, "outer arc"), LN(onC(o + a, r), onC(o + a, i), "straight"), AC(C, i, o + a, o, "inner arc"), LN(onC(o, i), onC(o, r), "straight")]; }
    else if(k === "bit"){ const h = r / 2; E = [LN(onC(o + 180, r), C, "radius"), AC(onC(o, h), h, o + 180, o, "inner arc"), AC(C, r, o, o + 180, "outer arc")]; }
    else if(k === "win"){ const h = z.h; E = [LN([-r, -h], [r, -h], "straight"), LN([r, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [-r, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "con"){ const h = Math.sqrt(z.s * z.s - r * r); E = [LN([0, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [0, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "trk"){ const w = z.w / 2; E = [LN([-w, -r], [w, -r], "straight"), AC([w, 0], r, -90, 90), LN([w, r], [-w, r], "straight"), AC([-w, 0], r, 90, 270)]; J = [LN([w, -r], [w, r], "join"), LN([-w, r], [-w, -r], "join")]; }
    else { E = [LN([-r, 0], [0, 0], "straight"), LN([0, 0], [r, 0], "radius"), AC(C, r, 0, 90), LN([0, r], [-r, r], "straight"), LN([-r, r], [-r, 0], "straight")]; J = [LN([0, 0], [0, r], "join")]; }
    return { E, J, S:r6(E.reduce((s, e) => s + (e.t === "l" ? e.len : 0), 0)), A:E.reduce((s, e) => s + (e.t === "a" ? e.len : 0), 0) };
  }
  const bndE = E => { const P = outE(E), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y) }; }, colE = e => e.t === "a" ? ARC : /^radius/.test(e.n) ? RADC : CHC, tcE = e => e.t === "a" ? ARCT : /^radius/.test(e.n) ? RADT : CHT;

  /* ---------------- drawing ---------------- */
  const diskS = (sp, key, F, c, r, o) => { o = o || {}; const p = F.P(c); sp.push({ t:"cir", k:key, x:p[0], y:p[1], r:r * F.s, fill:o.f || "none", c:o.c || COL.line, sw:o.sw || 2.6, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z == null ? 1 : o.z }); };
  const arcS = (sp, key, F, c, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(plS(key, arcP(c, r, a0, a1).map(F.P), o.c || ARC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2, soft:o.soft })); };
  const wedD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD([[0, 0]].concat(arcP([0, 0], r, a0, a1)).map(F.P), o.f || "#dbeafe"), { o:op, z:0 })); };
  const segD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD(arcP([0, 0], r, a0, a1).map(F.P), o.f || "#fde68a"), { o:op, z:0 })); };
  const polyD = (P, f, s, w) => `<path d="${P.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}Z" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w || 2}" stroke-linejoin="round"` : ""}/>`;
  /* a point on the circle, with its letter just outside */
  function rimS(sp, key, F, a, r, name, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(onC(a, r)), fs = o.fs || u * 1.12, d = [Math.cos(a * DGR), -Math.sin(a * DGR)], at = (g, t) => { const h = (t || 0) + (o.turn || 0), c = Math.cos(h), s = Math.sin(h), e = [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; return { x:p[0] + e[0] * g, y:p[1] + e[1] * g + fs * .36 }; };
    if(o.dot !== false) sp.push(dotS(key, p, COL.ink, u * .26, { o:op })); if(name){ const g = fs * .62 + u * (o.out || .55), q = at(g); sp.push(txS(key + "t", q.x, q.y, name, { fs, c:o.c || COL.ink, alts:[at(g, .5), at(g, -.5), at(g * 1.35), at(g, .85), at(g, -.85), at(g * 1.75)], pri:4, o:op })); }
  }
  /* the centre: O sits on the side where nothing is drawn. busy: the headings of the lines that leave it */
  function midS(sp, F, busy, o){ o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(o.c || [0, 0]), fs = u * 1.08, g = u * .95, B = busy || [], at = a => ({ x:p[0] + Math.cos(a * DGR) * g, y:p[1] - Math.sin(a * DGR) * g + fs * .36 }); let best = 225, m = -1; for(let a = 0; a < 360; a += 15){ const d = B.length ? Math.min(...B.map(b => gapA(a, b))) : 180 - gapA(a, 225), v = Math.min(d, 75) - gapA(a, 225) * .02; if(v > m){ m = v; best = a; } } const q = at(best); sp.push(dotS((o.k || "O") + "d", p, COL.ink, u * .24, { o:op }), txS((o.k || "O") + "t", q.x, q.y, o.name || "O", { fs, c:o.tc || COL.ink, alts:[at(best + 40), at(best - 40), at(best + 90)], pri:4, o:op })); }
  /* a straight part and its number. side: 1 to the left of p → q, −1 to the right */
  function barS(sp, key, F, p, q, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const P = F.P(p), Q = F.P(q), u = G.u; sp.push(lnS(key, P, Q, o.c || CHC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2 }));
    if(o.h){ const d = unit2(P, Q), fs = o.fs || u * 1.05, w = txW(o.h, fs, o.cls) / 2, at = (t, s) => { const m = lerp2(P, Q, t), n = [d[1] * s, -d[0] * s], g = u * .42 + Math.abs(n[0]) * w + Math.abs(n[1]) * fs * .5; return { x:m[0] + n[0] * g, y:m[1] + n[1] * g + fs * .36 }; }, s = o.side || 1, A = [at(.5, s), at(.5, -s), at(.36, s), at(.64, s), at(.36, -s), at(.64, -s)]; sp.push(txS(key + "h", A[0].x, A[0].y, o.h, { fs, cls:o.cls || "mt", c:o.tc || CHT, alts:A.slice(1), pri:o.pri || 4, o:op * (o.ho == null ? 1 : o.ho) })); }
  }
  /* a piece and its edge. o = { f fill, lab(e, i) → [words, how much of them, colour], hide(i) this part has gone, lift [dx, dy] in units, pl 0–1 how plain its edge still is } */
  function pieceS(sp, key, F, Z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const L = o.lift || [0, 0], M = p => F.P([p[0] + L[0], p[1] + L[1]]), F2 = { s:F.s, P:M, X:F.X, Y:F.Y }, u = G.u; sp.push(rawS(key + "f", polyD(outE(Z.E).map(M), o.f || PCF), { o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    (Z.J || []).forEach((e, i) => { if(o.jo > .01) sp.push(lnS(key + "j" + i, M(e.p), M(e.q), JNC, { sw:2.2, dash:"3 5", o:op * o.jo, z:1 })); });
    Z.E.forEach((e, i) => {
      const g = o.hide ? o.hide(i) : 0, l = o.lab ? o.lab(e, i) : null, kc = o.pl > .01 ? mixC(colE(e), COL.line, o.pl) : colE(e); if(g > .02) sp.push(plS(key + "g" + i, ptsE(e).map(M), COL.faint, { sw:2, dash:"5 5", o:op * g, z:1, soft:true })); if(g >= .98) return;
      if(e.t === "l") barS(sp, key + i, F2, e.p, e.q, { c:kc, o:op * (1 - g), h:l && l[0], ho:l ? l[1] : 0, tc:l && l[2] || tcE(e), side:o.side || 1, cls:l && l[3] });
      else { sp.push(plS(key + i, ptsE(e).map(M), kc, { sw:elw(), o:op * (1 - g), z:2 })); if(l && l[1] > .01){ const m = (e.a0 + e.a1) / 2, inn = e.a1 < e.a0, fs = u * 1.0, w = txW(l[0], fs, l[3]) / 2, at = (h, s) => { const p = M(onC(h, e.r, e.c)), d = [Math.cos(h * DGR) * s, -Math.sin(h * DGR) * s], z = u * .5 + Math.abs(d[0]) * w + Math.abs(d[1]) * fs * .55; return { x:p[0] + d[0] * z, y:p[1] + d[1] * z + fs * .36 }; }, q = Math.min(24, Math.abs(e.a1 - e.a0) * .2), s = inn ? -1 : 1, A = [at(m, s), at(m + q, s), at(m - q, s), at(m, -s)]; sp.push(txS(key + i + "h", A[0].x, A[0].y, l[0], { fs, cls:l[3] || "mt", c:l[2] || tcE(e), alts:A.slice(1), pri:4, o:op * (1 - g) * l[1] })); } }
    });
  }
  /* part e of an edge, t of the way to the line at height y, where it starts at x (screen points). It never changes length: an arc uncurls as it goes */
  function flyD(F, e, x, y, t, lift){
    const M = p => F.P(lift ? [p[0] + lift[0], p[1] + lift[1]] : p), L = e.len * F.s, m = (e.a0 + e.a1) / 2, up = e.t === "a" && e.a1 < e.a0 ? -1 : 1; let c, h, k;
    if(e.t === "l"){ const p = M(e.p), q = M(e.q); c = lerp2(p, q, .5); h = Math.atan2(q[1] - p[1], q[0] - p[0]); k = 0; } else { c = M(onC(m, e.r, e.c)); h = Math.atan2(-Math.cos(m * DGR) * up, -Math.sin(m * DGR) * up); k = -up / (e.r * F.s); }
    while(h > Math.PI / 2 + 1e-9){ h -= Math.PI; k = -k; } while(h < -Math.PI / 2 - 1e-9){ h += Math.PI; k = -k; }
    const q = lerp2(c, [x + L / 2, y], t), g = h * (1 - t), kk = k * (1 - t), n = e.t === "l" || t >= 1 ? 1 : 40, P = []; for(let i = 0; i <= n; i++){ const s = (i / n - .5) * L; P.push(Math.abs(kk * L) < 1e-4 ? [q[0] + Math.cos(g) * s, q[1] + Math.sin(g) * s] : [q[0] + (Math.sin(g + kk * s) - Math.sin(g)) / kk, q[1] - (Math.cos(g + kk * s) - Math.cos(g)) / kk]); } return P;
  }
  /* a small picture of a piece, to choose from */
  function thumbD(z, o){ o = o || {}; const W = 104, H = 78, Z = PCE(z), full = o.ring && ["sec", "seg", "bit"].includes(z.k), B = full ? { x0:-z.r, x1:z.r, y0:-z.r, y1:z.r } : bndE(Z.E), s = Math.min((W - 14) / (B.x1 - B.x0), (H - 12) / (B.y1 - B.y0)), f = p => [W / 2 + (p[0] - (B.x0 + B.x1) / 2) * s, H / 2 - (p[1] - (B.y0 + B.y1) / 2) * s]; let h = ""; if(full){ const c = f([0, 0]); h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z.r * s)}" fill="none" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="4 4"/>`; } h += polyD(outE(Z.E).map(f), PCF); (Z.J || []).forEach(e => { const p = f(e.p), q = f(e.q); h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${JNC}" stroke-width="1.6" stroke-dasharray="3 4"/>`; }); Z.E.forEach(e => { h += `<path d="${ptsE(e).map(f).map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}" fill="none" stroke="${o.plain ? "#334155" : colE(e)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; }); return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${h}</svg>`; }
