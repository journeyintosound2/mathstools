
/* =====================================================================
   THE QUESTIONS
   Model questions are made by the tool's own makeQ (so the board can
   always draw them) with a filter for the level; the rest are built here.
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const atLeast = (lv, k) => LVI[lv] >= LVI[k];
/* a fresh pick: tries a maker until the key is new */
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 50; t++){ const x = make(); if(x != null) return x; }
  return null;
}
/* the tool's own question maker, kept to the ones a level wants */
function toolQ(tab, kind, ok){ return fresh(() => { const q = makeQ(genSet(), tab, kind); if(q.kind !== kind) return null; const R = derive(q); return ok && !ok(q, R) ? null : q; }, q => "t" + tab + qText(q)); }

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  /* a named slip or a listed wrong answer can never be the answer itself */
  (o.fields || []).forEach(f => {
    if(f.slips) f.slips = f.slips.filter(x => x.v && !vEq(x.v, f.ans));
    if(f.wrongs) f.wrongs = f.wrongs.filter(x => +x.v !== +f.ans);
  });
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "sxf" ? 2 : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
/* the model for a question, and where it stops before the answer is checked */
function withModel(it, mq, stop){
  if(!mq || !okQ(mq).ok) return it;
  return Object.assign(it, { mq, stop:stop || "last" });
}
const stopAt = (lv, sweet, rest) => lv === "sweet" ? sweet : rest;
/* multiple choice: the right answer and three distinct wrong ones, shuffled */
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => shuffle(opts.map(([h, ok]) => ({ h, ok:!!ok })));
/* maths in the card */
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const QX = h => `<span class="qx">${h}</span>`;
const SH = (c, r) => surdH(c, r, true);
const sqrtOf = n => Math.round(Math.sqrt(n));
const F0 = { t:"sx", form:"simp" };
const sx = (ans, o) => Object.assign({ t:"sx", form:"simp", ans, slips:[] }, o || {});
const sxf = (ans, o) => Object.assign({ t:"sxf", form:"simp", ans, slips:[] }, o || {});
const slip = (v, msg) => ({ v, msg });
const ansLine = (qh, unit) => `${QX(qh)}${EQ}@F0@${unit ? `<span class="unitW">${unit}</span>` : ""}`;
const between = (lead) => `${QX(lead)}<span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`;

