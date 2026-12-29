  /* ================= relate/race.js: two or more lines side by side, as a race, a table and a graph (the Stage 4 Linear relationships series) =================
     After between.js and every.js. A line is { m, b }: the step and the start. The first line is green, the second violet, then blue, amber and pink (RC). An equation is written in the colour of its line; x and y are left plain, because the second line is violet.
       words      eqL(i, L, w) an equation as HTML in line i’s colour (w 1: the start first, 3 + 2x) · eqN the same in ink · eqT(L, w) for the board · pkH(p), pkT(p) a pair in ink · subN(L, x) with x put in: 2 × 3 + 1
       what is so meetL(A, B) → { par, same, gap } or { x, y }
       pictures   raceF(b, yr, n) the frame: two lanes of tiles at the left, and a plane with the same heights · raceS(sp, b, R, o) the race after o.t claps: o = { t:[ana, ben], n claps across, jn how much of the lines is drawn, gap how clearly the gap shows, dots }
                  tagS(sp, key, F, L, words, c, o) words beside a line, where there is room · tagR the same, along the line · crossS the ring where two lines cross · gapV(sp, key, F, x, y0, y1, words, o) a gap between two lines, straight up and down
                  tabF(b, T) where a table goes · tabS2(sp, key, W, T, o) the table: T = { h:[heads], c:[colours], rows:[[x, y, y]] }, o = { t how many rows are there (0 to 1), hot a row, arrow after which row a line goes across, o } */
  const RC = [COL.ans, COL.live, COL.waterD, "#b45309", "#be185d"], NAM = ["Ana", "Ben"];
  const PXH = { x:`<i class="lv">x</i>` }, PXT = { x:"~x~" }, yH = `<i class="lv">y</i>`;
  const exW = (L, K, w) => w === 1 && L.m > 0 && L.b ? `${vs(L.b, 3)} + ${L.m === 1 ? "" : vs(L.m, 3)}${K.x}` : exP(L.m, L.b, K);
  const eqN = (L, w) => `<span class="nw eqn">${yH} = ${exW(L, PXH, w)}</span>`, eqL = (i, L, w) => `<span class="nw eqn ln${i}">${yH} = ${exW(L, PXH, w)}</span>`, eqT = (L, w) => `~y~ = ${exW(L, PXT, w)}`;
  const pkT = p => `(${vs(p[0], 4)}, ${vs(p[1], 4)})`, pkH = p => `<span class="nw pr">${pkT(p)}</span>`;
  const subN = (L, x) => { const a = Math.abs(L.m), X = x < 0 ? `(${vs(x, 4)})` : vs(x, 4); if(!L.m) return `<span class="nw eqn">${vs(L.b, 3)}</span>`; const t = (a === 1 ? "" : `${vs(a, 3)} × `) + X; return `<span class="nw eqn">${L.m < 0 && L.b > 0 ? `${vs(L.b, 3)} ${MINUS} ${t}` : `${L.m < 0 ? MINUS : ""}${t}${L.b ? ` ${L.b < 0 ? MINUS : "+"} ${vs(Math.abs(L.b), 3)}` : ""}`}</span>`; };
  const yAt = (L, x) => r6(L.m * x + L.b);
  function meetL(A, B){ const d = r6(A.m - B.m), e = r6(B.b - A.b); if(!d) return { par:true, same:!e, gap:Math.abs(e) }; const x = e / d; return { x:r6(x), y:r6(A.m * x + A.b) }; }

  /* ---------------- the race: the lanes are looked at from above, and tile 6 is as high as 6 on the graph ---------------- */
  function raceF(b, yr, n){
    const u = G.u, nar = b.w < 430, lw = clamp(b.w * .074, 27, u * 3), gp = lw * .24, gut = nar ? u * 1.1 : u * 2.5, hd = u * 1.55, ft = u * 1.45, LW = 2 * lw + gp + gut, bx = { x:b.x + LW, y:b.y + hd, w:b.w - LW, h:b.h - hd - ft }, F = evF(bx, evW(bx, [0, n], yr, txW(yr[0] < 0 ? MINUS + "10" : "20", evFs())));
    return Object.assign(F, { lx:[b.x + lw / 2, b.x + lw * 1.5 + gp], lw, gx:b.x + 2 * lw + gp + u * .75, nar, y0:yr[0], yM:yr[1], top:b.y });
  }
  function laneS(sp, F, at){
    const u = G.u, s = F.sy, f0 = Math.min(s * .66, F.lw * .5, u * 1.05), st = f0 >= 10.8 ? 1 : s * 2 > 14 ? 2 : 5, fs = Math.max(10.8, f0); let h = "", tx = "";
    F.lx.forEach((x, i) => { for(let k = F.y0; k <= F.yM; k++){ const y = F.Y(k); h += `<rect x="${f1(x - F.lw / 2)}" y="${f1(y - s / 2 + .7)}" width="${f1(F.lw)}" height="${f1(s - 1.4)}" rx="${f1(Math.min(4, s * .16))}" fill="${k % 2 ? "#eef2f7" : "#e2e8f0"}"/>`; if(k % st === 0 && !(at && Math.abs(F.Y(at[i]) - y) < Math.min(F.lw * .44, u * 1.06) + fs * .3)) tx += `<text x="${f1(x)}" y="${f1(y + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="mt" fill="#64748b">${vs(k)}</text>`; } });
    sp.push(rawS("lanes", h + tx, { z:0 })); F.lx.forEach((x, i) => capS(sp, "nm" + i, x, F.top + u * 1.02, NAM[i], { fs:Math.min(u * 1.02, F.lw * .52), c:RC[i] }));
  }
  /* a walker: a round badge with a letter. It hops from tile to tile, and leaves its footprints */
  function tokS(sp, F, i, pos, up, o){
    const u = G.u, out = Math.max(F.y0 - pos, pos - F.yM), r = Math.min(F.lw * .44, u * 1.06), x = F.lx[i] + up * F.lw * .3 * (i ? 1 : -1), y = F.Y(pos); if(out >= 1) return; const R_ = r * (1 + up * .22);
    sp.push(rawS("tk" + i, `<circle cx="${f1(x + 1)}" cy="${f1(y + 2 + up * u * .5)}" r="${f1(R_)}" fill="#0f172a" opacity=".18"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R_)}" fill="${RC[i]}" stroke="#fff" stroke-width="2.2"/><text x="${f1(x)}" y="${f1(y + R_ * .38)}" font-size="${f1(R_ * 1.08)}" text-anchor="middle" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">${NAM[i][0]}</text>`, { z:4, o:(o == null ? 1 : o) * (out > 0 ? 1 - out : 1) }));
  }
  const dmS = (x, y, r) => `M${f1(x)} ${f1(y - r)}L${f1(x + r)} ${f1(y)}L${f1(x)} ${f1(y + r)}L${f1(x - r)} ${f1(y)}Z`;
  /* the marks of one line: round for the first, diamonds for the second, so two on one place both show */
  const mkP = (i, x, y, r) => i % 2 ? `<path d="${dmS(x, y, r * 1.32)}"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`;
  function raceS(sp, b, R, o){
    const u = G.u, T = o.t, n = o.n, F = raceF(b, R.yr, n), L = R.L, jn = o.jn || 0, D = evS(sp, F, { names:false, lines:jn > 0 ? L.map((l, i) => ({ m:l.m, b:l.b, x0:0, x1:n, c:RC[i], t:jn, sw:Math.max(2.8, u * .18), o:.85 })) : [] });
    /* where each of them is now: the numbers under a walker are left out */
    laneS(sp, F, L.map((l, i) => { const t = T[i], k = Math.floor(t + 1e-6), f = t - k; return lerp(yAt(l, k), yAt(l, Math.min(n, k + 1)), ease(f > 0 ? seg(f, .12, .88) : 0)); }));
    capS(sp, "ty", F.x + 2, F.top + u * 1.02, "Tile", { a:"start", fs:Math.max(u * .88, 10.8) }); capS(sp, "tx", F.R - 2, F.B + u * 1.2, "Claps", { a:"end", c:CX, fs:Math.max(u * .88, 10.8) });
    L.forEach((l, i) => {
      const t = T[i], k = Math.floor(t + 1e-6), f = t - k, e = f > 0 ? seg(f, .12, .88) : 0, at = j => yAt(l, j), pos = lerp(at(k), at(Math.min(n, k + 1)), ease(e)), up = Math.sin(Math.PI * e); let ft = "", dt = "";
      for(let j = 0; j < k + (e > 0 ? 1 : 0); j++){ const y = F.Y(at(j)); if(at(j) < R.yr[0] || at(j) > R.yr[1]) continue; const w = Math.min(F.lw * .1, F.sy * .16), q = F.lw * .17; ft += [-1, 1].map(s => `<ellipse cx="${f1(F.lx[i] + s * q)}" cy="${f1(y - s * w * .8)}" rx="${f1(w)}" ry="${f1(w * 1.9)}"/>`).join(""); }
      if(ft) sp.push(rawS("ft" + i, `<g fill="${RC[i]}" opacity=".34">${ft}</g>`, { z:1 }));
      if(o.dots !== false){ for(let j = 0; j <= k; j++){ const y = at(j); if(y < R.yr[0] - .01 || y > R.yr[1] + .01) continue; const a = j === k && j > 0 && f <= 0 && o.pop != null ? .6 + .4 * o.pop : 1; dt += mkP(i, F.X(j), F.Y(y), u * .33 * a * (i === 0 && j <= Math.floor(T[1] + 1e-6) && Math.abs(y - yAt(L[1], j)) < 1e-6 ? 1.75 : 1)); } if(dt) sp.push(rawS("dt" + i, `<g fill="${RC[i]}" stroke="#fff" stroke-width="1.4">${dt}</g>`, { z:3 })); }
      if(o.dots !== false && e === 0 && at(k) >= R.yr[0] && at(k) <= R.yr[1] && o.lev !== 0) sp.push(lnS("lv" + i, [F.lx[i] + F.lw * .5, F.Y(at(k))], [F.X(k) - u * .4, F.Y(at(k))], RC[i], { sw:1.8, dash:"3 6", o:.55, z:1 }));
      tokS(sp, F, i, pos, up, 1);
    });
    if(o.gap > .02){ const a = yAt(L[0], T[0]), z = yAt(L[1], T[1]); if(Math.abs(a - z) > .01 && T.every(isInt) && [a, z].every(v => v >= R.yr[0] && v <= R.yr[1])) gapV(sp, "gp", F, null, Math.min(a, z), Math.max(a, z), vs(Math.abs(r6(a - z))), { X:F.gx, o:o.gap, side:F.nar ? 0 : 1 }); }
    return { F, D };
  }
  /* a gap, with an arrow at each end. X on the board, or x on the plane */
  function gapV(sp, key, F, x, y0, y1, words, o){
    o = o || {}; const u = G.u, X = o.X == null ? F.X(x) : o.X, A = F.Y(y0), B = F.Y(y1), c = o.c || CPT, h = Math.min(u * .42, Math.abs(A - B) * .34), w = h * .62, op = o.o == null ? 1 : o.o; if(Math.abs(A - B) < 3 || op <= .02) return; const s = A > B ? 1 : -1;
    sp.push(rawS(key, `<path d="M${f1(X)} ${f1(A - s * h)}V${f1(B + s * h)}" stroke="${c}" stroke-width="${f1(Math.max(2.2, u * .14))}"/><path d="M${f1(X)} ${f1(A)}l${f1(-w)} ${f1(-s * h * 1.3)}h${f1(2 * w)}ZM${f1(X)} ${f1(B)}l${f1(-w)} ${f1(s * h * 1.3)}h${f1(2 * w)}Z" fill="${c}"/>`, { z:2, o:op, lines:[{ x1:X, y1:A, x2:X, y2:B }] }));
    if(words && o.side !== 0){ const fs = o.fs || u * 1.02, W = txW(words, fs) / 2 + u * .66; sp.push(txS(key + "t", X + (o.side || 1) * W, (A + B) / 2 + fs * .35, words, { fs, c, o:op, pri:8, own:true, alts:[{ x:X - (o.side || 1) * W, y:(A + B) / 2 + fs * .35, pen:3 }] })); }
  }
  /* words beside a line: near its far end, on the side with more room */
  function tagS(sp, key, F, L, words, c, o){
    o = o || {}; if(o.o != null && o.o <= .02) return; const u = G.u, fs = o.fs || u * 1.06, w = txW(words, fs, o.cls), E = evL(F, L.m, L.b, o.x0, o.x1); if(!E) return; const A = F.P(E[0]), B = F.P(E[1]), len = dist(A, B) || 1, nx = (B[1] - A[1]) / len, ny = -(B[0] - A[0]) / len, C = [];
    /* straight out from the line, just far enough for the words to miss it: above it first, and then below */
    (o.at || [.9, .78, .66, .54, .42, .3, .18]).forEach((f, i) => { const p = lerp2(A, B, f), d = Math.abs(nx) * w / 2 + Math.abs(ny) * fs * .42 + u * .42; [1, -1].forEach((s, j) => { const q = ny > 0 ? -s : s; C.push({ x:p[0] + nx * d * q, y:p[1] + ny * d * q + fs * .34, pen:i + j * .4 }); }); });
    const M = C.filter(p => p.x - w / 2 > Math.max(F.x + 5, o.x0 != null ? F.X(o.x0) + u * .3 : 0) && p.x + w / 2 < F.R - u * 1.25 && p.y - fs > F.y + 2 && p.y < F.B - 5).sort((a, z) => a.pen - z.pen); if(!M.length) return; sp.push(txS(key, M[0].x, M[0].y, words, Object.assign({ fs, c, alts:M.slice(1), pri:o.pri || 4, z:3, o:o.o == null ? 1 : o.o }, o.cls ? { cls:o.cls } : {})));
  }
  /* words that run along a line, for lines side by side. O: the other lines, to keep away from where they cross */
  function tagR(sp, key, F, L, words, c, o){
    o = o || {}; if(o.o != null && o.o <= .02) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(words, fs), E = evL(F, L.m, L.b, o.x0, o.x1); if(!E) return; const A = F.P(E[0]), B = F.P(E[1]), len = dist(A, B), n = unit2(A, B), d = u * .42, m = w / 2 + u * 1.3; if(len < 2 * m) return; let best = null;
    /* above the line, or below it when the top of the board is too close */
    for(let j = 0; j < 34; j++){ const i = j % 17, e = j > 16 ? -(d + fs * .72) : d, s = lerp(m, len - m, i / 16), p = [A[0] + n[0] * s + n[1] * e, A[1] + n[1] * s - n[0] * e], x = F.ix(p[0]); let pen = Math.abs(i / 16 - (o.f == null ? .68 : o.f)) + (j > 16 ? 2 : 0) + (p[1] - Math.abs(n[1]) * w / 2 - fs * .8 < F.y + 2 ? 5 : 0); (o.O || []).forEach(z => { if(Math.abs(z.m - L.m) < 1e-9) return; const g = Math.abs(F.Y(yAt(z, x)) - p[1]) * Math.cos(Math.atan(z.m * F.sy / F.sx)); if(g < w * .6 + u) pen += 3 - g / (w + u); }); if(Math.abs(p[0] - F.X(0)) < w * .5 + u) pen += .6; if(Math.abs(p[1] - F.Y(0)) < w * .4) pen += .3; if(!best || pen < best.pen) best = { pen, p }; }
    sp.push(txS(key, best.p[0], best.p[1], words, { fs, c, rot:Math.atan2(n[1], n[0]) * 180 / Math.PI, fix:true, own:true, z:3, o:o.o == null ? 1 : o.o }));
  }
  function crossS(sp, key, F, D, p, o){ o = o || {}; const u = G.u, t = o.o == null ? 1 : o.o; if(t <= .02 || !inR(D, F, p, 3)) return; const P = F.P(p), r = u * .72; sp.push(rawS(key + "r", `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="#fff" fill-opacity=".2" stroke="${CPT}" stroke-width="${f1(Math.max(2.6, u * .19))}"/>`, { z:4, o:t })); if(o.h !== "") { const fs = u * 1.16, h = o.h || pkT(p), C = roundP(P, txW(h, fs), fs, r + u * .1, o.off || [1, 0]); sp.push(txS(key + "t", C[0].x, C[0].y, h, { fs, c:CPT, pri:9, alts:C.slice(1), z:4, o:t })); } }

  /* ---------------- a table ---------------- */
  function tabF(b, T){
    const u = G.u, n = T.rows.length; let rh = Math.min(u * 2.05, b.h / (n + 1.12)), fs = Math.min(u * 1.14, rh * .66), W; for(let i = 0; i < 12; i++){ W = T.h.map((h, j) => Math.max(txW(h, fs), ...T.rows.map(r => txW(vs(r[j], 4), fs))) + fs * 1.5); if(W.reduce((a, z) => a + z, 0) <= b.w || fs < 11) break; fs *= .93; } fs = Math.max(fs, 10.8);
    const w = W.reduce((a, z) => a + z, 0), h = rh * (n + 1.12); return { x:b.x + Math.max(0, (b.w - w) / 2), y:b.y + Math.max(0, (b.h - h) / 2), w, h, W, rh, fs, hh:rh * 1.12 };
  }
  function tabS2(sp, key, W, T, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .02) return; const n = T.rows.length, t = o.t == null ? 1 : o.t, xs = W.W.reduce((a, w) => a.concat(a[a.length - 1] + w), [W.x]), ry = i => W.y + W.hh + W.rh * i; let h = `<rect x="${f1(W.x)}" y="${f1(W.y)}" width="${f1(W.w)}" height="${f1(W.h)}" rx="9" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="M${f1(W.x)} ${f1(ry(0))}V${f1(W.y + 9)}q0 -9 9 -9H${f1(W.x + W.w - 9)}q9 0 9 9V${f1(ry(0))}Z" fill="#eaf0f7"/>`;
    if(o.hot != null && o.ho !== 0) h += `<rect x="${f1(W.x + 2)}" y="${f1(ry(o.hot) + 1)}" width="${f1(W.w - 4)}" height="${f1(W.rh - 2)}" fill="${o.hc || "#fce7f3"}" opacity="${(o.ho == null ? 1 : o.ho).toFixed(2)}"/>`; for(let i = 0; i < n; i++) h += `<path d="M${f1(W.x)} ${f1(ry(i))}H${f1(W.x + W.w)}" stroke="${i ? "#e2e8f0" : "#94a3b8"}" stroke-width="${i ? 1 : 1.6}"/>`; xs.slice(1, -1).forEach(x => { h += `<path d="M${f1(x)} ${f1(W.y)}V${f1(W.y + W.h)}" stroke="#cbd5e1" stroke-width="1.2"/>`; });
    if(o.arrow != null){ const y = ry(o.arrow + 1), g = W.fs * .55, a = (o.ao == null ? 1 : o.ao).toFixed(2); h += `<g opacity="${a}"><path d="M${f1(W.x)} ${f1(y)}H${f1(W.x + W.w)}" stroke="${CPT}" stroke-width="${f1(Math.max(2.6, W.fs * .18))}"/><path d="M${f1(W.x)} ${f1(y)}l${f1(-g * 1.5)} ${f1(-g)}v${f1(2 * g)}ZM${f1(W.x + W.w)} ${f1(y)}l${f1(g * 1.5)} ${f1(-g)}v${f1(2 * g)}Z" fill="${CPT}"/></g>`; }
    T.rows.forEach((r, i) => r.forEach((v, j) => { const a = seg(t, i / n, (i + .8) / n); if(a > .02) h += `<text x="${f1((xs[j] + xs[j + 1]) / 2)}" y="${f1(ry(i) + W.rh * .5 + W.fs * .36)}" font-size="${f1(W.fs)}" text-anchor="middle" class="mt" fill="${T.c[j]}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}>${vs(v, 4)}</text>`; }));
    sp.push(rawS(key, h, { z:2, o:op })); T.h.forEach((x, j) => sp.push(txS(key + "h" + j, (xs[j] + xs[j + 1]) / 2, W.y + W.hh * .5 + W.fs * .36, x, { fs:W.fs, c:T.c[j], fix:true, own:true, halo:false, z:3, o:op })));
  }
