/* =====================================================================
   WHAT THE FIVE PAPERS SHARE: the tools' own writing (P(3), x² + 3x − 2,
   brackets that don't break), graphs of polynomials on a grid, small ones
   to choose from, and the lines of a form. A polynomial is a list of its
   coefficients, THE ONES FIRST: 3x² + 2x + 5 is [5, 2, 3].
   ===================================================================== */
const TQ0 = AN || WL || CB;
const { trimP, degP, cfAt, valP, linP, mulP, divP, sameP, terms, powsOf, nu, cfT, polH, polT, terB, terH, powH, brH, brS, stay, PX, EX, polyOf, sumOf, numOf, hasX, putParts, wortH, signHO, nb, nbp, EQ0, exH, nv, z0, fixPi } = TQ0;
const { cOfF, facH, gather, sideAt, facC, sideH, KINDW, KINDN, kindI, miniP, endI, endsOf, realZ, turnsP, signRow, winP, hornP, leadF, degF, upH } = PG;
const near0 = (a, b) => Math.abs(a - b) < 1e-7, isWh = v => Math.abs(v - Math.round(v)) < 1e-9;
const P_ = n => EQ0(PX(n || "P")), PA = (a, n) => EQ0(PX(n || "P", nu(a))), defP = (c, n) => EQ0(`${PX(n || "P")} = ${polH(c)}`), xE = a => EQ0(`${X_} = ${nu(a)}`), nP = v => v < 0 || !isWh(v) ? `(${nu(v)})` : nu(v);
const sn = h => `<span class="nw eqn sn">${h}</span>`, defF = (F, n) => `${sn(`${PX(n || "P")} =`)} ${facH(F)}`, yF = F => `${sn(`${Y_} =`)} ${facH(F)}`, listZ = a => listAnd(a.map(nu)), sortN = a => a.slice().sort((p, q) => p - q), uniqN = a => sortN(a).filter((v, i, L) => !i || !near0(v, L[i - 1]));
/* −4 + 6 − 5: what P(x) is worth, a term at a time */
const putH = (c, x, n) => EQ0(`${PX(n || "P", nu(x))} = ${putParts(c, x, true)}`).replace(/ (?=[+−] )/g, " <wbr>"), worH = (c, x, n) => EQ0(terms(c).length > 1 ? `${wortH(c, x)} = ${nu(valP(c, x))}` : `${nu(valP(c, x))}`), subH = (c, x, n) => `${putH(c, x, n)} ${EQ0(`= ${worH(c, x, n)}`)}`;
const plusR = r => r ? ` ${r < 0 ? MINUS : "+"} ${nu(Math.abs(r))}` : "", brQ = c => `(${stay(polH(c))})`;
/* D(x) Q(x) + R */
const dqr = (D, Q, r) => `${sn(brH(D))}<wbr>${sn(brQ(Q))}${r ? ` ${sn(plusR(r).trim().replace(" ", "&nbsp;"))}` : ""}`;
/* the terms of a polynomial in another order */
const jumH = (c, ord) => polH(c, { ord });
const ZL = a => a === 0 ? X_ : sideH(facC([a, 1]));                                                     // the factor for a zero: 3 → x − 3
const minusL = v => v < 0 ? `(${nu(v)})` : nu(v);
const randP = (d, lo, hi, o) => { o = o || {}; let c; do c = [...Array(d)].map(() => rnd(lo, hi)).concat([o.lead == null ? pick([1, 2, 3]) : o.lead]); while(o.full && c.some(v => !v) || c.slice(0, -1).filter(Boolean).length < 1); return c; };
const nzr = (lo, hi, no) => { let v; do v = rnd(lo, hi); while(!v || (no || []).includes(v)); return v; };
/* every fraction p/q (q up to 4) that makes a polynomial 0: is there still something to factorise? */
function ratZ(c){ const L = []; if(!cfAt(c, 0)) L.push(0); for(let q = 1; q <= 4; q++) for(let p = -60; p <= 60; p++){ if(p && Math.abs(valP(c, p / q)) < 1e-6 && !L.some(v => near0(v, p / q))) L.push(p / q); } return L; }
const ratS = v => { for(let q = 1; q <= 6; q++) if(isWh(v * q)) return [Math.round(v * q), q]; return [v, 1]; };

/* ---------- graphs on a grid ----------
   a layer: { f, c, sw, dash, go:false no arrows } a graph · { dots:[[x, y]], c, names } · { raw:g => svg } */
