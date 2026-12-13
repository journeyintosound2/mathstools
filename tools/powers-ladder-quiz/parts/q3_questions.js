
/* =====================================================================
   THE QUESTIONS
   A question that has a model carries the tool's own question object
   (so the board can always draw it), where its model stops before the
   answer is checked, and (on the many-ladders board) which labels to
   hide until then.
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const atLeast = (lv, k) => LVI[lv] >= LVI[k];
/* a fresh pick from a pool: tries until the key is new on this paper */
function fresh(make, keyOf){
  for(let t = 0; t < 300; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 50; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const freshPick = (pool, tag) => fresh(() => pick(pool), x => tag + JSON.stringify(x));

/* ---- one question = one item ---- */
const BOXES = { num:1, val:2, fid:2, rt:2, pw:1 };
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += BOXES[f.t]; });
  /* a listed wrong answer can never be the answer itself */
  (o.fields || []).forEach(f => {
    if(f.wrongs){ const seen = new Set([f.ans]); f.wrongs = f.wrongs.filter(x => x && Number.isFinite(x.v) && !seen.has(x.v) && seen.add(x.v)); }
    if(f.slips && f.t === "val") f.slips = f.slips.filter(x => x && !rvEq(x.v, f.ans));
    if(f.slips && f.t === "fid") f.slips = f.slips.filter(x => x && !(x.e[0] * f.ans[1] === f.ans[0] * x.e[1]));
    if(f.slips && f.t === "rt") f.slips = f.slips.filter(x => x && x.n >= 2 && !(x.n === f.ans.n && x.N === f.ans.N));
  });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
/* the model for a question, where it stops before the answer is checked, and what it hides until then */
function withModel(it, mq, stop, extra){
  if(!mq || !okQ(mq).ok) return it;
  return Object.assign(it, { mq, stop:stop || "last" }, extra || {});
}
const stopAt = (lv, sweet, rest) => lv === "sweet" ? sweet : rest;
/* multiple choice: the right answer and up to three distinct wrong ones, shuffled */
function mcOf(right, wrongs){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(opts.length < 4 && w != null && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => shuffle(opts.map(([h, ok]) => ({ h, ok:!!ok })));

/* fields */
const num = (ans, o) => Object.assign({ t:"num", ans, neg:ans < 0, wrongs:[] }, o || {});
const val = (ans, o) => Object.assign({ t:"val", ans, want:"any", slips:[] }, o || {});
const fid = (ans, o) => Object.assign({ t:"fid", ans:fr(ans[0], ans[1]), slips:[] }, o || {});
const rtF = (n, N, o) => Object.assign({ t:"rt", ans:{ n, N }, slips:[] }, o || {});
const pwF = (target, o) => Object.assign({ t:"pw", target, pb:null, neg:false, slips:[] }, o || {});   /* pb: the base the answer must use */
const slipV = (v, msg) => ({ v, msg });
/* frames in a line of maths */
const IDXF = (b, j) => `<span class="nw pwF">${thou(b)}<span class="pwBox">@F${j || 0}@</span></span>`;
const FIDF = (b, j) => `<span class="nw pwF">${thou(b)}<span class="fiBox">@F${j || 0}@</span></span>`;
const ansLine = qh => `${QX(qh)}${EQ}@F0@`;
const between = qh => `${QX(qh)}<span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`;
/* a value as the question shows it: a decimal for base 10, else a fraction */
const valQ = (b, n) => { const r = valOfRung(b, n); return M(b === 10 && n < 0 ? decOf(r) : valH(r, "frac")); };

/* masks for the many-ladders board: the labels that would read off the answer */
function maskUp(k){
  return sp => {
    let m;
    if((m = /^L0i(-?\d+)$/.exec(sp.id)) && Math.abs(+m[1]) > k) return null;
    if((m = /^v(-?\d+)$/.exec(sp.id)) && Math.abs(+m[1]) > k) return Object.assign({}, sp, { v:{ q:1 } });
    return sp;
  };
}
/* the ladder's value at the rung the answer is on reads "?" until the question is checked */
const maskVal = n => sp => sp.id === "v" + n ? Object.assign({}, sp, { v:{ q:1 } }) : sp;
const maskDown = sp => { const m = /^L1i(-?\d+)$/.exec(sp.id); return m && Math.abs(+m[1]) >= 2 ? null : sp; };

/* =====================================================================
   INDEX FORM (tabs 1 and 2: Down the ladder, Many ladders)
   ===================================================================== */
const VAL_POOL = {
  sweet:[[2, -1], [2, -2], [2, -3], [3, -1], [3, -2], [10, -1], [10, -2], [5, -1], [4, -1]],
  mild:[[2, -4], [2, -5], [3, -3], [5, -2], [4, -2], [6, -2], [3, -4], [7, -2], [10, -3]],
  medium:[[2, -6], [5, -3], [4, -3], [7, -2], [3, -5], [9, -2], [8, -2], [6, -3], [10, -4]],
  spicy:[[2, -7], [4, -4], [5, -4], [12, -2], [3, -5], [7, -3], [9, -3], [11, -2], [10, -5]]
};
/* the value of b⁻ⁿ (as a fraction; base 10 as a decimal from Mild) */
function gVal(lv, ten){
  const pool = VAL_POOL[lv].filter(([b]) => ten ? b === 10 : b !== 10);
  const [b, n] = freshPick(pool.length ? pool : VAL_POOL[lv], "val");
  const P = valOfRung(b, -n).p, ans = rv(1n, P), dec = b === 10 && atLeast(lv, "mild");
  const it = item({ cat:"pl-neg", q:dec ? `Write ${PWQ(b, n)} as a decimal.` : `Work out ${PWQ(b, n)}.${b === 10 ? "" : " Write it as a fraction."}`, lines:[ansLine(powH(b, n, true))],
    fields:[val(ans, { want:dec ? "dec" : "any", slips:[
      slipV(rv(-P), `A negative index doesn't make a negative number: ${PWQ(b, n)} is ${word(-n)} rung${n === -1 ? "" : "s"} <b>below the ground</b>, still more than 0.`),
      slipV(rv(BigInt(b * n)), `${PWQ(b, n)} isn't ${b} × (−${-n}): the index counts rungs, and each rung down divides by ${b}.`),
      slipV(rv(P), `${M(thou(P))} is ${PWQ(b, -n)}, ${word(-n)} rung${n === -1 ? "" : "s"} <b>above</b> the ground. ${PWQ(b, n)} is the mirror rung below: 1 over that.`),
      slipV(rv(1n, BigInt(b * -n)), `Each rung down divides by ${b} again: that's ${M(`1 ÷ ${Array(-n).fill(b).join(" ÷ ")}`)}, not 1 ÷ (${b} × ${-n}).`)] })],
    why:why(`${PWQ(b, n)} = ${M(hf("1", powH(b, -n, true), "sm"))} = ${M(dec ? decOf(ans) : valH(ans, "frac"))}: ${word(-n)} rung${n === -1 ? "" : "s"} below the ground, ÷ ${b} each time from 1: ${M(chainTxt(b, 0, n))}.`) });
  return withModel(it, { tab:1, kind:"value", b, n }, "ground");
}
/* the values met going from rung a to rung b, as text */
function chainTxt(B, a, b){ const d = b > a ? 1 : -1, out = []; for(let n = a; n !== b + d; n += d) out.push(rungV(B, n, B === 10 ? "dec" : "frac")); return out.length > 6 ? out.slice(0, 3).join(" → ") + " → … → " + out.slice(-1) : out.join(" → "); }

/* the ground rung */
function gZero(lv){
  if(lv === "sweet"){
    const b = freshPick([2, 3, 5, 10, 4, 6], "z0");
    const it = item({ cat:"pl-zero", q:`Work out ${PWQ(b, 0)}.`, lines:[ansLine(powH(b, 0, true))],
      fields:[num(1, { wrongs:[{ v:0, msg:`${PWQ(b, 0)} isn't 0: it's the ground rung, ${b} ÷ ${b} = 1.` }, { v:b, msg:`${M(thou(b))} is ${PWQ(b, 1)}, one rung up. ${PWQ(b, 0)} is one rung down from there: ${b} ÷ ${b} = 1.` }] })],
      why:why(`Down the ladder each rung is ÷ ${b}: ${M(`${PWQ(b, 1)} = ${b}`)}, and one rung lower is ${b} ÷ ${b} = 1. So ${M(`${powH(b, 0, true)} = 1`)}: the ground rung.`) });
    return withModel(it, { tab:1, kind:"ground", b, n:0 }, "down");
  }
  if(lv === "mild"){
    const [a, c] = freshPick([[4, 9], [7, 3], [5, 12], [10, 2], [6, 8]], "z1");
    return item({ cat:"pl-zero", q:`Work out ${M(`${powH(a, 0, true)} + ${powH(c, 0, true)}`)}.`, lines:[ansLine(`${powH(a, 0, true)}<span class="op">+</span>${powH(c, 0, true)}`)],
      fields:[num(2, { wrongs:[{ v:0, msg:`Each one is the ground rung of its ladder: ${M(`${powH(a, 0, true)} = 1`)} and ${M(`${powH(c, 0, true)} = 1`)}.` }, { v:a + c, msg:`The index 0 makes each power 1, not the base: 1 + 1.` }, { v:1, msg:`There are two powers, and each is 1: 1 + 1.` }] })],
      why:why(`Every base to the power 0 is 1 (the ground rung): ${M(`1 + 1 = 2`)}.`) });
  }
  const [c, b] = freshPick([[6, 2], [5, 3], [8, 10], [3, 7], [9, 4]], "z2");
  return item({ cat:"pl-zero", q:`Work out ${M(`${c} × ${powH(b, 0, true)}`)}.`, lines:[ansLine(`${c}<span class="op">×</span>${powH(b, 0, true)}`)],
    fields:[num(c, { wrongs:[{ v:1, msg:`The index 0 belongs to the ${b} only: ${M(`${powH(b, 0, true)} = 1`)}, and ${c} × 1 = ${c}.` }, { v:0, msg:`${M(`${powH(b, 0, true)} = 1`)}, not 0: so it's ${c} × 1.` }, { v:c * b, msg:`${M(`${powH(b, 0, true)} = 1`)}, not ${b}: ${c} × 1 = ${c}.` }] })],
    why:why(`The power 0 belongs to the ${b} it touches: ${M(`${powH(b, 0, true)} = 1`)}, so ${M(`${c} × ${powH(b, 0, true)} = ${c} × 1 = ${c}`)}.`) });
}

/* a number as a power: 1/8 = 2^□ (a frame), typed at Medium */
function gToPow(lv, ten){
  const pool = VAL_POOL[lv].filter(([b]) => ten ? b === 10 : b !== 10);
  const [b, n] = freshPick(pool.length ? pool : VAL_POOL[lv], "tp");
  const P = valOfRung(b, -n).p, shown = valQ(b, n);
  const why0 = `${M(thou(P))} = ${PWQ(b, -n)}, ${word(-n)} rung${n === -1 ? "" : "s"} up the ladder of ${b}, so ${shown} is the mirror rung, ${word(-n)} below the ground: ${M(`${b === 10 ? decOf(valOfRung(b, n)) : hf("1", thou(P), "sm")} = ${hf("1", powH(b, -n, true), "sm")} = ${powH(b, n, true)}`)}.`;
  if(atLeast(lv, "medium")){
    const it = item({ cat:"pl-pow", q:`Write ${shown} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}@F0@`],
      fields:[pwF(pmPow(b, [n, 1]), { pb:b, slips:[{ pm:pmPow(b, [-n, 1]), msg:`That's ${M(thou(P))}, above the ground. ${shown} is less than 1, so the index is negative.` }] })], why:why(why0) });
    return withModel(it, { tab:1, kind:"topow", b, n }, "ladder");
  }
  const it = item({ cat:"pl-pow", q:`Write ${shown} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}${IDXF(b)}`],
    fields:[num(n, { neg:true, wrongs:[{ v:-n, msg:`${PWQ(b, -n)} = ${thou(P)}, above the ground. ${shown} is less than 1, so it's below the ground: a negative index.` }, { v:0, msg:`${PWQ(b, 0)} = 1, the ground rung. ${shown} is below it.` }] })],
    why:why(why0) });
  return withModel(it, { tab:1, kind:"topow", b, n }, "ladder");
}
/* two different ways, each with a negative index (Spicy, typed) */
function gToPow2(){
  const [r, e] = freshPick([[2, -6], [3, -4], [2, -4], [2, -8], [3, -6], [10, -6], [5, -4], [2, -12]], "tp2");
  const P = valOfRung(r, -e).p, target = pmPow(r, [e, 1]), shown = valQ(r, e);
  const fam = FAMILY[r].filter(B => -e % powK(r, B) === 0).concat([Number(P)]);
  return item({ cat:"pl-pow", q:`Write ${shown} as a power with a negative index in <b>two different ways</b>.`, lines:[`${QX(shown)}${EQ}@F0@${EQ}@F1@`],
    fields:[pwF(target, { neg:true }), pwF(target, { neg:true, other:0 })],
    why:why(`${M(thou(P))} = ${listAnd(fam.map(B => PWQ(B, -e / powK(r, B))))}, so ${shown} = ${listAnd(fam.map(B => PWQ(B, e / powK(r, B))))}: the mirror rung on each ladder. Any two of these.`) });
}

