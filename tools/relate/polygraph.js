  /* ================= relate/polygraph.js: graphs of polynomials, from their zeroes (the Polynomials series) =================
     After stage.js, graph.js, plane.js, steps.js, poly.js and polypic.js.
     A polynomial in factored form is { k, Z:[[a, m, s] …], q }: k the number in front · a a zero, m how many times it is there, s = −1 if its factor is written the other way round (3 − x) · q:1 one more factor, x² + 1, that is never 0
       maths      sideAt(a) the side that is 0 at a (½ → 2x − 1) · facC(z) the factor of one zero, once · cOfF(F) the coefficients · gather(F) each zero once, smallest first · degF · leadF(F) → [coefficient, degree] · endsOf(c) → [left, right], 1 up, −1 down
                  realZ(c) every real zero, smallest first · turnsP(c) the turning points [[x, y] …] · signRow(F) → { cuts, rows, prod } the sign of each factor between the zeroes
       writing    facH(F) as HTML, it breaks only between brackets · facT(F) on the board · KINDW, kindI(m) the words and a small picture for single, double, triple
       pictures   winP(c, o) a window that shows every zero, every turning point and P(0), with room for the ends · planeU(b, W) the plane, the two axes with their own scales · polyS a graph, with arrowheads where it goes on
                  zeroS a zero marked on the x-axis · stripsS the signs of the factors in rows, lined up with the plane below · sideS the side of the axis each part has to be on · miniP a small graph to choose from · endI the two ends as a picture ================= */
  const sideAt = a => { if(isInt(a)) return [z0(-a), 1]; for(const d of [2, 3, 4]) if(isInt(r6(a * d))) return [z0(-Math.round(a * d)), d]; return [z0(-a), 1]; };
  const facC = z => { const c = sideAt(z[0]); return z[2] === -1 ? c.map(v => z0(-v)) : c; }, IRR = [1, 0, 1];
  const cOfF = F => trimP(F.Z.reduce((c, z) => { for(let i = 0; i < z[1]; i++) c = mulP(c, facC(z)); return c; }, F.q ? IRR.map(v => v * F.k) : [F.k]));
  const gather = F => { const M = new Map(); F.Z.forEach(([a, m]) => M.set(a, (M.get(a) || 0) + m)); return [...M].sort((p, q) => p[0] - q[0]); }, degF = F => F.Z.reduce((s, z) => s + z[1], F.q ? 2 : 0), leadF = F => { const c = cOfF(F); return [c[c.length - 1], c.length - 1]; };
  const endsOf = c => { const n = degP(c), s = Math.sign(c[n]); return [n % 2 ? -s : s, s]; };
  const derP = c => c.length < 2 ? [0] : c.slice(1).map((v, i) => v * (i + 1)), hornP = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
  /* between two turning points there is at most one zero, so no zero can be missed. A turning point on the axis is a zero too */
  function realZ(c0){
    const c = trimP(c0), n = c.length - 1; if(n < 1) return []; if(n === 1) return [z0(-c[0] / c[1])]; const T = realZ(derP(c)), B = 1 + Math.max(...c.slice(0, -1).map(v => Math.abs(v / c[n]))), P = [-B - 1, ...T, B + 1], sc = Math.max(...c.map(Math.abs)), out = [], push = x => { const h = Math.round(x * 12) / 12, v = Math.abs(hornP(c, h)) < 1e-9 * sc && Math.abs(h - x) < 1e-5 ? r6(h) : x; if(!out.some(o => Math.abs(o - v) < 1e-6)) out.push(v); };
    for(let i = 0; i < P.length; i++){ const x = P[i], v = hornP(c, x); if(i && i < P.length - 1 && Math.abs(v) < 1e-9 * sc * (1 + Math.abs(x)) ** n){ push(x); continue; } if(i < P.length - 1){ let a = x, b = P[i + 1], fa = v; const fb = hornP(c, b); if(fa * fb < 0 && Math.abs(fb) > 1e-9 * sc){ for(let j = 0; j < 90; j++){ const m = (a + b) / 2, w = hornP(c, m); if(w === 0){ a = b = m; break; } if(fa * w < 0) b = m; else { a = m; fa = w; } } push((a + b) / 2); } } }
    return out.sort((p, q) => p - q);
  }
  const turnsP = c => { const d = derP(trimP(c)); return realZ(d).filter(x => { const e = 1e-3; return hornP(d, x - e) * hornP(d, x + e) < 0; }).map(x => [x, z0(r6(hornP(c, x)))]); };
  /* the sign of each factor in each part of the number line: rows in the order they are written, a number in front first */
  function signRow(F){
    const cuts = gather(F).map(z => z[0]), X = cuts.length ? [cuts[0] - 1, ...cuts.slice(1).map((c, i) => (c + cuts[i]) / 2), cuts[cuts.length - 1] + 1] : [0], rows = [];
    if(F.k !== 1) rows.push({ c:[F.k], num:true }); F.Z.forEach(z => { for(let i = 0; i < z[1]; i++) rows.push({ c:facC(z), a:z[0] }); }); if(F.q) rows.push({ c:IRR }); rows.forEach(r => { r.s = X.map(x => Math.sign(valP(r.c, x))); });
    return { cuts, X, rows, prod:X.map((x, i) => rows.reduce((s, r) => s * r.s[i], 1)) };
  }

  /* ---------------- how it is written ---------------- */
  /* one factor: 4 − x when it is written that way round, never −x + 4 */
  const ordF = c => c.length === 2 && c[1] < 0 && c[0] > 0 ? { ord:[0, 1] } : {}, sideH = c => polH(c, ordF(c)), sideT = c => polT(c, ordF(c));
  const upH = m => m > 1 ? `<sup>${m}</sup>` : "", kT = k => k === 1 ? "" : k === -1 ? MINUS : cfT(k);
  const partsF = (F, H) => { const L = []; F.Z.forEach(z => { const c = facC(z), one = terms(c).length === 1, s = H ? `${one ? polH(c) : `(${stay(sideH(c))})`}${upH(z[1])}` : `${one ? polT(c) : `(${sideT(c)})`}${z[1] > 1 ? `^{${z[1]}}` : ""}`; one && z[0] === 0 && z[2] !== -1 ? L.unshift(s) : L.push(s); }); if(F.q) L.push(H ? `(${stay(polH(IRR))})` : `(${polT(IRR)})`); if(!L.length) return [cfT(F.k)]; if(F.k === 1 && L.length === 1 && F.Z.length === 1 && F.Z[0][1] === 1) return [H ? sideH(facC(F.Z[0])) : sideT(facC(F.Z[0]))]; const k = kT(F.k); if(k) L[0] = k + L[0]; return L; };
  const facH = F => partsF(F, 1).map(h => `<span class="nw eqn sn">${h}</span>`).join("<wbr>"), facT = F => partsF(F).join(""), PfH = (F, f) => `${EQ0(`${PX(f || "P")} =`)} ${facH(F)}`;
  const KINDW = ["", "crosses", "touches", "bends"], KINDN = ["", "single", "double", "triple"], KINDL = m => m === 1 ? "crosses the axis" : m === 2 ? "touches the axis and turns back" : "flattens out as it crosses";
  /* the three ways to meet the axis, as small pictures. up: which side it comes from (1 below, −1 above) */
  const KP = { 1:"M6 27C14 21 34 7 42 1", 2:"M8 1C10 20 38 20 40 1", 3:"M6 28C12 14 18 14 24 14S36 14 42 0" };
  /* w: its name under it */
  const kindI = (m, c, w) => `<svg viewBox="0 0 48 ${w ? 37 : 28}" aria-hidden="true" class="kI">${w ? `<text x="24" y="35" font-size="7.6" text-anchor="middle" fill="#334155" style="font-family:var(--uiFont);font-weight:800">${KINDW[m]}</text>` : ""}<path d="M1 ${m === 2 ? 15.5 : 14}H47" stroke="#94a3b8" stroke-width="2"/><path d="${KP[m]}" fill="none" stroke="${c || "currentColor"}" stroke-width="3.4" stroke-linecap="round"/></svg>`;

  /* ---------------- pictures ---------------- */
  /* o = { also: other lists of coefficients to fit in, x:[from, to], sym:true the same distance each way, bal: the smaller side of the x-axis is at least this part of the bigger one, so the plane doesn’t give the answer away, pad, r room for the ends (part of the height) } */
  function winP(c, o){
    o = o || {}; const L = [c].concat(o.also || []), Zs = L.flatMap(realZ), T = L.flatMap(turnsP), xs = Zs.concat(T.map(t => t[0]), [0]), pad = o.pad == null ? 1.3 : o.pad, sy = Math.max(3, ...xs.map(Math.abs)) + pad, x0 = o.x ? o.x[0] : o.sym ? -sy : Math.min(...xs) - pad, x1 = o.x ? o.x[1] : o.sym ? sy : Math.max(...xs) + pad;
    const ys = T.map(t => t[1]).concat(L.map(p => cfAt(p, 0)), [0]); let lo = Math.min(...ys), hi = Math.max(...ys); if(hi - lo < 1.5){ const m = Math.max(...L.map(p => Math.max(Math.abs(hornP(p, x0 + pad * .5)), Math.abs(hornP(p, x1 - pad * .5))))) || 2; lo = Math.min(lo, -m * .7); hi = Math.max(hi, m * .7); } if(o.bal){ const m = Math.max(hi, -lo) * o.bal; hi = Math.max(hi, m); lo = Math.min(lo, -m); } const h = hi - lo, r = o.r == null ? .24 : o.r; return { x0, x1, y0:lo - h * r, y1:hi + h * r };
  }
  const planeU = (b, W) => Object.assign(plotF(b, W), { s:1, uq:true, pl:true });
  const headP = (P, Q, c, s) => { const d = unit2(P, Q), n = [-d[1], d[0]]; return `<path d="M${f1(Q[0])} ${f1(Q[1])}L${f1(Q[0] - d[0] * s + n[0] * s * .5)} ${f1(Q[1] - d[1] * s + n[1] * s * .5)}L${f1(Q[0] - d[0] * s - n[0] * s * .5)} ${f1(Q[1] - d[1] * s - n[1] * s * .5)}Z" fill="${c}"/>`; };
  /* o = { c, o, d how much of it is drawn from the left, a, b only from a to b, go:false no arrowheads, dash, sw, soft labels need not keep off it } */
  function polyS(sp, key, F, f, o){
    o = o || {}; const u = G.u, c = o.c || COL.tealD, op = o.o == null ? 1 : o.o, d = o.d == null ? 1 : o.d, sw = o.sw || Math.max(3, u * .22), A = o.a == null ? F.x0 : Math.max(F.x0, o.a), B = o.b == null ? F.x1 : Math.min(F.x1, o.b), n = 190, end = lerp(A, B, d), R = []; let cur = null, px = null;
    const inn = y => y >= F.y0 && y <= F.y1, edge = (i, j) => { for(let q = 0; q < 26; q++){ const m = (i + j) / 2; if(inn(f(m))) i = m; else j = m; } return i; };
    for(let i = 0; i <= n; i++){ let x = lerp(A, B, i / n); const over = x > end; if(over) x = end; const ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[], s:px != null || o.a == null || o.a <= F.x0 }; R.push(cur); if(px != null){ const e = edge(x, px); cur.P.push([e, f(e)]); } } cur.P.push([x, f(x)]); if(i === n && !over) cur.e = o.b == null || o.b >= F.x1; } else if(cur){ const e = edge(px, x); cur.P.push([e, f(e)]); cur.e = true; cur = null; } px = x; if(over) break; }
    let h = ""; R.forEach((r, j) => { if(r.P.length < 2) return; const P = r.P.map(p => F.P(p)); sp.push(plS(`${key}${j}`, P, c, { sw, o:op, z:o.z || 2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null })); if(o.go !== false && P.length > 3){ if(r.s) h += headP(P[3], P[0], c, u * .66); if(r.e) h += headP(P[P.length - 4], P[P.length - 1], c, u * .66); } });
    if(h) sp.push(rawS(key + "go", h, { z:o.z || 2, o:op }));
  }
  /* the number of a zero, on a small label under its dot or its handle (r: how far below the axis that reaches). Two that are close together go on two rows */
  function zLab(sp, key, F, a, c, r, o){ const fs = clamp(G.u * .86, 11, 24), h = nu(a), w = txW(h, fs) + fs * .7, L = F.zl || (F.zl = []), x = F.X(a); let row = 0; while(L.some(b => b[2] === row && Math.abs(b[0] - x) < (b[1] + w) / 2)) row++; L.push([x, w, row]); sp.push(txS(key, x, F.Y(0) + r + fs * (1.02 + row * 1.4), h, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4 }, o || {}))); }
  /* a zero on the x-axis: a dot, and its number */
  function zeroS(sp, key, F, a, c, o){ o = o || {}; const op = o.o == null ? 1 : o.o; sp.push(dotS(key, F.P([a, 0]), c, G.u * (o.r || .4), { z:4, o:op })); if(o.chip !== false) zLab(sp, key + "c", F, a, c, G.u * (o.r || .4), { o:op }); }

  /* the signs. SR from signRow · y the top, rh one row, lab the room for the names · o = { show(i) how much of row i is there (rows, then the product), hot a part to pick out, name(i) } */
  const SGF = { "1":"#dbeafe", "-1":"#ffedd5" }, SGC = { "1":COL.start, "-1":COL.step }, sgT = s => s > 0 ? "+" : MINUS;
  function stripsS(sp, F, SR, y, rh, lab, o){
    const u = G.u, E = [F.x0, ...SR.cuts, F.x1], n = SR.rows.length; let fsL = Math.min(u * 1.02, rh * .72); SR.rows.concat({ p:1 }).forEach(r => { fsL = Math.min(fsL, fitF(r.p ? "P(x)" : r.num ? cfT(r.c[0]) : sideT(r.c), lab - u * .5, fsL)); });
    SR.rows.map(r => r.s).concat([SR.prod]).forEach((S0, i) => {
      const t = o.show(i), P = i === n, Y = y + i * rh + (P ? rh * .22 : 0), r = SR.rows[i], m = o.part ? o.part(i) : null; if(t <= 0) return; let h = "";
      S0.forEach((s, j) => { if(m && !m[j]) return; const a = F.X(E[j]), b = F.X(E[j + 1]); h += `<rect x="${f1(a + 1)}" y="${f1(Y + 1.5)}" width="${f1(Math.max(1, b - a - 2))}" height="${f1(rh - 3)}" rx="${f1(Math.min(6, rh * .22))}" fill="${SGF[s]}"${P ? ` stroke="${SGC[s]}" stroke-width="1.6"` : ""}/>`; txc(sp, `sg${i}_${j}`, (a + b) / 2, Y + rh / 2, sgT(s), Math.min(rh * .86, (b - a) * .8, u * 1.35), { c:SGC[s], o:t, cls:"ui" }); });
      sp.push(rawS("sr" + i, h, { z:1, o:t })); txc(sp, "sl" + i, F.x - u * .45, Y + rh / 2, P ? "~P~(~x~)" : r.num ? cfT(r.c[0]) : sideT(r.c), fsL, { a:"end", c:P ? COL.ink : COL.line, o:t });
    });
    return { h:n * rh + rh * 1.22 };
  }
  /* where each part of the graph has to be. part(j) → 0 to 1 */
  function sideS(sp, F, SR, part, o){ const E = [F.x0, ...SR.cuts, F.x1], y0 = clamp(F.Y(0), F.y, F.B); SR.prod.forEach((s, j) => { const t = part(j); if(t <= 0) return; const a = F.X(E[j]), b = F.X(E[j + 1]), Y = s > 0 ? F.y : y0, H = s > 0 ? y0 - F.y : F.B - y0; sp.push(rawS("sd" + j, `<rect x="${f1(a)}" y="${f1(Y)}" width="${f1(b - a)}" height="${f1(H)}" fill="${SGF[s]}"/>`, { z:0, o:t * (o && o.o != null ? o.o : .75) })); }); }

  /* a small graph with no numbers. o = { win, L:[{ f, c, dash, sw }], dots:[x …] } */
  function miniP(o){
    const W = 134, H = 88, w = o.win, l = 5, X = x => l + (W - 2 * l) * (x - w.x0) / (w.x1 - w.x0), Y = y => H - l - (H - 2 * l) * (y - w.y0) / (w.y1 - w.y0), ax = clamp(X(0), l, W - l), ay = clamp(Y(0), l, H - l);
    const run = L => { let d = "", on = false; const n = 120; for(let i = 0; i <= n; i++){ const x = lerp(w.x0, w.x1, i / n), y = L.f(x), ok = y > w.y0 && y < w.y1; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return d ? `<path d="${d}" fill="none" stroke="${L.c || COL.tealD}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>` : ""; };
    /* two zeroes side by side: the name of the second goes above the axis */
    const D = (o.dots || []).slice().sort((a, b) => a - b), up = new Set(); D.forEach((x, i) => { if(i && !up.has(D[i - 1]) && X(x) - X(D[i - 1]) < 9 + 3.2 * (nu(x).length + nu(D[i - 1]).length)) up.add(x); });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${l} ${ay.toFixed(1)}H${W - l}M${ax.toFixed(1)} ${H - l}V${l}" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>${o.L.map(run).join("")}${(o.dots || []).map(x => `<text x="${X(x).toFixed(1)}" y="${(up.has(x) ? ay - 4.5 : ay + 13).toFixed(1)}" font-size="11.500" text-anchor="middle" fill="#475569" style="font-family:var(--mathFont);font-weight:700;paint-order:stroke" stroke="#fff" stroke-width="3">${nu(x)}</text>`).join("")}</svg>`;
  }
  /* what the two ends do: a picture of the ends only */
  const endI = (l, r, c) => { const y = s => s > 0 ? 10 : 78, a = (x0, x1, s) => { const Y0 = s > 0 ? 40 : 48, Y1 = y(s), an = Math.atan2(Y1 - Y0, x1 - x0), z = 11; return `<path d="M${x0} ${Y0}L${x1} ${Y1}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${Y1}L${(x1 - Math.cos(an - .5) * z).toFixed(1)} ${(Y1 - Math.sin(an - .5) * z).toFixed(1)}M${x1} ${Y1}L${(x1 - Math.cos(an + .5) * z).toFixed(1)} ${(Y1 - Math.sin(an + .5) * z).toFixed(1)}" stroke="${c || COL.tealD}" stroke-width="4" stroke-linecap="round"/>`; }; return `<svg viewBox="-12 0 158 88" aria-hidden="true"><path d="M-7 44H141" stroke="#94a3b8" stroke-width="1.500"/><g fill="none">${a(48, 32, l)}${a(86, 102, r)}<path d="M57 44H78" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/></g></svg>`; };