const FCOL = { p:"#0f766e", q:"#6d28d9", ok:"#15803d", bad:"#dc2626", up:"#1d4ed8", dn:"#c2410c", pink:"#db2777" };
const f1q = v => v.toFixed(1), f1z = f1q;
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
/* the runs of a graph that are inside the window, in pixels */
function runsG(X, Y, win, f, n){
  const [x0, x1, y0, y1] = win, R = [], inn = y => y >= y0 - 1e-9 && y <= y1 + 1e-9, edge = (a, b) => { for(let q = 0; q < 24; q++){ const m = (a + b) / 2; if(inn(f(m))) a = m; else b = m; } return a; }; let cur = null, px = null; n = n || 240;
  for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, ok = inn(f(x)); if(ok){ if(!cur){ cur = { P:[], s:true }; R.push(cur); if(px != null){ const e = edge(x, px); cur.P.push([X(e), Y(f(e))]); } } cur.P.push([X(x), Y(f(x))]); if(i === n) cur.e = true; } else if(cur){ const e = edge(px, x); cur.P.push([X(e), Y(f(e))]); cur.e = true; cur = null; } px = x; }
  return R.filter(r => r.P.length > 1);
}
const curveS = (X, Y, win, f, o) => { o = o || {}; const c = o.c || FCOL.p, sw = o.sw || 3; return runsG(X, Y, win, f).map(r => { const P = r.P, k = Math.min(4, P.length - 1); return `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.go === false ? "" : headQ(P[k], P[0], c, sw * 3.2) + headQ(P[P.length - 1 - k], P[P.length - 1], c, sw * 3.2)); }).join(""); };
const layS = (g, win, z) => z.f ? curveS(g.X, g.Y, win, z.f, z) : z.dots ? z.dots.map((p, i) => `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="${z.r || 5}" fill="${z.c || FCOL.p}" stroke="#fff" stroke-width="1.6"/>` + (z.names && z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "")).join("") : z.raw ? z.raw(g) : "";
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
/* a grid for a polynomial: whole numbers along, a step up the side that suits the heights */
function plP(cs, o){
  o = o || {}; const L = cs.map(c => Array.isArray(c) ? c : [c]), Z = L.flatMap(realZ), T = L.flatMap(turnsP), xs = Z.concat(T.map(t => t[0]), [0], o.xs || []), x0 = Math.floor(Math.min(...xs) - .6), x1 = Math.ceil(Math.max(...xs) + .6), ys = T.map(t => t[1]).concat(L.map(c => cfAt(c, 0)), [0], o.ys || []); let lo = Math.min(...ys), hi = Math.max(...ys); const h = Math.max(2, hi - lo); lo -= h * .22; hi += h * .22;
  if(o.bal){ const m = Math.max(hi, -lo) * .7; hi = Math.max(hi, m); lo = Math.min(lo, -m); }
  const st = [.5, 1, 2, 5, 10, 20, 50].find(s => (hi - lo) / s <= (o.rows || 11)) || 100, y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st, nx = x1 - x0, ny = Math.round((y1 - y0) / st);
  return { win:[x0, x1, y0, y1], xg:1, yg:st, sq:Math.min(38, (o.W || 330) / nx), sqy:Math.min(26, (o.H || 236) / ny), fs:12, cross:true };
}
const fnC = c => x => hornP(c, x);
/* a small one to choose from */
const miniG = (cs, o) => { o = o || {}; const L = cs.map(c => Array.isArray(c[0]) ? { c:c[0], col:c[1], dash:c[2] } : { c }), W = o.win || winP(L[0].c, { also:L.slice(1).map(z => z.c), r:.26, sym:!!o.sym }); return miniP({ win:W, L:L.map(z => ({ f:fnC(z.c), c:z.col || FCOL.p, dash:z.dash })), dots:o.dots || [] }); };
const GOPT = (svg, name) => ({ svg, name });

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* Yes or No, always in that order */
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
/* crosses, touches or bends, as pictures: always in that order */
const KOPT = [[1, "crosses"], [2, "touches"], [3, "bends"]].map(z => [String(z[0]), GOPT(kindI(z[0], "", 1), z[1])]);
const rowKind = (lab, m, D) => ({ lab, opts:KOPT, ans:String(m), whys:Object.fromEntries([1, 2, 3].filter(j => j !== m).map(j => [String(j), whyKind(D, m, j)])) });
const timesN = n => n === 1 ? "once" : n === 2 ? "twice" : `${wordN(n)} times`;
const whyKind = (D, m, j) => { const t = `${D} is there ${timesN(m)}`; return j === 1 && m === 3 ? `It does cross, but ${t}. So it flattens on the way through.` : m === 1 ? `${t}, so one factor changes sign. It crosses.` : m === 2 ? `${t}, so two factors change sign together. It touches and turns back.` : `${t}, so it bends as it crosses.`; };
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${typeof x === "number" ? nu(x) : x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${typeof y === "number" ? nu(y) : y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* the same for polynomials: compared by what they are worth */
const optsP = (L, n) => { const seen = [], out = []; L.filter(Boolean).forEach(z => { if(seen.some(c => sameP(c, z[0])) || out.length >= (n || 4)) return; seen.push(z[0]); out.push([z[2] || polH(z[0]), z[1]]); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* slips for a typed polynomial: never the right answer, never twice */
const slipP = (want, L) => { const seen = [want]; return L.filter(Boolean).filter(([c]) => { if(!c || seen.some(d => sameP(c, d))) return false; seen.push(c); return true; }); };
/* the tools' boards */
const ANQ = (mq, o) => Object.assign({ eng:"an", mq }, o), WLQ = (mq, o) => Object.assign({ eng:"wl", mq }, o), CBQ = (mq, o) => Object.assign({ eng:"cb", mq }, o);
