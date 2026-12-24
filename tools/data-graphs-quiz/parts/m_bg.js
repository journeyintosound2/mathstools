/* =====================================================================
   BUILD THE GRAPH   the tool: ENG.bg
   Students draw on the screen. Before checking, the model is a WORKED
   EXAMPLE: the tool builds the same kind of graph from other data, all
   the way. After checking it builds this one.
   ===================================================================== */
const bEx = (tab, kind, only, no) => { const E0 = ENG.bg, mk = { col:E0.makeCol, pict:E0.makePict, dot:E0.makeDot, stem:E0.makeStem, cls:E0.makeCls, gap:() => E0.makeTime("gap"), even:() => E0.makeTime("even"), bar:() => E0.makeShare("bar"), pie:() => E0.makeShare("pie") }[kind];
  const q = trying(mk, x => x.ctx !== no && E0.okQ(x).ok, 80) || mk(); return model("bg", q, only, { view:"Worked example", ex:true }); };
const bOwn = (q, only, o) => model("bg", q, only, Object.assign({ view:"Your data" }, o || {}));
const STEPS_B = { col:["count", "scale", "cols", "words"], pict:["key", "rows", "half", "words"], dot:["line", "drop", "words"], stem:["split", "stems", "leaves", "order", "words"], cls:["cls", "gather", "cols", "words"], poly:["cols", "mid", "poly", "words"], line:["axes", "keep", "scale", "plot", "join", "words"], bar:["whole", "parts", "len", "words"], pie:["whole", "parts", "bend", "one", "ang", "words"] };
const GAPT = (st, sn) => st === sn ? "" : `The numbers on the scale go up in ${st === 1 ? "1s" : dzNum(st) + "s"}${sn * 2 === st ? `, so halfway between two lines is ${dzNum(sn)}` : sn < st ? `, and one small gap is ${dzNum(sn)}` : ""}.`;
const dz2 = (it, cat) => it;

