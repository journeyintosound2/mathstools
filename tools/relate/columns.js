  /* ================= relate/columns.js: a pattern's pieces stacked into columns, so that their tops are the graph (Stage 4 Linear series) =================
     After stage.js, bars.js (nice, nTicks) and figures.js. A column is made of lots: the start (blue) at the bottom, then one lot for every step (orange, in turn). Under the columns is the table, in line with them.
       colF(b, o) the room for them. o = { n0, n1 the first and the last, top the most, y0 the least (0, or less), heads the two words beside the table, strip room for small figures, tp room above, cap widest slot } → X(n), Y(v), w, ty …
       mixCF(A, B, t) between two of them · lotsOf(R, n) → [[from, to, which lot]]: R = { m, b } or { C } (how many in each figure, when the steps aren't equal)
       colAx the lines across and their numbers (minor: a faint line for every 1) · colRow the table: val(n) → [top, bottom, colour, opacity] · colB one column (as a drawing) · colArr the arrows between the tops, "+3" · colTop the dots on the tops and the line through them
       stripAt, stripS the small figures under their columns · stackS every piece of every figure going to its place in its column */
  const CFK = ["x", "R", "y", "B", "n0", "n1", "top", "y0", "ty", "rh", "fs", "strip", "hw", "bx", "bR"];
  function mkCF(z){ const sl = (z.R - z.x) / (z.n1 - z.n0 + 1), sy = (z.B - z.y) / (z.top - z.y0); return Object.assign({}, z, { sl, sy, w:Math.min(sl * .64, 74), X:n => z.x + (n - z.n0 + .5) * sl, Y:v => z.B - (v - z.y0) * sy, ix:px => (px - z.x) / sl + z.n0 - .5, iy:py => z.y0 + (z.B - py) / sy }); }
  function colF(b, o){
    const u = G.u, fs = o.fs || clamp(u * 1.02, 12.5, 24), heads = o.heads || [], rh = heads.length ? fs * 1.66 : 0, hw = Math.max(0, ...heads.map(h => txW(h, Math.max(fs * .84, 11), "ui")), txW(vs(Math.floor(o.top)), fs * .84)) + u * .75, J = o.n1 - o.n0 + 1, st = o.strip || 0;
    let x = b.x + hw, R = b.x + b.w - u * .4; const cap_ = (o.cap || 128) * J; if(R - x > cap_){ const c = (x + R) / 2 - (o.left ? (R - x - cap_) / 2 : 0); x = c - cap_ / 2; R = c + cap_ / 2; }
    const y = b.y + u * (o.tp == null ? 1.5 : o.tp), ty = b.y + b.h - 2 * rh, B = ty - st - (heads.length ? st ? u * .3 : u * .8 : u * .5); return mkCF({ x, R, y, B, n0:o.n0, n1:o.n1, top:o.top, y0:o.y0 || 0, ty, rh, fs, strip:st, hw, bx:b.x, bR:b.x + b.w });
  }
  const mixCF = (A, B, t) => t <= 0 ? A : t >= 1 ? B : mkCF(Object.fromEntries(CFK.map(k => [k, lerp(A[k], B[k], t)])));
  function lotsOf(R, n){
    if(R.C){ const L = []; let a = 0; for(let j = 0; j <= n; j++){ const c = R.C(j) || 0; if(c > a) L.push([a, c, j]); a = Math.max(a, c); } return L; }
    const { m, b } = R, y = m * n + b; if(m < 0){ const L = y > 0 ? [[0, y, 0]] : []; for(let j = n; j >= 1; j--){ const t0 = b + m * j, t1 = b + m * (j - 1); if(t1 > 0) L.push([Math.max(0, t0), t1, -j]); } return L; }
    const L = b > 0 ? [[0, b, 0]] : []; for(let j = 1; j <= n; j++){ const t0 = Math.max(0, b + m * (j - 1)), t1 = b + m * j; if(t1 > t0) L.push([t0, t1, j]); } return L;
  }
  /* one column: L its lots; o.x, o.w, col(lot) → [fill, edge] or null */
  function colB(F, n, L, o){
    o = o || {}; const w = o.w || F.w, x = (o.x == null ? F.X(n) : o.x) - w / 2, un = F.sy >= 4.6; let h = "";
    L.forEach(([a, c, j]) => { const y1 = F.Y(c), y0 = F.Y(a), H = y0 - y1; if(H < .4) return; if(j < 0){ h += `<rect x="${f1(x + 1)}" y="${f1(y1 + 1)}" width="${f1(w - 2)}" height="${f1(Math.max(.5, H - 2))}" rx="2" fill="#fff7ed" stroke="#ea580c" stroke-width="1.3" stroke-dasharray="4 3"/>`; return; }
      const k = o.col ? o.col(j) : grpC(j); if(!k) return; h += `<rect x="${f1(x)}" y="${f1(y1)}" width="${f1(w)}" height="${f1(H)}" rx="${f1(Math.min(3, H / 3))}" fill="${k[0]}" stroke="${k[1]}" stroke-width="1.2"/>`;
      if(un && c - a > 1.001 && isInt(a) && isInt(c)){ let d = ""; for(let v = a + 1; v < c - .001; v++) d += `M${f1(x + 1)} ${f1(F.Y(v))}h${f1(w - 2)}`; h += `<path d="${d}" stroke="${k[1]}" stroke-width=".8" opacity=".38"/>`; } });
    return o.o != null && o.o < 1 ? `<g opacity="${o.o.toFixed(2)}">${h}</g>` : h;
  }
  function colAx(sp, F, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; if(o.minor && F.sy >= 6){ let d = ""; for(let v = Math.ceil(F.y0); v <= F.top; v++) d += `M${f1(F.x)} ${f1(F.Y(v))}H${f1(F.R)}`; sp.push(rawS("cam" + (o.id || ""), `<path d="${d}" stroke="#eef2f7" stroke-width="1"/>`, { z:0, o:op })); } const fs = Math.max(F.fs * .84, 10.8), st = nice(F.sy, Math.max(24, G.u * 1.7)), L = []; let h = "";
    for(let v = Math.ceil(F.y0 / st - 1e-9) * st; v <= F.top + 1e-9; v += st){ const y = F.Y(v); if(v !== 0) h += `M${f1(F.x)} ${f1(y)}H${f1(F.R)}`; if(o.nums !== false) L.push({ x:F.x - G.u * .4, y:y + fs * .34, a:"end", h:vs(v) }); }
    sp.push(rawS("cax" + (o.id || ""), `<path d="${h}" stroke="${COL.grid}" stroke-width="1.2"/><path d="M${f1(F.x)} ${f1(F.y - G.u * .5)}V${f1(F.B)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/><path d="M${f1(F.x)} ${f1(F.Y(0))}H${f1(F.R)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`, { z:0, o:op })); if(L.length) sp.push({ t:"nums", k:"can" + (o.id || ""), list:L, fs, o:op, z:0 });
  }
  /* the table, in line with the columns. o.y another height for it, o.fs, o.o, heads, val(n) → [top, bottom, colour, how much is there] */
  function colRow(sp, F, heads, val, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const fs = o.fs || F.fs, rh = o.fs ? o.fs * 1.66 : F.rh, y = o.y == null ? F.ty : o.y, x0 = F.x - F.hw + G.u * .1, T = (x, yy, h, c, a, cls, p, sz) => h === "" || h == null ? "" : `<text x="${f1(x)}" y="${f1(yy)}" font-size="${f1(sz || fs)}" text-anchor="${a}" class="${cls}" fill="${c}"${p != null && p < 1 ? ` opacity="${p.toFixed(2)}"` : ""}>${h}</text>`; let h = `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(F.R - x0)}" height="${f1(2 * rh)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/><path d="M${f1(x0)} ${f1(y + rh)}H${f1(F.R)}" stroke="#cbd5e1" stroke-width="1.2"/>`;
    heads.forEach((w, i) => { h += T(x0 + G.u * .4, y + rh * (i + .5) + fs * .3, w, COL.muted, "start", w.length < 2 ? "mt it" : "ui", 1, w.length < 2 ? fs : Math.max(fs * .8, 10.8)); });
    for(let n = Math.ceil(F.n0 - .01); n <= F.n1 + .01; n++){ const z = val(n); if(!z) continue; const x = F.X(n); if(x < F.x - 2) continue; if(z[4]) h += `<rect x="${f1(x - F.sl * .46)}" y="${f1(y + 2)}" width="${f1(F.sl * .92)}" height="${f1(2 * rh - 4)}" rx="6" fill="${z[4]}"/>`; h += T(x, y + rh * .5 + fs * .34, z[0], COL.line, "middle", "mt", z[5]) + T(x, y + rh * 1.5 + fs * .34, z[1], z[2] || COL.ink, "middle", "mt", z[3]); }
    sp.push(rawS("ctab" + (o.id || ""), h, { z:1, o:op }));
  }
  /* +3 between one top and the next */
  function colArr(sp, F, v, a, b, t, o){
    o = o || {}; const fs = clamp(F.sl * .24, 11, F.fs * 1.05), N = b - a; for(let n = a; n < b; n++){ const p = seg(t, (n - a) / N * .7, (n - a) / N * .7 + .3); if(p <= 0) continue; const y0 = F.Y(v(n)), y1 = F.Y(v(n + 1)), x = F.X(n + 1) - F.w / 2 - Math.max(5, F.sl * .1), d = r6(v(n + 1) - v(n)), lab = `${d > 0 ? "+" : MINUS}${vs(Math.abs(d))}`; sp.push(lnS("ca" + n, [F.X(n) + F.w / 2, y0], [x + 3, y0], COL.soft, { sw:1.3, dash:"4 3", o:p, z:2 })); if(Math.abs(y1 - y0) > 5) sp.push(linS("cb" + n, [x, y0], [x, lerp(y0, y1, p)], COL.step, { sw:Math.max(1.8, G.u * .14), o:p, z:3 })); if(o.lab !== false) sp.push(txS("cl" + n, x - fs * .2, d > 0 ? Math.min(y1 + fs * .62, y0 - fs * .1) : Math.max(y1 - fs * .1, y0 + fs * .9), `[o]${lab}[/]`, { fs, a:"end", o:p, z:3, pri:3, alts:[{ x, y:Math.min(y0, y1) - fs * .45, a:"middle" }] })); }
  }
  function colTop(sp, F, v, a, b, t, o){
    o = o || {}; if(t <= 0) return; const P = [], c = o.c || COL.ans, r = clamp(F.sl * .075, 3.6, G.u * .4); for(let n = a; n <= b; n++) if(v(n) <= F.top * 1.02 && v(n) >= F.y0 - .01) P.push([F.X(n), F.Y(v(n))]);
    if(P.length > 1 && t > .45 && o.line !== false){ const e = seg(t, .45, 1), J = (P.length - 1) * e, k = Math.floor(J), Q = P.slice(0, k + 1); if(k < P.length - 1) Q.push(lerp2(P[k], P[k + 1], J - k)); if(o.ext && !o.curve && e >= 1){ const s = (P[1][1] - P[0][1]) / F.sl, xL = P[P.length - 1], x1 = Math.min(F.R - 2, xL[0] + F.sl * .4); Q.push([x1, xL[1] + s * (x1 - xL[0])]); } sp.push(plS("ctl" + (o.id || ""), Q, c, { sw:Math.max(1.8, G.u * .14), dash:"7 6", z:2, soft:true, o:o.lo == null ? 1 : o.lo })); }
    P.forEach((p, i) => { const e = seg(t, i / P.length * .4, i / P.length * .4 + .15); if(e > 0) sp.push(dotS("ct" + i + (o.id || ""), p, c, r * (1 + .5 * Math.sin(Math.PI * e)), { o:e, z:3 })); });
  }
  /* where the small figures stand: one size for all of them */
  function stripAt(F, id, ns, sM){ const FF = ns.map(n => figP(id, n)), s = Math.min(sM || 40, ...FF.filter(f => f && f.box.w).map(f => Math.min(F.sl * .88 / f.box.w, F.strip * .84 / Math.max(f.box.h, .3)))), P = {}; ns.forEach(n => { P[n] = { x:F.X(n), y:F.B + F.strip * .54, s }; }); return P; }
  function stripS(sp, F, id, ns, col, o){ if(!F.strip) return; const P = stripAt(F, id, ns); sp.push(rawS("strip", ns.map(n => figG(id, n, P[n].x, P[n].y, P[n].s, z => col(z, n))).join(""), { z:1, o:o == null ? 1 : o })); return P; }
  /* at(n) → { x, y, s } where figure n stands; t from 0 to 1. Each piece leaves its figure and becomes one block of its column, from the bottom up */
  function stackS(sp, F, id, ns, at, t, col){
    if(t <= 0) return; const J = ns.length; let h = "", top = "";
    ns.forEach((n, j) => { const f = figP(id, n); if(!f || !f.n) return; const P = f.P.map((z, i) => ({ z, i })).sort((a, b) => a.z.b - b.z.b || a.i - b.i), a = at(n), cx = (f.box.minX + f.box.maxX) / 2, cy = (f.box.minY + f.box.maxY) / 2, t0 = J > 1 ? j / (J - 1) * .52 : 0, sp_ = .3, fl = .18; if(t >= 1){ return; }
      P.forEach(({ z }, i) => { const e = seg(t, t0 + sp_ * i / P.length, t0 + sp_ * i / P.length + fl); if(e <= 0) return; const m = midP(z.e), c = (col || (q => grpC(q.b)))(z), X = F.X(n), Y = F.Y(i + .5), g = ease(e), x = lerp(a.x + (m[0] - cx) * a.s, X, g), y = lerp(a.y + (m[1] - cy) * a.s, Y, g) - Math.sin(Math.PI * g) * G.u * .8, sh = seg(g, .55, 1), w = lerp(a.s * .8, F.w, sh), hh = lerp(a.s * .8, F.sy, sh); let q = ""; if(sh < 1) q += `<g transform="translate(${f1(x)} ${f1(y)})" opacity="${(1 - sh).toFixed(2)}">${pieceG(z.e, a.s, c[0], c[1])}</g>`; if(sh > 0) q += `<rect x="${f1(x - w / 2)}" y="${f1(y - hh / 2)}" width="${f1(w)}" height="${f1(Math.max(.6, hh))}" rx="${f1(Math.min(2, hh / 3))}" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9" opacity="${sh.toFixed(2)}"/>`; if(e >= 1) h += q; else top += q; }); });
    if(t >= 1) h = ns.map(n => { const L = lotsOf({ C:j => cntP(id, j) }, n); return colB(F, n, L, col ? { col:j => col({ b:j }) } : null); }).join("");
    sp.push(rawS("stk", h, { z:2 })); if(top) sp.push(rawS("stk2", top, { z:4 }));
  }
  /* when the column of figure n is finished */
  const stackEnd = (j, J) => (J > 1 ? j / (J - 1) * .52 : 0) + .48;