/* ================= ROOTS AND SIMPLIFY (tabs 1 and 2) ================= */
/* √n of a square number */
function gRSq(lv){
  const k = fresh(() => lv === "sweet" ? rnd(2, 10) : lv === "mild" ? rnd(5, 12) : lv === "medium" ? rnd(11, 20) : rnd(13, 25), x => "sq" + x), n = k * k;
  const it = item({ cat:"su-root", q:`What is ${M(RAD(n))}?`, lines:[ansLine(RAD(n))],
    fields:[{ t:"num", ans:k, int:true, wrongs:[n % 2 ? null : { v:n / 2, msg:`Square rooting isn't halving: ${M(`${n / 2}² = ${(n / 2) ** 2}`)}, not ${n}.` }, { v:-k, msg:`${M(RAD(n))} means the positive root: a side is never negative.` }].filter(Boolean) }],
    why:why(`${M(`${k} × ${k} = ${n}`)}, so the square of area ${n} has side ${k}: ${M(`${RAD(n)} = ${k}`)}.`) });
  return k <= 12 ? withModel(it, { tab:1, kind:"sq", n }, "area") : it;
}
/* √n between two whole numbers */
function gRBetween(lv){
  const n = fresh(() => { const n = lv === "sweet" ? rnd(3, 50) : lv === "mild" ? rnd(40, 120) : rnd(110, 300); return isSquare(n) ? null : n; }, x => "bt" + x);
  const a0 = Math.floor(Math.sqrt(n)), a1 = a0 + 1;
  const it = item({ cat:"su-between", q:`${M(RAD(n))} is between which two whole numbers?`, lines:[between(RAD(n))], pairSwap:true,
    fields:[{ t:"num", ans:a0, int:true }, { t:"num", ans:a1, int:true }],
    why:why(`${M(`${a0}² = ${a0 * a0}`)} and ${M(`${a1}² = ${a1 * a1}`)}, and ${n} is between them, so ${M(`${a0} &lt; ${RAD(n)} &lt; ${a1}`)}.`) });
  return n <= 120 ? withModel(it, { tab:1, kind:"between", n }, "area") : it;
}
/* k√m between two whole numbers */
function gRKBetween(lv){
  const [k, m] = fresh(() => lv === "spicy" ? [rnd(3, 7), pick([2, 3, 5, 6, 7])] : [rnd(2, 4), pick([2, 3, 5, 6])], x => "kb" + x), n = k * k * m, a0 = Math.floor(Math.sqrt(n));
  return item({ cat:"su-between", q:`${M(SH(k, m))} is between which two whole numbers?`, lines:[between(SH(k, m))], pairSwap:true,
    fields:[{ t:"num", ans:a0, int:true }, { t:"num", ans:a0 + 1, int:true }],
    why:why(`${M(`${SH(k, m)} = ${RAD(`${k * k} × ${m}`)} = ${RAD(n)}`)}, and ${M(`${a0}² = ${a0 * a0}`)}, ${M(`${a0 + 1}² = ${(a0 + 1) ** 2}`)}: between ${a0} and ${a0 + 1}.`) });
}
/* how many whole numbers x have √x between two whole numbers */
function gRCountX(){
  const a = fresh(() => rnd(4, 9), x => "cx" + x), b = a + 1, c = b * b - a * a - 1;
  return item({ cat:"su-between", q:`${M(RAD(LV("x")))} is between ${a} and ${b}, and ${M(LV("x"))} is a whole number. How many different values could ${M(LV("x"))} be?`,
    lines:[`@F0@<span class="whenL">values</span>`], fields:[{ t:"num", ans:c, int:true, wrongs:[{ v:c + 2, msg:`${a * a} and ${b * b} don't count: ${M(`${RAD(a * a)} = ${a}`)} exactly, so ${M(RAD(LV("x")))} isn't <i>between</i>.` }, { v:c + 1, msg:`Count from ${a * a + 1} to ${b * b - 1}: neither ${a * a} nor ${b * b} counts.` }] }],
    why:why(`${M(`${a}² = ${a * a}`)} and ${M(`${b}² = ${b * b}`)}, so ${M(LV("x"))} is a whole number from ${a * a + 1} to ${b * b - 1}: that is ${c} values.`) });
}
/* which is a surd? */
function gRSurd(lv){
  const notQ = Math.random() < .4;
  const SQ = lv === "sweet" ? [4, 9, 16, 25, 36, 49, 64, 81, 100] : [49, 64, 81, 100, 121, 144, 169, 1];
  const NS0 = lv === "sweet" ? [2, 3, 5, 8, 10, 12, 15, 20] : [24, 32, 40, 50, 60, 72, 80, 90, 99];
  if(notQ){
    const r = pick(SQ), ws = shuffle(NS0).slice(0, 3);
    return item({ cat:"su-surd", q:`Which of these is <b>not</b> a surd?`, mc:mcOf(M(RAD(r)), ws.map(n => M(RAD(n)))), mcMath:true,
      why:why(`${M(`${RAD(r)} = ${sqrtOf(r)}`)}, a whole number (rational), because ${r} is a square number. The others aren't square numbers, so their roots are irrational: surds.`) });
  }
  const r = pick(NS0), ws = shuffle(SQ).slice(0, 3);
  return item({ cat:"su-surd", q:`Which of these is a surd?`, mc:mcOf(M(RAD(r)), ws.map(n => M(RAD(n)))), mcMath:true,
    why:why(`${r} isn't a square number, so ${M(RAD(r))} is irrational: a surd. The others are square numbers: ${ws.map(n => M(`${RAD(n)} = ${sqrtOf(n)}`)).join(", ")}.`) });
}
/* √0, √(−9) and the positive root */
function gREdge(lv){
  const k = rnd(2, 9), n = k * k, which = pick(["pos", "zero", "neg"]);
  if(which === "pos") return item({ cat:"su-surd", q:`What is ${M(RAD(n))}?`, mc:mcFixed([[String(k), true], [`−${k}`, false], [`${k} or −${k}`, false], [String(n / 2 === k ? n : n / 2), false]]), mcMath:true,
    why:why(`${M(`${k}² = ${n}`)} and ${M(`(−${k})² = ${n}`)}, but ${M(RAD(n))} means the positive root (a side is never negative): ${M(`${RAD(n)} = ${k}`)}.`) });
  if(which === "zero") return item({ cat:"su-surd", q:`What is ${M(RAD(0))}?`, mc:mcFixed([["0", true], ["1", false], ["It is undefined", false], ["It is a surd", false]]),
    why:why(`${M("0 × 0 = 0")}, so ${M(`${RAD(0)} = 0`)}: a square of area 0 is just a point.`) });
  return item({ cat:"su-surd", q:`What is ${M(RAD("−" + n))}?`, mc:mcFixed([["It is undefined: no number squared is negative", true], [`−${k}`, false], [String(k), false], [`${k} or −${k}`, false]]),
    why:why(`${M(`${k}² = ${n}`)} and ${M(`(−${k})² = ${n}`)}: squaring any number gives 0 or more, and no square has a negative area. So ${M(RAD("−" + n))} is undefined.`) });
}
/* square it back */
function gRUndo(lv){
  if(lv === "sweet"){
    const n = fresh(() => pick([2, 3, 5, 6, 7, 10, 11, 13]), x => "un" + x);
    const it = item({ cat:"su-square", q:`What is ${M(`(${RAD(n)})<span class="sp">2</span>`)}?`, lines:[ansLine(`(${RAD(n)})<span class="sp">2</span>`)],
      fields:[sx(vN(n), { slips:[slip(vN(n * n), `That would be ${M(`${n}²`)}. ${M(RAD(n))} squared gives back the area of its square, ${n}.`), slip(vT(2, n), `Squaring is multiplying by itself, not doubling: ${M(`${RAD(n)} × ${RAD(n)}`)}.`)] })],
      why:why(`${M(RAD(n))} is the side of the square of area ${n}, so ${M(`(${RAD(n)})² = ${RAD(n)} × ${RAD(n)} = ${n}`)}.`) });
    return withModel(it, { tab:1, kind:"undo", n }, "square");
  }
  if(lv !== "spicy"){
    const [k, m] = fresh(() => lv === "mild" ? [rnd(2, 4), pick([2, 3, 5])] : [rnd(2, 6), pick([2, 3, 5, 6, 7])], x => "uk" + x);
    const it = item({ cat:"su-square", q:`What is ${M(`(${SH(k, m)})<span class="sp">2</span>`)}?`, lines:[ansLine(`(${SH(k, m)})<span class="sp">2</span>`)],
      fields:[sx(vN(k * k * m), { slips:[slip(vN(k * m), `Square the ${k} too: ${M(`(${SH(k, m)})² = ${k}² × (${RAD(m)})²`)}.`), slip(vT(k * k, m), `${M(`(${RAD(m)})² = ${m}`)}: the root goes as well.`), slip(vN(2 * k * m), `Squaring is multiplying by itself, not doubling.`)] })],
      why:why(`${M(`(${SH(k, m)})² = ${k}² × (${RAD(m)})² = ${k * k} × ${m} = ${k * k * m}`)}: ${k * k} squares of area ${m}.`) });
    return withModel(it, k * k * m <= 200 ? { tab:2, kind:"entire", c:k, r:m } : null, "grid");
  }
  return gRSqSum();
}
function gRSqSum(){
  const a = pick([2, 3, 5, 6, 7, 10]), k = rnd(2, 4), m = pick([2, 3, 5].filter(x => x !== a)), minus = Math.random() < .4 && k * k * m > a;
  const tot = minus ? k * k * m - a : a + k * k * m;
  const qh = minus ? `(${SH(k, m)})<span class="sp">2</span><span class="op">−</span>(${RAD(a)})<span class="sp">2</span>` : `(${RAD(a)})<span class="sp">2</span><span class="op">+</span>(${SH(k, m)})<span class="sp">2</span>`;
  return item({ cat:"su-square", q:`Work out ${M(qh)}.`, lines:[ansLine(qh)],
    fields:[sx(vN(tot), { slips:[slip(vN(minus ? k * m - a : a + k * m), `Square the ${k} in ${M(SH(k, m))} too: ${M(`(${SH(k, m)})² = ${k * k} × ${m}`)}.`)] })],
    why:why(`${M(`(${RAD(a)})² = ${a}`)} and ${M(`(${SH(k, m)})² = ${k * k} × ${m} = ${k * k * m}`)}, so the answer is ${M(minus ? `${k * k * m} − ${a} = ${tot}` : `${a} + ${k * k * m} = ${tot}`)}.`) });
}
/* exact lengths */
function gRExact(lv){
  if(lv === "sweet" || lv === "mild"){
    const n = fresh(() => pick([2, 5, 10, 13, 17, 26, 29]), x => "ex" + x), [a, b] = ABS[n], sz = a + b, ca = a * b / 2, cs = ca === .5 ? "½" : String(ca);
    const it = item({ cat:"su-exact", q:`On dot paper, a tilted square is drawn inside a ${sz} by ${sz} square by cutting off the four corners. Each corner is half of a ${a} by ${b} rectangle. What is the exact side length of the tilted square?`,
      lines:[`<span class="whenL">side</span>${EQ}@F0@`], fields:[sx(vT(1, n), { form:"any", slips:[slip(vN(n), `${n} is the <b>area</b> of the tilted square. Its side is the square root of the area.`)] })],
      why:why(`The tilted square has area ${M(`${sz * sz} − 4 × ${cs} = ${n}`)}, so its side is ${M(RAD(n))}: the diagonal of a ${a} by ${b} rectangle, drawn exactly.`) });
    return withModel(it, { tab:1, kind:"exact", n }, lv === "sweet" ? "tilt" : "big");
  }
  const [a, b] = fresh(() => pick([[6, 3], [2, 2], [4, 4], [6, 2], [4, 2], [3, 3], [8, 4], [9, 3], [10, 5], [6, 6], [5, 5], [3, 6]]), x => "rd" + x), n = a * a + b * b, p = sqPart(n);
  return item({ cat:"su-exact", q:`A rectangle is ${a} cm by ${b} cm. What is the exact length of its diagonal, in simplest form?`,
    lines:[`<span class="whenL">diagonal</span>${EQ}@F0@<span class="unitW">cm</span>`],
    fields:[sx(vT(1, n), { slips:[slip(vN(a + b), `Add the squares of the sides, not the sides: ${M(`${a}² + ${b}²`)}.`), slip(vN(n), `${n} is the diagonal <b>squared</b>: take its square root.`)] })],
    why:why(`By Pythagoras the diagonal is ${M(`${RAD(`${a}² + ${b}²`)} = ${RAD(n)} = ${RAD(`${p.k * p.k} × ${p.m}`)} = ${SH(p.k, p.m)}`)}.`) });
}
function gRArea(){
  const [k, m] = fresh(() => [rnd(2, 7), pick([2, 3, 5, 6, 7])], x => "ar" + x), n = k * k * m;
  return item({ cat:"su-exact", q:`A square has an area of ${n} cm². What is the exact length of its side, in simplest form?`,
    lines:[`<span class="whenL">side</span>${EQ}@F0@<span class="unitW">cm</span>`],
    fields:[sx(vT(1, n), { slips:[slip(n % 4 ? null : vN(n / 4), `A square's side isn't a quarter of its area: that is the perimeter thinking. The side is ${M(RAD(n))}.`), slip(vT(k * k, m), `There are ${k * k} pieces of area ${m}, but only ${k} along a side.`)].filter(x => x.v) })],
    why:why(`The side is ${M(`${RAD(n)} = ${RAD(`${k * k} × ${m}`)} = ${SH(k, m)}`)} cm.`) });
}
/* simplify √n */
const SIMP_L = {
  sweet:() => [rnd(2, 3), pick([2, 3, 5])],
  mild:() => [rnd(2, 5), pick([2, 3, 5, 6, 7])],
  medium:() => [rnd(3, 8), pick([2, 3, 5, 6, 7])],
  spicy:() => [rnd(6, 12), pick([2, 3, 5, 6, 7, 10])]
};
function gRSimp(lv){
  const [k, m] = fresh(() => { const x = SIMP_L[lv](); const n = x[0] * x[0] * x[1]; if(lv === "sweet" && n > 50) return null; if(lv === "mild" && n > 175) return null; if(lv === "medium" && (n > 200 || n < 40)) return null; if(lv === "spicy" && (n < 200 || n > 700)) return null; return x; }, x => "sm" + x[0] * x[0] * x[1]);
  const n = k * k * m, ks = sqFactors(n).map(s => s * s);
  const it = item({ cat:"su-simp", q:`Simplify ${M(RAD(n))}.`, lines:[ansLine(RAD(n))],
    fields:[sx(vT(k, m), { slips:[slip(vT(k * k, m), `There are ${k * k} pieces of area ${m}, but only ${k} along a side: ${M(`${RAD(k * k)} = ${k}`)}.`), slip(vN(m * k), `${M(RAD(`${k * k} × ${m}`))}: the square number comes out as its root (${k}), and the ${m} stays under the root.`)] })],
    why:why(`${M(`${n} = ${k * k} × ${m}`)}${ks.length > 1 ? ` (${k * k} is the biggest square number that goes in)` : ""}, so ${M(`${RAD(n)} = ${RAD(k * k)} × ${RAD(m)} = ${SH(k, m)}`)}.`) });
  return n <= 200 && k <= 8 && m <= 7 ? withModel(it, { tab:2, kind:"simp", n }, "sqf") : it;
}
/* two cuts: finish someone else's start */
function gRSteps(lv){
  const n = fresh(() => pick([32, 48, 72, 80, 96, 108, 112, 128, 180, 192]), x => "st" + x), p = sqPart(n);
  const ds = []; for(let d = 2; d < p.k; d++) if(p.k % d === 0) ds.push(d);
  const s0 = pick(ds), a = n / (s0 * s0), nm = who();
  const it = item({ cat:"su-simp", q:`${nm} started: ${M(`${RAD(n)} = ${SH(s0, a)}`)}. Simplify ${M(RAD(n))} fully.`, lines:[ansLine(RAD(n))],
    fields:[sx(vT(p.k, p.m), { slips:[slip(vT(s0 * (p.k / s0) ** 2, p.m), `${M(`${RAD(a)} = ${p.k / s0}${RAD(p.m)}`)}, so multiply: ${M(`${s0} × ${p.k / s0} = ${p.k}`)}.`)] })],
    why:why(`${M(`${SH(s0, a)}`)} isn't finished: ${M(`${a} = ${(p.k / s0) ** 2} × ${p.m}`)}, so ${M(`${RAD(a)} = ${SH(p.k / s0, p.m)}`)} and ${M(`${RAD(n)} = ${s0} × ${SH(p.k / s0, p.m)} = ${SH(p.k, p.m)}`)}. (${p.k * p.k}, the biggest square, does it in one cut.)`) });
  return withModel(it, { tab:2, kind:"steps", n, s0 }, "cut1");
}
/* back to one root */
function gREntire(lv){
  const [c, r] = fresh(() => lv === "sweet" || lv === "mild" ? [rnd(2, 4), pick([2, 3, 5])] : lv === "medium" ? [rnd(2, 6), pick([2, 3, 5, 6, 7])] : [rnd(5, 9), pick([2, 3, 5, 6, 7])], x => "en" + x), n = c * c * r;
  const it = item({ cat:"su-entire", q:`Write ${M(SH(c, r))} as one square root (an entire surd).`, lines:[ansLine(SH(c, r))],
    fields:[sx(vT(1, n), { form:"entire", ansH:RAD(n), slips:[slip(vT(1, c * r), `The ${c} goes under the root as ${M(`${c}² = ${c * c}`)}: ${M(`${SH(c, r)} = ${RAD(`${c * c} × ${r}`)}`)}.`)] })],
    why:why(`${M(`${SH(c, r)} = ${RAD(c * c)} × ${RAD(r)} = ${RAD(`${c * c} × ${r}`)} = ${RAD(n)}`)}: ${c * c} squares of area ${r} make a square of area ${n}.`) });
  return n <= 200 && atLeast("medium", lv) ? withModel(it, { tab:2, kind:"entire", c, r }, "grid") : it;
}
/* which is already in simplest form? */
function gRNone(lv){
  const can = Math.random() < .45;
  const NO = [6, 10, 14, 15, 21, 22, 26, 30, 33, 35, 42], YES = [12, 18, 20, 24, 27, 28, 32, 40, 44, 45, 48, 50, 54, 63, 72, 75];
  if(can){
    const r = pick(YES), ws = shuffle(NO).slice(0, 3), p = sqPart(r);
    return item({ cat:"su-simp", q:`Which of these <b>can</b> be simplified?`, mc:mcOf(M(RAD(r)), ws.map(n => M(RAD(n)))), mcMath:true,
      why:why(`${M(`${r} = ${p.k * p.k} × ${p.m}`)} has a square factor, so ${M(`${RAD(r)} = ${SH(p.k, p.m)}`)}. ${listAnd(ws.map(String))} have no square factor (other than 1).`) });
  }
  const r = pick(NO), ws = shuffle(YES).slice(0, 3);
  return item({ cat:"su-simp", q:`Which of these is <b>already</b> in simplest form?`, mc:mcOf(M(RAD(r)), ws.map(n => M(RAD(n)))), mcMath:true,
    why:why(`${M(`${r} = ${primesOf(r).join(" × ")}`)}: no prime comes twice, so no square number goes in. The others simplify: ${ws.map(n => { const p = sqPart(n); return M(`${RAD(n)} = ${SH(p.k, p.m)}`); }).join(", ")}.`) });
}
/* which is bigger? */
function gRCompare(lv){
  if(lv === "spicy"){
    const m0 = pick([2, 3, 5]);
    const pool = shuffle([[2, 7], [3, 3], [4, 2], [2, 6], [3, 2], [2, 5], [5, 1], [3, 5], [4, 3], [2, 10], [6, 1]].filter(([k, m]) => true));
    let set = null;
    for(let t = 0; t < 200 && !set; t++){
      const a = shuffle(pool).slice(0, 3), vs = a.map(([k, m]) => k * k * m);
      if(new Set(vs).size === 3 && a.some(x => x[1] !== 1) && a.filter(x => x[1] > 1).length >= 2) set = a;
    }
    const items3 = set.map(([k, m]) => ({ h:m === 1 ? String(k) : SH(k, m), v:k * k * m }));
    const asc = items3.slice().sort((a, b) => a.v - b.v);
    const perm = p => p.map(x => M(x.h)).join(", ");
    const wrongs = [[asc[1], asc[0], asc[2]], [asc[0], asc[2], asc[1]], [asc[2], asc[1], asc[0]], [asc[1], asc[2], asc[0]]].map(perm);
    return item({ cat:"su-compare", q:`Which list is in order from <b>smallest</b> to largest?`, mc:mcOf(perm(asc), wrongs), mcMath:true,
      why:why(`Write each one as one root: ${items3.map(x => M(`${x.h} = ${RAD(x.v)}`)).join(", ")}. Then ${asc.map(x => x.v).join(" &lt; ")}.`) });
  }
  let p = null;
  for(let t = 0; t < 200 && !p; t++){
    const a = rnd(2, lv === "mild" ? 4 : 6), b = pick([2, 3, 5, 6, 7]), c = rnd(2, lv === "mild" ? 4 : 6), d = pick([2, 3, 5, 6, 7].filter(x => x !== b));
    const va = a * a * b, vc = c * c * d;
    const same = lv === "medium" && Math.random() < .2;
    if(same){ const k = rnd(2, 4), m = pick([2, 3, 5, 6]); p = { A:SH(k, m), B:RAD(k * k * m), va:k * k * m, vb:k * k * m }; break; }
    if(va !== vc && Math.abs(va - vc) <= Math.max(6, va * .25) && !USED.has("cp" + va + "/" + vc)){ USED.add("cp" + va + "/" + vc); p = { A:SH(a, b), B:SH(c, d), va, vb:vc }; }
  }
  const right = p.va === p.vb ? "They are equal" : p.va > p.vb ? M(p.A) : M(p.B);
  const opts = [M(p.A), M(p.B), "They are equal"].map(h => [h, h === right]);
  return item({ cat:"su-compare", q:`Which is bigger: ${M(p.A)} or ${M(p.B)}?`, mc:mcFixed(opts),
    why:why(`As one root: ${M(`${p.A} = ${RAD(p.va)}`)} and ${M(`${p.B} = ${RAD(p.vb)}`)}. ${p.va === p.vb ? "The same." : `${Math.max(p.va, p.vb)} &gt; ${Math.min(p.va, p.vb)}, so ${right} is bigger.`}`) });
}
/* spot the mistake (roots) */
function gRMis(lv){
  const nm = who(), kind = pick(lv === "mild" ? ["sum", "biggest", "half", "square"] : lv === "medium" ? ["sum", "biggest", "notsq", "neg", "square"] : ["sum", "notsq", "neg", "biggest", "add"]);
  if(kind === "sum"){
    const [a, b] = pick([[9, 16], [36, 64], [25, 144], [9, 40], [16, 9], [81, 144]]), s = a + b, r = sqrtOf(s);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(`${a} + ${b}`)} = ${RAD(a)} + ${RAD(b)} = ${sqrtOf(a) + sqrtOf(b)}`)}. What went wrong?`,
      mc:mcFixed([[`${M(`${RAD(`${a} + ${b}`)} = ${RAD(s)} = ${r}`)}: the square root of a sum isn't the sum of the square roots`, true], [`Nothing: ${M(`${sqrtOf(a)} + ${sqrtOf(b)} = ${sqrtOf(a) + sqrtOf(b)}`)}`, false],
        [`It should be ${M(`${RAD(a)} × ${RAD(b)} = ${sqrtOf(a) * sqrtOf(b)}`)}`, false], [`It should be ${M(`${a} + ${b} = ${s}`)}`, false]]),
      why:why(`Add first: ${M(`${a} + ${b} = ${s}`)}, and ${M(`${RAD(s)} = ${r}`)}. Lengths: a ${sqrtOf(a)} by ${sqrtOf(b)} right-angled triangle has a long side of ${r}, not ${sqrtOf(a) + sqrtOf(b)}.`) });
  }
  if(kind === "biggest" || kind === "half"){
    const k = rnd(2, 6), m = pick([2, 3, 5]), n = k * k * m;
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(n)} = ${SH(k * k, m)}`)}. What went wrong?`,
      mc:mcFixed([[`${M(`${RAD(n)} = ${RAD(k * k)} × ${RAD(m)} = ${SH(k, m)}`)}: the ${k * k} comes out as ${k}`, true], [`Nothing: ${M(`${n} = ${k * k} × ${m}`)}`, false],
        [`It should be ${M(SH(m, k * k))}`, false], [`It should be ${M(`${RAD(n / 2)} + ${RAD(n / 2)}`)}`, false]]),
      why:why(`${k * k} pieces of area ${m}, but only ${k} along a side: ${M(`${RAD(n)} = ${SH(k, m)}`)}.`) });
  }
  if(kind === "notsq"){
    const [a, b] = pick([[2, 6], [2, 10], [3, 6], [2, 14], [3, 10], [2, 15]]), n = a * b, p = sqPart(n);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(n)} = ${SH(a, b)}`)} because ${M(`${n} = ${a} × ${b}`)}. What went wrong?`,
      mc:mcFixed([[`Only a <b>square</b> number comes out of the root: ${M(`${n} = ${p.k * p.k} × ${p.m}`)}, so ${M(`${RAD(n)} = ${SH(p.k, p.m)}`)}`, true],
        [`Nothing: ${a} × ${b} = ${n}`, false], [`It should be ${M(SH(b, a))}`, false], [`${M(RAD(n))} can't be simplified`, false]]),
      why:why(`${M(`${SH(a, b)} = ${RAD(`${a * a} × ${b}`)} = ${RAD(a * a * b)}`)}, not ${M(RAD(n))}. The number in front is the root of a square factor: ${M(`${RAD(p.k * p.k)} = ${p.k}`)}.`) });
  }
  if(kind === "neg"){
    const k = rnd(2, 9), n = k * k;
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD("−" + n)} = −${k}`)}. What went wrong?`,
      mc:mcFixed([[`${M(`(−${k})² = ${n}`)}, not −${n}: no number squared is negative, so ${M(RAD("−" + n))} is undefined`, true], [`Nothing: ${M(`${k}² = ${n}`)}`, false],
        [`It should be ${k}`, false], [`It should be ${M(`−${RAD(n)} = ${k}`)}`, false]]),
      why:why(`Squaring any number gives 0 or more, and no square has a negative area. ${M(RAD("−" + n))} is undefined.`) });
  }
  if(kind === "add"){
    const m = pick([2, 3, 5]), a = rnd(2, 4), b = rnd(2, 4);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(a * a * m)} + ${RAD(b * b * m)} = ${RAD((a * a + b * b) * m)}`)}. What went wrong?`,
      mc:mcFixed([[`Lengths add, but the numbers under the roots don't: ${M(`${SH(a, m)} + ${SH(b, m)} = ${SH(a + b, m)}`)}`, true], [`Nothing: ${M(`${a * a * m} + ${b * b * m} = ${(a * a + b * b) * m}`)}`, false],
        [`It should be ${M(SH(a * b, m))}`, false], [`It should be ${M(RAD((a + b) * m))}`, false]]),
      why:why(`Simplify each: ${M(`${RAD(a * a * m)} = ${SH(a, m)}`)}, ${M(`${RAD(b * b * m)} = ${SH(b, m)}`)}. Then count the pieces of ${M(RAD(m))}: ${M(SH(a + b, m))}.`) });
  }
  const n = pick([3, 5, 6, 7, 10]);
  return item({ cat:"su-mistake", q:`${nm} says ${M(`(${RAD(n)})<span class="sp">2</span> = ${n * n}`)}. What went wrong?`,
    mc:mcFixed([[`${M(`(${RAD(n)})² = ${RAD(n)} × ${RAD(n)} = ${n}`)}: squaring undoes the square root`, true], [`Nothing: ${M(`${n}² = ${n * n}`)}`, false],
      [`It should be ${M(SH(2, n))}`, false], [`It should be ${M(RAD(n * n))}`, false]]),
    why:why(`${M(RAD(n))} is the side of the square of area ${n}, so its square is ${n}. ${n * n} would be ${M(`${n}²`)}.`) });
}
/* working backwards */
function gRBack(lv){
  if(lv !== "spicy"){
    const [k, m] = fresh(() => [rnd(2, 5), pick([2, 3, 5, 6, 7])], x => "bk" + x), n = k * k * m;
    return item({ cat:"su-back", q:`What number goes in the box? ${M(`${RAD("□")} = ${SH(k, m)}`)}`, lines:[`${QX(RAD("@F0@"))}${EQ}${QX(SH(k, m))}`],
      fields:[{ t:"num", ans:n, int:true, wrongs:[{ v:k * m, msg:`The ${k} goes under the root as ${M(`${k}² = ${k * k}`)}.` }] }],
      why:why(`${M(`${SH(k, m)} = ${RAD(`${k * k} × ${m}`)} = ${RAD(n)}`)}.`) });
  }
  const [k, m] = fresh(() => [rnd(3, 8), pick([2, 3, 5, 6, 7])], x => "bk" + x), n = k * k * m;
  return item({ cat:"su-back", q:`${M(`${LV("k")}${RAD(m)} = ${RAD(n)}`)}. What is ${M(LV("k"))}?`, lines:[`${QX(LV("k"))}${EQ}@F0@`],
    fields:[{ t:"num", ans:k, int:true, wrongs:[{ v:n / m, msg:`${n} ÷ ${m} = ${n / m} is ${M(`${LV("k")}²`)}: take its square root.` }] }],
    why:why(`${M(`${RAD(n)} = ${RAD(`${n / m} × ${m}`)} = ${RAD(n / m)} × ${RAD(m)} = ${SH(k, m)}`)}, so ${M(`${LV("k")} = ${k}`)}.`) });
}