/* one number, many bases: 64 = 2⁶, so 64 = 4^□ (= 8^□) */
const MANY_POOL = { sweet:[[2, 6], [2, 4], [3, 4], [10, 4], [2, 8]], mild:[[2, 6], [2, 12], [3, 6], [10, 6], [2, 8], [5, 4]], medium:[[2, 12], [3, 6], [10, 6], [2, 6], [5, 6]], spicy:[[2, 12], [3, 6], [10, 6], [2, 6]] };
function gMany(lv){
  const [r, e] = freshPick(MANY_POOL[lv], "many");
  const bases = FAMILY[r].filter(B => e % powK(r, B) === 0);
  const others = bases.slice(1, lv === "sweet" ? 2 : 3), N = valOfRung(r, e).p;
  const given = lv === "sweet" || lv === "mild";
  const lines = [`${QX(thou(N))}${EQ}` + others.map((B, i) => IDXF(B, i)).join(EQ)];
  const it = item({ cat:"pl-many", q:given ? `${M(`${thou(N)} = ${powH(r, e, true)}`)}. Write ${thou(N)} as a power of ${listAnd(others.map(String))}.` : `Write ${thou(N)} as a power of ${listAnd(others.map(String))}.`,
    lines, fields:others.map(B => num(e / powK(r, B), { wrongs:[{ v:e, msg:`${PWQ(B, e)} is far bigger than ${thou(N)}: each rung of ${B} is ${word(powK(r, B))} rungs of ${r}, so the index is ${e} ÷ ${powK(r, B)}.` }, { v:e - powK(r, B), msg:`Each rung of ${B} is ${word(powK(r, B))} rungs of ${r}: divide, ${e} ÷ ${powK(r, B)}.` }] })),
    why:why(`${M(`${thou(N)} = ${powH(r, e, true)}`)}. ` + others.map(B => `${M(`${B} = ${powH(r, powK(r, B), true)}`)}, so each rung of ${B} is ${word(powK(r, B))} rungs of ${r}: ${M(`${e} ÷ ${powK(r, B)} = ${e / powK(r, B)}`)}, and ${M(`${thou(N)} = ${powH(B, e / powK(r, B), true)}`)}.`).join(" ")) });
  return withModel(it, { tab:2, kind:"same", r, e, bases:bases.slice(0, 3) }, "find");
}
/* below the ground, two bases: 1/16 = 2^□ = 4^□ */
function gFind(lv){
  const [r, e] = freshPick(lv === "mild" ? [[2, -4], [3, -2], [2, -6], [10, -2], [3, -4]] : [[2, -6], [3, -4], [10, -4], [2, -8], [5, -2], [10, -6]], "find");
  const bases = FAMILY[r].filter(B => -e % powK(r, B) === 0 && B !== r).slice(0, 1).concat([]);
  const B = bases[0], k = powK(r, B), N = valOfRung(r, -e).p, shown = valQ(r, e);
  const it = item({ cat:"pl-neg", q:`Write ${shown} as a power of ${r} and as a power of ${B}.`, lines:[`${QX(shown)}${EQ}${IDXF(r, 0)}${EQ}${IDXF(B, 1)}`],
    fields:[num(e, { neg:true, wrongs:[{ v:-e, msg:`${PWQ(r, -e)} = ${thou(N)}, above the ground: ${shown} is less than 1, so the index is negative.` }] }),
      num(e / k, { neg:true, wrongs:[{ v:-e / k, msg:`${PWQ(B, -e / k)} = ${thou(N)}, above the ground: the index on the ${B}-ladder is negative too.` }, { v:e, msg:`Each rung of ${B} is ${word(k)} rungs of ${r}: ${e} ÷ ${k}.` }] })],
    why:why(`${M(`${thou(N)} = ${powH(r, -e, true)} = ${powH(B, -e / k, true)}`)}, so its mirror below the ground is ${M(`${b10(r, e)} = ${powH(r, e, true)} = ${powH(B, e / k, true)}`)}: each rung of ${B} is ${word(k)} rungs of ${r}.`) });
  return withModel(it, { tab:2, kind:"find", r, e, bases:FAMILY[r].filter(B2 => -e % powK(r, B2) === 0).slice(0, 3) }, "find");
}
const b10 = (b, n) => b === 10 && n < 0 ? decOf(valOfRung(b, n)) : valH(valOfRung(b, n), "frac");

