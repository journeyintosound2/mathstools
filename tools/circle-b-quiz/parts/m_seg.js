/* =====================================================================
   THE ALTERNATE SEGMENT — the makers (Just Touching's engine). First
   which segment is the alternate one (clicked on the figure), which
   angle is equal to the one at the tangent, and whether the fact can be
   used at all. Then one step, two steps, the obtuse angle, the centre, a
   diameter, a parallel chord, a cyclic quadrilateral, x.
   ===================================================================== */
const ROTA = { sweet:[270], mild:[270, 90, 240, 300], medium:[270, 90, 240, 300, 0, 180], spicy:[270, 90, 240, 300, 0, 180] };
/* click the alternate segment */
function sSeg(level){
  const ob = level !== "sweet" && Math.random() < .5, v = rnd(46, 74), a = pick(ROTA[level]), s = pick([1, -1]), f0 = J.USE.alt1({ v, a, s, f:.5, find:"C" }).fig, n1 = ob ? "S" : "T";
  const fig = Object.assign({}, f0, { segs:f0.segs.filter(x => !(x[0] === "B" && x[1] === "C") && !(x[0] === "C")), lab:["S", "A", "T", "B"], ang:{ p:{ v:"A", a:n1, b:"B", val:ob ? 180 - v : v, show:"x", name:"" } }, len:{}, noO:false });
  const small = s > 0 ? { a0:a, a1:a + 2 * v } : { a0:a - 2 * v, a1:a }, big = s > 0 ? { a0:a + 2 * v, a1:a + 360 } : { a0:a, a1:a + 360 - 2 * v }, flip = Math.random() < .5, tap = flip ? [big, small] : [small, big], right = tap.indexOf(ob ? small : big);
  const E0 = J.onC(a + s * v), pts = Object.assign({}, f0.pts, ob ? { C:E0 } : {}); fig.pts = pts;
  const say = `The pink angle, ∠${n1}AB, is on one side of the chord AB. The alternate segment is the one on the other side of AB${ob ? ". Here it is the smaller one" : ""}.`;
  const R = ownR({ tab:2, fig, chain:[{ key:"seg", name:"seg", uses:[], title:"The alternate segment", seg:["A", "B", "C"], lines:[say], tip:say }] });
  return MC({ cat:"sg-seg", eng:"jt", mq:ownQ(2), R, same:true, stop:"given", start:"given", tap, q:`${J.SAT} Which segment is the <b>alternate segment</b> for ∠${n1}AB, the pink angle? Click it on the circle, or choose it here.`, pic:ePic("jt", ownQ(2), R, "given", { H:300, over:g => tapSVG(g, tap) }),
    opts:["segment 1", "segment 2"], right, keep:true, row:true, key:"seg" + (ob ? "ob" : ""), view:"The two segments", why:() => say });
}
/* which angle is equal to the pink one? */
function sWhich(level, t){
  t = t || pick(["alt", "rev", "four"]);
  let x; for(let i = 0; i < 60; i++){ x = J.makeAsk(t); if(level !== "sweet" || x.a === 270) break; }
  const mq = { tab:2, kind:"ask", items:[x] }, R = J.derive(mq), w = stepWords("jt", mq, R, "a0");
  const it = MC({ cat:"sg-which", eng:"jt", mq, R, same:true, stop:"n0", start:"n0", q:`ST is a tangent, touching the circle at ${x.v}. Which angle is equal to <span class="nw">${x.nm}</span>, the pink angle?`, pic:ePic("jt", mq, R, "n0", { H:300 }), opts:x.o.map(o => `∠${o}`), right:x.o.indexOf(x.ok), keep:true, row:true, key:"which" + t, view:"The chord, then the other side",
    hint0:t === "rev" ? "The pink angle stands on one of the chords. Which one? Now look for the angle between the tangent and that chord, on the other side of it." : "Find the chord first: it is one of the arms of the pink angle. Then look on the other side of that chord. Which angle there stands on it?", why:() => w.tip });
  return it;
}
/* can we use the fact here? */
function sCan(level){
  const x = J.makeAsk("can"), mq = { tab:2, kind:"ask", items:[x] }, R = J.derive(mq), w = stepWords("jt", mq, R, "a0");
  return MC({ cat:"sg-can", eng:"jt", mq, R, same:true, stop:"n0", start:"n0", q:`Can we use the angle in the alternate segment to say that <span class="nw">${x.nm} = ∠ACB</span>?`, pic:ePic("jt", mq, R, "n0", { H:300 }), opts:["Yes, we can", "No: ST isn’t a tangent", `No: ${x.nm} isn’t at the point of contact`], right:{ yes:0, sec:1, ver:2 }[x.why], keep:true, key:"can" + x.why, view:"Can we use it?",
    n0T:"The two angles", hint0:"Check three things. Is ST a tangent? Is one angle between the tangent and the chord, at the point of contact? Is the other one on the other side of that chord?", why:() => w.tip });
}
const S_CAT = { alt1:"sg-one", alt2:"sg-two", altOb:"sg-ob", altO:"sg-cen", altD:"sg-chain", altP:"sg-chain", altQ:"sg-chain", tanS:"sg-chain", ttc:"sg-chain", alg:"sg-alg" };
const S_TAB = { alt1:2, alt2:2, altOb:2, altO:2, altD:5, altP:5, altQ:5, tanS:5, ttc:5, alg:5 };
const S_VIEW = { alt1:"A tangent and a chord", alt2:"A tangent and a triangle", altOb:"Which segment?", altO:"The tangent and the centre", altD:"A tangent and a diameter", altP:"A tangent and a parallel chord", altQ:"A tangent and a cyclic quadrilateral", tanS:"A tangent and a line that cuts", ttc:"Two tangents and a point", alg:"Using x" };
function sUse(level, fam, want){
  const num = level === "spicy" ? "any" : "whole"; let q;
  for(let i = 0; i < 500; i++){ q = J.makeUse(S_TAB[fam], fam, { num }); if(!want || Object.keys(want).every(k => q[k] === want[k])) break; }
  if("a" in q && fam !== "alg" && fam !== "tanS" && (level === "sweet" || level === "mild")) q.a = pick(ROTA[level]);
  const R = J.derive(q), o = { cat:S_CAT[fam], level, mq:q, R, key:fam + (q.find || ""), view:S_VIEW[fam] };
  R.fam = fam;
  /* the angle at B is equal to the other angle at the tangent as well: that reason isn't offered as a wrong one */
  if(fam === "alt2" && q.find === "tri"){ noR(R, { x:["altS"] }); o.slips = { x:[{ x:q.v, msg:"∠TAB is equal to ∠ACB. x is at B." }] }; }
  if(fam === "alt2" && q.find === "two") o.slips = { x:[{ x:180 - q.v - q.m, msg:"That is the other one. x is at C, and it stands on the chord AB: so match it with ∠TAB." }], y:[{ x:q.v, msg:"That is the other one. y is at B, and it stands on the chord AC: so match it with ∠SAC." }] };
  if(fam === "altD") noR(R, { x:["altS"] });
  if(fam === "tanS") noR(R, { TAB:["line", "tri", "altS"] });
  if(fam === "altOb") o.slips = { x:[{ x:q.v, msg:"E is on the same side of AB as T, so ∠AEB isn’t in the alternate segment for ∠TAB. It is in the alternate segment for ∠SAB." }] };
  if(fam === "altO") o.slips = { AOB:[{ x:q.v, msg:"x is at the centre, so it is twice the angle at C." }] };
  if(fam === "alg"){ const [a, b] = q.e1, [c, d] = q.e2, eq = (A, B) => A ? B / A : NaN, S0 = [], add = (x, msg) => { if(isFinite(x) && x > 0 && Math.abs(x - q.x) > .03) S0.push({ x, msg }); };
    add(eq(a + c, 180 - b - d), "The angle between the tangent and the chord is equal to the angle in the alternate segment. They don’t add to 180°."); add(eq(2 * a - c, d - 2 * b), "“Twice” is for an angle at the centre. These two angles are equal."); add(eq(a - 2 * c, 2 * d - b), "“Twice” is for an angle at the centre. These two angles are equal."); add(eq(a + c, 90 - b - d), "The chord isn’t a radius, so these angles don’t add to 90°.");
    R.algSlips = S0; Object.assign(o, { only:["alg"], q:`${wq(R.words)} Find the value of ${LT("x")}. Give the reason you used for the equation.` }); }
  return FINDT(o);
}
const sAlg = level => sUse(level, "alg", { k:"alt" });
/* ---------------- always, sometimes or never ---------------- */
const TRUE_SG = [
  { t:"The angle between a tangent and a chord, at the point of contact, is equal to the angle in the alternate segment.", a:0, y:"The angle between a tangent and a chord at the point of contact is equal to the angle in the alternate segment.", tab:2, l:0 },
  { t:"The alternate segment is the larger of the two segments.", a:1, y:"It is the segment on the other side of the chord from the angle. For an acute angle that is the larger one; for an obtuse angle it is the smaller one.", tab:2, l:0 },
  { t:"The angle between a tangent and a chord at the point of contact is 90°.", a:1, y:"Only when the chord is a diameter.", l:0 },
  { t:"A tangent makes two angles with a chord at the point of contact. They add to 180°.", a:0, y:"They are side by side on a straight line, the tangent.", l:0 },
  { t:"The angle in the alternate segment changes when its vertex moves along the arc.", a:2, y:"Every angle in that segment stands on the same arc, so they are all equal.", tab:2, l:1 },
  { t:"The two angles that a tangent makes with a chord at the point of contact are equal.", a:1, y:"They add to 180°, so they are equal only when both are 90°. Then the chord is a diameter.", l:1 },
  { t:"SAT is a tangent and AB is a chord. ∠TAB is an angle in the alternate segment.", a:2, y:"∠TAB is between the tangent and the chord. The angle in the alternate segment has its vertex on the circle, on the other side of AB.", tab:2, l:1 },
  { t:"SAT is a tangent, AB is a chord and O is the centre. If ∠TAB is acute, ∠AOB is twice ∠TAB.", a:0, y:"∠TAB is equal to the angle in the alternate segment, and ∠AOB is twice that angle: both stand on the same arc AB.", l:2 },
  { t:"A, B and C are on a circle, and BC is parallel to the tangent at A. △ABC is isosceles.", a:0, y:"∠ABC is equal to one angle at the tangent (alternate angles, parallel lines) and ∠ACB is equal to the same one (alternate segment). So AB = AC.", l:2 },
  { t:"A, B and C are on a circle. The tangent at A is parallel to BC.", a:1, y:"Only when AB = AC.", l:2 },
  { t:"T and C are on opposite sides of the chord AB, and ∠TAB = ∠ACB. The line AT is a tangent.", a:0, y:"The tangent at A makes exactly this angle with AB on that side, and only one line through A does that.", l:3 }
];
const sTrue = level => trueItem("sg-true", "jt", TRUE_SG, level);
/* ---------------- spot the mistake ---------------- */
const POOL_SG = { ang:"The wrong angle of the triangle was used: it doesn’t stand on the chord AB", twice:"The angle was doubled, but the two angles are equal", sup:"The two angles were made to add to 180°, but they are equal", seg:"The angle isn’t in the alternate segment: it is on the same side of the chord as ∠TAB", rsn:"The answer is right, but the reason isn’t: alternate angles need parallel lines" };
function sMis(level){
  const k = pick(level === "mild" ? ["ang", "twice", "sup", "rsn"] : ["ang", "twice", "seg", "rsn", "ok", "seg"]);
  const use = (fam, want) => { let q; for(let i = 0; i < 400; i++){ q = J.makeUse(2, fam, { num:"whole" }); if(Object.keys(want).every(z => q[z] === want[z])) break; } q.a = pick(ROTA[level]); return [q, J.derive(q)]; };
  const o = { eng:"jt", right:k, pool:POOL_SG };
  if(["twice", "sup", "rsn", "ok"].includes(k)){
    const [q, R] = use("alt1", { find:"C" }), v = q.v;
    Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:k === "ok" ? [] : ["seg"], lines:k === "twice" ? [`x = 2 × ${v}° = ${2 * v}°`, "(angle in the alternate segment)"] : k === "sup" ? [`x = 180° − ${v}° = ${180 - v}°`, "(angle in the alternate segment)"] : k === "rsn" ? [`x = ∠TAB = ${v}°`, "(alternate angles)"] : [`x = ∠TAB = ${v}°`, "(angle in the alternate segment)"],
      why:k === "twice" ? "“Twice” is for an angle at the centre. Here the two angles are equal." : k === "sup" ? "The angle between the tangent and the chord is equal to the angle in the alternate segment." : k === "rsn" ? "There are no parallel lines here. “Alternate angles” and “the angle in the alternate segment” are two different facts." : "" });
  }
  if(k === "ang"){ let q, R; do { [q, R] = use("alt2", { find:"tri" }); } while(Math.abs(q.v - (180 - q.v - q.m)) < 4); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["seg", "rsn"], lines:[`x = ∠TAB = ${q.v}°`, "(angle in the alternate segment)"], why:"∠TAB is between the tangent and the chord AB, so it is equal to the angle that stands on AB: ∠ACB. x is at B." }); }
  if(k === "seg"){ const [q, R] = use("altOb", {}); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["ang", "rsn"], lines:[`x = ∠TAB = ${q.v}°`, "(angle in the alternate segment)"], why:"E is on the same side of AB as T. So x is in the alternate segment for the other angle, ∠SAB." }); }
  return misItem("sg-mis", o, level);
}
