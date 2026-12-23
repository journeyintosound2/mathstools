/* =====================================================================
   WHAT THIS FAMILY ADDS — the reasons it uses, what to look for, slips,
   and the makers' helpers (after the shared c4_items.js).
   ===================================================================== */
const K4 = ENG.pic, { TH, THK, PRO, FIG, RIDERS, THEOREMS } = K4;
Object.assign(MODELSET, { pred:false, num:false, lock:true });
/* reasons that only a question with numbers needs */
Object.assign(K4.RS, {
  pyth:{ t:"Pythagoras’ theorem", w:() => "Pythagoras’ theorem", full:"" },
  quad:{ t:"angle sum of a quadrilateral", w:p => `angle sum of quadrilateral${p.q ? " " + p.q : ""}`, full:"" }
});
Object.assign(A_RS, { pyth:K4.RS.pyth, quad:K4.RS.quad });
const whyW = (r, p) => A_RS[r].w(p || {});
const WHYH = (r, p) => `<span class="why">(${K4.NB(whyW(r, p))})</span>`;
/* short names, for a list to choose from (the full wording is in the working) */
Object.assign(RSHORT, { perp:"perpendicular from the centre", mid:"centre to midpoint of chord", equal:"equal chords, equal angles", cen:"angle at the centre is twice", semi:"angle in a semicircle", same:"angles standing on the same arc", cyc:"opposite angles, cyclic quadrilateral", ext:"exterior angle, cyclic quadrilateral",
  tanEq:"tangents from an external point", altS:"angle in the alternate segment", comC:"line of centres, common chord", tou:"circles that touch", chP:"intersecting chords", secP:"secants, external point", tanP:"tangent and secant", tanR:"tangent ⊥ radius",
  iso:"base angles, isosceles triangle", tri:"angle sum of a triangle", triE:"exterior angle of a triangle", quad:"angle sum of a quadrilateral", pyth:"Pythagoras’ theorem", line:"angles on a straight line", point:"angles at a point" });
/* what each reason is for: said when it is chosen and doesn't fit */
Object.keys(ENG.pic.RS).forEach(k => { const n = ENG.pic.RS[k].nd; if(!n) return; const m = n.match(/^That (needs|is for|is about) (.*)\.$/); USEIT[k] = m ? (m[1] === "needs" ? "it needs " : m[1] === "is about" ? "it is about " : "it is for ") + m[2] : lc(n.replace(/\.$/, "")); });
Object.assign(USEIT, { pyth:"it is for the three sides of a right-angled triangle", quad:"it is for the four angles of a quadrilateral" });
/* the reasons fall into these groups in the results (the same groups as the other two circle families) */
Object.assign(RCAT, { cen:"cr-cc", same:"cr-same", semi:"cr-semi", cyc:"cr-cyc", ext:"cr-cyce", perp:"cr-perp", mid:"cr-perp", equal:"cr-equal", tanR:"cr-tan", tanEq:"cr-teq", altS:"cr-alt", comC:"cr-two", tou:"cr-two", chP:"cr-chp", secP:"cr-sec", tanP:"cr-tanp",
  SSS:"cr-con", SAS:"cr-con", AAS:"cr-con", RHS:"cr-con", AAA:"cr-con", mS:"cr-mat", mA:"cr-mat", mP:"cr-mat", mR:"cr-mat", mAs:"cr-mat", given:"cr-giv", rad:"cr-rad", com:"cr-giv", comA:"cr-giv", none:"cr-none", draw:"cr-draw" });
/* reasons in an order that is easy to look through: facts we start with, triangles, then the theorems */
const RORD = ["given", "rad", "com", "comA", "way", "vo", "line", "lineC", "point", "tri", "triE", "quad", "iso", "isoC", "pyth", "alt", "altC", "coC", "SSS", "SAS", "AAS", "RHS", "AAA", "mS", "mA", "mP", "mR", "mAs", "tanR"].concat(THEOREMS);
const inOrd = L => L.slice().sort((a, b) => RORD.indexOf(a) - RORD.indexOf(b));

