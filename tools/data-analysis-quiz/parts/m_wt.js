/* =====================================================================
   WHAT'S TYPICAL?   the tool: ENG.wt
   The mean, median, mode and range. Before checking, the model is a
   WORKED EXAMPLE with other data; after checking the tool works this one
   out: towers that share, bars that line up, dots that stack.
   ===================================================================== */
const wtMk = (tab, kind, ok) => trying(() => ENG.wt.MAKER[tab](kind), ok, 300) || ENG.wt.MAKER[tab](kind);
const wtEx = (tab, kind, only, no, ok, o) => model("wt", wtMk(tab, kind, x => x.ctx !== no && (!ok || ok(x))), only, Object.assign({ view:"Worked example", ex:true }, o || {}));
const wtOwn = (q, only, o) => model("wt", q, only, Object.assign({ view:"This question" }, o || {}));
/* t: the title is in the question already, so the picture leaves it off */
const wtPic = (q, at, o) => ePic("wt", q, null, at || "fig", Object.assign({ stepId:at || null, W:PH() ? 380 : 440, H:270, u:PH() ? 13 : 14.5, pad:5, scn:o && o.t ? { skip:["gT", "gS"] } : null }, o || {}));
const SW = { share:["data", "share", "cut", "mean"], beam:["mean", "above", "beam"], med:["data", "sort", "pair", "med"], rng:["data", "sort", "range"], stack:["data", "stack", "mode"], miss:["clue", "total", "have", "miss", "chk"], fit:["clue", "mid", "mode", "ends", "tot", "fill", "chk"] };
const sumH = v => v.length <= 9 ? `${v.map(V).join(" + ")} = ${V(r10(v.reduce((a, b) => a + b, 0)))}` : `The ${v.length} values add to ${V(r10(v.reduce((a, b) => a + b, 0)))}`;
/* a frequency table from a set of values */
const tableOf = R => freqT(R.c.x, R.xs.map(V), `Number of ${R.c.who || "values"}`, R.xs.map(x => R.tally.get(x) || 0));
const unitOf = c => c.u || "";

/* ---------- the mean ---------- */
function tMean(lv){
  const n = lvN(lv);
  if(n <= 1){
    const kind = n === 0 ? "whole" : pick(["zero", "part", "part"]), q = wtMk(1, kind, x => x.v.length <= 5), R = ENG.wt.derive(q), c = R.c, zi = R.v.indexOf(0), z = zi >= 0 ? R.labs[zi] : "";
    return item("wt-mean", `${R.title}. What is the mean?`, numS([{ lab:"Mean", unit:c.of, ans:R.mean, slips:slipsOf([zi >= 0 ? [R.sum / (R.n - 1), `${z} has none, but ${/^Game|day$/.test(z) || c.id === "eggs" ? "it" : z} still counts. Share between ${R.n}, not ${R.n - 1}.`] : [null], [R.sum, `That is the total. Now share it between ${R.n}.`], [R.med, ISA.med], [R.range, ISA.range], [R.hi, "That is the tallest tower. If they share, the tall ones get shorter."]]) }],
      () => `${sumH(R.v)}, and ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}. Every tower would be ${V(R.mean)} cubes high.`), { pic:wtPic(q, "data", { t:1 }), m0:wtEx(1, kind, SW.share, q.ctx, x => x.v.length <= 5), m1:wtOwn(q, SW.share.concat(["above", "beam"])), key:"tm" + q.ctx });
  }
  if(n === 2){
    const q = wtMk(4, "list", x => x.v.length <= 10), R = ENG.wt.derive(q), c = R.c;
    return item("wt-mean", `${R.title}. What is the mean?${listT(R.v.map(V))}`, numS([{ lab:"Mean", unit:unitOf(c), ans:R.mean, slips:slipsOf([[R.med, ISA.med], [R.sum, `That is the total. Now divide by ${R.n}.`], [R.modes[0], ISA.mode], [rd1(R.sum / (R.n - 1)), `There are ${R.n} values. Count them again.`], [rd1(R.sum / R.kinds), `Some values turn up more than once. Divide by ${R.n}, not by how many different numbers there are.`], [Math.round(R.mean), "Close. Give the exact answer: it isn’t a whole number."]]) }],
      () => `The values add to ${V(R.sum)}, and there are ${R.n} of them: ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`), { m0:wtEx(4, "list", ["n", "mean"], q.ctx), m1:wtOwn(q, ["n", "mean"]), key:"tml" + q.ctx, calc:true });
  }
  const q = wtMk(4, "col", x => x.v.length >= 11), R = ENG.wt.derive(q), c = R.c, F = R.xs.map(x => R.tally.get(x) || 0), dm = R.xs.filter(x => R.tally.get(x)), md = dm.reduce((a, b) => a + b, 0) / dm.length;
  return item("wt-mean", `${c.title}, in a frequency table. What is the mean?${tableOf(R)}`, numS([{ lab:"Mean", ans:R.mean, slips:slipsOf([[rd1(R.sum / R.kinds), `Divide by how many values there are, ${R.n}, not by how many columns.`], [rd1(md), `Some values turn up more than once. Add every one of them: ${V(dm[0])} turns up ${wordN(R.tally.get(dm[0]))} time${R.tally.get(dm[0]) === 1 ? "" : "s"}, and so on.`], [rd1(R.n / R.xs.length), "That is the mean of the bottom row. The bottom row says how many times each value turns up."], [R.med, ISA.med], [R.modes[0], ISA.mode], [Math.round(R.mean), "Close. Give the answer to one decimal place."]]) }],
    () => `Multiply each value by how many times it turns up, then add: ${dm.map(x => `${R.tally.get(x)} × ${V(x)}`).join(" + ")} = ${V(R.sum)}. There are ${F.filter(Boolean).join(" + ")} = ${R.n} values, and ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`), { m0:wtEx(4, "col", ["n", "mean"], q.ctx), m1:wtOwn(q, ["n", "mean"], { fig:"fig", tip:"The same data as a column graph. A column’s height is how many times that value turns up." }), key:"tmt" + q.ctx, calc:true });
}

