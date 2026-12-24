/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: the tools' own writing (f(3), y = f(x − 2),
   domains), graphs and regions on a grid, small ones to choose from, and
   the lines of a form.
   ===================================================================== */
const TQ0 = IO || MG || WD;
const { nv, nb, EQ0, exH, RU, ruH, ruSub, fv, ivH, IV, ALL, NOT, SETV, ivKey, inIv, FP, YP, runsOf, itx } = TQ0, fxH = TQ0.fx;
const F_ = LV("f"), GL = LV("g"), INFQ = Infinity;
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, FX = v => fxH("f", typeof v === "number" ? nv(v) : v);
const PTH = p => `<span class="nw">(${nv(p[0])}, ${nv(p[1])})</span>`, ptsH = P => P.map(PTH).join(", "), YF = h => EQ0(`${Y_} = ${h}`), fofx = FX(X_);
const near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const isWh = v => Math.abs(v - Math.round(v)) < 1e-9, rngI = (a, b, s) => { const o = []; for(let v = a; v <= b + 1e-9; v += s || 1) o.push(r6(v)); return o; };
/* a rule from the grapher's reader as { s, f, h } */
const R_ = s => { const r = RU(s); return { s, f:r.f, h:exH(r.a), a:r.a }; }, ruleY = s => EQ0(`${Y_} = ${R_(s).h}`), ruleF = (s, n) => EQ0(`${fxH(n || "f", X_)} = ${R_(s).h}`);
/* f(−2) = 3 × (−2) − 2 = −8 */
const subR = (s, v, n) => EQ0(`${fxH(n || "f", nv(v))} = ${exH(RU(s).a, { v })}`), subV = (s, v, n) => EQ0(`${fxH(n || "f", nv(v))} = ${exH(RU(s).a, { v })} = ${nv(RU(s).f(v))}`);
/* a graph made of straight pieces: its pieces, its function */
const zigFn = z => x => { if(x < z[0][0] - 1e-9 || x > z[z.length - 1][0] + 1e-9) return NaN; for(let i = 1; i < z.length; i++) if(x <= z[i][0] + 1e-9){ const [a, b] = [z[i - 1], z[i]]; return r6(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return z[z.length - 1][1]; };
const zigPc = (z, ea, eb) => { const f = zigFn(z), a = z[0][0], b = z[z.length - 1][0]; return [{ p:x => [x, f(clamp(x, a, b))], fx:x => f(clamp(x, a, b)), a, b, ea:ea === undefined ? "c" : ea, eb:eb === undefined ? "c" : eb, at:z.map(p => p[0]) }]; };
/* the whole graph of a rule, in the pieces it is drawn in */
const wholeQ = s => s === "6/x" || s === "4/x" || s === "12/x" ? [FP(s, -60, -1e-6), FP(s, 1e-6, 60)] : s === "√x" ? [FP(s, 0, 60, "c", null)] : [FP(s, -60, 60)];

/* ---------- on a grid ----------
   a layer: { pcs, c, sw, dash, go:false no arrows, ends:false } a graph · { reg:[inequalities], c, a } a region · { edge:inequality, c, dash } · { dots:[[x, y]], c, open:[true …], names } · { raw:g => svg } */
const FCOL = { f:"#0f766e", g:"#6d28d9", reg:"#22c55e", ok:"#15803d", bad:"#dc2626", in:"#1d4ed8", out:"#c2410c", pink:"#db2777" };
const f1q = v => v.toFixed(1);
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
const endQ = (x, y, m, c, r) => `<circle cx="${f1q(x)}" cy="${f1q(y)}" r="${r || 5}" fill="${m === "c" ? c : "#fff"}" stroke="${c}" stroke-width="2.4"/>`;
function pcsS(g, win, pcs, o){
  o = o || {}; const F = { x0:win[0], x1:win[1], y0:win[2], y1:win[3] }, c = o.c || FCOL.f, sw = o.sw || 3; let h = "", e = "";
  pcs.forEach(pc => { runsOf(F, pc).forEach(r => { const P = r.P.map(p => [g.X(p[0]), g.Y(p[1])]); h += `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
    if(o.go !== false && !pc.ring && P.length > 2){ if(!r.s) h += headQ(P[Math.min(2, P.length - 1)], P[0], c, sw * 3.2); if(!r.e) h += headQ(P[P.length - 3], P[P.length - 1], c, sw * 3.2); } });
    if(o.ends !== false) [[pc.a, pc.ea], [pc.b, pc.eb]].forEach(([t, m]) => { if(!m) return; const p = pc.p(t); if(p[0] >= win[0] - 1e-9 && p[0] <= win[1] + 1e-9 && p[1] >= win[2] - 1e-9 && p[1] <= win[3] + 1e-9) e += endQ(g.X(p[0]), g.Y(p[1]), m, c, o.er); }); });
  return h + e;
}
/* the part of the window where ax + by s c is true, as a polygon in graph units */
function cutQ(P, q){ const big = q.s === ">" || q.s === "≥", v = p => (big ? 1 : -1) * (q.a * p[0] + q.b * p[1] - q.c), out = []; P.forEach((p, i) => { const r = P[(i + 1) % P.length], s = v(p), t = v(r); if(s >= -1e-9) out.push(p); if(s > 1e-9 && t < -1e-9 || s < -1e-9 && t > 1e-9){ const z = s / (s - t); out.push([p[0] + (r[0] - p[0]) * z, p[1] + (r[1] - p[1]) * z]); } }); return out; }
const regQ = (win, Q) => Q.reduce((P, q) => P.length ? cutQ(P, q) : P, [[win[0], win[2]], [win[1], win[2]], [win[1], win[3]], [win[0], win[3]]]);
const edgeOf = q => q.b === 0 ? { k:{ v:q.c / q.a } } : { m:{ v:-q.a / q.b }, c:{ v:q.c / q.b } }, openS = s => s === "<" || s === ">";
const layS = (g, win, z) => {
  if(z.pcs) return pcsS(g, win, z.pcs, z);
  if(z.reg){ const P = regQ(win, z.reg); return P.length > 2 ? `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}Z" fill="${z.c || FCOL.reg}" fill-opacity="${z.a || .22}"/>` : ""; }
  if(z.edge){ const P = clipLine(edgeOf(z.edge), win); return P ? `<path d="M${f1q(g.X(P[0][0]))} ${f1q(g.Y(P[0][1]))}L${f1q(g.X(P[1][0]))} ${f1q(g.Y(P[1][1]))}" stroke="${z.c || FCOL.f}" stroke-width="${z.sw || 3}" fill="none"${(z.dash == null ? openS(z.edge.s) : z.dash) ? ` stroke-dasharray="${z.sw && z.sw > 3 ? "9 7" : "8 6"}"` : ""}/>` : ""; }
  if(z.dots) return z.dots.map((p, i) => endQ(g.X(p[0]), g.Y(p[1]), z.open && z.open[i] ? "o" : "c", z.c || FCOL.f, z.r || 5)).join("") + (z.names ? z.dots.map((p, i) => z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "").join("") : "");
  return z.raw ? z.raw(g) : "";
};
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
/* where a point's name goes: away from the lines on each side of it */
const nameOff = (Z, i) => { const p = Z[i], y = p[1], a = Z[i - 1], b = Z[i + 1], up = (!a || a[1] <= y) && (!b || b[1] <= y), dn = (!a || a[1] >= y) && (!b || b[1] >= y); const on = p[0] === 0, flat = y === 0; /* clear of the numbers on the two axes as well */ if(up) return a && b ? [on ? 12 : 0, on ? -8 : -12] : a ? [9, -6] : [-9, -6]; if(dn) return a && b ? [on ? 12 : 0, flat ? 32 : 22] : a ? flat ? [11, -6] : [9, 18] : flat ? [-11, -6] : [-9, 18]; return (b ? b[1] : y) > (a ? a[1] : y) ? [-9, -7] : [9, -7]; };
/* a letter or a rule beside a graph, in the maths font: y = f(x) */
/* (the white edge of one letter would cover the end of the one before it, the f of f(x): so all the edges first, then all the letters) */
const twice = (o, t, c) => `<text ${o} class="halo" fill="${c}" aria-hidden="true">${t}</text><text ${o} fill="${c}">${t}</text>`;
const lbQ = (x, y, t, c, a) => ({ raw:g => twice(`x="${f1q(g.X(x))}" y="${f1q(g.Y(y))}" font-size="${g.f + 3.5}" text-anchor="${a || "start"}"`, t, c) });
const TI = t => `<tspan font-style="italic">${t}</tspan>`, fxT = (n, x) => `${TI(n || "f")}(${x || TI("x")})`;
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
/* a grid that suits the window: squares, unless the numbers are big */
const PLQ = (win, o) => { const w = win[1] - win[0], h = win[3] - win[2]; return Object.assign({ win, sq:Math.min(34, 330 / w, 330 / h), fs:12 }, o || {}); };
const winF = (P, o) => { o = o || {}; const m = o.pad == null ? 1 : o.pad, X = P.map(p => p[0]).concat(0), Y = P.map(p => p[1]).concat(0), w = [Math.floor(Math.min(...X) - m), Math.ceil(Math.max(...X) + m), Math.floor(Math.min(...Y) - m), Math.ceil(Math.max(...Y) + m)], [mw, mh] = o.min || [8, 8]; while(w[1] - w[0] < mw) (w[1] - w[0]) % 2 ? w[0]-- : w[1]++; while(w[3] - w[2] < mh) (w[3] - w[2]) % 2 ? w[2]-- : w[3]++; return w; };
/* a small one to choose from: axes, a faint grid, no numbers */
function miniF(win, layers, o){
  o = o || {}; const W = 156, H = o.H || 108, s = Math.min((W - 8) / (win[1] - win[0]), (H - 8) / (win[3] - win[2])), cx = (win[0] + win[1]) / 2, cy = (win[2] + win[3]) / 2, w = [cx - (W - 8) / 2 / s, cx + (W - 8) / 2 / s, cy - (H - 8) / 2 / s, cy + (H - 8) / 2 / s], g = { X:x => 4 + (x - w[0]) * s, Y:y => H - 4 - (y - w[2]) * s, f:11 }; let d = "";
  if(o.grid !== false){ for(let x = Math.ceil(w[0]); x <= w[1]; x++) d += `M${f1q(g.X(x))} 4V${H - 4}`; for(let y = Math.ceil(w[2]); y <= w[3]; y++) d += `M4 ${f1q(g.Y(y))}H${W - 4}`; }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${d ? `<path d="${d}" stroke="#e2e8f0" stroke-width="1" fill="none"/>` : ""}${layers.filter(z => z.reg).map(z => layS(g, w, Object.assign({ a:.34 }, z))).join("")}<path d="M4 ${f1q(clamp(g.Y(0), 4, H - 4))}H${W - 4}M${f1q(clamp(g.X(0), 4, W - 4))} ${H - 4}V4" stroke="#94a3b8" stroke-width="1.6" fill="none"/>${layers.filter(z => !z.reg).map(z => layS(g, w, Object.assign({ er:3.6, r:3.8, go:false }, z))).join("")}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* Yes or No, always in that order */
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${typeof x === "number" ? nv(x) : x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${typeof y === "number" ? nv(y) : y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const optsD = (L, n) => { const seen = new Set(), out = []; L.forEach(z => { const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* the tools' boards */
const IOQ = (mq, o) => Object.assign({ eng:"io", mq }, o), MGQ = (mq, o) => Object.assign({ eng:"mg", mq }, o), WDQ = (mq, o) => Object.assign({ eng:"wd", mq }, o);
