  /* =====================================================================
     ANGLES IN POLYGONS — the paper's sections (tools/geo-b-quiz/ws/poly.js).
     The order is the teaching tool's tabs (All the Way Round): cut it into
     triangles (A), the angle sum (B), a missing angle (C), measure the
     exterior angles with a protractor (D), missing exterior angles and
     interior + exterior (E), regular polygons (F), how many sides? can it?
     (G), reason it out, with a reason for every step (H), spot the mistake
     (I) and fluency (J, off). The polygons come from the tool's own engine,
     drawn from their angles, so they are to scale: print at 100% to
     measure them.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const LETS = "abcdefghijkl";
  /* ---------- A: cut it into triangles ---------- */
  const NCUT = { sweet:[4, 5, 6], mild:[5, 6, 7, 8], medium:[6, 7, 8, 9], spicy:[7, 8, 9, 10] };
  function wCutP(level, i, o, used){
    let n = at(level, i, NCUT[level]), q = null;
    for(let t = 0; t < 20 && (!q || used.has("A" + q.poly.ang.join())); t++) q = polyQ(1, n);
    used.add("A" + q.poly.ang.join());
    const R = aDerive(q), S0 = R.S, L = LVI[level];
    const blank = { v:Object.fromEntries(R.ang.map((v, j) => ["a" + j, ""])) };
    const fig = mmPic(aPic(q, "angles", { hide:{ mask:blank }, W:420, H:250 }), 62, 46);
    const figKey = mmPic(aPic(q, "cut", { hide:{ mask:blank }, W:420, H:250 }), 62, 46);
    const ans = L0 => L0 <= 1
      ? `<div class="ptAns ind"><span class="wt">Diagonals from A:</span> ${Bx("s")} <span class="wt">so</span> ${Bx("s")} <span class="wt">triangles</span></div><div class="ptAns ind"><span class="wt">Angle sum =</span> ${Bx("s")} × 180° = ${Bx("w")}°</div>`
      : wls(1) + PLINE("Angle sum =", "°");
    return { it:{ q:"cut" + q.poly.ang.join() }, side:true, ask:`Here is ${anP(n)}. Draw every diagonal from A. How many triangles do they make? What do the angles inside the ${NMP(n)} add to?`, fig, figKey, ans,
      key:`${n - 3} diagonal${n === 4 ? "" : "s"}, ${n - 2} triangles; (${n} − 2) × 180° = ${S0}°`, why:`Each triangle's angles add to 180°, and together they make up the angles of the ${NMP(n)} exactly.` };
  }
  /* ---------- B: the angle sum (a table) ---------- */
  const TROWS = { sweet:[3, 4, 5, 6, 7, 8], mild:[3, 4, 5, 6, 8, 10, 12], medium:[5, 7, 9, 10, 12, 15, 20], spicy:[6, 9, 11, 14, 18, 24, 30] };
  function wTable(level, i, o, used){
    const L = LVI[level], rows = TROWS[level].slice(), back = L >= 2;
    /* which cells are given: Sweet and Mild give the polygon; from Medium some rows give only the angle sum (backwards) */
    const spec = rows.map((n, j) => ({ n, giveN:!(back && j % 3 === 1), giveT:L === 0 && j < 2, giveS:(L === 0 && j === 0) || (back && j % 3 === 1) }));
    const nmCell = n => n <= 12 && n !== 11 ? cap(NMP(n)) : `${n}-sided polygon`;
    const cell = (show, v) => show ? `<td>${v}</td>` : `<td class="blank"></td>`;
    const tbl = key => `<table class="tblP ind"><tr><th>Polygon</th><th>Sides (n)</th><th>Triangles from one corner</th><th>Angle sum</th></tr>`
      + spec.map(r => `<tr>${cell(r.giveN || key, r.giveN || key ? nmCell(r.n) : "")}${cell(r.giveN || key, r.n)}${cell(r.giveT || key, r.n - 2)}${cell(r.giveS || key, aSum(r.n) + "°")}</tr>`).join("")
      + (L >= 1 ? `<tr><td>n-sided polygon</td><td><i class="mv">n</i></td>${key ? `<td><i class="mv">n</i> − 2</td><td>(<i class="mv">n</i> − 2) × 180°</td>` : `<td class="blank"></td><td class="blank"></td>`}</tr>` : "") + `</table>`;
    used.add("B" + level + i);
    return { it:{ q:"table" + level + i }, cc:"wsTbl", side:false, full:true, ask:"Complete the table." + (back ? " Some rows give the angle sum: work backwards to the polygon." : ""),
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"Each extra side makes one more triangle: 180° more. A polygon with n sides cuts into n − 2 triangles, so its angles add to (n − 2) × 180°." };
  }
  /* ---------- C: a missing angle ---------- */
  function wMissP(level, i, o, used){
    const it = freshIt(used, () => pMiss(level)), s = it.steps[0], L = LVI[level], n = it.R ? it.R.n : 0;
    const ans = L0 => L0 <= 1 && n
      ? `<div class="ptAns ind"><span class="wt">Angle sum =</span> (${n} − 2) × 180° = ${Bx("w")}°</div><div class="ptAns ind">${XV} = ${Bx("w")} − ${Bx("w")} = ${Bx("w")}°</div>`
      : wls(L0 >= 3 ? 3 : 2) + PLINE(`${XV} =`, "°");
    return fromItem(it, { side:true, fig:mmPic(it.pic, 66, 50), ans });
  }
  /* ---------- D: measure the exterior angles with a protractor ---------- */
  function wMeasure(level, i, o, used){
    const n = at(level, i, level === "sweet" ? [4, 5] : [5, 6, 4]);
    let q = null; for(let t = 0; t < 20 && (!q || used.has("D" + q.poly.ext.join())); t++) q = polyQ(2, n, { distinct:true });
    used.add("D" + q.poly.ext.join());
    const R = aDerive(q), lets = R.ext.map((v, j) => LETS[j]);
    const mask = { v:Object.fromEntries(R.ext.map((v, j) => ["e" + j, lets[j]])) };
    const fig = mmPic(aPic(q, "walk", { hide:{ mask }, W:520, H:300, u:12 }), 96, 64);
    const figKey = mmPic(aPic(q, "walk", { W:520, H:300, u:12 }), 96, 64);
    const rows = `<div class="ptAns ind">${lets.map(l => `<span class="nw"><i class="mv">${l}</i> = ${Bx("s")}°</span>`).join("&ensp;")}</div>`;
    const ans = L0 => rows + `<div class="ptAns ind">${lets.map(l => `<i class="mv">${l}</i>`).join(" + ")} = ${Bx("w")}°</div>` + (L0 >= 1 ? PLINE("What do you notice?") : "");
    return { it:{ q:"measure" + R.ext.join() }, cc:"wsMeas", side:false, full:true,
      ask:`Each side of this ${NMP(n)} is extended. Measure each exterior angle (${andJ(lets.map(l => `<i class="mv">${l}</i>`))}) with a protractor, to the nearest degree. Then add them up.`, fig, figKey, ans,
      key:`${lets.map((l, j) => `${l} = ${R.ext[j]}°`).join(", ")}; they add to 360°`, why:"Walk all the way round: at each corner you turn through the exterior angle, and back at the start you have turned once: 360°. (Measurements within a degree or two are fine; the total is 360°.)" };
  }
  /* ---------- E: missing exterior angles, and interior + exterior ---------- */
  function wExt(level, i, o, used){
    const K = { sweet:[pExtMiss, pExt360], mild:[pExtMiss, pExt360], medium:[pExtMiss], spicy:[pExtMiss] }[level];
    const it = freshIt(used, () => at(level, i, K)(level === "sweet" ? "mild" : level)), s = it.steps[0];
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 66, 50) : "", work:s.t === "fields" ? 1 : 0, ans:s.t === "mc" ? (L => answerOf(it, L, { why:true })) : undefined });
  }
  /* ---------- F: regular polygons ---------- */
  const REGT = { sweet:[3, 4, 5, 6, 8], mild:[4, 5, 6, 8, 9, 10], medium:[5, 8, 9, 10, 12, 15, 18], spicy:[9, 12, 15, 18, 20, 24, 36] };
  function wReg(level, i, o, used){
    if(i % 2 === 1){
      const it = freshIt(used, () => (level === "sweet" || level === "mild" ? pRegE : pRegI)(level === "sweet" ? "mild" : level));
      return fromItem(it, { work:LVI[level] >= 2 ? 2 : 1 });
    }
    const L = LVI[level], rows = REGT[level], back = L >= 2;
    const spec = rows.map((n, j) => ({ n, giveN:!(back && j % 3 === 2), giveE:L === 0 && j === 0, giveI:(back && j % 3 === 2) || (L === 0 && j === 0) }));
    const cell = (show, v) => show ? `<td>${v}</td>` : `<td class="blank"></td>`;
    const ext = n => vsN(360 / n) + "°", int = n => vsN(180 - 360 / n) + "°";
    const tbl = key => `<table class="tblP ind"><tr><th>Regular polygon</th><th>Sides (n)</th><th>Each exterior angle</th><th>Each interior angle</th></tr>`
      + spec.map(r => `<tr>${cell(r.giveN || key, cap(NMP(r.n)))}${cell(r.giveN || key, r.n)}${cell(r.giveE || key, ext(r.n))}${cell(r.giveI || key, int(r.n))}</tr>`).join("") + `</table>`;
    used.add("F" + level + i);
    return { it:{ q:"reg" + level + i }, cc:"wsTbl", side:false, full:true, ask:"Complete the table of regular polygons." + (back ? " Some rows give the interior angle: work backwards." : ""),
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"Each exterior angle is 360° ÷ n (they add to 360° and are equal); each interior angle is 180° − the exterior angle." };
  }
  /* ---------- G: how many sides? can it? ---------- */
  function wSidesP(level, i, o, used){
    const K = { sweet:[pSides, pBack], mild:[pSides, pBack, pCan], medium:[pSides, pCan, pBack], spicy:[pSides, pMulti, pCan, pBack] }[level];
    const it = freshIt(used, () => at(level, i, K)(level === "sweet" ? "mild" : level)), s = it.steps[0];
    return fromItem(it, { work:s.t === "fields" ? (LVI[level] >= 2 ? 2 : 1) : 0, ans:s.t === "mc" ? (L => answerOf(it, L, { why:true })) : undefined });
  }
  /* ---------- H: reason it out: an angle and a reason for every step ---------- */
  function wChainP(level, i, o, used){
    const it = freshIt(used, () => pChain(level));
    return fromItem(it, { side:true, fig:mmPic(it.pic, 66, 54) });
  }
  /* ---------- I: spot the mistake ---------- */
  function wMisP(level, i, o, used){
    const it = freshIt(used, () => pMis(level));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:") });
  }
  /* ---------- J: fluency ---------- */
  function wFluP(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3;
      let p;
      if(kind === 0){ const n = pick([5, 6, 7, 8, 9, 10, 12]); p = { q:`angle sum of ${anP(n)}:`, a:aSum(n) + "°" }; }
      else if(kind === 1){ const n = pick([5, 6, 8, 9, 10, 12, 18, 20]); p = { q:`each exterior angle, regular ${NMP(n)}:`, a:vsN(360 / n) + "°" }; }
      else { const n = pick([6, 8, 9, 10, 12, 15, 18, 20]); p = { q:`regular, exterior angle ${vsN(360 / n)}°: sides`, a:String(n) }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join() }, cc:"drl", side:false, ask:"Quick angles (no calculator).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#2563eb", bg:"#eff6ff", n:2, title:"Cut it into triangles",
      desc:"A polygon: draw every diagonal from one corner, count the triangles, and find the angle sum (n − 2) × 180°. A frame at Sweet and Mild. The key draws the diagonals.",
      ex:() => `a hexagon: 3 diagonals, 4 triangles, 720°`, head:() => "Cut it into triangles.", cols:two, make:mk(wCutP), card },
    { k:"B", col:"#1d4ed8", bg:"#eef2ff", n:1, title:"The angle sum (a table)",
      desc:"A table of polygons: sides, triangles from one corner, angle sum, and the rule for n sides. From Medium some rows give the angle sum: work backwards to the polygon.",
      ex:() => `octagon: 8 sides, 6 triangles, 1080°`, head:() => "The angle sum.", cols:() => 1, span:() => 9, make:mk(wTable), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:2, title:"A missing angle",
      desc:"A polygon with every angle given but one: find x. Pentagons at Sweet to octagons at Medium; at Spicy two angles in terms of x (x and x + 25°).",
      ex:() => `540° − (100° + 115° + 95° + 120°) = 110°`, head:() => "Find x.", cols:two, make:mk(wMissP), card },
    { k:"D", col:"#0d9488", bg:"#f0fdfa", n:1, title:"Measure the exterior angles",
      desc:"A polygon with every side extended, drawn to scale: measure each exterior angle with a protractor, add them, and notice the total (360°). Print at 100%.",
      ex:() => `a + b + c + d + e = 360°`, head:() => "Measure the exterior angles.", cols:() => 1, span:() => 9, make:mk(wMeasure), card },
    { k:"E", col:"#047857", bg:"#ecfdf5", n:2, title:"Missing exterior angles",
      desc:"The exterior angles add to 360°: a missing one, and the interior angle at the same corner (interior + exterior = 180°). At Spicy two in terms of x.",
      ex:() => `a = 360° − (80° + 95° + 70° + 60°) = 55°`, head:() => "Exterior angles.", cols:two, make:mk(wExt), card },
    { k:"F", col:"#a16207", bg:"#fefce8", n:2, title:"Regular polygons",
      desc:"Each exterior angle (360° ÷ n) and each interior angle (180° − the exterior angle) of a regular polygon: a table to complete, and single questions. From Medium some rows work backwards.",
      ex:() => `a regular octagon: 45° and 135°`, head:() => "Regular polygons.", cols:two, make:mk(wReg), card },
    { k:"G", col:"#b45309", bg:"#fffbeb", n:2, title:"How many sides? Can it?",
      desc:"A regular polygon's number of sides from an exterior or interior angle; can a regular polygon have angles of 130°?; interior = k × exterior (Spicy); back from the angle sum.",
      ex:() => `interior 150°: exterior 30°, 360 ÷ 30 = 12 sides`, head:() => "How many sides?", cols:two, make:mk(wSidesP), card },
    { k:"H", col:"#db2777", bg:"#fdf2f8", n:2, title:"Reason it out",
      desc:"Find the unknown angles one step at a time and give a reason for every step: a polygon with a side extended, exterior angles, a regular polygon, two regular polygons sharing a side, an isosceles triangle, parallel lines. A bank of reasons at Sweet and Mild; written from Medium.",
      ex:() => `x = 540° − 430° = 110° (angle sum of a pentagon)`, head:() => "Reason it out.", cols:two, make:mk(wChainP), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"n × 180° for the angle sum, the exterior angles said to add to the angle sum, 360° ÷ n called the interior angle, 360° ÷ the interior angle, a part of a side. Circle what went wrong, then fix it.",
      ex:() => `6 × 180°? It cuts into 4 triangles: 720°`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisP), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick ones: angle sums, a regular polygon's exterior angle, and the number of sides from it.",
      ex:() => `a heptagon: 900°`, head:() => "Quick angles.", cols:() => 1, make:mk(wFluP), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a pentagon has angles of 100°, 115°, 95°, 120° and x. Find x.</span></div>`
      + `<div class="exLine"><span class="k">TRIANGLES</span>${W("From one corner the pentagon cuts into")} <span class="nw">5 − 2 = 3</span>${W(" triangles.")}</div>`
      + `<div class="exLine"><span class="k">ANGLE SUM</span><span class="nw">(5 − 2) × 180° = 540°</span>${W(" (angle sum of a pentagon).")}</div>`
      + `<div class="exLine"><span class="k">THE REST</span><span class="nw">100° + 115° + 95° + 120° = 430°</span></div>`
      + `<div class="exLine"><span class="k">ANSWER</span><span class="nw"><i class="mv">x</i> = 540° − 430° = 110°</span>${W(". Check: the five angles add to 540°.")}</div></div></div>`;
  }
  startPage({ title:"Angles in Polygons", paper:"Angles in Polygons", code:"Stage 5 · MA5-GEO-P-01",
    types:TYPES, levels:LV_(["quadrilaterals to octagons, frames, a reason bank", "exterior angles, regular polygons, a reason bank", "backwards to the sides, can it?, reasons written", "x in two angles, longer chains, mistakes"]), example,
    yourTurn:n => [
      `Draw a polygon with 7 sides. Cut it into triangles from one corner and from a point inside. Do both give the same angle sum?`,
      `Can a regular polygon have exterior angles of 25°? Of 24°? Explain.`,
      `Make up a "find x" question with a hexagon, and solve it with a reason.`,
      `Why do the exterior angles of a convex polygon always add to 360°?`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wCutP, wTable, wMissP, wMeasure, wExt, wReg, wSidesP, wChainP, wMisP, wFluP } });
