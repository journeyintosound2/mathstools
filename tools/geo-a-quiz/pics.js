/* =====================================================================
   PICTURES ON THE CARD (tools/geo-a-quiz/pics.js; shared with the
   worksheet). The figures themselves come from the teaching tool's own
   board (ePic); these are the pictures the tool doesn't draw as a still:
     GF.grid   a shape and a centre O on a grid (an enlargement): rays,
               the image, a point to click (where a corner goes), the
               key. Model points are lattice steps from O, y up.
     GF.plan   a plan (the tool's PLANS: a backyard, a unit, a park map)
               with the side to measure marked, the scale and its scale
               bar, and a ruler to drag (drawn in the plan's centimetres,
               so it measures the plan exactly). On paper the plan is
               printed at its real size: 1 cm on the plan is 1 cm.
     GF.tris   two triangles from their side lengths (is it similar?).
   Colours are the tool's: the shape grey, the image and the scale factor
   teal, the side to find pink, the answer green.
   ===================================================================== */
const GF = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", grid2:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.14)", unk:"#db2777", red:"#dc2626", k:"#0d9488", kD:"#0f766e", kF:"rgba(13,148,136,.13)",
    oF:"rgba(100,116,139,.13)", ray:"#94a3b8", blue:"#1d4ed8", orange:"#c2410c" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pts = ps => ps.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
  const cenOf = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="${o.a || "middle"}" font-size="${f1(fs)}"${o.it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}${o.halo ? ' stroke="#fff" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round"' : ""}>${escT(s)}</text>`;
  };

  /* ---------------- an enlargement on a grid ----------------
     o: { P:[[x, y]…] the shape's corners as steps from O, L:["A", …], k:{v}, rays, image (draw it), imageDash,
          ask (the corner whose image is clicked), sel:[x, y] (the point chosen), selBad, right (the right point, shown after),
          done:[i…] (image corners already drawn), W, H (px; or mm on paper), paper, cursor:[x, y] }
     Returns { svg, g } where g maps a lattice point to the picture: g.X(x), g.Y(y), g.s (one step) */
  function gridGeo(o){
    const k = o.k.v, I = o.P.map(p => [p[0] * k, p[1] * k]);
    const all = o.P.concat(I, [[0, 0]]).concat(o.extra || []);
    let i0 = Math.floor(Math.min(...all.map(p => p[0]))) - 1, i1 = Math.ceil(Math.max(...all.map(p => p[0]))) + 1;
    let j0 = Math.floor(Math.min(...all.map(p => p[1]))) - 1, j1 = Math.ceil(Math.max(...all.map(p => p[1]))) + 1;
    /* room for the corners' letters: half a step all round */
    const W = o.W || 460, H = o.H || 300, pad = o.paper ? 1.5 : 10;
    const s = Math.min((W - 2 * pad) / (i1 - i0), (H - 2 * pad) / (j1 - j0));
    const ww = (i1 - i0) * s + 2 * pad, hh = (j1 - j0) * s + 2 * pad;
    const X = x => pad + (x - i0) * s, Y = y => pad + (j1 - y) * s;
    return { k, I, i0, i1, j0, j1, s, W:ww, H:hh, X, Y, pad, inv:(px, py) => [Math.round((px - pad) / s + i0), Math.round(j1 - (py - pad) / s)] };
  }
  function grid(o){
    const g = gridGeo(o), s = g.s, X = g.X, Y = g.Y, P = o.P, I = g.I, L = o.L || [];
    const fs = clampN(s * (o.paper ? .78 : .74), o.paper ? 3.4 : 12, o.paper ? 4.4 : 17), sw = o.paper ? .35 : 1.6;
    let h = `<rect x="${f1(X(g.i0))}" y="${f1(Y(g.j1))}" width="${f1((g.i1 - g.i0) * s)}" height="${f1((g.j1 - g.j0) * s)}" fill="#fff"/>`;
    let d = "";
    for(let i = g.i0; i <= g.i1; i++) d += `M${f1(X(i))} ${f1(Y(g.j0))}V${f1(Y(g.j1))}`;
    for(let j = g.j0; j <= g.j1; j++) d += `M${f1(X(g.i0))} ${f1(Y(j))}H${f1(X(g.i1))}`;
    h += `<path d="${d}" fill="none" stroke="${o.paper ? "#b8c2cf" : COL.grid2}" stroke-width="${o.paper ? .18 : 1}"/>`;
    const PP = P.map(p => [X(p[0]), Y(p[1])]), II = I.map(p => [X(p[0]), Y(p[1])]), O = [X(0), Y(0)];
    /* rays from O through each corner, out past the image */
    if(o.rays){
      /* the rays stop at the edge of the grid */
      const cid = "gfc" + (++CLIP);
      h += `<clipPath id="${cid}"><rect x="${f1(X(g.i0))}" y="${f1(Y(g.j1))}" width="${f1((g.i1 - g.i0) * s)}" height="${f1((g.j1 - g.j0) * s)}"/></clipPath><g clip-path="url(#${cid})">`;
      const far = Math.max(1.12, g.k * 1.12);
      P.forEach((p, i) => { const e = [X(p[0] * far), Y(p[1] * far)], q = [X(p[0] * (g.k > 1 ? 1 : 1.12)), Y(p[1] * (g.k > 1 ? 1 : 1.12))];
        h += `<line x1="${f1(O[0])}" y1="${f1(O[1])}" x2="${f1(g.k > 1 ? e[0] : q[0])}" y2="${f1(g.k > 1 ? e[1] : q[1])}" stroke="${COL.ray}" stroke-width="${o.paper ? .3 : 1.4}" stroke-dasharray="${o.paper ? "1.2 1" : "5 5"}"/>`; });
      h += `</g>`;
    }
    /* the shape */
    h += `<polygon points="${pts(PP)}" fill="${o.paper ? "rgba(100,116,139,.12)" : COL.oF}" stroke="${COL.line}" stroke-width="${f1(sw * 1.4)}" stroke-linejoin="round"/>`;
    /* the image: all of it (the key, or a picture to read), or the corners already placed */
    if(o.image) h += `<polygon points="${pts(II)}" fill="${COL.kF}" stroke="${COL.k}" stroke-width="${f1(sw * 1.5)}" stroke-linejoin="round"${o.imageDash ? ` stroke-dasharray="${o.paper ? "1.6 1.1" : "7 5"}"` : ""}/>`;
    /* letters at the corners, pushed away from the middle of the figure */
    /* the letters are placed together so two never sit on top of each other (an image corner on a side of the shape) */
    const LB = [];
    const lab = (Q, names, col, prime) => { const c = cenOf(Q); Q.forEach((q, i) => { if(!names[i]) return; const n = nrm([q[0] - c[0], q[1] - c[1]]), d = fs * .9; LB.push({ x:q[0] + n[0] * d, y:q[1] + n[1] * d, q, n, t:names[i] + (prime ? "′" : ""), col }); }); };
    lab(PP, L, COL.ink, false);
    if(o.image && o.imageLabels !== false) lab(II, L, COL.kD, true);
    const near = (a, b) => Math.abs(a.x - b.x) < fs * (a.t.length + b.t.length) * .36 + 2 && Math.abs(a.y - b.y) < fs * .95;
    for(let pass = 0; pass < 4; pass++) LB.forEach((a, i) => LB.forEach((b, j) => { if(j <= i || !near(a, b)) return;
      /* the later letter steps further out from its corner, or round it if that doesn't clear */
      const m = b, k = pass < 2 ? 1.75 + pass * .5 : 1;
      const dir = pass < 2 ? m.n : nrm([m.n[1], -m.n[0]]);
      m.x = m.q[0] + dir[0] * fs * .9 * k; m.y = m.q[1] + dir[1] * fs * .9 * k; }));
    LB.forEach(a => { h += tx(a.x, a.y, a.t, fs, a.col, { w:o.paper ? 700 : 800, cls:"ptL", halo:true }); });
    /* O */
    h += `<circle cx="${f1(O[0])}" cy="${f1(O[1])}" r="${f1(o.paper ? 1 : 4.6)}" fill="${COL.ink}"/>` + tx(O[0] - fs * .7, O[1] + fs * .7, "O", fs, COL.ink, { w:800, cls:"ptL", halo:true });
    /* the corner to place: its ray from O, the point chosen, the right one after */
    if(o.ask != null){
      const sel = o.sel;
      if(sel){ const q = [X(sel[0]), Y(sel[1])], col = o.selBad ? COL.red : COL.k;
        h += `<line x1="${f1(O[0])}" y1="${f1(O[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="1.6" stroke-dasharray="4 4"/>`
          + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.5" fill="${col}" stroke="#fff" stroke-width="2"/>` + tx(q[0] + fs * .8, q[1] - fs * .7, L[o.ask] + "′", fs, col, { w:800, cls:"ptL", halo:true }); }
      if(o.right && !(sel && sel[0] === o.right[0] && sel[1] === o.right[1])){ const q = [X(o.right[0]), Y(o.right[1])];
        h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="7" fill="${COL.ans}" stroke="#fff" stroke-width="2"/>` + tx(q[0] + fs * .8, q[1] + fs * .8, L[o.ask] + "′", fs, COL.ans, { w:800, cls:"ptL", halo:true }); }
      if(o.cursor){ const q = [X(o.cursor[0]), Y(o.cursor[1])]; h += `<circle class="gCur" cx="${f1(q[0])}" cy="${f1(q[1])}" r="9" fill="none" stroke="#f59e0b" stroke-width="2.6"/>`; }
    }
    /* the image corners already placed (a corner at a time) */
    (o.done || []).forEach(i => { const q = II[i]; h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${o.paper ? 1 : 5}" fill="${COL.k}"/>` + tx(q[0] + fs * .8, q[1] - fs * .7, L[i] + "′", fs, COL.kD, { w:800, cls:"ptL", halo:true }); });
    const cls = o.paper ? "pcPic gfGrid" : "pcPic gfGrid" + (o.ask != null && o.pick ? " picking" : "");
    const svg = `<svg class="${cls}" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}"${o.paper ? ` width="${f1(g.W)}mm" height="${f1(g.H)}mm"` : ""} role="img" aria-label="${escT(o.aria || "A shape and a centre O on a grid")}">${h}</svg>`;
    return { svg, g };
  }
  const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let CLIP = 0;

  /* ---------------- a plan, with a ruler ----------------
     o: { plan (PLANS entry), n (the scale), edge (the side to measure, or null), mark:"name"|"bold"|"none",
          scale:true (the words), bar:true (the scale bar), ruler:{ x, y, a } (cm, from the plan's bottom left; degrees),
          s (px for 1 cm; on paper 10 = 1 mm a unit), paper, lenLabel (a length written on the side), answer (the key) } */
  function planGeo(o){
    const P = o.plan, s = o.s || 38, pad = o.paper ? 3 : 12;
    const below = (o.bar || o.scale) ? 1.9 : .5;
    const ruler = o.ruler ? 2.6 : 0;
    const wcm = o.ruler ? Math.max(P.w, RUL.len - RUL.z + .5) : P.w;
    const W = wcm * s + 2 * pad, H = (P.h + below + ruler) * s + 2 * pad;
    const X = x => pad + x * s, Y = y => pad + (P.h - y) * s;
    return { s, pad, W, H, X, Y, P, toCm:(px, py) => [(px - pad) / s, P.h - (py - pad) / s] };
  }
  function plan(o){
    const g = planGeo(o), P = o.plan, s = g.s, X = g.X, Y = g.Y, paper = !!o.paper;
    const fs = paper ? 2.9 : clampN(s * .34, 11, 14), sw = paper ? .3 : 1.6;
    let h = "";
    P.items.forEach(it => {
      if(it.t === "rect"){
        h += `<rect x="${f1(X(it.x))}" y="${f1(Y(it.y + it.h))}" width="${f1(it.w * s)}" height="${f1(it.h * s)}" fill="${o.bw ? "#fff" : it.fill}" stroke="${o.bw ? "#334155" : it.c}" stroke-width="${f1(sw)}"/>`;
        if(it.lab) h += tx(X(it.x + it.w / 2), Y(it.y + it.h / 2), it.lab, fs, o.bw ? "#334155" : it.c, { w:700, cls:"ui" });
      } else if(it.t === "poly"){
        h += `<polygon points="${pts(it.pts.map(p => [X(p[0]), Y(p[1])]))}" fill="${o.bw ? "#fff" : it.fill}" stroke="${o.bw ? "#334155" : it.c}" stroke-width="${f1(sw)}"/>`;
        const c = cenOf(it.pts); h += tx(X(c[0]), Y(c[1]), it.lab, fs, o.bw ? "#334155" : it.c, { w:700, cls:"ui" });
      } else if(it.t === "dot"){
        h += `<circle cx="${f1(X(it.x))}" cy="${f1(Y(it.y))}" r="${paper ? 1.1 : 4.5}" fill="#166534"/>` + tx(X(it.x) + fs * .5, Y(it.y) - fs * .7, it.lab, fs, "#166534", { w:700, cls:"ui", a:"start", halo:true });
      }
    });
    if(P.items.some(it => it.t === "dot")) P.edges.forEach(e => { h += `<line x1="${f1(X(e.a[0]))}" y1="${f1(Y(e.a[1]))}" x2="${f1(X(e.b[0]))}" y2="${f1(Y(e.b[1]))}" stroke="#a16207" stroke-width="${f1(sw * 1.1)}" stroke-dasharray="${e.diag ? (paper ? ".6 1.4" : "2 5") : (paper ? "1.8 1.2" : "6 4")}"/>`; });
    /* the side to measure: bold, pink, with a small bar at each end */
    if(o.edge){
      const e = o.edge, a = [X(e.a[0]), Y(e.a[1])], b = [X(e.b[0]), Y(e.b[1])], d = nrm([b[0] - a[0], b[1] - a[1]]), n = [-d[1], d[0]], t = paper ? 1.4 : 6;
      const col = o.answer ? COL.ans : COL.unk;
      h += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${f1(paper ? .7 : 4.2)}" stroke-linecap="round"/>`;
      h += `<path d="M${f1(a[0] - n[0] * t)} ${f1(a[1] - n[1] * t)}L${f1(a[0] + n[0] * t)} ${f1(a[1] + n[1] * t)}M${f1(b[0] - n[0] * t)} ${f1(b[1] - n[1] * t)}L${f1(b[0] + n[0] * t)} ${f1(b[1] + n[1] * t)}" stroke="${col}" stroke-width="${f1(paper ? .5 : 2)}"/>`;
      if(o.lenLabel){ const sd = e.side || -1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nn = [n[0] * -sd, n[1] * -sd]; const off = fs * 1.1;
        h += tx(m[0] + nn[0] * off * (Math.abs(nn[0]) > .5 ? 1.6 : 1), m[1] + nn[1] * off, o.lenLabel, fs * 1.05, col, { w:800, cls:"ui", halo:true }); }
    }
    /* the scale and its bar, under the plan */
    if(o.scale || o.bar){
      const y0 = P.h - P.h - .75 - .3, one = o.one;
      if(o.bar){
        const segs = 3;
        for(let i = 0; i < segs; i++) h += `<rect x="${f1(X(i))}" y="${f1(Y(y0 + .28))}" width="${f1(s)}" height="${f1(.28 * s)}" fill="${i % 2 ? "#fff" : "#334155"}" stroke="#334155" stroke-width="${f1(sw * .7)}"/>`;
        for(let i = 0; i <= segs; i++) h += tx(X(i), Y(y0 - .3), i ? o.barLab(i) : "0", fs * .85, COL.line, { cls:"ui" });
      }
      if(o.scale) h += tx(X(o.bar ? 3.6 : 0), Y(y0 + .14), `Scale ${o.scaleText}`, fs * 1.05, COL.ink, { w:800, cls:"ui", a:"start" });
    }
    if(o.ruler) h += rulerSVG(g, o.ruler, o);
    const svg = `<svg class="pcPic gfPlan" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}"${paper ? ` width="${f1(g.W)}mm" height="${f1(g.H)}mm"` : ""} role="img" aria-label="${escT(o.aria || P.title)}">${h}</svg>`;
    return { svg, g };
  }
  /* the ruler: 10 cm, a tick every millimetre, the numbers every centimetre; r = { x, y, a } is where its 0 is (cm) and its angle */
  const RUL = { len:11.6, w:1.05, z:.3 };
  function rulerSVG(g, r, o){
    const s = g.s, x = g.X(r.x), y = g.Y(r.y), a = -(r.a || 0);
    let t = `<g class="ruler${o.rulerOn ? " on" : ""}" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" tabindex="0" role="slider" aria-label="A ruler: drag it, turn it with the round handle (or R), move it with the arrow keys">`;
    t += `<rect class="rBody" x="${f1(-RUL.z * s)}" y="0" width="${f1(RUL.len * s)}" height="${f1(RUL.w * s)}" rx="4" fill="rgba(254,240,138,.78)" stroke="#a16207" stroke-width="1.2"/>`;
    let d = "";
    for(let m = 0; m <= 100; m++){ const xx = m / 10 * s, L = m % 10 === 0 ? .36 : m % 5 === 0 ? .25 : .15; d += `M${f1(xx)} 0V${f1(L * s)}`; }
    t += `<path d="${d}" stroke="#713f12" stroke-width="1" fill="none"/>`;
    for(let c = 0; c <= 10; c++) t += `<text x="${f1(c * s)}" y="${f1(.68 * s)}" text-anchor="middle" font-size="${f1(Math.min(13, s * .3))}" fill="#713f12" class="ui" font-weight="700">${c}</text>`;
    t += `<text x="${f1(10.38 * s)}" y="${f1(.92 * s)}" text-anchor="middle" font-size="${f1(Math.min(10, s * .22))}" fill="#713f12" class="ui">cm</text>`;
    /* the turning knob hangs below the middle of the ruler: in reach wherever the ruler lies, and clear of the numbers */
    const kx = 5.5 * s, ky = (RUL.w + .34) * s, kr = Math.max(10, .3 * s);
    t += `<path d="M${f1(kx - kr * .55)} ${f1(RUL.w * s - 1)}L${f1(kx + kr * .55)} ${f1(RUL.w * s - 1)}L${f1(kx + kr * .35)} ${f1(ky - kr * .6)}L${f1(kx - kr * .35)} ${f1(ky - kr * .6)}z" fill="rgba(254,240,138,.95)" stroke="#a16207" stroke-width="1.2"/>`
      + `<circle class="rTurn" cx="${f1(kx)}" cy="${f1(ky)}" r="${f1(kr)}" fill="#fff" stroke="#a16207" stroke-width="2"/>`
      + `<path d="M${f1(kx - kr * .45)} ${f1(ky - kr * .1)}a${f1(kr * .5)} ${f1(kr * .5)} 0 1 1 ${f1(kr * .16)} ${f1(kr * .52)}" fill="none" stroke="#a16207" stroke-width="1.6" pointer-events="none"/>`
      + `<path d="M${f1(kx - kr * .62)} ${f1(ky - kr * .32)}l${f1(kr * .17)} ${f1(kr * .3)}l${f1(kr * .2)} ${f1(-kr * .26)}" fill="none" stroke="#a16207" stroke-width="1.6" pointer-events="none"/>`;
    return t + `</g>`;
  }

  /* ---------------- two triangles from their side lengths ----------------
     A, B: [a, b, c] (the three sides); labels drawn on the sides; letters optional */
  function tris(A, B, o){
    o = o || {};
    const mk = s => { const [a, b, c] = s; const x = (c * c + b * b - a * a) / (2 * c), y = Math.sqrt(Math.max(0, b * b - x * x)); return [[0, 0], [c, 0], [x, y]]; };
    const T1 = mk(A), T2 = mk(B);
    const W = o.W || 460, H = o.H || 220, gap = 50, pad = 26;
    const span = t => [Math.min(...t.map(p => p[0])), Math.max(...t.map(p => p[0])), Math.max(...t.map(p => p[1]))];
    const s1 = span(T1), s2 = span(T2);
    const sc = Math.min((W - 2 * pad - gap) / ((s1[1] - s1[0]) + (s2[1] - s2[0])), (H - 2 * pad - 14) / Math.max(s1[2], s2[2]));
    const place = (T, sp, x0) => T.map(p => [x0 + (p[0] - sp[0]) * sc, H - pad - p[1] * sc]);
    const P1 = place(T1, s1, pad), P2 = place(T2, s2, pad + (s1[1] - s1[0]) * sc + gap);
    const fs = 14;
    let h = "";
    const draw = (Q, sides, names) => {
      h += `<polygon points="${pts(Q)}" fill="rgba(100,116,139,.1)" stroke="${COL.line}" stroke-width="2" stroke-linejoin="round"/>`;
      const c = cenOf(Q);
      /* side i: c = AB (0→1), a = BC (1→2), b = CA (2→0) */
      [[0, 1, sides[2]], [1, 2, sides[0]], [2, 0, sides[1]]].forEach(([i, j, v]) => {
        const m = [(Q[i][0] + Q[j][0]) / 2, (Q[i][1] + Q[j][1]) / 2], d = nrm([Q[j][0] - Q[i][0], Q[j][1] - Q[i][1]]); let n = [-d[1], d[0]];
        if((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
        const lab = typeof v === "number" ? vs(v) : v;
        h += tx(m[0] + n[0] * fs * 1.05, m[1] + n[1] * fs * .95, lab, fs, COL.ink, { w:700, halo:true });
      });
      if(names) Q.forEach((q, i) => { const n = nrm([q[0] - c[0], q[1] - c[1]]); h += tx(q[0] + n[0] * fs * .9, q[1] + n[1] * fs * .9, names[i], fs, COL.ink, { w:800, cls:"ptL", halo:true }); });
    };
    draw(P1, A, o.L1); draw(P2, B, o.L2);
    return `<svg class="pcPic gfTris" viewBox="0 0 ${W} ${H}"${o.paper ? ` width="${o.mm || 110}mm" height="${f1((o.mm || 110) * H / W)}mm"` : ""} role="img" aria-label="Two triangles with their side lengths">${h}</svg>`;
  }
  return { COL, grid, gridGeo, plan, planGeo, rulerSVG, RUL, tris };
})();
