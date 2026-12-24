/* =====================================================================
   WHAT DOES THE GRAPH SAY?   the tool: ENG.gs
   The board shows the question's own graph, large, from the start (on a
   phone the card has it). Its steps point at the parts of the graph that
   answer the question: beside at Sweet and Mild up to the step before the
   answer, on request at Medium, after checking at Spicy.
   ===================================================================== */
const gPic = (mq, R, o) => ePic("gs", mq, R, "fig", Object.assign({ W:520, H:360, u:14.5, aria:"The graph for this question" }, o || {}));
const TIPG = { read:"Read the title and the labels first. Then find the part you need.", tfc:"Which part of the graph would show it? Is it there at all?", pat:"Look at the whole line, not only at the last point.", fair:"Look at the axes, the numbers and the shapes." };
const gM = (mq, R, only, o) => model("gs", mq, only, Object.assign({ R, fig:"fig", view:"The graph", tip:TIPG[{ 1:"read", 2:"tfc", 3:"pat", 4:"fair" }[mq.tab]] }, o || {}));
/* what the panel says before checking */
const LOOKAT = { unit:["The scale first", "Before you read a value, find out what one gap, one symbol, one dot or one leaf stands for."], read:["Read one value", "Find the part you need. Then go to the scale, the key or the total."], two:["Two parts", "Read each part first. Then compare them, or put them together."], all:["The whole graph", "Which parts do you need for this question?"] };
const G_EASY = ["col", "pict", "dot", "line"], G_MID = ["col", "pict", "pie", "bar", "dot", "stem", "hist", "line"], G_HARD = ["pie", "bar", "stem", "hist", "line", "pict", "dot", "col"];
let gsUsed = [];
function gKind(lv, L){ const n = lvN(lv), C = L || (n === 0 ? G_EASY : n === 1 ? G_MID : G_HARD), F = C.filter(k => !gsUsed.includes(k)), k = pick(F.length ? F : C); gsUsed.push(k); if(gsUsed.length > 5) gsUsed.shift(); return k; }
/* the answer as a number to type: "$25", "18 m²", "5 students", "24°C" */
function asNum(t){ const q = /^(\d+)\/(\d+)$/.exec(String(t)); if(q) return { pre:"", x:q[1] / q[2], u:"", fr:true }; const m = /^(\$?)([\d.\u202f]+)(.*)$/.exec(String(t)); return m && isFinite(+m[2].replace(/\u202f/g, "")) ? { pre:m[1], x:+m[2].replace(/\u202f/g, ""), u:m[3].trim() } : null; }
const plur = u => ({ student:"students", game:"games", tree:"trees", drink:"drinks", book:"books", can:"cans", plant:"plants", apple:"apples", person:"people", seedling:"seedlings", bird:"birds", beat:"beats", score:"scores", day:"days" })[u] || u;
/* reading questions: which = unit, read, two or all */
function gRead(lv, which, kinds){
  const n = lvN(lv), k = gKind(lv, kinds), E0 = ENG.gs; let q, R, I, w = which;
  for(let t = 0; t < 40; t++){ const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:1 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); I = R.items[w]; if(I) break; }
  const N = asNum(I.opts[0][0]), typed = n >= 2 && N && w !== "unit" && !(k === "stem" && w === "read" && false), why = () => I.why;
  const only = w === "read" || w === "two" || w === "all" ? ["unit", w] : [w], fr = k === "pie" || k === "bar", ask = fr && (w === "read") ? I.ask : I.ask;
  let s; if(typed){ s = numS([{ lab:N.fr ? "Type a fraction, like 3/4:" : "", pre:N.pre, unit:plur(N.u), ans:N.x, slips:I.opts.slice(1).map(o => { const z = asNum(o[0]); return z && z.x !== N.x ? { x:z.x, msg:o[1] } : null; }).filter(Boolean) }], why); }
  else s = mcS(I.opts.map(o => opt(o[0], o[1] === 1, o[1] === 1 ? "" : o[1])), why);
  return item(w === "unit" ? "gs-unit" : w === "read" ? "gs-read" : w === "two" ? "gs-two" : "gs-all", cap(ask), s, { pic:gPic(q, R), same:true, m0:gM(q, R, only, { stop:only.length > 1 ? "unit" : "fig", tips:LOOKAT }), m1:gM(q, R, only), key:"gr" + w + k, calc:typed });
}
/* a part of the graph to tap */
function gTap(lv){
  const n = lvN(lv), E0 = ENG.gs, k = gKind(lv, n === 0 ? ["col", "pict", "dot", "line", "pie"] : null); let q, R, T;
  for(let t = 0; t < 40; t++){ const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:1 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); const L = E0.tapItems(R, E0.rng(q.seed)); const H = L.filter(x => !/^Tap the (biggest|smallest)|^Which has the (most|fewest)/.test(x.ask)); T = pick(n >= 1 && H.length ? H : L); if(T) break; }
  /* the tool's own step for reading, turned to this question */
  const R1 = Object.assign({}, R, { items:Object.assign({}, R.items, { read:Object.assign({}, R.items.read, { ask:T.ask, why:T.why, on:T.on, gd:T.gd }) }) });
  return item("gs-tap", T.ask, tapS(T.right, () => T.why), { pic:gPic(q, R, { over:E1 => tapSVG(E1.G.els, [], null, R.cats) }), same:true, tapN:R.n, labs:R.cats, m0:gM(q, R, ["unit"], { stop:"fig", tips:LOOKAT }), m1:gM(q, R1, ["read"]), key:"gt" + k });
}
/* true, false or can't tell, and the evidence */
const VNM = { T:"True", F:"False", C:"We can’t tell" };
function gTfc(lv, v, kinds){
  const n = lvN(lv), E0 = ENG.gs, k = gKind(lv, kinds), v0 = v || pick(["T", "F", "C"]); let q, R, S0, st;
  for(let t = 0; t < 60 && !st; t++){
    const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:2 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); S0 = E0.statements(R, E0.rng(q.seed));
    /* evidence that can be shown: a few parts, not the whole graph. Easy statements first */
    const L = S0.filter(s => s.v === v0 && (v0 === "C" || (s.ev.length && s.ev.length <= Math.min(3, R.n - 2)))), H = L.filter(s => /more than half|twice|quarter|or more|taller|changed the most|never/i.test(s.t));
    st = pick(n >= 2 && H.length ? H : L);
  }
  if(!st) return null;
  /* the evidence is every part the statement is about (a place with nothing above it doesn't need a tap, unless that is the point).
     The question says how many, whichever answer is chosen; for a statement nobody can check, the number is made up */
  const ev = (e => e.length ? e : st.ev)(st.ev.filter(i => R.f[i] > 0 || q.kind === "line")), m = v0 === "C" ? rnd(1, 2) : ev.length;
  const R1 = Object.assign({}, R, { st:[st] }), P = R.pieces, oth = S0.filter(s => s.v === "C" && s.need !== st.need && s.need), kn = E0.SHOWN[k];
  /* what we would need to know: one thing the graph already shows, and one that is missing but beside the point */
  const need = shuffle([v0 === "C" ? opt(cap(st.need), true) : null, opt(cap(kn), false, "The graph already shows that."), oth[0] ? opt(cap(oth[0].need), false, "The graph doesn’t show that, but it isn’t what the statement is about.") : null, oth[1] && v0 !== "C" ? opt(cap(oth[1].need), false) : null].filter(Boolean));
  const B = i => i === 2 ? { ask:"What would we need to know?", opts:need } : { ask:`Show the evidence: tap the ${m === 1 ? `${P[0]} that shows` : `${wordN(m)} ${P[1]} that show`} it.`, tap:true, m, what:m === 1 ? P[0] : P[1] };
  return item("gs-tfc", `True, false, or can’t we tell from this graph?<div class="claim">${st.t}</div>Choose, then give the evidence.`, twoS(["T", "F", "C"].map(x => opt(VNM[x], x === v0)), B, () => `<b>${VNM[v0]}.</b> ${st.why}${v0 === "C" ? " That is what we would need to know." : ""}`, { row:true, ev, st, fixA:i => v0 === "C" ? "The graph doesn’t show enough to say." : i === 2 ? "The graph does show enough to decide." : "Check it against the graph." }),
    { pic:gPic(q, R1, { over:E1 => tapSVG(E1.G.els, [], null, R.cats) }), same:true, tapN:R.n, labs:R.cats, m0:gM(q, R1, [], { stop:"fig" }), m1:gM(q, R1, ["s0"]), key:"gc" + k + v0 });
}
/* what comes next? */
const patD = q => { const E0 = ENG.gs, R = E0.derive(q), c = R.c, s = E0.sens(c, R.f, 1), hi = Math.max(...R.f, ...R.nx, s.hi), sc = c.dp ? { step:.5, top:Math.ceil(hi / .5 + 1e-9) * .5 } : E0.niceScale(hi * (c.full ? 1 : 1.04), 6), off = c.k === "cycle" ? Math.max(0, R.n - Math.min(R.n, c.per + 5)) : 0;
  const at = c.at ? c.at(E0.lab3(c, R.n)) : "next", U = c.u && /^ ?[a-z]/i.test(c.u) ? c.u : "";
  const how = c.k === "steady" ? `The last reading is ${E0.val3(c, R.f[R.n - 1])}. The changes so far go from ${E0.chg(s.by[0])} to ${E0.chg(s.by[1])}, so look between ${E0.span3(c, s.lo, s.hi, "and")}.` : c.k === "level" ? `The changes are getting smaller, and the last one was ${E0.chg(s.by[0])}. So look between ${E0.span3(c, s.lo, s.hi, "and")}.` : c.k === "cycle" ? `It repeats every ${c.per} readings. The matching readings so far were ${andJ(s.by.map(v => E0.val3(c, v)))}, so look between ${E0.span3(c, s.lo, s.hi, "and")}.` : `There is no pattern to follow, so use the lowest and the highest: between ${E0.span3(c, s.lo, s.hi, "and")}.`;
  return { R, c, s, at, how, d:{ k:"rng", f:R.f.slice(), cats:Array.from({ length:R.n + 1 }, (_, i) => E0.lab3(c, i)), step:sc.step, top:sc.top, snap:c.dp ? .1 : hi > 60 ? 1 : 1, small:false, x:c.x, y:c.y, title:c.title, rng:s, real:R.nx[0], how, dp:c.dp, sh:v => E0.sh3(c, v), H:330 } }; };
