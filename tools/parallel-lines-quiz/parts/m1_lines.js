/* =====================================================================
   THE FIGURE: two lines and a line that crosses them (the transversal).
   q = { th, tilt, rot, gap, g, x, par, seq … }
     th    the size of the angle between “up the transversal” and “right”
     tilt  how far the second line is turned (0: they are parallel)
     rot   how far the whole figure is turned
     g, x  the angle that is known, and the one that isn’t: "pUR" … "qLR"
           (p, q: the crossing; U, L: above or below its line; R, L: side)
     par   the arrowheads are there: the lines are marked parallel
   THE TRACING is a disc of tracing paper with a copy of the known angle.
   It moves the way the teaching tool moves its angle: it slides along the
   transversal, or takes a half-turn about M, the middle of PQ; it can also
   take a half-turn on the spot. Where the lines are parallel it fits.
   ===================================================================== */
const APC = { ink:"#0f172a", tr:"#475569", soft:"#94a3b8", blue:"#2563eb", blueD:"#1e40af", blueF:"rgba(59,130,246,.30)", or:"#ea580c", orD:"#c2410c", orF:"rgba(249,115,22,.13)", gr:"#15803d", grF:"rgba(34,197,94,.26)", pu:"#7c3aed", puD:"#6d28d9", puF:"rgba(124,58,237,.18)", red:"#dc2626", redF:"rgba(239,68,68,.20)", am:"#b45309", amF:"rgba(245,158,11,.55)", pap:"rgba(186,214,254,.42)", papL:"#60a5fa" };
const D2R = Math.PI / 180, f2 = v => (Math.round(v * 100) / 100).toString(), easeM = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, lpM = (a, b, t) => a + (b - a) * t;
const SECT = ["UR", "UL", "LL", "LR"], OPQ = { UR:"LL", LL:"UR", UL:"LR", LR:"UL" }, ADJ = { UR:["UL", "LR"], UL:["UR", "LL"], LL:["UL", "LR"], LR:["LL", "UR"] }, K8 = ["p", "q"].flatMap(v => SECT.map(s => v + s)), oV = v => v === "p" ? "q" : "p", oppK = k => k[0] + OPQ[k.slice(1)], corrK = k => oV(k[0]) + k.slice(1), mvK = (k, v, rot) => v + (rot ? OPQ[k.slice(1)] : k.slice(1));
const lnA = (q, k) => k[0] === "p" ? 0 : q.tilt || 0;
const sizeK = (q, k) => { const h = lnA(q, k), s = k.slice(1); return s === "UR" || s === "LL" ? q.th - h : 180 - q.th + h; };
/* where a corner starts, turning to the left, and how wide it is */
const secK = (q, k) => { const h = lnA(q, k), s = k.slice(1); return [{ UR:h, UL:q.th, LL:h + 180, LR:q.th + 180 }[s], sizeK(q, k)]; };
/* what two angles at different crossings are to each other: corr, alt, coint; out: outside the lines, on opposite sides (equal); mix: the other pairs (180°) */
const inS = k => k[0] === "p" ? k[1] === "L" : k[1] === "U";
function pairK(a, b){ if(a[0] === b[0]) return b === a ? "same" : b === oppK(a) ? "vert" : "line"; const s = a.slice(1), t = b.slice(1); if(s === t) return "corr"; if(OPQ[s] === t) return inS(a) && inS(b) ? "alt" : "out"; return inS(a) && inS(b) ? "coint" : "mix"; }
const eqPair = k => k === "corr" || k === "alt" || k === "out" || k === "vert" || k === "same";
const DGR = v => `${v}°`;
/* the points, in pixels: the figure fills W × H */
function apGeo(q, W, H, o){
  o = o || {}; const t = q.th * D2R, gp = q.gap || .94, d = 2 * gp / Math.sin(t), L = q.fix ? 3.55 : q.len || 2.75, ext = q.ext || .98, ph = (q.rot || 0) * D2R, c = Math.cos(ph), s = Math.sin(ph), u = [Math.cos(t), Math.sin(t)], z = (q.tilt || 0) * D2R, tu = [Math.cos(z), Math.sin(z)];
  const P = [d / 2 * u[0], d / 2 * u[1]], Qp = [-P[0], -P[1]], R = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c], on = x => { const k = (x - Qp[0]) / tu[0]; return [x, Qp[1] + k * tu[1]]; };
  const Lp = q.short === "p" ? L * .62 : L, Lq = q.short === "q" ? L * .62 : L, raw = { A:[-Lp, P[1]], B:[Lp, P[1]], C:on(-Lq), D:on(Lq), E:[P[0] + ext * u[0], P[1] + ext * u[1]], F:[Qp[0] - ext * u[0], Qp[1] - ext * u[1]], P, Q:Qp, M:[0, 0] }, pts = {}; Object.keys(raw).forEach(k => { pts[k] = R(raw[k]); });
  const V = q.fix ? [[-3.6, 1.98], [3.6, 1.98], [3.6, -1.98], [-3.6, -1.98]].map(R) : ["A", "B", "C", "D", "E", "F"].map(k => pts[k]), x0 = Math.min(...V.map(p => p[0])), x1 = Math.max(...V.map(p => p[0])), y0 = Math.min(...V.map(p => p[1])), y1 = Math.max(...V.map(p => p[1])), pad = o.pad == null ? 12 : o.pad, S = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0), o.mx || 1e9), g = { S, W, H };
  Object.keys(pts).forEach(k => { g[k] = [W / 2 + (pts[k][0] - (x0 + x1) / 2) * S, H / 2 - (pts[k][1] - (y0 + y1) / 2) * S]; });
  g.r = o.r || clamp(S * .5, 17, 46); g.fs = o.fs || clamp(S * .34, 15, 25); g.rt = Math.min(S * .88, S * d * .47); g.rot = q.rot || 0; return g;
}
const dirA = a => [Math.cos(a * D2R), -Math.sin(a * D2R)], atA = (V, a, r) => { const e = dirA(a); return [V[0] + e[0] * r, V[1] + e[1] * r]; };
/* a sector: its corner, where it starts (turning to the left), how wide */
const sector = (V, a, z, r) => { const p = atA(V, a, r), e = atA(V, a + z, r); return `M${f2(V[0])} ${f2(V[1])}L${f2(p[0])} ${f2(p[1])}A${f2(r)} ${f2(r)} 0 ${z > 180 ? 1 : 0} 0 ${f2(e[0])} ${f2(e[1])}Z`; };
/* where its label goes: outside the arc, and clear of both arms */
function labAt(V, a, z, r, w, h){
  for(let R = r + h * .56; R < r + h * 5; R += 1.5){ const m = atA(V, a + z / 2, R), ok = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]].every(([i, j]) => { const x = m[0] + i * w / 2 - V[0], y = m[1] + j * h / 2 - V[1], n = Math.hypot(x, y), b = Math.atan2(-y, x) / D2R, f = ((b - a) % 360 + 360) % 360; return f > 0 && f < z && n * Math.sin(Math.min(f, 90) * D2R) > 3.5 && n * Math.sin(Math.min(z - f, 90) * D2R) > 3.5 && n > r + 2; }); if(ok) return m; }
  return Object.assign(atA(V, a + z / 2, r + h * 1.3), { bad:true });
}
const labG = (m, t, fs, c, cls) => `<text x="${f2(m[0])}" y="${f2(m[1] + fs * .35)}" font-size="${f2(fs)}" text-anchor="middle" fill="${c}" class="halo${/^[a-z]$/.test(t) ? " lv" : ""}${cls ? " " + cls : ""}"${m.bad ? ' data-bad="1"' : ""}>${t}</text>`;
const LOOK = { blue:[APC.blueF, APC.blue, APC.blueD], x:[APC.orF, APC.or, APC.orD, "5 4"], ok:[APC.grF, APC.gr, APC.gr], pu:[APC.puF, APC.pu, APC.puD], bad:[APC.redF, APC.red, APC.red], dim:["rgba(148,163,184,.14)", APC.soft, APC.tr], tap:["rgba(148,163,184,.10)", APC.soft, APC.tr, "3 4"], cur:["rgba(245,158,11,.25)", "#f59e0b", APC.am], let:["rgba(255,255,255,0)", APC.soft, APC.ink] };
/* an angle at a corner: { k, t (its label), c (a look), op, r (bigger or smaller), only: "w" the wedge, "t" its label } */
function wedG(q, g, z){
  if(z.op != null && z.op < .01) return ""; const [a0, sz] = secK(q, z.k), V = g[z.k[0] === "p" ? "P" : "Q"], a = a0 + g.rot, r = g.r * (z.r || 1), [f, c, tc, ds] = LOOK[z.c || "blue"], fs = g.fs * (z.fs || 1);
  const h = (z.only === "t" ? "" : `<path d="${z.c === "let" ? sector(V, a, sz, r).replace(/^M[^L]*L/, "M").replace(/Z$/, "") : sector(V, a, sz, r)}" fill="${z.c === "let" ? "none" : f}" stroke="${c}" stroke-width="${z.w || 2.4}" stroke-linejoin="round"${ds ? ` stroke-dasharray="${ds}"` : ""}${z.id ? ` data-k="${z.k}"` : ""}/>`) + (z.t && z.only !== "w" ? labG(labAt(V, a, sz, r, chW(z.t, fs), fs * .92), z.t, fs, tc) : "");
  return z.op != null && z.op < .995 ? `<g opacity="${f2(z.op)}">${h}</g>` : h;
}
/* the tracing. at: its corner (a point), turn: degrees turned to the left from the known angle */
function traceG(q, g, at, turn, op, o){
  o = o || {}; const [a0, sz] = secK(q, q.g), a = a0 + g.rot + turn, R = g.rt, p = atA(at, a, R), e = atA(at, a + sz, R);
  return `<g${op < .995 ? ` opacity="${f2(op)}"` : ""} class="trc"><circle cx="${f2(at[0])}" cy="${f2(at[1])}" r="${f2(R)}" fill="${APC.pap}" stroke="${o.on ? "#f59e0b" : APC.papL}" stroke-width="${o.on ? 3.4 : 1.8}"/><path d="${sector(at, a, sz, g.r * 1.26)}" fill="rgba(37,99,235,.34)"/><path d="M${f2(p[0])} ${f2(p[1])}L${f2(at[0])} ${f2(at[1])}L${f2(e[0])} ${f2(e[1])}" fill="none" stroke="${APC.blueD}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${f2(at[0])}" cy="${f2(at[1])}" r="5" fill="${APC.blueD}" stroke="#fff" stroke-width="1.6"/></g>`;
}
/* the lines themselves. skin: a gate, two streets */
const SKC = { road:"#cbd5e1", mid:"#475569", post:"#a16207", rail:"#ca8a04", edge:"#451a03" };
function linesG(q, g){
  const ln = (a, b, w, c, x) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${x || ""}/>`; let h = "";
  if(q.skin === "road"){ [["E", "F"], ["A", "B"], ["C", "D"]].forEach(([a, b]) => { h += ln(g[a], g[b], 21, SKC.road); }); [["E", "F"], ["A", "B"], ["C", "D"]].forEach(([a, b]) => { h += ln(g[a], g[b], 2.4, SKC.mid); }); }
  else if(q.skin === "gate"){ const ends = z => z.map((p, i) => [p[0] + (i ? 1 : -1) * 0, p[1]]); const [A, B] = ends([g.A, g.B]), [C, D] = ends([g.C, g.D]), up = 18; [[A, C], [B, D]].forEach(([a, b]) => { h += ln([a[0], a[1] - up], [b[0], b[1] + up], 13, SKC.post); }); h += ln(A, B, 9, SKC.rail) + ln(C, D, 9, SKC.rail) + ln(g.P, g.Q, 7, SKC.rail) + ln(A, B, 2, SKC.edge) + ln(C, D, 2, SKC.edge) + ln(g.P, g.Q, 2, SKC.edge); }
  else h += ln(g.A, g.B, 3.4, APC.ink) + ln(g.C, g.D, 3.4, APC.ink) + ln(g.E, g.F, 3.4, APC.tr);
  const pk = q.pk != null ? q.pk : q.par === false ? 0 : 1; if(pk > .5 && Math.abs(q.tilt || 0) < .6 && q.skin !== "gate") [["A", "B", 0], ["C", "D", q.tilt || 0]].forEach(([a, b, z]) => { const m = [lpM(g[a][0], g[b][0], .075), lpM(g[a][1], g[b][1], .075)], an = z + g.rot, s = clamp(g.S * .15, 7, 11), k1 = atA(m, an + 145, s), k2 = atA(m, an - 145, s); h += `<path d="M${f2(k1[0])} ${f2(k1[1])}L${f2(m[0])} ${f2(m[1])}L${f2(k2[0])} ${f2(k2[1])}" fill="none" stroke="${APC.ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="parM"/>`; });
  return h;
}
/* M, the middle of PQ, with its name beside the transversal, on the side with no angle in the way */
const inL = k => !!k && inS(k) && k[2] === "L", inR = k => !!k && inS(k) && k[2] === "R", sideM = q => (inL(q.g) || inL(q.x)) && !(inR(q.g) || inR(q.x)) ? -90 : 90;
const midG = (q, g, op) => op < .01 ? "" : `<g opacity="${f2(op)}"><circle cx="${f2(g.M[0])}" cy="${f2(g.M[1])}" r="5.500" fill="${APC.pu}" stroke="#fff" stroke-width="2"/>${labG(atA(g.M, q.th + g.rot + sideM(q), g.fs * .95), "M", g.fs * 1.04, APC.puD, "ui")}</g>`;
/* the F, the Z or the C that the tool shows */
function shapeG(q, g, op){
  if(op < .01 || !q.x) return ""; const pr = pairK(q.g, q.x); if( !["corr", "alt", "coint"].includes(pr)) return ""; const L = g.S * 1.15, side = k => atA(g[k[0] === "p" ? "P" : "Q"], lnA(q, k) + g.rot + (k[2] === "R" ? 0 : 180), L), up = k => atA(g[k[0] === "p" ? "P" : "Q"], q.th + g.rot + (k[1] === "U" ? 0 : 180), L * .8), s = p => `${f2(p[0])} ${f2(p[1])}`, k1 = q.g[0] === "p" ? q.g : q.x, k2 = q.g[0] === "p" ? q.x : q.g;
  const d = pr === "corr" ? k1[1] === "U" ? `M${s(up(k1))}L${s(g.Q)}` : `M${s(g.P)}L${s(up(k2))}` : `M${s(g.P)}L${s(g.Q)}`;
  return `<path d="${d}M${s(g.P)}L${s(side(k1))}M${s(g.Q)}L${s(side(k2))}" fill="none" stroke="rgba(124,58,237,.34)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity="${f2(op)}"/>`;
}
/* half a turn, dotted: two angles side by side make a straight line. V, the ray it starts from, its radius */
const halfG = (V, a, r, op) => { if(op < .01) return ""; const p = atA(V, a, r), e = atA(V, a + 180, r); return `<path d="M${f2(p[0])} ${f2(p[1])}A${f2(r)} ${f2(r)} 0 0 0 ${f2(e[0])} ${f2(e[1])}" fill="none" stroke="${APC.gr}" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" opacity="${f2(op)}"/>`; };
/* two corners that share an arm: where the straight line starts */
const lineRay = (q, k1, k2) => { const [a, s] = secK(q, k1), [b] = secK(q, k2); return ((a + s - b) % 360 + 360) % 360 < 1e-6 ? a : b; };

