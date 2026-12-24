  /* ================= relate/region.js: linear inequalities and their regions (24 Dec 2026, Functions series) =================
     After stage.js, graph.js, plane.js, lines.js, bits.js, rule.js and curve.js.
     An inequality is { a, b, c, s, f }: ax + by s c, with s one of < ≤ ≥ >.  f:"y" is written y s mx + k (then b is 1), f:"gen" is written as it is.
       make       IQ(a, b, c, s) · YQ(m, k, s) for y s mx + k · XQ("x", s, k) for x s k or y s k · SG[s] = { open, turn (the sign turned round), not, w "at most", big (is it > or ≥?) }
       write      iqH(q) as HTML, iqT(q) on the board · edgeH(q), edgeT(q) its edge, an equation · linH(a, b) the left side · asY(q) the same region with y on its own (the sign turns round when b < 0)
       test       lhs(q, p) · onQ(q, p) on the edge? · isIn(q, p) · ptSum(q, p) the left side (or the right side of y s mx + k) with the point put in, x blue and y orange · tstH(q, p) "12 ≤ 24" with ✓ or ✗ · lineQ(q) its edge for lines.js · sameQ(q, r)
                  denQ(v) the smallest number that makes v whole
       read       readIq("2x + 3y > 6") → { q } or { Q:[q, r] } or { err }  (uses the grapher's reader)
       draw       regP(F, [q …], t) the polygon of the region, swept out from the first edge as t goes from 0 to 1 · regS draws it (o.hatch = "a" or "b") · edgeS its edge, solid or dashed · lattS every whole-number point of the plane tested: true ones light up · valsS the value of the left side at the whole-number points · tickS one tested point, ✓ or ✗ ================= */
  const SG = { "<":{ open:true, turn:">", not:"≥", w:"less than", big:false }, "≤":{ open:false, turn:"≥", not:">", w:"at most", big:false }, "≥":{ open:false, turn:"≤", not:"<", w:"at least", big:true }, ">":{ open:true, turn:"<", not:"≤", w:"more than", big:true } };
  const SGS = ["<", "≤", "≥", ">"], sgH = s => s === "<" ? "&lt;" : s === ">" ? "&gt;" : s, cmpS = (l, s, r) => { const d = l - r, e = Math.abs(d) < 1e-9; return s === "≤" ? e || d < 0 : s === "≥" ? e || d > 0 : !e && (s === "<" ? d < 0 : d > 0); };
  const IQ = (a, b, c, s, f) => ({ a, b, c, s, f:f || "gen" }), YQ = (m, k, s) => ({ a:z0q(-m), b:1, c:k, s, f:"y" }), XQ = (v, s, k) => ({ a:v === "x" ? 1 : 0, b:v === "x" ? 0 : 1, c:k, s, f:"gen", one:v });
  const z0q = v => Object.is(v, -0) || Math.abs(v) < 1e-12 ? 0 : v, lhs = (q, p) => r6(q.a * p[0] + q.b * p[1]), onQ = (q, p) => Math.abs(q.a * p[0] + q.b * p[1] - q.c) < 1e-9, isIn = (q, p) => cmpS(q.a * p[0] + q.b * p[1], q.s, q.c), allIn = (Q, p) => Q.every(q => isIn(q, p));
  const denQ = v => { for(let d = 1; d <= 24; d++) if(Math.abs(v * d - Math.round(v * d)) < 3e-5) return d; return 1; }, lineQ = q => q.b === 0 ? { k:rat(q.c, q.a) } : { m:rat(z0q(-q.a), q.b), c:rat(q.c, q.b) };
  /* the same region? The same edge, and the same side, and the edge is in both or in neither */
  const sameQ = (q, r) => { const k = q.a ? r.a / q.a : r.b / q.b; return isFinite(k) && k !== 0 && Math.abs(r.a - k * q.a) < 1e-9 && Math.abs(r.b - k * q.b) < 1e-9 && Math.abs(r.c - k * q.c) < 1e-9 && r.s === (k > 0 ? q.s : SG[q.s].turn); };
  const asY = q => q.b === 0 ? q : YQ(z0q(-q.a / q.b), z0q(q.c / q.b), q.b < 0 ? SG[q.s].turn : q.s);
  /* ---------------- writing them ---------------- */
  /* a number in front of x or y: 2, ½, or a fraction (never 1½x) */
  const coW = (v, T) => { const a = Math.abs(v), d = isInt(a) ? 1 : denQ(a), n = Math.round(a * d); return d === 1 ? nv(a) : VF[n + "/" + d] || (T ? String(n).split("").map(c => "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"[+c]).join("") + "\u2044" + String(d).split("").map(c => String.fromCharCode(0x2080 + +c)).join("") : FR(vs(n), vs(d))); };
  /* any other number: as it is written everywhere (nv), but one with no short decimal is a fraction, never rounded */
  const qn = (v, T) => { const a = Math.abs(v); return isInt(r6(a * 100)) || FRX.some(z => Math.abs(z[0] - a % 1) < 1e-5) || denQ(a) === 1 ? nv(isInt(r6(a * 100)) ? r6(v) : v) : (v < 0 ? MINUS : "") + coW(a, T); };
  function linW(a, b, X, Y, k){ let h = ""; [[a, X], [b, Y], [k || 0, ""]].forEach(([v, l]) => { if(!v) return; const z = Math.abs(v), t = (z === 1 && l ? "" : l ? coW(z, l[0] === "~") : qn(z, X[0] === "~")) + l; h += h ? ` ${v < 0 ? MINUS : "+"} ${t}` : (v < 0 ? MINUS : "") + t; }); return h || "0"; }
  const linH = (a, b, k) => linW(a, b, x_, y_, k), linT = (a, b, k) => linW(a, b, "~x~", "~y~", k);
  const iqW = (q, L, X, Y, sg) => q.f === "y" ? `${Y} ${sg} ${linW(z0q(-q.a), 0, X, Y, q.c)}` : `${L(q.a, q.b)} ${sg} ${qn(q.c, X[0] === "~")}`;
  const iqH = q => EQ0(iqW(q, linH, x_, y_, sgH(q.s))), iqT = q => iqW(q, linT, "~x~", "~y~", q.s), edgeH = q => EQ0(iqW(q, linH, x_, y_, "=")), edgeT = q => iqW(q, linT, "~x~", "~y~", "=");
  /* a point put in: 3 × 4 + 2 × 5.  bare: no colours */
  function ptSum(q, p, o){
    const X = v => o && o.bare ? v : I_(v), Y = v => o && o.bare ? v : O(v), one = (a, v, C) => { const z = Math.abs(a); return z === 1 ? C(a < 0 && v < 0 ? nb(v) : nv(v)) : `${coW(z)} × ${C(nb(v))}`; }, T = q.f === "y" ? [[z0q(-q.a), p[0], X], [q.c, null]] : [[q.a, p[0], X], [q.b, p[1], Y]]; let h = "";
    T.forEach(([a, v, C]) => { if(!a) return; const neg = a < 0 && !(a === -1 && v === 0 && !h), t = v == null ? nv(Math.abs(a)) : one(a, v, C); h += h ? ` ${neg ? MINUS : "+"} ${v != null && Math.abs(a) === 1 && v < 0 && !neg ? C(nb(v)) : t}` : (neg ? MINUS : "") + t; }); return h || "0";
  }
  /* is there anything to work out, or is it the number itself? */
  const bareSum = q => q.f === "y" ? !q.a || Math.abs(q.a) === 1 && !q.c && q.a < 0 : !(q.a && q.b) && (q.a || q.b) === 1, two_ = (q, p) => q.f === "y" ? [p[1], r6(-q.a * p[0] + q.c)] : [lhs(q, p), q.c];
  /* the two numbers with the sign between them, and whether that is true */
  const cmpH = (q, p) => { const [l, r] = two_(q, p); return EQ0(`${q.f === "y" ? O(qn(l)) : qn(l)} ${sgH(q.s)} ${qn(r)}`); }, tstH = (q, p) => `${cmpH(q, p)} ${isIn(q, p) ? '<b class="tkY">✓</b>' : '<b class="tkN">✗</b>'}`;
  /* the working for one point: the sum, then the comparison */
  const workQ = (q, p) => bareSum(q) ? [tstH(q, p)] : [EQ0(`${ptSum(q, p)} = ${qn(q.f === "y" ? two_(q, p)[1] : lhs(q, p))}`), tstH(q, p)];
  /* ---------------- reading one that was typed ---------------- */
  function readIq(t){
    const txt = String(t).trim(); if(!txt) return { err:"Type an inequality, such as 2x + 3y > 6." }; const bits = txt.split(/\s+and\s+|[,;]/i).map(s => s.trim()).filter(Boolean); if(bits.length > 2) return { err:"Use one or two inequalities." };
    if(bits.length === 2){ const R = bits.map(readIq), e = R.find(r => r.err); if(e) return e; if(R.some(r => r.Q)) return { err:"Use one or two inequalities." }; return { Q:R.map(r => r.q) }; }
    const r = GRM.read(txt); if(r.k === "graph" || r.k === "val" || !/[<>≤≥]/.test(txt)) return { err:"An inequality needs one of the signs <, >, ≤ or ≥." }; if(r.k !== "reg") return { err:r.need ? "Use x and y only." : r.err || "Type an inequality, such as 2x + 3y > 6." };
    const one = h => { const f = (x, y) => h.f(x, y), k = f(0, 0), a = f(1, 0) - k, b = f(0, 1) - k; if(![[1, 1], [2, 3], [-3, 2], [-1.5, -4]].every(p => Math.abs(f(...p) - (a * p[0] + b * p[1] + k)) < 1e-6)) return null; return IQ(z0q(a), z0q(b), z0q(-k), h.s); }, Q = r.H.map(one); if(Q.some(q => !q)) return { err:"Use x and y only, with no powers." }; if(Q.some(q => !q.a && !q.b)) return { err:"There is no x or y left in it." };
    if(Q.length === 2) return { Q };
    const q = Q[0], S = r.T, isL = a => { const s = GRM.plain(a); return s.replace(/\s/g, ""); }, l = isL(S[0]), rr = isL(S[1]); if(l === "y" && !/y/.test(rr)) q.f = "y"; q.was = GRM.rowH(r); q.plain = q.f === "y" || /^[^=]*$/.test(rr) && !/[xy]/.test(rr) && !/[(/]/.test(l); return { q };
  }
  /* ---------------- drawing ---------------- */
  /* cut a polygon (in units) by ax + by ≥ c (keep = 1) or ≤ c (keep = -1) */
  function cutP(P, a, b, c, keep){ const out = [], v = p => keep * (a * p[0] + b * p[1] - c); for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length], s = v(p), t = v(q); if(s >= -1e-9) out.push(p); if(s > 1e-9 && t < -1e-9 || s < -1e-9 && t > 1e-9) out.push(lerp2(p, q, s / (s - t))); } return out; }
  function regP(F, Q, t, pad){
    const m = pad == null ? 0 : pad; let P = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(p => [p[0] + (p[0] === F.x0 ? m : -m) / F.sx, p[1] + (p[1] === F.y0 ? m : -m) / F.sy]); const q0 = Q[0], big = SG[q0.s].big;
    if(t != null && t < 1){ const V = P.map(p => (big ? 1 : -1) * (q0.a * p[0] + q0.b * p[1] - q0.c)), mx = Math.max(0, ...V); P = cutP(P, q0.a, q0.b, q0.c + (big ? 1 : -1) * mx * t, big ? -1 : 1); }
    Q.forEach(q => { if(P.length) P = cutP(P, q.a, q.b, q.c, SG[q.s].big ? 1 : -1); }); return P.length > 2 ? P.map(p => F.P(p)) : null;
  }
  const HTC = { a:"#0f766e", b:"#6d28d9", t:"#db2777" };
  function regS(sp, key, F, Q, o){
    o = o || {}; const P = regP(F, Q, o.t, 1); if(!P) return; const d = "M" + P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z", c = o.c || "#22c55e", op = o.o == null ? 1 : o.o, h = o.hatch;
    if(!h){ sp.push(rawS(key, `<path d="${d}" fill="${c}" fill-opacity="${o.a || .2}"/>`, { z:0, o:op, fi:o.fi })); return; }
    const g = Math.max(9, G.u * .8), id = `hp${h}${G.card ? "c" : ""}`; sp.push(rawS(key, `<defs><pattern id="${id}" width="${f1(g)}" height="${f1(g)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h === "b" ? -45 : 45})"><path d="M0 0V${f1(g)}" stroke="${HTC[h]}" stroke-width="3" stroke-opacity=".62"/></pattern></defs><path d="${d}" fill="url(#${id})"/>`, { z:0, o:op, fi:o.fi }));
  }
  function edgeS(sp, key, F, q, o){ o = o || {}; lineS(sp, key, F, lineQ(q), o.c || CT, { sw:o.sw || Math.max(3.2, G.u * .22), dash:(o.open == null ? SG[q.s].open : o.open) ? "11 8" : null, o:o.o, t:o.t, from:o.from, z:o.z || 2, pad:2, soft:o.soft }); }
  /* one tested point */
  const tkD = (x, y, r, ok) => ok ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#15803d" stroke="#fff" stroke-width="1.8"/><path d="M${f1(x - r * .46)} ${f1(y + r * .04)}l${f1(r * .32)} ${f1(r * .36)}l${f1(r * .62)} ${f1(-r * .74)}" stroke="#fff" stroke-width="${f1(r * .26)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" stroke="#be185d" stroke-width="${f1(Math.max(1.8, r * .22))}"/><path d="M${f1(x - r * .4)} ${f1(y - r * .4)}l${f1(r * .8)} ${f1(r * .8)}m0 ${f1(-r * .8)}l${f1(-r * .8)} ${f1(r * .8)}" stroke="#be185d" stroke-width="${f1(r * .26)}" fill="none" stroke-linecap="round"/>`;
  function tickS(sp, key, F, p, ok, o){
    o = o || {}; const u = G.u, r = o.r || u * .56, P = F.P(p); if(P[0] < F.x - 2 || P[0] > F.R + 2 || P[1] < F.y - 2 || P[1] > F.B + 2) return; sp.push(rawS(key, tkD(P[0], P[1], r, ok), { z:4, o:o.o, keep:{ x0:P[0] - r, x1:P[0] + r, y0:P[1] - r, y1:P[1] + r, dot:true }, fi:o.fi }));
    if(o.h){ const fs = o.fs || u * 1.02, C = roundP(P, txW(o.h, fs), fs, r, o.off || [1, -1]); sp.push(txS(key + "t", C[0].x, C[0].y, o.h, { fs, c:ok ? "#14532d" : "#9d174d", o:o.o == null ? 1 : o.o, pri:o.pri || 8, alts:C.slice(1), z:4, fi:o.fi, bg:o.bg })); }
  }
  /* the whole-number points that can be seen. step: every how many, when they would be too close together */
  function lattice(F, o){ o = o || {}; const g = (s, l) => l || [1, 2, 5, 10, 20, 50].find(z => z * s >= (o.min || 13)) || 100, gx = g(F.sx, o.gx), gy = g(F.sy, o.gy), P = [], m = 7; ticks(Math.max(F.x0, o.x0 == null ? -INF : o.x0), F.x1, gx).forEach(x => ticks(Math.max(F.y0, o.y0 == null ? -INF : o.y0), F.y1, gy).forEach(y => { const X = F.X(x), Y = F.Y(y); if((X > F.x + m || F.x0 === 0 && x === 0) && X < F.R - m && Y > F.y + m && (Y < F.B - m || F.y0 === 0 && y === 0)) P.push([x, y]); })); return P; }
  const disc = (x, y, r) => { r = Math.round(r * 10) / 10; return `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${f1(2 * r)} 0a${r} ${r} 0 1 0 ${f1(-2 * r)} 0`; };
  /* every point tested, spreading out from o.from as t goes from 0 to 1. Not tested yet: a small grey dot */
  function lattS(sp, key, F, Q, o){
    o = o || {}; const u = G.u, P = o.P || lattice(F, o), t = o.t == null ? 1 : o.t, c0 = o.from || [0, 0], D = P.map(p => Math.hypot((p[0] - c0[0]) * F.sx, (p[1] - c0[1]) * F.sy)), mx = Math.max(1, ...D), s = Math.min(F.sx * (o.gx || 1), F.sy * (o.gy || 1)), r = Math.min(u * .3, s * .3), k = Math.min(u * .17, s * .2); let g = "", n = "", w = "";
    P.forEach((p, i) => { const [x, y] = F.P(p), z = t >= 1 ? 1 : clamp((t * 1.12 - D[i] / mx) / .12, 0, 1); if(z <= 0){ w += disc(x, y, 1.6); return; } if(allIn(Q, p)){ const q = r * (z < 1 ? 1 + .7 * Math.sin(Math.PI * z) : 1); g += disc(x, y, q); } else n += `M${f1(x - k)} ${f1(y - k)}l${f1(2 * k)} ${f1(2 * k)}m0 ${f1(-2 * k)}l${f1(-2 * k)} ${f1(2 * k)}`; });
    sp.push(rawS(key, `<path d="${w}" fill="#94a3b8"/><path d="${n}" stroke="#db2777" stroke-opacity=".5" stroke-width="${f1(Math.max(1.4, u * .1))}" fill="none"/><path d="${g}" fill="#16a34a" stroke="#fff" stroke-width="1"/>`, { z:2, o:o.o, fi:o.fi }));
  }
  function valsS(sp, key, F, q, o){
    o = o || {}; const u = G.u, fs = clamp(Math.min(u * .86, F.sy / 1.24), Math.min(11, u), 19), wide = Math.max(...[[F.x0, F.y0], [F.x1, F.y1], [F.x0, F.y1], [F.x1, F.y0]].map(p => txW(nv(Math.round(lhs(q, p))), fs))) + fs * .5, st = (s, m) => [1, 2, 5, 10].find(z => z * s >= m) || 20, P = lattice(F, Object.assign({}, o, { gx:st(F.sx, wide), gy:st(F.sy, fs * 1.2) })), t = o.t == null ? 1 : o.t; let h = "";
    const c0 = o.from || [0, 0], D = P.map(p => dist(p, c0)), mx = Math.max(1, ...D); P.forEach((p, i) => { const z = t >= 1 ? 1 : clamp((t * 1.15 - D[i] / mx) / .15, 0, 1); if(z <= 0) return; const [x, y] = F.P(p), on = onQ(q, p), c = on ? COL.ink : isIn(q, p) ? "#15803d" : "#be185d"; h += `<text x="${f1(x)}" y="${f1(y + fs * .34)}" font-size="${f1(fs)}" text-anchor="middle" class="mt halo" fill="${c}" opacity="${z.toFixed(2)}">${nv(lhs(q, p))}</text>`; });
    sp.push(rawS(key, h, { z:2, o:o.o, fi:o.fi }));
  }
