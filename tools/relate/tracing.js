  /* ================= relate/tracing.js: two lines, a line that crosses them, and an angle on tracing paper =================
     After stage.js (rawS, hdlS, lerp, seg, clamp). First used by Slide It or Turn It? (31 Dec 2026).
     An angle is named by where it is: "pUR" … "qLR" (p the upper crossing, q the lower one; U, L above or below its line; R, L which side).
       szK(q, k) its size · secT(q, k) where it starts and how wide it is · coK(k) the matching one at the other crossing · opK(k) the one straight across · bsK(k) the one beside it, along the same line
       prK(a, b) what two of them are to each other: corr, alt, coint, vert, line, out (outside the lines, on opposite sides: equal), mix (180°)
     A picture is plain data, so one picture can glide into another:
       PLN({ th, … }) → th the angle from the lines up to the line that crosses them · tilt how far the second line is turned (0: parallel) · rot the whole picture turned · gap how far apart the lines are
         g the known angle, gt its label ("#": its size, live) · x the other one, xt its label, xc its look · W:[{ k, t, c }] more angles with a label
         tr the tracing is there · sl how far it has slid (0 to 1) · sp degrees turned on the spot · hf degrees turned about M · mm M is shown
         ln the two make a straight line · mis the part that misses · al all eight sizes · pk the arrowheads · zo step back until the lines meet · pad more room round the edge · cov other shapes of the picture that must fit in the same view
         fx a view that never moves (for Explore) · hd which parts have a handle: th, tl, tc
       plnS(sp, b, A, B, t, o) draws A on its way to B in the box b, and leaves G.pl = { g, q, ang(p, V), at } for the hands
     ================= */
  const TC = { ink:"#0f172a", tr:"#475569", soft:"#94a3b8", blue:"#2563eb", blueD:"#1e40af", blueF:"rgba(59,130,246,.30)", or:"#ea580c", orD:"#c2410c", orF:"rgba(249,115,22,.13)", gr:"#15803d", grF:"rgba(34,197,94,.26)", pu:"#7c3aed", puD:"#6d28d9", puF:"rgba(124,58,237,.18)", am:"#b45309", amF:"rgba(245,158,11,.6)", pap:"rgba(186,214,254,.42)", papL:"#60a5fa" };
  const RDG = Math.PI / 180, OPS = { UR:"LL", LL:"UR", UL:"LR", LR:"UL" }, FLP = { UR:"UL", UL:"UR", LL:"LR", LR:"LL" }, K8T = ["p", "q"].flatMap(v => ["UL", "UR", "LR", "LL"].map(s => v + s)), oV = v => v === "p" ? "q" : "p", coK = k => oV(k[0]) + k.slice(1), opK = k => k[0] + OPS[k.slice(1)], bsK = k => k[0] + FLP[k.slice(1)];
  const lnT = (q, k) => k[0] === "p" ? 0 : q.tilt || 0, szK = (q, k) => { const h = lnT(q, k), s = k.slice(1); return s === "UR" || s === "LL" ? q.th - h : 180 - q.th + h; };
  const secT = (q, k) => { const h = lnT(q, k), s = k.slice(1); return [{ UR:h, UL:q.th, LL:h + 180, LR:q.th + 180 }[s], szK(q, k)]; };
  const inT = k => k[0] === "p" ? k[1] === "L" : k[1] === "U";
  function prK(a, b){ if(a[0] === b[0]) return a === b ? "same" : b === opK(a) ? "vert" : "line"; const s = a.slice(1), t = b.slice(1); if(s === t) return "corr"; if(OPS[s] === t) return inT(a) && inT(b) ? "alt" : "out"; return inT(a) && inT(b) ? "coint" : "mix"; }
  const eqK = p => p !== "coint" && p !== "mix" && p !== "line";
  /* the transversal's angle that makes angle k (at p) come to v */
  const thFor = (k, v) => k.slice(1) === "UR" || k.slice(1) === "LL" ? v : 180 - v;
  /* how far to turn the second line so that angle k (at q) comes to v */
  const tiltFor = (th, k, v) => k.slice(1) === "UR" || k.slice(1) === "LL" ? th - v : v - 180 + th;
  const PLN = o => Object.assign({ m:"pl", th:62, tilt:0, rot:0, gap:1, pk:1, g:null, gt:"#", x:null, xt:"x", xc:"x", W:[], tr:0, sl:0, sp:0, hf:0, mm:0, ln:0, mis:0, al:0, zo:0, pad:0, cov:[], fx:0, hd:[] }, o || {});
  /* the points, one unit to a gap; M is (0, 0) */
  function rawT(q, zo){
    const t = q.th * RDG, gp = q.gap || 1, d = 2 * gp / Math.sin(t), z = (q.tilt || 0) * RDG, u = [Math.cos(t), Math.sin(t)], tu = [Math.cos(z), Math.sin(z)], P = [d / 2 * u[0], d / 2 * u[1]], Q = [-P[0], -P[1]], ex = .98;
    let l = -2.75, r = 2.75, I = null; if(zo > 0 && Math.abs(q.tilt) > .5){ const x = Q[0] + (P[1] - Q[1]) * tu[0] / tu[1]; I = [x, P[1]]; const e = Math.sign(x) * (Math.abs(x) * 1.12); if(x < 0) l = lerp(l, Math.min(l, e), zo); else r = lerp(r, Math.max(r, e), zo); }
    const on = x => { let k = (x - Q[0]) / tu[0], y = Q[1] + k * tu[1]; if(q.fx && Math.abs(y) > 1.98){ y = 1.98 * Math.sign(y); k = (y - Q[1]) / tu[1]; x = Q[0] + k * tu[0]; } return [x, y]; };      // in Explore a line stops at the edge of the view
    return { A:[l, P[1]], B:[r, P[1]], C:on(l), D:on(r), E:[P[0] + ex * u[0], P[1] + ex * u[1]], F:[Q[0] - ex * u[0], Q[1] - ex * u[1]], P, Q, M:[0, 0], I:I || [0, 0] };
  }
  const turnT = (p, a) => { const c = Math.cos(a * RDG), s = Math.sin(a * RDG); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* the view: how big, and what is in the middle */
  function viewT(q, b){
    let V = [];
    if(q.fx) V = [[-3.5, 2.02], [3.5, 2.02], [3.5, -2.02], [-3.5, -2.02]];
    else [{}].concat(q.cov || []).forEach(c => { const z = Object.assign({}, q, c), R = rawT(z, z.zo); ["A", "B", "C", "D", "E", "F"].forEach(k => V.push(turnT(R[k], z.rot || 0))); if(!z.zo){ const e = q.pad ? 1.1 : .88; [R.P, R.Q].forEach(p0 => { const c = turnT(p0, z.rot || 0); V.push([c[0], c[1] + e], [c[0], c[1] - e]); }); } });      // and room for the tracing
    const X = V.map(p => p[0]), Y = V.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), pd = G.u * (q.pad || .5);
    return { S:Math.min((b.w - 2 * pd) / (x1 - x0), (b.h - 2 * pd) / (y1 - y0), 170), cx:(x0 + x1) / 2, cy:(y0 + y1) / 2 };
  }
  const dirT = a => [Math.cos(a * RDG), -Math.sin(a * RDG)], ptT = (V, a, r) => { const e = dirT(a); return [V[0] + e[0] * r, V[1] + e[1] * r]; }, g2 = v => (Math.round(v * 100) / 100).toString();
  const sctT = (V, a, z, r) => { const p = ptT(V, a, r), e = ptT(V, a + z, r); return `M${g2(V[0])} ${g2(V[1])}L${g2(p[0])} ${g2(p[1])}A${g2(r)} ${g2(r)} 0 ${z > 180 ? 1 : 0} 0 ${g2(e[0])} ${g2(e[1])}Z`; };
  /* a label goes just outside the arc, clear of both arms */
  function labT(V, a, z, r, w, h){
    for(let R = r + h * .56; R < r + h * 5; R += 1.5){ const m = ptT(V, a + z / 2, R), ok = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]].every(([i, j]) => { const x = m[0] + i * w / 2 - V[0], y = m[1] + j * h / 2 - V[1], n = Math.hypot(x, y), f = ((Math.atan2(-y, x) / RDG - a) % 360 + 360) % 360; return f > 0 && f < z && n * Math.sin(Math.min(f, 90) * RDG) > 3.5 && n * Math.sin(Math.min(z - f, 90) * RDG) > 3.5 && n > r + 2; }); if(ok) return m; }
    return ptT(V, a + z / 2, r + h * 1.3);
  }
  const LKT = { blue:[TC.blueF, TC.blue, TC.blueD], x:[TC.orF, TC.or, TC.orD, "5 4"], xs:[TC.orF, TC.or, TC.orD], ok:[TC.grF, TC.gr, TC.gr], pu:[TC.puF, TC.pu, TC.puD], let:["none", TC.soft, TC.ink] };
  const isLT = t => /^[a-z]$/.test(t), wT = (t, fs) => (isLT(t) ? .6 : String(t).length * .53) * fs;
  function plnS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, NM = ["th", "tilt", "rot", "gap", "pk", "tr", "sl", "sp", "hf", "mm", "ln", "mis", "al", "zo"]; let a1 = A;
    if(t < 1){ if(!A.tr && B.tr) a1 = Object.assign({}, A, { sl:o.keep ? A.sl : 0, sp:0, hf:0 }); }
    let b1 = B; if(t < 1 && A.tr && !B.tr) b1 = Object.assign({}, B, { sl:A.sl, sp:A.sp, hf:A.hf });
    const q = Object.assign({}, B); NM.forEach(k => { q[k] = lerp(a1[k] || 0, b1[k] || 0, t); }); q.gap = lerp(A.gap || 1, B.gap || 1, t);
    /* a tracing that comes and moves in the same step arrives first */
    if(t < 1 && !A.tr && B.tr){ const e = seg(t, .22, 1); q.tr = seg(t, 0, .2) * B.tr; ["sl", "sp", "hf"].forEach(k => { q[k] = lerp(a1[k] || 0, B[k] || 0, ease(e)); }); if(B.mis) q.mis = B.mis * seg(t, .86, 1); if(B.ln) q.ln = B.ln * seg(t, .86, 1); }
    else if(t < 1){ if(B.mis > (A.mis || 0)) q.mis = B.mis * seg(t, .8, 1); if(B.ln > (A.ln || 0)) q.ln = B.ln * seg(t, .7, 1); }
    /* back to where it started after two moves: it fades there, and is laid down again at the start */
    if(t < 1 && !o.keep && A.tr && B.tr && (A.sl || A.sp || A.hf) && !B.sl && !B.sp && !B.hf){ const z = t < .45 ? A : B; ["sl", "sp", "hf"].forEach(k => { q[k] = z[k] || 0; }); q.tr = t < .45 ? A.tr * (1 - t / .45) : B.tr * seg(t, .5, .95); }
    const vA = viewT(A, b), vB = viewT(B, b), lz = (x, y) => Math.exp(lerp(Math.log(x), Math.log(y), t)), F = { S:lz(vA.S, vB.S), cx:lerp(vA.cx, vB.cx, t), cy:lerp(vA.cy, vB.cy, t) };
    if(q.zo > 0 || A.zo || B.zo){ const v = viewT(q, b); F.S = v.S; F.cx = v.cx; F.cy = v.cy; }
    const R = rawT(q, q.zo), g = { S:F.S }, toS = p => [b.x + b.w / 2 + (p[0] - F.cx) * F.S, b.y + b.h / 2 - (p[1] - F.cy) * F.S]; Object.keys(R).forEach(k => { g[k] = toS(turnT(R[k], q.rot)); });
    const S0 = F.S, r = Math.min(clamp(S0 * .5, 17, 74), S0 * .8), fs = clamp(S0 * .34, 13.5, Math.max(15, G.u * 1.75)), rt = S0 * .86, rot = q.rot, vis = 1 - seg(q.zo, .15, .6), V = k => g[k[0] === "p" ? "P" : "Q"], num = k => `${Math.round(szK(q, k))}°`;
    const ln = (p, e, w, c) => `<path d="M${g2(p[0])} ${g2(p[1])}L${g2(e[0])} ${g2(e[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`, W0 = clamp(G.u * .22, 2.6, 5);
    let h = "", top = "";
    const lab = (k, tx, c, f, w) => { const [a0, z] = secT(q, k), m = labT(V(k), a0 + rot, z, w || r, wT(tx, f), f * .92); return `<text x="${g2(m[0])}" y="${g2(m[1] + f * .35)}" font-size="${g2(f)}" text-anchor="middle" fill="${c}" class="mt halo${isLT(tx) ? " it" : ""}">${tx}</text>`; };
    const wed = (k, c, rr) => { const [a0, z] = secT(q, k), [f, s, , d] = LKT[c]; return c === "let" ? "" : `<path d="${sctT(V(k), a0 + rot, z, rr || r)}" fill="${f}" stroke="${s}" stroke-width="2.4" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`; };
    const grp = (s, v) => v < .01 ? "" : v > .995 ? s : `<g opacity="${g2(v)}">${s}</g>`;
    /* the lines, and the arrowheads that say they are parallel */
    h += ln(g.A, g.B, W0, TC.ink) + ln(g.C, g.D, W0, TC.ink) + ln(g.E, g.F, W0, TC.tr);
    const pk = q.pk * (1 - seg(Math.abs(q.tilt), .2, 1.4)) * vis; if(pk > .02) h += grp([["A", "B"], ["C", "D"]].map(([a, c]) => { const m = [lerp(g[a][0], g[c][0], .075), lerp(g[a][1], g[c][1], .075)], an = Math.atan2(g[a][1] - g[c][1], g[c][0] - g[a][0]) / RDG, s = clamp(S0 * .15, 7, 16), k1 = ptT(m, an + 145, s), k2 = ptT(m, an - 145, s); return `<path d="M${g2(k1[0])} ${g2(k1[1])}L${g2(m[0])} ${g2(m[1])}L${g2(k2[0])} ${g2(k2[1])}" fill="none" stroke="${TC.ink}" stroke-width="${g2(W0 * .82)}" stroke-linecap="round" stroke-linejoin="round" class="parM"/>`; }).join(""), pk);
    if(q.zo > .75 && Math.abs(q.tilt) > .5) h += `<circle cx="${g2(g.I[0])}" cy="${g2(g.I[1])}" r="${g2(G.u * .42)}" fill="none" stroke="${TC.am}" stroke-width="3" opacity="${g2(seg(q.zo, .75, 1))}"/>`;
    /* the angles: ones that are in both pictures stay, the others fade */
    const vv = vis * (1 - q.al), LS = P => { const L = (P.W || []).map(z => ({ k:z.k, t:z.t, c:z.c || "let" })); if(P.x) L.push({ k:P.x, t:P.xt, c:P.xc }); if(P.g) L.push({ k:P.g, t:P.gt, c:"blue", g:1 }); return L; }, La = LS(A), Lb = LS(B), same = (x, y) => x.k === y.k && x.t === y.t && x.c === y.c;
    const DR = Lb.map(z => ({ z, o:La.some(y => same(y, z)) ? 1 : t })).concat(t < 1 ? La.filter(z => !Lb.some(y => same(y, z))).map(z => ({ z, o:1 - t })) : []);
    DR.forEach(({ z, o:w }) => { if(z.k == null) return; h += grp(wed(z.k, z.c), w * (z.g ? vis : vv)); if(z.t) top += grp(lab(z.k, z.t === "#" ? num(z.k) : z.t, LKT[z.c][2], fs * (z.c === "let" ? 1.05 : 1), z.c === "let" ? r * .8 : r), w * (z.g ? vis * (1 - seg(q.al, 0, .3) * (z.t === "#" ? 0 : 1)) : vv)); });
    if(q.al > .01) h += grp(K8T.filter(k => k !== B.g || t < 1 && A.g !== B.g && A.al).map(k => { const e = eqK(prK(B.g || "pUR", k)) || Math.abs(szK(q, k) - szK(q, B.g || "pUR")) < .5 ? "blue" : "pu", c = q.tilt && Math.abs(q.tilt) > .5 && k[0] !== (B.g || "p")[0] ? (szK(q, k) === szK(q, "qUR") ? "xs" : "ok") : e; return grp(wed(k, c) + lab(k, num(k), LKT[c][2], fs * .92), k === B.g ? 1 - t : 1); }).join(""), q.al * vis);
    /* the tracing: slid along, turned on the spot, or turned about M */
    if(q.tr > .01 && B.g || q.tr > .01 && A.g){
      const kg = B.g || A.g, gV = V(kg), xV = g[kg[0] === "p" ? "Q" : "P"]; let at = [lerp(gV[0], xV[0], q.sl), lerp(gV[1], xV[1], q.sl)], tn = q.sp;
      if(q.hf > 0){ const v = [gV[0] - g.M[0], gV[1] - g.M[1]], w = -q.hf * RDG, c = Math.cos(w), s = Math.sin(w); at = [g.M[0] + v[0] * c - v[1] * s, g.M[1] + v[0] * s + v[1] * c]; tn = q.hf; }
      const [a0, z] = secT(q, kg), a = a0 + rot + tn, p = ptT(at, a, rt), e = ptT(at, a + z, rt);
      let s = `<circle cx="${g2(at[0])}" cy="${g2(at[1])}" r="${g2(rt)}" fill="${TC.pap}" stroke="${TC.papL}" stroke-width="2" class="pap"/><path d="${sctT(at, a, z, r * 1.24)}" fill="rgba(37,99,235,.34)"/><path d="M${g2(p[0])} ${g2(p[1])}L${g2(at[0])} ${g2(at[1])}L${g2(e[0])} ${g2(e[1])}" fill="none" stroke="${TC.blueD}" stroke-width="${g2(W0 * 1.4)}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${g2(at[0])}" cy="${g2(at[1])}" r="${g2(W0 * 1.5)}" fill="${TC.blueD}" stroke="#fff" stroke-width="1.6"/>`;
      if(q.mis > .01 && Math.abs(q.tilt) > .3){ const dl = q.tilt * (kg[0] === "p" ? 1 : -1), arm = lnT(q, kg) + rot + (kg[2] === "R" ? 0 : 180) + (tn > 90 ? 180 : 0), R2 = rt * 1.3; s += `<path d="${dl > 0 ? sctT(at, arm, dl, R2) : sctT(at, arm + dl, -dl, R2)}" fill="${TC.amF}" stroke="${TC.am}" stroke-width="1.4" opacity="${g2(q.mis)}" class="miss"/>`; }
      h += grp(s, q.tr * vis);
      if(q.ln > .01){ const a2 = rot, c0 = kg[2] === "L" ? q.th : q.th + 180, r3 = rt * 1.24, p3 = ptT(xV, a2 + c0, r3), e3 = ptT(xV, a2 + c0 + 180, r3); h += `<path d="M${g2(p3[0])} ${g2(p3[1])}A${g2(r3)} ${g2(r3)} 0 0 0 ${g2(e3[0])} ${g2(e3[1])}" fill="none" stroke="${TC.gr}" stroke-width="${g2(W0 * 1.25)}" stroke-dasharray="2 8" stroke-linecap="round" opacity="${g2(q.ln * vis)}" class="half"/>`; }
      g.tc = at;
    }
    if(q.mm > .01){ const sd = k => (k || "pLL")[2] === "L" ? -90 : 90, mA = ptT(g.M, q.th + rot + sd(A.g), fs * .95), mB = ptT(g.M, q.th + rot + sd(B.g), fs * .95), m = [lerp(mA[0], mB[0], t), lerp(mA[1], mB[1], t)]; top += grp(`<circle cx="${g2(g.M[0])}" cy="${g2(g.M[1])}" r="${g2(W0 * 1.6)}" fill="${TC.pu}" stroke="#fff" stroke-width="2"/><text x="${g2(m[0])}" y="${g2(m[1] + fs * .35)}" font-size="${g2(fs * 1.02)}" text-anchor="middle" fill="${TC.puD}" class="ui halo">M</text>`, q.mm * vis); }
    sp.push(rawS("pln", h + top, { z:1, o:op }));
    G.pl = { g, q, S:F.S }; if(t >= 1 && op >= 1) (B.hd || []).forEach(k => { const p = k === "th" ? g.E : k === "tl" ? g.D : g.tc; if(p) sp.push(hdlS("hd" + k, p, k === "tc" ? TC.blueD : k === "th" ? TC.tr : TC.ink, G.u * .62)); });
  }