/* ---------- the median ---------- */
function tMed(lv){
  const n = lvN(lv);
  if(n <= 1){
    const kind = n === 0 ? "odd" : pick(["even", "even", "odd"]), q = wtMk(2, kind, x => n === 0 ? x.v.length <= 7 : kind === "even" ? x.v.length <= 8 : x.v.length === 9), R = ENG.wt.derive(q), c = R.c, h = R.h, a = R.s[h - 1], b = R.s[h], un = R.odd ? R.v[h] : r10((R.v[h - 1] + R.v[h]) / 2);
    return item("wt-med", `${R.title}, in the order they were collected. What is the median?${listT(R.v.map(V))}`, numS([{ lab:"Median", unit:unitOf(c), ans:R.med, slips:slipsOf([[un, "That is the middle of the list as it was collected. Put the values in order first."], !R.odd ? [a, `There are two values in the middle, ${V(a)} and ${V(b)}. Go halfway between them.`] : [null], !R.odd ? [b, `There are two values in the middle, ${V(a)} and ${V(b)}. Go halfway between them.`] : [null], [(R.lo + R.hi) / 2, "That is halfway between the two ends. The median is the middle value when they are in order."], [R.range, ISA.range]]) }],
      () => `In order: ${R.s.map(V).join(", ")}. ${R.odd ? `The middle one is ${V(R.med)}.` : `The two in the middle are ${V(a)} and ${V(b)}, and halfway between them is ${V(R.med)}.`}`), { m0:wtEx(2, kind, SW.med, q.ctx, x => x.v.length <= 7), m1:wtOwn(q, SW.med), key:"td" + q.ctx });
  }
  const kind = n === 2 ? pick(["dot", "stem"]) : pick(["col", "stem", "table"]), tb = kind === "table", q = wtMk(4, tb ? "col" : kind, x => n < 3 || x.v.length % 2 === 0 || x.v.length >= 13), R = ENG.wt.derive(q), c = R.c, D = R.items.med, dk = [...R.tally.keys()].sort((x, y) => x - y), dMed = dk.length % 2 ? dk[dk.length >> 1] : (dk[dk.length / 2 - 1] + dk[dk.length / 2]) / 2;
  return item("wt-med", tb ? `${c.title}, in a frequency table. What is the median?${tableOf(R)}` : `What is the median?`, numS([{ lab:"Median", unit:unitOf(c), ans:R.med, slips:slipsOf([[dMed, "That is the middle of the different numbers. Count every value, including the ones that turn up again."], [r10((R.lo + R.hi) / 2), "That is halfway between the two ends. Count in from the end instead."], [R.modes[0], ISA.mode], [R.mean, ISA.mean]].concat(kind === "stem" ? [[R.med % 10, "That is only the leaf. Put it with its stem."]] : [])) }], () => D.why),
    Object.assign({ m0:wtEx(4, tb ? "col" : kind, ["n", "med"], q.ctx), m1:wtOwn(q, ["n", "med"]), key:"tdg" + q.ctx, calc:n > 1 }, tb ? {} : { pic:wtPic(q) }));
}