/* ================= ADD AND SUBTRACT (tab 3) ================= */
const t3Ans = R => vRes(R.res);
function gALike(lv, opt){
  const q = toolQ(3, "like", (q, R) => {
    const n = q.terms.length, neg = q.terms.some(t => t.s < 0);
    if(lv === "sweet") return n === 2 && R.res.length === 1;
    if(opt && opt.three) return n === 3;
    return R.res.length === 1;
  });
  const R = derive(q), m = R.ts[0].m, tot = R.res.length ? R.res[0].c : 0;
  const slips = [slip(vN(tot), `Count the pieces, and keep what they are: ${tot} pieces of ${M(RAD(m))} is ${M(SH(tot, m))}.`)];
  if(!q.terms.some(t => t.s < 0)) slips.push(slip(vT(tot, m * q.terms.length), `Only the number of pieces changes: every piece is still ${M(RAD(m))} long.`));
  const it = item({ cat:"su-add", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t3Ans(R), { slips })],
    why:why(`Every piece is ${M(RAD(m))} long, so count the pieces: ${M(`${qH(q)} = ${ansH(q, R)}`)}, just like ${simpLikeXq(q, R)}.`) });
  return withModel(it, q, "rods");
}
const simpLikeXq = (q, R) => { const x = LV("x"); return M(R.ts.map((t, j) => (j ? (t.s < 0 ? " − " : " + ") : (t.s < 0 ? "−" : "")) + (t.k === 1 ? "" : t.k) + x).join("") + ` = ${R.res.length ? (R.res[0].c === 1 ? "" : R.res[0].c) + x : "0"}`); };
function gASimp(lv){
  const q = toolQ(3, "simp", (q, R) => {
    const n = q.terms.length, neg = q.terms.some(t => t.s < 0);
    if(lv === "sweet") return n === 2 && !neg && q.terms.every(t => t.c === 1) && R.res.length === 1;
    if(lv === "mild") return R.res.length === 1;
    return n === 3 || neg;
  });
  const R = derive(q), slips = [];
  if(q.terms.every(t => t.c === 1 && t.s > 0)) slips.push(slip(vT(1, q.terms.reduce((a, t) => a + t.r, 0)), `Lengths add, but the numbers under the roots don't: simplify each surd first.`));
  const it = item({ cat:"su-add", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t3Ans(R), { slips })],
    why:why(`Simplify each one: ${R.ts.filter(t => t.need).map(t => M(`${t.c > 1 ? t.c : ""}${RAD(t.r)} = ${SH(t.k, t.m)}`)).join(", ")}. Then ${M(`${simpH(R.ts)} = ${ansH(q, R)}`)}.`) });
  return withModel(it, q, stopAt(lv, "split", "rods"));
}
function gAPart(lv){
  const q = toolQ(3, "part", () => true), R = derive(q);
  const all = R.ts.reduce((a, t) => a + t.s * t.k, 0);
  const it = item({ cat:"su-add", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))],
    fields:[sx(t3Ans(R), { slips:R.res.length === 2 ? [slip(vT(R.res[0].c + R.res[1].c, R.res[0].m + R.res[1].m), `${M(RAD(R.res[0].m))} and ${M(RAD(R.res[1].m))} are different lengths: they stay apart, like ${M(LV("x"))} and ${M(LV("y"))}.`), slip(vT(all, R.res[0].m), `Only like surds collect: ${M(RAD(R.res[1].m))} stays on its own.`)] : [] })],
    why:why(`${R.need ? `Simplify first: ${R.ts.filter(t => t.need).map(t => M(`${t.c > 1 ? t.c : ""}${RAD(t.r)} = ${SH(t.k, t.m)}`)).join(", ")}. ` : ""}Like with like: ${M(`${simpH(R.ts)} = ${ansH(q, R)}`)}. The unlike surds stay apart.`) });
  return lv === "spicy" ? it : withModel(it, q, "rods");
}
function gAUnlike(lv){
  const q = toolQ(3, "unlike", () => true), a = q.terms[0].r, b = q.terms[1].r;
  const it = item({ cat:"su-add", q:`What is ${M(qH(q))}?`, mc:mcFixed([[`${M(qH(q))}: it can't be simplified`, true], [M(RAD(a + b)), false], [M(RAD(a * b)), false], [M(SH(2, a + b)), false]]),
    why:why(`${M(RAD(a))} and ${M(RAD(b))} are different lengths, so they can't be collected. And ${M(`${RAD(a)} + ${RAD(b)} ≠ ${RAD(a + b)}`)}: at right angles they make a triangle whose third side is ${M(RAD(a + b))}, shorter than the two sides together.`) });
  return withModel(it, q, "rods");
}
/* like surds with a whole number in the mix */
function gAWhole(lv){
  const m = pick([2, 3, 5]), k1 = rnd(2, 3), a = rnd(2, 9), b = rnd(1, a - 1), c2 = rnd(1, 3), sg = lv === "spicy" && Math.random() < .5 ? -1 : 1;
  const T = [{ s:1, c:a, r:1 }, { s:1, c:1, r:k1 * k1 * m }, { s:-1, c:b, r:1 }, { s:sg, c:c2, r:m }];
  const v = vSum(T.map(termV)), qh = T.map((t, i) => tH(t, !i)).join("");
  return item({ cat:"su-add", q:`Simplify ${M(qh)}.`, lines:[ansLine(qh)],
    fields:[sx(v, { slips:[slip(vT(a - b + k1 + sg * c2, m), `The whole numbers and the surds are unlike terms: ${M(`${a} − ${b} = ${a - b}`)} stays apart from the ${M(RAD(m))}s.`)] })],
    why:why(`${M(`${RAD(k1 * k1 * m)} = ${SH(k1, m)}`)}. Whole numbers: ${M(`${a} − ${b} = ${a - b}`)}. Surds: ${M(`${SH(k1, m)} ${sg < 0 ? "−" : "+"} ${SH(c2, m)} = ${SH(k1 + sg * c2, m)}`)}. So the answer is ${M(vH(v))}.`) });
}
/* perimeters */
function gAPerim(lv){
  const m = pick([2, 3, 5]);
  if(lv === "spicy"){
    const ks = fresh(() => { const a = shuffle([1, 2, 3, 4]).slice(0, 3).sort(); return a; }, x => "pt" + x + m), tot = ks.reduce((s, k) => s + k, 0);
    const sides = ks.map(k => RAD(k * k * m));
    return item({ cat:"su-add", q:`A triangle has sides of ${listAnd(sides.map(M))} cm. What is its perimeter, in simplest form?`,
      lines:[`<span class="whenL">perimeter</span>${EQ}@F0@<span class="unitW">cm</span>`],
      fields:[sx(vT(tot, m), { slips:[slip(vT(1, ks.reduce((s, k) => s + k * k * m, 0)), `Lengths add, but the numbers under the roots don't: simplify each side first.`)] })],
      why:why(`${ks.map(k => M(`${RAD(k * k * m)} = ${SH(k, m)}`)).join(", ")}, so the perimeter is ${M(`${SH(tot, m)}`)} cm.`) });
  }
  const [a, b] = fresh(() => { const a = rnd(1, 3), b = rnd(2, 4); return a === b ? null : [a, b]; }, x => "pr" + x + m);
  const w = a === 1 ? RAD(m) : RAD(a * a * m), h = RAD(b * b * m);
  return item({ cat:"su-add", q:`A rectangle is ${M(w)} cm by ${M(h)} cm. What is its perimeter, in simplest form?`,
    lines:[`<span class="whenL">perimeter</span>${EQ}@F0@<span class="unitW">cm</span>`],
    fields:[sx(vT(2 * (a + b), m), { slips:[slip(vT(a + b, m), `A rectangle has four sides: two of each.`), slip(vT(a * b, m * m), `That's the area. The perimeter adds the four sides.`)] })],
    why:why(`${a === 1 ? "" : M(`${w} = ${SH(a, m)}`) + " and "}${M(`${h} = ${SH(b, m)}`)}. Perimeter ${M(`= 2 × (${SH(a, m)} + ${SH(b, m)}) = 2 × ${SH(a + b, m)} = ${SH(2 * (a + b), m)}`)} cm.`) });
}
/* the missing surd */
function gAMiss(lv){
  const m = pick([2, 3, 5, 6]), k = rnd(2, lv === "spicy" ? 5 : 4), c = rnd(1, 3), minus = Math.random() < .45 && k > c;
  const tot = minus ? k - c : k + c, n = k * k * m;
  const lh = minus ? `${RAD("□")}<span class="op">−</span>${SH(c, m)}` : `${RAD("□")}<span class="op">+</span>${SH(c, m)}`;
  return item({ cat:"su-back", q:`What number goes in the box? ${M(`${lh} = ${SH(tot, m)}`)}`,
    lines:[`${QX(minus ? `${RAD("@F0@")}<span class="op">−</span>${SH(c, m)}` : `${RAD("@F0@")}<span class="op">+</span>${SH(c, m)}`)}${EQ}${QX(SH(tot, m))}`],
    fields:[{ t:"num", ans:n, int:true, wrongs:[{ v:k * m, msg:`The box is under the root: ${M(SH(k, m))} goes in as ${M(`${k}² × ${m}`)}.` }, { v:k, msg:`That's how many ${M(RAD(m))}s: the box needs the number under the root, ${M(`${k}² × ${m}`)}.` }] }],
    why:why(`${minus ? `${M(`${SH(tot, m)} + ${SH(c, m)} = ${SH(k, m)}`)}` : `${M(`${SH(tot, m)} − ${SH(c, m)} = ${SH(k, m)}`)}`}, and ${M(`${SH(k, m)} = ${RAD(`${k * k} × ${m}`)} = ${RAD(n)}`)}.`) });
}
/* a negative answer */
function gANeg(lv){
  const m = pick([2, 3, 5, 6, 7]), a = rnd(1, 4), b = rnd(a + 1, a + 5), simp = lv === "spicy" || Math.random() < .5;
  const ka = rnd(2, 3), kb = rnd(ka + 1, 5);
  const T = simp ? [{ s:1, c:1, r:ka * ka * m }, { s:-1, c:1, r:kb * kb * m }] : [{ s:1, c:a, r:m }, { s:-1, c:b, r:m }];
  const v = vSum(T.map(termV)), qh = T.map((t, i) => tH(t, !i)).join("");
  return item({ cat:"su-add", q:`Simplify ${M(qh)}.`, lines:[ansLine(qh)],
    fields:[sx(v, { slips:[slip(vNeg(v), `Check the sign: you take away more than you have, so the answer is negative.`)] })],
    why:why(`${simp ? `${M(`${RAD(ka * ka * m)} = ${SH(ka, m)}`)} and ${M(`${RAD(kb * kb * m)} = ${SH(kb, m)}`)}, so ` : ""}${M(simp ? `${SH(ka, m)} − ${SH(kb, m)} = ${vH(v)}` : `${SH(a, m)} − ${SH(b, m)} = ${vH(v)}`)}: like ${M(simp ? `${ka}${LV("x")} − ${kb}${LV("x")} = ${ka - kb}${LV("x")}` : `${a}${LV("x")} − ${b}${LV("x")} = ${a - b}${LV("x")}`)}.`) });
}
/* three or four terms (Spicy) */
function gAFour(lv){
  for(let t = 0; t < 400; t++){
    const m = pick([2, 3, 5]), n = rnd(3, 4), T = [];
    for(let i = 0; i < n; i++){
      const k = rnd(1, 5), c = rnd(1, 3), s = i && Math.random() < .45 ? -1 : 1;
      T.push(k > 1 && Math.random() < .7 ? { s, c, r:k * k * m } : { s, c:c * k, r:m });
    }
    if(Math.random() < .3){ const m2 = pick([2, 3, 5, 7].filter(x => x !== m)); T.push({ s:Math.random() < .5 ? -1 : 1, c:1, r:m2 * pick([1, 4]) }); }
    if(T.filter(x => sqPart(x.r).k > 1).length < 2) continue;
    if(T.some(x => x.c * Math.sqrt(x.r) > 30)) continue;
    const v = vSum(T.map(termV));
    if(!USED.has("af" + vKey(v)) && Object.keys(v.t).length <= 2){
      USED.add("af" + vKey(v));
      const qh = T.map((x, i) => tH(x, !i)).join("");
      const steps = T.map((x, i) => { const p = sqPart(x.r); return (i ? (x.s < 0 ? " − " : " + ") : (x.s < 0 ? "−" : "")) + SH(x.c * p.k, p.m); }).join("");
      return item({ cat:"su-add", q:`Simplify ${M(qh)}.`, lines:[ansLine(qh)], fields:[sx(v)],
        why:why(`Simplify each surd: ${M(`${qh} = ${steps}`)}. Then collect like surds: ${M(vH(v))}.`) });
    }
  }
  return gASimp("medium");
}
/* spot the mistake (adding) */
function gAMis(lv){
  const nm = who(), kind = pick(lv === "sweet" ? ["under", "radicand"] : ["under", "radicand", "unlike", "squares"]);
  const m = pick([2, 3, 5]), a = rnd(2, 5), b = a === 2 ? rnd(3, 5) : rnd(2, 5);
  if(kind === "under") return item({ cat:"su-mistake", q:`${nm} says ${M(`${SH(a, m)} + ${SH(b, m)} = ${SH(a + b, 2 * m)}`)}. What went wrong?`,
    mc:mcFixed([[`Only the number of pieces changes: ${M(`${SH(a, m)} + ${SH(b, m)} = ${SH(a + b, m)}`)}`, true], [`Nothing: ${M(`${a} + ${b} = ${a + b}`)} and ${M(`${m} + ${m} = ${2 * m}`)}`, false],
      [`It should be ${M(SH(a * b, m))}`, false], [`It should be ${M(SH(a + b, m * m))}`, false]]),
    why:why(`Every piece is ${M(RAD(m))} long: ${a} pieces and ${b} more make ${a + b} pieces, ${M(SH(a + b, m))}. Like ${M(`${a}${LV("x")} + ${b}${LV("x")} = ${a + b}${LV("x")}`)}.`) });
  if(kind === "radicand"){
    const k = rnd(2, 3);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(k * k * m)} + ${RAD(m)} = ${RAD(k * k * m + m)}`)}. What went wrong?`,
      mc:mcFixed([[`Lengths add, but the numbers under the roots don't: ${M(`${SH(k, m)} + ${RAD(m)} = ${SH(k + 1, m)}`)}`, true], [`Nothing: ${M(`${k * k * m} + ${m} = ${k * k * m + m}`)}`, false],
        [`It should be ${M(RAD(k * k * m * m))}`, false], [`They can't be added`, false]]),
      why:why(`${M(`${RAD(k * k * m)} = ${SH(k, m)}`)}, so the sum is ${M(SH(k + 1, m))}. (And ${M(`${SH(k + 1, m)} = ${RAD((k + 1) ** 2 * m)}`)}, not ${M(RAD(k * k * m + m))}.)`) });
  }
  if(kind === "unlike"){
    const p = pick([[2, 3], [3, 5], [2, 5]]);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${SH(a, p[0])} + ${SH(b, p[1])} = ${SH(a + b, p[0] + p[1])}`)}. What went wrong?`,
      mc:mcFixed([[`${M(RAD(p[0]))} and ${M(RAD(p[1]))} are unlike surds: ${M(`${SH(a, p[0])} + ${SH(b, p[1])}`)} can't be simplified`, true], [`Nothing: add the numbers and the roots`, false],
        [`It should be ${M(SH(a * b, p[0] * p[1]))}`, false], [`It should be ${M(SH(a + b, p[0] * p[1]))}`, false]]),
      why:why(`Different surds are different lengths, like ${M(LV("x"))} and ${M(LV("y"))}: ${M(`${a}${LV("x")} + ${b}${LV("y")}`)} doesn't simplify.`) });
  }
  const [p, q] = pick([[9, 16], [36, 64], [9, 40]]);
  return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(p)} + ${RAD(q)} = ${RAD(p + q)}`)}. Is that right?`,
    mc:mcFixed([[`No: ${M(`${RAD(p)} + ${RAD(q)} = ${sqrtOf(p) + sqrtOf(q)}`)}, but ${M(`${RAD(p + q)} = ${sqrtOf(p + q)}`)}`, true], [`Yes: ${M(`${p} + ${q} = ${p + q}`)}`, false],
      [`Yes: both sides are ${sqrtOf(p + q)}`, false], [`No: it should be ${M(RAD(p * q))}`, false]]),
    why:why(`${M(`${sqrtOf(p)} + ${sqrtOf(q)} = ${sqrtOf(p) + sqrtOf(q)}`)}, and ${M(`${RAD(p + q)} = ${sqrtOf(p + q)}`)}. Adding the numbers under the roots doesn't add the lengths.`) });
}

