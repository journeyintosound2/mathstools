  /* =====================================================================
     TRIGONOMETRY IN 3D — the paper's sections (tools/trig-c-quiz/ws/td.js).
     The order is the Inside the Box tool's: find the right triangle (A),
     the first length squared kept exact (B), two steps with Pythagoras in
     a box or a tent (C) and in a pyramid (D), angles in 3D (E), towers
     with angles of elevation and bearings (F), spot the mistake (G) and
     fluency (H, off). The solids, the towers and the answers come from
     the tool's own engine; the paper adds the pictures in mm, the frames
     that fade by level, and the key with the triangle shaded.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const MV = s => `<span class="lt">${s}</span>`;
  const solMM = (o, mm, maxH) => mmPic(PC.solid(o), mm || PIC(), maxH || 46);
  const twMM = (o, mm) => mmPic(PC.tower(o), mm || PIC() + 10, 48);
  const UNITW = u => u ? `<span class="wd tl">${u}</span>` : "";
  const ROW = (lab, body) => `<div class="ptAns ind">${lab ? `<span class="wt">${lab}</span> ` : ""}<span class="nw">${body}</span></div>`;
  /* a solid, a story told once a paper if it can be */
  function genFresh(used, kind, o){
    let spare = null;
    for(let t = 0; t < 24; t++){
      const g = genT(Object.assign({ kind, dp:1 }, o || {})); if(!g) continue;
      const c = "c:" + g.R.c.id;
      if(used.has(c)){ if(!spare) spare = g; continue; }
      used.add(c); return g;
    }
    return spare || genT(Object.assign({ kind, dp:1 }, o || {}));
  }
  const PRE3 = { boxD:"AG", pyrH:"VO", pyrE:"VB", tentD:"AF" };
  /* the angle, to the nearest degree or minute */
  const angKey = (v, ar) => ar === "min" ? angS(nearestMin(v)) : `${Math.round(v)}°`;
  const thetaIn = (L, ar) => ar === "min" ? ROW("", `${MV("θ")} ≈ ${Bx("s")}<span class="dU">°</span>${Bx("s")}<span class="dU">′</span>`) : ROW("", `${MV("θ")} ≈ ${Bx("w")}<span class="dU">°</span>`);
  const thetaLine = ar => ar === "min" ? PLINE("θ ≈", "° and ′ (nearest minute)") : PLINE("θ ≈", "°");
  /* the words that point at the line or the angle on the picture */
  const FINDW = {
    boxD:"The pink line AG runs through the box from corner A to corner G.",
    boxA:"θ is the angle between the line AG and the floor ABCD.",
    pyrE:"The pink line is the sloping edge VB.",
    pyrH:"V is straight above O, the centre of the base: VO is the height.",
    pyrA:"θ is the angle between the sloping edge VA and the base.",
    pyrF:"θ is the angle between the face VBC and the base. M is the middle of BC.",
    tentD:"The pink line AF runs across the sloping roof.",
    tentA:"θ is the angle between the roof and the floor. M is the middle of AB."
  };
  const FIRSTW = { box:"The pink line AC is the diagonal of the floor.", pyr:"The pink line AC is the diagonal of the base.", tent:"The pink line AC is the sloping edge at the front. M is the middle of AB." };

  /* ---------- A: find the right triangle ---------- */
  const FIND_KINDS = { sweet:["boxD", "first:box", "tentD", "boxA"], mild:["pyrE", "first:tent", "boxA", "pyrA", "tentA"], medium:["pyrH", "pyrF", "tentD", "pyrA", "boxA"], spicy:["pyrF", "pyrH", "tentA", "pyrA"] };
  function wFind(level, i, o, used){
    const Lv0 = LVI[level], pickK = at(i, shuffle(FIND_KINDS[level])), first = pickK.startsWith("first:");
    const kind = first ? { box:"boxD", tent:"tentD", pyr:"pyrE" }[pickK.slice(6)] : pickK;
    const g = genFresh(used, kind), R = g.R;
    const spec = first ? PICKS.first[R.solK] : PICKS[kind];
    const lab = PC.solidLabels(R, { first, noLengths:true });
    const base = { R, view:"fr", lines:lab.lines, arc:lab.arc };
    const tri = spec.tri.join(""), raW = spec.ra;
    const msg = judgePick(R, spec, spec.tri).msg.replace(/^Yes\.\s*/, "");
    const ask = `${cap(R.c.nm)}. ${first ? FIRSTW[R.solK] : FINDW[kind]} Shade the right triangle that ${spec.what}, and mark its right angle.`;
    const ans = L => (Lv0 === 0 ? ROW("Its right angle is at", Bx("s")) : ROW("Triangle", `${Bx("w")} <span class="wt">right angle at</span> ${Bx("s")}`))
      + (Lv0 >= 1 ? PLINE("Why is that angle 90°?") : "") + (Lv0 >= 3 ? wls(1) : "");
    return { it:{ q:"find" + R.c.id + pickK, ctx:R.c.id }, cc:"", side:true, ask, fig:solMM(base, PIC(), 44), figKey:solMM(Object.assign({ tri:{ pts:spec.tri, ra:raW } }, base), PIC(), 44),
      ans, key:`Triangle <b>${tri}</b>, right angle at <b>${raW}</b>`, why:msg };
  }

  /* ---------- B: the first length squared, kept exact ---------- */
  const FIRST_KINDS = { sweet:["boxD", "tentD"], mild:["pyrE", "tentD", "boxD"], medium:["pyrE", "tentD", "boxD"], spicy:["pyrE", "tentD", "boxD"] };
  function wFirst(level, i, o, used){
    const Lv0 = LVI[level], kind = at(i, shuffle(FIRST_KINDS[level]));
    const g = genFresh(used, kind), R = g.R, d = R.d, sol = R.solK;
    const v = sol === "pyr" ? 2 * d.s * d.s : R.AC2, u = R.u ? R.u + "²" : "";
    const lab = PC.solidLabels(R, { first:true, noLengths:Lv0 === 3 }), spec = PICKS.first[sol];
    const base = { R, view:"fr", lab:lab.lab, lines:lab.lines };
    const s = Bx("s"), w = Bx("w");
    const frame = L => {
      if(L === 0) return (sol === "tent" ? ROW("Half the width:", `AM = ${s} ÷ 2 = ${s} <span class="wd tl">${R.u}</span>`) : "")
        + ROW(sol === "tent" ? "Triangle AMC:" : "Triangle ABC:", `AC² = ${s}² + ${s}² = ${w} ${UNITW(u)}`);
      if(L === 1) return PLINE("AC² =", u);
      return wls(L === 2 ? 1 : 2) + PLINE("AC² =", u);
    };
    const tail = Lv0 === 3 ? " Write the lengths on the picture first." : "";
    const why = sol === "tent" ? `Triangle AMC at the front has its right angle at M (MC stands straight up), and AM is half the width: AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(v)}. Leave it as ${ex(v)}: the next triangle needs AC², so nothing is rounded.`
      : `Triangle ABC on the ${sol === "box" ? "floor" : "base"} has its right angle at B: AC² = ${sq(sol === "box" ? d.l : d.s)} + ${sq(sol === "box" ? d.w : d.s)} = ${ex(v)}. Leave it as ${ex(v)}: the next triangle needs AC², so nothing is rounded.`;
    return { it:{ q:"first" + R.c.id + kind, ctx:R.c.id }, cc:"", side:true, ask:solidWords(R, kind, { first:true }) + tail,
      fig:solMM(base, PIC(), 44), figKey:solMM(Object.assign({ tri:{ pts:spec.tri, ra:spec.ra } }, base, { lab:PC.solidLabels(R, { first:true }).lab }), PIC(), 44),
      ans:frame, key:`AC² = <b>${ex(v)}</b>${u ? " " + u : ""}`, why };
  }

  /* ---------- C and D: two steps with Pythagoras ---------- */
  function twoSteps(R, kind, dp, L){
    const s = Bx("s"), w = Bx("w"), u = UNITW(R.u), P = PRE3[kind];
    const LAB = t2 => `<div class="ptAns ind"><span class="wt wr">${t2}</span></div>`;
    /* each triangle: what it is (in words), then one row of boxes */
    const T = {
      boxD:[["Floor, triangle ABC (right angle at B): AC² = AB² + BC²", [`AC² = ${s}² + ${s}² = ${w}`]], ["Up, triangle ACG (right angle at C): AG² = AC² + CG²", [`AG² = ${w} + ${s}² = ${w}`]]],
      tentD:[["Front, triangle AMC (right angle at M): AM is half the width", [`AM = ${s} ÷ 2 = ${s}`, `AC² = ${s}² + ${s}² = ${w}`]], ["Roof, triangle ACF (right angle at C): AF² = AC² + CF²", [`AF² = ${w} + ${s}² = ${w}`]]],
      pyrE:[["Up a face, triangle VOM (right angle at O): VM² = VO² + OM²", [`VM² = ${s}² + ${s}² = ${w}`]], ["Along the face, triangle VMB (right angle at M): VB² = VM² + MB²", [`VB² = ${w} + ${s}² = ${w}`]]],
      pyrH:[["", [`OB² = ${s}² + ${s}² = ${w}`]], ["Inside, triangle VOB (right angle at O): VO² = VB² − OB²", [`VO² = ${s}² − ${w} = ${w}`]]]
    }[kind];
    if(kind === "pyrH") T[0][0] = "On the base: OB is half the diagonal, so OB² = (half the side)² + (half the side)²";
    const names = { boxD:["AC² =", "AG² ="], tentD:["AC² =", "AF² ="], pyrE:["VM² =", "VB² ="], pyrH:["OB² =", "VO² ="] }[kind];
    if(L === 0) return T.map(([a, rows]) => LAB(a) + rows.map(r => ROW("", r)).join("")).join("") + ROW("", `${P} = ${SQ(w)} ≈ ${w} ${u}`);
    if(L === 1) return LAB(T[0][0].split(":")[0] + ":") + PLINE(names[0]) + LAB(T[1][0].split(":")[0] + ":") + PLINE(names[1]) + PLINE(`${P} ≈`, R.u);
    return wls(L === 2 ? 3 : 4) + PLINE(`${P} ≈`, R.u);
  }
  function twoCard(level, i, used, kinds){
    const Lv0 = LVI[level], kind = at(i, kinds), dp = Lv0 <= 1 ? (Lv0 === 1 && i % 2 ? 2 : 1) : 2;
    const g = genFresh(used, kind, { dp, nice:kind === "boxD" && Lv0 === 0 }), R = g.R;
    const v = KVAL[kind](R), lab = PC.solidLabels(R, { noLengths:Lv0 === 3 }), spec = PICKS[kind];
    const base = { R, view:"fr", lab:lab.lab, lines:lab.lines };
    const tail = Lv0 === 3 ? " Write the lengths on the picture first." : "";
    return { it:{ q:"two" + R.c.id + kind, ctx:R.c.id }, cc:"", side:true, ask:`${solidWords(R, kind)} Give your answer ${dpWords(dp)}.${tail}`,
      fig:solMM(base, PIC(), 46), figKey:solMM(Object.assign({}, base, { lab:PC.solidLabels(R).lab, tri:{ pts:spec.tri, ra:spec.ra } }), PIC(), 46),
      ans:L => twoSteps(R, kind, dp, L), key:`${PRE3[kind]} ≈ <b>${fx(v, dp)} ${R.u}</b>`, why:tdWhy(R, kind, dp, "deg") };
  }
  const wTwoBT = (level, i, o, used) => twoCard(level, i, used, LVI[level] === 0 ? ["boxD", "tentD"] : ["tentD", "boxD"]);
  const wPyr = (level, i, o, used) => twoCard(level, i, used, LVI[level] === 0 ? ["pyrE"] : ["pyrE", "pyrH"]);

  /* ---------- E: angles in 3D ---------- */
  const ANG_KINDS = { sweet:["boxA", "tentA"], mild:["pyrA", "boxA", "pyrF", "tentA"], medium:["pyrF", "boxA", "pyrA", "tentA"], spicy:["pyrA", "pyrF", "boxA", "tentA"] };
  function angFrame(R, kind, ar, L){
    const s = Bx("s"), w = Bx("w");
    const T = {
      boxA:[["Floor, triangle ABC:", `AC² = ${s}² + ${s}² = ${w}`], ["Triangle ACG (right angle at C):", `tan ${MV("θ")} = ${s} ÷ ${SQ(w)}`]],
      pyrA:[["On the base (OA is half the diagonal):", `OA² = ${s}² + ${s}² = ${w}`], ["Triangle VOA (right angle at O):", `tan ${MV("θ")} = ${s} ÷ ${SQ(w)}`]],
      pyrF:[["On the base:", `OM = ${s} ÷ 2 = ${s}`], ["Triangle VOM (right angle at O):", `tan ${MV("θ")} = ${s} ÷ ${s}`]],
      tentA:[["On the floor:", `AM = ${s} ÷ 2 = ${s}`], ["Triangle AMC (right angle at M):", `tan ${MV("θ")} = ${s} ÷ ${s}`]]
    }[kind];
    if(L === 0) return T.map(([a, b]) => ROW(a, b)).join("") + thetaIn(L, ar);
    if(L === 1) return ROW(T[0][0], "") + PLINE(T[0][1].split(" =")[0] + " =") + PLINE("tan θ =") + thetaIn(L, ar);
    return wls(L === 2 ? 2 : 3) + thetaLine(ar);
  }
  function wAng(level, i, o, used){
    const Lv0 = LVI[level], kind = at(i, ANG_KINDS[level]), ar = Lv0 >= 3 ? "min" : Lv0 === 2 && i % 2 ? "min" : "deg";
    const g = genFresh(used, kind, { ar }), R = g.R, v = KVAL[kind](R);
    const lab = PC.solidLabels(R, { noLengths:Lv0 === 3 }), spec = PICKS[kind];
    const base = { R, view:"fr", lab:lab.lab, lines:lab.lines, arc:lab.arc };
    const tail = Lv0 === 3 ? " Write the lengths on the picture first." : "";
    return { it:{ q:"ang" + R.c.id + kind, ctx:R.c.id }, cc:"", side:true, ask:`${solidWords(R, kind)} Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.${tail}`,
      fig:solMM(base, PIC(), 46), figKey:solMM(Object.assign({}, base, { lab:PC.solidLabels(R).lab, tri:{ pts:spec.tri, ra:spec.ra } }), PIC(), 46),
      ans:L => angFrame(R, kind, ar, L), key:`θ ≈ <b>${angKey(v, ar)}</b>`, why:tdWhy(R, kind, 1, ar) };
  }

  /* ---------- F: towers on flat ground ---------- */
  const TOWER_ASK = { sweet:["h"], mild:["ab", "h", "beta"], medium:["beta", "ab", "bear"], spicy:["bear", "bearW", "ab", "beta"] };
  function towerFrame(R, ask, dp, ar, L){
    const d = R.d, s = Bx("s"), w = Bx("w"), m = UNITW("m"), P1 = R.P1[0], P2 = R.P2[0];
    const hRow = ROW("Height, triangle AFT:", `${MV("h")} = ${s} × tan ${s}° ≈ ${w} ${m}`);
    const ang = (nm, sym) => ar === "min" ? ROW("", `${sym} ≈ ${s}<span class="dU">°</span>${s}<span class="dU">′</span>`) : ROW("", `${sym} ≈ ${w}<span class="dU">°</span>`);
    let rows;
    if(ask === "h") rows = [ROW("Triangle AFT (right angle at the foot):", `tan ${s}° = ${MV("h")} ÷ ${s}`), ROW("", `${MV("h")} = ${s} × tan ${s}° ≈ ${w} ${m}`)];
    else if(ask === "ab") rows = [hRow, ROW(`${P2} to the foot:`, `BF = ${MV("h")} ÷ tan ${s}° ≈ ${w} ${m}`), ROW("On the ground (right angle at F):", `AB = ${SQ(`${s}² + ${s}²`)} ≈ ${w} ${m}`)];
    else if(ask === "beta") rows = [hRow, ROW("On the ground (right angle at A):", `BF = ${SQ(`${s}² + ${s}²`)} ≈ ${w} ${m}`), ROW("Triangle BFT:", `tan ${MV("β")} = ${MV("h")} ÷ BF`), ang("", MV("β"))];
    else if(ask === "bear") rows = [hRow, ROW(`${P2} to the foot:`, `BF = ${MV("h")} ÷ tan ${s}° ≈ ${w} ${m}`), ROW("From A, the angle off north:", `tan ${MV("φ")} = ${s} ÷ ${s}, ${MV("φ")} ≈ ${w}°`), ROW("Bearing:", `<span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span>`)];
    else rows = [ROW("From B, the angle off north:", `tan ${MV("φ")} = ${s} ÷ ${s}, ${MV("φ")} ≈ ${w}°`), ROW("Bearing:", `<span class="b3">${Bx("d")}${Bx("d")}${Bx("d")}</span><span class="dU">°</span>`)];
    if(L === 0) return rows.join("");
    if(L === 1) return wls(ask === "h" ? 1 : 2) + (ask === "bear" || ask === "bearW" ? PLINE("Bearing:", "°") : ask === "beta" ? PLINE("β ≈", "°") : PLINE(ask === "h" ? "h ≈" : "AB ≈", "m"));
    return wls(L === 2 ? 3 : 4) + (ask === "bear" || ask === "bearW" ? PLINE("Bearing:", "°") : ask === "beta" ? PLINE("Angle ≈", "°") : PLINE("Answer:", "m"));
  }
  function wTower(level, i, o, used){
    const Lv0 = LVI[level], ask = at(i, TOWER_ASK[level]), dp = Lv0 >= 2 ? 2 : 1, ar = Lv0 >= 3 && ask === "beta" ? "min" : "deg";
    const it = freshIt(used, () => tdTower("medium", { ask, dp, ar }));
    const R = it.R, showPic = Lv0 <= 1;
    const key = ask === "bear" || ask === "bearW" ? `<b>${tb(Math.round(ask === "bear" ? R.bear : R.bear))}</b>` : ask === "beta" ? `angle ≈ <b>${angKey(R.beta, ar)}</b>`
      : ask === "h" ? `height ≈ <b>${fx(R.h, dp)} m</b>` : `distance ≈ <b>${fx(R.AB, dp)} m</b>`;
    const keyFig = twMM({ R, ask, plan:true, key:ask === "h" ? `${fx(R.h, dp)} m` : ask === "ab" || ask === "bear" ? `${fx(R.AB, dp)} m` : ask === "beta" ? angKey(R.beta, ar) : "" });
    return { it, cc:"wsTwo", side:true, ask:paperText(it.q) + (showPic ? "" : " Sketch it first: the tower, the ground, north and the right angles."),
      fig:showPic ? twMM({ R, ask, plan:Lv0 === 0 }) : SKETCH(46), figKey:keyFig,
      ans:L => towerFrame(R, ask, dp, ar, L), key, why:it.steps[0].why() };
  }

  /* ---------- G: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => tdMis(level === "sweet" || level === "mild" ? "medium" : level));
    return fromItem(it, { side:true, fig:mmPic(it.pic, PIC() - 6, 40), ans:L => mcHTML(it.steps[0]) + `<div class="circ ind">Circle the letter.</div>` + PLINE("Put it right:") + (L >= 2 ? wls(1) : "") });
  }

  /* ---------- H: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const k = parts.length % 3;
      let p;
      if(k === 0){ const a = rnd(3, 15), b = rnd(3, 15); p = { q:`${a}² + ${b}² =`, a:String(a * a + b * b) }; }
      else if(k === 1){ const a = rnd(4, 20), b = rnd(3, 15), c = rnd(3, 12); p = { q:`${SQ(`${a}² + ${b}² + ${c}²`)} ≈`, a:fx(Math.sqrt(a * a + b * b + c * c), 1) }; }
      else { const h = rnd(4, 30), n = rnd(20, 600); p = { q:`tan⁻¹(${h} ÷ ${SQ(String(n))}) ≈`, a:`${Math.round(atanD(h / Math.sqrt(n)))}°` }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick calculations: squares exactly, lengths to 1 decimal place, angles to the nearest degree.",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#16a34a", bg:"#f0fdf4", n:2, title:"Find the right triangle",
      desc:"A box, a square pyramid or a tent with a line or an angle marked: shade the right triangle that has it, and mark the right angle. A line standing straight up meets every line on the floor through its foot at 90°. From Mild, name the triangle and say why the angle is 90°.",
      ex:() => `triangle ACG, right angle at C`, head:() => "Find the right triangle.", cols:two, make:mk(wFind), card },
    { k:"B", col:"#0e7490", bg:"#ecfeff", n:2, title:"The first length, kept exact",
      desc:"The first right triangle (on the floor, the base or the front of a tent) gives AC². Leave it exact: the next triangle needs AC², so nothing is rounded. Sweet has the frame AC² = □² + □²; a tent halves its width first.",
      ex:() => `AC² = 30² + 20² = 1300`, head:() => "Find AC². Keep it exact.", cols:full, make:mk(wFirst), card },
    { k:"C", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Two steps: a box or a tent",
      desc:"Corner to corner through a box (AG), or across a tent's roof (AF): the first triangle lies on the floor or stands at the front, the second stands up on its hypotenuse. A frame for each triangle at Sweet, the two equations at Mild, lines from Medium; at Spicy the lengths go on the picture first.",
      ex:() => `AG² = AC² + CG² = 1300 + 12² = 1444, AG = 38 cm`, head:() => "Two right triangles.", cols:full, make:mk(wTwoBT), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Two steps: a pyramid",
      desc:"A square pyramid's sloping edge (up the middle of a face, then along it) and its height (half the diagonal of the base, then down the inside). Sweet: the sloping edge only.",
      ex:() => `VM² = h² + OM², then VB² = VM² + MB²`, head:() => "Two right triangles in a pyramid.", cols:full, make:mk(wPyr), card },
    { k:"E", col:"#b45309", bg:"#fffbeb", n:2, title:"Angles in 3D",
      desc:"The angle a line or a face makes with the floor: θ is in the triangle with the line on the floor under it (AC for a box, OA for an edge of a pyramid, OM for a face). The nearest degree at Sweet and Mild, the nearest minute from Medium.",
      ex:() => `tan θ = 12 ÷ √1300, θ ≈ 18°`, head:() => "Find the angle.", cols:full, make:mk(wAng), card },
    { k:"F", col:"#be185d", bg:"#fdf2f8", n:1, title:"Towers and bearings",
      desc:"A tower on flat ground seen from two places. The tower stands straight up, so each line of sight is the hypotenuse of a right triangle; south and east meet at a right angle at the foot. Height (Sweet), the distance between two people, the angle after a walk, then bearings (Spicy). Drawn at Sweet and Mild; words and a box to sketch in from Medium.",
      ex:() => `h = 120 × tan 30°, then BF = h ÷ tan 40°`, head:() => "A tower on flat ground.", cols:full, make:mk(wTower), card },
    { k:"G", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: stopped after the first triangle, added the lengths not their squares, used half the side not half the diagonal, measured θ from the vertical, used a face's slant height for an edge. Circle what went wrong, then put it right.",
      ex:() => `AG = 30 + 20 + 12 (lengths don't add)`, head:() => "Spot the mistake, then put it right.", cols:two, make:mk(wMis), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick calculations: two squares added exactly, three squares added and rooted, and tan⁻¹ of a length over a root.",
      ex:() => `√(4² + 5² + 6²) ≈ 8.8`, head:() => "Quick calculations.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    const ci = IB.CTXBOX.findIndex(c => c.id === "shoe"), q = { tab:2, kind:"boxD", c:ci < 0 ? 0 : ci, d:{ l:30, w:20, h:12 } }, R = IB.derive(q);
    const lab = PC.solidLabels(R);
    const fig = mmPic(PC.solid({ R, view:"fr", lab:lab.lab, lines:lab.lines.concat([{ a:"A", b:"C", c:PC.COL.flr, w:2.4, dash:"6 4" }]), tri:{ pts:["A", "C", "G"], ra:"C" } }), 50, 34);
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a shoebox 30 cm long, 20 cm wide and 12 cm tall: how long is AG?</span></div>`
      + `<div class="exLine"><span class="k">FIND</span>${W("AG is the hypotenuse of triangle ACG. CG stands straight up, so the right angle is at C, and AC lies on the floor.")}</div>`
      + `<div class="exLine"><span class="k">FLOOR</span>${W("Triangle ABC, right angle at B:")} <span class="nw">AC² = 30² + 20² = 1300</span> ${W("(keep it exact)")}</div>`
      + `<div class="exLine"><span class="k">UP</span>${W("Triangle ACG, right angle at C:")} <span class="nw">AG² = AC² + CG² = 1300 + 12² = 1444</span>${W(", so")} <span class="nw">AG = ${SQ("1444")} = 38 cm</span></div>`
      + `<div class="exLine"><span class="k">ANGLE</span>${W("The angle AG makes with the floor is at A:")} <span class="nw">tan θ = 12 ÷ ${SQ("1300")}, θ ≈ 18°</span></div></div>${fig}</div>`;
  }
  startPage({ title:"Trigonometry in 3D", paper:"Trigonometry in 3D", code:"Stage 5 Path · MA5-TRG-P-01",
    types:TYPES, levels:LV_(["boxes and tents, the triangle to shade first", "pyramids, the triangle to name, 1 or 2 d.p.", "minutes, towers, lines for the working", "bearings, the lengths on the picture, mistakes"]), example,
    yourTurn:n => [
      `Find a box in the room. Measure it, then work out the length from one bottom corner to the opposite top corner. Check it with a string.`,
      `Draw a square pyramid. Shade two different right triangles inside it and say where each right angle is.`,
      `Why is the angle between AG and the floor in triangle ACG, not triangle ABG? Explain with a drawing.`,
      `Make up a tower question for a partner: two people, two angles of elevation, and the distance between them as the answer.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wFind, wFirst, wTwoBT, wPyr, wAng, wTower, wMis, wFlu } });
