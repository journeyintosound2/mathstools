
/* =====================================================================
   QUESTIONS — the triangles come from the teaching tool's own makeQ and
   derive (the same contexts, numbers and calculator keys), so the answer
   and the model agree. An item: { cat, eng ("sq" or null), mq (the tool's
   question, or null), R (the tool's derive of it), stop (the step the
   model stops at before checking), start (the step it opens on), set (the
   tool's settings for the model), maskV (values hidden until the question
   is checked), hideNums (numbers hidden in the step words), q (the
   question), pic (a picture on the card), lines (the answer line, with
   @F0@ boxes), steps:[one], puz (the cut-and-move puzzle, done first) }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "sq" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vs(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", puz:o.puz || null, key:o.key || "" };
}
/* the slips and nudges that would equal the answer at the places asked aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, exact (the exact value, √n, for a nudge) } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int, rootN:o.rootN == null ? null : o.rootN };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* an exact square root: o.n (the number under the root); √n, k√m with k²m = n, or sqrt(n) are all right */
function SURD(o){
  const f = { t:"surd", base:0, ans:Math.sqrt(o.n), n:o.n, dp:null, slips:(o.slips || []).filter(x => isFinite(x.x) && Math.abs(x.x - Math.sqrt(o.n)) > 1e-6), nudges:[] };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why, surd:true }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const dpOf = i => o.dp == null ? null : (Array.isArray(o.dp) ? o.dp[i] : o.dp);
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:dpOf(i), tol:null,
    slips:keepOff((o.slips || [])[i], a, dpOf(i)), nudges:keepOff((o.nudges || [])[i], a, dpOf(i)), int:!!o.int }));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
  it.plines = lines;
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* click one side: o.ans = the side (AB, BC or CA); o.tri = the picture's options */
function PICK(o){
  return itemOf(o, [], stepOf(o.cat, "pick", { tri:o.tri, ans:o.ans, why:o.why }));
}
/* the cut-and-move puzzle goes first: drag the pieces into the square on the hypotenuse */
function withPuz(it, a, b){
  it.puz = { a, b, off:[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], placed:[false, false, false, false, false], done:false, helped:false, sel:null };
  return it;
}