/* ================= MULTIPLY, DIVIDE AND RATIONALISE (tab 4) ================= */
const t4Ans = R => R.res.d ? vDiv(vT(R.res.c, R.res.m), R.res.d) : vT(R.res.c, R.res.m);
function gMMul(lv, opt){
  const q = toolQ(4, "mul", (q, R) => {
    if(opt && opt.same) return R.same;
    if(lv === "sweet") return !R.need && !R.same;
    if(lv === "mild") return R.need;
    return !R.same;
  });
  const R = derive(q), x = q.x, y = q.y;
  const slips = R.same ? [slip(vT(2, x.r), `${M(`${RAD(x.r)} × ${RAD(x.r)}`)} isn't ${M(SH(2, x.r))}: that would be ${M(`${RAD(x.r)} + ${RAD(x.r)}`)}.`), slip(vN(x.r * x.r), `${M(`${RAD(x.r)} × ${RAD(x.r)}`)} is the square of area ${x.r}.`)]
    : [slip(vT(1, x.r + y.r), `Multiply the numbers under the roots, don't add them: ${M(`${RAD(x.r)} × ${RAD(y.r)} = ${RAD(`${x.r} × ${y.r}`)}`)}.`)];
  const it = item({ cat:"su-mul", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t4Ans(R), { slips })],
    why:why(R.same ? `A pair multiplied is the square of area ${x.r}: ${M(`${RAD(x.r)} × ${RAD(x.r)} = ${x.r}`)}.`
      : `${M(`${RAD(x.r)} × ${RAD(y.r)} = ${RAD(`${x.r} × ${y.r}`)} = ${RAD(R.Q)}`)}${R.need ? ` ${M(`= ${SH(R.res.c, R.res.m)}`)}` : ""}: the rectangle ${M(RAD(x.r))} by ${M(RAD(y.r))} has area ${M(SH(R.res.c, R.res.m))}.`) });
  return withModel(it, q, R.same ? "rect" : "pair");
}
function gMCoef(lv){
  const q = toolQ(4, "coef", (q, R) => {
    if(lv === "sweet") return !R.need && !R.same && q.x.c * q.y.c <= 12;
    if(lv === "mild") return true;
    return R.need || R.same;
  });
  const R = derive(q), x = q.x, y = q.y;
  const slips = [slip(vT(x.c + y.c, R.same ? x.r : x.r * y.r), `The whole numbers multiply too: ${M(`${x.c} × ${y.c} = ${x.c * y.c}`)}, not ${M(`${x.c} + ${y.c}`)}.`)];
  if(x.r > 1 && y.r > 1 && !R.same) slips.push(slip(vT(x.c * y.c, x.r + y.r), `Multiply the numbers under the roots, don't add them.`));
  const it = item({ cat:"su-mul", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t4Ans(R), { slips })],
    why:why(`Whole numbers multiply, and so do the numbers under the roots: ${M(`${crH(x)} × ${crH(y)} = ${x.c * y.c}${RAD(R.Q)}`)}${R.cell.k > 1 || R.same ? ` ${M(`= ${SH(R.res.c, R.res.m)}`)}` : ""}.`) });
  return withModel(it, q, "cell");
}
function gMDiv(lv){
  const q = toolQ(4, "div", (q, R) => lv === "sweet" ? q.y.c === 1 || R.n === 1 : true);
  const R = derive(q), x = q.x, y = q.y;
  const slips = [];
  if(x.r - y.r >= 2 && !isSquare(x.r - y.r)) slips.push(slip(vT(R.n, x.r - y.r), `Divide the numbers under the roots: ${M(`${x.r} ÷ ${y.r} = ${R.d}`)}, don't subtract them.`));
  if(y.c > 1) slips.push(slip(vT(x.c, R.d), `Divide the whole numbers too: ${M(`${x.c} ÷ ${y.c} = ${R.n}`)}.`));
  const it = item({ cat:"su-div", q:`Simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t4Ans(R), { slips })],
    why:why(`Divide the whole numbers and the numbers under the roots: ${M(`${crH(x)} ÷ ${crH(y)} = ${R.n === 1 ? "" : R.n}${RAD(R.d)}`)}${R.dk > 1 ? ` ${M(`= ${SH(R.res.c, R.res.m)}`)}` : ""}. Check: ${M(`${crH(y)} × ${SH(R.res.c, R.res.m)} = ${crH(x)}`)}.`) });
  return withModel(it, q, "cell");
}
function ratSlips(q, R){
  const top = vT(q.x.c, q.x.r), mt = vMul(top, vT(1, q.y.r)), out = [slip(mt, `The bottom is multiplied by ${M(RAD(q.y.r))} too: ${M(`${crH(q.y)} × ${RAD(q.y.r)} = ${q.y.c * q.y.r}`)}.`)];
  out.push(slip(vDiv(mt, q.y.c * q.y.r * q.y.r), `${M(`${RAD(q.y.r)} × ${RAD(q.y.r)} = ${q.y.r}`)}, not ${q.y.r * q.y.r}: a pair is the square of area ${q.y.r}.`));
  if(q.y.c > 1) out.push(slip(vDiv(mt, q.y.r), `Keep the ${q.y.c} on the bottom: ${M(`${crH(q.y)} × ${RAD(q.y.r)} = ${q.y.c} × ${q.y.r}`)}.`));
  return out;
}
function gMRat(lv){
  const q = toolQ(4, "rat", (q, R) => {
    if(lv === "sweet") return q.x.r === 1 && q.y.c === 1 && q.x.c <= 10;
    if(lv === "mild") return q.x.r === 1;
    if(lv === "medium") return q.x.r > 1 || q.y.c > 1;
    return q.x.r > 1 && (q.x.c > 1 || q.y.c > 1);
  });
  const R = derive(q);
  const it = item({ cat:"su-rat", q:`Rationalise the denominator: ${M(qH(q))}. Give the answer in simplest form.`, lines:[ansLine(qH(q))],
    fields:[sxf(t4Ans(R), { slips:ratSlips(q, R), ansH:ansH(q, R) })],
    why:why(`Multiply the top and the bottom by ${M(RAD(R.b))} (that is multiplying by 1): ${M(`${qH(q)} × ${FR(RAD(R.b), RAD(R.b))} = ${FR(R.r1 === 1 ? SH(R.a, R.b) : SH(R.a, R.r1 * R.b), String(R.den))}`)}${R.needS || R.needF ? ` ${M(`= ${ansH(q, R)}`)}` : ""}. A pair of ${M(RAD(R.b))} on the bottom is the square of area ${R.b}: a whole number.`) });
  return lv === "spicy" ? it : withModel(it, q, "times");
}
function gMHalf(lv){
  const it = item({ cat:"su-rat", q:`Which of these is equal to ${M(FR("1", RAD(2)))}?`, mc:mcFixed([[M(FR(RAD(2), "2")), true], [M(RAD(2)), false], [M(FR("1", "2")), false], [M(FR("2", RAD(2))), false]]), mcMath:true,
    why:why(`${M(`${FR("1", RAD(2))} × ${FR(RAD(2), RAD(2))} = ${FR(RAD(2), "2")}`)}. On the drawing: the tilted square in a unit square has area ½, so its side is ${M(FR("1", RAD(2)))}, and it is also half the diagonal, ${M(FR(RAD(2), "2"))}. (${M(FR("2", RAD(2)))} is ${M(RAD(2))}.)`) });
  return withModel(it, { tab:4, kind:"half", x:{ c:1, r:1 }, y:{ c:1, r:2 } }, "side1");
}
/* areas and sides of rectangles */
function gMArea(lv){
  if(lv === "medium" || Math.random() < .35){
    const q = toolQ(4, "div", (q, R) => q.x.r > 1 && q.y.r > 1), R = derive(q);
    const it = item({ cat:"su-div", q:`A rectangle has an area of ${M(crH(q.x))} cm² and a width of ${M(crH(q.y))} cm. What is its length, in simplest form?`,
      lines:[`<span class="whenL">length</span>${EQ}@F0@<span class="unitW">cm</span>`], fields:[sx(t4Ans(R))],
      why:why(`Length = area ÷ width: ${M(`${crH(q.x)} ÷ ${crH(q.y)} = ${SH(R.res.c, R.res.m)}`)} cm. Check: ${M(`${crH(q.y)} × ${SH(R.res.c, R.res.m)} = ${crH(q.x)}`)}.`) });
    return withModel(it, q, "cell");
  }
  const q = toolQ(4, "mul", (q, R) => !R.same && R.need), R = derive(q);
  const it = item({ cat:"su-mul", q:`A rectangle is ${M(RAD(q.x.r))} cm by ${M(RAD(q.y.r))} cm. What is its area, in simplest form?`,
    lines:[`<span class="whenL">area</span>${EQ}@F0@<span class="unitW">cm²</span>`], fields:[sx(t4Ans(R), { slips:[slip(vT(1, q.x.r + q.y.r), `Multiply the numbers under the roots, don't add them.`)] })],
    why:why(`Area ${M(`= ${RAD(q.x.r)} × ${RAD(q.y.r)} = ${RAD(R.Q)} = ${SH(R.res.c, R.res.m)}`)} cm².`) });
  return withModel(it, q, "pair");
}
/* (k√m)² */
function gMSq(lv){
  const k = rnd(2, lv === "spicy" ? 5 : 4), m = pick([2, 3, 5, 6, 7]);
  if(lv === "spicy"){
    const k2 = rnd(2, 4), m2 = pick([2, 3, 5].filter(x => x !== m)), v = k * k * m - k2 * k2 * m2;
    const qh = `(${SH(k, m)})<span class="sp">2</span><span class="op">−</span>(${SH(k2, m2)})<span class="sp">2</span>`;
    return item({ cat:"su-square", q:`Work out ${M(qh)}.`, lines:[ansLine(qh)], fields:[sx(vN(v), { slips:[slip(vN(k * m - k2 * m2), `Square the whole numbers too: ${M(`(${SH(k, m)})² = ${k * k} × ${m}`)}.`)] })],
      why:why(`${M(`(${SH(k, m)})² = ${k * k} × ${m} = ${k * k * m}`)} and ${M(`(${SH(k2, m2)})² = ${k2 * k2} × ${m2} = ${k2 * k2 * m2}`)}: ${M(`${k * k * m} − ${k2 * k2 * m2} = ${v}`)}.`) });
  }
  const it = item({ cat:"su-square", q:`Work out ${M(`(${SH(k, m)})<span class="sp">2</span>`)}.`, lines:[ansLine(`(${SH(k, m)})<span class="sp">2</span>`)],
    fields:[sx(vN(k * k * m), { slips:[slip(vN(k * m), `Square the ${k} too: ${M(`${k} × ${k} = ${k * k}`)}.`), slip(vT(k * k, m), `${M(`${RAD(m)} × ${RAD(m)} = ${m}`)}: the root goes too.`), slip(vT(2 * k, m), `Squaring is multiplying by itself, not doubling.`)] })],
    why:why(`${M(`(${SH(k, m)})² = ${SH(k, m)} × ${SH(k, m)} = ${k * k} × ${m} = ${k * k * m}`)}.`) });
  return withModel(it, { tab:4, kind:"coef", x:{ c:k, r:m }, y:{ c:k, r:m } }, "cell");
}
/* three factors */
function gMThree(lv){
  const pick3 = pick([[2, 3, 6], [3, 5, 15], [2, 5, 10], [6, 10, 15], [2, 6, 3], [3, 7, 21], [2, 7, 14], [5, 6, 30]]);
  if(lv === "spicy" && Math.random() < .5){
    /* a√p × √q ÷ √p = a√q */
    const a = rnd(2, 4), [p, q2] = pick([[3, 6], [2, 10], [5, 10], [6, 15], [3, 15], [2, 6]]);
    const qh = `${SH(a, p)}<span class="op">×</span>${RAD(q2)}<span class="op">÷</span>${RAD(p)}`;
    const res = vT(a, q2), r = p;
    return item({ cat:"su-mul", q:`Simplify ${M(qh)}.`, lines:[ansLine(qh)], fields:[sx(res)],
      why:why(`${M(`${SH(a, p)} × ${RAD(q2)} = ${a}${RAD(p * q2)}`)}, and ${M(`${a}${RAD(p * q2)} ÷ ${RAD(r)} = ${a}${RAD(p * q2 / r)} = ${vH(res)}`)}.`) });
  }
  const [a, b, c] = pick3, v = vMul(vMul(vT(1, a), vT(1, b)), vT(1, c)), qh = `${RAD(a)}<span class="op">×</span>${RAD(b)}<span class="op">×</span>${RAD(c)}`;
  return item({ cat:"su-mul", q:`Simplify ${M(qh)}.`, lines:[ansLine(qh)], fields:[sx(v, { slips:[slip(vT(1, a + b + c), `Multiply the numbers under the roots, don't add them.`)] })],
    why:why(`${M(`${qh} = ${RAD(`${a} × ${b} × ${c}`)} = ${RAD(a * b * c)} = ${vH(v)}`)}${isSquare(a * b * c) ? `: ${a * b * c} is a square number` : ""}.`) });
}
function gMTri(){
  const q = toolQ(4, "mul", (q, R) => !R.same && R.need && R.res.c % 2 === 0), R = derive(q);
  const v = vDiv(t4Ans(R), 2);
  return item({ cat:"su-mul", q:`A right-angled triangle has its two shorter sides ${M(RAD(q.x.r))} cm and ${M(RAD(q.y.r))} cm. What is its area, in simplest form?`,
    lines:[`<span class="whenL">area</span>${EQ}@F0@<span class="unitW">cm²</span>`], fields:[sx(v, { slips:[slip(t4Ans(R), `That's the rectangle: the triangle is half of it.`)] })],
    why:why(`Area ${M(`= ½ × ${RAD(q.x.r)} × ${RAD(q.y.r)} = ½ × ${RAD(R.Q)} = ½ × ${SH(R.res.c, R.res.m)} = ${vH(v)}`)} cm².`) });
}
/* spot the mistake (× ÷) */
function gMMis(lv){
  const nm = who(), kind = pick(lv === "sweet" ? ["add", "coef"] : ["add", "coef", "div", "rat", "pair"]);
  const [a, b] = pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]);
  if(kind === "add") return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a + b)}`)}. What went wrong?`,
    mc:mcFixed([[`Multiply under the roots: ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}`)}`, true], [`Nothing: ${M(`${a} + ${b} = ${a + b}`)}`, false], [`It should be ${M(SH(a, b))}`, false], [`It should be ${a * b}`, false]]),
    why:why(`${M(`(${RAD(a)} × ${RAD(b)})² = ${a} × ${b} = ${a * b}`)}, so ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}`)}. Adding under the roots belongs to nothing.`) });
  if(kind === "coef"){
    const k = rnd(2, 4), m = k === 2 ? rnd(3, 4) : rnd(2, 4);
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${SH(k, a)} × ${SH(m, b)} = ${SH(k + m, a * b)}`)}. What went wrong?`,
      mc:mcFixed([[`The whole numbers multiply too: ${M(`${k} × ${m} = ${k * m}`)}, so it is ${M(SH(k * m, a * b))}`, true], [`Nothing`, false], [`It should be ${M(SH(k + m, a + b))}`, false], [`It should be ${M(SH(k * m, a + b))}`, false]]),
      why:why(`${k} pieces along and ${m} up make ${k * m} cells, each ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}`)}: ${M(SH(k * m, a * b))}.`) });
  }
  if(kind === "div") return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(a * b)} ÷ ${RAD(a)} = ${RAD(a * b - a)}`)}. What went wrong?`,
    mc:mcFixed([[`Divide under the roots: ${M(`${RAD(a * b)} ÷ ${RAD(a)} = ${RAD(b)}`)}`, true], [`Nothing: ${M(`${a * b} − ${a} = ${a * b - a}`)}`, false], [`It should be ${M(SH(b, a))}`, false], [`It should be ${b}`, false]]),
    why:why(`Check by multiplying back: ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}`)}. So ${M(`${RAD(a * b)} ÷ ${RAD(a)} = ${RAD(b)}`)}.`) });
  if(kind === "rat"){
    const c = pick([1, 3, 5, 7].filter(x => x % a));
    return item({ cat:"su-mistake", q:`${nm} says ${M(`${FR(String(c), RAD(a))} = ${SH(c, a)}`)}. What went wrong?`,
      mc:mcFixed([[`The bottom was multiplied by ${M(RAD(a))} too: ${M(`${RAD(a)} × ${RAD(a)} = ${a}`)}, so it is ${M(FR(SH(c, a), String(a)))}`, true], [`Nothing: ${M(`${RAD(a)} × ${RAD(a)} = 1`)}`, false],
        [`It should be ${M(FR(SH(c, a), String(a * a)))}`, false], [`It should be ${M(FR(String(c), String(a)))}`, false]]),
      why:why(`${M(`${FR(String(c), RAD(a))} × ${FR(RAD(a), RAD(a))} = ${FR(SH(c, a), String(a))}`)}. ${M(SH(c, a))} is ${a} times too big.`) });
  }
  return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(a)} × ${RAD(a)} = ${SH(2, a)}`)}. What went wrong?`,
    mc:mcFixed([[`${M(`${RAD(a)} × ${RAD(a)} = ${a}`)}: a pair multiplied is the square of area ${a}`, true], [`Nothing`, false], [`It should be ${a * a}`, false], [`It should be ${M(RAD(2 * a))}`, false]]),
    why:why(`${M(`${SH(2, a)} = ${RAD(a)} + ${RAD(a)}`)}: that's adding. Multiplying the side of the square of area ${a} by itself gives its area, ${a}.`) });
}
/* working backwards (× ÷) */
function gMBack(lv){
  if(Math.random() < .5){
    const [a, b] = fresh(() => pick([[6, 12], [2, 18], [3, 12], [5, 20], [6, 15], [2, 10], [3, 15], [10, 5]]), x => "mb" + x), v = vMul(vT(1, a), vT(1, b));
    return item({ cat:"su-back", q:`What number goes in the box? ${M(`${RAD(a)} × ${RAD("□")} = ${vH(v)}`)}`, lines:[`${QX(`${RAD(a)}<span class="op">×</span>${RAD("@F0@")}`)}${EQ}${QX(vH(v))}`],
      fields:[{ t:"num", ans:b, int:true }],
      why:why(`${M(`${vH(v)} = ${RAD(a * b)}`)}, and ${M(`${a * b} ÷ ${a} = ${b}`)}: ${M(`${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}`)}.`) });
  }
  const b = pick([2, 3, 5, 6, 7]), k = rnd(2, 4), top = k * b;
  return item({ cat:"su-back", q:`What number goes on top? ${M(`${FR("□", RAD(b))} = ${SH(k, b)}`)}`, lines:[`${QX(FR("@F0@", RAD(b)))}${EQ}${QX(SH(k, b))}`],
    fields:[{ t:"num", ans:top, int:true, wrongs:[{ v:k, msg:`Multiply back: ${M(`${SH(k, b)} × ${RAD(b)} = ${k} × ${b}`)}.` }] }],
    why:why(`${M(`${SH(k, b)} × ${RAD(b)} = ${k} × ${b} = ${top}`)}, so ${M(`${FR(String(top), RAD(b))} = ${SH(k, b)}`)}.`) });
}