/* a column graph from a table, from tally marks (Medium), or with a scale in 10s or 20s (Spicy) */
function bCol(lv){
  const n = lvN(lv), E0 = ENG.bg; let q, c, d;
  if(n === 3){
    q = trying(() => { const p = E0.makePict(); return p && p.K >= 10 ? p : null; }, p => { const s = E0.niceScale(Math.max(...p.f), 7); return p.f.every(v => v % (s.step / 2) === 0) && p.f.some(v => v % s.step); }, 300);
    if(!q) return null; c = E0.derive(q).c; const sc = E0.niceScale(Math.max(...q.f), 7);
    d = { k:"col", cats:c.cats.slice(0, q.f.length), f:q.f, step:sc.step, top:sc.top, snap:sc.step / 2, small:false, x:c.x, y:E0.yOf(c), title:c.title };
  } else {
    q = trying(E0.makeCol, x => { const s = E0.niceScale(Math.max(...x.f)); return n === 0 ? true : s.step === 2; }, 200); c = E0.derive(q).c; const sc = E0.niceScale(Math.max(...q.f));
    d = { k:"col", cats:c.cats, f:q.f, step:sc.step, top:sc.top, snap:1, small:n >= 2 ? false : null, x:c.x, y:E0.yOf(c), title:c.title };
  }
  if(d.small == null) delete d.small; d.gapT = GAPT(d.step, d.snap);
  return item("bg-col", `${n === 2 ? "Use the tally marks to draw" : "Draw"} the column graph. Drag each column to its height.${freqT(c.x, d.cats, cap(c.of), n === 2 ? d.f.map(tally) : d.f, { tally:n === 2 })}`,
    dzS(d, () => d.cats.map((x, i) => `${x} ${d.f[i]}`).join(", ") + `. ${d.gapT || "Each line on the scale is 1 more."}`, { show:n === 0 }),
    { m0:bEx(1, "col", STEPS_B.col, q.ctx), m1:n === 3 ? bOwn({ tab:1, kind:"col", own:c, f:d.f.slice(), raw:[] }, ["scale", "cols", "words"]) : bOwn(q, STEPS_B.col), key:"bc", wide:true });
}
/* a pictogram: whole and half symbols */
function bPict(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makePict, x => (n === 0 ? [2, 4, 10].includes(x.K) && x.f.length <= 4 : n === 1 ? x.K >= 4 : x.K >= 4) && Math.max(...x.f) / x.K <= 7, 200) || E0.makePict(); if(!q) return null;
  const c = E0.derive(q).c, d = { k:"pict", cats:c.cats.slice(0, q.f.length), f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title };
  return item("bg-pict", `Finish the pictogram. Tap the right-hand side of a place for a whole symbol, or the left-hand side for half.${freqT(c.x, d.cats, cap(c.of), d.f)}`,
    dzS(d, () => `Each symbol stands for ${q.K} ${c.of}, so half a symbol is ${q.K / 2}. ` + d.cats.map((x, i) => `${x}: ${d.f[i]} ÷ ${q.K} = ${dzNum(d.f[i] / q.K)}`).join(", ") + "."), { m0:bEx(1, "pict", STEPS_B.pict, q.ctx), m1:bOwn(q, STEPS_B.pict), key:"bp", wide:true });
}
function bDot(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeDot, x => n === 0 ? x.v.length <= 13 : n === 1 ? x.v.length <= 15 : x.v.length >= 14, 120), R = E0.derive(q), c = R.c, f = []; for(let x = R.lo; x <= R.hi; x++) f.push(R.m[x] || 0);
  const d = { k:"dot", lo:R.lo, hi:R.hi, f, x:c.x, title:c.title }, gap = R.gaps;
  return item("bg-dot", `${c.t}. Draw the dot plot: tap above a number to add a dot, and tap a dot to take it away.${listT(n === 0 ? q.v.slice().sort((a, b) => a - b) : q.v)}`,
    dzS(d, () => `There are ${q.v.length} values, so there are ${q.v.length} dots.${gap.length ? ` ${gap.length === 1 ? `${gap[0]} never comes up` : `${gap.join(" and ")} never come up`}, but ${gap.length === 1 ? "it stays" : "they stay"} on the line.` : ""}`), { m0:bEx(3, "dot", STEPS_B.dot, q.ctx), m1:bOwn(q, STEPS_B.dot), key:"bd", wide:true });
}
function bStem(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeStem, x => { const R = E0.derive(x); return n === 1 ? !R.empty.length && x.v.length <= 14 : n === 3 ? R.empty.length === 1 : true; }, 200), R = E0.derive(q), c = R.c, rows = R.rows.map(r => r.i.map(i => q.v[i] % 10).sort((a, b) => a - b));
  const kv = q.v.find(x => x >= 21 && x % 10 && x % 10 !== Math.floor(x / 10)) || q.v[0], d = { k:"stem", lo:R.lo, rows, f:null, key:`${Math.floor(kv / 10)} | ${kv % 10} stands for ${kv}`, title:c.title };
  return item("bg-stem", `${c.t}. Write the leaves, in order, beside each stem.${listT(n === 1 ? q.v.slice().sort((a, b) => a - b) : q.v)}`,
    dzS(d, () => `The leaf is the ones digit. ${R.dup != null ? `${R.dup} comes up twice, so its leaf is written twice. ` : ""}${R.empty.length ? `Nothing is ${R.empty[0] ? `in the ${R.empty[0]}0s` : "below 10"}, but the stem ${R.empty[0]} stays.` : `${q.v.length} values make ${q.v.length} leaves.`}`), { m0:bEx(3, "stem", STEPS_B.stem, q.ctx), m1:bOwn(q, STEPS_B.stem), key:"bs", wide:true });
}
const clsD = (q, R, o) => { const C = R.C, sc = ENG.bg.niceScale(R.max, 6); return Object.assign({ ed:C.map(c => c.a).concat(C[C.length - 1].b), f:C.map(c => c.f), step:sc.step, top:Math.max(sc.top, R.max + (o && o.room || 0)), snap:1, x:R.c.x, y:`Number of ${R.c.who}`, title:R.c.title }, o || {}); };
const clsN = (a, b) => `${a} to &lt;${b}`;
/* a histogram: from a table of classes, or from the values themselves */
function bHist(lv, raw){
  const n = lvN(lv), E0 = ENG.bg, fromV = raw || n === 3, q = trying(E0.makeCls, x => { const R = E0.derive(x); return n < 2 ? R.C.length <= 6 : fromV ? x.v.length <= 26 : true; }, 200), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"hist", raw:fromV });
  if(d.step > 1 && n >= 1) d.small = n === 1 ? undefined : false; if(d.small === undefined) delete d.small; d.gapT = GAPT(d.step, 1);
  const T = freqT(c.x, R.C.map(x => clsN(x.a, x.b)), cap(c.who), d.f), sv = q.v.slice().sort((a, b) => a - b), ed = q.edge;
  return item("bg-hist", fromV ? `${c.t}, in order. Count how many are in each class, then draw the histogram.${listT(sv)}` : `${c.t}. Draw the histogram: drag each column to its height.${T}`,
    dzS(d, () => fromV ? `The classes hold ${d.f.join(", ")}. ${ed != null ? `${ed} is on an edge, so it goes in the class that starts with it: ${clsN(ed, ed + q.w)}.` : ""}` : `${clsN(R.C[0].a, R.C[0].b)} means from ${R.C[0].a} up to, but not including, ${R.C[0].b}. The columns touch because the scale underneath has no gaps.`, { show:n === 0 }), { m0:bEx(4, "cls", STEPS_B.cls, q.ctx), m1:bOwn(q, STEPS_B.cls), key:"bh", wide:true });
}
/* a frequency polygon over its histogram */
function bPoly(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeCls, x => E0.derive(x).C.length <= (n < 3 ? 6 : 8), 200), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"poly" });
  const m = R.C[0], w = q.w;
  return item("bg-poly", `This histogram is finished. Draw its <b>frequency polygon</b>: tap to put in each point. The points join up by themselves. Tap a point to take it away.`,
    dzS(d, () => `Each point is above the middle of its class: the middle of ${clsN(m.a, m.b)} is ${V((m.a + m.b) / 2)}. At each end the line comes down to 0 in the middle of the next class along, at ${V(m.a - w / 2)} and ${V(R.C[R.C.length - 1].b + w / 2)}.`), { m0:bEx(4, "cls", STEPS_B.poly, q.ctx), m1:bOwn(q, STEPS_B.poly), key:"bo", wide:true });
}
/* a line graph; from Medium one reading is missing */
function bLine(lv){
  const n = lvN(lv), E0 = ENG.bg, q = E0.makeTime(n >= 2 ? "gap" : "even"), c = E0.derive(q).c, sc = E0.niceScale(Math.max(...q.v), 5), p = Math.pow(10, Math.floor(Math.log10(sc.step) + 1e-9)), m = Math.round(sc.step / p), g = m === 2 ? sc.step / 4 : sc.step / 5;
  const v = q.v.map(x => Math.round(x / g) * g), miss = q.miss, d = { k:"line", cats:c.labs.slice(0, v.length), f:v.map((x, i) => i === miss ? null : r10(x)), step:sc.step, top:sc.top, snap:g, x:c.x, y:c.y, title:c.title }; q.v = v.map(r10); d.gapT = GAPT(d.step, d.snap);
  return item("bg-line", `${c.t} Plot each reading: tap or drag at its time. The points join up by themselves.${n >= 2 ? " One reading is missing." : ""}${freqT(c.x, d.cats, c.y, d.f.map(x => x == null ? "?" : dzNum(x)))}`,
    dzS(d, () => n >= 2 ? `There is still a place for ${d.cats[miss]} along the bottom, but no point: nobody took a reading then. The line goes straight from one reading to the next.` : `${GAPT(d.step, d.snap)} The line shows how the value changed from one reading to the next.`, { show:n === 0 }), { m0:bEx(5, n >= 2 ? "gap" : "even", n >= 2 ? STEPS_B.line : STEPS_B.line.filter(x => x !== "keep"), q.ctx), m1:bOwn(q, STEPS_B.line), key:"bl", wide:true });
}
/* shares of a whole */
const shareQ = (kind, ok) => trying(() => ENG.bg.makeShare(kind), q => ok(q, ENG.bg.derive(q)), 400);
function bBar(lv){
  const n = lvN(lv), E0 = ENG.bg, q = shareQ("bar", (x, R) => R.len.every(l => Number.isInteger(r10(l * 2))) && (n < 1 ? R.n <= 4 : true) && R.len.every(l => l >= .9)), R = E0.derive(q), c = R.c, one = R.cm / R.N, wh = E0.derive(q);
  const d = { k:"bar", cats:R.cats, f:R.f, N:R.N, cm:R.cm, snap:n < 3 ? .5 : .1, of:c.of, one:c.one, title:c.title };
  const F = R.f.map(v => c.money ? "$" + v : v + (c.un || ""));
  return item("bg-bar", `Draw the divided bar graph: drag the lines so that each part has the right length. The whole bar is ${R.cm} cm long and stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}${n === 0 ? `, so each ${c.one} gets ${dzNum(rd(one, 2))} cm` : ""}.${freqT(c.x, d.cats, c.money ? "Cost" : c.un ? "Area" : cap(c.of), F)}`,
    dzS(d, () => `${R.cm} ÷ ${R.N} = ${dzNum(rd(one, 2))} cm for each ${c.one}. ` + d.cats.map((x, i) => `${x} ${dzNum(rd(R.len[i], 2))} cm`).join(", ") + ".", { show:n < 2 }), { m0:bEx(2, "bar", STEPS_B.bar, q.ctx), m1:bOwn(q, STEPS_B.bar), key:"bb", wide:true });
}
function bPie(lv){
  const n = lvN(lv), E0 = ENG.bg, q = shareQ("pie", (x, R) => R.ang.every(a => Number.isInteger(r10(a / 5))) && (n < 1 ? R.n <= 4 : true)), R = E0.derive(q), c = R.c, one = 360 / R.N;
  const d = { k:"pie", cats:R.cats, f:R.f, N:R.N, snap:n < 3 ? 5 : 1, of:c.of, one:c.one, title:c.title }, F = R.f.map(v => c.money ? "$" + v : v + (c.un || "")), h2 = c.money ? "Cost" : c.un ? "Area" : cap(c.of);
  const T = n === 0 ? `<div class="tabW"><table class="dTab"><tr><th>${c.x}</th>${d.cats.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${h2}</th>${F.map(x => `<td class="v">${x}</td>`).join("")}</tr><tr><th>Angle</th>${R.ang.map(x => `<td class="v">${dzNum(r10(x))}°</td>`).join("")}</tr></table></div>` : freqT(c.x, d.cats, h2, F);
  return item("bg-pie", `Draw the sector graph: drag the lines so that each sector has the right angle.${n === 1 ? ` The whole circle stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}, so each ${c.one} gets 360° ÷ ${R.N} = ${dzNum(r10(one))}°.` : n > 1 ? ` The whole circle stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}.` : ""}${T}`,
    dzS(d, () => `360° ÷ ${R.N} = ${dzNum(r10(one))}° for each ${c.one}. ` + d.cats.map((x, i) => `${x} ${dzNum(r10(R.ang[i]))}°`).join(", ") + ".", { show:n < 2 }), { m0:bEx(2, "pie", STEPS_B.pie, q.ctx), m1:bOwn(q, STEPS_B.pie), key:"bi", wide:true });
}
/* the angle or the length, or (Spicy) back from it */
function bAng(lv, kind){
  const n = lvN(lv); kind = kind || pick(["pie", "pie", "bar"]); const E0 = ENG.bg, pie = kind === "pie", q = shareQ(kind, (x, R) => (pie ? R.ang.every(a => Number.isInteger(r10(a))) : R.len.every(l => Number.isInteger(r10(l * 10))))), R = E0.derive(q), c = R.c, one = pie ? r10(360 / R.N) : r10(R.cm / R.N), U = pie ? "°" : " cm";
  const i = pick(R.f.map((v, j) => j).filter(j => R.f[j] !== 1 && R.f[j] * one !== R.f[j])), val = r10(R.f[i] * one), of = c.money ? "dollars" : c.un ? "square metres" : c.of, tot = c.money ? `$${R.N}` : R.N + (c.un || " " + c.of), pct = r10(R.f[i] * 100 / R.N);
  const part = pie ? "sector" : "part", wh = pie ? "The whole circle" : `The whole bar is ${R.cm} cm long. It`;
  if(n === 3) return item("bg-ang", `A ${pie ? "sector graph" : "divided bar graph"} is called “${c.title}”. ${pie ? "The whole circle" : `The bar is ${R.cm} cm long and`} stands for ${tot}. The ${part} for <b>${R.cats[i]}</b> is ${dzNum(val)}${U}${pie ? "" : " long"}. ${c.money ? "How much money" : c.un ? "How much area" : `How many ${c.of}`} is that?`,
    numS([{ lab:R.cats[i], pre:c.money ? "$" : "", unit:c.money ? "" : c.un || c.of, ans:R.f[i], slips:[{ x:r10(val * (pie ? 1 : 1)), msg:`${dzNum(val)}${U} is the ${pie ? "angle" : "length"}. How many ${of} is that?` }] }], () => `Each ${c.one} gets ${pie ? "360°" : R.cm + " cm"} ÷ ${R.N} = ${dzNum(one)}${U}, and ${dzNum(val)} ÷ ${dzNum(one)} = ${R.f[i]}.`), { m0:bEx(2, kind, STEPS_B[kind], q.ctx), m1:bOwn(q, STEPS_B[kind]), key:"bn", calc:true });
  const rows = []; if(n < 2) rows.push({ lab:`Each ${c.one} gets`, unit:U.trim(), ans:one, slips:[{ x:r10(R.N / (pie ? 360 : R.cm)), msg:`Share the ${pie ? "360°" : R.cm + " cm"} between the ${R.N} ${of}: divide by ${R.N}.` }] });
  rows.push({ lab:`${R.cats[i]}`, unit:U.trim(), ans:val, slips:[{ x:R.f[i], msg:`${R.f[i]} is the number of ${of}. Each one gets ${dzNum(one)}${U}.` }, { x:pct, msg:`${dzNum(pct)} is the percentage. The ${pie ? "whole circle is 360°, not 100" : `whole bar is ${R.cm} cm, not 100`}.` }, { x:one, msg:`That is what one ${c.one} gets. ${R.cats[i]} has ${R.f[i]}.` }] });
  return item("bg-ang", `These data are for a ${pie ? "sector graph" : `divided bar graph with a bar ${R.cm} cm long`}. ${n < 2 ? `What ${pie ? "angle" : "length"} does each ${c.one} get, and what does ${R.cats[i]} get?` : `What ${pie ? "angle" : "length"} does ${R.cats[i]} get?`}${freqT(c.x, R.cats, c.money ? "Cost" : c.un ? "Area" : cap(c.of), R.f.map(v => c.money ? "$" + v : v + (c.un || "")))}`,
    numS(rows, () => `${pie ? "360°" : R.cm + " cm"} ÷ ${R.N} = ${dzNum(one)}${U} for each ${c.one}, so ${R.cats[i]} gets ${R.f[i]} × ${dzNum(one)}${U} = ${dzNum(val)}${U}.`), { m0:bEx(2, kind, STEPS_B[kind], q.ctx), m1:bOwn(q, STEPS_B[kind]), key:"bn", calc:true });
}
/* which scale, or which key? */
function bScale(lv, key){
  const n = lvN(lv), E0 = ENG.bg; if(key == null) key = n >= 1 && Math.random() < .5;
  if(key){
    const q = trying(E0.makePict, x => E0.pictKeys(x.f, x.K).length === 3 && E0.pictKeys(x.f, x.K).filter(k => E0.keyWorks(x.f, k)).length === 1, 200); if(!q) return null; const R = E0.derive(q), c = R.c, mx = Math.max(...q.f), bad = k => q.f.findIndex(v => !Number.isInteger(r10(v / k * 2)));
    const L = R.keys.map(k => opt(`One symbol stands for ${k} ${k === 1 ? c.one : c.of}`, E0.keyWorks(q.f, k), E0.keyWorks(q.f, k) ? "" : mx / k > 12 ? `${mx} ÷ ${k} = ${dzNum(rd(mx / k, 1))} symbols in one row: far too many to draw or count.` : bad(k) >= 0 ? `${c.cats[bad(k)]} would need ${q.f[bad(k)]} ÷ ${k} symbols, and that isn’t a whole number or a half.` : `The longest row would have only ${dzNum(rd(mx / k, 1))} symbols, so the rows would all look alike.`));
    return item("bg-scale", `Which key works best for a pictogram of these data?${freqT(c.x, c.cats.slice(0, q.f.length), cap(c.of), q.f)}`, mcS(L, () => `With ${q.K} ${c.of} for each symbol, the longest row is ${mx} ÷ ${q.K} = ${dzNum(mx / q.K)} symbols, and every row uses whole symbols and halves.`, { keep:true }), { m0:bEx(1, "pict", ["key", "rows", "half"], q.ctx), m1:bOwn(q, ["key", "rows", "half", "words"]), key:"bk" });
  }
  const q = trying(E0.makeCol, x => E0.scaleOpts(x.f, E0.niceScale(Math.max(...x.f))).length === 3, 200), R = E0.derive(q), c = R.c, O = E0.scaleOpts(q.f, E0.niceScale(Math.max(...q.f)));
  const L = O.map(o => opt(o.a.map(V).join(", "), o.k === "ok", o.k === "vals" ? "Those are the data values. The steps between them aren’t equal, so the heights would mislead." : o.k === "un" ? "The steps aren’t equal, so equal heights would stand for different amounts." : ""));
  return item("bg-scale", `Which numbers should go up the side of a column graph of these data, one on each line?${freqT(c.x, R.cats, cap(c.of), q.f)}`, mcS(L, () => `A scale starts at 0, goes up in equal steps, and reaches at least ${R.max}.`), { m0:bEx(1, "col", ["count", "scale", "cols"], q.ctx), m1:bOwn(q, ["count", "scale", "cols", "words"]), key:"bk" });
}
/* a value on an edge */
function bEdge(lv){
  const E0 = ENG.bg, q = E0.makeCls(), R = E0.derive(q), c = R.c, e = q.edge, i = R.C.findIndex(x => x.a === e), a = R.C[i - 1], b = R.C[i], u = c.u;
  const L = [opt(clsN(a.a, a.b), false, `The sign &lt; means “less than”: ${clsN(a.a, a.b)} stops just before ${a.b}.`), opt(clsN(b.a, b.b), true), opt("Both of them", false, "Then the value would be counted twice."), opt("Neither of them", false, "Every value has to go in one class.")];
  return item("bg-edge", `${c.t}. The classes are ${q.w} ${u} wide: … ${clsN(a.a, a.b)}, ${clsN(b.a, b.b)}, … One value is exactly <b>${e} ${u}</b>. Which class does it go in?`, mcS(L, () => `${clsN(b.a, b.b)} means from ${b.a} up to, but not including, ${b.b}. So ${e} goes in the class that starts with it.`, { keep:true }), { m0:bEx(4, "cls", ["cls", "gather", "cols"], q.ctx), m1:bOwn(q, STEPS_B.cls), key:"be" });
}
/* what is missing from this graph? */
function bMiss(lv){
  const n = lvN(lv), E0 = ENG.bg, useP = Math.random() < .35, q = trying(useP ? E0.makePict : E0.makeCol, null, 60), c = E0.derive(q).c; let d, F, L;
  if(useP){
    const w = pick(["key", "title"]); d = { k:"pict", cats:c.cats.slice(0, q.f.length), f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title, noKey:w === "key" };
    F = dzSVG(d, dzAns(d), { done:true, noTitle:w === "title" });
    L = [opt("A key that says what one symbol stands for", w === "key", "The key is there, under the graph."), opt("A title that says what the graph is about", w === "title", "The title is there, at the top."), opt("The names of the rows", false, "The names are there, on the left."), opt("A scale", false, "A pictogram uses a key, not a scale.")];
    return item("bg-miss", "Something important is missing from this graph. What is it?", mcS(L, () => w === "key" ? `Without a key, nobody knows whether a symbol is 1 ${c.one}, 2 ${c.of} or ${q.K} ${c.of}.` : "Without a title, nobody knows what the graph is about."), { pic:F, m0:bEx(1, "pict", ["key", "rows", "words"], q.ctx), m1:bOwn(q, ["words"]), key:"bm", wide:true });
  }
  const sc = E0.niceScale(Math.max(...q.f)), w = pick(n === 0 ? ["title", "nums"] : ["title", "nums", "names"]); d = { k:"col", cats:c.cats, f:q.f, step:sc.step, top:sc.top, snap:sc.step, x:c.x, y:E0.yOf(c), title:c.title };
  F = dzSVG(d, dzAns(d), { done:true, noTitle:w === "title", noNums:w === "nums", noNames:w === "names" });
  L = [opt("A title that says what the graph is about", w === "title", "The title is there, at the top."), opt("The numbers on the scale", w === "nums", "The numbers are there, up the side."), opt("Labels that say what each axis shows", w === "names", "The labels are there, along the side and the bottom."), opt("The names of the columns", false, "The names are there, under the columns.")];
  return item("bg-miss", "Something important is missing from this graph. What is it?", mcS(L, () => ({ title:"Without a title, nobody knows what the graph is about.", nums:"Without numbers on the scale, nobody can tell how many each column stands for.", names:"Without labels, nobody knows what the numbers count or what the columns are." })[w]), { pic:F, m0:bEx(1, "col", ["scale", "cols", "words"], q.ctx), m1:bOwn(q, ["words"]), key:"bm", wide:true });
}
/* one part is drawn wrongly */
function bFlaw(lv){
  const n = lvN(lv), E0 = ENG.bg, typ = pick(n < 2 ? ["col", "pict"] : ["col", "hist", "poly", "hist"]);
  if(typ === "poly"){
    const q = trying(E0.makeCls, x => E0.derive(x).C.length <= 7), R = E0.derive(q), d = clsD(q, R, { k:"poly" }), a = dzAns(d), k2 = pick(["ends", "edge"]); let P = {};
    if(k2 === "ends"){ P = Object.assign({}, a); delete P[-1]; delete P[2 * d.f.length + 1]; } else { d.f.forEach((v, i) => { P[2 * i + 2] = v; }); P[0] = 0; }
    const L = [opt("The points should be above the middle of each class", k2 === "edge", "They are above the middles already."), opt("The line should come down to 0 at each end", k2 === "ends", k2 === "edge" ? "Look first at where the points are, above the columns." : ""), opt("The columns shouldn’t touch", false, "The columns of a histogram do touch: the scale has no gaps."), opt("The points shouldn’t be joined", false, "Joining the points is what makes the polygon.")];
    return item("bg-flaw", "Somebody has drawn a frequency polygon over a histogram. What is wrong with it?", mcS(L, () => k2 === "ends" ? "At each end the line comes down to 0, in the middle of the next class along." : "Each point belongs above the middle of its class, not above the edge."), { pic:dzSVG(d, P, { done:true }), m0:bEx(4, "cls", STEPS_B.poly, q.ctx), m1:bOwn(q, STEPS_B.poly), key:"bf", wide:true });
  }
  if(typ === "hist"){
    const q = trying(E0.makeCls, x => E0.derive(x).C.length <= 6), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"hist" }), i = pick(d.f.map((v, j) => j)), a = d.f.slice(), dl = pick([-2, -1, 1, 2].filter(x => a[i] + x > 0 && a[i] + x <= d.top)); a[i] += dl; d.show = 1;
    const L = shuffle(d.f.map((v, j) => j).filter(j => j !== i)).slice(0, 3).concat(i).sort((p, r) => p - r).map(j => opt(clsN(R.C[j].a, R.C[j].b), j === i, `That column is right: it stops at ${d.f[j]}.`));
    return item("bg-flaw", `One column of this histogram is the wrong height. Which class is it?${freqT(c.x, R.C.map(x => clsN(x.a, x.b)), cap(c.who), d.f)}`, mcS(L, () => `The table says ${d.f[i]} for ${clsN(R.C[i].a, R.C[i].b)}, but the column stops at ${a[i]}.`, { keep:true }), { pic:dzSVG(d, a, { done:true }), m0:bEx(4, "cls", STEPS_B.cls, q.ctx), m1:bOwn(q, STEPS_B.cls), key:"bf", wide:true });
  }
  const pict = typ === "pict", q = trying(pict ? E0.makePict : E0.makeCol, x => pict ? Math.max(...x.f) / x.K <= 7 : true, 100), c = E0.derive(q).c, cats = c.cats.slice(0, q.f.length), i = rnd(0, q.f.length - 1), sc = E0.niceScale(Math.max(...q.f));
  const d = pict ? { k:"pict", cats, f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title } : { k:"col", cats, f:q.f, step:sc.step, top:sc.top, snap:sc.step, x:c.x, y:E0.yOf(c), title:c.title }, a = dzAns(d);
  const was = a[i]; if(pict) a[i] = Number.isInteger(a[i]) ? a[i] + .5 : Math.ceil(a[i]); else a[i] = a[i] < sc.top ? a[i] + 1 : a[i] - 1;
  return item("bg-flaw", `One ${pict ? "row of this pictogram" : "column of this graph"} doesn’t match the table. Which one?${freqT(c.x, cats, cap(c.of), q.f)}`, mcS(cats.map((x, j) => opt(x, j === i, `${x} is right: ${pict ? `${q.f[j]} ÷ ${q.K} = ${dzNum(q.f[j] / q.K)} symbols` : `its column stops at ${q.f[j]}`}.`)), () => pict ? `${cats[i]} has ${q.f[i]}, and ${q.f[i]} ÷ ${q.K} = ${dzNum(was)}. The row shows ${dzNum(a[i])} symbols.` : `The table says ${q.f[i]} for ${cats[i]}, but its column stops at ${a[i]}.`, { keep:true }), { pic:dzSVG(d, a, { done:true }), m0:bEx(1, pict ? "pict" : "col", STEPS_B[typ], q.ctx), m1:bOwn(q, STEPS_B[typ]), mcRow:cats.length <= 4 && Math.max(...cats.map(x => x.length)) < 9, key:"bf", wide:true });
}
/* an infographic: the headline the data support, and a graph with the reason */
function bStory(lv){
  const E0 = ENG.bg, s = pick(E0.STORY), R = E0.derive({ tab:6, kind:"story", ctx:s.id }), T = s.num ? listT(s.v) : freqT(s.x, s.cats, s.y, s.f);
  if(Math.random() < .5) return item("bg-story", `${s.brief} An infographic needs a headline that says what the data show. Which one is best?${T}`, mcS(s.heads.map(h => opt(h[1], h[0] === "ok", h[2])), () => s.heads.find(h => h[0] === "ok")[2] + " The headline says it in one line."), { m0:null, m1:bOwn({ tab:6, kind:"story", ctx:s.id }, ["head", "num", "graph", "words"], { view:"The infographic" }), key:"by", wide:true });
  const G3 = s.graphs, RR = shuffle(G3.map((g, i) => ({ i, h:g[3] })));
  return item("bg-story", `${s.brief} Choose the best graph for the infographic, then the reason.${T}`, twoS(shuffle(G3.map((g, i) => Object.assign(opt(g[2], g[1] === "best", g[3]), { i }))), function(k){ const i = this.opts[k].i; return { ask:"Why?", opts:RR.map(r => opt(r.h, r.i === i, "That goes with another graph.")) }; }, () => `<b>${G3.find(g => g[1] === "best")[2]}</b>: ${G3.find(g => g[1] === "best")[3]}`), { m0:null, m1:bOwn({ tab:6, kind:"story", ctx:s.id }, ["head", "num", "graph", "words"], { view:"The infographic" }), key:"by", wide:true });
}
