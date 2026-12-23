/* =====================================================================
   SLANT HEIGHTS (scope sla) — Slant Heights (ENG.slh), tab 1 (and tab 2
   for a rectangular pyramid's two slant heights, at Spicy only). Click
   the height on the solid; which height a job needs; the right triangle
   inside; Pythagoras for a slant height, a perpendicular height, a side,
   a radius or a slant edge; which working; could it be?; spot the
   mistake; heights in context; and two triangles in a row.
   ===================================================================== */
const sSet = { num:"whole", giv:"r", s1:"mix", sf:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", slg:"h" };
const sNum = level => level === "sweet" ? "whole" : level === "mild" ? pick(["whole", "whole", "dec", "any"]) : pick(["dec", "any", "any", "whole"]);
const sGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
const sU = R => R.u + "²";
function sQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const q = SH.makeQ(tab, Object.assign({}, sSet, { num:sNum(level), giv:sGiv(level) }, o.set || {})); if(!q) continue;
    if(o.u) q.u = o.u;
    if(!SH.okQ(q).ok || (o.ok && !o.ok(q, SH.derive(q)))) continue;
    return q;
  }
  return null;
}
const kindS = q => q.c || q.k || (q.cl ? "cl" : "op");
const sModel = (q, R, stop, start, o) => modelOf("slh", q, R, stop, start, "Slant Heights", Object.assign({ key:"sh:" + q.tab + kindS(q) }, o || {}));
const sPic = (q, step, o) => ePic("slh", q, (o || {}).set || {}, step || "solid", Object.assign({ aria:"The solid for this question", H:250, u:15 }, o || {}));
const an1 = w => `${/^([aeiou]|8|11|18)/i.test(String(w)) ? "an" : "a"} ${w}`;
/* a length as given: exact, or its square root */
const sL = L => SH.lt(L), sN = vsL;
const nmS = q => q.k === "co" ? "cone" : q.k === "re" ? "rectangular pyramid" : "square pyramid";
/* ---------- the height comes first: which line, why not the others ---------- */
const NOL = co => ({ h:`That line goes straight down inside the ${co ? "cone" : "pyramid"}: it is the perpendicular height.`, l:`That line goes down the outside, ${co ? "from the point to the edge" : "down the middle of a face"}: it is the slant height.`, e:co ? "That line goes across the base: it is the radius." : "That line goes to a corner, where two faces meet: it is the slant edge." });
const preL = (co, want, ask, ok, more) => { const no = Object.assign(NOL(co), more || {}); delete no[want]; return { hf:{ want, ask, ok, no }, keepLive:["lineq"], start:"lineq", asks:{ line:ask.replace(/^.*?(Click [^.:]*)[.:].*$/, "$1").replace(/<\/?b>/g, ""), next:() => MQ && MQ.preOK ? `<span class="cG">✓ ${{ l:"The slant height", h:"The perpendicular height", e:"The slant edge" }[want]}</span>` : "Not that line. Choose again." } }; };
/* the slant edge's label goes to its right, where nothing else is drawn when the slant height isn't; t: what it says */
const edgeLab = t => (sp, E0) => { const L = sp.find(s => s.k === "Le"), i = sp.findIndex(s => s.k === "Ve"), u = E0.G.u; if(i >= 0) sp.splice(i, 1); if(!L) return; const p = [L.x1 + (L.x2 - L.x1) * .66, L.y1 + (L.y2 - L.y1) * .66]; sp.push({ t:"tx", k:"Ve", x:p[0] + u * .55, y:p[1] + u * .3, h:t, fs:u * .98, a:"start", cls:"mt", c:t === "?" ? "#db2777" : E0.LC.e, o:1, z:3, halo:true }); };
const heightQ = (sp, E0) => { const L = sp.find(s => s.k === "Lh"), u = E0.G.u; if(L) sp.push({ t:"tx", k:"Vh", x:L.x1 - u * .5, y:L.y1 + (L.y2 - L.y1) * .56, h:"?", fs:u * 1.05, a:"end", cls:"mt", c:"#db2777", o:1, z:3, halo:true }); };
/* does this level choose the height first? (Sweet and Mild) */
const first = level => level === "sweet" || level === "mild";
/* ---------- the working, in words ---------- */
const sq1 = L => L.ex ? `${sN(L.v)}²` : SH.vq(L.sq);
function pyW(T, u, dp, nm){ const [a, b, s] = T.sq2, n = SH.vq(T.n); return `${nm}² = ${sq1(a)} ${s} ${sq1(b)} = ${n}, and √${n} ${T.u.ex ? `= ${sN(T.u.v)}` : `≈ ${SH.fx(T.u.v, dp || 1)}`}, so it is ${T.u.ex ? "" : "about "}${T.u.ex ? sN(T.u.v) : SH.fx(T.u.v, dp || 1)} ${u}.`; }
const FNM = q => ({ l:"slant height", h:"perpendicular height", b:q.k === "co" ? "radius" : "side of the base", e:"slant edge", le:"slant height" })[q.find];
function hWork(q, R, dp){
  const T = R.T, f = q.find, co = q.k === "co", u = R.u, half = f !== "b" && !co ? `Half of ${sN(2 * T.B.v)} is ${sN(T.B.v)}. ` : co && q.giv === "d" && f !== "b" ? `The radius is ${sN(2 * R.r)} ÷ 2 = ${sN(R.r)} ${u}. ` : "";
  if(f === "b" && !co) return pyW(T, u, dp, "Half of the side") .replace(/, so it is .*$/, "") + `. The whole side is 2 × √${SH.vq(T.n)} ${R.sur ? "≈" : "="} ${R.sur ? SH.fx(R.val, dp || 1) : sN(R.val)} ${u}.`;
  return half + pyW(T, u, dp, cap(FNM(q)));
}
/* wrong lengths that come from a known mistake */
function hSlips(q, R){
  const out = [], add = (x, msg) => { if(x > 0 && isFinite(x)) out.push({ x, msg }); }, T = R.T, A = T.A.v, B = T.B.v, C = T.C.v, f = q.find, co = q.k === "co", W = 2 * B, who = { l:"slant height", h:"perpendicular height", b:"bottom side", e:"slant edge", le:"slant height" }[f], sr = x => x > 0 ? Math.sqrt(x) : 0;
  if(T.un === "C"){
    const big = `The ${who} is the longest side of the right triangle, so add the squares.`;
    add(sr(Math.abs(A * A - B * B)), big); add(sr(A * A + W * W), co ? `${sN(W)} ${R.u} is the diameter. The right triangle uses the radius.` : `${sN(W)} ${R.u} is the whole side. The right triangle only goes to the middle: use half of it.`); add(A + B, "Square each length first, add, then take the square root."); add(A * A + B * B, `That is the ${who} squared. Take the square root.`); add(A, `That is the ${f === "e" ? "slant" : "perpendicular"} height. The ${who} is longer.`);
  } else if(T.un === "A"){
    const long = f === "le" ? "slant edge" : "slant height";
    add(sr(C * C + B * B), `The ${long} is the longest side of the right triangle, so take away.`); add(sr(C * C - W * W), co ? `${sN(W)} ${R.u} is the diameter. The right triangle uses the radius.` : `${sN(W)} ${R.u} is the whole side. The right triangle only goes to the middle: use half of it.`); add(sr(C * C + W * W), `The ${long} is the longest side of the right triangle, so take away. And use ${co ? "the radius" : "half of the side"}.`); add(C * C - B * B, `That is the ${who} squared. Take the square root.`); add(C - B, "Square each length first, take away, then take the square root.");
  } else {
    const k = co ? 1 : 2; if(!co) add(B, "That is only half of the side: from the middle of the base to the edge. The whole side is twice as long."); else add(2 * B, "That is the diameter. The question asks for the radius.");
    add(k * sr(C * C + A * A), "The slant height is the longest side of the right triangle, so take away."); add(sr(C * C + A * A), "The slant height is the longest side of the right triangle, so take away."); add(k * (C - A), "Square each length first, take away, then take the square root."); add(B * B, "Take the square root."); add(4 * B, "Did you double twice?"); add(B / 2, "The triangle’s bottom side is half of the base, so double it.");
  }
  return out;
}
/* a length to find, as a box: exact, or to 1 or 2 decimal places */
const dpFor = (level, sur) => !sur ? null : level === "medium" || level === "spicy" ? pick([1, 1, 2]) : 1;
const dpQ = dp => dp == null ? "" : ` Give your answer to ${dp === 1 ? "1 decimal place" : dp + " decimal places"}.`;
function kn(q, R){
  const u = R.u, co = q.k === "co", bs = co ? q.giv === "d" ? `its diameter is ${sN(2 * R.r)} ${u}` : `its radius is ${sN(R.r)} ${u}` : `each side of its base is ${sN(R.w)} ${u}`, H = `its perpendicular height is ${sN(R.h.v)} ${u}`, L = `its slant height is ${sN(R.l.v)} ${u}`;
  const p = { l:[H, bs], h:[L, bs], b:[H, L], e:[L, bs], le:[`its slant edge is ${sN(R.e.v)} ${u}`, bs] }[q.find];
  return `${cap(p[0])}, and ${p[1]}.`;
}
/* ---------- click a height on the solid (Sweet and Mild) ---------- */
function hLine(level, want, k0){
  want = want || pick(["l", "h"]); const k = k0 || pick(["sq", "co"]), co = k === "co", q = sQ(1, "sweet", { set:{ s1:k, sf:"l" } }); if(!q) return null; const R = SH.derive(q), nm = { l:"slant height", h:"perpendicular height", e:co ? "radius" : "slant edge" }[want], no = NOL(co); delete no[want];
  return BOARDQ(sModel(q, R, "lineq", "lineq", { cat:"sh-line", key:"line" + want + k, only:["solid", "lineq", "names"], keepLive:["lineq"], view:"Click a line on the solid", tips:{ lineq:`Three lengths are drawn on this ${co ? "cone" : "pyramid"}. Click the ${nm}.` }, asks:{ line:`Click the ${nm}`, next:() => { const s = MQ && MQ.steps[0]; return s && s.tried && E && s.tried === E.S.pick && !s.last ? "Choose another line" : s && s.last ? `<span class="cG">✓ ${cap(nm)}</span>` : "Now press Check"; } },
    q:`Three lengths are drawn on this ${nmS(q)}. Click the <b>${nm}</b>.`,
    why:() => ({ l:`The slant height goes down the outside, ${co ? "in a straight line from the point to the edge of the base" : "down the middle of a face, at right angles to the edge of the base"}.`, h:`The perpendicular height goes straight down inside, from the top to the ${co ? "centre" : "middle"} of the base.`, e:co ? "The radius goes from the centre of the base to its edge." : "The slant edge goes from the top to a corner, where two faces meet." })[want] }), "line", { want, no });
}
/* ---------- which height does the job need? ---------- */
const JOBH = {
  l:[["pyr", "The path of an ant that walks straight up the middle of one side of a glass pyramid, from the ground to the top"], ["pyr", "The height of one of the four triangles of canvas in a square pyramid tent"], ["co", "The length you need to find how much card is in a party hat"], ["co", "The path of rain down the outside of a cone-shaped roof, from the point to the gutter"], ["pyr", "A ladder that lies flat on one side of a pyramid roof, straight up the middle from the gutter to the top"]],
  h:[["pyr", "A pole that stands in the middle of a square pyramid tent and holds up the top"], ["co", "The space above a shelf that a traffic cone needs to stand on it"], ["co", "The depth of the water in the middle of a cone-shaped paper cup when it is full"], ["pyr", "How far the top of a stone pyramid is above the ground"], ["co", "How high above the ground a drone is when it lands on the very top of a cone of sand"]],
  e:[["pyr", "A metal strip over the line where two sides of a pyramid roof meet, from the top to a corner"], ["pyr", "A rope along the canvas of a pyramid tent, from the top straight to a corner of its floor"], ["pyr", "A string of beads glued along a line that goes from the top of a pyramid to a corner of its base"]]
};
function hJob(level, w0){
  const w = w0 || pick(level === "sweet" ? ["l", "h"] : level === "mild" ? ["l", "h", "e"] : ["e", "l", "h"]), i = rnd(0, JOBH[w].length - 1), [sh, t] = JOBH[w][i], co = sh === "co", O = ["The perpendicular height", "The slant height", co ? "The radius" : "The slant edge"], r = { h:0, l:1, e:2 }[w];
  const q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q);
  return MC(sModel(q, R, "names", "names", { cat:"sh-job", key:"job" + w + i, only:["solid", "names"], view:"Three lengths, three names", after:true, q:`Which length is this? <b>${t}.</b>`, opts:O, right:r, keep:true, whys:[w === "l" ? "That one is inside the solid. This is on the outside." : w === "e" ? "That one is inside the solid." : null, w === "h" ? "That one goes down the outside, so it is longer." : w === "e" ? "That one goes down the middle of a side, not to a corner." : null, co ? "That only goes across the base." : "That one goes to a corner."],
    why:() => ({ l:`It goes down the outside, ${co ? "from the point to the edge" : "in the middle of a side"}: the slant height.`, h:"It goes straight up and down, in the middle: the perpendicular height.", e:"It goes from the top to a corner: the slant edge." })[w] }));
}
/* ---------- the bottom side of the right triangle inside ---------- */
function hHalf(level){
  const co = Math.random() < .35, q = sQ(1, level, { set:{ s1:co ? "co" : "sq", sf:"l", num:level === "sweet" ? "whole" : "dec", giv:"d" } }); if(!q) return null; const R = SH.derive(q), T = R.T, W = 2 * T.B.v;
  return ONE(sModel(q, R, co ? "ask" : "tri", "solid", { cat:"sh-half", key:"half" + kindS(q), only:["solid", "ask", "rad", "tri"], unit:R.u, pre:"Length =", ans:T.B.v, dp:null, q:`The perpendicular height and the slant height are two sides of a right triangle inside this ${nmS(q)}. ${co ? `Its diameter is ${sN(W)} ${R.u}.` : `Each side of its base is ${sN(W)} ${R.u}.`} How long is the bottom side of the triangle?`, pic:sPic(q, "ask", { v:{ tri:1, noB:true }, set:{} }),
    slips:[{ x:W, msg:co ? "That goes all the way across. The triangle starts at the centre." : "That is the whole side. The triangle goes from the middle of the base to the edge." }, { x:W / 4, msg:"Halve it once, not twice." }, { x:2 * W, msg:"Halve it, don’t double it." }], why:() => `The triangle goes from the ${co ? "centre" : "middle"} of the base to the edge, so its bottom side is half: ${sN(W)} ÷ 2 = ${sN(T.B.v)} ${R.u}.` }));
}
/* ---------- find a length ---------- */
const CATF = { l:"sh-find", h:"sh-perp", b:"sh-base", e:"sh-edge", le:"sh-edge" };
function hFind(level, find, k0, o){
  o = o || {}; const k = k0 || (find === "e" || find === "le" ? "sq" : pick(["sq", "sq", "co"])), co = k === "co", dc = level === "sweet" ? 0 : 1;
  const q = sQ(1, level, { set:Object.assign({ s1:k, sf:find === "l" ? "l" : find === "e" || find === "le" ? "e" : "o" }, o.num ? { num:o.num } : {}), ok:(x, R) => x.find === find && SH.dpOf(R.w || 0) <= 1 && (find !== "le" || R.e.ex) }); if(!q) return null;
  const R = SH.derive(q), nm = FNM(q), dp = dpFor(level, R.sur), stop = "sl", P = first(level) && (find === "l" || find === "h") ? preL(co, find, `Click the <b>${nm}</b> on the ${co ? "cone" : "pyramid"}: it is the length you have to find.`, `That is the ${nm}. Now find how long it is.`) : {};
  return ONE(sModel(q, R, stop, "solid", Object.assign({ cat:CATF[find], key:"f" + find + k, unit:R.u, pre:`${cap(nm)} =`, ans:R.val, dp, q:`Find the ${nm} of this ${nmS(q)}. ${kn(q, R)}${dpQ(dp)}`, pic:sPic(q, "ask"), slips:hSlips(q, R), show:level === "sweet" ? ["half"] : null, set:{ dp:dp || 1 }, why:() => hWork(q, R, dp) }, P)));
}
/* ---------- which working? ---------- */
const IT = s => `<i class="mv">${s}</i>`;
function hWhich(level){
  const f = pick(level === "mild" ? ["l", "h"] : level === "medium" ? ["h", "e", "l"] : ["e", "le", "h"]), k = f === "e" || f === "le" ? "sq" : pick(["sq", "co"]), co = k === "co", q = sQ(1, "sweet", { set:{ s1:k, sf:f === "l" ? "l" : f === "h" ? "o" : "e", giv:co ? "d" : "r" }, ok:x => x.find === f }); if(!q) return null;
  const R = SH.derive(q), T = R.T, a = sN(T.A.v), b = sN(T.B.v), w = sN(2 * T.B.v), c = sN(T.C.v), L = IT({ l:"l", h:"h", e:"e", le:"l" }[f]) + "²", nm = FNM(q);
  const A = T.A.v, B = T.B.v, C = T.C.v, half = co ? "the radius" : "half of the side", O = T.un === "C" ? { o:[`${a}² + ${b}²`, `${a}² + ${w}²`, `${a}² − ${b}²`, `${a}² + ${b}`], v:[A * A + B * B, A * A + 4 * B * B, A * A - B * B, A * A + B], y:[null, `The right triangle uses ${half}.`, `The ${nm} is the longest side, so add.`, "Both lengths have to be squared."] } : { o:[`${c}² − ${b}²`, `${c}² + ${b}²`, `${c}² − ${w}²`, `(${c} − ${b})²`], v:[C * C - B * B, C * C + B * B, C * C - 4 * B * B, (C - B) * (C - B)], y:[null, `The ${f === "le" ? "slant edge" : "slant height"} is the longest side, so take away.`, `The right triangle uses ${half}.`, "Square each length first, then take away."] };
  return MC(sModel(q, R, "tri", "solid", { cat:"sh-which", key:"which" + f + k, vals:O.v, two:true, q:`Which working finds the ${nm} of this ${nmS(q)}? ${kn(q, R)}`, pic:sPic(q, "ask"), opts:O.o.map(t => `${L} = ${t}`), whys:O.y, why:() => hWork(q, R, 1) }));
}
/* ---------- could it be? ---------- */
function hCould(level){
  const f = pick(["l", "h"]), co = Math.random() < .5, sh = co ? "cone" : "square pyramid", x = rnd(7, 18), u = "cm";
  const O = f === "l" ? [x + rnd(1, 4), x, x - rnd(1, 3), Math.round(x / 2)] : [x - rnd(1, 4), x, x + rnd(1, 3), 2 * x]; if(new Set(O).size < 4) return null; const L = O.slice().sort((a, b) => a - b), r = L.indexOf(O[0]);
  const q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q);
  return MC(sModel(q, R, "names", "names", { cat:"sh-could", key:"could" + f, only:["solid", "names"], view:"Three lengths, three names", after:true, row:true, keep:true, q:`The ${f === "l" ? "perpendicular" : "slant"} height of ${an1(sh)} is ${x} ${u}. Which of these could be its ${f === "l" ? "slant" : "perpendicular"} height?`, opts:L.map(v => `${v} ${u}`), right:r, whys:L.map(v => v === O[0] ? null : v === x ? "They could only be equal if the base had no width." : f === "l" ? "The slant height leans over, so it has further to go: it is longer." : "The perpendicular height goes straight down, so it is shorter."),
    why:() => `The slant height is the longest side of the right triangle inside, so it is always longer than the perpendicular height. Only ${O[0]} ${u} is ${f === "l" ? "more" : "less"} than ${x} ${u}.` }));
}
function hOrder(level){
  const q = sQ(1, "sweet", { set:{ s1:"sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q), n = ["perpendicular height", "slant height", "slant edge"], J = a => a.map(i => n[i]).join(", then ");
  return MC(sModel(q, R, "names", "names", { cat:"sh-could", key:"order", only:["solid", "names"], view:"Three lengths, three names", q:"A right square pyramid has a perpendicular height, a slant height and a slant edge. Which list goes from the shortest to the longest?", opts:[J([0, 1, 2]), J([1, 0, 2]), J([0, 2, 1]), J([2, 1, 0])].map(cap), whys:[null, "The slant height leans over, so it is longer than the perpendicular height.", "The slant edge goes further out, to a corner, so it is the longest.", "That is from the longest to the shortest."],
    why:() => "The perpendicular height goes straight down. The slant height leans out to the middle of an edge, and the slant edge leans out even further, to a corner." }));
}
/* ---------- spot the mistake ---------- */
function hMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["whole", "root"] : level === "mild" ? ["whole", "add", "root"] : level === "medium" ? ["whole", "add", "edge", "dbl"] : ["edge", "dbl", "add", "whole"]);
  const f = k === "whole" || k === "root" || k === "edge" ? "l" : k === "add" ? "h" : "b", co = k === "whole" && Math.random() < .4, q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:f === "l" ? "l" : "o", giv:co ? "d" : "r" }, ok:x => x.find === f }); if(!q) return null;
  const R = SH.derive(q), T = R.T, u = R.u, A = T.A.v, B = T.B.v, C = T.C.v, n = sN, M = (text, opts) => MC(sModel(q, R, "tri", "solid", { cat:"sh-mis", key:"m:" + k, two:true, q:text + " What went wrong?", pic:sPic(q, "ask"), opts, why:() => hWork(q, R, 1) }));
  if(k === "whole") return M(`To find the slant height of this ${nmS(q)}, ${who} writes ${n(A)}² + ${n(2 * B)}².`, [co ? `${n(2 * B)} ${u} is the diameter: use the radius, ${n(B)} ${u}` : `The triangle only goes to the middle: use half of ${n(2 * B)} ${u}`, "Nothing: that is right", "The squares should be taken away", co ? "It should use the distance around the circle" : `It should use 4 × ${n(2 * B)} ${u}`]);
  if(k === "root") return M(`To find the slant height of this pyramid, ${who} writes ${n(A)}² + ${n(B)}² = ${n(rd(C * C, 4))}, so the slant height is ${n(rd(C * C, 4))} ${u}.`, ["The square root is missing", "Nothing: that is right", `It should use ${n(2 * B)} instead of ${n(B)}`, "The squares should be taken away"]);
  if(k === "add") return M(`To find the perpendicular height of this pyramid, ${who} writes ${n(C)}² + ${n(B)}².`, ["The slant height is the longest side, so take away", "Nothing: that is right", `It should use ${n(2 * B)} instead of ${n(B)}`, `It should be ${n(C)} − ${n(B)}`]);
  if(k === "dbl") return M(`To find a side of the base, ${who} writes ${n(C)}² − ${n(A)}² = ${n(rd(B * B, 4))}, so each side is ${n(B)} ${u}.`, [`${n(B)} ${u} is only half of a side`, "Nothing: that is right", "The squares should be added", `The answer should be ${n(rd(B * B, 4))} ${u}`]);
  /* the slant edge measured, instead of the slant height */
  const e = Math.hypot(C, B);
  return M(`${who} measures ${SH.fx(e, 1)} ${u} from the top of this pyramid to a corner of its base, and uses it as the height of a triangle.`, ["That is the slant edge. The height of a triangle goes down its middle", "Nothing: that is right", "It should be halved", "It should be the perpendicular height instead"]);
}
/* ---------- in context (a sketch is part of the work, so there is no picture on the card) ---------- */
const HCTX = {
  climb:{ k:"sq", f:"l", t:(q, R, n) => `A glass pyramid is ${n(R.h.v)} m high. Its base is a square with sides ${n(R.w)} m long. A window cleaner climbs straight up the middle of one side, from the ground to the top. How far is that?` },
  roof:{ k:"co", f:"l", t:(q, R, n) => `The roof of a round tower is a cone. It is ${n(R.h.v)} m high and ${n(2 * R.r)} m wide. How far is it from the point of the roof, down the outside, to its edge?` },
  pole:{ k:"sq", f:"h", t:(q, R, n) => `A tent is a square pyramid. Each side of its floor is ${n(R.w)} m long, and it is ${n(R.l.v)} m from the top, down the middle of a side, to the ground. How long is the pole in the middle?` },
  cup:{ k:"co", f:"h", u:"cm", t:(q, R, n) => `A paper cup is a cone. It is ${n(2 * R.r)} cm wide at the top, and it is ${n(R.l.v)} cm from its rim straight down the side to its point. How deep is it?` },
  sand:{ k:"co", f:"b", t:(q, R, n) => `A pile of sand is a cone. It is ${n(R.h.v)} m high, and its side is ${n(R.l.v)} m long from the top to the ground. What is the radius of the pile?` },
  strip:{ k:"sq", f:"e", t:(q, R, n) => `The roof of a hut is a square pyramid. Each side of its base is ${n(R.w)} m long, and its slant height is ${n(R.l.v)} m. A metal strip goes from the top to one corner. How long is it?` },
  floor:{ k:"sq", f:"b", t:(q, R, n) => `A tent is a square pyramid. Its pole is ${n(R.h.v)} m long, and it is ${n(R.l.v)} m from the top, down the middle of a side, to the ground. How long is each side of its floor?` }
};
function hCtx(level, c0){
  const c = c0 || pick(level === "mild" ? ["climb", "roof", "pole"] : level === "medium" ? ["climb", "roof", "pole", "cup"] : ["sand", "strip", "floor", "cup"]), D = HCTX[c], small = D.u !== "cm";
  const q = sQ(1, level, { u:D.u || "m", set:{ s1:D.k, sf:D.f === "l" ? "l" : D.f === "e" ? "e" : "o", num:pick(["dec", "any"]), giv:"d" }, ok:(x, R) => x.find === D.f && (small ? Math.max(R.w || 2 * R.r, R.l.v) <= 13 : R.l.v <= 16) }); if(!q) return null;
  const R = SH.derive(q), dp = dpFor(level, R.sur);
  return ONE(sModel(q, R, "sl", "solid", { cat:"sh-ctx", key:"ctx" + c, unit:R.u, pre:"Length =", ans:R.val, dp, q:D.t(q, R, sN) + " Sketch it first." + dpQ(dp), slips:hSlips(q, R), set:{ dp:dp || 1 }, why:() => hWork(q, R, dp) }));
}
/* ---------- two triangles in a row (Spicy) ---------- */
function hTwo(level, k0){
  const k = k0 || pick(["edge", "perp"]), n = sN, dp = 1;
  if(k === "edge"){
    const q = sQ(1, "sweet", { set:{ s1:"sq", sf:"l", num:pick(["whole", "dec"]) }, ok:x => x.k === "sq" }); if(!q) return null; const R = SH.derive(q), b = R.half.v, l = R.l.v, h = R.h.v, e2 = l * l + b * b, e = Math.sqrt(e2), ex = SH.dpOf(rd(e, 8)) <= 2 && Math.abs(rd(e, 2) - e) < 1e-9;
    return ONE(sModel(q, R, "sl", "solid", { cat:"sh-two", key:"two:e", unit:R.u, pre:"Slant edge =", ans:e, dp:ex ? null : dp, set:{ alt:true }, q:`This square pyramid has a perpendicular height of ${n(h)} ${R.u}, and each side of its base is ${n(2 * b)} ${R.u}. Find its <b>slant edge</b>: from the top to a corner.${ex ? "" : dpQ(dp)}`, pic:sPic(q, "ask", { v:{ ln:{ h:1, e:1 } }, fix:edgeLab("?") }),
      slips:[{ x:l, msg:"That is the slant height. The slant edge is the longest side of a second right triangle, on the face." }, { x:Math.sqrt(h * h + 4 * b * b), msg:"Find the slant height first, with half of the side. Then do it again on the face." }, { x:Math.sqrt(l * l + 4 * b * b), msg:`On the face, the bottom side is half of ${n(2 * b)} ${R.u} as well.` }, { x:Math.sqrt(Math.abs(l * l - b * b)), msg:"The slant edge is longer than the slant height, so add the squares." }],
      why:() => `Half of ${n(2 * b)} is ${n(b)}. Slant height² = ${n(h)}² + ${n(b)}² = ${SH.vq(R.l.sq)}. Then, on the face, slant edge² = ${SH.vq(R.l.sq)} + ${n(b)}² = ${SH.vq(e2)}, so the slant edge is √${SH.vq(e2)} ${ex ? "=" : "≈"} ${ex ? n(e) : SH.fx(e, dp)} ${R.u}.` }));
  }
  /* from the slant edge back to the perpendicular height */
  for(let t = 0; t < 300; t++){
    const b = rnd(2, 8), e = rnd(6, 18), h2 = e * e - 2 * b * b; if(h2 <= 0) continue; const h = Math.sqrt(h2); if(h / b < .8 || h / b > 2.7) continue; const l2 = e * e - b * b, ex = Math.abs(h - Math.round(h)) < 1e-9, u = pick(["cm", "m"]);
    const q = { tab:1, k:"sq", half:b, l:Math.sqrt(l2), h, on:true, find:"le", u }; if(!SH.okQ(q).ok) continue; const R = SH.derive(q);
    return ONE(sModel(q, R, "sl", "solid", { cat:"sh-two", key:"two:h", unit:u, pre:"Perpendicular height =", ans:h, dp:ex ? null : dp, only:["solid", "ask", "tri", "sl"], q:`Each slant edge of this square pyramid is ${e} ${u} long, and each side of its base is ${2 * b} ${u}. Find its <b>perpendicular height</b>.${ex ? "" : dpQ(dp)}`, pic:sPic(q, "ask", { v:{ ln:{ h:1, e:1 } }, fix:(sp, E0) => { edgeLab(`${e} ${u}`)(sp, E0); heightQ(sp, E0); } }),
      slips:[{ x:Math.sqrt(l2), msg:"That is the slant height. Now go inside: take away the square of half of the side again." }, { x:Math.sqrt(Math.abs(e * e - 4 * b * b)), msg:`Find the slant height first: on the face, the bottom side is half of ${2 * b} ${u}.` }, { x:Math.sqrt(e * e + 2 * b * b), msg:"The slant edge is the longest of all, so take away." }],
      why:() => `Half of ${2 * b} is ${b}. On the face, slant height² = ${e}² − ${b}² = ${n(l2)}. Inside, perpendicular height² = ${n(l2)} − ${b}² = ${n(h2)}, so it is √${n(h2)} ${ex ? "=" : "≈"} ${ex ? n(h) : SH.fx(h, dp)} ${u}.` }));
  }
  return null;
}
/* ---------- a rectangular pyramid has two slant heights (Spicy only) ---------- */
function reQ(num){ return sQ(2, "spicy", { set:{ s2:"re", num:num || pick(["whole", "dec", "any"]), slg:"h" }, ok:(x, R) => Math.abs(R.l1.v - R.l2.v) > .15 }); }
function hRect(level){
  const q = reQ(); if(!q) return null; const R = SH.derive(q), n = sN, u = R.u, dp = R.sur ? 1 : null, a = [R.l1.v, R.l2.v], w = [R.w, R.d], f = L => L.ex ? `${n(L.v)}` : `√${SH.vq(L.sq)} ≈ ${SH.fx(L.v, 1)}`, sw = "They are the other way round. For the triangles on one pair of edges, the right triangle inside goes across half of the <b>other</b> side.";
  return MULTI(sModel(q, R, "solid", "solid", { cat:"sh-rect", key:"rect", only:["solid", "tri", "sl", "tri2", "sl2"], ans:a, dp, labs:w.map(x => `For a triangle on ${an1(n(x))} ${u} edge:`), units:[u, u], q:`The base of this rectangular pyramid is ${n(R.w)} ${u} by ${n(R.d)} ${u}, and its perpendicular height is ${n(q.h)} ${u}. Find both <b>slant heights</b>.${dp ? " Give each answer to 1 decimal place." : ""}`, pic:sPic(q, "solid"),
    slips:[0, 1].map(i => [{ x:a[1 - i], msg:sw }, { x:Math.hypot(q.h, w[1 - i]), msg:"The right triangle only goes to the middle: use half of the side." }, { x:q.h, msg:"That is the perpendicular height." }, { x:Math.sqrt(Math.abs(q.h * q.h - w[1 - i] * w[1 - i] / 4)), msg:"The slant height is the longest side, so add the squares." }]),
    why:() => `On the ${n(R.w)} ${u} edges: √(${n(q.h)}² + ${n(R.d / 2)}²) = ${f(R.l1)} ${u}. On the ${n(R.d)} ${u} edges: √(${n(q.h)}² + ${n(R.w / 2)}²) = ${f(R.l2)} ${u}.` }));
}
