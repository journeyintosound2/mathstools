
  /* =====================================================================
     ROUNDING AND SIGNIFICANT FIGURES — the paper's makers and pictures (ws/rsf.js)
     ===================================================================== */
  const RS = ENG.rsf;
  const lvlT = k => RS.levelText(k);
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);

  /* ---------- the nearer mark: a number line zoomed in to the level of accuracy (mm) ---------- */
  function nlSVG(R, o){
    o = o || {};
    const W = 78, H = o.key ? 24 : 21, x0 = 6, x1 = W - 6, y = 13, span = toF(subD(R.hi, R.lo));
    const X = v => x0 + (toF(subD(v, R.lo)) / span) * (x1 - x0), px = X(R.x), k = R.k;
    let s = `<svg class="pic nl" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="${x0 - 3}" y1="${y}" x2="${x1 + 3}" y2="${y}" stroke="#334155" stroke-width=".35"/>`;
    for(let i = 0; i <= 10; i++){ const xx = x0 + i * (x1 - x0) / 10, big = i === 0 || i === 10, mid = i === 5;
      s += `<line x1="${xx}" y1="${y - (big ? 2.6 : mid ? 1.8 : 1.2)}" x2="${xx}" y2="${y + (big ? 2.6 : mid ? 1.8 : 1.2)}" stroke="${big ? "#1d4ed8" : "#334155"}" stroke-width="${big ? .55 : .25}"/>`; }
    const dp = Math.max(0, -k);
    s += `<text class="svT" x="${x0}" y="${y + 6.6}" text-anchor="middle" font-size="3.4" fill="#1d4ed8">${fx(R.lo, dp)}</text><text class="svT" x="${x1}" y="${y + 6.6}" text-anchor="middle" font-size="3.4" fill="#1d4ed8">${fx(R.hi, dp)}</text>`;
    if(o.half || o.key){ const xm = (x0 + x1) / 2; s += `<line x1="${xm}" y1="${y - 4}" x2="${xm}" y2="${y + 4}" stroke="#7c3aed" stroke-width=".35" stroke-dasharray="1 .7"/><text class="svL" x="${xm}" y="${y + 6.6}" text-anchor="middle" font-size="2.3" fill="#6d28d9">halfway${o.key ? " " + dS(R.mid) : ""}</text>`; }
    s += `<circle cx="${px}" cy="${y}" r="1" fill="#c2410c"/><line x1="${px}" y1="${y - 1}" x2="${px}" y2="${y - 4.4}" stroke="#c2410c" stroke-width=".35"/><text class="svT" x="${Math.min(Math.max(px, 10), W - 10)}" y="${y - 5.4}" text-anchor="middle" font-size="3.4" fill="#c2410c">${dS(R.x)}</text>`;
    if(o.key){ const xt = R.up ? x1 : x0; s += `<path d="M${px} ${y + 9} L${xt} ${y + 9}" stroke="#15803d" stroke-width=".5"/><path d="M${xt} ${y + 9} l${R.up ? -1.5 : 1.5} -.9 v1.8 z" fill="#15803d"/>`; }
    return s + `</svg>`;
  }
  /* ---------- digit tiles (significant figures) ---------- */
  function tilesSVG(str, key){
    const I = RS.sfInfo(str), ch = I.ch, w = 6.6, gap = .9;
    const n = ch.length, W = ch.reduce((a, c) => a + (c === "." ? 2.4 : w + gap), 0) + 2, H = 10;
    let s = `<svg class="pic tl" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`, x = 1;
    ch.forEach((c, i) => {
      if(c === "."){ s += `<circle cx="${x + .9}" cy="${H - 2}" r=".6" fill="#0f172a"/>`; x += 2.4; return; }
      const cat = I.cat[i], sig = cat === "sig" || cat === "in" || cat === "trailD", maybe = cat === "trailW";
      const fill = key ? (sig ? "#dbeafe" : maybe ? "#fef3c7" : "#fff") : "#fff", st = key ? (sig ? "#1d4ed8" : maybe ? "#d97706" : "#94a3b8") : "#334155";
      s += `<rect x="${x}" y="1" width="${w}" height="${H - 2}" rx="1" fill="${fill}" stroke="${st}" stroke-width="${key && sig ? .5 : .3}"/><text class="svT" x="${x + w / 2}" y="${H - 2.6}" text-anchor="middle" font-size="4.8" fill="#0f172a">${c}</text>`;
      x += w + gap;
    });
    return s + `</svg>`;
  }

  /* ---------- A: the nearer mark ---------- */
  function wMark(level, i, o, used){
    const kind = level === "sweet" ? (i % 2 ? "nearest" : "whole") : level === "mild" ? "dp" : level === "medium" ? (i % 2 ? "carry" : "dp") : pick(["half", "carry", "dp"]);
    const q = fresh(used, keyOf, () => gen(RS, 1, kind, (q, R) => {
      if(kind === "whole") return q.k <= 2 && sigs(q.x) <= 4;
      if(kind === "dp") return level === "mild" ? q.k === -1 : q.k <= -2;
      return true; }));
    const R = RS.derive(q), dp = R.dp;
    return { q, side:true, cc:"mk", ask:`Round ${NUMH(q.x)} to ${lvlT(q.k)}.`,
      fig:nlSVG(R, { half:level === "sweet" }), figKey:nlSVG(R, { key:true }),
      ans:Lv => Lv === 0 ? LINE("Halfway is") + LINE("Nearer to") + NUMB(`${NUMH(q.x)} ≈`) : Lv === 1 ? LINE("Halfway is") + NUMB(`${NUMH(q.x)} ≈`) : LINE(`${NUMH(q.x)} ≈`),
      key:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}`,
      why:`Between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}; halfway is ${dS(R.mid)}. ${R.half ? "Exactly halfway rounds up." : `It is nearer ${fx(R.r, dp)}.`}${R.carry && dp > 0 ? " The 0 at the end shows the level of accuracy." : ""}` };
  }
  /* ---------- B: round to a level of accuracy ---------- */
  function wLevel(level, i, o, used){
    const ctx = level !== "sweet" && i % 3 === 2;
    const kind = ctx ? "ctx" : level === "sweet" ? pick(["whole", "nearest"]) : level === "mild" ? pick(["dp", "whole"]) : level === "medium" ? pick(["dp", "carry", "half"]) : pick(["carry", "half", "dp"]);
    const q = fresh(used, keyOf, () => gen(RS, 1, kind, (q, R) => kind === "dp" && level === "mild" ? q.k >= -2 : level === "sweet" ? q.k <= 3 && lead(q.x) <= 4 : true));
    const R = RS.derive(q), c = R.c, dp = R.dp;
    return { q, ask:c ? `${c.t} Round it ${c.ask}.` : `Round ${NUMH(q.x)} to ${lvlT(q.k)}.`,
      ans:Lv => Lv <= 1 ? NUMB(c ? "≈" : `${NUMH(q.x)} ≈`, c ? c.u : "") : LINE("≈"),
      key:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}${c ? " " + c.u : ""}`,
      why:`Between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}: the next digit is ${R.dig}, ${+R.dig >= 5 ? "5 or more, so round up" : "less than 5, so round down"}.${R.carry ? " Rounding up carries." : ""}` };
  }
  /* ---------- C: count the significant figures ---------- */
  function wCount(level, i, o, used){
    const has = (I, c) => I.cat.includes(c);
    const q = fresh(used, q => q.str, () => gen(RS, 2, "count", (q, R) => { const I = R.info; if(I.maybe) return false;
      if(level === "sweet") return (has(I, "lead") || has(I, "in")) && !has(I, "trailD");
      if(level === "mild") return has(I, "trailD");
      return ["lead", "in", "trailD"].filter(c => has(I, c)).length >= 2; }));
    const R = RS.derive(q), I = R.info, tiles = level === "sweet" || level === "mild";
    const why = ["Start at the first digit that isn't 0"];
    if(has(I, "lead")) why.push("the zeros in front only show where the point is");
    if(has(I, "in")) why.push("zeros in between count");
    if(has(I, "trailD")) why.push("a 0 at the end, after the point, counts: it shows the precision");
    return { q, side:tiles, cc:"ct", ask:`How many significant figures does ${NUMH(I.s)} have?${tiles ? " Shade the significant ones." : ""}`,
      fig:tiles ? tilesSVG(q.str, false) : null, figKey:tiles ? tilesSVG(q.str, true) : null,
      ans:Lv => NUMB("Significant figures:"), key:`${I.sure} significant figure${I.sure === 1 ? "" : "s"}`, why:why.join("; ") + "." };
  }
  /* ---------- D: round to significant figures ---------- */
  function wSig(level, i, o, used){
    const toSci = level === "spicy" && i % 2 === 1;
    const kind = level === "sweet" ? "big" : level === "mild" ? (i % 2 ? "small" : "big") : pick(["big", "small", "zeros"]);
    const q = fresh(used, keyOf, () => gen(RS, 2, kind, q => level === "sweet" ? q.n <= 2 : level === "mild" ? q.n <= 2 : q.n >= 2));
    const R = RS.derive(q), n = q.n, sfs = `${wordN(n)} significant figure${n === 1 ? "" : "s"}`;
    const frontS = fx(pow10(R.r, -lead(R.r)), n - 1);
    return { q, ask:`Round ${NUMH(q.x)} to ${sfs}${toSci ? ", and write the answer in scientific notation" : ""}.`,
      ans:Lv => toSci ? SCIB("≈ ") : Lv === 0 ? LINE(`The ${["", "first", "second", "third"][n] || n + "th"} significant figure is in the`, " place") + NUMB(`${NUMH(q.x)} ≈`) : Lv === 1 ? NUMB(`${NUMH(q.x)} ≈`) : LINE("≈"),
      key:toSci ? `${NUMH(q.x)} ≈ ${NUMH(R.rs)} = ${SCIH(frontS, lead(R.r))}` : `${NUMH(q.x)} ≈ ${NUMH(R.rs)}`,
      why:`The ${["", "first", "second", "third", "fourth"][n] || n + "th"} significant figure is in the ${RS.PLACES[R.k]} place, so round to ${R.place}.${lead(q.x) < 0 ? " The zeros in front aren't significant." : R.k > 0 ? " Zeros hold the places, so the size stays the same." : ""}` };
  }
  /* ---------- E: one measurement, three units ---------- */
  function wUnits(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(RS, 2, "units"));
    const R = RS.derive(q), U = R.U, s = R.strs;
    const tb = key => `<table class="nmT"><tr>${U.map(u => `<th>${u}</th>`).join("")}<th>Significant figures</th></tr><tr>${s.map(v => `<td>${NUMH(v)}</td>`).join("")}<td${key ? ' class="k"' : ""}>${key ? R.n : ""}</td></tr></table>`;
    return { q, ask:`The same measurement in three units. How many significant figures does it have? Why do the zeros change?`,
      body:tb(false), ans:Lv => (Lv <= 1 ? "" : "") + LINE("Why:"),
      key:`${R.n} significant figures in every unit`, why:`The same digits (${q.v.d.split("").join(", ")}) hold the measurement; the zeros only show where the point is, so they change with the unit.` };
  }
  /* ---------- F: truncate or round ---------- */
  function wTrunc(level, i, o, used){
    const qs = [];
    for(let t = 0; t < 3; t++) qs.push(fresh(used, keyOf, () => gen(RS, 3, "trunc", q => level === "sweet" || level === "mild" ? q.k === -1 : true)));
    const Rs = qs.map(q => RS.derive(q));
    const tb = key => `<table class="nmT"><tr><th>Number</th><th>Level</th><th>Truncated</th><th>Rounded</th></tr>${qs.map((q, j) => `<tr><td>${NUMH(q.x)}</td><td style="font-family:var(--uiFont);font-size:.72em;font-weight:800">${-q.k} d.p.</td><td${key ? ' class="k"' : ""}>${key ? NUMH(Rs[j].trs) : ""}</td><td${key ? ' class="k"' : ""}>${key ? NUMH(Rs[j].rs) : ""}</td></tr>`).join("")}</table>`;
    return { cc:"tr", ask:`Truncate each number (cut off the digits), then round it. When are they different?`, body:tb(false), bodyKey:tb(true),
      ans:() => LINE("Different when"), key:`Truncating and rounding differ when the next digit is 5 or more.`, why:`Truncating keeps the digits up to the level of accuracy; rounding goes to the nearer mark.` };
  }
  /* ---------- G: round now, or at the end? ---------- */
  function wEarly(level, i, o, used){
    const q = fresh(used, q => String(q.ctx) + (q.gen ? decStr(q.gen.a, false) : ""), () => gen(RS, 3, "early", (q, R) => !sameD(R.endAns, R.earlyAns)));
    const R = RS.derive(q), c = R.c, f = c.first, money = R.money, pre = money ? "$" : "", u = money ? "" : (c.second.u || "");
    const nm = pick(["Ella", "Ravi", "Tom", "Lily", "Hana"]);
    return { q, cc:"ea", ask:c.t + (q.gen ? "" : ` Give the answer to ${money ? "the nearest cent" : lvlT(c.k)}.`),
      body:`<div class="lineQ">${nm} rounded the ${f.name} first: ${f.pi ? "π" : f.ex} ≈ ${NUMH(R.e1s)}, and got ${pre}${NUMH(fx(R.earlyAns, R.dp))}${u ? " " + u : ""}.</div>`,
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB(`Keep every digit: ${pre}`, u) + LINE(`Why is ${nm}'s answer out?`),
      key:`${pre}${NUMH(fx(R.endAns, R.dp))}${u ? " " + u : ""}`,
      why:`Keep every digit: ${f.pi ? "π" : f.ex} ${f.approx || f.pi ? "≈" : "="} ${NUMH(R.v1s)}${f.approx ? "…" : ""}, then ${NUMH(dS(R.full))}${f.approx ? "…" : ""}. ${nm} rounded early, and the error grew in the next step.` };
  }
  /* ---------- H: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const kinds = level === "sweet" ? ["trunc", "stages"] : ["stages", "zeros", "trail", "trunc"];
    const kind = kinds[(i + MSEED) % kinds.length], nm = pick(["Sam", "Mia", "Leo", "Ali", "Ivy", "Max"]);
    const A = "Spot the mistake: what went wrong? Then give the right answer.";
    if(kind === "stages"){ const a = rnd(1, 9), b = rnd(0, 8), c = rnd(5, 9), x = D(`${a}.${b}4${c}`);
      return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 1 decimal place:` }, { h:`${NUMH(x)} ≈ ${a}.${b}5 ≈ ${a}.${b + 1}`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(x)} ≈ ${a}.${b}`, why:`${nm} rounded twice. Round once, from the original: the next digit is 4, before halfway.` }; }
    if(kind === "zeros"){ const d1 = rnd(1, 8), d2 = rnd(1, 9), d3 = rnd(1, 9), x = D(`0.0${d1}${d2}${d3}`), r = roundAt(x, -3), w = roundAt(x, -2);
      return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 2 significant figures:` }, { h:`${NUMH(x)} ≈ ${NUMH(fx(w, 2))}`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(x)} ≈ ${NUMH(fx(r, 3))}`, why:`The zero in front isn't significant: start at the ${d1}.` }; }
    if(kind === "trail"){ const a = rnd(1, 9), b = rnd(1, 9), u = pick(["m", "kg", "L"]);
      return { ask:A, body:WORKW(nm, [{ h:`${NUMH(`${a}.${b}0`)} ${u} has 2 significant figures, because a 0 at the end doesn't count.`, bad:true }]), ans:MIS_ANS,
        key:`3 significant figures`, why:`A 0 at the end, after the point, is significant: it shows it was measured to 2 decimal places.` }; }
    const a = rnd(1, 9), b = rnd(1, 8), c = rnd(5, 9), x = D(`${a}.${b}${c}`);
    return { ask:A, body:WORKW(nm, [{ h:`Round ${NUMH(x)} to 1 decimal place:` }, { h:`${NUMH(x)} ≈ ${a}.${b}`, bad:true }]), ans:MIS_ANS,
      key:`${NUMH(x)} ≈ ${a}.${b + 1}`, why:`${nm} cut the digits off (truncated). The next digit is ${c}, 5 or more: round up.` };
  }
  /* ---------- I: fluency ---------- */
  function wFlu(level, i, o, used){
    if(i % 2 === 0){ const q = fresh(used, keyOf, () => gen(RS, 1, pick(level === "sweet" ? ["whole", "nearest"] : ["dp", "whole", "carry"]))); const R = RS.derive(q);
      return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.x)} <span class="un">(${q.k > 0 ? "nearest " + RS.PLACES[q.k].replace(/s$/, "") : q.k === 0 ? "whole" : -q.k + " d.p."})</span> ≈</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.rs) }; }
    const q = fresh(used, keyOf, () => gen(RS, 2, pick(["big", "small"]), q => q.n <= 3)); const R = RS.derive(q);
    return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.x)} <span class="un">(${q.n} s.f.)</span> ≈</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.rs) };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const TYPES = [
    { k:"A", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"The nearer mark",
      desc:"A number line zoomed in to the level of accuracy, with the number on it: which mark is it nearer? Sweet prints halfway; the key marks it and draws the arrow.",
      ex:() => `${NUMH(D("7546"))} ≈ ${NUMH(D("7500"))}`, head:() => "Rounding finds the nearer mark.", cols:full, make:mk(wMark), card },
    { k:"B", col:"#0891b2", bg:"#ecfeff", n:4, title:"Round to a level of accuracy",
      desc:"The nearest 10, 100 or whole number (Sweet), decimal places and real measurements (Mild), numbers that carry and exactly halfway (Medium, Spicy).",
      ex:() => `${NUMH(D("9.97"))} ≈ ${NUMH("10.0")}`, head:() => "Round to the level of accuracy: the digits you write show it.", cols:two, make:mk(wLevel), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:3, title:"Count the significant figures",
      desc:"Digit tiles to shade at Sweet and Mild: zeros in front (not significant), zeros in between (significant), zeros at the end after the point (significant).",
      ex:() => `${NUMH("0.0405")}: 3`, head:() => "Count the significant figures: start at the first digit that isn't 0.", cols:two, make:mk(wCount), card },
    { k:"D", col:"#c2410c", bg:"#fff7ed", n:4, title:"Round to significant figures",
      desc:"Whole numbers to 1 or 2 significant figures (Sweet), small decimals (Mild), every kind of zero (Medium), and the answer in scientific notation (Spicy).",
      ex:() => `${NUMH(D("0.004762"))} ≈ ${NUMH("0.0048")}`, head:() => "Round to significant figures: find the place of the last one, then round.", cols:two, make:mk(wSig), card },
    { k:"E", col:"#0f766e", bg:"#f0fdfa", n:1, title:"One measurement, three units",
      desc:"The same measurement in km, m and mm (or kg, g, mg): the zeros move, the significant figures stay.",
      ex:() => `${NUMH("0.0034")} km = ${NUMH("3.4")} m`, head:() => "One measurement, three units.", cols:full, make:mk(wUnits), card },
    { k:"F", col:"#334155", bg:"#f8fafc", n:1, title:"Truncate or round",
      desc:"A table of three numbers to truncate (cut off) and round, and when the two answers differ.",
      ex:() => `${NUMH("8.47")}: ${NUMH("8.4")} or ${NUMH("8.5")}`, head:() => "Truncate or round.", cols:full, make:mk(wTrunc), card:(q0, n, o, key) => card(key ? Object.assign({}, q0, { body:q0.bodyKey }) : q0, n, o, key) },
    { k:"G", col:"#15803d", bg:"#f0fdf4", n:1, title:"Round now, or at the end?",
      desc:"Carpet, petrol, the equator, a sprinter, a pool: someone rounded part way through; keep every digit and see how far out they are. Calculator allowed.",
      ex:() => `3.46 × 2.78 × $47.95`, head:() => "Round now, or at the end? Keep every digit until the answer.", cols:two, make:mk(wEarly), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Truncating instead of rounding, rounding in stages (Sweet); a zero in front counted, a 0 at the end ignored (Mild and up).",
      ex:() => `${NUMH("3.47")} ≈ ${NUMH("3.4")}?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMis), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:12, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Round to the level given, answer only. Good as a warm-up page on its own.",
      ex:() => `${NUMH("6.385")} (2 d.p.) ≈ ____`, head:() => "Fluency.", cols:o => o.density === "roomy" ? 1 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const R = RS.rounding(D("7546"), 2);
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${nlSVG(R, { key:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">round 7546 to the nearest hundred</span></div>`
      + `<div class="exLine"><span class="k">THE MARKS</span>${W("7546 is between")} ${NUMH(D("7500"))} ${W("and")} ${NUMH(D("7600"))}</div>`
      + `<div class="exLine"><span class="k">HALFWAY</span>${NUMH(D("7550"))}&ensp;${W("7546 hasn't reached it, so it is nearer 7500")}</div>`
      + `<div class="exLine"><span class="k">ROUNDED</span>${NUMH(D("7546"))} ≈ ${NUMH(D("7500"))}&ensp;${W("(the digit rule agrees: the next digit, 4, is less than 5)")}</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"nearest 10, 100, whole", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"1–2 d.p., 0 at the end", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"carry, halfway, sig figs", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"scientific notation, early", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Rounding and Significant Figures", paper:"Numbers of Any Magnitude: Rounding and Significant Figures", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Find a number that rounds to 4.5 to 1 decimal place, and to 5 to the nearest whole number. Can you find one that rounds to 4.5 and to 4?`,
      `Why does 2.50 have three significant figures but 250 might have two? Explain.`,
      `Make up a "spot the mistake" question about rounding for a partner, with the answer.`,
      `Write a number with exactly three significant figures that has two zeros in it.`,
      `When would you truncate instead of round? Give an example from real life.`
    ][n % 5],
    api:{ wMark, wLevel, wCount, wSig, wUnits, wTrunc, wEarly, wMis, wFlu, nlSVG, tilesSVG } });
