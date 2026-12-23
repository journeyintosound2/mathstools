/* =====================================================================
   NETS AND PRISMS (scope net) — Open It Out (ENG.oio). Faces, and the
   lengths on a net; is it a net?; choose the net; drag a face until it
   folds up; which edges join; surface areas from the net, and with one
   strip and two ends; click the faces that aren't needed; tents, tanks
   and sheds; spot the mistake; and back from a surface area to a length.
   ===================================================================== */
const OI = ENG.oio;
const KIND = { cube:"cube", box:"box", sq:"box", rtri:"triangular prism", itri:"triangular prism", trap:"trapezoidal prism", rtrap:"trapezoidal prism", house:"prism", L:"L-shaped prism" };
const SOLLV = { sweet:["cube", "box", "box", "sq", "rtri"], mild:["box", "rtri", "itri", "sq"], medium:["itri", "rtri", "trap", "rtrap", "house"], spicy:["trap", "rtrap", "house", "L", "itri"] };
const oDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .2 : .35);
function oSolid(level, pool, dec){ const P = pool || SOLLV[level]; for(let t = 0; t < 500; t++){ const k = pick(P), s = OI.mkS(k, dec == null ? oDec(level) : dec); if(OI.okSolid(s)) return s; } return null; }
const oU = R => R.u + "²";
const oModel = (q, R, stop, start, o) => modelOf("oio", q, R, stop, start, "Open It Out", Object.assign({ key:"oi:" + q.tab + (q.s ? q.s.cs : "") }, o || {}));
const oPic = (q, step, o) => ePic("oio", q, {}, step || "solid", Object.assign({ aria:"The solid for this question", H:240, u:14 }, o || {}));
/* each different face, then all of them added */
function oWork(R){
  const G = R.G, L = G.map(g => `${g.sh || g.nm}: ${g.n > 1 ? `${g.n} × ${/\+/.test(g.fm) ? `(${g.fm})` : g.fm}` : g.fm} = ${vsN(g.tot)}`);
  const py = R.pySides.length ? `The slope: √(${vsN(R.sol.legs[0])}² + ${vsN(R.sol.legs[1])}²) = ${vsN(R.sol.L[R.sol.slant[0]])} ${R.u}. ` : "", ms = R.miss.length ? `Missing lengths: ${R.miss.map(m => `${m.how} = ${vsN(m.v)}`).join(", ")}. ` : "";
  return py + ms + (G.length > 1 ? `${cap(L.join("; "))}. ${G.map(g => vsN(g.tot)).join(" + ")} = ${vsN(R.sa)} ${oU(R)}.` : `${cap(L[0])} ${oU(R)}.`);
}
/* ---------- how many faces? ---------- */
function nFaces(level){
  const s = oSolid(level, level === "sweet" ? ["cube", "box", "rtri", "itri"] : ["rtri", "itri", "trap", "house", "L"], false); if(!s) return null;
  const q = { tab:1, s, nt:[Math.floor(OI.makeSol(s).n / 2), 0, 0], u:"cm", le:0 }, R = OI.derive(q), n = R.sol.n, nm = R.sol.nm, kind = n === 4 && s.cs === "box" ? "all" : pick(["all", "rect"]);
  const ans = kind === "all" ? n + 2 : n, vis = 3;
  return ONE(oModel(q, R, "open", "solid", { cat:"np-faces", int:true, ans, pre:"Faces =", post:"", q:kind === "all" ? `How many faces does this ${nm} have altogether?` : `How many of the faces of this ${nm} are rectangles?`, pic:oPic(q),
    slips:[{ x:vis, msg:"Count the faces you can’t see as well." }, kind === "rect" ? { x:n + 2, msg:`That counts every face. The two ends are ${R.sol.end}s, not rectangles.` } : { x:n, msg:"Don’t forget the two ends." }],
    why:() => s.cs === "box" ? `Six: the top and bottom, the front and back, and the two sides.` : `The end is a ${R.sol.end} with ${n} sides, so there are ${n} rectangles${kind === "all" ? `, and the two ends: ${n + 2} faces` : ""}.` }));
}
/* ---------- a length on the net ---------- */
function nLen(level){
  for(let t = 0; t < 60; t++){
    const s = oSolid(level, level === "sweet" ? ["box", "rtri", "sq"] : level === "mild" ? ["rtri", "itri", "box"] : ["trap", "rtrap", "house", "itri", "rtri"]), sol = OI.makeSol(s);
    const q = { tab:1, s, nt:OI.rndStrip(sol), u:pick(["cm", "cm", "m"]), le:rnd(0, 9) }, R = OI.derive(q), e = OI.lenEdge(R), v = sol.faces[e.f].E[e.k].v;
    const other = distinct(sol.L.concat(sol.d)).filter(x => Math.abs(x - v) > 1e-6); if(!other.length) continue;
    return ONE(oModel(q, R, "len", "lenq", { cat:"np-len", noGate:true, unit:R.u, pre:"Pink edge =", ans:v, dp:null, q:`Here is a ${sol.nm} and its net. How long is the pink edge?`, set:{ pred:true }, pic:ePic("oio", q, { pred:true }, "lenq", { hide:{}, H:240, wide:true, aria:"A solid and its net, with one edge of the net in pink" }),
      slips:other.map(x => ({ x, msg:"That is a different edge. Fold the net in your head: which edge of the solid does the pink edge become?" })), why:() => `Fold the net and the pink edge meets an edge that is ${vsN(v)} ${R.u} long. Edges that join are always the same length.` }));
  }
  return null;
}
/* ---------- is it a net? ---------- */
const NETWHY = { ok:"Yes: it folds up with no gaps", place:"No: two faces land in the same place", few:"No: there is a face missing", many:"No: there is one face too many", size:"No: one of the faces is the wrong size" };
const netKind = q => { const R = OI.derive(q), c = R.chk; return c.ok ? "ok" : q.mod && q.mod.drop != null ? "few" : q.mod && q.mod.dup != null ? "many" : q.mod && q.mod.wide ? "size" : "place"; };
function nIs(level, yes){
  const s = oSolid(level, level === "sweet" ? ["cube", "cube", "box"] : level === "mild" ? ["cube", "box", "rtri", "itri"] : ["rtri", "itri", "trap", "box"], false); if(!s) return null;
  const y = yes == null ? Math.random() < .45 : yes, kd = y ? null : level === "sweet" ? pick(["place", "place", "count"]) : pick(["place", "place", "count", "size"]), N = OI.makeNet(s, y, kd), q = { tab:2, s, tree:N.tree, mod:N.mod, u:"cm" }, R = OI.derive(q), k = netKind(q);
  if(y !== R.chk.ok) return null;
  const nm = R.base.cube ? "a cube" : /^[aeiou]/i.test(R.base.nm) ? "an " + R.base.nm : "a " + R.base.nm, keys = ["ok", "place", R.L.length > R.base.faces.length ? "many" : "few", "size"];
  return MC(oModel(q, R, "solid", "solid", { cat:"np-is", after:true, view:"Fold it up", q:`Is this the net of ${nm}?`, pic:oPic(q, "solid", { H:290, aria:"A diagram of flat faces joined along their edges" }), key:"is:" + k + (R.base.cube ? 1 : s.cs),
    opts:keys.map(x => NETWHY[x]), right:keys.indexOf(k), keep:true, two:true,
    why:() => k === "ok" ? "Every edge meets another edge, and every face has its own place." : k === "few" ? `${cap(nm)} has ${R.base.faces.length} faces, and this has only ${R.L.length}.` : k === "many" ? `${cap(nm)} has ${R.base.faces.length} faces, and this has ${R.L.length}.` : k === "size" ? "Two edges that have to meet aren’t the same length." : "Two of the faces fold to the same place, so another side stays open." }));
}
/* ---------- choose the net ---------- */
/* the outline of a diagram with its faces, the same however it is turned round or over: so no two choices look alike */
function netShape(L){
  const P = L.map(x => x.pts), out = [];
  for(let m = 0; m < 2; m++) for(let r = 0; r < 4; r++){
    const T = P.map(q => q.map(([x, y]) => { let a = m ? -x : x, b = y; for(let i = 0; i < r; i++) [a, b] = [-b, a]; return [a, b]; }));
    const x0 = Math.min(...T.flat().map(p => p[0])), y0 = Math.min(...T.flat().map(p => p[1]));
    out.push(T.map(q => q.map(p => Math.round((p[0] - x0) * 20) + "," + Math.round((p[1] - y0) * 20)).sort().join(" ")).sort().join("|"));
  }
  return out.sort()[0];
}
function nWhich(level){
  for(let g = 0; g < 12; g++){
    const s = oSolid(level, level === "sweet" ? ["cube", "box"] : level === "mild" ? ["box", "rtri", "itri"] : ["rtri", "itri", "trap", "rtrap"], false); if(!s) return null;
    const sol = OI.makeSol(s), Y = OI.makeNet(s, true), W = [], seen = new Set([netShape(OI.layNet(sol, Y.tree))]);
    for(let t = 0; t < 40 && W.length < 3; t++){ const N = OI.makeNet(s, false, pick(["place", "place", "count"])), q = { tab:2, s, tree:N.tree, mod:N.mod, u:"cm" }; if(OI.derive(q).chk.ok) continue; const k = netKind(q), id = netShape(OI.derive(q).L); if(seen.has(id) || W.filter(w => w.k === k).length > 1) continue; seen.add(id); W.push({ q, k }); }
    if(W.length < 3) continue;
    const y = { tab:2, s, tree:Y.tree, mod:null, u:"cm" }, R = OI.derive(y), q4 = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:"cm", py:false }, img = q => ePic("oio", q, {}, "solid", { W:330, H:210, u:11.5, aria:"A diagram of flat faces", skip:s => s.t === "tx" || s.t === "dim" });
    return MC(oModel(y, R, "solid", "solid", { cat:"np-which", after:true, same:false, pics:true, view:"Fold the right one", q:`Which of these folds up to make this ${sol.nm}?`, pic:oPic(q4, "solid", { H:200 }), opts:[img(y)].concat(W.map(w => img(w.q))),
      whys:[null].concat(W.map(w => NETWHY[w.k].replace(/^No: /, "In that one, ").replace("there is a face missing", "a face is missing") + ".")), why:() => "In the right one every edge meets another edge, and no two faces land in the same place." }));
  }
  return null;
}
/* ---------- drag one face so that it folds up ---------- */
function oneMove(sol, tree){ return tree.filter(t => t.par != null).some(t => OI.docksFor(sol, tree, t.f).some(d => OI.checkNet(sol, d.tree).ok)); }
function nMake(level){
  for(let g = 0; g < 60; g++){
    const s = oSolid(level, level === "sweet" ? ["cube", "box"] : level === "mild" ? ["cube", "box", "box", "rtri"] : level === "medium" ? ["rtri", "itri", "box"] : ["trap", "rtrap", "itri", "house"], false), sol = OI.makeSol(s), N = OI.makeNet(s, false, "place");
    if(N.mod) continue; const q = { tab:2, s, tree:N.tree, mod:null, u:"cm" }, R = OI.derive(q); if(R.chk.ok || !oneMove(sol, R.tree)) continue;
    const nm = R.base.cube ? "a cube" : "a " + R.base.nm;
    return BOARDQ(oModel(q, R, "move", "move", { cat:"np-make", only:["solid", "move"], keepLive:["move"], view:"Make it a net", q:`This isn’t a net yet. Drag <b>one face</b> to another edge so that it folds up to make ${nm}. Then check: it will fold up in front of you.`,
      why:() => `Every face needs its own place on the solid. ${sol.cube || s.cs === "box" ? "Opposite faces are never side by side." : `The two ${sol.end}s go at opposite ends.`}` }), "net", {});
  }
  return null;
}
/* ---------- which edge does the pink one join? ---------- */
function nEdge(level){
  for(let t = 0; t < 80; t++){
    const s = oSolid(level, level === "mild" ? ["box", "rtri", "cube"] : ["rtri", "itri", "trap", "box", "cube"], false), sol = OI.makeSol(s), q = { tab:1, s, nt:OI.rndStrip(sol), u:"cm", le:rnd(0, 9) }, R = OI.derive(q), J = OI.joinList(R), e = OI.lenEdge(R);
    const me = J.find(x => x.f === e.f && x.k === e.k); if(!me) continue; const mate = J.find(x => x.f === me.to[0] && x.k === me.to[1]); if(!mate) continue;
    const rest = shuffle(J.filter(x => x !== me && x !== mate)), pool = rest.filter(x => Math.abs(x.v - me.v) < 1e-6).concat(rest.filter(x => Math.abs(x.v - me.v) >= 1e-6)).slice(0, 3); if(pool.length < 3) continue;
    const C = shuffle([mate].concat(pool)), mk = C.map((x, i) => ({ f:x.f, k:x.k, h:"ABCD"[i] })).concat([{ f:me.f, k:me.k, h:"", pink:true }]);
    return MC(oModel(q, R, "len", "len", { cat:"np-edge", after:true, view:"Fold it and see", q:`This net of a ${sol.nm} is folded up. Which edge does the <b class="cUnk">pink</b> edge join?`, pic:oPic(q, "open", { H:300, set:{}, v:{ inset:false, labs:"none" }, add:(E0, sp) => AP.edgeMarks(sp, E0.G.u, mk) }),
      opts:C.map((x, i) => "ABCD"[i]), right:C.indexOf(mate), keep:true, row:true, whys:C.map(x => x === mate ? null : Math.abs(x.v - me.v) > 1e-6 ? "Those edges aren’t the same length, so they can’t join." : null), why:() => "Fold the faces up one at a time and follow the pink edge round. Edges that join are the same length." }));
  }
  return null;
}
/* ---------- surface area of a prism ---------- */
function oSlips(R, q){
  const sol = R.sol, G = R.G, out = [], add = (x, msg) => out.push({ x, msg }), s = sol.s, d = sol.d;
  if(s.cs === "box"){ const w = s.p.w, h = s.p.h; add(w * h * d, "That is length × width × height: what fills it, not what covers it."); add(w * h + w * d + h * d, "That counts only one of each pair of faces. Opposite faces match, so there are two of each."); add(4 * w * d, "Are the ends counted?"); }
  else { add(sol.per * d, "Add the two ends as well."); add(sol.per * d + sol.endA, "There are two ends."); add(sol.endA * d, "That is what fills it: the volume. Add the areas of the faces."); if(sol.end === "triangle"){ add(sol.per * d + 4 * sol.endA, "A triangle is half of base × height."); } }
  if(sol.slant.length && sol.legs){ const n = sol.slant.length, L = sol.L[sol.slant[0]]; add(R.sa - n * (L - sol.legs[1]) * d, "The sloping faces are longer than the height: use the length of the slope."); }
  const off = q.off || []; if(off.length) add(sol.sa, "That is every face. Read the question again: some of them don’t count.");
  G.forEach(g => { if(g.n > 1) add(R.sa - g.area, `Did you count ${g.n === 2 ? "both" : "all " + g.n} of the faces that match?`); });
  return out;
}
function nSA(level, k0){
  const s = oSolid(level, k0 ? [k0] : level === "sweet" ? ["box", "box", "sq", "rtri"] : null); if(!s) return null;
  const sol = OI.makeSol(s), py = !!sol.slant.length && (level === "spicy" ? true : level === "medium" ? Math.random() < .5 : false), q = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:pick(["cm", "cm", "m"]), py }, R = OI.derive(q);
  return ONE(oModel(q, R, "<ans", "solid", { cat:"np-sa", unit:oU(R), pre:"Surface area =", ans:R.sa, dp:null, q:`Find the surface area of this ${sol.nm}.${py ? " (The slope isn’t marked.)" : ""}`, pic:oPic(q), slips:oSlips(R, q), why:() => oWork(R) }));
}
/* the strip and the two ends */
function nStrip(level){
  const s = oSolid(level, ["rtri", "itri", "trap", "house"], false), sol = OI.makeSol(s), q = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:"cm", py:false }, R = OI.derive(q), P = sol.per, d = sol.d, A = sol.endA;
  return ONE({ cat:"np-strip", key:"strip", unit:"cm²", pre:"Surface area =", ans:R.sa, dp:null, q:`Each end of a prism has a perimeter of ${vsN(P)} cm and an area of ${vsN(A)} cm². The prism is ${vsN(d)} cm long. What is its surface area?`,
    slips:[{ x:P * d, msg:"That is all of the rectangles. Add the two ends." }, { x:P * d + A, msg:"There are two ends." }, { x:A * d, msg:"That is the volume. The rectangles make a strip: perimeter × length." }, { x:2 * P * d + 2 * A, msg:"The perimeter goes all the way round already: count the strip once." }],
    why:() => `The rectangles make one strip: ${vsN(P)} × ${vsN(d)} = ${vsN(rd(P * d, 4))}. Two ends: 2 × ${vsN(A)} = ${vsN(2 * A)}. ${vsN(rd(P * d, 4))} + ${vsN(2 * A)} = ${vsN(R.sa)} cm².` });
}
/* ---------- in context ---------- */
const OCTX = { tank:"A fish tank", gift:"A gift box", choc:"A chocolate box", tent:"A tent", room:"A room", ramp:"A ramp", skip:"A skip bin", shed:"A shed", steps:"Two steps" };
function oCtxQ(c, find){ for(let t = 0; t < 200; t++){ const q = OI.finC(Object.assign({ tab:5, c }, OI.CTX[c].mk()), find); if(OI.okQ(q).ok) return q; } return null; }
const NOTNEED = { tank:"It has no lid. Which face has no glass?", tent:"It has no floor. Which face has no canvas?", skip:"It is open at the top. Which face has no steel?", shed:"It stands on the ground, with no steel floor. Which face has no steel?", ramp:"The bottom is on the ground and the upright side is against a step. Only the other faces are painted. Which faces aren’t painted?",
  steps:"The bottom is on the ground and the tall side is against a wall. Carpet covers the rest. Which faces have no carpet?", room:"Only the walls and the ceiling are painted. Which face isn’t painted?", gift:"Paper covers it all over. Which faces have no paper?" };
