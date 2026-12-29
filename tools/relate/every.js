  /* ================= relate/every.js: a line as every point of its equation, as close in and as far out as we like (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js, parts.js and between.js. The two axes have scales of their own, so the graph fills the board, and a closer look keeps the line at the same slant.
     A line is y = mx + b. One that goes down from a start above zero is written y = 12 − 2x.
       words      lnH(m, b) the equation as HTML, x teal and y purple · lnT for the board · exH(m, b) only the side with x (2x + 1), exT for the board · subH(m, b, x) with a number put in for x (2 × 3 + 1) · onL(m, b, x) the value of y, kept to six places
                  prT(p) a point's pair for the board, prH as HTML, both with up to dp decimal places (4 unless told)
       frames     evW(b, xr, yr, lw) a window with room at the edges for the numbers: xr, yr what has to be seen, lw how wide the numbers up the side are
                  evC(b, W0, xa, xb, m, c, lw) a closer (or further) look from xa to xb: the line keeps the slant it has in the window W0 · evF(b, win) the frame · evZ(A, B, t) between two frames at an even rate
       pictures   evS(sp, F, o) the plane. Its lines are a tenth apart, then a hundredth…, or tens, then hundreds; each lot comes in as there is room for it. o = { lines:[{ m, b, c, sw, dash, o, x0, x1, t, arr an arrow at each end }], under, dp, nums, key, o }. Returns the ruler of between.js, with box = the part of the plane the strips of numbers leave
                  manyS(sp, key, F, R, L, o) a lot of small points in one go · inR(R, F, p) is it on the board? · gapS from the line up or down to a point · wayS from a number on the y-axis across to the line and down to the x-axis · postS a point with its pair, as one end of a gap */
  const onL = (m, b, x) => r6(m * x + b);
  const EVH = { x:`<i class="lv cX">x</i>`, y:`<i class="lv cY">y</i>`, n:t => t }, EVT = { x:"[t]~x~[/]", y:"[p]~y~[/]", n:t => t };
  /* 2x + 1, 12 − 2x, x − 3, −x, 4 */
  function exP(m, b, K){ const a = Math.abs(m), t = (a === 1 ? "" : vs(a, 3)) + K.x; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `${vs(b, 3)} ${MINUS} ${t}`; return (m < 0 ? MINUS : "") + t + (b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""); }
  const exH = (m, b) => `<span class="nw eqn">${exP(m, b, EVH)}</span>`, exT = (m, b) => exP(m, b, EVT), lnH = (m, b) => `<span class="nw eqn">${EVH.y} = ${exP(m, b, EVH)}</span>`, lnT = (m, b) => `${EVT.y} = ${exP(m, b, EVT)}`;
  /* 2 × 3 + 1, 12 − 2 × (−3), −(−3) + 1 */
  function subH(m, b, x, dp){ const a = Math.abs(m), X = `<span class="cX">${x < 0 ? `(${vs(x, dp || 4)})` : vs(x, dp || 4)}</span>`, t = (a === 1 ? "" : `${vs(a, 3)} × `) + X; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `<span class="nw eqn">${vs(b, 3)} ${MINUS} ${t}</span>`; return `<span class="nw eqn">${m < 0 ? MINUS : ""}${t}${b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""}</span>`; }
  const prT = (p, dp) => `([t]${vs(p[0], dp || 4)}[/], [p]${vs(p[1], dp || 4)}[/])`, prH = (p, dp) => `<span class="nw pr">(<span class="cX">${vs(p[0], dp || 4)}</span>, <span class="cY">${vs(p[1], dp || 4)}</span>)</span>`;

  const evFs = () => clamp(G.u * .84, 11.5, 21);
  /* a window with room for the numbers: at the left and below when zero is at the edge, and a little everywhere else */
  function evW(b, xr, yr, lw){
    const fs = evFs(), g = G.u * 1.15, L = xr[0] >= 0 ? (lw || fs * 1.3) + fs * 1.15 : g, D = yr[0] >= 0 ? fs * 1.9 : g, kx = (xr[1] - xr[0]) / Math.max(40, b.w - L - g), ky = (yr[1] - yr[0]) / Math.max(40, b.h - D - g);
    return { x0:xr[0] - L * kx, x1:xr[1] + g * kx, y0:yr[0] - D * ky, y1:yr[1] + g * ky };
  }
  function evC(b, W0, xa, xb, m, c, lw, yc){
    const fs = evFs(), L = (lw || fs * 2) + fs * .9, D = fs * 1.75, g = G.u * .55, kx = (xb - xa) / Math.max(40, b.w - L - 2 * g), ky = kx * ((W0.y1 - W0.y0) / b.h) / ((W0.x1 - W0.x0) / b.w), my = yc == null ? m * (xa + xb) / 2 + c : yc, rt = xb < 0, up = my < 0, y0 = my - ((up ? 0 : D) + (b.h - D) / 2) * ky;   // the numbers are on the side their axis is on
    return { x0:xa - (rt ? g : L + g) * kx, x1:xb + (rt ? L + g : g) * kx, y0, y1:y0 + b.h * ky };
  }
  const evF = (b, w) => { const F = plotF(b, w); F.s = F.sx; return F; };
  function evZ(A, B, t){
    if(t <= 0) return A; if(t >= 1) return B; const at = (a0, a1, b0, b1) => { const r = (b1 - b0) / (a1 - a0), e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r); return [lerp(a0, b0, e), lerp(a1, b1, e)]; }, X = at(A.x0, A.x1, B.x0, B.x1), Y = at(A.y0, A.y1, B.y0, B.y1);
    return evF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] });
  }
  const EVD = [.001, .01, .1, 1, 10, 100, 1000], EVL = EVD.flatMap(d => [d, 2 * d, 5 * d]).concat([10000]);
  /* how wide the numbers up the side are. It grows evenly while the board closes in, so the strip doesn't jump */
  function evLw(F){
    const fs = evFs(), t = -Math.log10(fs * 1.5 / F.sy), iw = Math.max(txW(vs(Math.trunc(F.y0)), fs), txW(vs(Math.trunc(F.y1)), fs), F.y0 < 0 && F.y0 > -1 ? txW(MINUS + "0", fs) : 0), d = txW("0", fs); return iw + (t <= 0 ? 0 : txW(".", fs) * Math.min(1, t * 4) + d * clamp(t + .72, 0, 4) * Math.min(1, t * 5));
  }
  /* o.skY: the places on the y-axis where something round is standing, so the number under it is left out */
  function evS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, fs = evFs(), R = rulB(F, { fs, w:evLw(F) }), { ax, ay } = R, z = u * .24; let h = "";
    R.box = { x0:R.rt ? F.x : lerp(F.x, ax, R.bx), x1:R.rt ? lerp(F.R, R.iy, R.bx) : F.R, y0:R.up ? lerp(F.y, R.ix, R.by) : F.y, y1:R.up ? F.B : lerp(F.B, ay, R.by) };
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    /* the lines of the plane, the closest ones first */
    [0, 1].forEach(d => { const s = d ? F.sy : F.sx, lo = d ? F.y0 : F.x0, hi = d ? F.y1 : F.x1; EVD.forEach((q, i) => [q, 5 * q].forEach((g, j) => {
      const per = g * s, a = seg(j ? q * s : per, 3.4, 11) * (j ? 0 : 1) + (j ? seg(per, 7, 14) * (1 - seg(q * s, 9, 13)) : 0); if(a <= .03 || (hi - lo) / g > 420) return; let p = "";
      for(let n = Math.ceil(lo / g - 1e-6); n <= hi / g + 1e-6; n++){ if(j ? n % 2 === 0 : n % 10 === 0 && i < EVD.length - 1) continue; p += d ? `M${f1(F.x)} ${f1(F.Y(n * g))}H${f1(F.R)}` : `M${f1(F.X(n * g))} ${f1(F.y)}V${f1(F.B)}`; }
      if(p) h += `<path d="${p}" stroke="${mixC("#dfe7f1", "#8295ad", seg(Math.log10(j ? per * .6 : per), 1.15, 2.6))}" stroke-width="${f1(lerp(1, 1.8, seg(Math.log10(per), 1.4, 2.6)))}" fill="none" opacity="${a.toFixed(2)}"/>`; })); });
    h += o.under ? o.under(F, R) : "";
    const hide = []; (o.lines || []).forEach(l => { const E = evL(F, l.m, l.b, l.x0, l.x1); if(!E || l.o === 0) return; let A = F.P(E[0]), B = l.t == null ? F.P(E[1]) : lerp2(A, F.P(E[1]), l.t); if(l.t === 0) return; const c_ = l.c || COL.line;
      if(l.arr > .02){ const n = unit2(A, B), g = u * .3, d = Math.min(u * .35, 7); A = [A[0] + n[0] * d, A[1] + n[1] * d]; B = [B[0] - n[0] * d, B[1] - n[1] * d]; [[A, -1], [B, 1]].forEach(([q, s]) => { h += `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - s * n[0] * g * 2.6 + n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 - n[0] * g)}L${f1(q[0] - s * n[0] * g * 2.6 - n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 + n[0] * g)}Z" fill="${c_}" opacity="${((l.o == null ? 1 : l.o) * l.arr).toFixed(2)}"/>`; }); A = [A[0] + n[0] * g, A[1] + n[1] * g]; B = [B[0] - n[0] * g, B[1] - n[1] * g]; } h += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${c_}" stroke-width="${f1(l.sw || Math.max(3, u * .2))}" stroke-linecap="round"${l.dash ? ` stroke-dasharray="${l.dash}"` : ""} fill="none" opacity="${(l.o == null ? 1 : l.o).toFixed(2)}"/>`; if((l.o == null ? 1 : l.o) > .3) hide.push({ x1:A[0], y1:A[1], x2:B[0], y2:B[1] }); });
    const strip = (x, y, w, hh, a) => a > .01 && w > 0 && hh > 0 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8)), aX = 1 - R.by, aY = 1 - R.bx, xn = (F.X(0) - F.x) > u * 2.2 + R.wide, yn = (F.B - F.Y(0)) > u * 2.6;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + (xn ? i + z : 2))} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${xn ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - (yn ? i + z : 2))}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${yn ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }].concat(hide) }));
    if(o.nums === false) return R;
    /* the numbers: as many as there is room for, every one on a line of the plane */
    const A = [], T = v => vs(v, 4), e = u * .6, st = (d, per) => EVL.find(g => { if(d) return g * per >= fs * 1.5; const w = Math.max(txW(T(Math.round(F.x0 / g) * g), fs), txW(T(Math.round(F.x1 / g) * g + (g < 1 ? g : 0)), fs)); return g * per >= w + fs * .85; }) || 10000, nX = st(0, F.sx), nY = st(1, F.sy), X = R.box;
    ticks(F.x0, F.x1, nX).forEach(x => { const p = F.X(x), w = txW(T(x), fs) / 2; if((Math.abs(x) > 1e-9 || R.bx > .5) && p - w > (R.rt ? F.x : X.x0) + 3 && p + w < Math.min(X.x1, R.by > .5 || ay - F.y <= u * 1.6 ? F.R - u * 1.5 : F.R - (Math.abs(ay - F.B) < fs * 2.4 ? u * .5 : 0)) - 2) A.push({ x:p, y:R.nx, a:"middle", h:T(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && p > X.y0 + (R.bx > .5 ? u * 1.7 : e * 1.5) && p < X.y1 - e * .7 && !(o.skY && o.skY.some(v => Math.abs(F.Y(v) - p) < u * .5 + fs * .3))) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:T(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op, z:2, c:COL.line });
    if(o.names !== false){ const nm = (k, x, y, t) => sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op, fix:true, own:true, z:2 })); nm("axx", F.R - u * .7, R.by < .5 && ay - F.y > u * 1.6 ? ay - u * .5 : R.nx, "x"); nm("axy", R.bx < .5 ? ax + (F.R - ax < u * 1.4 ? -1 : 1) * u * .72 : ax - R.wide * .5, F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y"); }
    return R;
  }
  /* where a line goes into and out of the frame, or only from x0 to x1 */
  function evL(F, m, b, x0, x1){
    let a = Math.max(F.x0, x0 == null ? -1e9 : x0), z = Math.min(F.x1, x1 == null ? 1e9 : x1); if(m){ const L = [(F.y0 - b) / m, (F.y1 - b) / m].sort((p, q) => p - q); a = Math.max(a, L[0]); z = Math.min(z, L[1]); } else if(b < F.y0 || b > F.y1) return null; return z > a ? [[a, m * a + b], [z, m * z + b]] : null;
  }
  const inR = (R, F, p, g) => { const X = F.X(p[0]), Y = F.Y(p[1]), B = R.box; g = g || 0; return X > B.x0 - g && X < B.x1 + g && Y > B.y0 - g && Y < B.y1 + g; };
  function manyS(sp, key, F, R, L, o){ o = o || {}; const r = f1(o.r || G.u * .2), t = o.t == null ? 1 : o.t, n = L.length; let h = ""; L.forEach((p, i) => { const e = t >= 1 ? 1 : seg(t, i / n * .75, i / n * .75 + .25); if(e > 0 && inR(R, F, p)) h += `<circle cx="${f1(F.X(p[0]))}" cy="${f1(F.Y(p[1]) - (1 - e) * G.u * 1.6)}" r="${r}"${e < 1 ? ` opacity="${e.toFixed(2)}"` : ""}/>`; }); if(h) sp.push(rawS(key, `<g fill="${o.c || COL.ans}">${h}</g>`, { z:o.z || 2, o:o.o == null ? 1 : o.o })); }
  /* a point at one end of a gap, with its pair */
  function postS(sp, key, F, R, p, o){ o = o || {}; if(!inR(R, F, p, 2)) return; const u = G.u; ptS(sp, key, F, p, Object.assign({ h:o.h == null ? prT(p) : o.h, c:COL.ans, r:u * .4, fs:u * 1.12, off:o.off || [1, 1] }, o)); }
  /* how far a point is above or below the line, straight up and down */
  function gapS(sp, key, F, R, x, y0, y1, c, words, o){
    o = o || {}; const u = G.u, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, X = F.X(x), A = clamp(F.Y(y0), R.box.y0, R.box.y1), B = clamp(F.Y(lerp(y0, y1, t)), R.box.y0, R.box.y1), d = Math.sign(B - A), h = Math.min(u * .42, Math.abs(B - A) * .45), w = h * .72; if(Math.abs(B - A) < 1.5) return;
    sp.push(rawS(key, `<path d="M${f1(X)} ${f1(A)}V${f1(B - d * h * .8)}" stroke="${c}" stroke-width="${f1(Math.max(2.6, u * .18))}"/><path d="M${f1(X)} ${f1(B)}l${f1(-w)} ${f1(-d * h * 1.25)}h${f1(2 * w)}Z" fill="${c}"/>`, { z:2, o:op, lines:[{ x1:X, y1:A, x2:X, y2:B }] }));
    if(words && t > .7){ const fs = u * .98, W = txW(words, fs, "ui") / 2 + u * .5, y = (A + F.Y(y1)) / 2 + fs * .35, s = o.side || (X > (F.x + F.R) / 2 ? -1 : 1); sp.push(txS(key + "t", X + s * W, y, words, { fs, c, cls:"ui", pri:8, o:op * seg(t, .7, 1), alts:[{ x:X - s * W, y, pen:2 }, { x:X + s * W, y:y - fs * 1.2, pen:3 }, { x:X + s * W, y:y + fs * 1.2, pen:3 }, { x:X - s * W, y:y + fs * 1.2, pen:4 }] })); }
  }
  /* from a number on the y-axis across to the line, then down (or up) to the x-axis; back: the other way round. t: 0 to .5 the first part, .5 to 1 the second */
  function wayS(sp, key, F, R, p, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, P = F.P(p), A = o.back ? [P[0], R.ix] : [R.iy, P[1]], B = o.back ? [R.iy, P[1]] : [P[0], R.ix], sw = Math.max(3, u * .22), a = clamp(t / .5, 0, 1), b = clamp((t - .5) / .5, 0, 1), hd = (q, d, c) => { const g = Math.min(u * .46, 11), n = [-d[1], d[0]], bk = [q[0] - d[0] * g * 1.5, q[1] - d[1] * g * 1.5]; return `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(bk[0] + n[0] * g * .8)} ${f1(bk[1] + n[1] * g * .8)}L${f1(bk[0] - n[0] * g * .8)} ${f1(bk[1] - n[1] * g * .8)}Z" fill="${c}"/>`; };
    const leg = (k, q, w, e, c) => { const d = dist(q, w); if(e <= .02 || d < 3) return; const z = lerp2(q, w, e), n = [(w[0] - q[0]) / d, (w[1] - q[1]) / d], s = Math.min(u * .5, d * e * .6); sp.push(rawS(key + k, `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(z[0] - n[0] * s)} ${f1(z[1] - n[1] * s)}" stroke="${c}" stroke-width="${f1(sw)}" stroke-dasharray="${f1(u * .5)} ${f1(u * .32)}"/>${hd(z, n, c)}`, { z:2, o:op, lines:[{ x1:q[0], y1:q[1], x2:z[0], y2:z[1] }] })); };
    leg("a", A, P, a, o.back ? CX : CY); leg("b", P, B, b, o.back ? CY : CX);
  }
