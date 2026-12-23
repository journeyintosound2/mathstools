  /* =====================================================================
     TANGENTS AND SECANTS — the paper's sections
     (tools/circle-b-quiz/ws/circles.js; the drawing helpers and the kinds
     of section it shares with Chords and Angles in Circles are in
     circle-a-quiz/ws/draw.js). The order is the two teaching tools' tabs.
     Just Touching: angles with two tangents (A), tangent lengths (B),
     which segment? (C), the angle in the alternate segment (D), circles
     that cross (E), circles that touch (F). Same Product: measure it (G),
     which equation? (H), crossing chords (I), two secants (J), a tangent
     and a secant (K). Then with x (L), fill-the-gap proofs (M), always,
     sometimes or never (N), spot the mistake (O), construct the two
     tangents (P) and fluency (Q).
     ===================================================================== */
  const PLAN_W = {
    A:{ sweet:[l => tRad2(l, "O"), l => tKite(l, "O"), l => tBis1(l), l => tPab(l, "A")], mild:[l => tKite(l, "P"), l => tPab(l, "A"), l => tUse(l, "bis"), l => tPab(l, "P")], medium:[l => tUse(l, "oab"), l => tPab(l, "P"), l => tUse(l, "bis")], spicy:[l => tUse(l, "ttc", { way:"rad" }), l => tUse(l, "oab")] },
    B:{ sweet:[l => tEq1(l)], mild:[l => tUse(l, "tri", { find:"per" }), l => tUse(l, "len", { find:"PB" })], medium:[l => tUse(l, "len", { find:"PB" }), l => tUse(l, "tri", { find:"BC" })], spicy:[l => tUse(l, "rin"), l => tUse(l, "len"), l => tUse(l, "tri", { find:"BC" })] },
    D:{ sweet:[l => sUse(l, "alt1", { find:"C" }), l => sUse(l, "alt2", { find:"two" }), l => sUse(l, "alt1", { find:"T" })], mild:[l => sUse(l, "alt2", { find:"tri" }), l => sUse(l, "altO", { find:"O" }), l => sUse(l, "alt2", { find:"two" }), l => sUse(l, "altO", { find:"T" })], medium:[l => sUse(l, "altOb"), l => sUse(l, "altP"), l => sUse(l, "altD"), l => sUse(l, "altO")], spicy:[l => sUse(l, "altQ"), l => sUse(l, "tanS"), l => sUse(l, "ttc", { way:"cho" }), l => sUse(l, "altD")] },
    E:{ sweet:[l => tUse(l, "comA")], mild:[l => tUse(l, "comE"), l => tUse(l, "comA")], medium:[l => tUse(l, "com"), l => tUse(l, "comE")], spicy:[l => tUse(l, "com"), l => tUse(l, "comE")] },
    F:{ sweet:[l => tUse(l, "tou", { inn:false })], mild:[l => tUse(l, "tou", { inn:true }), l => tUse(l, "tou", { inn:false })], medium:[l => tUse(l, "tou3"), l => tUse(l, "tou", { inn:true })], spicy:[l => tUse(l, "belt"), l => tUse(l, "tou3")] },
    I:{ sweet:[l => pLen(l, "ch:PD")], mild:[l => pLen(l, "ch:CD"), l => pLen(l, "half")], medium:[l => pRad(l, "arch"), l => pLen(l, "ch:PD")], spicy:[l => pLen(l, "half"), l => pRad(l, "arch")] },
    J:{ sweet:[l => pLen(l, "sec:PD")], mild:[l => pLen(l, "sec:CD"), l => pLen(l, "sec:PD")], medium:[l => pLen(l, "sec:CD"), l => pRad(l, "sec:r")], spicy:[l => pRad(l, "sec:r"), l => pLen(l, "sec:CD")] },
    K:{ sweet:[l => pLen(l, "tan:PT")], mild:[l => pLen(l, "tan:AB"), l => pLen(l, "tan:PT")], medium:[l => pLen(l, "tan:AB"), l => pTanX(l), l => pRad(l, "tan:r")], spicy:[l => pTwo(l), l => pTanX(l), l => pLen(l, "tan:PT")] },
    L:{ medium:[l => pAlg(l, "chL"), l => sAlg(l), l => tAlg(l, "kite")], spicy:[l => pAlg(l, "chQ"), l => tAlg(l, "len"), l => pAlg(l, "secQ"), l => sAlg(l), l => pAlg(l, "tanQ")] }
  };
  /* lines from a point outside need room: the short part is where the letters crowd */
  const wide_ = f => (level, i, o, used) => { const q = f(level, i, o, used); if(q && q.it.R){ const it = q.it, z = { W:480, H:330 }; q.fig = () => figOf(it, z); q.figKey = () => figDone(it, z); } return q; };
  const wFind = sec => { const f = finder(PLAN_W, sec, sec === "L"); return sec === "J" || sec === "K" ? wide_(f) : f; };
  /* on paper every figure has "the marked angle": it may be printed in black and white */
  const markW = s => String(s).replace(/the pink angle/g, "the marked angle").replace(/The pink angle/g, "The marked angle");
  /* the same words with another figure is still a new question */
  const anyIt = (used, make) => freshIt(used, make) || make();
  /* ---------- C: which segment? ---------- */
  function wSeg(level, i, o, used){
    const K = { sweet:["seg", "alt"], mild:["seg", "rev", "can"], medium:["four", "can"], spicy:["can", "four"] }[level], t = K[nth(used, "C" + level) % K.length];
    if(t === "seg"){
      const it = anyIt(used, () => sSeg(level)), nm = /for (∠[A-Z]+)/.exec(it.q)[1], why = markW(it.steps[0].why());
      return { it, cc:"", ask:`${wq(J.SAT)} <b>Shade</b> the alternate segment for <span class="nw">${nm}</span>, the marked angle.${level === "sweet" ? "" : ` Then mark a point C on its arc, and draw AC and BC. Which angle is equal to <span class="nw">${nm}</span>?`}`,
        fig:() => picP("jt", it.mq, it.R, "given"), figKey:() => picP("jt", it.mq, it.R, "s0"), ans:() => level === "sweet" ? PLINE("How do you know?") : PLINE(`${nm} = ∠`), key:level === "sweet" ? "the segment shaded in the figure" : `∠ACB, for any C on the arc of the shaded segment`, why };
    }
    if(t === "can"){
      const it = anyIt(used, () => sCan(level)), s = it.steps[0];
      return Object.assign(fromMC(it, { fig:() => picP("jt", it.mq, it.R, "n0"), figKey:() => picP("jt", it.mq, it.R, "a0") }), { ask:markW(it.q), ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">yes</span> <span class="cw">no</span></div>` + PLINE("Why?") + (L >= 2 ? wls(1) : ""), key:stripT(s.opts.find(x => x.ok).h), why:markW(s.why()) });
    }
    const it = anyIt(used, () => sWhich(level, t)), s = it.steps[0], ok = stripT(s.opts.find(x => x.ok).h);
    return Object.assign(fromMC(it, { fig:() => picP("jt", it.mq, it.R, "n0"), figKey:() => picP("jt", it.mq, it.R, "a0") }), { ask:markW(it.q), ans:L => (L <= 1 ? `<div class="ptAns ind"><span class="wt">Circle one:</span> ${s.opts.map(x => `<span class="cw">${x.h}</span>`).join(" ")}</div>` : PLINE("∠")) + PLINE(L >= 2 ? "How do you know?" : "The chord it stands on:"), key:ok, why:markW(s.why()) });
  }
  /* ---------- G: measure it. Everything is drawn in mm, so each length is a whole number of mm ---------- */
  const M_IN_ = [{ N:600, r:30, L:[[15, 40], [20, 30], [24, 25]] }, { N:720, r:32, L:[[16, 45], [20, 36], [24, 30]] }, { N:840, r:33, L:[[20, 42], [24, 35], [28, 30]] }];
  const M_OUT = [{ N:900, r:23, t:30, L:[[18, 50], [20, 45], [25, 36]] }, { N:576, r:19, t:24, L:[[12, 48], [16, 36], [18, 32]] }];
  function measFig(k, g, key){
    const lines = [], { r, N } = g, inn = k === "in" || k === "own", d = Math.sqrt(inn ? r * r - N : r * r + N), P = inn ? PC(d, g.a) : [-d, 0], pts = [];
    let h = cirS(r, "#334155", .6) + (k === "own" ? dotS([0, 0], .6) + txS([2.6, -2.6], "O") : "");
    if(k !== "own" || key) g.L.forEach(([a, b], j) => {
      const an = j + 1, half = (a + b) / 2;   /* the chord's middle is `half - a` along from P, or half of the way between the two points */
      let u;
      if(inn){ const m = half - a, D = Math.sqrt(Math.max(0, d * d - m * m)), base = Math.atan2(-P[1], -P[0]), z = Math.acos(Math.max(-1, Math.min(1, m / d))), s = g.s[j]; u = [Math.cos(base + s * z), Math.sin(base + s * z)]; }
      else { const z = Math.acos(Math.max(-1, Math.min(1, half / d))), s = g.s[j]; u = [Math.cos(s * z), Math.sin(s * z)]; }
      const A = add2(P, u, inn ? -a : a), B = add2(P, u, b);
      lines.push([inn ? A : P, inn ? B : add2(B, u, 4)]); h += lnS(inn ? A : P, inn ? B : add2(B, u, 4), ["#1d4ed8", "#c2410c", "#6d28d9"][j], .5) + dotS(A) + dotS(B);
      pts.push([A, g.L.length > 1 ? `A${an}` : "A"], [B, g.L.length > 1 ? `B${an}` : "B"]);
    });
    if(!inn && g.t){ const al = Math.asin(r / d), T = [g.t * Math.cos(-g.ts * al), g.t * Math.sin(-g.ts * al)], Q = add2(P, T); h += lnS(P, add2(Q, unit2(T), 8), "#a16207", .5) + dotS(Q); lines.push([P, add2(Q, unit2(T), 8)]); pts.push([Q, "T"]); }
    /* each name goes to the side with the most room: away from the lines, the circle and the names already there */
    const segs = lines, done = [], dSeg = (p, [a, b]) => { const u = add2(b, a, -1), l2 = u[0] * u[0] + u[1] * u[1] || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / l2)); return Math.hypot(p[0] - a[0] - t * u[0], p[1] - a[1] - t * u[1]); };
    const place = (p, D) => { let best = null, bs = -1; for(let z = 0; z < 24; z++){ const c = add2(p, PC(D, z * 15)), m = Math.min(...segs.map(q => dSeg(c, q)), Math.abs(Math.hypot(c[0], c[1]) - r) * 1.15, ...done.map(q => Math.hypot(c[0] - q[0], c[1] - q[1]) * .55), ...pts.filter(q => q[0] !== p).map(q => Math.hypot(c[0] - q[0][0], c[1] - q[0][1]) * .8)); if(m > bs + 1e-6){ bs = m; best = c; } } done.push(best); return best; };
    const sub = s => s.replace(/([A-Z])(\d)/, '$1<tspan font-size="2.5" dy=".8">$2</tspan>');
    h += dotS(P, .9, "#db2777") + txS(place(P, 4.2), "P", { c:"#be185d" });
    pts.forEach(([p, s]) => { h += txS(place(p, 4.1), sub(s)); });
    const far = r + 8;
    return mmSVG(inn ? [-far, -far, far, far] : [-d - 7, -r - 8, r + 11, r + 8], h);
  }
  function wMeas(level, i, o, used){
    const k = { sweet:"in", mild:"out", medium:"tan", spicy:"own" }[level], src = k === "in" || k === "own" ? M_IN_ : M_OUT, g = Object.assign({}, src[(nth(used, "G" + level) + rnd(0, 1)) % src.length]);
    /* a = where P is inside the circle; s = which side of PO each line is on; ts = the side of the tangent */
    g.a = rnd(0, 11) * 30; g.ts = pick([1, -1]); g.s = k === "tan" ? [g.ts] : pick([[1, -1, 1], [-1, 1, -1]]);
    if(k === "out") g.t = 0; else if(k === "tan") g.L = [pick(g.L.slice(0, 2))];
    const n = k === "tan" ? 1 : 3, t = Math.sqrt(g.N), sb = (l, j) => `${l}<sub>${j}</sub>`;
    const rows = [...Array(n)].map((_, j) => [k === "own" ? "chord " + (j + 1) : k === "in" ? `A<sub>${j + 1}</sub>B<sub>${j + 1}</sub>` : `secant ${n > 1 ? j + 1 : ""}`, g.L[j][0], g.L[j][1], Math.round(g.L[j][0] * g.L[j][1])]);
    const tbl = key => `<table class="tblP measT ind"><tr><th>${k === "in" || k === "own" ? "Chord through P" : "Secant from P"}</th><th>PA (mm)</th><th>PB (mm)</th><th>PA × PB</th></tr>${rows.map(w => `<tr><td>${w[0].trim()}</td>${[1, 2, 3].map(z => `<td>${key ? `<b class="dA">${V(w[z])}</b>` : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    const ask = { in:"Three chords cross at P. Measure the two parts of each chord in millimetres, and multiply them.", out:"Three secants start at P. Measure from P to the near point, A, and from P to the far point, B. Multiply them.", tan:"PT is a tangent, and a secant from P cuts the circle at A and B (A is nearer). Measure PA, PB and PT in millimetres.", own:"Draw three chords of your own through P. Measure the two parts of each one in millimetres, and multiply them." }[k];
    const line = { in:PLINE("What do you notice?"), out:PLINE("What do you notice?") + PLINE("Is PA × AB the same each time?"), tan:PLINE("PT =", "mm") + PLINE("PT² =") + PLINE("What do you notice?"), own:PLINE("What do you notice?") + PLINE("Measure the radius r and OP. Then r² − OP² =") + PLINE("Which chord through P explains this?") }[k];
    const N = g.N, kk = { in:`The products are all close to ${V(N)}.`, out:`The products PA × PB are all close to ${V(N)}. The products PA × AB are all different.`, tan:`PT = ${V(t)} mm, and PT² = ${V(N)}, the same as PA × PB.`, own:`Every product is close to ${V(N)}, and r² − OP² = ${V(g.r * g.r)} − ${V(g.r * g.r - N)} = ${V(N)}.` }[k];
    const why = { in:"Measuring to the nearest millimetre changes a product by up to about 5%, so “nearly the same” is what to look for.", out:"Both lengths start at P. Measuring to the nearest millimetre changes a product by up to about 5%.", tan:"Turn the secant until A and B come together at T: then PA and PB are both PT.", own:"The diameter through P: its parts are r − OP and r + OP, and (r − OP)(r + OP) = r² − OP². Your three chords can be any chords through P." }[k];
    return { it:{ q:"meas" + k + N + i }, full:true, cc:"wsMeasC", ask, fig:() => measFig(k, g, false), figKey:() => measFig(k, g, true), body:() => tbl(false), bodyKey:tbl(k !== "own"), ans:() => line, key:kk, why };
  }
  /* ---------- H: which equation? ---------- */
  function wEqn(level, i, o, used){
    const K = { sweet:[l => pEq(l, "ch"), pWhole, l => pEq(l, "sec"), pCan], mild:[l => pEq(l, "sec"), pCan, l => pEq(l, "tan"), pWhole], medium:[l => pEq(l, "tan"), pCan, l => pEq(l, "sec")], spicy:[pCan, l => pEq(l, "sec"), l => pEq(l, "tan")] }[level], c = nth(used, "H" + level);
    const it = anyIt(used, () => K[c % K.length](level)), s = it.steps[0], can = it.cat === "pr-can";
    const f = { fig:() => picP("spr", it.mq, it.R, "n0"), figKey:() => picP("spr", it.mq, it.R, "a0") };
    if(can) return Object.assign(fromMC(it, f), { ask:it.q, ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">yes</span> <span class="cw">no</span></div>` + PLINE("Why?") + (L >= 2 ? wls(1) : ""), key:stripT(s.opts.find(x => x.ok).h), why:s.why() });
    const wr = !/^whole/.test(it.key);
    return Object.assign(fromMC(it, Object.assign({ writeAt:2, writeW:wr ? "Equation:" : "Answer:", writeN:0 }, f)), { key:LVI[level] >= 2 ? s.opts.find(x => x.ok).h : `<b>${MCLET[s.opts.findIndex(x => x.ok)]}</b>&ensp;${s.opts.find(x => x.ok).h}`, ask:L => L >= 2 && wr ? it.q.replace("Which equation is true?", "Write the equation that is true for these lengths.") : it.q, why:s.why() });
  }
  /* ---------- M: fill-the-gap proofs ---------- */
  const FRP = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const T_ = (a, b, o) => [a, b, Object.assign({ c:"tan" }, o || {})], I_ = (a, b, o) => [a, b, Object.assign({ c:"ink" }, o || {})], C_ = (a, b, o) => [a, b, Object.assign({ c:"ch" }, o || {})], R_ = (a, b) => [a, b, { c:"rad" }], D_ = (a, b) => [a, b, { c:"dst" }];
  const cross2 = (a, b, c, d) => { const r = add2(b, a, -1), s = add2(d, c, -1), q = add2(c, a, -1), t = (q[0] * s[1] - q[1] * s[0]) / (r[0] * s[1] - r[1] * s[0]); return add2(a, r, t); };
  const onU = deg => { const p = { O:[0, 0] }; Object.keys(deg).forEach(k => { p[k] = PC(1, deg[k]); }); return p; };
  const PROOF = {
    teq:{ eng:"jt", given:"PA and PB are tangents from P, touching the circle at A and B. O is the centre. Prove that PA = PB.",
      R:() => { const s = pick([0, 180]), pts = { O:[0, 0], A:PC(1, s + 58), B:PC(1, s - 58), P:PC(1 / Math.cos(58 * D2R), s) }; return ownR({ tab:1, fig:{ r:1, pts, lab:["O", "A", "B", "P"], segs:[T_("P", "A", { e1:.2 }), T_("P", "B", { e1:.2 }), R_("O", "A"), R_("O", "B"), I_("O", "P")] } }); },
      first:"Join OA, OB and OP.", L:["∠OAP = ∠OBP = [[0:90°]] ([[0:tangent ⊥ radius]])", "In △OAP and △OBP:", "!OA = [[0:OB]] ([[1:equal radii]])", "!OP = [[2:OP]] ([[0:common side]])", "∴ △OAP ≡ △[[1:OBP]] ([[0:RHS]])", "!∴ PA = [[0:PB]] ([[1:matching sides of congruent triangles]])"], end:"The two tangents to a circle from an external point are [[0:equal]].", more:["SSS", "OA"] },
    alt:{ eng:"jt", given:"SAT is a tangent, touching the circle at A. AB is a chord, and C is on the circle, in the alternate segment for ∠TAB. Prove that ∠TAB = ∠ACB.",
      R:() => { const v = 62, s = pick([1, -1]), p = onU({ A:270, B:270 + s * 2 * v, C:270 - s * 118, D:90 }); p.T = [s * 1.25, -1]; p.S = [-s * 1.25, -1]; return ownR({ tab:2, fig:{ r:1, pts:p, lab:["O", "A", "B", "C", "D", "S", "T"], segs:[T_("S", "T", { e0:.12, e1:.12 }), C_("A", "B"), C_("B", "C"), C_("C", "A"), D_("A", "D"), D_("D", "B")], ang:{ t:angK("A", "T", "B"), c:angK("C", "A", "B") } } }); }, mask:{ t:" ", c:" " },
      first:"Draw the diameter AD, and join DB.", L:["∠DAT = [[0:90°]] ([[0:tangent ⊥ radius]])", "!∴ ∠TAB = 90° − ∠[[1:DAB]]", "∠ABD = [[0:90°]] ([[0:angle in a semicircle]])", "!∴ ∠ADB = 90° − ∠[[1:DAB]] ([[2:angle sum of △ABD]])", "∴ ∠TAB = ∠[[0:ADB]]", "!∠ADB = ∠ACB ([[0:angles standing on the same arc]])", "∴ ∠TAB = ∠[[1:ACB]]"], end:"The angle between a tangent and a chord is equal to the angle in the [[0:alternate]] segment.", more:["180°", "equal radii"] },
    com:{ eng:"jt", given:"Two circles, centres O and P, cross at A and B. OP and AB meet at M. Prove that OP bisects AB at right angles.",
      R:() => { const r2 = 1.28, m = .62, h = Math.sqrt(1 - m * m), k = Math.sqrt(r2 * r2 - h * h), P = [m + k, 0], pts = { O:[0, 0], P, A:[m, h], B:[m, -h], M:[m, 0] }; return ownR({ tab:3, fig:{ r:1, circs:[{ k:"c", c:"O", r:1 }, { k:"c2", c:"P", r:r2, col:1 }], pts, lab:["O", "P", "A", "B", "M"], segs:[I_("O", "P"), C_("A", "B"), R_("O", "A"), R_("O", "B"), D_("P", "A"), D_("P", "B")] } }); },
      first:"Join OA, OB, PA and PB.", L:["OA = OB, PA = [[0:PB]] ([[0:equal radii]]), and OP is a common side", "∴ △OAP ≡ △OBP ([[0:SSS]])", "!∴ ∠AOM = ∠[[1:BOM]] ([[2:matching angles of congruent triangles]])", "In △OAM and △OBM: OA = OB, OM is common, and ∠AOM = ∠BOM", "∴ △OAM ≡ △OBM ([[0:SAS]])", "!∴ AM = [[0:BM]] and ∠OMA = ∠[[1:OMB]] ([[1:matching parts of congruent triangles]])", "!∠OMA + ∠OMB = [[0:180°]] ([[2:angles on a straight line]]), so ∠OMA = [[1:90°]]"], end:"The line of centres [[0:bisects]] the common chord at [[1:right angles]].", more:["RHS", "360°"] },
    tou:{ eng:"jt", given:"Two circles, centres O and P, touch at T. ST is the tangent to both circles at T. Prove that O, T and P are on a straight line.",
      R:() => { const r2 = .72, s = pick([1, -1]), pts = { O:[0, 0], T:[s, 0], P:[s * (1 + r2), 0], S:[s, 1.12], U:[s, -1.05] }; return ownR({ tab:4, fig:{ r:1, circs:[{ k:"c", c:"O", r:1 }, { k:"c2", c:"P", r:r2, col:1 }], pts, lab:["O", "P", "T", "S"], segs:[T_("S", "U", { e0:.1, e1:.1 }), R_("O", "T"), D_("P", "T")] } }); },
      first:"Join OT and PT.", L:["∠OTS = [[0:90°]] ([[0:tangent ⊥ radius]])", "!∠PTS = [[1:90°]] ([[1:the same reason, in the other circle]])", "∴ ∠OTS + ∠PTS = [[0:180°]]", "!∴ OTP is a [[0:straight line]]"], end:"When two circles touch, their centres and the [[1:point of contact]] are on a straight line.", more:["360°", "chord"] },
    chP:{ eng:"spr", given:"Chords AB and CD cross at P. Prove that <span style=\"white-space:nowrap\">PA × PB = PC × PD.</span>",
      R:() => { const s = pick([0, 180, 12]), p = onU({ A:158 + s, B:-22 + s, C:232 + s, D:62 + s }); p.P = cross2(p.A, p.B, p.C, p.D); return ownR({ tab:1, fig:{ r:1, pts:p, lab:["A", "B", "C", "D", "P"], noO:true, segs:[C_("A", "B"), C_("C", "D"), D_("A", "D"), D_("C", "B")] } }); },
      first:"Join AD and CB.", L:["In △PAD and △PCB:", "∠APD = ∠[[1:CPB]] ([[0:vertically opposite angles]])", "!∠PDA = ∠[[0:PBC]] ([[0:angles standing on the same arc]])", "∴ △PAD ~ △[[1:PCB]] ([[0:AAA]])", `!∴ ${FRP("PA", "PC")} = ${FRP("PD", "[[0:PB]]")} ([[1:matching sides of similar triangles]])`, "∴ PA × [[0:PB]] = PC × [[1:PD]]"], end:"When two chords cross, the [[0:products]] of their parts are equal.", more:["SSS", "sums"] },
    secP:{ eng:"spr", given:"One secant from P cuts the circle at A and B. Another cuts it at C and D. Prove that <span style=\"white-space:nowrap\">PA × PB = PC × PD.</span>",
      R:() => { const f = pick([1, -1]), P = [-2.05, 0], p = { O:[0, 0], P }, on = (z, a, b) => { const u = PC(1, z), h = 2.05 * u[0], q = Math.sqrt(h * h - (2.05 * 2.05 - 1)); p[a] = add2(P, u, h - q); p[b] = add2(P, u, h + q); }; on(17, "A", "B"); on(-15, "C", "D"); if(f < 0) Object.keys(p).forEach(k => { p[k] = [-p[k][0], p[k][1]]; }); return ownR({ tab:2, fig:{ r:1, pts:p, lab:["A", "B", "C", "D", "P"], noO:true, segs:[I_("P", "B", { e1:.16 }), I_("P", "D", { e1:.16 }), D_("A", "D"), D_("C", "B")] } }); },
      first:"Join AD and CB.", L:["In △PAD and △PCB:", "∠P is [[0:common]] to both triangles", "!∠PDA = ∠[[0:PBC]] ([[0:angles standing on the same arc]])", "∴ △PAD ~ △[[1:PCB]] ([[0:AAA]])", `!∴ ${FRP("PA", "PC")} = ${FRP("PD", "[[0:PB]]")} ([[1:matching sides of similar triangles]])`, "∴ PA × [[0:PB]] = PC × [[1:PD]]"], end:"For each secant, multiply the outside part by the [[0:whole length]] from P.", more:["inside part", "SAS"] },
    tanP:{ eng:"spr", given:"PT is a tangent, touching the circle at T. A secant from P cuts the circle at A and B. Prove that <span style=\"white-space:nowrap\">PT² = PA × PB.</span>",
      R:() => { const f = pick([1, -1]), P = [-2.05, 0], t = Math.acos(1 / 2.05) / D2R, p = { O:[0, 0], P, T:PC(1, 180 + t) }, u = PC(1, 13), b = 2.05 * u[0], q = Math.sqrt(b * b - (2.05 * 2.05 - 1)); p.A = add2(P, u, b - q); p.B = add2(P, u, b + q); if(f < 0) Object.keys(p).forEach(k => { p[k] = [-p[k][0], p[k][1]]; }); return ownR({ tab:3, fig:{ r:1, pts:p, lab:["A", "B", "P", "T"], noO:true, segs:[I_("P", "B", { e1:.16 }), T_("P", "T", { e1:.2 }), D_("T", "A"), D_("T", "B")] } }); },
      first:"Join TA and TB.", L:["In △PAT and △PTB:", "∠P is [[0:common]] to both triangles", "!∠PTA = ∠[[0:PBT]] ([[0:angle in the alternate segment]])", "∴ △PAT ~ △[[1:PTB]] ([[0:AAA]])", `!∴ ${FRP("PA", "PT")} = ${FRP("PT", "[[0:PB]]")} ([[1:matching sides of similar triangles]])`, "∴ PT² = PA × [[0:PB]]"], end:"The [[1:square]] of the tangent is equal to the product for the [[0:secant]].", more:["chord", "RHS"] }
  };
  const PRLV = { sweet:["teq", "chP", "tou"], mild:["alt", "secP", "com", "chP"], medium:["tanP", "alt", "com", "secP"], spicy:["secP", "tanP", "teq", "alt"] };
  const wProof = prover(PROOF, PRLV);
  const wASN = claims([TRUE_TA, TRUE_SG, TRUE_PR]);
  const wMist = mistakes([tMis, pMis, sMis]);
  /* ---------- P: construct the two tangents from P ---------- */
  function conFig(k, g, key){
    const { r, d, a } = g, P = PC(d, a), M = PC(d / 2, a), t = Math.acos(r / d) / D2R, A = PC(r, a + t), B = PC(r, a - t), R = d / 2, nm = (p, s, o) => txS(add2(p, unit2(p), 3.8), s, o);
    let h = "";
    if(k !== "own" || key){ h += cirS(r, "#334155", .6) + dotS([0, 0], .8) + dotS(P, .8) + nm(P, "P") + txS(add2([0, 0], PC(3.8, a + 180)), "O"); }
    if(k === "mid" || key) h += lnS([0, 0], P, "#334155", .4) + dotS(M, .7) + txS(add2(M, PC(3.6, a - 90)), "M");
    if(key){
      const w = R * 1.18, hh = Math.sqrt(w * w - R * R), n = PC(1, a + 90), X = [add2(M, n, hh), add2(M, n, -hh)], tk = (c, z) => { const an = Math.atan2(z[1] - c[1], z[0] - c[0]) / D2R; return arcS(w, an - 6, an + 6, "#94a3b8", .35, c); };
      if(k !== "mid") h += X.map(z => tk([0, 0], z) + tk(P, z)).join("") + lnS(add2(M, n, hh + 3), add2(M, n, -hh - 3), "#0d9488", .4, "2 1.2");
      h += cirS(R, "#94a3b8", .35, "1.4 1.4", M) + [A, B].map((z, j) => lnS(P, add2(z, unit2(add2(z, P, -1)), 9), "#a16207", .6) + dotS(z, .8, "#15803d") + nm(z, "AB"[j], { c:"#15803d" })).join("");
    }
    const pt = [PC(r + 5, a + t), PC(r + 5, a - t), add2(P, PC(7, a)), PC(r + 5, a + 180), PC(r + 3, a + 90), PC(r + 3, a - 90)], y = r + 8;
    return mmSVG(Math.abs(Math.cos(a * D2R)) > .9 ? (Math.cos(a * D2R) > 0 ? [-r - 6, -y, d + 8, y] : [-d - 8, -y, r + 6, y]) : [-y, -y, y, y], h);
  }
  /* radius, distance and tangent in mm, all whole: the next one each time */
  const CSEED = rnd(0, 6);
  function wCons(level, i, o, used){
    const k = { sweet:"mid", mild:"steps", medium:"none", spicy:"own" }[level], c = nth(used, "P" + level), W = [[15, 39, 36], [20, 52, 48], [16, 34, 30], [24, 51, 45], [18, 30, 24], [21, 35, 28], [15, 25, 20]], z = W[(c * 3 + CSEED) % W.length], g = { r:z[0], d:z[1], t:z[2], a:pick([0, 180]) };
    const steps = (k === "mid" ? ["M is the midpoint of OP. Put the compass point on M and open it to O."] : ["Draw OP. Construct its perpendicular bisector, and mark M where it crosses OP.", "Put the compass point on M and open it to O."]).concat(["Draw the circle. It cuts the first circle at A and at B.", "Draw PA and PB. They are the two tangents from P."]);
    const ask = k === "own" ? `Draw a circle, centre O, with a radius of ${g.r} mm. Mark a point P that is ${g.d} mm from O. Construct the two tangents from P. Then <b>calculate</b> the length of a tangent, and measure to check.` : "Construct the two tangents from P to the circle, centre O, with a compass and a ruler.";
    return { it:{ q:"cons" + i + z.join() + g.a }, full:true, side:true, cc:"wsCons", ask, fig:() => k === "own" ? `<div class="drawBox cons" style="height:${2 * g.r + 22}mm"></div>` : conFig(k, g, false), figKey:() => conFig(k, g, true),
      ans:L => (k === "mid" || k === "steps" ? `<ol class="stepsP ind">${steps.map(s => `<li>${s}</li>`).join("")}</ol>` : "") + (k === "own" ? PLINE("PA² =") + PLINE("Calculated: PA =", "mm") + PLINE("Measured: PA =", "mm") : `<div class="ptAns ind"><span class="wt">PA =</span> ${BX("w")} <span class="wt">mm</span>&ensp;<span class="wt">PB =</span> ${BX("w")} <span class="wt">mm</span></div>`) + PLINE("Why is ∠OAP a right angle?") + (L >= 1 ? wls(1) : ""),
      key:k === "own" ? `PA² = ${g.d}² − ${g.r}² = ${V(g.t * g.t)}, so PA = ${g.t} mm (measured: within 1 or 2 mm)` : `PA = PB = ${g.t} mm (within 1 or 2 mm)`, why:"OP is a diameter of the circle with centre M, so ∠OAP is an angle in a semicircle: 90°. A line at right angles to the radius at A is the tangent there." };
  }
  /* ---------- Q: fluency ---------- */
  function wFlu(level, i, o, used){
    const L = LVI[level], pr = () => pick([[4, 9, 6], [3, 8, 6], [2, 18, 4], [5, 12, 10], [6, 8, 4], [3, 20, 5], [4, 15, 12], [6, 10, 5]]), sq = () => pick([[4, 9, 6], [2, 18, 6], [4, 16, 8], [3, 12, 6], [5, 20, 10], [8, 18, 12], [1, 25, 5]]), mk = [
      () => { const v = rnd(5, 19); return [`PA and PB are tangents and PA = ${v} cm: PB`, v + " cm"]; },
      () => { const v = rnd(20, 70); return [`PA is a tangent, O is the centre and ∠AOP = ${v}°: ∠APO`, 90 - v + "°"]; },
      () => { const [a, b, c] = pr(); return [`chords AB and CD cross at P. PA = ${a}, PB = ${b}, PC = ${c}: PD`, V(a * b / c)]; },
      () => { const v = rnd(35, 80); return [`the angle between a tangent and a chord is ${v}°: the angle in the alternate segment`, v + "°"]; },
      () => { const v = 2 * rnd(18, 65); return [`PA and PB are tangents and ∠APB = ${v}°: ∠PAB`, (180 - v) / 2 + "°"]; },
      () => { const [a, b, t] = sq(); return [`PT is a tangent; a secant from P has PA = ${a} and PB = ${b}: PT`, V(t)]; },
      () => { const a = rnd(5, 12), b = rnd(2, a - 1); return [`two circles touch, one outside the other; the radii are ${a} cm and ${b} cm: the distance between the centres`, a + b + " cm"]; },
      () => { const v = 2 * rnd(20, 65); return [`PA and PB are tangents, O is the centre and ∠APB = ${v}°: ∠AOB`, 180 - v + "°"]; },
      () => { const [a, b, t] = sq(); return [`PT is a tangent; a secant from P has PA = ${a} and AB = ${b - a}: PT`, V(t)]; },
      () => { const t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return [`radius ${t[0]} cm, and P is ${t[2]} cm from the centre: the length of a tangent from P`, t[1] + " cm"]; },
      () => { const a = rnd(6, 13), b = rnd(2, a - 2); return [`two circles touch, one inside the other; the radii are ${a} cm and ${b} cm: the distance between the centres`, a - b + " cm"]; },
      () => { const v = rnd(100, 145); return [`the angle between a tangent and a chord is ${v}°: the angle in the alternate segment`, v + "°"]; }
    ];
    return fluCard(shuffle(mk.slice(0, L >= 2 ? 12 : L === 1 ? 9 : 7)).slice(0, 6).map(f => f()));
  }
  const span9 = q => isFull(q) ? 9 : 1;
  const TYPES = [
    { k:"A", col:"#a16207", bg:"#fefce8", n:2, title:"Angles with two tangents", desc:"A tangent is perpendicular to the radius, and the two tangents from a point are equal: a right-angled triangle, the quadrilateral OAPB, the isosceles triangle PAB, and OP. From Medium three steps or more.",
      ex:() => `∠OAP = 90°, PA = PB`, head:() => "Two tangents: find the angles.", cols:two, span:span9, make:mk(wFind("A")), card },
    { k:"B", col:"#92400e", bg:"#fffbeb", n:2, title:"Tangent lengths", desc:"The two tangents from a point are equal. Then a triangle round a circle, lengths with Pythagoras’ theorem, and at Spicy the radius of a circle in a right-angled triangle.",
      ex:() => `PA = 7 cm: PB = 7 cm`, head:() => "Two tangents: find the lengths.", cols:two, span:span9, make:mk(wFind("B")), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Which segment?", desc:"Shade the alternate segment, then name the angle that is equal to the one at the tangent. From Mild: can we use the fact here? A line that isn’t a tangent, or an angle that isn’t at the point of contact.",
      ex:() => `∠TAB = ∠ACB`, head:() => "Find the alternate segment.", cols:two, span:span9, make:mk(wSeg), card },
    { k:"D", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"The angle in the alternate segment", desc:"One step, then two: a triangle, the angle at the centre. From Medium the obtuse angle, a diameter, a parallel chord; at Spicy a cyclic quadrilateral, a line that cuts the circle, or a chord to draw in.",
      ex:() => `∠TAB = 58°: ∠ACB = 58°`, head:() => "The angle in the alternate segment.", cols:two, span:span9, make:mk(wFind("D")), card },
    { k:"E", col:"#0d9488", bg:"#f0fdfa", n:1, off:true, title:"Circles that cross", desc:"The line of centres bisects the common chord at right angles: angles first, then lengths with Pythagoras’ theorem.",
      ex:() => `OP ⊥ AB, AM = MB`, head:() => "Two circles that cross.", cols:two, span:span9, make:mk(wFind("E")), card },
    { k:"F", col:"#0f766e", bg:"#ecfdf5", n:1, off:true, title:"Circles that touch", desc:"The two centres and the point of contact are on a straight line. Outside, inside, three circles, and at Spicy one tangent to two circles.",
      ex:() => `radii 7 and 4: 11 cm, or 3 cm`, head:() => "Circles that touch.", cols:two, span:span9, make:mk(wFind("F")), card },
    { k:"G", col:"#db2777", bg:"#fdf2f8", n:1, max:4, off:true, tag:"ruler", tagCls:"extra", title:"Measure it: the same product", desc:"Before the rule: measure and multiply. Sweet: three chords through P. Mild: three secants. Medium: a secant and a tangent. Spicy: your own chords, then why it works. Drawn in mm: print at 100%.",
      ex:() => `15 × 40 = 20 × 30 = 24 × 25`, head:() => "Measure, multiply, compare.", cols:two, span:span9, make:mk(wMeas), card },
    { k:"H", col:"#c2410c", bg:"#fff7ed", n:2, title:"Which equation?", desc:"Choose or write the equation before any arithmetic. The letters change, the outside part × inside part trap is there, and sometimes a line stops before the circle, so there is no equation at all.",
      ex:() => `PA × PB = PC × PD, not PA × AB`, head:() => "Which equation is true?", cols:two, span:span9, make:mk(wEqn), card },
    { k:"I", col:"#2563eb", bg:"#eff6ff", n:2, title:"Chords that cross", desc:"PA × PB = PC × PD, with P inside the circle. Then the whole chord, a chord cut in half, and the radius of a circle or an arch.",
      ex:() => `6 × 4 = 3 × 8`, head:() => "Chords that cross inside a circle.", cols:two, span:span9, make:mk(wFind("I")), card },
    { k:"J", col:"#1d4ed8", bg:"#eef2ff", n:2, title:"Two secants", desc:"PA × PB = PC × PD, with P outside. Every length starts at P. Then the part inside the circle, and the radius when a secant goes through the centre.",
      ex:() => `4 × 9 = 3 × 12`, head:() => "Two secants from a point outside.", cols:two, span:span9, make:mk(wFind("J")), card },
    { k:"K", col:"#b45309", bg:"#fefce8", n:2, title:"A tangent and a secant", desc:"PT² = PA × PB. Then the part inside the circle, the radius, and two products in one question; at Spicy two circles that share a chord.",
      ex:() => `PT² = 4 × 9, PT = 6`, head:() => "A tangent and a secant from the same point.", cols:two, span:span9, make:mk(wFind("K")), card },
    { k:"L", col:"#be185d", bg:"#fdf2f8", n:2, title:"With x", desc:"Angles and lengths written with x: write an equation from the fact, solve it, and check. Linear equations at Medium; quadratic equations only at Spicy.", na:o => !o.levels.some(l => l === "medium" || l === "spicy"), naWhy:"Tick Medium or Spicy for this section",
      ex:() => `x(x + 5) = 6 × 4`, head:() => "Write an equation, then solve it.", cols:two, span:span9, make:mk(wFind("L")), card },
    { k:"M", col:"#0369a1", bg:"#f0f9ff", n:1, max:7, title:"Fill-the-gap proofs", desc:"Seven short proofs: equal tangents, the alternate segment, the common chord, touching circles, crossing chords, two secants, a tangent and a secant. Sweet: a few gaps and a word bank. Mild: more gaps. Medium: no bank. Spicy: whole lines to write.",
      ex:() => `△PAD ~ △PCB (AAA)`, head:() => "Prove it: fill the gaps.", cols:two, span:span9, make:mk(wProof), card },
    { k:"N", col:"#4338ca", bg:"#eef2ff", n:1, max:3, off:true, tag:"talk", tagCls:"extra", title:"Always, sometimes or never", desc:"Five claims to judge and explain, from tangents, the alternate segment and products of lengths. Good for pairs.",
      ex:() => `“Two crossing chords cut each other in half.” Sometimes`, head:() => "Always, sometimes or never true?", cols:two, span:span9, make:mk(wASN), card },
    { k:"O", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"Outside part × inside part, the parts of two chords paired up, the wrong angle of the triangle, the right angles forgotten. Circle what went wrong at Sweet and Mild; explain it from Medium. Some have no mistake.",
      ex:() => `“PA × AB = PC × CD”: start at P`, head:() => "Spot the mistake.", cols:two, span:span9, make:mk(wMist), card },
    { k:"P", col:"#047857", bg:"#ecfdf5", n:1, max:4, off:true, tag:"compass", tagCls:"extra", title:"Construct the tangents", desc:"The two tangents from a point outside, with a compass and a ruler. Sweet: the midpoint is given. Mild: the steps are given. Medium: no steps. Spicy: draw it all, then calculate the length and check. Drawn in mm: print at 100%.",
      ex:() => `the circle on OP as diameter`, head:() => "Construct the two tangents with a compass and ruler.", cols:two, span:span9, make:mk(wCons), card },
    { k:"Q", col:"#334155", bg:"#f8fafc", n:1, max:6, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no diagram: sketch one if it helps.",
      ex:() => `PA = 4, PB = 9: PT = 6`, head:() => "Quick ones.", cols:two, span:span9, make:mk(wFlu), card }
  ];
  function example(o){
    OPTS = o;
    const W = t => `<span class="w">${t}</span>`, on = k => { const e = document.getElementById("k" + k); return !!(e && e.checked); }, touch = ["A", "B", "C", "D", "E", "F"].some(on);
    const strip = (fig, head, rows) => `<div class="exStrip">${fig.replace(/width="([\d.]+)mm" height="([\d.]+)mm"/, (m, a, b) => `width="${(a * .82).toFixed(1)}mm" height="${(b * .82).toFixed(1)}mm"`)}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(r => `<div class="exLine"><span class="k">${r[0]}</span><span class="nw">${r[1]}</span>${r[2] ? W(" (" + r[2] + ")") : ""}</div>`).join("")}</div></div>`;
    if(touch || !["G", "H", "I", "J", "K"].some(on)){
      const t = 64, pts = { O:[0, 0], A:PC(1, t), B:PC(1, -t), P:[1 / Math.cos(t * D2R), 0], C:PC(1, 168) };
      const R = ownR({ tab:1, fig:{ r:1, pts, lab:["A", "B", "P", "C"], noO:true, segs:[T_("P", "A", { e1:.2 }), T_("P", "B", { e1:.2 }), C_("A", "B"), C_("A", "C"), C_("B", "C")], ang:{ g:angK("P", "A", "B", { val:52 }), x:angK("C", "A", "B", { val:64 }) } } });
      return strip(picP("jt", ownQ(1), R, "given", { maskV:{ g:"52°", x:"x" }, W:380, H:290 }), `PA and PB are tangents, touching the circle at A and B. ∠APB = 52°. Find ${Mv("x")}. One step at a time, with a reason for each.`,
        [["1", "PA = PB", "tangents from an external point are equal"], ["2", "∠PAB = (180° − 52°) ÷ 2 = 64°", "base angles of isosceles △PAB, PA = PB"], ["3", `${Mv("x")} = ∠PAB = 64°`, "angle in the alternate segment"]]);
    }
    // number sets whose small figure has room for every length
    const [ea, eb, ec, ed, eth] = pick([[6, 10, 5, 12, 42], [5, 12, 6, 10, 38], [4, 10, 5, 8, 54], [3, 8, 4, 6, 50], [5, 14, 7, 10, 42]]), z = { tab:2, kind:"use", fam:"sec", rot:0, flip:false, find:"PD", a:ea, b:eb, c:ec, d:ed, th:eth };
    const R = P4.derive(z), { a, b, c, d } = z;
    return strip(picP("spr", z, R, "given", { W:380, H:290 }), `Two secants from P. PA = ${a} cm, AB = ${b - a} cm and PC = ${c} cm. Find ${Mv("x")}, the length of PD.`,
      [["1", `PB = ${a} + ${b - a} = ${b} cm`, "every length starts at P"], ["2", "PC × PD = PA × PB", "secants from an external point"], ["3", `${c} × ${Mv("x")} = ${a} × ${b} = ${a * b}, so ${Mv("x")} = ${d} cm`, ""]]);
  }
  startPage({ title:"Tangents and Secants", paper:"Tangents and Secants", code:"Stage 5 · MA5-CIR-P-01",
    types:TYPES, levels:LV_(["one step, the usual diagram, choose the equation, a reason bank", "turned diagrams, two steps, choose the equation, a reason bank", "three steps, the radius, linear equations, reasons written", "a line to draw in, square roots, quadratic equations, lines only"]), example,
    yourTurn:n => [
      "Draw a circle with a compass and mark a point P outside it. Draw the two tangents from P and measure them. Move P further away. What changes, and what stays the same?",
      "Make up a question about two chords that cross where the answer is 6 cm. Solve it, with the reason.",
      "Draw round three coins so that each one touches the other two. Join the centres. Work out the sides of the triangle from the widths of the coins, then measure to check.",
      "Draw a circle and a tangent at A. Draw a chord AB and measure the angle between the tangent and the chord. Now mark any point C on the other side of AB and measure ∠ACB. Explain what you find.",
      "Draw a circle and mark a point P inside it. Draw the shortest chord through P. How do you know that it is the shortest?",
      "PA × PB = 36 for every secant from P. Write four pairs of whole numbers for PA and PB. How long is the tangent from P?"
    ][n % 6],
    api:{ JFIG, PROOF, PLAN_W, ePic, picP, figOf, figDone } });
