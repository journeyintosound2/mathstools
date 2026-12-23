/* =====================================================================
   PRODUCTS OF LENGTHS — the makers (Same Product's engine). One rule for
   every question: each length starts at the point where the lines meet.
   At Sweet and Mild the equation is chosen first, with its reason, and
   marked by itself; then the length. The wrong equations are the ones
   students write: outside × inside, the parts paired across the chords,
   sums instead of products. From Medium nobody offers the equation.
   Quadratic equations come only at Spicy.
   ===================================================================== */
const eqm = s => `<span class="eqm">${itX(String(s).replace(/ /g, "\u00a0")).replace(/²/g, '<sup>2</sup>')}</span>`;
const farOff = (x, y) => Math.abs(x - y) / Math.max(1, Math.abs(x), Math.abs(y)) > .05;
const M_IN = (n, b) => `AB starts at A, not at P. Every length starts at P, so PA goes with PB = ${b}.`;
/* every equation for a question: [id, words, the length it would give, why it is wrong]. The first is right */
function eqsFor(q){
  const { a, b, c, d } = q, m = b - a, k = d - c, t = Math.sqrt(a * b), sum = "The products are equal, not the sums.";
  if(q.fam === "ch"){ const X = q.find === "CD" ? "PD" : "x", cross = "Each product is the two parts of one chord: PA × PB, and PC × PD.";
    return [["ok", `${c} × ${X} = ${a} × ${b}`, d], ["mis", `${a} × ${X} = ${b} × ${c}`, b * c / a, cross], ["sum", `${c} + ${X} = ${a} + ${b}`, a + b - c, sum], ["mis2", `${b} × ${X} = ${a} × ${c}`, a * c / b, cross]]; }
  if(q.fam === "half") return [["ok", `x² = ${a} × ${b}`, t], ["sum", `2x = ${a} + ${b}`, (a + b) / 2, sum + " PC and PD are both x, so their product is x²."], ["dbl", `2x = ${a} × ${b}`, a * b / 2, "PC and PD are both x, and x × x is x², not 2x."], ["sq", `x² = ${a}² + ${b}²`, Math.hypot(a, b), "That is Pythagoras’ theorem, and there is no right-angled triangle here."]];
  if(q.fam === "sec" && q.find === "PD") return [["ok", `${c} × x = ${a} × ${b}`, d], ["in", `${c} × x = ${a} × ${m}`, a * m / c, M_IN(m, b)], ["mis", `${a} × x = ${b} × ${c}`, b * c / a, "Each product is for one secant: PA × PB, and PC × PD."], ["sum", `${c} + x = ${a} + ${b}`, a + b - c, sum]];
  if(q.fam === "sec") return [["ok", `${c}(${c} + x) = ${a} × ${b}`, k], ["in", `${c} × x = ${a} × ${m}`, a * m / c, `That is outside part × inside part. Every length starts at P: PB = ${b} and PD = ${c} + x.`], ["part", `${c} × x = ${a} × ${b}`, d, `x is only the part inside the circle. All the way from P to D is ${c} + x.`], ["sum", `${c} + x = ${a} + ${m}`, b - c, "That says PD = PB. The products are equal, not the lengths."]];
  if(q.find === "PT") return [["ok", `x² = ${a} × ${b}`, t], ["in", `x² = ${a} × ${m}`, Math.sqrt(a * m), M_IN(m, b)], ["dbl", `2x = ${a} × ${b}`, a * b / 2, "The tangent is used twice in a product: x × x is x², not 2x."], ["sq", `x² = ${a}² + ${m}²`, Math.hypot(a, m), "That is Pythagoras’ theorem, and there is no right-angled triangle here."]];
  return [["ok", `${a}(${a} + x) = ${t}²`, m], ["in", `${a} × x = ${t}²`, t * t / a, `x is only the part inside the circle. All the way from P to B is ${a} + x.`], ["dbl", `${a}(${a} + x) = 2 × ${t}`, 2 * t / a - a, `The tangent is squared: ${t}² is ${t} × ${t}, not 2 × ${t}.`], ["sum", `${a} + x = ${t}`, t - a, "That says PB = PT. The products are equal, not the lengths."]];
}
/* which chain step the equation goes with, and which lengths are typed */
const P_ROWS = { "ch:PD":["PD", ["PD"]], "ch:CD":["PD", ["PD", "CD"]], "half":["PC", ["PC"]], "sec:PD":["PD", ["PD"]], "sec:CD":["PD", ["CD"]], "tan:PT":["PT", ["PT"]], "tan:AB":["PB", ["AB"]] };
const P_CAT = { ch:"pr-ch", half:"pr-half", arch:"pr-rad", sec:"pr-sec", tan:"pr-tan", tanX:"pr-two", two:"pr-two" };
const P_VIEW = { ch:"Two chords that cross", half:"A chord cut in half", arch:"A diameter and a chord", sec:"Two secants from P", tan:"A tangent and a secant", tanX:"Two products", two:"Two circles, two tangents" };
/* every length starts at P: what the right equation still lets go wrong */
function lenSlips(q){
  const { a, b, c, d } = q, N = a * b, S0 = {}, put = (k, x, msg) => { (S0[k] = S0[k] || []).push({ x, msg }); };
  if(q.fam === "ch"){ put("PD", N, `That is the product. Divide it by PC.`); put("CD", d, "That is only PD. The question asks for the whole chord CD."); put("CD", a + b, "That is AB. The two chords don’t have to be the same length."); }
  if(q.fam === "half"){ put("PC", N, "That is x². Take the square root."); put("PC", N / 2, "x² means x × x. Take the square root; don’t halve."); }
  if(q.fam === "sec"){ if(q.find === "PD"){ put("PD", N, "That is the product. Divide it by PC."); put("PD", d - c, "That is only the part inside the circle. x goes all the way from P to D."); }
    else if(q.find === "CD"){ put("CD", d, "That is PD, all the way from P to D. x is only the part inside the circle."); put("CD", N, "That is the product. Divide it by PC, then take off PC."); }
    else { put("r", d - c, "That is the diameter CD. The radius is half of it."); put("r", d / 2, "That is half of PD. Take off the part outside the circle first: the diameter is CD."); put("PD", a * (b - a) / c, `AB starts at A, not at P: PB = ${a} + ${b - a} = ${b}.`); put("PD", d - c, "That is CD, the part inside the circle. PD goes all the way from P."); } }
  if(q.fam === "tan"){ const t = Math.sqrt(N);
    if(q.find === "PT"){ put("PT", N, "That is x². Take the square root."); put("PT", N / 2, "x² means x × x. Take the square root; don’t halve."); }
    else { put("AB", b, "That is PB, all the way from P to B. x is only the part inside the circle."); put("AB", N, "That is the square of the tangent. Divide it by PA, then take off PA."); put("PB", b - a, "That is only the part inside the circle. PB goes all the way from P to B."); put("PB", t * t, "That is the square of the tangent. Divide it by PA."); put("PB", 2 * t / a, `The tangent is squared: ${V(t)}² is ${V(t)} × ${V(t)}, not 2 × ${V(t)}.`); put("r", b - a, "That is the diameter AB. The radius is half of it."); put("r", b / 2, "That is half of PB. Take off the part outside the circle first: the diameter is AB."); } }
  return S0;
}
const intOK = q => ["a", "b", "c", "d"].every(k => q[k] == null || Number.isInteger(q[k]));
function makeP(tab, code, num, ok){ let q = null; for(let i = 0; i < 400; i++){ q = P4.makeUse(tab, code, { num:num || "whole" }); if(!ok || ok(q)) return q; } return q; }
/* the equation first (Sweet, Mild), or the length with its reason */
function pLen(level, code){
  const n = { sweet:3, mild:4 }[level], tab = code.startsWith("sec") ? 2 : code.startsWith("tan") ? 3 : 1, num = level === "spicy" ? "any" : "whole";
  const q = makeP(tab, code, num, z => { if(!intOK(z)) return false; const L = eqsFor(z), r = L[0][2]; return L.slice(1).every((e, i) => farOff(e[2], r) && L.slice(i + 2).every(f => farOff(e[2], f[2]))) && (level !== "sweet" || z.a * z.b <= 80); });
  if(level === "sweet") q.rot = tab === 1 ? pick([0, 12, -14]) : pick([0, 0, 8, -8]);
  const R = P4.derive(q), [ek, rows] = P_ROWS[code], L = eqsFor(q), S0 = lenSlips(q), fin = rows[rows.length - 1]; R.fam = q.fam;
  const o = { cat:P_CAT[q.fam], level, mq:q, R, key:"len" + code, view:P_VIEW[q.fam], slips:S0 };
  if(n){
    Object.assign(o, { eq:{ key:ek, ok:"ok", opts:L.slice(0, n).map(e => [e[0], eqm(e[1]), e[2] > 0 ? (code === "ch:CD" ? e[2] + q.c : e[2]) : null, e[3] || ""]), ask:"Which equation is right?" }, only:rows, tail:"" });
    const it = FINDP(o); it.steps[0].rows.forEach(r => { if(!r.eq) r.hint = r.key === fin && rows.length > 1 ? "CD is made of its two parts, PC and PD." : "The equation is right. Solve it again, one step at a time."; });
    return it;
  }
  /* no equation is offered: the slips still know which one was used */
  const at = { "sec:CD":"CD", "tan:AB":"AB" }[code] || rows[0]; S0[at] = (S0[at] || []).concat(L.slice(1).filter(e => e[2] > 0).map(e => ({ x:e[2], msg:e[3] })));
  Object.assign(o, { only:{ "sec:CD":["PD", "CD"], "tan:AB":["PB", "AB"] }[code] || rows });
  if(code === "sec:CD") S0.PD = (S0.PD || []).concat([{ x:q.a * (q.b - q.a) / q.c, msg:M_IN(0, q.b) }, { x:q.d - q.c, msg:"That is CD, the part inside the circle. PD goes all the way from P." }]);
  return FINDP(o);
}
/* the radius: a diameter and a chord, a secant or a tangent with the line through the centre */
function pRad(level, code){
  code = code || pick(["arch", "sec:r", "tan:r"]);
  const q = makeP(code === "arch" ? 1 : code === "sec:r" ? 2 : 3, code, "whole"), R = P4.derive(q), o = { cat:"pr-rad", level, mq:q, R, key:code + (q.arch ? "a" : ""), view:code === "arch" ? "A diameter and a chord" : "The line through the centre", slips:lenSlips(q) }; R.fam = q.fam;
  if(code === "arch"){ const c0 = q.w / 2, b0 = c0 * c0 / q.h, r0 = (q.h + b0) / 2; Object.assign(o, { only:["PC", "PB", "r"], names:{ PC:"PC", r:"the radius" }, slips:{ PC:[{ x:q.w, msg:"That is the whole chord. AB goes through the centre at right angles to CD, so it cuts CD in half." }], PB:[{ x:q.w * q.w / q.h, msg:"That uses the whole chord twice. The two parts of CD are PC and PD." }, { x:c0 * c0, msg:"That is the product. Divide it by PA." }, { x:2 * c0 - q.h, msg:"The products are equal, not the sums." }], r:[{ x:q.h + b0, msg:"That is the diameter AB. The radius is half of it." }, { x:b0 / 2, msg:"PB isn’t the whole diameter. Add PA first." }, { x:b0, msg:"That is PB. The diameter is PA + PB." }] } }); void r0; }
  else Object.assign(o, { only:[code === "sec:r" ? "PD" : "PB", "r"], names:{ r:"the radius" } });
  return FINDP(o);
}
/* two products, one after the other */
function pTanX(level){
  const q = makeP(5, "tanX", "whole"), R = P4.derive(q), f = q.b - q.a - q.e, S0 = lenSlips(Object.assign({}, q, { fam:"tan", find:"AB" })); R.fam = "tanX";
  return FINDP({ cat:"pr-two", level, mq:q, R, only:["PB", "KB", "KD"], key:"tanX", view:"Two products",
    slips:{ PB:S0.PB, KB:[{ x:q.b - q.a, msg:"That is AB. Take AK off as well." }, { x:q.b - q.e, msg:"Take PA off as well: PB starts at P." }, { x:q.b, msg:"That is PB. KB is only the last part of it." }], KD:[{ x:q.g * f / q.e, msg:"Each product is the two parts of one chord: AK × KB, and CK × KD." }, { x:q.e * f, msg:"That is the product. Divide it by CK." }, { x:q.e + f - q.g, msg:"The products are equal, not the sums." }] } });
}
function pTwo(level){
  const q = makeP(5, "two", level === "spicy" ? "any" : "whole"), R = P4.derive(q), N = q.a * q.b; R.fam = "two";
  return FINDP({ cat:"pr-two", level, mq:q, R, only:["PT", "PS"], key:"two", view:"Two circles, two tangents", tail:` Give the reason for ${LT("x")}.`,
    slips:{ PT:[{ x:Math.sqrt(q.a * (q.b - q.a)), msg:M_IN(0, q.b) }, { x:N, msg:"That is x². Take the square root." }, { x:N / 2, msg:"x² means x × x. Take the square root; don’t halve." }], PS:[{ x:N, msg:"That is y². Take the square root." }] } });
}
/* lengths written with x: linear at Medium, quadratic at Spicy */
function pAlg(level, k2){
  k2 = k2 || (level === "spicy" ? pick(["chQ", "secQ", "tanQ"]) : "chL");
  let q; for(let i = 0; i < 600; i++){ q = P4.makeUse(5, "alg", {}); if(q.k2 === k2) break; }
  const R = P4.derive(q), { x, k } = q, sum = `x + ${k}`, len = [], t = Math.sqrt(x * (x + k)), S0 = [], add = (y, msg) => { if(isFinite(y) && y > 0 && Math.abs(y - x) > .03) S0.push({ x:y, msg }); };
  R.fam = "alg";
  if(k2 === "chL"){ len.push("PA = x", `PB = ${q.a}`, `PC = ${q.c}`, `PD = ${sum}`); add(q.a * q.c / 1 - k, "Multiply the two parts of the same chord: PA × PB, and PC × PD."); add(k / (q.a - q.c), `Multiply out the brackets: ${q.c} × (${sum}) is ${q.c}x + ${q.c * k}.`); add(q.c + k - q.a, "The products are equal, not the sums."); }
  if(k2 === "chQ"){ len.push("PA = x", `PB = ${sum}`, `PC = ${q.c}`, `PD = ${q.d}`); add(q.c * q.d / (k + 1), `x(${sum}) is x² + ${k}x, not ${k + 1}x: this is a quadratic equation.`); }
  if(k2 === "secQ"){ len.push("PA = x", `AB = ${k}`, `PC = ${q.c}`, `CD = ${q.d - q.c}`); add(q.c * (q.d - q.c) / k, "That is outside part × inside part. Every length starts at P: PB is " + sum + "."); add(q.c * q.d / k, "AB starts at A, not at P. PB is " + sum + "."); }
  if(k2 === "tanQ"){ len.push("PA = x", `AB = ${k}`, `PT = ${V(t)}`); add(t * t / k, "AB starts at A, not at P. PB is " + sum + "."); add(t - k, `The products are equal, not the lengths: PT² = PA × PB.`); }
  add(x + k, `That is ${sum}. x is the shorter length, PA.`);
  R.algSlips = S0;
  return FINDP({ cat:k2 === "chL" ? "pr-alg" : "pr-quad", level, mq:q, R, only:["alg"], key:"alg" + k2, view:"Using x",
    q:`${wq(`${R.words} ${len.slice(0, -1).join(", ")} and ${len[len.length - 1]}.`)} Write an equation, then find the value of ${LT("x")}. Give the reason you used for the equation.` });
}
/* ---------------- which equation? with letters, any names ---------------- */
const CNF = { ch:x => `Chords ${x.A}${x.B} and ${x.C}${x.D} cross at ${x.P}.`, sec:x => `One secant from ${x.P} cuts the circle at ${x.A} and ${x.B}. Another cuts it at ${x.C} and ${x.D}.`, tan:x => `${x.P}${x.T} is a tangent, touching the circle at ${x.T}. A secant from ${x.P} cuts the circle at ${x.A} and ${x.B}.` };
function askP(t, conf, ok){ let x; for(let i = 0; i < 200; i++){ x = P4.makeAsk(t, conf, { num:"whole" }); if(x.t === t && (!ok || ok(x))) break; } const mq = { tab:4, kind:"ask", items:[x] }, R = P4.derive(mq); return { x, mq, R, w:stepWords("spr", mq, R, "a0"), pic:ePic("spr", mq, R, "n0", { H:290 }) }; }
const EQ_WHY = { w1:c => c === "tan" ? "The tangent is used twice in the product: that is its square, not 2 ×." : "Each product is for one line: both of its lengths start at the point where the lines meet.", w2:() => "The products are equal, not the sums.", w3:() => "Every length starts at the point where the chords cross." };
function pEq(level, conf){
  conf = conf || pick(["ch", "sec", "tan"]);
  const { x, mq, R, w, pic } = askP("eq", conf), whyOf = k => k === "ok" ? null : k === "in" ? `${x.nm.A}${x.nm.B} doesn’t start at ${x.nm.P}. Every length starts at ${x.nm.P}.` : k === "w1" ? EQ_WHY.w1(conf) : k === "w2" ? (conf === "ch" ? EQ_WHY.w2() : `${x.nm.A}${x.nm.B} doesn’t start at ${x.nm.P}. Every length starts at ${x.nm.P}.`) : EQ_WHY.w3();
  const L = x.o.slice().sort((a, b) => (a[0] === "ok" ? -1 : 0) - (b[0] === "ok" ? -1 : 0));
  return MC({ cat:"pr-eq", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`${CNF[conf](x.nm)} Which equation is true?`, pic, opts:L.map(o => eqm(o[1])), whys:L.map(o => whyOf(o[0])), two:true, key:"eq" + conf, view:"Where do the lines meet?",
    n0T:"Where do the lines meet?", hint0:`The lines meet at ${x.nm.P}. Put a finger on ${x.nm.P}: every length in the equation starts there and ends on the circle.`, why:() => w.tip });
}
/* which length goes with PA? */
function pWhole(level){
  const { x, mq, R, w, pic } = askP("len", pick(["sec", "tan"])), { A, B, P } = x.nm, { a, b } = x.n, m = b - a;
  return MC({ cat:"pr-eq", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`${CNF[x.conf](x.nm)} ${P}${A} = ${a} cm and ${A}${B} = ${m} cm. In the equation, which length is ${P}${A} multiplied by?`, pic,
    opts:[`${P}${B} = ${b} cm, all the way from ${P} to ${B}`, `${A}${B} = ${m} cm, the part inside the circle`, x.conf === "sec" ? `${P}${x.nm.D}, all the way along the other secant` : `${P}${x.nm.T}, the tangent`], whys:[null, `${A}${B} starts at ${A}. Every length in the equation starts at ${P}.`, x.conf === "sec" ? "Each product is for one secant: its outside part times its whole length." : "The tangent has a product of its own: it is multiplied by itself."], key:"whole" + x.conf, view:"The whole length",
    n0T:"The whole length", hint0:`Put a finger on ${P} and go along the secant. Where does it meet the circle the second time?`, why:() => w.tip });
}
/* can we use the equation here? */
function pCan(level){
  const { x, mq, R, w, pic } = askP("can", pick(["ch", "sec", "tan", "ch"])), n = x.nm, f = x.conf === "tan" ? `${n.P}${n.T}² = ${n.P}${n.A} × ${n.P}${n.B}` : `${n.P}${n.A} × ${n.P}${n.B} = ${n.P}${n.C} × ${n.P}${n.D}`;
  return MC({ cat:"pr-can", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`Look at where each line ends. Is it true that <span class="nw">${eqm(f)}</span>?`, pic, opts:["Yes: every length goes to the circle", "No: one of the lengths stops before the circle", "No: the two lines aren’t the same length"], right:x.why === "yes" ? 0 : 1, whys:["One of these points isn’t on the circle.", null, "The lines don’t have to be the same length."], keep:true, key:"can" + x.why + x.conf, view:"Can we use it?",
    n0T:"Where does each line end?", hint0:`Every length in the equation goes from ${n.P} to a point on the circle. Check each end.`, why:() => w.tip });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_PR = [
  { t:"Chords AB and CD of a circle cross at P. PA × PB = PC × PD.", a:0, y:"△PAD and △PCB are similar, and matching sides are in the same ratio. That gives equal products.", tab:1, l:0 },
  { t:"When two chords of a circle cross, they cut each other in half.", a:1, y:"Only when both of them are diameters. Then they cross at the centre.", l:0 },
  { t:"PT is a tangent and a secant from P cuts the circle at A and B. PT² = PA × PB.", a:0, y:"The square of the tangent is equal to the product of the two distances along the secant.", tab:3, l:0 },
  { t:"A secant from P cuts the circle at A, then at B. PB is the part of the secant inside the circle.", a:2, y:"The part inside the circle is AB. PB goes all the way from P to the far point.", l:0 },
  { t:"Chords AB and CD of a circle cross at P. PA + PB = PC + PD.", a:1, y:"That says that the two chords are the same length. The products are always equal; the sums aren’t.", tab:1, l:1 },
  { t:"Two secants from P cut the circle at A and B, and at C and D. PA × AB = PC × CD.", a:1, y:"Only when PA = PC. The equal products are PA × PB and PC × PD: every length starts at P.", tab:2, l:1 },
  { t:"PT is a tangent and a secant from P cuts the circle at A, then at B. PT is longer than PA and shorter than PB.", a:0, y:"PT × PT = PA × PB, so PT is between the two of them.", tab:3, l:1 },
  { t:"P is a point inside a circle. The product PA × PB is the same for every chord AB through P.", a:0, y:"Any two of those chords cross at P, so their products are equal.", tab:1, l:1 },
  { t:"PT is a tangent and a secant from P cuts the circle at A and B. PT is halfway between PA and PB.", a:2, y:"PT² = PA × PB. A length halfway between them would have a larger square, because PA and PB are different.", tab:3, l:2 },
  { t:"P is outside a circle. If P moves further from the centre, PA × PB for a secant from P gets bigger.", a:0, y:"PA × PB = PT², and the tangent PT gets longer as P moves away.", tab:3, l:2 },
  { t:"Chords AB and CD of a circle cross at P. △PAD and △PCB are congruent.", a:1, y:"They are always similar. They are congruent only when PA = PC.", tab:1, l:2 },
  { t:"AB and CD cross at P, and PA × PB = PC × PD. The points A, B, C and D are on one circle.", a:0, y:"The circle through A, B and C meets the line CP again at a point that makes the products equal, and there is only one such point: D.", l:3 }
];
const pTrue = level => trueItem("pr-true", "spr", TRUE_PR, level);
/* ---------------- spot the mistake ---------------- */
const POOL_PR = { ins:"The part inside the circle was used instead of the whole length from P", pair:"The parts of different chords were multiplied together", sum:"The lengths were added, but it is the products that are equal", part:"The last step is missing: that is the whole length from P, not the part inside", root:"The square was halved instead of taking the square root" };
function pMis(level){
  const k = pick(level === "mild" ? ["ins", "pair", "sum", "part"] : ["ins", "part", "root", "pair", "ok"]), num = { num:"whole" }, get = (tab, code, ok) => { const q = makeP(tab, code, "whole", z => intOK(z) && (!ok || ok(z))); return [q, P4.derive(q)]; };
  const o = { eng:"spr", right:k, pool:POOL_PR }; void num;
  if(k === "ins"){ const [q, R] = get(2, "sec:PD", z => farOff(z.a * (z.b - z.a) / z.c, z.d)), m = q.b - q.a, w = rd(q.a * m / q.c, 2); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part"], lines:[`${q.c} × x = ${q.a} × ${m} = ${q.a * m}`, `x ${Number.isInteger(q.a * m / q.c * 100) ? "=" : "≈"} ${V(w)} cm (secants from an external point)`], why:`AB = ${m} cm starts at A. Every length starts at P, so PA is multiplied by PB = ${q.a} + ${m} = ${q.b} cm.` }); }
  if(k === "pair"){ const [q, R] = get(1, "ch:PD", z => Number.isInteger(z.b * z.c / z.a) || Number.isInteger(z.b * z.c / z.a * 10)); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part", "ins"], pool:Object.assign({}, POOL_PR, { half:"P isn’t the midpoint, so the chords can’t be used", ten:"The product was divided by the wrong kind of length: a chord" }), lines:[`${q.a} × x = ${q.b} × ${q.c} = ${q.b * q.c}`, `x = ${V(q.b * q.c / q.a)} cm (intersecting chords)`], why:"PA and PB are the two parts of AB, so they are multiplied together. PC and PD are the two parts of CD." }); }
  if(k === "sum"){ const [q, R] = get(1, "ch:PD", z => z.a + z.b - z.c > 1); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part", "ins"], pool:Object.assign({}, POOL_PR, { half:"P isn’t the midpoint, so the chords can’t be used", ang:"The angle between the chords is needed first" }), lines:[`${q.c} + x = ${q.a} + ${q.b} = ${q.a + q.b}`, `x = ${q.a + q.b - q.c} cm (intersecting chords)`], why:"PA + PB is the whole chord AB. The two chords don’t have to be the same length; it is the products of their parts that are equal." }); }
  if(k === "part"){ const [q, R] = get(2, "sec:CD"); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "pair", "sum"], pool:Object.assign({}, POOL_PR, { rs:"The reason is wrong: these are chords, not secants" }), lines:[`${q.c} × PD = ${q.a} × ${q.b} = ${q.a * q.b}`, `x = ${q.d} cm (secants from an external point)`], why:`PD = ${q.d} cm is right, but it goes all the way from P. x is only CD.` }); }
  if(k === "root"){ const [q, R] = get(3, "tan:PT", z => (z.a * z.b) % 2 === 0); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["pair", "part", "sum"], pool:Object.assign({}, POOL_PR, { rs:"The reason is wrong: PT isn’t a tangent" }), lines:[`x² = ${q.a} × ${q.b} = ${q.a * q.b}`, `x = ${q.a * q.b / 2} cm (tangent and secant from an external point)`], why:"The equation is right. x² = x × x, so take the square root." }); }
  if(k === "ok"){ const [q, R] = get(2, "sec:CD"); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root"], lines:[`${q.c} × PD = ${q.a} × ${q.b} = ${q.a * q.b}, so PD = ${q.d} cm`, `x = ${q.d} − ${q.c} = ${q.d - q.c} cm (secants from an external point)`], why:"" }); }
  return misItem("pr-mis", o, level);
}
