  /* ================= relate/between.js: the number plane, and what is between its lines (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js and parts.js. The plane here can be zoomed: each square opens out into equal parts, and the numbers stay in view along the edge when an axis is off the board.
     A coordinate is kept exactly, as rat(n, d). One square is 1 unless the picture has a scale (o.sx, o.sy: what one square is worth).
       words      cT(r, f) a coordinate for the board (2.7, or 2½ when f) · cH as HTML · pT, pH a pair, x teal and y purple · cutOf(r) into how many parts a square is cut for it (100 for hundredths) · stepW(c, f) what one part is worth
       frames     zmF(A, B, t) between two frames of the plane, closing in at an even rate · rulB(F, o) where the numbers go: { ax, ay the axes, ix, iy the edge of the picture side, bx, by how far each one is a strip along the edge }
       pictures   bwS(sp, F, o) the plane: { cx, cy parts of a square, ct how much of the cuts is there, hd hundredths, fx, fy the numbers at the cuts (0 to 1), sx, sy, ev a number every so many squares, nums, w how wide the numbers are }
                  dropS from a point to the axes: { px, py how far, x, y the words on the axes, ox, oy } · hopS count the small parts from a whole number · pathS across, then up or down, from zero · miniP where we are on the whole plane
                  shadB what has been ruled out · ptB a point, its name and its coordinates (nothing when it is off the board) */
  const CX = COL.tealD, CY = COL.times, CPT = COL.unk;
  const VF2 = { 2:1, 3:1, 4:1, 5:1 };
  /* f: write the part as a fraction, if it has one that people use */
  function cT(r, f){ if(!f || !VF2[r.d]) return vs(r.v, 3); const a = Math.abs(r.n), w = Math.floor(a / r.d); return (r.n < 0 ? MINUS : "") + (w ? vs(w) : "") + VF[(a % r.d) + "/" + r.d]; }
  const cH = (r, f) => f && VF2[r.d] ? `<span class="nw">${mxH(r.n, r.d)}</span>` : `<span class="nw">${vs(r.v, 3)}</span>`;
  const cX = t => `<b class="cX">${t}</b>`, cY = t => `<b class="cY">${t}</b>`;
  const pT = (p, f) => `([t]${cT(p[0], f)}[/], [p]${cT(p[1], f)}[/])`, pH = (p, f) => `<span class="nw pr">(${cX(cH(p[0], f))}, ${cY(cH(p[1], f))})</span>`, plH = (p, f) => `<span class="nw pr">(${cH(p[0], f)}, ${cH(p[1], f)})</span>`;
  const cutOf = r => [1, 2, 3, 4, 5, 10].includes(r.d) ? r.d : 100;
  const PARTW = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth", 100:"hundredth" }, PARTS = { 2:"halves", 3:"thirds", 4:"quarters", 5:"fifths", 10:"tenths", 100:"hundredths" };
  const stepW = (c, f) => f || c === 3 ? `one ${PARTW[c]}` : vs(1 / c, 2);

  /* the window closes in at an even rate: every second it is the same number of times closer */
  function zmF(A, B, t){
    const ra = A.sx, rb = B.sx, r = ra / rb, e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r), F = plotF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
    F.s = F.sx; return F;
  }
  /* where the axes and their numbers are. An axis that is off the board leaves its numbers on a strip along the edge it is behind */
  function rulB(F, o){
    o = o || {}; const u = G.u, fs = o.fs || clamp(u * .84, 11.5, 21), wide = (o.w || txW("\u22125", fs)) + fs * .62, X0 = F.X(0), Y0 = F.Y(0), ay = clamp(Y0, F.y + fs * .5, F.B - fs * 1.62), ax = clamp(X0, F.x + wide, F.R - fs * .5);
    const by = seg(Math.abs(ay - Y0), fs * .2, fs * 2.4), bx = seg(Math.abs(ax - X0), fs * .2, fs * 2.4), up = Y0 < ay, rt = X0 > ax;
    return { fs, wide, ax, ay, bx, by, up:up && by > 0, rt:rt && bx > 0, ix:up && by > 0 ? ay + fs * 1.6 * by : ay, iy:rt && bx > 0 ? ax - wide * bx : ax, nx:ay + fs * 1.22, ny:ax - fs * .36 };
  }
  function bwS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, R = rulB(F, o), { fs, ax, ay } = R, cx = o.cx || 1, cy = o.cy || 1, ct = o.ct == null ? 1 : o.ct, hd = o.hd || 0, sx = o.sx || 1, sy = o.sy || 1, ev = o.ev || 1, s = F.sx, z = u * .24; let h = "";
    const vl = x => `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`, hl = y => `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    const grid = (c, d, a, col, sw, skip) => { if(a <= .02 || s / c < 4.4) return ""; let p = ""; if(c > 1 && !d) for(let i = Math.ceil(F.x0 * c - 1e-6); i <= F.x1 * c + 1e-6; i++) if(!skip(i, c)) p += vl(i / c); if(c > 1 && d) for(let i = Math.ceil(F.y0 * c - 1e-6); i <= F.y1 * c + 1e-6; i++) if(!skip(i, c)) p += hl(i / c); return p ? `<path d="${p}" stroke="${col}" stroke-width="${sw}" fill="none" opacity="${a.toFixed(2)}"/>` : ""; };
    const near = c => seg(s / c, 4.4, 11), W = (i, c) => i % c === 0, half = (i, c) => c === 10 && i % 5 === 0;
    if(hd > 0) h += grid(100, 0, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(100, 1, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(20, 0, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0) + grid(20, 1, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0);
    [[cx, 0], [cy, 1]].forEach(([c, d]) => { const a = ct * near(c); h += grid(c, d, a, hd > .5 ? "#94a3b8" : "#d5deea", hd > .5 ? 1.4 : 1.1, (i, c) => W(i, c) || half(i, c)); if(c === 10) h += grid(2, d, a, "#a9b8ca", 1.4, i => i % 2 === 0); });
    { let p = ""; for(let i = Math.ceil(F.x0 - 1e-6); i <= F.x1 + 1e-6; i++) p += vl(i); for(let i = Math.ceil(F.y0 - 1e-6); i <= F.y1 + 1e-6; i++) p += hl(i); const k = ct * near(Math.max(cx, cy)) * lerp(.42, 1, seg(s, u * 3, u * 7)); h += `<path d="${p}" stroke="${mixC("#d3dce8", "#64748b", k)}" stroke-width="${f1(lerp(1.1, 1.9, k))}" fill="none"/>`; }
    h += o.under ? o.under(F, R) : "";
    /* the strips along the edge */
    const strip = (x, y, w, hh, a) => a > .01 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8));
    const aX = 1 - R.by, aY = 1 - R.bx;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${F.x0 < -1.2 ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${F.y0 < -1.2 ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }] }));
    if(o.nums === false) return R;
    /* the numbers: at the whole squares, and at the cuts when they are asked for */
    const A = [], B = [], C = [], e = u * .6, nu = o.nu == null ? 1 : o.nu, lx = v => vs(r6(v * sx), 3), ly = v => vs(r6(v * sy), 3), inx = (p, h) => p - txW(h || "0", fs) / 2 > F.x + 2 && p + txW(h || "0", fs) / 2 < F.R - 2 && p > (R.bx > .5 && !R.rt ? R.iy : F.x) + e * .7 && p < Math.min((R.bx > .5 && R.rt ? R.iy : F.R) - e, R.by > .5 ? F.R - u * 1.25 - txW(h || "0", fs) / 2 : F.R), iny = p => p > (R.by > .5 && R.up ? R.ix : F.y) + (R.bx > .5 ? u * 1.65 : e) && p < (R.by > .5 && !R.up ? R.ix : F.B) - e * .7;
    const stepN = (per, f) => [1, 2, 5, 10, 20].find(n => f(n) <= n * per) || 20, big = Math.max(...[F.x0, F.x1].map(v => txW(lx(Math.round(v / ev) * ev), fs))), nX = Math.max(ev, stepN(s, () => big + fs * .7)), nY = Math.max(ev, stepN(F.sy, () => fs * 1.35)), nY2 = ev > 1 ? ev : nY, nX2 = ev > 1 ? ev : nX;
    ticks(F.x0, F.x1, nX2).forEach(x => { const p = F.X(x); if((Math.abs(x) > 1e-9 || R.bx > .5) && inx(p, lx(x))) A.push({ x:p, y:R.nx, a:"middle", h:lx(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY2).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && iny(p)) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:ly(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    const fine = (d, c, a, L) => { if(a <= .02 || c < 2) return; const f2 = o.f && VF2[c], fz = fs * .92, lab = i => cT(rat(i, c), f2), per = (d ? F.sy : s) / c, need = d ? fz * 1.22 : Math.max(txW(lab(Math.round(F.x0 * c) || 1), fz), txW(lab(Math.round(F.x1 * c) || 1), fz)) + fz * .42, n = [1, 2, 5].find(n => n * per >= need && c % n === 0) || 0; if(!n) return; for(let i = Math.ceil((d ? F.y0 : F.x0) * c); i <= (d ? F.y1 : F.x1) * c; i++){ if(i % c === 0 || i % n) continue; const p = d ? F.Y(i / c) : F.X(i / c); if(d ? iny(p) : inx(p, lab(i))) L.push(d ? { x:R.ny, y:p + fz * .35, a:"end", h:lab(i), halo:R.bx < .5 } : { x:p, y:R.nx, a:"middle", h:lab(i), halo:R.by < .5 }); } };
    fine(0, o.hd > .5 ? 100 : cx, o.fx || 0, B); fine(1, o.hd > .5 ? 100 : cy, o.fy || 0, C);
    if(o.hd > .02 && o.tn){ [[0, s, B], [1, F.sy, C]].forEach(([d, , L]) => { for(let i = Math.ceil((d ? F.y0 : F.x0) * 10); i <= (d ? F.y1 : F.x1) * 10; i++){ if(i % 10 === 0) continue; const p = d ? F.Y(i / 10) : F.X(i / 10); if(d ? iny(p) : inx(p, vs(i / 10))) A.push(d ? { x:R.ny, y:p + fs * .35, a:"end", h:vs(i / 10), halo:false } : { x:p, y:R.nx, a:"middle", h:vs(i / 10), halo:false }); } }); }
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op * nu, z:2, c:COL.line }); if(B.length) sp.push({ t:"nums", k:"numx" + key, list:B, fs:fs * .92, o:op * (o.fx || 0), z:2, c:CX }); if(C.length) sp.push({ t:"nums", k:"numy" + key, list:C, fs:fs * .92, o:op * (o.fy || 0), z:2, c:CY });
    const nm = (k, x, y, t, a) => { if(a > .05) sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op * a, fix:true, own:true, z:2 })); };
    nm("axx", F.R - u * .7, R.by < .5 ? ay - u * .5 : R.nx, "x", 1); nm("axy", R.bx < .5 ? ax + u * .72 : (R.rt ? ax - R.wide * .5 : ax - R.wide * .5), F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y", 1);
    return R;
  }
  /* a value marked where the numbers are. at: the point it belongs to. It goes on the other side of the axis from its point, so that it isn't in the way */
  function chipA(sp, key, F, R, i, v, t, o){
    o = o || {}; const fs = R.fs * 1.08, w = txW(t, fs), op = o.o == null ? 1 : o.o; if(op <= .02) return; const L = i ? clamp(R.ny - w / 2 + fs * .1, F.x + w / 2 + fs * .3, F.R) : R.nx + fs * .04, c = o.at ? o.at[1 - i] : 0, Z = i ? lerp(R.ax + fs * .5 + w / 2, L, R.bx) : lerp(R.ay - fs * .56, L, R.by), on = o.at && Math.abs(c) < 1e-9 ? G.u * .55 * (1 - (i ? R.bx : R.by)) : 0, q = c < -1e-9 ? Z : i ? L - on : L + on;
    sp.push(txS(key, i ? clamp(q, F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3) : clamp(F.X(v), F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3), i ? F.Y(v) + fs * .36 : q - fs * 1.05 < F.y ? L : q, t, { fs, c:"#fff", bg:i ? CY : CX, fix:true, own:true, z:4, o:op }));
  }
  /* from a point to the axes. px, py how far the two lines have come, from the point */
  function dropS(sp, key, F, R, p, o){
    o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]), op = o.o == null ? 1 : o.o, sw = Math.max(2.2, G.u * .15), px = o.px == null ? 1 : o.px, py = o.py == null ? 1 : o.py;
    if(px > .01 && Math.abs(Y - R.ix) > 2) sp.push(lnS(key + "x", [X, Y], [X, lerp(Y, R.ix, px)], CX, { sw, dash:"7 5", z:2, o:op })); if(py > .01 && Math.abs(X - R.iy) > 2) sp.push(lnS(key + "y", [X, Y], [lerp(X, R.iy, py), Y], CY, { sw, dash:"7 5", z:2, o:op }));
    if(o.x) chipA(sp, key + "cx", F, R, 0, p[0], o.x, { at:p, o:op * seg(px, .8, 1) }); if(o.y) chipA(sp, key + "cy", F, R, 1, p[1], o.y, { at:p, o:op * seg(py, .8, 1) });
  }
  /* hops of one small part each, from a whole number: i 0 along x, 1 along y. n hops, dir 1 or -1, c parts in a square; t how many have been made (0 to 1) */
  function hopS(sp, key, F, R, i, a, n, dir, c, t, lab, o){
    o = o || {}; if(t <= .01 || !n) return; const d = 1 / c, per = (i ? F.sy : F.sx) * d, r = clamp(per * .5, 2, G.u * 1.5), col = i ? CY : CX, k = n * t, sg = i ? (R.rt ? -1 : 1) : (R.up ? 1 : -1), base = i ? R.iy : R.ix; let s = "";
    for(let j = 0; j < n; j++){ const q = clamp(k - j, 0, 1); if(q <= 0) break; const v0 = a + dir * j * d, v1 = v0 + dir * d, m = 8; let P = ""; for(let e = 0; e <= m * q + .001; e++){ const w = e / m, pv = lerp(v0, v1, w), hh = r * Math.sin(Math.PI * w), x = i ? base + sg * hh : F.X(pv), y = i ? F.Y(pv) : base + sg * hh; P += `${e ? "L" : "M"}${f1(x)} ${f1(y)}`; } s += `<path d="${P}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(2, G.u * .14))}" stroke-linecap="round"/>`; }
    sp.push(rawS(key, s, { z:2, o:o.o == null ? 1 : o.o }));
    if(lab && t > .85){ const fs = G.u * .95, m = a + dir * n * d / 2, w = txW(lab, fs, "ui"), x = i ? base + sg * (r + G.u * .5 + w / 2) : F.X(m), y = i ? F.Y(m) + fs * .35 : base + sg * (r + G.u * (R.up ? 1.1 : .5)); sp.push(txS(key + "t", x, y, lab, { fs, c:col, cls:"ui", own:true, pri:6, o:(o.o == null ? 1 : o.o) * seg(t, .85, 1), alts:i ? [{ x, y:y - fs * 1.2, pen:2 }, { x, y:y + fs * 1.2, pen:2 }] : [{ x:x - w * .5, y, pen:2 }, { x:x + w * .5, y, pen:2 }] })); }
  }
  /* across from zero, then up or down to the point */
  function pathS(sp, key, F, p, t, o){
    o = o || {}; const u = G.u, O0 = F.P([0, 0]), A = F.P([p[0], 0]), P = F.P(p), a = p[0] ? clamp(t / (p[1] ? .5 : 1), 0, 1) : 1, b = p[1] ? clamp((t - (p[0] ? .5 : 0)) / (p[0] ? .5 : 1), 0, 1) : 0, sw = Math.max(3.4, u * .26), op = o.o == null ? 1 : o.o, dim = o.dim || 1;
    if(p[0] && a > .02) sp.push(linS(key + "a", O0, lerp2(O0, A, a), CX, { sw:sw * dim, z:2, o:op })); if(p[1] && b > .02) sp.push(linS(key + "b", A, lerp2(A, P, b), CY, { sw:sw * dim, z:2, o:op }));
  }
  /* the whole plane, small, with the part that is on the board marked. at: which corner, [-1 or 1, -1 or 1] (1, 1 is the bottom right) */
  function miniP(sp, F, R, w0, at, o){
    if(o <= .02) return; const u = G.u, s = clamp(Math.min(F.w, F.h) * .24, 46, 150), g = u * .5, x0 = (R.bx > .5 && !R.rt ? R.iy : F.x) + g, x1 = (R.bx > .5 && R.rt ? R.iy : F.R) - g - s, y0 = (R.by > .5 && R.up ? R.ix : F.y) + g, y1 = (R.by > .5 && !R.up ? R.ix : F.B) - g - s, x = at[0] < 0 ? x0 : x1, y = at[1] < 0 ? y0 : y1, m = Math.max(w0.x1 - w0.x0, w0.y1 - w0.y0), k = s / m, cx = (w0.x0 + w0.x1) / 2, cy = (w0.y0 + w0.y1) / 2, X = v => x + s / 2 + (v - cx) * k, Y = v => y + s / 2 - (v - cy) * k; let d = "";
    for(let i = Math.ceil(cx - m / 2); i <= cx + m / 2; i++) d += `M${f1(X(i))} ${f1(y)}V${f1(y + s)}`; for(let i = Math.ceil(cy - m / 2); i <= cy + m / 2; i++) d += `M${f1(x)} ${f1(Y(i))}H${f1(x + s)}`;
    const a = [Math.max(F.x0, cx - m / 2), Math.min(F.x1, cx + m / 2)], b = [Math.max(F.y0, cy - m / 2), Math.min(F.y1, cy + m / 2)], ww = Math.max(5, (a[1] - a[0]) * k), hh = Math.max(5, (b[1] - b[0]) * k);
    sp.push(rawS("mini", `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(s + 6)}" height="${f1(s + 6)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="${d}" stroke="#e2e8f0" stroke-width=".8"/><path d="M${f1(x)} ${f1(Y(0))}H${f1(x + s)}M${f1(X(0))} ${f1(y)}V${f1(y + s)}" stroke="${COL.line}" stroke-width="1.5"/><rect x="${f1(X((a[0] + a[1]) / 2) - ww / 2)}" y="${f1(Y((b[0] + b[1]) / 2) - hh / 2)}" width="${f1(ww)}" height="${f1(hh)}" rx="1.5" fill="${CPT}30" stroke="${CPT}" stroke-width="2"/>`, { z:3, o, keep:{ x0:x - 3, x1:x + s + 3, y0:y - 3, y1:y + s + 3 } }));
  }
  /* what has been ruled out: x and y are still between these, K = { x:[lo, hi], y:[lo, hi] }. lo = hi when it has been found */
  function shadB(F, K){
    const c = (v, a, b) => clamp(v, a, b), x0 = c(F.X(K.x[0]), F.x, F.R), x1 = c(F.X(K.x[1]), F.x, F.R), y0 = c(F.Y(K.y[1]), F.y, F.B), y1 = c(F.Y(K.y[0]), F.y, F.B), r = (x, y, w, h) => w > .5 && h > .5 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#475569" opacity=".22"/>` : "";
    return r(F.x, F.y, x0 - F.x, F.h) + r(x1, F.y, F.R - x1, F.h) + r(x0, F.y, x1 - x0, y0 - F.y) + r(x0, y1, x1 - x0, F.B - y1) + `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(Math.max(2, x1 - x0))}" height="${f1(Math.max(2, y1 - y0))}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
  }
  /* a point with its name, and its coordinates when lo is above 0 */
  function ptB(sp, key, F, p, n, h, c, o){ o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]); if(X < F.x - 1 || X > F.R + 1 || Y < F.y - 1 || Y > F.B + 1) return; ptS(sp, key, F, p, Object.assign({ h:n + (h || ""), c, r:G.u * .4, fs:G.u * 1.16, off:o.off || [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] }, o)); }
