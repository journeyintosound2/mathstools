  /* ================= relate/town.js: a town of people, and the ways something can spread through it (shared by the Linear and Non-linear series) =================
     After stage.js. A town is a grid of people, seen from above. Its pictures are drawn in cells, so a town can shrink, grow or be zoomed into without being worked out again.
       gridOf(c, r, N, rd)  c across, r down, N people, a road after every rd (0: no roads)
       a spread is { g, day, from, ys }: day[i] the day person i is reached (0 for the first one, Infinity if never), from[i] who reached them, ys the numbers day by day
         wayLine(g, s)       only the first one passes it on, to s people a day
         wayFront(g, corner) everyone passes it on to everyone next to them: a square that grows from the middle, or from a corner
         wayAll(g, b, seed, n0)  everyone passes it on to b new people a day, anywhere (b new ones each: × (1 + b) a day); n0 how many there are at the start
         wayRand(g, seed, o) everyone picks a person at random, who may have it already; miss[d] = the picks that were wasted on day d. o.first who starts
       countAt(T, d)  how many by day d · townS(sp, key, box, T, t, o)  the picture at time t, whole days or between them
         o = { C the colours [pale, middle, dark], view { x, y, w, h } in cells (all of it), arrows show who reached whom, arms people hold their arms out, miss show the wasted picks, o opacity, z }
       viewAt(g, x, y, half) a square view, kept inside the town · fullV(g) all of it */
  const RNG = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const GRIDS = new Map();
  function gridOf(c, r, N, rd){
    N = N || c * r; rd = rd == null ? 8 : rd; const key = [c, r, N, rd].join("|"); let g = GRIDS.get(key); if(g) return g;
    const RW = .7, at = i => i + .5 + (rd ? Math.floor(i / rd) * RW : 0), W = at(c - 1) + .5, H = at(r - 1) + .5, X = [], Y = [], n2 = v => +v.toFixed(2);
    for(let i = 0; i < N; i++){ X.push(at(i % c)); Y.push(at(Math.floor(i / c))); }
    g = { c, r, N, rd, W, H, X, Y, col:i => i % c, row:i => Math.floor(i / c),
      dot:X.map((x, i) => `M${n2(x)} ${n2(Y[i])}h.01`),
      man:X.map((x, i) => { const y = Y[i]; return `M${n2(x - .17)} ${n2(y - .2)}a.17 .17 0 1 0 .34 0a.17 .17 0 1 0-.34 0M${n2(x - .29)} ${n2(y + .38)}v-.12q0-.24 .29-.24t.29 .24v.12z`; }),
      arm:X.map((x, i) => `M${n2(x + .1)} ${n2(Y[i] + .1)}h.33M${n2(x + .1)} ${n2(Y[i] + .23)}h.33`) };
    GRIDS.set(key, g); return g;
  }
  const midOf = g => (Math.ceil(g.r / 2) - 1) * g.c + Math.ceil(g.c / 2) - 1;
  const fullV = g => ({ x:0, y:0, w:g.W, h:g.H });
  function viewAt(g, x, y, half){ const w = Math.min(2 * half, g.W, g.H); return { x:clamp(x - w / 2, 0, g.W - w), y:clamp(y - w / 2, 0, g.H - w), w, h:w }; }
  const mixVw = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  /* people in the order they are reached, and how many there are by day d */
  function spread(g, order, y, who, n0){
    const day = new Array(g.N).fill(Infinity), from = new Array(g.N).fill(-1), ys = [n0 || 1]; let n = n0 || 1; for(let i = 0; i < n; i++) day[order[i]] = 0;
    for(let d = 1; n < g.N && d < 2000; d++){ const m = Math.min(g.N, y(d)); for(let i = n; i < m; i++){ day[order[i]] = d; from[order[i]] = order[who(i, n, d)]; } n = Math.max(n, m); ys.push(n); }
    return { g, day, from, ys };
  }
  /* near ones first, but not in a tidy square */
  const SPR = new Map(), keepS = (key, f) => { let v = SPR.get(key); if(!v){ if(SPR.size > 160) SPR.clear(); v = f(); SPR.set(key, v); } return v; }, gKey = g => [g.c, g.r, g.N, g.rd].join("x");
  function wayLine(g, s){ return keepS(`L${gKey(g)}|${s}`, () => { const m = midOf(g), R = RNG(41), D = g.X.map((x, i) => i === m ? -1 : Math.hypot(x - g.X[m], g.Y[i] - g.Y[m]) + R() * (s > 20 ? 9 : 3.4)), o = g.X.map((_, i) => i).sort((a, b) => D[a] - D[b]); return spread(g, o, d => 1 + s * d, () => 0); }); }
  function wayFront(g, corner){ return keepS(`F${gKey(g)}|${corner ? 1 : 0}`, () => {
    const m = corner ? (g.r - 1) * g.c : midOf(g), mc = g.col(m), mr = g.row(m), day = [], from = [], ys = []; let top = 0;
    for(let i = 0; i < g.N; i++){ const a = g.col(i) - mc, b = g.row(i) - mr, d = Math.max(Math.abs(a), Math.abs(b)); day.push(d); top = Math.max(top, d); from.push(d ? (g.row(i) - (Math.abs(b) === d ? Math.sign(b) : 0)) * g.c + g.col(i) - (Math.abs(a) === d ? Math.sign(a) : 0) : -1); }
    for(let d = 0; d <= top; d++) ys.push(day.filter(v => v <= d).length); return { g, day, from, ys }; }); }
  function wayAll(g, b, seed, n0){ return keepS(`A${gKey(g)}|${b}|${seed}|${n0 || 1}`, () => {
    const m = midOf(g), R = RNG(seed), near = i => Math.max(Math.abs(g.col(i) - g.col(m)), Math.abs(g.row(i) - g.row(m))), D = g.X.map((_, i) => { const d = near(i); return i === m ? -1 : d <= 2 ? R() : d <= 4 ? .72 + R() : 2 + R(); }), o = g.X.map((_, i) => i).sort((p, q) => D[p] - D[q]);
    return spread(g, o, d => Math.round((n0 || 1) * Math.pow(1 + b, d)), (i, n) => Math.floor((i - n) / b) % n, n0); }); }
  function wayRand(g, seed, o){ o = o || {}; return keepS(`R${gKey(g)}|${seed}|${o.first == null ? "" : o.first}`, () => {
    const m = o.first == null ? midOf(g) : o.first, R = RNG(seed + 7), day = new Array(g.N).fill(Infinity), from = new Array(g.N).fill(-1), ys = [1], miss = [[]], have = [m]; day[m] = 0;
    for(let d = 1; have.length < g.N && d < 60; d++){ const n = have.length, w = []; for(let i = 0; i < n; i++){ let j = Math.floor(R() * (g.N - 1)); if(j >= have[i]) j++; if(day[j] < Infinity) w.push(j); else { day[j] = d; from[j] = have[i]; have.push(j); } } ys.push(have.length); miss.push(w); }
    return { g, day, from, ys, miss }; }); }
  const countAt = (T, d) => T.ys[clamp(Math.floor(d + 1e-6), 0, T.ys.length - 1)];

  function townS(sp, key, b, T, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003 || b.w < 4) return; const g = T.g, V = o.view || fullV(g), px = Math.min(b.w / V.w, b.h / V.h), m = Math.floor(t + 1e-6), f = Math.max(0, t - m), C = o.C, n2 = v => v.toFixed(2), man = seg(px, 11, 15), old = [], now = [], nxt = [], well = [];
    for(let i = 0; i < g.N; i++){
      if(px > 9 && (g.X[i] < V.x - 1 || g.X[i] > V.x + V.w + 1 || g.Y[i] < V.y - 1 || g.Y[i] > V.y + V.h + 1)) continue;
      const d = T.day[i]; if(d < m) old.push(i); else if(d === m) now.push(i); else { if(d === m + 1 && f > 0) nxt.push(i); well.push(i); }
    }
    const P = (L, a) => L.map(i => a[i]).join(""), arr = o.arrows && px > 9 && nxt.length <= 40, g2 = f <= 0 ? 0 : arr ? seg(f, .42, .72) : seg(f, .08, .8), dark = m === 0 && T.ys.length > 1 && t < .02 ? 1 : 1 - seg(f, .05, .5);
    const sq = (L, c, w) => L.length ? `<path d="${P(L, g.dot)}" stroke="${c}" stroke-width="${w || .94}" stroke-linecap="square" fill="none"/>` : "", men = (L, c, arms) => L.length && man > 0 ? `<g opacity="${man.toFixed(2)}"><path d="${P(L, g.man)}" fill="${c}"/>${arms ? `<path d="${P(L, g.arm)}" stroke="${c}" stroke-width=".1" stroke-linecap="round" fill="none"/>` : ""}</g>` : "";
    let h = `<rect x="${n2(V.x - .4)}" y="${n2(V.y - .4)}" width="${n2(V.w + .8)}" height="${n2(V.h + .8)}" fill="#eef2f7"/>`;
    if(man < 1) h += `<path d="${P(well, g.dot)}" stroke="#a9b6c8" stroke-width=".4" stroke-linecap="round" fill="none" opacity="${(1 - man).toFixed(2)}"/>`;
    h += men(well, "#94a3b8");
    const set = (L, a, c, k) => L.length && k > 0 ? `<g opacity="${k.toFixed(2)}">${sq(L, man >= 1 ? c : a, man >= 1 ? .96 : .94)}${men(L, man >= 1 ? a : "#fff", o.arms)}</g>` : "";
    h += set(old, C[1], C[0], 1) + (dark < 1 ? set(now, C[1], C[0], 1) : "") + set(now, C[2], C[0], dark) + set(nxt, C[2], C[0], g2);
    if(o.miss && T.miss && f > 0 && T.miss[m + 1]) { const w = seg(f, .15, .4) * (1 - seg(f, .75, 1)); if(w > 0) h += `<path d="${T.miss[m + 1].map(i => `M${n2(g.X[i] - .24)} ${n2(g.Y[i] - .24)}l.48 .48m0-.48l-.48 .48`).join("")}" stroke="#fff" stroke-width=".17" stroke-linecap="round" fill="none" opacity="${w.toFixed(2)}"/>`; }
    if(arr && nxt.length){   /* who reached whom */
      const a = seg(f, .04, .5), z = 1 - seg(f, .8, 1); let d = "", tips = "";
      nxt.forEach(i => { const j = T.from[i]; if(j < 0) return; const x0 = g.X[j], y0 = g.Y[j], x1 = g.X[i], y1 = g.Y[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, s0 = Math.min(.36, L * .25), s1 = Math.min(.42, L * .3), A = [x0 + ux * s0, y0 + uy * s0], B = [x1 - ux * s1, y1 - uy * s1], bow = Math.min(.5, L * .14), M = [(A[0] + B[0]) / 2 - uy * bow, (A[1] + B[1]) / 2 + ux * bow], q = s => [(1 - s) * (1 - s) * A[0] + 2 * s * (1 - s) * M[0] + s * s * B[0], (1 - s) * (1 - s) * A[1] + 2 * s * (1 - s) * M[1] + s * s * B[1]], E = q(a), M2 = [lerp(A[0], M[0], a), lerp(A[1], M[1], a)]; d += `M${n2(A[0])} ${n2(A[1])}Q${n2(M2[0])} ${n2(M2[1])} ${n2(E[0])} ${n2(E[1])}`; const e0 = q(Math.max(0, a - .08)), an = Math.atan2(E[1] - e0[1], E[0] - e0[0]), hd = .24, pt = w => `${n2(E[0] - hd * Math.cos(an + w))} ${n2(E[1] - hd * Math.sin(an + w))}`; if(a > .1) tips += `M${n2(E[0] + .06 * Math.cos(an))} ${n2(E[1] + .06 * Math.sin(an))}L${pt(.5)}L${pt(-.5)}z`; });
      h += `<g opacity="${(z * seg(f, .02, .1)).toFixed(2)}"><path d="${d}" stroke="#0f172a" stroke-width=".085" stroke-linecap="round" fill="none"/><path d="${tips}" fill="#0f172a"/></g>`;
    }
    const rd = Math.min(8, b.w * .05);
    sp.push(rawS(key, `<svg x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" viewBox="${n2(V.x)} ${n2(V.y)} ${n2(V.w)} ${n2(V.h)}">${h}</svg><rect x="${f1(b.x - 1.5)}" y="${f1(b.y - 1.5)}" width="${f1(b.w + 3)}" height="${f1(b.h + 3)}" rx="${f1(rd)}" fill="none" stroke="${o.edge || "#cbd5e1"}" stroke-width="3"/>`, { z:o.z == null ? 1 : o.z, o:op }));
  }