/* change the base: 4⁵ = 2^□ (up) or 2⁹ = 8^□ (down); Spicy between two bases of one family */
function gChange(lv){
  if(lv === "spicy"){
    const [r, B1, B2, x] = freshPick([[2, 16, 8, 3], [2, 8, 16, 4], [3, 27, 9, 2], [2, 4, 8, 6], [2, 8, 4, 2], [3, 9, 27, 3], [2, 16, 4, 3], [10, 100, 1000, 3], [2, 4, 16, -4], [3, 9, 27, -6]], "chx");
    const k1 = powK(r, B1), k2 = powK(r, B2), e = x * k1, y = e / k2;
    return item({ cat:"pl-change", q:`Write ${PWQ(B1, x)} as a power of ${B2}.`, lines:[`${QX(powH(B1, x, true))}${EQ}${IDXF(B2)}`],
      fields:[num(y, { neg:y < 0, wrongs:[{ v:x, msg:`${B1} and ${B2} are different bases, so the index changes: through ${r}, ${M(`${B1} = ${powH(r, k1, true)}`)} and ${M(`${B2} = ${powH(r, k2, true)}`)}.` }, { v:x * k1, msg:`${M(`${powH(B1, x, true)} = ${powH(r, e, true)}`)}: that's the power of ${r}. Now each rung of ${B2} is ${word(k2)} rungs of ${r}.` }] })],
      why:why(`Go through ${r}: ${M(`${powH(B1, x, true)} = (${powH(r, k1, true)})${supH(x)} = ${powH(r, e, true)}`)}, and ${M(`${B2} = ${powH(r, k2, true)}`)}, so ${M(`${e} ÷ ${k2} = ${y}`)}: ${M(`${powH(B1, x, true)} = ${powH(B2, y, true)}`)}.`) });
  }
  const up = lv === "sweet" || Math.random() < .55;
  if(up){
    const [r, B, n] = freshPick(lv === "sweet" ? [[2, 4, 3], [2, 4, 2], [3, 9, 2], [2, 8, 2], [10, 100, 2]] : lv === "mild" ? [[2, 4, 5], [2, 8, 3], [3, 9, 3], [2, 4, 4], [10, 100, 3], [2, 16, 2]]
      : [[2, 4, -3], [3, 9, -2], [2, 8, -2], [2, 4, 6], [10, 100, -2], [5, 25, 3], [2, 16, -2]], "chu");
    const k = powK(r, B), e = n * k;
    const it = item({ cat:"pl-change", q:`Write ${PWQ(B, n)} as a power of ${r}.`, lines:[`${QX(powH(B, n, true))}${EQ}${IDXF(r)}`],
      fields:[num(e, { neg:e < 0, wrongs:[{ v:n, msg:`Keeping the index ${n} gives ${PWQ(r, n)}, far smaller: each rung of ${B} is ${word(k)} rungs of ${r}.` }, { v:n + k, msg:`The rungs multiply, they don't add: ${word(Math.abs(n))} rungs of ${B}, each ${word(k)} rungs of ${r}, is ${n} × ${k}.` }] })],
      why:why(`${M(`${B} = ${powH(r, k, true)}`)}, so each rung of ${B} is ${word(k)} rungs of ${r}: ${M(`${powH(B, n, true)} = (${powH(r, k, true)})${supH(n)} = ${powH(r, e, true)}`)} (${n} × ${k} = ${e}).`) });
    const climb = `${n > 0 ? "Up" : "Down"} the ${B}-ladder ${word(Math.abs(n))} rungs. The ${r}-ladder goes ${word(k)} rungs for each one: how many rungs of ${r} is that?`;
    return withModel(it, { tab:2, kind:"change", r, B, n, dir:"up" }, "climb", { maskF:maskUp(k), mask:{ tip:{ climb } } });
  }
  const [r, B, e] = freshPick(lv === "mild" ? [[2, 8, 9], [2, 4, 8], [3, 9, 6], [2, 8, 6], [10, 100, 6]] : [[2, 8, 12], [3, 27, 6], [2, 16, 8], [10, 1000, 6], [2, 4, 10], [5, 25, 6]], "chd");
  const k = powK(r, B), y = e / k;
  const it = item({ cat:"pl-change", q:`Write ${PWQ(r, e)} as a power of ${B}.`, lines:[`${QX(powH(r, e, true))}${EQ}${IDXF(B)}`],
    fields:[num(y, { wrongs:[{ v:e, msg:`${PWQ(B, e)} is far bigger: each rung of ${B} is ${word(k)} rungs of ${r}, so divide.` }, { v:e - k, msg:`Each rung of ${B} is ${word(k)} rungs of ${r}: divide, ${e} ÷ ${k}.` }] })],
    why:why(`${M(`${B} = ${powH(r, k, true)}`)}, so ${word(k)} rungs of ${r} make one rung of ${B}: ${M(`${e} ÷ ${k} = ${y}`)}, and ${M(`${powH(r, e, true)} = ${powH(B, y, true)}`)}.`) });
  return withModel(it, { tab:2, kind:"change", r, B, e, dir:"down" }, "climb", { maskF:maskDown });
}

