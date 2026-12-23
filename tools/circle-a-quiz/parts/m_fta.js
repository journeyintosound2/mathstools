/* Follow the Arc's engine, and what both Angles on an Arc and Cyclic Quadrilaterals use */
const F2 = ENG.fta;
const X2 = () => F2.LV("x", "cUnk");
/* angles written with x */
function algSlips(q){
  const [a, b] = q.e1, [c, d] = q.e2, eq = (A, B) => A ? B / A : NaN, out = [], add = (x, msg) => { if(isFinite(x) && x > 0 && Math.abs(x - q.x) > .03) out.push({ x, msg }); };
  if(q.k === "cc"){ add(eq(a - c, d - b), "You made the two angles equal. The angle at the centre is twice the other one."); add(eq(2 * a - c, d - 2 * b), "You doubled the wrong one. The angle at the centre is the bigger angle: it is twice the angle at the circumference."); add(eq(a + c, 180 - b - d), "They don’t add to 180°: the angle at the centre is twice the angle at the circumference."); add(eq(a - 2 * c, d - b), "Double the whole angle: 2 multiplies both terms in the brackets."); }
  if(q.k === "same"){ add(eq(a + c, 180 - b - d), "Angles standing on the same arc are equal. They don’t add to 180°."); add(eq(a - 2 * c, 2 * d - b), "Both angles are at the circumference, so neither is twice the other."); }
  if(q.k === "cyc"){ add(eq(a - c, d - b), "You made them equal. Opposite angles of a cyclic quadrilateral add to 180°."); add(eq(a + c, 360 - b - d), "Opposite angles add to 180°, not 360°."); add(eq(a + c, 90 - b - d), "Opposite angles add to 180°, not 90°."); }
  if(q.k === "semi"){ add(eq(a + c, 180 - b - d), "The three angles add to 180°, and the right angle takes 90° of that. These two add to 90°."); add(eq(a - c, d - b), "Those two angles don’t have to be equal. With the right angle, they add to 180°."); }
  return out;
}
function algItem(cat, level, k){
  let q; for(let i = 0; i < 400; i++){ q = F2.makeAlg(); if(q.k === k) break; }
  q.tab = 5; const R = F2.derive(q); R.algSlips = algSlips(q);
  return FIND({ cat, eng:"fta", level, mq:q, R, key:"alg" + k, view:"Angles with x in them", q:`${wq(R.words)} Find the value of ${LT("x")}.${R.chain[0].key === "ACB" ? " Work one step at a time, with a reason for each." : " Give the reason you used for the equation."}` });
}