/* ---------- the mode ---------- */
function tMode(lv){
  const n = lvN(lv), kind = n === 0 ? pick(["one", "one", "two"]) : n === 1 ? pick(["two", "one"]) : n === 2 ? pick(["two", "many"]) : "many", q = wtMk(3, kind), R = ENG.wt.derive(q), labs = R.xs.map(V), right = R.modes.map(x => R.xs.indexOf(x));
  const over = E1 => { const g = E1.G.sg, H = E1.G.H; return tapSVG(R.xs.map((x, i) => ({ id:i, x:g.X(i) - g.slot / 2, y:g.ty(R.top - 1) - 10, w:g.slot, h:g.y0 - g.ty(R.top - 1) + 36 })), [], null, labs); };
  const k = R.modes.length;
  return item("wt-mode", `${R.title}, stacked above a number line. Tap ${n === 0 && k === 1 ? "the mode" : "every mode. There may be more than one"}.`, Object.assign(tapS(right, () => k === 1 ? `${V(R.modes[0])} turns up ${R.top} times, more than any other value. The mode is ${V(R.modes[0])}, the value itself.` : `${andN(R.modes)} each turn up ${R.top} times, more than any other value. That is ${wordN(k)} modes.`), { multi:!(n === 0 && k === 1), what:"number", bad:a => { const x = a.filter(i => !right.includes(i)); return x.length ? `${V(R.xs[x[0]])} isn’t a mode: another value turns up more often.` : `That is right so far, but another value turns up just as often.`; } }),
    { pic:wtPic(q, "stack", { over, t:1 }), tapN:R.xs.length, labs, m0:wtEx(3, k > 1 ? "one" : "two", SW.stack, q.ctx), m1:wtOwn(q, SW.stack.concat("word")), key:"to" + q.ctx });
}
/* uniform, unimodal, bimodal, multimodal */
const MODW = [["Uniform", "no mode"], ["Unimodal", "one mode"], ["Bimodal", "two modes"], ["Multimodal", "more than two modes"]];
function tWord(lv){
  const n = lvN(lv), kinds = ["none", "one", "two", "many"], j = rnd(0, 3), q = wtMk(3, kinds[j], x => j || new Set(x.v).size === x.v.length), R = ENG.wt.derive(q), k = R.modes.length, plain = n < 2, i0 = Math.min(k, 3);
  return item("wt-word", `${R.title}. Count the modes. Which word describes these data?`, mcS(MODW.map(([w, m], i) => opt(plain ? `${w}: ${m}` : w, i === i0, `${w} means ${m}. These data have ${k === 0 ? "no mode" : `${wordN(k)} mode${k === 1 ? "" : "s"}`}.`)), () => k === 0 ? "Every value turns up the same number of times, so there is no mode. That is called uniform." : `${andN(R.modes)} ${k === 1 ? "turns" : "each turn"} up ${R.top} times, more than any other value. ${["", "One mode is unimodal.", "Two modes is bimodal."][k] || "More than two modes is multimodal."}`, { keep:true }),
    { pic:wtPic(q, "stack", { t:1 }), m0:wtEx(3, kinds[(j + rnd(1, 3)) % 4], SW.stack.concat("word"), q.ctx), m1:wtOwn(q, SW.stack.concat("word")), key:"tw" + q.ctx });
}

/* ---------- the range ---------- */
function tRange(lv){
  const n = lvN(lv), g = n > 0, kind = g ? pick(["dot", "col", "stem"]) : pick(["odd", "even"]), q = g ? wtMk(4, kind) : wtMk(2, kind, x => x.v.length <= 7), R = ENG.wt.derive(q), c = R.c;
  return item("wt-range", g ? "What is the range?" : `${R.title}. What is the range?${listT(R.v.map(V))}`, numS([{ lab:"Range", unit:unitOf(c), ans:R.range, slips:slipsOf([[R.hi, "That is the highest value. Take away the lowest."], [R.lo, "That is the lowest value. Take it away from the highest."], [R.hi + R.lo, "Take the lowest away from the highest. Don’t add them."], [g && kind === "col" ? R.top : null, "That is the tallest column: how many times one value turns up. The range uses the numbers along the bottom."], [R.n, "That is how many values there are."], [R.range + 1, `Count the jumps from ${V(R.lo)} to ${V(R.hi)}, not the numbers.`]]) }],
    () => `The highest is ${V(R.hi)} and the lowest is ${V(R.lo)}: ${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}. It is one number, and it says how spread out the values are.`), Object.assign({ m0:g ? wtEx(4, kind, ["n", "range"], q.ctx) : wtEx(2, kind, SW.rng, q.ctx, x => x.v.length <= 7), m1:g ? wtOwn(q, ["range"], { fig:"fig", tip:"Look at the two ends." }) : wtOwn(q, SW.rng), key:"tr" + q.ctx }, g ? { pic:wtPic(q) } : {}));
}

/* ---------- all four, from one graph ---------- */
function tFour(lv){
  const n = lvN(lv), kind = n === 2 ? pick(["dot", "dot", "col"]) : pick(["stem", "table"]), tb = kind === "table", q = wtMk(4, tb ? "col" : kind, x => ENG.wt.modesOf(x.v).length === 1 && (n > 2 || x.v.length <= 13)), R = ENG.wt.derive(q), I = R.items, un = unitOf(R.c);
  const S4 = { mode:[[R.top, "The mode is the value itself, not how many times it turns up."]], range:[[R.hi, "Take the lowest value away from the highest."]], med:[[r10((R.lo + R.hi) / 2), "The median is the middle value, not halfway between the ends."]], mean:[[rd1(R.sum / R.kinds), `Divide by how many values there are: ${R.n}.`]] };
  return item("wt-four", tb ? `${R.c.title}. Find all four measures.${tableOf(R)}` : "Find all four measures.", numS([["mode", R.modes[0]], ["range", R.range], ["med", R.med], ["mean", R.mean]].map(([k, x]) => ({ lab:cap(MNAME[k]), unit:un, ans:x, slips:slipsOf(S4[k]) })), () => `<span class="sL"><b>Mode</b>: ${I.mode.why}</span><span class="sL"><b>Range</b>: ${I.range.why}</span><span class="sL"><b>Median</b>: ${I.med.why}</span><span class="sL"><b>Mean</b>: ${I.mean.why}</span>`),
    Object.assign({ m0:wtEx(4, tb ? "col" : kind, ["n", "mode", "range", "med", "mean"], q.ctx), m1:wtOwn(q, ["n", "mode", "range", "med", "mean"]), key:"tf" + q.ctx, calc:true, grid:true }, tb ? {} : { pic:wtPic(q) }));
}