/* up and down the ladder: 2⁵ × 2⁻³ = 2^□ (Sweet), the value (Medium), different bases (Spicy) */
function gMove(lv){
  if(lv === "spicy"){
    const [b, m, B, k, op] = freshPick([[2, 4, 4, -3, "×"], [3, 2, 9, -2, "×"], [2, 3, 8, -2, "×"], [2, -1, 4, 2, "÷"], [3, 5, 27, 2, "÷"], [2, 5, 16, 2, "÷"], [10, 2, 100, -2, "×"], [5, -2, 25, -1, "÷"]], "mvx");
    const K = powK(b, B), e = op === "×" ? m + k * K : m - k * K;
    return item({ cat:"pl-move", q:`Write as a single power of ${b}.`, lines:[`${QX(`${powH(b, m, true)}<span class="op">${op}</span>${powH(B, k, true)}`)}${EQ}${IDXF(b)}`],
      fields:[num(e, { neg:true, wrongs:[{ v:op === "×" ? m + k : m - k, msg:`${B} isn't ${b}: first write ${M(`${powH(B, k, true)} = ${powH(b, k * K, true)}`)} (${B} = ${powH(b, K, true)}).` }] })],
      why:why(`${M(`${B} = ${powH(b, K, true)}`)}, so ${M(`${powH(B, k, true)} = ${powH(b, k * K, true)}`)}. Then ${M(`${powH(b, m, true)} ${op} ${powH(b, k * K, true)} = ${powH(b, e, true)}`)} (${m} ${op === "×" ? "+" : "−"} ${k * K < 0 ? `(${k * K})` : k * K} = ${e}).`) });
  }
  const q = fresh(() => { const q0 = makeQ(genSet(), 1, "move"); if(q0.kind !== "move") return null;
    const e = q0.op === "×" ? q0.m + q0.k : q0.m - q0.k;
    if(lv === "sweet" && (![2, 3].includes(q0.b) || e < -2 || Math.abs(q0.m) > 5)) return null;
    if(lv === "medium" && (e > 3 || e < -3 || ![2, 3, 5, 10].includes(q0.b))) return null;
    return okQ(q0).ok ? q0 : null; }, q0 => "mv" + qText(q0));
  const e = q.op === "×" ? q.m + q.k : q.m - q.k, b = q.b;
  const head = `${powH(b, q.m, true)}<span class="op">${q.op}</span>${powH(b, q.k, true)}`;
  const law = `${q.m} ${q.op === "×" ? "+" : "−"} ${q.k < 0 ? `(${q.k})` : q.k} = ${e}`;
  if(lv === "medium"){
    const r = valOfRung(b, e), ans = rv(r.p, r.q);
    const it = item({ cat:"pl-move", q:`Work out the value.${e < 0 && b !== 10 ? " Write it as a fraction." : ""}`, lines:[`${QX(head)}${EQ}@F0@`],
      fields:[val(ans, { slips:e < 0 ? [slipV(rv(-(valOfRung(b, -e).p)), `A negative index isn't a negative value: ${PWQ(b, e)} is below the ground, more than 0.`), slipV(rv(valOfRung(b, -e).p), `The law gives ${PWQ(b, e)}: below the ground, so it's 1 over ${thou(valOfRung(b, -e).p)}.`)]
        : [slipV(rv(1n, valOfRung(b, e).p), `The law gives ${PWQ(b, e)}: above the ground, a whole number. Check the sign of each index.`)] })],
      why:why(`On the ladder: start on ${PWQ(b, q.m)}, then ${q.op === "×" ? (q.k > 0 ? "up" : "down") : (q.k > 0 ? "down" : "up")} ${word(Math.abs(q.k))} rung${Math.abs(q.k) === 1 ? "" : "s"}. The law: ${M(law)}, so it's ${M(`${powH(b, e, true)} = ${b10(b, e)}`)}.`) });
    return withModel(it, q, "ladder", { maskF:maskVal(e) });
  }
  const it = item({ cat:"pl-move", q:`Write as a single power of ${b}.`, lines:[`${QX(head)}${EQ}${IDXF(b)}`],
    fields:[num(e, { neg:true, wrongs:[{ v:q.m * q.k, msg:`Multiplying powers adds the indices (rungs up or down): ${law}, not ${q.m} × ${q.k}.` }, { v:q.op === "×" ? q.m - q.k : q.m + q.k, msg:`Check the direction: ${q.op === "×" ? "× is the index added" : "÷ is the index taken away"}, so ${law}.` }] })],
    why:why(`Start on ${PWQ(b, q.m)} and move ${word(Math.abs(e - q.m))} rung${Math.abs(e - q.m) === 1 ? "" : "s"} ${e > q.m ? "up" : "down"}: ${M(law)}, so it's ${PWQ(b, e)}.`) });
  return withModel(it, q, "ladder");
}
/* two ways, one answer: 2³ ÷ 2⁵ as a value */
function gTwo(lv){
  const q = fresh(() => { const q0 = makeQ(genSet(), 1, "two"); if(q0.kind !== "two" || ![2, 3, 5, 10].includes(q0.b) || q0.k - q0.m > 3) return null; return okQ(q0).ok ? q0 : null; }, q0 => "two" + qText(q0));
  const b = q.b, e = q.m - q.k, r = valOfRung(b, e), ans = rv(r.p, r.q), P = valOfRung(b, -e).p;
  const it = item({ cat:"pl-move", q:`Work out the value.${b === 10 ? "" : " Write it as a fraction."}`, lines:[`${QX(`${powH(b, q.m, true)}<span class="op">÷</span>${powH(b, q.k, true)}`)}${EQ}@F0@`],
    fields:[val(ans, { slips:[slipV(rv(-P), `A negative index isn't a negative value: the answer is below the ground, more than 0.`), slipV(rv(P), `Upside down: ${word(q.k)} ${b}s underneath and ${word(q.m)} on top, so ${word(-e)} are left <b>underneath</b>.`)] })],
    why:why(`On the ladder: ${word(q.k)} rungs down from ${PWQ(b, q.m)} lands on ${PWQ(b, e)}. As factors: ${word(q.m)} ${b}s pair off and ${word(-e)} are left underneath. Both say ${M(`${hf("1", powH(b, -e, true), "sm")} = ${b10(b, e)}`)}.`) });
  return withModel(it, q, stopAt(lv, "move", "ladder"));
}

/* which is bigger? */
function gCmp(lv){
  if(lv === "spicy"){
    const sets = [[[2, -3], [3, -2], [4, -2], [10, -1]], [[2, 5], [3, 3], [5, 2], [6, 2]], [[2, -4], [3, -3], [5, -2], [10, -1]], [[2, 10], [10, 3], [3, 6], [5, 4]], [[2, -5], [3, -3], [6, -2], [10, -2]]];
    const S0 = freshPick(sets, "cmpS"), vals = S0.map(([b, n]) => valOfRung(b, n));
    let bi = 0; vals.forEach((v, i) => { if(ratLt(vals[bi], v)) bi = i; });
    return item({ cat:"pl-cmp", q:`Which is the <b>biggest</b>?`, mcMath:true, mcRow:true,
      mc:shuffle(S0.map(([b, n], i) => ({ h:PWQ(b, n), ok:i === bi }))),
      why:why(`As values: ${listAnd(S0.map(([b, n], i) => M(`${powH(b, n, true)} = ${b10(b, n)}`)))}. The biggest is ${PWQ(S0[bi][0], S0[bi][1])}.${S0.some(x => x[1] < 0) ? " Below the ground, a bigger base gives a smaller value." : ""}`) });
  }
  const pairs = lv === "sweet" ? [[[2, 5], [3, 3]], [[2, 4], [3, 3]], [[3, 2], [2, 3]], [[2, 6], [5, 3]], [[3, 4], [5, 3]]]
    : lv === "mild" ? [[[2, -4], [3, -3]], [[3, -2], [2, -3]], [[2, 7], [5, 3]], [[2, -5], [3, -3]], [[4, 3], [3, 4]]]
    : [[[2, 10], [10, 3]], [[2, -10], [10, -3]], [[3, 5], [5, 3]], [[2, -6], [4, -3]], [[2, 7], [5, 3]], [[3, -4], [4, -3]]];
  const [A, C] = shuffle(freshPick(pairs, "cmp")), vA = valOfRung(A[0], A[1]), vC = valOfRung(C[0], C[1]);
  const big = ratLt(vC, vA) ? "A" : ratLt(vA, vC) ? "C" : "=";
  return item({ cat:"pl-cmp", q:`Which is bigger?`, mcMath:true, mcRow:true,
    mc:[{ h:PWQ(A[0], A[1]), ok:big === "A" }, { h:PWQ(C[0], C[1]), ok:big === "C" }, { h:`<span class="wd">They are equal</span>`, ok:big === "=" }],
    why:why(`${M(`${powH(A[0], A[1], true)} = ${b10(A[0], A[1])}`)} and ${M(`${powH(C[0], C[1], true)} = ${b10(C[0], C[1])}`)}, so ${big === "=" ? "they are equal" : PWQ(...(big === "A" ? A : C)) + " is bigger"}.${(A[1] < 0 || C[1] < 0) ? " Below the ground the values are fractions: a bigger number underneath is a smaller value." : A[0] > C[0] && big === "C" || C[0] > A[0] && big === "A" ? " The bigger base isn't always the bigger number." : ""}`) });
}

