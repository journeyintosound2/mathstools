
  /* =====================================================================
     TWO VARIABLES — the paper's sections (tools/data-b-quiz/ws/tv.js)
     The order is the teaching tool's tabs: one variable or two, plot it,
     the line of best fit, describe it, predict; then mistakes. The quizzes'
     makers give each question; the paper adds a grid to plot and draw on,
     words to circle, and a key that draws the answer.
     ===================================================================== */
  const ANS = "#15803d", PINK = "#db2777", FIT = "#c2410c";
  const at = (L, i, list) => list[i % list.length];
  const nameOf = c => (u => u ? ` (${u})` : "")(c.xu);
  /* ---------- A: one variable or two? ---------- */
  function wOne(level, i, o, used){
    const K = { sweet:[() => vcOne("sweet", "one"), () => vcOne("sweet", "two")], mild:[() => vcOne("mild", "grp"), () => vcOne("mild"), () => vcGraph("mild")],
      medium:[() => vcOne("medium", "grp"), () => vcGraph("medium"), () => vcDesign("medium")], spicy:[() => vcGraph("spicy", "grp"), () => vcDesign("spicy"), () => vcOne("spicy", "grp")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- B: which goes across? ---------- */
  function wAcross(level, i, o, used){
    const mode = level === "sweet" ? undefined : level === "mild" ? (i % 2 ? "dep" : undefined) : "why";
    return fromItem(freshIt(used, () => vcAcross(level, mode)));
  }
  /* ---------- C: association or cause? ---------- */
  function wCause(level, i, o, used){
    const K = { sweet:[() => vcAssoc("sweet"), () => vcThird("sweet")], mild:[() => vcSent("mild"), () => vcThird("mild"), () => vcAssoc("mild")],
      medium:[() => vcThird("medium"), () => vcTest("medium"), () => vcSent("medium")], spicy:[() => vcThirdNew("spicy"), () => vcTest("spicy"), () => vcSent("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" && it.steps[0].t === "mc" });
  }
  /* ---------- D: plot the pairs (a printed grid: scales at Sweet and Mild, axes only at Medium, blank at Spicy) ---------- */
  function wPlot(level, i, o, used){
    const it = freshIt(used, () => slPlot(level)), s = it.steps[0], f = s.fields[0], c = it.R.c;
    const given = f.given.map(j => f.P[j]);
    const tbl = PX.table(c, f.P, { hi:level === "sweet" ? f.P[0] : null, max:5 });
    const ask = L => {
      const q = paperText(it.q);
      if(L <= 1) return q;
      if(L === 2) return q + " First write a scale on each axis: the values go from " + `${V(Math.min(...f.P.map(p => p[0])))} to ${V(Math.max(...f.P.map(p => p[0])))} across and ${V(Math.min(...f.P.map(p => p[1])))} to ${V(Math.max(...f.P.map(p => p[1])))} up.`;
      return q.replace(" A zigzag shows a scale that doesn't start at 0.", "") + " Draw the axes on the grid, label them, and choose a scale for each (use a zigzag if a scale doesn't start at 0).";
    };
    const grid = L => gridFor(f, L, false, { P:given, cols:given.map(() => "#64748b") });
    const keyFig = PX.scatter({ fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, mm:PICS, P:f.P, cols:f.P.map((p, j) => f.given.includes(j) ? "#64748b" : ANS) });
    return { it, side:true, cc:"plot", ask, fig:grid, figKey:keyFig, body:tbl,
      ans:() => "", key:`The ${wordN(f.P.length - f.given.length)} dots, as drawn.`, why:s.why() };
  }
  /* ---------- E: read a dot, choose a scale ---------- */
  function wRead(level, i, o, used){
    const K = { sweet:[() => vcDot("sweet"), () => slRead("sweet")], mild:[() => slRead("mild"), () => slAxes("mild", "zig"), () => vcDot("mild", true)],
      medium:[() => slRead("medium"), () => slAxes("medium", "zig"), () => vcDot("medium", true)], spicy:[() => slAxes("spicy"), () => slRead("spicy"), () => slAxes("spicy", "zig")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "spicy" && it.steps[0].t === "mc" });
  }
  /* ---------- F: choose the line of best fit ---------- */
  function wChoose(level, i, o, used){
    const K = { sweet:[() => slBest("sweet"), () => slWhy("sweet"), () => slCount("sweet")], mild:[() => slBest("mild"), () => slWhy("mild"), () => slBal("mild")],
      medium:[() => slBestPics("medium"), () => slWhy("medium"), () => slBal("medium")], spicy:[() => slBestPics("spicy"), () => slWhy("spicy"), () => slBal("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- G: draw a line of best fit (the mean point first at Medium and Spicy, every other question) ---------- */
  function wDraw(level, i, o, used){
    if((level === "medium" || level === "spicy") && i % 2 === 1){
      const it = freshIt(used, () => slMean(level)), s = it.steps[0], P = it.R.P, c = it.R.c, F = TV.fitOf(P), fr = it.R.fr;
      const mx = s.fields[0].ans, my = s.fields[1].ans;
      const base = { fr, xn:XN(c), yn:YN(c), fine:true, mm:PICS, P };
      const ln = { m:F.m, b:F.b, xa:it.R.xlo - it.R.xr * .04, xb:it.R.xhi + it.R.xr * .04, c:FIT, w:3 };
      return { it, side:true, cc:"draw", ask:paperText(it.q) + " Mark the mean point on the graph with a cross, then draw a line of best fit through it with a ruler.",
        fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { lines:[ln], marks:[{ x:mx, y:my, c:PINK, lab:"mean point" }] })),
        body:PX.table(c, P, { max:4 }), ans:L => L <= 1 ? `<div class="ptAns">${it.lines.map(l => l.replace(/@F\d+@/g, BX("w"))).join(" ")}</div>` : wls(2) + `<div class="mrow nw2">${PRE("mean point (")}<span class="ln sh"></span><span class="mpre">,</span><span class="ln sh"></span><span class="mpre">)</span></div>`,
        key:`mean point (<b>${V(mx)}</b>, <b>${V(my)}</b>)`, why:s.why() + " A line of best fit through it, following the trend." };
    }
    const it = freshIt(used, () => slDraw(level)), s = it.steps[0], f = s.fields[0];
    const F = it.R ? it.R.L : TV.fitOf(f.P), ab = TV.aboveBelow(f.P, F);
    const xr = Math.max(...f.P.map(p => p[0])) - Math.min(...f.P.map(p => p[0]));
    const ln = { m:F.m, b:F.b, xa:Math.min(...f.P.map(p => p[0])) - xr * .04, xb:Math.max(...f.P.map(p => p[0])) + xr * .04, c:FIT, w:3 };
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, fine:true, mm:PIC(), P:f.P };
    const count = L => L <= 1 ? `<div class="ptAns">${PRE("Points above your line:")}${BX()}${PRE("&ensp;below:")}${BX()}</div><div class="circ">About the same? If not, move your line.</div>`
      : wls(L === 2 ? 1 : 2);
    return { it, side:true, cc:"draw", ask:L => paperText(it.q) + (L >= 2 ? " Then say how you know it is a good line of best fit." : ""),
      fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { lines:[ln] })), ans:count,
      key:`A straight line through the middle, following the trend: for the line drawn, <b>${ab.a}</b> above and <b>${ab.b}</b> below.`, why:s.why() };
  }
  /* ---------- H: outliers ---------- */
  function wOut(level, i, o, used){
    const K = { sweet:["pick"], mild:["pick", "line"], medium:["pick", "line", "keep"], spicy:["line", "keep", "pick"] }[level], k = at(level, i, K);
    if(k === "line") return fromItem(freshIt(used, () => slOutLine(level)), { why:level === "spicy" });
    if(k === "keep") return fromItem(freshIt(used, () => slOutKeep(level)));
    const it = freshIt(used, () => slOut(level)), f = it.steps[0].fields[0];
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, fine:true, mm:PIC(), P:f.P };
    return { it, side:true, cc:"out", ask:paperText(it.q) + (LVI[level] >= 2 ? " Then say what it might mean." : ""),
      fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { ring:{ i:f.ans, c:PINK } })),
      ans:L => L >= 2 ? PLINE("It might be:") + wls(1) : "", key:`The ringed point, <b>${ptN(f.P[f.ans])}</b>.`,
      why:it.steps[0].why() + (LVI[level] >= 2 ? " It might be a mistake in measuring or writing down, or a real but unusual case." : "") };
  }
  /* ---------- I: describe the association ---------- */
  function wDesc(level, i, o, used){
    const K = { sweet:[() => dpDir("sweet"), () => dpStr("sweet"), () => dpForm("sweet"), () => dpDesc("sweet")], mild:[() => dpDesc("mild"), () => dpStr("mild"), () => dpForm("mild")],
      medium:[() => dpDesc("medium"), () => dpDesc("medium", "out")], spicy:[() => dpDesc("spicy", pick(["curve", "out"])), () => dpDesc("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    if(it.steps[0].t !== "gaps") return fromItem(it);
    return fromItem(it, { ask:L => L <= 1 ? paperText(it.q) : paperText(it.q) + " Write a sentence: the strength, the direction and the form." });
  }
  /* ---------- J: match and compare scatter plots ---------- */
  function wMatch(level, i, o, used){
    const K = { sweet:[() => dpMatch("sweet")], mild:[() => dpMatch("mild"), () => dpSteep("mild")], medium:[() => dpMatch("medium"), () => dpSteep("medium"), () => dpSure("medium")],
      spicy:[() => dpSteep("spicy"), () => dpSure("spicy"), () => dpMatch("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level !== "sweet" && it.cat !== "bv-match" });
  }
  /* ---------- K: predict from the line (inside the data, and backwards) ---------- */
  function wPred(level, i, o, used){
    const back = (level === "mild" || level === "medium" || level === "spicy") && i % 2 === 1;
    const it = freshIt(used, back ? () => dpBack(level) : () => dpPred(level, level === "spicy" && i % 3 === 2 ? "weak" : undefined));
    const R = it.R, c = R.c, f = it.steps[0].fields[0];
    const g = back ? { x:niceRead(R.tx, R.fr.xs), y:R.ty } : { x:R.xin, y:niceRead(yOn(R.L, R.xin), R.fr.ys) };
    const keyFig = PX.scatter({ P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), fine:true, mm:PIC(), lines:[lineOn(R)], guides:[{ x:g.x, y:g.y, c:ANS }] });
    const nice = back ? g.x : g.y, unit = back ? c.xu : c.yu;
    return fromItem(it, { side:true, figKey:keyFig, ask:L => paperText(it.q) + (L >= 2 ? " Show on the graph how you read it." : ""),
      key:`about <b>${uin(c, back ? "x" : "y", nice)}</b> (anything within a small square is right)`, whyKey:it.steps[0].why() });
  }
  /* ---------- L: how reliable is a prediction? ---------- */
  function wRel(level, i, o, used){
    const K = { sweet:[() => dpInEx("sweet")], mild:[() => dpInEx("mild"), () => dpOutside("mild")], medium:[() => dpOutside("medium"), () => dpWhy("medium"), () => dpInEx("medium")],
      spicy:[() => dpImp("spicy"), () => dpWhy("spicy"), () => dpOutside("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "spicy" || (level === "medium" && it.cat === "bv-inex") });
  }
  /* ---------- M: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = { sweet:[() => vcMis("medium", "cause"), () => dpMis("medium", "extra")], mild:[() => vcMis("medium", "cause"), () => dpMis("medium", "steep"), () => vcMis("medium", "axes")],
      medium:[() => vcMis("medium", "grp"), () => dpMis("medium", "extra"), () => vcMis("medium", "cause")], spicy:[() => dpMis("spicy", "steep"), () => vcMis("spicy", "axes"), () => dpMis("spicy", "cause")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- N (extra): the equation of a line of best fit, from two points on it ---------- */
  function wEq(level, i, o, used){
    let it = null, R = null, pA, pB;
    for(let t = 0; t < 40 && !R; t++){
      const g = gen(5, "inside", (q, R2) => R2.out < 0 && R2.str === "strong"); if(!g) continue;
      const Rg = g.R, fr = Rg.fr, xs = fr.xs;
      const xA = Math.ceil((Rg.xlo + Rg.xr * .05) / xs - 1e-9) * xs, xB = Math.floor((Rg.xhi - Rg.xr * .05) / xs + 1e-9) * xs;
      if(xB - xA < xs * 2) continue;
      const my = PX.minorOf(fr.ys, fr.y1 - fr.y0, 30), yA = r10(Math.round(yOn(Rg.L, xA) / my) * my), yB = r10(Math.round(yOn(Rg.L, xB) / my) * my);
      if(yA < fr.y0 || yA > fr.y1 || yB < fr.y0 || yB > fr.y1 || yA === yB) continue;
      const sig = "eq|" + Rg.c.xs + Rg.c.ys + xA + yA; if(used.has(sig)) continue; used.add(sig);
      R = Rg; pA = [xA, yA]; pB = [xB, yB]; it = { q:g.q, R };
    }
    if(!R) return wPred(level, i, o, used);
    const c = R.c, m = (pB[1] - pA[1]) / (pB[0] - pA[0]), b = pA[1] - m * pA[0];
    const dp = x => Math.abs(x - Math.round(x)) < 1e-9 ? V(x) : V(rd(x, 2));
    const ln = { m, b, xa:R.fr.x0, xb:R.fr.x1, c:FIT, w:3 };
    const L0 = LVI[level];
    const marks = L0 <= 1 ? [{ x:pA[0], y:pA[1], c:PINK, lab:L0 === 0 ? `(${V(pA[0])}, ${V(pA[1])})` : "A" }, { x:pB[0], y:pB[1], c:PINK, lab:L0 === 0 ? `(${V(pB[0])}, ${V(pB[1])})` : "B" }] : [];
    const base = { P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), fine:true, mm:PIC(), lines:[ln] };
    const xp = R.xin, yp = m * xp + b;
    const ask = `${cap(c.t(R.n))}. The line of best fit is drawn. ` + (L0 === 0 ? "It passes through the two marked points." : L0 === 1 ? "Read the two marked points A and B." : "Choose two points on the line where it crosses grid lines.")
      + ` Find its gradient and where it meets the vertical axis, write its equation (y = ${c.ys}, x = ${c.xs}), and use it to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", xp)}.`
      + (L0 === 3 ? ` What does the gradient mean in this story?` : "");
    const ans = L => (L <= 1 ? `<div class="ptAns">${PRE("gradient =")}${BX("w")}</div><div class="ptAns">${PRE("y =")}${BX("w")}<span class="mpre">x +</span>${BX("w")}</div><div class="ptAns">${PRE("prediction: about")}${BX("w")}${UNIT(c.yu || "")}</div>`
      : wls(L === 2 ? 3 : 4)) + (L0 === 3 ? PLINE("The gradient means:") : "");
    return { it, side:true, cc:"eq", ask, fig:PX.scatter(Object.assign({}, base, { marks })), figKey:PX.scatter(Object.assign({}, base, { marks:[{ x:pA[0], y:pA[1], c:PINK }, { x:pB[0], y:pB[1], c:PINK }], guides:[{ x:xp, y:yp, c:ANS }] })), ans,
      key:`gradient = <b>${dp(m)}</b>, y = <b>${dp(m)}</b>x ${b < 0 ? "−" : "+"} <b>${dp(Math.abs(b))}</b>; prediction about <b>${uin(c, "y", rd(yp, 1))}</b>`,
      why:`Through (${V(pA[0])}, ${V(pA[1])}) and (${V(pB[0])}, ${V(pB[1])}): gradient = (${V(pB[1])} − ${V(pA[1])}) ÷ (${V(pB[0])} − ${V(pA[0])}) = ${dp(m)}. Where it meets the vertical axis (x = 0): ${dp(b)}. So ${c.ys} ≈ ${dp(m)} × ${c.xs} ${b < 0 ? "−" : "+"} ${dp(Math.abs(b))}.`
        + (L0 === 3 ? ` The gradient: each extra ${c.xu || "unit"} of ${c.xs} goes with about ${dp(Math.abs(m))} ${c.yu || ""} ${m > 0 ? "more" : "less"} ${c.ys}, on average (not for every one).` : "") };
  }
  /* ---------- O (extra): our own data ---------- */
  const OWN_PAIRS = ["arm span and height", "hand span and height", "foot length and height", "the length of your stride and your height", "how many seconds you can stand on one foot and how many you can hold your breath"];
  function wOwn(level, i){
    const rows = Array.from({ length:10 }, (v, k) => `<tr><td>${k + 1}</td><td></td><td></td></tr>`).join("");
    const tbl = `<table class="ownT"><tr><th>#</th><th>across: ______________</th><th>up: ______________</th></tr>${rows}</table>`;
    const grid = PX.scatter({ fr:{ x0:0, x1:10, xs:1, y0:0, y1:10, ys:1 }, mx:.5, my:.5, axes:false, xn:"", yn:"", mm:86, P:[] });
    return { cc:"own", side:true, ask:`Our own data. Choose two numerical variables to measure on each person in a group (for example ${OWN_PAIRS[i % OWN_PAIRS.length]}). Write your question, then record ten pairs.`,
      fig:grid, body:`<div class="ownQ">${PLINE("Our question:")}${PLINE("Which goes across, and why:")}</div>${tbl}`,
      ans:() => [`Plot the pairs on the grid: draw the axes, label them and choose the scales.`, `Describe the association (strength, direction, form):`, `Draw a line of best fit, and make one prediction inside your data:`, `Does one cause the other? How could you find out?`]
        .map((t, k) => `<div class="lineQ ind">${t}</div>` + (k ? wls(k === 3 ? 2 : 1) : "")).join(""),
      key:"Answers will vary. Check: two numerical variables measured on each person, the variable that might cause the change across, axes labelled with units and even scales, a line of best fit with about as many points above as below, a prediction inside the data, and an association described without claiming a cause.", why:"" };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#2563eb", bg:"#eff6ff", n:2, title:"One variable or two?",
      desc:"Does a question need one numerical variable (one measurement of each) or two (a pair of measurements of each person or thing)? Mild and up: which graph shows the data best, and which question needs two variables.",
      ex:() => `“Do taller people have longer arms?” Two`, head:() => "One variable or two? Circle the letter.", cols:two, make:mk(wOne), card },
    { k:"B", col:"#0891b2", bg:"#ecfeff", n:2, title:"Which goes across?",
      desc:"The variable that might cause the change (the independent variable) goes across; the one that responds goes up. Mild: the dependent variable; Medium and Spicy: the reason.",
      ex:() => `age across, height up`, head:() => "Which variable goes across, on the horizontal axis?", cols:two, make:mk(wAcross), card },
    { k:"C", col:"#be185d", bg:"#fdf2f8", n:2, title:"Association or cause?",
      desc:"Two variables that go up together are associated: that doesn't mean one causes the other. A third variable (the temperature, the size of the town, the students' age) can affect both. Medium and Spicy: how to find out (an experiment), and new stories.",
      ex:() => `ice creams and sunburn: the temperature`, head:() => "Is it a cause? Circle the letter, or the words.", cols:two, make:mk(wCause), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Plot the pairs",
      desc:"A table of pairs and a printed grid. Sweet: axes from 0 with the scales printed and the first pair plotted. Mild: scales printed, a zigzag where a scale doesn't start at 0. Medium: the axes, the student writes the scales. Spicy: a blank grid, the student draws the axes and chooses the scales. The key plots every dot.",
      ex:() => `(6, 85): 6 across, 85 up`, head:() => "Plot the pairs from the table on the grid.", cols:full, make:mk(wPlot), card },
    { k:"E", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Read the graph and its scales",
      desc:"Read the pair a ringed dot shows (from choices at Sweet, typed at Mild and up), and choose the best scale for an axis: from 0 or with a zigzag, in sensible steps.",
      ex:() => `ringed dot: 60 km/h, 40 m`, head:() => "Read the scatter plot.", cols:two, make:mk(wRead), card },
    { k:"F", col:"#c2410c", bg:"#fff7ed", n:2, title:"Choose the line of best fit",
      desc:"Which line is the best line of best fit, and what is wrong with the others: it joins the dots, joins the first and last points, sits above or below most points, or is too steep or too flat. Count the points above and below a line.",
      ex:() => `most points below it: move it down`, head:() => "Which is the best line of best fit? Circle the letter.", cols:two, make:mk(wChoose), card },
    { k:"G", col:"#9a3412", bg:"#fff7ed", n:2, title:"Draw a line of best fit",
      desc:"The scatter plot is printed: draw a line of best fit by eye with a ruler. Sweet and Mild count the points above and below. Medium and Spicy: every other one works out the mean point first and draws the line through it. The key draws the line.",
      ex:() => `5 above, 5 below`, head:() => "Draw a line of best fit by eye with a ruler.", cols:two, make:mk(wDraw), card },
    { k:"H", col:"#db2777", bg:"#fdf2f8", n:1, title:"Outliers",
      desc:"Circle the point that doesn't fit the pattern; which of two lines was pulled by an outlier; and whether to leave an outlier out (only if it is a mistake).",
      ex:() => `(1, 30): far above the rest`, head:() => "Find the outlier.", cols:two, make:mk(wOut), card },
    { k:"I", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Describe the association",
      desc:"Direction (positive, negative or none), strength (strong, moderate or weak, by how close the points are to a line) and form (linear or non-linear). Sweet and Mild circle the words; Medium and Spicy write the sentence (and describe the rest when there is an outlier).",
      ex:() => `a strong positive linear association`, head:() => "Describe the association.", cols:two, make:mk(wDesc), card },
    { k:"J", col:"#4338ca", bg:"#eef2ff", n:1, title:"Match and compare scatter plots",
      desc:"Which scatter plot shows a given description; which of two is stronger (steeper is not stronger); which line would give the more reliable predictions.",
      ex:() => `steeper is not stronger`, head:() => "Which scatter plot? Circle the letter.", cols:two, make:mk(wMatch), card },
    { k:"K", col:"#15803d", bg:"#f0fdf4", n:2, title:"Predict from the line",
      desc:"Read a prediction from the line of best fit, inside the data (interpolation): up to the line and across. Mild and up also work backwards from a value up the side. The key draws the reading.",
      ex:() => `about 64 cm`, head:() => "Use the line of best fit to predict.", cols:two, make:mk(wPred), card },
    { k:"L", col:"#b45309", bg:"#fffbeb", n:2, title:"How reliable is a prediction?",
      desc:"Interpolation or extrapolation; why a prediction far outside the data may fail (or come out impossible); why a weak association gives only a rough prediction. The limits of the model.",
      ex:() => `far outside the data: not reliable`, head:() => "How reliable is the prediction?", cols:two, make:mk(wRel), card },
    { k:"M", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"Someone's claim: an association called a cause, the axes the wrong way round, steeper read as stronger, a far prediction called reliable. Say what is wrong.",
      ex:() => `“steeper means stronger”`, head:() => "Spot the mistake: what is wrong?", cols:two, make:mk(wMis), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"The equation of the line",
      desc:"Beyond the Data analysis B dot points (from Linear relationships): the gradient and vertical intercept of a line of best fit from two points on it, its equation, and a prediction from the equation. Spicy: what the gradient means in the story.",
      ex:() => `y = 0.95x + 8`, head:() => "The equation of a line of best fit.", cols:full, make:mk(wEq), card },
    { k:"O", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Our own data",
      desc:"A page to gather the class's own data with two numerical variables: the question, which goes across, a table of ten pairs, a blank grid, a description, a line of best fit, a prediction, and is it a cause?",
      ex:() => `arm span and height`, head:() => "Our own data.", cols:full, make:mk(wOwn), card }
  ];
  function example(){
    const P = [[150, 155], [155, 154], [160, 163], [165, 164], [170, 173], [175, 172]], F = TV.fitOf(P), ab = TV.aboveBelow(P, F);
    const fr = { x0:145, x1:180, xs:5, y0:145, y1:180, ys:5 };
    const yp = F.m * 162 + F.b;
    const fig = PX.scatter({ P, fr, xn:"Arm span (cm)", yn:"Height (cm)", mx:1, my:1, fine:true, mm:70, lines:[{ m:F.m, b:F.b, xa:147, xb:178, c:FIT, w:3 }], guides:[{ x:162, y:yp, c:ANS }], aria:"arm span and height of six students" });
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">arm span and height of six students</span></div>`
      + `<div class="exLine"><span class="k">ACROSS</span>${W("arm span (it might help explain the height); up: height. Each dot is one student:")} <span class="nw">(150, 155)</span> ${W("is 150 across, 155 up.")}</div>`
      + `<div class="exLine"><span class="k">LINE</span>${W("one straight line through the middle, following the trend:")} <span class="nw">${ab.a}</span> ${W("points above,")} <span class="nw">${ab.b}</span> ${W("below.")}</div>`
      + `<div class="exLine"><span class="k">DESCRIBE</span>${W("the points go up from left to right, close to a line: a")} <b>strong positive linear</b> ${W("association.")}</div>`
      + `<div class="exLine"><span class="k">PREDICT</span>${W("arm span 162 cm: up to the line, then across:")} <span class="nw">about ${V(Math.round(yp))} cm</span> ${W("(inside the data: interpolation). It is an association, not a cause.")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis B: Two Variables", paper:"Data Analysis B: Two Variables", code:"Stage 5 · MA5-DAT-C-02",
    types:TYPES, levels:LV_(["axes from 0, clear patterns", "zigzags, strength, counts", "more points, outliers, backwards", "blank grids, far predictions"]), example,
    yourTurn:n => [
      `Write a question that needs two numerical variables, and one that needs only one. Explain the difference.`,
      `Two variables go up together, but neither causes the other. Make up an example and name the third variable.`,
      `Sketch a scatter plot with a strong negative association, and another with a weak positive one.`,
      `Why is a prediction far outside the data risky? Use an example where the line gives an impossible answer.`,
      `Make up a "spot the mistake" question about a line of best fit for a partner, with the answer.`
    ][n % 5],
    api:{ wOne, wAcross, wCause, wPlot, wRead, wChoose, wDraw, wOut, wDesc, wMatch, wPred, wRel, wMis, wEq, wOwn } });