const patQ = k => { const E0 = ENG.gs; return trying(() => E0.makeQ(3, { k3:k || "mix" }), x => x.kind === k || !k, 60); };
let patUsed = [];
const patK = L => { const F = L.filter(k => !patUsed.includes(k)), k = pick(F.length ? F : L); patUsed.push(k); if(patUsed.length > 2) patUsed.shift(); return k; };
function gPred(lv){
  const n = lvN(lv), k = patK(n === 0 ? ["steady", "cycle"] : n === 1 ? ["steady", "cycle", "level"] : ["level", "cycle", "none", "steady"]), q = trying(() => patQ(k), x => x.ctx !== "die", 40), P = patD(q), c = P.c, inn = P.R.nx[0] >= P.s.lo - 1e-9 && P.R.nx[0] <= P.s.hi + 1e-9;
  return item("gs-pred", `${c.t} Drag the two ends to show the range you expect ${P.at === "next" ? "next" : P.at}. Too wide says nothing, and too narrow is a guess.`, dzS(P.d, () => `${P.how} The next reading was ${ENG.gs.val3(c, P.R.nx[0])}.${inn ? "" : " That is outside the sensible range: a prediction isn’t a promise."}`),
    { m0:gM(q, P.R, ["look", "pat"], { fig:null, stop:"pat", view:"The pattern" }), m1:gM(q, P.R, ["look", "pat", "rng", "real"], { fig:null, view:"The pattern" }), key:"gp" + k, wide:true });
}
function gPat(lv){
  const n = lvN(lv), k = patK(["steady", "level", "cycle", "none"]), q = patQ(k), R = ENG.gs.derive(q), c = R.c, O = ENG.gs.patOpts(R), W = { steady:"The changes would all be about the same size.", level:"The changes would get smaller and smaller.", cycle:"The same shape would come round again and again.", none:"Look again: there is a pattern." };
  const why = { steady:"Every change is about the same size, and in the same direction.", level:"The changes get smaller and smaller, so it is settling down.", cycle:`The same shape comes round every ${c.per} readings.`, none:"It goes up and down with nothing to follow. We can only say how low and how high it goes." }[k];
  return item("gs-pat", `${c.t} What pattern do the readings show?`, mcS(O.map(([x, t]) => opt(t, x === k, W[x])), () => why, { keep:true }), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["pat"]), key:"ga" + k, mcTwo:true });
}
function gFar(lv){
  const k = patK(["steady", "level", "cycle", "none"]), q = patQ(k), R = ENG.gs.derive(q), c = R.c;
  return item("gs-far", `${c.t} ${c.farQ}`, mcS(c.far.map(o => opt(o[0], o[1] === 1, o[1] === 1 ? "" : o[1])), () => c.farT), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["pat", "far"]), key:"gf" + c.id });
}
/* is it fair? */
let fairUsed = [];
const fairC = ok => { const L = ENG.gs.FAIR.filter(ok || (() => true)), F = L.filter(c => !fairUsed.includes(c.id)), c = pick(F.length ? F : L); fairUsed.push(c.id); if(fairUsed.length > 10) fairUsed.shift(); return c; };
const FAIRR = { zero:"The scale starts at 0 and goes up in equal steps, so the heights match the numbers", scale:"The scale starts at 0 and goes up in equal steps, so the heights match the numbers", times:"The times are evenly spaced, so the slope shows the real change", size:"Every picture is the same size, so more pictures always means more", tilt:"It is drawn flat, so each sector shows its real share", squash:"The scale fits the data, so we can see the change", window:"It shows all of the data" };
function gFair(lv){
  const n = lvN(lv), E0 = ENG.gs, fair = Math.random() < .4, c = fairC(n === 0 ? x => ["zero", "size", "scale", "squash"].includes(x.k) : null), q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), T = E0.TRICK;
  const rF = shuffle([opt(FAIRR[c.k], fair), opt("It has a title and a source", false, "An unfair graph can have a title and a source as well."), opt("The headline sounds exciting", false, "A headline can say anything. Check it against the graph.")]);
  const ks = E0.trickOpts(c), more = E0.TK.filter(x => !ks.includes(x) && !(n < 2) && !["zero"].includes(x)), rU = shuffle(ks.map(x => opt(T[x].n, !fair && x === c.k, fair ? "" : "This graph doesn’t do that.")));
  const say = fair ? E0.derive(q).c.say : `${T[c.k].n}. ${E0.TRT[c.k](c)}`;
  const scn = fair ? { col:{ gT:{ c:"#0f172a" } } } : null, m = gM(q, R, fair ? ["fair"] : ["look", "trick", "fix", "fair"]);
  return item("gs-fair", `${c.t} Is the graph fair, or could it mislead us? Choose, then say why.`, twoS([opt("Fair", fair), opt("Misleading", !fair)], i => ({ ask:i === 0 ? "What makes it fair?" : "What makes it misleading?", opts:i === 0 ? rF : rU }), () => `<b>${fair ? "Fair" : "Misleading"}.</b> ${fair ? FAIRR[c.k] + ". " + say : say}`, { row:true, fixA:() => fair ? "Check where the scale starts, the steps on it, and the sizes of the pictures. Nothing here hides the numbers." : "Look closely at the axes, the numbers and the shapes." }),
    { pic:gPic(q, R, { scn, stepId:fair ? "fair" : null }), same:true, scn, scn2:scn, m0:gM(q, R, [], { stop:"fig", figAt:fair ? "fair" : null }), m1:fair ? gM(q, R, ["fair"], { fig:null }) : m, key:"gq" + c.k + fair });
}
function gTrick(lv){
  const c = fairC(), E0 = ENG.gs, q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), T = E0.TRICK;
  return item("gs-trick", `${c.t} This graph is misleading. What makes it look that way?`, mcS(E0.trickOpts(c).map(x => opt(T[x].n, x === c.k, "This graph doesn’t do that.")), () => E0.TRT[c.k](c)), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gk" + c.k });
}
/* a fair headline */
function gHead(lv){
  const c = fairC(), E0 = ENG.gs, q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), vals = c.k === "times" ? c.xs : null;
  const L = c.fair.map((h, i) => opt(`“${h}”`, i === 0, i ? c.fx[i - 1] : ""));
  return item("gs-head", `${c.t} The headline goes too far. Which headline do the numbers support?${["tilt", "window", "squash"].includes(c.k) ? freqT(c.x, c.cats || c.labs, cap(c.y || "Share"), c.f.map(v => c.pre ? c.pre + v.toFixed(2) : V(v) + (c.un === "%" ? "%" : ""))) : ""}`, mcS(L, () => c.say), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gh" + c.id });
}
/* how big does it look, and how big is it? */
function gSize(lv){
  const E0 = ENG.gs, c = fairC(x => ["zero", "scale", "size"].includes(x.k) && Number.isInteger(r10(E0.looks(x, 1).r))), q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), A = c.cats[c.a], B = c.cats[c.b], L = r10(E0.looks(c, 1).r), a = c.f[c.a], b = c.f[c.b], dif = r10(b - a), real = r10(b / a), one = c.un ? c.un.trim() : c.of;
  const R1 = { lab:c.k === "size" ? `The picture for ${lc1K(B)} looks` : `${B}’s column looks`, unit:c.k === "size" ? "times as big" : "times as tall", ans:L, slips:[{ x:real, msg:c.k === "size" ? `It is ${dzNum(real)} times as tall and ${dzNum(real)} times as wide, so how many times as much of the page does it cover?` : `That is what the numbers say. How many times as tall does the column look?` }] };
  const R2 = c.k === "zero" ? { lab:`${B} really has`, unit:`${one} more than ${A}`, ans:dif, slips:[{ x:L, msg:"That is how it looks. Read the numbers on the scale." }] } : { lab:`${c.k === "size" ? (/^\d/.test(B) ? "In " + B : cap(B)) + " there were really" : "Really there were"}`, unit:`times as many ${c.of}`, ans:real, slips:[{ x:L, msg:"That is how it looks. Read the numbers." }, { x:dif, msg:`${dif} is the difference. How many times as many?` }] };
  if(c.id === "attend") R2.lab = `On ${B === "Mon" ? "Monday" : B} there were really`, R2.unit = `% more than on ${A === "Fri" ? "Friday" : A}`, R1.lab = "Monday’s column looks";
  return item("gs-size", `${c.t} Compare ${c.k === "size" ? `the picture for ${lc1K(B)} with the one for ${lc1K(A)}` : `the column for ${B} with the column for ${A}`}. How much bigger does it look, and what do the numbers say?`, numS([R1, R2], () => `${E0.seemT ? "" : ""}It looks ${dzNum(L)} times as ${c.k === "size" ? "big" : "tall"}. The numbers are ${dzNum(a)} and ${dzNum(b)}: ${c.k === "zero" ? `a difference of ${dzNum(dif)}` : `${dzNum(real)} times as many`}. ${E0.TRT[c.k](c)}`), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gz" + c.k, calc:true });
}