/* spot the mistake */
function gMis(lv){
  const n = who();
  if(lv === "sweet"){
    if(Math.random() < .5){
      const [b, e] = freshPick([[2, 3], [3, 2], [10, 2], [2, 4], [5, 2]], "misS");
      const P = valOfRung(b, e).p;
      return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, -e, true)} = −${thou(P)}`)}. What is ${PWQ(b, -e)} really?`, mcMath:true, mcRow:true,
        mc:mcOf(M(valH(rv(1n, P), "frac")), [M("−" + thou(P)), M("−" + b * e), M(thou(P))]),
        why:why(`A negative index counts rungs <b>below the ground</b>, not a negative number: ${M(`${powH(b, -e, true)} = ${hf("1", powH(b, e, true), "sm")} = ${valH(rv(1n, P), "frac")}`)}, still more than 0.`) });
    }
    const b = freshPick([5, 7, 9, 3, 8], "misZ");
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, 0, true)} = 0`)}. What is ${PWQ(b, 0)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M("1"), [M("0"), M(String(b)), M(hf("1", String(b), "sm"))]),
      why:why(`${PWQ(b, 0)} is the ground rung: one rung below ${M(`${powH(b, 1, true)} = ${b}`)} is ${b} ÷ ${b} = 1.`) });
  }
  if(lv === "mild"){
    const [r, B, x] = freshPick([[2, 4, 5], [3, 9, 4], [2, 8, 3], [10, 100, 3], [2, 4, 6]], "misK");
    const k = powK(r, B);
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(B, x, true)} = ${powH(r, x, true)}`)}, because ${M(`${B} = ${powH(r, k, true)}`)}. What should it be?`, mcMath:true, mcRow:true,
      mc:mcOf(PWQ(r, x * k), [PWQ(r, x), PWQ(r, x + k), PWQ(r, Math.pow(x, k))]),
      why:why(`Each rung of ${B} is ${word(k)} rungs of ${r}, so ${word(x)} rungs of ${B} is ${x} × ${k} = ${x * k} rungs of ${r}: ${M(`${powH(B, x, true)} = ${powH(r, x * k, true)}`)}. Keeping the index ${x} gives a much smaller number.`) });
  }
  if(lv === "medium"){
    const [A, C] = freshPick([[[2, 7], [5, 3]], [[3, 5], [5, 3]], [[2, 10], [10, 3]], [[2, 9], [7, 3]]], "misB");
    const vA = valOfRung(...A).p, vC = valOfRung(...C).p;
    return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(C[0], C[1], true)} &gt; ${powH(A[0], A[1], true)}`)}, because ${C[0]} is the bigger base. Is ${n} right?`, mcRow:false,
      mc:mcFixed([[`No: ${M(`${powH(A[0], A[1], true)} = ${thou(vA)}`)} is bigger than ${M(`${powH(C[0], C[1], true)} = ${thou(vC)}`)}`, true], [`Yes: the bigger base always gives the bigger number`, false],
        [`Yes: ${M(`${powH(C[0], C[1], true)} = ${C[0] * C[1]}`)} and ${M(`${powH(A[0], A[1], true)} = ${A[0] * A[1]}`)}`, false], [`They are equal`, false]]),
      why:why(`Work them out: ${M(`${powH(A[0], A[1], true)} = ${thou(vA)}`)} and ${M(`${powH(C[0], C[1], true)} = ${thou(vC)}`)}. More rungs can beat a bigger base: ${PWQ(A[0], A[1])} is bigger.`) });
  }
  const [b, e] = freshPick([[2, 3], [3, 2], [10, 2], [5, 2]], "misN");
  return item({ cat:"pl-mis", q:`${n} says ${M(`${powH(b, -e - 1, true)} &gt; ${powH(b, -e, true)}`)}, because ${e + 1} is more than ${e}. Is ${n} right?`, mcRow:false,
    mc:mcFixed([[`No: ${M(`${powH(b, -e - 1, true)} = ${b10(b, -e - 1)}`)} is smaller than ${M(`${powH(b, -e, true)} = ${b10(b, -e)}`)}`, true], [`Yes: a bigger index always gives a bigger number`, false],
      [`Yes: ${M(`${powH(b, -e - 1, true)} = −${thou(valOfRung(b, e + 1).p)}`)} and ${M(`${powH(b, -e, true)} = −${thou(valOfRung(b, e).p)}`)}`, false], [`They are equal: both are below the ground`, false]]),
    why:why(`${PWQ(b, -e - 1)} is one rung <b>further down</b> than ${PWQ(b, -e)}: ÷ ${b} again. ${M(`${b10(b, -e - 1)} &lt; ${b10(b, -e)}`)}.`) });
}

/* working backwards: find the index */
function gBack(lv){
  if(lv === "spicy" && Math.random() < .6){
    const [B, r2, e] = freshPick([[27, 9, 6], [8, 2, -12], [4, 8, 4], [9, 27, 2], [100, 1000, -2], [16, 4, 6], [25, 125, -2]], "bkS");
    const R0 = rootOf(B).r, kB = powK(R0, B), kr = powK(R0, r2), total = e * kr, x = total / kB;
    return item({ cat:"pl-back", q:`Find ${M(LV("n"))}.`, lines:[`<span class="nw">${thou(B)}<span class="sp"><i class="lv">n</i></span></span>${EQ}${QX(powH(r2, e, true))}`, `${M(LV("n"))}${EQ}@F0@`],
      fields:[num(x, { neg:x < 0, wrongs:[{ v:e, msg:`The bases are different: write both as powers of ${R0} first.` }, { v:total, msg:`${M(`${thou(r2)}${supH(e)} = ${powH(R0, total, true)}`)}, but the left side is ${thou(B)} to the power ${M(LV("n"))}, and ${M(`${thou(B)} = ${powH(R0, kB, true)}`)}: divide by ${kB}.` }] })],
      why:why(`As powers of ${R0}: ${M(`${thou(r2)}${supH(e)} = ${powH(R0, total, true)}`)} (${kr === 1 ? "it is already a power of " + R0 : `${thou(r2)} = ${powH(R0, kr, true)}`}), and ${M(`${thou(B)} = ${powH(R0, kB, true)}`)}, so the left side is ${R0} to the power ${kB}${M(LV("n"))}. Then ${M(`${kB}${LV("n")} = ${total}`)}, so ${M(`${LV("n")} = ${x}`)}.`) });
  }
  const [b, n] = freshPick(lv === "mild" ? [[2, -5], [3, -4], [10, -3], [2, -6], [5, -3]] : lv === "medium" ? [[4, -3], [2, -7], [10, -4], [6, -2], [3, -5], [9, -2]] : [[4, -4], [2, -9], [10, -5], [7, -3], [12, -2]], "bk");
  const shown = valQ(b, n), P = valOfRung(b, -n).p;
  const it = item({ cat:"pl-back", q:`Find ${M(LV("n"))}.`, lines:[`<span class="nw">${b}<span class="sp"><i class="lv">n</i></span></span>${EQ}${QX(shown)}`, `${M(LV("n"))}${EQ}@F0@`],
    fields:[num(n, { neg:true, wrongs:[{ v:-n, msg:`${PWQ(b, -n)} = ${thou(P)}, above the ground. ${shown} is less than 1: a negative index.` }] })],
    why:why(`${M(`${thou(P)} = ${powH(b, -n, true)}`)}, so ${shown} is its mirror below the ground: ${M(`${powH(b, n, true)}`)}, and ${M(`${LV("n")} = ${n}`)}.`) });
  return lv === "mild" ? withModel(it, { tab:1, kind:"topow", b, n }, "ladder") : it;
}

/* in context: halving (Spicy) */
function gCtx(){
  const c = pick([
    { b:2, n:rnd(4, 7), t:n => `A square of paper is cut in half. One of the halves is cut in half again, and so on. After ${word(n)} cuts, what part of the square is the smallest piece?` },
    { b:10, n:rnd(3, 5), t:n => `A photo is shrunk to a tenth of its size. That copy is shrunk to a tenth again, and so on. After ${word(n)} shrinks, how big is the last copy compared with the photo?` },
    { b:2, n:rnd(4, 6), t:n => `In a puzzle game, round 1 lasts 1 minute, and every round after that lasts half as long as the one before. How long is round ${n + 1}, in minutes?` }]);
  const P = valOfRung(c.b, c.n).p, ans = rv(1n, P);
  const fs = c.b === 10 ? "as a decimal" : "as a fraction";
  return item({ cat:"pl-ctx", q:`${c.t(c.n)} Write it as a power of ${c.b}, then ${fs}.`,
    lines:[`<span class="whenL">as a power</span>${IDXF(c.b, 0)}`, `<span class="whenL">${fs}</span>@F1@`],
    fields:[num(-c.n, { neg:true, wrongs:[{ v:c.n, msg:`It gets smaller each time: below the ground, so the index is negative.` }] }), val(ans, { want:c.b === 10 ? "dec" : "any", slips:[slipV(rv(-P), `A size is never negative: below the ground is still more than 0.`)] })],
    why:why(`Each step is ÷ ${c.b}: ${word(c.n)} rungs below the ground. ${M(`${powH(c.b, -c.n, true)} = ${hf("1", powH(c.b, c.n, true), "sm")} = ${b10(c.b, -c.n)}`)}.`) });
}

/* =====================================================================
   FRACTIONAL INDICES (tab 4: Between the rungs)
   ===================================================================== */
const ROOT_POOL = { sweet:[[4, 2], [9, 2], [16, 2], [25, 2], [8, 3], [27, 3], [100, 2], [36, 2]], mild:[[49, 2], [64, 2], [81, 2], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]],
  medium:[[121, 2], [144, 2], [216, 3], [343, 3], [625, 4], [243, 5], [64, 6], [1000, 3]], spicy:[[169, 2], [512, 3], [729, 3], [1296, 4], [3125, 5], [729, 6], [196, 2]] };
const ROOTW = n => n === 2 ? "square root" : n === 3 ? "cube root" : n === 4 ? "fourth root" : n === 5 ? "fifth root" : "sixth root";
function gRoot(lv){
  const [b, n] = freshPick(ROOT_POOL[lv], "rt"), r = iroot(b, n);
  const it = item({ cat:"pl-root", q:`Work out ${PFQ(b, 1, n)}.`, lines:[ansLine(pow4H(b, 1, n))],
    fields:[num(r, { wrongs:[b % n ? null : { v:b / n, msg:`An index of ${M(hf("1", String(n), "sm"))} isn't dividing by ${n}: it's the ${ROOTW(n)}, the number that multiplied by itself ${timesW(n)} makes ${b}.` }, { v:b * n, msg:`That's ${b} × ${n}. ${PFQ(b, 1, n)} is the ${ROOTW(n)} of ${b}.` }, n === 2 ? { v:b * b, msg:`That's ${b}², two rungs up. ${PFQ(b, 1, 2)} is half a rung: the square root.` } : null].filter(Boolean) })],
    why:why(`${PFQ(b, 1, n)} = ${RTQ(b, n)} = ${r}, because ${M(Array(n).fill(r).join(" × ") + " = " + thou(b))}: ${word(n)} small steps of × ${r} make one rung of × ${thou(b)}.`) });
  return withModel(it, { tab:4, kind:"root", b, m:1, n, r }, stopAt(lv, "keep", "split"));
}
/* what does it mean? (Sweet) */
function gMeans(){
  const [b, n] = freshPick([[8, 3], [16, 2], [27, 3], [9, 2], [64, 3], [16, 4]], "mean");
  return item({ cat:"pl-root", q:`What does ${PFQ(b, 1, n)} mean?`, mcRow:false,
    mc:mcFixed([[`The ${ROOTW(n)} of ${b}: ${RTQ(b, n)}`, true], [`${b} ÷ ${n}`, false], [`${b} × ${M(hf("1", String(n), "sm"))}`, false], [`${M(hf("1", powH(b, n, true), "sm"))}`, false]]),
    why:why(`${word(n)} small steps make one rung of the ladder of ${b}, so ${M(Array(n).fill(pow4H(b, 1, n)).join(" × ") + ` = ${b}`)}: ${PFQ(b, 1, n)} is the number that, multiplied by itself ${timesW(n)}, makes ${b}. That's ${RTQ(b, n)}${iroot(b, n) ? ` = ${iroot(b, n)}` : ""}.`) });
}
const MN_POOL = { sweet:[[4, 3, 2], [9, 3, 2], [8, 2, 3], [27, 2, 3]], mild:[[16, 3, 2], [25, 3, 2], [64, 2, 3], [16, 3, 4], [81, 3, 4], [32, 2, 5], [100, 3, 2]],
  medium:[[125, 2, 3], [1000, 2, 3], [8, 4, 3], [27, 4, 3], [32, 3, 5], [36, 3, 2], [4, 5, 2]], spicy:[[81, 5, 4], [64, 5, 6], [125, 4, 3], [243, 3, 5], [16, 5, 4], [49, 3, 2], [1000, 4, 3]] };
