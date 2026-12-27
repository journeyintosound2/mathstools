  /* ================= chance/twopics.js: the same people in a Venn diagram and in a two-way table (the Probability series) =================
     After relate/util, bits, stage, steps, parts, and chance/chance.js, crowd.js, venn.js.
     Two yes or no questions sort any crowd into four groups. A group is a number: 1 yes to the first question only, 2 yes to the second only, 3 yes to both, 0 no to both.
     The blue circle squares up into the first column of the table and the orange circle into the top row, so the middle of the Venn is the corner where they cross. The people walk with them.
       manH(x, y, h, group, o) one person: a blue hat is yes to the first question, an orange balloon is yes to the second
       cellOf(group) → [row, column] · grpAt(row, column) the groups counted in one box of the table (row 2 and column 2 are the totals) · BXV, BXT the names of the numbers in each picture
       tabP(box, o) a table with any number of rows and columns → T: T.at(row, column) is one box; row −1 and column −1 are its headings, and the last ones its totals. o = { R, C: the words, ppl: people in the cells, noTot }
       tabS(sp, key, T, o) draws it. o = { val(row, column) → { h, c, f, st, o } or null, tint: the first column blue and the top row orange, o }
       twoP(box, o) both pictures in one room → F = { V, T, p, seat }. o = { A, B, nA, nB: the words (a, b: shorter ones for a small picture), wt: the widest number, w0: the number outside the circles, noT: no totals on the circles, n: [the most people in each group] or null for numbers only, N: the words on the box }
       twoS(sp, key, F, t, o) draws them part of the way (t = 0 the Venn, 1 the table). o = { num: { name: number or words }, col: { name: colour }, on: groups to light up, tots: 0 to 1, grid }
       pplS(sp, key, F, t, n, o) the people, n in each group · numAt(F, name, t) where a number sits · codeP(F, t, p) which group a point is in
     ================= */
  const TWC = { a:"#2563eb", b:"#ea580c", ad:"#1d4ed8", bd:"#c2410c", hot:"#fde047", cov:"#e2e8f0" };
  (function(){
    const body = `<path d="M-31 49V31A27 23 0 0 1 23 31V49Z" fill="#dbe4ef" stroke="#64748b" stroke-width="4" stroke-linejoin="round"/><circle cx="-4" cy="-7" r="15.500" fill="#dbe4ef" stroke="#64748b" stroke-width="4"/>`;
    const hat = `<path d="M-21 -15L-6.500 -47Q-4 -51 -1.500 -47L13 -15Q-4 -8.500 -21 -15Z" fill="${TWC.a}" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>`;
    const bal = `<path d="M32 -13Q35 8 20 27" fill="none" stroke="#7c2d12" stroke-width="3"/><ellipse cx="32" cy="-31" rx="15" ry="17.500" fill="#f97316" stroke="#9a3412" stroke-width="3"/><path d="M26 -39Q28 -43 33 -43" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute";
    e.innerHTML = `<defs>${[0, 1, 2, 3].map(c => `<g id="mn${c}">${c & 2 ? bal : ""}${body}${c & 1 ? hat : ""}</g>`).join("")}</defs>`; document.body.appendChild(e);
  })();
  const MANW = .8, manH = (x, y, h, c, o) => `<use href="#mn${c}" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}/>`;
  const cellOf = c => [c & 2 ? 0 : 1, c & 1 ? 0 : 1], codeC = (i, j) => (i === 0 ? 2 : 0) + (j === 0 ? 1 : 0);
  /* the groups counted in a box: a cell is one group, a total is two, and the corner is everyone */
  const grpAt = (i, j) => [0, 1].filter(r => i === 2 || r === i).flatMap(r => [0, 1].filter(s => j === 2 || s === j).map(s => codeC(r, s)));
  /* the names of the numbers: "0" to "3" the groups, A everyone in the blue circle, a everyone outside it, B and b the same for orange, N everyone */
  const BXT = { 3:[0, 0], 2:[0, 1], 1:[1, 0], 0:[1, 1], A:[2, 0], a:[2, 1], B:[0, 2], b:[1, 2], N:[2, 2] }, GRP = Object.keys(BXT).reduce((m, k) => { m[k] = grpAt(...BXT[k]).sort(); return m; }, {});

  /* on a tall narrow board a picture sits nearer the question than the bottom */
  const midY = () => G.wide || G.card ? .5 : .2;
  /* ---------------- a table ---------------- */
  const TABC = new Map();
  /* words in a box: in one line or two, smaller if they have to be */
  function fitW(t, w, fs, min){ let f = fs, L = lineUp(t, w, f), m = Math.max(...L.map(z => txW(z, f, "ui"))); if(m > w){ f = Math.max(min || (G.card ? 6 : 9.6), f * w / m); L = lineUp(t, w, f); } return { L, fs:f, w:Math.max(...L.map(z => txW(z, f, "ui"))) }; }
  function tabP(b, o){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u, midY(), o.R, o.C, o.ppl, o.noTot, o.big].map(v => typeof v === "number" ? +v.toFixed(1) : v)); let T = TABC.get(key); if(T) return T;
    const nr = o.R.length, nc = o.C.length, k = o.noTot ? 0 : 1, fs = ft(.98), tw0 = txW("Total", fs, "ui") + u * .8, ws = o.R.concat(k ? ["Total"] : []);
    let hd = Math.min(b.w * .3, Math.max(...ws.map(t => fitW(t, Math.max(b.w * .17, u * 4.4), fs).w)) + u * .9), W = b.w - hd, tw = k ? o.ppl ? Math.max(tw0, u * 3.2) : W / (nc + 1) : 0, cw = (W - tw) / nc;
    const cap = o.big || 7.6; if(!o.ppl && cw > u * cap){ cw = u * cap; tw = k ? cw : 0; }
    let heads = o.C.map(t => fitW(t, cw - u * .5, fs)), ht = Math.max(...heads.map(z => z.L.length)) * fs * 1.2 + u * .75, th = k ? o.ppl ? u * 2.1 : (b.h - ht) / (nr + 1) : 0, ch = (b.h - ht - th) / nr;
    if(o.ppl){ if(cw > ch * 1.9){ cw = ch * 1.9; } if(ch > cw * 1.15) ch = cw * 1.15; } else if(ch > Math.min(u * cap * .56, cw * .82)){ ch = Math.min(u * cap * .56, cw * .82); th = k ? ch : 0; }
    /* every heading in one size: the smallest that any of them needs */
    const f1s = Math.min(...o.C.map(t => fitW(t, cw - u * .5, fs).fs), ...o.R.map(t => fitW(t, hd - u * .7, fs).fs)); heads = o.C.map(t => fitW(t, cw - u * .5, f1s)); const w = hd + nc * cw + tw, h = ht + nr * ch + th, x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) * midY(), X = j => x + hd + j * cw, Y = i => y + ht + i * ch;
    T = { x, y, w, h, hd, ht, cw, ch, tw, th, nr, nc, k, fs, C:heads, R:o.R.map(t => fitW(t, hd - u * .7, f1s)), Tw:fitW("Total", Math.min(hd - u * .5, tw - u * .3 || 1e3), f1s),
      at:(i, j) => ({ x:j < 0 ? x : X(j), y:i < 0 ? y : Y(i), w:j < 0 ? hd : j === nc ? tw : cw, h:i < 0 ? ht : i === nr ? th : ch }), in:{ x:X(0), y:Y(0), w:nc * cw, h:nr * ch } };
    if(TABC.size > 120) TABC.clear(); TABC.set(key, T); return T;
  }
  const midR = r => [r.x + r.w / 2, r.y + r.h / 2], inR = (r, p, m) => p[0] >= r.x - (m || 0) && p[0] <= r.x + r.w + (m || 0) && p[1] >= r.y - (m || 0) && p[1] <= r.y + r.h + (m || 0);
  const linesS = (W, x, y, c) => W.L.map((t, j) => oneText(x, y + W.fs * .35 + (j - (W.L.length - 1) / 2) * W.fs * 1.18, t, W.fs, "middle", "ui", c, 1, false)).join("");
  function tabS(sp, key, T, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, { nr, nc, k } = T; if(op <= .003) return; const X1 = T.x + T.w, Y1 = T.y + T.h, r = u * .5, sw = 1.8;
    let s = `<path d="M${f1(T.x + T.hd)} ${f1(T.y)}H${f1(X1 - r)}Q${f1(X1)} ${f1(T.y)} ${f1(X1)} ${f1(T.y + r)}V${f1(Y1 - r)}Q${f1(X1)} ${f1(Y1)} ${f1(X1 - r)} ${f1(Y1)}H${f1(T.x + r)}Q${f1(T.x)} ${f1(Y1)} ${f1(T.x)} ${f1(Y1 - r)}V${f1(T.y + T.ht)}H${f1(T.x + T.hd)}Z" fill="#fff" stroke="none"/>`;
    s += `<rect x="${f1(T.x + T.hd)}" y="${f1(T.y)}" width="${f1(T.w - T.hd)}" height="${f1(T.ht)}" fill="#f1f5f9"/><rect x="${f1(T.x)}" y="${f1(T.y + T.ht)}" width="${f1(T.hd)}" height="${f1(T.h - T.ht)}" fill="#f1f5f9"/>`;
    if(k) s += `<rect x="${f1(X1 - T.tw)}" y="${f1(T.y + T.ht)}" width="${f1(T.tw)}" height="${f1(T.h - T.ht)}" fill="#f8fafc"/><rect x="${f1(T.x + T.hd)}" y="${f1(Y1 - T.th)}" width="${f1(T.w - T.hd)}" height="${f1(T.th)}" fill="#f8fafc"/>`;
    sp.push(rawS(key + "g", s, { z:0, o:op }));
    if(o.tint){ const a = T.at(0, 0), i0 = T.in; sp.push(rawS(key + "n", `<rect x="${f1(a.x)}" y="${f1(a.y)}" width="${f1(a.w)}" height="${f1(i0.h)}" fill="#3b82f6" fill-opacity=".13"/><rect x="${f1(a.x)}" y="${f1(a.y)}" width="${f1(i0.w)}" height="${f1(a.h)}" fill="#fb923c" fill-opacity=".13"/>`, { z:0, o:op })); }
    let l = ""; for(let i = 0; i <= nr + k; i++){ const y = T.y + T.ht + (i <= nr ? i * T.ch : nr * T.ch + T.th); l += `M${f1(T.x)} ${f1(y)}H${f1(X1)}`; } for(let j = 0; j <= nc + k; j++){ const x = T.x + T.hd + (j <= nc ? j * T.cw : nc * T.cw + T.tw); l += `M${f1(x)} ${f1(T.y)}V${f1(Y1)}`; } l += `M${f1(T.x + T.hd)} ${f1(T.y)}H${f1(X1)}M${f1(T.x)} ${f1(T.y + T.ht)}V${f1(Y1)}`;
    sp.push(rawS(key + "l", `<path d="${l}" stroke="#94a3b8" stroke-width="${sw}" fill="none" stroke-linecap="square"/>`, { z:0, o:op }));
    let w = ""; T.C.forEach((W, j) => { const r0 = T.at(-1, j), first = o.tint && j === 0; if(o.skip && j === 0) return; if(first) w += `<rect x="${f1(r0.x)}" y="${f1(r0.y)}" width="${f1(r0.w)}" height="${f1(r0.h)}" fill="${TWC.a}"/>`; w += linesS(W, ...midR(r0), first ? "#fff" : COL.line); }); T.R.forEach((W, i) => { const r0 = T.at(i, -1), first = o.tint && i === 0; if(o.skip && i === 0) return; if(first) w += `<rect x="${f1(r0.x)}" y="${f1(r0.y)}" width="${f1(r0.w)}" height="${f1(r0.h)}" fill="${TWC.b}"/>`; w += linesS(W, ...midR(r0), first ? "#fff" : COL.line); });
    if(k) w += linesS(T.Tw, ...midR(T.at(-1, nc)), COL.muted) + linesS(T.Tw, ...midR(T.at(nr, -1)), COL.muted); sp.push(rawS(key + "w", w, { z:1, o:op }));
    if(o.val) for(let i = 0; i < nr + k; i++) for(let j = 0; j < nc + k; j++){ const v = o.val(i, j); if(v) numS(sp, key + i + "_" + j, T.at(i, j), v, op); }
  }
  /* one number in its box: v = { h: what it says, c: its colour, f: the box behind it, st: its edge, fs, o } */
  function numS(sp, key, r, v, op){ const m = 2.2, o = (op == null ? 1 : op) * (v.o == null ? 1 : v.o); if(o <= .003) return; if(v.f || v.st) sp.push(rawS(key + "f", `<rect x="${f1(r.x + m)}" y="${f1(r.y + m)}" width="${f1(r.w - 2 * m)}" height="${f1(r.h - 2 * m)}" rx="${f1(Math.min(G.u * .35, r.h * .2))}" fill="${v.f || "none"}" stroke="${v.st || "none"}" stroke-width="${v.sw || 3}"/>`, { z:1, o })); if(v.h !== "" && v.h != null) valS(sp, key + "t", r.x + r.w / 2, r.y + r.h / 2, v.h, { fs:Math.min(v.fs || Math.min(ft(1.5), r.h * .62), r.w * .8 / wd1(v.h)), c:v.c, o, halo:!v.f }); }
  const wd1 = h => typeof h === "object" ? 1.2 : Math.max(.3, txW(typeof h === "number" ? kn(h) : String(h), 1));
  /* a number, or a chance as a fraction, with its middle at (x, y) */
  function valS(sp, key, x, y, h, o){ if(h && h.d != null){ if(formOf(h) === "f" && h.d !== 1){ fracS(sp, key, x, y, h.n, h.d, { fs:o.fs * .72, c:o.c || COL.ink, o:o.o }); return; } h = cT(h); } sp.push(txS(key, x, y + o.fs * .35, typeof h === "number" ? kn(h) : String(h), { fs:o.fs, c:o.c || COL.ink, fix:true, own:true, halo:o.halo !== false, o:o.o, z:o.z == null ? 3 : o.z, cls:o.cls || "mt" })); }

  /* ---------------- the Venn, with room for its people ---------------- */
  function vennP(b, o){
    const u = G.u, small = Math.min(b.w / 3.12, b.h / 2.6) < u * 7.4 && o.a, L = small ? [o.a, o.b] : [o.A, o.B], fs = ft(1), big = Math.max(...L.map(t => t.length)) > 13, tg = o.noT ? 0 : Math.max(u * 2.5, txW(o.wt || "100", ft(1.12)) + u * .9), nx = Math.max(u * 1.7, txW(o.wt || "10", ft(1.8)) / 2 + u * .5), ph = (big ? 2.75 : 1.75) * u, top = Math.max(ph / 2 + u * .35, u * .9), bot = u * .7, iw = b.w - u * 1.4, cx = b.x + b.w / 2;
    const make = (q, hs) => {
      const ih = b.h - top - bot - (hs || 0), R0 = Math.min(ih / 2, iw / 3.12), cy = b.y + top + ih / 2, r = R0 * q, d = r * .56, C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }], mw = r * 1.46 - tg, w0 = Math.max(mw, u * 3) - u * .8, f0 = Math.min(...L.map(t => fitW(t, w0, fs).fs)), pills = L.map((t, i) => { const W = fitW(t, w0, f0), w = W.w + u * .95, h = W.L.length * W.fs * 1.2 + u * .42, s = i ? 1 : -1, all = w + tg; let x = cx + s * (d + r * .3); x = clamp(x, b.x + all / 2 + 2, b.x + b.w - all / 2 - 2); const y = cy - r * .955; return { L:W.L, fs:W.fs, x:x - s * tg / 2, y, w, h, tx:x + s * (all / 2 - tg / 2), tw:tg }; });
      const num = { 1:[cx - r, cy], 2:[cx + r, cy], 3:[cx, cy], 0:[b.x + b.w - (o.n ? u * 1.7 : nx), b.y + b.h - u * 1.4] };
      /* the number outside goes into the corner, and gets smaller if it would touch the orange circle */
      let fz = ft(1.8); if(!o.n){ const w = wd1(o.w0 || o.wt || "100"), at = z => [b.x + b.w - u * .55 - w * z / 2, b.y + b.h - u * .5 - z * .37]; while(fz > ft(.9) && Math.hypot(at(fz)[0] - w * fz / 2 - C[1].x, at(fz)[1] - fz * .37 - C[1].y) < r + u * .25) fz *= .96; num[0] = at(fz); }
      return { box:b, C, pills, r, d, num, f0:fz, title:o.N || "" };
    };
    if(!o.n) return Object.assign(make(1), { p:0 });
    /* the people outside both circles stand together, near their number, unless there are too many of them */
    let best = null; const many = o.n[0] > (o.n[1] + o.n[2] + o.n[3]) * .5; for(const hs of [0, 1.4, 2.2, 3]) for(const q of [1, .92, .84]){ const V = make(q, hs * u); V.low = many ? null : V.C[0].y; let lo = 4, hi = u * 3; const fit = p => [3, 1, 2, 0].every(c => !o.n[c] || packV(V, c, p, u).length >= o.n[c]); if(best && !fit(best.p * 1.04)) continue; if(!fit(lo)) continue; for(let i = 0; i < 12; i++){ const m = (lo + hi) / 2; if(fit(m)) lo = m; else hi = m; } if(!best || lo > best.p) best = Object.assign(V, { p:lo }); }
    if(!best) best = Object.assign(make(1), { p:u * .6, tight:true }); best.sl = {}; [0, 1, 2, 3].forEach(c => { best.sl[c] = packV(best, c, best.p, u); }); return best;
  }
  /* places for people of height p in one region, nearest to its number first */
  function packV(V, code, p, u){
    const b = V.box, w = p * MANW, m = Math.max(2, p * .1), nw = u * 1.25, nh = u * .92, obs = Object.keys(V.num).map(c => ({ x0:V.num[c][0] - nw, x1:V.num[c][0] + nw, y0:V.num[c][1] - nh, y1:V.num[c][1] + nh })).concat(V.pills.map(q => ({ x0:Math.min(q.x - q.w / 2, q.tx - q.tw / 2) - 2, x1:Math.max(q.x + q.w / 2, q.tx + q.tw / 2) + 2, y0:q.y - q.h / 2 - 2, y1:q.y + q.h / 2 + 2 })), V.title ? [{ x0:b.x, x1:b.x + u * 1.6 + txW(V.title, ft(.9), "ui"), y0:b.y + b.h - u * .6, y1:b.y + b.h }] : []);
    const ok = (x, y) => { const X0 = x - w / 2, X1 = x + w / 2, Y0 = y - p / 2, Y1 = y + p / 2; if(X0 < b.x + m || X1 > b.x + b.w - m || Y0 < b.y + m || Y1 > b.y + b.h - m || !code && V.low != null && Y0 < V.low) return false;
      for(let i = 0; i < 2; i++){ const c = V.C[i]; if(code >> i & 1){ const dx = Math.max(Math.abs(X0 - c.x), Math.abs(X1 - c.x)), dy = Math.max(Math.abs(Y0 - c.y), Math.abs(Y1 - c.y)); if(dx * dx + dy * dy > (c.r - m * .4) ** 2) return false; } else { const dx = c.x - clamp(c.x, X0, X1), dy = c.y - clamp(c.y, Y0, Y1); if(dx * dx + dy * dy < (c.r + m * .6) ** 2) return false; } }
      return obs.every(q => X1 <= q.x0 || X0 >= q.x1 || Y1 <= q.y0 || Y0 >= q.y1); };
    const out = [], st = Math.max(1.5, p * .1), gap = w * 1.03, H = V.num[code], x0 = code ? (code & 1 ? V.C[0].x - V.r : V.C[1].x - V.r) : b.x, x1 = code ? (code & 2 ? V.C[1].x + V.r : V.C[0].x + V.r) : b.x + b.w;
    const row = y => { let a = null; for(let x = x0; x <= x1 + st; x += st){ const g = x <= x1 && ok(x, y); if(g && a == null) a = x; if(!g && a != null){ const e = x - st, n = Math.floor((e - a) / gap + 1e-6) + 1, c = (a + e) / 2; for(let i = 0; i < n; i++) out.push([c + (i - (n - 1) / 2) * gap, y]); a = null; } } };
    if(code) for(let j = 0; j < 60; j++){ const y1 = H[1] - j * p, y2 = H[1] + j * p; if(y1 < H[1] - V.r) break; row(y1); if(j) row(y2); } else for(let y = b.y + b.h - m - p / 2; y > b.y; y -= p) row(y);
    return out.sort((q, z) => Math.hypot(q[0] - H[0], (q[1] - H[1]) * 1.1) - Math.hypot(z[0] - H[0], (z[1] - H[1]) * 1.1));
  }

  /* ---------------- both, in one room ---------------- */
  const TWP = new Map();
  function twoP(b, o){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([o.A, o.B, o.nA, o.nB, o.n, o.N, o.cap, o.noT, o.wt, o.w0, o.a])); let F = TWP.get(key); if(F) return F;
    const cap = o.cap || (o.n ? 2.1 : 2.3), vb = Object.assign({}, b); vb.y += u * .3; vb.h -= u * .3 + u * .45; if(vb.w > vb.h * cap){ const w = vb.h * cap; vb.x += (vb.w - w) / 2; vb.w = w; } if(vb.h > vb.w * .86){ const h = vb.w * .86; vb.y += (vb.h - h) * midY(); vb.h = h; }
    const V = vennP(vb, o), T = tabP({ x:b.x + 2, y:b.y + 2, w:b.w - 4, h:b.h - 4 }, { R:[o.B, o.nB], C:[o.A, o.nA], ppl:!!o.n, big:o.big }); F = { V, T, o };
    if(o.n){ const nz = u * 2.3, room = c => { const r = T.at(...cellOf(c)), g = u * .55; return { x:r.x + g, y:r.y + g, w:r.w - nz - g, h:r.h - 2 * g }; }, col = (r, p) => Math.floor(r.w / (p * MANW) + 1e-6), fits = p => [0, 1, 2, 3].every(c => { if(!o.n[c]) return true; const r = room(c), k = col(r, p); return k > 0 && Math.ceil(o.n[c] / k) * p <= r.h; });
      let lo = 3, hi = V.tight ? u * 3 : Math.min(u * 3, V.p * 1.35); for(let i = 0; i < 14; i++){ const m = (lo + hi) / 2; if(fits(m)) lo = m; else hi = m; } T.p = lo;
      F.tseat = c => { const r = room(c), n = o.n[c], k = Math.max(1, Math.min(col(r, lo), Math.max(1, Math.round(Math.sqrt(n / MANW * r.w / r.h * MANW)) || 1))); let kk = k; while(Math.ceil(n / kk) * lo > r.h && kk < col(r, lo)) kk++; const rows = Math.ceil(n / kk), x0 = r.x + (r.w - kk * lo * MANW) / 2, y0 = r.y + (r.h - rows * lo) / 2; return [...Array(n).keys()].map(i => [x0 + (i % kk + .5) * lo * MANW, y0 + (Math.floor(i / kk) + .5) * lo]); };
      /* who goes where: those on the left stay on the left */
      F.seat = {}; [0, 1, 2, 3].forEach(c => { const sl = V.sl[c], a = [...Array(o.n[c]).keys()].map(i => sl[i] || sl[i % Math.max(1, sl.length)] || [V.box.x + V.box.w / 2, V.box.y + V.box.h / 2]), z = F.tseat(c), k = q => q[0] + q[1] * .45, ia = a.map((q, i) => i).sort((i, j) => k(a[i]) - k(a[j])), iz = z.map((q, i) => i).sort((i, j) => k(z[i]) - k(z[j])); F.seat[c] = []; ia.forEach((i, n) => { F.seat[c][i] = [a[i], z[iz[n]]]; }); }); }
    F.tn = c => { const r = T.at(...cellOf(c)); return o.n ? [r.x + r.w - u * 1.25, r.y + r.h / 2] : midR(r); };
    if(TWP.size > 60) TWP.clear(); TWP.set(key, F); return F;
  }
  const mixR2 = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t), rx:lerp(a.rx || 0, b.rx || 0, t) });
  /* the outlines, t of the way: the box, the blue shape and the orange shape */
  function shapesP(F, t){
    const { V, T } = F, a = T.at(0, 0), i0 = T.in, u = G.u, C = V.C.map(c => ({ x:c.x - c.r, y:c.y - c.r, w:2 * c.r, h:2 * c.r, rx:c.r })), k = u * .14, j = u * .34;
    return { box:mixR2(Object.assign({ rx:u * .7 }, V.box), Object.assign({ rx:0 }, i0), t), a:mixR2(C[0], { x:a.x + k, y:a.y + k, w:a.w - 2 * k, h:i0.h - 2 * k, rx:u * .3 }, t), b:mixR2(C[1], { x:i0.x + j, y:i0.y + j, w:i0.w - 2 * j, h:a.h - 2 * j, rx:u * .3 }, t) };
  }
  const inRR = (r, p) => { if(!inR(r, p)) return false; const dx = Math.max(r.x + r.rx - p[0], p[0] - (r.x + r.w - r.rx), 0), dy = Math.max(r.y + r.rx - p[1], p[1] - (r.y + r.h - r.rx), 0); return dx * dx + dy * dy <= r.rx * r.rx + 1e-6; };
  const codeP = (F, t, p) => { const Z = shapesP(F, t); if(t >= 1){ for(const c of [0, 1, 2, 3]) if(inR(F.T.at(...cellOf(c)), p)) return c; return null; } return !inR(Z.box, p) ? null : (inRR(Z.a, p) ? 1 : 0) + (inRR(Z.b, p) ? 2 : 0); };
  const rrH = (r, at) => `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(Math.max(0, r.w))}" height="${f1(Math.max(0, r.h))}" rx="${f1(r.rx || 0)}" ${at || ""}/>`;
  /* one group, or several, lit up: worked out from the outlines, so it is right at every moment of the change */
  function litS(sp, key, F, t, codes, o){
    o = o || {}; if(!codes || !codes.length) return; const Z = shapesP(F, t), id = "lt" + key, fl = o.f || TWC.hot, big = rrH(Z.box, `fill="${fl}"`), cells = t >= 1; let s = "";
    if(cells) s = codes.map(c => rrH(F.T.at(...cellOf(c)), `fill="${fl}"`)).join(""); else { s = `<defs><clipPath id="${id}a">${rrH(Z.a)}</clipPath><clipPath id="${id}b">${rrH(Z.b)}</clipPath><mask id="${id}na" maskUnits="userSpaceOnUse" x="0" y="0" width="${f1(G.W)}" height="${f1(G.H)}">${rrH(Z.box, `fill="#fff"`)}${rrH(Z.a, `fill="#000"`)}</mask><mask id="${id}nb" maskUnits="userSpaceOnUse" x="0" y="0" width="${f1(G.W)}" height="${f1(G.H)}">${rrH(Z.box, `fill="#fff"`)}${rrH(Z.b, `fill="#000"`)}</mask></defs>`;
      codes.forEach(c => { s += `<g ${c & 1 ? `clip-path="url(#${id}a)"` : `mask="url(#${id}na)"`}><g ${c & 2 ? `clip-path="url(#${id}b)"` : `mask="url(#${id}nb)"`}>${big}</g></g>`; }); }
    sp.push(rawS(key, s, { z:0, o:(o.o == null ? 1 : o.o) * .55 }));
  }
  const numAt = (F, id, t) => { const { V, T } = F, u = G.u, r = T.at(...BXT[id]); if(/[0-3]/.test(id)) return lerp2(V.num[id], F.tn(+id), t); if(id === "A" || id === "B"){ const p = V.pills[id === "A" ? 0 : 1]; return lerp2([p.tx, p.y], midR(r), t); } return id === "N" ? lerp2([V.box.x + u * .9 + txW(V.title, ft(.9), "ui") / 2, V.box.y + V.box.h], midR(r), t) : midR(r); };
  /* o.num: what each number says; a name that is missing shows nothing. o.fs the size of the four in the middle */
  function twoS(sp, key, F, t, o){
    o = o || {}; const u = G.u, { V, T } = F, op = o.o == null ? 1 : o.o, Z = shapesP(F, t), gt = seg(t, .5, 1), sw = Math.max(2.6, u * .19), tots = o.tots == null ? 1 : o.tots, num = o.num || {}, col = o.col || {};
    if(gt > 0 && o.grid !== false) tabS(sp, key + "T", T, { o:op * gt, skip:true });
    sp.push(rawS(key + "b", rrH(Z.box, `fill="${gt > 0 ? "none" : "#fff"}" stroke="#94a3b8" stroke-width="2"`), { z:0, o:op }));
    sp.push(rawS(key + "f", rrH(Z.a, `fill="#3b82f6" fill-opacity=".13"`) + rrH(Z.b, `fill="#fb923c" fill-opacity=".13"`), { z:0, o:op })); litS(sp, key + "on", F, t, o.on, { o:op * (o.onO == null ? 1 : o.onO), f:o.onC }); sp.push(rawS(key + "e", rrH(Z.a, `fill="none" stroke="${TWC.a}" stroke-width="${f1(sw)}"`) + rrH(Z.b, `fill="none" stroke="${TWC.b}" stroke-width="${f1(sw)}"`), { z:1, o:op }));
    [["A", 0, -1, 0, T.C[0]], ["B", 1, 0, -1, T.R[0]]].forEach(([id, i, r, c, W]) => {
      const p = V.pills[i], q = T.at(r, c), z = { x:lerp(p.x, q.x + q.w / 2, t), y:lerp(p.y, q.y + q.h / 2, t), w:lerp(p.w, q.w, t), h:lerp(p.h, q.h, t) }, L = t < .5 ? p.L : W.L, fs = lerp(p.fs, W.fs, t), v = num[id], cc = i ? TWC.b : TWC.a, cd = i ? TWC.bd : TWC.ad; let po = 1;
      /* the orange words would have to cross the crowd to get to their row, so they fade out on the circle and come back at the end of the row */
      if(i && t > 0 && t < 1){ if(t < .5){ const c = V.C[1], B = Z.b; z.x = B.x + B.w * (p.x - c.x + c.r) / (2 * c.r); z.y = B.y + (p.y - c.y + c.r) * (1 - t); z.w = p.w; z.h = p.h; po = 1 - seg(t, .12, .4); } else { z.x = q.x + q.w / 2; z.y = q.y + q.h / 2; z.w = q.w; z.h = q.h; po = seg(t, .62, .95); } }
      if(v != null && tots > 0 && p.tw){ const e = numAt(F, id, t), hh = Math.min(z.h, p.h), tt = 1 - seg(t, .45, .9); sp.push(rawS(key + "q" + id, `<rect x="${f1(e[0] - p.tw / 2)}" y="${f1(e[1] - hh / 2)}" width="${f1(p.tw)}" height="${f1(hh)}" rx="${f1(Math.min(hh / 2, u * .5))}" fill="#fff" stroke="${cc}" stroke-width="2.4"/>`, { z:2, o:op * tots * tt })); valS(sp, key + "v" + id, e[0], e[1], v, { fs:lerp(Math.min(ft(1.12), typeof v === "object" ? u * 1.3 : 99), ft(1.4), t), c:col[id] || cd, o:op * tots, halo:t > .5 }); }
      sp.push(rawS(key + "p" + id, `<rect x="${f1(z.x - z.w / 2)}" y="${f1(z.y - z.h / 2)}" width="${f1(z.w)}" height="${f1(z.h)}" rx="${f1(lerp(Math.min(p.h / 2, u * .8), 0, i ? (t < .5 ? 0 : 1) : t))}" fill="${cc}"/>${linesS({ L, fs:i ? (t < .5 ? p.fs : W.fs) : fs }, z.x, z.y, "#fff")}`, { z:2, o:op * po }));
    });
    if(V.title && t < .5) sp.push(rawS(key + "t", `<rect x="${f1(V.box.x + u * .9)}" y="${f1(V.box.y + V.box.h - ft(.9) * .8)}" width="${f1(txW(V.title, ft(.9), "ui") + u * .7)}" height="${f1(ft(.9) * 1.6)}" rx="5" fill="${o.titF || "#fff"}"/>${oneText(V.box.x + u * 1.25 + txW(V.title, ft(.9), "ui") / 2, V.box.y + V.box.h + ft(.9) * .34, V.title, ft(.9), "middle", "ui", COL.line, 1, false)}`, { z:2, o:op * (1 - seg(t, 0, .35)) }));
    ["a", "b", "N"].forEach(id => { if(num[id] == null) return; const e = midR(T.at(...BXT[id])); valS(sp, key + "v" + id, e[0], e[1], num[id], { fs:ft(1.4), c:col[id] || COL.ink, o:op * tots * gt }); });
    [0, 1, 2, 3].forEach(c => { if(num[c] == null) return; const e = numAt(F, String(c), t), f = o.fs || ft(F.o.n ? 1.5 : 1.8); let f0 = Math.min(f, V.r * (c === 3 ? .72 : .92) / wd1(num[c]));
      if(!c && !F.o.n) f0 = Math.min(f0, V.f0 * (num[c].d != null ? .8 : 1));
      valS(sp, key + "v" + c, e[0], e[1], num[c], { fs:lerp(f0, Math.min(f, T.cw * .8 / wd1(num[c])), t), c:col[c] || COL.ink, o:op * (o.no && o.no[c] != null ? o.no[c] : 1) }); });
  }
  /* the people: n = [how many in each group]; those nearest their number set off first */
  function pplS(sp, key, F, t, n, o){
    o = o || {}; const { V, T } = F, M = []; [0, 1, 2, 3].forEach(c => { for(let i = 0; i < n[c]; i++){ const z = F.seat[c] && F.seat[c][i] || [V.sl[c][i % Math.max(1, V.sl[c].length)], null], a = z[0], b = z[1] || a, e = t <= 0 ? 0 : t >= 1 ? 1 : late(t, i, n[c], .3), h0 = lerp(V.p, T.p || V.p, e) * .95; let p = { x:lerp(a[0], b[0], e), y:lerp(a[1], b[1], e), h:h0 }; if(e > 0 && e < 1) p = walk({ x:a[0], y:a[1], h:h0 }, { x:b[0], y:b[1], h:h0 }, e); M.push({ x:p.x, y:p.y, h:h0, c, o:o.dim && !o.dim.includes(c) ? o.dimO == null ? .22 : o.dimO : 1, i }); } });
    if(o.from) M.forEach(m => { const z = o.from(m.c, m.i); if(z){ const e = z.t == null ? 1 : z.t, q = walk(z, m, e); m.x = q.x; m.y = q.y; m.h = q.h; if(z.c != null && e < .5) m.c = z.c; } });
    M.sort((a, b) => a.y - b.y); sp.push(rawS(key, M.map(m => manH(m.x, m.y, m.h, m.c, m.o)).join(""), { z:1, o:o.o }));
  }
