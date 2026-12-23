/* =====================================================================
   VIEWS (scope vp) — Stack and Fill, tab 1. Choose the view, draw the
   view (Medium and Spicy), a plan with the heights written on it, where
   are we looking from, count the cubes, the cubes we can't see, which
   building has these views, build it from its views (on the board), the
   most and the fewest cubes, and prisms joined together.
   ===================================================================== */
const list2 = L => andJ(L.map(String));
/* the model of a building: it walks to the views we name, and stops before the one that is asked */
const vModel = (H, stop, only, o) => { const q = cubQ(H), R = SF.derive(q); return sModel(q, R, stop, "solid", Object.assign({ only }, o || {})); };
const vWhy = (H, w) => { const f = list2(SF.colMax(H)), r = list2(SF.rowMax(H)), st = topOf(H).length;
  return { front:`From the front, each column looks as high as its highest stack: ${f}.`, right:`From the right-hand side, the front of the building is on our left. From front to back, each row looks as high as its highest stack: ${r}.`, top:`From above, every stack looks like one square, however high it is. There are ${st} stacks, and the front is at the bottom of the drawing.`,
    back:`From behind, we see the front view flipped, left to right: ${list2(SF.colMax(H).slice().reverse())}.`, left:`From the left-hand side, we see the right-hand view flipped, left to right: ${list2(SF.rowMax(H).slice().reverse())}.` }[w]; };
