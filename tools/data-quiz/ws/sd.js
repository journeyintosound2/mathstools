
  /* =====================================================================
     STANDARD DEVIATION — the paper's sections (ws/sd.js)
     The order is the teaching tool's tabs: the balance point, how spread
     out, work it out, then what changes σ, compare, and working backwards.
     ===================================================================== */
  /* ---------- the squares table, printed (Sweet and Mild): x, x − mean, its square ---------- */
  function sqTable(data, R, key){
    const rows = data.map((x, i) => `<tr><td>${V(x)}</td><td${key ? ' class="k"' : ""}>${key ? (R.dev[i] > 0 ? "+" : "") + V(R.dev[i]) : ""}</td><td${key ? ' class="k"' : ""}>${key ? V(R.sq[i]) : ""}</td></tr>`).join("");
    return `<table class="sdT"><tr><th>x</th><th>x − mean</th><th>(x − mean)²</th></tr>${rows}<tr class="tot"><th colspan="2">Total of the squares</th><td${key ? ' class="k"' : ""}>${key ? V(R.sqTot) : ""}</td></tr></table>`;
  }
  /* ---------- A: the balance point ---------- */
  function wMean(level, i, o, used){
    const it = freshIt(used, () => sdMean(level));
    return fromItem(it, { side:level === "sweet", work:level === "mild" ? 1 : 0 });
  }
  /* ---------- B: which is more spread out? ---------- */
  function wMore(level, i, o, used){
    if(level === "spicy" && i % 2 === 1) return fromItem(freshIt(used, () => sdMost()), { why:true });
    const ask = level === "sweet" ? (i % 2 ? "cons" : "spread") : pick(["spread", "sd", "cons"]);
    return fromItem(freshIt(used, () => sdMore(level, ask)), { why:true });
  }
  /* ---------- C: work out σ ---------- */
  function wCalc(level, i, o, used){
    const how = level === "sweet" ? (i % 2 ? "dot" : "list") : level === "mild" ? (i % 2 ? "any" : "exact") : level === "medium" ? (i % 2 ? "dot" : "list") : (i % 2 ? "freq" : "list");
    const it = freshIt(used, () => sdCalc(level, how)), s = it.steps[0], f = s.fields[0];
    const data = (it.mq && it.mq.data) || [];
    const R = it.mq ? SD.derive(it.mq) : null;
    if(!R || !R.dev) return fromItem(it);
    const dpw = f.dp ? `, to ${wordN(f.dp)} decimal place` : "";
    const frame = L => L <= 1
      ? `<div class="ptAns ind"><span class="wd">Mean</span>${BX("w")}</div><div class="ind">${sqTable(data, R, false)}</div>`
        + `<div class="ptAns ind"><span class="wd">Share the total between the ${data.length} values:</span>${BX("w")}</div>`
        + `<div class="ptAns ind"><span class="mpre">σ = </span><span class="rtP">√${BX("w")}</span><span class="mpre"> ${f.dp ? "≈" : "="} </span>${BX("w")}${UNIT(f.unit || "")}</div>`
      : wls(L === 2 ? 3 : 4) + `<div class="mrow ind"><span class="mpre">σ ${f.dp ? "≈" : "="} </span><span class="ln"></span>${dpw ? `<span class="wd tl">(${dpw.slice(2)})</span>` : ""}</div>`;
    const q0 = fromItem(it, { ans:frame });
    if(R.dev && lvl({ level }) <= 1) q0.bodyKey = `<div class="ind">${sqTable(data, R, true)}</div>`;
    return q0;
  }
  /* ---------- D: a calculator's σx and sx ---------- */
  function wMode(level, i, o, used){
    if(i % 2 === 1 && (level === "medium" || level === "spicy")) return fromItem(freshIt(used, () => sdCalc("medium", "list")));
    return fromItem(freshIt(used, () => sdCalcMode(level)), { why:true });
  }
  /* ---------- E: what changes σ ---------- */
  function wChange(level, i, o, used){
    const K = { sweet:["add", "dbl", "sub"], mild:["far", "add", "dbl", "num"], medium:["num", "mid", "far", "sub"], spicy:["two", "num", "mid"] }[level];
    return fromItem(freshIt(used, () => sdChange(level, K[i % K.length])), { why:true });
  }
  /* ---------- F: compare two groups with the mean and σ ---------- */
  function wCmp(level, i, o, used){
    if(level === "sweet" || level === "mild") return fromItem(freshIt(used, () => sdCmp(level, i % 2 ? "mean" : "cons")), { why:true });
    const it = freshIt(used, () => sdCmp(level, "sent")), s = it.steps[0], right = s.opts.find(x => x.ok).h;
    return fromItem(it, { ask:stripT(it.q).replace(" Which sentence is correct?", " Write one sentence that compares them: which is higher on average, and which is more consistent?"),
      ans:L => wls(L >= 2 ? 3 : 2), key:right });
  }
  /* ---------- G: within one standard deviation ---------- */
  function wInside(level, i, o, used){ return fromItem(freshIt(used, () => sdInside(level)), { side:level !== "spicy", work:level === "mild" ? 1 : 0 }); }
  /* ---------- H: work backwards ---------- */
  function wBack(level, i, o, used){ return fromItem(freshIt(used, () => sdBack(level, level === "sweet" || level === "mild" || i % 2 === 0 ? "one" : "add")), { work:1 }); }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => sdMis(level === "sweet" ? "medium" : level)), s = it.steps[0];
    return fromItem(it, { ans:L => (L <= 1 ? answerOf(it, L) : "") + LINE(L <= 1 ? "The right σ:" : "What went wrong, and the right σ:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- J: fluency ---------- */
  function wFlu(level, i, o, used){
    const it = freshIt(used, () => sdCalc(level === "sweet" || level === "mild" ? level : "medium", "list")), R = SD.derive(it.mq), f = it.steps[0].fields[0];
    return { cc:"flu", ask:"", body:`<span class="fluE">${listOf(it.mq.data)}&ensp;<span class="un">mean, σ${f.dp ? " (1 d.p.)" : ""}</span></span>`,
      key:`mean ${f.dp ? VD(R.m, 1) : V(R.m)}, σ ${f.dp ? "≈" : "="} ${V(f.ans)}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#c2410c", bg:"#fff7ed", n:2, title:"The balance point",
      desc:"The mean as the point where a dot plot balances: from a dot plot (Sweet), from a list with a decimal answer (Mild and up). The key gives the total shared out equally.",
      ex:() => `<span class="nw">4, 2, 5, 4, 9, 7, 4, 5</span>: mean 5`, head:() => "Find the mean: add the values and share the total equally.", cols:two, make:mk(wMean), card },
    { k:"B", col:"#2563eb", bg:"#eff6ff", n:2, title:"How spread out?",
      desc:"Two dot plots on one scale: which is more spread out, which has the larger σ, which is more consistent, and why. Spicy: three datasets with the same mean (the largest range isn't the largest σ).",
      ex:() => `Route 21 or Route 34?`, head:() => "Which is more spread out? Circle the letter, then say why.", cols:two, make:mk(wMore), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Work out σ",
      desc:"Sweet and Mild: a printed table (x, x − mean, its square) with boxes for the mean, the total, the share and the square root. Medium and Spicy: from a list, a dot plot or a frequency table, to 1 decimal place, on lines.",
      ex:() => `σ = <span class="nw">√4 = 2</span>`, head:() => "Work out the standard deviation σ: the distance from the mean, squared, shared out, then square-rooted.", cols:two, make:mk(wCalc), card },
    { k:"D", col:"#0f766e", bg:"#f0fdfa", n:1, title:"σx or sx",
      desc:"A calculator's statistics screen: which number is the standard deviation? (σx divides by n; sx by n − 1.) Medium and Spicy add one to find with a calculator.",
      ex:() => `σx = 2.24, sx = 2.50`, head:() => "Use the calculator: σx is the standard deviation of the data.", cols:two, make:mk(wMode), card },
    { k:"E", col:"#be185d", bg:"#fdf2f8", n:2, title:"What changes σ?",
      desc:"Add the same amount to every value (σ stays the same), double every value (σ doubles), one far value (σ grows), one value at the mean (σ shrinks a little), and the new σ from a rule.",
      ex:() => `+5 to every value: σ stays 3`, head:() => "What happens to the standard deviation? Circle the letter, then say why.", cols:two, make:mk(wChange), card },
    { k:"F", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Compare with the mean and σ",
      desc:"Two groups in a table of means and standard deviations: which is higher on average, which is more consistent (Sweet, Mild); a sentence that says both (Medium, Spicy).",
      ex:() => `mean 25, σ 1.4 or mean 25, σ 3.7`, head:() => "Compare the two groups: the mean for the average, σ for the consistency.", cols:two, make:mk(wCmp), card },
    { k:"G", col:"#15803d", bg:"#f0fdf4", n:1, title:"Within one standard deviation",
      desc:"The mean and σ given: count the values from mean − σ to mean + σ on a dot plot (the band is given at Sweet to Medium; Spicy works it out).",
      ex:() => `mean 12, σ 2.5: 9.5 to 14.5`, head:() => "How many values are within one standard deviation of the mean?", cols:two, make:mk(wInside), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:1, title:"Work backwards",
      desc:"The mean and all but one value: find the missing one (the total is mean × how many). Spicy: one value added changes the mean; what was it?",
      ex:() => `mean 6 of 5 values: total 30`, head:() => "Work backwards from the mean: use the total.", cols:two, make:mk(wBack), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"Someone's working for σ: divided by n − 1, forgot the square root, didn't square the deviations, or used the median. Circle what went wrong (Sweet, Mild) or say it (Medium, Spicy), then give the right σ.",
      ex:() => `20 ÷ 4 = 5?`, head:() => "Spot the mistake: what went wrong? Then give the right σ.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:8, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"The mean and σ of a short list, answer only. Good as a warm-up page on its own, with a calculator.",
      ex:() => `2, 4, 6, 0, 3: mean 3, σ 2`, head:() => "Fluency: the mean and the standard deviation.", cols:o => o.density === "roomy" ? 1 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`, d = [4, 2, 5, 4, 9, 7, 4, 5];
    const fig = PX.dots([{ data:d }], { mean:[5], unit:"hours", W:300, aria:"the homework hours on a dot plot" });
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">σ for the homework hours 4, 2, 5, 4, 9, 7, 4, 5</span></div>`
      + `<div class="exLine"><span class="k">MEAN</span>${W("the total is 40, shared between 8 values:")} <span class="nw">40 ÷ 8 = 5</span></div>`
      + `<div class="exLine"><span class="k">DISTANCES</span><span class="nw">−1, −3, 0, −1, +4, +2, −1, 0</span>&ensp;${W("(they add to 0, so square them)")}</div>`
      + `<div class="exLine"><span class="k">SQUARES</span><span class="nw">1 + 9 + 0 + 1 + 16 + 4 + 1 + 0 = 32</span>&ensp;${W("shared out:")} <span class="nw">32 ÷ 8 = 4</span></div>`
      + `<div class="exLine"><span class="k">SQUARE ROOT</span><span class="nw">σ = ${ROOT("4")} = 2</span> ${W("hours: a typical distance from the mean")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis A: Standard Deviation", paper:"Data Analysis A: Standard Deviation", code:"Stage 5 · MA5-DAT-C-01",
    types:TYPES, levels:LV_(["whole-number means, σ exact", "σ to 1 d.p., far values", "dot plots, tables, σx", "backwards, largest σ"]), example,
    yourTurn:n => [
      `Make a dataset of five values with a mean of 6 and a standard deviation of 0. Then change one value so σ is as small as it can be without being 0.`,
      `Two classes have the same mean mark. Class A has σ = 4 and Class B has σ = 11. Describe what each dot plot might look like.`,
      `Why do we square the distances from the mean instead of just adding them? Try it with 3, 5, 7.`,
      `Make up a "spot the mistake" question about σ for a partner, with the answer.`,
      `Add 10 to every value in a dataset. Explain why the mean changes but σ doesn't.`
    ][n % 5],
    api:{ wMean, wMore, wCalc, wMode, wChange, wCmp, wInside, wBack, wMis, wFlu, sqTable } });