/* ================= EXPAND (tab 5) ================= */
const t5Ans = R => vRes(R.res);
const brV = T => vSum(T.map(termV));
function expSlips(q, R){
  const out = [];
  if(q.kind === "one"){
    const M5 = misOf5(q, R); const c = R.cells[0], other = R.topA ? q.A[1] : q.B[1];
    out.push(slip(vAdd(vT(c.s * c.k, c.m), termV(other)), `Every term in the bracket is multiplied: the ${M(tH(other, true))} needs a cell too.`));
  }
  if(q.kind === "two" || q.kind === "psq"){
    const f = R.cells[0], l = R.cells[3];
    out.push(slip(vAdd(vT(f.s * f.k, f.m), vT(l.s * l.k, l.m)), q.kind === "psq" ? `That's only the two squares: the two middle cells are missing. ${M(`(${LV("a")} + ${LV("b")})² = ${LV("a")}² + 2${LV("a")}${LV("b")} + ${LV("b")}²`)}.` : `That's only the first and last cells: a rectangle cut in 2 both ways has 4 cells.`));
  }
  if(q.kind === "psq"){
    const f = R.cells[0], mid = R.cells[1], l = R.cells[3];
    out.push(slip(vSum([vT(f.s * f.k, f.m), vT(mid.s * mid.k, mid.m), vT(l.s * l.k, l.m)]), `There are two middle cells, one on each side of the diagonal: the middle term is doubled.`));
  }
  if(q.kind === "dos"){
    const w = R.cells.filter(c => c.m === 1), plus = w.reduce((a, c) => a + c.k, 0);
    out.push(slip(vN(plus), `The last cell is negative: a + times a − is −, so it is taken away, not added.`));
  }
  return out;
}
const expCat = q => q.kind === "psq" ? "su-psq" : q.kind === "dos" ? "su-dos" : "su-exp";
function expItem(q, lv, stop){
  const R = derive(q);
  const it = item({ cat:expCat(q), q:`Expand and simplify ${M(qH(q))}.`, lines:[ansLine(qH(q))], fields:[sx(t5Ans(R), { slips:expSlips(q, R) })],
    why:why(`Each cell is its top times its side: ${M(`${qH(q)} = ${R.cells.map((c, i) => cellRawH(c, !i)).join("")}${R.need ? ` = ${R.cells.map((c, i) => cellSimpH(c, !i)).join("")}` : ""} = ${resH(R.res)}`)}.${q.kind === "dos" ? " The two surd cells cancel: a difference of two squares." : q.kind === "psq" ? " The two middle cells are the same: the middle term is doubled." : ""}`) });
  /* Sweet sees the cells filled only when there is still collecting to do: with nothing to collect, the cells ARE the answer */
  const sweet = !R.need && R.res.length >= R.cells.length ? "cut" : "cells";
  return stop === null ? it : withModel(it, q, stop || stopAt(lv, sweet, "cut"));
}
function gEOne(lv){ return expItem(toolQ(5, "one", (q, R) => lv === "sweet" ? !R.need && q.A.concat(q.B).every(t => t.c <= 3) : lv === "mild" ? true : R.need || R.res.length > 1), lv); }
function gETwo(lv){ return expItem(toolQ(5, "two", (q, R) => lv === "sweet" ? q.A.concat(q.B).every(t => t.r === 1 || t.r === q.A.concat(q.B).find(x => x.r > 1).r) && q.A.concat(q.B).every(t => t.c <= 3) : lv === "mild" ? !R.need : true), lv); }
function gEPsq(lv){ return expItem(toolQ(5, "psq", (q, R) => lv === "sweet" ? q.A[1].s > 0 && q.A.every(t => t.c <= 3) && q.A.some(t => t.r === 1) : lv === "mild" ? q.A.some(t => t.r === 1) : true), lv); }
function gEDos(lv){ return expItem(toolQ(5, "dos", (q, R) => lv === "sweet" ? q.A.concat(q.B).every(t => t.c === 1 || t.r === 1) : true), lv); }
/* area of a square or rectangle with bracket sides */
function gEArea(lv){
  const sq = Math.random() < .55;
  const q = sq ? toolQ(5, "psq", (q, R) => q.A[1].s > 0 && q.A.some(t => t.r === 1)) : toolQ(5, "dos", () => true);
  const R = derive(q), side = brH(q.A), side2 = brH(q.B);
  const it = item({ cat:expCat(q), q:sq ? `A square has a side of ${M(side)} cm. What is its area, in simplest form?` : `A rectangle is ${M(side)} cm by ${M(side2)} cm. What is its area?`,
    lines:[`<span class="whenL">area</span>${EQ}@F0@<span class="unitW">cm²</span>`], fields:[sx(t5Ans(R), { slips:expSlips(q, R) })],
    why:why(`Area ${M(`= ${qH(q)} = ${R.cells.map((c, i) => cellRawH(c, !i)).join("")} = ${resH(R.res)}`)} cm².`) });
  return withModel(it, q, "cut");
}
/* working backwards with a difference of two squares */
function gEBack(lv){
  if(lv === "spicy" && Math.random() < .5){
    const x = fresh(() => rnd(3, 30), z => "eb" + z), a = rnd(1, 3), c = x - a * a;
    if(c <= 0 || isSquare(x)) return gEBack("medium");
    return item({ cat:"su-back", q:`${M(`(${RAD(LV("x"))} + ${a})(${RAD(LV("x"))} − ${a}) = ${c}`)}. What is ${M(LV("x"))}?`, lines:[`${QX(LV("x"))}${EQ}@F0@`],
      fields:[{ t:"num", ans:x, int:true, wrongs:[{ v:c - a * a, msg:`The last cell is −${a * a}, so ${M(`${LV("x")} − ${a * a} = ${c}`)}: add ${a * a}.` }] }],
      why:why(`A difference of two squares: ${M(`(${RAD(LV("x"))} + ${a})(${RAD(LV("x"))} − ${a}) = ${LV("x")} − ${a * a}`)}. So ${M(`${LV("x")} − ${a * a} = ${c}`)} and ${M(`${LV("x")} = ${x}`)}.`) });
  }
  const r = fresh(() => pick([5, 7, 10, 11, 13, 14, 15, 17, 19]), z => "ea" + z), as = []; for(let a = 1; a * a < r; a++) as.push(a);
  const a = pick(as), c = r - a * a;
  return item({ cat:"su-back", q:`${M(`(${RAD(r)} − ${LV("a")})(${RAD(r)} + ${LV("a")}) = ${c}`)}, and ${M(LV("a"))} is a whole number. What is ${M(LV("a"))}?`, lines:[`${QX(LV("a"))}${EQ}@F0@`],
    fields:[{ t:"num", ans:a, int:true, wrongs:[{ v:a * a, msg:`${a * a} is ${M(`${LV("a")}²`)}: take its square root.` }] }],
    why:why(`${M(`(${RAD(r)} − ${LV("a")})(${RAD(r)} + ${LV("a")}) = ${r} − ${LV("a")}²`)}, so ${M(`${LV("a")}² = ${r} − ${c} = ${a * a}`)} and ${M(`${LV("a")} = ${a}`)}.`) });
}
/* Spicy: built here (no model): two surds, bigger whole numbers, three factors */
function gESp(lv, kind){
  kind = kind || pick(["psq2", "dos2", "two2", "three", "psqk"]);
  for(let t = 0; t < 200; t++){
    let A, B, pre = null, qh;
    const s2 = [2, 3, 5, 6, 7];
    if(kind === "psq2"){ const a = pick(s2), b = pick(s2.filter(x => x !== a)); A = [{ s:1, c:rnd(1, 2), r:a }, { s:Math.random() < .5 ? -1 : 1, c:1, r:b }]; B = A; qh = brH(A) + `<span class="sp">2</span>`; }
    else if(kind === "psqk"){ const a = pick(s2); A = [{ s:1, c:rnd(2, 3), r:a }, { s:Math.random() < .5 ? -1 : 1, c:rnd(1, 5), r:1 }]; B = A; qh = brH(A) + `<span class="sp">2</span>`; }
    else if(kind === "dos2"){ const a = pick(s2), b = rnd(2, 6), k = rnd(1, 3); A = [{ s:1, c:b, r:1 }, { s:1, c:k, r:a }]; B = [{ s:1, c:b, r:1 }, { s:-1, c:k, r:a }]; qh = brH(A) + brH(B); }
    else if(kind === "two2"){ const a = pick(s2), b = pick(s2.filter(x => x !== a)); A = [{ s:1, c:rnd(1, 3), r:a }, { s:1, c:1, r:b }]; B = [{ s:1, c:1, r:a }, { s:-1, c:1, r:b }]; qh = brH(A) + brH(B); }
    else { const a = pick([2, 3, 5]), b = pick([2, 3, 5, 6, 7]), k = rnd(1, 2); A = [{ s:1, c:1, r:b }, { s:1, c:k, r:1 }]; B = [{ s:1, c:1, r:b }, { s:-1, c:k, r:1 }]; pre = { s:1, c:1, r:a }; qh = tH(pre, true) + brH(A) + brH(B); }
    let v = vMul(brV(A), brV(B)); if(pre) v = vMul(termV(pre), v);
    if(USED.has("es" + qh)) continue; USED.add("es" + qh);
    if(!Object.keys(v.t).length) continue;
    const slips = [];
    if(kind === "psq2" || kind === "psqk") slips.push(slip(vAdd(vMul(termV(A[0]), termV(A[0])), vMul(termV(A[1]), termV(A[1]))), `The two middle cells are missing: ${M(`(${LV("a")} + ${LV("b")})² = ${LV("a")}² + 2${LV("a")}${LV("b")} + ${LV("b")}²`)}.`));
    if(kind === "dos2") slips.push(slip(vAdd(vMul(termV(A[0]), termV(A[0])), vMul(termV(A[1]), termV(A[1]))), `The last cell is negative: it is taken away.`));
    return item({ cat:kind.startsWith("psq") ? "su-psq" : kind === "dos2" ? "su-dos" : "su-exp", q:`Expand and simplify ${M(qh)}.`, lines:[ansLine(qh)], fields:[sx(v, { slips })],
      why:why(kind === "three" ? `First the difference of two squares: ${M(`${brH(A)}${brH(B)} = ${vH(vMul(brV(A), brV(B)))}`)}. Then ${M(`${tH(pre, true)} × ${vH(vMul(brV(A), brV(B)))} = ${vH(v)}`)}.`
        : `Four cells, each its top times its side, then collect: ${M(`${qh} = ${vH(v)}`)}.${kind === "dos2" ? " The two surd cells cancel." : kind.startsWith("psq") ? " The middle term is doubled." : ""}`) });
  }
  return gETwo("medium");
}
/* spot the mistake (expanding) */
function gEMis(lv){
  const nm = who(), kind = pick(["psq", "dos", "one"]), r = pick([2, 3, 5, 6, 7]), a = rnd(1, 4);
  if(kind === "psq") return item({ cat:"su-mistake", q:`${nm} says ${M(`(${RAD(r)} + ${a})<span class="sp">2</span> = ${r} + ${a * a} = ${r + a * a}`)}. What went wrong?`,
    mc:mcFixed([[`The two middle cells are missing: ${M(`(${RAD(r)} + ${a})² = ${r + a * a} + ${SH(2 * a, r)}`)}`, true], [`Nothing: square each term`, false], [`It should be ${M(`${r * r} + ${a * a}`)}`, false], [`It should be ${M(SH(r + a * a, 2))}`, false]]),
    why:why(`The square of side ${M(`${RAD(r)} + ${a}`)} has four cells: ${M(`${r} + ${SH(a, r)} + ${SH(a, r)} + ${a * a} = ${r + a * a} + ${SH(2 * a, r)}`)}.`) });
  if(kind === "dos") return item({ cat:"su-mistake", q:`${nm} says ${M(`(${RAD(r)} − ${a})(${RAD(r)} + ${a}) = ${r} + ${a * a} = ${r + a * a}`)}. What went wrong?`,
    mc:mcFixed([[`The last cell is ${M(`−${a} × ${a} = −${a * a}`)}: it is ${M(`${r} − ${a * a} = ${r - a * a}`)}`, true], [`Nothing: the surds cancel`, false], [`It should be ${M(`${r} − ${a}`)}`, false], [`It should be ${M(`${r * r} − ${a * a}`)}`, false]]),
    why:why(`Four cells: ${M(`${r} + ${SH(a, r)} − ${SH(a, r)} − ${a * a}`)}. The surds cancel, and the last cell is taken away: ${M(`${r} − ${a * a} = ${r - a * a}`)}.`) });
  const r2 = pick([2, 3, 5].filter(x => x !== r));
  return item({ cat:"su-mistake", q:`${nm} says ${M(`${RAD(r)}(${RAD(r)} + ${a}) = ${r} + ${a}`)}. What went wrong?`,
    mc:mcFixed([[`Every term in the bracket is multiplied: ${M(`${RAD(r)}(${RAD(r)} + ${a}) = ${r} + ${SH(a, r)}`)}`, true], [`Nothing: ${M(`${RAD(r)} × ${RAD(r)} = ${r}`)}`, false], [`It should be ${M(`${r * r} + ${a}`)}`, false], [`It should be ${M(SH(r + a, r))}`, false]]),
    why:why(`Two cells: ${M(`${RAD(r)} × ${RAD(r)} = ${r}`)} and ${M(`${RAD(r)} × ${a} = ${SH(a, r)}`)}.`) });
}

