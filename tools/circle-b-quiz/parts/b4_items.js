/* =====================================================================
   WHAT THIS FAMILY ADDS — the reasons, the slips and the hints for
   tangents, the alternate segment and products of lengths (after the
   shared c4_items.js), and small helpers for its question makers.
   ===================================================================== */
MODELSET.conv = false;
Object.assign(RSHORT, { tanR:"tangent ⊥ radius", tanEq:"tangents from an external point", tanBi:"OP bisects the angle", altS:"angle in the alternate segment", com:"line of centres, common chord", tou:"circles that touch",
  quad:"angle sum of a quadrilateral", triE:"exterior angle of a triangle", rhom:"diagonals of a rhombus", rect:"opposite sides of a rectangle", chP:"intersecting chords", secP:"secants, external point", tanP:"tangent and secant", perpB:"perpendicular from the centre", line:"angles on a straight line" });
Object.assign(USEIT, {
  tanR:"it is for a tangent and the radius to the point where it touches",
  tanEq:"it is for the lengths of the two tangents from the same point",
  tanBi:"it is for the line from the centre to the point where two tangents meet",
  altS:"it is for an angle between a tangent and a chord, and the angle on the other side of that chord",
  com:"it is for two circles that cross at two points",
  tou:"it is for two circles that touch at one point",
  quad:"it is for the four angles of a quadrilateral",
  rhom:"it is for a quadrilateral with four equal sides",
  rect:"it is for the sides of a rectangle",
  chP:"it is for two chords that cross inside the circle",
  secP:"it is for two secants from a point outside the circle",
  tanP:"it is for a tangent and a secant from the same point",
  alt:"it is for alternate angles, and those need a pair of parallel lines",
  vop:"it is for angles opposite each other where two lines cross",
  mss:"it is for the sides of similar triangles"
});
Object.assign(RCAT, { tanR:"cr-tan", tanEq:"cr-teq", tanBi:"cr-teq", altS:"cr-alt", com:"cr-two", tou:"cr-two", chP:"cr-chp", secP:"cr-sec", tanP:"cr-tanp", perpB:"cr-perp" });
/* wrong reasons that are really wrong, and tempting */
Object.assign(QCONF, { tanR:["semi", "tanEq", "altS"], perpB:["chP", "tanR", "secP"], pyth:ENG.jt ? ["tri", "tanEq", "com"] : ["chP", "tanP", "tri"], tri:["point", "iso", "altS"] });
/* two wrong reasons a tool leaves in that a careful student could defend here */
const noR = (R, o) => { R.chain.forEach(c => { if(o[c.key]) c.no = (c.no || []).concat(o[c.key]); }); return R; };

