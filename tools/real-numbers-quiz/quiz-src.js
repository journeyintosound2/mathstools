/* =====================================================================
   REAL NUMBERS: RATIONAL OR IRRATIONAL? — STUDENT QUIZZES (2026-12-12)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/real-numbers-quiz/quiz-src.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/real-numbers.html), joined by
   tools/real-numbers-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.RNQ.scope): Fraction to decimal · Decimal
   to fraction · Rational or irrational · Mixed (3 + 3 + 4). Each runs Sweet
   to Spicy. Sweet and Mild are the Stage 4 content (MA4-FRC-C-01: decimals
   that stop or loop, decimals that stop as fractions, the idea of an
   irrational number); Medium and Spicy add the Path (MA5-IND-P-02):
   recurring decimals as fractions, squeezing roots, exact lengths, proof.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (the short
   division and the remainder dial, the place value chart or the tapes that
   shift and subtract, the number line), with Show me ▸ / ◀. Before checking
   it stops before the answer appears, so the student finishes the thinking;
   after checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: a decimal box where the digits are typed and the repeating ones
   are TAPPED to put dots on them (0.1(6) typed also works); a fraction (top
   over bottom, a whole number box when it is more than 1); numbers; multiple
   choice; a sort into rational and irrational. Marking: only the FIRST check
   scores; Check again lets them fix it; an empty or unreadable check, or a
   nudge (the right digits with no dots, equal but not simplest, a longer
   block than needed) is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"real-numbers-mixed-student-quiz", title:"Real Numbers: Mixed", short:"Mixed", mastery:"real-numbers-mixed" }, window.RNQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, w) => n === 1 ? `one ${w}` : `${word(n)} ${w}s`;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", den:"12", rep:"dot", dial:true, why:true, check:true, pct:false, pct4:false, proof:false, mis:false }
};
const S4 = false;
const pctOn = () => S.set.pct;
const genSet = () => ({ s4:false, den:S.set.den });
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE
   (the model stops before any step that shows the answer, so a mask is
   only needed where a question asks for something the earlier words say)
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   EXACT NUMBERS FOR THE QUIZ: a typed decimal (with its dots) or fraction
   is read into an exact fraction [N, D] of BigInts and compared by cross
   multiplying, so 0.1666 is never mistaken for 0.16̇.
   ===================================================================== */
const B = n => BigInt(n);
const P10 = k => 10n ** B(k);
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ const t = a % b; a = b; b = t; } return a; };
const eqV = (a, b) => a[0] * b[1] === b[0] * a[1];
const ltV = (a, b) => a[0] * b[1] * (a[1] * b[1] > 0n ? 1n : -1n) < b[0] * a[1] * (a[1] * b[1] > 0n ? 1n : -1n);
const valOf = (p, q) => [B(p), B(q)];
/* a decimal {w, pre, blk} as an exact fraction */
function decV(d){
  if(d.frac) return [d.n, d.d];
  const s = d.pre.length, t = d.blk.length;
  const wd = String(d.w).replace("−", "-").replace("-", "");
  let N, D;
  if(!t){ D = P10(s); N = B(wd) * D + B(d.pre || "0"); }
  else { N = B(wd + d.pre + d.blk) - B(wd + d.pre); D = P10(s + t) - P10(s); }
  return [d.neg || String(d.w).startsWith("−") ? -N : N, D];
}
/* read what was typed into a decimal box: digits, a point, maybe brackets round the
   digits that repeat; dots[] are the places (after the point) that were tapped */