function gMN(lv){
  const [b, m, n] = freshPick(MN_POOL[lv], "mn"), r = iroot(b, n), A = Math.pow(r, m);
  const wrongs = [{ v:Math.round(b * m / n), msg:`${PFQ(b, m, n)} isn't ${b} × ${M(hf(String(m), String(n), "sm"))}: the bottom of the index is a root and the top is a power.` },
    { v:Math.pow(b, m), msg:`${M(thou(Math.pow(b, m)))} is ${PWQ(b, m)}: now take the ${ROOTW(n)} of it.` }, { v:r * m, msg:`One small step is × ${r}: ${word(m)} small steps is ${M(Array(m).fill(r).join(" × "))}, not ${r} × ${m}.` }];
  const it = item({ cat:"pl-mn", q:`Work out ${PFQ(b, m, n)}.`, lines:[ansLine(pow4H(b, m, n))],
    fields:[num(A, { wrongs:wrongs.filter(w => b * m % n === 0 || w.v !== Math.round(b * m / n)) })],
    why:why(`${PFQ(b, m, n)} = ${M("(" + RADH(thou(b), n) + ")" + supH(m))} = ${M(r + supH(m))} = ${thou(A)}: one small step is × ${r} (${M(Array(n).fill(r).join(" × ") + " = " + thou(b))}), and ${word(m)} small steps is × ${thou(A)}.`) });
  return withModel(it, { tab:4, kind:"mn", b, m, n, r }, stopAt(lv, "find", "split"));
}
const FNEG_POOL = { mild:[[9, 1, 2], [4, 1, 2], [8, 1, 3], [25, 1, 2], [100, 1, 2], [27, 1, 3]], medium:[[16, 3, 4], [8, 2, 3], [27, 2, 3], [4, 3, 2], [9, 3, 2], [1000, 1, 3], [32, 2, 5]],
  spicy:[[1000, 2, 3], [81, 3, 4], [16, 5, 4], [125, 2, 3], [64, 5, 6], [32, 3, 5], [100, 3, 2]] };
function gFNeg(lv){
  const [b, m, n] = freshPick(FNEG_POOL[lv === "sweet" ? "mild" : lv], "fn"), r = iroot(b, n), A = Math.pow(r, m), ans = rv(1n, BigInt(A));
  const it = item({ cat:"pl-fneg", q:`Work out ${PFQ(b, -m, n)}.${b === 100 || b === 1000 ? "" : " Write it as a fraction."}`, lines:[ansLine(pow4H(b, -m, n))],
    fields:[val(ans, { slips:[slipV(rv(-A), `A negative index isn't a negative value: it's below the ground, 1 over ${PFQ(b, m, n)}, still more than 0.`), slipV(rv(A), `${M(thou(A))} is ${PFQ(b, m, n)}, above the ground. The minus makes it the mirror rung: 1 over ${thou(A)}.`)] })],
    why:why(`First ${PFQ(b, m, n)} = ${M("(" + RADH(thou(b), n) + ")" + supH(m))} = ${M(r + supH(m))} = ${thou(A)}. The minus puts it below the ground, the mirror rung: ${M(`${pow4H(b, -m, n)} = ${hf("1", thou(A), "sm")}`)}.`) });
  return withModel(it, { tab:4, kind:"neg", b, m:-m, n, r }, "find");
}
/* index form → surd form: 5^(2/3) = ∛25 (a root frame) */
const FORM_POOL = { sweet:[[7, 1, 2], [3, 1, 2], [5, 1, 2], [10, 1, 2], [6, 1, 2]], mild:[[2, 1, 3], [5, 2, 3], [3, 2, 3], [7, 1, 2], [2, 2, 3], [11, 1, 2]],
  medium:[[2, 3, 4], [10, 2, 3], [7, 2, 3], [3, 3, 4], [5, 3, 2], [2, 3, 2]], spicy:[[7, 3, 2], [2, 5, 3], [3, 4, 3], [5, 3, 4], [6, 2, 3], [2, 3, 5]] };
