
  /* =====================================================================
     QUARTILES AND BOX PLOTS — the paper's sections (ws/qb.js)
     The order is the teaching tool's tabs: build it (order, halve, the five
     numbers, draw it), read it, from a graph, range or IQR, the shape.
     ===================================================================== */
  /* ---------- the data as cards, with a row of places to write them in order (Sweet and Mild) ---------- */
  const placesRow = n => `<div class="slotRow ind">${'<span class="slot"></span>'.repeat(n)}</div>`;
  function orderedKey(a){
    const s = sortN(a), n = s.length, h = Math.floor(n / 2), P = posOf(n);
    return `<div class="ordK ind">${s.map((v, i) => { const mid = n % 2 ? i === h : (i === h - 1 || i === h); const qq = [P.q1, P.q3].some(p => Math.abs(p - (i + 1)) < .6); return `<span class="oc${mid ? " md" : qq ? " qt" : ""}">${V(v)}</span>`; }).join("")}</div>`;
  }
  /* ---------- A: order and halve (the median and the quartiles) ---------- */
  function wHalve(level, i, o, used){
    const odd = level === "sweet" || (level !== "spicy" && i % 2 === 0);
    const q = (() => { for(let t = 0; t < 40; t++){ const q = gen(QB, 1, odd ? "odd" : "even", (q, R) => q.data.length <= (level === "sweet" ? 11 : 14) && R.iqr >= 2); const k = q.data.join(","); if(!used.has(k)){ used.add(k); return q; } } return gen(QB, 1, "mix"); })();
    const R = QB.derive(q), u = qbU(q), a = q.data, [lo, hi] = halves(a);
    const L0 = lvl({ level });
    return { side:false, ask:`${qbT(q)}. Write the values in order, then find the median, Q₁ and Q₃.`,
      fig:L0 <= 1 ? PX.cards(a) : `<div class="dataBox">${listOf(a)}</div>`, figKey:`<div class="dataBox">${listOf(a)}</div>`,
      ans:L => (L <= 1 ? placesRow(a.length) : wls(1))
        + (L <= 1 ? `<div class="ptAns ind fvRow"><span class="fv"><span class="wd">Median</span>${BX()}</span><span class="fv"><span class="wd">Q₁</span>${BX()}</span><span class="fv"><span class="wd">Q₃</span>${BX()}</span></div>` : LINE("Median =") + LINE("Q₁ =") + LINE("Q₃ =")),
      bodyKey:orderedKey(a),
      key:`Median <b>${V(R.med)}</b>, Q₁ <b>${V(R.q1)}</b>, Q₃ <b>${V(R.q3)}</b>`,
      why:`${a.length} values: the median is ${medWhy(a, R)}${a.length % 2 ? ", left out of both halves" : ""}. Lower half ${listOf(lo)}: Q₁ = ${V(R.q1)}. Upper half ${listOf(hi)}: Q₃ = ${V(R.q3)}.` };
  }
  /* ---------- B: the five-number summary ---------- */
  function wFive(level, i, o, used){
    const src = level === "sweet" ? "list" : level === "mild" ? (i % 2 ? "dot" : "list") : level === "medium" ? (i % 2 ? "stem" : "dot") : (i % 2 ? "stem" : "hist");
    let q;
    for(let t = 0; t < 40 && !q; t++){
      const c = src === "list" ? gen(QB, 1, level === "sweet" ? "odd" : "mix", (q, R) => q.data.length <= 13 && R.iqr >= 2) : gen(QB, 2, src, (q, R) => q.data.length <= 19 && R.iqr >= 2 && (src !== "dot" || R.max - R.min <= 40) && (src !== "hist" || R.max - R.min <= 18));
      if(c && !used.has(c.data.join(","))){ used.add(c.data.join(",")); q = c; }
    }
    const R = QB.derive(q), u = qbU(q), F = R.F;
    const pic = src === "stem" ? PX.stem(q.data, { unit:u }) : src === "hist" ? PX.cols(q.data, { unit:u }) : src === "dot" ? PX.dots([{ data:q.data }], { unit:u }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`;
    const what = { list:qbT(q), dot:`The dot plot shows ${lc(qbT(q))}`, stem:`The stem-and-leaf plot shows ${lc(qbT(q))}`, hist:`The column graph shows ${lc(qbT(q))}` }[src];
    const B = (k, w) => `<span class="fv"><span class="wd">${w}</span>${BX()}</span>`;
    return { side:src !== "list", ask:`${what}. Write the five-number summary, then the range and the IQR.`, fig:pic,
      ans:L => `<div class="ptAns ind fvRow">${B("min", "min")}${B("q1", "Q₁")}${B("med", "median")}${B("q3", "Q₃")}${B("max", "max")}</div>`
        + (L <= 1 ? `<div class="ptAns ind fvRow"><span class="fv"><span class="wd">Range</span>${BX()}</span><span class="fv"><span class="wd">IQR</span>${BX()}</span></div>` : LINE("Range =") + LINE("IQR =")),
      key:`min <b>${V(F.min)}</b>, Q₁ <b>${V(F.q1)}</b>, median <b>${V(F.med)}</b>, Q₃ <b>${V(F.q3)}</b>, max <b>${V(F.max)}</b>; range <b>${V(R.rg)}</b>, IQR <b>${V(R.iqr)}</b>`,
      why:`${q.data.length} values: the median is ${medWhy(q.data, R)}; each half has ${R.P.lowN} values. Range = ${V(F.max)} − ${V(F.min)}; IQR = ${V(F.q3)} − ${V(F.q1)}.` };
  }
  /* ---------- C: draw the box plot on a printed scale ---------- */
  function wDraw(level, i, o, used){
    const src = level === "sweet" ? "five" : level === "mild" ? "list" : level === "medium" ? "dot" : "stem";
    return fromItem(freshIt(used, () => qbDraw(level, src)), { side:false, ans:L => L <= 1 && src !== "five" ? `<div class="ptAns ind fvRow"><span class="wd">min</span>${BX("s")}<span class="wd">Q₁</span>${BX("s")}<span class="wd">median</span>${BX("s")}<span class="wd">Q₃</span>${BX("s")}<span class="wd">max</span>${BX("s")}</div>` : "" });
  }
  /* ---------- D: read a box plot ---------- */
  function wRead(level, i, o, used){
    if(level === "spicy" && i % 2 === 1) return fromItem(freshIt(used, () => qbQuarterBack(level)), { side:false });
    const K = { sweet:["med", "max", "q1", "q3"], mild:["iqr", "range", "q3"], medium:["iqr", "range"], spicy:["iqr", "range"] }[level];
    return fromItem(freshIt(used, () => qbRead(level, K[i % K.length])), { side:false });
  }
  /* ---------- E: a quarter in each section ---------- */
  function wQuarter(level, i, o, used){
    const F = { sweet:["box", "abmed", "blq1", "abq3"], mild:["abq1", "blq3", "box", "mid"], medium:["mid", "abq1", "blq3"], spicy:["mid", "abq1", "blq3"] }[level];
    return fromItem(freshIt(used, () => qbQuarter(level, F[i % F.length])), { side:false });
  }
  /* ---------- F: from a graph ---------- */
  function wGraph(level, i, o, used){
    const src = level === "sweet" || level === "mild" ? "dot" : i % 2 ? "stem" : "hist";
    const key = { sweet:["med"], mild:["med", "q1", "q3"], medium:["q1", "q3", "iqr"], spicy:["iqr"] }[level];
    return fromItem(freshIt(used, () => qbGraph(level, src, key[i % key.length])), { side:src !== "hist", work:level === "mild" ? 1 : 0 });
  }
  /* ---------- G: range or IQR (one far value) ---------- */
  function wOut(level, i, o, used){
    const kind = level === "sweet" || level === "mild" ? "far" : i % 2 ? "mid" : "far";
    return fromItem(freshIt(used, () => qbOut(level, kind, level === "spicy" && i % 2 === 0)), { side:false, why:true });
  }
  /* ---------- H: the shape ---------- */
  function wShape(level, i, o, used){ return fromItem(freshIt(used, () => qbShape(level, level === "sweet" || level === "mild" ? "dot" : i % 2 ? "box" : "dot")), { side:false, why:true }); }
  /* ---------- I: grouped data ---------- */
  function wGroup(level, i, o, used){ return fromItem(freshIt(used, () => qbGroup(level, ["med", "q1", "q3"][i % 3])), { side:false }); }
  /* ---------- J: outliers by the 1.5 × IQR rule ---------- */
  function wFence(level, i, o, used){ return fromItem(freshIt(used, () => qbFence(level, i % 2 ? "mc" : "num")), { side:false, work:1 }); }
  /* ---------- K: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => qbMis(level));
    return fromItem(it, { ans:L => (L <= 1 ? answerOf(it, L) : "") + LINE(L <= 1 ? "Done right:" : "What went wrong, and the right answer:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- L: fluency ---------- */
  function wFlu(level, i, o, used){
    const q = gen(QB, 1, level === "sweet" ? "odd" : "mix", (q, R) => q.data.length <= 11), R = QB.derive(q), F = R.F;
    return { cc:"flu", ask:"", body:`<span class="fluE">${listOf(q.data)}&ensp;<span class="un">median, Q₁, Q₃</span></span>`, key:`${V(F.med)}, ${V(F.q1)}, ${V(F.q3)}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#15803d", bg:"#f0fdf4", n:2, title:"Order and halve",
      desc:"The data as cards with places to write them in order (Sweet, Mild), then the median, Q₁ and Q₃. With an odd number of values the median is left out of both halves. The key rings the median and the quartiles.",
      ex:() => `<span class="nw">3 5 6 [7] 8 9 12</span>`, head:() => "Put the values in order, then halve, and halve each half.", cols:two, make:mk(wHalve), card },
    { k:"B", col:"#7c3aed", bg:"#faf5ff", n:2, title:"The five-number summary",
      desc:"From a list (Sweet), a dot plot (Mild), a stem-and-leaf plot (Medium) or a column graph (Spicy): min, Q₁, median, Q₃, max, then the range and the IQR.",
      ex:() => `min 12, Q₁ 18, median 23, Q₃ 30, max 41`, head:() => "Write the five-number summary, then the range and the IQR.", cols:two, make:mk(wFive), card },
    { k:"C", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Draw the box plot",
      desc:"On a printed scale: from a five-number summary (Sweet), a list (Mild), a dot plot (Medium) or a stem-and-leaf plot (Spicy). The key draws it, labelled.",
      ex:() => `the box from Q₁ to Q₃, whiskers to min and max`, head:() => "Draw the box plot on the scale.", cols:two, make:mk(wDraw), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Read a box plot",
      desc:"The median, a quartile or the max (Sweet), the IQR and the range (Mild and up); Spicy: which value has 75% of the data above it?",
      ex:() => `IQR = Q₃ − Q₁`, head:() => "Read the box plot.", cols:two, make:mk(wRead), card },
    { k:"E", col:"#0e7490", bg:"#ecfeff", n:2, title:"A quarter in each section",
      desc:"About what percentage of the values are in the box, above the median, below Q₁…? Each section holds about a quarter of the values, however long it looks.",
      ex:() => `between Q₁ and Q₃: about 50%`, head:() => "Each section of a box plot holds about a quarter of the values. Circle the letter.", cols:two, make:mk(wQuarter), card },
    { k:"F", col:"#0f766e", bg:"#f0fdfa", n:2, title:"From a graph",
      desc:"The median, a quartile or the IQR read from a dot plot (Sweet, Mild), a column graph or a stem-and-leaf plot (Medium, Spicy): count to the position.",
      ex:() => `16 values: Q₁ is halfway between the 4th and 5th`, head:() => "Count to the right position on the graph.", cols:two, make:mk(wGraph), card },
    { k:"G", col:"#be185d", bg:"#fdf2f8", n:1, title:"Range or IQR?",
      desc:"One far value changes the range a lot and the IQR hardly at all; spreading out the middle changes the IQR but not the range. Spicy: the new range.",
      ex:() => `62 → 71: the range jumps`, head:() => "Which measure of spread changes? Circle the letter, then say why.", cols:two, make:mk(wOut), card },
    { k:"H", col:"#c2410c", bg:"#fff7ed", n:1, title:"The shape",
      desc:"Symmetric, positively skewed (a tail to the right) or negatively skewed, from a dot plot (Sweet, Mild) or a box plot (Medium, Spicy). The key says where the mean sits.",
      ex:() => `a tail to the right: positively skewed`, head:() => "Describe the shape. Circle the letter, then say why.", cols:two, make:mk(wShape), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:2, off:true, tag:"extra", tagCls:"extra", title:"Grouped data",
      desc:"A grouped histogram: which class contains the median, Q₁ or Q₃? Add up the columns to the position.",
      ex:() => `20 values: the median is between the 10th and 11th`, head:() => "Which class contains it? Add up the columns.", cols:two, make:mk(wGroup), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:2, off:true, tag:"extra", tagCls:"extra", title:"Outliers (1.5 × IQR)",
      desc:"The upper fence Q₃ + 1.5 × IQR, and whether a value is an outlier by that rule.",
      ex:() => `Q₃ + 1.5 × IQR`, head:() => "Outliers: a value more than 1.5 × IQR above Q₃ (or below Q₁).", cols:two, make:mk(wFence), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"Someone's working: didn't order the data, found the range not the IQR, took the median from Q₃, used the wrong position for the median.",
      ex:() => `IQR = max − min?`, head:() => "Spot the mistake: what went wrong? Then do it right.", cols:two, make:mk(wMis), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:8, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"The median, Q₁ and Q₃ of a short list, answer only. Good as a warm-up page on its own.",
      ex:() => `<span class="nw">2, 4, 5, 7, 9, 10, 12</span>: 7, 4, 10`, head:() => "Fluency: the median, Q₁ and Q₃.", cols:o => o.density === "roomy" ? 1 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const d = [21, 14, 28, 18, 25, 33, 16, 22, 30, 19, 26], F = PX.five(d), W = t => `<span class="w">${t}</span>`;
    const fig = PX.boxes([{ F }], { labels:true, unit:"push-ups", W:300, aria:"the push-ups box plot" });
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">the box plot for 11 push-up counts</span></div>`
      + `<div class="exLine"><span class="k">ORDER</span><span class="nw">14 16 18 19 21 [22] 25 26 28 30 33</span></div>`
      + `<div class="exLine"><span class="k">MEDIAN</span>${W("11 values: the 6th,")} <span class="nw">22</span>${W(", left out of both halves")}</div>`
      + `<div class="exLine"><span class="k">QUARTILES</span>${W("each half has 5: Q₁ is the 3rd value,")} <span class="nw">18</span>${W("; Q₃ is the 9th,")} <span class="nw">28</span></div>`
      + `<div class="exLine"><span class="k">BOX PLOT</span>${W("the box from 18 to 28, a line at 22, whiskers to 14 and 33: a quarter of the values in each section")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis A: Quartiles and Box Plots", paper:"Data Analysis A: Quartiles and Box Plots", code:"Stage 5 · MA5-DAT-C-01",
    types:TYPES, levels:LV_(["7–11 values, odd", "even, IQR, dot plots", "stem-and-leaf, shape", "grouped, outliers"]), example,
    yourTurn:n => [
      `Make a dataset of 9 values with a median of 20 and an IQR of 10. Draw its box plot.`,
      `Two different datasets have the same box plot. Write both down. What does a box plot hide?`,
      `Why does one very large value change the range but hardly change the IQR? Show it with an example.`,
      `Make up a "spot the mistake" question about quartiles for a partner, with the answer.`,
      `A box plot's left whisker is twice as long as its right. Does that mean more values are on the left? Explain.`
    ][n % 5],
    api:{ wHalve, wFive, wDraw, wRead, wQuarter, wGraph, wOut, wShape, wGroup, wFence, wMis, wFlu } });
