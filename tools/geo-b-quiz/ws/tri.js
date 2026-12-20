  /* =====================================================================
     CONGRUENT AND SIMILAR TRIANGLES — the paper's sections
     (tools/geo-b-quiz/ws/tri.js). The order is the teaching tool's tabs
     (Enough to Be Sure): move it on top, with a copy to cut out (A); match
     and name (B); enough for congruent?, built with a ruler, a protractor
     and a compass (C); which test? (D); similar triangles (E); find a side
     or an angle (F); pick the pair (G); spot the mistake (H); areas and
     volumes of similar figures (I, off) and fluency (J, off). Print at
     100% so the cut-outs and the constructions are their true size.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const D2Rw = Math.PI / 180, cosW = d => Math.cos(d * D2Rw), sinW = d => Math.sin(d * D2Rw);
  const triOK = (a, b, c) => a + b > c + .3 && b + c > a + .3 && a + c > b + .3;
  const minAng = (a, b, c) => { const P = GB.fromSides(a, b, c); return Math.min(GB.angAt(P, 0), GB.angAt(P, 1), GB.angAt(P, 2)); };
  /* a triangle printed at its true size: sides in cm, 10 mm to the cm */
  const trueTris = (list, o) => GB.tris(list, Object.assign({ paper:true, scale:10, room:.9, gap:1.6, fs:3.8 }, o || {}));
  const circW = ws => ws.map(w => `<span class="cw">${w}</span>`).join(`<span class="cwo">or</span>`);
  /* ---------- A: move it on top, with a copy to cut out ---------- */
  const HALF = [3, 3.5, 4, 4.5, 5, 5.5];
  function cutTri(){
    for(let t = 0; t < 200; t++){
      const a = pick(HALF), b = pick(HALF), c = pick(HALF);
      if(!triOK(a, b, c) || new Set([a, b, c]).size < 3 || minAng(a, b, c) < 30) continue;
      return { a, b, c };
    }
    return { a:4, b:5, c:5.5 };
  }
  function wCut(level, i, o, used){
    let T = cutTri(); for(let t = 0; t < 20 && used.has("A" + T.a + T.b + T.c); t++) T = cutTri();
    used.add("A" + T.a + T.b + T.c);
    const L = LVI[level], same = L === 0 ? true : (i % 3 !== 2), flip = L === 0 ? i % 2 === 1 : Math.random() < .55;
    /* side i joins corner i to corner i + 1: AB = c, BC = a, CA = b */
    const sides = [T.c, T.a, T.b], P = GB.fromSides(T.a, T.b, T.c);
    const s2 = sides.slice(); if(!same){ const j = rnd(0, 2); s2[j] = s2[j] + (s2[j] >= 5 ? -.5 : .5); if(!triOK(s2[1], s2[2], s2[0])) s2[j] = sides[j]; }
    const P2 = GB.pose(GB.fromSides(s2[1], s2[2], s2[0]), pick([1, -1]) * rnd(60, 150), flip);
    const named = L >= 1, perm = shuffle([0, 1, 2]), L2 = pick([["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"]]);
    const names2 = named ? [0, 1, 2].map(k => L2[perm[k]]) : null;
    const lab = v => vsN(v) + " cm";
    const first = { P, names:["A", "B", "C"], sides:{ 0:lab(sides[0]), 1:lab(sides[1]), 2:lab(sides[2]) } };
    const copy = { P:P2, names:names2 || [], sides:{ 0:lab(s2[0]), 1:lab(s2[1]), 2:lab(s2[2]) }, cut:true };
    const fig = trueTris([first, copy], { aria:"Triangle ABC and a copy to cut out" });
    const stmt = names2 ? `△ABC ≡ △${names2.join("")}` : "";
    const moves = flip ? "a slide, a turn and a flip" : "a slide and a turn";
    const ask = `Cut out the dashed triangle. Slide it, turn it${L >= 1 ? " and flip it over if you need to" : flip ? " and flip it over" : ""}, and try to put it exactly on top of △ABC.` + (names2 ? " Write its letters on the back too." : "");
    const ans = L0 => `<div class="ptAns ind"><span class="wt">Does it fit exactly?</span> ${circW(["Yes", "No"])}</div>`
      + (same ? `<div class="ptAns ind"><span class="wt">The moves:</span> ${circW(["slide", "turn", "flip"]).replace(/<span class="cwo">or<\/span>/g, "")}<span class="hintP">(circle each one you used)</span></div>` : "")
      + (same && names2 ? `<div class="ptAns ind stmtP">△ABC&ensp;≡&ensp;△${Bx("s")}${Bx("s")}${Bx("s")}</div>` : !same ? PLINE("Why not?") : "");
    return { it:{ q:"cut" + JSON.stringify(T) + i }, cc:"wsCut", side:true, full:true, ask, fig, ans,
      key:same ? `Yes: it fits exactly, with ${moves}.` + (stmt ? ` ${stmt}` : "") : `No: one side is ${lab(s2.find((v, j) => v !== sides[j]))} on the copy, not ${lab(sides[s2.findIndex((v, j) => v !== sides[j])])}. It never fits.`,
      why:same ? (flip ? "The copy is a mirror image: its corners go round the other way, so it must be flipped over as well as turned." : "The copy faces the same way round: a slide and a turn put it on top, no flip.") + " Moving a figure doesn't change any length or angle: congruent." : "Slides, turns and flips never change a length, so a copy with one different side is not congruent: it is a look-alike." };
  }
  /* ---------- B: match and name ---------- */
  function wMatch(level, i, o, used){
    const K = { sweet:[cMatch, cStmt], mild:[cStmt, cParts, cMatch], medium:[cStmt, cParts, cStmt5], spicy:[cStmt5, cParts, cStmt] }[level];
    const it = freshIt(used, () => at(level, i, K)(level));
    return fromItem(it, { fig:it.pic ? mmPic(it.pic, 82, 42) : "" });
  }
  /* ---------- C: enough for congruent? Build it with a ruler, a protractor and a compass ---------- */
  const CS_POOL = { sweet:["SSS", "SAS", "SSS", "SAS"], mild:["SSS", "SAS", "AAS", "RHS"], medium:["SAS", "AAS", "RHS", "SSA", "AAA", "SSS"], spicy:["SSA", "AAS", "AAA", "RHS", "SAS"] };
  /* every construction fits its box at its true size: at most 10 cm across, 6 cm high, no side over 9.5 cm */
  function consFits(T){
    const tris = consTris(T); if(T.cs === "AAA") return true;
    const pts = [].concat(...tris), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const sides = [].concat(...tris.map(P => [0, 1, 2].map(i => Math.hypot(P[i][0] - P[(i + 1) % 3][0], P[i][1] - P[(i + 1) % 3][1]))));
    return Math.max(...xs) - Math.min(...xs) <= 10 && Math.max(...ys) - Math.min(...ys) <= 6 && Math.max(...sides) <= 9.5;
  }
  function consFacts(cs){
    for(let t = 0; t < 1500; t++){ const T = consFacts1(cs); if(T && T.cs === cs && consFits(T)) return T; }
    return { cs:"SSS", a:5, b:6, c:7 };
  }
  function consFacts1(cs){
    for(let t = 0; t < 600; t++){
      if(cs === "SSS"){ const a = rnd(4, 8), b = rnd(4, 8), c = rnd(5, 8); if(!triOK(a, b, c) || new Set([a, b, c]).size < 3 || minAng(a, b, c) < 32) continue; return { cs, a, b, c }; }
      if(cs === "SAS"){ const A = 5 * rnd(8, 20), b = rnd(4, 7), c = rnd(5, 8); if(b === c) continue; const P = [[0, 0], [c, 0], [b * cosW(A), b * sinW(A)]]; if(Math.min(GB.angAt(P, 1), GB.angAt(P, 2)) < 28) continue;
        /* the third side stays under 9 cm, so the triangle fits the box at its true size */
        if(Math.hypot(P[2][0] - c, P[2][1]) > 9 || Math.max(c, P[2][0]) - Math.min(0, P[2][0]) > 9.5) continue; return { cs, A, b, c }; }
      if(cs === "AAS" || cs === "AAA"){ const A = 5 * rnd(8, 17), B = 5 * rnd(8, 17), C = 180 - A - B; if(C < 35 || C === 90 || A === B || B === C || A === C) continue; return cs === "AAS" ? { cs, A, B, C, a:rnd(5, 8) } : { cs, A, B, C }; }
      if(cs === "RHS"){ const c = rnd(6, 9), a = rnd(3, c - 2), h = Math.sqrt(c * c - a * a); if(h < 2.6 || Math.abs(h - a) < .6) continue; return { cs, c, a }; }
      if(cs === "SSA"){ const A = 5 * rnd(4, 9), c = rnd(5, 9), a = rnd(3, c - 1), lo = c * sinW(A); if(!(a > lo + .7 && a < c - .3)) continue; const dt = Math.sqrt(a * a - lo * lo); if(2 * dt < 1.8 || c * cosW(A) - dt < 2) continue; return { cs, A, c, a }; }
    }
    return { cs:"SSS", a:5, b:6, c:7 };
  }
  /* the triangle(s) the facts describe, in cm: A at the origin, B along the base */
  function consTris(T){
    const cs = T.cs;
    if(cs === "SSS") return [GB.fromSides(T.a, T.b, T.c)];
    if(cs === "SAS") return [[[0, 0], [T.c, 0], [T.b * cosW(T.A), T.b * sinW(T.A)]]];
    if(cs === "AAS" || cs === "AAA"){ const a = T.a || 5, k = a / sinW(T.A); const P = [[0, 0], [k * sinW(T.C), 0], [k * sinW(T.B) * cosW(T.A), k * sinW(T.B) * sinW(T.A)]];
      if(cs === "AAS") return [P];
      const Q = P.map(p => [p[0] * 1.45, p[1] * 1.45]); return [P.map(p => [p[0] * .8, p[1] * .8]), Q]; }
    if(cs === "RHS"){ const h = Math.sqrt(T.c * T.c - T.a * T.a); return [[[0, 0], [h, T.a], [h, 0]]]; }
    const lo = T.c * sinW(T.A), dt = Math.sqrt(T.a * T.a - lo * lo), base = T.c * cosW(T.A);
    return [base + dt, base - dt].map(t1 => [[0, 0], [T.c, 0], [t1 * cosW(T.A), t1 * sinW(T.A)]]);
  }
  const CONS_HINT = {
    SSS:T => `Draw AB = ${T.c} cm. Set your compass to ${T.b} cm and draw an arc from A; set it to ${T.a} cm and draw an arc from B. C is where the arcs cross.`,
    SAS:T => `Draw AB = ${T.c} cm. Use your protractor to draw ∠A = ${T.A}°, then measure ${T.b} cm along that ray from A: that is C.`,
    AAS:T => `First work out ∠C (the angles add to 180°). Draw BC = ${T.a} cm, then the angles at B and at C. A is where their rays meet.`,
    RHS:T => `Draw a right angle at C. Mark B on one arm, ${T.a} cm from C. Set your compass to ${T.c} cm (the hypotenuse) and draw an arc from B to cross the other arm: that is A.`,
    SSA:T => `Draw AB = ${T.c} cm and the angle ∠A = ${T.A}°. Set your compass to ${T.a} cm and draw an arc from B. How many times does it cross the ray from A?`,
    AAA:T => `Draw a triangle with these three angles. Compare yours with a partner's: are they the same size?`
  };
  function wBuild(level, i, o, used){
    const pool = CS_POOL[level];
    let T = null; for(let t = 0; t < 20; t++){ T = consFacts(pool[(i + t) % pool.length]); if(!used.has("C" + JSON.stringify(T))) break; }
    used.add("C" + JSON.stringify(T));
    const cs = T.cs, test = E_TC.includes(cs), L = LVI[level];
    const facts = eFacts(cs, T, ["A", "B", "C"]).map(f => `<span class="nw">${f.t}${f.note && L <= 1 ? ` <span class="fnote">(${f.note})</span>` : ""}</span>`);
    const ask = `Build △ABC with ${andJ(facts)}. Use a ruler, a protractor and a compass. Is there only one triangle you could build?`;
    const body = L <= 1 ? `<div class="hintP">${CONS_HINT[cs](T)}</div>` : "";
    const drawH = OPTS.density === "tight" ? 64 : OPTS.density === "roomy" ? 80 : 72;
    const fig = `<div class="drawBox cons" style="--drawH:${drawH}mm"></div>`;
    const ans = L0 => `<div class="ptAns ind">${circW(["Only one triangle", "More than one triangle"])}</div>`
      + (L0 <= 1 ? `<div class="ptAns ind"><span class="wt">If only one, the test is</span> ${circW(["SSS", "SAS", "AAS", "RHS"])}</div>` : PLINE("So:"));
    const tris = consTris(T);
    const figKey = cs === "AAA" ? GB.tris(tris.map((P, j) => ({ P, names:["A", "B", "C"], angs:{ 0:{ lab:`${T.A}°`, n:1 }, 1:{ lab:`${T.B}°`, n:2 }, 2:{ lab:`${T.C}°`, n:3 } }, cap:j ? "or this one" : "this one" })), { paper:true, W:120, H:44, fs:3.4 })
      : trueTris(tris.map((P, j) => ({ P, names:["A", "B", "C"], cap:tris.length > 1 ? (j ? "or this one" : "this one") : "" })), { scale:tris.length > 1 ? 8 : 10, fs:3.6 });
    return { it:{ q:"build" + JSON.stringify(T) }, cc:"wsBuild", side:true, full:true, ask, body, bodyKey:"", ans, figKey, fig,
      key:test ? `Only one triangle: ${cs}. Every triangle built from these facts is congruent to this one (drawn at its true size).` : cs === "SSA" ? "More than one: the arc crosses the ray twice, so two different triangles fit. SSA is not a test." : "More than one: the same angles fit triangles of any size. AAA is not a test for congruence.",
      why:test ? `${cs}: ${E_CN[cs]}.` : cs === "SSA" ? "The angle is not between the two sides." : "Three angles fix the shape, not the size (the triangles are similar)." };
  }
  /* ---------- D: which test? ---------- */
  function wTest(level, i, o, used){
    const K = { sweet:[cTest], mild:[cTest, cStmt5], medium:[cTest, cStmt5, cFind], spicy:[cTest, cFind, cStmt5] }[level];
    const it = freshIt(used, () => at(level, i, K)(level)), s = it.steps[0];
    return fromItem(it, { side:true, fig:mmPic(it.pic, 64, 50), ans:s.t === "mc" ? (L => answerOf(it, L, { why:LVI[level] >= 1 })) : undefined, work:LVI[level] >= 2 ? 2 : 1 });
  }
  /* ---------- E: similar triangles ---------- */
  function wSim(level, i, o, used){
    const K = { sweet:[sRatio, sYN, sThird], mild:[sEnough, sYN, sTest, sThird], medium:[sTest, sEnough, sStmt, sK], spicy:[sTest, sStmt, sEnough, sK] }[level];
    const it = freshIt(used, () => at(level, i, K)(level)), s = it.steps[0];
    return fromItem(it, { side:false, fig:it.pic ? mmPic(it.pic, 84, 44) : "", ans:s.t === "mc" ? (L => answerOf(it, L, { why:LVI[level] >= 2 })) : undefined, work:s.t === "fields" ? 1 : 0 });
  }
  /* ---------- F: find a side or an angle ---------- */
  function wFind(level, i, o, used){
    const K = { sweet:[cFind, sFind], mild:[sFind, cFind, sK], medium:[sFind, cFind, sK], spicy:[sFind, cFind] }[level];
    const it = freshIt(used, () => at(level, i, K)(level));
    return fromItem(it, { side:true, fig:mmPic(it.pic, 66, 52), work:LVI[level] >= 1 ? 2 : 1 });
  }
  /* ---------- G: pick the pair ---------- */
  function wPick(level, i, o, used){
    const it = freshIt(used, () => cPick(level === "sweet" ? "mild" : level));
    return fromItem(it, { full:true, fig:mmPic(it.pic, 170, 46), ans:L => answerOf(it, L, { why:true }) });
  }
  /* ---------- H: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = [() => cMis(level === "sweet" ? "mild" : level), () => sMis(level === "sweet" ? "mild" : level)];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 60, 44) : "", ans:L => answerOf(it, L) + PLINE("Fix it:") });
  }
  /* ---------- I: areas and volumes of similar figures (off) ---------- */
  function wAV(level, i, o, used){
    const K = { sweet:[vKK, vArea, vVol], mild:[vArea, vVol, vRatio, vBackA], medium:[vArea, vBackA, vBackV, vCtx, vRatio], spicy:[vBackA, vBackV, vCtx, vRatio, vMis] }[level];
    const it = freshIt(used, () => at(level, i, K)(level)), s = it.steps[0];
    return fromItem(it, { fig:"", work:s.t === "fields" && LVI[level] >= 1 ? 2 : 0 });
  }
  /* ---------- J: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3;
      let p;
      if(kind === 0){ const a = rnd(2, 9), k = pick([2, 3, 1.5, 2.5]), b = a * k; if(!isFinite(b) || Math.abs(b * 10 - Math.round(b * 10)) > 1e-9) continue; p = { q:`k from ${a} cm to ${vsN(b)} cm:`, a:vsN(k) }; }
      else if(kind === 1){ const k = pick([2, 3, 4, 5, 10]); p = { q:`lengths × ${k}, area ×`, a:String(k * k) }; }
      else { const k = pick([2, 3, 4, 10]); p = { q:`lengths × ${k}, volume ×`, a:String(k ** 3) }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join() }, cc:"drl", side:false, ask:"Quick scale factors (no calculator).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"Move it on top (cut it out)",
      desc:"△ABC and a copy printed at their true size: cut out the copy, then slide, turn and flip it onto △ABC. Does it fit exactly (congruent, or a look-alike with one side different)? Which moves? From Mild the copy's corners are named: write the congruence statement.",
      ex:() => `a slide, a turn and a flip: △ABC ≡ △RPQ`, head:() => "Cut out the dashed triangle and move it on top.", cols:() => 1, span:() => 9, make:mk(wCut), card },
    { k:"B", col:"#0f766e", bg:"#ecfeff", n:2, title:"Match and name",
      desc:"Two congruent triangles (or quadrilaterals), turned and flipped: which corner matches, the congruence statement with the corners in matching order, which side or angle matches.",
      ex:() => `△ABC ≡ △QRP`, head:() => "Match the corners.", cols:two, make:mk(wMatch), card },
    { k:"C", col:"#047857", bg:"#ecfdf5", n:2, title:"Enough for congruent? Build it",
      desc:"Three facts about △ABC: build it with a ruler, a protractor and a compass (sides up to 8 cm; the steps at Sweet and Mild). Is there only one triangle? SSS and SAS at Sweet; AAS and RHS at Mild; SSA and AAA, which are not tests, from Medium. The key draws the triangle at its true size.",
      ex:() => `AB = 7, BC = 5, CA = 6: only one (SSS)`, head:() => "Build it. Is there only one?", cols:() => 1, span:() => 9, make:mk(wBuild), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Which test? (congruent)",
      desc:"Two triangles apart, sharing a side, or where two lines cross: which test shows they are congruent (or not enough to be sure), the statement in matching order, and a side or an angle that follows.",
      ex:() => `a common side, two pairs of equal sides: SSS`, head:() => "Which test?", cols:two, make:mk(wTest), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Similar triangles",
      desc:"The scale factor from three pairs of sides (smallest with smallest), the third angle from two, are the facts enough (AAA, SSS, SAS, RHS; not SSA), which test, the similarity statement, k.",
      ex:() => `6, 8, 9 and 9, 12, 13.5: each × 1.5 (SSS)`, head:() => "Similar triangles.", cols:two, make:mk(wSim), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:2, title:"Find a side or an angle",
      desc:"Show the triangles are congruent (a matching side or angle is equal) or similar (a matching side is × k), then find x.",
      ex:() => `k = 15 ÷ 10 = 1.5; x = 8 × 1.5 = 12`, head:() => "Find x.", cols:two, make:mk(wFind), card },
    { k:"G", col:"#be123c", bg:"#fff1f2", n:1, title:"Pick the pair",
      desc:"△ABC and three others: which one is congruent to it (a copy turned round, a look-alike with one side different, a similar triangle the wrong size)?",
      ex:() => `the turned copy: the same three sides`, head:() => "Pick the congruent one.", cols:() => 1, span:() => 9, make:mk(wPick), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"A statement with its corners out of order, SSA or AAA used as a test, matching sides of similar triangles called equal, ratios not matched smallest with smallest. Circle what went wrong, then fix it.",
      ex:() => `AAA? the same shape, not the same size`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"I", col:"#a16207", bg:"#fefce8", n:2, off:true, tag:"extra", tagCls:"extra", title:"Areas and volumes",
      desc:"Lengths × k, areas × k², volumes × k³; the area or volume of an enlargement, ratios, k back from two areas (√) or two volumes (∛), paint and capacity.",
      ex:() => `k = 3: area × 9, volume × 27`, head:() => "Areas and volumes of similar figures.", cols:two, make:mk(wAV), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick ones: k from two matching sides, area × k², volume × k³.",
      ex:() => `lengths × 3, area × 9`, head:() => "Quick scale factors.", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">in the kite ABCD, AB = CB and AD = CD. Show that △ABD ≡ △CBD, and that ∠BAD = ∠BCD.</span></div>`
      + `<div class="exLine"><span class="k">WHAT WE KNOW</span><span class="nw">AB = CB</span>${W(" and ")}<span class="nw">AD = CD</span>${W(" (given).")}</div>`
      + `<div class="exLine"><span class="k">THE FIGURE</span><span class="nw">BD</span>${W(" is in both triangles: a common side.")}</div>`
      + `<div class="exLine"><span class="k">TEST</span>${W("Three pairs of matching sides are equal, so")} <span class="nw">△ABD ≡ △CBD</span>${W(" (SSS).")}</div>`
      + `<div class="exLine"><span class="k">WHAT FOLLOWS</span><span class="nw">∠BAD = ∠BCD</span>${W(": matching angles of congruent triangles are equal.")}</div></div></div>`;
  }
  startPage({ title:"Congruent and Similar Triangles", paper:"Congruent and Similar Triangles", code:"Stage 5 · MA5-GEO-P-01",
    types:TYPES, levels:LV_(["SSS and SAS, the same way round, frames", "AAS and RHS, turned and flipped, statements", "SSA and AAA, crossing lines, a common side, k as a fraction", "two steps, no help with the figure, mistakes"]), example,
    yourTurn:n => [
      `Draw two triangles that have all three angles equal but are not congruent. What do you notice about their sides?`,
      `Write three facts about a triangle that are NOT enough to build only one triangle. Show two different triangles that fit.`,
      `Make up a "find x" question with two similar triangles and a scale factor of 2.5, and solve it.`,
      `Why is AAA a test for similar triangles but not for congruent triangles? Explain with a sketch.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wCut, wMatch, wBuild, wTest, wSim, wFind, wPick, wMis, wAV, wFlu, consFacts, consTris } });