/* ---------- the tool's questions, made to order ---------- */
/* the tool's settings for the model: no class votes, predictions or estimates (they need the class) */
const sqSet = (tab, o) => Object.assign({ tab, fam:"triad", side:"mix", ans:"mix", prob:"2d", num:"mix", ctx:"no", ex:"dec", dp:1, turn:false, noRight:false, pred:false, est:false, mis:false, two:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
const trunc = (x, dp) => { const f = Math.pow(10, dp); return Math.floor(x * f + 1e-9) / f; };
const allInt = a => a.every(v => v == null || isInt(v));
/* a side to find (tab 4). o: { side:"hyp"|"short"|"mix", num:"triad"|"whole"|"dec", ctx:"no"|"ctx", turn, dp, exact (n whole, not a square), max, test(q, R) } */
function gen4(o){
  o = o || {};
  const num = o.num || "triad";
  const set = sqSet(4, { side:o.side || "mix", num:num === "triad" ? "triad" : num, ctx:o.ctx || "no", turn:!!o.turn, dp:o.dp || 1, ex:o.exact ? "both" : "dec" });
  for(let t = 0; t < 400; t++){
    const q = makeQ(4, set);
    if(!q || !okQ(q).ok) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    if(o.side && o.side !== "mix" && (q.want === "hyp") !== (o.side === "hyp")) continue;
    if(o.ctx === "no" && !o.turn && q.ori && (q.ori.r || q.ori.m)) q.ori = ORIG;
    const R = derive(q), sides = [R.T.h, R.T.v, R.T.c];
    if(num === "triad" && !(R.ex != null && (q.ctx ? true : allInt(sides)))) continue;
    if(num === "whole" && !(allInt([q.h, q.v, q.c, q.kv]) && R.ex == null)) continue;
    if(num === "dec" && (R.ex != null || allInt([q.h, q.v, q.c, q.kv]))) continue;
    if(o.exact && !(R.wholeN && R.ex == null)) continue;
    if(o.max && Math.max(...sides) > o.max) continue;
    if(o.min && Math.min(R.T.h, R.T.v) < o.min) continue;
    if(R.ex == null && edgy(R.x, set.dp)) continue;
    if(R.ex == null && edgy(R.x, 1)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* the triangle of a tab-4 question, as the tool's model draws it: C the right angle, CA along (h), CB up (v) */
const pts4 = R => { const P = { C:[0, 0], A:[-R.T.h, 0], B:[0, R.T.v] }; Object.keys(P).forEach(k => { P[k] = orient(P[k], R.ori); }); return P; };
const EDGE4 = { h:"CA", v:"BC", c:"AB" };
/* its picture: the two sides we know and x */
function pic4(R, o){
  o = o || {};
  const labs = {};
  ["h", "v", "c"].forEach(r => { labs[EDGE4[r]] = r === R.unk ? { t:"x", c:"u" } : R.known.includes(r) ? { t:ULAB(R.T[r], R.u) } : null; });
  return PY.tri(Object.assign({ P:pts4(R), ra:"C", labs, aria:"A right-angled triangle with two sides given and the side x to find" }, o));
}
/* the usual slips when finding a side */
function sideSlips(R){
  const T = R.T, slips = [];
  if(R.unk === "c"){
    const p = T.h, q = T.v;
    slips.push({ x:p + q, msg:`You added the two sides. Pythagoras adds their <b>squares</b>: ${XV}² = ${vs(p)}² + ${vs(q)}², then take the square root.` });
    slips.push({ x:Math.sqrt(Math.abs(sqv(p) - sqv(q))), msg:`You took one square away from the other. ${XV} is the hypotenuse (opposite the right angle), the longest side: <b>add</b> the squares.` });
    slips.push({ x:R.n, msg:`That's ${XV}², the area of the square on ${XV}. Now undo the square: ${XV} = √${vs(R.n)}.` });
    slips.push({ x:Math.sqrt(2 * p + 2 * q), msg:`${vs(p)}² means ${vs(p)} × ${vs(p)}, not ${vs(p)} × 2.` });
  } else {
    const c = T.c, k = T[R.known[1]];
    slips.push({ x:Math.sqrt(sqv(c) + sqv(k)), msg:`You added the squares, and got a side longer than the hypotenuse (${vs(c)}). ${XV} is a shorter side: <b>take</b> one square away: ${XV}² = ${vs(c)}² − ${vs(k)}².` });
    slips.push({ x:c - k, msg:`You took the sides away. Pythagoras works with their <b>squares</b>: ${XV}² = ${vs(c)}² − ${vs(k)}², then take the square root.` });
    slips.push({ x:R.n, msg:`That's ${XV}², the area of the square on ${XV}. Now undo the square: ${XV} = √${vs(R.n)}.` });
    slips.push({ x:Math.sqrt(Math.max(0, 2 * c - 2 * k)), msg:`${vs(c)}² means ${vs(c)} × ${vs(c)}, not ${vs(c)} × 2.` });
  }
  return slips;
}
const cutMsg = (x, dp) => ({ x:trunc(x, dp), msg:`Round, don't just cut the digits off: ${fx(x, dp + 2)}… rounds to ${fx(x, dp)}.` });
/* the working, in words */
function sideWhy(R, dp){
  const T = R.T, u = R.u ? " " + R.u : "", n = vs(R.n);
  const xs = R.ex != null ? `${XV} = √${n} = ${vs(R.ex)}${u}` : `${XV} = √${n} ≈ ${fx(R.x, dp)}${u}`;
  if(R.unk === "c") return `${XV} is the hypotenuse (opposite the right angle), so add the squares: ${XV}² = ${vs(T.h)}² + ${vs(T.v)}² = ${vs(sqv(T.h))} + ${vs(sqv(T.v))} = ${n}, and ${xs}.`;
  const k = T[R.known[1]];
  return `The hypotenuse is ${vs(T.c)} (opposite the right angle), so ${XV} is a shorter side: take a square away. ${XV}² = ${vs(T.c)}² − ${vs(k)}² = ${vs(sqv(T.c))} − ${vs(sqv(k))} = ${n}, and ${xs}.`;
}
const dpWords = dp => dp === 1 ? "to 1 decimal place" : dp === 2 ? "to 2 decimal places" : "to the nearest whole number";
/* the model for a side: the tool's tab 4 for THIS triangle */
const triKey = R => "t:" + [R.T.h, R.T.v, R.T.c].map(v => Math.round(v * 1000) / 1000).sort((a, b) => a - b).join(",");
const model4 = (g4, stop, o) => Object.assign({ key:triKey(g4.R), mq:g4.q, R:g4.R, set:g4.set, stop:stop || "squares", maskV:["x", "cres"], hideNums:[g4.R.ex, g4.R.ex == null ? fx(g4.R.x, g4.set.dp) : null, g4.R.cres],
  view:g4.R.ctx ? "The triangle in the picture, then Pythagoras" : "Find a side" }, o || {});

/* ---------- other triangles for the hypotenuse, the squares and the converse ---------- */
const SMALLT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];
const NONSTD = [{ r:90, m:false }, { r:180, m:false }, { r:270, m:false }, { r:0, m:true }, { r:90, m:true }, { r:180, m:true }, { r:270, m:true }];
const oriFor = level => level === "sweet" ? pick([ORIG, { r:0, m:true }]) : pick(NONSTD.concat([{ r:rnd(15, 40), m:false }, { r:rnd(200, 240), m:true }, { r:rnd(110, 150), m:false }]));
const LETTERS = ["PQR", "ABC", "XYZ", "KLM", "DEF", "STU", "LMN"];
/* corners named by a word triple: { A, B, C } */
const lettersOf = () => { const L = pick(LETTERS).split(""), sh = shuffle([0, 1, 2]); return { A:L[sh[0]], B:L[sh[1]], C:L[sh[2]] }; };
const sideNm = (L, g) => L[g[0]] + L[g[1]];
/* the model for "which side is the hypotenuse": the tool's tab 1 on ANOTHER triangle (a worked example) */
function hypModel(avoid){
  const t = pick(SMALLT.filter(s => !avoid || s[2] / s[0] !== avoid[2] / avoid[0]));
  const mq = { tab:1, a:t[0], b:t[1], u:"cm" };
  return { mq, R:derive(mq), set:sqSet(1), stop:"last", view:"The hypotenuse (another triangle)" };
}
/* the model for the squares: the tool's tab 2 on THIS triangle (whole-number sides a, b) */
function sqModel(a, b, mask, stop){
  const mq = { tab:2, a, b };
  return { mq, R:derive(mq), set:sqSet(2), stop:stop || "count", maskV:mask || ["c", "c2"], view:"Squares on the sides" };
}
/* the model for the theorem itself: the tool's tab 3 (cut and move) */
function cutModel(a, b, stop, other){
  const mq = { tab:3, a, b };
  return { mq, R:derive(mq), set:sqSet(3), stop:stop || "last", maskV:["c2"], view:other ? "Cut and move (another triangle)" : "Cut and move" };
}
/* the model for is it right-angled: the tool's tab 5 */
function convModel(s, stop){
  const mq = { tab:5, s:s.slice(), ctx:null, u:"cm" };
  return { mq, R:derive(mq), set:sqSet(5), stop:stop || "long", maskV:["g"], view:"Is it right-angled?" };
}
