/* =====================================================================
   CONGRUENT TRIANGLES (scope cong) — tabs 1 (move it on top), 2 (match
   and name), 3 (enough for congruent?) and 5 (which test?) of Enough to
   Be Sure, and a pick-the-pair the tool doesn't draw.
   ===================================================================== */
const sideTxt = (L, i, n) => L[i] + L[(i + 1) % (n || L.length)];
/* ---------- tab 1: move it on top ---------- */
function gen1c(o){
  for(let t = 0; t < 60; t++){
    const q = eQ1(etSet(1, { t1fig:o.fig || "tri", t1same:o.same == null ? "mix" : o.same ? "same" : "diff" }));
    if(!q || (q.fig !== "circ" && !q.ori)) continue;
    if(o.flip != null && q.fig !== "circ" && !!eDerive(q).mv.flip !== o.flip) continue;
    return { q, R:eDerive(q) };
  }
  return null;
}
const pic1c = (g, step) => ePicT(g.q, etSet(1, { t1fig:g.q.fig }), step || "two", { W:500, H:240, u:16, aria:g.q.fig === "circ" ? "Two circles" : "A figure and a copy of it, turned" + (g.q.ori && g.q.ori.m ? " and flipped" : "") });
const model1c = (g, stop) => modelOf("etb", g.q, g.R, etSet(1, { t1fig:g.q.fig }), stop, "two", "Move it on top", { key:"c1:" + JSON.stringify(g.q.s || g.q.qi || g.q.r1) + JSON.stringify(g.q.ori || "") });
const lenList = (R, side) => (side ? R.qsides : R.sides).map(v => vsN(v)).join(", ");
function cMoves(level){
  const g = gen1c({ fig:level === "sweet" || level === "mild" ? "tri" : pick(["tri", "quad"]), same:true, flip:Math.random() < .55 });
  const R = g.R, fw = R.n === 3 ? "triangle" : "quadrilateral", flip = !!R.mv.flip;
  const A = "a slide and a turn", B = "a slide, a turn and a flip", C = "a slide only", D = "none: they aren't congruent";
  const why = () => (flip ? `The copy is a mirror image: its corners go round the other way, so after the slide and the turn it must be flipped over as well.`
    : `The copy faces the same way round as the first ${fw}: a slide and a turn put it exactly on top, with no flip.`) + ` Slides, turns and flips (translations, rotations and reflections) don't change any length or angle.`;
  return MC(Object.assign(model1c(g, level === "sweet" ? "slide" : "two"), { cat:"ct-move",
    q:`The two ${fw}s are congruent. Which moves put the copy exactly on top of the first one?` + (R.n === 3 ? " Use the side lengths to see which way round it is." : ""),
    pic:pic1c(g), opts:flip ? [B, A, C, D] : [A, B, C, D], two:true,
    whys:flip ? [null, "A slide and a turn would leave it facing the wrong way round: it is a mirror image.", "It is turned as well.", "Every side matches, so it can be moved on top."]
      : [null, "A flip would turn it into its mirror image: it already faces the right way round.", "It is turned as well.", "Every side matches, so it can be moved on top."], why }));
}
function cFit(level){
  const g = gen1c({ fig:"tri", same:Math.random() < .5 }), R = g.R, yes = R.same;
  const right = yes ? "Yes: every side matches, so it can be moved exactly on top" : "No: one side is a different length, so it never fits";
  const wrongs = yes ? ["No: it is turned, so it is a different shape", "No: it is in a different place", "Yes, but only after it is stretched"]
    : ["Yes: it looks the same shape", "Yes: it can be turned to fit", "No: it is turned, so it is a different shape"];
  return MC(Object.assign(model1c(g, "slide"), { cat:"ct-fit", q:`Is the copy congruent to △ABC?`, pic:pic1c(g), opts:[right].concat(wrongs), two:true,
    why:() => yes ? `△ABC has sides ${lenList(R)}; the copy has sides ${lenList(R, true)}: the same three lengths. It is the same shape and the same size, so slides, turns and flips put it exactly on top: congruent.`
      : `△ABC has sides ${lenList(R)}; the copy has sides ${lenList(R, true)}. One side is different, and no slide, turn or flip changes a length: it is a look-alike, not congruent.` }));
}
function cCirc(level){
  const g = gen1c({ fig:"circ", same:Math.random() < .5 }), R = g.R, yes = R.same, dia = level !== "sweet" && Math.random() < .6;
  const t2 = dia ? `a diameter of ${vsN(R.r2 * 2)} cm` : `a radius of ${vsN(R.r2)} cm`;
  const right = yes ? "Yes: the radii are equal" : "No: the radii are different";
  const wrongs = yes ? ["No: they are in different places", "No: the second one has a bigger number", "Yes: all circles are congruent"] : ["Yes: all circles are congruent", "Yes: they are the same shape", "No: they are in different places"];
  return MC(Object.assign(model1c(g, "two"), { cat:"ct-circ", q:`One circle has a radius of ${vsN(R.r1)} cm. Another has ${t2}. Are the two circles congruent?`,
    pic:dia ? "" : pic1c(g), same:!dia, opts:[right].concat(wrongs), two:true,
    why:() => (dia ? `A diameter of ${vsN(R.r2 * 2)} cm is a radius of ${vsN(R.r2)} cm. ` : "") + (yes ? `Both radii are ${vsN(R.r1)} cm: slide one circle onto the other and it fits exactly. Two circles are congruent when their radii are equal.`
      : `${vsN(R.r1)} cm ≠ ${vsN(R.r2)} cm. All circles are the same shape (similar), but they are congruent only when their radii are equal.`) }));
}
/* ---------- tab 2: match and name ---------- */
function gen2c(n){
  for(let t = 0; t < 40; t++){ const q = eQ2(etSet(2, { t2fig:n === 4 ? "quad" : "tri" })); if(q && q.n === n) return { q, R:eDerive(q) }; }
  return null;
}
const pic2c = g => ePicT(g.q, etSet(2, { t2fig:g.q.n === 4 ? "quad" : "tri" }), "two", { W:500, H:240, u:16, aria:"Two congruent figures, the second turned" + (g.q.ori.m ? " and flipped" : "") });
const model2c = (g, stop) => modelOf("etb", g.q, g.R, etSet(2, { t2fig:g.q.n === 4 ? "quad" : "tri" }), stop, "two", "Match and name", { key:"c2:" + JSON.stringify(g.q.s || g.q.qi) + g.q.L.join("") + g.q.st + g.q.dir });
const fName = R => R.n === 3 ? TRI(R.L.join("")) : PTN(R.L.join(""));
const gName = R => R.n === 3 ? TRI(R.Lset.join("")) : PTN(R.Lset.join(""));
function cMatch(level){
  const g = gen2c(level === "medium" || level === "spicy" ? pick([3, 4]) : 3), R = g.R, i = rnd(0, R.n - 1);
  return MC(Object.assign(model2c(g, level === "sweet" ? "move" : "two"), { cat:"ct-match",
    q:`The two ${R.n === 3 ? "triangles" : "quadrilaterals"} are congruent. The second is turned${R.mv.flip ? " and flipped over" : ""}. Which corner of ${gName(R)} matches ${PTN(R.L[i])}?`,
    pic:pic2c(g), opts:R.lab.slice(), right:i, keep:false, row:true,
    why:() => `Move it on top: ${PTN(R.L[i])} lands on ${PTN(R.lab[i])}. Matching corners have equal angles, and they sit between matching sides.` }));
}
function cStmt(level){
  const n = level === "spicy" || level === "medium" && Math.random() < .4 ? 4 : 3;
  const g = gen2c(n), R = g.R, sym = "≡", ans = R.lab.slice(), first = R.L.join("");
  const fix = `Read the pairs: ${R.L.map((l, i) => `${l} with ${ans[i]}`).join(", ")}.`;
  const why = () => `Moving it on top puts ${R.L.map((l, i) => `${l} on ${ans[i]}`).join(", ")}. Write the corners in that order: ${R.n === 3 ? "△" : ""}${first} ≡ ${R.n === 3 ? "△" : ""}${ans.join("")}.`;
  if(level === "sweet"){
    const pre = R.n === 3 ? "△" : "";
    const wrong = distinct([R.Lset.join(""), [ans[0], ans[2], ans[1]].join(""), ans.slice().reverse().join(""), [ans[1], ans[0], ans[2]].join("")].filter(s => s !== ans.join(""))).slice(0, 3);
    return MC(Object.assign(model2c(g, "move"), { cat:"ct-stmt", q:`The two triangles are congruent. Which statement has the corners in matching order?`, pic:pic2c(g),
      opts:[`${TRI(first)} ≡ ${TRI(ans.join(""))}`].concat(wrong.map(w => `${TRI(first)} ≡ ${TRI(w)}`)), row:false, two:true, why }));
  }
  return STMT(Object.assign(model2c(g, "two"), { cat:"ct-stmt", q:`The two ${R.n === 3 ? "triangles" : "quadrilaterals"} are congruent. Write the congruence statement with the corners in matching order.`,
    pic:pic2c(g), first, sym, tri:R.n === 3, letters:R.Lset.slice().sort(), ans, slips:stmtSlips(ans, R.Lset.slice(), fix), why }));
}
/* matching sides and angles from a statement */
function cParts(level){
  const g = gen2c(3), R = g.R, L = R.L, ans = R.lab, n = 3, S2 = ans.join("");
  const pic = LVN[level] <= 1 ? pic2c(g) : "";
  const mdl = model2c(g, "two");
  if(LVN[level] <= 1 && Math.random() < .5){
    const i = rnd(0, 2), sd = sideTxt(L, i, n), right = sideTxt(ans, i, n);
    const opts = distinct([right, sideTxt(R.Lset, i, n), sideTxt(ans, (i + 1) % 3, n), sideTxt(ans, (i + 2) % 3, n), right.split("").reverse().join("")]).filter((s, j) => j === 0 || s.split("").sort().join("") !== right.split("").sort().join("")).slice(0, 4);
    return MC(Object.assign(mdl, { cat:"ct-parts", pic, same:!!pic, q:`${TRI(L.join(""))} ≡ ${TRI(S2)}. Which side of ${TRI(S2)} matches ${SIDEN(sd)}?`, opts, row:true,
      why:() => `In the statement, ${L[i]} matches ${ans[i]} and ${L[(i + 1) % 3]} matches ${ans[(i + 1) % 3]}, so ${sd} matches ${right}. Matching sides of congruent triangles are equal.` }));
  }
  /* a length from the statement: two sides of △ABC are given; one side of the second is asked */
  const i = rnd(0, 2), j = (i + rnd(1, 2)) % 3, v = R.sides[i], w = R.sides[j];
  const ask = sideTxt(ans, i, n);
  return ONE(Object.assign(mdl, { cat:"ct-parts", pic, same:!!pic, unit:"cm", post:"cm", int:false,
    q:`${TRI(L.join(""))} ≡ ${TRI(S2)}. ${SIDEN(sideTxt(L, i, n))} = ${vsN(v)} cm and ${SIDEN(sideTxt(L, j, n))} = ${vsN(w)} cm. How long is ${SIDEN(ask)}?`,
    pre:`${SIDEN(ask)} =`, ans:v, dp:null, slips:[{ x:w, msg:`${ask} matches ${sideTxt(L, i, n)}, not ${sideTxt(L, j, n)}: read the corners in pairs.` }],
    why:() => `${ask} is made of the ${i + 1}${["st", "nd", "rd"][i]} and ${(i + 1) % 3 + 1}${["st", "nd", "rd"][(i + 1) % 3]} letters of ${TRI(S2)}, so it matches ${sideTxt(L, i, n)}: ${ask} = ${sideTxt(L, i, n)} = ${vsN(v)} cm (matching sides of congruent triangles).` }));
}
/* ---------- tab 3: enough to be sure? ---------- */
const POOL3 = { sweet:["SSS", "SAS", "RHS", "SSS", "SAS"], mild:["SSS", "SAS", "AAS", "RHS", "SSA"], medium:["SAS", "AAS", "RHS", "SSA", "AAA"], spicy:["SSS", "SAS", "AAS", "RHS", "SSA", "AAA"] };
const YES = cs => `Yes: ${cs}`, NOT_SSA = "No: two different triangles could fit", NOT_AAA = "No: the same shape could be any size";
function cEnough(level, cs0){
  const cs = cs0 || pick(POOL3[level]);
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  if(!T) return null;
  const q = Object.assign({ tab:3 }, T), test = E_TC.includes(cs), notes = LVN[level] <= 1;
  const F = eFacts(cs, q, ["A", "B", "C"]).map(f => f.t + (f.note && notes ? ` (${f.note})` : ""));
  const right = test ? YES(cs) : cs === "SSA" ? NOT_SSA : NOT_AAA;
  const pool = [YES("SSS"), YES("SAS"), YES("AAS"), YES("RHS"), NOT_SSA, NOT_AAA].filter(x => x !== right && !(cs === "AAA" && x === NOT_SSA) && !(cs === "SSA" && x === NOT_AAA));
  const opts = [right].concat(shuffle(pool).slice(0, 3));
  const R = eDerive(q);
  return MC(Object.assign(modelOf("etb", q, R, etSet(3), ["facts", "base", "ray", "third"], "facts", "Enough for congruent?", { same:false, key:"c3:" + JSON.stringify(q) }), { cat:"ct-enough",
    q:`Build a triangle ABC with ${andJ(F.map(f => `<span class="nw">${f.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>")}</span>`))}. Is that enough to be sure it is the only triangle (every one built from these facts is congruent to it)?`,
    opts, two:true, why:() => test ? `${cs}: ${E_CN[cs]} of one triangle equal to the matching parts of another make them congruent. Build it and there is only one place for the last corner.`
      + (cs === "AAS" ? " The side is opposite the same angle in both." : cs === "SAS" ? " The angle is between the two sides." : cs === "RHS" ? " The longest side is the hypotenuse, opposite the right angle." : "")
      : cs === "SSA" ? `The angle is not between the two sides (SSA). The compass arc crosses the line twice, so two different triangles fit: SSA is not a test for congruence.`
      : `Three angles fix the shape but not the size (AAA): a longer base gives a bigger triangle with the same angles. AAA is a test for similar triangles, not congruent ones.` }));
}
/* ---------- tab 5: which test? ---------- */
const LAY_C = { sweet:["apart"], mild:["apart", "apart", "common"], medium:["common", "cross", "apart"], spicy:["cross", "common", "apart"] };
function gen5c(lay, rel, test, find){
  for(let t = 0; t < 60; t++){
    const tests = { apart:["SSS", "SAS", "AAS", "RHS"], common:["SSS", "SAS", "RHS"], cross:["SAS", "AAS"] }[lay];
    const ts = test || (rel === "none" ? "SSA" : pick(tests));
    const q = eGen5(lay, rel, ts); if(!q) continue;
    if(find) q.find = find;
    const R = eDerive(q);
    if(find && !R.unk) continue;
    return { q, R };
  }
  return null;
}
function cTest(level){
  const lay = pick(LAY_C[level]), none = level !== "sweet" && lay === "apart" && Math.random() < .25;
  const g = gen5c(lay, none ? "none" : "cong"); if(!g) return null;
  const R = g.R, right = none ? NOT_ENOUGH : R.test;
  const pool = ["SSS", "SAS", "AAS", "RHS"].concat(LVN[level] >= 1 ? [NOT_ENOUGH] : []);
  const opts = [right].concat(shuffle(pool.filter(x => x !== right)).slice(0, 3));
  const imp = impWords(R);
  return MC(Object.assign(model5(g, LVN[level] <= 1 ? "match" : "look"), { cat:"ct-test",
    q:`△${R.T1.join("")} and △${R.T2.join("")}${lay === "common" ? " share a side" : lay === "cross" ? " are made where two lines cross" : ""}. Which test shows they are congruent?` + (LVN[level] >= 1 ? " (Or is there not enough to be sure?)" : ""),
    pic:pic5(g), opts, row:true,
    why:() => (imp.length ? `What the figure tells us: ${imp.join("; ")}. ` : "") + (none ? `The marks are two sides and an angle that is not between them (SSA): two different triangles could fit, so we can't be sure.`
      : `${R.test}: ${E_CN[R.test]} match.` + (R.test === "SAS" ? " The angle is between the two sides." : R.test === "AAS" ? " The sides are opposite matching angles." : "")) }));
}
function cStmt5(level){
  const lay = pick(LVN[level] <= 1 ? ["apart", "common"] : ["common", "cross", "apart"]);
  const g = scramble5(gen5c(lay, "cong")); if(!g) return null;
  const R = g.R, ans = R.T2.slice(), first = R.T1.join(""), letters = [...new Set(R.T2)].sort();
  const fix = `Match them: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}.`;
  return STMT(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"ct-stmt", q:`△${first} and the other triangle are congruent (${R.test}). Write the congruence statement with the corners in matching order.`,
    pic:pic5(g), first, sym:"≡", letters, ans, slips:stmtSlips(ans, letters, fix),
    why:() => `Matching corners: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")} (the equal angles, between the matching sides). So △${first} ≡ △${ans.join("")}.` }));
}
function cFind(level){
  const lay = pick(LVN[level] <= 1 ? ["apart"] : ["common", "cross", "apart"]);
  const g = gen5c(lay, "cong", null, Math.random() < .55 ? "side" : "ang"); if(!g) return null;
  const R = g.R, u = R.unk, side = u.t === "side", ans = side ? u.v1 : u.v;
  return ONE(Object.assign(model5(g, "name", true, { hideNums:[side ? vsN(u.v1) : u.v + "°"] }), { cat:"ct-find",
    q:`Show that the triangles are congruent, then find ${XV}.`, pic:pic5(g, true), unit:side ? "cm" : "°", pre:`${XV} =`, ans, dp:null,
    why:() => `${R.test}: △${R.T1.join("")} ≡ △${R.T2.join("")}. ` + (side ? `${XV} is ${eSide(u.b)}, which matches ${eSide(u.a)} = ${vsN(u.v1)} cm: matching sides of congruent triangles are equal.`
      : `${XV} is ∠${eAng(u.b)}, which matches ∠${eAng(u.a)} = ${u.v}°: matching angles of congruent triangles are equal.`) }));
}
/* ---------- pick the congruent pair (the tool doesn't draw three at once) ---------- */
function cPick(level){
  const cs = pick(["SSS", "SAS", "AAS", "RHS"]);
  let T = null; for(let t = 0; t < 30 && !T; t++){ const c = eTriFor(cs); if(c && (cs !== "SAS" || c.b > c.c * Math.sin(c.A * Math.PI / 180) + 1.2)) T = c; }
  if(!T) return null;
  const mk0 = marksFor(cs, T), P0 = triPts(cs, T);
  /* the congruent one: the same facts, turned (and maybe flipped) */
  const turned = (P, mk) => { const m = Math.random() < .5, r = rnd(40, 150) * pick([1, -1]); return { P:GB.pose(P, r, m), mk }; };
  /* a decoy: one of its facts changed */
  const dec1 = (() => {
    const T2 = Object.assign({}, T);
    if(cs === "SSS") T2.a = T.a + pick([1, -1]);
    else if(cs === "SAS") T2.A = T.A + pick([10, -10]);
    else if(cs === "AAS") T2.a = T.a + pick([1, -1]);
    else T2.a = T.a + (T.a + 1 < T.c - 1.5 ? 1 : -1);
    return { T:T2, why:cs === "SSS" ? "one side is different" : cs === "SAS" ? "the angle is different" : cs === "AAS" ? "the side is a different length" : "the other side is a different length" };
  })();
  /* a decoy: the same numbers in the wrong places */
  const dec2 = (() => {
    if(cs === "SAS"){ /* the angle not between the sides: SSA */
      const lo = T.c * Math.sin(T.A * Math.PI / 180); if(T.b > lo + .8 && T.b < T.c) return { cs2:"SSA", T:{ A:T.A, c:T.c, a:T.b }, why:"the angle is not between the two sides (SSA)" };
      return null;
    }
    if(cs === "AAS"){ /* the side opposite a different angle */ return { cs2:"AAS", T:{ A:T.B, B:T.A, a:T.a, C:T.C }, sw:true, why:"the side is opposite a different angle" }; }
    if(cs === "RHS"){ /* the hypotenuse's length on a shorter side */ const h = T.c, a = T.a; return { cs2:"RHSleg", T:{ a, b:h }, why:"the longer length is not the hypotenuse" }; }
    return null;
  })();
  const ptsOf = (cs2, T2) => cs2 === "RHSleg" ? [[0, 0], [T2.a, 0], [0, T2.b]] : triPts(cs2, T2);
  const L0 = ["A", "B", "C"], nm = [L3(), null, null];
  let names = shuffle([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"]]).slice(0, 3);
  const cand = [{ P:P0, mk:mk0, ok:true, why:"the same facts, turned" }, { P:triPts(cs, dec1.T), mk:marksFor(cs, dec1.T), ok:false, why:dec1.why }];
  if(dec2){
    let mk2;
    if(dec2.cs2 === "SSA") mk2 = { sides:{ 0:vsN(dec2.T.c), 1:vsN(dec2.T.a) }, angs:{ 0:{ lab:`${dec2.T.A}°`, n:1 } } };
    else if(dec2.cs2 === "RHSleg") mk2 = { sides:{ 0:vsN(dec2.T.a), 2:vsN(dec2.T.b) }, ra:0 };
    else mk2 = { sides:{ 1:vsN(dec2.T.a) }, angs:{ 0:{ lab:`${dec2.T.A}°`, n:1 }, 1:{ lab:`${dec2.T.B}°`, n:2 } } };
    cand.push({ P:ptsOf(dec2.cs2, dec2.T), mk:mk2, ok:false, why:dec2.why });
  } else {
    const T3 = Object.assign({}, T); if(cs === "SSS") T3.b = T.b + pick([1, -1]); else T3.c = T.c + 1;
    cand.push({ P:triPts(cs, T3), mk:marksFor(cs, T3), ok:false, why:cs === "SSS" ? "one side is different" : "a side is different" });
  }
  const order = shuffle([0, 1, 2]);
  const list = [{ P:P0, names:L0, sides:mk0.sides, angs:mk0.angs, ra:mk0.ra, cap:"" }].concat(order.map((ci, j) => {
    const c = cand[ci], tw = turned(c.P, c.mk), nmj = names[j];
    /* the marks move with the corners; the ra index stays with its corner */
    return { P:tw.P, names:nmj, sides:c.mk.sides, angs:c.mk.angs, ra:c.mk.ra, cap:"" };
  }));
  const pic = GB.tris(list, { W:620, H:200, aria:"△ABC and three other triangles with their marks" });
  const opts = order.map((ci, j) => TRI(names[j].join("")));
  const right = order.indexOf(0);
  return MC({ cat:"ct-pick", q:`Which triangle is congruent to △ABC?`, pic, opts, right, keep:true, row:true, wide:true,
    whys:order.map(ci => cand[ci].ok ? null : `Not ${TRI(names[order.indexOf(ci)].join(""))}: ${cand[ci].why}.`),
    why:() => `${TRI(names[right].join(""))} has the same facts as △ABC (${cs}), turned${list[right + 1] ? "" : ""}: ${E_CN[cs]} match, so they are congruent. ` + order.filter(ci => !cand[ci].ok).map(ci => `${TRI(names[order.indexOf(ci)].join(""))}: ${cand[ci].why}.`).join(" ") });
}
/* ---------- spot the mistake ---------- */
function cMis(level){
  const kind = pick(LVN[level] <= 1 ? ["aaa", "order", "ssa"] : ["aaa", "order", "ssa", "rhs"]);
  const who = pick(NAMESP);
  if(kind === "order"){
    const g = gen2c(3), R = g.R, ans = R.lab, bad = [ans[0], ans[2], ans[1]];
    return MC(Object.assign(model2c(g, "two"), { cat:"ct-mis", pic:pic2c(g), q:`The two triangles are congruent. ${who} wrote ${TRI(R.L.join(""))} ≡ ${TRI(bad.join(""))}. What went wrong?`,
      opts:[`The corners aren't in matching order: ${PTN(R.L[1])} matches ${PTN(ans[1])}, not ${PTN(bad[1])}`, "Nothing: any order is fine", "The ≡ should be ~", "The second triangle should be named first"], two:true,
      why:() => `Matching corners: ${R.L.map((l, i) => `${l} with ${ans[i]}`).join(", ")}, so ${TRI(R.L.join(""))} ≡ ${TRI(ans.join(""))}. The order says which parts are equal.` }));
  }
  const cs = kind === "aaa" ? "AAA" : kind === "ssa" ? "SSA" : "RHS";
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  const mk = marksFor(cs, T), P = triPts(cs, T), L2 = L3();
  const pic = GB.tris([{ P, names:["A", "B", "C"], sides:mk.sides, angs:mk.angs, ra:mk.ra }, { P:GB.pose(P, rnd(50, 140), Math.random() < .5), names:L2, sides:mk.sides, angs:mk.angs, ra:mk.ra }],
    { W:520, H:190, aria:"Two triangles with their marks" });
  if(kind === "aaa") return MC({ cat:"ct-mis", pic, q:`${who} says: "All three angles match, so the triangles are congruent (AAA)." What went wrong?`,
    opts:["AAA only shows they are the same shape (similar): they could be different sizes", "Nothing: AAA is a test for congruence", "Only two angles need to match, so it should be AA", "Angles never help: you need three sides"], two:true,
    why:() => `Three angles fix the shape but not the size. AAA is a test for similar triangles, not congruent ones: for congruent triangles we need a side as well (AAS).` });
  if(kind === "ssa") return MC({ cat:"ct-mis", pic, q:`${who} says: "Two sides and an angle match, so the triangles are congruent (SAS)." What went wrong?`,
    opts:["The angle is not between the two sides (SSA), and two different triangles could fit", "Nothing: SAS is a test", "It should be ASS, not SAS", "The sides need to be in the same ratio"], two:true,
    why:() => `For SAS the angle must be between the two sides. Here it isn't: that's SSA, and two different triangles can fit those facts, so it isn't a test.` });
  /* RHS: the hypotenuse is the side opposite the right angle */
  return MC({ cat:"ct-mis", pic, q:`${who} says: "Both have a right angle, the hypotenuses are ${vsN(T.c)} cm and one other side is ${vsN(T.a)} cm, so they are congruent." Is ${who} right?`,
    opts:["Yes: RHS (right angle, hypotenuse, side)", "No: RHS needs the two shorter sides", "No: you need all three sides", "No: right angles don't count"], two:true,
    why:() => `RHS: a right angle, the hypotenuse (the side opposite the right angle) and one other side. All three match, so the triangles are congruent.` });
}