/* ---------- what is on the picture, from 0 to 1 ----------
   tr the tracing · tx slid along · sp turned on the spot · hf the half-turn about M · sh the F, Z or C
   ln side by side · an the answer · al all eight · pk the arrowheads (null: as in q.par) · mis the part that sticks out · m the middle, M
   th, gap, tilt: the figure itself (null: as it is in q) */
const P0A = { tr:0, tx:0, sp:0, hf:0, sh:0, ln:0, an:0, al:0, mis:0, m:0 };
function apG(q0, p, W, H, o){
  o = o || {}; p = Object.assign({}, P0A, p); const q = Object.assign({}, q0); ["th", "gap", "tilt", "pk"].forEach(k => { if(p[k] != null) q[k] = p[k]; });
  const g = apGeo(q, W, H, o), gV = g[q.g && q.g[0] === "q" ? "Q" : "P"], xV = g[q.g && q.g[0] === "q" ? "P" : "Q"], num = k => DGR(Math.round(sizeK(q, k))); let h = shapeG(q, g, p.sh) + linesG(q, g);
  if(p.al > .01) K8.forEach(k => { if(k !== q.g) h += wedG(q, g, { k, t:num(k), c:eqPair(pairK(q.g, k)) ? "blue" : "pu", op:p.al, fs:.84 }); });
  (q.W || []).forEach(z => { h += wedG(q, g, Object.assign({}, z, z.live ? { t:num(z.k) } : null, p.al > 0 ? { op:1 - p.al } : null)); });
  const top = []; if(q.g && !q.noG) top.push({ k:q.g, t:q.gT || num(q.g), c:"blue" });
  if(q.x && p.al < .5){ const xt = q.xN ? num(q.x) : q.xT || "x"; top.push({ k:q.x, t:p.an > .5 ? num(q.x) : xt, c:p.an > .5 ? "ok" : "x" }); }
  top.forEach(z => { h += wedG(q, g, Object.assign({ only:"w" }, z)); });
  if(p.tr > .01 && q.g){
    let at = [lpM(gV[0], xV[0], p.tx), lpM(gV[1], xV[1], p.tx)], tn = 180 * p.sp; if(p.hf > 0){ const v = [gV[0] - g.M[0], gV[1] - g.M[1]], b = -180 * p.hf * D2R, c = Math.cos(b), s = Math.sin(b); at = [g.M[0] + v[0] * c - v[1] * s, g.M[1] + v[0] * s + v[1] * c]; tn = 180 * p.hf; }
    h += traceG(q, g, at, tn, p.tr, o);
    if(p.mis > .01){ const dl = (q.tilt || 0) * (q.g[0] === "p" ? 1 : -1), arm = lnA(q, q.g) + g.rot + (q.g[2] === "R" ? 0 : 180) + tn; h += `<path d="${dl > 0 ? sector(at, arm, dl, g.rt * 1.34) : sector(at, arm + dl, -dl, g.rt * 1.34)}" fill="${APC.amF}" stroke="${APC.am}" stroke-width="1.4" opacity="${f2(p.mis)}"/>`; }
  }
  if(o.trace) h += traceG(q, g, o.trace.at || gV, o.trace.turn || 0, o.trace.op || 1, o.trace);
  if(p.ln > .01){ const c = mvK(q.g, q.x[0], p.hf > .5 || p.sp > .5); h += halfG(xV, lineRay(q, c, q.x) + g.rot, g.rt * 1.1, p.ln); }
  top.forEach(z => { h += wedG(q, g, Object.assign({ only:"t" }, z)); });      /* a size can be read through the paper */
  h += midG(q, g, Math.max(p.m, q.M ? 1 : 0));
  return h;
}
/* a picture for a card */
const LINE_W = q => `Two lines${q.par === false ? "" : " marked parallel"}, crossed by a third line`;
function apP(q, p, o){ o = Object.assign({ W:440, H:270 }, o || {}); return svgQ(o.W, o.H, apG(q, p || {}, o.W, o.H, o), "apP " + (o.cls || ""), o.aria || (q.g ? `${LINE_W(q)}. The blue angle is ${q.gT || DGR(Math.round(sizeK(q, q.g)))}.` : LINE_W(q)), ` style="--gw:${Math.round(o.W * (o.up || 1))}px"`); }
/* the same, closer: for a card with a lot under it */
const apC = (q, p, o) => apP(Object.assign({}, q, { len:Math.min(q.len || 2.2, 2.2) }), p, Object.assign({ W:330, H:212, fs:21, pad:9 }, o || {}));