function readDec(raw, dots, opt){
  opt = opt || {};
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/,/g, "").replace(/%$/, "");
  let ell = false;
  if(/(\.\.\.|…)$/.test(s)){ ell = true; s = s.replace(/(\.\.\.|…)$/, ""); }
  if(opt.frac && /^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/"); if(/^0+$/.test(b)) return { err:"zero" }; return { frac:true, n:B(a), d:B(b), neg:a.startsWith("-") }; }
  if(/\//.test(s)) return { err:"slash" };
  const m = s.match(/^(-?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/);
  if(!m || (!m[2] && !m[3] && !m[4])) return { err:"read" };
  const neg = m[1] === "-", w = String(Number(m[2] || "0"));
  let pre, blk, trail = "", fd;
  if(m[4] != null){ pre = m[3] || ""; blk = m[4]; fd = pre + blk; }
  else {
    fd = m[3] || "";
    const ds = (dots || []).filter(i => i < fd.length).sort((a, b) => a - b);
    if(!ds.length){ pre = fd; blk = ""; }
    else { pre = fd.slice(0, ds[0]); blk = fd.slice(ds[0], ds[ds.length - 1] + 1); trail = fd.slice(ds[ds.length - 1] + 1); }
  }
  return { neg, w, pre, blk, trail, ell, fd, point:s.includes(".") };
}
const decOf = (p, q) => longDiv(p, q).dec;                  /* the exact decimal of p/q (the tool's short division) */
const qD = (p, q) => RD(decOf(p, q));
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const fr = (n, d) => hf(n, d);
const pctH = h => `${h}<span class="pc">%</span>`;
function frSimp(n, d){ const g = gcd(n, d); return [n / g, d / g]; }
function frH(n, d){ const [a, b] = frSimp(n, d); return b === 1 ? String(a) : hf(a, b); }
function mixedH(n, d){ const [a, b] = frSimp(n, d); if(b === 1) return String(a); if(a < b) return hf(a, b); return `${hf(a, b)} = ${Math.floor(a / b)}${hf(a % b, b, "sm")}`; }
const decFromParts = (w, a, b) => ({ w:String(w), pre:a, blk:b });

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
/* a fresh pick: tries a maker until the key is new */
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  return make();
}
const fracPick = (qs, opt) => fresh(() => { const q = pick(qs); const ps = coprimeTo(q, 1, q - 1); if(!ps.length) return null; let p = pick(ps);
  if(opt && opt.big){ p = rnd(1, q <= 4 ? 4 : 2) * q + pick(ps); }
  if(opt && opt.ok && !opt.ok(p, q)) return null; return { p, q }; }, x => "f" + x.p + "/" + x.q);

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frac" ? 3 : 1; });
  const s = { t:o.mc ? "mc" : o.sort ? "sort" : "fields", fields:o.fields || [], opts:o.mc || null, cards:o.sort || null, cat:o.cat, why:o.why,
    vals:[], dots:{}, picks:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
function withModel(it, mq, stop, opt){
  if(!mq) return it;
  return Object.assign(it, { mq, stop:stop || "last", mqPct:!!(opt && opt.pct) });
}
/* where the model stops before checking, for each kind of board */
const STOP_DEC = "whole";                                    /* tab 1: 0 and the point, the first remainder */
const stopRootBefore = n => ABS[n] ? "swing" : "between";    /* the squeeze: the whole numbers shown, the zoom not */
const stopRootWhole = n => ABS[n] ? "diag" : "line";         /* between whole numbers: the root not on the line yet */
/* multiple choice: the right answer and three distinct wrong ones, shuffled */
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = (opts) => opts.map(([h, ok]) => ({ h, ok:!!ok }));

/* ---------------- FRACTION TO DECIMAL ---------------- */
const F2D_Q = {
  sweet:{ term:[2, 4, 5, 10, 20, 25], rec:[3, 9] },
  mild:{ term:[8, 16, 20, 25, 40], rec:[3, 9, 11], later:[6, 12, 15], big:[2, 4, 5, 8] },
  medium:{ rec:[11, 27, 33, 37], later:[6, 12, 15, 18, 22, 30, 36, 44], big:[3, 6, 7, 9] },
  spicy:{ rec:[7, 13, 14, 21, 26, 28], later:[12, 18, 22, 24, 30, 36, 44, 45] }
};
function decSlips(p, q){
  const out = [];
  if(String(p).length <= 3 && String(q).length <= 2) out.push({ V:decV({ w:String(p), pre:String(q), blk:"" }), msg:`${hf(p, q)} isn't ${p}.${q}: the fraction bar means divide, ${p} ÷ ${q}.` });
  out.push({ V:valOf(q, p), msg:`That's ${q} ÷ ${p}, upside down: ${hf(p, q)} means ${p} ÷ ${q}.` });
  return out;
}
/* write p/q as a decimal (the answer box takes dots) */
function gDec(lv, kind, opt){
  opt = opt || {};
  const Q = F2D_Q[lv], qs = kind === "big" ? Q.big : Q[kind];
  const { p, q } = fracPick(qs, { big:kind === "big", ok:(p, q) => { const L = longDiv(p, q); return L.ds.length <= 26 && (kind !== "term" || L.end === "stop") && (kind === "term" || kind === "big" || L.end === "loop"); } });
  const L = longDiv(p, q), D = L.dec;
  const it = { cat:"rn-dec", q:`Write as a decimal.${L.end === "loop" || lv !== "sweet" ? " If digits repeat, tap them to put dots on them." : " Tap to put dots on any digits that repeat."}`,
    lines:[`<span class="qx">${hf(p, q)}</span>${EQ}@F0@`], fields:[{ t:"dec", P:p, Q:q, dots:true, slips:decSlips(p, q) }],
    why:why(`${M(`${hf(p, q)} = ${p} ÷ ${q} = ${RD(D)}`)}: ${L.end === "stop" ? "the remainder reaches 0, so it stops" : `a remainder comes back, so ${D.blk.length === 1 ? "the " + D.blk : "the block " + D.blk} repeats forever`}.`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : (D.pre ? "later" : "loop"), p, q }, STOP_DEC);
}
/* does it stop or loop? */
function gStop(lv){
  const Q = F2D_Q[lv] || F2D_Q.mild, stop = Math.random() < .5;
  const qs = stop ? (Q.term || [8, 20, 25, 40]) : (Q.rec || [3, 9]).concat(Q.later || []);
  const { p, q } = fracPick(qs, { ok:(p, q) => longDiv(p, q).ds.length <= 26 });
  const L = longDiv(p, q), g = gcd(p, q), qs2 = q / g, pr = primesOf(qs2);
  const opts = mcFixed([["It stops: a <b>terminating</b> decimal", L.end === "stop"], ["The digits repeat forever: a <b>recurring</b> decimal", L.end === "loop"], ["The digits go on forever and never repeat", false]]);
  const it = { cat:"rn-stop", q:`Is the decimal for ${M(hf(p, q))} terminating or recurring?`, mc:opts,
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)}. ${q} = ${primesOf(q).join(" × ")}: ${only25(qs2) ? "only 2s and 5s, so it stops" : `the ${pr.filter(x => x !== 2 && x !== 5)[0]} can't make a power of 10, so a remainder comes back and it repeats`}. A fraction never goes on forever without repeating.`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : "loop", p, q }, "d1");
}
/* what does the dot notation mean? */
function gDots(lv){
  const one = lv === "sweet" || Math.random() < .4;
  const d0 = String(rnd(1, 8)), d1 = String(pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => String(x) !== d0)));
  const D = one ? { w:"0", pre:"", blk:d0 } : { w:"0", pre:"", blk:d0 + d1 };
  const spell = dd => "0." + digitsOf(dd, 8) + "…";
  const right = spell(D);
  const wrongs = one ? [`0.${d0}`, `0.${d0}0${d0}0${d0}0…`, `${d0}.${d0}${d0}${d0}${d0}…`] :
    [`0.${d0}${d1}`, spell({ w:"0", pre:d0, blk:d1 }), `0.${d0}${d1}${d1}${d0}${d1}${d1}…`];
  const it = { cat:"rn-dots", q:`What does ${M(RD(D))} mean?`, mc:mcOf(right, wrongs),
    why:why(one ? `One dot: just the ${d0} repeats, ${right}` : `Dots on the first and last digits that repeat: the block ${d0}${d1} repeats, ${right}`) };
  return item(it);
}
/* a fraction as a percentage */
function gPct(lv){
  const qs = lv === "sweet" ? [2, 4, 5, 10, 20, 25] : lv === "mild" ? [8, 40, 3, 16] : lv === "medium" ? [6, 12, 3, 9] : [12, 15, 6, 18, 7];
  const { p, q } = fracPick(qs, { ok:(p, q) => longDiv(100 * p, q).ds.length <= 12 });
  const D = pctOf(p, q);
  const it = { cat:"rn-pct", q:`Write as a percentage.${D.blk ? " If digits repeat, tap them to put dots on them." : ""}`,
    lines:[`<span class="qx">${hf(p, q)}</span>${EQ}@F0@<span class="unitW">%</span>`], fields:[{ t:"dec", P:100 * p, Q:q, dots:true, pct:true,
      slips:[{ V:decV(decOf(p, q)), msg:`That's the decimal: a percentage is out of 100, so × 100 moves the digits two places.` }] }],
    why:why(`${M(`${hf(p, q)} = ${qD(p, q)} = ${pctH(RD(D))}`)}: × 100 moves the digits two places.`) };
  return withModel(item(it), { tab:1, kind:"end", p, q }, STOP_DEC, { pct:true });
}
/* which is larger? a fraction against a decimal near it (or two recurring decimals) */
function gOrder(lv){
  if(lv === "medium" || lv === "spicy"){
    const a = String(rnd(1, 8)), b = String(rnd(+a + 1, 9));
    const pairs = [[{ w:"0", pre:"", blk:a + b }, { w:"0", pre:a, blk:b }], [{ w:"0", pre:a, blk:b }, { w:"0", pre:a + b, blk:"" }], [{ w:"0", pre:"", blk:a + b }, { w:"0", pre:a + b, blk:"" }]];
    const [x, y] = pick(pairs), vx = decV(x), vy = decV(y);
    const bigger = ltV(vx, vy) ? y : x;
    const opts = mcFixed([[RD(x), bigger === x], [RD(y), bigger === y], ["They are equal", false]]);
    const it = { cat:"rn-order", q:`Which is larger?`, mc:opts, mcMath:true,
      why:why(`Write the digits out: ${M(RD(x))} = 0.${digitsOf(x, 6)}… and ${M(RD(y))} = 0.${digitsOf(y, 6)}${y.blk ? "…" : ""}. Compare digit by digit: ${M(RD(bigger))} is larger.`) };
    return item(it);
  }
  const { p, q } = fracPick(lv === "sweet" ? [3, 4, 5, 8] : [3, 6, 8, 9, 11], { ok:(p, q) => p < q });
  const L = longDiv(p, q), v = p / q;
  const choices = [Math.floor(v * 10) / 10, Math.round(v * 100) / 100, Math.floor(v * 100) / 100, Math.ceil(v * 10) / 10].filter(x => x > 0 && x < 1);
  let dv = pick(choices); if(Math.abs(dv - v) < 1e-12 && Math.random() < .5) dv = pick(choices);
  const ds = String(+dv.toFixed(3)), dV = decV({ w:"0", pre:ds.split(".")[1] || "", blk:"" }), fV = valOf(p, q);
  const res = eqV(dV, fV) ? "eq" : ltV(dV, fV) ? "f" : "d";
  const opts = mcFixed([[hf(p, q), res === "f"], [ds, res === "d"], ["They are equal", res === "eq"]]);
  const it = { cat:"rn-order", q:`Which is larger?`, mc:opts, mcMath:true,
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)}${L.end === "loop" ? " = 0." + digitsOf(L.dec, 5) + "…" : ""}. ${res === "eq" ? "They are the same number." : `So ${res === "f" ? M(hf(p, q)) : ds} is larger.`}`) };
  return withModel(item(it), { tab:1, kind:L.end === "stop" ? "end" : "loop", p, q }, STOP_DEC);
}
/* how many digits repeat? */
function gBlock(lv){
  const { p, q } = fracPick(lv === "mild" ? [11, 3, 9, 33] : [7, 13, 27, 37, 11, 33], { ok:(p, q) => longDiv(p, q).end === "loop" && longDiv(p, q).ds.length <= 26 });
  const L = longDiv(p, q);
  const it = { cat:"rn-dots", q:`${M(hf(p, q))} is a recurring decimal. How many digits are in the block that repeats?`,
    lines:[`<span class="whenL">digits in the block</span>@F0@`], fields:[{ t:"num", ans:String(L.period), int:true }],
    why:why(`${M(`${hf(p, q)} = ${RD(L.dec)}`)} = 0.${digitsOf(L.dec, Math.min(14, L.period * 2 + L.dec.pre.length))}…: the block ${L.dec.blk} has ${plural(L.period, "digit")}.`) };
  return withModel(item(it), { tab:1, kind:"loop", p, q }, "d1");
}
/* which of these fractions gives a decimal that stops (or loops)? */
function gWhich(lv){
  const wantStop = lv !== "spicy";
  const T = lv === "mild" ? [[3, 8], [7, 20], [3, 16], [9, 40], [7, 25]] : [[6, 15], [9, 12], [14, 35], [21, 56], [3, 24], [12, 30], [18, 48]];
  const R0 = lv === "mild" ? [[1, 3], [5, 6], [2, 7], [7, 12], [4, 9], [5, 11]] : [[5, 12], [7, 15], [4, 18], [5, 14], [11, 30], [7, 24], [2, 21]];
  let right, wrongs;
  if(wantStop){ right = pick(T); wrongs = shuffle(R0).slice(0, 3); }
  else { right = pick(R0.filter(x => x[1] !== 21)); wrongs = shuffle(T).slice(0, 3); }
  const opts = shuffle([{ h:hf(right[0], right[1]), ok:true }].concat(wrongs.map(x => ({ h:hf(x[0], x[1]), ok:false }))));
  const [a, b] = frSimp(right[0], right[1]);
  const it = { cat:"rn-why", q:`Which fraction gives a decimal that ${wantStop ? "<b>stops</b> (terminating)" : "<b>repeats</b> (recurring)"}?${lv !== "mild" ? " Simplify first." : ""}`, mc:opts, mcMath:true,
    why:why(`${M(hf(right[0], right[1]))}${a !== right[0] ? ` = ${M(hf(a, b))}` : ""}: ${b} = ${primesOf(b).join(" × ")}${only25(b) ? ", only 2s and 5s, so it stops" : `, and the ${primesOf(b).find(x => x !== 2 && x !== 5)} can never make a power of 10, so it repeats`}. ${wantStop ? "The others, in simplest form, have a 3, 7 or 11 in the denominator, so they repeat." : "The others simplify to denominators made of only 2s and 5s, so they stop."}`) };
  return item(it);
}
/* why does it stop, or loop? */
function gWhy(lv){
  const stop = Math.random() < .5;
  const [p, q] = stop ? pick([[7, 40], [3, 80], [9, 20], [11, 50], [7, 16]]) : pick([[5, 12], [7, 30], [1, 6], [4, 15], [5, 18]]);
  const ps = primesOf(q), odd = ps.find(x => x !== 2 && x !== 5);
  const right = stop ? `${q} = ${ps.join(" × ")}: only 2s and 5s, so ${hf(p, q)} can be written over a power of 10` : `${q} = ${ps.join(" × ")}: the ${odd} can't be made into a power of 10, so a remainder comes back`;
  const wrongs = stop ? [`${q} is an even number`, `${p} is a prime number`, `${q} is bigger than 10`] : [`${q} is an even number`, `${p} is an odd number`, `${q} is bigger than 10`];
  const it = { cat:"rn-why", q:`Why is ${M(hf(p, q))} a ${stop ? "terminating" : "recurring"} decimal?`, mc:mcOf(right, wrongs),
    why:why(`${M(`${hf(p, q)} = ${qD(p, q)}`)}. A fraction in simplest form stops exactly when its denominator is made of only 2s and 5s (the factors of 10).`) };
  return withModel(item(it), { tab:1, kind:stop ? "end" : "later", p, q }, "d2");
}
/* the longest a repeating block can be */
function gMax(lv){
  const q = fresh(() => pick(lv === "medium" ? [7, 13, 17] : [17, 19, 23, 29]), x => "max" + x);
  const it = { cat:"rn-why", q:`When you divide a whole number by ${q}, a remainder must come back. What is the <b>longest</b> the repeating block could be?`,
    lines:[`<span class="whenL">at most</span>@F0@<span class="unitW">digits</span>`], fields:[{ t:"num", ans:String(q - 1), int:true,
      wrongs:[{ v:String(q), msg:`A remainder of 0 means it stops: so only the ${q - 1} remainders 1 to ${q - 1} can be part of a loop.` }, { v:String(q - 2), msg:`The remainders could be anything from 1 to ${q - 1}: that is ${q - 1} of them.` }] }],
    why:why(`Dividing by ${q} leaves a remainder from 0 to ${q - 1}. 0 means it stops, so a loop can use at most the ${q - 1} others before one comes back: at most ${q - 1} digits.${q === 7 ? " And 1/7 = 0.1̇42857̇ uses all six." : q === 17 ? " 1/17 really does have a 16-digit block." : ""}`) };
  return withModel(item(it), lv === "medium" && q <= 13 ? { tab:1, kind:"loop", p:1, q } : null, "d2");
}
/* spot the mistake */
function gMisF(lv){
  const nm = who(), kind = lv === "mild" ? pick(["bar", "calc"]) : lv === "medium" ? pick(["calc", "dots"]) : pick(["calc", "dots", "dots"]);
  if(kind === "bar"){
    const { p, q } = fracPick([4, 5, 8], { ok:(p, q) => p < q });
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${hf(p, q)} = ${p}.${q}`)}. What went wrong?`,
      mc:mcOf(`The fraction bar means divide: ${hf(p, q)} = ${p} ÷ ${q} = ${qD(p, q)}`, [`It should be ${q}.${p}`, `It should be 0.${p}${q}`, `Nothing: ${hf(p, q)} = ${p}.${q}`]),
      why:why(`A fraction is a division: ${M(`${hf(p, q)} = ${p} ÷ ${q} = ${qD(p, q)}`)}, which is less than 1.`) };
    return item(it);
  }
  if(kind === "calc"){
    const { p, q } = fracPick(lv === "mild" ? [3, 6, 9] : [7, 11, 6, 12], { ok:(p, q) => longDiv(p, q).end === "loop" && longDiv(p, q).ds.length <= 26 });
    const L = longDiv(p, q), n = 10 - String(L.w).length;
    const shown = (Math.round(p / q * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n);
    const it = { cat:"rn-mistake", q:`A calculator shows ${M(hf(p, q))} as ${M(shown)}. ${nm} writes ${M(`${hf(p, q)} = ${shown}`)}. What's wrong?`,
      mc:mcOf(`The calculator ran out of room and rounded: ${hf(p, q)} = ${RD(L.dec)} exactly`, [`Nothing: the calculator is exact`, `${hf(p, q)} is irrational, so it can't be written exactly`, `It should be rounded to 2 decimal places`]),
      why:why(`The digits of ${M(hf(p, q))} repeat forever, so the screen rounds the last digit. Dot notation writes it exactly: ${M(RD(L.dec))}. It is a fraction, so it is rational.`) };
    return item(it);
  }
  const { p, q } = fracPick(lv === "medium" ? [6, 12, 15] : [12, 18, 22, 36, 45], { ok:(p, q) => { const D = longDiv(p, q).dec; return D.pre.length >= 1 && D.blk.length >= 1; } });
  const D = decOf(p, q), wrong = { w:"0", pre:"", blk:D.pre + D.blk };
  const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${hf(p, q)} = ${RD(wrong)}`)}. What went wrong?`,
    mc:mcOf(`The ${D.pre} doesn't repeat: ${hf(p, q)} = ${RD(D)}, the dots go on the digits that repeat`, [`Nothing: that's right`, `The dots should be on every digit`, `It should be written ${RD({ w:"0", pre:D.pre + D.blk, blk:"" })}`]),
    why:why(`${M(`${hf(p, q)} = 0.${digitsOf(D, 8)}…`)}: the ${D.pre} comes once, then ${D.blk.length === 1 ? "the " + D.blk + " repeats" : "the block " + D.blk + " repeats"}, so ${M(RD(D))}. ${nm}'s ${M(RD(wrong))} means 0.${digitsOf(wrong, 8)}…`) };
  return withModel(item(it), { tab:1, kind:"later", p, q }, "d1");
}
/* Spicy: find a numerator that makes it stop */
function gRev(){
  const q = fresh(() => pick([12, 15, 30, 18, 24]), x => "rev" + x);
  const good = []; for(let p = 1; p < q; p++){ const g = gcd(p, q); if(only25(q / g)) good.push(p); }
  const it = { cat:"rn-why", q:`Find a whole number ${LV("p")} from 1 to ${q - 1} so that ${M(hf("<i class=\"lv\">p</i>", q))} is a <b>terminating</b> decimal.`,
    lines:[`<i class="lv">p</i>${EQ}@F0@`], fields:[{ t:"num", int:true, check:v => { const p = Number(v); if(!Number.isInteger(p) || p < 1 || p >= q) return { nudge:`Choose a whole number from 1 to ${q - 1}.` }; return only25(q / gcd(p, q)); } }],
    why:why(`${q} = ${primesOf(q).join(" × ")}. The ${primesOf(q).filter(x => x !== 2 && x !== 5).join(" and ")} must pair off, so ${LV("p")} must be a multiple of ${q / primesOf(q).filter(x => x === 2 || x === 5).reduce((a, b) => a * b, 1)}: ${listAnd(good.map(String))} all work (${M(`${hf(good[0], q)} = ${frH(good[0], q)} = ${qD(good[0], q)}`)}).`) };
  return item(it);
}
/* Spicy: a fraction between two decimals */
function gBetweenF(){
  const d = pick(["1", "2", "3", "4", "5", "6", "7", "8"]);
  const lo = { w:"0", pre:d, blk:"" }, hi = { w:"0", pre:"", blk:d }, vl = decV(lo), vh = decV(hi);
  const it = { cat:"rn-order", q:`Write a fraction that is between ${M(RD(lo))} and ${M(RD(hi))}.`,
    lines:[`@F0@`], fields:[{ t:"frac", check:V => ltV(vl, V) && ltV(V, vh) }],
    why:why(`${M(RD(hi))} = 0.${d}${d}${d}…, a little more than 0.${d}. Anything between works, like 0.${d}1 = ${M(hf(Number(d + "1"), 100))} or 0.${d}${d} = ${M(frH(Number(d + d), 100))}.`) };
  return item(it);
}