/* ---------- where to look: a question for each reason, without naming it ---------- */
const LOOKQ = {
  given:"What are we told about this?", rad:"These lines go from the centre to the circle. What do we know about their lengths?", com:"Which side do the two triangles share?", comA:"Which angle do the two triangles share?",
  vo:"Two straight lines cross here. Which angles are opposite each other?", iso:"Two sides of this triangle are equal. Which angles does that make equal?", isoC:"Two angles of this triangle are equal. Which sides does that make equal?",
  tri:"Look at the three angles of this triangle. What do they add to?", triE:"One side of the triangle goes on past the corner. Which two angles does the outside angle equal?", quad:"What do the four angles of this quadrilateral add to, and which ones do you know?",
  line:"These angles are side by side on a straight line. What do they add to?", lineC:"What do these two angles add to? What does that tell us about their outside arms?", point:"These angles go all the way round a point. What do they add to?",
  alt:"Two lines are parallel, and another line crosses both. Look for a Z shape.", altC:"These angles make a Z shape, and they are equal. What does that tell us about the lines?", coC:"These two angles are between the lines, on the same side. What do they add to? What does that tell us?",
  SSS:"How many pairs of equal parts do the two triangles have now? Are the triangles congruent?", mS:"The triangles are congruent. Which sides match?", mR:"The triangles are similar. Which sides match?", AAA:"How many pairs of equal angles do the two triangles have now?",
  way:"The other triangle works in the same way.", tanR:"A tangent meets a radius here, at the point of contact. What angle do they make?", pyth:"There is a right-angled triangle here. Which side is the hypotenuse, and which lengths do you know?",
  perp:"A line from the centre meets the chord at right angles. What does it do to the chord?", mid:"A line from the centre meets the chord at its midpoint. At what angle?", equal:"The two chords are the same length. Compare the angles they make at the centre.",
  cen:"Follow the arms of both angles: they stand on the same arc. Where is the vertex of each one, at the centre or on the circle?", semi:"Does one side of this triangle go through the centre? What size is the angle opposite it?",
  same:"Follow the arms of both angles. Which arc does each one stand on?", cyc:"Are all four corners on the circle? Where are the two angles, compared with each other?", ext:"One side of the quadrilateral goes on past a corner. Which corner is opposite that one?",
  tanEq:"Two lines from the same point touch the circle. Compare their lengths.", altS:"One angle is between a tangent and a chord. Which angle is on the other side of that chord?", comC:"One line joins the centres. The other joins the points where the circles cross. How do they meet?",
  tou:"Two circles meet at just one point. Where is that point, compared with the two centres?", chP:"Two chords cross inside the circle. Multiply the two parts of each one.", secP:"Two lines from the same point cut the circle twice each. For each one, multiply the outside part by the whole length.",
  tanP:"One line touches the circle and the other cuts it twice, from the same point. Square the tangent.", none:"Is everything there that the theorem needs? Look closely.", "":"Put the lines above together. What do they give?"
};
["SAS", "AAS", "RHS"].forEach(k => { LOOKQ[k] = LOOKQ.SSS; }); LOOKQ.mA = "The triangles are congruent. Which angles match?"; LOOKQ.mP = "The triangles are congruent. Which parts match?"; LOOKQ.mAs = "The triangles are similar. Which angles match?";
Object.keys(LOOKQ).forEach(k => { if(k) HINTS[k] = () => LOOKQ[k]; });
["perp", "mid", "equal", "cen", "semi", "same", "cyc", "ext", "tanEq", "altS", "comC", "tou", "chP", "secP", "tanP", "tanR", "iso", "tri", "triE", "quad", "pyth", "line", "point"].forEach(k => { HINTS[k] = () => LOOKQ[k]; });