/* ---------- the model ---------- */
const PRN = { corr:"corresponding", alt:"alternate", coint:"co-interior", vert:"vertically opposite" };
const RSN = { corr:"Corresponding angles on parallel lines are equal.", alt:"Alternate angles on parallel lines are equal.", coint:"Co-interior angles on parallel lines add to 180°.", vert:"Vertically opposite angles are equal.", line:"Angles on a straight line add to 180°." };
const WHE = { corr:["The same place at each crossing", "Both angles are in the same corner of their crossing. They are corresponding angles."], alt:["Between the lines, on opposite sides", "Both angles are between the two lines, on opposite sides of the transversal (the line that crosses them). They are alternate angles."], coint:["Between the lines, on the same side", "Both angles are between the two lines, on the same side of the transversal (the line that crosses them). They are co-interior angles."] };
const sgn = v => v > 0 ? "smaller" : "bigger", XB = `<i class="lv xB">x</i>`;
ENG.ap = mkEng({
  derive:q => ({ q, v:q.g ? sizeK(q, q.g) : 0, x:q.x ? sizeK(q, q.x) : 0, pr:q.g && q.x ? pairK(q.g, q.x) : "" }),
  steps(R, q){
    const v = Math.round(R.v), x = Math.round(R.x), pr = R.pr, par = !q.tilt, sum = !eqPair(pr), off = Math.abs(q.tilt || 0), D = {
      fig:() => ({ t:par && q.par !== false ? "Parallel lines" : par ? "Two lines, and one that crosses them" : "Are they parallel?", tip:`The blue angle is ${v}°.${q.par === false ? " Nothing on the picture says that the lines are parallel." : " The arrowheads say that the lines are parallel."}`, sc:{} }),
      shape:() => WHE[pr] ? { t:WHE[pr][0], tip:WHE[pr][1], dur:900, sc:{ sh:1 } } : null,
      trace:() => ({ t:"Trace it", dur:700, tip:"Put tracing paper on the blue angle, and copy it.", sc:{ tr:1 } }),
      slide:() => ({ t:"Slide it", dur:1500, tip:par ? "Slide the tracing along the transversal to the other crossing. The lines are parallel, so its arms lie along the lines again." : "Slide the tracing along the transversal to the other crossing. One arm doesn’t lie along the line.", sc:{ tr:1, tx:1 } }),
      spot:() => ({ t:"Turn it on the spot", dur:1500, tip:"A half-turn about its corner takes each arm to the other side. It lands on the angle that is vertically opposite.", sc:{ tr:1, tx:1, sp:1 } }),
      spotP:() => ({ t:"Turn it on the spot", dur:1500, tip:"A half-turn about its corner takes each arm to the other side. It lands on the angle that is vertically opposite.", sc:{ tr:1, sp:1 } }),
      mid:() => ({ t:"Find the middle, M", dur:600, tip:"M is halfway between the two crossings.", sc:{ tr:1, m:1 } }),
      half:() => ({ t:"A half-turn about M", dur:1900, tip:par ? "A half-turn about M takes each crossing to the other one, and each line to the other line. The tracing fits." : "The tracing lands on the other crossing, but one arm doesn’t lie along the line.", sc:{ tr:1, m:1, hf:1 } }),
      line:() => ({ t:"Side by side", dur:800, tip:`The tracing and ${XB} make a straight line, so together they are 180°.`, sc:{ tr:1, tx:1, ln:1 } }),
      ans:() => ({ t:sum ? "So they add to 180°" : "So they are equal", dur:600, tip:sum ? `${XB} = 180° − ${v}° = ${x}°. ${RSN[pr] || ""}` : `${XB} = ${x}°. ${RSN[pr] || "The tracing fits exactly, so they are the same size."}`, sc:sum ? { tr:.55, tx:1, ln:1, an:1 } : (q.seq.includes("half") ? { tr:.45, m:1, hf:1, an:1 } : q.seq.includes("spot") ? { tr:.45, tx:1, sp:1, an:1 } : q.seq.includes("spotP") ? { tr:.45, sp:1, an:1 } : { tr:.45, tx:1, an:1 }) }),
      mis:() => ({ t:sum ? "Not quite a straight line" : "It doesn’t fit", dur:800, tip:sum ? `${v + x < 180 ? `There is a gap of ${off}°` : `They overlap by ${off}°`}, because ${v}° + ${x}° = ${v + x}°. The two lines aren’t parallel.` : `The tracing is ${off}° ${x < v ? "too big" : "too small"} for ${XB}. The two lines aren’t parallel.`, sc:q.seq.includes("half") ? { tr:1, m:1, hf:1, mis:1 } : { tr:1, tx:1, mis:1 } }),
      eight:() => ({ t:par && !q.tilt2 ? "Only two sizes" : "Four sizes", dur:900, tip:par && !q.tilt2 ? `Four angles are ${v}° and four are ${180 - v}°. Any two of different sizes add to 180°.` : (w => `At one crossing they are ${v}° and ${180 - v}°. At the other they are ${w}° and ${180 - w}°.`)(Math.round(sizeK(q.tilt2 ? Object.assign({}, q, { tilt:q.tilt2 }) : q, corrK(q.g)))), sc:{ al:1 } }),
      turn:() => ({ t:"Turn the transversal", dur:1700, tip:q.turnW || "", sc:{ th:q.th2 } }),
      far:() => ({ t:"Move the line away", dur:1700, tip:"The lines are still parallel, and the transversal hasn’t turned. The slide is longer, and the tracing still fits.", sc:{ gap:q.gap2 } }),
      lean:() => ({ t:"Turn the lower line", dur:1500, tip:q.leanW || "Only the angles at that crossing change.", sc:{ tilt:q.tilt2, pk:q.tilt2 === 0 ? 1 : 0 } })
    };
    let last = {}; return q.seq.map(k => { const z = D[k](); if(!z) return null; z.id = k; if(q.keep) z.sc = Object.assign({}, last, z.sc); last = z.sc; if(q.say && q.say[k]) z.tip = q.say[k]; if(q.sayT && q.sayT[k]) z.t = q.sayT[k]; return z; }).filter(Boolean);
  },
  draw(R, cur, prev, pr, G){
    const q = R.q, base = { th:q.th, gap:q.gap || .94, tilt:q.tilt || 0, pk:q.par === false ? 0 : 1 }, B = Object.assign({}, P0A, base, cur.sc); let p = B;
    if(pr < 1 && prev){ const A = Object.assign({}, P0A, base, prev.sc), e = easeM(clamp(pr, 0, 1)); p = {}; if(!A.tr && B.tr) ["tx", "sp", "hf"].forEach(k => { A[k] = B[k]; }); if(A.tr && !B.tr) ["tx", "sp", "hf"].forEach(k => { B[k] = A[k]; }); Object.keys(B).forEach(k => { p[k] = lpM(A[k], B[k], e); }); }
    return apG(q, p, G.W, G.H, { pad:16, mx:104 });
  }
});