/* ---------------- DECIMAL TO FRACTION ---------------- */
function d2fPick(kind, lv){
  for(let t = 0; t < 600; t++){
    let q, w = 0, dec;
    if(kind === "end"){
      q = pick(lv === "sweet" ? [2, 4, 5, 10, 20, 25, 50] : [8, 40, 125, 16, 20, 25, 200]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      const mx = lv === "sweet" ? 2 : lv === "mild" ? 3 : 3;
      if(D.blk || D.pre.length > mx || (lv === "mild" && D.pre.length < 2)) continue;
      dec = { w:0, a:D.pre, b:"" };
    } else if(kind === "loop"){
      q = pick(lv === "medium" ? [3, 9, 11, 33, 99] : [27, 37, 111, 11, 33]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      if(D.pre || !D.blk || D.blk.length > (lv === "medium" ? 2 : 3)) continue;
      if(lv === "spicy" && D.blk.length < 2) continue;
      dec = { w:0, a:"", b:D.blk };
    } else {
      q = pick(lv === "medium" ? [6, 15, 18, 30, 45] : [12, 18, 22, 30, 36, 44, 45, 90]);
      const p = pick(coprimeTo(q, 1, q - 1)), D = decOf(p, q);
      if(!D.pre || !D.blk || D.pre.length > 2 || D.blk.length > 2) continue;
      dec = { w:0, a:D.pre, b:D.blk };
    }
    const k = "d" + JSON.stringify(dec);
    if(USED.has(k)) continue; USED.add(k);
    return dec;
  }
  return { w:0, a:"75", b:"" };
}
const qOf2 = (dec, kind) => ({ tab:2, kind:kind || (dec.b ? (dec.a ? "later" : "loop") : "end"), w:dec.w, a:dec.a, b:dec.b });
function fracSlips(dec, R){
  const out = [];
  if(!dec.b){
    const N = R.N, k = dec.a.length;
    if(k >= 2) out.push({ V:valOf(N, Math.pow(10, k - 1)), msg:`Count the places: the last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}.` });
    out.push({ V:valOf(N, Math.pow(10, k + 1)), msg:`Count the places: the last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}.` });
  } else {
    const t = dec.b.length, wd = String(dec.w), dig = dec.a + dec.b;
    out.push({ V:valOf(Number(wd + dig), Math.pow(10, dig.length)), msg:`That fraction is ${wd}.${dig}, a decimal that stops: this one never stops.` });
    if(dec.a) out.push({ V:valOf(Number(wd + dig), Number("9".repeat(dig.length))), msg:`The ${dec.a} doesn't repeat: it needs its own shift (× ${Math.pow(10, dec.a.length)} first).` });
    if(t >= 2 && !dec.a) out.push({ V:valOf(Number(dec.b), 9), msg:`The block has ${t} digits, so it is over ${"9".repeat(t)}, not 9.` });
  }
  return out;
}
/* a decimal as a fraction in simplest form */
function gFrac(lv, kind, opt){
  opt = opt || {};
  const dec = d2fPick(kind, lv);
  if(opt.whole) dec.w = rnd(1, 3);
  const q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const it = { cat:dec.b ? "rn-rec" : "rn-frac", q:`Write as a fraction in simplest form.${dec.w ? " (An improper fraction or a mixed number.)" : ""}`,
    lines:[`<span class="qx">${X}</span>${EQ}@F0@`], fields:[{ t:"frac", n:R.n, d:R.d, mixed:dec.w > 0, slips:fracSlips(dec, R) }],
    why:why(dec.b ? `${M(`${LV("x")} = ${X}`)}. ${R.s ? `× ${R.M1} then ` : ""}× ${thou(R.M2 / (R.M1 || 1))} lines the tails up: ${M(`${mlab(R.M2)} − ${mlab(R.M1)} = ${thou(R.N)}`)}, so ${M(`${LV("x")} = ${hf(thou(R.N), thou(R.D))} = ${mixedH(R.N, R.D)}`)}.`
      : `${M(X)} is ${thou(R.N)} ${PLACE[dec.a.length]}: ${M(`${hf(thou(R.N), thou(R.D))} = ${mixedH(R.N, R.D)}`)}.`) };
  return withModel(item(it), q2, dec.b ? "line" : "place");
}
/* place value: which column is the last digit in? */
function gPlace(lv){
  const dec = d2fPick("end", lv === "sweet" ? "mild" : lv), k = dec.a.length, last = dec.a.slice(-1);
  const X = RD({ w:"0", pre:dec.a, blk:"" });
  const it = { cat:"rn-frac", q:`In ${M(X)}, the last digit ${last} is in which column?`, mc:mcFixed(PLACE.slice(1, 5).map((p, i) => [p, i + 1 === k])),
    why:why(`${M(X)}: ${dec.a.split("").map((c, i) => `${c} ${PLACE[i + 1]}`).join(", ")}. So ${M(X)} = ${thou(Number(dec.a))} ${PLACE[k]} = ${M(hf(thou(Number(dec.a)), thou(Math.pow(10, k))))}.`) };
  return item(it);
}
/* fill the fraction: 0.35 = □/100 = □/□ */
function gFillEnd(lv){
  const dec = d2fPick("end", lv), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const lines = [`<span class="qx">${X}</span>${EQ}<span class="fIn">@F0@<span class="bar"></span><span class="fixD">${thou(R.D)}</span></span>${EQ}<span class="fIn">@F1@<span class="bar"></span>@F2@</span>`];
  const it = { cat:"rn-frac", q:`Fill in the boxes. The last fraction is in simplest form.`, lines,
    fields:[{ t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
    why:why(`${M(`${X} = ${hf(thou(R.N), thou(R.D))}`)} (${thou(R.N)} ${PLACE[dec.a.length]}). Divide the top and bottom by ${R.g}: ${M(hf(R.n, R.d))}.`) };
  it.simpCheck = true;
  return withModel(item(it), q2, "place");
}
/* which fraction equals this decimal? */
function gMatch(lv){
  if(lv === "mild"){
    const n = pick([1, 2, 4, 5, 7, 8]), D = { w:"0", pre:"", blk:String(n) };
    const right = n === 3 || n === 6 ? hf(n / 3, 3) : hf(n, 9);
    const it = { cat:"rn-rec", q:`Which fraction equals ${M(RD(D))}?`, mc:mcOf(right, [hf(n, 10), hf(n * 11, 100), hf(1, n === 1 ? 3 : n)]), mcMath:true,
      why:why(`${M(`${hf(1, 9)} = ${RD({ w:"0", pre:"", blk:"1" })}`)} (1 ÷ 9 = 0.111…), so ${M(RD(D))} = ${n} lots of that = ${M(right)}. ${M(hf(n, 10))} = 0.${n} stops.`) };
    return item(it);
  }
  const dec = d2fPick("end", lv), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const right = hf(R.n, R.d), N0 = Number(dec.a), k = dec.a.length;
  /* wrong fractions: never one that happens to have the same value */
  const cands = [[N0, Math.pow(10, k + 1)], [R.d, R.n], [N0, Math.pow(10, Math.max(1, k - 1))], [R.n + 1, R.d], [R.n, R.d + 1], [N0, 10 * Math.pow(10, k) + 1]]
    .filter(([n, d]) => n > 0 && d > 0 && n * R.d !== d * R.n).map(([n, d]) => hf(n, d));
  const it = { cat:"rn-frac", q:`Which fraction equals ${M(X)}?`, mc:mcOf(right, cands), mcMath:true,
    why:why(`${M(X)} = ${M(hf(thou(R.N), thou(R.D)))} = ${M(right)}.`) };
  return withModel(item(it), q2, "place");
}
/* a decimal as a percentage */
function gPctD(lv){
  const rec = lv !== "sweet" && Math.random() < (lv === "mild" ? .35 : .6);
  let D, P, Q;
  if(rec){ const n = pick([1, 2, 4, 5, 7, 8]); D = { w:"0", pre:"", blk:String(n) }; P = 100 * n; Q = 9; }
  else { const dec = d2fPick("end", lv); D = { w:"0", pre:dec.a, blk:"" }; const V = decV(D); P = Number(V[0]) * 100; Q = Number(V[1]); }
  const it = { cat:"rn-pct", q:`Write as a percentage.${rec ? " Tap to put dots on any digits that repeat." : ""}`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@<span class="unitW">%</span>`], fields:[{ t:"dec", P, Q, dots:true, pct:true }],
    why:why(`× 100 moves every digit two places left: ${M(`${RD(D)} = ${pctH(RD(longDiv(P, Q).dec))}`)}.`) };
  return item(it);
}
/* spot the mistake */
function gMisD(lv){
  const nm = who(), kind = lv === "mild" ? "place" : lv === "medium" ? pick(["over10", "place"]) : pick(["x10", "over10"]);
  if(kind === "place"){
    const dec = d2fPick("end", "mild"), k = dec.a.length, N0 = Number(dec.a), X = RD({ w:"0", pre:dec.a, blk:"" });
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${X} = ${hf(N0, Math.pow(10, k - 1))}`)}. What went wrong?`,
      mc:mcOf(`The last digit is in the ${PLACE[k]} column, so it is over ${thou(Math.pow(10, k))}`, [`${nm} should have written ${hf(Math.pow(10, k - 1), N0)}`, `Nothing: it's right`, `A decimal can't be written as a fraction`]),
      why:why(`${M(X)} = ${thou(N0)} ${PLACE[k]} = ${M(`${hf(thou(N0), thou(Math.pow(10, k)))} = ${frH(N0, Math.pow(10, k))}`)}. ${nm}'s fraction is ${M(String(N0 / Math.pow(10, k - 1)))}, ten times too big.`) };
    return item(it);
  }
  if(kind === "over10"){
    const n = pick([2, 4, 5, 7, 8]), D = { w:"0", pre:"", blk:String(n) };
    const it = { cat:"rn-mistake", q:`${nm} wrote ${M(`${RD(D)} = ${hf(n, 10)}`)}. What went wrong?`,
      mc:mcOf(`${hf(n, 10)} = 0.${n} stops; ${RD(D)} never stops, it is ${hf(n, 9)}`, [`Nothing: it's right`, `It should be ${hf(n, 100)}`, `A recurring decimal can't be a fraction`]),
      why:why(`${M(`${LV("x")} = 0.${String(n).repeat(4)}…`)}; ${M(`10${LV("x")} = ${n}.${String(n).repeat(4)}…`)}; subtract: ${M(`9${LV("x")} = ${n}`)}, so ${M(`${LV("x")} = ${hf(n, 9)}`)}. ${M(hf(n, 10))} is 0.${n}, which is smaller.`) };
    return withModel(item(it), qOf2({ w:0, a:"", b:String(n) }), "line");
  }
  const b = String(rnd(1, 8)) + String(rnd(1, 9)), D = { w:"0", pre:"", blk:b }, x10 = b[0] + "." + b[1] + b + "…";
  const it = { cat:"rn-mistake", q:`To write ${M(RD(D))} as a fraction, ${nm} multiplied by 10: ${M(`10${LV("x")} = ${x10}`)}. Why won't the tails take away?`,
    mc:mcOf(`The block ${b} has two digits, so × 100 is needed to shift it a whole block`, [`${nm} should have multiplied by 9`, `Recurring decimals can't be written as fractions`, `${nm} should subtract first, then multiply`]),
    why:why(`× 10 shifts the digits one place, so the tails are out of step. × 100 shifts a whole block: ${M(`100${LV("x")} = ${b}.${b}${b}…`)}, then ${M(`99${LV("x")} = ${Number(b)}`)} and ${M(`${LV("x")} = ${hf(Number(b), 99)}${gcd(Number(b), 99) > 1 ? " = " + frH(Number(b), 99) : ""}`)}.`) };
  return withModel(item(it), qOf2({ w:0, a:"", b }), "line");
}
/* use 0.1̇ = 1/9 (or 0.0̇1̇ = 1/99) */
function gNinth(lv){
  if(lv === "mild"){
    const n = fresh(() => pick([2, 4, 5, 7, 8]), x => "n9" + x), D = { w:"0", pre:"", blk:String(n) };
    const it = { cat:"rn-rec", q:`${M(`${RD({ w:"0", pre:"", blk:"1" })} = ${hf(1, 9)}`)}. Use it to write ${M(RD(D))} as a fraction.`,
      lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n, d:9 }],
      why:why(`${M(RD(D))} is ${n} lots of ${M(RD({ w:"0", pre:"", blk:"1" }))}, so it is ${n} × ${M(hf(1, 9))} = ${M(hf(n, 9))}.`) };
    return item(it);
  }
  const b = fresh(() => { const x = rnd(2, 98); return x % 11 === 0 || x % 10 === 0 ? null : String(x).padStart(2, "0"); }, x => "n99" + x);
  const D = { w:"0", pre:"", blk:b };
  const it = { cat:"rn-rec", q:`${M(`${RD({ w:"0", pre:"", blk:"01" })} = ${hf(1, 99)}`)}. Use it to write ${M(RD(D))} as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n:frSimp(Number(b), 99)[0], d:frSimp(Number(b), 99)[1] }],
    why:why(`${M(RD(D))} is ${Number(b)} lots of ${M(RD({ w:"0", pre:"", blk:"01" }))}: ${M(`${hf(Number(b), 99)}${gcd(Number(b), 99) > 1 ? " = " + frH(Number(b), 99) : ""}`)}.`) };
  return item(it);
}
/* which number do you multiply by? */
function gMult(lv){
  if(lv === "spicy" && Math.random() < .5){
    const dec = d2fPick("later", "spicy"), X = RD(decFromParts(0, dec.a, dec.b)), s = dec.a.length, t = dec.b.length;
    const r1 = Math.pow(10, s), r2 = Math.pow(10, s + t);
    const right = `${thou(r1)} and ${thou(r2)}`;
    const it = { cat:"rn-shift", q:`To write ${M(X)} as a fraction, which two numbers do you multiply ${M(LV("x"))} by, so the tails line up?`,
      mc:mcOf(right, [`${thou(r1 * 10)} and ${thou(r2 * 10)}`, `1 and ${thou(Math.pow(10, t))}`, `${thou(r2)} and ${thou(r2 * 10)}`, `10 and 100`, `100 and 1000`]),
      why:why(`× ${r1} moves the ${dec.a} in front of the point; × ${thou(r2)} moves a whole block more. Both then have the same tail, so they take away.`) };
    return withModel(item(it), qOf2(dec), "block");
  }
  const t = lv === "medium" ? pick([1, 2, 2]) : pick([2, 3]);
  let b; do { b = String(rnd(Math.pow(10, t - 1), Math.pow(10, t) - 1)); } while(t > 1 && new Set(b).size === 1);
  const D = { w:"0", pre:"", blk:b }, right = thou(Math.pow(10, t));
  const it = { cat:"rn-shift", q:`To write ${M(RD(D))} as a fraction, what do you multiply ${M(LV("x"))} by, so the tails line up?`,
    mc:mcFixed([10, 100, 1000, 10000].map(n => [thou(n), n === Math.pow(10, t)])),
    why:why(`The block ${b} has ${plural(t, "digit")}, so × ${right} shifts it exactly one block: ${M(`${right}${LV("x")} = ${b}.${digitsOf(D, 6)}…`)}, with the same tail as ${M(LV("x"))}.`) };
  return withModel(item(it), qOf2({ w:0, a:"", b }), "block");
}
/* fill the working (one shift, or two) */
function gWork(lv){
  if(lv === "spicy"){
    const dec = d2fPick("later", "spicy"), q2 = qOf2(dec), R = derive(q2), X = RD(R.x), s = dec.a.length, t = dec.b.length;
    const lines = [
      `${M(`${LV("x")} = ${R.x.w}.${digitsOf(R.x, 6)}…`)}`,
      `${M(`@F0@${LV("x")} = ${shifted(R.x, s)}`)}`,
      `${M(`@F1@${LV("x")} = ${shifted(R.x, s + t)}`)}`,
      `${M(`@F2@${LV("x")} = @F3@`)}`,
      `${M(`${LV("x")} = `)}<span class="fIn">@F4@<span class="bar"></span>@F5@</span><span class="whenL">simplest form</span>`];
    const it = { cat:"rn-shift", q:`Fill in the working to write ${M(X)} as a fraction.`, workLines:lines,
      fields:[{ t:"num", ans:String(R.M1), int:true }, { t:"num", ans:String(R.M2), int:true }, { t:"num", ans:String(R.M2 - R.M1), int:true }, { t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
      why:why(`${M(`${mlab(R.M2)} − ${mlab(R.M1)} = ${mlab(R.M2 - R.M1)}`)}; the tails take away, so ${M(`${mlab(R.M2 - R.M1)} = ${thou(R.N)}`)} and ${M(`${LV("x")} = ${hf(thou(R.N), thou(R.D))} = ${frH(R.N, R.D)}`)}.`) };
    return item(it);
  }
  const dec = d2fPick("loop", "medium"), q2 = qOf2(dec), R = derive(q2), X = RD(R.x);
  const lines = [
    `${M(`${LV("x")} = ${R.x.w}.${digitsOf(R.x, 6)}…`)}`,
    `${M(`@F0@${LV("x")} = ${shifted(R.x, R.t)}`)}`,
    `${M(`@F1@${LV("x")} = @F2@`)}`,
    `${M(`${LV("x")} = `)}<span class="fIn">@F3@<span class="bar"></span>@F4@</span><span class="whenL">simplest form</span>`];
  const it = { cat:"rn-shift", q:`Fill in the working to write ${M(X)} as a fraction.`, workLines:lines,
    fields:[{ t:"num", ans:String(R.M2), int:true }, { t:"num", ans:String(R.M2 - 1), int:true }, { t:"num", ans:String(R.N), int:true }, { t:"num", ans:String(R.n), int:true }, { t:"num", ans:String(R.d), int:true }],
    why:why(`× ${R.M2} shifts one whole block; subtract ${M(LV("x"))}: ${M(`${mlab(R.M2 - 1)} = ${R.N}`)}, so ${M(`${LV("x")} = ${hf(R.N, R.D)}${R.g > 1 ? " = " + frH(R.N, R.D) : ""}`)}.`) };
  return withModel(item(it), q2, "block");
}
/* 0.9̇ = 1 */
function gNine(lv){
  if(lv === "medium"){
    const it = { cat:"rn-nine", q:`Is ${M(RD({ w:"0", pre:"", blk:"9" }))} equal to 1?`,
      mc:mcFixed([["Yes: they are two ways of writing the same number", true], ["No: it is a tiny bit less than 1", false], ["No: it gets closer to 1 but never gets there", false], ["Only if you round it", false]]),
      why:why(`${M(`${LV("x")} = 0.999…`)}; ${M(`10${LV("x")} = 9.999…`)}; subtract: ${M(`9${LV("x")} = 9`)}, so ${M(`${LV("x")} = 1`)}. There is no gap between them: they are the same point on the number line.`) };
    return withModel(item(it), { tab:2, kind:"nine", w:0, a:"", b:"9" }, "line");
  }
  const pre = fresh(() => pick(["3", "4", "1", "7", "24", "62"]), x => "n9" + x), D = { w:"0", pre, blk:"9" };
  const V = decV(D), [n, d] = frSimp(Number(V[0]), Number(V[1]));
  const it = { cat:"rn-nine", q:`Write ${M(RD(D))} as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(D)}</span>${EQ}@F0@`], fields:[{ t:"frac", n, d }],
    why:why(`The 9s never stop, so there is no gap: ${M(RD(D))} = 0.${String(Number(pre) + 1).padStart(pre.length, "0")} = ${M(hf(n, d))}. (Shift and subtract gives the same.)`) };
  return item(it);
}
/* Spicy: add two recurring decimals */
function gSum(){
  const a = rnd(1, 6), b = rnd(1, 8 - a), A = { w:"0", pre:"", blk:String(a) }, Bd = { w:"0", pre:"", blk:String(b) };
  const it = { cat:"rn-rec", q:`Work out ${M(`${RD(A)} + ${RD(Bd)}`)}. Write the answer as a fraction in simplest form.`,
    lines:[`<span class="qx">${RD(A)} + ${RD(Bd)}</span>${EQ}@F0@`], fields:[{ t:"frac", n:frSimp(a + b, 9)[0], d:frSimp(a + b, 9)[1] }],
    why:why(`${M(`${hf(a, 9)} + ${hf(b, 9)} = ${hf(a + b, 9)}${gcd(a + b, 9) > 1 ? " = " + frH(a + b, 9) : ""}`)}, and ${M(RD({ w:"0", pre:"", blk:String(a + b) }))} as a decimal.`) };
  return item(it);
}

/* ---------------- RATIONAL OR IRRATIONAL ---------------- */
const nonSq = (lo, hi) => { const a = []; for(let n = lo; n <= hi; n++) if(!isSquare(n)) a.push(n); return a; };
const rootQ = n => ({ tab:3, kind:n === 2 ? "root2" : "root", n });
/* between which two whole numbers? */
function gBetween(lv){
  const pool = lv === "sweet" ? nonSq(2, 30) : lv === "mild" ? nonSq(30, 99) : lv === "medium" ? nonSq(20, 99) : nonSq(101, 200);
  const n = fresh(() => pick(pool), x => "rt" + x), a0 = Math.floor(Math.sqrt(n));
  const it = { cat:"rn-root", q:`${M(RAD(n))} is between which two whole numbers?`,
    lines:[`<span class="qx">${RAD(n)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:String(a0), int:true, wrongs:[{ v:String(Math.round(n / 2)), msg:`${M(RAD(n))} isn't half of ${n}: it is the number that squares to ${n}.` }] }, { t:"num", ans:String(a0 + 1), int:true }], pairSwap:true,
    why:why(`${M(`${a0}² = ${a0 * a0}`)} and ${M(`${a0 + 1}² = ${(a0 + 1) * (a0 + 1)}`)}. ${n} is between them, so ${M(RAD(n))} is between ${a0} and ${a0 + 1}.`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootWhole(n));
}
/* squeeze to one decimal place (Mild: with a table of squares) */
function gSqueeze1(lv){
  const n = fresh(() => pick(nonSq(2, lv === "mild" ? 20 : 60)), x => "rt" + x), L = squeeze(n, 1);
  const lo = L.lo, hi = L.hi, j = Math.round(L.loV * 10);
  let table = "";
  if(lv === "mild"){
    const rows = [j - 1, j, j + 1, j + 2].map(k => { const v = (k / 10).toFixed(1); return `${v}² = ${trimZ((k * k / 100).toFixed(2))}`; });
    table = rows.map(r => `<span class="nw sq">${r}</span>`).join("");
  }
  const it = { cat:"rn-root", q:`${M(RAD(n))} is between which two numbers with <b>one</b> decimal place?${lv === "mild" ? " Use the squares." : " Square your guesses to check."}`,
    working:table || null,
    lines:[`<span class="qx">${RAD(n)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:lo }, { t:"num", ans:hi }], pairSwap:true,
    why:why(`${M(`${lo}² = ${L.lo2}`)}, less than ${n}, and ${M(`${hi}² = ${L.hi2}`)}, more than ${n}. So ${M(RAD(n))} is between ${lo} and ${hi}.`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootBefore(n));
}
/* Spicy: squeeze to two decimal places from given squares */
function gSqueeze2(){
  const n = fresh(() => pick(nonSq(5, 60)), x => "s2" + x), L = squeeze(n, 2), L1 = squeeze(n, 1);
  const lo = L.lo, hi = L.hi, step = .01;
  const f = v => v.toFixed(2);
  const right = `${lo} and ${hi}`;
  const it = { cat:"rn-root", q:`${M(`${lo}² = ${L.lo2}`)} and ${M(`${hi}² = ${L.hi2}`)}. Which is true?`,
    mc:mcOf(`${RAD(n)} is between ${right}`, [`${RAD(n)} is between ${f(L.hiV)} and ${f(L.hiV + step)}`, `${RAD(n)} is between ${L.lo2} and ${L.hi2}`, `${RAD(n)} = ${lo} exactly`]),
    why:why(`${n} is between ${L.lo2} and ${L.hi2}, so ${M(RAD(n))} is between ${lo} and ${hi}. It is never exactly ${lo}: no decimal that stops squares to exactly ${n}.`) };
  return item(it);
}
/* a square of a decimal */
function gSquare(lv){
  const n = fresh(() => pick([2, 3, 5, 7, 10]), x => "rt" + x), k = lv === "sweet" ? 1 : 2, L = squeeze(n, k);
  const v = L.lo, sq = L.lo2;
  const it = { cat:"rn-root", q:`Work out ${M(`${v}²`)}. Is ${M(v)} exactly ${M(RAD(n))}?`,
    lines:[`<span class="qx">${v}²</span>${EQ}@F0@`], fields:[{ t:"num", ans:sq, wrongs:[{ v:trimZ((Number(v) * 2).toFixed(4)), msg:`Squaring means × itself: ${v} × ${v}, not ${v} × 2.` }] }],
    why:why(`${M(`${v} × ${v} = ${sq}`)}, a little ${Number(sq) < n ? "less" : "more"} than ${n}. So ${M(v)} is close to ${M(RAD(n))} but not exactly it.`) };
  return withModel(item(it), rootQ(n), stopRootBefore(n));
}
/* rational or irrational? (one number) */
const CL_F = { sweet:["int", "term", "frac", "sq", "surd", "pi"], mild:["int", "term", "frac", "rec", "sq", "surd", "pi", "pi7", "cube"], medium:["frac", "rec", "sq", "surd", "pi", "pi7", "cube", "pat", "nsurd"], spicy:["pat", "nsurd", "cube", "pi", "sq", "pi7", "rec", "surd"] };
function gClass(lv){
  const idx = fresh(() => { const ok = SORTPOOL.map((c, i) => [c, i]).filter(([c]) => CL_F[lv].includes(c.f) && !(c.f === "pi" && c.fr && lv === "sweet") && !(c.f === "sq" && c.rad === "0.25" && lv === "sweet")); return pick(ok)[1]; }, x => "c" + x);
  const c = SORTPOOL[idx];
  const it = { cat:"rn-class", q:`Is ${M(cardH(c))} rational or irrational?`, mc:mcFixed([["Rational: it can be written as a fraction", c.rat], ["Irrational: it can't be written as a fraction", !c.rat]]),
    why:why(`${c.why} ${c.rat ? "So it is <b>rational</b>." : "So it is <b>irrational</b>."}`) };
  return item(it);
}
/* sort six numbers */
function makeSortL(lv){
  const fams = CL_F[lv === "sweet" ? "sweet" : lv === "mild" ? "mild" : "medium"];
  for(let tries = 0; tries < 600; tries++){
    const pool = SORTPOOL.filter(c => fams.includes(c.f) || (lv === "spicy"));
    const nRat = rnd(2, 4), rats = shuffle(pool.filter(c => c.rat)), irr = shuffle(pool.filter(c => !c.rat));
    const out = [], famSeen = new Set();
    const take = (list, n) => { for(const c of list){ if(out.length >= 6 || n <= 0) break; if(famSeen.has(c.f) && c.f !== "surd") continue; if(out.some(o => Math.abs(o.v - c.v) < .3)) continue; out.push(c); famSeen.add(c.f); n--; } };
    take(rats, nRat); take(irr, 6 - out.length);
    if(out.length !== 6) continue;
    const lo = Math.min(...out.map(c => c.v)), hi = Math.max(...out.map(c => c.v));
    if(hi - lo > 5.2 || hi - lo < 2) continue;
    if(out.filter(c => c.rat).length < 2 || out.filter(c => !c.rat).length < 2) continue;
    const key = "sort" + out.map(c => SORTPOOL.indexOf(c)).sort().join(",");
    if(USED.has(key)) continue; USED.add(key);
    return shuffle(out).map(c => SORTPOOL.indexOf(c));
  }
  return makeSort();
}
function gSort(lv){
  const cards = makeSortL(lv);
  const it = { cat:"rn-class", q:`Sort each number: <b>rational</b> (a fraction: its decimal stops or repeats) or <b>irrational</b> (never stops, never repeats)?`,
    sort:cards.map(i => ({ i, c:SORTPOOL[i] })),
    why:why(cards.map(i => { const c = SORTPOOL[i]; return `${M(cardH(c))}: ${c.rat ? "rational" : "irrational"}`; }).join("; ") + ".") };
  return withModel(item(it), { tab:3, kind:"sort", cards }, "cards");
}
/* π */
function gPi(lv){
  if(lv === "sweet"){
    const it = { cat:"rn-pi", q:`Which is π correct to 2 decimal places?`, mc:mcFixed([["3.14", true], ["3.41", false], ["3.12", false], ["3.16", false]]),
      why:why(`π = 3.14159…, so to 2 decimal places π ≈ 3.14. It is irrational: its digits never stop or repeat.`) };
    return withModel(item(it), { tab:3, kind:"pi" }, "roll");
  }
  if(lv === "mild"){
    const it = { cat:"rn-pi", q:`Is ${M(hf(22, 7))} equal to π?`,
      mc:mcFixed([[`No: ${hf(22, 7)} is a fraction, so it is rational; π is irrational`, true], ["Yes: they are the same number", false], [`No: ${hf(22, 7)} is irrational and π is rational`, false], ["Yes, because they agree to 2 decimal places", false]]),
      why:why(`${M(`${hf(22, 7)} = ${RD({ w:"3", pre:"", blk:"142857" })}`)} repeats, so it is rational. π = 3.14159… never stops or repeats. They agree only to 2 decimal places.`) };
    return withModel(item(it), { tab:3, kind:"pi" }, "z2");
  }
  const it = { cat:"rn-pi", q:`Which is closer to π: ${M(hf(22, 7))} or ${M("3.14")}?`,
    mc:mcFixed([[hf(22, 7), true], ["3.14", false], ["They are equally close", false], ["Both are exactly π", false]]), mcMath:true,
    why:why(`π = 3.14159…; ${M(`${hf(22, 7)} = 3.14285…`)} is 0.00126… above it, and 3.14 is 0.00159… below it. So ${M(hf(22, 7))} is a little closer, but neither is π.`) };
  return withModel(item(it), { tab:3, kind:"pi" }, "z2");
}
/* which letter marks √n on the number line? */
function nlSVG(lo, hi, pts){
  const W = 520, H = 92, x0 = 26, x1 = W - 26, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), y = 54;
  let s = `<svg class="nlQ" viewBox="0 0 ${W} ${H}" role="img" aria-label="A number line from ${lo} to ${hi} with points A, B, C and D">`;
  s += `<line x1="${x0 - 10}" y1="${y}" x2="${x1 + 10}" y2="${y}" stroke="#334155" stroke-width="2.4"/>`;
  for(let v = lo; v <= hi; v++){ s += `<line x1="${X(v)}" y1="${y - 8}" x2="${X(v)}" y2="${y + 8}" stroke="#334155" stroke-width="2"/><text x="${X(v)}" y="${y + 28}" text-anchor="middle" class="nlT">${v}</text>`;
    if(v < hi) for(let k = 1; k < 10; k++){ const xv = X(v + k / 10); s += `<line x1="${xv}" y1="${y - 4}" x2="${xv}" y2="${y + 4}" stroke="#94a3b8" stroke-width="1.2"/>`; } }
  pts.forEach(([v, lab]) => { s += `<circle cx="${X(v)}" cy="${y}" r="6.5" fill="#0f766e"/><text x="${X(v)}" y="${y - 16}" text-anchor="middle" class="nlL">${lab}</text>`; });
  return s + `</svg>`;
}
function gLetter(lv){
  const n = fresh(() => pick(lv === "sweet" ? [2, 3, 5, 7, 8, 10] : [11, 12, 13, 15, 17, 18, 19, 20, 24]), x => "rt" + x);
  const v = Math.sqrt(n), lo = Math.max(0, Math.floor(v) - 2), hi = lo + 5;
  const cand = [v, n / 2, v + .55, v - .6, Math.floor(v) + .15, v + 1.1].filter(x => x > lo + .1 && x < hi - .1);
  const vals = [v]; cand.slice(1).forEach(x => { if(vals.length < 4 && vals.every(y => Math.abs(y - x) > .32)) vals.push(x); });
  while(vals.length < 4){ const x = lo + .3 + Math.random() * 4.4; if(vals.every(y => Math.abs(y - x) > .32)) vals.push(x); }
  const sorted = vals.slice().sort((a, b) => a - b), labs = ["A", "B", "C", "D"], right = labs[sorted.indexOf(v)];
  const it = { cat:"rn-root", q:`Which point marks ${M(RAD(n))}?`, working:nlSVG(lo, hi, sorted.map((x, i) => [x, labs[i]])),
    mc:mcFixed(labs.map(l => [l, l === right])), mcRow:true,
    why:why(`${M(`${Math.floor(v)}² = ${Math.floor(v) ** 2}`)} and ${M(`${Math.floor(v) + 1}² = ${(Math.floor(v) + 1) ** 2}`)}, so ${M(RAD(n))} ≈ ${v.toFixed(2)}: point ${right}.${n / 2 > lo && n / 2 < hi ? ` (${n / 2} is half of ${n}, not its square root.)` : ""}`) };
  return withModel(item(it), n <= 99 ? rootQ(n) : null, stopRootWhole(n));
}
/* exact lengths: the diagonal of a rectangle */
function gExact(lv){
  const pairs = lv === "medium" ? [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [4, 1]] : [[5, 2], [4, 2], [5, 3], [6, 1], [5, 4], [6, 2], [4, 3]];
  const [a, b] = fresh(() => pick(pairs), x => "e" + x), n = a * a + b * b;
  if(lv === "spicy"){
    const others = shuffle(pairs.filter(p => p[0] * p[0] + p[1] * p[1] !== n)).slice(0, 3);
    const it = { cat:"rn-exact", q:`Which rectangle has a diagonal of exactly ${M(isSquare(n) ? String(Math.sqrt(n)) : RAD(n))} units?`,
      mc:mcOf(`${a} by ${b}`, others.map(p => `${p[0]} by ${p[1]}`).concat([`${a + b} by ${Math.max(1, Math.abs(a - b))}`])),
      why:why(`The diagonal squared is ${M(`${a}² + ${b}² = ${a * a} + ${b * b} = ${n}`)}, so the diagonal is ${M(isSquare(n) ? String(Math.sqrt(n)) : RAD(n))}.`) };
    return item(it);
  }
  const it = { cat:"rn-exact", q:`A rectangle is ${a} by ${b}. What is the exact length of its diagonal?`,
    lines:[`<span class="whenL">diagonal</span>${EQ}<span class="qx">${RAD("@F0@")}</span>`], fields:[{ t:"num", ans:String(n), int:true,
      wrongs:[{ v:String(a + b), msg:`Add the squares of the sides, not the sides: ${a}² + ${b}².` }, { v:String((a + b) * (a + b)), msg:`That's the big ${a + b} by ${a + b} square: take away the four corners, or add ${a}² + ${b}².` }] }],
    why:why(`The tilted square on the diagonal has area ${M(`${a}² + ${b}² = ${n}`)} (the big square ${(a + b) ** 2} minus four corners of ${a * b / 2}), so its side is ${M(RAD(n))}.`) };
  return withModel(item(it), ABS[n] ? rootQ(n) : null, "big");
}
/* which of these is irrational (or rational)? */
function gSurd(lv){
  const wantIrr = Math.random() < .6;
  const R0 = [["16"], ["0.25"], ["49"], ["100"]].map(x => RAD(x[0])).concat([RD({ w:"0", pre:"", blk:"3" }), hf(22, 7), "0.75"]);
  const I0 = ["12", "20", "50", "8", "3", "15"].map(r => RAD(r)).concat(["π"]);
  const right = wantIrr ? pick(I0) : pick(R0), wrongs = shuffle(wantIrr ? R0 : I0).slice(0, 3);
  const it = { cat:"rn-class", q:`Which of these is <b>${wantIrr ? "irrational" : "rational"}</b>?`, mc:mcOf(right, wrongs), mcMath:true,
    why:why(wantIrr ? `${M(right)}: its digits never stop or repeat. The square root of a square number (like ${M(RAD(16))} = 4 or ${M(RAD("0.25"))} = 0.5) is rational, and so is any decimal that stops or repeats.`
      : `${M(right)} can be written as a fraction. The square root of a number that isn't a square (like ${M(RAD(12))}) is irrational, and so is π.`) };
  return item(it);
}
/* a rational number between two roots */
function gRatBetween(lv){
  const a = fresh(() => pick(lv === "medium" ? [2, 3, 5, 6, 7, 10] : [11, 13, 17, 18, 19, 23]), x => "rb" + x), b = a + 1;
  const vl = squeeze(a, 4), vh = squeeze(b, 4);
  const it = { cat:"rn-class", q:`Write a <b>rational</b> number that is between ${M(RAD(a))} and ${M(RAD(b))}. (A decimal that stops is fine.)`,
    lines:[`@F0@`], fields:[{ t:"dec", dots:true, anyRat:true, check:V => { /* a < V² < b, exactly */ const N = V[0], D = V[1]; return N > 0n && N * N > B(a) * D * D && N * N < B(b) * D * D; } }],
    why:why(`${M(RAD(a))} ≈ ${vl.lo} and ${M(RAD(b))} ≈ ${vh.lo}, so a number like ${((vl.loV + vh.loV) / 2).toFixed(2)} works: check, ${((vl.loV + vh.loV) / 2).toFixed(2)}² = ${(((vl.loV + vh.loV) / 2).toFixed(2) ** 2).toFixed(4)}, between ${a} and ${b}. A decimal that stops is a fraction, so it is rational.`) };
  return withModel(item(it), lv === "medium" ? rootQ(a) : null, stopRootBefore(a));
}
/* spot the mistake */
function gMisI(lv){
  const nm = who(), n = pick([2, 3, 5]), L = squeeze(n, 3);
  const it = { cat:"rn-mistake", q:`${nm} says ${M(`${RAD(n)} = ${L.lo}`)} exactly. Is ${nm} right?`,
    mc:mcOf(`No: ${L.lo}² = ${L.lo2}, not ${n}; ${RAD(n)} is irrational`, [`Yes: ${L.lo}² = ${n}`, `Yes, because a calculator shows it`, `No: ${RAD(n)} = ${(n / 2).toString()}`]),
    why:why(`${M(`${L.lo}² = ${L.lo2}`)}. No decimal that stops (or repeats) squares to exactly ${n}: ${M(RAD(n))} = ${sqrtDigits(n, 9)}… goes on forever without repeating.`) };
  return withModel(item(it), lv === "medium" ? rootQ(n) : null, stopRootBefore(n));
}
/* Spicy: why √2 can't be a fraction */
function gProof(){
  const it = { cat:"rn-proof", q:`Suppose ${M(`${RAD(2)} = ${hf(LV("a"), LV("b"))}`)}, a fraction. Then ${M(`${LV("a")}² = 2${LV("b")}²`)}. Why is that impossible?`,
    mc:mcFixed([[`A square has every prime factor in pairs: ${LV("a")}² has an even number of 2s, but 2${LV("b")}² has an odd number`, true],
      [`Because ${LV("a")} and ${LV("b")} would have to be equal`, false], [`Because 2 is a prime number, and primes have no square roots`, false], [`Because ${RAD(2)} = 1.414, which isn't a fraction`, false]]),
    why:why(`Write ${M(LV("a"))} and ${M(LV("b"))} as primes: squaring doubles every count, so ${M(`${LV("a")}²`)} and ${M(`${LV("b")}²`)} have an even number of 2s, and ${M(`2${LV("b")}²`)} one more: odd. A number can't have an even and an odd number of 2s, so ${M(RAD(2))} is not a fraction.`) };
  return item(it);
}
/* Spicy: an irrational number between two whole numbers */
function gIrrBetween(){
  const a = fresh(() => rnd(2, 6), x => "ib" + x), b = a + 1;
  const okR = RAD(a * a + rnd(1, 2 * a)), w1 = RAD((a + 1) * (a + 1)), w2 = `${a}.${rnd(1, 4)}`, w3 = hf(2 * a + 1, 2);
  const it = { cat:"rn-class", q:`Which of these is an <b>irrational</b> number between ${a} and ${b}?`, mc:mcOf(okR, [w1, w2, w3, `${RD({ w:String(a), pre:"", blk:"3" })}`]), mcMath:true,
    why:why(`${M(okR)}: its square is between ${a * a} and ${b * b}, and it isn't a square number, so it is irrational. ${M(w1)} = ${b}, and the others are fractions.`) };
  return item(it);
}
/* Spicy: k√m between two whole numbers */
function gSurdBetween(){
  const [k, m] = fresh(() => pick([[3, 5], [2, 7], [2, 10], [3, 3], [4, 2], [2, 11], [3, 2], [5, 2]]), x => "kb" + x), n = k * k * m, a0 = Math.floor(Math.sqrt(n));
  const it = { cat:"rn-root", q:`${M(`${k}${RAD(m)}`)} is between which two whole numbers?`,
    lines:[`<span class="qx">${k}${RAD(m)}</span><span class="whenL">is between</span>@F0@<span class="whenL">and</span>@F1@`],
    fields:[{ t:"num", ans:String(a0), int:true }, { t:"num", ans:String(a0 + 1), int:true }], pairSwap:true,
    why:why(`${M(`${k}${RAD(m)} = ${RAD(`${k * k} × ${m}`)} = ${RAD(n)}`)}, and ${M(`${a0}² = ${a0 * a0}`)}, ${M(`${a0 + 1}² = ${(a0 + 1) ** 2}`)}: between ${a0} and ${a0 + 1}.`) };
  return item(it);
}
/* Spicy: a product of two roots */
function gProduct(){
  const rat = Math.random() < .55;
  const [a, b] = fresh(() => pick(rat ? [[2, 8], [3, 12], [2, 18], [5, 20], [3, 27]] : [[2, 3], [2, 5], [3, 5], [2, 6], [3, 7]]), x => "p" + x), pr = a * b;
  const it = { cat:"rn-class", q:`Is ${M(`${RAD(a)} × ${RAD(b)}`)} rational or irrational?`,
    mc:mcFixed([["Rational", rat], ["Irrational", !rat]]),
    why:why(`${M(`${RAD(a)} × ${RAD(b)} = ${RAD(pr)}`)}${rat ? ` = ${Math.sqrt(pr)}, a whole number: rational. Two irrational numbers can multiply to a rational one.` : `, and ${pr} isn't a square number: irrational.`}`) };
  return item(it);
}
/* which is a whole number? */
function gWholeRoot(){
  const sq = pick([4, 9, 16, 25, 36, 49]), others = shuffle(nonSq(2, 50)).slice(0, 3);
  const it = { cat:"rn-root", q:`Which of these is a whole number?`, mc:mcOf(RAD(sq), others.map(n => RAD(n))), mcMath:true,
    why:why(`${M(`${RAD(sq)} = ${Math.sqrt(sq)}`)}, because ${M(`${Math.sqrt(sq)}² = ${sq}`)}. The others aren't square numbers, so their square roots are irrational.`) };
  return item(it);
}

/* ---------------- THE PAPERS ---------------- */
const PLANS = {
  f2d:{
    sweet:[lv => gDec(lv, "term"), lv => gDec(lv, "term"), gStop, lv => gDec(lv, "term"), lv => gDec(lv, "rec"), gDots, gStop, lv => gDec(lv, "rec"), gPct, gOrder],
    mild:[lv => gDec(lv, "term"), lv => gDec(lv, "rec"), lv => gDec(lv, "big"), lv => gDec(lv, "term"), gBlock, lv => gDec(lv, "later"), gWhich, gPct, gOrder, gMisF],
    medium:[lv => gDec(lv, "later"), lv => gDec(lv, "rec"), gWhich, lv => gDec(lv, "later"), gWhy, gMax, lv => gDec(lv, "big"), gPct, gOrder, gMisF],
    spicy:[lv => gDec(lv, "rec"), lv => gDec(lv, "later"), gRev, lv => gDec(lv, "rec"), gMax, gWhich, gMisF, gOrder, gPct, gBetweenF]
  },
  d2f:{
    sweet:[lv => gFrac(lv, "end"), lv => gFrac(lv, "end"), gPlace, gFillEnd, lv => gFrac(lv, "end"), gMatch, lv => gFrac(lv, "end", { whole:true }), gFillEnd, gPctD, lv => gFrac(lv, "end")],
    mild:[lv => gFrac(lv, "end"), lv => gFrac(lv, "end"), gFillEnd, lv => gFrac(lv, "end", { whole:true }), gMisD, lv => gFrac(lv, "end"), gPctD, gMatch, gNinth, lv => gFrac(lv, "end", { whole:true })],
    medium:[lv => gFrac(lv, "loop"), lv => gFrac(lv, "loop"), gMult, gWork, lv => gFrac(lv, "later"), lv => gFrac(lv, "loop", { whole:true }), gNine, gMisD, lv => gFrac("mild", "end", { whole:true }), lv => gFrac(lv, "loop")],
    spicy:[lv => gFrac(lv, "later"), lv => gFrac(lv, "loop"), gWork, lv => gFrac(lv, "later"), gMult, gNine, gMisD, lv => gFrac(lv, "loop", { whole:true }), gSum, gNinth]
  },
  irr:{
    sweet:[gBetween, gBetween, gClass, gPi, gSquare, gBetween, gClass, gSort, gWholeRoot, gLetter],
    mild:[gBetween, gSqueeze1, gClass, gBetween, gSqueeze1, gPi, gLetter, gClass, gSort, gSquare],
    medium:[gSqueeze1, gBetween, gExact, gSurd, gSqueeze1, gRatBetween, gPi, gSort, gMisI, gClass],
    spicy:[gSqueeze2, gSurdBetween, gExact, gProof, gIrrBetween, gRatBetween, gClass, gSort, gProduct, gClass]
  }
};
/* Mixed: 3 + 3 + 4 */
const MIXP = {
  sweet:{ f2d:[0, 2, 4], d2f:[0, 3, 8], irr:[0, 2, 3, 7] },
  mild:{ f2d:[0, 1, 6], d2f:[0, 3, 4], irr:[1, 2, 5, 8] },
  medium:{ f2d:[0, 2, 4], d2f:[0, 3, 4], irr:[0, 2, 5, 7] },
  spicy:{ f2d:[0, 2, 1], d2f:[0, 2, 5], irr:[0, 2, 3, 7] }
};
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  let fns;
  if(CFG.scope === "mix"){ const m = MIXP[lv]; fns = [].concat(m.f2d.map(i => PLANS.f2d[lv][i]), m.d2f.map(i => PLANS.d2f[lv][i]), m.irr.map(i => PLANS.irr[lv][i])); }
  else fns = PLANS[CFG.scope][lv];
  return fns.map(fn => fn(lv)).map(it => { it.level = lv; return it; });
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const i = IDX[MQ.stop];
  return i == null ? 1 : i;
}
const VIEW = mq => mq.tab === 1 ? "Short division" : mq.tab === 2 ? (mq.b ? "Shift and subtract" : "Place value") : mq.kind === "sort" ? "Sort them" : mq.kind === "pi" ? "Where is π?" : "The number line";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.set.pct = !!it.mqPct; S.set.proof = Q.levelKey !== "sweet" && Q.levelKey !== "mild";
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = VIEW(it.mq);
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx0 = 0;
  ST.forEach((s, i) => { if(!i || i > limitStep()) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}${i >= limitStep() && limitStep() < lastStep() ? " " + LOCK : ""}</span>`; mx0 = Math.max(mx0, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx0 + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ;
  const none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  renderBoard(); renderHint(); panelHead();
  it.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1700 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING
   ===================================================================== */
const DEC_MSG = { read:"Type a decimal, like 0.375 (digits and a point).", slash:"Type it as a decimal, like 0.375.", zero:"The bottom can't be 0." };
function markDec(f, raw, dots){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const d = readDec(raw, dots, { frac:f.anyRat });
  if(d.err) return { invalid:f.anyRat && d.err === "slash" ? "Type a decimal, like 1.5, or a fraction, like 3/2." : DEC_MSG[d.err] };
  if(d.trail) return { nudge:"Stop writing after the last dot: the dots mark where the repeating block starts and ends." };
  const V = decV(d);
  if(f.check){
    const r = f.check(V);
    if(r && r.nudge) return { nudge:r.nudge };
    return r ? { ok:true } : { ok:false };
  }
  const A = valOf(f.P, f.Q), C = decOf(f.P, f.Q);
  if(eqV(V, A)){
    if(d.ell && !d.blk && C.blk) return { nudge:"“…” isn't exact: put dots on the digits that repeat." };
    if(d.blk){
      if(!C.blk) return { nudge:"That's equal, but this decimal stops: write it without dots." };
      if(d.blk.length > C.blk.length) return { nudge:"That's equal, but use the shortest block: put the dots on the digits that repeat just once." };
      if(d.pre.length > C.pre.length) return { nudge:"That's equal, but start the dots where the repeating starts." };
    }
    return { ok:true };
  }
  if(C.blk && !d.blk && String(d.w) === String(C.w)){
    const n = d.pre.length;
    if(n >= 1){
      if(d.pre === digitsOf(C, n)) return { nudge:d.ell ? "Right digits, but “…” isn't exact: tap the digits that repeat to put dots on them." : "Your digits are right, but they don't stop. Tap the digits that repeat to put dots on them." };
      const fl = B(f.P) * P10(n) / B(f.Q) - B(C.w) * P10(n);
      if(B(d.pre) === fl + 1n) return { nudge:"That's rounded: the real digits go on forever. Write it exactly: tap the digits that repeat to put dots on them." };
    }
  }
  const sl = (f.slips || []).find(o => eqV(V, o.V));
  if(sl) return { ok:false, why:sl.msg };
  if(C.blk && d.blk && String(d.w) === String(C.w) && (d.pre + d.blk) === digitsOf(C, (d.pre + d.blk).length))
    return { ok:false, why:"The digits are right; check which ones repeat. The dots go on the first and last digits of the block that repeats." };
  if(!C.blk && d.blk && String(d.w) === String(C.w) && (d.pre + d.blk).startsWith(C.pre)) return { ok:false, why:"This decimal stops: no digits repeat, so it needs no dots." };
  return { ok:false };
}
function readInt(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  if(f.check){
    const v = readInt(raw); if(v == null) return { invalid:"Type a whole number." };
    const r = f.check(v); if(r && r.nudge) return { nudge:r.nudge }; return r ? { ok:true } : { ok:false };
  }
  const d = readDec(raw, []);
  if(d.err || d.blk) return { invalid:f.int ? "Type a whole number." : "Type a number, like 2.6." };
  if(f.int && d.pre && !/^0*$/.test(d.pre)) return { invalid:"Type a whole number." };
  const V = decV(d), A = decV(readDec(f.ans, []));
  if(eqV(V, A)) return { ok:true };
  const w = (f.wrongs || []).find(x => { const r = readDec(x.v, []); return !r.err && eqV(V, decV(r)); });
  if(w) return { ok:false, why:w.msg };
  return { ok:false };
}
function markFrac(f, rT, rB, rW){
  if(empty(rT) && empty(rW)) return { invalid:f.mixed ? "Fill in the fraction (the whole number box can stay empty)." : "Fill in the top of the fraction." };
  const t = empty(rT) ? 0 : readInt(rT), b = empty(rB) ? 1 : readInt(rB), w = empty(rW) ? 0 : readInt(rW);
  if(t == null || b == null || w == null) return { invalid:"Type whole numbers in the boxes." };
  if(b === 0) return { invalid:"The bottom can't be 0: dividing by 0 has no value." };
  if(!empty(rT) && empty(rB) && !(f.check)) return { invalid:"Fill in the bottom of the fraction too." };
  const V = [B(w) * B(b) + B(t), B(b)];
  if(f.check){ return f.check(V) ? { ok:true } : { ok:false }; }
  const A = valOf(f.n, f.d);
  if(eqV(V, A)){
    if(w > 0 && t >= b && t > 0) return { nudge:"That's equal, but in a mixed number the fraction part is less than 1." };
    if(t > 0 && gcd(t, b) > 1) return { nudge:"That's equal, but not in simplest form: a factor on top and the same factor underneath pair off. Divide both by it." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => eqV(V, o.V));
  if(sl) return { ok:false, why:sl.msg };
  if(eqV([V[1], V[0]], A)) return { ok:false, why:"That's upside down." };
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "dec" ? markDec(f, s.vals[f.base], s.dots[f.base]) : markFrac(f, s.vals[f.base], s.vals[f.base + 1], s.vals[f.base + 2]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.pairSwap && !res.every(r => r.ok) && s.fields.length === 2){
      const swapped = [markNum(s.fields[0], s.vals[s.fields[1].base]), markNum(s.fields[1], s.vals[s.fields[0].base])];
      if(swapped.every(r => r.ok)) return { nudge:"Right numbers: write the smaller one first." };
    }
    if(it.simpCheck && s.fields.length === 3 && !res[2].ok){
      /* the last fraction may be equal but not simplest: say so for free */
      const n = readInt(s.vals[s.fields[1].base]), d = readInt(s.vals[s.fields[2].base]);
      if(n && d && eqV([B(n), B(d)], valOf(Number(s.fields[1].ans), Number(s.fields[2].ans))) && gcd(n, d) > 1) return { nudge:"The last fraction is equal, but not in simplest form yet." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.t === "sort"){
    if(s.cards.some((c, i) => !s.picks[i])) return { invalid:"Sort every number: tap Rational or Irrational for each one." };
    const marks = s.cards.map((c, i) => (s.picks[i] === "r") === c.c.rat), ok = marks.every(Boolean);
    return { ok, marks, fix:ok ? null : s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0 };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${f.int ? "" : " wide"}${m}" data-v="${f.base}" inputmode="decimal" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "dec" && locked){
    /* settled: what was written, with its dots, in the green or red box */
    const raw = s.vals[f.base] || "", d = readDec(raw, s.dots[f.base] || [], { frac:f.anyRat });
    const shown = empty(raw) ? "—" : d.err ? esc(raw) : d.frac ? hf(String(d.n), String(d.d)) : RD({ w:(d.neg ? "−" : "") + d.w, pre:d.pre, blk:d.blk });
    return `<span class="cell ans decShow${m}">${shown}</span>`;
  }
  if(f.t === "dec") return `<input class="cell ans decIn${m}" data-v="${f.base}" data-dec="${i}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer as a ${f.pct ? "percentage" : "decimal"}"${f.pct || f.anyRat ? "" : ' placeholder="0."'}>`;
  const box = (j, cls, lab) => `<input class="cell ans ${cls}${m}" data-v="${j}" inputmode="numeric" autocomplete="off" value="${val(j)}"${ro} aria-label="${lab}">`;
  return `<span class="fracIn">${f.mixed ? box(f.base + 2, "whole", "Whole number (leave it empty for an improper fraction)") : ""}<span class="fIn">${box(f.base, "num", "The top of the fraction")}<span class="bar"></span>${box(f.base + 1, "den", "The bottom of the fraction")}</span></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
/* the dot row: the digits after the point, each one a button that puts a dot on it */
function dotRowHTML(s, f){
  const raw = s.vals[f.base] || "", d = readDec(raw, s.dots[f.base] || []), locked = s.last || s.skipped;
  const dots = (s.dots[f.base] || []).slice();
  let digits = "";
  if(!d.err && d.point && !/\(/.test(raw) && d.fd.length){
    digits = `<span class="dgW">${esc(d.neg ? "−" : "")}${esc(d.w)}.</span>` + d.fd.split("").map((c, k) =>
      `<button type="button" class="dg${dots.includes(k) ? " on" : ""}" data-dg="${k}" data-f="${f.base}" aria-pressed="${dots.includes(k)}" aria-label="Digit ${c}, place ${k + 1} after the point: ${dots.includes(k) ? "dot on" : "no dot"}"${locked ? " disabled" : ""}>${c}</button>`).join("");
  }
  const pv = d.err || empty(raw) ? `<span class="pvE muted">…</span>` : `<span class="pvE">${d.frac ? hf(String(d.n), String(d.d)) : RD({ w:(d.neg ? "−" : "") + d.w, pre:d.pre, blk:d.blk }) + (d.trail ? `<span class="trail">${d.trail}</span>` : "")}${f.pct ? "%" : ""}</span>`;
  return `<div class="dotRow" data-dotrow="${f.base}">`
    + (digits ? `<span class="dotL">Tap a digit for a dot</span><span class="dgs">${digits}</span>` : `<span class="dotL">${/\(/.test(raw) ? "Brackets round the repeating digits" : "Type the digits, then tap any that repeat"}</span>`)
    + `<span class="pvL">Reads as</span>${pv}</div>`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "sort"){
    const locked = s.last || s.skipped;
    return `<div class="sortList">` + s.cards.map((c, i) => {
      const mk = s.marks ? (s.marks[i] ? " right" : " wrong") : "";
      const btn = (k, lab) => `<button type="button" class="sBtn ${k}${s.picks[i] === k ? " on" : ""}${locked && ((k === "r") === c.c.rat) ? " truth" : ""}" data-sort="${i}" data-k="${k}"${locked ? " disabled" : ""}>${lab}</button>`;
      return `<div class="sRow${mk}"><span class="sNum">${cardH(c.c)}</span><span class="sBtns">${btn("r", "Rational")}${btn("i", "Irrational")}</span></div>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.workLines) h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  s.fields.forEach(f => { if(f.t === "dec" && f.dots && !locked) h += dotRowHTML(s, f); });
  const fx = s.fields.find(f => f.t === "frac");
  if(fx && !locked) h += `<div class="typeHint">${fx.mixed ? "A mixed number (2 and ¼: 2 in the big box) or an improper fraction (leave the big box empty)." : "Type the top and the bottom. Tab moves between the boxes."}</div>`;
  else if(s.fields.some(f => f.t === "num") && !locked && !s.fields.some(f => f.t === "dec")) h += `<div class="typeHint">${s.fields.every(f => f.int || f.check) ? "Type a whole number in each box." : "Type a number in each box."}</div>`;
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "sort" ? " isSort" : ""}${it.workLines ? " isWork" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working${it.working.startsWith("<svg") ? " pic" : it.working.includes("nw sq") ? " tbl" : ""}">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = 1; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .wSol").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => [el].concat([...el.querySelectorAll(".wLine")]).some(x => x.scrollWidth > x.clientWidth + 1) || el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function repaintDots(f){
  const s = cur().steps[0], el = $("qCard").querySelector(`[data-dotrow="${f.base}"]`);
  if(!el) return;
  const tmp = document.createElement("div"); tmp.innerHTML = dotRowHTML(s, f);
  el.replaceWith(tmp.firstElementChild);
  bindDots();
}
function bindDots(){
  const it = cur(), s = it.steps[0];
  $("qCard").querySelectorAll("[data-dg]").forEach(b => {
    if(b.dataset.bound) return; b.dataset.bound = "1";
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const base = +b.dataset.f, k = +b.dataset.dg, f = s.fields.find(x => x.base === base);
      let ds = (s.dots[base] || []).slice();
      if(ds.includes(k)) ds = ds.filter(x => x !== k);
      else { ds.push(k); if(ds.length > 2) ds.shift(); }
      s.dots[base] = ds;
      const inp = $("qCard").querySelector(`input[data-v="${base}"]`); if(inp) inp.classList.remove("right", "wrong");
      repaintDots(f);
      const nb = $("qCard").querySelector(`[data-dg="${k}"][data-f="${base}"]`); if(nb) nb.focus({ preventScroll:true });
    });
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong");
      if(inp.dataset.dec != null){
        const f = s.fields[+inp.dataset.dec], d = readDec(inp.value, []);
        const n = d.err ? 0 : d.fd.length; s.dots[f.base] = (s.dots[f.base] || []).filter(k => k < n);
        if(f.dots) repaintDots(f);
      }
    });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]) && !x.classList.contains("whole"));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  bindDots();
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-sort]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.sort; s.picks[i] = b.dataset.k;
    b.parentNode.querySelectorAll(".sBtn").forEach(x => x.classList.toggle("on", x === b));
    b.closest(".sRow").classList.remove("right", "wrong");
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;     /* or the next paint restarts a model that was gated at Medium */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = S.step;
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 240, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "rn-dec":"Fraction to decimal", "rn-stop":"Terminating or recurring?", "rn-dots":"Dot notation", "rn-pct":"Percentages",
  "rn-why":"Why it stops or repeats", "rn-order":"Comparing and ordering", "rn-frac":"Decimal to fraction (terminating)", "rn-rec":"Recurring decimal to fraction",
  "rn-shift":"Shift and subtract", "rn-nine":"0.999… = 1", "rn-root":"Square roots on the number line", "rn-pi":"π", "rn-class":"Rational or irrational?",
  "rn-exact":"Exact lengths", "rn-proof":"Why √2 is irrational", "rn-mistake":"Spot the mistake" };
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"number",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const S4T = `<span class="lvTag s4">Stage 4</span>`, PT = `<span class="lvTag path">Path</span>`;
const DESC = {
  f2d:{ sweet:`${S4T} Halves, quarters, fifths and thirds as decimals: does it stop or repeat? Dot notation, a percentage, which is larger. The model beside.`,
    mild:`${S4T} Eighths, elevenths and sixths, a fraction more than 1, how long the block is, which fraction stops, spot the mistake. The model beside.`,
    medium:`${PT} Blocks of two and three digits, simplify first, why 2s and 5s stop, the longest a block can be. The model on request.`,
    spicy:`${PT} Sevenths and thirteenths (six-digit blocks), find a numerator that makes it stop, a fraction between two decimals. No model.` },
  d2f:{ sweet:`${S4T} Decimals with 1 or 2 places as fractions in simplest form, place value, a percentage. The place value chart beside.`,
    mild:`${S4T} Three decimal places, a whole number part, spot the mistake, 0.3̇ as a fraction from 0.1̇ = 1/9. The model beside.`,
    medium:`${PT} Recurring decimals as fractions: shift, line up the tails, subtract. Fill in the working, 0.999… = 1. The model on request.`,
    spicy:`${PT} A part that doesn't repeat, blocks of three, two shifts, adding recurring decimals. No model.` },
  irr:{ sweet:`${S4T} Square roots between two whole numbers, rational or irrational, π, sort six numbers, a point on the number line. The model beside.`,
    mild:`${S4T} Squeeze a root between decimals using squares, 22/7 and π, sort, 1.41². The model beside.`,
    medium:`${PT} Squeeze by squaring, an exact length (the diagonal of a rectangle), a rational number between two roots. The model on request.`,
    spicy:`${PT} Two decimal places, why √2 can't be a fraction, 3√5 between whole numbers, products of roots. No model.` },
  mix:{ sweet:`${S4T} Three fractions to decimals, three decimals to fractions, four rational or irrational. The model beside.`,
    mild:`${S4T} The same mix, a step harder. The model beside.`,
    medium:`${PT} Recurring decimals both ways, squeezing roots, exact lengths. The model on request.`,
    spicy:`${PT} The hardest of all three. No model.` }
};
const SUB = { f2d:"Ten questions on writing a fraction as a decimal.", d2f:"Ten questions on writing a decimal as a fraction.", irr:"Ten questions on rational and irrational numbers.", mix:"Ten questions: fractions to decimals, decimals to fractions, and rational or irrational." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Sweet and Mild are the Stage 4 work; Medium and Spicy are the Stage 5 Path.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__RNQ__ = { S, Q, CFG, LEVELS, ORDER, PLANS, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markDec, markFrac, markNum,
  readDec, decV, eqV, ltV, longDiv, decOf, derive, modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, SORTPOOL,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