/* ---------- where does it balance? ---------- */
function tBal(lv){
  const n = lvN(lv), q = wtMk(1, "whole", x => { const s = statsOf(x.v); return x.v.length <= 6 && (n === 0 ? s.range <= 7 : Math.abs(s.mean - s.med) >= 1); }), R = ENG.wt.derive(q), c = R.c;
  const d = { k:"bal", what:"mean", v:R.v, lo:0, hi:10, x:`${cap(c.of)} (each dot is one ${c.each})`, title:c.title, ans:R.mean, ansT:V(R.mean), snap:.1, tol:.5, fixT:a => a < R.mean ? "There is more to the right of your triangle, so the line would tip down on the right. Move the triangle to the right." : "There is more to the left of your triangle, so the line would tip down on the left. Move the triangle to the left." };
  return item("wt-bal", "Where would this number line balance? Drag the triangle there. You only need to be within half a unit.", dzS(d, () => `It balances at the mean: ${sumH(R.v)}, and ${R.sum} ÷ ${R.n} = ${V(R.mean)}. The distances to the mean are the same on each side.`), { m0:wtEx(1, "whole", ["data", "mean", "above", "beam"], q.ctx, x => x.v.length <= 5), m1:wtOwn(q, ["data"].concat(SW.beam)), key:"tb" + q.ctx, wide:true });
}

