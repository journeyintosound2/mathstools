  /* =====================================================================
     SIMILAR FIGURES AND SCALE DRAWINGS — the paper's sections
     (tools/geo-a-quiz/ws/ss.js). The order is the teaching tool's tabs:
     same shape? (A), always similar? (B), enlarge it on a grid (C), the
     scale factor and the angles (D), match the corners (E), find a missing
     side (F), in context (G), measure a plan printed to scale (H), scale
     drawings by calculation (I), spot the mistake (J), areas and volumes
     (K, Path, off) and fluency (L, off). The figures come from the
     quizzes' makers and the tool's engine; the paper adds a grid to draw
     the enlargement on, a plan printed at its real size, and frames that
     fade by level.
     ===================================================================== */
  const at = (L, i, list) => list[i % list.length];
  const Bx = c => BX(c || "");
  const OPC = `<span class="opc" title="× or ÷"></span>`;
  const dirW = (v, a, b) => v >= 0 ? a : b;
  /* ---------- A: same shape? ---------- */
  function wSame(level, i, o, used){
    const K = { sweet:[sPick, sMult, sSimYN], mild:[sPick, sMult, sSimYN], medium:[sMult, sSimYN], spicy:[sSimYN, sMult] }[level];
    const it = freshIt(used, () => at(level, i, K)(level === "spicy" ? "medium" : level));
    const s = it.steps[0];
    return fromItem(it, { fig:mmPic(it.pic, 82, 34), ans:s.t === "mc" ? (L => answerOf(it, L, { why:LVI[level] >= 1 })) : undefined, work:s.t === "fields" && LVI[level] >= 2 ? 1 : 0 });
  }
  /* ---------- B: always similar? ---------- */
  function wAlways(level, i, o, used){
    const it = freshIt(used, () => (i % 2 && level !== "sweet" ? sTest : sAlways)(level));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 70, 34) : "", ans:L => answerOf(it, L, { why:true }) });
  }
  /* ---------- C: enlarge a shape on a printed grid ---------- */
  function wDraw(level, i, o, used){
    let g = null;
    if(level === "spicy" && i % 2 === 0){
      for(let t = 0; t < 60 && !g; t++){ const sh = pick(["rect", "i556", "rtrap"]), k = RAT(2), P = latShape(sh, rnd(0, 7)), v = placeOnGrid(P, k, { inside:true }); if(v){ const q = { tab:2, sh, ori:0, k, v }; g = { q, R:derive(q) }; } }
    }
    for(let t = 0; !g || (used.has("C" + JSON.stringify(g.q.v)) && t < 20); t++) g = gen2(level);
    used.add("C" + JSON.stringify(g.q.v));
    const R = g.R, k = R.k, rays = LVI[level] === 0, A0 = R.P[0], L0 = R.L[0], I0 = [A0[0] * k.v, A0[1] * k.v];
    const gO = { P:R.P, L:R.L, k, rays, W:OPTS.density === "roomy" ? 92 : 80, H:OPTS.density === "roomy" ? 70 : 60, paper:true };
    const fig = GF.grid(gO).svg, figKey = GF.grid(Object.assign({}, gO, { image:true })).svg;
    const ab = v => vs(Math.abs(v));
    const ans = L => L <= 1
      ? `<div class="ptAns ind"><span class="wt">${L0} is</span> ${Bx("s")} <span class="wt">${dirW(A0[0], "right", "left")},</span> ${Bx("s")} <span class="wt">${dirW(A0[1], "up", "down")} from O, so ${L0}′ is</span> ${Bx("s")} <span class="wt">${dirW(A0[0], "right", "left")},</span> ${Bx("s")} <span class="wt">${dirW(A0[1], "up", "down")}.</span></div>`
      : "";
    return { it:{ q:"draw" + JSON.stringify(g.q.v), ctx:"" }, cc:"", side:false, ask:`Enlarge the shape ${R.L.join("")} from the centre O with a scale factor of ${KS(k)}. Draw the image and label it ${R.L.map(l => l + "′").join("")}.`
      + (rays ? " The rays from O are drawn for you." : ""), fig, figKey, ans,
      key:`${L0} is ${ab(A0[0])} ${dirW(A0[0], "right", "left")}, ${ab(A0[1])} ${dirW(A0[1], "up", "down")} from O, so ${L0}′ is ${ab(I0[0])} ${dirW(A0[0], "right", "left")}, ${ab(I0[1])} ${dirW(A0[1], "up", "down")}.`,
      why:`Every corner moves along its ray from O to ${k.v > 1 ? `${kPlain(k)} times` : "half"} as far. The image is the same shape: its sides are × ${kPlain(k)} and its angles are the same.` };
  }
  /* ---------- D: the scale factor and the angles ---------- */
  function wKAng(level, i, o, used){
    const K = [sEnlK, sEnlSide, sAngle];
    const it = freshIt(used, () => at(level, i, K)(level));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 64, 46) : "" });
  }
  /* ---------- E: match the corners ---------- */
  function wMatch(level, i, o, used){
    const K = { sweet:[sMatch, sStmt], mild:[sStmt, sSide, sMatch], medium:[sStmt, sK3, sSide], spicy:[sRead, sStmt, sK3] }[level];
    const it = freshIt(used, () => at(level, i, K)(level));
    return fromItem(it, { side:false, fig:it.pic ? mmPic(it.pic, 84, 40) : "" });
  }
  /* ---------- F: find a missing side (the frames fade) ---------- */
  function wSide(level, i, o, used){
    const it = freshIt(used, () => kX(level, { unk:i % 2 ? "small" : "big" })), R = it.R, op = R.unkIn === 2 ? "×" : "÷", u = R.u || "";
    const ans = L => L === 0
      ? `<div class="ptAns ind">${KV} = ${Bx("s")} ÷ ${Bx("s")} = ${Bx("w")}</div><div class="ptAns ind">${XV} = ${Bx("s")} ${OPC} ${Bx("s")} = ${Bx("w")} <span class="wd tl">${u}</span></div><div class="hintP ind">Write × or ÷ in the circle.</div>`
      : L === 1 ? `<div class="ptAns ind">${KV} = ${Bx("w")}</div><div class="ptAns ind">${XV} = ${Bx("w")} <span class="wd tl">${u}</span></div>`
      : wls(2) + PLINE("x =", u);
    return { it, cc:"", side:true, ask:`The two ${figWord(R)} are similar. Find ${XV}.`, fig:mmPic(it.pic, 70, 44), ans,
      key:`${KV} = ${vs(R.p2)} ÷ ${vs(R.p1)} = ${kPlain(R.k)}; ${XV} = ${vs(R.known)} ${op} ${kPlain(R.k)} = ${R.ansT}${u ? " " + u : ""}`, why:xWhy(R) };
  }
  /* ---------- G: in context ---------- */
  function wCtx(level, i, o, used){
    const K = { sweet:[() => kCtx("sweet", "photo"), () => kCtx("sweet", "shadow")], mild:[() => kCtx("mild"), () => kCirc("mild"), () => kCtx("mild", "shadow")],
      medium:[() => kCtx("medium", "nest"), () => kCtx("medium", "cross"), () => kCirc("medium"), () => kCtx("medium", "ramp"), () => kBack("medium")],
      spicy:[() => kCtx("spicy", "nest"), () => kCtx("spicy", "cross"), () => kBack("spicy"), () => kCtx("spicy", "ramp")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 66, 46) : "", work:LVI[level] >= 2 ? 3 : 2 });
  }
  /* ---------- H: measure a plan printed at its real size ---------- */
  function wPlan(level, i, o, used){
    let g = null;
    for(let t = 0; !g || (used.has("H" + g.pid + g.e.k) && t < 20); t++) g = gen5(level, { pids:level === "sweet" ? ["yard", "house"] : ["yard", "house", "map"], minL:1.5, any100:true });
    used.add("H" + g.pid + g.e.k);
    const L = g.L, n = g.n, rt = g.rt, P = g.P, w = P.u === "km" ? "map" : "plan";
    const po = { plan:P, n, edge:g.e, scale:true, bar:true, scaleText:ratioText(n), barLab:barLabOf(g), s:10, paper:true, bw:OPTS.bw };
    const fig = GF.plan(po).svg, figKey = GF.plan(Object.assign({}, po, { answer:true, lenLabel:`${vs(L)} cm` })).svg;
    const Lv = LVI[level];
    const ans = Lv0 => Lv0 <= 1
      ? `<div class="ptAns ind"><span class="wt">On the ${w}:</span> ${Bx("w")} <span class="wd tl">cm</span></div><div class="ptAns ind"><span class="wt">In real life:</span> ${Bx("w")} × ${vs(n)} = ${Bx("w")} <span class="wd tl">cm</span> = ${Bx("w")} <span class="wd tl">${rt.u}</span></div>`
      : wls(2) + PLINE(`On the ${w}:`, "cm") + PLINE("In real life:", rt.u);
    /* Medium and Spicy: a second length, measured the same way (not marked on the plan) */
    const e2 = Lv >= 2 ? pick(P.edges.filter(e => !e.diag && e.k !== g.e.k && Math.abs(Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) - L) > .2)) : null;
    const L2 = e2 ? Math.round(Math.hypot(e2.b[0] - e2.a[0], e2.b[1] - e2.a[1]) * 100) / 100 : 0, rt2 = e2 ? realText(L2 * n, P.u) : null;
    return { it:{ q:"plan" + g.pid + g.e.k + n, ctx:"" }, cc:"", side:false, full:true, ask:`Use a ruler to measure ${g.e.name} (the thick line) on this ${w}. The ${w} is drawn to a scale of ${ratioText(n)}. How long is it in real life?`
      + (e2 ? ` Then measure ${e2.name} and work out its real length the same way.` : ""), fig, figKey, ans,
      key:`${vs(L)} cm on the ${w}; ${vs(L)} × ${vs(n)} = ${vs(L * n)} cm = ${rt.t}` + (e2 ? `. ${cap(e2.name)}: ${vs(L2)} cm × ${vs(n)} = ${rt2.t}` : ""), why:`${ratioText(n)}: 1 cm on the ${w} stands for ${vs(n)} cm in real life. ${vs(L)} × ${vs(n)} = ${vs(g.cm)} cm` + (rt.u === "cm" ? "." : `, and ${toU(g.cm, rt.u)}.`) };
  }
  /* ---------- I: scale drawings by calculation ---------- */
  function wScale(level, i, o, used){
    const K = { sweet:[dMeans, dReal, dUnits, dWhich], mild:[dReal, dDrawn, dUnits, dMeans], medium:[dReal, dDrawn, dScale, dChoose, dUnits], spicy:[dScale, dDrawn, dArea, dChoose, dReal] }[level];
    const it = freshIt(used, () => at(level, i, K)(level));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 62, 44) : "", work:it.steps[0].t === "fields" && LVI[level] >= 1 ? 2 : 0 });
  }
  /* ---------- J: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = [() => sMis(level === "sweet" ? "mild" : level), () => kMis(level === "sweet" ? "mild" : level), () => dMis(level)];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 60, 44) : "", ans:L => answerOf(it, L) + PLINE("Fix it:") });
  }
  /* ---------- K: areas and volumes of similar figures (Path, MA5-GEO-P-01) ---------- */
  const AV = { tri:"triangles", photo:"photos", garden:"garden beds", flag:"flags", lawn:"lawns", sail:"shade sails", box:"boxes", cup:"cups", tank:"water tanks", jar:"jars", statue:"statues" };
  function wArea(level, i, o, used){
    const kinds = { sweet:["areaF"], mild:["areaF", "volF"], medium:["areaF", "volF", "areaB"], spicy:["areaB", "volB", "areaF", "volF"] }[level];
    let q = null;
    for(let t = 0; t < 40 && (!q || used.has("K" + JSON.stringify(q))); t++){ q = SS.makeQ6({ t6q:at(level, i + t, kinds) }); }
    used.add("K" + JSON.stringify(q));
    const nm = AV[q.ctx] || "figures", k = q.k, kp = kPlain(k);
    if(q.kind === "areaF") return { it:{ q:"av" + JSON.stringify(q), ctx:"" }, cc:"", side:false, ask:`Two ${nm} are similar. Every length of the second is ${kp} times the matching length of the first. The first has an area of ${vs(q.A1)} cm². What is the area of the second?`,
      fig:"", ans:L => (L >= 2 ? wls(2) : `<div class="ptAns ind">Area × ${Bx("s")}<sup>2</sup> = × ${Bx("s")}</div>`) + PLINE("Area =", "cm²"), key:`${vs(q.A1)} × ${kp}² = ${vs(q.A1)} × ${vs(k.v * k.v)} = ${vs(q.A2)} cm²`,
      why:`If the lengths are × k, the area is × k² (both the length and the width are × k). Not × ${kp}: that would be ${vs(q.A1 * k.v)} cm².` };
    if(q.kind === "volF") return { it:{ q:"av" + JSON.stringify(q), ctx:"" }, cc:"", side:false, ask:`Two ${nm} are similar. Every length of the second is ${kp} times the matching length of the first. The first holds ${vs(q.V1)} cm³. What is the volume of the second?`,
      fig:"", ans:L => (L >= 2 ? wls(2) : `<div class="ptAns ind">Volume × ${Bx("s")}<sup>3</sup> = × ${Bx("s")}</div>`) + PLINE("Volume =", "cm³"), key:`${vs(q.V1)} × ${kp}³ = ${vs(q.V1)} × ${vs(k.v ** 3)} = ${vs(q.V2)} cm³`,
      why:`If the lengths are × k, the volume is × k³ (length, width and height are all × k).` };
    if(q.kind === "areaB") return { it:{ q:"av" + JSON.stringify(q), ctx:"" }, cc:"", side:false, ask:`Two similar ${nm} have areas of ${vs(q.A1)} cm² and ${vs(q.A2)} cm². A side of the first is ${vs(q.s1)} cm. How long is the matching side of the second?`,
      fig:"", ans:L => wls(L >= 2 ? 3 : 2) + PLINE("Side =", "cm"), key:`k² = ${vs(q.A2)} ÷ ${vs(q.A1)} = ${q.b * q.b}/${q.a * q.a}, so k = ${q.b}/${q.a}; ${vs(q.s1)} × ${q.b}/${q.a} = ${vs(q.s2)} cm`,
      why:`The areas are × k², so k² = ${vs(q.A2)} ÷ ${vs(q.A1)} and k is its square root. Then the side × k.` };
    return { it:{ q:"av" + JSON.stringify(q), ctx:"" }, cc:"", side:false, ask:`Two similar ${nm} have volumes of ${vs(q.V1)} cm³ and ${vs(q.V2)} cm³. The first is ${vs(q.h1)} cm tall. How tall is the second?`,
      fig:"", ans:L => wls(3) + PLINE("Height =", "cm"), key:`k³ = ${vs(q.V2)} ÷ ${vs(q.V1)} = ${q.b ** 3}/${q.a ** 3}, so k = ${q.b}/${q.a}; ${vs(q.h1)} × ${q.b}/${q.a} = ${vs(q.h2)} cm`,
      why:`The volumes are × k³, so k is the cube root of ${vs(q.V2)} ÷ ${vs(q.V1)}. Then the height × k.` };
  }
  /* ---------- L: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3;
      let p;
      if(kind === 0){ const a = rnd(2, 9) * 2, k = pick([1.5, 2.5, 3, 4]); p = { q:`${a} × ${vs(k)} =`, a:vs(a * k) }; }
      else if(kind === 1){ const a = rnd(2, 9), k = pick([2, 3, 4, 1.5]), b = a * k; if(!isInt(b * 10)) continue; p = { q:`k from ${a} to ${vs(b)}:`, a:vs(k) }; }
      else { const n = pick([50, 100, 200, 250, 500]), c = rnd(2, 9); p = { q:`1 : ${n}, ${c} cm =`, a:realText(c * n, "m").t }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick scale factors and scales (no calculator).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"Same shape?",
      desc:"A photo and three copies: one multiplied, one with the same amount added to each side, one stretched. Which is the same shape (pictures at Sweet, numbers after), the two multipliers, and is it similar with the reason.",
      ex:() => `4 by 6 → 8 by 12: both × 2`, head:() => "Same shape?", cols:two, make:mk(wSame), card },
    { k:"B", col:"#0f766e", bg:"#ecfeff", n:2, title:"Always similar?",
      desc:"Are all squares (circles, rectangles, rhombuses, isosceles triangles) similar? Two triangles or rectangles from their sides: are they similar? With the reason.",
      ex:() => `all squares: yes; all rectangles: no`, head:() => "Always similar?", cols:two, make:mk(wAlways), card },
    { k:"C", col:"#047857", bg:"#ecfdf5", n:2, title:"Enlarge it on a grid",
      desc:"A shape and a centre O on a printed grid: draw the enlargement (k = 2 with the rays drawn at Sweet; 3 or ½ at Mild; 1.5 at Medium; O inside the shape at Spicy). A frame for one corner's steps at Sweet and Mild. The key draws the image.",
      ex:() => `A is 2 right, 1 up; A′ is 4 right, 2 up`, head:() => "Enlarge it.", cols:two, make:mk(wDraw), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"The scale factor and the angles",
      desc:"An enlargement drawn on a grid: its scale factor (a reduction is less than 1), a side of the image, and an angle of the image (it stays the same).",
      ex:() => `k = 6 ÷ 3 = 2; the angles don't change`, head:() => "The scale factor and the angles.", cols:two, make:mk(wKAng), card },
    { k:"E", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Match the corners",
      desc:"Two similar figures, turned (and flipped from Mild): which corner matches, the similarity statement with the corners in matching order (△ABC ~ △QRP), which side matches, k from the sides, and reading a statement with no picture.",
      ex:() => `△ABC ~ △QRP`, head:() => "Match the corners.", cols:two, make:mk(wMatch), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:2, title:"Find a missing side",
      desc:"Two similar triangles or quadrilaterals: find the scale factor from the pair of sides you know, then x (× k on the second figure, ÷ k going back). A frame for every step at Sweet (with a circle for × or ÷), boxes at Mild, lines at Medium and Spicy.",
      ex:() => `k = 15 ÷ 10 = 1.5; x = 8 × 1.5 = 12`, head:() => "Find x.", cols:two, make:mk(wSide), card },
    { k:"G", col:"#be123c", bg:"#fff1f2", n:2, title:"In context",
      desc:"An enlarged photo and shadows (Sweet), circles (Mild), a triangle inside a triangle, crossed lines and a ramp (Medium and Spicy), working backwards.",
      ex:() => `a 1.5 m stick, a 2 m shadow; a 12 m shadow: 9 m`, head:() => "In context.", cols:two, make:mk(wCtx), card },
    { k:"H", col:"#a16207", bg:"#fefce8", n:1, title:"Measure the plan",
      desc:"A backyard, a unit or a national park map printed at its real size (print at 100%): measure the thick line with a ruler, then use the scale for the real length. A frame at Sweet and Mild; a second length to find at Medium and Spicy.",
      ex:() => `3 cm × 200 = 600 cm = 6 m`, head:() => "Measure the plan.", cols:() => 1, span:() => 9, make:mk(wPlan), card },
    { k:"I", col:"#b45309", bg:"#fffbeb", n:2, title:"Scale drawings",
      desc:"What 1 : 200 means, plan to real life and real life to the plan (change the units!), a scale as a ratio (1 cm stands for 5 m → 1 : 500), find the scale, choose a scale that fits the page, maps in km, real areas from a plan.",
      ex:() => `6 m = 600 cm; 600 ÷ 200 = 3 cm`, head:() => "Scale drawings.", cols:two, make:mk(wScale), card },
    { k:"J", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: the same amount added instead of multiplied, the angles multiplied too, corners out of order, DB used instead of the whole side AB, centimetres called metres, dividing instead of multiplying. Circle what went wrong, then fix it.",
      ex:() => `+3 cm to each side? Not similar`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"K", col:"#7c3aed", bg:"#faf5ff", n:2, off:true, tag:"Path", tagCls:"extra", title:"Areas and volumes (Path)",
      desc:"MA5-GEO-P-01: lengths × k, areas × k², volumes × k³; and backwards, k from the areas (a square root) or the volumes (a cube root).",
      ex:() => `k = 3: area × 9, volume × 27`, head:() => "Areas and volumes of similar figures.", cols:two, make:mk(wArea), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick ones: 8 × 1.5, k from 4 to 10, 1 : 200 for 3 cm.",
      ex:() => `8 × 1.5 = 12`, head:() => "Quick scale factors and scales.", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a 1.5 m stick casts a 2 m shadow. At the same time a tree casts a 12 m shadow. How tall is the tree?</span></div>`
      + `<div class="exLine"><span class="k">SIMILAR?</span>${W("The stick and the tree stand straight up and the sun's rays are parallel, so the two triangles have the same angles: they are similar.")}</div>`
      + `<div class="exLine"><span class="k">MATCH</span>${W("Shadow with shadow, height with height:")} <span class="nw">2 ↔ 12</span>${W(",")} <span class="nw">1.5 ↔ <i class="mv">x</i></span></div>`
      + `<div class="exLine"><span class="k">SCALE FACTOR</span><span class="nw"><i class="mv">k</i> = 12 ÷ 2 = 6</span>${W(": the tree's triangle is 6 times as big.")}</div>`
      + `<div class="exLine"><span class="k">MULTIPLY</span><span class="nw"><i class="mv">x</i> = 1.5 × 6 = 9 m</span>${W(". Check: 9 ÷ 1.5 = 6, the same scale factor.")}</div></div></div>`;
  }
  startPage({ title:"Similar Figures and Scale Drawings", paper:"Similar Figures and Scale Drawings", code:"Stage 5 · MA5-GEO-C-01",
    types:TYPES, levels:LV_(["whole-number k, the same way round, frames, 1 : 100", "½ and 1.5, turned, 1 : 200 and 1 : 250", "3/2 and 4/3, turned and flipped, contexts, km", "two steps, backwards, no pictures, areas, mistakes"]), example,
    yourTurn:n => [
      `Draw a rectangle 3 cm by 2 cm. Draw one that is similar to it and one that isn't, and explain the difference.`,
      `Make up a "find x" question with two similar triangles whose scale factor is 1.5, and solve it.`,
      `Measure your desk. Choose a scale and draw a plan of it.`,
      `Is every square similar to every other square? Is every rectangle? Explain.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wSame, wAlways, wDraw, wKAng, wMatch, wSide, wCtx, wPlan, wScale, wMis, wArea, wFlu } });
