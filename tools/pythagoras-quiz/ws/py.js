  /* =====================================================================
     PYTHAGORAS' THEOREM — the paper's sections (tools/pythagoras-quiz/ws/py.js)
     The order is the teaching tool's tabs: the hypotenuse (A), the squares
     on the sides (B) and on a grid (C), cut and move to cut out and paste
     (D), the theorem in symbols and words (E), find the hypotenuse (F) and
     a shorter side (G), exact values and estimates (H), is it right-angled?
     (I), Pythagorean triads (J), problems drawn first (K), spot the
     mistake (L) and fluency (M, off). Triangles come from the quizzes'
     makers and the tool's engine; the paper adds a triangle to trace, the
     pieces to cut out, the frames that fade by level, and boxes to draw a
     problem in.
     ===================================================================== */
  const at = (L, i, list) => list[i % list.length];
  const tm = (svg, mm) => mmPic(svg, mm || PIC());
  const Bx = c => BX(c || "");
  const sk = mm => `<div class="drawBox sk" style="--drawH:${mm || 32}mm"></div>`;
  const XI = `<i class="mv">x</i>`;
  const S2 = v => `<span class="sq2">${v}<sup>2</sup></span>`;
  /* a drawn radical: a stretched tick and the radicand's own top border (a typed √ hangs below the line in maths fonts) */
  const RAD = inner => `<span class="prad"><svg class="prt" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 11.2 L2.8 9.6 L5.4 18.6 L9.6 0.8" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><span class="pri">${inner}</span></span>`;
  /* ---------- A: the hypotenuse ---------- */
  function wHyp(level, i, o, used){
    if(level === "spicy"){ const it = freshIt(used, () => hHyp("spicy")); return fromItem(it); }
    let t, a, b, ori, k = 0;
    do { t = pick(level === "sweet" ? SMALLT.slice(0, 4) : SMALLT); const sw = Math.random() < .5; a = sw ? t[1] : t[0]; b = sw ? t[0] : t[1]; ori = oriFor(level === "medium" ? "mild" : level); }
    while(used.has("A" + t + JSON.stringify(ori)) && ++k < 20);
    used.add("A" + t + JSON.stringify(ori));
    const P = tri2(a, b, ori);
    if(level === "medium"){
      const L = lettersOf(), H = sideNm(L, "AB");
      return { it:{ q:"hypL" + H + i, ctx:"" }, cc:"", side:true, ask:`Name the hypotenuse of triangle ${L.A}${L.B}${L.C}.`, fig:tm(PY.tri({ P, ra:"C", L, fs:18 })),
        figKey:tm(PY.tri({ P, ra:"C", L, fs:18, labs:{ AB:{ t:"hypotenuse", c:"g", line:"g", bold:true } } })), ans:() => PLINE("Hypotenuse:"),
        key:`${H}`, why:`The right angle is at ${L.C}; the hypotenuse is the side opposite it, ${H}.` };
    }
    const labs = level === "sweet" ? { AB:{ t:t[2] + " cm" }, BC:{ t:a + " cm" }, CA:{ t:b + " cm" } } : {};
    const kl = Object.assign({}, labs, { AB:{ t:(level === "sweet" ? t[2] + " cm, " : "") + "c", c:"g", line:"g", bold:true } });
    return { it:{ q:"hyp" + t + i, ctx:"" }, cc:"", side:false, ask:level === "sweet" ? "Trace over the hypotenuse and write <i>c</i> beside it." : "The triangle is turned round. Trace over the hypotenuse and write <i>c</i> beside it.",
      fig:tm(PY.tri({ P, ra:"C", labs, fs:18 }), PIC() - 6), figKey:tm(PY.tri({ P, ra:"C", labs:kl, fs:18 }), PIC() - 6), ans:() => "",
      key:"The hypotenuse is traced.", why:"The hypotenuse is opposite the right angle (it doesn't touch the little square). It is the longest side." };
  }
  /* ---------- B: the squares on the sides ---------- */
  function wSq(level, i, o, used){
    const it = freshIt(used, () => hSq(level));
    return fromItem(it, { side:true, work:level === "medium" ? 1 : 0 });
  }
  /* ---------- C: the tilted square on a grid ---------- */
  function wGrid(level, i, o, used){
    const it = freshIt(used, () => hGrid(level === "spicy" ? "medium" : level)), s0 = it.steps[0];
    const three = s0.t === "fields" && s0.fields && s0.fields.length === 3;
    const rows = ["The big square", "Each corner triangle", "The tilted square"];
    return Object.assign(fromItem(it, Object.assign({ side:true, fig:mmPic(it.pic, 50), work:LVI[level] >= 2 ? 2 : 0 }, three ? {
      ask:paperText(it.q) + " (All the areas are in square units.)",
      ans:L => L <= 1 ? rows.map(r => `<div class="ptAns ind"><span class="wt">${r} =</span> ${Bx("w")}</div>`).join("") : wls(2) + rows.map(r => PLINE(r + " =")).join("")
    } : {})), { full:true });
  }
  /* ---------- D: cut and move, to cut out and paste ---------- */
  function wCut(level, i, o, used){
    let ab, k = 0; do { ab = pick(PUZT.filter(([a, b]) => Math.max(a, b) <= 6)); } while(used.has("D" + ab) && ++k < 20);
    used.add("D" + ab);
    const [a, b] = ab, A2 = a * a, B2 = b * b, G = PY.puzGeo(a, b, 460, 340), bigS = Math.max(a, b), smallS = Math.min(a, b);
    const fig = mmPic(PY.puzSVG(G, null, { paper:true, cut:true, numbers:true }), 140), figKey = mmPic(PY.puzSVG(G, null, { paper:true, key:true, numbers:true }), 140);
    const ask = `The shorter sides of this right-angled triangle are ${a} and ${b} units. The square on the side of ${bigS} is cut through its centre into four pieces (1 to 4); the other small square is piece 5. Cut out the five pieces and fit them into the square on the hypotenuse (the purple square) without turning them.`;
    const ans = Lv => PLINE("The pieces fill the square on the hypotenuse. Its area is", "square units") + (Lv >= 2 ? PLINE("So Pythagoras' theorem for this triangle says:") : "");
    return { it:{ q:"cut" + ab, ctx:"" }, cc:"wsCut", side:false, ask, fig, figKey, ans,
      key:`Area = ${A2} + ${B2} = ${A2 + B2} square units` + (LVI[level] >= 2 ? `; c² = ${a}² + ${b}²` : ""),
      why:`Pieces 1 to 4 (the square on the side of ${bigS}) slide into the corners of the purple square and piece 5 (${smallS} by ${smallS}) fills the middle, with no gaps and no overlaps. So the square on the hypotenuse is ${A2} + ${B2} = ${A2 + B2}.` };
  }
  /* ---------- E: the theorem in symbols and in words ---------- */
  function wRule(level, i, o, used){
    const it = freshIt(used, i % 2 ? () => hWords(level) : () => hRule(level));
    return fromItem(it, { side:!!it.pic });
  }
  /* ---------- F and G: find a side ---------- */
  function findCard(level, i, o, used, side){
    const num = { sweet:"triad", mild:i % 3 === 2 ? "triad" : "whole", medium:"dec", spicy:"dec" }[level], dp = level === "medium" ? (i % 2 ? 2 : 1) : level === "spicy" ? 2 : 1;
    let g4 = null, k = 0;
    do { g4 = gen4({ side, num, turn:level !== "sweet", dp, max:level === "sweet" ? 30 : 40 }); } while(g4 && used.has("t" + triKey(g4.R)) && ++k < 20);
    used.add("t" + triKey(g4.R));
    const R = g4.R, T = R.T, u = R.u, hyp = R.unk === "c", k2 = hyp ? null : T[R.known[1]];
    const ex = R.ex != null, xS = ex ? vs(R.ex) : fx(R.x, dp), eqs = ex ? "=" : "≈";
    const ans = Lv => {
      if(Lv === 0) return hyp
        ? `<div class="ptAns ind">${S2(XI)} = ${S2(Bx("s"))} + ${S2(Bx("s"))}</div><div class="ptAns ind">${S2(XI)} = ${Bx("s")} + ${Bx("s")} = ${Bx("w")}</div><div class="ptAns ind">${XI} = ${RAD(Bx("w"))} ${eqs} ${Bx("w")} <span class="wd tl">${u}</span></div>`
        : `<div class="ptAns ind">${S2(Bx("s"))} = ${S2(XI)} + ${S2(Bx("s"))}</div><div class="ptAns ind">${S2(XI)} = ${Bx("s")} − ${Bx("s")} = ${Bx("w")}</div><div class="ptAns ind">${XI} = ${RAD(Bx("w"))} ${eqs} ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      if(Lv === 1) return `<div class="ptAns ind">${S2(XI)} = ${hyp ? `${S2(Bx("s"))} + ${S2(Bx("s"))}` : `${S2(Bx("s"))} − ${S2(Bx("s"))}`} = ${Bx("w")}</div><div class="ptAns ind">${XI} ${eqs} ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      return wls(Lv === 2 ? 2 : 3) + PLINE(`x ${eqs}`, u);
    };
    const how = ex ? "" : ` Give your answer ${dpWords(dp)}.`;
    return { it:{ q:"find" + triKey(R), ctx:"" }, cc:"", side:true, ask:`Find ${XI}.${how}`, fig:tm(pic4(R, { fs:17 })), ans,
      key:`${XI} ${eqs} ${xS} ${u}`, why:sideWhy(R, dp).replace(/ cUnk/g, "") };
  }
  const wFHyp = (level, i, o, used) => findCard(level, i, o, used, "hyp");
  const wFShort = (level, i, o, used) => findCard(level, i, o, used, "short");
  /* ---------- H: exact values and estimates ---------- */
  function wExact(level, i, o, used){
    if(level === "sweet"){
      const parts = [], seen = new Set();
      while(parts.length < 4){ const n = rnd(10, 99); if(Number.isInteger(Math.sqrt(n)) || seen.has(n) || used.has("H" + n)) continue; seen.add(n); used.add("H" + n); parts.push(n); }
      const row = (n, j, key) => { const bw = between(n), L = key ? `<b class="dA">${bw.lo}</b>` : `<span class="ln sh"></span>`, H = key ? `<b class="dA">${bw.hi}</b>` : `<span class="ln sh"></span>`;
        return `<div class="dPart"><span class="dL">${"abcd"[j]})</span>${L}<span class="dQ">&lt; ${RAD(String(n))} &lt;</span>${H}</div>`; };
      return { it:{ q:"btw" + parts.join(), ctx:"" }, cc:"drl", side:false, ask:"Without a calculator: write the whole numbers either side of each square root. (Think of the square numbers either side.)",
        fig:"", body:`<div class="dGrid one ind">${parts.map((n, j) => row(n, j)).join("")}</div>`, bodyKey:`<div class="dGrid one ind">${parts.map((n, j) => row(n, j, true)).join("")}</div>`,
        ans:() => "", key:"", why:"36 < 40 < 49, so 6 < √40 < 7: find the square numbers either side." };
    }
    if(level === "mild"){ const it = freshIt(used, () => fBetween("mild")); return fromItem(it, { side:true }); }
    let g4 = null, k = 0;
    do { g4 = gen4({ side:pick(["hyp", "short"]), num:"whole", turn:true, exact:true, dp:1, max:30 }); } while(g4 && used.has("t" + triKey(g4.R)) && ++k < 20);
    used.add("t" + triKey(g4.R));
    const R = g4.R, u = R.u;
    return { it:{ q:"ex" + triKey(R), ctx:"" }, cc:"", side:true, ask:`Find ${XI} exactly (as a square root), then to 1 decimal place.`, fig:tm(pic4(R, { fs:17 })),
      ans:Lv => wls(Lv >= 3 ? 2 : 1) + PLINE("x = √") + PLINE("x ≈", u), key:`${XI} = √${vs(R.n)} ≈ ${fx(R.x, 1)} ${u}`, why:sideWhy(R, 1).replace(/ cUnk/g, "") + ` Exactly, x = √${vs(R.n)}.` };
  }
  /* ---------- I: is it right-angled? ---------- */
  function wConv(level, i, o, used){
    if(level === "spicy" && i % 2){ const it = freshIt(used, () => cCtx("spicy")); return fromItem(it, { ask:paperText(it.q) + " Show your working.", work:2 }); }
    const num = level === "medium" || level === "spicy" ? pick(["whole", "dec"]) : "whole";
    let g5 = null, k = 0;
    do { g5 = gen5({ num, ans:"mix", max:level === "sweet" ? 30 : 60, kind:R => level === "sweet" || level === "mild" ? true : true }); } while(g5 && used.has("c" + g5.R.s) && ++k < 20);
    used.add("c" + g5.R.s);
    const R = g5.R, sh = L3(R.shown), u = R.u, Lv0 = LVI[level];
    const choice = Lv0 >= 2 ? "right-angled &nbsp;/&nbsp; acute-angled &nbsp;/&nbsp; obtuse-angled" : "right-angled &nbsp;/&nbsp; not right-angled";
    const verdict = R.cmp === 0 ? "right-angled" : Lv0 >= 2 ? (R.cmp > 0 ? "obtuse-angled" : "acute-angled") : "not right-angled";
    const ans = Lv => (Lv <= 1
      ? `<div class="ptAns ind">${S2(Bx("s"))} + ${S2(Bx("s"))} = ${Bx("s")} + ${Bx("s")} = ${Bx("w")}</div><div class="ptAns ind">${S2(Bx("s"))} = ${Bx("w")}</div>`
      : wls(2)) + `<div class="circ ind">Circle: ${choice}</div>`;
    return { it:{ q:"conv" + R.s, ctx:"" }, cc:"", side:false, ask:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. ${Lv0 >= 2 ? "Is it right-angled, acute-angled or obtuse-angled?" : "Is it right-angled? Square the two shorter sides and add them, then square the longest side."}`,
      fig:"", ans, key:`${vs(R.p)}² + ${vs(R.q)}² = ${vs(R.sum)}, ${vs(R.r)}² = ${vs(R.R2)}: <b>${verdict}</b>`, why:verdictWhy(R).replace(/<\/?b>/g, "") };
  }
  /* ---------- J: Pythagorean triads ---------- */
  function wTriad(level, i, o, used){
    const it = freshIt(used, i % 2 && level !== "sweet" ? () => cComplete(level === "mild" ? "mild" : level) : () => cTriad(level));
    return fromItem(it, it.steps[0].t === "mc" ? {} : { work:LVI[level] >= 2 ? 2 : 1 });
  }
  /* ---------- K: problems: draw it first ---------- */
  function wProb(level, i, o, used){
    const Lv0 = LVI[level];
    if(Lv0 <= 1){
      let g4 = null, k = 0;
      do { g4 = gen4({ side:"mix", num:level === "sweet" ? "triad" : pick(["triad", "whole"]), ctx:"ctx", dp:1 }); } while(g4 && used.has("c:" + g4.R.ctx.id) && ++k < 20);
      used.add("c:" + g4.R.ctx.id);
      const R = g4.R, ex = R.ex != null;
      return { it:{ q:"ctx" + R.ctx.id, ctx:R.ctx.id }, cc:"", side:true, ask:sideQ(R, 1, false), fig:tm(pic4(R, { fs:17 })),
        ans:L => wls(L <= 0 ? 2 : 3) + PLINE("Answer:", R.u), key:`${ex ? vs(R.ex) : fx(R.x, 1)} ${R.u}`, why:sideWhy(R, 1).replace(/ cUnk/g, "") };
    }
    const it = freshIt(used, () => fProb(level));
    return fromItem(it, { side:true, fig:sk(34), ask:paperText(it.q) + " Draw a diagram first.", work:3 });
  }
  /* ---------- L: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = [() => hMis(level === "sweet" ? "mild" : level), () => fMis(level === "spicy" ? "spicy" : "mild"), () => cMis(level === "sweet" ? "mild" : level)];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { side:!!it.pic, ans:L => answerOf(it, L) + PLINE("Fix it:") });
  }
  /* ---------- M: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3, t = pick(SQT);
      let p;
      if(kind === 0){ const n = rnd(11, 25); p = { q:`${n}² =`, a:String(n * n) }; }
      else if(kind === 1){ const n = rnd(4, 20); p = { q:`√${n * n} =`, a:String(n) }; }
      else p = { q:`${t[0]}² + ${t[1]}² =`, a:String(t[0] * t[0] + t[1] * t[1]) };
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick squares and square roots (no calculator).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"The hypotenuse",
      desc:"Trace the hypotenuse of a triangle drawn in mm: the usual way round with its sides measured at Sweet, turned at Mild, named by its letters at Medium (PR), from words only at Spicy (∠Q = 90°; or the angles, and a triangle with no right angle).",
      ex:() => `opposite the right angle: the longest side`, head:() => "The hypotenuse.", cols:two, make:mk(wHyp), card },
    { k:"B", col:"#c2410c", bg:"#fff7ed", n:2, title:"Squares on the sides",
      desc:"A square on each side of a right-angled triangle: the third square's area from two (added, or one taken away); the side lengths to square at Medium; a side from two areas at Spicy.",
      ex:() => `9 + 16 = 25`, head:() => "The squares on the sides.", cols:two, make:mk(wSq), card },
    { k:"C", col:"#0e7490", bg:"#ecfeff", n:1, title:"The tilted square on a grid",
      desc:"A square drawn tilted on a grid: the big square around it take away the four corner triangles (a frame at Sweet and Mild), which is the square on the hypotenuse of each corner triangle.",
      ex:() => `5 × 5 − 4 × 3 = 13`, head:() => "The tilted square.", cols:two, span:() => 9, make:mk(wGrid), card },
    { k:"D", col:"#6d28d9", bg:"#f5f3ff", n:1, title:"Cut and move (cut out and paste)",
      desc:"The proof by Perigal's pieces: the square on one shorter side is drawn cut through its centre into four pieces; students cut out the five pieces and fit them into the square on the hypotenuse, without turning. The key shows them in place.",
      ex:() => `16 + 9 = 25`, head:() => "Cut and move.", cols:() => 1, make:mk(wCut), card },
    { k:"E", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"The theorem in symbols and words",
      desc:"Which equation is Pythagoras' theorem for a triangle (a, b, c; other letters; PR² = PQ² + QR²; rearranged at Spicy), and the theorem in words. Circle one.",
      ex:() => `c² = a² + b²`, head:() => "Pythagoras' theorem.", cols:two, make:mk(wRule), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:2, title:"Find the hypotenuse",
      desc:"Add the squares, then the square root. Pythagorean triads with a frame for every step at Sweet; whole-number sides to 1 decimal place at Mild; decimal sides to 1 or 2 decimal places at Medium and Spicy (lines for the working).",
      ex:() => `x² = 5² + 12² = 169, x = 13`, head:() => "Find the hypotenuse x.", cols:two, make:mk(wFHyp), card },
    { k:"G", col:"#be123c", bg:"#fff1f2", n:2, title:"Find a shorter side",
      desc:"Start from Pythagoras' theorem and take a square away. The same frames, fading by level.",
      ex:() => `x² = 13² − 5² = 144, x = 12`, head:() => "Find the shorter side x.", cols:two, make:mk(wFShort), card },
    { k:"H", col:"#b45309", bg:"#fffbeb", n:2, title:"Exact values and estimates",
      desc:"Between which two whole numbers is a square root (Sweet and Mild); find a side exactly as a square root (√41) and to 1 decimal place (Medium and Spicy).",
      ex:() => `6 < √41 < 7; √41 ≈ 6.4`, head:() => "Exact values and estimates.", cols:two, make:mk(wExact), card },
    { k:"I", col:"#15803d", bg:"#f0fdf4", n:2, title:"Is it right-angled?",
      desc:"The converse: square the two shorter sides and add, square the longest side, compare. A frame at Sweet and Mild; right, acute or obtuse with decimal sides at Medium and Spicy; contexts (a builder's corner, a garden frame, a shade sail) at Spicy.",
      ex:() => `6² + 8² = 100 = 10²: right-angled`, head:() => "Is it right-angled?", cols:two, make:mk(wConv), card },
    { k:"J", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Pythagorean triads",
      desc:"Is it a triad (whole numbers that fit a² + b² = c²)? Multiples of 3, 4, 5; decimals that fit but aren't a triad; complete a triad (5, 12, ?; ?, 24, 25; 9, ?, 41).",
      ex:() => `5, 12, 13: 25 + 144 = 169`, head:() => "Pythagorean triads.", cols:two, make:mk(wTriad), card },
    { k:"K", col:"#166534", bg:"#f0fdf4", n:2, title:"Problems: draw it first",
      desc:"Ladders, ramps, kites, screens and gates with the triangle drawn at Sweet and Mild; at Medium and Spicy a box to draw it first: a shortcut across a park, a tent's height, a distance on a map, a garden bed's edging, will it fit?",
      ex:() => `a ladder 5 m long, its foot 1.4 m out`, head:() => "Problems.", cols:two, make:mk(wProb), card },
    { k:"L", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: the sides added instead of their squares, the wrong side as the hypotenuse, a square doubled, the square root forgotten, added instead of taken away, the converse tested on the wrong side. Circle what went wrong, then fix it.",
      ex:() => `6 + 8 = 14?`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"M", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick squares and square roots: 17², √196, 9² + 12².",
      ex:() => `17² = 289`, head:() => "Quick squares and square roots.", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`, H = `<i class="mv">h</i>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a ladder 5 m long leans against a wall with its foot 1.4 m from the wall</span></div>`
      + `<div class="exLine"><span class="k">HYPOTENUSE</span>${W("The right angle is where the wall meets the ground, so the hypotenuse (opposite it) is")} <span class="w kw">the ladder</span>${W(", 5 m.")}</div>`
      + `<div class="exLine"><span class="k">SQUARES</span>${W("Pythagoras:")} <span class="nw">5<sup>2</sup> = ${H}<sup>2</sup> + 1.4<sup>2</sup></span>${W(", so take a square away:")} <span class="nw">${H}<sup>2</sup> = 25 − 1.96 = 23.04</span></div>`
      + `<div class="exLine"><span class="k">ROOT</span>${W("Undo the square:")} <span class="nw">${H} = ${RAD("23.04")} = 4.8 m</span> ${W("(on the calculator: √ ( 5 x² − 1.4 x² ) =).")}</div>`
      + `<div class="exLine"><span class="k">CHECK</span>${W("4.8 m is less than 5 m: a shorter side is shorter than the hypotenuse.")}</div></div></div>`;
  }
  startPage({ title:"Pythagoras' Theorem", paper:"Pythagoras' Theorem", code:"Stage 4 · MA4-PYT-C-01",
    types:TYPES, levels:LV_(["triads, areas, the usual way round, frames", "turned, whole sides to 1 dp, a shorter side", "decimals, exact roots, acute and obtuse, problems", "two steps, triads to complete, diagrams first, mistakes"]), example,
    yourTurn:n => [
      `Draw a right-angled triangle with shorter sides 6 cm and 8 cm. Measure the hypotenuse, then check it with Pythagoras' theorem.`,
      `Make up a "find a shorter side" question whose answer is a whole number, and solve it.`,
      `Find three whole numbers that make a Pythagorean triad that isn't a multiple of 3, 4, 5.`,
      `A triangle has sides 7, 8 and 11. Is it right-angled, acute or obtuse? Explain.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wHyp, wSq, wGrid, wCut, wRule, wFHyp, wFShort, wExact, wConv, wTriad, wProb, wMis, wFlu } });