/* ---------------- slips ---------------- */
SLIPX.push((c, R, u, v, add) => {
  const L0 = c.u !== "°" && c.u !== "";
  if(c.r === "tanR" && u.length === 1 && !L0){ add(u[0], "That is ∠PAB. Together with x it makes the angle between the tangent and the radius."); add(180 - u[0], "The tangent and the radius make 90° there, not 180°."); }
  if(c.r === "tanEq" && L0 && u.length === 1){ add(u[0] * 2, "The two tangents from a point are equal: neither is twice the other."); add(u[0] / 2, "The two tangents from a point are equal: neither is half of the other."); }
  if(c.r === "quad" && u.length === 1){ add(u[0], "Those two angles aren’t equal. The four angles of OAPB add to 360°, and two of them are 90°."); add(360 - u[0], "Take off the two right angles as well: 360° − 90° − 90° − the angle you know."); add(270 - u[0], "There are two right angles in OAPB, one at A and one at B."); add(2 * u[0], "“Twice” is for an angle at the circumference. P is outside the circle."); add(u[0] / 2, "“Half” is for an angle at the circumference. P is outside the circle."); }
  if(c.r === "tanBi" && u.length === 1){ add(2 * u[0], "That is the whole angle between the two tangents. OP cuts it in half."); add(90 - u[0], "That is the angle at O. x is at P, on the other side of OP."); add(180 - u[0], "OP cuts the angle between the tangents in half, so the two halves are equal."); }
  if(c.r === "altS" && u.length === 1){ add(180 - u[0], "The angle in the alternate segment is equal to the angle between the tangent and the chord. They don’t add to 180°."); add(2 * u[0], "“Twice” is for an angle at the centre. These two angles are equal."); add(u[0] / 2, "“Half” is for an angle at the circumference and the angle at the centre. These two angles are equal."); add(90 - u[0], "A tangent makes 90° with a radius, but this is a chord."); }
  if(c.r === "line" && u.length === 1){ add(u[0], "The two angles are side by side on a straight line: they add to 180°."); add(360 - u[0], "Angles on a straight line add to 180°, not 360°."); add(90 - u[0], "Angles on a straight line add to 180°, not 90°."); }
  if(c.r === "com" && L0) add(2 * v, "That is the whole common chord. The line of centres cuts it in half.");
  if(c.r === "rhom" && u.length === 1){ add(u[0], "That is the whole distance OP. The diagonals of a rhombus cut each other in half."); }
  if(c.r === "rect" && u.length === 2){ add(u[0] + u[1], "Take the small radius from the large one: ON is what is left of OA."); add(u[1], "That is AN. ON is the rest of the radius OA."); }
  if(c.r === "triE" && u.length === 2){ add(180 - u[0] - u[1], "That is the third angle of the triangle. The exterior angle is the sum of the two angles you know."); u.forEach(x => add(x, "Add both of the opposite interior angles.")); }
  if(c.r === "iso" && u.length === 1 && c.p && c.p.tri === "PAB" && Math.abs(u[0] - v) > 1e-6) add((360 - u[0]) / 2, "The angles of a triangle add to 180°, not 360°.");
});

/* ---------------- a question to think about at each step ---------------- */
const nmOf = c => c.name || "it";
Object.assign(HINTS, {
  tanR:(c, R) => c.key === "x" ? "What size is the angle between the tangent PA and the radius OA? x is part of it." : c.key === "sq" ? "OE and OF are radii to two points of contact. What angles do they make with the sides?" : "The radius goes to the point where the tangent touches. What angle do a tangent and that radius make?",
  tanEq:(c, R) => R.alg ? "Both lengths go from P to where a tangent touches. How do they compare? Write that as an equation." : c.val == null ? "Two tangents come from the same point. How do their lengths compare?" : "Both tangents come from the same point. How do their lengths compare?",
  tanBi:() => "△OAP and △OBP are congruent. What does OP do to the angle between the tangents?",
  altS:(c, R) => R.alg ? "One angle is between the tangent and the chord. The other is in the shaded segment, on the other side of that chord. How do they compare? Write that as an equation." : "Find the chord first. One angle is between the tangent and that chord; the shaded segment is on the other side of the chord. How do the two angles compare?",
  quad:(c, R) => R.alg ? "OAPB is a quadrilateral. What do its four angles add to, and which two do you know already? Write that as an equation." : "OAPB is a quadrilateral. What do its four angles add to, and which ones do you know?",
  line:() => "SAT is a straight line. Which two angles side by side make it up?",
  com:c => c.u === "°" ? "OP is the line of centres and AB is the common chord. At what angle do they cross?" : "OP is the line of centres and AB is the common chord. What does OP do to AB?",
  tou:() => "The circles touch at one point. Where is that point on the line through the two centres?",
  rhom:() => "The circles are equal, so OA, AP, PB and BO are all the same length. What do you know about the diagonals of a shape like that?",
  rect:c => c.key === "ON" ? "ABPN is a rectangle. How long is AN? Then how much of the radius OA is left?" : "ABPN is a rectangle. Which side is opposite AB?",
  triE:c => `∠${c.p && c.p.tri === "PTA" ? "TAB" : "x"} is outside △${c.p ? c.p.tri : ""}, on a straight line. Which two angles of that triangle add to it?`,
  chP:(c, R) => R.alg ? "The chords cross at P. Multiply the two parts of each chord. How do the products compare? Write that as an equation." : "Two chords cross here. Multiply the two parts of one chord. What do you know about the two parts of the other?",
  secP:(c, R) => R.alg ? "Every length starts at P: outside part × whole length, for each secant. Write that as an equation." : "Every length starts at P. For each secant, multiply the outside part by the whole length.",
  tanP:(c, R) => R.alg ? "Every length starts at P. The tangent is used twice. Write that as an equation." : "Every length starts at P. The tangent is used twice; the secant gives its outside part and its whole length.",
  perpB:() => "AB goes through the centre, and it is perpendicular to CD. What does it do to CD?",
  pyth:(c, R) => R.pyT && R.pyT[c.key] || "There is a right-angled triangle here. Which side is its hypotenuse, and which two lengths do you know?"
});
Object.assign(HINTK, {
  PB:() => "PB starts at P and goes to the far point, B. Which two lengths make it?",
  CD:(c, R) => R.fam === "ch" ? "The question asks for the whole chord." : "You know how far it is from P to D. x is only the part inside the circle.",
  AB:(c, R) => R.fam === "comE" ? "M is the midpoint of AB." : "You know how far it is from P to B. x is only the part inside the circle.",
  OP:() => "M is on OP, between the two centres.",
  r:(c, R) => R.fam === "rin" ? "AD and BD together make the hypotenuse. Write that as an equation." : "The line goes through the centre, so its part inside the circle is a diameter.",
  per:(c, R) => R.fam === "tou3" ? "Every side of the triangle is two radii, end to end." : "Go right round the triangle. How many times is each length used?",
  BC:() => "BC is BE and CE together. Start with what is left of AB and of AC.",
  KB:() => "PB is made of PA, AK and KB. Which ones do you know?",
  PS:() => "PAB cuts the other circle as well. What is PA × PB for that circle?"
});