function nOff(level){
  const c = pick(level === "sweet" ? ["tank", "tent", "room", "skip"] : level === "mild" ? ["tent", "shed", "skip", "ramp"] : ["ramp", "steps", "shed"]), q = oCtxQ(c, false); if(!q) return null; const R = OI.derive(q), n = q.off.length;
  const nm = q.off.map(i => R.sol.faces[i].nm);
  return BOARDQ(oModel(q, R, "whichq", "whichq", { cat:"np-off", key:"off:" + c, only:["solid", "open", "whichq", "which", "ans"], keepLive:["whichq"], view:"Which faces count?", q:`${OCTX[c]} is ${R.sol.s.cs === "L" ? "an " : "a "}${R.sol.nm}. ${NOTNEED[c]} Click ${n > 1 ? "them" : "it"} on the net.`,
    why:() => `${OI.CTX[c].why} So ${R.sol.faces.length - n} faces count, and ${n > 1 ? "these don’t" : "this one doesn’t"}: ${andJ(nm.map(x => "the " + x))}.` }), "pick", { ans:q.off.slice() });
}
const OCTXLV = { sweet:["tank", "gift"], mild:["tent", "choc", "tank", "room"], medium:["tent", "shed", "ramp", "skip", "steps"], spicy:["shed", "skip", "ramp", "steps", "room"] };
function nCtx(level, c0){
  const c = c0 || pick(OCTXLV[level]), find = level === "spicy" || (level === "medium" && Math.random() < .4), q = oCtxQ(c, find); if(!q) return null; const R = OI.derive(q), C = OI.CTX[c], cost = !!(q.rate || q.cover), m = OI.money;
  const why = () => `${C.why} ${oWork(R)}` + (q.cover ? ` ${vsN(R.sa)} ÷ ${vsN(q.cover)} ${isWholeN(R.packs * 100) ? "=" : "≈"} ${vsN(R.packs)}, so buy ${R.buy} litres: ${R.buy} × ${m(q.price)} = ${m(R.cost)}.` : q.rate ? ` Cost: ${vsN(R.sa)} × ${m(q.rate)} = ${m(R.cost)}.` : "");
  const sl = oSlips(R, q).map(x => cost && q.rate ? { x:x.x * q.rate, msg:x.msg } : x).concat(cost ? [{ x:R.sa, msg:"That is the area. Now find what it costs." }] : [], q.cover ? [{ x:Math.floor(R.packs) * q.price, msg:"That isn’t enough paint: round up to whole litres." }, { x:R.packs * q.price, msg:"It is sold in whole litres: round up first." }, { x:R.buy, msg:"That is how many litres. What do they cost?" }] : []);
  return ONE(oModel(q, R, "<ans", "solid", { cat:"np-ctx", key:"ctx:" + c, ans:cost ? R.cost : R.sa, dp:cost ? 2 : null, money:cost, unit:cost ? "" : oU(R), post:cost ? "" : oU(R), pre:cost ? "Cost =" : "Area =", q:C.ask(q, q.py), slips:sl, why }));
}
const isWholeN = v => Math.abs(v - Math.round(v)) < 1e-7;
/* ---------- spot the mistake ---------- */
function nMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["vol", "three"] : level === "mild" ? ["vol", "three", "half"] : ["half", "slope", "ends", "open"]), n = vsN;
  if(k === "vol" || k === "three"){ const s = oSolid("sweet", ["box"], false), q = { tab:4, s, nt:[2, 0, 0], u:"cm", py:false }, R = OI.derive(q), w = s.p.w, h = s.p.h, d = s.d;
    return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:k === "vol" ? `${who} says the surface area of this box is ${n(w)} × ${n(d)} × ${n(h)} = ${n(w * d * h)} cm². What went wrong?` : `${who} says the surface area of this box is ${n(w)} × ${n(h)} + ${n(w)} × ${n(d)} + ${n(d)} × ${n(h)} = ${n(w * h + w * d + d * h)} cm². What went wrong?`,
      opts:k === "vol" ? ["That is what fills the box (its volume), not what covers it", "Nothing: that is right", "The three lengths should be added", "It should be halved"] : ["Only three faces are counted: there are two of each", "Nothing: that is right", "The areas should be multiplied", "One of the faces is counted twice"], why:() => oWork(R) }); }
  if(k === "open"){ const w = pick([30, 40, 50]), d = pick([20, 25]), h = pick([15, 20, 30]), all = 2 * (w * d + w * h + d * h);
    return MC({ cat:"np-mis", key:"m:" + k, two:true, q:`An open box (no lid) is ${w} cm long, ${d} cm wide and ${h} cm high. ${who} says it takes 2 × (${w} × ${d} + ${w} × ${h} + ${d} × ${h}) = ${n(all)} cm² of cardboard. What went wrong?`,
      opts:["The lid is counted, but there isn’t one", "Nothing: that is right", "The base is counted, but it isn’t needed", "The sides are counted twice"], why:() => `Take the lid away: ${n(all)} − ${w} × ${d} = ${n(all - w * d)} cm².` }); }
  const s = oSolid(level, ["itri", "rtri"], false), q = { tab:4, s, nt:[1, 0, 0], u:"cm", py:false }, R = OI.derive(q), p = s.p, d = s.d, a = s.cs === "itri" ? p.b : p.a, b = s.cs === "itri" ? p.h : p.b, L = R.sol.L[R.sol.slant[0]];
  if(k === "half") return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`For the two ends of this prism, ${who} writes 2 × ${n(a)} × ${n(b)} = ${n(2 * a * b)} cm². What went wrong?`,
    opts:["Each end is a triangle: half of base × height", "Nothing: that is right", "There is only one end", `The ends are ${n(a)} × ${n(d)}`], why:() => `Two triangles: 2 × ½ × ${n(a)} × ${n(b)} = ${n(a * b)} cm².` });
  if(k === "slope") return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`For a sloping face of this prism, ${who} writes ${n(b)} × ${n(d)} = ${n(b * d)} cm². What went wrong?`,
    opts:[`The sloping face is ${n(L)} cm by ${n(d)} cm`, "Nothing: that is right", "A sloping face is a triangle", `It should be halved: ½ × ${n(b)} × ${n(d)}`], why:() => `${n(b)} cm is the height of the triangle. The edge of the sloping face is the slope, ${n(L)} cm: ${n(L)} × ${n(d)} = ${n(rd(L * d, 4))} cm².` });
  return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`${who} adds the three rectangles of this prism: ${R.sol.L.map(x => `${n(x)} × ${n(d)}`).join(" + ")} = ${n(rd(R.sol.per * d, 4))} cm², and says that is the surface area. What went wrong?`,
    opts:["The two triangles are missing", "Nothing: that is right", "One of the rectangles is counted twice", "The areas should be halved"], why:() => oWork(R) });
}
/* ---------- back from a surface area to a length ---------- */
function nBack(level){
  const k = pick(level === "medium" ? ["cube", "strip", "len"] : ["strip", "len", "sq", "cube"]), n = vsN;
  if(k === "cube"){ const a = rnd(3, 12), S0 = 6 * a * a; return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Edge =", ans:a, dp:null, q:`A cube has a surface area of ${n(S0)} cm². How long is each edge?`,
    slips:[{ x:a * a, msg:"That is the area of one face. Take the square root for the edge." }, { x:Math.sqrt(S0), msg:"Share it between the six faces first." }, { x:S0 / 6 / 4, msg:"A square’s side is the square root of its area, not a quarter of it." }], why:() => `Six equal faces: ${n(S0)} ÷ 6 = ${a * a} cm² each, and √${a * a} = ${a} cm.` }); }
  if(k === "strip"){ const s = oSolid("medium", ["rtri", "itri", "trap"], false), sol = OI.makeSol(s), P = sol.per, A = sol.endA, d = sol.d, SA = sol.sa;
    return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Length =", ans:d, dp:null, q:`Each end of a prism has a perimeter of ${n(P)} cm and an area of ${n(A)} cm². The surface area of the prism is ${n(SA)} cm². How long is the prism?`,
      slips:[{ x:SA / P, msg:"Take the two ends away first." }, { x:(SA - A) / P, msg:"There are two ends to take away." }, { x:SA - 2 * A, msg:"That is the area of the strip. Divide by the distance around the end." }], why:() => `Take away the two ends: ${n(SA)} − 2 × ${n(A)} = ${n(rd(SA - 2 * A, 4))} cm². That strip is ${n(P)} cm around, so the length is ${n(rd(SA - 2 * A, 4))} ÷ ${n(P)} = ${n(d)} cm.` }); }
  const w = rnd(3, 9), h = k === "sq" ? w : rnd(2, 8), d = rnd(4, 14), SA = 2 * (w * h + (w + h) * d); if(d === w || d === h) return null;
  return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Length =", ans:d, dp:null, q:k === "sq" ? `A box has two square ends, ${w} cm by ${w} cm. Its surface area is ${n(SA)} cm². How long is the box?` : `A box is ${w} cm wide and ${h} cm high. Its surface area is ${n(SA)} cm². How long is it?`,
    slips:[{ x:SA / (w * h), msg:"That would be for a volume. Take the two ends away, then divide by the distance around the end." }, { x:SA / (2 * (w + h)), msg:"Take the two ends away first." }, { x:(SA - w * h) / (2 * (w + h)), msg:"There are two ends to take away." }], why:() => `The two ends: 2 × ${w} × ${h} = ${2 * w * h}. The rest is ${n(SA)} − ${2 * w * h} = ${n(SA - 2 * w * h)}, a strip ${2 * (w + h)} cm around: ${n(SA - 2 * w * h)} ÷ ${2 * (w + h)} = ${d} cm.` });
}
