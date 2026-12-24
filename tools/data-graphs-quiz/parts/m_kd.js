/* =====================================================================
   WHAT KIND OF DATA?   the tool: ENG.kd
   The model before checking is the path (would an average mean something?
   then: a value in between, or an order?). After checking the tool walks
   this very card along it.
   ===================================================================== */
const KN = { nom:"Nominal", ord:"Ordinal", dis:"Discrete", con:"Continuous" }, KNL = { nom:"nominal", ord:"ordinal", dis:"discrete", con:"continuous" };
const KSAY = { nom:"names with no order", ord:"names with an order", dis:"numbers we count", con:"numbers we measure" };
const kdPath = id => model("kd", { tab:1, kind:"sort", ids:[id] }, [], { fig:"path", view:"The path", tip:"Would an average of the answers mean something? Then ask the next question on the path." });
const kdWalk = ids => model("kd", { tab:1, kind:"sort", ids:[].concat(ids) }, ["var", "k1", "k2"], { view:"The path" });
const kdNum = c => c.k === "dis" || c.k === "con";
/* cards already used on this paper aren't used again while there are others */
let kdUsed = new Set();
function kdCard(k, tr, no){ const C = ENG.kd.CARDS.filter(c => (!k || [].concat(k).includes(c.k)) && (tr == null || !!c.tr === tr) && !(no || []).includes(c.id)), F = C.filter(c => !kdUsed.has(c.id)), c = pick(F.length ? F : C); if(c) kdUsed.add(c.id); return c; }
const kdAns = c => c.a.map(v => ENG.kd.valT(c, v) + (typeof v === "number" && c.u ? c.u : "")).join(", ");
const cardH = c => `<div class="kCard"><b>${c.q}</b><span>${kdAns(c)}</span></div>`;
const kdWhy = c => `${kdNum(c) ? "" : c.r1 ? c.r1 + " " : ""}${c.r2} So “${c.v}” is <b>${KNL[c.k]}</b>${c.k === "nom" || c.k === "ord" ? " (categorical)" : " (numerical)"}.`;

