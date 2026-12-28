  /* ================= relate/powers.js: what an index does (Stage 4 Indices, 28 December 2026) =================
     After parts.js and sqline.js. Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       H("2 × 3^2") a row of maths as HTML (^2 or ^{12} an index, ? an empty box) · TB("2^3") the same for the board · pwV(b, n) its value · timesS(b, n) "2 × 2 × 2"
       gcS  { m:"gc", P:[panel, …] }   rings that grow. A panel is { b, n, rg, cap }: b^n dots, b in each ring, b rings in each ring after that; rg:[2, 4] only some of the rings (four 2s ringed in pairs is two 4s)
              or { add:true, b, k, cap }: k rings of b dots side by side, none inside another. From n to n + 1 the whole picture shrinks into the first ring, and the others come out of it
       rsS  { m:"rs", b, n, a, mx, h, d, cap }   b^n small cubes: n = 1 a row, 2 a square, 3 a cube, 4 a row of those cubes, 5 a square of them, 6 a cube of them. mx the highest n there has to be room for (so the size stays the same)
              h, d: how many rows, how many layers there are so far (while a class stacks them) · a copies of it (3 × 10^4) · g:[2, 2, 2] cubes of b^3 in another arrangement
       pvS  { m:"pv", D:[ones, tens, hundreds, thousands], on, cap }   a number in place value blocks, with the power of 10 under each column
       bsS  { m:"bs", P:[panel, …], ex, hl }   squares made of tiles, all to one scale. A panel is { L:[part, …], cap }: part ["sq", n, k] a square with a side of n, cut into squares with a side of k · ["lo", c] c loose tiles · ["sp", a, n] a square with a side of a + n, in its four parts · ["tk", c, n] c tiles with a square of n × n taken away
              ex:[[words, kind], …] the expression above them (kind i: an index), hl:[from, to] what the index belongs to
     mini(kind, b) small pictures to choose from: "row", "sq", "cube", "rowc", "sqc", "cubec" */
  const PWK = { b:"#6d28d9", i:"#c2410c" }, RNG = [["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#ede9fe", "#7c3aed"], ["#dbeafe", "#2563eb"], ["#fce7f3", "#db2777"], ["#dcfce7", "#16a34a"], ["#f1f5f9", "#64748b"]];
  const pwV = (b, n) => Math.round(Math.pow(b, n)), timesS = (b, n) => n < 1 ? "1" : Array(n).fill(nS(b)).join(" × ");
  const H = s => `<span class="nw eqn">${String(s).replace(/-/g, MINUS).replace(/([\d\u202F]+|\)|\?)\^(\{[^}]*\}|\d+|\?)/g, (m, a, n) => { const q = n.replace(/[{}]/g, ""); return `${a === ")" ? a : a === "?" ? '<i class="gapB"></i>' : `<span class="pB">${a}</span>`}<sup class="pI">${q === "?" ? '<i class="gapB sm"></i>' : q}</sup>`; }).replace(/(^|[\s(])\?(?=$|[\s^)])/g, '$1<i class="gapB"></i>')}</span>`;
  const TB = s => String(s).replace(/-/g, MINUS).replace(/\^(\{[^}]*\}|\d+)/g, (m, n) => `^{${n.replace(/[{}]/g, "")}}`);
  /* words on the board that shrink to fit a width */
  const fitS = (sp, key, x, y, h, w, fs, o) => { const f = Math.min(fs, w / Math.max(.5, txW(h, 1, o && o.cls))); sp.push(txS(key, x, y, h, Object.assign({ fs:f, fix:true, own:true, z:3 }, o || {}))); return f; };
  /* two sets of words in one place: the old ones go, then the new ones come */
  const swapC = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .3), "~"); if(b) f(b, seg(t, .6, 1), ""); };

  /* ---------------- rings that grow ---------------- */
  /* b circles that fit in a circle with a radius of 1: their radius and their middles */
  function packC(b){
    if(b === 1) return { r:.72, p:[[0, 0]] };
    const c = b > 6, m = c ? b - 1 : b, s = Math.sin(Math.PI / m), r = s / (1 + s), p = c ? [[0, 0]] : []; for(let i = 0; i < m; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / m + (b === 4 ? Math.PI / 4 : 0); p.push([(1 - r) * Math.cos(a), (1 - r) * Math.sin(a)]); } return { r, p };
  }
  /* twos are long rings, side by side and then one above the other, so that 64 dots still fit. Sizes with a dot's place as 1 */
  const padB = l => .13 + .06 * l, SZB = [[1, 1]]; for(let l = 1; l < 8; l++){ const [w, h] = SZB[l - 1], p = padB(l); SZB.push(l % 2 ? [2 * w + 3 * p, h + 2 * p] : [w + 2 * p, 2 * h + 3 * p]); }
  const unB = l => 2 / Math.max(...SZB[l]), KDC = new Map(), LAYC = new Map(), dotF = n => n < 4 ? .5 : n === 4 ? .58 : .68;   // dots a little larger when there are many
  /* the b things inside a ring of level l: f how large each one is, p where its middle is. A ring's long side goes from −1 to 1 */
  function kidC(b, l){ const key = b + "/" + l; let k = KDC.get(key); if(k) return k; if(b === 2){ const p = padB(l), [w, h] = SZB[l - 1], u = unB(l), d = ((l % 2 ? w : h) + p) / 2 * u; k = { f:u / unB(l - 1), p:l % 2 ? [[-d, 0], [d, 0]] : [[0, -d], [0, d]] }; } else { const q = packC(b); k = { f:q.r * .92, p:q.p }; } KDC.set(key, k); return k; }
  const extC = (b, n) => b === 2 ? SZB[n].map(v => v * unB(n) / 2) : [1, 1];   // half its width and half its height
  /* everything in a ring: rings by level (1 is the smallest) and dots */
  function layC(b, n){
    const key = b + "/" + n; let L = LAYC.get(key); if(L) return L; L = { rings:{}, dots:[] };
    const rec = (l, x, y, r) => { if(l === 0){ L.dots.push([x, y, r * .5]); L.cr = r; return; } (L.rings[l] = L.rings[l] || []).push([x, y, r]); const k = kidC(b, l); k.p.forEach(q => rec(l - 1, x + q[0] * r, y + q[1] * r, k.f * r)); }; rec(n, 0, 0, 1);
    const f = v => +v.toFixed(5), c = (q, z) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}"${z}/>`; L.sv = {}; Object.keys(L.rings).forEach(l => { L.sv[l] = L.rings[l].map(q => shpC(b, +l, q)).join(""); }); L.ds = L.dots.map(q => c(q, "")).join(""); LAYC.set(key, L); return L;
  }
  const shpC = (b, l, q, z) => { const f = v => +v.toFixed(5); if(b !== 2) return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}" vector-effect="non-scaling-stroke"/>`; const [w, h] = extC(b, l).map(v => v * q[2]); return `<rect x="${f(q[0] - w)}" y="${f(q[1] - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(Math.min(w, h) * (l === 1 ? 1 : .5))}" vector-effect="non-scaling-stroke"/>`; };
  const grpC = (x, y, r, inn) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${r.toFixed(3)})">${inn}</g>`;
  /* one picture of b^n dots, its middle at x, y */
  function oneC(sp, key, x, y, R, b, n, rg, op, rb, tr, df){
    const L = layC(b, n), sw = l => (l === n ? 2.6 : 2).toFixed(1); for(let l = n; l >= 1; l--){ const on = !rg || rg.includes(l) ? 1 : 0, was = !rb || rb.includes(l) ? 1 : 0, o = op * lerp(was, on, tr == null ? 1 : tr); if(o > .01) sp.push(rawS(`${key}r${l}`, grpC(x, y, R, `<g fill="${RNG[l - 1][0]}" stroke="${RNG[l - 1][1]}" stroke-width="${sw(l)}">${L.sv[l]}</g>`), { z:1, o })); }
    const f = (df || dotF(n)) - .5; sp.push(rawS(key + "d", grpC(x, y, R, `<g fill="#1e293b"${f > .001 ? ` stroke="#1e293b" stroke-width="${(f * L.cr).toFixed(5)}"` : ""}>${L.ds}</g>`), { z:1, o:op }));
  }
  const gcBox = (b, P) => { const u = G.u, cp = u * 2.5, n = P.length; if(n === 1) return [{ x:b.x, y:b.y, w:b.w, h:b.h - cp, cy:b.y + b.h - cp }]; const row = b.w > b.h * .72, g = u * 1.2; return P.map((p, i) => row ? { x:b.x + i * (b.w + g) / n, y:b.y, w:(b.w + g) / n - g, h:b.h - cp, cy:b.y + b.h - cp } : { x:b.x, y:b.y + i * b.h / n, w:b.w, h:b.h / n - cp, cy:b.y + (i + 1) * b.h / n - cp }); };
  /* one ring of 2 or 3 on its own is as large as it will be when there are 2 or 3 of them, so nothing shrinks (and two very large dots in a ring look like a face) */
  const cirIn = (q, b, n) => { const e = b ? extC(b, n) : [1, 1], R0 = Math.min(q.w / 2 / e[0], q.h / 2 / e[1]) * .97, R = n === 1 && (b === 2 || b === 3) ? Math.min(R0, cirIn(q, b, 2).R * kidC(b, 2).f) : R0; return { x:q.x + q.w / 2, y:q.y + q.h / 2, R }; };
  const capC = (sp, key, q, a, b, t, op) => swapC(a, b, t, (h, p, k) => { if(p > .02) fitS(sp, key + "c" + k, q.x + q.w / 2, q.cy + G.u * 1.6, TB(h), q.w, G.u * 1.45, { c:COL.ink, o:op * p }); });
  /* k rings of b dots, none inside another: like the smallest rings of the picture beside it, when there is one */
  function addC(sp, key, q, b, k, op, like, ka, t){
    const n = Math.max(k, ka || 0), hy = extC(b, 1)[1], dw = 2.14, dh = 2.14 * hy, fit = c => Math.min(q.w / (c * dw), q.h / (Math.ceil(n / c) * dh)); let best = 0; for(let c = 1; c <= n; c++) best = Math.max(best, fit(c)); let r = Math.min(best, like || 1e9, G.u * 4.4); if(like && r < G.u * .9) r = Math.min(best, G.u * .9);
    const OK = []; for(let c = 1; c <= n; c++) if(fit(c) >= r - 1e-6) OK.push(c); let c = OK[0]; OK.forEach(z => { const a = z => Math.abs(Math.log(z * dw / (Math.ceil(n / z) * dh))) + (n % z ? .35 : 0); if(a(z) < a(c)) c = z; }); if(n <= 5 && OK.includes(n) && hy > .8) c = n; const rw = Math.ceil(n / c), D = r * dw, E = r * dh, y0 = q.y + q.h / 2 - rw * E / 2;
    for(let i = 0; i < n; i++){ const j = Math.floor(i / c), m = j === rw - 1 ? n - j * c : c, x = q.x + q.w / 2 - m * D / 2 + (i % c + .5) * D, y = y0 + (j + .5) * E, o = i < k ? i < (ka == null ? k : ka) ? 1 : seg(t, .3, 1) : 1 - seg(t, 0, .5); if(o > .01) oneC(sp, `${key}a${i}`, x, y, r, b, 1, null, op * o); }
  }
  function gcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, Pa = A.P, Pb = B.P, Qa = gcBox(b, Pa), Qb = gcBox(b, Pb), z = t >= 1, small = (P, Q) => { const i = P.findIndex(p => !p.add); return i < 0 ? null : cirIn(Q[i], P[i].b, P[i].n).R * layC(P[i].b, P[i].n).rings[1][0][2]; };
    const one = (key, q, p, o1, rb, tr) => { const C = cirIn(q, p.b, p.n); oneC(sp, key, C.x, C.y, C.R, p.b, p.n, p.rg, o1, rb, tr); };
    Pb.forEach((p, i) => {
      const w = Pa[i], qb = Qb[i], qa = w ? Qa[i] : qb, q = z ? qb : { x:lerp(qa.x, qb.x, t), y:lerp(qa.y, qb.y, t), w:lerp(qa.w, qb.w, t), h:lerp(qa.h, qb.h, t), cy:lerp(qa.cy, qb.cy, t) }, key = "g" + i, nw = w ? 1 : seg(t, .4, 1); if(!w && nw < .01) return;
      if(p.add){ if(w && w.add && w.b === p.b) addC(sp, key, q, p.b, p.k, op, small(Pb, Qb), w.k, z ? 1 : t); else { if(w && !z) one(key + "o", q, w, op * (1 - seg(t, 0, .4))); addC(sp, key, q, p.b, p.k, op * (w && !z ? seg(t, .4, 1) : nw), small(Pb, Qb)); } }
      else if(z || !w || w.add || w.b !== p.b || Math.abs(w.n - p.n) > 1){ if(w && !z){ if(w.add) addC(sp, key + "o", q, w.b, w.k, op * (1 - seg(t, 0, .4)), null); else one(key + "o", q, w, op * (1 - seg(t, 0, .4))); } one(key, q, p, op * (w && !z ? seg(t, .4, 1) : nw)); }
      else if(w.n === p.n) one(key, q, p, op, w.rg, seg(t, .1, .9));
      else { const up = p.n > w.n, lo = up ? w.n : p.n, e = up ? t : 1 - t, k = kidC(p.b, lo + 1), Ca = cirIn(q, p.b, lo), Cb = cirIn(q, p.b, lo + 1), a = ease(seg(e, 0, .62)), f = Cb.R * k.f, at = j => [Cb.x + k.p[j][0] * Cb.R, Cb.y + k.p[j][1] * Cb.R], T0 = [lerp(Ca.x, at(0)[0], a), lerp(Ca.y, at(0)[1], a), lerp(Ca.R, f, a)], ro = seg(e, .5, .9);   // the whole picture goes into the first ring, and the others come out of it
        if(ro > .01) sp.push(rawS(`${key}r${lo + 1}`, grpC(Cb.x, Cb.y, Cb.R, `<g fill="${RNG[lo][0]}" stroke="${RNG[lo][1]}" stroke-width="2.6">${shpC(p.b, lo + 1, [0, 0, 1])}</g>`), { z:1, o:op * ro }));
        k.p.forEach((q0, j) => { const m = ease(seg(e, .3, .95)), P = j ? at(j) : null, x = j ? lerp(T0[0], P[0], m) : T0[0], y = j ? lerp(T0[1], P[1], m) : T0[1], r = j ? lerp(T0[2], f, m) : T0[2], oo = j ? seg(e, .3, .5) : 1; if(oo > .01) oneC(sp, `${key}k${j}`, x, y, r, p.b, lo, null, op * oo, null, null, lerp(dotF(lo), dotF(lo + 1), e)); }); }
      capC(sp, key, q, w && w.cap, p.cap, z ? 1 : t, op * nw);
    });
    if(!z) Pa.slice(Pb.length).forEach((w, i) => { const q = Qa[Pb.length + i], oo = op * (1 - seg(t, 0, .4)); if(w.add) addC(sp, "gx" + i, q, w.b, w.k, oo, small(Pa, Qa)); else one("gx" + i, q, w, oo); capC(sp, "gx" + i, q, w.cap, w.cap, 1, oo); });
  }

  /* ---------------- a row, a square, a cube ---------------- */
  const DX = .4, DY = .34, CB = { f:"#ddd6fe", t:"#f5f3ff", s:"#c4b5fd", l:"#6d28d9" };
  /* a block w across, h up and d back, its front corner at x, y (the bottom left); U is the size of a small cube. cells: lines round every small cube */
  function blkO(x, y, U, w, h, d, cells, C){
    C = C || CB; const W = w * U, h1 = h * U, dx = d * U * DX, dy = d * U * DY, p = (a, b) => `${f1(a)} ${f1(b)}`; let s = `<path d="M${p(x, y - h1)}L${p(x + dx, y - h1 - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.t}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${p(x + W, y)}L${p(x + W + dx, y - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.s}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y - h1)}" width="${f1(W)}" height="${f1(h1)}" fill="${C.f}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if(cells && U >= 2.6){ let g = ""; for(let i = 1; i < w - 1e-6; i++) g += `M${p(x + i * U, y)}V${f1(y - h1)}l${p(dx, -dy)}`; for(let i = 1; i < h - 1e-6; i++) g += `M${p(x, y - i * U)}H${f1(x + W)}l${p(dx, -dy)}`; for(let i = 1; i < d - 1e-6; i++){ const a = i * U * DX, c = i * U * DY; g += `M${p(x + a, y - h1 - c)}h${f1(W)}v${f1(h1)}`; } if(g) s += `<path d="${g}" fill="none" stroke="${C.l}" stroke-opacity="${U < 7 ? .32 : .62}" stroke-width="${U < 7 ? .8 : 1.2}"/>`; }
    return s;
  }
  const spanO = (w, h, d) => [w + d * DX, h + d * DY], tierO = n => n > 3 ? 2 : 1, shpO = (n, b) => { const k = n < 1 ? 0 : (n - 1) % 3 + 1; return [k > 0 ? b : 1, k > 1 ? b : 1, k > 2 ? b : 1]; }, GAPO = .16;
  /* copies of one shape: the arrangement that lets them be largest */
  function copO(a, w, h, W, H){ let best = null; const g = Math.max(w, h) * .12 + .3; for(let c = 1; c <= a; c++){ const r = Math.ceil(a / c), U = Math.min(W / (c * w + (c - 1) * g), H / (r * h + (r - 1) * g)); if(!best || U > best.U + 1e-9) best = { U, c, r, g }; } return best; }
  function rsF(b, M){
    const u = G.u, cap_ = u * 2.5, H = b.h - cap_, W = b.w - u * .6, mx = Math.max(M.mx || M.n, M.n), T = tierO(M.n), S1 = M.b, a = M.a || 1; let w, h, U, full;
    if(M.g){ const big = M.b; full = spanO(M.g[0] * (1 + GAPO) - GAPO, M.g[1] * (1 + GAPO) - GAPO, M.g[2] * (1 + GAPO) - GAPO).map(v => v * big); }
    else if(T === 1){ const e = shpO(Math.min(3, mx), S1); full = spanO(...e); if(a > 1) full = spanO(...shpO(M.n, S1)); }
    else { const e = shpO(M.n, S1); full = spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * S1); }
    const C = copO(a, full[0], full[1], W, H * .98); U = Math.min(C.U, u * (T === 1 && a === 1 ? 4.2 : 9)); return { U, C, full, x:b.x + b.w / 2, y:b.y + H / 2, cy:b.y + H, W:b.w };
  }
  /* the picture itself, as [svg, …] pieces with their opacity. e: 0 → 1 the last kind of growth */
  function rsP(F, M, x0, y0, from, e){
    const S1 = M.b, U = F.U, out = [];
    if(M.g || tierO(M.n) === 2){ const g = M.g || shpO(M.n, S1), D = S1 * U * (1 + GAPO), was = from || g, cells = S1 * S1 * S1 <= 1000 && U >= 2.6 && g[0] * g[1] * g[2] <= 100; for(let k = g[2] - 1; k >= 0; k--) for(let j = 0; j < g[1]; j++) for(let i = 0; i < g[0]; i++){ const nw = i >= was[0] || j >= was[1] || k >= was[2], q = nw ? (i >= was[0] ? i : j >= was[1] ? j : k) / Math.max(1, (i >= was[0] ? g[0] : j >= was[1] ? g[1] : g[2])) : 0, o = nw ? seg(e, q * .7, q * .7 + .3) : 1; if(o > .01) out.push([blkO(x0 + i * D + k * D * DX, y0 - j * D - k * D * DY, U, S1, S1, S1, cells), o]); } return out; }
    const s = shpO(M.n, S1), h = M.h == null ? s[1] : M.h, d = M.d == null ? s[2] : M.d, f = from || [s[0], h, d]; out.push([blkO(x0, y0, U, lerp(f[0], s[0], e), lerp(f[1], h, e), lerp(f[2], d, e), true), 1]); return out;
  }
  const sizO = (F, M) => { const S1 = M.b; if(M.g || tierO(M.n) === 2) return F.full; const s = shpO(M.n, S1); return spanO(s[0], M.h == null ? s[1] : Math.max(1, M.h), M.d == null ? s[2] : Math.max(1, M.d)); };
  function rsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, F = rsF(b, B), Fa = rsF(b, A), a = B.a || 1, put = (key, M, F1, from, e, q) => { const n = M.a || 1, sz = sizO(F1, M), w = sz[0] * F1.U, h = sz[1] * F1.U, C = F1.C, gx = C.g * F1.U, cw = F1.full[0] * F1.U, ch = F1.full[1] * F1.U; let sv = new Map(); for(let i = 0; i < n; i++){ const c = i % C.c, r = Math.floor(i / C.c), m = r === C.r - 1 ? n - r * C.c : C.c, x = n === 1 ? F1.x - w / 2 : F1.x - (m * cw + (m - 1) * gx) / 2 + c * (cw + gx) + (cw - w) / 2, y = n === 1 ? F1.y + h / 2 : F1.y - (C.r * ch + (C.r - 1) * gx) / 2 + r * (ch + gx) + (ch + h) / 2; rsP(F1, M, x, y, from, e).forEach(([s, oo]) => { const k = oo.toFixed(2); sv.set(k, (sv.get(k) || "") + s); }); } let j = 0; sv.forEach((s, k) => { sp.push(rawS(`${key}${j++}`, s, { z:1, o:op * q * +k })); }); };
    const same = JSON.stringify([A.b, A.n, A.a, A.h, A.d, A.g]) === JSON.stringify([B.b, B.n, B.a, B.h, B.d, B.g]);
    if(z || same) put("rs", B, F, null, 1, 1);
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === tierO(B.n) && Math.abs(F.U - Fa.U) < .01 && tierO(B.n) === 1){ const s = shpO(A.n, A.b), f = [s[0], A.h == null ? s[1] : A.h, A.d == null ? s[2] : A.d]; const M = Object.assign({}, B, { h:lerp(f[1], B.h == null ? shpO(B.n, B.b)[1] : B.h, t), d:lerp(f[2], B.d == null ? shpO(B.n, B.b)[2] : B.d, t) }), S0 = Object.assign({}, B, { n:3 }), w = shpO(B.n, B.b)[0], sz = spanO(lerp(f[0], w, t), Math.max(M.h, .01), Math.max(M.d, .01)); sp.push(rawS("rs0", blkO(F.x - sz[0] * F.U / 2, F.y + sz[1] * F.U / 2, F.U, lerp(f[0], w, t), M.h, M.d, true), { z:1, o:op })); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && A.n === 3 && B.n === 4 && A.h == null && A.d == null){   // the cube shrinks into the first of a row of them
      const S1 = B.b, e = ease(seg(t, 0, .55)), sa = sizO(Fa, A), sb = F.full, xa = Fa.x - sa[0] * Fa.U / 2, ya = Fa.y + sa[1] * Fa.U / 2, xb = F.x - sb[0] * F.U / 2, yb = F.y + sb[1] * F.U / 2; if(t < .55) sp.push(rawS("rs0", blkO(lerp(xa, xb, e), lerp(ya, yb, e), lerp(Fa.U, F.U, e), S1, S1, S1, true), { z:1, o:op })); else put("rs", B, F, [1, 1, 1], seg(t, .55, 1), 1); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === 2 && B.n === A.n + 1) { const e = seg(t, .3, 1); if(t < .3) put("rsa", A, Fa, null, 1, 1 - seg(t, .1, .3)); put("rs", B, F, shpO(A.n, A.b), e, seg(t, .1, .3)); }
    else { put("rsa", A, Fa, null, 1, 1 - seg(t, 0, .4)); put("rs", B, F, null, 1, seg(t, .4, .9)); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "rsC" + k, F.x, F.cy + G.u * 1.6, TB(h), F.W, G.u * 1.45, { c:COL.ink, o:op * p }); });
  }
  /* a number in place value blocks */
  function pvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.D, n = D.length, z = t >= 1, cp = u * 2.6, bw = b.w - u * .6, P = []; const sh = [[1, 1, 1], [1, 10, 1], [10, 10, 1], [10, 10, 10]], sz = sh.map(s => spanO(...s)), ws = D.map((d, i) => i >= 3 ? 2.3 : i === 2 ? 2 : 1.25), tot = ws.reduce((a, v) => a + v, 0); let x = b.x + u * .3; for(let i = n - 1; i >= 0; i--){ const w = bw * ws[i] / tot; P[i] = { x, w }; x += w; }
    const hh = b.h - cp - u * .4, U = Math.min(...D.map((d, i) => d ? i === 0 ? 1e9 : copO(d, sz[i][0], sz[i][1], P[i].w - u * .9, hh).U : 1e9), u * 1.2);
    D.forEach((d, i) => { const q = P[i], on = B.on == null || B.on === i, oa = A.on == null || A.on === i, f = lerp(oa ? 1 : .22, on ? 1 : .22, z ? 1 : t); if(d){ const U1 = i === 0 ? Math.min(U * 1, 40) : U, C = i === 0 ? { c:Math.min(3, d), r:Math.ceil(d / Math.min(3, d)), g:.7 } : copO(d, sz[i][0], sz[i][1], (q.w - u * .9), hh), w = sz[i][0] * U1, h = sz[i][1] * U1, g = C.g * U1; let s = ""; for(let k = 0; k < d; k++){ const c = k % C.c, r = Math.floor(k / C.c), m = r === C.r - 1 ? d - r * C.c : C.c; s += blkO(q.x + q.w / 2 - (m * w + (m - 1) * g) / 2 + c * (w + g), b.y + hh / 2 + (C.r * h + (C.r - 1) * g) / 2 - (C.r - 1 - r) * (h + g), U1, ...sh[i], true); } sp.push(rawS("pv" + i, s, { z:1, o:op * f })); }
      const lab = i === 0 ? nS(d) : `${nS(d)} × 10${i === 1 ? "" : `^{${i}}`}`; fitS(sp, "pvl" + i, q.x + q.w / 2, b.y + hh + u * 1.75, d ? lab : "0", q.w - u * .35, u * 1.3, { c:on && B.on != null ? PWK.i : COL.ink, o:op * Math.max(f, .35) }); });
  }

  /* ---------------- squares made of tiles, and the expression above them ---------------- */
  const loW = c => c > 12 ? 5 : c > 6 ? 4 : c > 3 ? 2 : 1, TL = [["#ede9fe", "#7c3aed"], ["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#fce7f3", "#db2777"]];
  const parW = p => p[0] === "sq" ? [p[1], p[1]] : p[0] === "sp" ? [p[1] + p[2], p[1] + p[2]] : p[0] === "tk" ? [tkW(p[1], p[2]), Math.max(p[2], Math.ceil(p[1] / tkW(p[1], p[2])))] : [loW(p[1]) * 1.14, Math.ceil(p[1] / loW(p[1])) * 1.14], tkW = (c, n) => { for(let w = Math.max(n, Math.ceil(Math.sqrt(c))); w <= c; w++){ const r = Math.ceil(c / w); if(r >= n && c - (r - 1) * w >= (r > n ? 0 : n)) return w; } return c; };
  function tilesO(x, y, U, w, h, C, sw){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x + i * U)} ${f1(y)}v${f1(h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x)} ${f1(y + i * U)}h${f1(w * U)}`; return boxR(x, y, w * U, h * U, C[0], C[1], sw || 2.4) + (g && U > 4 ? `<path d="${g}" stroke="${C[1]}" stroke-opacity=".45" stroke-width="1.2" fill="none"/>` : ""); }
  function parO(p, x, y, U){   // y is the bottom
    const k = p[0]; if(k === "sq"){ let s = tilesO(x, y - p[1] * U, U, p[1], p[1], TL[p[3] || 0]); if(p[2]){ const m = p[1] / p[2]; let g = ""; for(let i = 1; i < m; i++) g += `M${f1(x + i * p[2] * U)} ${f1(y)}v${f1(-p[1] * U)}M${f1(x)} ${f1(y - i * p[2] * U)}h${f1(p[1] * U)}`; s += `<path d="${g}" stroke="#4c1d95" stroke-width="3.4" fill="none"/>`; } return s; }
    if(k === "sp"){ const [, a, n] = p, A1 = a * U, N1 = n * U, y0 = y - A1 - N1; return tilesO(x, y0, U, a, a, TL[1]) + tilesO(x + A1, y0, U, n, a, TL[3]) + tilesO(x, y0 + A1, U, a, n, TL[3]) + tilesO(x + A1, y0 + A1, U, n, n, TL[0]); }
    if(k === "tk"){ const [, c, n] = p, w = tkW(c, n), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++){ const cx = i % w, cy = Math.floor(i / w), out = cx < n && cy < n; s += `<rect x="${f1(x + cx * U + U * .06)}" y="${f1(y - (r - cy) * U + U * .06)}" width="${f1(U * .88)}" height="${f1(U * .88)}" rx="${f1(U * .12)}" fill="${out ? "none" : TL[1][0]}" stroke="${out ? "#dc2626" : TL[1][1]}" stroke-width="${out ? 1.6 : 1.8}"${out ? ' stroke-dasharray="4 3"' : ""}/>`; } return s; }
    const c = p[1], w = loW(c), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++) s += `<rect x="${f1(x + (i % w) * U * 1.14 + U * .06)}" y="${f1(y - (Math.floor(i / w) + 1) * U * 1.14 + U * .1)}" width="${f1(U * .94)}" height="${f1(U * .94)}" rx="${f1(U * .12)}" fill="${TL[1][0]}" stroke="${TL[1][1]}" stroke-width="1.8"/>`; return s;
  }
  const rowsP = P => { const k = P.L.filter(z => z[0] === "sq").length, m = P.L.length; if(k < 5) return [P.L]; const c = Math.ceil(m / 2); return [P.L.slice(0, c), P.L.slice(c)]; };   // five or more squares go in two rows
  const rowW = L => { const W = L.map(parW); return [W.reduce((a, v) => a + v[0], 0) + (L.length - 1) * 1.1, Math.max(...W.map(v => v[1]))]; }, panW = P => { if(!P.L.length) return [0, 0]; const R = rowsP(P).map(rowW); return [Math.max(...R.map(v => v[0])), R.reduce((a, v) => a + v[1], 0) + (R.length - 1) * .8]; };
  /* the row of maths at the top, and a pill round what the index belongs to */
  function exprS(sp, x, y, w, L, hl, op, key){
    const u = G.u, at = k => k === "i" ? .66 : 1, unit = L.map(z => txW(z[0], at(z[1])) + (z[1] === "o" ? .52 : z[1] === "p" ? .04 : z[1] === "i" ? .06 : .02)), tot = unit.reduce((a, v) => a + v, 0), fs = Math.min(u * 2.7, w / tot); let cx = x - tot * fs / 2; const X = [];
    L.forEach((z, i) => { const q = unit[i] * fs; X.push([cx, cx + q]); sp.push(txS(`${key}${i}`, cx + q / 2, y - (z[1] === "i" ? fs * .42 : 0), z[0], { fs:fs * at(z[1]), c:z[1] === "i" ? PWK.i : COL.ink, fix:true, own:true, z:3, o:op })); cx += q; });
    if(hl){ const a = X[hl[0]][0] - fs * .1, c = X[hl[1]][1] + fs * .02; sp.push(rawS(key + "h", `<rect x="${f1(a)}" y="${f1(y - fs * .86)}" width="${f1(c - a)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .26)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * (hl[2] == null ? 1 : hl[2]) })); }
    return fs;
  }
  /* where each panel goes: one scale for all of them, in a row or one under another, whichever lets the tiles be larger */
  function bsL(b, M, top){
    const u = G.u, P = M.P || [], n = P.length; if(!n) return []; const cp = u * 2.5, sz = P.map(panW), W = b.w - u, H = b.h - top, gap = u * 1.6, sw = sz.reduce((a, v) => a + v[0], 0), sh = sz.reduce((a, v) => a + v[1], 0), mh = Math.max(...sz.map(v => v[1])), mw = Math.max(...sz.map(v => v[0])), rowU = Math.min((W - (n - 1) * gap) / sw, (H - cp) / mh), colU = n > 1 ? Math.min(W / mw, (H - n * cp) / sh) : 0, row = rowU >= colU, U = Math.max(2, Math.min(row ? rowU : colU, u * 2.7));
    if(row){ const tot = sw * U + (n - 1) * gap, by = b.y + top + (H - cp - mh * U) / 2 + mh * U; let x = b.x + (b.w - tot) / 2; return sz.map((v, i) => { const w = v[0] * U, cx = x + w / 2; x += w + gap; return { cx, by, U, cw:n > 1 ? Math.max(w + u * 1.3, W / n - u * .4) : W }; }); }
    let y = b.y + top + Math.max(0, H - n * cp - sh * U) / 2; return sz.map(v => { y += v[1] * U; const r = { cx:b.x + b.w / 2, by:y, U, cw:W }; y += cp; return r; });
  }
  function bsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, top = u * 3.9, sig = L => JSON.stringify(L || null), X = b.x + b.w / 2, Y = b.y + u * 2.7, W = b.w - u;
    if(!z && sig(A.ex) !== sig(B.ex)){ if(A.ex) exprS(sp, X, Y, W, A.ex, A.hl, op * (1 - seg(t, 0, .4)), "xa"); if(B.ex) exprS(sp, X, Y, W, B.ex, B.hl, op * seg(t, .5, 1), "xb"); } else if(B.ex) exprS(sp, X, Y, W, B.ex, z || sig(A.hl) === sig(B.hl) ? B.hl : t < .5 ? A.hl && A.hl.slice(0, 2).concat(1 - seg(t, 0, .4)) : B.hl && B.hl.slice(0, 2).concat(seg(t, .5, 1)), op, "xb");
    const PA = A.P || [], PB = B.P || [], LA = bsL(b, A, top), LB = bsL(b, B, top), e = ease(seg(t, 0, .7)), L0 = P => sig(P && P.L);
    const put = (P, l, q, key, cap, q2) => { if(q < .02) return; if(P.L.length){ const R = rowsP(P), pw = panW(P); let py = l.by - pw[1] * l.U, j = 0; R.forEach(L => { const [w, h] = rowW(L); py += h * l.U; let px = l.cx - (R.length > 1 ? pw[0] : w) * l.U / 2; L.forEach(k => { sp.push(rawS(`bs${key}${j++}`, parO(k, px, py, l.U), { z:1, o:op * q })); px += (parW(k)[0] + 1.1) * l.U; }); py += .8 * l.U; }); } if(cap && q2 > .02){ const w = Math.min(l.cw, b.w), fs = Math.min(u * 1.4, w / Math.max(.5, txW(TB(cap), 1))), hw = txW(TB(cap), fs) / 2 + 3; fitS(sp, "bsc" + key, clamp(l.cx, b.x + hw, b.x + b.w - hw), l.by + u * 1.75, TB(cap), w, u * 1.4, { c:COL.ink, o:op * q * q2 }); } };
    PB.forEach((p, i) => { const w = PA[i], l = LB[i]; if(z || !w || L0(w) !== L0(p)){ put(p, l, z ? 1 : seg(t, .45, .95), "b" + i, p.cap, 1); return; } const a = LA[i], m = { cx:lerp(a.cx, l.cx, e), by:lerp(a.by, l.by, e), U:lerp(a.U, l.U, e), cw:lerp(a.cw, l.cw, e) }; put(p, m, 1, "b" + i, null, 0); if(w.cap === p.cap) put({ L:[], cap:p.cap }, m, 1, "c" + i, p.cap, 1); else swapC(w.cap, p.cap, t, (h, q, k) => put({ L:[], cap:h }, m, 1, "c" + i + k, h, q)); });
    if(!z) PA.forEach((w, i) => { if(!PB[i] || L0(w) !== L0(PB[i])) put(w, LA[i], 1 - seg(t, 0, .45), "a" + i, w.cap, 1); });
  }
  /* small pictures to choose from */
  function mini(kind, b){
    const W = 150, Hh = 74, big = /c$/.test(kind) && kind !== "sqc0", n = { row:1, sq:2, cube:3, rowc:4, sqc:5, cubec:6 }[kind], e = shpO(n, b), full = n > 3 ? spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * b) : spanO(...e), U = Math.min((W - 10) / full[0], (Hh - 8) / full[1], 15), x = (W - full[0] * U) / 2, y = (Hh + full[1] * U) / 2; return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${rsP({ U }, { b, n }, x, y, null, 1).map(z => z[0]).join("")}</svg>`;
  }