/* ---------------- the makers' helpers ---------------- */
const J = ENG.jt, P4 = ENG.spr;
/* a question from the tools: nothing that the figure finds is shown before checking */
const FINDT = o => FIND(Object.assign({ eng:"jt", all:true }, o));
const FINDP = o => FIND(Object.assign({ eng:"spr", all:true }, o));
/* the words a tool says at one step of a question (for the feedback on a choice) */
function stepWords(eng, mq, R, id){
  const E0 = ENG[eng], S = E0.S, keep = [S.q, S.R], set = Object.assign({}, S.set); let tip = "", w = [];
  Object.assign(S.set, MODELSET); S.q = mq; S.R = R || E0.derive(mq); E0.buildSteps();
  const s = E0.ST[E0.IDX[id]]; if(s){ tip = s.tip; w = s.w || []; }
  [S.q, S.R] = keep; Object.assign(S.set, set); picDirty = true;
  return { tip, w:w.map(h => typeof h === "string" ? h : h.sent != null ? h.sent : h.h) };
}
/* regions of the circle to click: a segment each, or an arc (tap = [{ a0, a1 }] in degrees, seg:true for a segment) */
const arcPathQ = (g, a0, a1, r) => { const p = a => { const t = a * Math.PI / 180; return `${(g.x + r * Math.cos(t)).toFixed(1)} ${(g.y - r * Math.sin(t)).toFixed(1)}`; }; return `M${p(a0)} A${r.toFixed(1)} ${r.toFixed(1)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${p(a1)}`; };
const tapSVG = (g, tap, sel) => tap.map((t, i) => {
  const d = arcPathQ(g, t.a0, t.a1, g.r) + "Z", a = (t.a0 + t.a1) / 2 * Math.PI / 180, h = Math.cos((t.a1 - t.a0) / 2 * Math.PI / 180), m = g.r * (1 + h) / 2, x = g.x + m * Math.cos(a), y = g.y - m * Math.sin(a), z = Math.max(13, g.r * .15);
  return `<g class="tapArc tapSeg${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${d}"/><path class="see" d="${d}"/><circle class="tNo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(z * .82).toFixed(1)}"/><text class="tNo" x="${x.toFixed(1)}" y="${(y + z * .35).toFixed(1)}" font-size="${z.toFixed(1)}" text-anchor="middle">${i + 1}</text></g>`; }).join("");