/* the path alone */
const kdBare = () => model("kd", { tab:1, kind:"sort", ids:["pets"] }, [], { fig:"path", view:"The path", tip:"Would an average of the answers mean something? Then ask the next question on the path.", scn:{ skip:["a*", "s0*"] } });
/* two kinds and the two reasons (Sweet), then four and four */
const REAS = { nom:"The answers are names or labels, and none comes before another", ord:"The answers are names, and they have an order", dis:"The answers are counted, with nothing in between", con:"The answers are measured: there is always a value in between" };
function kKind(lv, wide){
  const n = lvN(lv);
  if(n === 0 && !wide){
    /* numerical or categorical */
    const num = Math.random() < .5, c = kdCard(num ? ["dis", "con"] : ["nom", "ord"], false), A = [["Numerical", num], ["Categorical", !num]].map(([h, ok]) => opt(h, ok));
    const R = shuffle([opt("The answers are amounts, so an average would mean something", num), opt("The answers are names, so an average would mean nothing", !num)]);
    return item("kd-kind", `Here are five answers to a question. What kind of data are they? Then choose the reason.${cardH(c)}`, twoS(A, () => ({ ask:"Why?", opts:R }), () => `${kdNum(c) ? "The answers are amounts, so an average makes sense." : "The answers are names, so there is nothing to average."} “${c.v}” is <b>${num ? "numerical" : "categorical"}</b>.`, { row:true }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kk" + c.id });
  }
  const c = n >= 3 ? kdCard(null, Math.random() < .8 ? true : null) : n === 2 ? kdCard(null, Math.random() < .35 ? true : null) : kdCard(null, false);
  const pair = kdNum(c) ? ["dis", "con"] : ["nom", "ord"], K = n <= 1 ? pair : ["nom", "ord", "dis", "con"], L = K.map(k => opt(KN[k], k === c.k));
  const extra = c.tr && !kdNum(c) ? opt("The answers are numbers, so they are counted", false, "") : null;
  const R = shuffle(K.map(k => opt(REAS[k], k === c.k)));
  if(extra && R.length < 5) R.splice(rnd(0, R.length), 0, extra);
  return item("kd-kind", `Here are five answers to a question. What kind of data are they? Then choose the reason.${cardH(c)}`, twoS(L, () => ({ ask:"Why?", opts:R }), () => kdWhy(c), { row:K.length === 2, grid:K.length === 4 }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kk" + c.id, wide:K.length === 4 });
}
/* cards to sort */
function kSort(lv){
  const n = lvN(lv), typ = n === 0 ? "nc" : n === 1 ? pick(["dc", "no"]) : "all", ks = typ === "dc" ? ["dis", "con"] : typ === "no" ? ["nom", "ord"] : ["dis", "con", "ord", "nom"];
  let L = typ === "all" ? shuffle(ks) : shuffle([ks[0], ks[1], ks[2] || ks[0], ks[3] || ks[1]]); if(n === 3) L = L.concat(pick(ks));
  const used = [], C = L.map((k, i) => { const c = kdCard(k, n === 0 || n === 1 ? false : n === 2 ? (i === 0 ? true : false) : (i < 3 ? true : null), used) || kdCard(k, null, used); used.push(c.id); return c; });
  const labs = typ === "nc" ? [["n", "Numerical"], ["c", "Categorical"]] : ks.map(k => [k, KN[k]]), rows = shuffle(C).map(c => ({ h:c.v, a:typ === "nc" ? (kdNum(c) ? "n" : "c") : c.k, c }));
  return item("kd-sort", typ === "nc" ? "Sort these variables: numerical or categorical?" : typ === "dc" ? "These variables are all numerical. Which are discrete, and which are continuous?" : typ === "no" ? "These variables are all categorical. Which are nominal, and which are ordinal?" : "Sort these variables into the four kinds.",
    cfS(rows, labs, () => rows.map(r => `<span class="sL"><b>${r.c.v}</b>: ${typ === "nc" ? (kdNum(r.c) ? "numerical" : "categorical") : KNL[r.c.k]}. ${typ === "nc" ? (kdNum(r.c) ? "The answers are amounts." : "The answers are names.") : r.c.r2}</span>`).join(""), { nudge:typ === "nc" ? "Would an average of the answers mean something?" : typ === "dc" ? "Is it counted, or measured?" : typ === "no" ? "Do the answers have an order of their own?" : "Follow the path for each one." }), { m0:kdBare(), m1:kdWalk(rows.map(r => r.c.id)), key:"ks" + typ, wide:typ === "all" });
}
/* what is the variable? */
function kVar(lv){
  const c = kdCard(null, lvN(lv) < 2 ? false : null), val = kdAns(c).split(", ")[0], who = c.each || "student", vs2 = who === "student" ? "the students" : `the ${who}s`;
  const L = [opt(c.v, true), opt(cap(vs2), false, `${cap(vs2)} are who or what we asked about. The variable is what we record for each one.`), opt(val, false, `“${val}” is one of the answers. The variable is what can change from one answer to the next.`), opt("Five", false, "Five is how many answers there are. The variable is what we record each time.")];
  return item("kd-var", `Five answers were written down. What is the variable?${cardH(c)}`, mcS(L, () => `A variable is something we record that can change from one ${who} to the next. Here it is <b>${lc1K(c.v)}</b>.`), { m0:kdPath(c.id), m1:model("kd", { tab:1, kind:"sort", ids:[c.id] }, ["var", "k1", "k2"], { view:"The path" }), key:"kv" });
}
/* what can we do with the answers? the ladder: count, order, average, in between */
function kUses(lv){
  const n = lvN(lv), t = pick(ENG.kd.TOPICS), k = n === 0 ? pick(["nom", "dis"]) : n === 3 ? pick(["ord", "dis", "con"]) : pick(["nom", "ord", "dis", "con"]), r = t[k], u = r[2] && k !== "ord" ? r[2] : "", i = ["nom", "ord", "dis", "con"].indexOf(k);
  const A = r[1].map(v => V2(v) + u).join(", "), D = ["We can count how often each answer comes up", "We can put the answers in order", "We can find an average", "There is always another value between two answers, however close they are"], Y = [true, i >= 1, i >= 2, i >= 3];
  const WH = [`Any answers can be counted.`, i >= 2 ? "Numbers have an order." : i === 1 ? `${r[2].join(", ")}: these answers have an order.` : `${[...new Set(r[1])].slice(0, 3).join(", ")}: none comes before another.`, i >= 2 ? "Numbers can be added and shared out." : "There is nothing to add up: the answers are names.", i === 3 ? "It is measured, so there is always a value in between." : i === 2 ? "It is counted, so there is nothing in between." : "Names have nothing in between."];
  const rows = D.map((h, j) => ({ h, a:Y[j] ? "y" : "n" }));
  return item("kd-uses", `Which of these are true for these answers?<div class="kCard"><b>${r[0]}</b><span>${A}</span></div>`, cfS(rows, [["y", "True"], ["n", "Not true"]], () => `The data are <b>${KNL[k]}</b>. ${WH.join(" ")}`, { nudge:"Try each one with the answers on the card." }), { m0:kdBare(), m1:model("kd", { tab:2, kind:"four", ctx:t.id, order:[0, 1, 2, 3] }, ["kinds", "t1", "t2", "t3", "t4"], { view:"What each kind can do" }), key:"ku" });
}
const V2 = v => typeof v === "number" ? V(v) : v;
/* the question we ask decides the kind of data */
function kAsk(lv){
  const n = lvN(lv), t = pick(ENG.kd.TOPICS), k = pick(["nom", "ord", "dis", "con"]), O = shuffle(["nom", "ord", "dis", "con"]), ab = x => /^[aeiou]/.test(x) ? "an" : "a";
  const L = O.map(x => opt(t[x][0], x === k, x === k ? "" : `The answers to “${t[x][0]}” are ${KSAY[x]}, so they are ${KNL[x]}.`));
  const ans = `${[...new Set(t[k][1])].slice(0, 4).map(v => V2(v) + (typeof v === "number" && t[k][2] ? t[k][2] : "")).join(", ")}`;
  return item("kd-ask", `We are collecting data about <b>${lc1K(t.t)}</b>, and we want <b>${KNL[k]}</b> data${n === 0 ? `: ${KSAY[k]}` : ""}. Which question should we ask?`, mcS(L, () => `Its answers could be ${ans}: ${KSAY[k]}, so they are <b>${KNL[k]}</b>.`), { m0:kdBare(), m1:model("kd", { tab:2, kind:"four", ctx:t.id, order:[0, 1, 2, 3] }, ["kinds", "t1", "t2", "t3", "t4"], { view:"Same topic, four kinds" }), key:"ka" + t.id });
}
/* somebody has decided: are they right? */
function kWho(lv){
  const n = lvN(lv), tr = n >= 1, c = kdCard(null, tr ? true : false), P = shuffle(NAMESP).slice(0, 2);
  const wrong = { nom:"dis", ord:c.nums ? "dis" : "nom", dis:c.k === "dis" ? "con" : "con", con:"dis" }[c.k];
  const SAY = { nom:x => `“${x}” is nominal: the answers are only names or labels.`, ord:x => `“${x}” is ordinal: the answers have an order.`, dis:x => `“${x}” is discrete: the answers are ${c.k === "con" ? "whole numbers" : c.k === "nom" || c.k === "ord" ? "numbers" : "counted"}.`, con:x => `“${x}” is continuous: ${c.k === "dis" ? "the answers are numbers with lots of values" : "it is measured"}.` };
  const two = shuffle([[c.k, true], [wrong, false]]), L = two.map(([k, ok], i) => opt(`<b>${P[i]}</b>: ${SAY[k](c.v)}`, ok, ok ? "" : k === "dis" && c.k === "con" ? "Whole numbers can still be rounded measurements." : k === "dis" ? "Numbers aren’t always amounts." : ""));
  return item("kd-who", `Who is right?${cardH(c)}`, mcS(L.concat(opt("They are both right", false, "A variable has one kind here.")), () => kdWhy(c), { keep:true }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kw" + c.id });
}
/* three of a kind and one that isn't */
function kOdd(lv){
  const n = lvN(lv), k = pick(["nom", "ord", "dis", "con"]), oth = { nom:n < 2 ? ["dis", "con"] : ["ord"], ord:["nom"], dis:n < 2 ? ["nom", "ord"] : ["con"], con:["dis"] }[k], used = [], add = (kk, tr) => { const c = kdCard(kk, tr, used) || kdCard(kk, null, used); used.push(c.id); return c; };
  const S3 = [add(k, n >= 2 ? null : false), add(k, false), add(k, false)], o = add(pick(oth), n >= 3 ? null : false);
  return item("kd-odd", "Three of these variables are the same kind of data. Which one is different?", mcS(S3.map(c => opt(c.v, false, `“${c.v}” is ${KNL[c.k]}, like two of the others.`)).concat(opt(o.v, true)), () => `“${o.v}” is <b>${KNL[o.k]}</b>: ${lc1K(o.r2)} The other three are ${KNL[k]}.`), { m0:kdBare(), m1:kdWalk([o.id].concat(S3.map(c => c.id))), key:"ko" });
}
/* choose a graph, and the reason that goes with it */
const GBEC = { col:"The heights are easy to compare", pict:"The longest row stands out at a glance", pie:"Each sector is a share of the whole", bar:"Each part is a share of the whole bar", dot:"There is one dot for every value", stem:"It keeps every value, in order", hist:"The classes show where most of the values are", line:"The points are in time order, so the line shows the change" };
function kGraph(lv){
  const n = lvN(lv), E0 = ENG.kd, P = []; E0.DATA.forEach(d => d.ps.forEach((p, i) => P.push([d, i])));
  const ok = P.filter(([d, i]) => { const g = d.ps[i].g, good = d.gs.filter(x => g[x][0] === "good").length, no = d.gs.filter(x => g[x][0] === "no").length; return n < 1 ? good >= 1 && no >= 2 : n < 2 ? no >= 1 : true; });
  const [d, pi] = pick(ok), p = d.ps[pi]; let gs = d.gs.slice(); if(n === 0){ const g0 = gs.find(g => p.g[g][0] === "good"), nos = gs.filter(g => p.g[g][0] === "no"); gs = [g0].concat(nos.slice(0, 2)); }
  gs = shuffle(gs);
  const A = gs.map(g => opt(cap(E0.GN[g]), p.g[g][0] === "good", p.g[g][1])), R = shuffle(gs.map(g => ({ g, h:GBEC[g] }))), good = gs.filter(g => p.g[g][0] === "good");
  const data = d.cats ? freqT(d.x, d.cats, d.y, d.f) : listT(E0.vs ? d.val.map(v => V(v)) : d.val);
  return item("kd-graph", `${d.t} We want to know: <b>${p.ask}</b> Choose a graph, then the reason that goes with it.${data}`, twoS(A, i => ({ ask:`Why ${/^[aeiou]/.test(E0.GN[gs[i]]) ? "an" : "a"} ${E0.GN[gs[i]]}?`, opts:R.map(r => opt(r.h, r.g === gs[i], `That is the reason for ${/^[aeiou]/.test(E0.GN[r.g]) ? "an" : "a"} ${E0.GN[r.g]}.`)) }), () => good.map(g => `<b>${cap(E0.GN[g])}</b>: ${p.g[g][1]}`).join(" ") + (good.length > 1 ? " Either one is a good choice." : ""), { grid:A.length === 4, mustMatch:true }),
    { m0:model("kd", { tab:3, kind:"which", ctx:d.id, p:pi }, [], { fig:"path", view:"The path", tip:"What kind of data are these? That narrows down the graphs. Then ask what we want to see." }), m1:model("kd", { tab:3, kind:"which", ctx:d.id, p:pi }, ["kind", "good", "why", "no"], { view:"Which graph?" }), key:"kg" + d.id, wide:true });
}
