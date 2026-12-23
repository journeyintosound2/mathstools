  /* =====================================================================
     CHORDS AND ANGLES IN CIRCLES — the paper's sections
     (tools/circle-a-quiz/ws/circles.js). The order is the two teaching
     tools' tabs. Find the Centre: the parts of a circle (A), half a chord
     (B), equal chords (C), a tangent and its radius (D), find the centre
     by construction (E). Follow the Arc: which arc? (F), the angle at the
     centre (G), the same arc and the semicircle (H), cyclic
     quadrilaterals (I), angles with x (J). Then across both: fill-the-gap
     proofs (K), always, sometimes or never (L), spot the mistake (M) and
     fluency (N).
     ===================================================================== */
  const Mv = s => `<i class="mv">${s}</i>`;
  /* ---------- drawing in mm: (0, 0) is the centre, y up ---------- */
  const D2R = Math.PI / 180, PC = (r, a) => [r * Math.cos(a * D2R), r * Math.sin(a * D2R)];
  const f1 = v => v.toFixed(2);
  const mmSVG = (box, inner, cls) => `<svg class="pcPic mmPic ${cls || ""}" viewBox="${f1(box[0])} ${f1(-box[3])} ${f1(box[2] - box[0])} ${f1(box[3] - box[1])}" width="${f1(box[2] - box[0])}mm" height="${f1(box[3] - box[1])}mm">${inner}</svg>`;
  const lnS = (p, q, c, w, dash) => `<line x1="${f1(p[0])}" y1="${f1(-p[1])}" x2="${f1(q[0])}" y2="${f1(-q[1])}" stroke="${c || "#111827"}" stroke-width="${w || .5}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const dotS = (p, r, c) => `<circle cx="${f1(p[0])}" cy="${f1(-p[1])}" r="${r || .75}" fill="${c || "#111827"}"/>`;
  const cirS = (r, c, w, dash, o) => `<circle cx="${f1((o || [0, 0])[0])}" cy="${f1(-(o || [0, 0])[1])}" r="${f1(r)}" fill="none" stroke="${c || "#334155"}" stroke-width="${w || .5}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const txS = (p, s, o) => { o = o || {}; const z = o.z || 3.7; return `<text x="${f1(p[0])}" y="${f1(-p[1] + z * .34)}" font-size="${z}" text-anchor="middle" fill="${o.c || "#111827"}"${o.it ? ' font-style="italic"' : ""} stroke="#fff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">${s}</text>`; };
  const arcP = (r, a0, a1, o) => { const c = o || [0, 0], p = PC(r, a0), q = PC(r, a1); return `M${f1(c[0] + p[0])} ${f1(-c[1] - p[1])} A${f1(r)} ${f1(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${f1(c[0] + q[0])} ${f1(-c[1] - q[1])}`; };
  const arcS = (r, a0, a1, c, w, o) => `<path d="${arcP(r, a0, a1, o)}" fill="none" stroke="${c}" stroke-width="${w || .5}" stroke-linecap="round"/>`;
  const add2 = (p, q, k) => [p[0] + (k == null ? 1 : k) * q[0], p[1] + (k == null ? 1 : k) * q[1]];
  const unit2 = p => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };
  const numS = (p, n) => `<circle cx="${f1(p[0])}" cy="${f1(-p[1])}" r="2.5" fill="#fff" stroke="#111827" stroke-width=".35"/><text x="${f1(p[0])}" y="${f1(-p[1] + 1.15)}" font-size="3.3" text-anchor="middle" fill="#111827">${n}</text>`;
  const raS = (v, a, b, s) => { const u = unit2(add2(a, v, -1)), w = unit2(add2(b, v, -1)); s = s || 2.4; const p = add2(v, u, s), q = add2(p, w, s), t = add2(v, w, s); return `<path d="M${f1(p[0])} ${f1(-p[1])} L${f1(q[0])} ${f1(-q[1])} L${f1(t[0])} ${f1(-t[1])}" fill="none" stroke="#111827" stroke-width=".35"/>`; };

  /* ---------- A: the parts of a circle ---------- */
  const PNM = { radius:"radius", diameter:"diameter", chord:"chord", tangent:"tangent", secant:"secant", sector:"sector", segment:"segment", arc:"arc" };
  function partsFigs(turn, no){
    const r = 20, P = a => PC(r, a + turn), box = [-29, -29, 29, 29];
    const T = P(38), tu = unit2([-T[1], T[0]]), s1 = P(112), s2 = P(172), su = unit2(add2(s2, s1, -1));
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const ch = [P(222), P(318)], cm = mid(ch[0], ch[1]);
    const L = { radius:add2([0, 0], PC(11.5, 80 + turn)), diameter:PC(11.5, 180 + turn), chord:cm, tangent:add2(T, tu, 15.5), secant:mid(s1, s2) };
    const one = cirS(r) + lnS(P(180), P(0)) + lnS([0, 0], P(80)) + lnS(ch[0], ch[1]) + lnS(add2(T, tu, -19), add2(T, tu, 19)) + lnS(add2(s1, su, -7), add2(s2, su, 7)) + dotS([0, 0]) + dotS(T, .6)
      + Object.keys(L).map(k => numS(L[k], no[k])).join("");
    const wedge = (a0, a1) => { const p = P(a0), q = P(a1); return `<path d="M0 0 L${f1(p[0])} ${f1(-p[1])} A${r} ${r} 0 0 0 ${f1(q[0])} ${f1(-q[1])} Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width=".5" stroke-linejoin="round"/>`; };
    const seg = (a0, a1) => { const p = P(a0), q = P(a1); return `<path d="M${f1(p[0])} ${f1(-p[1])} A${r} ${r} 0 0 0 ${f1(q[0])} ${f1(-q[1])} Z" fill="#ede9fe" stroke="#6d28d9" stroke-width=".5" stroke-linejoin="round"/>`; };
    const M = { sector:PC(12.5, 45 + turn), segment:PC(15.7, 262 + turn), arc:PC(25, 150 + turn) };
    const twoF = wedge(15, 75) + seg(212, 312) + cirS(r) + arcS(r, 122 + turn, 178 + turn, "#ea580c", 1.5) + dotS([0, 0]) + dotS(P(122), .6) + dotS(P(178), .6) + Object.keys(M).map(k => numS(M[k], no[k])).join("");
    return `<div class="twoF">${mmSVG(box, one)}${mmSVG(box, twoF)}</div>`;
  }
  /* Spicy: draw them */
  function drawParts(key, turn){
    const r = 22, P = a => PC(r, a + turn), A = P(180), B = P(0), C = P(68), box = [-32, -30, 32, 30];
    const nm = (p, s) => txS(add2(p, unit2(p), 3.4), s);
    let g = cirS(r) + dotS([0, 0]) + txS([1.9, -3.1], "O");
    if(key){
      const tu = unit2([-A[1], A[0]]);
      g = `<path d="M${f1(B[0])} ${f1(-B[1])} A${r} ${r} 0 0 0 ${f1(C[0])} ${f1(-C[1])} Z" fill="#ede9fe"/>` + g + arcS(r, turn, 68 + turn, "#ea580c", 1.4) + lnS(A, B) + lnS(B, C) + lnS(A, C) + lnS(add2(A, tu, -14), add2(A, tu, 14), "#a16207") + dotS(A) + dotS(B) + dotS(C) + nm(A, "A") + nm(B, "B") + nm(C, "C") + raS(C, A, B);
      g += arcS(5, Math.min(turn, turn), 34 + turn, "#db2777", .7, A);
    }
    return mmSVG(box, g);
  }
  function wParts(level, i, o, used){
    const turn = pick([0, 90, 180, 270]) + pick([0, 8, -8]);
    if(level === "spicy"){
      return { it:{ q:"draw" + i }, full:true, cc:"parts", ask:`On this circle, centre O, draw and label: <b>a)</b> a diameter AB &ensp;<b>b)</b> a chord BC shorter than AB &ensp;<b>c)</b> the tangent at A &ensp;<b>d)</b> shade the minor segment cut off by BC &ensp;<b>e)</b> join AC and mark ∠BAC. Colour the arc that ∠BAC stands on.`,
        fig:() => drawParts(false, turn), figKey:() => drawParts(true, turn), ans:() => PLINE("The arc that ∠BAC stands on:") + PLINE("The size of ∠ACB, and the reason:") + PLINE("The angle between the tangent and AB:"),
        key:`arc BC (the minor arc); ∠ACB = 90° (angle in a semicircle); 90° (tangent ⊥ radius at the point of contact)`, why:"C can be anywhere on the circle, so yours may look different. The tangent touches the circle only at A." };
    }
    const ks = Object.keys(PNM), nos = {}; shuffle(ks.slice(0, 5)).forEach((k, j) => { nos[k] = j + 1; }); shuffle(ks.slice(5)).forEach((k, j) => { nos[k] = j + 6; });
    const byNo = ks.slice().sort((a, b) => nos[a] - nos[b]);
    const extra = level === "sweet" ? [] : ["circumference", "major arc"];
    const grid = key => `<div class="pGrid ind">${byNo.map(k => `<div class="pItem"><span class="pn">${nos[k]}</span>${key ? `<b class="dA">${PNM[k]}</b>` : `<span class="ln"></span>`}</div>`).join("")}</div>`;
    return { it:{ q:"parts" + i }, full:true, cc:"parts", ask:"Name each numbered part of the circle. O is the centre.".replace(" O is the centre.", " The dot is the centre."), fig:() => partsFigs(turn, nos),
      ans:L => (L <= 1 ? bankHTML(shuffle(ks.map(k => PNM[k]).concat(L === 1 ? extra : [])), "Choose from:") : "") + grid(false), key:grid(true), why:"A diameter is a chord through the centre. A tangent touches the circle once; a secant cuts it twice. A sector is between two radii and an arc; a segment is between a chord and an arc." };
  }
  /* ---------- B–D: chords, equal chords, tangents ---------- */
  const PLAN_W = {
    B:{ sweet:[l => hHalf(l, "AM"), l => hHalf(l, "AB")], mild:[l => hPyth(l, "dist"), l => hHalf(l, "mid"), l => hPyth(l, "radius")], medium:[l => hPyth(l, "chord"), l => hCtx(l, "pipe"), l => hPyth(l, "radius")], spicy:[l => hCtx(l, "arch"), l => hPyth(l, "chord"), l => hCtx(l, "pipe")] },
    C:{ sweet:[l => hEqual(l, "ang"), l => hEqual(l, "dist")], mild:[l => hChain(l, "ang"), l => hEqual(l, "ch")], medium:[l => hChain(l, "poly"), l => hChain(l, "base")], spicy:[l => hChain(l, "dist"), l => hCtx(l, "par")] },
    D:{ sweet:[l => hTan1(l)], mild:[l => hTan(l, "tang"), l => hTan1(l)], medium:[l => hTan(l, "len"), l => hTan(l, "tang")], spicy:[l => hTan(l, "tcho"), l => hTan(l, "len")] },
    G:{ sweet:[l => aCC(l, "C"), l => aCC(l, "O")], mild:[l => aCC(l), l => aUse(l, "iso")], medium:[l => aUse(l, "refl"), l => aUse(l, "arrow", "O"), l => aUse(l, "iso")], spicy:[l => aUse(l, "arrow", "B"), l => aUse(l, "refl", "O"), l => aUse(l, "par")] },
    H:{ sweet:[l => aSame(l), l => aSemi1(l), l => aUse(l, "semi")], mild:[l => aUse(l, "bow", "two"), l => aUse(l, "semi")], medium:[l => aUse(l, "bow", "one"), l => aUse(l, "semiD"), l => aUse(l, "semiL")], spicy:[l => aUse(l, "semiL"), l => aUse(l, "semiD"), l => aUse(l, "bow", "one")] },
    I:{ sweet:[l => yOpp1(l), l => yExt1(l), l => yUse(l, "opp")], mild:[l => yUse(l, "opp"), l => yUse(l, "ext"), l => yUse(l, "cenq", "AC")], medium:[l => yUse(l, "cenq", "O"), l => yUse(l, "isoq"), l => yUse(l, "ext")], spicy:[l => yUse(l, "diaq"), l => yUse(l, "cenq", "O"), l => yUse(l, "isoq")] },
    J:{ medium:[l => aAlg(l, "cc"), l => yAlg(l), l => aAlg(l, "same")], spicy:[l => yAlg(l), l => aAlg(l, "semi"), l => aAlg(l, "cc")] }
  };
  /* an angle written with x needs room for its label: a bigger circle */
  const JFIG = { W:480, H:370 };
  /* which of a section's kinds comes next at this level (each section keeps count) */
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  function wFind(sec){
    return (level, i, o, used) => {
      const lv = PLAN_W[sec][level] ? level : "medium", P = PLAN_W[sec][lv], c = nth(used, sec + lv);
      const it = freshIt(used, () => P[c % P.length](lv));
      if(!it) return null;
      const q = fromFind(it, sec === "J" ? { full:true, fig:() => figOf(it, JFIG), figKey:() => figDone(it, JFIG),
        ans:L => PLINE("Equation:") + PLINE("Reason:") + wls(L >= 3 ? 3 : 2) + PLINE(`${NAMEQ("x")} =`) } : null); if(lv !== level) q.level = lv; return q;
    };
  }
  /* ---------- E: find the centre ---------- */
  function centreFig(k, g, key){
    const { r, A, B, C, D, a } = g, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const nm = (p, s) => txS(add2(p, unit2(p), 3.6), s), box = k === "three" ? [-r - 9, -r - 9, r + 9, r + 9] : [-r - 7, -r - 7, r + 7, r + 7];
    let h = "";
    const bis = (p, q) => { const m = mid(p, q), u = unit2(add2(q, p, -1)), n = [-u[1], u[0]], w = Math.hypot(m[0], m[1]), t = m[0] * n[0] + m[1] * n[1] > 0 ? -1 : 1, R = Math.hypot(q[0] - p[0], q[1] - p[1]) * .62;
      const far = [m[0] + n[0] * t * (w + 7), m[1] + n[1] * t * (w + 7)], back = [m[0] - n[0] * t * 6, m[1] - n[1] * t * 6], hh = Math.sqrt(R * R - Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, 2));
      const x = [1, -1].map(s => add2(m, n, s * hh)), tick = (c, X) => { const an = Math.atan2(X[1] - c[1], X[0] - c[0]) / D2R; return arcS(R, an - 9, an + 9, "#94a3b8", .35, c); };
      return x.map(X => tick(p, X) + tick(q, X)).join("") + lnS(back, far, "#0d9488", .5, "2 1.2") + raS(m, add2(m, n, 3), q, 2); };
    if(k === "arc") h += arcS(r, a[0], a[1], "#334155", .8) + (key ? cirS(r, "#94a3b8", .35, "1.4 1.4") : "");
    else if(k !== "three" || key) h += cirS(r, k === "three" ? "#94a3b8" : "#334155", k === "three" ? .45 : .6);
    if(k === "chords" || key) h += lnS(A, B, "#7c3aed", .55) + lnS(k === "three" ? B : C, k === "three" ? C : D, "#7c3aed", .55);
    if(k === "chords" || k === "three" || key){ h += dotS(A) + dotS(B) + dotS(C) + nm(A, "A") + nm(B, "B") + nm(C, "C"); if(k !== "three" && (k === "chords" || key)) h += dotS(D) + nm(D, "D"); }
    if(key) h += bis(A, B) + (k === "three" ? bis(B, C) : bis(C, D)) + dotS([0, 0], .9, "#15803d") + txS([3, 2.4], "O", { c:"#15803d" });
    return mmSVG(box, h);
  }
  function wCentre(level, i, o, used){
    const k = { sweet:"chords", mild:"circle", medium:"arc", spicy:"three" }[level], r = rnd(22, 30) + pick([0, .5]), t = rnd(0, 359);
    let g;
    if(k === "arc"){ const s = 90 - 78 + rnd(-6, 6); g = { r, a:[s, s + 156], A:PC(r, s + 8), B:PC(r, s + 66), C:PC(r, s + 92), D:PC(r, s + 148) }; }
    else if(k === "three"){ const w = pick([[70, 95], [60, 80], [110, 120], [85, 130]]); g = { r, A:PC(r, t), B:PC(r, t + w[0]), C:PC(r, t + w[0] + w[1]) }; }
    else g = { r, A:PC(r, t), B:PC(r, t + rnd(78, 100)), C:PC(r, t + rnd(128, 142)), D:PC(r, t + rnd(222, 244)) };
    const ask = { chords:"The centre of this circle is missing. Find it from the two chords AB and CD.", circle:"The centre of this circle is missing. Draw two chords and use them to find it.", arc:"This is the edge of a piece of a broken plate. Find the centre of the plate, then complete the circle with your compass.", three:"Three campsites are at A, B and C. A water tank must be the same distance from all three. Find where it goes, then draw the circle through A, B and C." }[k];
    const steps = [k === "circle" || k === "arc" ? `Draw two chords, AB and CD${k === "arc" ? ", with their ends on the edge" : ""}.` : k === "three" ? "Draw AB and BC." : null, `Construct the perpendicular bisector of ${k === "three" ? "AB" : "each chord"}${k === "three" ? ", then of BC" : ""}.`, `Mark ${k === "three" ? "the point" : "the centre"} O where the two bisectors cross.`, k === "arc" || k === "three" ? "Put the compass point on O and draw the circle." : null].filter(Boolean);
    const ans = L => (L <= 1 ? `<ol class="stepsP ind">${steps.map(s => `<li>${s}</li>`).join("")}</ol>` : "") + `<div class="ptAns ind"><span class="wt">${k === "three" ? "Distance from O to A, B and C:" : "Radius:"}</span> ${BX("w")} <span class="wt">mm</span></div>` + PLINE("Why does it work?") + (L >= 1 ? wls(1) : "");
    return { it:{ q:"centre" + i + r + t }, full:true, side:true, cc:"wsCentre", ask, fig:() => centreFig(k, g, false), figKey:() => centreFig(k, g, true), ans,
      key:`the radius is ${V(r)} mm (within 1 or 2 mm)`, why:`The perpendicular bisector of a chord passes through the centre, so the centre is on both bisectors: where they cross.${k === "three" ? " AB and BC are chords of the circle through A, B and C, and O is the same distance from all three points." : k === "circle" || k === "arc" ? " Any two chords that aren’t parallel will do." : ""}` };
  }
  /* ---------- F: which arc? ---------- */
  function wArc(level, i, o, used){
    const K = { sweet:["arc", "kind", "twin", "arc"], mild:["twin", "cen", "thru"], medium:["cen", "thru", "twin"], spicy:["thru", "cen", "twin"] }[level], c = nth(used, "F" + level), t = K[c % K.length];
    const it = freshIt(used, () => aAsk(level, t)), s = it.steps[0], x = it.mq.items[0], nm = F2.ANGN(x), right = stripT(s.opts.find(q => q.ok).h);
    const base = { full:false, fig:() => picP("fta", it.mq, it.R, "n0"), figKey:() => picP("fta", it.mq, it.R, it.stop === "n0" ? "a0" : it.stop) };
    if(t === "arc" || t === "thru") return Object.assign(fromMC(it, base), { ask:`Colour the arc that ${nm} stands on, and name it.${t === "thru" ? " Use three letters: the ends, with a point on the arc between them." : ""}`, ans:L => ALINE(`${nm} stands on the arc`) + (L >= 2 ? PLINE("How do you know?") : ""), key:right, why:wq(s.why()) });
    if(t === "twin") return Object.assign(fromMC(it, base), { ask:`Colour the arc that ${nm} stands on. Then name another angle that stands on the same arc.`, ans:L => PLINE("∠") + (L >= 1 ? PLINE("What do you know about the two angles?") : ""), key:`${right}, on the arc ${[x.a, x.b].sort().join("")}. The two angles are equal.`, why:wq(s.why()) });
    if(t === "cen") return Object.assign(fromMC(it, base), { ask:`Colour the arc that ${nm} stands on. Then mark the angle at the centre that stands on the same arc.`, ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">∠AOB, less than 180°</span> <span class="cw">reflex ∠AOB</span></div>` + (L >= 2 ? PLINE("How do you know?") : ""), key:right, why:wq(s.why()) });
    return Object.assign(fromMC(it, base), { ask:"Is ∠ACB an angle at the centre, an angle at the circumference, or neither?", ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">at the centre</span> <span class="cw">at the circumference</span> <span class="cw">neither</span></div>` + PLINE("Why?"), key:right, why:wq(s.why()) });
  }
  /* ---------- K: fill-the-gap proofs ---------- */
  /* [[n:words]] is a gap from level n on (0 Sweet … 2 Medium). At Spicy the lines marked ! are the student's to write. */
  const ringR = (deg, o) => { const pts = { O:[0, 0] }; Object.keys(deg).forEach(k => { pts[k] = PC(1, deg[k]); }); return ownR({ tab:o.tab || 2, fig:Object.assign({ r:1, pts, lab:Object.keys(pts) }, o) }); };
  const CHs = (...a) => a.map(s => [s[0], s[1], { c:"ch" }]), RAs = (...a) => a.map(s => [s[0], s[1], { c:"rad" }]);
  const angK = (v, a, b, o) => Object.assign({ v, a, b, val:1, show:"given" }, o || {});
  const PROOF = {
    perp:{ eng:"ftc", t:"The perpendicular from the centre to a chord bisects the chord.", given:"O is the centre of the circle and OM ⊥ AB. Prove that AM = MB.",
      R:() => { const p = F1.chordPts(1, .52, Math.sqrt(1 - .52 * .52), pick([0, 180, 12])); return ownR({ tab:2, fig:{ r:1, pts:p, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }]].concat(RAs("OA", "OB")), ra:[["M", "O", "B"]] } }); },
      first:"Join OA and OB.", L:["In △OMA and △OMB:", "∠OMA = ∠OMB = [[0:90°]] ([[2:OM ⊥ AB]])", "!OA = [[1:OB]] ([[0:equal radii]])", "!OM = [[2:OM]] ([[0:common side]])", "∴ △OMA ≡ △[[1:OMB]] ([[0:RHS]])", "!∴ AM = [[0:MB]] ([[1:matching sides of congruent triangles]])"], end:"The perpendicular from the centre [[0:bisects]] the chord.", more:["SSS", "tangent"] },
    mid:{ eng:"ftc", t:"The line from the centre to the midpoint of a chord is perpendicular to the chord.", given:"O is the centre of the circle and M is the midpoint of the chord AB. Prove that OM ⊥ AB.",
      R:() => { const p = F1.chordPts(1, .52, Math.sqrt(1 - .52 * .52), pick([0, 180, -12])); return ownR({ tab:2, fig:{ r:1, pts:p, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }]].concat(RAs("OA", "OB")), tick:[["A", "M", 1], ["M", "B", 1]] } }); },
      first:"Join OA and OB.", L:["In △OMA and △OMB:", "!OA = OB ([[0:equal radii]])", "AM = [[0:MB]] ([[2:M is the midpoint of AB]])", "!OM = OM ([[0:common side]])", "∴ △OMA ≡ △[[1:OMB]] ([[0:SSS]])", "!∴ ∠OMA = ∠[[1:OMB]] ([[1:matching angles of congruent triangles]])", "∠OMA + ∠OMB = [[0:180°]] ([[2:angles on a straight line]])", "!∴ ∠OMA = [[0:90°]]"], end:"OM is [[1:perpendicular]] to AB.", more:["RHS", "360°"] },
    equal:{ eng:"ftc", t:"Equal chords subtend equal angles at the centre.", given:"O is the centre of the circle and AB = CD. Prove that ∠AOB = ∠COD.",
      R:() => { const t = pick([10, 25, 200]); return ringR({ A:t, B:t + 78, C:t + 170, D:t + 248 }, { segs:CHs("AB", "CD").concat(RAs("OA", "OB", "OC", "OD")), tick:[["A", "B", 1], ["C", "D", 1]] }); },
      first:"", L:["In △OAB and △OCD:", "OA = OC ([[0:equal radii]])", "!OB = [[0:OD]] ([[1:equal radii]])", "!AB = [[0:CD]] ([[2:given]])", "∴ △OAB ≡ △[[1:OCD]] ([[0:SSS]])", "!∴ ∠AOB = ∠[[1:COD]] ([[1:matching angles of congruent triangles]])"], end:"Equal chords subtend [[0:equal]] angles at the centre.", more:["RHS", "twice"] },
    centre:{ eng:"fta", t:"The angle at the centre is twice the angle at the circumference standing on the same arc.", given:"∠AOB and ∠APB stand on the same arc AB. PQ is a diameter. Prove that ∠AOB = 2 × ∠APB.",
      R:() => ringR({ P:100, A:222, B:325, Q:280 }, { segs:CHs("PA", "PB", "PQ").concat(RAs("OA", "OB")), ang:{ a:angK("P", "A", "O"), b:angK("P", "O", "B") } }), mask:{ a:"x", b:"y" },
      first:"Let ∠OPA = x and ∠OPB = y.", L:["OA = OP ([[0:equal radii]])", "!∴ ∠OAP = [[0:x]] ([[1:base angles of isosceles △OAP]])", "∠AOQ = x + x = [[0:2x]] ([[1:exterior angle of △OAP]])", "!In the same way, ∠BOQ = [[0:2y]]", "∠AOB = 2x + 2y = 2([[1:x + y]])", "!∠APB = [[2:x + y]]", "∴ ∠AOB = [[0:2]] × ∠APB"], end:"The angle at the centre is [[0:twice]] the angle at the circumference standing on the same [[2:arc]].", more:["equal to", "90°"] },
    semi:{ eng:"fta", t:"An angle in a semicircle is a right angle.", given:"AB is a diameter of the circle, centre O. C is on the circle. Prove that ∠ACB = 90°.",
      R:() => { const c = pick([58, 118, 70]); return ringR({ A:180, B:0, C:c }, { segs:CHs("AB", "AC", "CB"), dia:true }); },
      first:"", L:["AB is a straight line through O, so ∠AOB = [[0:180°]]", "∠AOB and ∠ACB stand on the same [[1:arc]] AB", "!∴ ∠AOB = [[0:2]] × ∠ACB ([[1:angle at the centre is twice the angle at the circumference]])", "!∴ ∠ACB = ½ × [[0:180°]] = [[0:90°]]"], end:"An angle in a [[0:semicircle]] is a [[2:right angle]].", more:["360°", "45°"] },
    same:{ eng:"fta", t:"Angles standing on the same arc are equal.", given:"C and D are on the circle, and ∠ACB and ∠ADB stand on the same arc AB. Prove that ∠ACB = ∠ADB.",
      R:() => ringR({ A:215, B:325, C:58, D:126 }, { segs:CHs("CA", "CB", "DA", "DB").concat([["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }]]) }),
      first:"Join OA and OB.", L:["∠AOB = [[0:2]] × ∠ACB ([[0:angle at the centre is twice the angle at the circumference]])", "!∠AOB = 2 × ∠[[0:ADB]] ([[2:the same reason]])", "!∴ 2 × ∠ACB = 2 × ∠[[1:ADB]]", "∴ ∠ACB = ∠[[1:ADB]]"], end:"Angles standing on the same [[0:arc]] are [[0:equal]].", more:["180°", "chord"] },
    cyc:{ eng:"fta", t:"The opposite angles of a cyclic quadrilateral add to 180°.", given:"ABCD is a cyclic quadrilateral in a circle, centre O. Prove that ∠BAD + ∠BCD = 180°.",
      R:() => ringR({ A:98, B:192, C:238, D:338 }, { segs:CHs("AB", "BC", "CD", "DA").concat(RAs("OB", "OD")), ang:{ a:angK("A", "B", "D"), c:angK("C", "B", "D") } }), mask:{ a:"x", c:"y" },
      first:"Join OB and OD. Let ∠BAD = x and ∠BCD = y.", L:["The angle at O standing on the same arc as x is [[0:2x]] ([[0:angle at the centre is twice the angle at the circumference]])", "!The other angle at O, standing on the same arc as y, is [[0:2y]] ([[2:the same reason]])", "2x + 2y = [[0:360°]] ([[1:angles at a point]])", "!∴ x + y = [[0:180°]]"], end:"The opposite angles of a cyclic quadrilateral [[1:add to 180°]].", more:["90°", "x"] },
    ext:{ eng:"fta", t:"An exterior angle of a cyclic quadrilateral is equal to the interior angle at the opposite corner.", given:"ABCD is a cyclic quadrilateral. CDE is a straight line. Prove that ∠ADE = ∠ABC.",
      R:() => { const R = ringR({ A:75, B:165, C:222, D:328 }, { segs:CHs("AB", "BC", "CD", "DA"), noO:true, ang:{ e:angK("D", "A", "E"), b:angK("B", "A", "C") } }), P = R.fig.pts, u = unit2(add2(P.D, P.C, -1)); P.E = add2(P.D, u, .62); delete P.O; R.fig.lab = ["A", "B", "C", "D", "E"]; R.fig.segs.push(["D", "E", { c:"ink" }]); return R; }, mask:{ e:" ", b:" " },
      first:"", L:["∠ABC + ∠ADC = [[0:180°]] ([[0:opposite angles of a cyclic quadrilateral]])", "!∠ADE + ∠ADC = [[0:180°]] ([[1:angles on a straight line]])", "!∴ ∠ADE = ∠[[0:ABC]]"], end:"The exterior angle is equal to the [[1:interior]] angle at the [[2:opposite]] corner.", more:["360°", "BCD"] }
  };
  const PRLV = { sweet:["perp", "semi", "same", "equal"], mild:["equal", "centre", "ext", "mid"], medium:["centre", "cyc", "mid", "same"], spicy:["cyc", "centre", "perp", "ext"] };
  /* the letters x and y in italics, points upright */
  const prT = s => String(s).replace(/(^|[^A-Za-z&;<\/])(2?)([xy])(?![A-Za-z])/g, (m, a, n, l) => `${a}${n}${Mv(l)}`);
  const gapsOf = (s, L) => [...s.matchAll(/\[\[(\d):([^\]]+)\]\]/g)].filter(m => +m[1] <= L).map(m => m[2]);
  const lineP = (s, L, key) => prT(s.replace(/^!/, "").replace(/\[\[(\d):([^\]]+)\]\]/g, (m, n, w) => +n > L ? w : key ? `{{${w}}}` : `{{_${w.length}}}`)).replace(/\{\{_(\d+)\}\}/g, (m, n) => +n <= 5 ? `<span class="gp s"></span>` : +n <= 16 ? `<span class="gp m"></span>` : `<span class="gp l"></span>`).replace(/\{\{(.+?)\}\}/g, '<b class="gK">$1</b>');
  function wProof(level, i, o, used){
    const c = nth(used, "K" + level), list = PRLV[level], k = list.slice(c % list.length).concat(list).find(x => !used.has("P:" + x)) || list[c % list.length]; used.add("P:" + k);
    const P = PROOF[k], R = P.R(), V0 = P.mask || {};
    const body = (L, key) => {
      const g = [...new Set(P.L.concat(P.end).flatMap(s => gapsOf(s, Math.min(L, 2))))];
      let h = !key && L <= 1 ? bankHTML(shuffle(g.concat(L === 0 ? P.more.slice(0, 1) : P.more).filter((x, j, a) => a.indexOf(x) === j)).map(prT), "Words and values for the gaps:") : "";
      if(P.first) h += `<div class="pfL in ind">${prT(P.first)}</div>`;
      const own = !key && L >= 3;
      h += P.L.map(s => own && s[0] === "!" ? `<div class="pfL ind"><span class="ln"></span></div>` : `<div class="pfL ind">${lineP(s, Math.min(L, 2), key)}</div>`).join("");
      return h + `<div class="pfL end ind">${lineP(P.end, Math.min(L, 2), key)}</div>`;
    };
    return { it:{ q:"proof" + k }, full:true, side:true, cc:"wsProof", ask:`${prT(P.given)}`, fig:() => picP(P.eng, ownQ(R.tab), R, "given", { maskV:V0, W:360, H:300 }),
      ans:L => (L >= 3 ? `<div class="hintP ind">Some lines are missing. Write each one, with its reason in brackets.</div>` : "") + body(L, false), key:`<div class="pfK">${body(2, true)}</div>`, why:"" };
  }
  /* ---------- L: always, sometimes or never ---------- */
  function wASN(level, i, o, used){
    const li = LVI[level], all = [...TRUE_CH, ...TRUE_AR, ...TRUE_CY], ok = b => b.l <= li && b.l >= li - 1 && !used.has("T:" + b.t);
    const pk = bank => shuffle(bank.filter(ok)), sets = [pk(TRUE_CH), pk(TRUE_AR), pk(TRUE_CY)], rows = [];
    for(let j = 0; rows.length < 5 && j < 30; j++){ const s = sets[j % 3]; if(s.length) rows.push(s.shift()); }
    shuffle(all.filter(ok)).forEach(b => { if(rows.length < 5 && !rows.includes(b)) rows.push(b); });
    if(rows.length < 3) return null;
    rows.forEach(b => used.add("T:" + b.t));
    const tbl = key => `<table class="tblP asnT ind"><tr><th class="tq">Claim</th><th class="ta">Circle one</th><th class="tw">${li === 0 ? "How do you know?" : "Why? For S, say when."}</th></tr>` + rows.map(b => `<tr><td class="tq">${wq(b.t)}</td><td class="ta"><span class="asn">${["A", "S", "N"].map((x, j) => key && j === b.a ? `<b class="hitA">${x}</b>` : `<span>${x}</span>`).join("")}</span></td><td class="tw">${key ? wq(b.y) : ""}</td></tr>`).join("") + `</table>`;
    return { it:{ q:"asn" + rows.map(b => b.t).join() }, full:true, cc:"wsTbl", ask:"Is each claim <b>A</b>lways, <b>S</b>ometimes or <b>N</b>ever true?", fig:"", body:() => tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"" };
  }
  /* ---------- M: spot the mistake ---------- */
  function wMist(level, i, o, used){
    const lv = level === "sweet" ? "mild" : level, K = [aMis, yMis, hMis], c = nth(used, "M");
    const it = freshIt(used, () => K[c % 3](lv)), s = it.steps[0], ok = s.opts.find(x => x.ok).h, fine = /^Nothing is wrong/.test(ok);
    const ask = it.q.replace(/Is (\w+) right\? If not, what went wrong\?$/, (m, w) => LVI[level] >= 2 ? `Is ${w} right? If not, say what went wrong and fix it.` : `What went wrong?`);
    const q = fromMC(it, { ask:L => L <= 1 ? it.q.replace(/Is (\w+) right\? If not, what went wrong\?$/, "Is $1 right? If not, what went wrong?") : ask, fix:true, writeAt:2, writeW:"What went wrong?", writeN:1 });
    const ans0 = q.ans; q.ans = L => ans0(L) + (L >= 2 ? PLINE("Fix it:") : "");
    q.key = `<b>${ok}</b>`; q.why = s.why();
    return q;
  }
  /* ---------- N: fluency ---------- */
  function wFlu(level, i, o, used){
    const L = LVI[level], e = () => 2 * rnd(20, 80), mk = [
      () => { const v = e(); return [`angle at the centre ${v}°: angle at the circumference, same arc`, v / 2 + "°"]; },
      () => { const v = rnd(18, 85); return [`angle at the circumference ${v}°: angle at the centre, same arc`, 2 * v + "°"]; },
      () => { const v = rnd(56, 124); return [`cyclic quadrilateral, one angle ${v}°: the opposite angle`, 180 - v + "°"]; },
      () => { const v = rnd(20, 75); return [`angle in a semicircle; another angle of the triangle is ${v}°: the third angle`, 90 - v + "°"]; },
      () => { const v = 2 * rnd(3, 15); return [`O is the centre, OM ⊥ AB and AB = ${v} cm: AM`, v / 2 + " cm"]; },
      () => { const v = rnd(62, 118); return [`cyclic quadrilateral, an exterior angle of ${v}°: the interior angle at the opposite corner`, v + "°"]; },
      () => { const v = rnd(22, 78); return [`two angles standing on the same arc, one is ${v}°: the other`, v + "°"]; },
      () => { const v = e(); return [`∠AOB = ${v}°: the reflex angle AOB`, 360 - v + "°"]; },
      () => { const t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return [`radius ${t[2]} cm, a chord ${t[0]} cm from the centre: the length of the chord`, 2 * t[1] + " cm"]; },
      () => { const v = 2 * rnd(95, 140); return [`reflex angle at the centre ${v}°: angle at the circumference, same arc`, v / 2 + "°"]; }
    ];
    const parts = shuffle(mk.slice(0, L >= 2 ? 10 : L === 1 ? 8 : 7)).slice(0, 6).map(f => f());
    const row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${wq(p[0])}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.join() }, full:true, cc:"drl", ask:"Quick ones: no reasons needed.", fig:"", body:() => `<div class="fGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const span9 = q => isFull(q) ? 9 : 1;
  const TYPES = [
    { k:"A", col:"#475569", bg:"#f8fafc", n:1, max:3, title:"The parts of a circle", desc:"Two circles with eight numbered parts to name: radius, diameter, chord, tangent, secant, arc, sector, segment. A word bank at Sweet and Mild. At Spicy a blank circle: draw and label the parts.",
      ex:() => `a chord through the centre: a diameter`, head:() => "The parts of a circle.", cols:two, span:span9, make:mk(wParts), card },
    { k:"B", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Half a chord", desc:"The perpendicular from the centre bisects a chord. Sweet: halve it. From Mild: chord, radius and distance with Pythagoras’ theorem. Water in a pipe and the arch of a bridge from Medium.",
      ex:() => `radius 10, OM = 6: AM = 8, AB = 16`, head:() => "The perpendicular from the centre bisects the chord.", cols:two, span:span9, make:mk(wFind("B")), card },
    { k:"C", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Equal chords", desc:"Equal chords subtend equal angles at the centre and are the same distance from it. Then isosceles triangles, a regular polygon in a circle, and two parallel chords.",
      ex:() => `AB = CD: ∠AOB = ∠COD, OM = ON`, head:() => "Equal chords.", cols:two, span:span9, make:mk(wFind("C")), card },
    { k:"D", col:"#a16207", bg:"#fefce8", n:1, title:"A tangent and its radius", desc:"A tangent is perpendicular to the radius at the point where it touches. An angle, then a length with Pythagoras’ theorem, then a tangent with a chord.",
      ex:() => `∠OTP = 90° (tangent ⊥ radius)`, head:() => "A tangent is perpendicular to the radius.", cols:two, span:span9, make:mk(wFind("D")), card },
    { k:"E", col:"#0d9488", bg:"#f0fdfa", n:1, max:4, off:true, tag:"compass", tagCls:"extra", title:"Find the centre (construction)", desc:"The perpendicular bisectors of two chords cross at the centre. Sweet: the chords are drawn. Mild: draw your own. Medium: a piece of a broken plate. Spicy: the circle through three points. Drawn in mm: print at 100%.",
      ex:() => `two chords, two bisectors, one centre`, head:() => "Find the centre with a compass and ruler.", cols:two, span:span9, make:mk(wCentre), card },
    { k:"F", col:"#ea580c", bg:"#fff7ed", n:2, title:"Which arc?", desc:"Follow the arms of an angle to the arc it stands on: colour it and name it. Then another angle on the same arc, and the angle at the centre that goes with it (sometimes the reflex angle).",
      ex:() => `∠ACB stands on the arc AB`, head:() => "Which arc does the angle stand on?", cols:two, span:span9, make:mk(wArc), card },
    { k:"G", col:"#2563eb", bg:"#eff6ff", n:2, title:"The angle at the centre", desc:"The angle at the centre is twice the angle at the circumference standing on the same arc. From Mild with isosceles triangles; from Medium the reflex angle and the crossed arrowhead.",
      ex:() => `∠AOB = 110°: ∠ACB = 55°`, head:() => "The angle at the centre is twice the angle at the circumference.", cols:two, span:span9, make:mk(wFind("G")), card },
    { k:"H", col:"#1d4ed8", bg:"#eef2ff", n:2, title:"The same arc, and the semicircle", desc:"Angles standing on the same arc are equal, and an angle in a semicircle is 90°. Two steps from Mild; lengths with Pythagoras’ theorem from Medium.",
      ex:() => `AB is a diameter: ∠ACB = 90°`, head:() => "Angles on the same arc, and the semicircle.", cols:two, span:span9, make:mk(wFind("H")), card },
    { k:"I", col:"#047857", bg:"#ecfdf5", n:2, title:"Cyclic quadrilaterals", desc:"Opposite angles add to 180°, and an exterior angle is equal to the interior angle at the opposite corner. Then with the centre, a diameter, or two equal sides.",
      ex:() => `∠A = 102°: ∠C = 78°`, head:() => "Cyclic quadrilaterals.", cols:two, span:span9, make:mk(wFind("I")), card },
    { k:"J", col:"#be185d", bg:"#fdf2f8", n:2, title:"Angles with x", desc:"Angles written with x: write an equation from the angle fact, solve it, and check. Medium and Spicy only.", na:o => !o.levels.some(l => l === "medium" || l === "spicy"), naWhy:"Tick Medium or Spicy for this section",
      ex:() => `(3x + 10)° + (2x + 20)° = 180°`, head:() => "Write an equation, then solve it.", cols:two, span:span9, make:mk(wFind("J")), card },
    { k:"K", col:"#0369a1", bg:"#f0f9ff", n:1, max:8, title:"Fill-the-gap proofs", desc:"Eight short proofs: the perpendicular from the centre, the midpoint of a chord, equal chords, the angle at the centre, the semicircle, the same arc, opposite angles and the exterior angle. Sweet: a few gaps and a word bank. Mild: more gaps. Medium: no bank. Spicy: whole lines to write.",
      ex:() => `OA = OB (equal radii)`, head:() => "Prove it: fill the gaps.", cols:two, span:span9, make:mk(wProof), card },
    { k:"L", col:"#4338ca", bg:"#eef2ff", n:1, max:3, off:true, tag:"talk", tagCls:"extra", title:"Always, sometimes or never", desc:"Five claims to judge and explain, from chords, angles on an arc and cyclic quadrilaterals. Good for pairs.",
      ex:() => `“A parallelogram is cyclic.” Sometimes`, head:() => "Always, sometimes or never true?", cols:two, span:span9, make:mk(wASN), card },
    { k:"M", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"Doubled instead of halved, the wrong angle at the centre, opposite angles made equal, the whole chord used instead of half. Circle what went wrong at Sweet and Mild; explain it from Medium. Some have no mistake.",
      ex:() => `“∠ACB = 2 × 110°”: halve it, don’t double it`, head:() => "Spot the mistake.", cols:two, span:span9, make:mk(wMist), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, max:6, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no diagram: sketch one if it helps.",
      ex:() => `centre 84°: circumference 42°`, head:() => "Quick ones.", cols:two, span:span9, make:mk(wFlu), card }
  ];
  function example(o){
    OPTS = o;
    const W = t => `<span class="w">${t}</span>`, on = k => { const e = document.getElementById("k" + k); return !!(e && e.checked); }, arcs = ["F", "G", "H", "I", "J", "K", "M"].some(on);
    const strip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(r => `<div class="exLine"><span class="k">${r[0]}</span><span class="nw">${r[1]}</span>${W(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
    if(arcs || !["A", "B", "C", "D", "E"].some(on)){
      const R = ringR({ A:215, B:325, C:80 }, { segs:CHs("CA", "CB").concat(RAs("OA", "OB"), [["A", "B", { c:"ch" }]]), ang:{ g:angK("A", "O", "B", { val:35 }), x:angK("C", "A", "B", { val:55 }) } });
      return strip(picP("fta", ownQ(2), R, "given", { maskV:{ g:"35°", x:"x" }, W:340, H:290 }).replace(/width="([\d.]+)mm" height="([\d.]+)mm"/, (m, a, b) => `width="${(a * .82).toFixed(1)}mm" height="${(b * .82).toFixed(1)}mm"`), `O is the centre and ∠OAB = 35°. Find ${Mv("x")}. One step at a time, with a reason for each.`,
        [["1", "∠OBA = 35°", "base angles of isosceles △OAB, OA = OB"], ["2", "∠AOB = 180° − 2 × 35° = 110°", "angle sum of △OAB"], ["3", `${Mv("x")} = ½ × 110° = 55°`, "angle at the centre is twice the angle at the circumference standing on the same arc"]]);
    }
    const p = F1.chordPts(10, 6, 8, 0), R = ownR({ tab:2, fig:{ r:10, pts:p, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }], ["O", "A", { c:"rad" }]], ra:[["M", "O", "B"]], len:{ OA:Lg("O", "A", "M", 10, "given"), OM:Lg("O", "M", "A", 6, "given") } } });
    return strip(picP("ftc", ownQ(2), R, "given", { W:340, H:290 }).replace(/width="([\d.]+)mm" height="([\d.]+)mm"/, (m, a, b) => `width="${(a * .82).toFixed(1)}mm" height="${(b * .82).toFixed(1)}mm"`), "O is the centre, OM ⊥ AB, the radius is 10 cm and OM = 6 cm. Find the chord AB.",
      [["1", "AM² = 10² − 6² = 64, so AM = 8 cm", "Pythagoras’ theorem"], ["2", "AB = 2 × 8 = 16 cm", "perpendicular from the centre bisects the chord"]]);
  }
  startPage({ title:"Chords and Angles in Circles", paper:"Chords and Angles in Circles", code:"Stage 5 · MA5-CIR-P-01",
    types:TYPES, levels:LV_(["one step, the usual diagram, a reason bank", "turned and flipped, two steps, a reason bank", "the reflex angle, extra lines, reasons written", "a line to draw in, algebra, several facts, lines only"]), example,
    yourTurn:n => [
      "Draw a circle with a compass and mark an arc AB. Draw three different angles at the circumference that stand on it, and measure them. What do you notice?",
      "Make up a question about a cyclic quadrilateral where the answer is 73°. Solve it, with a reason for every step.",
      "Fold a paper circle in half, open it, and fold it in half another way. Where do the folds cross? Why?",
      "Draw a circle and a diameter AB. Mark any point C on the circle and measure ∠ACB. Move C and measure again. Explain what you find.",
      "Draw a circle and a chord. How far is the chord from the centre? Draw a longer chord. Is it closer to the centre or further away?",
      "Which quadrilaterals are always cyclic: square, rectangle, rhombus, parallelogram, kite, isosceles trapezium? Sketch each one in a circle, or explain why it can’t be."
    ][n % 6],
    api:{ JFIG, PROOF, PLAN_W, ePic, picP, figOf, figDone, aAlg, yAlg } });