/* ---------- slips: a wrong value that comes from a known mistake ---------- */
function slipsC(r, u, v){
  const out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0 && Math.abs(x - v) > .03) out.push({ x, msg }); }, a = u[0], b = u[1];
  if(a == null) return out;
  if(r === "cen"){ add(v > a ? a / 2 : a * 2, v > a ? "You halved it. The angle at the centre is the larger one." : "You doubled it. The angle at the circumference is the smaller one."); add(a, "Those two aren’t equal: one is at the centre, so it is twice the other."); add(180 - a, "They don’t add to 180°: one is twice the other."); }
  if(r === "same" || r === "altS" || r === "ext"){ add(180 - a, "These two angles are equal. They don’t add to 180°."); add(2 * a, "“Twice” is for an angle at the centre. These two are equal."); add(a / 2, "“Half” is for an angle at the centre and one at the circumference. These two are equal."); }
  if(r === "cyc"){ add(a, "Opposite angles of a cyclic quadrilateral add to 180°. They aren’t equal."); add(360 - a, "They add to 180°, not 360°."); add(90 - a, "They add to 180°, not 90°."); }
  if(r === "semi"){ add(180, "The angle at the centre is 180°. The angle in the semicircle is half of that."); }
  if(r === "tri" && b != null){ add(a + b, "That is the other two angles added. Take that away from 180°."); add(180 - a, "Take away both of the other angles."); add(180 - b, "Take away both of the other angles."); }
  if(r === "triE" && b != null){ add(180 - a - b, "That is the third angle of the triangle. The exterior angle equals the two opposite interior angles added."); add(a, "Add both of the opposite interior angles."); add(b, "Add both of the opposite interior angles."); }
  if(r === "iso"){ if(Math.abs(v - a) > .01){ add(180 - a, "That is both base angles together: share it equally."); add(a, "The equal angles are the base angles, opposite the equal sides."); } else { add(180 - 2 * a, "That is the angle between the equal sides. The base angles are equal to each other."); add((180 - a) / 2, "The angle you know is a base angle already. The other one is equal to it."); } }
  if(r === "quad"){ add(a, "The four angles add to 360°, and two of them are 90°."); add(360 - a, "Take away the two right angles as well."); add(2 * a, "“Twice” is for an angle at the circumference. This one is outside the circle."); }
  if(r === "tanR"){ add(180, "A tangent and the radius to its point of contact make a right angle."); }
  if(r === "perp" || r === "comC"){ add(2 * a, "That is the whole chord. The question asks for half of it."); add(a / 4, "Halve the chord once only."); if(Math.abs(v - a) < .01) add(a / 2, "The two halves are equal: the length you know is a half already."); else add(a, "That is the whole chord. It is cut in half."); }
  if(r === "tanEq"){ add(2 * a, "The two tangents from a point are equal."); add(a / 2, "The two tangents from a point are equal."); }
  if(r === "pyth" && b != null){ const h = Math.max(a, b, v); if(v < h){ add(Math.sqrt(a * a + b * b), "You added the squares. This side isn’t the hypotenuse, so take one square from the other."); add(Math.abs(a - b), "Square the lengths first."); add(Math.abs(a * a - b * b), "That is the square of the length: take the square root."); } else { add(a + b, "Square the lengths first."); add(a * a + b * b, "That is the square of the length: take the square root."); add(Math.sqrt(Math.abs(a * a - b * b)), "This side is the hypotenuse, so add the squares."); } }
  if(r === "tou"){ add(Math.abs(a - b), "That is for one circle inside the other. Here one is outside the other."); }
  if(r === "chP" || r === "secP"){ if(u.length === 3){ add(b * u[2] / a, "Multiply the two lengths on the same line. Then divide by the one you know on the other line."); add(a * u[2] / b, "Multiply the two lengths on the same line. Then divide by the one you know on the other line."); add(a * b, "That is the product. Divide it by the length you know on the other line."); add(a + b - u[2], "It is the products that are equal, not the sums."); } else if(u.length === 2) add(a * b, "That is the product of the two parts of AB. Both parts of the other chord are equal, so take the square root."); }
  if(r === "tanP"){ add(a * b, "That is the square of the tangent: take the square root."); add(Math.sqrt(a * Math.abs(b - a)), "It looks as if you used only the part of the secant inside the circle. Use the whole length from P."); add((a + b) / 2, "Multiply the two lengths, then take the square root."); }
  if(r === "equal"){ add(180 - a, "Equal chords make equal angles at the centre."); add(a / 2, "Equal chords make equal angles at the centre."); }
  return out;
}

