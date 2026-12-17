/* =====================================================================
   PICTURES (tools/trig-c-quiz/pics.js), shared by the quizzes and the
   worksheets. Drawn in px from the teaching tools' own geometry:
   PC.solid  a box, square pyramid or triangular prism (Inside the Box's
             solids, seen from the front right with the tool's camera),
             hidden edges dashed, lengths on the edges, a line to find in
             pink, an angle θ, and corners to click (the quiz's "find the
             triangle"), with the triangle shaded once it is found.
   PC.tri    a triangle (Any Triangle's solved triangle), its corners
             lettered, the sides and angles it gives, the one to find.
   ===================================================================== */
const PC = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", hid:"#94a3b8", unk:"#db2777", ang:"#7c3aed", flr:"#0e7490", tri:"#16a34a", triF:"rgba(22,163,74,.16)",
    pick:"#7c3aed", pickF:"#ede9fe", face:"rgba(148,163,184,.10)", hyp:"#0f172a" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
  const len = a => Math.hypot(a[0], a[1]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  /* a label: italic letters in ‹…› (as the tools' board), a halo so lines don't cut it */
  const txt = (x, y, s, o) => {
    o = o || {};
    const fs = o.fs || 16, c = o.c || COL.ink, w = o.w || 600, it = o.it ? ` font-style="italic"` : "", fam = o.math ? ` font-family="var(--mathFont, 'Cambria Math', Cambria, 'STIX Two Math', serif)"` : "";
    const body = esc(s).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`);
    return `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${fs}" font-weight="${w}" text-anchor="${o.a || "middle"}" fill="${c}"${it}${fam} stroke="#fff" stroke-width="${o.halo === false ? 0 : 4}" stroke-linejoin="round" paint-order="stroke">${body}</text>`;
  };
  /* ---------------- the solid ---------------- */
  /* o: { R (Inside the Box's derive), view ("fr" | "fl"), W, H, fs, lab:[{ a, b, t, c }] (lengths on lines), lines:[{ a, b, c, w, dash }] (extra lines),
          arc:{ v, p, q, t, c } (an angle at v between vp and vq), pick:{ on, picked:[] } (corners to click), tri:{ pts:[a, b, c], ra } (a triangle shaded),
          aria } */
  function solid(o){
    const R = o.R, sol = R.sol, E = ENG.itb, cam = E.camOf(E.VIEWS[o.view || "fr"]), P = sol.P, ctr = sol.ctr;
    const W = o.W || 360, H = o.H || 250, fs = o.fs || 15, pad = o.pad != null ? o.pad : 30;
    const raw = {};
    Object.keys(P).forEach(k => { const d = E.V3.sub(P[k], ctr); raw[k] = [E.V3.dot(d, cam.r), -E.V3.dot(d, cam.up)]; });
    const keys = (sol.corners || []).concat(sol.picks || []).filter((k, i, a) => a.indexOf(k) === i && raw[k]);
    const xs = keys.map(k => raw[k][0]), ys = keys.map(k => raw[k][1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 - y0 * s;
    const p = {}; Object.keys(raw).forEach(k => { p[k] = [ox + raw[k][0] * s, oy + raw[k][1] * s]; });
    const cen = keys.reduce((a, k) => add(a, p[k]), [0, 0]).map(v => v / keys.length);
    const seen = sol.fn.map(n => E.V3.dot(n, cam.c) > 1e-6);
    let h = `<svg class="pcPic pcSolid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A solid")}">`;
    /* faces we can see: a faint fill so the solid reads as solid */
    sol.faces.forEach((f, i) => { if(seen[i]) h += `<polygon points="${f.map(k => p[k].map(f1).join(",")).join(" ")}" fill="${COL.face}" stroke="none"/>`; });
    /* a triangle found: shaded under the edges */
    if(o.tri) h += `<polygon points="${o.tri.pts.map(k => p[k].map(f1).join(",")).join(" ")}" fill="${COL.triF}" stroke="${COL.tri}" stroke-width="3" stroke-linejoin="round"/>`;
    /* edges: hidden ones dashed */
    sol.edges.forEach(e => {
      const vis = e.f.some(i => seen[i]), a = p[e.a], b = p[e.b];
      h += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${vis ? COL.ink : COL.hid}" stroke-width="${vis ? 2.2 : 1.6}"${vis ? "" : ` stroke-dasharray="6 5"`} stroke-linecap="round"/>`;
    });
    (o.lines || []).forEach(L => {
      const a = p[L.a], b = p[L.b];
      h += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${L.c || COL.unk}" stroke-width="${L.w || 3.2}"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""} stroke-linecap="round"/>`;
    });
    /* the right angle of the triangle: a little square drawn along its two sides, so it looks right in the picture */
    if(o.tri && o.tri.ra){
      const v = o.tri.ra, [m, n] = o.tri.pts.filter(k => k !== v), u1 = nrm(sub(p[m], p[v])), u2 = nrm(sub(p[n], p[v])), k = 11;
      const q1 = add(p[v], mul(u1, k)), q2 = add(add(p[v], mul(u1, k)), mul(u2, k)), q3 = add(p[v], mul(u2, k));
      h += `<polyline points="${[q1, q2, q3].map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.tri}" stroke-width="2"/>`;
    }
    if(o.arc){
      const A = o.arc, v = p[A.v], u1 = nrm(sub(p[A.p], v)), u2 = nrm(sub(p[A.q], v)), r = A.r || 26;
      const a1 = Math.atan2(u1[1], u1[0]), a2 = Math.atan2(u2[1], u2[0]);
      let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
      const st = add(v, mul(u1, r)), en = add(v, mul(u2, r)), sw = d > 0 ? 1 : 0;
      h += `<path d="M${f1(st[0])} ${f1(st[1])} A${r} ${r} 0 0 ${sw} ${f1(en[0])} ${f1(en[1])}" fill="none" stroke="${A.c || COL.ang}" stroke-width="2.2"/>`;
      const bi = nrm(add(u1, u2)), lp = add(v, mul(bi[0] || bi[1] ? bi : [1, 0], r + fs * .9));
      h += txt(lp[0], lp[1], A.t || "θ", { fs:fs + 1, c:A.c || COL.ang, it:true, math:true });
    }
    (o.lab || []).forEach(L => {
      const a = p[L.a], b = p[L.b], m = add(a, mul(sub(b, a), L.at == null ? .5 : L.at)), d = nrm(sub(b, a)); let nn = [-d[1], d[0]];
      if((m[0] - cen[0]) * nn[0] + (m[1] - cen[1]) * nn[1] < 0) nn = mul(nn, -1);
      if(L.in) nn = mul(nn, -1);
      /* clear of the line: a label beside an upright edge needs half its own width, one above a level edge only its height */
      const tw = String(L.t).length * fs * .5, gap = fs * .62 + Math.abs(nn[0]) * tw / 2 + Math.abs(nn[1]) * fs * .42;
      const q = add(m, mul(nn, L.off ? fs * L.off : gap));
      h += txt(q[0], q[1], L.t, { fs, c:L.c || COL.ink, w:L.c ? 800 : 600 });
    });
    /* the corners: lettered; clickable when picking */
    const picked = o.pick ? (o.pick.picked || []) : [];
    keys.forEach(k => {
      const q = p[k], dd = sub(q, cen), far = len(dd) > 12;
      let off = far ? mul(nrm(dd), fs * 1.15) : [fs * .9, fs * 1.0];
      /* the tent's M sits on AB, where the width is written: its letter goes along the edge towards B */
      if(k === "M" && R.solK === "tent"){ const e = nrm(sub(p.B, p.A)); let nn = [-e[1], e[0]]; if(nn[1] < 0) nn = mul(nn, -1); off = add(mul(e, fs * .85), mul(nn, fs * .8)); }
      if(o.pick && o.pick.on){
        const on = picked.includes(k);
        h += `<g class="pkC${on ? " on" : ""}" data-c="${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="Corner ${k}"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="15" fill="${on ? COL.pickF : "rgba(255,255,255,.01)"}" stroke="${on ? COL.pick : "transparent"}" stroke-width="2.4"/>`
          + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${on ? 5 : 3.6}" fill="${on ? COL.pick : COL.ink}"/></g>`;
      } else h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${COL.ink}"/>`;
      const lc = picked.includes(k) ? COL.pick : (o.tri && o.tri.pts.includes(k)) ? COL.tri : COL.ink;
      h += txt(q[0] + off[0], q[1] + off[1], k, { fs:fs + 1, c:lc, w:800, it:true, math:true });
    });
    return h + `</svg>`;
  }
  /* which lengths the question gives, on which lines, for each kind of question (Inside the Box's kinds) */
  function solidLabels(R, o){
    o = o || {};
    const d = R.d, u = R.u, k = R.kind, U = v => `${ENG.itb.vs(v)} ${u}`, L = [], lines = [];
    let arc = null;
    const tgt = (a, b) => lines.push({ a, b }), flr = (a, b) => lines.push({ a, b, c:COL.flr, w:2.4, dash:"6 4" }), up = (a, b) => lines.push({ a, b, c:COL.ink, w:1.8, dash:"7 5" });
    if(R.solK === "box"){
      L.push({ a:"A", b:"B", t:U(d.l) }, { a:"B", b:"C", t:U(d.w) }, { a:"C", b:"G", t:U(d.h) });
      if(o.first) tgt("A", "C");
      else if(k === "boxD") tgt("A", "G");
      else if(k === "boxA"){ lines.push({ a:"A", b:"G", c:COL.ink, w:2.6 }); flr("A", "C"); arc = { v:"A", p:"C", q:"G" }; }
    } else if(R.solK === "pyr"){
      L.push({ a:"A", b:"B", t:U(d.s) });
      /* the sloping edge is written outside the pyramid, on the face VBC side; the height low on VO, clear of V's edges */
      if(k === "pyrH"){ L.push({ a:"V", b:"B", t:U(d.e), at:.42 }); if(!o.first) lines.push({ a:"V", b:"O", dash:"7 5" }); }
      else { L.push({ a:"V", b:"O", t:U(d.h), in:true, at:.58 }); up("V", "O"); }
      if(o.first) tgt("A", "C");
      else if(k === "pyrE") tgt("V", "B");
      else if(k === "pyrA"){ lines.push({ a:"V", b:"A", c:COL.ink, w:2.6 }); flr("O", "A"); arc = { v:"A", p:"O", q:"V" }; }
      else if(k === "pyrF"){ lines.push({ a:"V", b:"M", c:COL.ink, w:2.6 }); flr("O", "M"); arc = { v:"M", p:"O", q:"V" }; }
    } else if(R.solK === "tent"){
      /* M, the middle of AB, has its own letter: the width goes between A and M, the height low on MC, clear of the line over the roof */
      L.push({ a:"A", b:"B", t:U(d.w), at:.24 }, { a:"M", b:"C", t:U(d.h), in:true, at:.3 });
      if(k !== "tentA" || o.first) L.push({ a:"B", b:"E", t:U(d.L) });
      up("M", "C");
      if(o.first) tgt("A", "C");
      else if(k === "tentD") tgt("A", "F");
      else if(k === "tentA"){ flr("A", "M"); arc = { v:"A", p:"M", q:"C" }; }
    }
    if(o.noLengths) L.length = 0;
    return { lab:L, lines, arc };
  }
  /* ---------------- the triangle ---------------- */
  /* o: { R (Any Triangle's derive, with R.t), base:[P, Q] (the corners along the bottom), below, W, H, fs, show:"given" (the pieces the question
          gives) | "names" (the sides by their small letters), unk:"x" | "θ" | "?" (the piece to find), mark:{ s:[roles], a:[roles] } (picked out in colour),
          noVals (letters only), aria } */
  function tri(o){
    const A = ENG.any, R = o.R, t = R.t, g = R.g || {}, ROLES = ["L", "R", "T"];
    /* the longest side lies along the bottom, as a textbook draws it: the triangle is as wide as it can be, and both angles on the base are acute */
    const longest = ROLES.reduce((m, r) => t.s[r] > t.s[m] ? r : m, "T");
    const base = o.base || ROLES.filter(r => r !== longest), M = A.placeTri(t, base[0], base[1], !!o.below);
    const xs = ROLES.map(r => M[r][0]), ys = ROLES.map(r => M[r][1]);
    const W = o.W || 380, H = o.H || 200, fs = o.fs || 15, pad = o.pad || 36;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H + (y1 - y0) * s) / 2 + y0 * s, PT = q => [ox + q[0] * s, oy - q[1] * s];
    const p = { L:PT(M.L), R:PT(M.R), T:PT(M.T) }, cen = [(p.L[0] + p.R[0] + p.T[0]) / 3, (p.L[1] + p.R[1] + p.T[1]) / 3];
    const OPP = { L:["R", "T"], R:["L", "T"], T:["L", "R"] }, mark = o.mark || {}, u = R.u || "";
    let h = `<svg class="pcPic pcTri" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A triangle")}">`;
    h += `<polygon points="${ROLES.map(r => p[r].map(f1).join(",")).join(" ")}" fill="rgba(148,163,184,.12)" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const unk = o.unk || "?", f = R.f || "";
    /* the sides: a value, the side's small letter, or the one to find */
    if(!o.bare) ROLES.forEach(r => {
      const [a, b] = OPP[r], m = mul(add(p[a], p[b]), .5), d = nrm(sub(p[b], p[a]));
      let nn = [-d[1], d[0]]; if((m[0] - cen[0]) * nn[0] + (m[1] - cen[1]) * nn[1] < 0) nn = mul(nn, -1);
      const isF = f === "s" + r, known = g["s" + r] != null;
      if(mark.s && mark.s.includes(r)) h += `<line x1="${f1(p[a][0])}" y1="${f1(p[a][1])}" x2="${f1(p[b][0])}" y2="${f1(p[b][1])}" stroke="${COL.unk}" stroke-width="4.2" stroke-linecap="round"/>`;
      let lab = "", c = COL.ink, it = false;
      if(o.show === "names") { lab = `‹${R.n(r)}›`; c = mark.s && mark.s.includes(r) ? COL.unk : COL.ink; }
      else if(isF){ lab = o.keyVal != null ? o.keyVal : unk === "x" ? "‹x›" : unk; c = o.keyVal != null ? "#15803d" : COL.unk; it = false; }
      else if(known && !o.noVals) lab = `${ENG.any.vs(g["s" + r])} ${u}`;
      if(lab){ const q = add(m, mul(nn, fs * 1.1)); h += txt(q[0], q[1], lab, { fs, c, it }); }
    });
    /* the angles: an arc and a value inside, or θ for the one to find */
    ROLES.forEach(r => {
      const v = p[r], [a, b] = OPP[r], u1 = nrm(sub(p[a], v)), u2 = nrm(sub(p[b], v));
      const isF = f === "a" + r, known = g["a" + r] != null, mk = mark.a && mark.a.includes(r);
      const ang = t.a[r];
      if(!o.bare && (known || isF || mk)){
        const rr = Math.max(16, Math.min(30, 26 * (ang < 35 ? 1.25 : 1)));
        if(Math.abs(ang - 90) < 1e-6 && known){
          const k = 12, q1 = add(v, mul(u1, k)), q2 = add(q1, mul(u2, k)), q3 = add(v, mul(u2, k));
          h += `<polyline points="${[q1, q2, q3].map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.8"/>`;
        } else {
          const st = add(v, mul(u1, rr)), en = add(v, mul(u2, rr));
          const cr = u1[0] * u2[1] - u1[1] * u2[0];
          h += `<path d="M${f1(st[0])} ${f1(st[1])} A${rr} ${rr} 0 0 ${cr > 0 ? 1 : 0} ${f1(en[0])} ${f1(en[1])}" fill="none" stroke="${isF || mk ? COL.unk : COL.ang}" stroke-width="2"/>`;
          const bi = nrm(add(u1, u2)), dist = rr + fs * (ang < 40 ? 1.45 : 1.05), q = add(v, mul(bi, dist));
          const lab = isF ? (o.keyVal != null ? o.keyVal : unk === "x" || unk === "?" ? "‹θ›" : unk) : known && !o.noVals ? `${ENG.any.vs(g["a" + r])}°` : "";
          if(lab) h += txt(q[0], q[1], lab, { fs:fs - 1, c:isF && o.keyVal != null ? "#15803d" : isF || mk ? COL.unk : COL.ang });
        }
      }
      /* the corner's letter, outside */
      const dd = nrm(sub(v, cen)), q = add(v, mul(dd, fs * 1.05));
      h += txt(q[0], q[1], `‹${R.N(r)}›`, { fs:fs + 2, w:700, math:true });
    });
    if(o.areaLab) h += txt(cen[0], cen[1], o.areaLab, { fs, c:/≈/.test(o.areaLab) && o.keyVal != null ? "#15803d" : COL.unk, w:700 });
    return h + `</svg>`;
  }
  /* ---------------- a tower on flat ground ---------------- */
  /* o: { R (Inside the Box's tower: F foot, T top, A and B on the ground, y north, z up), ask ("h" | "ab" | "beta" | "bear" | "bearW"),
          key (the answer shown), plan (the right angle on the ground marked), W, H, fs,
          and for the quiz's "which sketch?" (Spicy): mirror (east and west swapped), top (the angles drawn at the top, from the vertical),
          swap (the two angles, or the two distances, given to the wrong places), east (an E arrow beside N), view (a camera, so a mirrored
          sketch is seen from the same side as the right one) } */
  function towerView(R){
    const E = ENG.itb, P = R.sol.P;
    const segD = (q, a, b) => { const ab = sub(b, a), t2 = Math.max(0, Math.min(1, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / ((ab[0] * ab[0] + ab[1] * ab[1]) || 1))); return len(sub(q, add(a, mul(ab, t2)))); };
    const clear = v => { const c = E.camOf(E.VIEWS[v]), pr = k => [E.V3.dot(P[k], c.r), -E.V3.dot(P[k], c.up)], A2 = pr("A"), B2 = pr("B"), T2 = pr("T"), F2 = pr("F");
      const sc = Math.max(...["A", "B", "T", "F"].map(k => len(sub(pr(k), F2)))) || 1;
      return Math.min(segD(B2, A2, T2), segD(A2, B2, T2), segD(B2, A2, F2) * 1.5, segD(F2, A2, B2)) / sc; };
    return clear("fl") > clear("fr") * 1.15 ? "fl" : "fr";
  }
  function tower(o){
    let R = o.R;
    if(o.mirror){ const P0 = R.sol.P, P2 = {}; Object.keys(P0).forEach(k => { P2[k] = [-P0[k][0], P0[k][1], P0[k][2]]; }); R = Object.assign({}, R, { sol:Object.assign({}, R.sol, { P:P2 }) }); }
    const d = R.d, E = ENG.itb, P = R.sol.P, walk = R.kind === "walk", ask = o.ask || "h";
    /* seen from the front right or the front left: whichever keeps the people clear of each other's lines of sight */
    const cam = E.camOf(E.VIEWS[o.view || towerView(R)]);
    const W = o.W || 380, H = o.H || 250, fs = o.fs || 14, pad = 22;
    const keys = ["F", "T", "A", "B", "g1", "g2", "g3", "g4"], raw = {};
    keys.forEach(k => { raw[k] = [E.V3.dot(P[k], cam.r), -E.V3.dot(P[k], cam.up)]; });
    const xs = keys.map(k => raw[k][0]), ys = keys.map(k => raw[k][1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad - fs) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 - y0 * s + fs * .3;
    const p = {}; keys.forEach(k => { p[k] = [ox + raw[k][0] * s, oy + raw[k][1] * s]; });
    const at3 = v => [ox + E.V3.dot(v, cam.r) * s, oy - E.V3.dot(v, cam.up) * s];
    const ln = (a, b, c, w, dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`;
    const lab = (a, b, tx, c, side) => { const m = mul(add(a, b), .5), dd = nrm(sub(b, a)); let nn = [-dd[1], dd[0]]; if(nn[1] < 0) nn = mul(nn, -1); if(side) nn = mul(nn, -1);
      const tw = String(tx).length * fs * .5, q = add(m, mul(nn, fs * .62 + Math.abs(nn[0]) * tw / 2 + Math.abs(nn[1]) * fs * .42)); return txt(q[0], q[1], tx, { fs, c:c || COL.ink, w:c ? 800 : 600 }); };
    /* an angle drawn in the plane of its two lines: points along each, joined by a curve through the 3D arc */
    const arc3 = (V, Pa, Pb, r, c, tx) => {
      const u1 = E.V3.sub(P[Pa], P[V]), u2 = E.V3.sub(P[Pb], P[V]), n1 = E.V3.mul(u1, 1 / E.V3.len(u1)), n2 = E.V3.mul(u2, 1 / E.V3.len(u2));
      const pts = []; for(let i = 0; i <= 16; i++){ const t2 = i / 16, v = E.V3.add(E.V3.mul(n1, 1 - t2), E.V3.mul(n2, t2)), L2 = E.V3.len(v); pts.push(at3(E.V3.add(P[V], E.V3.mul(v, r / L2)))); }
      const mid = pts[8], dir = nrm(sub(mid, p[V]));
      return `<polyline points="${pts.map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="2.2"/>` + txt(mid[0] + dir[0] * fs * 1.1, mid[1] + dir[1] * fs * 1.1, tx, { fs, c, w:800 });
    };
    const ra3 = (V, Pa, Pb, r) => { const u1 = E.V3.sub(P[Pa], P[V]), u2 = E.V3.sub(P[Pb], P[V]), a1 = E.V3.mul(u1, r / E.V3.len(u1)), a2 = E.V3.mul(u2, r / E.V3.len(u2));
      const q = [E.V3.add(P[V], a1), E.V3.add(E.V3.add(P[V], a1), a2), E.V3.add(P[V], a2)].map(at3); return `<polyline points="${q.map(z => z.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.6"/>`; };
    const big = Math.max(d.d1, walk ? d.d2 : R.BF, R.h), rA = big * .16, rR = big * .07;
    let h = `<svg class="pcPic pcTower" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A tower on flat ground")}">`;
    h += `<polygon points="${["g1", "g2", "g3", "g4"].map(k => p[k].map(f1).join(",")).join(" ")}" fill="rgba(34,197,94,.08)" stroke="rgba(22,163,74,.35)" stroke-width="1.2"/>`;
    /* the ground lines (dashed teal), the walk, the lines of sight */
    h += ln(p.A, p.F, COL.flr, 2.2, "6 4");
    if(!walk) h += ln(p.B, p.F, COL.flr, 2.2, "6 4");
    else { h += ln(p.A, p.B, COL.ink, 2.2); h += ln(p.B, p.F, ask === "beta" || ask === "bearW" ? COL.unk : COL.flr, 2.2, "6 4"); }
    if(!walk && (ask === "ab" || ask === "bear")) h += ln(p.A, p.B, COL.unk, 2.4, "3 4");
    h += ln(p.A, p.T, COL.ink, 1.8);
    if(!walk || ask === "beta") h += ln(p.B, p.T, COL.ink, 1.8);
    /* the tower */
    h += ln(p.F, p.T, COL.ink, 5) + ln(p.F, p.T, "#cbd5e1", 2);
    h += ra3("F", "A", "T", rR);
    if(o.plan) h += ra3("F", "A", walk ? "B" : "B", rR * .9);
    if(walk && o.plan) h += ra3("A", "F", "B", rR * .9);
    /* the angles of elevation (a wrong sketch may draw them at the top, from the vertical, or give them to the wrong people) */
    const aA = o.swap && !walk ? d.a2 : d.a1, aB = o.swap && !walk ? d.a1 : d.a2;
    if(o.top){
      h += arc3("T", "F", "A", R.h * .22, COL.ang, `${aA}°`);
      if(!walk) h += arc3("T", "F", "B", R.h * .3, COL.ang, `${aB}°`);
    } else {
      h += arc3("A", "F", "T", d.d1 * .3, COL.ang, `${aA}°`);
      if(!walk) h += arc3("B", "F", "T", R.BF * .26, COL.ang, `${aB}°`);
    }
    if(walk && ask === "beta") h += arc3("B", "F", "T", R.BF * .26, COL.unk, o.key || "β");
    /* lengths */
    const dA = o.swap && walk ? d.d2 : d.d1, dB = o.swap && walk ? d.d1 : d.d2;
    h += lab(p.A, p.F, `${E.vs(dA)} m`);
    if(walk) h += lab(p.A, p.B, `${E.vs(dB)} m`);
    if(ask === "h") { const m = mul(add(p.F, p.T), .5); h += txt(m[0] + fs * 1.4, m[1], o.key || "h", { fs:fs + 1, c:COL.unk, w:800, it:!o.key, math:!o.key }); }
    if(!walk && (ask === "ab" || ask === "bear")) h += lab(p.A, p.B, o.key || "?", COL.unk);
    /* north, along the line from A to the foot */
    /* north points the way A looks at the foot; the arrow sits in the top corner, clear of every line */
    const nN = nrm(sub(p.F, p.A)), left = p.T[0] > W / 2;
    const nb = left ? [fs * 2.2 + Math.max(0, -nN[0]) * fs * 2.2, fs * 4.2] : [W - fs * 3.2 - Math.max(0, nN[0]) * fs * 2.2, fs * 4.2], ne = add(nb, mul(nN, fs * 2.2));
    h += `<line x1="${f1(nb[0])}" y1="${f1(nb[1])}" x2="${f1(ne[0])}" y2="${f1(ne[1])}" stroke="${COL.ink}" stroke-width="1.8" marker-end="url(#pcNa)"/>` + txt(ne[0] + nN[0] * fs * .7, ne[1] + nN[1] * fs * .7, "N", { fs, w:800 });
    /* east: the way x points in the picture (a sketch to choose needs it: which side of the foot is east?) */
    if(o.east){ const eE = nrm(sub(at3([1, 0, 0]), at3([0, 0, 0]))), ee = add(nb, mul(eE, fs * 1.8));
      h += `<line x1="${f1(nb[0])}" y1="${f1(nb[1])}" x2="${f1(ee[0])}" y2="${f1(ee[1])}" stroke="${COL.muted}" stroke-width="1.5" marker-end="url(#pcNa)"/>` + txt(ee[0] + eE[0] * fs * .7, ee[1] + eE[1] * fs * .7, "E", { fs:fs - 2, w:800, c:COL.muted }); }
    h += `<defs><marker id="pcNa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${COL.ink}"/></marker></defs>`;
    /* the points: letters, and who stands there */
    const nmA = R.P1[0], nmB = R.P2[0];
    [["A", nmA], ["B", walk ? "" : nmB], ["F", "foot"], ["T", "top"]].forEach(([k, nm]) => {
      const q = p[k], away = k === "T" ? [0, -1] : k === "F" ? [1, .3] : nrm(sub(q, mul(add(p.F, p.T), .5)));
      h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${COL.ink}"/>`;
      const L = add(q, mul(away, fs * 1.2));
      h += txt(L[0], L[1], k, { fs:fs + 1, w:800, it:true, math:true });
      if(nm) h += txt(L[0], L[1] + fs * 1.05, nm, { fs:fs - 2, c:COL.muted, w:600 });
    });
    if(walk){ const q = p.B, away = nrm(sub(q, mul(add(p.F, p.T), .5))), L = add(q, mul(away, fs * 1.2)); h += txt(L[0], L[1] + fs * 1.05, `${nmA}, after the walk`, { fs:fs - 2, c:COL.muted, w:600 }); }
    return h + `</svg>`;
  }
  return { COL, solid, solidLabels, tri, txt, tower, towerView };
})();
