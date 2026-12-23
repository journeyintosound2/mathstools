  /* =====================================================================
     VOLUME AND CAPACITY — the paper's sections
     (tools/stack-and-fill-quiz/ws/saf.js). The order is the teaching tool's
     (Stack and Fill): the three views (A), from a plan to the views (B),
     count the cubes with a plan (C), build it from its views (D, not at
     Sweet), is every slice the same (E), layers and slices (F), prisms (G),
     cylinders (H), units (I), how much does it hold (J), missing lengths
     (K), in context (L), spot the mistake (M), doubled and reshaped (N),
     one sheet of paper rolled two ways (O, off), and fluency (P, off).
     ===================================================================== */
  const UP3 = it => UNP(u3S(it.R)), UP2 = it => UNP(u2S(it.R)), UP1 = it => UNP(it.R.u);
  const lnS1 = () => lineEl("sh");
  const gridSc = () => OPTS.density === "roomy" ? 7 / 26 : OPTS.density === "tight" ? 5.2 / 26 : 5.8 / 26;            /* mm for each square of a drawing */
  const gP = (cells, nx, ny, o) => mmSc(gPic(cells, nx, ny, o), gridSc() * ((o || {}).k || 1));
  const bP = (H, o) => picP(cubQ(H), "solid", Object.assign({ aria:"A building made of cubes", H:230, W:340, u:14, k:.95, mbox:{ x:14, y:10, w:312, h:206 } }, o || {}));
  const dimXY = (H, w) => w === "top" ? [H[0].length, H.length] : [w === "front" || w === "back" ? H[0].length : H.length, 3];
  const LAB3 = { front:"Front", right:"Right side", top:"Top", back:"Back", left:"Left side" };
  /* no two buildings on a paper the same */
  function freshH(used, level, ok){ let H = null; for(let t = 0; t < 40; t++){ H = bld(level, ok); if(H && !used.has("H" + H.join("|"))) break; } if(H) used.add("H" + H.join("|")); return H; }
  /* ---------- A: the three views ---------- */
  function wViewsA(level, i, o, used){
    const ws = level === "spicy" ? ["front", "right", "top", "back"] : ["front", "right", "top"], H = freshH(used, level === "spicy" ? "medium" : level, H => wide3("front")(H)), sh = level === "sweet" ? (() => { let s; do s = shuffle(ws); while(s.join() === ws.join()); return s; })() : ws, give = level === "mild" ? ["front"] : [];
    const row = (L, key) => `<div class="vwR"><div class="vwB">${bP(H)}</div>${sh.map(w => { const [nx, ny] = dimXY(H, w), show = key || L === 0 || give.includes(w), g = w === "top" ? [nx, ny] : [nx, 3]; return `<div class="vwC">${gP(show ? VWS[w](H) : [], level === "sweet" ? nx : 4, level === "sweet" ? g[1] : 4, { grid:true, ground:w !== "top", fill:key && !(L === 0 || give.includes(w)) ? "#bbf7d0" : null, k:ws.length === 4 && OPTS.density === "roomy" ? .84 : 1 })}<div class="vwN">${level === "sweet" ? key ? `<b class="cfK">${LAB3[w]}</b>` : `<span class="ln"></span>` : LAB3[w]}</div></div>`; }).join("")}</div>`;
    return { it:{ q:"views" + H.join("|") }, full:true, cc:"wsViews", ask:level === "sweet" ? "Write <b>front</b>, <b>right side</b> or <b>top</b> under each drawing of this building." : level === "mild" ? "The front view is drawn. Draw the view from the right-hand side, and the view from above." : level === "medium" ? "Draw the three views of this building. In the top view, the front goes at the bottom." : "Draw four views of this building, the last one from behind. In the top view, the front goes at the bottom.", fig:"",
      body:() => row(LVI[level], false), get bodyKey(){ return row(LVI[level], true); }, ans:() => "", key:"", why:level === "spicy" ? "The view from behind is the front view, flipped left to right." : "From the right-hand side, the front of the building is on our left." };
  }
  /* ---------- B: a plan with the heights on it ---------- */
  function wPlanB(level, i, o, used){
    const w = level === "spicy" ? (i % 2 ? "left" : "right") : "right", H = freshH(used, level === "sweet" ? "sweet" : "spicy", H => H.length * H[0].length > 4), two2 = ["front", w];
    const row = key => `<div class="vwR plan"><div class="vwC">${gP(topOf(H), H[0].length, H.length, { nums:(() => { const N = {}; H.forEach((r, a) => r.forEach((h, c) => { if(h) N[c + "," + a] = h; })); return N; })(), fill:"#eef4ff", lab:"front", k:1.05 })}</div>${two2.map(v => { const n = dimXY(H, v)[0]; return `<div class="vwC">${gP(key ? VWS[v](H) : [], level === "sweet" ? n : 4, level === "sweet" ? 3 : 4, { grid:true, ground:true, fill:key ? "#bbf7d0" : null })}<div class="vwN">${LAB3[v]}</div></div>`; }).join("")}</div>`;
    return { it:{ q:"plan" + H.join("|") }, cc:"wsViews", ask:`The numbers show how many cubes are in each stack. Draw the front view and the view from the ${w}-hand side.`, fig:"", body:() => row(false), get bodyKey(){ return row(true); }, ans:() => "", key:"", why:"Each column looks as high as its highest stack." };
  }
  /* ---------- C: count the cubes, with a plan to help ---------- */
  function wCountC(level, i, o, used){
    const H = freshH(used, level), R = SF.derive(cubQ(H)), hid = level !== "sweet", pl = key => { const N = {}; H.forEach((r, a) => r.forEach((h, c) => { if(h) N[c + "," + a] = h; })); return gP(topOf(H), H[0].length, H.length, { nums:key ? N : null, fill:"#f8fafc", grid:false, lab:"front", k:1.25 }); };
    const L0 = LVI[level], row = key => `<div class="vwR two"><div class="vwB">${bP(H)}</div>${L0 >= 2 && !key ? "" : `<div class="vwC">${pl(key)}</div>`}</div>`;
    return { it:{ q:"count" + H.join("|") }, cc:"wsViews", ask:L0 <= 1 ? "Write the height of each stack on the plan. How many cubes are there?" + (hid ? " How many of them are hidden in the picture?" : "") : "Every cube is 1 cm long. Find the volume of the building. How many of its cubes are hidden in the picture?", fig:"", body:() => row(false), get bodyKey(){ return row(true); },
      ans:() => (L0 >= 2 ? PLINE("Volume =", "cm³") : PLINE("Cubes =")) + (hid ? PLINE("Hidden =") : ""), key:`${L0 >= 2 ? "Volume" : "Cubes"} = <b>${R.n}</b>${L0 >= 2 ? " cm³" : ""}${hid ? `&emsp;Hidden = <b>${R.hid.length}</b>` : ""}`, why:`${H.slice().reverse().map(r => r.filter(x => x).join(" + ")).filter(x => x).join(" + ")} = ${R.n}. We can see ${R.see} of them.` };
  }
  /* ---------- D: build it from its views (not at Sweet) ---------- */
  function wBuildD(level, i, o, used){
    let H = null; for(let t = 0; t < 60; t++){ H = SF.puzzle(); if(level === "mild" ? SF.sumH(H) <= 11 : true) if(!used.has("P" + H.join("|"))) break; } used.add("P" + H.join("|")); const R = SF.derive({ tab:1, k:"bv", H, u:"cm" }), one = level === "mild", nx = H[0].length, ny = H.length;
    const pl = (A, key, t) => { const N = {}; A.forEach((r, a) => r.forEach((h, c) => { if(h) N[c + "," + a] = h; })); return `<div class="vwC">${gP(topOf(H), nx, ny, { nums:key ? N : null, fill:"#f8fafc", lab:"front", k:1.3 })}<div class="vwN">${t}</div></div>`; };
    const row = key => `<div class="vwR">${["front", "right", "top"].map(w => `<div class="vwC">${gP(VWS[w](H), w === "right" ? ny : nx, w === "top" ? ny : 3, { grid:true, ground:w !== "top" })}<div class="vwN">${LAB3[w]}</div></div>`).join("")}<div class="vwA">→</div>${one ? pl(R.most, key, "Your plan") : pl(R.most, key, "Most cubes") + pl(R.few, key, "Fewest cubes")}</div>`;
    return { it:{ q:"build" + H.join("|") }, full:true, cc:"wsViews", ask:one ? "These are the three views of a building of cubes. Write the height of each stack on the plan, so that all three views match. How many cubes did you use?" : "These are the three views of a building of cubes. Write the height of each stack on the plans: one building with the <b>most</b> cubes, and one with the <b>fewest</b>.", fig:"", body:() => row(false), get bodyKey(){ return row(true); },
      ans:() => one ? PLINE("Cubes =") : `<div class="mk2 ind"><div class="mrow">${PRE("Most =")}<span class="ln"></span></div><div class="mrow">${PRE("Fewest =")}<span class="ln"></span></div></div>`, key:one ? `Any plan that matches, from <b>${R.nf}</b> to <b>${R.nm}</b> cubes` : `Most = <b>${R.nm}</b>&emsp;Fewest = <b>${R.nf}</b>`, why:one ? "The plan shown has the most cubes: each stack is as high as the lower of its column and its row." : "Most: each stack is as high as the lower of its column and its row. Fewest: each column and each row needs only one stack at its full height (there can be more than one way)." };
  }
  /* ---------- E: is every slice the same? ---------- */
  const SEC1 = { tri:"triangle", hex:"hexagon", cyl:"circle", wedge:"trapezium" };
  function wSliceE(level, i, o, used){
    const C = shuffle(shuffle(["tri", "hex", "cyl", "wedge"]).slice(0, 2).concat(shuffle(["pyr", "cone", "tub"]).slice(0, 2))), pic1 = c => mmSc(ePic({ tab:2, k:"sl", c, u:"cm" }, "solid", { W:300, H:220, u:12, pad:4, mbox:{ x:20, y:14, w:260, h:190 } }), SCALE() * .72, 40);
    const cell = (c, j, key) => { const y = !!SEC1[c]; return `<div class="shC"><div class="mcL">${"ABCD"[j]}</div><div class="shP">${pic1(c)}</div><div class="hgR"><span>All the same?</span>${key ? `<b class="cfK">${y ? "yes" : "no"}</b>` : `<span class="yn">yes&ensp;/&ensp;no</span>`}</div><div class="hgR"><span>${LVI[level] === 0 ? "Slice:" : "Cross-section:"}</span>${key ? `<b class="cfK">${y ? SEC1[c] : "none"}</b>` : `<span class="ln"></span>`}</div></div>`; };
    return { it:{ q:"slice" + C.join() + i }, full:true, cc:"wsShade", ask:`Imagine cutting each solid into slices, like a loaf of bread. Can <b>all of the slices be the same</b>? ${LVI[level] === 0 ? "Circle yes or no. If they can, name the shape of a slice." : "If they can, name its uniform cross-section. If they can’t, write “none”."}`, fig:"", body:() => `<div class="shR">${C.map((c, j) => cell(c, j, false)).join("")}</div>`, get bodyKey(){ return `<div class="shR">${C.map((c, j) => cell(c, j, true)).join("")}</div>`; }, ans:() => "", key:"", why:"Volume = area of the cross-section × length works only when every slice is the same. Pyramids, cones and the tub get wider or narrower." };
  }
  /* ---------- F: layers and slices ---------- */
  function wLayerF(level, i, o, used){
    if(i % 2 === 0){ const it = freshIt(used, () => { const x = level === "sweet" ? pLayer("sweet") : pBox(level === "mild" ? "mild" : "medium"); if(x) x.key = "F" + x.mq.w + x.mq.d + x.mq.h; return x; }), q = it.mq;
      return fromF(it, { fig:() => picP(q, "solid", { scn:level === "sweet" ? null : { plain:true }, H:230, k:.92 }), frame:L => level === "sweet" ? "" : FRL("One layer", L === 0 ? `${BX("s")} × ${BX("s")} = ${BX("w")}` : lineEl(), UP3(it)) + FRL("All the layers", L === 0 ? `${BX("w")} × ${BX("s")}` : lineEl()), lines:level === "sweet" ? 0 : 2 }); }
    const it = freshIt(used, () => { const x = pBase(level === "sweet" ? "sweet" : "mild"); if(x) x.key = "Fb" + x.mq.c; return x; });
    return fromF(it, { fig:() => picP(it.mq, "solid", { scn:it.scn, H:230, k:.92 }), frame:L => L === 0 ? FRL("Volume", `${BX("s")} × ${BX("s")}`) : wls(1), lines:1 });
  }
  /* ---------- G: prisms ---------- */
  /* one answer line on paper: the parts have lines of their own */
  const lastOnly = x => { if(!x || x.steps[0].fields.length === 1) return x; const F = x.steps[0].fields, j = F.length - 1; return Object.assign({}, x, { plines:[(x.plines || x.lines)[j].replace(/@F\d+@/, "@F0@")], steps:[Object.assign({}, x.steps[0], { fields:[F[j]] })] }); };
  const GLV = { sweet:["tri", "trap"], mild:["tri", "ell", "trap"], medium:["trap", "para", "tri", "ell"], spicy:["ell", "para", "trap", "tri"] };
  const AF = (it, L, lab) => L === 0 && it.mq.c === "trap" ? FRL("Area", gaps(it.R.aT)) + FRL("Area", BX("w"), UP2(it)) : FRL(lab || "Area", L === 0 ? `${gaps(it.R.aT)} = ${BX("w")}` : lineEl(), UP2(it));
  function wPrismG(level, i, o, used){
    const c = at(level, i, GLV[level]), it = freshIt(used, () => { const x = lastOnly(pPrism(level, c)); if(x) x.key = "G" + c + x.mq.L; return x; }), q = it.mq;
    return fromF(it, { ask:`${level === "sweet" ? "Shade the cross-section. Then find" : "Find"} the volume of this ${SF.PF[q.c].nm}.`, fig:() => picP(q, "solid", { H:235 }), figKey:() => picP(q, "ans", { H:235, v:{ grid:false } }), frame:L => AF(it, L) + FRL("Volume", L === 0 ? `${BX("w")} × ${BX("s")}` : lineEl()), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- H: cylinders ---------- */
  const radF = (it, L) => it.mq.giv === "d" ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), UP1(it)) : "";
  const cylF = (it, L) => radF(it, L) + FRL("Area of the circle", L === 0 ? `π × ${SQX} ≈ ${BX("w")}` : lineEl(), UP2(it)) + FRL("Volume", L === 0 ? `π × ${SQX} × ${BX("s")}` : lineEl());
  const dpQO = f => f.t === "pi" ? FORMQ.pi : f.dp == null ? "" : ` Give your answer to ${f.dp === 0 ? "the nearest whole number" : f.dp === 1 ? "1 decimal place" : f.dp + " decimal places"}.`;
  function wCylH(level, i, o, used){
    if(level !== "sweet" && i % 3 === 2){ const it = freshIt(used, () => cTwo(level === "spicy" ? "spicy" : "medium")), fg = () => picP(it.mq, "solid", { W:440, H:230, u:13, mbox:null, k:.94 }); return it.steps[0].t === "mc" ? fromMC(it, { fig:fg, why:true }) : fromF(it, { fig:fg, lines:2 }); }
    const it = freshIt(used, () => { let x = lastOnly(cVol(level, level === "sweet" ? "r" : level === "mild" ? "rd"[i % 2] : "d")); if(x && x.key === "pipe") x = null; if(x) x.key = "H" + x.mq.r + x.mq.h; return x; }), f = it.steps[0].fields[0];
    return fromF(it, { ask:`Find the volume of this cylinder.${dpQO(f)}`, fig:() => picP(it.mq, "solid", { H:215 }), frame:L => cylF(it, L), lines:L => L <= 1 ? 0 : 2 });
  }
  /* ---------- I: units ---------- */
  function wUnitI(level, i, o, used){
    if(i % 2 === 0){ const L0 = level, parts = []; let g = 0; while(parts.length < 6 && g++ < 80){ const it = freshIt(used, () => { const x = (parts.length % 2 ? uVol : uCap)(L0); if(x) x.key = "I" + x.key; return x; }); if(!it) continue; const s = it.steps[0], f = s.fields[0], T = it.lines[0]; const pre = stripT(T).split("@F0@"); parts.push({ q:pre[0].trim(), u:pre[1].trim(), a:nU(f.ans), why:it.q }); }
      const g1 = key => `<div class="fGrid ind">${parts.map((p, j) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]})</span><span class="fQ mt">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln"></span>`}<span class="fQ mt">${p.u}</span></div>`).join("")}</div>`;
      return { it:{ q:"units" + parts.map(p => p.q).join() }, full:true, cc:"drl", ask:"Change the units.", fig:"", body:() => (LVI[level] === 0 ? LADDER : "") + g1(false), bodyKey:g1(true), ans:() => "", key:"", why:"1 cm³ holds 1 mL · 1000 cm³ holds 1 L · 1 m³ holds 1000 L = 1 kL · 1000 kL = 1 ML · 1 cm³ = 1000 mm³ · 1 m³ = 1 000 000 cm³" }; }
    const it = freshIt(used, () => { const x = uPick(level === "sweet" ? "sweet" : "mild", level === "sweet" ? "c3" : level === "mild" ? "v" : "c"); if(x) x.key = "Ip" + x.steps[0].rows.map(r => r.h).join("/"); return x; }), s = it.steps[0], more = [], rows = s.rows.slice();
    const T = key => `<table class="cfT un"><tbody>${rows.map(r => `<tr><td>${r.h.replace(/&nbsp;…$/, "")}</td>${s.labs.map(([v, t]) => `<td>${key ? v === r.a ? `<b class="cfK rg">${t}</b>` : `<span class="dim">${t}</span>` : t}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return { it, full:true, cc:"wsCF", ask:"The units are missing. Circle the one that makes sense for each thing.", fig:"", body:() => T(false), get bodyKey(){ return T(true); }, ans:() => "", key:"", why:"" };
  }
  const LADDER = `<div class="ladP ind">${[["1 cm", "1 cm³", "1 mL"], ["10 cm", "1000 cm³", "1 L"], ["1 m", "1 m³", "1 kL"], ["10 m", "1000 m³", "1 ML"]].map(([e, v, c], i) => `${i ? `<span class="ladX">× 1000</span>` : ""}<span class="ladC"><svg viewBox="0 0 30 30" width="${7 + i * 2}mm" height="${7 + i * 2}mm" aria-hidden="true"><path d="M3 10L18 13V28L3 25ZM18 13L27 7V22L18 28M3 10L12 4L27 7" fill="#eff6ff" stroke="#111827" stroke-width="1.300" stroke-linejoin="round"/></svg><b>${v}</b><b>${c}</b><i>${e} long</i></span>`).join("")}</div>`.replace(/1000 (?=[cm])/g, "1000 ");
  /* ---------- J: how much does it hold? ---------- */
  function wHoldJ(level, i, o, used){
    if(level === "sweet"){ const it = freshIt(used, () => cFill("sweet", i % 2 ? "ml" : "how")); return fromMC(it, { fig:() => picP(it.mq, "fill", { v:{ T:0 }, scn:it.scn, W:520, H:250, u:14, mbox:{ x:26, y:30, w:410, h:176 }, k:.8, maxW:82 }) }); }
    const it = freshIt(used, () => (i % 2 ? uShare : uCan)(level)), q = it.mq, cy = q && q.k === "cy", f = it.steps[0].fields[0], one = lastOnly(it);
    return fromF(one, { ask:it.q, fig:cy ? () => picP(q, "solid", { H:205, k:.9 }) : L => L <= 1 ? "" : `<div class="drawBox sk"></div>`, figKey:cy ? null : () => "", frame:() => it.key === "can:box" ? FRL("Volume", lineEl(), UNP("cm³")) + FRL("In litres", `${BX("w")} ÷ ${BX("w")}`) : wls(2), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- K: the missing length ---------- */
  const KLV = { sweet:["base", "box", "edge"], mild:["box", "len", "area", "edge"], medium:["len", "can", "edge", "box"], spicy:["rad", "face", "can", "rad"] }, KF = { base:bLayer, box:bBox, len:bLen, area:bArea, edge:bEdge, can:bCan, rad:bRad, face:bFace };
  function wMissK(level, i, o, used){
    const c = at(level, i, KLV[level]), it0 = freshIt(used, () => { let x = KF[c](level === "sweet" && c === "edge" ? "sweet" : level); if(x && c === "edge" && !x.mq) x = null; if(x) x.key = "K" + c + x.steps[0].fields[0].ans; return x; }), it = lastOnly(it0), q = it.mq, L1 = it0.steps[0].fields.length > 1;
    const DIV = L => FRL(c === "len" ? "Length" : "Height", L === 0 ? `${BX("w")} ÷ ${BX("w")}` : lineEl());
    return fromF(it, { ask:it.q.replace("Find the area of its base, then its <b>height</b>", "Find its height").replace("Find the area of its front face, then its <b>length</b>", "How long is it").replace("How long is it.", "How long is it?"), fig:it.pic ? () => mmSc(it.pic, SCALE() * .92) : "", frame:L => c === "box" ? FRL("Area of the base", L === 0 ? `${BX("s")} × ${BX("s")} = ${BX("w")}` : lineEl(), UP2(it)) + DIV(L) : c === "len" ? AF(it, L) + DIV(L) : c === "base" ? DIV(L) : wls(1), lines:L => L <= 1 ? 1 : c === "rad" || c === "face" ? 3 : 2 });
  }
  /* ---------- L: in context ---------- */
  const LLV = { sweet:["tank", "rise", "fill"], mild:["rise", "slab", "fill", "rain"], medium:["slab", "pour", "tank", "rain", "fill"], spicy:["rain", "rise", "tank", "fill", "slab"] }, LF = { tank:kTank, slab:kSlab, rain:kRain, rise:kRise, pour:kPour, fill:kFill };
  function wCtxL(level, i, o, used){
    const c = at(level, i, LLV[level]), it0 = freshIt(used, () => { const x = LF[c](level); if(x) x.key = "L" + c; return x; }), early = LVI[level] <= 1, fg = it0.mq ? () => mmSc(ePic(it0.mq, "solid", { W:500, H:260, u:14, mbox:null, pad:4, scn:it0.scn || (it0.key === "Ltank" && level === "spicy" ? { say:{ Dg:"?" } } : null) }), SCALE() * .84, 72) : "";
    return fromF(it0, { full:true, cc:"wsCtx", ask:L => it0.q + (L >= 2 ? " Draw a sketch first, and mark the lengths." : ""), fig:L => L <= 1 && it0.mq ? fg() : `<div class="drawBox sk"></div>`, figKey:it0.mq ? fg : () => "",
      ans:L => (early ? wls(L === 0 ? 1 : 2) : wls(4)) + fieldsP(it0, L) });
  }
  /* ---------- M: spot the mistake ---------- */
  function wMisM(level, i, o, used){ const lv0 = level === "sweet" ? "mild" : level, F = [pMis, cMis, bMis], it = freshIt(used, () => F[i % 3](i % 3 === 0 ? level : lv0)); return fromMC(it, { fix:true, fig:it.pic ? () => mmSc(it.pic, SCALE() * .8) : "" }); }
  /* ---------- N: doubled, and made into something else (Medium or Spicy) ---------- */
  function wDblN(level, i, o, used){ const it = freshIt(used, () => [pDbl, bSame, cDbl, bSame][i % 4](level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:it.cat === "sm-same" ? `<div class="drawBox sk"></div>` : "", figKey:() => "", lines:2 }); }
  /* ---------- O: one sheet of paper, rolled two ways ---------- */
  const A4 = [29.7, 21], tubeV = (c, h) => c * c * h / (4 * PIN);
  function rollPic(){
    const s = 1.5, W = A4[0] * s, H = A4[1] * s, tube = (c, h, x, y, col) => { const d = c / PIN * s, hh = h * s, ry = d * .16; return `<path d="M${x} ${y + ry}V${y + ry + hh}A${d / 2} ${ry} 0 0 0 ${x + d} ${y + ry + hh}V${y + ry}" fill="${col}" stroke="#111827" stroke-width=".5"/><ellipse cx="${x + d / 2}" cy="${y + ry}" rx="${d / 2}" ry="${ry}" fill="#fff" stroke="#111827" stroke-width=".5"/><path d="M${x + d * .5} ${y + 2 * ry}V${y + 2 * ry + hh}" stroke="#111827" stroke-width=".35" stroke-dasharray="1.6 1.2"/>`; };
    const t = (x, y, w, a) => `<text x="${x}" y="${y}" text-anchor="${a || "middle"}" font-size="3.500" font-weight="700" class="ui">${w}</text>`, sheet = (x, y, w, h, l1, l2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#111827" stroke-width=".5"/>${t(x + w / 2, y + h + 4.600, l1)}<text transform="translate(${x - 2.200} ${y + h / 2}) rotate(-90)" text-anchor="middle" font-size="3.500" font-weight="700" class="ui">${l2}</text>`, arr = (x, y) => `<path d="M${x} ${y}h9m-2.600 -2.200l2.600 2.200l-2.600 2.200" fill="none" stroke="#475569" stroke-width=".7"/>`;
    const yb = 50; return `<svg class="mmNet roll" viewBox="0 0 176 58" width="176mm" height="58mm" role="img" aria-label="Two sheets of A4 paper, and the two tubes they make">${sheet(8, yb - H, W, H, "29.7 cm goes round", "21 cm high")}${arr(56, yb - H / 2)}${tube(29.7, 21, 69, yb - 21 * s - 2.200, "#dbeafe")}${t(69 + 29.7 / PIN * s / 2, yb + 7, "Tube A")}${sheet(103, yb - W, H, W, "21 cm goes round", "29.7 cm high")}${arr(138, yb - W / 2)}${tube(21, 29.7, 152, yb - W - 1.600, "#fef3c7")}${t(152 + 21 / PIN * s / 2, yb + 7, "Tube B")}</svg>`;
  }
  function wRollO(level, i, o, used){
    const [a, b] = A4, rA = a / 2 / PIN, rB = b / 2 / PIN, VA = tubeV(a, b), VB = tubeV(b, a), L0 = LVI[level], f = (x, d) => SF.fx(x, d);
    const tab = key => { const R = [["Distance around", ["29.7 cm", "21 cm"], true], ["Height", ["21 cm", "29.7 cm"], true], ["Radius = distance around ÷ (2 × π)", [f(rA, 2) + " cm", f(rB, 2) + " cm"]], ["Volume = π × radius² × height", [f(VA, 0) + " cm³", f(VB, 0) + " cm³"]]].slice(0, L0 === 0 && !key ? 2 : 4); return `<table class="cfT roll"><thead><tr><th></th><th>Tube A</th><th>Tube B</th></tr></thead><tbody>${R.map(([n, v, g]) => `<tr><td>${n}</td>${v.map(x => `<td>${g ? x : key ? `<b class="cfK">${x}</b>` : `<span class="ln"></span>`}</td>`).join("")}</tr>`).join("")}</tbody></table>`; };
    const then = { sweet:"Try it with two shorter sheets: cut each A4 sheet in half first. Which tube holds more this time?", mild:"How many times as much does the wide tube hold? Now predict what happens with two square sheets, and explain why.", medium:"How many times as much does the wide tube hold? Divide 29.7 by 21. What do you notice?", spicy:"Cut one A4 sheet into two strips, each 29.7 cm by 10.5 cm, and tape them end to end. It is the same paper, now 59.4 cm around and 10.5 cm high. How much would this tube hold? What happens if you do it again?" }[level];
    return { it:{ q:"roll" }, full:true, cc:"wsMake", ask:"<b>You need two sheets of A4 paper, tape, and dry rice or pasta.</b> Roll one sheet each way, so that the edges just meet with no overlap, and tape them.", fig:"",
      body:() => `<div class="netBox">${rollPic()}</div>`, bodyKey:"", ans:L => `<div class="rlP ind"><b>1. Predict.</b> <span>Which tube holds more?</span><span class="rlO">Tube A&emsp;/&emsp;Tube B&emsp;/&emsp;they hold the same</span></div>${PLINE("Because:")}<div class="howP ind"><b>2. Find out.</b> Stand the tall tube inside the wide one, on a tray. Fill the tall tube with rice. Then lift it slowly, so that the rice falls into the wide tube. Is the wide tube full?</div>${PLINE("What happened?")}<div class="howP ind"><b>3. ${L0 === 0 ? "Compare." : "Work it out."}</b>${L0 === 0 ? " Both tubes are made from the same paper. What is different about them?" : ""}</div>${tab(false)}${L0 === 0 ? wls(2) : ""}<div class="howP ind"><b>4. Then:</b> ${then}</div>${wls(L0 === 0 ? 2 : 3)}`,
      key:`Tube A, the wide one, holds more: about <b>${f(VA, 0)}</b> cm³ and <b>${f(VB, 0)}</b> cm³`, why:`${tab(true)}The radius is squared, so the wider tube holds more, even though it is shorter: 29.7 ÷ 21 ≈ ${f(a / b, 2)} times as much. ${level === "spicy" ? `The tube made from the two strips holds π × (59.4 ÷ 2π)² × 10.5 ≈ ${f(tubeV(59.4, 10.5), 0)} cm³, twice as much as Tube A, and it doubles again each time.` : level === "sweet" ? "With half sheets, 21 cm by 14.85 cm, the wide tube still holds more." : "Two square sheets make the same tube, so they hold the same."}` };
  }
  /* ---------- P: fluency ---------- */
  function wFluP(level, i, o, used){
    const n = nU, Pp = [() => { const w = rnd(3, 9), d = rnd(2, 6), h = rnd(2, 9); return { q:`Box ${w} cm by ${d} cm by ${h} cm:`, a:`${w * d * h} cm³` }; }, () => { const A = rnd(4, 15), l = rnd(3, 12); return { q:`Prism, cross-section ${A} m², length ${l}&nbsp;m:`, a:`${A * l} m³` }; }, () => { const b = 2 * rnd(1, 5), h = rnd(2, 8), l = rnd(3, 10); return { q:`Triangular prism: base ${b}, height ${h}, length ${l}&nbsp;cm:`, a:`${b * h * l / 2} cm³` }; }, () => { const A = 5 * rnd(2, 12), h = rnd(3, 9); return { q:`Cylinder, circle ${A} cm², height ${h}&nbsp;cm:`, a:`${A * h} cm³` }; }, () => { const e = rnd(2, 6); return { q:`Cube, volume ${e ** 3} cm³. Each edge:`, a:`${e} cm` }; },
      () => { const A = rnd(4, 12), h = rnd(3, 9); return { q:`Box, volume ${A * h} cm³, base ${A} cm². Height:`, a:`${h} cm` }; }, () => { const x = pick([1.5, 2.5, 3, .5, 4.2]); return { q:`${n(x)} L in millilitres:`, a:`${n(x * 1000)} mL` }; }, () => { const x = pick([2, 5, .5, 3.5]); return { q:`${n(x)} m³ in litres:`, a:`${n(x * 1000)} L` }; }, () => { const x = pick([3000, 7500, 500, 12000]); return { q:`${n(x)} cm³ in litres:`, a:`${n(x / 1000)} L` }; }, () => { const x = pick([2, 4, .5]); return { q:`${n(x)} cm³ in cubic millimetres:`, a:`${n(x * 1000)} mm³` }; }];
    return fluP(shuffle(Pp.map(f => f())).slice(0, 6));
  }
  const NEEDM = o => !o.levels.some(l => l === "medium" || l === "spicy"), NEEDE = o => !o.levels.some(l => l !== "sweet"), upM = f => mk((l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u)), upE = f => mk((l, i, o, u) => f(l === "sweet" ? "mild" : l, i, o, u));
  const one = () => 1;
  const TYPES = [
    { k:"A", col:"#0369a1", bg:"#f0f9ff", n:1, title:"The three views", desc:"A building of cubes. Sweet: name each drawing. Mild: one view is drawn, draw the other two. Medium: draw all three. Spicy: the view from behind as well.",
      ex:() => `front, right side, top`, head:() => "Walk round it, and draw what you see.", cols:one, make:mk(wViewsA), card },
    { k:"B", col:"#0e7490", bg:"#ecfeff", n:2, title:"From a plan to the views", desc:"The view from above with the height of each stack written on it: draw the front view and the side view. From the left-hand side as well at Spicy.",
      ex:() => `a column looks as high as its highest stack`, head:() => "Each column looks as high as its highest stack.", cols:two, make:mk(wPlanB), card },
    { k:"C", col:"#0891b2", bg:"#ecfeff", n:2, title:"Count the cubes", desc:"Write the height of each stack on a plan, then add. From Mild: how many cubes are hidden? From Medium: no plan to help.",
      ex:() => `3 + 1 + 2 + 2 = 8 cubes`, head:() => "Count the hidden ones too.", cols:two, make:mk(wCountC), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Build it from its views", desc:"Three views are given: write a building that fits them on a plan. From Medium: the most cubes and the fewest cubes. Not at Sweet.", na:NEEDE, naWhy:"Tick Mild, Medium or Spicy for this section",
      ex:() => `most 11 cubes, fewest 8`, head:() => "Find a building that matches all three.", cols:one, make:upE(wBuildD), card },
    { k:"E", col:"#6d28d9", bg:"#f5f3ff", n:1, title:"Is every slice the same?", desc:"Four solids: two with a uniform cross-section and two without.",
      ex:() => `a cylinder: yes, a circle every time`, head:() => "Slice it like a loaf of bread.", cols:one, make:mk(wSliceE), card },
    { k:"F", col:"#2563eb", bg:"#eff6ff", n:2, title:"Layers and slices", desc:"Boxes, one layer at a time, and prisms with the area of the cross-section given.",
      ex:() => `4 × 3 = 12, then 12 × 5 = 60`, head:() => "One layer, then all of the layers.", cols:two, make:mk(wLayerF), card },
    { k:"G", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Prisms", desc:"Triangles, trapeziums, L-shapes, and parallelograms from Medium: the area of the cross-section, then the volume.",
      ex:() => `½ × 6 × 4 = 12, then 12 × 9 = 108`, head:() => "Area of the cross-section × length.", cols:two, make:mk(wPrismG), card },
    { k:"H", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Cylinders", desc:"The area of the circle, then the volume. Diameters from Mild; every third one asks which of two cylinders holds more.",
      ex:() => `π × 3² × 5 ≈ 141.4`, head:() => "Square the radius first.", cols:two, make:mk(wCylH), card },
    { k:"I", col:"#ea580c", bg:"#fff7ed", n:2, title:"Units of volume and capacity", desc:"Six changes of unit (with a ladder of cubes to help at Sweet), and choosing the unit that makes sense.",
      ex:() => `2.5 L = 2500 mL`, head:() => "Each step up is 1000 times as much.", cols:one, make:mk(wUnitI), card },
    { k:"J", col:"#b45309", bg:"#fffbeb", n:2, title:"How much does it hold?", desc:"Sweet: how many boxes fill the cylinder. From Mild: litres in a box, millilitres in a can, glasses to fill, trips with a bucket.",
      ex:() => `1000 cm³ holds 1 L`, head:() => "Find the volume, then change the unit.", cols:two, make:mk(wHoldJ), card },
    { k:"K", col:"#be185d", bg:"#fdf2f8", n:2, title:"The missing length", desc:"Back from a volume to a height, a length, an area or the edge of a cube. Cylinders from Medium, and a radius at Spicy.",
      ex:() => `60 ÷ 12 = 5 cm`, head:() => "Divide the volume to undo the multiplying.", cols:two, make:mk(wMissK), card },
    { k:"L", col:"#a16207", bg:"#fefce8", n:1, title:"In context", desc:"A fish tank, a concrete slab, rain on a roof, a rock in the water, a carton and a tray, a pool to fill. From Medium: a box to sketch in. Spicy works backwards.",
      ex:() => `60 × 30 × 35 = 63 000 cm³ = 63 L`, head:() => "Sketch it, and make the units the same.", cols:one, make:mk(wCtxL), card },
    { k:"M", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"Only the cubes we can see, no ½ for a triangle, the sloping side, the diameter, the radius doubled, dividing by 3 for a cube. Circle what went wrong, then fix it.",
      ex:() => `π × 6² × 5? The radius is 3`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisM), card },
    { k:"N", col:"#9f1239", bg:"#fff1f2", n:2, title:"Doubled, and reshaped", desc:"What happens to the volume when a length is doubled, and the same volume in another shape. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `every length doubled: 8 times`, head:() => "What stays the same, and what changes?", cols:two, make:upM(wDblN), card },
    { k:"O", col:"#15803d", bg:"#f0fdf4", n:1, max:1, off:true, tag:"hands-on", tagCls:"extra", title:"Roll it: one sheet, two tubes", desc:"Students roll two sheets of A4 paper, one each way, predict which tube holds more, and check with rice. Then they work it out. One page; you need paper, tape and rice or pasta.",
      ex:() => `29.7 cm around, or 21 cm around?`, head:() => "Predict, then find out.", cols:one, make:mk(wRollO), card },
    { k:"P", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no picture: sketch one if it helps.",
      ex:() => `cube, volume 64 cm³: 4 cm`, head:() => "Quick ones.", cols:one, make:mk(wFluP), card }
  ];
  function example(){
    const q = { tab:2, k:"pr", c:"tri", p:{ b:6, h:4, x:.5 }, L:9, fr:"front", u:"cm" };
    let pic0 = ""; try{ pic0 = picP(q, "ans", { H:220, maxW:46, k:.8, v:{ grid:false } }); } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); }
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">THE CROSS-SECTION</span>${W("Every slice is the same triangle.")}</div>`
      + `<div class="exLine"><span class="k">ONE SLICE, 1 CM THICK</span><span class="nw">½ × 6 × 4 = 12 cm², so its volume is 12 cm³</span></div>`
      + `<div class="exLine"><span class="k">ALL 9 SLICES</span><span class="nw">12 × 9 = 108 cm³</span></div></div></div>`;
  }
  startPage({ title:"Volume and Capacity", paper:"Volume and Capacity", code:"Stage 4 · MA4-VOL-C-01",
    types:TYPES, levels:LV_(["whole numbers, a frame for every step", "views to draw, diameters, the steps are named", "decimals, every kind of prism, contexts to sketch", "views from behind, mixed units, working backwards"]), example,
    yourTurn:n => [
      `Find a box at home, like a cereal box. Estimate how many litres it holds, then measure it and work it out.`,
      `Draw the front, right-hand and top views of a building made of 9 cubes. Swap with a partner and build each other’s.`,
      `Design a box that holds exactly 1 litre. Then design one that looks very different and still holds 1 litre.`,
      `Write a question about a cylinder where a student might use the diameter by mistake. Swap with a partner.`,
      `How many 1 cm cubes would fill your classroom? Estimate the lengths, and explain how you worked it out.`
    ][n % 5],
    api:{ wViewsA, wPlanB, wCountC, wBuildD, wSliceE, wLayerF, wPrismG, wCylH, wUnitI, wHoldJ, wMissK, wCtxL, wMisM, wDblN, wRollO, wFluP, VWS, SF } });
