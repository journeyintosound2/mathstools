  /* =====================================================================
     BEARINGS — the paper's sections (tools/trig-b-quiz/ws/be.js).
     The order is the Which Way? tool's tabs: true and compass (A–C), turn
     around (D), draw it from the words (E), solve it (F–G), spot the
     mistake (H) and fluency (I, off). Compass roses to draw on are printed
     in mm and lose their marks level by level (every 10°, every 30°, the
     four points, north only); journeys are started for you at Sweet and
     Mild and drawn in full in the answer key.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const MV = s => `<span class="lt">${s}</span>`;
  /* a square root drawn as a tick and a bar over what is inside (a typed √ hangs below the line in the maths font) */
  const SQ = inner => `<span class="sq"><svg class="sqT" viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0.5 11 L3 9.5 L5.5 18.5 L9.5 0.8" fill="none" stroke="#111827" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg><span class="sqI">${inner}</span></span>`;
  /* a rose to draw on, its marks fading by level (0 every 10° with numbers, 1 every 30°, 2 N E S W, 3 north only) */
  const roseFor = (Lv, o) => Object.assign(Lv === 0 ? { ticks:10, nums:true } : Lv === 1 ? { ticks:30, nums:true } : Lv === 2 ? { ticks:90 } : { north:true }, { r:92, fs:14 }, o || {});
  const roseMM = (o, mm) => mmPic(PB.rose(o), mm || 58);
  /* a key line on a rose: true bearings arc from north; compass bearings from north or south */
  const keyRay = (b, lab, comp) => { if(!comp) return { b, lab }; const c = compOf(b); return { b, lab, arc:{ b0:c.f === "N" ? 0 : 180, sw:c.f === "N" ? (c.t === "E" ? c.a : -c.a) : (c.t === "E" ? -c.a : c.a) } }; };
  const tag = (b, comp) => comp ? compS(b) : tb(b);
  /* ---------- A: read a bearing ---------- */
  function wRead(level, i, o, used){
    const it = freshIt(used, () => brRead(level)), s = it.steps[0], b = s.ans, Lv0 = LVI[level];
    const both = Lv0 >= 1;
    return { it, cc:"", side:true, ask:both ? "Write the true bearing of P from O, and its compass bearing." : "What is the true bearing of P from O, the centre of the compass?",
      fig:mmPic(it.pic, 46), ans:L => bearIn3(L, "True bearing:") + (both ? compIn(L, "Compass bearing:") : ""),
      key:`<b>${tb(b)}</b>${both ? `&ensp;and&ensp;<b>${compS(b)}</b>` : ""}`, why:s.why() + (both ? ` As a compass bearing: ${WW.ruleT2C(b)}, so ${compS(b)}.` : "") };
  }
  /* ---------- B: draw bearings on a compass rose ---------- */
  function wDraw(level, i, o, used){
    const Lv0 = LVI[level], comps = [[false, false], [false, true], [false, true], [true, true]][Lv0];
    const step = Lv0 <= 1 ? 5 : 1;
    let b1, b2, k = 0;
    do { b1 = bearIn(10, 0, step); b2 = bearIn(10, 0, step); k++; } while(k < 60 && (QUART(b1) === QUART(b2) || used.has("B" + b1) || used.has("B" + b2)));
    used.add("B" + b1); used.add("B" + b2);
    const ask = `From O, draw P on ${comps[0] ? "a compass bearing" : "a bearing"} of <b>${tag(b1, comps[0])}</b> and Q on ${comps[1] ? "a compass bearing" : "a bearing"} of <b>${tag(b2, comps[1])}</b>. Label them.${Lv0 >= 2 ? " Use a protractor." : ""}`;
    const base = roseFor(Lv0);
    return { it:{ q:"draw" + b1 + "/" + b2, ctx:"" }, cc:"", side:true, ask, fig:roseMM(base, 58), figKey:roseMM(Object.assign({}, base, { keys:[keyRay(b1, "P", comps[0]), keyRay(b2, "Q", comps[1])] }), 58),
      ans:L => L >= 1 && (comps[0] || comps[1]) ? PLINE(`${comps[1] ? "Q" : "P"} as a true bearing:`, "°") : "",
      key:`P on ${tag(b1, comps[0])}${comps[0] ? ` (${tb(b1)})` : ""}, Q on ${tag(b2, comps[1])}${comps[1] ? ` (${tb(b2)})` : ""}.`,
      why:"Every bearing starts at O facing north. A true bearing turns clockwise from north; a compass bearing starts from north or south (the first letter) and turns towards east or west (the last letter)." };
  }
  /* ---------- C: true and compass, both ways ---------- */
  function wConv(level, i, o, used){
    const Lv0 = LVI[level], step = Lv0 === 0 ? 5 : 1, parts = [], seen = new Set(), qs = shuffle(["NE", "SE", "SW", "NW"]);
    for(let j = 0; parts.length < 4 && j < 200; j++){
      const b = bearIn(8, 0, step), want = qs[parts.length];
      if(QUART(b) !== want || seen.has(b) || used.has("C" + b)) continue;
      seen.add(b); used.add("C" + b); parts.push({ b, dir:parts.length % 2 ? "c2t" : "t2c" });
    }
    const row = (p, j, key, L) => {
      const q = p.dir === "t2c" ? `${tb(p.b)} =` : `${compS(p.b)} =`;
      const a = p.dir === "t2c" ? compS(p.b) : tb(p.b);
      const blank = p.dir === "t2c" ? (L <= 1 ? `<span class="cPick">N / S</span>${Bx("s")}<span class="dU">°</span><span class="cPick">E / W</span>` : `<span class="ln sh"></span>`)
        : (L <= 1 ? `<span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span>` : `<span class="ln sh"></span>`);
      return `<div class="dPart"><span class="dL">${"abcd"[j]})</span><span class="dQ">${q}</span>${key ? `<b class="dA">${a}</b>` : blank}</div>`;
    };
    const ref = Lv0 === 0 ? roseMM({ r:80, fs:13, ticks:30, nums:true }, 40) : "";
    return { it:{ q:"conv" + parts.map(p => p.b).join(), ctx:"" }, cc:"drl", side:!!ref,
      ask:`Write each true bearing as a compass bearing, and each compass bearing as a true bearing.${Lv0 === 0 ? " Use the rose: which quarter is it in?" : ""}`,
      fig:ref, body:L => `<div class="dGrid one ind">${parts.map((p, j) => row(p, j, false, L)).join("")}</div>`, bodyKey:`<div class="dGrid one ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`,
      ans:() => "", key:"", why:"A compass bearing starts from north or south, whichever is nearer, so its angle is never more than 90°. NE: N a°E is a°; SE: S a°E is 180° − a; SW: S a°W is 180° + a; NW: N a°W is 360° − a." };
  }
  /* ---------- D: back bearings ---------- */
  function wBack(level, i, o, used){
    const Lv0 = LVI[level], comp = Lv0 >= 2 && i % 2 === 0;
    let b, c, k = 0;
    do { b = bearIn(8); c = WW.CTX2[rnd(0, WW.CTX2.length - 1)]; k++; } while(k < 40 && (used.has("c:" + c.La) || used.has("D" + b)));
    used.add("c:" + c.La); used.add("D" + b);
    const back = backB(b), plus = b < 180;
    const plan = (key, lv) => PB.plan({ pts:{ A:[0, 0], B:vecOf(b, 1) }, names:{ A:c.La, B:c.Lb }, segs:[{ a:"A", b:"B", arrow:true }],
      norths:lv === 0 || key ? ["A", "B"] : ["A"], arcs:[comp ? legArcOf("A", b, true) : { at:"A", b0:0, sw:b, lab:tb(b) }].concat(key ? [comp ? legArcOf("B", back, true, PB.COL.ans) : { at:"B", b0:0, sw:back, lab:tb(back), col:PB.COL.ans }] : []),
      W:300, Hh:240, fs:15, tight:true });
    const q = comp ? `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a compass bearing of <b>${compS(b)}</b>. What is the compass bearing of ${c.A} from the ${c.bn}?`
      : `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a bearing of <b>${tb(b)}</b>. What is the bearing of ${c.A} from the ${c.bn}?`;
    const showPic = Lv0 <= 1;
    const ask = q + (Lv0 === 1 ? ` Draw the north line at ${c.Lb} first.` : Lv0 >= 2 ? ` Sketch it with a north line at each point.` : "");
    const ans = L => {
      if(comp) return (L >= 2 ? wls(1) : "") + compIn(L, `${c.La} from ${c.Lb}:`);
      if(L === 0) return `<div class="ptAns ind"><span class="wt wr">Stand at ${c.Lb} and face north. Circle + or −:</span></div><div class="ptAns ind">${tb(b)} <span class="cPick">+ / −</span> 180° = <span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span></div>`;
      if(L === 1) return `<div class="ptAns ind">${Bx("s")} ± 180° = <span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span></div>`;
      return wls(1) + bearIn3(L, `${c.La} from ${c.Lb}:`);
    };
    return { it:{ q:"back" + b + c.La, ctx:c.La }, cc:"", side:showPic, ask, fig:showPic ? mmPic(plan(false, Lv0), 46, 40) : "", figKey:mmPic(plan(true), 46, 40),
      body:showPic ? "" : SKETCH(30), bodyKey:"", ans,
      key:comp ? `<b>${compS(back)}</b>` : `${tb(b)} ${plus ? "+" : "−"} 180° = <b>${tb(back)}</b>`,
      why:`The north lines at ${c.La} and ${c.Lb} are parallel, so the way back is 180° different (alternate angles).${comp ? ` In compass form only the letters swap: ${compS(b)} becomes ${compS(back)}.` : ""}` };
  }
  /* ---------- E: draw the journey from the words ---------- */
  function startMark(R, name){
    const pts = [[0, 0]];
    if(R.kind === "parts") pts.push(vecOf(R.b, R.d)); else { const M = vecOf(R.b1, R.d1), V2 = vecOf(R.b2, R.d2); pts.push(M, [M[0] + V2[0], M[1] + V2[1]]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
    const fx0 = (0 - Math.min(...xs)) / w, fy0 = (Math.max(...ys) - 0) / h;
    const left = 12 + fx0 * 76, top = 22 + fy0 * 64;
    const { tx, line, COL } = PB;
    const svg = `<svg class="pcPic jMk" viewBox="0 0 40 56" width="10mm" height="14mm">${line([20, 46], [20, 10], COL.nav, 1.8)}<path d="M20 4 l-4.5 9 h9z" fill="${COL.nav}"/><circle cx="20" cy="46" r="3.6" fill="${COL.ink}"/>${tx(32, 50, name, 13, COL.ink, { w:850 })}</svg>`;
    return `<div class="jMark" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%">${svg}</div>`;
  }
  function wJourney(level, i, o, used){
    const Lv0 = LVI[level];
    const spec = Lv0 === 0 ? { prob:"parts" } : Lv0 === 1 ? { prob:"legs", legs:"bear", find:"dist" } : Lv0 === 2 ? { prob:"legs", legs:i % 2 ? "comp" : "bear", find:"dist" } : { prob:"legs", legs:"comp", find:"dist" };
    let g = null, k = 0;
    do { g = gen34(Object.assign({ tab:3 }, spec)); k++; } while(g && k < 20 && used.has("c:" + g.R.c.S + g.R.c.E));
    const R = g.R; used.add("c:" + R.c.S + R.c.E);
    const words = qText(R).replace(/ How far[^.?]*[.?]/, "").replace(/ What is[^.?]*[.?]/, "").trim();
    const box = Lv0 <= 1 ? `<div class="drawBox sk jStart" style="--drawH:52mm">${startMark(R, R.c.S)}</div>` : SKETCH(52);
    const keyPlan = mmPic(planOf(R, { W:360, Hh:260, fs:15, tight:true, nl:40 }), 84, 52);
    return { it:{ q:"jr" + words, ctx:R.c.S + R.c.E }, cc:"", side:false,
      ask:`Draw the journey: a north line at each point, each bearing as an angle from north${R.words === "comp" ? " or south" : ""}, and each length.${Lv0 <= 1 ? ` ${R.c.S} and its north line are drawn for you.` : ""} <span class="qCtx">“${words}”</span>`,
      fig:"", body:box, bodyKey:`<div class="figRow">${keyPlan}</div>`, ans:() => "",
      key:"The plan above (not to scale).", why:R.kind === "parts" ? "One north line at the start, the bearing turned clockwise from it." : "Each leg starts with its own north line: the second bearing is measured at the turning point, not at the start." };
  }
  /* ---------- F: how far east and how far north ---------- */
  function wParts(level, i, o, used){
    const Lv0 = LVI[level], dp = Lv0 <= 1 ? 1 : 2;
    const it = freshIt(used, () => brParts(level, { dp, pic:false })), R = it.R, f = Bx("s"), w = Bx("w"), u = R.u;
    const showPic = Lv0 <= 1;
    const EW = cap(R.ew), NS = cap(R.ns);
    const ans = L => {
      if(L === 0) return `<div class="ptAns ind"><span class="wt wr">The angle at ${R.c.S} from the north–south line:</span> ${w}°</div>`
        + `<div class="ptAns ind"><span class="wt">${EW} (opposite):</span> <span class="nw">${f} × sin ${f} ≈ ${w} <span class="wd tl">${u}</span></span></div>`
        + `<div class="ptAns ind"><span class="wt">${NS} (adjacent):</span> <span class="nw">${f} × cos ${f} ≈ ${w} <span class="wd tl">${u}</span></span></div>`;
      if(L === 1) return `<div class="ptAns ind"><span class="wt">${EW}:</span> <span class="nw">${f} × ${f} ${f} ≈ ${w} <span class="wd tl">${u}</span></span></div><div class="ptAns ind"><span class="wt">${NS}:</span> <span class="nw">${f} × ${f} ${f} ≈ ${w} <span class="wd tl">${u}</span></span></div>`;
      return wls(L === 2 ? 2 : 3) + PLINE(`${EW}:`, u) + PLINE(`${NS}:`, u);
    };
    return { it, cc:"", side:false, ask:paperText(it.q) + (showPic ? "" : " Sketch it first, with the right triangle."),
      fig:showPic ? mmPic(planOf(R, { parts:true, W:300, Hh:250, fs:15, tight:true }), 46, 40) : "", body:showPic ? "" : SKETCH(30), bodyKey:showPic ? null : mmPic(planOf(R, { parts:true, W:300, Hh:250, fs:15, tight:true }), 46, 40),
      ans, key:`${R.ew} ≈ <b>${fx(R.east, dp)} ${u}</b>, ${R.ns} ≈ <b>${fx(R.north, dp)} ${u}</b>`, why:it.steps[0].why() };
  }
  /* ---------- G: two legs at right angles ---------- */
  function wLegs(level, i, o, used){
    const Lv0 = LVI[level], dp = Lv0 <= 1 ? 1 : 2;
    const legs = Lv0 === 0 ? "dir" : Lv0 === 1 ? "bear" : Lv0 === 2 ? (i % 2 ? "comp" : "bear") : "comp";
    let g = null, k = 0;
    do { g = gen34({ prob:"legs", legs, find:Lv0 === 0 ? "dist" : "bear", dp }); k++; } while(g && k < 20 && used.has("c:" + g.R.c.S + g.R.c.E));
    const R = g.R; used.add("c:" + R.c.S + R.c.E);
    const S = R.c.S, E = R.c.E, f = Bx("s"), w = Bx("w"), u = R.u, exact = Math.abs(R.dist - Math.round(R.dist)) < 1e-9;
    const asks = [`how far is ${E} from ${S}`].concat(Lv0 >= 1 ? [`the bearing of ${E} from ${S}`] : [], Lv0 >= 2 ? [`the bearing of ${S} from ${E}`] : []);
    const words = qText(R).replace(/ How far[^.?]*[.?]/, "").replace(/ What is[^.?]*[.?]/, "").trim();
    const ask = `${words} Find ${asks.length === 1 ? asks[0] : asks.slice(0, -1).join(", ") + " and " + asks[asks.length - 1]}${exact ? "" : ` (lengths ${dpWords(dp)})`}, bearings to the nearest degree.`;
    const showPic = Lv0 <= 1;
    const ans = L => {
      if(L === 0) return `<div class="ptAns ind"><span class="wt wr">The legs meet at a right angle (Pythagoras):</span></div><div class="ptAns ind"><span class="nw">${S}${E}² = ${f}² + ${f}² = ${Bx("w")}</span></div><div class="ptAns ind"><span class="nw">${S}${E} = ${SQ(Bx("w"))} ≈ ${w} <span class="wd tl">${u}</span></span></div>`;
      if(L === 1) return `<div class="ptAns ind"><span class="nw">${S}${E} = ${SQ(`${f}² + ${f}²`)} ≈ ${w} <span class="wd tl">${u}</span></span></div>`
        + `<div class="ptAns ind">${MV("θ")} = tan<sup>−1</sup>(${f} ÷ ${f}) ≈ ${w}°</div>`
        + `<div class="ptAns ind"><span class="wt">Bearing of ${E} from ${S}:</span> <span class="nw">${f} <span class="cPick">+ / −</span> ${MV("θ")} ≈ <span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span></span></div>`;
      return wls(L === 2 ? 3 : 4) + PLINE("Distance:", u) + PLINE(`Bearing of ${E} from ${S}:`, "°") + (Lv0 >= 2 ? PLINE(`Bearing of ${S} from ${E}:`, "°") : "");
    };
    const dS = exact ? V(R.dist) : fx(R.dist, dp);
    const key = `${S}${E} ${exact ? "=" : "≈"} <b>${dS} ${u}</b>` + (Lv0 >= 1 ? `, bearing <b>${tb(R.bear)}</b>` : "") + (Lv0 >= 2 ? `, back <b>${tb(R.ret)}</b>` : "");
    const why = legsWhyStart(R) + `${S}${E} = √(${vs(R.d1)}² + ${vs(R.d2)}²) ${exact ? "=" : "≈"} ${dS} ${u}.` + (Lv0 >= 1 ? ` At ${S}, θ = tan⁻¹(${vs(R.d2)} ÷ ${vs(R.d1)}) ≈ ${fx(R.beta, 2)}°, so the bearing is ${tb(R.b1)} ${R.turn > 0 ? "+" : "−"} θ ≈ ${tb(R.bear)}.` : "")
      + (Lv0 >= 2 ? ` The way back is 180° different: ${tb(R.ret)}.` : "");
    return { it:{ q:"lg" + words, ctx:S + E }, cc:"", side:false, ask, fig:showPic ? mmPic(planOf(R, { ask:true, askLab:"?", W:340, Hh:250, fs:15, tight:true, nl:38 }), 66, 42) : "",
      body:showPic ? "" : SKETCH(34), bodyKey:showPic ? null : mmPic(planOf(R, { ask:true, W:340, Hh:250, fs:15, tight:true, nl:38 }), 66, 42), ans, key, why };
  }
  /* ---------- H: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => brMis(level));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- I: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3, b = bearIn(6);
      let p;
      if(kind === 0) p = { q:`The back bearing of ${tb(b)} =`, a:tb(backB(b)) };
      else if(kind === 1) p = { q:`${tb(b)} as a compass bearing =`, a:compS(b) };
      else p = { q:`${compS(b)} as a true bearing =`, a:tb(b) };
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick bearings.",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Read a bearing",
      desc:"A compass rose with a line to P and the angle marked: the true bearing (three digits, clockwise from north); from Mild the compass bearing too. The angle is marked from north, south, east or west.",
      ex:() => `70° from south towards west: 250°, S70°W`, head:() => "Read the bearing.", cols:two, make:mk(wRead), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Draw bearings",
      desc:"Draw two bearings on a compass rose whose marks fade: every 10° with numbers (Sweet), every 30° (Mild), the four points (Medium, with a protractor), north only (Spicy). True bearings first, then compass bearings.",
      ex:() => `P on 235°, Q on S40°E`, head:() => "Draw the bearings.", cols:two, make:mk(wDraw), card },
    { k:"C", col:"#0e7490", bg:"#ecfeff", n:1, title:"True and compass",
      desc:"Four conversions, one in each quarter: true bearings to compass bearings and back. Circle N or S and E or W at Sweet and Mild; a reference rose at Sweet.",
      ex:() => `235° = S55°W; N20°W = 340°`, head:() => "True and compass bearings.", cols:full, make:mk(wConv), card },
    { k:"D", col:"#c2410c", bg:"#fff7ed", n:2, title:"Turn around: back bearings",
      desc:"The bearing back is 180° different: the north lines at each point are parallel (alternate angles). Both north lines drawn at Sweet; draw the second at Mild; sketch it at Medium and Spicy, with compass bearings (swap both letters).",
      ex:() => `064° + 180° = 244°; S35°E back is N35°W`, head:() => "Find the back bearing.", cols:two, make:mk(wBack), card },
    { k:"E", col:"#db2777", bg:"#fdf2f8", n:1, title:"Draw it from the words",
      desc:"Draw a journey from its description: a north line at each point, each bearing as an angle, each length. The start and its north line are drawn for you at Sweet and Mild; one leg at Sweet, two from Mild, compass bearings at Medium and Spicy.",
      ex:() => `a north line at the turn, then the second bearing`, head:() => "Draw the journey.", cols:full, make:mk(wJourney), card },
    { k:"F", col:"#b45309", bg:"#fffbeb", n:2, title:"How far east, how far north",
      desc:"One leg split into two parts: the angle from the north–south line, then sin for the east or west part (opposite) and cos for the north or south part (adjacent). The plan drawn at Sweet and Mild.",
      ex:() => `east = 20 × sin 40° ≈ 12.9 km`, head:() => "How far east (or west) and north (or south)?", cols:two, make:mk(wParts), card },
    { k:"G", col:"#166534", bg:"#f0fdf4", n:2, title:"Two legs at right angles",
      desc:"Two legs that meet at a right angle: the distance by Pythagoras (Sweet), then the bearing of the end from the start, tan⁻¹ and turned into a bearing (Mild), then the bearing back (Medium and Spicy, with compass bearings).",
      ex:() => `√(12² + 5²) = 13 km; 060° + 22.6° ≈ 083°`, head:() => "Solve the journey.", cols:two, make:mk(wLegs), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's bearing with one slip: measured anticlockwise or from east, not turned around, a compass angle over 90°, the east and north parts swapped. Circle what went wrong, then fix it.",
      ex:() => `N50°W written as 050°`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick bearings: back bearings, true to compass and compass to true.",
      ex:() => `the back bearing of 300° is 120°`, head:() => "Quick bearings.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a ferry travels 12 km on a bearing of 060°, then 5 km on a bearing of 150°</span></div>`
      + `<div class="exLine"><span class="k">SKETCH</span>${W("A north line at the start and at the turn. The way back from the turn is 240°, and 240° − 150° = 90°: a right angle.")}</div>`
      + `<div class="exLine"><span class="k">DISTANCE</span>${W("Pythagoras:")} <span class="nw">d² = 12² + 5² = 169</span>${W(", so the distance is 13 km.")}</div>`
      + `<div class="exLine"><span class="k">ANGLE</span>${W("At the start:")} <span class="nw">θ = tan⁻¹(5 ÷ 12) ≈ 22.6°</span></div>`
      + `<div class="exLine"><span class="k">BEARING</span>${W("The end is clockwise from the first leg:")} <span class="nw">060° + 22.6° ≈ 083°</span>${W(". Back: 083° + 180° = 263°.")}</div></div></div>`;
  }
  startPage({ title:"Bearings", paper:"Bearings", code:"Stage 5 Core · MA5-TRG-C-02",
    types:TYPES, levels:LV_(["roses marked every 10°, one quarter at a time", "compass bearings, back bearings, frames", "north line only, journeys from the words, two legs", "compass legs, the bearing back, mistakes"]), example,
    yourTurn:n => [
      `Stand in the playground and face north. Pick three things you can see and estimate the bearing of each. Check with a compass app.`,
      `Make up a journey with two legs at right angles, draw it, and find how far the end is from the start.`,
      `Why is a back bearing always 180° different? Explain with a drawing of the two north lines.`,
      `Write a bearing in all three ways: a true bearing, a compass bearing and in words (like "south-west").`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wRead, wDraw, wConv, wBack, wJourney, wParts, wLegs, wMis, wFlu } });
