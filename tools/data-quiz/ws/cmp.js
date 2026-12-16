
  /* =====================================================================
     COMPARING DATASETS — the paper's sections (ws/cmp.js)
     The order is the teaching tool's tabs: side by side (centre, spread,
     overlap, the sentence), mean or median, what can we say, then deciding.
     ===================================================================== */
  const twoQ = (level, kind, test) => gen(CM, 1, kind, (q, R) => R.g === 2 && tidyG(R) && (!test || test(q, R)), { size:"few" });
  /* ---------- A: centre and spread ---------- */
  function wSide(level, i, o, used){
    return fromItem(freshIt(used, () => i % 2 ? cmCons(level) : cmTyp(level)), { why:true });
  }
  /* ---------- B: draw two box plots on one scale ---------- */
  function wDraw2(level, i, o, used){
    let q, R;
    for(let t = 0; t < 40 && !q; t++){ const c = twoQ(level, pick(["centre", "tradeoff", "spread"]), (q, R) => R.c.dir || R.cons >= 0); if(c && !used.has(JSON.stringify(c.groups))){ used.add(JSON.stringify(c.groups)); q = c; } }
    R = CM.derive(q);
    const N = R.names, c = R.c, all = [].concat(...R.G.map(D => [D.min, D.max])), S = PX.scale(Math.min(...all), Math.max(...all), 9);
    const sumLine = (D, k) => `<div class="fiveL"><b>${N[k]}</b>: min ${V(D.min)}, Q₁ ${V(D.q1)}, median ${V(D.md)}, Q₃ ${V(D.q3)}, max ${V(D.max)}</div>`;
    const blank = PX.boxes(R.G.map((D, k) => ({ name:N[k], blank:true })), { S, unit:R.u, grid:true, fine:true, W:380, aria:"a scale to draw two box plots on" });
    const keyFig = PX.boxes(R.G.map((D, k) => ({ name:N[k], F:D.F })), { S, unit:R.u, labels:true, fine:true, W:380 });
    const typ = R.typ, k = R.cons;
    return { cc:"bp", ask:`${cmIntro(q, R)} Draw both box plots on the same scale. Then compare them.`, body:`<div class="fiveBox">${R.G.map(sumLine).join("")}</div>`,
      fig:blank, figKey:keyFig,
      ans:L => L <= 1 ? LINE("Typically higher:") + LINE("More consistent:") : LINE("Compare the centres:") + LINE("Compare the spreads:"),
      key:`Typically higher: <b>${typ >= 0 ? N[[...R.G.keys()].sort((a, b) => R.G[b].md - R.G[a].md)[0]] : "about the same"}</b> (medians ${V(R.G[0].md)} and ${V(R.G[1].md)}). More consistent: <b>${k >= 0 ? N[k] : "about the same"}</b> (IQRs ${V(R.G[0].iqr)} and ${V(R.G[1].iqr)}).`,
      why:`The median is the line inside each box; the IQR is the width of the box.` };
  }
  /* ---------- C: how much they overlap ---------- */
  function wOvl(level, i, o, used){ return fromItem(freshIt(used, () => cmOvl(level))); }
  /* ---------- D: say it in a sentence ---------- */
  function wSent(level, i, o, used){
    const it = freshIt(used, () => cmSent(level)), s = it.steps[0], right = s.opts.find(x => x.ok).h;
    const q = it.mq, R = CM.derive(q), c = R.c, N = R.names, t = R.typ, k = R.cons;
    const gaps = `Typically, ____________'s ${c.nn} were ____________, but ____________ was more consistent.`;
    return fromItem(it, { ask:`${cmIntro(q, R)} Complete the sentence that compares them${level === "sweet" || level === "mild" ? "" : ", then say how you know"}.`,
      ans:L => L <= 1 ? `<div class="gapS ind">${gaps}</div>` + (L === 1 ? LINE("How I know:") : "") : wls(L === 2 ? 2 : 3),
      key:right, whyKey:`The medians (${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}) say which is ${goodW(c)} typically; the IQRs (${V(R.G[0].iqr)} and ${V(R.G[1].iqr)}) say which is more consistent.` });
  }
  /* ---------- E: mean and σ, or median and IQR? ---------- */
  function wMeas(level, i, o, used){ return fromItem(freshIt(used, () => i % 2 ? cmTail(level) : cmMeas(level)), { why:i % 2 === 0 }); }
  /* ---------- F: True, False or Can't tell (three statements) ---------- */
  function wTfc(level, i, o, used){
    let q, R;
    for(let t = 0; t < 40 && !q; t++){ const c = gen(CM, 3, pick(["clear", "overlap"]), (q, R) => tidyG(R) && R.st.length >= 3 && R.st.some(s => s.a === "C"), { size:"few" }); if(c && !used.has(JSON.stringify(c.groups))){ used.add(JSON.stringify(c.groups)); q = c; } }
    R = CM.derive(q);
    const st = [R.st.find(s => s.a === "C")].concat(shuffle(R.st.filter(s => s.a !== "C")).slice(0, 2)), ord = shuffle(st);
    const W = { T:"True", F:"False", C:"Can't tell" };
    const tb = key => `<table class="tfcT"><tr><th>Statement</th><th>True</th><th>False</th><th>Can't tell</th></tr>${ord.map(s => `<tr><td class="st">${s.s}</td>${["T", "F", "C"].map(a => `<td class="ck">${key && s.a === a ? "✔" : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    return { cc:"tfc", ask:`${cmIntro(q, R)} Using only the box plots, tick True, False or Can't tell for each statement.`,
      fig:cmBoxes(R, { W:380 }), body:tb(false), bodyKey:tb(true),
      ans:L => L <= 1 ? "" : LINE("Why can't you tell?"),
      key:ord.map((s, j) => `${j + 1}. <b>${W[s.a]}</b>`).join("&ensp;"), why:ord.map((s, j) => `${j + 1}. ${s.why}`).join(" ") };
  }
  /* ---------- G: is the difference real? ---------- */
  function wReal(level, i, o, used){ return fromItem(freshIt(used, () => cmReal(level)), { why:true }); }
  /* ---------- H: decide ---------- */
  function wDec(level, i, o, used){ return fromItem(freshIt(used, () => cmDec(level)), { why:true }); }
  /* ---------- I: three groups ---------- */
  function wThree(level, i, o, used){ return fromItem(freshIt(used, () => cmThree(level)), { why:true }); }
  /* ---------- J: spot the mistake (a comparison that misreads the box plots) ---------- */
  function wMis(level, i, o, used){
    let q;
    for(let t = 0; t < 40 && !q; t++){ const c = twoQ(level, "tradeoff", (q, R) => R.c.dir && R.typ >= 0 && R.cons >= 0 && R.typ !== R.cons); if(c && !used.has(JSON.stringify(c.groups))){ used.add(JSON.stringify(c.groups)); q = c; } }
    const R = CM.derive(q), c = R.c, N = R.names, t = R.typ, k = R.cons, nm = pick(NAMES);
    const wide = 1 - k, hiMax = R.G[0].max >= R.G[1].max ? 0 : 1;
    const K = [
      { s:`${N[wide]} is more consistent, because its box is bigger.`, why:`A bigger box (a larger IQR) means the middle half is more spread out: <b>${N[k]}</b> is more consistent.` },
      { s:`${N[wide]} had more ${c.nn}, because its box is bigger.`, why:`The size of a box shows how spread out the middle half is, not how many values there are: ${N[0]} and ${N[1]} have ${R.G[0].n} and ${R.G[1].n} values.` },
      { s:`${N[t]} is typically ${goodW(c)}, because the end of ${POSS(N[t])} right whisker is further along.`, why:`The ends of the whiskers are single values (the max and the min). To compare what is typical, compare the medians: ${V(R.G[0].md)} and ${V(R.G[1].md)}.` }
    ];
    const m = K[(i + rnd(0, 2)) % K.length];
    return { ask:`${cmIntro(q, R)} ${nm} wrote this comparison. What is wrong with it? Write a correct comparison.`, fig:cmBoxes(R, { W:380 }),
      body:`<div class="stW"><div class="who">${nm} wrote:</div><div class="ln2 bad">${m.s}</div></div>`,
      ans:L => LINE("What is wrong:") + (L >= 2 ? wls(1) : "") + LINE("A correct comparison:") + wls(1),
      key:`Typically, ${POSS(N[t])} ${c.nn} were ${goodW(c)}, but ${N[k]} was more consistent.`, why:m.why };
  }
  /* ---------- K: fluency ---------- */
  function wFlu(level, i, o, used){
    const q = twoQ(level, pick(["centre", "tradeoff", "spread"])), R = CM.derive(q), N = R.names, [A, B] = R.G;
    return { cc:"flu", ask:"", body:`<span class="fluE"><span class="un">${N[0]}</span> ${V(A.min)}, ${V(A.q1)}, ${V(A.md)}, ${V(A.q3)}, ${V(A.max)} &ensp;<span class="un">${N[1]}</span> ${V(B.min)}, ${V(B.q1)}, ${V(B.md)}, ${V(B.q3)}, ${V(B.max)} &ensp;<span class="un">difference in medians, IQRs</span></span>`,
      key:`${V(Math.abs(A.md - B.md))}; ${V(A.iqr)} and ${V(B.iqr)}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Centre and spread",
      desc:"Two box plots on one scale: which is typically higher (the medians) and which is more consistent (the IQRs), and why.",
      ex:() => `the medians: typical; the boxes: consistent`, head:() => "Compare the box plots. Circle the letter, then say why.", cols:two, make:mk(wSide), card },
    { k:"B", col:"#6d28d9", bg:"#f5f3ff", n:1, title:"Draw two box plots on one scale",
      desc:"Two five-number summaries: draw both box plots on the printed scale, then compare the centres and the spreads. The key draws them, labelled.",
      ex:() => `one scale, two box plots`, head:() => "Draw the box plots on the same scale, then compare them.", cols:full, make:mk(wDraw2), card },
    { k:"C", col:"#0e7490", bg:"#ecfeff", n:2, title:"How much they overlap",
      desc:"Where one group's median falls in the other's box plot: less than 25%, 25–50%, 50–75% or more than 75% of the other group is past it.",
      ex:() => `the median above Q₃: more than 75%`, head:() => "How much do they overlap? Each section holds a quarter of the values.", cols:two, make:mk(wOvl), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Say it in a sentence",
      desc:"Sweet and Mild: a sentence with gaps (which is typically better, which is more consistent). Medium and Spicy: written in full on lines. The key gives the sentence.",
      ex:() => `Typically ___, but ___ was more consistent.`, head:() => "Say it in a sentence: the centre and the spread, in context.", cols:two, make:mk(wSent), card },
    { k:"E", col:"#c2410c", bg:"#fff7ed", n:2, title:"Mean or median?",
      desc:"Two dot plots: which statistics to compare (mean and σ when both are symmetric, median and IQR when one has a tail), and which is larger, the mean or the median, when there is a tail.",
      ex:() => `a tail pulls the mean`, head:() => "Mean and σ, or median and IQR? Circle the letter.", cols:two, make:mk(wMeas), card },
    { k:"F", col:"#be185d", bg:"#fdf2f8", n:1, title:"True, False or Can't tell",
      desc:"Three statements about two box plots, in a table to tick: one of them always Can't tell (box plots don't show the mean, how many values, or one person's result).",
      ex:() => `The mean is higher? Can't tell`, head:() => "Using only the box plots: True, False or Can't tell?", cols:full, make:mk(wTfc), card },
    { k:"G", col:"#15803d", bg:"#f0fdf4", n:1, title:"Is the difference real?",
      desc:"A median outside the other group's box is good evidence of a real difference; each median inside the other's box, and another sample could easily swap them.",
      ex:() => `median outside the other box`, head:() => "Is there good evidence of a real difference? Circle the letter, then say why.", cols:two, make:mk(wReal), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:1, title:"Decide",
      desc:"One is better typically, the other more consistent: which is better for a typical occasion, and which for someone who needs it every time (read the whisker ends).",
      ex:() => `a quick trip, or never late?`, head:() => "Decide: which is better for this person? Circle the letter, then say why.", cols:two, make:mk(wDec), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Three groups",
      desc:"Three box plots on one scale: the highest median, or the least consistent (the widest box).",
      ex:() => `three medians`, head:() => "Three groups: compare them.", cols:two, make:mk(wThree), card },
    { k:"J", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"A comparison that misreads the box plots: a bigger box called more consistent, a bigger box read as more values, or the whisker ends used for what is typical.",
      ex:() => `bigger box = more consistent?`, head:() => "Spot the mistake: what is wrong? Then write a correct comparison.", cols:two, make:mk(wMis), card },
    { k:"K", col:"#334155", bg:"#f8fafc", n:6, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Two five-number summaries: the difference in the medians and each IQR, answer only.",
      ex:() => `22 − 18 = 4; 10 and 6`, head:() => "Fluency: the difference in medians, and both IQRs.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    const A = { min:16, q1:19, med:22, q3:28, max:36 }, B = { min:20, q1:23, med:25, q3:27, max:30 };
    const fig = PX.boxes([{ name:"Route 21", F:A }, { name:"Route 34", F:B }], { unit:"min", W:300, aria:"two bus routes on parallel box plots" });
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">minutes to school on two bus routes</span></div>`
      + `<div class="exLine"><span class="k">CENTRE</span>${W("the medians are 22 and 25: Route 21 is typically quicker")}</div>`
      + `<div class="exLine"><span class="k">SPREAD</span>${W("the IQRs are 9 and 4: Route 34 is more consistent")}</div>`
      + `<div class="exLine"><span class="k">SENTENCE</span>${W("Typically Route 21's trips were shorter, but Route 34 was more consistent.")}</div>`
      + `<div class="exLine"><span class="k">DECIDE</span>${W("a quick trip most days: Route 21; never late: Route 34 (never more than 30 min)")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis A: Comparing Datasets", paper:"Data Analysis A: Comparing Datasets", code:"Stage 5 · MA5-DAT-C-01",
    types:TYPES, levels:LV_(["read two box plots", "overlap, sentences", "mean or median, Can't tell", "real? decide"]), example,
    yourTurn:n => [
      `Make up two datasets of 7 values with the same median but different IQRs. Draw their box plots on one scale.`,
      `Write a statement about two box plots that is "Can't tell". Explain why the box plots can't answer it.`,
      `When should you compare medians and IQRs instead of means and standard deviations? Give an example.`,
      `Make up a "spot the mistake" comparison for a partner, with the answer.`,
      `One route is quicker typically, the other more consistent. Who should choose which? Explain.`
    ][n % 5],
    api:{ wSide, wDraw2, wOvl, wSent, wMeas, wTfc, wReal, wDec, wThree, wMis, wFlu } });
