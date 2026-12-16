
/* =====================================================================
   QUARTILES AND BOX PLOTS (Tool 2: the cards, from a graph, range or
   IQR, shape)
   ===================================================================== */
const qbSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:false, count:true, iqr:true, fence:false, centre:true, hide:true });
const qbC = q => q.kind === "grouped" ? QB.GCTXI[q.ctx] : QB.CTXI[q.ctx];
const qbU = q => qbC(q).u;
const qbT = q => qbC(q).t(q.data.length);
const tidyF = F => ["min", "q1", "med", "q3", "max"].every(k => isInt(F[k]));
const boxPic = (F, u, o) => PX.boxes([{ F }], Object.assign({ unit:u, fine:true, aria:"a box plot" }, o || {}));
const sortedHTML = a => `<span class="dList">${sortN(a).map(V).join(", ")}</span>`;
const halves = a => { const s = sortN(a), n = s.length, h = Math.floor(n / 2); return [s.slice(0, h), s.slice(n % 2 ? h + 1 : h)]; };
const medWhy = (a, R) => { const n = a.length, P = posOf(n); return isInt(P.med) ? `the ${ORD(P.med)} of ${n} values` : `halfway between the ${ORD(Math.floor(P.med))} and ${ORD(Math.ceil(P.med))} values`; };
function qbMed(L, src){
  const q = gen(QB, 1, L === "sweet" ? "odd" : "even", (q, R) => { const n = q.data.length, s = sortN(q.data), mid = n % 2 ? q.data[(n - 1) / 2] : (q.data[n / 2 - 1] + q.data[n / 2]) / 2;
    return Math.abs(mid - R.med) > .4 && (L !== "sweet" || n <= 11) && (src !== "dot" || R.max - R.min <= 40); });
  const R = QB.derive(q), u = qbU(q), n = q.data.length, s = sortN(q.data);
  const slips = [{ x:n % 2 ? q.data[(n - 1) / 2] : (q.data[n / 2 - 1] + q.data[n / 2]) / 2, msg:"That's the middle of the list as it was given. Put the values in order first." }];
  if(n % 2 === 0){ slips.push({ x:s[n / 2 - 1], msg:`With ${n} values (an even number) there are two middle values: the median is halfway between them.` }, { x:s[n / 2], msg:`With ${n} values there are two middle values: the median is halfway between them.` }); }
  if(!isInt(R.m * 10) || Math.abs(R.m - R.med) > .2) slips.push({ x:rd(R.m, 1), msg:"That's the mean. The median is the middle value when the values are in order." });
  return ONE({ cat:"qb-med", eng:"qb", mq:q, set:qbSet(1), stop:"ends", maskV:["med"], hideNums:[R.med],
    q:src === "dot" ? `The dot plot shows ${lc(qbT(q))}. What is the median?` : `${qbT(q)}. What is the median?`,
    pic:src === "dot" ? PX.dots([{ data:q.data }], { unit:u }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre:"Median = ", ans:R.med, unit:u, slips:slips.filter(x => Math.abs(x.x - R.med) > 1e-9),
    why:() => `In order: ${sortedHTML(q.data)}. The median is ${medWhy(q.data, R)}: <b>${V(R.med)}</b>${UNS(u)}.` });
}
function qbQuart(L){
  const odd = L === "sweet" || (L === "mild" && Math.random() < .4);
  const q = gen(QB, 1, odd ? "odd" : "even", (q, R) => q.data.length <= (L === "sweet" ? 11 : 14) && Math.abs(R.q3 - R.q1) >= 2);
  const R = QB.derive(q), u = qbU(q), [lo, hi] = halves(q.data), Fi = fiveIn(q.data);
  const altMsg = "That's what you get if the median is kept in both halves (some calculators do that). Here the median is left out: each half has the values below it, and the values above it.";
  const alt = odd && !sameF(R.F, Fi) ? [[{ x:Fi.q1, msg:altMsg }], [{ x:Fi.q3, msg:altMsg }]] : [[], []];
  return TWO({ cat:"qb-quart", eng:"qb", mq:q, set:qbSet(1), stop:"halves", maskV:["q1", "q3"], hideNums:[R.q1, R.q3],
    q:`${qbT(q)}. Find the lower quartile Q₁ and the upper quartile Q₃.`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    labs:["Q₁ =", "Q₃ ="], ans:[R.q1, R.q3], unit:u, alt, swapOk:true,
    why:() => `In order: ${sortedHTML(q.data)}. The median is ${V(R.med)}${odd ? ", left out of both halves" : ""}. Lower half: ${listOf(lo)}, its middle is <b>Q₁ = ${V(R.q1)}</b>. Upper half: ${listOf(hi)}, its middle is <b>Q₃ = ${V(R.q3)}</b>.` });
}
function qbSpread(L, what, src){
  const kind = L === "sweet" ? "odd" : "mix";
  const q = gen(QB, 1, kind, (q, R) => q.data.length <= 13 && R.iqr >= 2);
  const R = QB.derive(q), u = qbU(q);
  if(what === "range") return ONE({ cat:"qb-spread", eng:"qb", mq:q, set:qbSet(1), stop:"ends", maskV:["range"], hideNums:[R.rg],
    q:`${qbT(q)}. What is the range?`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`, pre:"Range = ", ans:R.rg, unit:u,
    slips:[{ x:R.max, msg:"That's the maximum. The range is the whole spread: max − min." }, { x:R.iqr, msg:"That's the IQR (Q₃ − Q₁). The range is max − min." }, { x:Math.max(...q.data) - q.data[0], msg:"Use the smallest value, not the first one: put them in order." }].filter(s => Math.abs(s.x - R.rg) > 1e-9),
    why:() => `The smallest is ${V(R.min)} and the largest is ${V(R.max)}: range = ${V(R.max)} − ${V(R.min)} = <b>${V(R.rg)}</b>${UNS(u)}.` });
  return ONE({ cat:"qb-spread", eng:"qb", mq:q, set:qbSet(1), stop:"halves", maskV:["q1", "q3", "iqr"], hideNums:[R.iqr, R.q1, R.q3],
    q:`${qbT(q)}. What is the interquartile range (IQR)?`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`, pre:"IQR = ", ans:R.iqr, unit:u,
    slips:[{ x:R.rg, msg:"That's the range (max − min). The IQR is the width of the box: Q₃ − Q₁." }, { x:R.q3, msg:"That's Q₃. Now take Q₁ away from it." }, { x:R.q3 - R.med, msg:"That's Q₃ − median. The IQR goes from Q₁ to Q₃." }].filter(s => Math.abs(s.x - R.iqr) > 1e-9),
    alt:q.data.length % 2 ? (() => { const Fi = fiveIn(q.data), d = Fi.q3 - Fi.q1; return Math.abs(d - R.iqr) > 1e-9 ? [{ x:d, msg:"That's what you get if the median is kept in both halves. Here it is left out of both halves: find Q₁ and Q₃ again." }] : []; })() : [],
    why:() => `In order: ${sortedHTML(q.data)}. Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}, so IQR = ${V(R.q3)} − ${V(R.q1)} = <b>${V(R.iqr)}</b>${UNS(u)}.` });
}
function qbDraw(L, src){
  let q, R, u, pic = "", qq, mq = null, stop, set, maskV, hideNums;
  if(src === "five"){
    q = gen(QB, 1, "mix", (q, R) => tidyF(R.F) && R.q1 > R.min && R.max > R.q3 && R.q3 > R.med && R.med > R.q1); R = QB.derive(q); u = qbU(q);
    qq = `${qbT(q)}. The five-number summary is: min ${V(R.min)}, Q₁ ${V(R.q1)}, median ${V(R.med)}, Q₃ ${V(R.q3)}, max ${V(R.max)}${UNS(u)}. Draw the box plot: drag each handle to its value.`;
  } else if(src === "list"){
    q = gen(QB, 1, "mix", (q, R) => q.data.length <= 11 && R.q1 > R.min && R.max > R.q3); R = QB.derive(q); u = qbU(q);
    mq = q; stop = "halves"; set = qbSet(1); maskV = ["q1", "q3", "drop"]; hideNums = [R.q1, R.q3];
    qq = `${qbT(q)}. Draw the box plot: drag each handle to its value.`; pic = `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`;
  } else {
    q = gen(QB, 2, src === "stem" ? "stem" : "dot", (q, R) => q.data.length <= 17 && R.q1 > R.min && R.max > R.q3 && (src === "stem" || R.max - R.min <= 40)); R = QB.derive(q); u = qbU(q);
    mq = src === "stem" ? null : q; stop = "count"; set = qbSet(2); maskV = ["med", "q1", "q3"]; hideNums = [R.med, R.q1, R.q3];
    qq = `The ${src === "stem" ? "stem-and-leaf plot" : "dot plot"} shows ${lc(qbT(q))}. Draw the box plot: drag each handle to its value.`;
    pic = src === "stem" ? PX.stem(q.data, { unit:u }) : PX.dots([{ data:q.data }], { unit:u });
  }
  const Fi = fiveIn(q.data), odd = q.data.length % 2 === 1 && !sameF(R.F, Fi);
  return BOX({ cat:"qb-draw", eng:"qb", mq, stop, set, maskV, hideNums, q:qq, pic, F:R.F, unit:u, alt:odd && src !== "five" ? Fi : null,
    altMsg:"Your quartiles are what you get if the median is kept in both halves. Here the median is left out: each half has the values below it, and the values above it.",
    why:() => `The five numbers: min ${V(R.min)}, Q₁ ${V(R.q1)}, median ${V(R.med)}, Q₃ ${V(R.q3)}, max ${V(R.max)}. The box goes from Q₁ to Q₃ with a line at the median; the whiskers go out to the min and the max.` });
}
function qbReadQ(L){ return gen(QB, 2, "read", (q, R) => tidyF(R.F) && R.q1 > R.min && R.max > R.q3 && R.q3 - R.q1 >= 3 && R.max - R.min <= 60); }
function qbQuarter(L, form){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F;
  const FORMS = {
    box:[`About what percentage of the values are between ${V(F.q1)} and ${V(F.q3)}${UNS(u)}?`, 1, "Between Q₁ and Q₃ is the box: two quarters of the data, about 50%."],
    abmed:[`About what percentage of the values are greater than ${V(F.med)}${UNS(u)}?`, 1, `${V(F.med)} is the median: half the values are above it, about 50%.`],
    blq1:[`About what percentage of the values are less than ${V(F.q1)}${UNS(u)}?`, 0, `${V(F.q1)} is Q₁: one quarter of the values are below it, about 25%.`],
    abq1:[`About what percentage of the values are greater than ${V(F.q1)}${UNS(u)}?`, 2, `${V(F.q1)} is Q₁: three quarters of the values are above it, about 75%.`],
    abq3:[`About what percentage of the values are greater than ${V(F.q3)}${UNS(u)}?`, 0, `${V(F.q3)} is Q₃: one quarter of the values are above it, about 25%.`],
    blq3:[`About what percentage of the values are less than ${V(F.q3)}${UNS(u)}?`, 2, `${V(F.q3)} is Q₃: three quarters of the values are below it, about 75%.`],
    mid:[`About what percentage of the values are between ${V(F.min)} and ${V(F.med)}${UNS(u)}?`, 1, `From the min to the median is two quarters: about 50%. The left whisker may look short or long, but every section holds a quarter of the values.`]
  };
  const [qq, k, w] = FORMS[form];
  return MC({ cat:"qb-quarter", eng:"qb", mq:q, set:qbSet(2), stop:"five", q:`The box plot shows ${lc(qbT(q))}. ${qq}`, pic:boxPic(F, u),
    opts:["about 25%", "about 50%", "about 75%", "about 100%"], right:k, keep:true, row:true,
    why:() => `Each section of a box plot holds about a quarter of the values, however long or short it looks. ${w}` });
}
function qbQuarterBack(L){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F, k = pick(["q1", "q3", "med"]);
  const T = { q1:["75% of the values are greater than what value?", "Q₁"], q3:["75% of the values are less than what value?", "Q₃"], med:["Half of the values are greater than what value?", "the median"] }[k];
  return ONE({ cat:"qb-quarter", q:`The box plot shows ${lc(qbT(q))}. About ${T[0]}`, pic:boxPic(F, u), ans:F[k], unit:u,
    slips:[{ x:F[k === "q1" ? "q3" : "q1"], msg:k === "q1" ? "Three quarters are greater than Q₁, the left end of the box." : "Three quarters are less than Q₃, the right end of the box." }].filter(s => Math.abs(s.x - F[k]) > 1e-9),
    why:() => `${T[1] === "the median" ? "The median cuts the data in half" : `${T[1]} has three quarters of the values on one side`}: <b>${V(F[k])}</b>${UNS(u)}.` });
}
function qbRead(L, key){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F;
  const NAME = { med:"median", q1:"lower quartile Q₁", q3:"upper quartile Q₃", max:"maximum", min:"minimum", iqr:"interquartile range (IQR)", range:"range" };
  const ans = key === "iqr" ? R.iqr : key === "range" ? R.rg : F[key];
  const slips = key === "iqr" ? [{ x:R.rg, msg:"That's the range. The IQR is the width of the box: Q₃ − Q₁." }, { x:F.q3, msg:"That's Q₃. Now take Q₁ away." }]
    : key === "range" ? [{ x:R.iqr, msg:"That's the IQR, the width of the box. The range is max − min, whisker end to whisker end." }]
    : key === "med" ? [{ x:(F.q1 + F.q3) / 2, msg:"The median is the line inside the box, which isn't always in the middle of the box." }] : [];
  return ONE({ cat:"qb-read", eng:"qb", mq:q, set:qbSet(2), stop:"five", maskV:key === "iqr" || key === "range" ? [key] : [key], hideNums:[ans],
    q:`The box plot shows ${lc(qbT(q))}. What is the ${NAME[key]}?`, pic:boxPic(F, u), ans, unit:u,
    slips:slips.filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => key === "iqr" ? `Q₃ = ${V(F.q3)} and Q₁ = ${V(F.q1)}: IQR = <b>${V(R.iqr)}</b>${UNS(u)}.` : key === "range" ? `max − min = ${V(F.max)} − ${V(F.min)} = <b>${V(R.rg)}</b>${UNS(u)}.`
      : `Drop a line from the ${{ med:"line inside the box", q1:"left end of the box", q3:"right end of the box", max:"end of the right whisker", min:"end of the left whisker" }[key]} to the scale: <b>${V(ans)}</b>${UNS(u)}.` });
}
function qbGraph(L, src, key){
  const q = gen(QB, 2, src, (q, R) => q.data.length <= (src === "stem" ? 19 : 17) && R.q3 - R.q1 >= 2 && (src !== "hist" || R.max - R.min <= 18) && (src !== "dot" || R.max - R.min <= 40));
  const R = QB.derive(q), u = qbU(q), n = q.data.length, P = R.P;
  const ans = key === "iqr" ? R.iqr : R[key];
  const pic = src === "stem" ? PX.stem(q.data, { unit:u }) : src === "hist" ? PX.cols(q.data, { unit:u }) : PX.dots([{ data:q.data }], { unit:u });
  const NAME = { med:"median", q1:"lower quartile Q₁", q3:"upper quartile Q₃", iqr:"interquartile range (IQR)" };
  const posT = p => isInt(p) ? `the ${ORD(p)} value` : `halfway between the ${ORD(Math.floor(p))} and ${ORD(Math.ceil(p))} values`;
  const Fi = fiveIn(q.data), alt = n % 2 && key !== "med" ? (() => { const v = key === "iqr" ? Fi.q3 - Fi.q1 : Fi[key]; return Math.abs(v - ans) > 1e-9 ? [{ x:v, msg:"That's what you get if the median is kept in both halves. Here it is left out of both halves." }] : []; })() : [];
  return ONE({ cat:"qb-graph", eng:"qb", mq:q, set:qbSet(2), stop:key === "med" ? "count" : "median", maskV:key === "med" ? ["med"] : ["q1", "q3"], hideNums:[ans],
    q:`The ${src === "stem" ? "stem-and-leaf plot" : src === "hist" ? "column graph" : "dot plot"} shows ${lc(qbT(q))}. What is the ${NAME[key]}?`, pic, ans, unit:u, alt,
    slips:(key === "iqr" ? [{ x:R.rg, msg:"That's the range. The IQR is Q₃ − Q₁." }] : []).filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => `There are ${n} values. The median is ${posT(P.med)}, ${V(R.med)}.${key === "med" ? "" : ` Each half has ${P.lowN}: Q₁ is ${posT(P.q1)}, ${V(R.q1)}, and Q₃ is ${posT(P.q3)}, ${V(R.q3)}.`} So the ${NAME[key]} is <b>${V(ans)}</b>${UNS(u)}.` });
}
function qbOut(L, kind, num){
  const q = gen(QB, 3, "high", (q, R) => R.far && R.far.up && R.Mid.iqr >= R.iqr * 1.3 && R.Mid.rg === R.rg);
  const R = QB.derive(q), u = qbU(q), Fv = R.far, R2 = R.Far;
  const pic = PX.boxes([{ F:R.F, data:q.data }], { unit:u, dotsUnder:true });
  if(kind === "mid") return MC({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"],
    q:`${qbT(q)}. The values in the middle are spread further out from the median, but the smallest and largest stay the same. What happens to the range and the IQR?`, pic,
    opts:["The IQR gets bigger; the range stays the same", "The range gets bigger; the IQR stays the same", "They both get bigger", "Neither changes"], two:true,
    why:() => `The range only uses the min and the max, which didn't move: it stays ${V(R.rg)}. The middle half is wider now: the IQR goes from ${V(R.iqr)} to ${V(R.Mid.iqr)}.` });
  if(num) return ONE({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"], hideNums:[R2.rg],
    q:`${qbT(q)}. The largest value, ${V(Fv.from)}, was written down wrongly: it should be ${V(Fv.v)}. What is the new range?`, pic,
    pre:"New range = ", ans:R2.rg, unit:u, slips:[{ x:R.rg, msg:"The largest value changed, so the range changes too." }, { x:R.iqr, msg:"That's the IQR, which doesn't change. The range is max − min." }].filter(x => Math.abs(x.x - R2.rg) > 1e-9),
    why:() => `The range uses the largest value: ${V(Fv.v)} − ${V(R2.min)} = <b>${V(R2.rg)}</b>${UNS(u)}. The IQR stays ${V(R.iqr)}: the middle half hasn't changed.` });
  return MC({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"],
    q:`${qbT(q)}. The largest value, ${V(Fv.from)}, changes to ${V(Fv.v)}. Which changes more, the range or the IQR?`, pic,
    opts:["The range", "The IQR", "They change by the same amount", "Neither changes"], two:true,
    why:() => `The range uses the largest value, so it jumps from ${V(R.rg)} to ${V(R2.rg)}. The IQR is the middle half, which didn't change: it stays ${V(R.iqr)}. One far value changes the range a lot but the IQR hardly at all.` });
}
function qbShape(L, src){
  const k = pick(["sym", "pos", "neg"]);
  const q = gen(QB, 4, k, (q, R) => k === "sym" ? Math.abs(R.m - R.med) <= .6 : k === "pos" ? R.m - R.med >= 1 : R.med - R.m >= 1);
  const R = QB.derive(q), u = qbU(q);
  const opts = ["Symmetric", "Positively skewed (a tail to the right)", "Negatively skewed (a tail to the left)"];
  return MC({ cat:"qb-shape", eng:"qb", mq:q, set:qbSet(4), stop:"views", maskV:["shape"], q:`The ${src === "box" ? "box plot" : "dot plot"} shows ${lc(qbT(q))}. Describe the shape.`,
    pic:src === "box" ? boxPic(R.F, u) : PX.dots([{ data:q.data }], { unit:u }), opts, right:{ sym:0, pos:1, neg:2 }[k], keep:true,
    why:() => k === "sym" ? `The two sides are close to mirror images: <b>symmetric</b>. The mean (${VD(R.m, 1)}) and the median (${V(R.med)}) are close together.`
      : `The values trail off to the ${k === "pos" ? "right" : "left"}: skew is named for its tail, so <b>${k === "pos" ? "positively" : "negatively"} skewed</b>.${src === "box" ? ` In the box plot the ${k === "pos" ? "right" : "left"} whisker and the ${k === "pos" ? "right" : "left"} part of the box are longer.` : ""} The tail pulls the mean (${VD(R.m, 1)}) towards it.` });
}
function qbGroup(L, key){
  const q = gen(QB, 2, "grouped"), R = QB.derive(q), u = qbU(q), cls = R.cls, k = key || "med";
  const right = { med:R.cmed, q1:R.cq1, q3:R.cq3 }[k];
  const lab = i => `${V(cls[i].a)} to under ${V(cls[i].b)}`;
  const idx = [right, right - 1, right + 1, right + 2, right - 2].filter(i => i >= 0 && i < cls.length).slice(0, 4).sort((a, b) => a - b);
  const NAME = { med:"the median", q1:"the lower quartile Q₁", q3:"the upper quartile Q₃" }[k];
  const P = R.P, p = P[k], cum = []; cls.reduce((s, c) => { cum.push(s + c.f); return s + c.f; }, 0);
  return MC({ cat:"qb-group", eng:"qb", mq:q, set:qbSet(2), stop:"count", q:`The grouped histogram shows ${lc(qbT(q))} (${u}). Which class contains ${NAME}?`,
    pic:PX.hist(cls, { unit:u }), opts:idx.map(lab), right:idx.indexOf(right), keep:true, two:true,
    why:() => `There are ${R.n} values, so ${NAME} is ${isInt(p) ? `the ${ORD(p)} value` : `between the ${ORD(Math.floor(p))} and ${ORD(Math.ceil(p))} values`}. Add up the columns: ${cum.map((c, i) => `${c}`).join(", ")}. It is in the <b>${lab(right)}</b> class.` });
}
function qbFence(L, kind){
  const q = gen(QB, 3, "high", (q, R) => isInt(R.q1 * 2) && isInt(R.q3 * 2)), R = QB.derive(q), u = qbU(q), I = R.iqr, hi = R.q3 + 1.5 * I;
  if(kind === "num") return ONE({ cat:"qb-fence", q:`A box plot of ${lc(qbT(q))} has Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}${UNS(u)}. By the 1.5 × IQR rule, a value above what number is an outlier?`,
    ans:hi, unit:u, slips:[{ x:R.q3 + I, msg:"Add 1.5 × IQR, not 1 × IQR." }, { x:1.5 * R.q3, msg:"Multiply the IQR by 1.5, not Q₃: Q₃ + 1.5 × (Q₃ − Q₁)." }, { x:R.q1 + 1.5 * I, msg:"The upper fence starts from Q₃ (the top of the box), not Q₁." }],
    why:() => `IQR = ${V(R.q3)} − ${V(R.q1)} = ${V(I)}. Upper fence: Q₃ + 1.5 × IQR = ${V(R.q3)} + ${V(1.5 * I)} = <b>${V(hi)}</b>${UNS(u)}. A value above it is an outlier by this rule.` });
  const v = Math.random() < .5 ? Math.ceil(hi + rnd(1, 4)) : Math.floor(hi - rnd(1, Math.max(1, Math.floor(I / 2))));
  const out = v > hi;
  return MC({ cat:"qb-fence", q:`A box plot of ${lc(qbT(q))} has Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}${UNS(u)}. By the 1.5 × IQR rule, is ${V(v)} an outlier?`,
    opts:[`${out ? "Yes" : "No"}: the upper fence is ${V(hi)}`, `${out ? "No" : "Yes"}: the upper fence is ${V(hi)}`, `${out ? "No" : "Yes"}: the upper fence is ${V(R.q3 + I)}`, `${out ? "No" : "Yes"}: it is more than Q₃`], two:true,
    why:() => `IQR = ${V(I)}, so the upper fence is ${V(R.q3)} + 1.5 × ${V(I)} = ${V(hi)}. ${V(v)} is ${out ? "above" : "below"} it: <b>${out ? "an outlier" : "not an outlier"}</b> by this rule.` });
}
function qbHide(L){
  if(Math.random() < .5) return MC({ cat:"qb-hide", q:"Two Year 9 classes' test marks have exactly the same box plot. Which of these must be true?",
    opts:["Their medians are the same", "The two classes have the same number of students", "Their means are the same", "Their dot plots would look the same"], two:true,
    why:() => `A box plot shows only five numbers, so the medians (and the other four) are the same. It doesn't show how many values there are, the mean, or how the values sit inside each section: very different data can have the same box plot.` });
  return MC({ cat:"qb-hide", q:"In a box plot the left whisker is much longer than the right whisker. Which of these must be true?",
    opts:["The lowest quarter of the values is more spread out than the highest quarter", "There are more values in the left whisker than in the right", "The data has an outlier", "The mean is greater than the median"], two:true,
    why:() => `Each whisker holds about a quarter of the values, so a longer whisker means the same number of values spread over more of the scale. It doesn't mean there are more values there, and it doesn't prove there is an outlier.` });
}
function qbMis(L){
  const q = gen(QB, 1, "odd", (q, R) => q.data.length >= 7 && q.data.length <= 11 && Math.abs(q.data[(q.data.length - 1) / 2] - R.med) > .4);
  const R = QB.derive(q), a = q.data, n = a.length, nm = pick(NAMES), u = qbU(q), kind = pick(["order", "range", "q3med", "pos"]);
  const O = { order:"Didn't put the values in order first", range:"Worked out the range, not the IQR", q3med:"Took the median away from Q₃, not Q₁", pos:"Used the wrong position for the median" };
  let lines;
  if(kind === "order") lines = [`Data: ${listOf(a)}`, `<span class="bad">Median = the middle one = ${V(a[(n - 1) / 2])}</span>`];
  else if(kind === "range") lines = [`In order: ${sortedHTML(a)}`, `Q₁ = ${V(R.q1)}, Q₃ = ${V(R.q3)}`, `<span class="bad">IQR = ${V(R.max)} − ${V(R.min)} = ${V(R.rg)}</span>`];
  else if(kind === "q3med") lines = [`In order: ${sortedHTML(a)}`, `Median = ${V(R.med)}, Q₃ = ${V(R.q3)}`, `<span class="bad">IQR = ${V(R.q3)} − ${V(R.med)} = ${V(R.q3 - R.med)}</span>`];
  else { const s = sortN(a), p = (n - 1) / 2; lines = [`In order: ${sortedHTML(a)}`, `<span class="bad">There are ${n} values, so the median is the ${ORD(p)}: ${V(s[p - 1])}</span>`]; }
  const right = { order:`Median = ${V(R.med)}`, range:`IQR = ${V(R.iqr)}`, q3med:`IQR = ${V(R.iqr)}`, pos:`the ${ORD((n + 1) / 2)} value, ${V(R.med)}` }[kind];
  const opts = [O[kind]].concat(shuffle(Object.keys(O).filter(k => k !== kind)).slice(0, 3).map(k => O[k]));
  return MC({ cat:"qb-mis", q:`${nm} worked with this data${UNS(u)}. What went wrong?`, pic:WORK(nm, lines), opts, two:true,
    why:() => `${O[kind]}. Done right: <b>${right}</b>.` });
}
