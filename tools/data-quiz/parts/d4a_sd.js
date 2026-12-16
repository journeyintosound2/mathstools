
/* =====================================================================
   QUESTIONS — the data comes from a teaching tool's own makeQ and its
   statistics from its own derive, so the answer and the model agree.
   An item: { cat, eng, mq (the tool's question, or null), stop (the step
   the model stops at before checking), set (the tool's settings for the
   model), maskV (values the board shows "?" until checked), hideNums
   (numbers the step words show "?"), q (the question), pic (the data as
   a picture), lines (the answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.eng || null, mq:o.mq || null, stop:o.stop, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null, hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step] }; }
/* one box: f = { ans, dp (decimal places asked, or null = exact), slips:[{ x, msg }], alt:[{ x, msg }] (equal by another method: a free nudge), int } */
function ONE(o){
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > 1e-9 && (o.dp == null || Math.abs(rd(x.x, o.dp) - o.ans) > 1e-9));
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, slips:keep(o.slips), alt:keep(o.alt), int:!!o.int };
  return itemOf(o, [`${o.pre || ""}@F0@${UNIT(o.unit)}${o.post || ""}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes with labels */
function TWO(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, dp:o.dp == null ? null : o.dp, slips:keep((o.slips || [])[i], a), alt:keep((o.alt || [])[i], a) }));
  return itemOf(o, [`<span class="ansW">${o.labs[0]}</span> @F0@${UNIT(o.unit)} <span class="ansW sep">${o.labs[1]}</span> @F1@${UNIT(o.unit)}`], stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* True, False or Can't tell from the box plots */
const TFC = o => MC(Object.assign({}, o, { opts:["True", "False", "Can't tell"], right:{ T:0, F:1, C:2 }[o.a], keep:true, row:true }));
/* draw a box plot: five handles on a scale */
function BOX(o){
  const F = o.F, all = [F.min, F.max].concat(o.extra || []);
  const S = PX.scale(Math.min(...all), Math.max(...all), 9);
  const f = { t:"box", base:0, ans:F, S, step:o.step || .5, unit:o.unit || "", alt:o.alt || null, altMsg:o.altMsg || "" };
  return itemOf(o, [], stepOf(o.cat, "box", { fields:[f], why:o.why }));
}
/* a square root drawn with a bar over it (a typed √ sits low in maths fonts) */
const ROOT = x => `<span class="rt"><span class="rtS">√</span><span class="rtA">${x}</span></span>`;
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
/* make a tool question that passes the tool's own check and the test */
function gen(E, tab, kind, test, opt){
  for(let t = 0; t < 200; t++){
    const q = E.makeQ(tab, kind, opt || {});
    if(!q || !E.okQ(q).ok) continue;
    const R = E.derive(q);
    if(test && !test(q, R)) continue;
    return q;
  }
  return null;
}
/* someone's working, for "spot the mistake" */
const WORK = (who, lines) => `<div class="stW"><div class="who">${who}'s working:</div>${lines.map(l => `<div class="ln2${l.bad ? " bad" : ""}">${l}</div>`).join("")}</div>`;
const NAMES = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana"];
const PCT = ["less than 25%", "between 25% and 50%", "between 50% and 75%", "more than 75%"];

/* =====================================================================
   STANDARD DEVIATION (Tool 1: the balance, the σ band, two dot plots,
   the squares)
   ===================================================================== */
const sdSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:false, far:true, med:true, inside:true, sent:false, tech:false, z:false, dp:1 });
const sdC = q => SD.CTXI[q.ctx];
const sdU = q => SD.CTXI[q.ctx].u;
const sdT = q => SD.CTXI[q.ctx].t(q.data.length);
const dotPic = (data, u) => PX.dots([{ data }], { unit:u, aria:"a dot plot" });
const mad = a => { const m = sum(a) / a.length; return sum(a.map(x => Math.abs(x - m))) / a.length; };
/* σ slips: the sample sx (÷ n − 1), the variance (no square root), the average distance (no squares) */
function sdSlips(a, dp){
  const m = sum(a) / a.length, vr = sum(a.map(x => (x - m) * (x - m))) / a.length, out = [];
  out.push({ x:rd(sdSamp(a), dp), msg:"That's s (sx on a calculator): it divides by n − 1. The standard deviation here is σ (σx), which divides by n, the number of values." });
  if(Math.abs(vr - sdPop(a)) > .05) out.push({ x:rd(vr, dp), msg:"That's the average of the squares (the variance). Now take its square root: σ is the side of that square." });
  if(Math.abs(mad(a) - sdPop(a)) > .05) out.push({ x:rd(mad(a), dp), msg:"That's the average distance from the mean, without squaring. σ squares each distance first, adds them, shares them out, then takes the square root." });
  return out.filter(s => Math.abs(s.x - rd(sdPop(a), dp)) > 1e-9);
}
function sdMean(L){
  const k = L === "sweet" ? "whole" : "dec";
  const q = gen(SD, 1, k, (q, R) => (L === "sweet" ? q.data.length <= 8 : q.data.length >= 6) && Math.abs(R.m - R.md) > .4);
  const R = SD.derive(q), u = sdU(q), dp = isInt(R.m) ? 0 : 1, ans = rd(R.m, dp);
  const slips = [{ x:R.md, msg:"That's the median, the middle value. The mean adds every value and shares the total out equally." },
    { x:R.tot, msg:`That's the total. Now share it out equally: divide by how many values there are (${q.data.length}).` }];
  return ONE({ cat:"sd-mean", eng:"sd", mq:q, set:sdSet(1), stop:"line", maskV:["mean", "mean2"], hideNums:[R.m, ans, show(R.m, 2).s],
    q:`${L === "sweet" ? `The dot plot shows ${lc(sdT(q))}` : sdT(q)}. What is the mean${dp ? ", to 1 decimal place" : ""}?`,
    pic:L === "sweet" ? dotPic(q.data, u) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre:"Mean = ", ans, dp:dp || null, unit:u, slips: slips.filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => `Add them up: the total is ${V(R.tot)}. Share it equally between the ${q.data.length} values: ${V(R.tot)} ÷ ${q.data.length} ${dp ? "≈" : "="} <b>${V(ans)}</b>${UNS(u)}. That is where the dot plot balances.` });
}
function sdMore(L, ask){
  const q = gen(SD, 3, L === "sweet" ? "same" : "diff", (q, R) => (L !== "sweet" || Math.abs(R.A.m - R.B.m) < 1e-9) && Math.max(R.A.sd, R.B.sd) / Math.min(R.A.sd, R.B.sd) >= 1.6);
  const R = SD.derive(q), p = SD.PAIRI[q.pair], A = R.an, B = R.bn, big = R.A.sd > R.B.sd ? A : B, small = big === A ? B : A;
  const asks = { spread:[`Which is more spread out?`, big], sd:[`Which has the larger standard deviation?`, big], cons:[`Which is more consistent (has the smaller standard deviation)?`, small] };
  const [qq, right] = asks[ask || "spread"];
  return MC({ cat:"sd-more", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"],
    q:`${p.t(q.A.length).replace(/:\s*$/, ".")} ${qq}`, pic:PX.dots([{ name:A, data:q.A }, { name:B, data:q.B }], { unit:p.u, aria:"two dot plots on one scale" }),
    opts:[right, right === A ? B : A, "They are equally spread out"], row:true,
    why:() => `${big}'s values are further from their mean: its σ ≈ ${VD(Math.max(R.A.sd, R.B.sd), 1)}, against ${VD(Math.min(R.A.sd, R.B.sd), 1)} for ${small}. The smaller standard deviation is the more consistent one${ask === "cons" ? `: <b>${small}</b>` : ""}.` });
}
function sdZero(){
  const v = rnd(3, 9), n = rnd(4, 6);
  const same = Array(n).fill(v), zs = [0, 0, 0, rnd(1, 3), rnd(4, 6)].slice(0, n), cl = [v - 1].concat(Array(n - 2).fill(v), [v + 1]), run = Array.from({ length:n }, (_, i) => v - 2 + i);
  return MC({ cat:"sd-zero", q:"Which dataset has a standard deviation of 0?", two:true,
    opts:[same, zs, cl, run].map(a => `<span class="dList">${a.join(", ")}</span>`),
    why:() => `σ is a typical distance from the mean. When every value is the same (${v}), every value is ${v === 0 ? "at" : "on"} the mean, every distance is 0, so <b>σ = 0</b>. A 0 in the data doesn't make σ zero; the values have to be all the same.` });
}
function sdChange(L, kind){
  const c = pick(SD.CTX.filter(x => !x.sm)), m = rnd(c.lo + 3, c.hi - 2), s = rnd(2, 6) + (L === "spicy" ? pick([0, .5]) : 0), add = rnd(3, 9), mul = pick([2, 3]);
  const sStr = V(s), mStr = V(m);
  if(kind === "num" || kind === "two"){
    const two = kind === "two";
    const ns = s * mul, nm = two ? m * mul + add : m * mul;
    const what = two ? `Every value is multiplied by ${mul}, then ${add} is added to it.` : `Every value is multiplied by ${mul}.`;
    const askMean = !two && Math.random() < .3;
    return ONE({ cat:"sd-change", q:`A dataset has a mean of ${mStr} and a standard deviation of ${sStr}. ${what} What is the new ${askMean ? "mean" : "standard deviation"}?`,
      pre:askMean ? "New mean = " : "New σ = ", ans:askMean ? nm : ns,
      slips:askMean ? [{ x:m, msg:"Every value is multiplied, so the balance point moves too." }] : [{ x:s, msg:"Multiplying stretches the dot plot: every distance from the mean is multiplied too, so σ is multiplied." }, { x:ns + add, msg:"Adding the same amount to every value slides the dot plot along. The distances from the mean don't change, so σ doesn't change." }, { x:s + add, msg:"Adding slides every value along: the distances don't change." }, { x:s * mul * mul, msg:"σ is a distance, so it is multiplied once, not squared." }],
      why:() => askMean ? `Every value × ${mul}, so the mean × ${mul}: ${mStr} × ${mul} = <b>${V(nm)}</b>.`
        : `Multiplying every value by ${mul} stretches every distance from the mean by ${mul}, so σ = ${sStr} × ${mul} = ${V(ns)}.${two ? ` Adding ${add} then slides everything along: the distances don't change, so <b>σ = ${V(ns)}</b>.` : ""}` });
  }
  const K = { add:[`${add} is added to every value.`, "It stays the same", ["It increases by " + add, "It doubles", "It decreases"], `Adding ${add} slides the whole dot plot ${add} to the right. The mean moves too, so every distance from the mean is the same: <b>σ stays the same</b>.`],
    sub:[`${add} is taken away from every value.`, "It stays the same", ["It decreases by " + add, "It halves", "It increases"], `Taking ${add} away slides the dot plot to the left. The distances from the mean don't change: <b>σ stays the same</b>.`],
    dbl:[`Every value is doubled.`, "It doubles", ["It stays the same", "It increases by 2", "It is squared"], `Doubling stretches the dot plot: every distance from the mean doubles, so <b>σ doubles</b>.`],
    far:[`One more value, much bigger than all the others, is added.`, "It increases", ["It stays the same", "It decreases", "It becomes 0"], `A value far from the mean has a big distance, and squaring makes it count even more: <b>σ increases</b>.`],
    mid:[`One more value, equal to the mean, is added.`, "It decreases a little", ["It increases", "It stays exactly the same", "It becomes 0"], `The new value is 0 from the mean, so the squares add to the same total but it is shared between one more value: the average square is smaller, so <b>σ decreases a little</b>.`] }[kind];
  return MC({ cat:"sd-change", q:`A dataset has a mean of ${mStr} and a standard deviation of ${sStr}. ${K[0]} What happens to the standard deviation?`, opts:[K[1]].concat(K[2]), two:true, why:() => K[3] });
}
function sdCalc(L, how){
  let q, R;
  const pre = "σ = ";
  if(L === "sweet" || L === "mild"){
    const k = L === "sweet" || how === "exact" ? "exact" : "any";
    q = gen(SD, 4, k, (q, R) => L === "sweet" ? q.data.length <= 6 : true);
    R = SD.derive(q);
    const dp = isInt(R.sd * 10) ? null : 1, ans = dp ? rd(R.sd, 1) : R.sd, u = sdU(q);
    return ONE({ cat:"sd-calc", eng:"sd", mq:q, set:sdSet(4), stop:L === "sweet" ? "share" : (how === "exact" ? "tot" : "share"), maskV:["sd"], hideNums:dp ? [ans, show(R.sd, 2).s] : [ans],
      q:`${how === "dot" ? `The dot plot shows ${lc(sdT(q))}` : sdT(q)}. Work out the standard deviation σ${dp ? ", to 1 decimal place" : ""}.`,
      pic:how === "dot" ? dotPic(q.data, u) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
      pre, ans, dp, unit:u, slips:sdSlips(q.data, dp || 2),
      why:() => `The mean is ${V(R.m)}. The deviations are ${R.dev.map(d => (d > 0 ? "+" : "") + V(d)).join(", ")}; their squares add to ${V(R.sqTot)}; shared between ${R.n} values that is ${V(R.avg)}; so σ = ${ROOT(V(R.avg))} ${dp ? "≈" : "="} <b>${V(ans)}</b>${UNS(u)}.` });
  }
  /* Medium and Spicy: any data, to 1 decimal place, from a dot plot, a frequency table or a list */
  q = gen(SD, 2, "mix", (q, R) => !isInt(R.sd * 10) && (L === "spicy" ? q.data.length >= 9 : q.data.length <= 10) && (how !== "freq" || Object.keys(q.data.reduce((c, x) => (c[x] = 1, c), {})).length < q.data.length - 1), { size:L === "spicy" ? "more" : "few" });
  R = SD.derive(q);
  const u = sdU(q), ans = rd(R.sd, 1);
  return ONE({ cat:"sd-calc", eng:"sd", mq:q, set:sdSet(2), stop:"dist", maskV:["sd"], hideNums:[ans, show(R.sd, 2).s],
    q:`${how === "dot" ? `The dot plot shows ${lc(sdT(q))}` : how === "freq" ? `The frequency table shows ${lc(sdT(q))}` : sdT(q)}. Find the standard deviation σ, to 1 decimal place. Use your calculator's statistics mode if you like.`,
    pic:how === "dot" ? dotPic(q.data, u) : how === "freq" ? PX.freq(q.data, { label:u ? cap(u) : "Value" }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre, ans, dp:1, unit:u, slips:sdSlips(q.data, 1),
    why:() => `The mean is ${VD(R.m, 2)}. The squares of the deviations add to ${VD(sum(q.data.map(x => (x - R.m) * (x - R.m))), 2)}; shared between the ${R.n} values and square-rooted: σ ≈ <b>${V(ans)}</b>${UNS(u)}. On a calculator: σx (not sx, which divides by n − 1).` });
}
function sdCalcMode(L){
  const q = gen(SD, 2, "mix", (q, R) => Math.abs(R.sd - R.sx) > .08 && !isInt(R.sd * 10));
  const R = SD.derive(q), u = sdU(q), f2 = x => VD(x, 2);
  return MC({ cat:"sd-mode", q:`${sdT(q)}: ${listOf(q.data)}. A calculator in statistics mode shows the screen below. What is the standard deviation σ of the data?`,
    pic:`<div class="calcScr"><div><span>n</span>= ${R.n}</div><div><span>Σx</span>= ${V(R.tot)}</div><div><span>x̄</span>= ${f2(R.m)}</div><div><span>σx</span>= ${f2(R.sd)}</div><div><span>sx</span>= ${f2(R.sx)}</div></div>`,
    opts:distinct([f2(R.sd), f2(R.sx), f2(R.m), V(R.tot), f2(R.sd * R.sd), String(R.n)]).slice(0, 4).map(s => `<span class="nw">${s}</span>`), row:true,
    why:() => `σx divides by n: it is the standard deviation of these values (the population standard deviation), <b>${f2(R.sd)}</b>. sx divides by n − 1; it is used when the data is a sample, to estimate a bigger population (Stage 6).` });
}
function sdCmp(L, ask){
  const q = gen(SD, 3, "diff", (q, R) => Math.max(R.A.sd, R.B.sd) / Math.min(R.A.sd, R.B.sd) >= 1.5 && Math.abs(R.A.m - R.B.m) >= .5);
  const R = SD.derive(q), p = SD.PAIRI[q.pair], A = R.an, B = R.bn, u = p.u;
  const hiN = R.A.m > R.B.m ? A : B, loN = hiN === A ? B : A, conN = R.A.sd < R.B.sd ? A : B, varN = conN === A ? B : A;
  const tb = `<table class="stT"><tr><th></th><th>${A}</th><th>${B}</th></tr><tr><th>Mean</th><td>${VD(R.A.m, 1)}</td><td>${VD(R.B.m, 1)}</td></tr><tr><th>Standard deviation σ</th><td>${VD(R.A.sd, 1)}</td><td>${VD(R.B.sd, 1)}</td></tr></table>`;
  const qText = p.t(q.A.length).replace(/[.:]\s*$/, "") + ". The table gives the mean and standard deviation of each.";
  if(ask === "sent"){
    const hiW = { route:"took longer on average", swim:"took longer on average", rice:"put more in a bag on average" }[q.pair] || "was higher on average";
    const S = (h, c) => `${h} ${hiW}; ${c} was more consistent.`;
    return MC({ cat:"sd-cmp", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"], q:qText + " Which sentence is correct?", pic:tb,
      opts:[S(hiN, conN), S(loN, conN), S(hiN, varN), S(loN, varN)],
      why:() => `Compare the means for the average: ${hiN} (${VD(Math.max(R.A.m, R.B.m), 1)}) against ${loN}. Compare the standard deviations for consistency: the smaller σ is ${conN}'s (${VD(Math.min(R.A.sd, R.B.sd), 1)}), so <b>${S(hiN, conN)}</b>` });
  }
  const askCons = ask !== "mean";
  return MC({ cat:"sd-cmp", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"], q:qText + (askCons ? " Which is more consistent?" : " Which is higher on average?"), pic:tb,
    opts:[askCons ? conN : hiN, askCons ? varN : loN, "You can't tell from the table"], row:true,
    why:() => askCons ? `The smaller standard deviation means the values are closer to their mean: <b>${conN}</b> (σ = ${VD(Math.min(R.A.sd, R.B.sd), 1)}).` : `The mean is the average: <b>${hiN}</b> (${VD(Math.max(R.A.m, R.B.m), 1)}).` });
}
function sdInside(L){
  const q = gen(SD, 2, "mix", (q, R) => R.inside >= 2 && R.inside < q.data.length && Math.abs(R.inside - R.m) > .5 && q.data.every(x => Math.abs(Math.abs(x - R.m) - R.sd) > .06), { size:L === "spicy" ? "more" : "few" });
  const R = SD.derive(q), u = sdU(q), m = VD(R.m, 1), s = VD(R.sd, 1), lo = VD(R.m - R.sd, 1), hi = VD(R.m + R.sd, 1);
  return ONE({ cat:"sd-inside", eng:"sd", mq:q, set:sdSet(2), stop:"sd", hideNums:[],
    q:`${sdT(q)}. The mean is ${m} and the standard deviation is ${s}${UNS(u)}. How many of the values are within one standard deviation of the mean${L === "spicy" ? "" : ` (from ${lo} to ${hi})`}?`,
    pic:L === "spicy" ? `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>` : dotPic(q.data, u), int:true, ans:R.inside, post:" values",
    slips:[{ x:q.data.length - R.inside, msg:"That's how many are outside. Count the values between mean − σ and mean + σ." }],
    why:() => `Within one standard deviation means from ${m} − ${s} = ${lo} to ${m} + ${s} = ${hi}. The values in that band: ${sortN(q.data).filter(x => Math.abs(x - R.m) <= R.sd).map(V).join(", ")}, so <b>${R.inside}</b> of the ${q.data.length}.` });
}
function sdBack(L, kind){
  const c = pick(SD.CTX.filter(x => !x.sm && x.hi - x.lo >= 8)), n = rnd(5, 8);
  for(let t = 0; t < 200; t++){
    const m = rnd(c.lo + 2, c.hi - 2), data = Array.from({ length:n - 1 }, () => rnd(c.lo, c.hi)), x = m * n - sum(data);
    if(x < c.lo || x > c.hi || data.includes(x) || Math.abs(x - m) < 3) continue;
    const u = c.u;
    if(kind === "add"){
      const m2 = m + pick([-1, 1]), all = data.concat([x]), y = m2 * (n + 1) - sum(all);
      if(y < (c.floor != null ? c.floor : -999) || y > (c.cap != null ? c.cap : 999) || y === m) continue;
      return ONE({ cat:"sd-back", q:`${n} values have a mean of ${m}${UNS(u)}: ${listOf(all)}. One more value is added and the mean becomes ${m2}. What value was added?`,
        pre:"The new value = ", ans:y, unit:u, slips:[{ x:m2, msg:"The new value isn't the new mean. Work out the new total first: the new mean × the new number of values." }],
        why:() => `The total was ${m} × ${n} = ${m * n}. With ${n + 1} values and a mean of ${m2}, the total must be ${m2} × ${n + 1} = ${m2 * (n + 1)}. So the new value is ${m2 * (n + 1)} − ${m * n} = <b>${y}</b>.` });
    }
    return ONE({ cat:"sd-back", q:`The mean of ${n} values is ${m}${UNS(u)}. ${cap(wordN(n - 1))} of them are ${listOf(data)}. What is the other value?`,
      pre:"The other value = ", ans:x, unit:u, slips:[{ x:m, msg:"The missing value doesn't have to be the mean. Use the total: mean × number of values." }, { x:Math.round(sum(data) / (n - 1)), msg:"That's about the mean of the others. Use the total of all of them: mean × number of values." }],
      why:() => `The ${n} values add to ${m} × ${n} = ${m * n}. The ${n - 1} given add to ${sum(data)}. So the other value is ${m * n} − ${sum(data)} = <b>${x}</b>.` });
  }
  return sdBack(L, "one");
}
function sdMost(){
  for(let t = 0; t < 400; t++){
    const m = rnd(5, 9), n = 7, sets = [];
    for(let k = 0; k < 3; k++){ const d = Array.from({ length:n }, () => rnd(-4, 4)); const D = sum(d); d[n - 1] -= D; if(Math.abs(d[n - 1]) > 5) break; sets.push(d.map(x => m + x)); }
    if(sets.length < 3 || sets.some(s => Math.min(...s) < 0)) continue;
    const sds = sets.map(sdPop), rg = sets.map(s => Math.max(...s) - Math.min(...s));
    const iS = sds.indexOf(Math.max(...sds)), iR = rg.indexOf(Math.max(...rg));
    const srt = sds.slice().sort((a, b) => b - a);
    if(iS === iR || srt[0] / srt[1] < 1.12 || new Set(rg).size < 3) continue;
    const lab = ["P", "Q", "R"];
    return MC({ cat:"sd-most", q:`All three datasets have a mean of ${m}. Which has the largest standard deviation?`,
      pic:`<div class="setsBox">${sets.map((s, k) => `<div><b>${lab[k]}</b> ${listOf(sortN(s))}</div>`).join("")}</div>`,
      opts:[lab[iS], lab[iR], lab[3 - iS - iR]].map(l => `Dataset ${l}`), right:0, row:true,
      why:() => `σ: P ≈ ${VD(sds[0], 2)}, Q ≈ ${VD(sds[1], 2)}, R ≈ ${VD(sds[2], 2)}, so <b>dataset ${lab[iS]}</b>. Dataset ${lab[iR]} has the largest range, but the range uses only the two ends; σ uses every value's distance from the mean.` });
  }
  return sdChange("spicy", "far");
}
function sdMis(L){
  const q = gen(SD, 4, "exact", (q, R) => q.data.length <= 6 && R.sd >= 1);
  const R = SD.derive(q), a = q.data, n = a.length, nm = pick(NAMES), kind = pick(L === "medium" ? ["n1", "root", "sq"] : ["n1", "root", "sq", "med"]);
  const devs = R.dev.map(d => (d > 0 ? "+" : "") + V(d)).join(", "), sqs = R.sq.map(V).join(" + ");
  let lines, right, opts;
  const O = { n1:"Divided by n − 1 instead of n", root:"Forgot to take the square root", sq:"Didn't square the deviations", med:"Used the median instead of the mean" };
  if(kind === "n1") lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Deviations: ${devs}`, `Squares: ${sqs} = ${V(R.sqTot)}`, `<span class="bad">${V(R.sqTot)} ÷ ${n - 1} = ${VD(R.sqTot / (n - 1), 2)}</span>`, `σ = ${ROOT(VD(R.sqTot / (n - 1), 2))} ≈ ${VD(Math.sqrt(R.sqTot / (n - 1)), 2)}`];
  else if(kind === "root") lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Deviations: ${devs}`, `Squares: ${sqs} = ${V(R.sqTot)}`, `${V(R.sqTot)} ÷ ${n} = ${V(R.avg)}`, `<span class="bad">σ = ${V(R.avg)}</span>`];
  else if(kind === "sq"){ const ab = R.dev.map(d => Math.abs(d)); lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Distances: ${ab.map(V).join(" + ")} = ${V(sum(ab))}`, `<span class="bad">σ = ${V(sum(ab))} ÷ ${n} = ${VD(sum(ab) / n, 2)}</span>`]; }
  else { const md = R.md, d = a.map(x => x - md), s2 = sum(d.map(x => x * x)); lines = [`<span class="bad">Median = ${V(md)}</span>`, `Distances from ${V(md)}: ${d.map(x => (x > 0 ? "+" : "") + V(x)).join(", ")}`, `Squares add to ${V(s2)}; ${V(s2)} ÷ ${n} = ${VD(s2 / n, 2)}`, `σ = ${ROOT(VD(s2 / n, 2))} ≈ ${VD(Math.sqrt(s2 / n), 2)}`]; }
  if(kind === "med" && Math.abs(R.md - R.m) < 1e-9) return sdMis(L);
  opts = [O[kind]].concat(Object.keys(O).filter(k => k !== kind).slice(0, 3).map(k => O[k]));
  return MC({ cat:"sd-mis", q:`${nm} worked out the standard deviation of ${listOf(a)}. What went wrong?`, pic:WORK(nm, lines), opts, two:true,
    why:() => `${O[kind]}. Done right: the squares add to ${V(R.sqTot)}, ÷ ${n} = ${V(R.avg)}, and σ = ${ROOT(V(R.avg))} = <b>${V(R.sd)}</b>.` });
}