/* =====================================================================
   A QUESTION WITH NUMBERS — a figure of our own in the tool's format.
   o: { cat, key, pts, lab, segs, circs, noO, base (what is known),
        words, ask, giv:{name:value}, draw:{ opts:[[id, words]], ok, seg, why },
        rows:[{ k, n (its name), v, u, r, p, uses:[names], l (the line, worked out), mk, lk (what is lit before checking), st (a statement), noR }] }
   The model has one step for each row. Before checking, a step lights up
   where to look and the value reads "?".
   ===================================================================== */
const NOTURN = new Set(["wt-two"]);
const mkR = o => ({ tab:2, own:true, P:{ rid:1, given:"", prove:"", every:"", meas:[], note:"" }, F:{ k:"own", pts:() => Object.assign({}, o.pts), segs:typeof o.segs === "string" ? K4.SG(o.segs) : o.segs, lab:o.lab, noO:!!o.noO, circs:() => o.circs || [["O", 1]], base:o.base || "", mv:"", drag:() => {}, ok:() => true },
  w:{ L:[], X:[], by:{}, goal:"", dseg:K4.SG(o.draw ? o.draw.seg : o.xseg || ""), dmk:"", say:"", lab:o.draw && o.draw.lab || "" }, given:"", prove:"", vals:null, num:null });
/* before checking: a value reads "?", a right angle isn't drawn as one, ticks aren't there yet */
const maskMk = s => (s || "").split(/\s+/).filter(Boolean).map(t => t[0] === "a" ? t.replace(/=[^*~]*/, "=?") : t[0] === "n" ? t.replace(/=.*/, "=?") : t[0] === "r" ? "a:" + t.slice(2) + "=?" : /^[tp]\d*:/.test(t) || t[0] === "-" ? "" : t).join(" ");
const SEGN = { rad:"rad" };
/* how a figure may be turned: anything at Mild and above, the usual way up at Sweet */
const turnOf = (level, o) => ({ st:{}, rot:o.noTurn ? 0 : level === "sweet" ? 0 : o.level2 ? pick([0, 180, 8, -8, 172]) : pick([0, 90, 180, 270, 24, -30, 150, 200]), flip:level === "sweet" ? false : Math.random() < .5 });
let picQ = null;
function NUMQ(level, o){
  const R = mkR(o), z = o.z || turnOf(level, o), mq = { tab:2, k:"own", w:0, z }, rows = o.rows, dr = o.draw;
  rows.forEach((r, i) => { const L = { id:"r" + i, s:r.l || "", by:[{ r:r.r || "", need:[], p:r.p || {} }], mk:r.mk || "", grn:i === rows.length - 1 }; R.w.L.push(L); R.w.by[L.id] = L; });
  R.w.goal = "r" + (rows.length - 1);
  R.src = o; R.want = o.want;
  return { R, mq };
}
/* the line of working: ∠ACB = ½ × 128° = 64° (reason) */
const lineW = r => `${K4.NB(K4.MH(r.l))}${r.r && !r.noR ? " " + WHYH(r.r, r.p) : r.nt ? ` <span class="why">(${r.nt})</span>` : ""}`;
const solOf = o => `<div class="sol">${o.draw ? `<div class="solL">Draw in ${o.draw.opts.find(x => x[0] === o.draw.ok)[1]}.</div>` : ""}${o.rows.map(r => `<div class="solL">${lineW(r)}</div>`).join("")}</div>`;
const FIGSZ = { W:480, H:330 };
const picFor = (it, lit) => { ENG.pic.reset(); const keep = it.lit; it.lit = lit || null; const h = ePic("pic", it.mq, it.R, "given", Object.assign({ maskV:{}, aria:"The figure for this question" }, FIGSZ, it.picO || {}, { ready:() => { ownSteps(it, true); } })); it.lit = keep; return h; };
