/* =====================================================================
   ANGLES ON AN ARC — the makers (Follow the Arc's engine). First which
   arc an angle stands on (its own dot point in the syllabus), then the
   angle at the centre, the reflex angle, the same arc and the
   semicircle, several steps, and angles written with x.
   ===================================================================== */
/* the arcs of the picture, ready to click: one for each choice */
const arcPathQ = (g, a0, a1, r) => { const p = a => { const t = a * Math.PI / 180; return `${(g.x + r * Math.cos(t)).toFixed(1)} ${(g.y - r * Math.sin(t)).toFixed(1)}`; }; return `M${p(a0)} A${r.toFixed(1)} ${r.toFixed(1)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${p(a1)}`; };
const tapSVG = (g, tap, sel) => tap.map((t, i) => `<g class="tapArc${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${arcPathQ(g, t.a0, t.a1, g.r)}"/><path class="see" d="${arcPathQ(g, t.a0, t.a1, g.r)}"/></g>`).join("");
/* Look at an angle, follow its arms */
const ASKQ = { arc:x => `Which arc does ${ANGN(x.a < x.b ? x.a + x.v + x.b : x.b + x.v + x.a)} stand on? Follow its arms to the circle.` };
function aAsk(level, t){
  t = t || pick(["arc", "arc", "twin", "cen", "thru", "kind"]);
  const x = F2.makeAsk(t), mq = { tab:1, kind:"ask", items:[x] }, R = F2.derive(mq), nm = F2.ANGN(x), S = String;
  let q, opts, why, tap = null, cat = "ar-arc", whys = [];
  if(t === "arc"){
    /* the choices go round the circle in order, so the arcs and their names match */
    const L = "ABCD", at = n => x.at[n], o = [0, 1, 2, 3].map(i => [L[i], L[(i + 1) % 4]]), names = o.map(([a, b]) => [a, b].sort().join(""));
    tap = o.map(([a, b]) => ({ a0:at(a), a1:at(a) + ((at(b) - at(a)) % 360 + 360) % 360 }));
    q = `Which arc does <span class="nw">${nm}</span>, the pink angle, stand on? Click the arc on the circle, or its name.`;
    const it = MC({ cat, eng:"fta", mq, R, same:true, stop:"n0", start:"n0", tap, q, pic:ePic("fta", mq, R, "n0", { H:310, over:g => tapSVG(g, tap) }), opts:names.map(n => `arc ${n}`), right:names.indexOf(x.ok), keep:true, row:true, key:"arc", view:"Follow the arms",
      hint0:"Start at the vertex. Follow both arms until they reach the circle again. Which arc is between them, inside the angle?",
      why:() => `Follow the arms from ${x.v}: they reach the circle at ${x.a} and ${x.b}. ${nm} stands on the arc ${x.ok}, the arc that ${x.v} isn’t on.` });
    return it;
  }
  if(t === "thru"){ q = `Which arc does <span class="nw">${nm}</span>, the pink angle, stand on? (Arc ABC is the arc from A to C that goes through B.)`; opts = x.o.map(o => `arc ${o}`); why = `Follow the arms from ${x.v}: they reach the circle at ${x.a} and ${x.b}. The arc inside the angle goes through ${x.ok[1]}: it is the arc ${x.ok}.`; }
  if(t === "twin"){ q = `Which angle stands on the same arc as <span class="nw">${nm}</span>, the pink angle?`; opts = x.o.map(o => `∠${o}`); const ar = [x.a, x.b].sort().join(""); why = `${nm} stands on the arc ${ar}. ${x.w} is joined to both ${x.a} and ${x.b}, so ∠${x.ok} stands on the arc ${ar} too.`; }
  if(t === "cen"){ q = `Which angle at the centre stands on the same arc as <span class="nw">∠ACB</span>, the pink angle?`; opts = ["∠AOB, the angle less than 180°", "the reflex angle AOB"]; x.o = ["ord", "ref"]; why = x.ref ? "C is on the minor arc, so ∠ACB stands on the major arc AB. The angle at the centre standing on the major arc is the reflex angle AOB." : "C is on the major arc, so ∠ACB stands on the minor arc AB. So does ∠AOB."; }
  if(t === "kind"){ q = "What kind of angle is the pink angle?"; opts = ["an angle at the centre", "an angle at the circumference", "neither of them"]; x.o = ["cen", "circ", "none"]; why = F2.KIND[x.ok][1]; }
  return MC({ cat, eng:"fta", mq, R, same:true, stop:"n0", start:"n0", q, pic:ePic("fta", mq, R, "n0", { H:310 }), opts, right:x.o.indexOf(x.ok), keep:true, row:opts.length === 4, key:"ask" + t + x.ok, view:"Follow the arms",
    hint0:t === "kind" ? "Look at the vertex. Is it on the circle? Is it at the centre?" : "Follow both arms of the pink angle until they reach the circle again. Which arc is between them, inside the angle?", why:() => why });
}
/* the angle at the centre and at the circumference */
function aCC(level, find){
  const q = F2.makeUse(2, "cc", {}); if(find) q.find = find;
  if(level === "sweet"){ q.a = 270 - q.v / 2; q.c = 90 + rnd(-16, 16); }
  return FIND({ cat:"ar-cc", eng:"fta", level, mq:q, R:F2.derive(q), key:"cc" + q.find, view:"The centre and the circumference" });
}
/* one step: the same arc */
function aSame(level){
  const q = Object.assign(F2.makeUse(3, "bow", {}), { find:"two" }); if(level === "sweet") q.rot = pick([200, 206]);
  const R0 = F2.derive(q), p = q.w[1] / 2, fig = Object.assign({}, R0.fig, { ang:{ BAC:R0.fig.ang.BAC, x:R0.fig.ang.x } });
  return FIND({ cat:"ar-same", eng:"fta", level, mq:q, R:ownR({ tab:3, fig, chain:[R0.chain[0]], words:`A, B, C and D are points on a circle. ∠BAC = ${V(p)}°.`, ask:"Find x.", find:["x"] }), key:"same1", view:"The same arc" });
}
/* one step: an angle in a semicircle */
function aSemi1(level){
  const q = F2.makeUse(3, "semi", {}); if(level === "sweet"){ q.rot = 0; q.up = true; }
  const f0 = F2.derive(q), fig = Object.assign({}, f0.fig, { ang:{ ACB:Object.assign({}, f0.fig.ang.ACB, { show:"x", name:"x" }) } });
  const c = Object.assign({}, f0.chain[0], { name:"x", title:"x", lines:[`${X2()} = 90°${F2.WHY(F2.reasonText("semi"))}`], tip:"AB is a diameter, so x stands on a semicircle. At the centre that is 180°, and half of 180° is 90°." });
  return FIND({ cat:"ar-semi", eng:"fta", level, mq:q, R:ownR({ tab:3, fig, chain:[c], words:"AB is a diameter of the circle, centre O. C is on the circle.", ask:"Find x, the size of ∠ACB.", find:["ACB"] }), key:"semi1", view:"A diameter" });
}
/* the tool's own families, several steps */
const A_CAT = { cc:"ar-cc", refl:"ar-ref", bow:"ar-same", semi:"ar-semi", semiL:"ar-semi", semiD:"ar-chain", iso:"ar-chain", arrow:"ar-chain", par:"ar-chain" };
const A_VIEW = { refl:"The reflex angle", bow:"The same arc", semi:"A diameter", semiL:"A diameter", semiD:"A diameter, then the same arc", iso:"Two radii, then the centre", arrow:"Two isosceles triangles", par:"Parallel chords and the centre" };
function aUse(level, fam, find){
  const q = F2.makeUse(fam === "refl" || fam === "iso" || fam === "arrow" ? 2 : fam === "par" ? 5 : 3, fam, { num:level === "spicy" ? "any" : "whole" }); if(find) q.find = find;
  return FIND({ cat:A_CAT[fam], eng:"fta", level, mq:q, R:F2.derive(q), key:fam + (q.find || ""), view:A_VIEW[fam] });
}
const aAlg = (level, k) => algItem("ar-alg", level, k || pick(["cc", "same", "semi"]));
/* ---------------- always, sometimes or never ---------------- */
const TRUE_AR = [
  { t:"Two angles at the circumference standing on the same arc are equal.", a:0, y:"Each one is half of the same angle at the centre.", tab:3, l:0 },
  { t:"The angle at the centre is twice an angle at the circumference.", a:1, y:"It is when they stand on the same arc. An angle at the circumference standing on a different arc can be another size.", tab:2, l:1 },
  { t:"An angle in a semicircle is 90°.", a:0, y:"The angle at the centre is 180°, and half of that is 90°.", tab:3, l:0 },
  { t:"An angle at the circumference standing on a major arc is acute.", a:2, y:"The angle at the centre on that arc is a reflex angle, more than 180°. Half of it is more than 90°.", tab:2, l:2 },
  { t:"Angles standing on the same chord are equal.", a:1, y:"They are when both are on the same side of the chord, so they stand on the same arc. On opposite sides they add to 180°.", tab:3, l:1 },
  { t:"An angle at the circumference changes as its vertex moves along the arc.", a:2, y:"The arms still go to the same two points, so it stands on the same arc and stays the same size.", tab:3, l:0 },
  { t:"If ∠ACB = 90° and A, B and C are on a circle, then AB is a diameter.", a:0, y:"The angle at the centre standing on the same arc is 2 × 90° = 180°, a straight line through O.", l:2 },
  { t:"Equal angles at the circumference of a circle stand on the same arc.", a:1, y:"They stand on equal arcs. The arcs can be in different places on the circle.", l:3 },
  { t:"The angle at the centre is an obtuse angle.", a:1, y:"It can be any size up to 360°. It is twice the angle at the circumference standing on the same arc.", tab:2, l:1 }
];
const aTrue = level => trueItem("ar-true", "fta", TRUE_AR, level);
/* ---------------- spot the mistake ---------------- */
const POOL_AR = { half:"The angle was doubled when it should be halved (or halved when it should be doubled)", refl:"The wrong angle at the centre was used: it should be the reflex angle", arc:"The two angles stand on different arcs", vert:"The vertex isn’t on the circle, so this fact doesn’t work here", dia:"AB isn’t a diameter, so the angle isn’t in a semicircle" };
function aMis(level){
  const kinds = level === "mild" ? ["half", "refl", "arc", "vert"] : ["half", "refl", "arc", "vert", "dia", "ok"], k = pick(kinds);
  const o = { eng:"fta", right:k, pool:POOL_AR };
  if(k === "half" || k === "ok"){
    const q = F2.makeUse(2, "cc", {}), R = F2.derive(q), v = q.v, ok = k === "ok";
    Object.assign(o, { mq:q, R, words:R.words + " " + R.ask, not:ok ? [] : ["refl"], lines:[q.find === "C" ? `x = ${ok ? `½ × ${v}° = ${V(v / 2)}` : `2 × ${v}° = ${2 * v}`}°` : `x = ${ok ? `2 × ${V(v / 2)}° = ${v}` : `½ × ${V(v / 2)}° = ${V(v / 4)}`}°`, "(angle at the centre and angle at the circumference, same arc)"], why:ok ? "" : "The angle at the centre is the bigger one: twice the angle at the circumference." });
  }
  if(k === "refl"){
    const q = Object.assign(F2.makeUse(2, "refl", {}), { find:"C" }), R = F2.derive(q);
    Object.assign(o, { mq:q, R, words:R.words + " " + R.ask, not:["half", "arc"], lines:[`x = ½ × ${q.v}° = ${V(q.v / 2)}°`, "(angle at the centre is twice the angle at the circumference)"], why:"Follow the arms of x: it stands on the major arc AB. The angle at the centre on that arc is the reflex angle." });
  }
  if(k === "arc"){
    const q = Object.assign(F2.makeUse(3, "bow", {}), { find:"two" }), R0 = F2.derive(q), p = q.w[1] / 2, s = q.w[3] / 2;
    const fig = Object.assign({}, R0.fig, { ang:{ BAC:R0.fig.ang.BAC, y:Object.assign({}, R0.fig.ang.y, { name:"x" }) } }), R = ownR({ tab:3, fig, words:`A, B, C and D are points on a circle. ∠BAC = ${V(p)}°.`, find:[] });
    Object.assign(o, { mq:q, R, words:`${R.words} Find x.`, lines:[`x = ∠BAC = ${V(p)}°`, "(angles standing on the same arc)"], why:`∠BAC stands on the arc BC, but x is ∠ACD and stands on the arc AD. Different arcs, so there is no reason for them to be equal. The other angle standing on the arc BC is ∠BDC.` });
  }
  if(k === "vert"){
    const v = 2 * rnd(44, 62), a = 270 - v / 2 + pick([0, 20, -24]), pts = F2.ring({ A:a, B:a + v }), dir = a + v / 2 + 180 + rnd(-14, 14); pts.C = F2.mul2(F2.dirV(dir), .5);
    const g = Math.round(F2.anglesOf([pts.C, pts.A, pts.B])[0]);
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["C", "A", { c:"ink" }], ["C", "B", { c:"ink" }]], ang:{ O:{ v:"O", a:"A", b:"B", val:v, show:"given" }, C:{ v:"C", a:"A", b:"B", val:g, show:"x", name:"x" } } };
    const R = ownR({ tab:2, fig, words:`O is the centre of the circle. A and B are on the circle, and ∠AOB = ${v}°.`, find:[] });
    Object.assign(o, { mq:ownQ(2), R, words:`${R.words} Find x.`, not:["refl", "arc"], lines:[`x = ½ × ${v}° = ${V(v / 2)}°`, "(angle at the centre is twice the angle at the circumference)"], why:"C is inside the circle, so x isn’t an angle at the circumference. We can’t find x from what we are told." });
  }
  if(k === "dia"){
    const v = 2 * rnd(66, 78), a = 270 - v / 2, pts = F2.ring({ A:a, B:a + v, C:90 + rnd(-30, 30) });
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["A", "B", { c:"ch" }], ["A", "C", { c:"ch" }], ["C", "B", { c:"ch" }]], ang:{ C:{ v:"C", a:"A", b:"B", val:v / 2, show:"x", name:"x" } } };
    const R = ownR({ tab:3, fig, words:"O is the centre of the circle. A, B and C are on the circle.", find:[] });
    Object.assign(o, { mq:ownQ(3), R, words:`${R.words} Find x.`, not:["half", "refl"], lines:["x = 90°", "(angle in a semicircle)"], why:"AB doesn’t go through the centre O, so it isn’t a diameter. The fact only works when the arc is exactly half of the circle." });
  }
  return misItem("ar-mis", o, level);
}