/* ---------------- THE PAPERS ---------------- */
const PLANS = {
  roots:{
    sweet:[gRSq, gRBetween, gRSurd, gRUndo, gRSimp, gRBetween, gRSimp, gRExact, gREdge, gRSimp],
    mild:[gRSimp, gREntire, gRBetween, gRNone, gRExact, gRSteps, gRUndo, gRSimp, gRCompare, gRMis],
    medium:[gRSimp, gREntire, gRCompare, gRKBetween, gRSimp, gRExact, gRMis, gRUndo, gRBack, gRSimp],
    spicy:[gRSimp, gREntire, gRCompare, gRBack, gRKBetween, gRArea, gRCountX, gRMis, gRSimp, gRUndo]
  },
  add:{
    sweet:[gALike, gALike, gASimp, gALike, gAUnlike, gASimp, gALike, gAMis, gASimp, gALike],
    mild:[gASimp, lv => gALike(lv, { three:true }), gAPart, gASimp, gAUnlike, gAPart, gASimp, gAMis, gALike, gASimp],
    medium:[gASimp, gAPart, gAWhole, gAPerim, gANeg, gAMiss, gASimp, gAMis, gAPart, gAWhole],
    spicy:[gAFour, gAPerim, gAMiss, gANeg, gAFour, gAWhole, gAMis, gAFour, gAPart, gAMiss]
  },
  mul:{
    sweet:[gMMul, gMCoef, lv => gMMul(lv, { same:true }), gMDiv, gMRat, gMMul, gMCoef, gMDiv, gMRat, gMMis],
    mild:[gMMul, gMCoef, gMDiv, gMRat, gMHalf, gMArea, gMRat, gMCoef, gMMis, gMMul],
    medium:[gMCoef, gMRat, gMDiv, gMSq, gMThree, gMArea, gMRat, gMMis, gMHalf, gMMul],
    spicy:[gMRat, gMThree, gMBack, gMRat, gMTri, gMSq, gMMis, gMThree, gMBack, gMRat]
  },
  exp:{
    sweet:[gEOne, gETwo, gEOne, gEPsq, gEDos, gETwo, gEOne, gEMis, gETwo, gEPsq],
    mild:[gETwo, gEPsq, gEDos, gEOne, gETwo, gEMis, gEPsq, gEDos, gETwo, gEOne],
    medium:[gETwo, gEPsq, gEArea, gEDos, gEBack, gETwo, gEMis, gEOne, gEPsq, gEArea],
    spicy:[lv => gESp(lv, "psq2"), lv => gESp(lv, "dos2"), gEBack, lv => gESp(lv, "two2"), gEMis, lv => gESp(lv, "psqk"), gEBack, lv => gESp(lv, "three"), lv => gESp(lv, "psq2"), lv => gESp(lv, "two2")]
  }
};
/* Mixed: 2 + 2 + 3 + 3 */
const MIXP = {
  sweet:{ roots:[4, 1], add:[0, 2], mul:[0, 1, 4], exp:[0, 1, 3] },
  mild:{ roots:[0, 1], add:[0, 2], mul:[0, 3, 5], exp:[0, 1, 2] },
  medium:{ roots:[0, 2], add:[0, 2], mul:[1, 2, 3], exp:[0, 1, 4] },
  spicy:{ roots:[0, 2], add:[0, 2], mul:[0, 1, 4], exp:[0, 1, 2] }
};
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  let fns;
  if(CFG.scope === "mix"){ const m = MIXP[lv]; fns = [].concat(...["roots", "add", "mul", "exp"].map(k => m[k].map(i => PLANS[k][lv][i]))); }
  else fns = PLANS[CFG.scope][lv];
  return fns.map(fn => fn(lv)).map(it => { it.level = lv; return it; });
}
