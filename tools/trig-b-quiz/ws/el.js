  /* =====================================================================
     ANGLES OF ELEVATION AND DEPRESSION — the paper's sections
     (tools/trig-b-quiz/ws/el.js). The order is the Look Up, Look Down
     tool's tabs: up or down, from the horizontal (A–B), sketch it (C),
     find the triangle and solve it (D–F), two sightings that share a side
     (G), spot the mistake (H) and fluency (I, off). Sightings come from
     the quiz's makers and the tool's engine; the paper adds the scenes in
     mm, the frames that fade by level, and boxes to sketch in.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const MV = s => `<span class="lt">${s}</span>`;
  const sightMM = (R, o) => mmPic(sightOf(R, Object.assign({ fs:19 }, o || {})), PIC() - 4, 34);
  /* the same sighting, words only for Medium and Spicy: sketch it first */
  const sketchAsk = Lv => Lv >= 2 ? " Sketch the picture first: the horizontal, the line of sight, the angle and the right triangle." : "";
  /* ---------- A: which angle? ---------- */
  function wName(level, i, o, used){
    const it = freshIt(used, () => edName(level === "sweet" ? "sweet" : "mild"));
    const s = it.steps[0], right = s.opts.find(x => x.ok).h;
    const Lv0 = LVI[level];
    return { it, cc:"", side:true, ask:paperText(it.q), fig:mmPic(it.pic, PIC() - 2, 38),
      ans:L => PLINE("Angle:") + (Lv0 >= 1 ? PLINE("Why:") : ""),
      key:`Angle <b>${right}</b>`, why:s.why() };
  }
  /* ---------- B: the angle of depression equals the angle of elevation ---------- */
  function wEqual(level, i, o, used){
    const it = freshIt(used, () => edEqual(level));
    const s = it.steps[0], Lv0 = LVI[level];
    if(s.t === "mc") return fromItem(it, { side:false, why:false });
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, PIC() - 4, 34) : "", ans:L => answerOf(it, Math.min(L, 1)) + PLINE("Reason:") + (Lv0 >= 2 ? wls(1) : "") });
  }
  /* ---------- C: sketch it from the words ---------- */
  function wSketch(level, i, o, used){
    const Lv0 = LVI[level];
    if(Lv0 <= 1){
      const it = freshIt(used, () => edSketch(level));
      return fromItem(it, { cc:"wsPics", why:false, ask:paperText(it.q) + " Circle the letter." , ans:() => mcHTML(it.steps[0], true) });
    }
    let g = null, k = 0;
    do { g = gen2({ find:"side", eye:"mix", dp:2 }); } while(g && used.has("c:" + g.R.c.id) && ++k < 20);
    const R = g.R; used.add("c:" + R.c.id);
    const fn = R.fn, top = R.mode === "mul";
    return { it:{ q:"sk" + R.c.id, ctx:R.c.id }, cc:"", side:false,
      ask:`Sketch this sighting. Mark the horizontal, the line of sight, the angle of ${lookW(R)}, the lengths you know and <i>x</i>.${Lv0 >= 3 ? " Then write the equation that finds x (don't solve it)." : ""} <span class="qCtx">“${R.c.text(R)}”</span>`,
      fig:"", body:SKETCH(40), bodyKey:sightMM(R), ans:() => Lv0 >= 3 ? PLINE("Equation:") : "",
      key:Lv0 >= 3 ? `${fn} ${R.as} = ${top ? `x ÷ ${vs(R.kvT)}` : `${vs(R.kvT)} ÷ x`}` : "The sketch above.",
      why:`The angle of ${lookW(R)} is measured from the horizontal${R.e ? `, which is at the ${R.hand ? "hand" : "eyes"}` : ""}. From that angle, ${sw(R, R.kr)} is the ${NAME[R.kr]} and ${sw(R, R.wr)} (x) is the ${NAME[R.wr]}: ${fn}.` };
  }
  /* ---------- D and E: find a height or a distance ---------- */
  function sideFrame(R, dp, Lv){
    const A = R.as, u = R.u ? R.u : "", top = R.mode === "mul", f = Bx("s"), eyeW = R.hand ? "hand" : "eye";
    const sub = R.subE ? `<div class="ptAns ind"><span class="wt">Above ${eyeW} level:</span> <span class="nw">${f} − ${f} = ${Bx("w")} <span class="wd tl">${u}</span></span></div>` : "";
    const name = `<div class="ptAns ind"><span class="wt">Name the sides:</span> <span class="tg">${R.subE ? "the height" : `${vs(R.kvT)} ${u}`}</span> ${Bx("w")} <span class="tg">${MV("x")}</span> ${Bx("w")}</div>`;
    const eq = `<div class="ptAns ind">${Lv === 0 ? `<span class="wt">So:</span> ` : ""}${f} ${A} = ${top ? `${MV("x")} ÷ ${f}` : `${f} ÷ ${MV("x")}`}</div>`;
    const sol = `<div class="ptAns ind"><span class="nw">${MV("x")} = ${f} ${top ? "×" : "÷"} ${f} ≈ ${Bx("w")} <span class="wd tl">${u}</span></span></div>`;
    const add = R.addE ? `<div class="ptAns ind"><span class="wt">Add the ${eyeW} height:</span> <span class="nw">${MV("x")} + ${f} ≈ ${Bx("w")} <span class="wd tl">${u}</span></span></div>` : "";
    if(Lv === 0) return sub + name + eq + sol + add;
    if(Lv === 1) return sub + eq + sol + add;
    return wls(Lv === 2 ? 2 : 3) + PLINE("Answer:", u);
  }
  function sideCard(level, i, o, used, eye){
    const Lv0 = LVI[level];
    const dp = Lv0 === 0 ? 1 : Lv0 === 1 ? (i % 2 ? 2 : 1) : 2;
    const look = Lv0 === 0 ? (eye === "yes" ? "up" : "up") : "mix";
    const ang = Lv0 >= 3 ? (i % 2 ? "min" : "deg") : "deg";
    const it = freshIt(used, () => edSide(level, { look, eye, dp, ang, pic:false }));
    const R = it.R, showPic = Lv0 <= 1;
    const words = R.c.text(R);
    return { it, cc:"", side:showPic, ask:`${words} Give your answer ${dpWords(dp)}.${showPic ? "" : sketchAsk(Lv0)}`,
      fig:showPic ? sightMM(R) : "", body:showPic ? "" : SKETCH(30), bodyKey:showPic ? null : sightMM(R),
      ans:L => sideFrame(R, dp, L), key:`${R.addE || R.c.own ? "" : ""}≈ <b>${fx(R.ans, dp)} ${R.u}</b>`, why:edSideWhy(R, dp) };
  }
  const wSide = (level, i, o, used) => sideCard(level, i, o, used, "no");
  const wEye = (level, i, o, used) => sideCard(level, i, o, used, "yes");
  /* ---------- F: find the angle ---------- */
  function wAng(level, i, o, used){
    const Lv0 = LVI[level], ar = Lv0 >= 2 ? "min" : "deg";
    const it = freshIt(used, () => edAng(level, { look:Lv0 === 0 ? "up" : "mix", eye:Lv0 === 0 ? "no" : Lv0 === 3 ? "yes" : "mix", ar, pic:false }));
    const R = it.R, showPic = Lv0 <= 1, f = Bx("s"), u = R.u || "", eyeW = R.hand ? "hand" : "eye";
    const last = ar === "min" ? `<div class="ptAns ind">${MV("θ")} ≈ ${f}° ${f}′</div>` : `<div class="ptAns ind">${MV("θ")} ≈ ${Bx("w")}°</div>`;
    const sub = R.subE ? `<div class="ptAns ind"><span class="wt">Above ${eyeW} level:</span> ${f} − ${f} = ${Bx("w")} <span class="wd tl">${u}</span></div>` : "";
    const nm = R.subE ? "" : `<div class="ptAns ind"><span class="wt">Name the sides:</span> ${[R.top, R.bot].map(r => `<span class="tg">${vs(R.byR[r].v)} ${u}</span> ${Bx("w")}`).join(" ")}</div>`;
    const ans = L => {
      if(L === 0) return sub + nm + `<div class="ptAns ind"><span class="wt">So:</span> ${f} ${MV("θ")} = ${f} ÷ ${f}</div><div class="ptAns ind">${MV("θ")} = <span class="nw">${f}<sup>−1</sup></span><span class="nw">(${f} ÷ ${f})</span></div>` + last;
      if(L === 1) return sub + `<div class="ptAns ind">${f} ${MV("θ")} = ${f} ÷ ${f}</div>` + last;
      return wls(L === 2 ? 2 : 3) + last;
    };
    const rA = roundAng(R.ans, ar);
    return { it, cc:"", side:showPic, ask:`${R.c.text(R)} Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.${showPic ? "" : sketchAsk(Lv0)}`,
      fig:showPic ? sightMM(R) : "", body:showPic ? "" : SKETCH(30), bodyKey:showPic ? null : sightMM(R),
      ans, key:`angle of ${lookW(R)} ≈ <b>${rA.s}</b>`, why:edAngWhy(R, ar) };
  }
  /* ---------- G: two sightings that share a side ---------- */
  /* the scene for a two-sighting question, drawn to scale (walk: a tower and two points; boats: a cliff and two boats; across: two buildings) */
  function twoPic(R, key){
    const { tx, line, f1, COL } = PB, W = 320, Hh = 170, fs = 13, pad = 30;
    const k = R.kind;
    const pts = k === "walk" ? [[0, 0], [R.D, 0], [R.D, R.h]] : k === "boats" ? [[0, 0], [0, R.H], [R.d2, 0]] : [[0, 0], [0, R.H1], [R.d, R.H2]];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const w0 = Math.max(...xs) - Math.min(...xs) || 1, h0 = Math.max(...ys) - Math.min(...ys) || 1;
    const s = Math.min((W - 2 * pad) / w0, (Hh - 2 * pad) / h0);
    const ox = pad + ((W - 2 * pad) - w0 * s) / 2 - Math.min(...xs) * s, oy = Hh - pad;
    const P = p => [ox + p[0] * s, oy - p[1] * s];
    let h = `<svg class="pcPic pbTwo" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Two sightings that share a side">`;
    const arc = (V, a1, a2, r, col, lab) => { const A = PB.arcD(V, a1, a2, r); h += `<path d="${A.d}" fill="none" stroke="${col}" stroke-width="2"/>`;
      const at = PB.angLabAt(V, a1, a2, r, PB.tw(lab, fs), fs); h += tx(at[0], at[1], lab, fs, col, { halo:true }); };
    const ang = (V, Q) => Math.atan2(Q[1] - V[1], Q[0] - V[0]);
    const dimH = (a, b, y, lab, col) => { h += line([a[0], y], [b[0], y], col || COL.muted, 1.1) + line([a[0], y - 4], [a[0], y + 4], col || COL.muted, 1.1) + line([b[0], y - 4], [b[0], y + 4], col || COL.muted, 1.1);
      h += tx((a[0] + b[0]) / 2, y + fs * .9, lab, fs, col || COL.ink, { halo:true }); };
    const dimV = (a, b, x, lab, col, left) => { h += line([x, a[1]], [x, b[1]], col || COL.muted, 1.1) + line([x - 4, a[1]], [x + 4, a[1]], col || COL.muted, 1.1) + line([x - 4, b[1]], [x + 4, b[1]], col || COL.muted, 1.1);
      h += tx(x + (left ? -1 : 1) * (PB.tw(lab, fs) / 2 + 6), (a[1] + b[1]) / 2, lab, fs, col || COL.ink, { halo:true }); };
    h += line([6, oy], [W - 6, oy], COL.ground, 2);
    const unk = key ? COL.ans : COL.unk;
    if(k === "walk"){
      const A = P([0, 0]), B = P([R.AB, 0]), F = P([R.D, 0]), T = P([R.D, R.h]);
      h += `<rect x="${f1(F[0])}" y="${f1(T[1])}" width="10" height="${f1(F[1] - T[1])}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.4"/>`;
      h += line(A, T, COL.ink, 1.8) + line(B, T, COL.ink, 1.8);
      arc(A, 0, ang(A, T), 26, COL.el, R.a1s); arc(B, 0, ang(B, T), 22, COL.el, R.a2s);
      [[A, "A"], [B, "B"]].forEach(([p, n]) => { h += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.2" fill="${COL.ink}"/>` + tx(p[0], p[1] - 11, n, fs, COL.ink, { w:850, halo:true }); });
      dimH(A, F, oy + 14, `${vs(R.D)} m`); dimH(A, B, oy + 30, key ? `${fx(R.AB, 1)} m` : "?", unk);
    } else if(k === "boats"){
      const F = P([0, 0]), O = P([0, R.H]), B1 = P([R.d1, 0]), B2 = P([R.d2, 0]);
      h += `<rect x="${f1(F[0] - 16)}" y="${f1(O[1])}" width="16" height="${f1(F[1] - O[1])}" fill="#d6c4a3" stroke="#a8916a" stroke-width="1.2"/>`;
      h += line(O, [B2[0] + 10, O[1]], COL.hz, 1.3, { dash:"6 4" }) + line(O, B1, COL.ink, 1.8) + line(O, B2, COL.ink, 1.8);
      arc(O, 0, ang(O, B1), 34, COL.dep, R.a1s); arc(O, 0, ang(O, B2), 56, COL.dep, R.a2s);
      [B1, B2].forEach(p => { h += `<path d="M${f1(p[0] - 7)} ${f1(p[1] - 4)} h14 l-3 4 h-8z" fill="#ef4444"/>`; });
      dimV(F, O, F[0] - 24, `${vs(R.H)} m`, null, true); dimH(B1, B2, oy + 14, key ? `${fx(R.gap, 1)} m` : "?", unk);
    } else {
      const F1 = P([0, 0]), T1 = P([0, R.H1]), F2 = P([R.d, 0]), T2 = P([R.d, R.H2]);
      h += `<rect x="${f1(F1[0] - 18)}" y="${f1(T1[1])}" width="18" height="${f1(F1[1] - T1[1])}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.4"/>`;
      h += `<rect x="${f1(F2[0])}" y="${f1(T2[1])}" width="18" height="${f1(F2[1] - T2[1])}" fill="${COL.objF}" stroke="${COL.obj}" stroke-width="1.4"/>`;
      h += line(T1, [F2[0], T1[1]], COL.hz, 1.3, { dash:"6 4" }) + line(T1, F2, COL.ink, 1.8) + line(T1, T2, COL.ink, 1.8);
      arc(T1, 0, ang(T1, F2), 30, COL.dep, R.a1s); arc(T1, 0, ang(T1, T2), 44, COL.el, R.a2s);
      dimV(F1, T1, F1[0] - 26, `${vs(R.H1)} m`, null, true); dimV(F2, T2, F2[0] + 30, key ? `${fx(R.H2, 1)} m` : "?", unk);
    }
    return h + `</svg>`;
  }
  function twoFrame(R, Lv, dp){
    const f = Bx("s"), w = Bx("w"), u = `<span class="wd tl">m</span>`, keep = Lv === 0 ? ` <span class="wt">(keep it in the calculator)</span>` : "";
    const n = v => Lv === 0 ? vs(v) : f;
    const A1 = Lv === 0 ? R.a1s : f, A2 = Lv === 0 ? R.a2s : f;
    let rows;
    if(R.kind === "walk") rows = [`<span class="wt">Triangle A:</span> ${MV("h")} = ${n(R.D)} × tan ${A1} ≈ ${w} ${u}${keep}`, `<span class="wt">Triangle B:</span> ${MV("x")} = ${MV("h")} ÷ tan ${A2} ≈ ${w} ${u}`, `AB = ${n(R.D)} − ${MV("x")} ≈ ${w} ${u}`];
    else if(R.kind === "boats") rows = [`<span class="wt">Nearer boat:</span> ${MV("d")}₁ = ${n(R.H)} ÷ tan ${A1} ≈ ${w} ${u}`, `<span class="wt">Further boat:</span> ${MV("d")}₂ = ${n(R.H)} ÷ tan ${A2} ≈ ${w} ${u}`, `<span class="wt">Gap:</span> ${MV("d")}₂ − ${MV("d")}₁ ≈ ${w} ${u}`];
    else rows = [`<span class="wt">Lower triangle:</span> ${MV("d")} = ${n(R.H1)} ÷ tan ${A1} ≈ ${w} ${u}${keep}`, `<span class="wt">Upper triangle:</span> ${MV("h")} = ${MV("d")} × tan ${A2} ≈ ${w} ${u}`, `<span class="wt">Second building:</span> ${n(R.H1)} + ${MV("h")} ≈ ${w} ${u}`];
    if(Lv <= 1) return rows.map(r => `<div class="ptAns ind">${r}</div>`).join("");
    return wls(Lv === 2 ? 3 : 4) + PLINE("Answer:", "m");
  }
  function wTwo(level, i, o, used){
    const Lv0 = LVI[level], dp = Lv0 <= 1 ? 1 : 2;
    const kinds = Lv0 === 0 ? ["walk", "boats"] : ["walk", "boats", "across"];
    const it = freshIt(used, () => edTwo(level, { kind:at(i, kinds), dp, ang:Lv0 >= 3 ? "min" : "deg" }));
    const R = it.R, showPic = Lv0 <= 2;
    const words = stripT(it.q).replace(/\s+/g, " ").trim();
    return { it, cc:"wsTwo", side:false, ask:words + (showPic ? "" : " Sketch both right triangles first."),
      fig:showPic ? mmPic(twoPic(R), 92, 46) : "", figKey:mmPic(twoPic(R, true), 92, 46), body:showPic ? "" : SKETCH(34), bodyKey:"",
      ans:L => twoFrame(R, L, dp), key:`≈ <b>${fx(R.ans, dp)} m</b>`, why:it.steps[0].why() };
  }
  /* ---------- H: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => edMis(level === "sweet" ? "medium" : level));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- I: fluency ---------- */
  function wFlu(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3, a = { d:rnd(12, 70), m:0 }, k = pick([12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 80]);
      let p;
      if(kind === 0) p = { q:`${k} × tan ${angS(a)} ≈`, a:fx(k * tanD(a.d), 1) };
      else if(kind === 1) p = { q:`${k} ÷ tan ${angS(a)} ≈`, a:fx(k / tanD(a.d), 1) };
      else { const r = rd(.2 + Math.random() * 2.2, 2); p = { q:`tan⁻¹(${V(r)}) ≈`, a:`${Math.round(atanD(r))}°` }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join(), ctx:"" }, cc:"drl", side:false, ask:"Quick calculations, in degrees: lengths to 1 decimal place, angles to the nearest degree.",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Which angle?",
      desc:"A scene with four angles marked by letters: which is the angle of elevation (or depression)? From the horizontal, never the vertical or the ground. From Mild, say why.",
      ex:() => `the angle between the horizontal and the line of sight`, head:() => "Name the angle.", cols:two, make:mk(wName), card },
    { k:"B", col:"#0e7490", bg:"#ecfeff", n:2, title:"Down from the top, up from below",
      desc:"The angle of depression from the top equals the angle of elevation from below: the two horizontals are parallel, so they are alternate angles. Find it and give the reason, or choose the reason.",
      ex:() => `depression 32° from the cliff = elevation 32° from the boat`, head:() => "The angle of depression and the angle of elevation.", cols:two, make:mk(wEqual), card },
    { k:"C", col:"#c2410c", bg:"#fff7ed", n:2, title:"Sketch it",
      desc:"Sweet and Mild: which of four sketches matches the words (the wrong ones measure from the vertical, from the ground or at the other corner). Medium and Spicy: draw the sketch yourself; Spicy also writes the equation.",
      ex:() => `the horizontal, the line of sight, the angle and x`, head:() => "Sketch the sighting.", cols:two, make:mk(wSketch), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Find a height or a distance",
      desc:"A right triangle in a sighting: name the sides from the angle, choose the ratio, solve. The scene drawn at Sweet (looking up) and Mild (up or down); words and a box to sketch in at Medium and Spicy (two decimal places, minutes).",
      ex:() => `x = 40 × tan 28° ≈ 21.3 m`, head:() => "Find x.", cols:two, make:mk(wSide), card },
    { k:"E", col:"#db2777", bg:"#fdf2f8", n:2, title:"With the eye height",
      desc:"The triangle starts at the eyes (or the hand holding a kite string): add the eye height back for a height, or take it off a height first to find a distance or an angle.",
      ex:() => `16.8 m + 1.6 m = 18.4 m`, head:() => "Find x. Mind the eye height.", cols:two, make:mk(wEye), card },
    { k:"F", col:"#b45309", bg:"#fffbeb", n:2, title:"Find the angle",
      desc:"Two lengths to the angle of elevation or depression: θ = tan⁻¹(opposite ÷ adjacent). To the nearest degree at Sweet and Mild, the nearest minute from Medium; the eye height to take off at Spicy.",
      ex:() => `θ = tan⁻¹(30 ÷ 70) ≈ 23°12′`, head:() => "Find the angle.", cols:two, make:mk(wAng), card },
    { k:"G", col:"#166534", bg:"#f0fdf4", n:1, title:"Two sightings",
      desc:"Two right triangles that share a side: walking towards a tower, two boats seen from a cliff, two buildings across a street. Solve the first triangle, keep the value in the calculator, use it in the second.",
      ex:() => `h = 80 × tan 25°, then x = h ÷ tan 40°`, head:() => "Two right triangles.", cols:full, make:mk(wTwo), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's working with one slip: the angle from the vertical, the ratio upside down, the calculator in radians, the eye height forgotten, multiplying where they should divide. Circle what went wrong, then fix it.",
      ex:() => `x = 40 × tan 62° (the angle from the vertical)`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMis), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick calculations: k × tan A, k ÷ tan A and tan⁻¹ of a number.",
      ex:() => `50 ÷ tan 32° ≈ 80.0`, head:() => "Quick calculations.", cols:full, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">Mia stands 24 m from a tree, her eyes 1.6 m above the ground; the angle of elevation of the top is 35°</span></div>`
      + `<div class="exLine"><span class="k">SKETCH</span>${W("The horizontal is at her eyes. The right triangle starts there: 24 m across, x up to the top, the line of sight as the hypotenuse.")}</div>`
      + `<div class="exLine"><span class="k">RATIO</span>${W("From the 35° angle, x is")} <span class="w kw">opposite</span> ${W("and 24 m is")} <span class="w kw">adjacent</span>${W(":")} <span class="nw">tan 35° = x ÷ 24</span></div>`
      + `<div class="exLine"><span class="k">SOLVE</span>${W("x is on top, so multiply:")} <span class="nw">x = 24 × tan 35° ≈ 16.8 m</span> ${W("(the height above her eyes)")}</div>`
      + `<div class="exLine"><span class="k">EYE</span>${W("Add the eye height back:")} <span class="nw">16.8 + 1.6 ≈ 18.4 m</span>${W(". The tree is about 18.4 m tall.")}</div></div></div>`;
  }
  startPage({ title:"Angles of Elevation and Depression", paper:"Angles of Elevation and Depression", code:"Stage 5 Core · MA5-TRG-C-02",
    types:TYPES, levels:LV_(["looking up, the scene drawn, nearest degree", "looking down too, the eye height, frames", "words only: sketch it, minutes, 2 d.p.", "two sightings, mistakes, the nearest minute"]), example,
    yourTurn:n => [
      `Draw a sighting from your classroom window: mark the horizontal, the line of sight and the angle of depression of something on the ground.`,
      `Make up a question where the eye height must be added back, and solve it.`,
      `Why is the angle of depression from the top of a cliff equal to the angle of elevation from a boat below? Explain with a drawing.`,
      `Make up a "two sightings" question for a partner, with the answer.`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wName, wEqual, wSketch, wSide, wEye, wAng, wTwo, wMis, wFlu, twoPic } });
