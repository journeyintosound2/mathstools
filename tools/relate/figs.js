  /* ================= relate/figs.js: figures made of points and lines, their angles, and the reasons for them (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js, tri.js and four.js.
       reasons    RZ the reasons in NSW wording, in one place: t the name of one, full the fact itself, w(p) how it is written beside a line of working · rzW(key, p)
       a figure   F = { p:{ A:[x, y], … } (y up), nm:{ A:"P" } other letters, fill:["ABC", ["ACD", colour, strength]], seg:["AB", ["AC", { c, w, d dashed, o, t how much of it }]], t:{ AB:1 } tick marks, ar:{ AB:1, DC:1 } arrows,
                  an:{ BAC:{ l:"50°", c, n arcs, f filled, k size, box, rf the reflex one, o } } angles by three letters, sl:{ AB:"7 cm" or ["7 cm", colour, −1 for the other side, how far along] }, no:"M" points with no letter, dot:"M" }
                  hdF(F, "AB") the heading of a line in degrees · anF(F, "BAC", rf) → [heading, turn] · szF(F, "BAC") its size · lnF(F, "AB") · figW([F, …], m) a window that fits · mapF(F, f) every point moved
       drawing    figS(sp, key, V, F, o) · wedS an angle at a screen point · tornS a torn-off corner · sumT(…) a coloured sum for the board
       pictures   thumbF(F, o) a small one, for a choice
     The picture never says more than it is given: a size, an arc, a tick or an arrow is drawn only when it is in F. */
  const RZ = {
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co‑interior angles", full:"Co‑interior angles on parallel lines add to 180°.", w:p => `co‑interior angles, ${p.par}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.t}` },
    quad:{ t:"angle sum of a quadrilateral", full:"The angles of a quadrilateral add to 360°.", w:p => `angle sum of quadrilateral ${p.q}` },
    triExt:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two interior opposite angles.", w:p => `exterior angle of △${p.t}` },
    iso:{ t:"base angles of an isosceles triangle", full:"The angles opposite the equal sides of a triangle are equal.", w:p => `base angles of isosceles △${p.t}` },
    isoS:{ t:"sides opposite equal angles", full:"The sides opposite the equal angles of a triangle are equal.", w:p => `sides opposite equal angles in △${p.t}` },
    equi:{ t:"angles of an equilateral triangle", full:"Each angle of an equilateral triangle is 60°.", w:p => `angle of equilateral △${p.t}` },
    pA:{ t:"opposite angles of a parallelogram", full:"Opposite angles of a parallelogram are equal.", w:p => `opposite angles of parallelogram ${p.q}` },
    pS:{ t:"opposite sides of a parallelogram", full:"Opposite sides of a parallelogram are equal.", w:p => `opposite sides of parallelogram ${p.q}` },
    pD:{ t:"diagonals of a parallelogram", full:"The diagonals of a parallelogram bisect each other.", w:p => `diagonals of parallelogram ${p.q} bisect each other` },
    reD:{ t:"diagonals of a rectangle", full:"The diagonals of a rectangle are equal, and bisect each other.", w:p => `diagonals of rectangle ${p.q}` },
    rS:{ t:"sides of a rhombus", full:"All four sides of a rhombus are equal.", w:p => `sides of rhombus ${p.q}` },
    rP:{ t:"diagonals of a rhombus", full:"The diagonals of a rhombus cross at 90°.", w:p => `diagonals of rhombus ${p.q} cross at 90°` },
    rB:{ t:"diagonals of a rhombus bisect its angles", full:"The diagonals of a rhombus bisect its angles.", w:p => `diagonal of rhombus ${p.q} bisects the angle` },
    kA:{ t:"equal angles of a kite", full:"In a kite, the two angles between the unequal sides are equal.", w:p => `equal angles of kite ${p.q}` }
  };
  const rzW = (r, p) => RZ[r].w(p || {});
  /* the colours of the corners, and their codes for words on the board */
  const FC = { A:"#1d4ed8", B:"#c2410c", C:"#0f766e", D:"#6d28d9", x:"#db2777" }, FK = { A:"b", B:"o", C:"t", D:"p", x:"e" };

  /* ---------------- facts about a figure ---------------- */
  const hdM = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG, md360 = d => ((d % 360) + 360) % 360;
  const hdF = (F, s) => hdM(F.p[s[0]], F.p[s[1]]), lnF = (F, s) => dist(F.p[s[0]], F.p[s[1]]);
  function anF(F, z, rf){ const h0 = hdM(F.p[z[1]], F.p[z[0]]), h1 = hdM(F.p[z[1]], F.p[z[2]]), d = md360(h1 - h0); return (d > 180) !== !!rf ? [h1, 360 - d] : [h0, d]; }
  const szF = (F, z, rf) => anF(F, z, rf)[1], mapF = (F, f) => Object.assign({}, F, { p:Object.fromEntries(Object.entries(F.p).map(([k, v]) => [k, f(v)])) });
  function figW(L, m){ const Q = [].concat(...L.map(F => Object.values(F.p || F))), x = Q.map(q => q[0]), y = Q.map(q => q[1]), W = { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }, g = Math.max(W.x1 - W.x0, W.y1 - W.y0) * (m == null ? .12 : m); return { x0:W.x0 - g, x1:W.x1 + g, y0:W.y0 - g, y1:W.y1 + g }; }
  /* where two lines cross: through p and q, and through r and s */
  const meetF = (p, q, r, s) => { const a = sb(q, p), b = sb(s, r), z = crs(a, b); return Math.abs(z) < 1e-9 ? null : add2(p, a, crs(sb(r, p), b) / z); };

  /* ---------------- drawing ---------------- */
  /* places for the words of an angle at p: from heading h, turning d. r0 what is already there (an arc), reach how far the arms go */
  function spotA(p, h, d, r0, txt, fs, reach){
    const w = txW(txt, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs));
    const at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), C_ = (d > 150 ? [at(dd), at(dd, 1.2), at(dd, -1.2)] : [at(dd), at(dd, .25), at(dd, -.25)]).concat([at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]);
    const e0 = [[h, -1], [h + d, 1]].map(([g, s]) => { const t = onS([0, 0], g, 1), m = onS([0, 0], g + 90 * s, 1), k = Math.abs(m[1]) * fs * .95 + Math.abs(m[0]) * (w / 2 + fs * .45), z = Math.max(fs * 2.3, r0 + fs * .5); return { x:p[0] + t[0] * z + m[0] * k, y:p[1] + t[1] * z + m[1] * k + fs * .35 }; }), far = dd > 5.2 * fs || dd > .74 * reach;
    const L = far ? e0.concat(C_) : C_.concat(e0); return { x:L[0].x, y:L[0].y, alts:L.slice(1) };
  }
  /* an angle: from heading h, turning d degrees anticlockwise, at the screen point p. o: c, r, n arcs, f how filled, l words, box, reach, o */
  function wedS(sp, key, p, h, d, o){
    const u = G.u, op = o.o == null ? 1 : o.o, c = o.c || COL.muted, r = o.r || u * 1.8, w = Math.max(2.2, u * .155); if(op <= 0 || d < .4) return;
    if(o.f) sp.push(rawS(key + "w", `<path d="${arcQ(p, h, d, r)}L${f1(p[0])} ${f1(p[1])}Z" fill="${c}" opacity="${o.f}"/>`, { z:1, o:op }));
    if(o.box){ const z = Math.min(u * .92, r * .7), s = onS(p, h, z), e = onS(p, h + d, z); sp.push(rawS(key + "b", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${o.c || TRC.ra}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
    else if(o.n !== 0){ let t = ""; for(let j = 0; j < (o.n || 1); j++) t += `<path d="${arcQ(p, h, d, r - j * u * .32)}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`; sp.push(rawS(key + "a", t, { z:2, o:op })); }
    if(o.l){ const fs = (o.fs || u) * .98, s = spotA(p, h, d, o.box ? u * 1.2 : o.n === 0 && !o.f ? 0 : r, o.l, fs, o.reach || 1e4); sp.push(txS(key + "l", s.x, s.y, o.l, { fs, c:o.lc || o.c || COL.line, o:op, pri:6, z:3, alts:s.alts, drop:!!o.drop })); }
  }
  /* a corner torn off: its tip at p. o: c, l its letter, o, s which way it is torn */
  function tornS(sp, key, p, h, d, r, o){
    const op = o.o == null ? 1 : o.o; if(op <= 0) return; const n = Math.max(3, Math.round(d / 9)), P = [p]; for(let i = 0; i <= n; i++) P.push(onS(p, h + d * i / n, r * (i === 0 || i === n ? 1 : 1 + .07 * Math.sin(i * 2.6 + (o.s || 0)))));
    sp.push(pgS(key + "p", P, { fill:o.f || "#fff", c:o.c, sw:Math.max(2, G.u * .14), o:op, z:o.z == null ? 2 : o.z })); sp.push(rawS(key + "t", `<path d="M${P.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}Z" fill="${o.c}" opacity=".18"/>`, { o:op, z:o.z == null ? 2 : o.z }));
    if(o.l){ const fs = Math.min(G.u * 1.05, r * .4), z = d < 27 ? r + fs * .75 : d < 34 ? r * .72 : d > 200 ? r * .5 : r * .56, t = onS(p, h + d / 2, z); sp.push(txS(key + "n", t[0], t[1] + fs * .35, o.l, { fs, c:o.c, o:op, fix:true, own:true, z:o.z == null ? 3 : o.z + 1, halo:false })); }
  }
  function figS(sp, key, V, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), q = {}, N = Object.keys(F.p), nm = F.nm || {}; if(op <= 0) return q; N.forEach(k => { q[k] = V.pt(F.p[k]); });
    const mid = N.reduce((a, k) => [a[0] + q[k][0] / N.length, a[1] + q[k][1] / N.length], [0, 0]), arms = Object.fromEntries(N.map(k => [k, []]));
    (F.fill || []).forEach(z => { const [s, c, a] = Array.isArray(z) ? z : [z]; if(a === 0) return; sp.push(pgS(key + "f" + s, [...s].map(k => q[k]), { fill:c || TRC.fill, c:"none", sw:0, o:op * (a == null ? 1 : a), z:0 })); });
    (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b0 = q[s[1]], t = e.t == null ? 1 : e.t, so = e.o == null ? 1 : e.o; if(t <= 0 || so <= 0) return; const b = lerp2(a, b0, t); arms[s[0]].push(hdS(a, b0)); if(t >= 1) arms[s[1]].push(hdS(b0, a)); sp.push(lnS(key + "s" + s, a, b, e.c || (F.t && F.t[s] ? TRC.eq : TRC.edge), { sw:lw_ * (e.w || 1), dash:e.d ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * so, z:e.z == null ? 2 : e.z })); });
    /* a point in the middle of a line keeps its letter off that line */
    N.forEach(k => { (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b = q[s[1]], p = q[k]; if(s.includes(k) || e.t < 1 || e.o <= 0) return; const L = dist(a, b), d = unit2(a, b), t = (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1], h = Math.abs((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]); if(t > 1 && t < L - 1 && h < 1) arms[k].push(hdS(p, a), hdS(p, b)); }); });
    const both = s => (F.t && F.t[s] ? 1 : 0) + (F.ar && F.ar[s] ? 2 : 0);
    Object.keys(F.t || {}).forEach(s => { if(F.t[s]) markS(sp, key + "t" + s, q[s[0]], q[s[1]], F.t[s], { o:op, c:TRC.eq, at:both(s) === 3 ? .38 : .5 }); });
    Object.keys(F.ar || {}).forEach(s => { if(F.ar[s]) markS(sp, key + "r" + s, q[s[0]], q[s[1]], F.ar[s], { o:op, arrow:1, c:PARC, at:both(s) === 3 ? .62 : F.arAt && F.arAt[s] || .52 }); });
    Object.keys(F.an || {}).forEach(z => { const e = F.an[z]; if(!e || e.o === 0) return; const [hm, d] = anF(F, z, e.rf), p = q[z[1]], la = dist(p, q[z[0]]), lb = dist(p, q[z[2]]), r = Math.min(u * 1.8 * (e.k || 1), la * .46 * Math.max(1, e.k || 1), lb * .46 * Math.max(1, e.k || 1)); wedS(sp, key + "a" + z + (e.rf ? "r" : ""), p, hm, d, Object.assign({}, e, { r, o:op * (e.o == null ? 1 : e.o), reach:Math.min(la, lb), drop:e.drop || F.dropA })); });
    Object.keys(F.sl || {}).forEach(s => { const z = F.sl[s]; if(!z) return; const [t, c, sd, z0] = Array.isArray(z) ? z : [z], a = q[s[0]], b = q[s[1]], L = dist(a, b), d = unit2(a, b), m = lerp2(a, b, z0 || .5), n0 = [-d[1], d[0]], fs = u, w = txW(t, fs), out = (n0[0] * (m[0] - mid[0]) + n0[1] * (m[1] - mid[1])) < 0 ? [-n0[0], -n0[1]] : n0, v = sd === -1 ? [-out[0], -out[1]] : out, off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (both(s) ? .75 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + d[0] * j * L, y:m[1] + v[1] * off * k + d[1] * j * L + fs * .35 }); sp.push(txS(key + "S" + s, at(1, 0).x, at(1, 0).y, t, { fs, c:c || COL.ink, o:op, pri:7, z:3, drop:!!F.dropA, alts:[at(1, .15), at(1, -.15), at(-1, 0), at(1.35, 0), at(-1, .15), at(-1, -.15), at(1.35, .2), at(1.35, -.2)] })); });
    if(F.dot) [...F.dot].forEach(k => sp.push(dotS(key + "d" + k, q[k], F.dc || TRC.edge, u * .26, { o:op, z:3 })));
    if(!o.quiet) N.forEach(k => { if(F.no && F.no.includes(k)) return; const p = q[k], fs = u * 1.12, H = (arms[k].length ? arms[k] : [hdS(p, mid)]).map(md360).sort((a, b) => a - b), gp = H.map((h, i) => [h, H.length === 1 ? 360 : md360(H[(i + 1) % H.length] - h)]).sort((a, b) => b[1] - a[1]), hd = o.hd && o.hd.includes(k), P = []; gp.slice(0, 3).forEach(([h, g], i) => { const z = Math.max(u * (hd ? 1.55 : 1.02), g < 170 ? u * .72 / Math.sin(Math.max(14, g / 2) * DEG) : 0); [1, 1.32].forEach((f, j) => { const t = onS(p, h + g / 2, z * f); P.push({ x:t[0], y:t[1] + fs * .35, pen:i * 3 + j }); }); }); const l = nm[k] || k; sp.push(txS(key + "N" + k, P[0].x, P[0].y, l, { fs, c:F.nc && F.nc[k] || COL.ink, o:op * (F.nop && F.nop[k] != null ? F.nop[k] : 1), pri:8, z:4, alts:P.slice(1) })); });
    return q;
  }
  /* a small one, for a choice */
  function thumbF(F, o){
    o = o || {}; const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:170, H:118, u:o.u || 15, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:12, y:6, w:146, h:106 }, figW([F], o.m == null ? .14 : o.m)), L = [[], [], [], [], []]; figS(sp, "t", V, F, {}); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 170 118" class="thb" role="img" aria-label="${esc(o.alt || "A figure")}">${out}</svg>`;
  }
  /* a sum in the colours of its corners, for the board: [["50°", "b"], …] and what they add to */
  const sumT = (L, tot, c) => L.map(([t, k]) => k ? `[${k}]${t}[/]` : t).join(" + ") + (tot == null ? "" : ` = ${c ? `[${c}]${tot}[/]` : tot}`);
