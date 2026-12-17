  /* =====================================================================
     RIGHT-ANGLED TRIGONOMETRY — the paper's sections (tools/trig-a-quiz/ws/tr.js)
     The order is the teaching tool's tabs: name the sides (A), the ratios
     (B–D), then which ratio (E), find a side (F–G), find an angle (H–I),
     in context (J), spot the mistake (K) and fluency (L, off). Triangles
     come from the quizzes' makers and the tool's engine; the paper adds
     boxes on the sides to name them, a table of similar triangles, the
     frames that fade by level, and boxes to sketch a context in.
     ===================================================================== */
  const at = (L, i, list) => list[i % list.length];
  const tm = (o, mm) => mmPic(PC.tri(Object.assign({ fs:17 }, o)), mm || PIC());
  const Bx = c => BX(c || "");
  const FRP = (pre, a, b) => `<span class="frm ind">${pre ? `<span class="fpre">${pre}</span>` : ""}<span class="pFrac"><span class="pfN">${a == null ? Bx("s") : `<b>${a}</b>`}</span><span class="pfD">${b == null ? Bx("s") : `<b>${b}</b>`}</span></span></span>`;
  const LN = (w, tail) => PLINE(w, tail);
  const NMW = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  /* ---------- A: name the sides ---------- */
  function wName(level, i, o, used){
    let T, k = 0; do { T = nsTri(level); } while(used.has("A" + JSON.stringify([T.t, T.ori, T.mark])) && ++k < 20);
    used.add("A" + JSON.stringify([T.t, T.ori, T.mark]));
    const lettersOn = level === "medium" || level === "spicy", two = level === "spicy";
    const right = {}; ["AB", "BC", "AC"].forEach(g => { right[g] = ROLE_AT(T.mark, g); });
    const base = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:two ? "α" : "θ", L:lettersOn ? T.L : null, slots:true,
      mark2:two ? { at:T.mark === "A" ? "B" : "A", lab:"θ", col:PC.COL.muted } : null };
    const from = two ? `the angle α at ${T.L[T.mark]}` : lettersOn ? `the angle at ${T.L[T.mark]}` : "the angle θ";
    const S2 = g => lettersOn ? T.L[g[0]] + T.L[g[1]] : "";
    return { it:{ q:"name" + i, ctx:"" }, cc:"", side:false, ask:`Write <b>hyp</b> (hypotenuse), <b>opp</b> (opposite) or <b>adj</b> (adjacent) in each box, from ${from}.`,
      fig:tm(base, PIC() + 6), figKey:tm(Object.assign({}, base, { key:right }), PIC() + 6), ans:() => "",
      key:lettersOn ? ["hyp", "opp", "adj"].map(r => `${NMW[r]} ${S2(Object.keys(right).find(g => right[g] === r))}`).join(", ") : "hyp, opp and adj as shown.",
      why:"The hypotenuse faces the right angle. The opposite side doesn't touch the angle; the adjacent side does, and isn't the hypotenuse." + (two ? " From α they swap over compared with θ." : "") };
  }
  /* ---------- B: write the ratios ---------- */
  function wRatio(level, i, o, used){
    if(level === "spicy"){
      const it = freshIt(used, () => nsRatio("spicy"));
      return fromItem(it, { work:1 });
    }
    let T, k = 0; do { T = nsTri(level); } while(used.has("B" + FAMKEY(T.t) + T.mark + JSON.stringify(T.ori)) && ++k < 20);
    used.add("B" + FAMKEY(T.t) + T.mark + JSON.stringify(T.ori));
    const letters = level === "medium" && i % 2 === 1, S2 = r => T.L[T.g[r][0]] + T.L[T.g[r][1]], at0 = letters ? T.L[T.mark] : "θ";
    const L3 = letters ? {} : { AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } };
    const hide = level === "medium" && !letters ? pick(["AB", "BC", "AC"]) : null;
    if(hide) L3[hide] = { t:"?", c:PC.COL.muted };
    const fig = tm({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:letters ? "" : "θ", L:letters ? T.L : null, labs:L3 });
    const fr = fn => letters ? [S2(RAT[fn][0]), S2(RAT[fn][1])] : [T.r[RAT[fn][0]], T.r[RAT[fn][1]]];
    const ask = letters ? `Write sin ${at0}, cos ${at0} and tan ${at0} using the triangle's letters.` : hide ? "Find the missing side (Pythagoras), then write sin θ, cos θ and tan θ as fractions." : "Write sin θ, cos θ and tan θ as fractions.";
    const ans = Lv => Lv <= 1 ? `<div class="frRow">${FN3.map(fn => FRP(`${fn} ${at0} =`)).join("")}</div>` : (hide ? PLINE("Missing side:") : "") + FN3.map(fn => PLINE(`${fn} ${at0} =`)).join("");
    return { it:{ q:"ratio" + i, ctx:"" }, cc:"", side:true, ask, fig, ans,
      key:FN3.map(fn => { const [a, b] = fr(fn); return `${fn} ${at0} = ${FRH(a, b)}`; }).join("&emsp;"),
      why:(hide ? `The missing side is ${T.len[hide]} (${T.t[0]}² + ${T.t[1]}² = ${T.t[2]}²). ` : "") + "sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent, all from the marked angle." };
  }
  /* ---------- C: same angle, same ratios ---------- */
  function wSame(level, i, o, used){
    if(level === "medium" || level === "spicy"){ const it = freshIt(used, () => nsSame(level)); return fromItem(it, { work:level === "spicy" ? 1 : 0 }); }
    const t = at(level, i, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), rise = t[0], run = t[1], sl = t[2], ks = level === "sweet" ? [1, 2, 3] : [1, 3, 10];
    const rows = [["rise", r => rise * r], ["run", r => run * r], ["sloping side", r => sl * r]];
    const ratios = level === "sweet" ? [["rise ÷ run", rise / run]] : [["rise ÷ run", rise / run], ["rise ÷ sloping side", rise / sl], ["run ÷ sloping side", run / sl]];
    const tbl = key => `<table class="dTab simT"><tr><th></th>${ks.map(k => `<th>${k === 1 ? "the triangle" : `${k} times as big`}</th>`).join("")}</tr>` +
      rows.map(([n, f]) => `<tr><td>${n}</td>${ks.map(k => `<td class="${k === 1 || key ? "" : "nc"}">${k === 1 || key ? V(f(k)) : ""}</td>`).join("")}</tr>`).join("") +
      ratios.map(([n, v]) => `<tr><td>${n}</td>${ks.map(k => `<td class="nc">${key ? `${V(rd(v, 4))}` : ""}</td>`).join("")}</tr>`).join("") + `</table>`;
    const fig = tm({ fs:21, opp:rise, adj:run, mark:"A", angLab:"θ", labs:{ BC:{ t:"rise " + rise, c:PC.COL.opp }, AC:{ t:"run " + run, c:PC.COL.adj }, AB:{ t:String(sl) } } }, 50);
    return { it:{ q:"same" + i, ctx:"" }, cc:"wsSame", side:false, ask:`Every side of this right triangle is made bigger, keeping the angle θ. Fill in the table (ratios to 4 decimal places where they don't stop).`,
      fig, body:tbl(false), bodyKey:tbl(true), ans:() => PLINE("What do you notice?"),
      key:`Each ratio is the same in all three columns.`, why:"Same angle, same shape: every side is multiplied by the same number, so dividing one side by another cancels it. The ratios depend only on the angle." };
  }
  /* ---------- D: the calculator ---------- */
  function wVal(level, i, o, used){
    if(level === "spicy"){ const it = freshIt(used, () => nsVal("spicy")); return fromItem(it, { why:true }); }
    const n = 4, dp = level === "sweet" ? 2 : 4, parts = [];
    const seen = new Set();
    while(parts.length < n){
      const fn = FN3[(parts.length + i) % 3], a = { d:rnd(level === "sweet" ? 15 : 8, level === "sweet" ? 75 : 82), m:level === "medium" ? rnd(1, 59) : 0 };
      const k = fn + angS(a); if(seen.has(k) || used.has("D" + k)) continue; seen.add(k); used.add("D" + k);
      parts.push({ fn, a, v:FN[fn](angV(a)) });
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcd"[j]})</span><span class="dQ">${p.fn} ${angS(p.a)} ≈</span>${key ? `<b class="dA">${fx(p.v, dp)}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"val" + i, ctx:"" }, cc:"drl", side:false, ask:`Use your calculator, in degrees. Give each ${dp === 2 ? "to 2 decimal places" : "to 4 decimal places"}.`,
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`,
      ans:() => "", key:"", why:level === "medium" ? "Use the °′″ key for the minutes: tan 52°34′ is tan 52 °′″ 34 °′″ =." : "In degrees (DEG on the screen): sin 35 = and so on." };
  }
  /* ---------- E: which ratio? ---------- */
  function wWhich(level, i, o, used){
    const it = freshIt(used, () => nsWhich(level));
    return fromItem(it, { ask:paperText(it.q) + " Circle one." });
  }
  /* ---------- F and G: find a side ---------- */
  function sideCard(level, i, o, used, unk){
    const dp = level === "sweet" ? 1 : level === "mild" ? (i % 2 ? 2 : 1) : 2;
    let g4 = null, k = 0;
    do { g4 = gen4({ unk, ctx:"no", ang:level === "medium" || level === "spicy" ? (i % 2 ? "min" : "deg") : "deg", turn:level !== "sweet", dp, small:level === "sweet" }); } while(used.has("S" + qSig(g4.q)) && ++k < 20);
    used.add("S" + qSig(g4.q));
    const R = g4.R, A = angS(R.a), u = R.u, top = R.mode === "mul";
    const fig = mmPic(pic4(R, { fs:17 }), PIC());
    const ans = Lv => {
      if(Lv === 0) return `<div class="ptAns ind"><span class="wt">The ${vs(R.kv)} ${u} side is the</span> ${Bx("w")}</div>`
        + `<div class="ptAns ind"><span class="lt">x</span> <span class="wt">is the</span> ${Bx("w")}</div>`
        + `<div class="ptAns ind"><span class="wt">So:</span> ${Bx("s")} ${A} = ${top ? `<span class="lt">x</span> ÷ ${Bx("s")}` : `${Bx("s")} ÷ <span class="lt">x</span>`}</div>`
        + `<div class="ptAns ind"><span class="lt">x</span> = ${Bx("s")} ${top ? "×" : "÷"} ${Bx("s")} ≈ ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      if(Lv === 1) return `<div class="ptAns ind">${Bx("s")} ${A} = ${top ? `<span class="lt">x</span> ÷ ${Bx("s")}` : `${Bx("s")} ÷ <span class="lt">x</span>`}</div><div class="ptAns ind"><span class="lt">x</span> = ${Bx("s")} ${top ? "×" : "÷"} ${Bx("s")} ≈ ${Bx("w")} <span class="wd tl">${u}</span></div>`;
      return wls(Lv === 2 ? 2 : 3) + PLINE("x ≈", u);
    };
    return { it:{ q:"side" + qSig(g4.q), ctx:"" }, cc:"", side:true, ask:`Find <i>x</i> ${dpWords(dp)}.`, fig, ans,
      key:`<i>x</i> ≈ ${fx(R.x, dp)} ${u}`, why:sideWhy(R, dp) };
  }
  const wTop = (level, i, o, used) => sideCard(level, i, o, used, "top");
  const wBot = (level, i, o, used) => sideCard(level, i, o, used, "bot");
  /* ---------- H: find an angle ---------- */
  function wAng(level, i, o, used){
    const how = level === "sweet" ? "deg" : level === "mild" ? (i % 2 ? "min" : "deg") : "min";
    let g5 = null, k = 0;
    do { g5 = gen5({ ctx:"no", ar:how, turn:level !== "sweet" }); } while(used.has("H" + qSig(g5.q)) && ++k < 20);
    used.add("H" + qSig(g5.q));
    const R = g5.R, fig = mmPic(pic5(R, { fs:17 }), PIC()), rA = roundAng(R.ans, how);
    const ans = Lv => {
      const last = how === "min" ? `<span class="lt">θ</span> ≈ ${Bx("s")}° ${Bx("s")}′` : `<span class="lt">θ</span> ≈ ${Bx("w")}°`;
      if(Lv === 0) return R.k.map(kk => `<div class="ptAns ind"><span class="wt">The ${vs(kk.v)} ${R.u} side is the</span> ${Bx("w")}</div>`).join("")
        + `<div class="ptAns ind"><span class="wt">So:</span> ${Bx("s")} <span class="lt">θ</span> = ${Bx("s")} ÷ ${Bx("s")}</div>`
        + `<div class="ptAns ind"><span class="lt">θ</span> = <span class="nw">${Bx("s")}<sup>−1</sup></span><span class="nw">(${Bx("s")} ÷ ${Bx("s")})</span></div><div class="ptAns ind">${last}</div>`;
      if(Lv === 1) return `<div class="ptAns ind">${Bx("s")} <span class="lt">θ</span> = ${Bx("s")} ÷ ${Bx("s")}</div><div class="ptAns ind">${last}</div>`;
      return wls(Lv === 2 ? 2 : 3) + `<div class="ptAns ind">${last}</div>`;
    };
    return { it:{ q:"ang" + qSig(g5.q), ctx:"" }, cc:"", side:true, ask:`Find the angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`, fig, ans,
      key:`θ ≈ ${rA.s}`, why:angWhy(R, how) };
  }
  /* ---------- I: degrees and minutes ---------- */
  function wDms(level, i, o, used){
    if(level === "spicy"){ const it = freshIt(used, () => aDms("spicy")); return fromItem(it, { why:true }); }
    const parts = [], seen = new Set();
    while(parts.length < 4){
      const d = rnd(12, 78);
      let p;
      if(level === "sweet" || (level === "mild" && parts.length < 3)){ const [f, m] = pick(level === "sweet" ? DMSFR.slice(0, 11) : DMSFR); p = { q:`${V(d + f)}° =`, a:`${d}°${m}′`, ans:"dms" }; }
      else if(parts.length % 2){ const m = pick([15, 30, 45, 12, 24, 36, 48, 6, 54]); p = { q:`${d}°${m}′ =`, a:`${V(rd(d + m / 60, 2))}°`, ans:"dec" }; }
      else { const v = rd(d + .02 + Math.random() * .96, 2); if(edgyMin(v)) continue; p = { q:`${V(v)}° ≈`, a:angS(nearestMin(v)), ans:"dms" }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcd"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : p.ans === "dms" ? `${Bx("s")}° ${Bx("s")}′` : `<span class="ln sh"></span><span class="dU">°</span>`}</div>`;
    return { it:{ q:"dms" + i + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false,
      ask:level === "sweet" || level === "mild" ? "Write each angle in degrees and minutes (to the nearest minute where it doesn't come out exactly)." : "Convert each one. Decimal degrees to the nearest minute; degrees and minutes to a decimal (to 2 decimal places).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`,
      ans:() => "", key:"", why:"A degree has 60 minutes: the decimal part × 60 gives the minutes (0.25° = 15′), and minutes ÷ 60 give the decimal part (36′ = 0.6°)." };
  }
  /* ---------- J: in context ---------- */
  function wCtx(level, i, o, used){
    const angle = i % 2 === 1, Lv0 = LVI[level];
    if(angle){
      const how = Lv0 >= 2 ? "min" : "deg";
      let g5 = null, k = 0; do { g5 = gen5({ ctx:"ctx", ar:how }); } while(used.has("c:" + g5.R.c.id) && ++k < 20);
      used.add("c:" + g5.R.c.id);
      const R = g5.R, rA = roundAng(R.ans, how), tag = R.c.tag;
      const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
      R.k.forEach(kk => { labs[G[kk.r]] = { t:`${vs(kk.v)} ${R.u}` }; });
      const fig = Lv0 <= 1 ? mmPic(PC.tri({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:"θ", angCol:PC.COL.unk, labs, fs:17 }), PIC()) : `<div class="drawBox sk" style="--drawH:30mm"></div>`;
      return { it:{ q:"ctxA" + R.c.id, ctx:R.c.id }, cc:"", side:true, ask:angQ(R, how) + (Lv0 >= 2 ? " Sketch the triangle first." : ""),
        fig, ans:L => wls(L <= 1 ? 2 : 3) + `<div class="ptAns ind"><span class="lt">θ</span> ≈ ${how === "min" ? `${Bx("s")}° ${Bx("s")}′` : `${Bx("w")}°`}</div>`, key:`θ ≈ ${rA.s}`, why:angWhy(R, how) };
    }
    const dp = Lv0 >= 2 ? 2 : 1;
    let g4 = null, k = 0; do { g4 = gen4({ unk:level === "sweet" ? "top" : "mix", ctx:"ctx", ang:level === "spicy" ? "mix" : "deg", dp }); } while(used.has("c:" + g4.R.c.id) && ++k < 20);
    used.add("c:" + g4.R.c.id);
    const R = g4.R;
    const fig = Lv0 <= 1 ? mmPic(pic4(R, { fs:17 }), PIC()) : `<div class="drawBox sk" style="--drawH:30mm"></div>`;
    return { it:{ q:"ctxS" + R.c.id, ctx:R.c.id }, cc:"", side:true, ask:sideQ(R, dp) + (Lv0 >= 2 ? " Sketch the triangle first." : ""),
      fig, ans:L => wls(L <= 1 ? 2 : 3) + PLINE("Answer:", R.u), key:`${fx(R.x, dp)} ${R.u}`, why:sideWhy(R, dp) };
  }
  /* ---------- K: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = { sweet:[() => nsMis("mild")], mild:[() => nsMis("mild"), () => sMis("medium")], medium:[() => sMis("medium"), () => aMis("medium"), () => nsMis("spicy")],
      spicy:[() => aMis("spicy"), () => sMis("spicy"), () => nsMis("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:"), why:false });
  }
  /* ---------- L: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3, a = { d:rnd(15, 75), m:0 }, fn = pick(FN3), k = pick([5, 6, 8, 9, 10, 12, 15, 20]);
      let p;
      if(kind === 0) p = { q:`${k} × ${fn} ${angS(a)} ≈`, a:fx(k * FN[fn](angV(a)), 2) };
      else if(kind === 1) p = { q:`${k} ÷ ${fn} ${angS(a)} ≈`, a:fx(k / FN[fn](angV(a)), 2) };
      else { const r = fn === "tan" ? rd(.3 + Math.random() * 2, 2) : rd(.15 + Math.random() * .8, 2); p = { q:`${fn}⁻¹(${V(r)}) ≈`, a:`${Math.round(INV[fn](r))}°` }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick calculations, in degrees: to 2 decimal places, and angles to the nearest degree.",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Name the sides",
      desc:"Write hypotenuse, opposite or adjacent on each side of a triangle drawn in mm, from the marked angle: the usual way round at Sweet, turned at Mild, with the triangle's letters at Medium, two angles marked at Spicy.",
      ex:() => `the side across from θ: opposite`, head:() => "Name each side from the marked angle.", cols:two, make:mk(wName), card },
    { k:"B", col:"#c2410c", bg:"#fff7ed", n:2, title:"Write the ratios",
      desc:"sin, cos and tan as fractions from a triangle's sides (fraction boxes at Sweet and Mild); at Medium a side to find by Pythagoras first, or the triangle's letters; at Spicy one ratio from another.",
      ex:() => `sin θ = 3/5, cos θ = 4/5, tan θ = 3/4`, head:() => "Write the ratios.", cols:two, make:mk(wRatio), card },
    { k:"C", col:"#0e7490", bg:"#ecfeff", n:1, title:"Same angle, same ratios",
      desc:"A triangle made 2, 3 or 10 times as big: a table of its sides and its ratios, which stay the same. Medium: why; Spicy: a similar triangle's missing side.",
      ex:() => `3 ÷ 4 = 6 ÷ 8 = 9 ÷ 12 = 0.75`, head:() => "Similar right triangles.", cols:full, make:mk(wSame), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Ratios on the calculator",
      desc:"Four values from the calculator in degrees (to 2 decimal places at Sweet, 4 from Mild, angles in degrees and minutes at Medium); at Spicy, which is bigger without a calculator.",
      ex:() => `tan 52° ≈ 1.2799`, head:() => "Use the calculator.", cols:full, make:mk(wVal), card },
    { k:"E", col:"#15803d", bg:"#f0fdf4", n:2, title:"Which ratio?",
      desc:"Which ratio uses the two sides: from words, a triangle with a side and x, a context, or (Spicy) the triangle's letters only. Circle sin, cos or tan.",
      ex:() => `hypotenuse and opposite: sin`, head:() => "Which ratio?", cols:two, make:mk(wWhich), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:2, title:"Find a side: the unknown on top",
      desc:"x = 12 × sin 40°: name the sides, choose the ratio, multiply. A frame for every step at Sweet, the equation at Mild, lines at Medium and Spicy (angles in degrees and minutes there).",
      ex:() => `x = 6 × sin 70° ≈ 5.6 m`, head:() => "Find x.", cols:two, make:mk(wTop), card },
    { k:"G", col:"#be123c", bg:"#fff1f2", n:2, title:"Find a side: the unknown underneath",
      desc:"x = 12 ÷ sin 40°: the unknown on the bottom of the ratio, so divide. The same frames, fading by level.",
      ex:() => `x = 8 ÷ cos 35° ≈ 9.8 cm`, head:() => "Find x.", cols:two, make:mk(wBot), card },
    { k:"H", col:"#b45309", bg:"#fffbeb", n:2, title:"Find an angle",
      desc:"θ = tan⁻¹(4.4 ÷ 8): two sides to an angle, to the nearest degree (Sweet, some of Mild) or the nearest minute (Medium, Spicy).",
      ex:() => `θ = tan⁻¹(1.2 ÷ 8) ≈ 8.53° ≈ 8°32′`, head:() => "Find θ.", cols:two, make:mk(wAng), card },
    { k:"I", col:"#475569", bg:"#f8fafc", n:1, title:"Degrees and minutes",
      desc:"Decimal degrees to degrees and minutes (34.25° = 34°15′), back again, and to the nearest minute; Spicy: which angle is bigger.",
      ex:() => `0.25 × 60 = 15′`, head:() => "Degrees and minutes.", cols:full, make:mk(wDms), card },
    { k:"J", col:"#166534", bg:"#f0fdf4", n:2, title:"In context",
      desc:"Ladders, ramps, kites, trees, wires, roofs and slides: a side or an angle. The triangle drawn at Sweet and Mild; at Medium and Spicy a box to sketch it first.",
      ex:() => `a ladder 6 m long at 70°`, head:() => "Use trigonometry.", cols:two, make:mk(wCtx), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: the wrong ratio, upside down, multiplied instead of divided, the calculator in radians, minutes typed as a decimal, rounding too early. Circle what went wrong, then fix it.",
      ex:() => `x = sin 40° ÷ 12`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick calculations: k × sin A, k ÷ cos A, tan⁻¹ of a number.",
      ex:() => `12 ÷ cos 35° ≈ 14.65`, head:() => "Quick calculations.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a ladder 6 m long leans against a wall at 70° to the ground</span></div>`
      + `<div class="exLine"><span class="k">NAME</span>${W("From the 70° angle: the ladder (6 m) is the")} <span class="w kw">hypotenuse</span>${W(", the height up the wall (x) is the")} <span class="w kw">opposite</span> ${W("side.")}</div>`
      + `<div class="exLine"><span class="k">RATIO</span>${W("Opposite and hypotenuse:")} <span class="nw">sin 70° = x ÷ 6</span></div>`
      + `<div class="exLine"><span class="k">SOLVE</span>${W("x is on top, so multiply:")} <span class="nw">x = 6 × sin 70° ≈ 5.6 m</span> ${W("(press 6 × sin 70 =, round at the end)")}</div>`
      + `<div class="exLine"><span class="k">ANGLE</span>${W("Back the other way: the ladder reaches 5.6 m up:")} <span class="nw">θ = sin⁻¹(5.6 ÷ 6) ≈ 69°</span> ${W("(69.0°, to the nearest degree, because 5.6 was rounded).")}</div></div></div>`;
  }
  startPage({ title:"Right-Angled Trigonometry", paper:"Right-Angled Trigonometry", code:"Stage 5 Core · MA5-TRG-C-01",
    types:TYPES, levels:LV_(["the usual way round, the unknown on top", "turned triangles, underneath, minutes begin", "letters, Pythagoras, minutes", "one ratio from another, sketches, mistakes"]), example,
    yourTurn:n => [
      `Draw a right triangle, mark an angle θ and label its sides hypotenuse, opposite and adjacent. Then mark the other angle and label them again.`,
      `Make up a "find a side" question where x is underneath, and solve it.`,
      `Measure a slope near you (a ramp, a roof, a slide): its rise and its length. What angle does it make with the ground?`,
      `Why is sin θ never more than 1? Explain with a drawing.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wName, wRatio, wSame, wVal, wWhich, wTop, wBot, wAng, wDms, wCtx, wMis, wFlu } });