/* ---------- the missing value ---------- */
const whoT = nm => /^Game /.test(nm) ? `game ${nm.slice(5)}` : /^(Mon|Tue|Wed|Thu|Fri|Sat)$/.test(nm) ? { Mon:"Monday", Tue:"Tuesday", Wed:"Wednesday", Thu:"Thursday", Fri:"Friday", Sat:"Saturday" }[nm] : nm;
function tMiss(lv){
  const n = lvN(lv), sh = x => ENG.wt.TOWI[x.ctx];
  if(n <= 1){
    const q = wtMk(5, "miss", x => x.v.length <= 5 && x.v[x.hide] >= 2), R = ENG.wt.derive(q), c = R.c, w = whoT(R.labs[R.hide]);
    const d = { k:"tw", v:R.v, labs:R.labs, miss:R.hide, ans:R.miss, top:Math.max(10, R.hi), title:c.title, fixT:a => `With ${a} for ${w}, the ${R.n} towers add to ${R.have + a}, so the mean would be ${nsV((R.have + a) / R.n)}. The mean should be ${V(R.mean)}.` };
    return item("wt-miss", `${c.title}. The mean is <b>${V(R.mean)}</b>. Drag the tower for ${w} to the right height.`, dzS(d, () => `If all ${R.n} towers were level at ${V(R.mean)}, that would be ${R.n} × ${V(R.mean)} = ${R.sum} cubes. The others have ${R.known.join(" + ")} = ${R.have}, so ${w} has ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx, x => x.v.length <= 5), m1:wtOwn(q, SW.miss), key:"tx" + q.ctx, wide:true });
  }
  if(n === 2){
    const q = wtMk(5, "miss"), R = ENG.wt.derive(q), c = R.c, w = whoT(R.labs[R.hide]), kn = R.labs.map((l, i) => [l, R.v[i], i]).filter(x => x[2] !== R.hide);
    return item("wt-miss", `${c.title}. The mean for all ${wordN(R.n)} ${c.who} is <b>${V(R.mean)}</b>. What is the missing number?<div class="tabW"><table class="dTab"><tr><th>${cap(c.each)}</th>${R.labs.map(l => `<td>${l.replace("Game ", "")}</td>`).join("")}</tr><tr><th>${cap(c.of)}</th>${R.v.map((x, i) => `<td class="v">${i === R.hide ? "?" : x}</td>`).join("")}</tr></table></div>`, numS([{ lab:`The number for ${w}`, unit:c.of, ans:R.miss, slips:slipsOf([[R.mean, "That is the mean. Not every value is the same as the mean."], [R.sum, `That is the total for all ${R.n}. Take away the ones we know.`], [R.have, "That is the total of the ones we know. Compare it with the total for all of them."], [rd1(R.have / (R.n - 1)), "That is the mean of the ones we know."]]) }],
      () => `The total has to be ${R.n} × ${V(R.mean)} = ${R.sum}. The ones we know add to ${R.have}, so the missing one is ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx), m1:wtOwn(q, SW.miss), key:"tx" + q.ctx, calc:true });
  }
  /* one more value moves the mean */
  let R, q, m1x; q = trying(() => { const v = Array.from({ length:pick([4, 5]) }, () => rnd(1, 7)), k = v.length, s = v.reduce((a, b) => a + b, 0), m0 = s / k; if(!Number.isInteger(m0 * 2)) return null; const m = r10(m0 + pick([-1, -.5, .5, 1])), x = r10(m * (k + 1) - s); if(!Number.isInteger(x) || x < 1 || x > 10 || Math.abs(x - m) < 2 || !Number.isInteger(m * 2)) return null; if(new Set(v).size < 3) return null; const c = pick(ENG.wt.TOW); return { tab:5, kind:"miss", ctx:c.id, v:v.concat([x]), labs:c.names ? shuffle(ENG.wt.NAMES).slice(0, k + 1) : c.labs(k + 1), hide:k, m0 }; }, null, 4000);
  R = ENG.wt.derive(q); const c = R.c, k = R.n - 1, w = whoT(R.labs[k]), per = !c.names, one = c.id === "goals" ? "game" : "day";
  return item("wt-miss", per ? `${c.title}. The mean for the first ${wordN(k)} ${c.who} is <b>${V(q.m0)}</b>. After one more ${one}, the mean is <b>${V(R.mean)}</b>. How many ${c.of} were there in ${c.id === "goals" ? "the last game" : "the last day"}?`.replace("in the last day", "on the last day") : `${c.title}. The mean for ${wordN(k)} ${c.who} is <b>${V(q.m0)}</b>. Then ${w} joins them, and the mean for all ${wordN(k + 1)} is <b>${V(R.mean)}</b>. How many ${c.of} does ${w} have?`,
    numS([{ lab:cap(c.of), ans:R.miss, slips:slipsOf([[R.mean, "That is the new mean. The last value can be further from it."], [r10(2 * R.mean - q.m0), `That would work if there were only one before. There were ${wordN(k)}, so the total matters: use ${k} × ${V(q.m0)}.`], [r10(Math.abs(R.mean - q.m0)), "That is how far the mean moved."], [R.sum, `That is the total for all ${k + 1}. Take away the total before.`], [R.have, "That is the total before the last one."]]) }],
      () => `Before, the total was ${k} × ${V(q.m0)} = ${R.have}. Now it is ${k + 1} × ${V(R.mean)} = ${R.sum}. The difference is the last one: ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx), m1:wtOwn(q, SW.miss), key:"tn" + q.ctx, calc:true });
}

/* ---------- build data that fit the clues (Jeff, 24 Dec 2026) ---------- */
const clueOf = (k, x, five) => ({ k, x, t:`${MNAME[k]} <b>${V(x)}</b>`, ok:(a, all) => { const y = valOf(statsOf(all), k); return y != null && Math.abs(y - x) < 1e-9; },
  fix:(a, all) => { const s = statsOf(all), L = s.s.map(V).join(", "); return k === "med" ? `In order, yours are ${L}. The middle one is ${V(s.med)}, not ${V(x)}.` : k === "range" ? `Yours go from ${V(s.lo)} to ${V(s.hi)}, so the range is ${V(s.range)}, not ${V(x)}.` : k === "mode" ? !s.modes.length ? `None of your values turns up more than the others, so there is no mode. The mode should be ${V(x)}.` : s.modes.length > 1 ? `Yours have ${wordN(s.modes.length)} modes: ${andN(s.modes)}. ${V(x)} should turn up more than any other value.` : `${V(s.modes[0])} turns up the most in yours. It should be ${V(x)}.` : `Yours add to ${V(s.sum)}, so the mean is ${V(s.sum)} ÷ ${s.n} = ${nsV(s.mean)}. For a mean of ${V(x)}, the ${wordN(s.n)} values have to add to ${s.n} × ${V(x)} = ${V(r10(s.n * x))}.`; } });
function tBuild(lv){
  const n = lvN(lv), want = [[["med", "range"]], [["med", "mode", "range"]], [["med", "mean"], ["med", "range", "mean"]], [["med", "range", "mean"], ["med", "mode", "range", "mean"]]][n].map(x => x.join()), q = wtMk(5, "fit", x => want.includes(x.cl.map(c => c[0]).join()) && (n > 0 || x.cl[0][1] >= 3 && x.cl[0][1] <= 7)), R = ENG.wt.derive(q), N = R.sols.length;
  const d = { k:"bd", lo:0, hi:10, n:5, rows:4, x:"Mark out of 10 (each dot is one student)", clues:q.cl.map(([k, x]) => clueOf(k, x)), sol:R.sol };
  return item("wt-build", `Five students did a quiz out of 10. Their marks have been lost, but we know these clues. Put in five dots to make marks that fit ${q.cl.length === 2 ? "both" : "all " + wordN(q.cl.length)}.`, dzS(d, () => `${N > 1 ? `${R.sol.join(", ")} is one set of marks that works. ${N} different sets fit these clues, so yours can be different.` : `${R.sol.join(", ")} is the only set of marks that fits.`}`), { m0:wtEx(5, "fit", SW.fit, null, x => x.cl.map(c => c[0]).join() === q.cl.map(c => c[0]).join() && x.v.join() !== q.v.join()), m1:wtOwn(q, SW.fit), key:"tu", wide:true, clued:true });
}

/* ---------- which measure is which? ---------- */
const DESW = [["mean", "The total, shared out equally"], ["med", "The middle value, when they are in order"], ["mode", "The value that turns up the most"], ["range", "How far it is from the lowest value to the highest"], ["mean", "The point where the data would balance"], ["med", "As many values below it as above it"]];
function tWhich(lv){
  const n = lvN(lv), cs = n === 0 && Math.random() < .5;
  if(cs || n >= 3){
    const rows = shuffle([["Mean", "c"], ["Median", "c"], ["Mode", "c"], ["Range", "s"]]).map(([h, a]) => ({ h, a }));
    return item("wt-which", "Which of these tell us what is <b>typical</b> (the centre), and which tell us how <b>spread out</b> the values are?", cfS(rows, [["c", "Centre"], ["s", "Spread"]], () => "The mean, median and mode are three ways to say what is typical, so they are measures of centre. The range says how far apart the two ends are, so it is a measure of spread.", { nudge:"Does it land in among the values, or does it say how far apart they are?" }), { m0:wtEx(4, "dot", ["mode", "range", "med", "mean"]), m1:wtEx(4, "dot", ["mode", "range", "med", "mean", "say"], null, null, { ex:false, view:"All four" }), key:"tk" });
  }
  const M4 = ["mean", "med", "mode", "range"], pickD = k => pick(DESW.filter(x => x[0] === k && (n || x[1] !== "As many values below it as above it"))), rows = shuffle(M4.map(k => ({ h:pickD(k)[1], a:k })));
  return item("wt-which", "Match each description with its measure.", cfS(rows, M4.map(k => [k, cap(MNAME[k])]), () => "Mean: share the total out equally. Median: line them up and find the middle. Mode: the one that turns up the most. Range: from one end to the other.", { nudge:"Each measure is used once." }), { m0:wtEx(4, "dot", ["mode", "range", "med", "mean"]), m1:wtEx(4, "dot", ["mode", "range", "med", "mean", "say"], null, null, { ex:false, view:"All four" }), key:"tkd", wide:true });
}

/* ---------- what does it tell us? ---------- */
const PL = (x, one, many) => `${x} ${x === "1" ? one : many}`;
const SAYV = { shells:x => `found ${PL(x, "shell", "shells")}`, books:x => `read ${PL(x, "book", "books")}`, stick:x => `brought ${PL(x, "sticker", "stickers")}`, fish:x => `caught ${x} fish`, goals:x => `had ${PL(x, "goal", "goals")}`, eggs:x => `had ${PL(x, "egg", "eggs")}`,
  travel:x => `took ${x} minutes`, temps:x => `reached ${x} °C`, ages:x => `were ${x} years old`, marks:x => `got ${x} marks`, plants:x => `were ${x} cm tall`, laps:x => `swam ${x} laps`, quiz:x => `got ${x} marks`, sibs:x => `had ${PL(x, "brother or sister", "brothers and sisters")}`, letters:x => `had ${x} letters in their first name`, reads:x => `read ${PL(x, "book", "books")}` };
const LESS = ["travel", "temps", "ages", "plants"];
function tSay(lv){
  const n = lvN(lv), k = n <= 1 ? pick(["mean", "mode", "range"]) : pick(["mean", "med", "mode", "range"]), q = k === "mean" ? wtMk(1, "part", x => x.v.length >= 4) : k === "mode" ? wtMk(3, "one") : wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q), c = R.c, val = k === "mode" ? R.modes[0] : R[k], x = V(val), vb = SAYV[c.id], W = R.who;
  const T = { mean:c.same ? `${c.same} ${x}` : `If every one of them had been the same, with the same total, each would be ${x}`, med:`At least half of the ${W} ${vb(x)} or more, and at least half ${vb(x)} or ${LESS.includes(c.id) ? "less" : "fewer"}`, mode:`More ${W} ${vb(x)} than any other number`, range:`The highest value is ${x} more than the lowest` };
  const L = Object.keys(T).map(j => opt(T[j], j === k, j === k ? "" : `That is what a ${MNAME[j]} of ${x} would tell us.`));
  return item("wt-say", `${R.title}. The <b>${MNAME[k]}</b> is <b>${x}</b>. What does that tell us?`, mcS(L, () => ISA[k].replace("That is the", "The").replace(":", " is")), { m0:k === "mean" ? wtEx(1, "whole", SW.share, q.ctx) : k === "mode" ? wtEx(3, "one", SW.stack, q.ctx) : wtEx(2, "odd", k === "med" ? SW.med : SW.rng, q.ctx), m1:wtOwn(q, k === "mean" ? SW.share : k === "mode" ? SW.stack : k === "med" ? SW.med : SW.rng), key:"ts" + k });
}

/* ---------- somebody's working ---------- */
const ERRK = {
  unsorted:() => { const q = wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q); return { q, R, t:R.title, say:`${R.v.map(V).join(", ")}. The one in the middle is ${V(R.v[R.h])}, so the median is ${V(R.v[R.h])}.`, ok:"The values have to be put in order first", no:[["The median is the value that turns up the most", ISA.mode], ["There should be two values in the middle", `There are ${R.n} values, which is an odd number, so only one is in the middle.`], ["The values should be added and shared out", ISA.mean]], why:`In order, they are ${R.s.map(V).join(", ")}. The median is ${V(R.med)}.`, m1:wtOwn(q, SW.med), m0:() => wtEx(2, "odd", SW.med, q.ctx) }; },
  even:() => { const q = wtMk(2, "even", x => { const s = statsOf(x.v).s, h = s.length / 2; return x.v.length <= 8 && s[h] - s[h - 1] >= 2; }), R = ENG.wt.derive(q), a = R.s[R.h - 1], b = R.s[R.h]; return { q, R, t:R.title, say:`In order: ${R.s.map(V).join(", ")}. ${V(a)} is in the middle, so the median is ${V(a)}.`, ok:"There are two values in the middle, so go halfway between them", no:[["The values should not be put in order", "They do have to be in order."], ["The median is always one of the values", "It doesn’t have to be. It can be halfway between two of them."], ["The highest and lowest should be used", ISA.range]], why:`${V(a)} and ${V(b)} are both in the middle. Halfway between them is ${V(R.med)}.`, m1:wtOwn(q, SW.med), m0:() => wtEx(2, "even", SW.med, q.ctx) }; },
  freq:() => { const q = wtMk(3, "one", x => { const s = statsOf(x.v); return s.top >= 3 && s.modes[0] !== s.top; }), R = ENG.wt.derive(q), m = R.modes[0]; return { q, R, t:R.title, lst:R.s, say:`${V(m)} turns up ${R.top} times, more than any other value. So the mode is ${R.top}.`, ok:`The mode is the value, ${V(m)}, not how many times it turns up`, no:[["The mode is the highest value", "The mode is the value that turns up the most."], ["There is no mode here", `There is: ${V(m)} turns up more than any other value.`], ["The mode is the middle value", ISA.med]], why:`${V(m)} turns up ${R.top} times. The mode is ${V(m)}.`, m1:wtOwn(q, SW.stack), m0:() => wtEx(3, "one", SW.stack, q.ctx) }; },
  ends:() => { const q = wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q); return { q, R, t:R.title, lst:R.v, say:`The lowest is ${V(R.lo)} and the highest is ${V(R.hi)}. So the range is ${V(R.lo)} to ${V(R.hi)}.`, ok:"The range is one number: the difference between those two", no:[["The range uses the middle values", "The range uses the two ends."], ["The lowest and highest should be added", "Take one away from the other."], ["The range is how many values there are", "It measures how far apart the ends are."]], why:`${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}, so the range is ${V(R.range)}.`, m1:wtOwn(q, SW.rng), m0:() => wtEx(2, "odd", SW.rng, q.ctx) }; },
  zero:() => { const q = wtMk(1, "zero", x => x.v.length <= 5 && Number.isInteger(statsOf(x.v).sum / (x.v.length - 1) * 2)), R = ENG.wt.derive(q), z = whoT(R.labs[R.v.indexOf(0)]); return { q, R, t:R.title, lst:R.v, say:`${z} has none, so I left ${/^(game|[A-Z]\w+day)/.test(z) ? "that one" : z} out. ${R.sum} ÷ ${R.n - 1} = ${V(rd1(R.sum / (R.n - 1)))}.`, ok:`A zero still counts, so divide by ${R.n}`, no:[["The total is wrong", `The total is right: the numbers do add to ${R.sum}.`], ["The mean should be the middle number", ISA.med], ["You can’t find a mean when there is a zero", "You can. A zero is a value like any other."]], why:`${R.sum} ÷ ${R.n} = ${V(R.mean)}, so the mean is ${V(R.mean)}.`, m1:wtOwn(q, SW.share), m0:() => wtEx(1, "zero", SW.share, q.ctx) }; },
  total:() => { const q = wtMk(1, "whole", x => x.v.length <= 5), R = ENG.wt.derive(q); return { q, R, t:R.title, lst:R.v, say:`${sumH(R.v)}. So the mean is ${R.sum}.`, ok:`That is the total. Now share it between ${R.n}`, no:[["The highest number should be left out", "Every value counts."], ["The numbers should be put in order first", "That matters for the median. For the mean, any order gives the same total."], ["The mean is the number that turns up the most", ISA.mode]], why:`${R.sum} ÷ ${R.n} = ${V(R.mean)}. A mean of ${R.sum} can’t be right: it is bigger than every value.`, m1:wtOwn(q, SW.share), m0:() => wtEx(1, "whole", SW.share, q.ctx) }; },
  kinds:() => { const q = wtMk(4, "col", x => { const s = statsOf(x.v), d = [...s.tally.keys()], m = d.reduce((a, b) => a + b, 0) / d.length; return Number.isInteger(m * 2) && Math.abs(m - s.mean) >= .3; }), R = ENG.wt.derive(q), d = [...R.tally.keys()], sd = d.reduce((a, b) => a + b, 0); return { q, R, t:R.c.title, tab:true, say:`The values are ${d.map(V).join(", ")}. ${d.map(V).join(" + ")} = ${V(sd)}, and ${V(sd)} ÷ ${d.length} = ${V(sd / d.length)}. So the mean is ${V(sd / d.length)}.`, ok:"Some values turn up more than once, and every one has to be counted", no:[["The bottom row should be added and divided by how many columns there are", "The bottom row says how many times each value turns up."], ["You can’t find a mean from a table", "You can: use both rows."], ["The mean is the value with the biggest number under it", ISA.mode]], why:`There are ${R.n} values, and they add to ${V(R.sum)}: ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`, m1:wtOwn(q, ["n", "mean"], { fig:"fig", tip:"The same data as a column graph." }), m0:() => wtEx(4, "col", ["n", "mean"], q.ctx) }; }
};
function tErr(lv){
  const n = lvN(lv), k = pick([["freq", "ends", "total"], ["unsorted", "ends", "zero", "freq"], ["even", "zero", "unsorted", "kinds"], ["kinds", "even", "kinds", "zero"]][n]), X = ERRK[k](), nm = pick(NAMESP);
  return item("wt-err", `${X.t}.${X.tab ? tableOf(X.R) : X.lst ? listT(X.lst.map(V)) : ""}<span class="claim">${nm}: “${X.say}”</span>What went wrong?`, mcS([opt(X.ok, true)].concat(X.no.map(([h, w]) => opt(h, false, w))), () => X.why), { m0:X.m0(), m1:X.m1, key:"te" + k, calc:k === "kinds" });
}

/* ---------- digital tools ---------- */
const scrH = L => `<div class="scr" role="img" aria-label="A calculator screen">${L.map(([a, b]) => `<span><i>${a}</i><b>${b}</b></span>`).join("")}</div>`;
function tDig(lv){
  const n = lvN(lv);
  if(n <= 2){
    const q = wtMk(4, "list"), R = ENG.wt.derive(q), c = R.c;
    return item("wt-digi", `${R.title}. A calculator’s statistics mode shows this. Type the three measures.${scrH([["n", R.n], ["Σx", V(R.sum)], ["x̄", V(R.mean)], ["min", V(R.lo)], ["median", V(R.med)], ["max", V(R.hi)]])}`, numS([{ lab:"Mean", unit:unitOf(c), ans:R.mean, slips:slipsOf([[R.sum, "Σx is the total. The mean is x̄."], [R.n, "n is how many values there are. The mean is x̄."]]) }, { lab:"Median", unit:unitOf(c), ans:R.med, slips:[] }, { lab:"Range", unit:unitOf(c), ans:R.range, slips:slipsOf([[R.hi, "That is the highest value. Take away the lowest."], [R.n, "n is how many values there are."]]) }],
      () => `x̄ is the mean: ${V(R.mean)}. The median is ${V(R.med)}. The calculator doesn’t show the range, but it shows the two ends: ${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}.`), { m0:wtEx(4, "list", ["range", "med", "mean"], q.ctx), m1:wtOwn(q, ["range", "med", "mean"]), key:"tg" + q.ctx, calc:true });
  }
  if(Math.random() < .5){
    const F = [["mean", "=AVERAGE(A1:A12)"], ["med", "=MEDIAN(A1:A12)"], ["mode", "=MODE.SNGL(A1:A12)"], ["range", "=MAX(A1:A12)-MIN(A1:A12)"]];
    return item("wt-digi", "There are 12 values in cells A1 to A12 of a spreadsheet. Which measure does each formula give?", cfS(shuffle(F).map(([k, h]) => ({ h:`<code>${h}</code>`, a:k })), ["mean", "med", "mode", "range"].map(k => [k, cap(MNAME[k])]), () => "AVERAGE gives the mean. There is no formula called RANGE, so take the smallest value away from the largest.", { nudge:"Each measure is used once." }), { m0:null, m1:wtEx(4, "list", ["mode", "range", "med", "mean"], null, null, { ex:false, view:"All four" }), key:"tgf", wide:true });
  }
  const q = wtMk(4, "dot", x => ENG.wt.modesOf(x.v).length === 2), R = ENG.wt.derive(q), [a, b] = R.modes;
  return item("wt-digi", `A spreadsheet says that the mode of these data is ${V(a)}. What should we write?`, mcS([opt(`There are two modes, ${V(a)} and ${V(b)}: the spreadsheet shows only one`, true), opt(`The mode is ${V(a)}, because the spreadsheet can’t be wrong`, false, `Look at the graph: ${V(b)} turns up just as often as ${V(a)}.`), opt(`The mode is ${V(r10((a + b) / 2))}, halfway between ${V(a)} and ${V(b)}`, false, "Go halfway for the median, not the mode. Each value that turns up the most is a mode."), opt("There is no mode, because two values tie", false, "When two values tie for the most, there are two modes. There is no mode when every value turns up the same number of times.")], () => `${V(a)} and ${V(b)} both turn up ${R.top} times. MODE.SNGL gives only one mode, so always look at the graph as well.`), { pic:wtPic(q), m0:wtEx(4, "dot", ["n", "mode"], q.ctx), m1:wtOwn(q, ["mode"], { fig:"fig", tip:"Which stacks are the tallest?" }), key:"tgm", wide:true, sideBy:true });
}
