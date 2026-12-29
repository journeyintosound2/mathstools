  /* ================= relate/figures.js: the figures of a pattern, piece by piece (Stage 4 Linear series) =================
     After util.js and stage.js. The page loads visual-patterns/patterns.js first (window.MMT_VP): the same library as Visual Patterns and its worksheet, which this file never changes.
     A piece keeps its name from one figure to the next, so we know when it arrived: in figure 0 (the start), or with step 1, 2, 3 … So the same figure can be coloured by when its pieces came.
       figP(id, n) { P the pieces, each with .b the step it came with (0 = the start), T the tables under them, box, n how many } · cntP(id, n) how many, without drawing
       pieceG(e, s, fill, edge) one piece at size s (px for one unit), drawn round (0, 0), its own middle · midP(e) its middle, in units
       figG(id, n, x, y, s, col, o) a whole figure as one drawing, its box's middle at (x, y); col(piece) → [fill, edge] or null for a piece that isn't there
       GRP the colours: the start, then two oranges in turn · mix2C(a, b, t) between two of them (stage.js has mixC)
       rowL(b, id, ns, o) where figures ns stand, in a row (or in two rows, if they come out bigger that way): { s, at:{ n:{ x, y } }, lab:{ n:[x, y] } }. o = { all the figures to leave room for, s a size to keep, cap the biggest size, lh } · mixRow(A, B, t) between two of them
       moveG(id, nA, A, nB, B, s, t, col) figure nB made from figure nA: the pieces they share slide across, and the new ones arrive */
  const VPL = window.MMT_VP, PATS = Object.fromEntries(VPL.PATTERNS.map(p => [p.id, p])), FIGC = new Map();
  const mix2C = (a, b, t) => [mixC(a[0], b[0], t), mixC(a[1], b[1], t)];
  const cntP = (id, n) => VPL.countOf(PATS[id], n);
  const GRP = { st:["#60a5fa", "#1e40af"], up:[["#fb923c", "#9a3412"], ["#fdba74", "#b45309"]], pl:["#e2e8f0", "#64748b"], new:["#fb923c", "#9a3412"], ans:["#86efac", "#166534"], pu:["#c4b5fd", "#5b21b6"] };
  const grpC = b => b ? GRP.up[(b - 1) % 2] : GRP.st;
  function figP(id, n){
    const key = id + ":" + n; if(FIGC.has(key)) return FIGC.get(key); const F = VPL.figure(PATS[id], n); if(!F){ FIGC.set(key, null); return null; }
    const bk = n > 0 ? figP(id, n - 1) : null, old = new Map(bk ? bk.P.map(z => [z.e.id, z.b]) : []), P = F.filter(e => e.count !== false).map(e => ({ e, b:old.has(e.id) ? old.get(e.id) : n })), T = F.filter(e => e.count === false), box = VPL.boxOf(F) || { minX:0, maxX:0, minY:0, maxY:0, w:0, h:0 };
    const r = { P, T, box, n:P.length }; FIGC.set(key, r); return r;
  }
  const midP = e => VPL.elCentre(e), f2 = v => String(Math.round(v * 100) / 100);
  function pieceG(e, s, fill, edge, lw){
    const w = lw || Math.max(.7, Math.min(1.8, s * .055)), st = `fill="${fill}" stroke="${edge}" stroke-width="${f2(w)}"`;
    if(e.t === "sq"){ const a = s * .93; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(s * .1)}" ${st}/>`; }
    if(e.t === "dot") return `<circle r="${f2(e.r * s)}" ${st}/>`;
    if(e.t === "seat"){ const a = e.s * s; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(a * .16)}" transform="rotate(${f2(e.a)})" ${st}/>`; }
    if(e.t === "stick"){ const L = (e.L - .12) * s, h = Math.max(.15 * s, 2.4), hx = (e.headAtStart ? -1 : 1) * (e.L / 2 - .19) * s; return `<g transform="rotate(${f2(e.a)})"><rect x="${f2(-L / 2)}" y="${f2(-h / 2)}" width="${f2(L)}" height="${f2(h)}" rx="${f2(h / 2)}" ${st}/><ellipse cx="${f2(hx)}" rx="${f2(.11 * s)}" ry="${f2(h * .68)}" fill="${edge}"/></g>`; }
    if(e.t === "cube"){ const H = VPL.H3, q = (x, y, z) => `${f2(((x - z) * H) * s)},${f2(((x + z) * .5 - y + .15) * s)}`, m = (c, t) => mixC(c, t > 0 ? "#ffffff" : "#0f172a", Math.abs(t)), g = (p, c) => `<polygon points="${p.join(" ")}" fill="${c}" stroke="${edge}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`; return g([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], m(fill, .42)) + g([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], fill) + g([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], m(fill, -.16)); }
    return "";
  }
  /* pieces in the order they are drawn: cubes from the back to the front */
  const ordP = P => P.length && P[0].e.t === "cube" ? P.slice().sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : P;
  const tabG = (T, X, Y, s) => T.map(e => `<polygon points="${e.pts.map(p => `${f2(X(p[0]))},${f2(Y(p[1]))}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"/>`).join("");
  function figG(id, n, x, y, s, col, o){
    const F = figP(id, n); if(!F) return ""; const b = o && o.box || F.box, cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2, X = u => x + (u - cx) * s, Y = v => y + (v - cy) * s;
    return tabG(F.T, X, Y, s) + ordP(F.P).map(z => { const c = col(z); if(!c) return ""; const m = midP(z.e); return `<g transform="translate(${f2(X(m[0]))} ${f2(Y(m[1]))})"${c[2] != null ? ` opacity="${f2(c[2])}"` : ""}>${pieceG(z.e, s, c[0], c[1])}</g>`; }).join("");
  }
  /* figures in a row, standing on one line. L = { s, at, lab } */
  const CAPU = { stick:74, sq:46, dot:46, seat:52, cube:46 }, capX = () => clamp(Math.min(G.W / 900, G.H / 470), 1, 1.7), unitCap = id => { const f = figP(id, 2) || figP(id, 1), e = f && f.P[0]; return (CAPU[e ? e.e.t : "sq"] || 46) * capX(); };
  function rowL(b, id, ns, o){
    o = o || {}; const u = G.u, gap = o.gap || u * 1.7, lh = o.lh == null ? u * 2.9 : o.lh, bx = n => { const f = figP(id, n); return f && f.box.w ? f.box : { w:0, h:0, minX:0, maxX:0, minY:0, maxY:0 }; }, mn = o.mn || u * 3.4;
    const plan = R => { const W = Math.min(...R.map(r => (b.w - gap * r.length) / Math.max(.1, r.reduce((a, n) => a + bx(n).w, 0)))), H = (b.h - lh * R.length - gap * .5 * (R.length - 1)) / Math.max(.1, R.reduce((a, r) => a + Math.max(...r.map(n => bx(n).h), .6), 0)); let s = Math.min(W, H, o.cap || unitCap(id)); for(let i = 0; i < 6; i++){ const w = Math.max(...R.map(r => r.reduce((a, n) => a + Math.max(mn, bx(n).w * s) + gap, 0))); if(w > b.w) s *= .92; } return s; };
    const all = o.all || ns, half = Math.ceil(all.length / 2), opts = [[all]]; if(all.length > 2){ opts.push([all.slice(0, half), all.slice(half)]); if(all.length > 3) opts.push([all.slice(0, half + 1), all.slice(half + 1)]); }
    let best = null; opts.forEach((R, i) => { const s = plan(R) * (i ? .86 : 1); if(!best || s > best.k) best = { R, k:s, s:i ? s / .86 : s }; }); const s = o.s || best.s, rows = best.R.map(r => r.filter(n => ns.includes(n))).filter(r => r.length), at = {}, lab = {}, hs = rows.map(r => Math.max(...r.map(n => bx(n).h * s), u * 1.2)), tot = hs.reduce((a, h) => a + h + lh, 0) + gap * .5 * (rows.length - 1); let y = b.y + Math.max(0, (b.h - tot) / 2);
    rows.forEach((r, i) => { const w = r.reduce((a, n) => a + Math.max(mn, bx(n).w * s) + gap, 0); let x = b.x + (b.w - w) / 2; r.forEach(n => { const z = bx(n), c = Math.max(mn, z.w * s) + gap; at[n] = { x:x + c / 2, y:y + hs[i] - z.h * s / 2 }; lab[n] = [x + c / 2, y + hs[i]]; x += c; }); y += hs[i] + lh + gap * .5; }); return { s, at, lab, two:rows.length > 1 };
  }
  const mixRow = (A, B, t) => { if(t <= 0) return A; if(t >= 1) return B; const at = {}, lab = {}; Object.keys(B.at).forEach(n => { const a = A.at[n] || B.at[n], c = B.at[n], p = A.lab[n] || B.lab[n]; at[n] = { x:lerp(a.x, c.x, t), y:lerp(a.y, c.y, t) }; lab[n] = lerp2(p, B.lab[n], t); }); return { s:lerp(A.s, B.s, t), at, lab, two:B.two }; };
  const placesP = (id, n, A, s) => { const F = VPL.figure(PATS[id], n) || [], f = figP(id, n), M = new Map(); if(!f) return M; const cx = (f.box.minX + f.box.maxX) / 2, cy = (f.box.minY + f.box.maxY) / 2; F.forEach(e => { const m = midP(e); M.set(e.id, [A.x + (m[0] - cx) * s, A.y + (m[1] - cy) * s, e]); }); return M; };
  /* keep(piece) false: a piece of figure nA that isn't in figure nB goes along too, and then leaves (back to figure 0) */
  function moveG(id, nA, A, nB, B, s, t, col, o){
    const PA = placesP(id, nA, A, s), PB = placesP(id, nB, B, s), g = ease(seg(t, 0, .62)), nw = seg(t, .6, 1), fA = figP(id, nA), fB = figP(id, nB), bA = new Map(fA.P.map(z => [z.e.id, z])), bB = new Map((fB ? fB.P : []).map(z => [z.e.id, z])), dx = B.x - A.x, dy = B.y - A.y; let T = "", h = "";
    const poly = (e, x, y, op) => { const m = midP(e); return `<polygon points="${e.pts.map(p => `${f2(x + (p[0] - m[0]) * s)},${f2(y + (p[1] - m[1]) * s)}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"${op < 1 ? ` opacity="${f2(op)}"` : ""}/>`; }, L = [];
    PB.forEach(([x, y, e], k) => { const a = PA.get(k), X = a ? lerp(a[0], x, g) : x, Y = a ? lerp(a[1], y, g) : y - (1 - nw) * s * .5, op = a ? 1 : nw; if(op <= .01) return; if(e.count === false) T += poly(e, X, Y, op); else L.push({ e, X, Y, op, z:bB.get(k) }); });
    PA.forEach(([x, y, e], k) => { if(PB.has(k)) return; const op = 1 - nw; if(op <= .01) return; const X = x + dx * g, Y = y + dy * g - nw * s * .9; if(e.count === false) T += poly(e, X, Y, op); else L.push({ e, X, Y, op, z:bA.get(k) }); });
    const ord = L.length && L[0].e.t === "cube" ? L.sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : L; ord.forEach(q => { const c = col(q.z); h += `<g transform="translate(${f2(q.X)} ${f2(q.Y)})"${q.op < 1 ? ` opacity="${f2(q.op)}"` : ""}>${pieceG(q.e, s, c[0], c[1])}</g>`; }); return T + h;
  }