function gFormRt(lv){
  const [b, m, n] = freshPick(FORM_POOL[lv], "fr"), N = Math.pow(b, m);
  const it = item({ cat:"pl-form", q:`Write ${PFQ(b, m, n)} in surd form, as one root with a whole number under it.`, lines:[`${QX(pow4H(b, m, n))}${EQ}@F0@`],
    fields:[rtF(n, N, { fixN:lv === "sweet" ? 2 : null, slips:m !== n ? [{ n:m, N:Math.pow(b, n), msg:`The top and the bottom are swapped: the bottom of the index (${n}) is the root, the top (${m}) is the power.` }] : [] })],
    why:why(`The bottom of the index is the root and the top is the power: ${M(`${pow4H(b, m, n)} = ${RADH(b + (m === 1 ? "" : supH(m)), n)}${m === 1 ? "" : ` = ${RADH(thou(N), n)}`}`)}.`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"root" }, m === 1 ? "split" : "find");
}
/* surd form → index form: ∛25 = 5^□ (a fraction index) */
const FIDX_POOL = { sweet:[[7, 1, 2], [5, 1, 3], [3, 1, 2], [10, 1, 2], [2, 1, 3]], mild:[[5, 2, 3], [3, 3, 2], [2, 2, 3], [7, 1, 3], [10, 3, 2]],
  medium:[[2, 3, 4], [10, 2, 3], [3, 3, 4], [5, 3, 2], [7, 2, 3], [2, 5, 2]], spicy:[[2, 5, 3], [3, 4, 3], [5, 3, 4], [2, 3, 5], [7, 3, 2]] };
function gFormIdx(lv){
  const [b, m, n] = freshPick(FIDX_POOL[lv], "fi"), N = Math.pow(b, m);
  const it = item({ cat:"pl-form", q:`Write ${RTQ(N, n)} as a power of ${b}.`, lines:[`${QX(RADH(thou(N), n))}${EQ}${FIDF(b)}`],
    fields:[fid([m, n], { slips:m !== n ? [{ e:fr(n, m), msg:`Upside down: the root (${n}) goes on the <b>bottom</b> of the index, and the power (${m}) on top.` }] : [] })],
    why:why(`${m === 1 ? `${M(`${thou(N)} = ${powH(b, 1, true)}`)}` : `${M(`${thou(N)} = ${powH(b, m, true)}`)}: ${word(m)} rungs up the ladder of ${b}`}, and the ${ROOTW(n)} splits that climb into ${word(n)}: ${M(`${RADH(thou(N), n)} = ${pow4H(b, m, n)}`)}.`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"pow" }, "up");
}
/* between which two whole numbers? */
function gNear(lv){
  const [b, m, n] = freshPick(lv === "spicy" ? [[2, 5, 3], [3, 4, 3], [5, 3, 4], [10, 2, 3], [7, 3, 2], [6, 2, 3]] : [[5, 2, 3], [10, 2, 3], [7, 1, 2], [2, 3, 2], [3, 2, 3], [5, 1, 3], [20, 1, 2]], "nr");
  const N = Math.pow(b, m); let lo = 1; while(Math.pow(lo + 1, n) <= N) lo++;
  const it = item({ cat:"pl-near", q:`${PFQ(b, m, n)} is between which two whole numbers?`, lines:[between(pow4H(b, m, n))], pairSwap:true,
    fields:[num(lo), num(lo + 1)],
    why:why(`${M(`${pow4H(b, m, n)} = ${RADH(thou(N), n)}`)}. ${M(`${lo}${supH(n)} = ${Math.pow(lo, n)}`)} and ${M(`${lo + 1}${supH(n)} = ${Math.pow(lo + 1, n)}`)}, and ${thou(N)} is between them, so ${PFQ(b, m, n)} is between ${lo} and ${lo + 1} (about ${approx(Math.pow(N, 1 / n))}).`) });
  return withModel(it, { tab:4, kind:"form", b, m, n, r:null, dir:"root" }, "split");
}
/* find the index: 4^x = 8 → x = 3/2 */
function gFBack(lv){
  const [r, k, j] = freshPick(lv === "spicy" ? [[2, 3, -2], [2, 2, -3], [3, 3, -1], [10, 2, -1], [2, 5, -2], [3, 2, -3], [2, 4, -3]] : [[2, 2, 1], [2, 3, 1], [2, 2, 3], [3, 2, 3], [3, 3, 2], [2, 3, 2], [2, 4, 3], [2, 5, 2], [5, 2, 3]], "fb");
  const b = Math.pow(r, k), c = j > 0 ? M(thou(Math.pow(r, j))) : valQ(r, j), x = fr(j, k);
  return item({ cat:"pl-fback", q:`Find ${M(LV("x"))}.`, lines:[`<span class="nw">${thou(b)}<span class="sp"><i class="lv">x</i></span></span>${EQ}${QX(c)}`, `${M(LV("x"))}${EQ}<span class="fiBox solo">@F0@</span>`],
    fields:[fid(x, { slips:[{ e:fr(k, j), msg:`Upside down: ${thou(b)} is ${word(k)} rungs of ${r}, and ${j > 0 ? "" : "1 over "}${thou(Math.pow(r, Math.abs(j)))} is ${word(Math.abs(j))}, so ${M(LV("x"))} = ${j} ÷ ${k}.` }, j < 0 ? { e:fr(-j, k), msg:`${c} is less than 1: below the ground, so ${M(LV("x"))} is negative.` } : null].filter(Boolean) })],
    why:why(`Write both as powers of ${r}: ${M(`${thou(b)} = ${powH(r, k, true)}`)} and ${M(`${j > 0 ? thou(Math.pow(r, j)) : (r === 10 ? decOf(valOfRung(r, j)) : hf("1", thou(Math.pow(r, -j)), "sm"))} = ${powH(r, j, true)}`)}. So ${k}${M(LV("x"))} = ${j}, and ${M(`${LV("x")} = ${x[1] === 1 ? x[0] : (x[0] < 0 ? "−" : "") + hf(String(Math.abs(x[0])), String(x[1]), "sm")}`)}: ${j > 0 ? "" : "below the ground, "}${word(Math.abs(j))} small step${Math.abs(j) === 1 ? "" : "s"} of a ${k}-way split rung.`) });
}
/* two ways, one answer: fill the working */
function gTwoWays(lv){
  const [b, m, n] = freshPick(lv === "mild" ? [[8, 2, 3], [27, 2, 3], [4, 3, 2], [9, 3, 2]] : [[16, 3, 4], [64, 2, 3], [25, 3, 2], [32, 2, 5], [125, 2, 3]], "tw"), r = iroot(b, n), A = Math.pow(r, m), P = Math.pow(b, m);
  return item({ cat:"pl-two", q:`Work out ${PFQ(b, m, n)} two ways. Fill in the boxes.`, lines:[
      `<span class="whenL">root first</span>${QX(pow4H(b, m, n))}${EQ}${QX("(" + RADH(thou(b), n) + ")" + supH(m))}${EQ}<span class="nw">@F0@${supH(m)}</span>${EQ}@F1@`,
      `<span class="whenL">power first</span>${QX(pow4H(b, m, n))}${EQ}${QX(RADH(thou(b) + supH(m), n))}${EQ}<span class="nw">${RADH("@F2@", n)}</span>${EQ}@F3@`],
    fields:[num(r), num(A), num(P), num(A)],
    why:why(`Root first: ${M(`${RADH(thou(b), n)} = ${r}`)}, then ${M(`${r}${supH(m)} = ${thou(A)}`)}. Power first: ${M(`${b}${supH(m)} = ${thou(P)}`)}, then ${M(`${RADH(thou(P), n)} = ${thou(A)}`)}. Two ways, one answer.`) });
}
/* spot the mistake */
function gFMis(lv){
  const n0 = who();
  const kind = lv === "sweet" ? "half" : lv === "mild" ? "mul" : lv === "medium" ? "neg" : "swap";
  if(kind === "half"){
    const [b, r] = freshPick([[9, 3], [16, 4], [36, 6], [4, 2], [100, 10]], "mh");
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, 1, 2)} = ${b / 2}`)}. What is ${PFQ(b, 1, 2)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(String(r)), [M(String(b / 2)), M(thou(b * b)), M(hf("1", String(b), "sm"))]),
      why:why(`An index of ${M(hf("1", "2", "sm"))} is half a <b>rung</b>, not half the number: two equal small steps make × ${b}, so each is × ${r} (${r} × ${r} = ${b}). ${M(`${pow4H(b, 1, 2)} = ${RADH(b)} = ${r}`)}.`) });
  }
  if(kind === "mul"){
    const [b, m, n] = freshPick([[8, 2, 3], [27, 2, 3], [64, 2, 3], [16, 3, 4]], "mm"), r = iroot(b, n), A = Math.pow(r, m);
    const g = gcd(b * m, n), wr = n / g === 1 ? String(b * m / n) : hf(String(b * m / g), String(n / g), "sm");
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, m, n)} = ${wr}`)}, doing ${M(`${b} × ${hf(String(m), String(n), "sm")}`)}. What is ${PFQ(b, m, n)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(thou(A)), [M(wr), M(thou(Math.pow(b, m))), M(String(r * m))]),
      why:why(`The index isn't a multiplier: the bottom (${n}) is a root and the top (${m}) is a power. ${M(`${pow4H(b, m, n)} = (${RADH(thou(b), n)})${supH(m)} = ${r}${supH(m)} = ${thou(A)}`)}.`) });
  }
  if(kind === "neg"){
    const [b, m, n] = freshPick([[16, 3, 4], [8, 2, 3], [9, 3, 2], [4, 3, 2], [27, 2, 3]], "mn2"), r = iroot(b, n), A = Math.pow(r, m);
    return item({ cat:"pl-fmis", q:`${n0} says ${M(`${pow4H(b, -m, n)} = −${A}`)}. What is ${PFQ(b, -m, n)} really?`, mcMath:true, mcRow:true,
      mc:mcOf(M(hf("1", String(A), "sm")), [M("−" + A), M(String(A)), M("−" + hf("1", String(A), "sm"))]),
      why:why(`The minus in the index puts it <b>below the ground</b>, the mirror rung of ${PFQ(b, m, n)} = ${A}: ${M(`${pow4H(b, -m, n)} = ${hf("1", String(A), "sm")}`)}, still more than 0.`) });
  }
  const [b, m, n] = freshPick([[5, 2, 3], [2, 3, 4], [7, 2, 3], [3, 3, 2]], "msw");
  return item({ cat:"pl-fmis", q:`${n0} wrote ${M(`${pow4H(b, m, n)} = ${RADH(thou(Math.pow(b, n)), m)}`)}. What should it be?`, mcMath:true, mcRow:true,
    mc:mcOf(RTQ(Math.pow(b, m), n), [RTQ(Math.pow(b, n), m), RTQ(b * m, n), RTQ(Math.pow(b, m), m)]),
    why:why(`${n0} swapped the top and the bottom. The bottom of the index is the root and the top is the power: ${M(`${pow4H(b, m, n)} = ${RADH(b + supH(m), n)} = ${RADH(thou(Math.pow(b, m)), n)}`)}.`) });
}
/* which is bigger? (fractional) */
function gFCmp(lv){
  if(lv === "spicy"){
    const S0 = freshPick([[[8, 2, 3], [4, 3, 2], [27, 1, 3], [16, 1, 4]], [[9, 3, 2], [16, 3, 4], [125, 2, 3], [32, 3, 5]], [[4, -1, 2], [8, -1, 3], [9, -1, 2], [27, -2, 3]]], "fcS");
    const vs = S0.map(([b, m, n]) => Math.pow(b, m / n)); let bi = 0; vs.forEach((v, i) => { if(v > vs[bi] + 1e-9) bi = i; });
    return item({ cat:"pl-mn", q:`Which is the <b>biggest</b>?`, mcMath:true, mcRow:true, mc:shuffle(S0.map(([b, m, n], i) => ({ h:PFQ(b, m, n), ok:i === bi }))),
      why:why(`As values: ${listAnd(S0.map(([b, m, n]) => { const r = iroot(b, n), A = Math.pow(r, Math.abs(m)); return M(`${pow4H(b, m, n)} = ${m < 0 ? hf("1", String(A), "sm") : A}`); }))}. The biggest is ${PFQ(...S0[bi])}.`) });
  }
  const [A, C] = shuffle(freshPick([[[8, 2, 3], [4, 3, 2]], [[27, 2, 3], [4, 3, 2]], [[16, 3, 4], [9, 3, 2]], [[32, 2, 5], [8, 1, 3]], [[25, 3, 2], [1000, 2, 3]]], "fc"));
  const vA = Math.pow(A[0], A[1] / A[2]), vC = Math.pow(C[0], C[1] / C[2]), big = Math.abs(vA - vC) < 1e-9 ? "=" : vA > vC ? "A" : "C";
  return item({ cat:"pl-mn", q:`Which is bigger?`, mcMath:true, mcRow:true,
    mc:[{ h:PFQ(...A), ok:big === "A" }, { h:PFQ(...C), ok:big === "C" }, { h:`<span class="wd">They are equal</span>`, ok:big === "=" }],
    why:why(`${M(`${pow4H(...A)} = ${Math.round(vA)}`)} and ${M(`${pow4H(...C)} = ${Math.round(vC)}`)}, so ${big === "=" ? "they are equal" : PFQ(...(big === "A" ? A : C)) + " is bigger"}.`) });
}
/* two fractional powers together (Spicy) */
function gFCombo(){
  const c = freshPick([[[4, 1, 2], "×", [8, 2, 3]], [[27, 1, 3], "+", [16, 3, 4]], [[9, 3, 2], "÷", [27, 2, 3]], [[100, 1, 2], "×", [1000, 1, 3]], [[25, 3, 2], "÷", [125, 2, 3]], [[16, 1, 2], "−", [8, 1, 3]]], "fco");
  const [A, op, C] = c, a = Math.pow(iroot(A[0], A[2]), A[1]), b = Math.pow(iroot(C[0], C[2]), C[1]);
  const ans = op === "×" ? a * b : op === "+" ? a + b : op === "−" ? a - b : a / b;
  return item({ cat:"pl-mn", q:`Work it out.`, lines:[ansLine(`${pow4H(...A)}<span class="op">${op}</span>${pow4H(...C)}`)],
    fields:[num(ans, { neg:ans < 0 })],
    why:why(`${M(`${pow4H(...A)} = ${a}`)} and ${M(`${pow4H(...C)} = ${b}`)}, so it's ${M(`${a} ${op} ${b} = ${ans}`)}.`) });
}
/* a power typed (Spicy): 1/√7 as a power of 7 */
function gFPw(){
  const c = freshPick([[7, -1, 2, "inv"], [5, -2, 3, "inv"], [2, 3, 2, "root"], [3, 5, 2, "root"], [10, -1, 2, "inv"], [2, -2, 3, "inv"], [3, 4, 3, "root"]], "fpw");
  const [b, m, n] = c, N = Math.pow(b, Math.abs(m));
  const shown = m < 0 ? hf("1", RADH(thou(N), n), "sm") : RADH(thou(N), n);
  return item({ cat:"pl-form", q:`Write ${M(shown)} as a power of ${b}.`, lines:[`${QX(shown)}${EQ}@F0@`],
    fields:[pwF(pmPow(b, [m, n]), { pb:b, slips:[{ pm:pmPow(b, [-m, n]), msg:`Check the sign: ${m < 0 ? "1 over a root is below the ground, so the index is negative." : "it's above the ground, so the index is positive."}` }, { pm:pmPow(b, [n, Math.abs(m)]), msg:`Upside down: the root goes on the bottom of the index, the power on top.` }] })],
    why:why(`${M(`${RADH(thou(N), n)} = ${RADH(b + (Math.abs(m) === 1 ? "" : supH(Math.abs(m))), n)} = ${pow4H(b, Math.abs(m), n)}`)}${m < 0 ? `, and 1 over it is the mirror rung below the ground: ${M(pow4H(b, m, n))}` : ""}.`) });
}