/* wrong drawings that come from a known mistake */
function vWrong(H, w){
  const A = VWS[w](H), out = [], add = (cells, msg) => { const s = shapeOf(cells); if(s && s !== shapeOf(A) && !out.some(z => shapeOf(z.cells) === s)) out.push({ cells, msg }); };
  if(w === "right" || w === "left") add(VWS[w === "right" ? "left" : "right"](H), "Left and right are swapped.");
  if(w === "front") add(flipX(A), "Left and right are swapped. That is what we see from behind."); if(w === "back") add(VWS.front(H), "That is the front view. From behind, left and right are swapped.");
  if(w === "top"){ add(flipX(A), "Left and right are swapped."); add(A.map(s => { const [x, y] = s.split(",").map(Number); return x + "," + (H.length - 1 - y); }), "That drawing is upside down."); }
  if(w !== "top"){ const L = w === "front" || w === "back" ? SF.colMax(H) : SF.rowMax(H), row0 = w === "front" ? H[0] : w === "right" ? H.map(r => r[r.length - 1]) : null; if(row0 && row0.filter(x => x).length > 1) add(upTo(row0), w === "front" ? "Look past the front row as well. Each column looks as high as its highest stack." : "Look past the nearest stacks as well. Each row looks as high as its highest stack."); add(VWS[w === "front" || w === "back" ? "right" : "front"](H), `That is the view ${VWN[w === "front" || w === "back" ? "right" : "front"]}.`); add(VWS.top(H), "That is the view from above."); }
  else { add(VWS.front(H), "That is the view from the front."); add(VWS.right(H), "That is the view from the right-hand side."); }
  return out;
}
/* ---------- choose the view ---------- */
function vView(level, w0){
  const w = w0 || pick(level === "sweet" ? ["front", "top"] : ["right", "top"]);
  const H = bld(level, H => vWrong(H, w).length >= 3); if(!H) return null;
  const W = vWrong(H, w), O = [{ cells:VWS[w](H), msg:null }].concat(W.slice(0, 1), shuffle(W.slice(1)).slice(0, 2)), nx = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[0] + 1))), ny = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[1] + 1)));
  const only = { front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w];
  return MC(vModel(H, "<" + w, only, { cat:"sv-view", key:"view:" + w, pics:true, q:`This building is made of cubes. Which drawing shows what we see <b>${VWN[w]}</b>?`, pic:bPic(H), opts:O.map(o => gPic(o.cells, nx, ny, { grid:true, ground:w !== "top" })), whys:O.map(o => o.msg), why:() => vWhy(H, w) }));
}
/* ---------- draw the view ---------- */
/* a view that is three squares wide */
const wide3 = w => H => (w === "right" || w === "left" ? H.length : H[0].length) === 3;
function vDraw(level, w0){
  const w = w0 || pick(level === "medium" ? ["front", "right", "top"] : ["back", "left", "right"]), H = bld(level, wide3(w)); if(!H) return null;
  const only = { front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"], back:["solid", "front", "back"], left:["solid", "front", "right"] }[w];
  return GRIDQ(vModel(H, "<" + (w === "left" ? "right" : w), only, { cat:"sv-draw", key:"draw:" + w, set:{ alt:w === "back" }, noGate:false, same:true, q:`Draw what we see <b>${VWN[w]}</b>. Click the squares to fill them in.`, pic:bPic(H), want:VWS[w](H), slips:vWrong(H, w), ground:w !== "top", nx:4, ny:4, why:() => vWhy(H, w) }));
}
/* ---------- a plan: the view from above, with the height of each stack ---------- */
const planPic = (H, o) => { const N = {}; H.forEach((r, i) => r.forEach((h, c) => { if(h) N[c + "," + i] = h; })); return gPic(topOf(H), H[0].length, H.length, Object.assign({ nums:N, fill:"#e8f1ff", lab:"front", side:"right side", aria:"A plan of a building: the view from above, with the height of each stack. " + H.map((r, i) => `Row ${i + 1} from the front: ${r.join(", ")}.`).join(" "), mw:1.9 }, o || {})); };
function vPlan(level, draw){
  const w = pick(level === "mild" ? ["front", "right"] : ["front", "right", "right"]), H = bld(level === "mild" ? "mild" : "spicy", H => vWrong(H, w).length >= 3 && wide3(w)(H)); if(!H) return null;
  const T = "This plan shows a building of cubes from above. Each number is how many cubes are in that stack.", W = vWrong(H, w), c = vModel(H, w === "front" ? "solid" : "front", w === "front" ? ["solid", "front"] : ["solid", "front", "right"], { cat:"sv-plan", key:"plan:" + w, pic:planPic(H), same:false, why:() => vWhy(H, w) });
  if(draw) return GRIDQ(Object.assign(c, { q:`${T} Draw what we see <b>${VWN[w]}</b>. Click the squares to fill them in.`, want:VWS[w](H), slips:W, ground:true }));
  const O = [{ cells:VWS[w](H), msg:null }].concat(W.slice(0, 1), shuffle(W.slice(1)).slice(0, 2)), nx = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[0] + 1))), ny = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[1] + 1)));
  return MC(Object.assign(c, { pics:true, q:`${T} Which drawing shows what we see <b>${VWN[w]}</b>?`, opts:O.map(o => gPic(o.cells, nx, ny, { grid:true, ground:true })), whys:O.map(o => o.msg) }));
}
/* ---------- where are we looking from? ---------- */
function vFrom(level){
  const ws = ["front", "right", "top", "left"], H = bld(level, H => new Set(ws.map(w => shapeOf(VWS[w](H)))).size === 4); if(!H) return null;
  const w = pick(["front", "right", "top", "left"]), N = { front:"The front", right:"The right-hand side", top:"Above", left:"The left-hand side" }, A = VWS[w](H), G = gPic(A, Math.max(...A.map(s => +s.split(",")[0])) + 1, Math.max(...A.map(s => +s.split(",")[1])) + 1, { grid:true, ground:false });
  return MC(vModel(H, "solid", { front:["solid", "front"], right:["solid", "front", "right"], left:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w], { cat:"sv-from", key:"from", after:true, same:false, row:true, keep:true, right:ws.indexOf(w), q:"The drawing shows one view of this building. Where are we looking from?", pic:besidePic(bPic(H), G, 30, 1.15, "A building made of cubes, and a drawing of one of its views"),
    opts:ws.map(x => N[x]), whys:ws.map(x => x === w ? null : x === "left" && w === "right" || x === "right" && w === "left" ? "Check which end of the drawing is the front of the building." : vWhy(H, x)), why:() => vWhy(H, w) }));
}
/* ---------- how many cubes? ---------- */
function vCount(level, k0){
  const k = k0 || pick(level === "sweet" ? ["n"] : ["n", "n", "h"]), H = bld(level); if(!H) return null; const q = cubQ(H), R = SF.derive(q), rows = H.slice().reverse().map(r => r.filter(x => x).join(" + ")).filter(x => x).join(" + ");
  const o = vModel(H, level === "sweet" ? "hid" : "top", ["solid", "top", "hid", "ans"], { cat:"sv-count", key:"count:" + k, int:true, dp:null, pic:bPic(H), tips:{ hid:(done, s) => done ? s : "Some of the cubes are hidden under the others. The building turns to glass, and the hidden cubes are orange." } }), hw = `${R.hid.length === 1 ? "1 cube is" : `${R.hid.length} cubes are`} hidden`;
  if(k === "h") return ONE(Object.assign(o, { unit:"", pre:"We can’t see", post:"cubes", ans:R.hid.length, stop:"top", hint:"Type a whole number.", q:`There are ${R.n} cubes in this building. How many of them <b>can’t</b> we see from here?`, slips:[{ x:R.see, msg:"That is how many cubes we can see." }, { x:R.n - R.st, msg:"We can see some of the cubes under the top ones." }], why:() => `From here we can see ${R.see} cubes: ${R.n} ${MINUS} ${R.see} = ${R.hid.length}.` }));
  const vol = level !== "sweet" && Math.random() < .5;
  return ONE(Object.assign(o, { unit:vol ? "cm³" : "", post:vol ? "cm³" : "cubes", pre:vol ? "Volume =" : "There are", ans:R.n, hint:"Type a whole number.", q:vol ? "Every cube in this building is 1 cm long. What is the volume of the building? Remember the cubes that are hidden." : "How many cubes are in this building? Remember the ones that are hidden under the others.",
    slips:[{ x:R.see, msg:"That is how many cubes we can see. Some are hidden under the others." }, { x:R.st, msg:"That is how many stacks there are. Add their heights." }, { x:SF.colMax(H).reduce((a, b) => a + b, 0), msg:"That is how many squares we see from the front. There are more rows behind." }], why:() => `Add the heights of the stacks: ${rows} = ${R.n}. ${hw} from here.` }));
}
/* ---------- which building has these views? ---------- */
const threePic = (H, o) => ePic({ tab:1, k:"bv", H, u:"cm" }, "solid", Object.assign({ H:230, W:400, aria:`Three views of a building. Front: ${SF.colMax(H).join(", ")} high. Right side, from front to back: ${SF.rowMax(H).join(", ")} high. Top: ${topOf(H).length} squares.` }, o || {}));
function vSolid(level){
  const H = bld(level, H => H.length === 3 && H[0].length === 3) || bld(level); if(!H) return null;
  const X = H[0].length, Y = H.length, alt = [], sig = A => ["front", "right", "top"].map(w => VWS[w](A).join("/")).join("|"), seen = new Set([sig(H)]);
  const add = A => { if(!A || alt.length >= 3 || seen.has(sig(A)) || !inSight(A)) return; seen.add(sig(A)); alt.push(A); };
  add(H.map(r => r.slice().reverse()));                                             /* left and right swapped */
  for(let t = 0; t < 60 && alt.length < 3; t++){ const A = H.map(r => r.slice()), i = rnd(0, Y - 1), c = rnd(0, X - 1), d = pick([-1, 1]); if(A[i][c] + d < 0 || A[i][c] + d > 3) continue; A[i][c] += d; if(A.some(r => !r.some(x => x)) || A[0].some((x, j) => !A.some(r => r[j]))) continue; add(A); }
  if(alt.length < 3) return null;
  const O = [H].concat(alt), why = A => { const n = ["front", "right", "top"].filter(w => VWS[w](A).join() !== VWS[w](H).join()); return `Its view ${VWN[n[0]]} is different.`; };
  return MC(sModel(cubQ(H), SF.derive(cubQ(H)), "solid", "solid", { cat:"sv-match", key:"match", after:true, pics:true, only:["solid", "front", "right", "top"], q:"These are the three views of a building of cubes. Which building is it?", pic:threePic(H), opts:O.map(A => bPic(A, { W:340, H:220, u:13 })), whys:O.map((A, i) => i ? why(A) : null), why:() => `The front is ${list2(SF.colMax(H))} high, the right-hand side is ${list2(SF.rowMax(H))} high from front to back, and there are ${topOf(H).length} stacks.` }));
}
/* ---------- build it from its views (on the board) ---------- */
function vBuild(level){
  let H = null; for(let t = 0; t < 40 && !H; t++){ const A = SF.puzzle(); if(level === "medium" ? SF.sumH(A) <= 12 : SF.sumH(A) >= 9) H = A; } if(!H) return null;
  const q = { tab:1, k:"bv", H, u:"cm" }, R = SF.derive(q), nm = { ckfront:"Front", ckright:"Right side", cktop:"Top", okb:"" };
  return BOARDQ(sModel(q, R, "build", "build", { cat:"sv-build", key:"build", noGate:true, keepLive:["build"], set:{ pred:true }, mask:nm, only:["solid", "foot", "build", "lim", "most", "few", "ans"], view:"Build it here", tips:{ build:(done, s) => done ? s : "The first layer is there already, from the top view. Click a square on the mat, or on the top view, to add a cube to that stack. Take away removes one." },
    q:"Build a solid that has these three views. Click the mat to add cubes, then check. There is more than one answer.", why:() => `No stack can be higher than its column in the front view, or its row in the right-hand view. Building every stack up to that limit always works: ${R.nm} cubes. The fewest is ${R.nf}.` }), "build", { H });
}
/* ---------- the most and the fewest cubes ---------- */
function vLim(level, k0){
  const k = k0 || pick(["most", "few"]), H = SF.puzzle(), q = { tab:1, k:"bv", H, u:"cm" }, R = SF.derive(q), P = L => L.slice().reverse().map(r => r.filter(x => x).join(" + ")).filter(x => x).join(" + ");
  return ONE(sModel(q, R, "foot", "solid", { cat:"sv-limit", key:"lim:" + k, int:true, dp:null, unit:"", pre:k === "most" ? "Most =" : "Fewest =", post:"cubes", ans:k === "most" ? R.nm : R.nf, hint:"Type a whole number.", only:["solid", "foot", "lim", "most", "few"], pic:threePic(H), q:`These are the three views of a building of cubes. What is the <b>${k === "most" ? "greatest" : "smallest"}</b> number of cubes it could have?`,
    slips:[{ x:R.nm, msg:"That is the greatest number. Take away every cube that the views don’t need." }, { x:R.nf, msg:"That is the smallest number. Stacks can be higher, up to the lower of their column and their row." }, { x:R.st, msg:"That is only the first layer." }, { x:SF.colMax(H).reduce((a, b) => a + b, 0), msg:"That is how many squares are in the front view." }],
    why:() => k === "most" ? `Each stack can be as high as the lower of its column in the front view and its row in the right-hand view: ${P(R.most)} = ${R.nm}.` : `Every square of the top view needs a cube, and each column and each row needs one stack that reaches its full height: ${P(R.few)} = ${R.nf}.` }));
}
/* ---------- prisms joined together ---------- */
const ASYM = { top:["podium", "ramp", "tower", "ell"], right:["steps", "ell"] };
/* the views of a solid at one scale, in frames of the same size */
function solidOpts(P, L){
  const B = L.map(o => SF.paperBox(P, SF.EYE[o.eye])), mw = Math.max(...B.map(b => b.w)), mh = Math.max(...B.map(b => b.h)), s = Math.min(150 / mw, 104 / mh), W = Math.round(mw * s) + 12, Hh = Math.round(mh * s) + 12;
  return L.map((o, i) => { const w = B[i].w * s, h = B[i].h * s, x = (W - w) / 2, y = (Hh + h) / 2, g = SF.paperSvg(P, SF.EYE[o.eye], x, y, s); return svgOf(o.flip ? `<g transform="translate(${W} 0) scale(-1 1)">${g}</g>` : g, [0, 0, W, Hh], "A drawing of the solid", 1.3, "gp"); });
}
function vComb(level){
  for(let t = 0; t < 30; t++){
    const q = sQ(1, { set:{ s1:"ps" } }); if(!q) return null; const R = SF.derive(q), w = pick(["top", "right", "front"]), L = [{ eye:w, msg:null }];
    if((ASYM[w] || []).includes(q.c)) L.push({ eye:w, flip:true, msg:w === "top" ? "Left and right are swapped." : "Left and right are swapped. From the right-hand side, the front of the solid is on our left." });
    ["front", "right", "top"].forEach(e => { if(e !== w && !(q.c === "steps" && L.length > 3)) L.push({ eye:e, msg:`That is the view ${VWN[e]}.` }); });
    if(q.c === "house" && w === "right" || q.c === "steps" && w === "top" || L.length < 3) continue;                /* two of its views look too much alike */
    const say = R.C.say[w];
    return MC(sModel(q, R, "<" + w, "solid", { cat:"sv-comb", key:"comb:" + q.c + w, pics:true, only:{ front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w], q:`This solid is ${R.C.nm}. Which drawing shows what we see <b>${VWN[w]}</b>?`, pic:sPic(q, "solid", { aria:`The solid: ${R.C.nm}` }), opts:solidOpts(R.P, L), whys:L.map(o => o.msg), why:() => `${cap(VWN[w])} we see ${say}.` }));
  }
  return null;
}
