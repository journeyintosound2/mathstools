
/* =====================================================================
   QUESTIONS — every question is made by a teaching tool's own makeQ and
   worked by its own derive, so the answer and the model always agree.
   An item: { cat, eng, mq (the tool's question, or null), stop (the step
   the model stops at before checking), set (the tool settings for the
   model), q (the question), lines (the answer line, with @F0@ boxes),
   steps:[ the one answer step: fields or a choice ] }.
   ===================================================================== */
const SN = ENG.sn, RS = ENG.rsf, ER = ENG.err;
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const UNS = u => u ? ` <span class="unitI">${u}</span>` : "";
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
/* a "1 × 10⁻⁷" typed in plain words is set as maths, like every other number on the card */
const SUPV = { "⁻":"-", "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9" };
function mathText(h){
  if(typeof h !== "string") return h;
  return h.split(/(<[^>]+>)/).map(t => t.startsWith("<") ? t
    : t.replace(/(\d+(?:\.\d+)?) ?× ?10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, f, s) => SCIH(f, +[...s].map(c => SUPV[c]).join("")))).join("");
}
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.eng || null, mq:o.mq || null, stop:o.stop, set:o.set || null, mask:o.mask || null, q:mathText(o.q), lines, steps:[step] }; }
/* one box: a number ("num"), scientific notation ("sci"), a whole number ("int") or a percentage ("pct") */
function ONE(o){
  const f = { t:o.kind || "num", base:0, ans:o.ans, form:o.form || null, slips:o.slips || [], sf:o.sf || null, dec:!!o.dec, pct:o.pct || null, noSci:!!o.noSci };
  return itemOf(o, [`${o.pre || ""}@F0@${UNIT(o.unit)}${o.post || ""}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes: the limits */
function TWO(o){
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, form:o.form || null, slips:(o.slips || [])[i] || [] }));
  return itemOf(o, [`<span class="ansW">Between</span> @F0@${UNIT(o.unit)} <span class="ansW">and</span> @F1@${UNIT(o.unit)}`], stepOf(o.cat, "fields", { fields:fs, why:o.why }));
}
/* a choice: the right one and its distractors, shuffled */
function MC(o){
  const opts = shuffle(o.opts.map((h, i) => ({ h, ok:i === 0 })));
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  it.mcMath = !!o.math; it.mcRow = !!o.row; it.mcTwo = !!o.two;
  return it;
}
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
/* make a tool question that passes the tool's own check and the test */
function gen(E, tab, kind, test, pre){
  for(let t = 0; t < 150; t++){
    if(pre) pre();
    const q = E.makeQ(tab, kind);
    if(!q || !E.okQ(q).ok) continue;
    const R = E.derive(q);
    if(test && !test(q, R)) continue;
    return q;
  }
  return null;
}

/* =====================================================================
   SCIENTIFIC NOTATION (the Size Line)
   ===================================================================== */
const snSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", meas:q.m || "len", est:false, head:"pow", line:true, calc:false, mis:false });
const snU = q => SN.MEAS[q.m || "len"].u;
const zerosOf = x => x.e > 0 ? x.e : lead(x) < 0 ? -lead(x) - 1 : 0;      /* the zeros a student might count */
function snPre(L){
  const meas = pick(L === "sweet" ? ["len", "mass"] : ["len", "mass", "time"]);
  const q = gen(SN, 1, "prefix", (q, R) => { const k = Math.abs(R.k); return L === "sweet" ? k === 3 : L === "mild" ? k >= 2 && k <= 6 : k >= 3; }, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = snU(q), fu = q.from + u, tu = q.to + u, k = R.k;
  return ONE({ cat:"sn-pre", eng:"sn", mq:q, stop:L === "sweet" ? "steps" : "line", set:snSet(q),
    q:`Change the unit: ${NUMH(q.v)}${UNS(fu)} = ?${UNS(tu)}`, ans:R.res, unit:tu,
    slips:[{ x:pow10(q.v, -k), msg:k > 0 ? "A smaller unit fits in more times, so the number gets bigger, not smaller." : "A bigger unit fits in fewer times, so the number gets smaller, not bigger." },
      { x:pow10(q.v, k > 0 ? k - 1 : k + 1), msg:"Count the steps again: one step on the size line is × 10." }],
    why:() => `From ${fu} to ${tu} is ${wordN(Math.abs(k))} step${Math.abs(k) === 1 ? "" : "s"} of × 10 ${k > 0 ? "down to a smaller unit: × " : "up to a bigger unit: ÷ "}${P10H(Math.abs(k))}. So ${NUMH(q.v)} ${fu} = <b>${NUMH(R.res)} ${tu}</b>.` });
}
function snWrite(L, kind){
  const meas = pick(["len", "mass"]);
  const q = gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)); return L === "sweet" ? n >= 2 && n <= 6 && sigs(R.x) <= 2 : L === "mild" ? n <= 8 : true; }, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), o = sciOfD(R.x), z = zerosOf(R.x), u = kind === "prefix" ? snU(q) : "";
  const slips = [];
  if(z !== Math.abs(o.p)) slips.push({ x:pow10(o.f, o.p > 0 ? z : -z), msg:`Counting the zeros gives ${wordN(z)}, but the power is the number of places the first digit travels: ${wordN(Math.abs(o.p))}.` });
  slips.push({ x:pow10(o.f, -o.p), msg:o.p > 0 ? "A number bigger than 10 has a positive power." : "A number between 0 and 1 has a negative power." });
  return ONE({ cat:"sn-write", eng:"sn", mq:q, stop:kind === "prefix" ? (L === "sweet" ? "place" : "pre") : (L === "sweet" ? "target" : "place"), set:snSet(q),
    q:kind === "prefix" ? `Write ${NUMH(q.v)}${UNS(q.p + u)} in ${SN.MEAS[q.m].unit}s, in scientific notation.` : `Write ${NUMH(R.x)} in scientific notation.`,
    kind:"sci", ans:R.x, unit:u, slips,
    why:() => kind === "prefix" ? `${cap(SN.PRE[q.p].name)} means × ${P10H(SN.PRE[q.p].e)}, so ${NUMH(q.v)} ${q.p}${u} = ${NUMH(R.x)} ${u} = <b>${SCIX(R.x)} ${u}</b>.`
      : `The ${o.f.d[0]} travels ${wordN(Math.abs(o.p))} place${Math.abs(o.p) === 1 ? "" : "s"} to make ${NUMH(o.f)}, a number from 1 up to 10: ${NUMH(R.x)} = <b>${SCIX(R.x)}</b>.` });
}
function snBack(L, neg){
  const q = gen(SN, 2, "back", q => neg == null || (lead(q.x) < 0) === neg);
  const R = SN.derive(q), o = sciOfD(R.x);
  return ONE({ cat:"sn-dec", eng:"sn", mq:q, stop:"place", set:snSet(q), q:`Write ${SCIX(q.x)} as a decimal.`, ans:R.x, dec:true,
    slips:[{ x:pow10(o.f, -o.p), msg:o.p > 0 ? "A positive power makes it bigger: the digits travel to the left." : "A negative power makes it smaller: the digits travel to the right." }],
    why:() => `× ${P10H(o.p)} moves the digits ${wordN(Math.abs(o.p))} place${Math.abs(o.p) === 1 ? "" : "s"} ${o.p > 0 ? "to the left (bigger)" : "to the right (smaller)"}, with zeros holding the empty places: <b>${NUMH(R.x)}</b>.` });
}
function snCalc(L){
  const q = gen(SN, 2, "calc");
  const R = SN.derive(q), o = sciOfD(R.x);
  return ONE({ cat:"sn-calc", eng:"sn", mq:q, stop:L === "sweet" ? "place" : "read", set:snSet(q), q:`A calculator shows ${CALCH(calcOf(R.x))}. Write the number as a decimal.`, ans:R.x, dec:true,
    slips:[{ x:pow10(o.f, -o.p), msg:"Check the sign of the power after the E." }],
    why:() => `The E means "× 10 to the power": ${SCIX(R.x)} = <b>${NUMH(R.x)}</b>.` });
}
function snOrder(L, kind){
  const meas = pick(["len", "mass", "time"]);
  const q = gen(SN, 3, kind, null, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = kind === "ctx" ? snU(q) : "";
  const show = i => (q.show[i] === "dec" ? NUMH(q.xs[i]) : SCIX(q.xs[i])) + (u ? UNS(u) : "");
  const lab = i => kind === "ctx" ? `<span class="olab">${SN.objOf(q.m, q.ids[i]).lab}</span> ` : "";
  const list = `<div class="chips">${q.xs.map((x, i) => `<span class="chip">${lab(i)}${show(i)}</span>`).join("")}</div>`;
  const base = { cat:"sn-order", eng:"sn", mq:q, stop:["conv", "power", "front"], set:snSet(q) };
  if(L === "sweet" || L === "mild"){
    const big = Math.random() < .5, ans = big ? R.ord[3] : R.ord[0];
    return MC(Object.assign(base, { q:`Which is the ${big ? "largest" : "smallest"}?${list}`, math:true, row:true,
      opts:[ans].concat(q.xs.map((x, i) => i).filter(i => i !== ans)).map(i => lab(i) + show(i)),
      why:() => `Power first (the step on the size line), then the front number: smallest to largest, ${R.ord.map(i => show(i)).join(" &lt; ")}.` }));
  }
  const fr = i => toF(pow10(q.xs[i], -lead(q.xs[i])));
  const byFront = q.xs.map((x, i) => i).sort((a, b) => fr(a) - fr(b));
  const byAbs = q.xs.map((x, i) => i).sort((a, b) => Math.abs(lead(q.xs[a])) - Math.abs(lead(q.xs[b])) || fr(a) - fr(b));
  const cands = [R.ord, byAbs, byFront, R.ord.slice().reverse(), shuffle(R.ord), shuffle(R.ord), shuffle(R.ord)];
  const seen = new Set(), opts = [];
  cands.forEach(o => { const k = o.join(","); if(!seen.has(k) && opts.length < 4){ seen.add(k); opts.push(o); } });
  /* each number gets a letter, and the choices are orders of the letters: four long lists of numbers are too much to read */
  const LT = "PQRS", tagL = i => `<span class="olab k">${LT[i]}</span>`;
  const listL = `<div class="chips g2">${q.xs.map((x, i) => `<span class="chip">${tagL(i)}${lab(i)}${show(i)}</span>`).join("")}</div>`;
  return MC(Object.assign(base, { q:`Which order is smallest first?${listL}`, math:true, two:true,
    opts:opts.map(o => o.map(i => `<span class="ltr">${LT[i]}</span>`).join(` <span class="lt">&lt;</span> `)),
    why:() => `The power decides first (with negative powers, 10⁻² is bigger than 10⁻⁵); where two share a power, the front number decides: ${R.ord.map(i => `${LT[i]} (${show(i)})`).join(" &lt; ")}.` }));
}
function snMul(L, kind){
  const q = gen(SN, 4, kind);
  const R = SN.derive(q), slips = [];
  if(q.op === "×" && R.pa * R.pb !== R.pr) slips.push({ x:pow10(R.fr, R.pa * R.pb), msg:`The powers add when you multiply, they don't multiply: ${P10H(R.pa)} × ${P10H(R.pb)} = ${P10H(R.pr)}.` });
  if(q.op === "÷" && R.pa + R.pb !== R.pr) slips.push({ x:pow10(R.fr, R.pa + R.pb), msg:`Dividing subtracts the powers: ${P10H(R.pa)} ÷ ${P10H(R.pb)} = ${P10H(R.pr)}.` });
  return ONE({ cat:"sn-calcn", eng:"sn", mq:q, stop:L === "sweet" ? "powers" : L === "mild" ? "group" : "start", set:snSet(q),
    q:`Work it out, and give the answer in scientific notation: ${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)}`, kind:"sci", ans:R.ans, slips,
    why:() => `Front numbers: ${NUMH(R.fa)} ${q.op} ${NUMH(R.fb)} = ${NUMH(R.fr)}. Powers: ${P10H(R.pa)} ${q.op} ${P10H(R.pb)} = ${P10H(R.pr)}.${R.tidy ? ` Tidy it up so the front number is from 1 up to 10:` : ""} <b>${SCIX(R.ans)}</b>.` });
}
function snCtx(L){
  const q = gen(SN, 4, "ctx");
  const R = SN.derive(q), c = SN.CALC4[q.ctx];
  return ONE({ cat:"sn-ctx", eng:"sn", mq:q, stop:"powers", set:snSet(q), q:c.t + (R.sig ? " Give the answer in scientific notation, to 3 significant figures." : " Give the answer in scientific notation."),
    kind:"sci", ans:R.ans, sf:R.sig, unit:c.u,
    why:() => `${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)} ${R.sig ? "≈" : "="} <b>${SCIX(R.ans)}${c.u ? " " + c.u : ""}</b> ${c.say}.` });
}
function snEst(L){
  const q = gen(SN, 4, "est");
  const R = SN.derive(q);
  return ONE({ cat:"sn-est", eng:null, q:`Estimate ${M(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`)} by rounding each front number to 1 significant figure. Give the estimate in scientific notation.`,
    kind:"sci", ans:R.est,
    slips:[{ x:R.ans, msg:"That is the exact answer: round each front number to 1 significant figure first, then work it out." }],
    why:() => `${NUMH(R.fa)} ≈ ${NUMH(R.ea)} and ${NUMH(R.fb)} ≈ ${NUMH(R.eb)}: ${NUMH(R.ea)} ${q.op} ${NUMH(R.eb)} = ${NUMH(R.efr)}, and the powers give ${P10H(R.pr)}. Estimate: <b>${SCIX(R.est)}</b> (the calculator gives ${SCIX(R.ans)}).` });
}
function snCmp(L){
  const meas = pick(["len", "mass", "time"]);
  const q = gen(SN, 1, "compare", (q, R) => toF(R.r2) >= 20, () => { SN.S.set.meas = meas; });
  const R = SN.derive(q), u = snU(q);
  const r2 = R.r2, opts = distinct([r2, pow10(r2, 1), pow10(r2, -1), pow10(r2, 2), pow10(r2, -2)].filter(x => toF(x) >= 1).map(x => `About ${NUMH(x)} times`)).slice(0, 4);
  return MC({ cat:"sn-cmp", eng:"sn", mq:q, stop:"steps", set:snSet(q), math:true,
    q:`${cap(R.A.name)} is about ${SCIX(R.xa)}${UNS(u)}. ${cap(R.B.name)} is about ${SCIX(R.xb)}${UNS(u)}. About how many times ${SN.ADJ[q.m]} is ${R.A.name}?`,
    opts, why:() => `${NUMH(frontOf(R.xa))} ÷ ${NUMH(frontOf(R.xb))} and ${wordN(Math.abs(R.k))} step${Math.abs(R.k) === 1 ? "" : "s"} of × 10: ${SCIX(R.xa)} ÷ ${SCIX(R.xb)} ≈ <b>${NUMH(r2)}</b>.` });
}
const frontOf = x => pow10(x, -lead(x));
const PREQ = [["k", "len", 3], ["m", "len", -3], ["µ", "len", -6], ["n", "len", -9], ["M", "mass", 6], ["G", "time", 9], ["c", "len", -2], ["m", "time", -3], ["µ", "time", -6], ["k", "mass", 3]];
function snPreMean(L){
  const pool = L === "sweet" ? PREQ.filter(p => ["k", "m", "c"].includes(p[0])) : PREQ.filter(p => !["c"].includes(p[0]) && Math.abs(p[2]) >= 3);
  const [p, m, e] = pick(pool), u = SN.MEAS[m].u, name = SN.PRE[p].name;
  const opts = distinct([e, -e, e + 3, e - 3, e > 0 ? e + 6 : e - 6].filter(x => x !== 0).map(x => `1 ${p}${u} = ${P10H(x)} ${u}`)).slice(0, 4);
  return MC({ cat:"sn-pmean", q:`What does the prefix ${name} (${p}) mean? Choose the right one.`, math:true, opts,
    why:() => `${cap(name)} means ${SN.PRE[p].w}: <b>1 ${p}${u} = ${P10H(e)} ${u}</b>.` });
}
function snMis(L){
  const kind = pick(L === "sweet" || L === "mild" ? ["zeros", "sign", "mult"] : ["zeros", "sign", "mult", "order"]);
  if(kind === "zeros"){
    const f = mkD(1, String(rnd(11, 98)).replace(/0$/, "5"), -1), p = rnd(5, 8), x = pow10(f, p), z = zerosOf(x);
    return MC({ cat:"sn-mis", q:`Jo wrote ${NUMH(x)} = ${SCIH(f, z)}. What went wrong?`, math:true,
      opts:[`Jo counted the zeros. The ${f.d[0]} travels ${wordN(p)} places, so it is ${SCIH(f, p)}.`, `The front number should be ${NUMH(pow10(f, 1))}.`, `The power should be negative.`, `Nothing: it is right.`],
      why:() => `The power is how far the first digit travels, not how many zeros there are: ${NUMH(x)} = <b>${SCIH(f, p)}</b>.` });
  }
  if(kind === "sign"){
    const f = mkD(1, String(rnd(11, 98)).replace(/0$/, "5"), -1), p = -rnd(3, 6), x = pow10(f, p);
    return MC({ cat:"sn-mis", q:`Ava wrote ${NUMH(x)} = ${SCIH(f, -p)}. What went wrong?`, math:true,
      opts:[`A number between 0 and 1 has a negative power: it is ${SCIH(f, p)}.`, `The front number should be ${NUMH(pow10(f, 1))}.`, `The power should be ${-p + 1}.`, `Nothing: it is right.`],
      why:() => `${SCIH(f, -p)} is a big number. ${NUMH(x)} is less than 1, so the power is negative: <b>${SCIH(f, p)}</b>.` });
  }
  if(kind === "mult"){
    const a = rnd(2, 4), b = rnd(2, 2), pa = rnd(2, 5), pb = rnd(3, 6);
    return MC({ cat:"sn-mis", q:`Ben worked out ${M(`(${a} × 10${SUP(pa)}) × (${b} × 10${SUP(pb)}) = ${a * b} × 10${SUP(pa * pb)}`)}. What went wrong?`, math:true,
      opts:[`The powers add, they don't multiply: it is ${SCIH(String(a * b), pa + pb)}.`, `The front numbers should add: ${SCIH(String(a + b), pa * pb)}.`, `The powers should be subtracted: ${SCIH(String(a * b), Math.abs(pa - pb))}.`, `Nothing: it is right.`],
      why:() => `${P10H(pa)} × ${P10H(pb)} is ${wordN(pa)} steps then ${wordN(pb)} more: ${P10H(pa + pb)}. So the answer is <b>${SCIH(String(a * b), pa + pb)}</b>.` });
  }
  const fa = mkD(1, String(rnd(51, 98)).replace(/0$/, "5"), -1), fb = mkD(1, String(rnd(11, 49)).replace(/0$/, "5"), -1), pa = -rnd(3, 5), pb = pa + 1;
  return MC({ cat:"sn-mis", q:`Mia says ${SCIH(fa, pa)} is bigger than ${SCIH(fb, pb)} because ${dS(fa)} is bigger than ${dS(fb)}. Is she right?`, math:true,
    opts:[`No: the power decides first. ${P10H(pb)} is bigger than ${P10H(pa)}, so ${SCIH(fb, pb)} is bigger.`, `Yes: the bigger front number wins.`, `Yes: ${-pa} is bigger than ${-pb}.`, `They are equal.`],
    why:() => `As decimals: ${NUMH(pow10(fa, pa))} and ${NUMH(pow10(fb, pb))}. <b>${SCIH(fb, pb)} is bigger</b>: the power is the step on the size line.` });
}
