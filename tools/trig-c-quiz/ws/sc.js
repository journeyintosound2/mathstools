  /* =====================================================================
     SINE, COSINE AND AREA RULES — the paper's sections
     (tools/trig-c-quiz/ws/sc.js). The order is the Any Triangle tool's
     tabs: sides and angles (A), the sine rule for a side (B) and for an
     angle (C), the cosine rule for a side (D) and for an angle (E), the
     area rule (F), which rule from a picture (G) and from the words (H),
     spot the mistake (I) and fluency (J, off). The triangles, the answers
     and the working come from the tool's own engine. No dropped height is
     printed (Jeff, 18 Dec 2026: it is for proving the rules, not for
     using them): the paper asks for the pairs, the rule and the answer.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const MV = s => `<span class="lt">${s}</span>`;
  const UNITW = u => u ? `<span class="wd tl">${u}</span>` : "";
  const ROW = (lab, body) => `<div class="ptAns ind">${lab ? `<span class="wt">${lab}</span> ` : ""}<span class="nw">${body}</span></div>`;
  const triMM = (h, mm, maxH) => mmPic(h, mm || PIC(), maxH || 40);
  const angK = (v, ar) => ar === "min" ? angS(nearestMin(v)) : `${Math.round(v)}°`;
  /* a triangle question from the tool, with its solved triangle (every level: the paper always needs R) */
  function genFor(used, tab, o){
    let spare = null;
    for(let t = 0; t < 12; t++){
      const g = genA(tab, o); if(!g) continue;
      const k = "t:" + Object.keys(g.q.g).sort().map(x => x + vs(g.q.g[x])).join("|");
      if(used.has(k)){ if(!spare) spare = g; continue; }
      used.add(k); return g;
    }
    return spare || genA(tab, o);
  }
  /* the answer, named as the question names it */
  const ansName = (R, seg) => R.f === "area" ? "Area" : R.f[0] === "a" ? aNmT(R, R.f[1], seg) : sNmT(R, R.f[1], seg);
  const keyTxt = (R, dp, ar, seg) => R.f === "area" ? `Area ≈ <b>${fx(R.ans, dp)} ${R.u}²</b>` : R.f[0] === "a" ? `${ansName(R, seg)} ≈ <b>${angK(R.ans, ar)}</b>` : `${ansName(R, seg)} ≈ <b>${fx(R.ans, dp)} ${R.u}</b>`;
  const keyPic = (R, dp, ar) => triPic(R, R.f === "area" ? { areaLab:`Area ≈ ${fx(R.ans, dp)} ${R.u}²`, keyVal:"" } : { keyVal:R.f[0] === "a" ? angK(R.ans, ar) : `${fx(R.ans, dp)} ${R.u}` });
  /* the frames: Sweet the pairs, the rule and the answer as boxes; Mild the lines named; Medium and Spicy lines for the working */
  function ruleFrame(R, dp, ar, L, seg){
    const s = Bx("s"), w = Bx("w"), u = UNITW(R.u), X = R.f[1], rule = R.rule;
    const nm = ansName(R, seg), xv = MV(nm);
    const angEnd = (fn) => ar === "min" ? ROW("", `${MV(nm)} = ${fn}⁻¹(${w}) ≈ ${s}<span class="dU">°</span>${s}<span class="dU">′</span>`) : ROW("", `${MV(nm)} = ${fn}⁻¹(${w}) ≈ ${w}<span class="dU">°</span>`);
    const lastLine = R.f === "area" ? PLINE("Area ≈", R.u + "²") : R.f[0] === "a" ? (ar === "min" ? PLINE(`${nm} ≈`, "° and ′") : PLINE(`${nm} ≈`, "°")) : PLINE(`${nm} ≈`, R.u);
    if(L >= 2) return wls(L === 2 ? 2 : 3) + lastLine;
    const third = R.third ? (L === 0 ? ROW("The third angle:", `∠${MV(R.N(R.third))} = 180° − ${s}° − ${s}° = ${s}°`) : PLINE("The third angle:")) : "";
    const pair = L === 0 ? ROW("A full pair:", `side ${s} = ${s} faces ∠${s} = ${s}°`) : PLINE("A full pair:");
    if(rule === "sine"){
      if(L === 1) return third + pair + PLINE("The sine rule:") + lastLine;
      return third + pair + ROW("The sine rule:", `${xv} ÷ sin ${s}° = ${s} ÷ sin ${s}°`) + ROW("", `${xv} = ${s} × sin ${s}° ÷ sin ${s}° ≈ ${w} ${u}`);
    }
    if(rule === "sineA"){
      if(L === 1) return pair + PLINE("The sine rule:") + lastLine;
      return pair + ROW("The sine rule:", `sin ${xv} ÷ ${s} = sin ${s}° ÷ ${s}`) + ROW("", `sin ${xv} = ${s} × sin ${s}° ÷ ${s} ≈ ${w}`) + angEnd("sin");
    }
    if(rule === "cosS"){
      if(L === 1) return PLINE("Two sides and the angle between them:") + PLINE("The cosine rule:") + lastLine;
      return ROW("Two sides and the angle between them:", `${s}, ${s} and ${s}°`) + ROW("The cosine rule:", `${xv}² = ${s}² + ${s}² − 2 × ${s} × ${s} × cos ${s}°`) + ROW("", `${xv}² ≈ ${w}, so ${xv} ≈ ${w} ${u}`);
    }
    if(rule === "cosA"){
      if(L === 1) return PLINE("The side facing the angle:") + PLINE("The cosine rule:") + lastLine;
      return ROW("The side facing the angle:", `${s}`) + ROW("The cosine rule:", `cos ${xv} = (${s}² + ${s}² − ${s}²) ÷ (2 × ${s} × ${s})`) + ROW("", `cos ${xv} ≈ ${w}`) + angEnd("cos");
    }
    /* the area rule */
    if(L === 1) return PLINE("The angle between the two sides:") + lastLine;
    return ROW("The angle between the two sides:", `∠${s} = ${s}°`) + ROW("The area rule:", `Area = ½ × ${s} × ${s} × sin ${s}° ≈ ${w} ${UNITW(R.u + "²")}`);
  }
  /* one card from a triangle question: the picture at Sweet to Medium; words and a box to sketch in at Spicy */
  function triCard(level, i, used, tab, o){
    const Lv0 = LVI[level], dp = o.dp || 1, ar = o.ar || "deg", seg = !!o.seg;
    const g = genFor(used, tab, Object.assign({ dp, ar, letters:Lv0 === 0 ? "abc" : "mix" }, o.gen || {})); if(!g) return null;
    const R = g.R, showPic = Lv0 <= 2;
    const q = R.f === "area" ? `In triangle ${IL(triName(R))}, ${givenWords(R, seg)}. Find the area of the triangle, ${dpWords(dp)}.` : triQ(R, seg, dp, ar);
    /* Spicy: the box to sketch in sits where the picture would be, beside the lines for the working */
    return { it:{ q:"t" + tab + q, ctx:"" }, cc:"", side:true, ask:q + (showPic ? "" : " Sketch it first."),
      fig:showPic ? triMM(triPic(R, R.f === "area" ? { areaLab:"Area = ?" } : {})) : SKETCH(34), figKey:triMM(keyPic(R, dp, ar)),
      ans:L => ruleFrame(R, dp, ar, L, seg), key:keyTxt(R, dp, ar, seg), why:ruleWork(R, dp, ar, seg) };
  }

  /* ---------- A: sides and angles ---------- */
  function wName(level, i, o, used){
    const Lv0 = LVI[level];
    if(Lv0 >= 2){ const it = freshIt(used, () => scName(level)); return fromItem(it, { side:true, fig:triMM(it.pic, PIC() - 8, 34), ans:L => answerOf(it, L) + PLINE("Why:") }); }
    const g = genFor(used, 1, { dp:1, letters:Lv0 === 0 ? "abc" : "mix" }), R = g.R, roles = ["L", "R", "T"];
    const fig = triMM(triPic(R, { bare:true }), PIC() - 4, 36), figKey = triMM(triPic(R, { show:"names", noVals:true }), PIC() - 4, 36);
    const rows = roles.map(r => `<span class="wt">side ${MV(R.n(r))} =</span> ${Bx("w")}`).join("&emsp;");
    const ask = Lv0 === 0 ? `In triangle ${IL(triName(R))}, side ${IL(R.n("L"))} faces angle ${IL(R.N("L"))}. Write each side as two capital letters.`
      : `Write each side of triangle ${IL(triName(R))} as two capital letters. Then say which side faces the largest angle.`;
    return { it:{ q:"nm" + triName(R), ctx:"" }, cc:"", side:true, ask, fig, figKey,
      ans:() => `<div class="ptAns ind">${rows}</div>` + (Lv0 === 1 ? PLINE("The largest angle faces:") : ""),
      key:roles.map(r => `${R.n(r)} = <b>${segOf(R, r)}</b>`).join(", ") + (Lv0 === 1 ? `; the largest angle faces the longest side, <b>${segOf(R, roles.reduce((m, r) => R.t.a[r] > R.t.a[m] ? r : m, "L"))}</b>` : ""),
      why:`Side ${R.n("L")} is the side that doesn't touch ${R.N("L")}: it joins the other two corners. The same for every side: small letter, same name as the angle facing it.` };
  }
  /* ---------- B, C: the sine rule ---------- */
  function wSineS(level, i, o, used){
    const Lv0 = LVI[level], dp = Lv0 === 0 ? 1 : Lv0 === 1 ? (i % 2 ? 2 : 1) : 2, v = Lv0 === 0 ? "direct" : i % 2 ? "third" : "any";
    return triCard(level, i, used, 1, { dp, seg:Lv0 >= 2 && i % 2 === 1, gen:{ set:{ k1:"side" }, test:(q, R) => q.kind === "side" && (v === "any" || (v === "third" ? !!R.third : !R.third)) } });
  }
  function wSineA(level, i, o, used){
    const Lv0 = LVI[level], ar = Lv0 >= 3 || (Lv0 === 2 && i % 2) ? "min" : "deg";
    return triCard(level, i, used, 1, { ar, seg:Lv0 >= 2 && i % 2 === 0, gen:{ set:{ k1:"ang" }, test:q => q.kind === "ang" } });
  }
  /* ---------- D, E: the cosine rule ---------- */
  function wCosS(level, i, o, used){
    const Lv0 = LVI[level], dp = Lv0 <= 1 ? 1 : 2, obt = Lv0 === 2 ? "must" : Lv0 === 3 ? (i % 2 ? true : "must") : false;
    return triCard(level, i, used, 2, { dp, seg:Lv0 >= 2 && i % 2 === 1, gen:{ obt:!!obt, set:{ k2:"side" }, test:q => q.kind === "side" && (obt !== "must" || q.g.aL > 90) } });
  }
  function wCosA(level, i, o, used){
    const Lv0 = LVI[level];
    if((Lv0 === 1 || Lv0 === 2) && i % 2 === 1){
      const it = freshIt(used, () => scKind(level));
      return fromItem(it, { side:false, fig:"", ans:L => answerOf(it, L) + PLINE("Show why:") });
    }
    const ar = Lv0 >= 2 ? "min" : "deg", obt = Lv0 >= 2 ? (i % 4 === 0 ? "must" : true) : false;
    return triCard(level, i, used, 2, { ar, seg:Lv0 === 3, gen:{ obt:!!obt, set:{ k2:"ang" }, test:(q, R) => q.kind === "ang" && (obt !== "must" || R.ans > 90) } });
  }
  /* ---------- F: the area rule ---------- */
  function wArea(level, i, o, used){
    const Lv0 = LVI[level];
    if(Lv0 >= 2 && i % 2 === 1){
      const it = freshIt(used, () => arBack("medium", { dp:Lv0 === 3 ? 2 : 1 }));
      const s = Bx("s"), w = Bx("w");
      return fromItem(it, { side:true, fig:Lv0 === 2 ? triMM(it.pic) : SKETCH(30), figKey:Lv0 === 2 ? triMM(it.pic) : "",
        ans:L => L >= 2 ? answerOf(it, L) : ROW("The area rule:", `${s} = ½ × ${s} × ${MV("x")} × sin ${s}°`) + ROW("", `${MV("x")} = 2 × ${s} ÷ (${s} × sin ${s}°) ≈ ${w}`) });
    }
    const dp = Lv0 === 1 && i % 2 ? 2 : Lv0 >= 2 ? 2 : 1, obt = Lv0 >= 2 ? "must" : false;
    return triCard(level, i, used, 3, { dp, seg:Lv0 >= 1 && i % 2 === 0, gen:{ obt:!!obt, test:q => obt !== "must" || q.g.aL > 90 } });
  }
  /* ---------- G, H: which rule? ---------- */
  function wRuleP(level, i, o, used){
    const Lv0 = LVI[level];
    const it = freshIt(used, () => arRule(Lv0 <= 1 ? level : "mild"));
    return fromItem(it, { side:true, fig:triMM(it.pic, PIC() - 6, 36), ans:L => mcHTML(it.steps[0]) + `<div class="circ ind">Circle the letter.</div>` + (Lv0 >= 1 ? PLINE("Why:") : "") });
  }
  function wRuleW(level, i, o, used){
    const Lv0 = LVI[level];
    if(Lv0 <= 1){
      const it = freshIt(used, () => arRule("medium"));
      return fromItem(it, { side:false, fig:"", ans:L => mcHTML(it.steps[0]) + `<div class="circ ind">Circle the letter.</div>` + PLINE("Why:") });
    }
    const dp = Lv0 === 3 ? 2 : 1, ar = Lv0 === 3 && i % 2 ? "min" : "deg";
    const it = freshIt(used, () => arCtx("medium", { dp, ar }));
    const R = it.R, last = (it.plines || it.lines).map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    return fromItem(it, { side:true, fig:SKETCH(36), figKey:R ? triMM(keyPic(R, dp, ar), PIC()) : "",
      ans:L => PLINE("The rule:") + wls(L === 2 ? 2 : 3) + last });
  }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const lv = level === "sweet" || level === "mild" ? "medium" : level;
    const it = freshIt(used, () => (i % 2 ? arMis(lv) : scMis(lv)));
    return fromItem(it, { side:true, fig:triMM(it.pic, PIC() - 8, 34), ans:L => mcHTML(it.steps[0]) + `<div class="circ ind">Circle the letter.</div>` + PLINE("Put it right:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- J: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const k = parts.length % 3;
      let p;
      if(k === 0){ const a = rnd(5, 20), A = rnd(30, 80), B = rnd(30, Math.min(100, 170 - A)); p = { q:`${a} × sin ${B}° ÷ sin ${A}° ≈`, a:fx(a * sinD(B) / sinD(A), 1) }; }
      else if(k === 1){ const a = rnd(4, 15), b = rnd(4, 15), C = rnd(30, 130); p = { q:`${SQ(`${a}² + ${b}² − 2 × ${a} × ${b} × cos ${C}°`)} ≈`, a:fx(Math.sqrt(a * a + b * b - 2 * a * b * cosD(C)), 1) }; }
      else { const a = rnd(4, 20), b = rnd(4, 20), C = rnd(25, 150); p = { q:`½ × ${a} × ${b} × sin ${C}° ≈`, a:fx(.5 * a * b * sinD(C), 1) }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick calculations, in degrees, to 1 decimal place.",
      fig:"", body:`<div class="dGrid one ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid one ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0e7490", bg:"#ecfeff", n:2, title:"Sides and angles",
      desc:"Side a faces angle A: it is the side that doesn't touch A. Write each side as two capital letters (Sweet, Mild: then the side facing the largest angle). From Medium, which side or angle faces which, with a reason.",
      ex:() => `a = BC, b = AC, c = AB`, head:() => "Name the sides.", cols:two, make:mk(wName), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"The sine rule: a side",
      desc:"A full pair (a side and the angle facing it) and the angle facing the side you want: x ÷ sin X = a ÷ sin A. Mild finds the third angle first; from Medium two decimal places and sides named BC.",
      ex:() => `b ÷ sin 71° = 9.5 ÷ sin 42°, b ≈ 13.4 cm`, head:() => "Find the side.", cols:full, make:mk(wSineS), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:2, title:"The sine rule: an angle",
      desc:"A full pair and the side facing the angle you want: sin X ÷ x = sin A ÷ a, then sin⁻¹. Every angle found this way faces the shorter side of the pair, so it is acute (the second answer is for Trigonometry D). Minutes from Medium.",
      ex:() => `sin B = 7 × sin 52° ÷ 9, B ≈ 38°`, head:() => "Find the angle.", cols:full, make:mk(wSineA), card },
    { k:"D", col:"#b45309", bg:"#fffbeb", n:2, title:"The cosine rule: a side",
      desc:"No full pair: two sides and the angle between them. a² = b² + c² − 2bc cos A is Pythagoras, corrected. Acute at Sweet and Mild; obtuse from Medium, where cos A is negative and the side comes out longer than Pythagoras.",
      ex:() => `a² = 8² + 11² − 2 × 8 × 11 × cos 54°`, head:() => "Find the side.", cols:full, make:mk(wCosS), card },
    { k:"E", col:"#be185d", bg:"#fdf2f8", n:2, title:"The cosine rule: an angle",
      desc:"Three sides: cos A = (b² + c² − a²) ÷ 2bc, the side facing the angle taken away. At Mild and Medium every other question asks whether the largest angle is acute, right or obtuse, by comparing the squares first. Minutes and obtuse angles from Medium.",
      ex:() => `cos C = (5² + 7² − 10²) ÷ (2 × 5 × 7)`, head:() => "Find the angle.", cols:full, make:mk(wCosA), card },
    { k:"F", col:"#15803d", bg:"#f0fdf4", n:2, title:"The area rule",
      desc:"Two sides and the angle between them: Area = ½ab sin C. Obtuse angles from Medium (sin works for them too), and at Medium and Spicy every other question goes backwards: a side from the area.",
      ex:() => `Area = ½ × 7 × 9 × sin 48° ≈ 23.4 cm²`, head:() => "Find the area.", cols:full, make:mk(wArea), card },
    { k:"G", col:"#334155", bg:"#f8fafc", n:2, title:"Which rule? From a picture",
      desc:"Right-angle trigonometry, the sine rule, the cosine rule or the area rule? Ask in order: a right angle? A full pair? Two sides and the angle between them, or three sides? An area? From Mild, say why.",
      ex:() => `a side, two sides and the angle between: the cosine rule`, head:() => "Which rule would you use?", cols:two, make:mk(wRuleP), card },
    { k:"H", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Which rule? From the words",
      desc:"A problem in words (a roof, a ferry, a park, a survey). Sweet and Mild: choose the rule and say why. Medium and Spicy: sketch it, name the rule, solve it.",
      ex:() => `sketch, label, choose, solve`, head:() => "Read it, sketch it, choose the rule.", cols:full, make:mk(wRuleW), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: a side paired with an angle it doesn't face, the fraction upside down, the square root forgotten, 2ab taken away too early, sin instead of sin⁻¹, the minus sign of a cosine lost, the ½ forgotten, the wrong angle in the area rule, the calculator in radians. Circle it, then put it right.",
      ex:() => `Area = 7 × 9 × sin 48° (the ½ is missing)`, head:() => "Spot the mistake, then put it right.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#475569", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick calculations: a × sin B ÷ sin A, the cosine rule under a square root, and ½ab sin C.",
      ex:() => `½ × 6 × 8 × sin 30° = 12`, head:() => "Quick calculations.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    const b = 9.5 * sinD(71) / sinD(42), c = 9.5 * sinD(67) / sinD(42);
    const R = { t:{ a:{ L:42, R:71, T:67 }, s:{ L:9.5, R:b, T:c } }, g:{ aL:42, aR:71, sL:9.5 }, f:"sR", u:"cm", N:r => ({ L:"A", R:"B", T:"C" })[r], n:r => ({ L:"a", R:"b", T:"c" })[r] };
    const fig = mmPic(PC.tri({ R, W:300, H:170, aria:"Triangle ABC" }), 50, 30);
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">in triangle ABC, a = 9.5 cm, A = 42° and B = 71°. Find b.</span></div>`
      + `<div class="exLine"><span class="k">PAIRS</span>${W("Side a faces angle A, and both are known: a full pair. Side b faces angle B, which is known too.")}</div>`
      + `<div class="exLine"><span class="k">RULE</span>${W("A full pair, so the sine rule:")} <span class="nw">b ÷ sin 71° = 9.5 ÷ sin 42°</span></div>`
      + `<div class="exLine"><span class="k">SOLVE</span><span class="nw">b = 9.5 × sin 71° ÷ sin 42° ≈ 13.4 cm</span></div>`
      + `<div class="exLine"><span class="k">CHECK</span>${W("The bigger angle, B, faces the longer side, b: 13.4 > 9.5.")}</div></div>${fig}</div>`;
  }
  startPage({ title:"Sine, Cosine and Area Rules", paper:"Sine, Cosine and Area Rules", code:"Stage 5 Path · MA5-TRG-P-01",
    types:TYPES, levels:LV_(["acute angles, a full pair given, frames", "the third angle first, the lines named", "obtuse angles, minutes, problems in words", "words only: sketch it, choose the rule, mistakes"]), example,
    yourTurn:n => [
      `Draw a triangle with no right angle. Measure two sides and the angle between them, then find its area two ways: ½ab sin C, and ½ × base × height measured with a ruler.`,
      `Make up a triangle question that needs the cosine rule, and one that needs the sine rule. Swap with a partner.`,
      `Why can't the sine rule find a side from two sides and the angle between them? Explain in a sentence.`,
      `Make up a problem in words for a partner, with a sketch and the answer.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wName, wSineS, wSineA, wCosS, wCosA, wArea, wRuleP, wRuleW, wMis, wFlu, ruleFrame } });
