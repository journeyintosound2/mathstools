/* =====================================================================
   SIMILAR TRIANGLES (scope simt) — tabs 4 (enough for similar?) and 5
   (which test?) of Enough to Be Sure, and two triangles side by side.
   ===================================================================== */
const KSET = { sweet:[eRAT(2), eRAT(3)], mild:[eRAT(2), eRAT(3), eRAT(3, 2), eRAT(1, 2)], medium:[eRAT(3, 2), eRAT(5, 2), eRAT(1, 2), eRAT(2), eRAT(3)], spicy:[eRAT(3, 2), eRAT(5, 2), eRAT(1, 2), eRAT(3)] };
const kOK = (vals, k) => vals.every(v => v == null || Number.isInteger(Math.round(v * k.v * 2 * 1e6) / 1e6));
/* ---------- tab 4: two triangles' facts ---------- */
function gen4s(cs, level){
  for(let t = 0; t < 60; t++){
    const T = eTriFor(cs); if(!T) continue;
    const k = pick(KSET[level]);
    if(!kOK([T.a, T.b, T.c], k)) continue;
    const q = Object.assign({ tab:4, k }, T);
    return { q, R:eDerive(q) };
  }
  return null;
}
const model4s = (g, stop) => modelOf("etb", g.q, g.R, etSet(4), stop, "facts", "Enough for similar?", { same:false, key:"s4:" + JSON.stringify(g.q) });
const STOP4 = ["facts", "first", "ratio", "third", "base", "ray"];
const ksWhy = k => k.v > 1 ? `enlarged with a scale factor of ${kPlain(k)}` : `reduced with a scale factor of ${kPlain(k)}`;
/* the scale factor from three pairs of sides (smallest with smallest) */
function sRatio(level){
  const g = gen4s("SSS", level); if(!g) return null;
  const q = g.q, k = q.k, A = [q.c, q.a, q.b], B = A.map(v => v * k.v);
  const shownB = shuffle(B.map((v, i) => ({ v, i })));
  const pic = GB.tris([{ P:GB.fromSides(q.a, q.b, q.c), names:["A", "B", "C"], sides:{ 0:vsN(q.c), 1:vsN(q.a), 2:vsN(q.b) } },
    { P:GB.pose(GB.fromSides(q.a * k.v, q.b * k.v, q.c * k.v), rnd(40, 150), Math.random() < .5), names:["P", "Q", "R"], sides:{ 0:vsN(q.c * k.v), 1:vsN(q.a * k.v), 2:vsN(q.b * k.v) } }],
    { W:560, H:210, aria:"Two triangles with their sides" });
  const so = A.slice().sort((x, y) => x - y), sb = B.slice().sort((x, y) => x - y);
  return ONE(Object.assign(model4s(g, ["facts", "first"]), { cat:"st-ratio", pic, same:false, frac:true, kf:{ n:k.n, d:k.d },
    q:`△ABC has sides ${andJ(A.map(vsN))} cm. △PQR has sides ${andJ(shownB.map(x => vsN(x.v)))} cm. Match smallest with smallest: the triangles are similar. What is the scale factor from △ABC to △PQR?`,
    pre:`${KV} =`, ans:k.v, dp:null,
    slips:[{ x:1 / k.v, msg:`That's △ABC's sides ÷ △PQR's. The scale factor from △ABC to △PQR is △PQR's side ÷ △ABC's matching side.` }, { x:sb[0] - so[0], msg:"That's how much longer, not how many times as long: divide." }],
    why:() => `Smallest with smallest: ${so.map((v, i) => `${vsN(sb[i])} ÷ ${vsN(v)}`).join(", ")}: all ${kPlain(k)}. The sides are in the same ratio (SSS), so △PQR is △ABC ${ksWhy(k)}.` }));
}
const POOL4 = { sweet:["AAA", "SSS", "AAA", "SSS"], mild:["AAA", "SSS", "SAS", "RHS", "SSA"], medium:["SAS", "RHS", "SSA", "SSS", "AAA"], spicy:["SAS", "RHS", "SSA", "SSS", "AAA"] };
const YES_S = cs => `Yes: ${cs}`, NOT_S = "No: two different shapes could fit";
function sEnough(level, cs0){
  const cs = cs0 || pick(POOL4[level]);
  const g = gen4s(cs, level); if(!g) return null;
  const q = g.q, k = q.k, notes = LVN[level] <= 1;
  const F1 = eFacts(cs, q, ["A", "B", "C"]).map(f => f.t + (f.note && notes ? ` (${f.note})` : "")), F2 = eFacts(cs, q, ["P", "Q", "R"], k.v).map(f => f.t + (f.note && notes ? ` (${f.note})` : ""));
  const test = E_TS.includes(cs), right = test ? YES_S(cs) : NOT_S;
  const pool = [YES_S("AAA"), YES_S("SSS"), YES_S("SAS"), YES_S("RHS"), NOT_S].filter(x => x !== right);
  const ang = s => s.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>");
  return MC(Object.assign(model4s(g, STOP4), { cat:"st-enough",
    q:`△ABC has ${andJ(F1.map(f => `<span class="nw">${ang(f)}</span>`))}. △PQR has ${andJ(F2.map(f => `<span class="nw">${ang(f)}</span>`))}. Is that enough to be sure the triangles are similar?`,
    opts:[right].concat(shuffle(pool).slice(0, 3)), two:true,
    why:() => test ? `${cs}: ${E_CNS[cs]}.` + (cs === "AAA" ? " Any triangle with these angles is the same shape." : ` Every ratio is ${kPlain(k)}.`) + ` So △ABC ~ △PQR.`
      : `The angle is not between the two pairs of sides (SSA): built from these facts, R could be in two places, and only one of the two triangles is the same shape. SSA is not a test.` }));
}
/* two angles each: is the third angle the same? */
function sThird(level){
  for(let t = 0; t < 40; t++){
    const A = 5 * rnd(7, 17), B = 5 * rnd(7, 17), C = 180 - A - B; if(C < 30 || C === 90 || A === B || B === C || A === C) continue;
    const yes = Math.random() < .6, C2 = yes ? C : C + pick([10, -10]), A2 = yes ? A : 180 - B - C2;
    if(A2 < 25) continue;
    const L2 = L3(), P1 = GB.fromSides(Math.sin(A * Math.PI / 180) * 7, Math.sin(B * Math.PI / 180) * 7, Math.sin(C * Math.PI / 180) * 7);
    /* △PQR shows ∠Q (= B) and ∠R; ∠P is to work out */
    const Q2 = GB.fromSides(Math.sin(A2 * Math.PI / 180) * 9, Math.sin(B * Math.PI / 180) * 9, Math.sin(C2 * Math.PI / 180) * 9);
    const pic = GB.tris([{ P:P1, names:["A", "B", "C"], angs:{ 0:{ lab:`${A}°`, n:1 }, 1:{ lab:`${B}°`, n:2 } } },
      { P:GB.pose(Q2, rnd(40, 140), Math.random() < .5), names:L2, angs:{ 1:{ lab:`${B}°`, n:2 }, 2:{ lab:`${C2}°`, n:3 } } }], { W:560, H:210, aria:"Two triangles with two angles each" });
    const right = yes ? `Yes (AAA): all three pairs of angles match` : `No: the third angles don't match`;
    const wr = yes ? [`No: only one pair of angles is marked equal`, `No: △${L2.join("")} is bigger`, `Can't tell without the sides`] : [`Yes (AAA): both have a ${B}° angle`, `Yes: they look the same shape`, `Can't tell without the sides`];
    return MC({ cat:"st-third", pic, q:`Are △ABC and △${L2.join("")} similar? Work out the third angle of each first.`, opts:[right].concat(wr), two:true,
      why:() => `The angles of a triangle add to 180°: ∠C = 180° − ${A}° − ${B}° = ${C}°, and ∠${L2[0]} = 180° − ${B}° − ${C2}° = ${A2}°. ` + (yes ? `All three angles match (equiangular), so the triangles are similar (AAA).` : `The angles don't all match, so the triangles are not similar.`) });
  }
  return null;
}
/* two triangles side by side, every side marked: similar or not? */
function sYN(level){
  for(let t = 0; t < 60; t++){
    const T = eTriFor("SSS"); if(!T) continue;
    const k = pick(KSET[level]); if(!kOK([T.a, T.b, T.c], k)) continue;
    const yes = Math.random() < .55, B = [T.c, T.a, T.b].map(v => v * k.v);
    if(!yes){ const i = rnd(0, 2); B[i] += pick([1, -1]) * (k.v >= 1 ? 1 : .5); }
    const okT = (x, y, z) => x + y > z + .3 && y + z > x + .3 && x + z > y + .3; if(!okT(B[0], B[1], B[2])) continue;
    const L2 = L3();
    const P2 = GB.pose(GB.fromSides(B[1], B[2], B[0]), rnd(40, 150), Math.random() < .5);
    const pic = GB.tris([{ P:GB.fromSides(T.a, T.b, T.c), names:["A", "B", "C"], sides:{ 0:vsN(T.c), 1:vsN(T.a), 2:vsN(T.b) } }, { P:P2, names:L2, sides:{ 0:vsN(B[0]), 1:vsN(B[1]), 2:vsN(B[2]) } }],
      { W:560, H:210, aria:"Two triangles with their sides" });
    const A = [T.c, T.a, T.b], so = A.map((v, i) => [v, B[i]]).sort((x, y) => x[0] - y[0]), rat = so.map(p => p[1] / p[0]);
    const rs = rat.map(r => Math.abs(r - Math.round(r * 100) / 100) < 1e-9 ? vsN(r) : "≈ " + vsN(Math.round(r * 100) / 100));
    const right = yes ? `Yes (SSS): every ratio is ${kPlain(k)}` : `No: the ratios aren't all the same`;
    const wr = yes ? [`No: the ratios aren't all the same`, `No: they are different sizes`, `Yes: they are both triangles`] : [`Yes (SSS): every ratio is ${kPlain(k)}`, `Yes: two of the ratios match`, `No: they are different sizes`];
    return MC({ cat:"st-yn", pic, q:`Are the two triangles similar? Match smallest with smallest and divide.`, opts:[right].concat(wr), two:true,
      why:() => `Smallest with smallest: ${so.map(p => `${vsN(p[1])} ÷ ${vsN(p[0])}`).join(", ")} = ${andJ(rs)}. ` + (yes ? `The same every time: the sides are in the same ratio (SSS), so they are similar.` : `Not all the same: the sides are not in the same ratio, so they are not similar.`) });
  }
  return null;
}
/* ---------- tab 5: which test? (similar) ---------- */
const LAY_S = { sweet:["apart"], mild:["apart", "cross"], medium:["cross", "nested", "apart"], spicy:["nested", "cross", "apart"] };
function gen5s(lay, test, find, level){
  for(let t = 0; t < 80; t++){
    const tests = { apart:["AAA", "SSS", "SAS", "RHS"], cross:["AAA", "SAS"], nested:["AAA", "SAS"] }[lay];
    const q = eGen5(lay, "sim", test || pick(tests)); if(!q) continue;
    if(find) q.find = find;
    if(level === "sweet" && q.k && q.k.d !== 1) continue;
    const R = eDerive(q);
    if(find && (!R.unk || R.unk.t !== find)) continue;
    return { q, R };
  }
  return null;
}
function sTest(level){
  const lay = pick(LAY_S[level]), g = gen5s(lay, level === "sweet" ? pick(["AAA", "SSS"]) : null, null, level); if(!g) return null;
  const R = g.R, right = R.test;
  const opts = [right].concat(shuffle(["AAA", "SSS", "SAS", "RHS"].filter(x => x !== right)).slice(0, 3));
  const imp = impWords(R);
  return MC(Object.assign(model5(g, LVN[level] <= 1 ? "match" : "look"), { cat:"st-test", view:"Which test?",
    q:`△${R.T1.join("")} and △${R.T2.join("")} are similar${lay === "cross" ? " (two lines cross)" : lay === "nested" ? " (one is inside the other)" : ""}. Which test shows it?`,
    pic:pic5(g), opts, row:true,
    why:() => (imp.length ? `What the figure tells us: ${imp.join("; ")}. ` : "") + `${R.test}: ${E_CNS[R.test]}.` + (R.test === "AAA" && R.imp.length + R.facts.filter(f => f.t !== "len" && f.t !== "tick").length < 3 ? " Two pairs of angles are equal, so the third pair is too (angle sum 180°)." : "") }));
}
function sStmt(level){
  const lay = pick(LVN[level] <= 1 ? ["apart", "cross"] : ["cross", "nested", "apart"]), g = scramble5(gen5s(lay, null, null, level)); if(!g) return null;
  const R = g.R, ans = R.T2.slice(), first = R.T1.join(""), letters = [...new Set(R.T2)].sort();
  const fix = `Match them: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}.`;
  const why = () => `Matching corners (equal angles): ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}. So △${first} ~ △${ans.join("")}.`;
  if(level === "sweet"){
    const wrong = distinct([letters.join(""), [ans[0], ans[2], ans[1]].join(""), [ans[1], ans[0], ans[2]].join(""), ans.slice().reverse().join("")].filter(s => s !== ans.join(""))).slice(0, 3);
    return MC(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"st-stmt", view:"Which test?", pic:pic5(g), q:`The triangles are similar (${R.test}). Which statement has the corners in matching order?`,
      opts:[`${TRI(first)} ~ ${TRI(ans.join(""))}`].concat(wrong.map(w => `${TRI(first)} ~ ${TRI(w)}`)), two:true, why }));
  }
  return STMT(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"st-stmt", view:"Which test?", q:`The triangles are similar (${R.test}). Write the similarity statement with the corners in matching order.`,
    pic:pic5(g), first, sym:"~", letters, ans, slips:stmtSlips(ans, letters, fix), why }));
}
function sK(level){
  for(let t = 0; t < 30; t++){
    const lay = pick(LVN[level] <= 1 ? ["apart"] : ["apart", "cross", "nested"]);
    const g = gen5s(lay, lay === "apart" ? pick(["SSS", "SAS"]) : "SAS", null, level); if(!g) continue;
    const R = g.R, f = R.facts.find(x => x.t === "len"); if(!f) continue;
    const v1 = R.len(f.a), v2 = R.len(f.b), k = R.k;
    return ONE(Object.assign(model5(g, "match", false, { hideNums:[vsN(R.kk)] }), { cat:"st-k", view:"Which test?", pic:pic5(g), frac:true, kf:{ n:Math.round(v2 * 2), d:Math.round(v1 * 2) },
      q:`△${R.T1.join("")} ~ △${R.T2.join("")}. What is the scale factor from △${R.T1.join("")} to △${R.T2.join("")}?`, pre:`${KV} =`, ans:v2 / v1, dp:null,
      slips:[{ x:v1 / v2, msg:`That's the wrong way round: from △${R.T1.join("")} to △${R.T2.join("")} is △${R.T2.join("")}'s side ÷ △${R.T1.join("")}'s.` }, { x:v2 - v1, msg:"That's how much longer: divide to find how many times as long." }],
      why:() => `Matching sides: ${eSide(f.b)} ÷ ${eSide(f.a)} = ${vsN(v2)} ÷ ${vsN(v1)} = ${vsN(v2 / v1)}. Every pair of matching sides gives the same scale factor.` }));
  }
  return null;
}
function sFind(level){
  const lay = pick(LVN[level] <= 1 ? ["apart"] : ["nested", "cross", "apart"]);
  const g = gen5s(lay, null, "side", level); if(!g) return null;
  const R = g.R, u = R.unk, kp = R.kpair;
  return ONE(Object.assign(model5(g, "name", true, { hideNums:[vsN(u.v2)] }), { cat:"st-find", view:"Which test?", pic:pic5(g, true), unit:"cm", pre:`${XV} =`, ans:u.v2, dp:null,
    q:`The triangles are similar. Find ${XV}.`,
    slips:[{ x:u.v1 / R.kk, msg:"That divides by k: the side you want is on the triangle that is k times as big, so multiply." }].concat(kp ? [{ x:u.v1 + kp.v2 - kp.v1, msg:"That adds the difference: similar figures multiply, they don't add." }] : []),
    why:() => `${R.test}: △${R.T1.join("")} ~ △${R.T2.join("")}. ` + (kp ? `k = ${eSide(kp.b)} ÷ ${eSide(kp.a)} = ${vsN(kp.v2)} ÷ ${vsN(kp.v1)} = ${vsN(R.kk)}. ` : `k = ${vsN(R.kk)}. `) + `${XV} matches ${eSide(u.a)} = ${vsN(u.v1)} cm, so ${XV} = ${vsN(u.v1)} × ${vsN(R.kk)} = ${vsN(u.v2)} cm.` }));
}
/* congruent or similar? */
function sCS(level){
  const kind = pick(["k", "k", "one", "aaa"]), cs = kind === "aaa" ? "AAA" : pick(["SSS", "SAS"]);
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  const k = kind === "one" ? eRAT(1) : pick(KSET[level]);
  if(kind !== "aaa" && !kOK([T.a, T.b, T.c], k)) return null;
  const F1 = eFacts(cs, T, ["A", "B", "C"]).map(f => f.t), F2 = eFacts(cs, T, ["P", "Q", "R"], kind === "aaa" ? 1 : k.v).map(f => f.t);
  const ang = s => s.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>");
  const C1 = "Congruent (and similar, with k = 1)", C2 = "Similar, but not congruent", C3 = "Neither: not enough to be sure", C4 = "Similar, but the facts don't say whether they are the same size";
  const right = kind === "one" ? C1 : kind === "aaa" ? C4 : C2;
  const opts = kind === "aaa" ? [C4, "Congruent (AAA)", C3, "Similar, but not congruent: AAA never gives the same size"] : [right].concat([C1, C2, C3].filter(x => x !== right)).concat(["Congruent, because they are the same shape"]);
  return MC({ cat:"st-cs", q:`△ABC has ${andJ(F1.map(f => `<span class="nw">${ang(f)}</span>`))}. △PQR has ${andJ(F2.map(f => `<span class="nw">${ang(f)}</span>`))}. The triangles are…`,
    opts, two:true,
    why:() => kind === "one" ? `Every part matches exactly (${cs}): the same shape and the same size, so congruent. Congruent triangles are similar with a scale factor of 1.`
      : kind === "aaa" ? `Three equal angles (AAA) fix the shape, not the size: the triangles are similar, but we can't say they are congruent.`
      : `The sides are in the same ratio, ${kPlain(k)} (${cs}): the same shape but a different size, so similar, not congruent.` });
}
function sMis(level){
  const who = pick(NAMESP), kind = pick(LVN[level] <= 1 ? ["order", "ssa", "cong"] : ["order", "ssa", "cong", "match"]);
  if(kind === "match"){
    for(let t = 0; t < 30; t++){
      const T = eTriFor("SSS"); if(!T) continue; const k = pick(KSET[level]); if(!kOK([T.a, T.b, T.c], k)) continue;
      const A = [T.c, T.a, T.b].sort((x, y) => x - y), B = A.map(v => v * k.v);
      const r1 = B[2] / A[0];
      return MC({ cat:"st-mis", q:`△ABC has sides ${andJ(A.map(vsN))} cm and △PQR has sides ${andJ(B.map(vsN))} cm. ${who} worked out ${vsN(B[2])} ÷ ${vsN(A[0])} = ${vsN(Math.round(r1 * 100) / 100)} and ${vsN(B[0])} ÷ ${vsN(A[2])} = ${vsN(Math.round(B[0] / A[2] * 100) / 100)}, and said they are not similar. What went wrong?`,
        opts:["The sides weren't matched smallest with smallest", "Nothing: the ratios are different, so they aren't similar", "The sides should be added, not divided", "Similar triangles need equal sides"], two:true,
        why:() => `Match smallest with smallest, middle with middle, longest with longest: ${A.map((v, i) => `${vsN(B[i])} ÷ ${vsN(v)}`).join(", ")}, all ${kPlain(k)}. They are similar (SSS).` });
    }
  }
  if(kind === "order"){
    const g = gen5s(pick(["cross", "nested", "apart"]), null, null, level); if(!g) return null;
    const R = g.R, ans = R.T2, bad = [ans[0], ans[2], ans[1]];
    return MC(Object.assign(model5(g, "apart"), { cat:"st-mis", view:"Which test?", pic:pic5(g), q:`The triangles are similar. ${who} wrote △${R.T1.join("")} ~ △${bad.join("")}. What went wrong?`,
      opts:[`The corners aren't in matching order: ${PTN(R.T1[1])} matches ${PTN(ans[1])}`, "Nothing: any order is fine", "It should be ≡, not ~", "The bigger triangle must be named first"], two:true,
      why:() => `Matching corners: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}, so △${R.T1.join("")} ~ △${ans.join("")}.` }));
  }
  if(kind === "ssa") return MC({ cat:"st-mis", q:`${who} says: "Two pairs of sides are in the same ratio and one pair of angles is equal, so the triangles must be similar." When is ${who} wrong?`,
    opts:["When the angle isn't between the two pairs of sides (SSA)", "Never: that is always enough", "When the triangles are different sizes", "When the angle is a right angle"], two:true,
    why:() => `SAS needs the angle between the two pairs of sides. With the angle not between them (SSA), two different shapes can fit, so it isn't a test.` });
  return MC({ cat:"st-mis", q:`${who} says: "The triangles are similar, so their matching sides are equal." What went wrong?`,
    opts:["Matching sides of similar triangles are in the same ratio, not equal", "Nothing: that's right", "Matching angles are in the same ratio, not equal", "Only the longest sides are equal"], two:true,
    why:() => `Similar triangles are the same shape: matching angles are equal, and matching sides are in the same ratio (× k). Equal sides would make them congruent (k = 1).` });
}
