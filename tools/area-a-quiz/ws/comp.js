  /* =====================================================================
     COMPOSITE AREAS — the paper's sections (tools/area-a-quiz/ws/comp.js).
     The order is the teaching tool's (Cut It Up): missing lengths (A), cut
     it up and add (B), parts of circles (C), shapes with curves (D), shaded
     areas (E), paths and borders (F), plans and costs (G), which working?
     (H), spot the mistake (I), back to a length (J), design it on a grid
     (K, off) and fluency (L, off). The shapes come from the tool's own
     engine, drawn to scale.
     ===================================================================== */
  const cuP = (q, step, o) => picP("ciu", q, step, Object.assign({ aria:"The shape for this question" }, o || {}));
  const SUBN = ["₁", "₂", "₃", "₄", "₅"];
  /* a frame for the working: at Sweet a box for every number; at Mild a line for each part */
  function frameA(it, L, u){
    const W = it.R.M.ways[0], G = CU.groupsOf(W), many = W.parts.length > 1;
    const miss = distinct((W.miss || []).map(m => `${m.how}`));
    let h = "";
    if(it.R.M.diam) h += FRL("r", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lineEl("sh"), UNP(it.R.u));
    if(!many) return h + (L === 0 ? FRL("A", gaps(CU.fmT(W.parts[0]) || W.parts[0].fm)) : "");
    G.forEach(g => { h += FRL(g.nm, L === 0 ? `${gaps(g.t)} = ${BX("w")}` : lineEl(), UNP(u)); });
    return h;
  }
  const picShape = (it, o) => () => cuP(it.mq, "shape", Object.assign({ set:it.set }, o || {}));
  const picDone = (it, o) => () => cuP(it.mq, "ans", Object.assign({ set:{ ans:"pi" } }, o || {}));
  /* ---------- A: missing lengths ---------- */
  function wMissA(level, i, o, used){
    const it = freshIt(used, () => { const x = cMiss(level === "spicy" ? "medium" : level); return x && x.R.M.ways[0].parts.length === 2 ? x : null; }), m = it.R.M.ways[0].miss[0], L0 = LVI[level];
    const kk = () => OPTS.density === "roomy" ? .78 : 1, fig = () => `<div class="twoF">${cuP(it.mq, "shape", { W:300, H:190, k:kk() })}<span class="arrP">→</span>${cuP(it.mq, "apart", { hide:{}, W:330, H:200, k:kk() })}</div>`;
    return fromF(it, { full:true, ask:`This shape has been cut into pieces. How long is the edge marked <b class="cUnk">?</b>`, fig, cc:"wsMiss",
      frame:L => FRL("", L === 0 ? `${m.how.replace(/\d+(\.\d+)?/g, () => BX("s"))} = ${BX("s")} <span class="unP">${it.R.u}</span>` : lineEl()), ans:L => (L <= 1 ? FRL("?", `${m.how.replace(/\d+(\.\d+)?/g, () => BX("s"))} = ${BX("s")}`, UNP(it.R.u)) : wls(1) + `<div class="mrow ind"><span class="cUnk mpre">?</span>= <span class="ln sh"></span>${UNP(it.R.u)}</div>`),
      key:`<span class="cUnk">?</span> = ${m.how} = <b>${vsN(m.v)}</b> ${it.R.u}`, whyKey:"Look for lengths that line up: two short sides together are as long as the side across from them." });
  }
  /* ---------- B: cut it up and add ---------- */
  function wCutB(level, i, o, used){
    const pool = level === "sweet" ? [["L"], ["house"], ["T"]] : level === "mild" ? [["U"], ["step"], ["corner", "house"], ["L"]] : level === "medium" ? [["corner"], ["barn"], ["step", "L2"], ["arrow"]] : [["arrow"], ["barn"], ["corner"], ["step"]];
    const it = freshIt(used, () => { const q = cuS(level, at(level, i, pool)); if(!q) return null; const R = CU.derive(q); if(R.M.ways[0].box) return null; return AREA(cuModel(q, R, { cat:"ca-add", level, e:R.tot, unit:U2q(R), key:"cu:" + q.f, q:"Find the area of this shape.", pic:"x", why:() => cuWork(R) })); });
    const u = U2q(it.R), n = it.R.M.ways[0].parts.length;
    return fromF(it, { ask:L => level === "sweet" ? "This shape has been cut into two pieces. Find each area, then add." : `Draw your cuts on the shape. Then find its area.`,
      fig:() => cuP(it.mq, level === "sweet" ? "ans" : "shape", level === "sweet" ? { v:{ tot:false, known:[] } } : {}), figKey:picDone(it),
      frame:L => L === 0 ? frameA(it, 0, u) : [...Array(n)].map((_, j) => FRL("A" + SUBN[j], lineEl(), UNP(u))).join(""), lines:L => L <= 1 ? 1 : L + 1 });
  }
  /* ---------- C, D: parts of circles, and shapes with curves ---------- */
  const PARTLV = { sweet:["semi", "quad"], mild:["quad", "sector", "semi"], medium:["sector", "semi"], spicy:["sector"] }, CURVLV = { sweet:["window", "slice"], mild:["window", "stadium", "slice"], medium:["stadium", "cone", "slice"], spicy:["flower", "three", "cone"] };
  const wCirc = (fn, LVS) => (level, i, o, used) => {
    const f = at(level, i, LVS[level]), it = freshIt(used, () => { const x = fn(level, f); if(x) x.key = "cu:" + f + (x.form || ""); return x; }), u = U2q(it.R);
    return fromF(it, { fig:picShape(it), figKey:fn === cPart ? (() => cuP(it.mq, "shape", { v:{ tot:true }, set:{ ans:"pi" }, H:230 })) : picDone(it), frame:L => frameA(it, L, u), lines:L => L <= 1 ? 1 : L });
  };
  /* ---------- E, F: shaded areas, paths ---------- */
  const TAKEP = { sweet:["csq", "ring"], mild:["ring", "csq", "corners"], medium:["corners", "bites", "tris", "sqc"], spicy:["leaf", "sqc", "bites"] };
  function wTakeE(level, i, o, used){
    const f = at(level, i, TAKEP[level]), it = freshIt(used, () => { const x = cTake(level, f); if(x) x.key = "cu:" + f + (x.form || ""); return x; }), u = U2q(it.R);
    return fromF(it, { fig:picShape(it, { H:f === "ring" ? 245 : 205 }), figKey:picDone(it, { H:f === "ring" ? 245 : 205 }), frame:L => frameA(it, L, u), lines:L => L <= 1 ? 1 : L });
  }
  function wPathF(level, i, o, used){
    const it = freshIt(used, () => { const x = cPath(level), p = x && x.mq.p; if(!x || p.w / p.b < .24) return null; x.key = "path" + (p.outer ? 1 : 0); return x; }), u = U2q(it.R), ot = it.mq.p.outer;
    return fromF(it, { fig:picShape(it), figKey:picDone(it), frame:L => FRL(ot ? "Inside" : "Outside", L === 0 ? `${BX("s")} by ${BX("s")}` : lineEl(), UNP(it.R.u)) + frameA(it, L, u), lines:L => L <= 1 ? 1 : L });
  }
  /* ---------- G: plans and costs ---------- */
  const CTXP = { sweet:["turf"], mild:["turf", "tiles", "pool"], medium:["pool", "glass", "stage", "tiles"], spicy:["paint", "lawn", "glass"] };
  function wCtxG(level, i, o, used){
    const c = at(level, i, CTXP[level]), it = freshIt(used, () => { const x = cCtx(level, c); if(x) x.key = "ctx:" + c; return x; }), q = it.mq, plan = c === "turf" || c === "tiles";
    const sk = `<div class="drawBox sk"></div>`;
    return fromF(it, { full:true, cc:"wsCtx", fig:plan ? (() => cuP(q, "shape")) : (() => sk), figKey:() => cuP(q, "ans", { set:{ ans:"both", dp:2 } }), ask:paperText(it.q) + (plan ? "" : " Draw a sketch first."), lines:L => L <= 1 ? 2 : L === 2 ? 3 : 4 });
  }
  /* ---------- H, I: which working?, spot the mistake ---------- */
  function wWhichH(level, i, o, used){ const it = freshIt(used, () => cWork(level === "spicy" ? "medium" : level)); return fromMC(it, { fig:() => cuP(it.mq, "shape", { H:it.mq.f === "ring" ? 245 : 205 }) }); }
  function wMisI(level, i, o, used){ const it = freshIt(used, () => cMis(level === "sweet" ? "mild" : level)); return fromMC(it, { fix:true, fig:it.pic ? (() => mmSc(it.pic, SCALE())) : "" }); }
  /* ---------- J: back to a length ---------- */
  function wBackJ(level, i, o, used){ const it = freshIt(used, () => cBack(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:it.pic ? (() => mmSc(it.pic, SCALE())) : "", lines:L => L <= 1 ? 2 : 3 }); }
  /* ---------- K: design it, on a centimetre grid ---------- */
  function gridK(ex){ const W = 16, H = 8, c = 10; let s = `<svg class="mmGrid" viewBox="-1 -1 ${W * c + 2} ${H * c + 2}" width="${W * c + 2}mm" height="${H * c + 2}mm">`; for(let x = 0; x <= W; x++) s += `<line x1="${x * c}" y1="0" x2="${x * c}" y2="${H * c}"/>`; for(let y = 0; y <= H; y++) s += `<line x1="0" y1="${y * c}" x2="${W * c}" y2="${y * c}"/>`; return s + (ex || "") + `</svg>`; }
  const DES = {
    sweet:{ q:"two rectangles joined together", A:[18, 20, 24, 16] },
    mild:{ q:"a rectangle and a triangle", A:[15, 18, 24, 21] }, medium:{ q:"a rectangle with a triangle cut out of it", A:[12, 15, 20] }, spicy:{ q:"three different shapes", A:[24, 30] } };
  /* one answer for the key: worked out, then drawn */
  function exDesign(level, A){
    const P = [], pt = a => a.map(p => p.map(v => v * 10).join(",")).join(" ");
    if(level === "sweet"){ for(let w = 3; w <= 7; w++) for(let h = 2; h <= 4; h++){ const r = A - w * h; for(let b = 1; b < w; b++) if(r > 0 && r % b === 0 && r / b <= 4){ const a = r / b; P.push({ s:[[1, 1], [1 + w, 1], [1 + w, 1 + h], [1 + b, 1 + h], [1 + b, 1 + h + a], [1, 1 + h + a]], t:`${w} × ${h} + ${b} × ${a} = ${A}` }); } } }
    if(level === "mild"){ for(let w = 2; w <= 6; w++) for(let h = 2; h <= 4; h++){ const r = 2 * (A - w * h); if(r > 0 && r % w === 0 && r / w <= 4 && r / w >= 2){ const t = r / w; P.push({ s:[[1, 1 + t], [1 + w / 2, 1], [1 + w, 1 + t], [1 + w, 1 + t + h], [1, 1 + t + h]], t:`${w} × ${h} + ½ × ${w} × ${t} = ${A}` }); } } }
    if(level === "medium"){ for(let w = 4; w <= 7; w++) for(let h = 3; h <= 6; h++){ const r = 2 * (w * h - A); if(r > 0 && r % w === 0 && r / w < h && r / w >= 1){ const t = r / w; P.push({ s:[[1, 1], [1 + w / 2, 1 + t], [1 + w, 1], [1 + w, 1 + h], [1, 1 + h]], t:`${w} × ${h} − ½ × ${w} × ${t} = ${A}` }); } } }
    if(level === "spicy"){ for(let w = 3; w <= 6; w++) for(let h = 2; h <= 4; h++) for(let t = 1; t <= 3; t++) for(let b = 1; b <= 4; b++){ const r = A - w * h - w * t / 2; if(r > 0 && r === b * h) P.push({ s:[[1, 1 + t], [1 + w / 2, 1], [1 + w, 1 + t], [1 + w + b, 1 + t], [1 + w + b, 1 + t + h], [1, 1 + t + h]], t:`${w} × ${h} + ½ × ${w} × ${t} + ${b} × ${h} = ${A}` }); } }
    const e = P.length ? pick(P) : null; return e ? { svg:`<polygon class="exS" points="${pt(e.s)}"/>`, t:e.t } : null;
  }
  function wDesignK(level, i, o, used){
    let A, e = null; for(let t = 0; t < 40 && !e; t++){ A = pick(DES[level].A); e = exDesign(level, A); }
    const ask = level === "sweet" ? `Each square is 1 cm². Draw an L-shape or a T-shape with an area of exactly ${A} cm². Then draw a different one.`
      : level === "mild" ? `Each square is 1 cm². Draw a shape made from a rectangle and a triangle, with an area of exactly ${A} cm². Then draw a different one.`
      : level === "medium" ? `Each square is 1 cm². Draw a rectangle with a triangle cut out of it, so that an area of exactly ${A} cm² is left. Then draw a different one.`
      : `Each square is 1 cm². Draw one shape made from at least three pieces, two of them not the same kind, with an area of exactly ${A} cm². Then draw a different one.`;
    return { it:{ q:ask }, full:true, cc:"wsGridK", ask, fig:() => gridK(), figKey:() => gridK(e.svg), ans:() => PLINE("How do you know?"), key:`Many answers. One is ${e.t}.`, why:"" };
  }
  /* ---------- L: fluency ---------- */
  function wFluL(level, i, o, used){
    const mkP = [() => { const w = rnd(3, 9), h = rnd(3, 9); return { q:`Triangle, base ${w} cm, height ${h} cm:`, a:`${vsN(w * h / 2)} cm²` }; }, () => { const r = rnd(2, 9); return { q:`Circle, radius ${r} m, in terms of π:`, a:`${r * r}π m²` }; }, () => { const r = 2 * rnd(1, 5); return { q:`Semicircle, radius ${r} cm, in terms of π:`, a:`${r * r / 2}π cm²` }; },
      () => { const r = 2 * rnd(1, 5); return { q:`Quarter circle, radius ${r} m, in terms of π:`, a:`${r * r / 4}π m²` }; }, () => { const a = rnd(3, 6), b = a + rnd(1, 5), h = 2 * rnd(1, 4); return { q:`Trapezium, sides ${a} and ${b} cm, height ${h} cm:`, a:`${(a + b) * h / 2} cm²` }; }, () => { const l = rnd(5, 9), b = rnd(3, 5), w = rnd(1, 2); return { q:`${l} by ${b} with a path ${w} wide around it, outside:`, a:`${l + 2 * w} by ${b + 2 * w}` }; }];
    return fluP(shuffle(mkP.map(f => f())));
  }
  const TYPES = [
    { k:"A", col:"#db2777", bg:"#fdf2f8", n:1, title:"Missing lengths", desc:"The whole shape and its pieces: find the edge that isn’t marked. L, T and U shapes and steps.",
      ex:() => `12 − 7 = 5 m`, head:() => "Find the length that isn’t marked.", cols:two, make:mk(wMissA), card },
    { k:"B", col:"#ea580c", bg:"#fff7ed", n:2, title:"Cut it up, then add", desc:"Sweet: the cuts are drawn, with a frame for each piece. From Mild: draw your own cuts. Rectangles, triangles and trapeziums.",
      ex:() => `A = 5 × 9 + 6 × 3 = 63 cm²`, head:() => "Cut the shape into pieces you know, then add.", cols:two, make:mk(wCutB), card },
    { k:"C", col:"#2563eb", bg:"#eff6ff", n:2, title:"Parts of circles", desc:"Semicircles, quarter circles and sectors. A radius or a diameter. Decimals at Sweet and Mild; answers in terms of π mixed in from Medium.",
      ex:() => `¼ × π × 6² = 9π ≈ 28.3 cm²`, head:() => "Find the area of this part of a circle.", cols:two, make:mk(wCirc(cPart, PARTLV)), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Shapes with curves", desc:"A rectangle with a semicircle, a running track, a cone shape, and a square with a semicircle on each side at Spicy.",
      ex:() => `8 × 5 + ½ × π × 4² = 40 + 8π`, head:() => "Find the area of the whole shape.", cols:two, make:mk(wCirc(cCurve, CURVLV)), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Shaded areas", desc:"Find the whole, then take away the part that isn’t shaded: a circle out of a square, a ring, corners cut out, and a leaf at Spicy.",
      ex:() => `10² − π × 5² = 100 − 25π`, head:() => "Find the shaded area.", cols:two, make:mk(wTakeE), card },
    { k:"F", col:"#0d9488", bg:"#f0fdfa", n:1, title:"Paths and borders", desc:"The path is on both sides, so its width is added (or taken away) twice.",
      ex:() => `(9 + 2 × 2) by (6 + 2 × 2)`, head:() => "Paths and borders.", cols:two, make:mk(wPathF), card },
    { k:"G", col:"#a16207", bg:"#fefce8", n:1, title:"Plans and costs", desc:"Turf, tiles, a pool path, window glass, a stage, a lawn and a wall to paint. From Mild some have no picture: a box to sketch in.",
      ex:() => `51 m² at $15 a square metre: $765`, head:() => "Plans and costs.", cols:two, make:mk(wCtxG), card },
    { k:"H", col:"#4338ca", bg:"#eef2ff", n:1, off:true, tag:"talk", tagCls:"extra", title:"Which working?", desc:"Four lines of working: circle the one that gives the area. The others are the common mistakes.",
      ex:() => `6 × 6 + ½ × 6 × 3`, head:() => "Which working gives the area?", cols:two, make:mk(wWhichH), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"The corner counted twice, the diameter used for the radius, the path added on one side only, tins rounded down. Circle what went wrong, then fix it.",
      ex:() => `½ × π × 10²? 10 is the diameter`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisI), card },
    { k:"J", col:"#be185d", bg:"#fdf2f8", n:2, title:"Back to a length", desc:"The area is given (exactly, in terms of π): find a radius, a height, an angle or the width of a path. Medium and Spicy only.", na:o => !o.levels.some(l => l === "medium" || l === "spicy"), naWhy:"Tick Medium or Spicy for this section",
      ex:() => `½πr² = 18π: r² = 36, r = 6`, head:() => "Work backwards from the area.", cols:two, make:mk((l, i, o, u) => wBackJ(LVI[l] < 2 ? "medium" : l, i, o, u)), card },
    { k:"K", col:"#15803d", bg:"#f0fdf4", n:1, max:4, off:true, tag:"open", tagCls:"extra", title:"Design it", desc:"A centimetre grid (true size): draw two different shapes with a given area. Many answers; the key draws one.",
      ex:() => `an L-shape with an area of 20 cm²`, head:() => "Design your own shape.", cols:() => 1, make:mk(wDesignK), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick areas in words, with no picture: sketch one if it helps.",
      ex:() => `quarter circle, radius 6: 9π`, head:() => "Quick areas.", cols:() => 1, make:mk(wFluL), card }
  ];
  function example(){
    const q = { tab:2, f:"window", p:{ w:8, h:5 }, u:"cm" };
    let pic0 = ""; try{ pic0 = picP("ciu", q, "ans", { set:{ ans:"pi" }, maxW:38, k:.8 }); } catch(e){}
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">CUT</span>${W("A rectangle, and a semicircle on top. The diameter is 8 cm, so r = 4 cm.")}</div>`
      + `<div class="exLine"><span class="k">EACH PART</span><span class="nw">A₁ = 8 × 5 = 40</span>&emsp;<span class="nw">A₂ = ½ × π × 4² = 8π</span></div>`
      + `<div class="exLine"><span class="k">ADD</span><span class="nw">A = 40 + 8π ≈ 65.1 cm²</span></div></div></div>`;
  }
  startPage({ title:"Composite Areas", paper:"Composite Areas", code:"Stage 5 · MA5-ARE-C-01",
    types:TYPES, levels:LV_(["two pieces, whole numbers, a frame for every step", "your own cuts, rings, paths, diameters", "answers in terms of π, costs, trapeziums", "leaves, flowers, several steps, backwards"]), example,
    yourTurn:n => [
      `Draw a composite shape made from a rectangle and a semicircle. Choose the lengths and find its area.`,
      `Find the area of one shape in two different ways. Show both cuts.`,
      `Sketch the floor of your classroom from above. Estimate its area. What would it cost to carpet at $45 for each square metre?`,
      `Make up a shaded area question for a partner, with the answer.`,
      `Two different shapes both have an area of 36 cm². Draw them.`
    ][n % 5],
    api:{ wMissA, wCutB, wTakeE, wPathF, wCtxG, wWhichH, wMisI, wBackJ, wDesignK } });