/* =====================================================================
   THE PAPERS (10 questions; the order is the order they are asked in)
   ===================================================================== */
const PLANS = {
  form:{
    sweet:[["zero"], ["val"], ["val"], ["topow"], ["topow", 1], ["many"], ["change"], ["move"], ["cmp"], ["mis"]],
    mild:[["val"], ["val", 1], ["topow"], ["find"], ["many"], ["change"], ["two"], ["cmp"], ["mis"], ["back"]],
    medium:[["zero"], ["val"], ["val", 1], ["topow"], ["find"], ["change"], ["move"], ["cmp"], ["mis"], ["back"]],
    spicy:[["val"], ["topow2"], ["change"], ["many"], ["move"], ["cmp"], ["back"], ["back"], ["ctx"], ["mis"]]
  },
  frac:{
    sweet:[["means"], ["root"], ["root"], ["root"], ["mn"], ["mn"], ["fidx"], ["fidx"], ["frt"], ["fmis"]],
    mild:[["root"], ["mn"], ["mn"], ["fneg"], ["fneg"], ["frt"], ["fidx"], ["two"], ["fmis"], ["fback"]],
    medium:[["root"], ["mn"], ["fneg"], ["fneg"], ["frt"], ["fidx"], ["near"], ["fback"], ["two"], ["fmis"]],
    spicy:[["fneg"], ["mn"], ["fpw"], ["fpw"], ["fback"], ["fback"], ["frt"], ["combo"], ["fcmp"], ["fmis"]]
  }
};
const MIXP = {
  sweet:[["zero"], ["val"], ["topow"], ["many"], ["cmp"], ["means"], ["root"], ["mn"], ["fidx"], ["fmis"]],
  mild:[["val"], ["topow"], ["change"], ["two"], ["mis"], ["root"], ["mn"], ["fneg"], ["frt"], ["fback"]],
  medium:[["val"], ["find"], ["change"], ["move"], ["back"], ["mn"], ["fneg"], ["fidx"], ["near"], ["fmis"]],
  spicy:[["topow2"], ["change"], ["move"], ["cmp"], ["back"], ["fneg"], ["fpw"], ["fback"], ["combo"], ["fmis"]]
};
const GEN = {
  zero:lv => gZero(lv), val:(lv, x) => gVal(lv, !!x), topow:(lv, x) => gToPow(lv, !!x), topow2:() => gToPow2(), many:lv => gMany(lv), find:lv => gFind(lv),
  change:lv => gChange(lv), move:lv => gMove(lv), two:(lv, x, sc) => sc === "frac" || (sc === "mix" && atLeast(lv, "mild") && x === "f") ? gTwoWays(lv) : gTwo(lv),
  cmp:lv => gCmp(lv), mis:lv => gMis(lv), back:lv => gBack(lv), ctx:() => gCtx(),
  means:() => gMeans(), root:lv => gRoot(lv), mn:lv => gMN(lv), fneg:lv => gFNeg(lv), frt:lv => gFormRt(lv), fidx:lv => gFormIdx(lv), near:lv => gNear(lv),
  fback:lv => gFBack(lv), fmis:lv => gFMis(lv), fcmp:lv => gFCmp(lv), combo:() => gFCombo(), fpw:() => gFPw()
};
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  const plan = CFG.scope === "mix" ? MIXP[lv] : PLANS[CFG.scope][lv];
  return plan.map(([k, x]) => GEN[k](lv, x, CFG.scope));
}
