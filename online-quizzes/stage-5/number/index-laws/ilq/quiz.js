/* =====================================================================
   INDEX LAWS: COUNT THE FACTORS — STUDENT QUIZZES (2026-12-10)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/index-laws-quiz/quiz-src.js + the teaching tool's maths,
   laws, steps and board (tools/tool-shell/src/index-laws.html), joined by
   tools/index-laws-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Five pages, one engine (window.ILQ.scope): Multiply · Divide · Powers ·
   Negative indices (Path) · Mixed (the three Core ones). Each runs Sweet
   to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE FACTOR TILES: the tool's own board for that question, with
   Show me ▸ / ◀. Before checking it stops before the count (the student
   counts), so the answer stays hidden; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild have the tiles
   beside the question; Medium and Spicy on request (recorded).

   Answers: boxes in the answer at Sweet and Mild (a number in front, an
   index on each base); typed from Medium (3a^2b, 1/x^3, 2^7, x^-2), a top
   box over a bottom box. Marking: only the FIRST check scores; Check again
   lets them fix it; an empty or unreadable check, or a nudge (equal but
   not in index form, a⁰ left in, a negative index where a positive one is
   asked for), is free; Next on an unanswered question counts as wrong.
   Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"index-laws-mixed-student-quiz", title:"Index Laws: Mixed", short:"Mixed", mastery:"index-laws-mixed" }, window.ILQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  probe:{ on:false, V:null }, rows:[], sel:-1, note:"", ex:{},
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", maxE:5, letters:"mix", miscon:false, law:false }
};
let MQ = null;                       /* the item whose tiles are on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, LAWS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
  /* =====================================================================
     MATHS ("maths" section: the quiz and worksheet can cut from here)
     A term is { co, nb, b }: co a whole number in front, nb = { base:index } for
     numbers written as powers (2³), b = { letter:index } (an index may be 0 or negative).
     A question is a list of items joined by × or ÷: an item is a term, or a fraction
     { n, d }, to a power p (a power that isn't 1 is written with brackets).
     A factor is a key: a prime ("2", "3"…), a base number, or a letter. Each one is a tile.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const isLet = k => /^[a-z]$/.test(k);
  const isNum = k => /^\d+$/.test(k);
  const keyRank = k => isLet(k) ? 1000 + k.charCodeAt(0) : Number(k);
  const byKey = (a, b) => keyRank(a) - keyRank(b);
  function primes(n){ n = Math.abs(n); const out = []; for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const Tm = (co, nb, b) => ({ co:co == null ? 1 : co, nb:Object.assign({}, nb || {}), b:Object.assign({}, b || {}) });
  const tL = t => Object.keys(t.b).sort(byKey);
  const tN = t => Object.keys(t.nb).sort(byKey);
  const IT = (t, p, op) => ({ t, p:p == null ? 1 : p, op:op || null });
  const IF = (n, d, p, op) => ({ f:{ n, d }, p:p == null ? 1 : p, op:op || null });
  const isBr = it => !!it.f || it.p !== 1;
  const isOneT = t => t.co === 1 && !tN(t).some(k => t.nb[k]) && !tL(t).some(k => t.b[k]);
  /* the factors a term gives with positive indices: the primes of the number in front, each base and letter as many times as its index */
  function posKeys(t){
    const out = [];
    primes(t.co).forEach(p => out.push(String(p)));
    tN(t).forEach(p => { for(let i = 0; i < t.nb[p]; i++) out.push(p); });
    tL(t).forEach(l => { for(let i = 0; i < t.b[l]; i++) out.push(l); });
    return out;
  }
  const negParts = t => tL(t).filter(l => t.b[l] < 0).map(l => ({ key:l, n:-t.b[l] }));
  const zeroLetters = t => tL(t).filter(l => t.b[l] === 0);
  /* every factor in the question, counted: + on top, − underneath */
  function netOf(q){
    const cnt = {}, nbs = new Set();
    const add = (t, s) => {
      primes(t.co).forEach(p => { cnt[p] = (cnt[p] || 0) + s; });
      tN(t).forEach(p => { cnt[p] = (cnt[p] || 0) + s * t.nb[p]; nbs.add(p); });
      tL(t).forEach(l => { cnt[l] = (cnt[l] || 0) + s * t.b[l]; });
    };
    if(q.kind === "primes"){ add(Tm(q.N), 1); primes(q.N).forEach(p => nbs.add(String(p))); return { cnt, nbs }; }
    q.items.forEach(it => { const s = (it.op === "÷" ? -1 : 1) * it.p; if(it.f){ add(it.f.n, s); add(it.f.d, -s); } else add(it.t, s); });
    return { cnt, nbs };
  }
  /* the answer with positive indices: what's left on top over what's left underneath */
  function ansOf(cnt, nbs){
    const top = Tm(1), bot = Tm(1);
    Object.keys(cnt).sort(byKey).forEach(k => {
      const v = cnt[k]; if(!v) return;
      const side = v > 0 ? top : bot, a = Math.abs(v);
      if(isLet(k)) side.b[k] = a; else if(nbs.has(k)) side.nb[k] = a; else side.co *= Math.pow(+k, a);
    });
    return { top, bot };
  }
  /* the answer with negative indices: every pronumeral on top (a number underneath stays a number) */
  function negOf(cnt){
    const top = Tm(1), bot = Tm(1);
    Object.keys(cnt).sort(byKey).forEach(k => { const v = cnt[k]; if(!v) return; if(isLet(k)) top.b[k] = v; else if(v > 0) top.co *= Math.pow(+k, v); else bot.co *= Math.pow(+k, -v); });
    return { top, bot, neg:true };
  }
  function lettersOf(q){
    if(q.kind === "primes") return [];
    const s = new Set();
    q.items.forEach(it => (it.f ? [it.f.n, it.f.d] : [it.t]).forEach(t => tL(t).forEach(l => s.add(l))));
    return [...s].sort();
  }

  /* ---------------- exact values (BigInt rationals) for Test it with numbers ---------------- */
  const BI = v => BigInt(v);
  const bAbs = v => v < 0n ? -v : v;
  function bgcd(a, b){ a = bAbs(a); b = bAbs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function rat(p, q){ if(q === 0n) return null; if(q < 0n){ p = -p; q = -q; } const g = bgcd(p, q) || 1n; return { p:p / g, q:q / g }; }
  const rMul = (a, b) => a && b ? rat(a.p * b.p, a.q * b.q) : null;
  const rDiv = (a, b) => a && b && b.p !== 0n ? rat(a.p * b.q, a.q * b.p) : null;
  const rEq = (a, b) => !!a && !!b && a.p === b.p && a.q === b.q;
  /* b to the power e: 0 to a power that isn't positive has no value */
  function bPow(b, e){ if(e > 0) return rat(b ** BI(e), 1n); if(b === 0n) return null; return e === 0 ? rat(1n, 1n) : rat(1n, b ** BI(-e)); }
  function tVal(t, V){ let r = rat(BI(t.co), 1n); for(const p of tN(t)) r = rMul(r, bPow(BI(p), t.nb[p])); for(const l of tL(t)) r = rMul(r, bPow(BI(V[l]), t.b[l])); return r; }
  function rPow(r, p){ if(!r) return null; if(p > 0) return rat(r.p ** BI(p), r.q ** BI(p)); if(r.p === 0n) return null; return p === 0 ? rat(1n, 1n) : rat(r.q ** BI(-p), r.p ** BI(-p)); }
  const itVal = (it, V) => rPow(it.f ? rDiv(tVal(it.f.n, V), tVal(it.f.d, V)) : tVal(it.t, V), it.p);
  function qVal(q, V){
    if(q.kind === "primes") return rat(BI(q.N), 1n);
    let r = rat(1n, 1n);
    for(const it of q.items){ const v = itVal(it, V); if(!v) return null; r = it.op === "÷" ? rDiv(r, v) : rMul(r, v); if(!r) return null; }
    return r;
  }
  function aVal(A, V){ const r = rDiv(tVal(A.top, V), tVal(A.bot, V)); return r && A.sign === -1 ? rat(-r.p, r.q) : r; }

  /* ---------------- writing it: plain text, HTML, and segments for the board ---------------- */
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supS = n => n === 1 ? "" : (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map(d => SUPD[+d]).join("");
  const supT = n => n < 0 ? "−" + (-n) : String(n);
  function numParts(t){
    const ns = tN(t).filter(p => t.nb[p] !== undefined), out = [];
    if(t.co !== 1 || (!ns.length && !tL(t).length)) out.push({ c:t.co });
    ns.forEach(p => out.push({ p, e:t.nb[p] }));
    return out;
  }
  function tStr(t){
    const np = numParts(t), ls = tL(t);
    const nbJoin = np.filter(x => x.p).length > 1 ? " × " : "";
    return np.map(x => x.p ? x.p + supS(x.e) : String(x.c)).join(nbJoin) + ls.map(l => l + supS(t.b[l])).join("");
  }
  const itStr = it => it.f ? `(${tStr(it.f.n)}/${tStr(it.f.d)})` + supS(it.p) : isBr(it) ? `(${tStr(it.t)})${supS(it.p)}` : tStr(it.t);
  function qText(q){
    if(q.kind === "primes") return String(q.N);
    if(q.frac && q.items.length === 2) return `${itStr(q.items[0])}/${itStr(q.items[1])}`;
    return q.items.map((it, i) => (i ? ` ${it.op} ` : "") + itStr(it)).join("");
  }
  const LV = l => `<i class="lv">${l}</i>`;
  const supH = n => n === 1 ? "" : `<span class="sp">${supT(n)}</span>`;
  function tH(t){
    const np = numParts(t), ls = tL(t);
    const nbJoin = np.filter(x => x.p).length > 1 ? `<span class="op">×</span>` : "";
    return np.map(x => x.p ? x.p + supH(x.e) : String(x.c)).join(nbJoin) + ls.map(l => LV(l) + supH(t.b[l])).join("");
  }
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const brH = (inner, p) => `<span class="br">(</span>${inner}<span class="br">)</span>${p === 1 ? "" : supH(p)}`;
  function itH(it){
    if(it.f) return brH(hf(tH(it.f.n), tH(it.f.d)), it.p);
    return isBr(it) ? `(${tH(it.t)})${supH(it.p)}` : tH(it.t);
  }
  function qH(q){
    if(q.kind === "primes") return String(q.N);
    if(q.frac && q.items.length === 2) return hf(itH(q.items[0]), itH(q.items[1]));
    return q.items.map((it, i) => (i ? `<span class="op">${it.op}</span>` : "") + itH(it)).join("");
  }
  /* an answer (or a mistake): { top, bot, neg?, sign? } */
  function aStr(A){
    const sg = A.sign === -1 ? "−" : "";
    if(A.neg && A.bot.co !== 1) return sg + `(${A.top.co}/${A.bot.co})` + tL(A.top).map(l => l + supS(A.top.b[l])).join("");
    if(isOneT(A.bot)) return sg + tStr(A.top);
    return sg + `${tStr(A.top)}/${tStr(A.bot)}`;
  }
  function aH(A){
    const sg = A.sign === -1 ? "−" : "";
    if(A.neg && A.bot.co !== 1) return sg + hf(String(A.top.co), String(A.bot.co), "sm") + tL(A.top).map(l => LV(l) + supH(A.top.b[l])).join("");
    if(isOneT(A.bot)) return sg + tH(A.top);
    return sg + hf(tH(A.top), tH(A.bot));
  }
  /* segments for an SVG text: { t, it (italic), sup, k (the factor a glyph shows: "#" the number in front, a base, a letter) } */
  function tSeg(t){
    const out = [], np = numParts(t), ls = tL(t);
    const many = np.filter(x => x.p).length > 1;
    np.forEach((x, i) => {
      if(i && many) out.push({ t:" × ", op:1 });
      if(x.p){ out.push({ t:x.p, k:x.p }); if(x.e !== 1) out.push({ t:supT(x.e), sup:1, k:x.p }); }
      else out.push({ t:String(x.c), k:"#" });
    });
    ls.forEach(l => { out.push({ t:l, it:1, k:l }); if(t.b[l] !== 1) out.push({ t:supT(t.b[l]), sup:1, k:l }); });
    return out;
  }
  function itSeg(it){
    if(isBr(it) && !it.f) return [{ t:"(", br:1 }].concat(tSeg(it.t), [{ t:")", br:1 }], it.p !== 1 ? [{ t:supT(it.p), sup:1, pw:1 }] : []);
    return tSeg(it.t);
  }
  const pw = (seg) => seg;
  /* width of a segment list in ems (math font, bold) */
  function segW(segs){
    return segs.reduce((w, s) => {
      if(s.sup) return w + .36 * s.t.length + .13;
      if(s.br) return w + .4;
      if(s.op){ const sp = (s.t.match(/ /g) || []).length; return w + .34 * sp + .6 * (s.t.length - sp); }
      if(s.it) return w + .52 * s.t.length;
      if(s.tx) return w + .5 * s.t.length;
      return w + (s.t === "−" ? .62 : .54 * s.t.length);
    }, 0);
  }

  /* =====================================================================
     QUESTIONS
       tab 1 Multiply: items joined by ×            (kind primes: { N })
       tab 2 Divide:   n ÷ d (frac: written as a fraction); use0: one term with a zero index
       tab 3 Powers:   (term)^p, (n/d)^p; all: (term)^p × term ÷ term
       tab 4 Below the line: negative indices
     ===================================================================== */
  const ONEL = ["x", "a", "m", "n", "p", "t", "k", "y"];
  const TWOL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "Numbers first (2³ × 2⁴)"], ["one", "One pronumeral"], ["coef", "Numbers in front"], ["two", "Two pronumerals"], ["primes", "Prime factors in index form"]],
    2:[["mix", "A mix of everything"], ["num", "Numbers first (3⁵ ÷ 3²)"], ["one", "One pronumeral"], ["coef", "Numbers in front"], ["two", "Two pronumerals"], ["zero", "It comes to the zero index"], ["use0", "Simplify with the zero index"]],
    3:[["mix", "A mix of everything"], ["num", "Numbers first ((2³)²)"], ["pow", "A power of a power"], ["prod", "A power of a product"], ["quot", "A power of a fraction"], ["zero", "The power 0"], ["all", "Put it all together"]],
    4:[["mix", "A mix of everything"], ["show", "Where negative indices come from"], ["rewrite", "Write with positive indices"], ["toneg", "Write with negative indices"], ["prod", "Multiply"], ["quot", "Divide"], ["flip", "A fraction to a negative power"]]
  };
  const KINDS4 = { 1:["mix", "num", "primes"], 2:["mix", "num", "zero"], 3:["mix", "num"] };
  const SHORT = { num:"Numbers first", one:"One pronumeral", coef:"Numbers in front", two:"Two pronumerals", primes:"Prime factors", zero:"The zero index", use0:"The zero index",
    pow:"A power of a power", prod:"A power of a product", quot:"A power of a fraction", all:"All together", show:"Negative indices", rewrite:"Positive indices",
    toneg:"Negative indices", flip:"A negative power", own:"Your own" };
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function wpick(ws){ let r = Math.random() * ws.reduce((s, w) => s + w[1], 0); for(const w of ws){ r -= w[1]; if(r < 0) return w[0]; } return ws[0][0]; }
  const NB = [2, 3, 5];
  const PRIMEN = (() => { const out = []; for(let n = 12; n <= 500; n++){ const ps = primes(n), ds = new Set(ps); if(ps.length < 3 || ps.length > 7 || ds.size < 2 || ds.size > 3 || ds.size === ps.length || ps[ps.length - 1] > 7) continue; out.push(n); } return out; })();

  function g1(set, kind){
    const E = Math.min(set.maxE, 6), oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? wpick([["num", .6], ["primes", .4]]) : wpick([["num", .12], ["one", .3], ["coef", .3], ["two", .28]]);
    if(kind === "primes") return { tab:1, kind, N:pick(PRIMEN), items:[] };
    const n = Math.random() < .22 ? 3 : 2;
    if(kind === "num"){ const p = String(pick(NB)); return { tab:1, kind, items:Array.from({ length:n }, (_, i) => IT(Tm(1, { [p]:rnd(1, Math.min(E, 5)) }), 1, i ? "×" : null)) }; }
    if(kind === "one"){ const l = oneL(); return { tab:1, kind, items:Array.from({ length:n }, (_, i) => IT(Tm(1, null, { [l]:rnd(1, E) }), 1, i ? "×" : null)) }; }
    if(kind === "coef"){ const l = oneL(); return { tab:1, kind, items:[0, 1].map(i => IT(Tm(pick([2, 3, 4, 5, 6, 7]), null, { [l]:rnd(1, Math.max(1, E - 1)) }), 1, i ? "×" : null)) }; }
    const [a, b] = twoL();
    const mk = () => { const e = {}; const ea = rnd(0, Math.min(E, 4)), eb = rnd(0, 3); if(ea) e[a] = ea; if(eb) e[b] = eb; return Tm(pick([1, 2, 3, 4, 5]), null, e); };
    return { tab:1, kind, items:[0, 1].map(i => IT(mk(), 1, i ? "×" : null)) };
  }
  function g2(set, kind){
    const E = Math.min(set.maxE, 7), oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? wpick([["num", .6], ["zero", .4]]) : wpick([["num", .1], ["one", .22], ["coef", .24], ["two", .24], ["zero", .12], ["use0", .08]]);
    const fr = Math.random() < .35;
    const Q = (n, d) => ({ tab:2, kind, frac:fr, items:[IT(n), IT(d, 1, "÷")] });
    if(kind === "num"){ const p = String(pick(NB)), a = rnd(2, Math.min(E, 6)), b = rnd(1, a - 1); return Q(Tm(1, { [p]:a }), Tm(1, { [p]:b })); }
    if(kind === "one"){ const l = oneL(), a = rnd(2, E), b = rnd(1, a - 1); return Q(Tm(1, null, { [l]:a }), Tm(1, null, { [l]:b })); }
    if(kind === "coef"){ const l = oneL(), g = pick([2, 3, 4, 5, 6]), u = pick([1, 2, 3, 4, 5]), a = rnd(2, E), b = rnd(1, a - 1); return Q(Tm(g * u, null, { [l]:a }), Tm(g, null, { [l]:b })); }
    if(kind === "zero"){
      if(set.s4){ const p = String(pick(NB)), a = rnd(2, 5); return Q(Tm(1, { [p]:a }), Tm(1, { [p]:a })); }
      const l = oneL(), a = rnd(2, Math.min(E, 6));
      if(Math.random() < .5) return Q(Tm(1, null, { [l]:a }), Tm(1, null, { [l]:a }));
      const g = pick([2, 3, 4, 5]), u = pick([2, 3, 4]); return Q(Tm(g * u, null, { [l]:a }), Tm(g, null, { [l]:a }));
    }
    if(kind === "use0"){ const [a, b] = twoL(); const e = Math.random() < .45 ? { [a]:0 } : { [a]:0, [b]:rnd(1, 4) }; return { tab:2, kind, items:[IT(Tm(rnd(2, 9), null, e))] }; }
    const [a, b] = twoL(), g = pick([1, 2, 3, 4, 5]), u = pick([1, 2, 3, 4]);
    const ta = rnd(1, Math.min(E, 5)), tb = rnd(1, 4), da = rnd(1, ta), db = rnd(0, tb);
    const dE = { [a]:da }; if(db) dE[b] = db;
    return Q(Tm(g * u, null, { [a]:ta, [b]:tb }), Tm(g, null, dE));
  }
  function g3(set, kind){
    const oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? "num" : wpick([["num", .08], ["pow", .26], ["prod", .3], ["quot", .14], ["zero", .06], ["all", .16]]);
    if(kind === "num"){ const p = String(pick(NB)); return { tab:3, kind, items:[IT(Tm(1, { [p]:rnd(2, 3) }), rnd(2, 3))] }; }
    if(kind === "pow"){ const l = oneL(); return { tab:3, kind, items:[IT(Tm(1, null, { [l]:rnd(2, Math.min(set.maxE, 5)) }), rnd(2, 4))] }; }
    if(kind === "prod"){ const two = Math.random() < .55, ls = two ? twoL() : [oneL()], e = {}; ls.forEach(l => { e[l] = rnd(1, 3); }); return { tab:3, kind, items:[IT(Tm(pick(two ? [1, 2, 3] : [2, 3, 4, 5]), null, e), rnd(2, 3))] }; }
    if(kind === "quot"){ const [a, b] = twoL(); return { tab:3, kind, items:[IF(Tm(pick([1, 1, 2, 3]), null, { [a]:rnd(1, 3) }), Tm(1, null, { [b]:rnd(1, 2) }), rnd(2, 3))] }; }
    if(kind === "zero"){ const [a, b] = twoL(), e = { [a]:rnd(1, 3) }; if(Math.random() < .5) e[b] = rnd(1, 2); return { tab:3, kind, items:[IT(Tm(rnd(2, 9), null, e), 0)] }; }
    /* all together: (c lⁱ)ⁿ × d lʲ ÷ e lᵏ */
    const l = oneL(), i = rnd(1, 2), c = i === 1 ? pick([2, 2, 3]) : pick([1, 2, 3]), n = rnd(2, 3), d = pick([1, 2, 3]), j = rnd(1, 3);
    const topCo = Math.pow(c, n) * d, divs = [];
    for(let k = 2; k <= Math.min(12, topCo); k++) if(topCo % k === 0) divs.push(k);
    const e = divs.length ? pick(divs) : 1, kk = rnd(1, i * n + j);
    return { tab:3, kind, items:[IT(Tm(c, null, { [l]:i }), n), IT(Tm(d, null, { [l]:j }), 1, "×"), IT(Tm(e, null, { [l]:kk }), 1, "÷")] };
  }
  function g4(set, kind){
    const E = Math.min(set.maxE, 5);
    if(kind === "mix") kind = wpick([["show", .14], ["rewrite", .22], ["toneg", .14], ["prod", .18], ["quot", .16], ["flip", .16]]);
    const l = set.oneL(), [a, b] = set.twoL(), fr = Math.random() < .35;
    if(kind === "show"){ const p = rnd(1, E - 1), r = rnd(p + 1, E); return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:p })), IT(Tm(1, null, { [l]:r }), 1, "÷")] }; }
    if(kind === "rewrite"){
      const s = rnd(1, 4);
      if(s === 1) return { tab:4, kind, items:[IT(Tm(pick([1, 2, 3, 5]), null, { [l]:-rnd(1, 4) }))] };
      if(s === 2) return { tab:4, kind, items:[IT(Tm(pick([1, 2, 3, 4, 5]), null, { [a]:-rnd(1, 3), [b]:rnd(1, 3) }))] };
      if(s === 3) return { tab:4, kind, items:[IT(Tm(pick([2, 3, 4, 5]), null, { [a]:-rnd(1, 2), [b]:-rnd(1, 3) }))] };
      return { tab:4, kind, frac:true, items:[IT(Tm(pick([1, 2, 3, 5]))), IT(Tm(1, null, { [l]:-rnd(1, 4) }), 1, "÷")] };
    }
    if(kind === "toneg"){
      const s = rnd(1, 3);
      if(s === 1) return { tab:4, kind, frac:true, items:[IT(Tm(pick([1, 2, 3, 5, 7]))), IT(Tm(1, null, { [l]:rnd(1, 4) }), 1, "÷")] };
      if(s === 2) return { tab:4, kind, frac:true, items:[IT(Tm(1, null, { [a]:rnd(1, 3) })), IT(Tm(1, null, { [b]:rnd(1, 3) }), 1, "÷")] };
      return { tab:4, kind, frac:true, items:[IT(Tm(pick([2, 3, 4, 5]))), IT(Tm(1, null, { [a]:rnd(1, 2), [b]:rnd(1, 2) }), 1, "÷")] };
    }
    if(kind === "prod"){
      const s = rnd(1, 3);
      if(s === 1) return { tab:4, kind, items:[IT(Tm(1, null, { [l]:-rnd(1, 4) })), IT(Tm(1, null, { [l]:rnd(1, 5) }), 1, "×")] };
      if(s === 2) return { tab:4, kind, items:[IT(Tm(pick([2, 3, 4]), null, { [l]:-rnd(1, 4) })), IT(Tm(pick([2, 3, 5]), null, { [l]:rnd(1, 5) }), 1, "×")] };
      return { tab:4, kind, items:[IT(Tm(1, null, { [l]:-rnd(1, 3) })), IT(Tm(1, null, { [l]:-rnd(1, 3) }), 1, "×")] };
    }
    if(kind === "quot"){
      if(Math.random() < .55) return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:rnd(1, 4) })), IT(Tm(1, null, { [l]:-rnd(1, 4) }), 1, "÷")] };
      return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:-rnd(1, 3) })), IT(Tm(1, null, { [l]:rnd(1, 4) }), 1, "÷")] };
    }
    return { tab:4, kind:"flip", items:[IF(Tm(pick([1, 1, 2, 3]), null, { [a]:rnd(1, 2) }), Tm(1, null, { [b]:rnd(1, 2) }), -rnd(1, 3))] };
  }

  /* ---------------- everything that follows from a question ---------------- */
  const tilesFor = (keys, idp) => keys.map((k, i) => ({ id:idp + i, key:k }));
  /* runs of the same factor in a sorted row; the numbers in front are one run (they get multiplied),
     a base or a pronumeral is counted */
  function runsOf(tiles, nbs){
    const out = [];
    tiles.forEach((t, i) => {
      const base = isLet(t.key) || nbs.has(t.key), r = out[out.length - 1];
      if(r && (r.key === t.key || (r.num && !base))) r.i1 = i;
      else out.push({ key:t.key, i0:i, i1:i, base, num:!base });
    });
    return out;
  }
  /* the question's own items, after a fraction is turned over (tab 4: a fraction to a negative power) */
  function lawOf(q){
    const k = q.kind;
    if(q.tab === 1) return k === "primes" ? null : "prod";
    if(q.tab === 2) return k === "use0" ? null : k === "zero" ? "zero" : "quot";
    if(q.tab === 3) return k === "num" || k === "pow" ? "pow" : k === "prod" ? "prodpow" : k === "quot" ? "quotpow" : null;
    return k === "show" || k === "rewrite" ? "neg" : k === "flip" ? "negfrac" : null;
  }
  const pairUp = (T, B) => {
    const used = new Set(), pairs = [];
    T.forEach((k, i) => { const j = B.findIndex((kb, jj) => kb === k && !used.has(jj)); if(j >= 0){ used.add(j); pairs.push([i, j]); } });
    const pt = new Set(pairs.map(p => p[0]));
    return { pairs, tl:T.map((k, i) => i).filter(i => !pt.has(i)), bl:B.map((k, j) => j).filter(j => !used.has(j)) };
  };
  function monoOfKeys(keys, nbs){ const c = {}; keys.forEach(k => { c[k] = (c[k] || 0) + 1; }); return ansOf(c, nbs || new Set()).top; }

  function derive(q){
    const R = { q }, N = netOf(q);
    R.cnt = N.cnt; R.nbs = N.nbs;
    R.ans = ansOf(N.cnt, N.nbs);
    if(q.tab === 4 && q.kind === "toneg") R.ansN = negOf(N.cnt);
    R.lets = lettersOf(q);
    R.law = lawOf(q);
    R.pairs = 0;
    const k = q.kind;
    if(k === "primes"){
      R.flat = tilesFor(primes(q.N).map(String), "f"); R.sorted = R.flat.slice(); R.runs = runsOf(R.sorted, R.nbs);
      R.story = "row";
    } else if(q.tab === 1){
      R.groups = q.items.map((it, i) => tilesFor(posKeys(it.t), "g" + i + "_"));
      R.flat = R.groups.flat();
      R.sorted = R.flat.map((t, i) => [t, i]).sort((x, y) => byKey(x[0].key, y[0].key) || x[1] - y[1]).map(x => x[0]);
      R.runs = runsOf(R.sorted, R.nbs);
      R.story = "row";
    } else if(q.tab === 2 && k === "use0"){
      const t = q.items[0].t;
      R.tiles = tilesFor(posKeys(t), "u"); R.zeros = zeroLetters(t);
      R.story = "use0";
    } else if((q.tab === 3 && k !== "all") || (q.tab === 4 && k === "flip")){
      const it = q.items[0];
      if(it.p === 0){ R.story = "zeropow"; }
      else {
        R.story = "array";
        R.turned = q.tab === 4;
        const f = it.f ? (R.turned ? { n:it.f.d, d:it.f.n } : it.f) : null, n = Math.abs(it.p);
        R.base = f ? null : it.t; R.bf = f; R.n = n;
        R.g = f ? IF(f.n, f.d, n) : IT(it.t, n);
        const keysT = posKeys(f ? f.n : it.t), keysB = f ? posKeys(f.d) : [];
        R.rowsT = Array.from({ length:n }, (_, i) => tilesFor(keysT, "rt" + i + "_"));
        R.rowsB = Array.from({ length:n }, (_, i) => tilesFor(keysB, "rb" + i + "_"));
        const blocks = keys => { const out = []; keys.forEach((key, j) => { const b = out[out.length - 1]; const num = isNum(key) && !R.nbs.has(key);
          if(b && (b.key === key || (b.num && num))) b.j1 = j; else out.push({ key, j0:j, j1:j, num }); }); return out; };
        R.blkT = blocks(keysT); R.blkB = blocks(keysB);
      }
    } else if(q.tab === 4 && k === "toneg"){
      R.story = "toneg";
      R.topT = tilesFor(posKeys(q.items[0].t), "nt");
      const d = q.items[1].t;
      R.botGroups = tL(d).map(l => ({ key:l, n:d.b[l], tiles:tilesFor(Array(d.b[l]).fill(l), "nb" + l + "_") }));
      R.botNum = primes(d.co).map(String);
    } else {
      /* the fraction story: every item on top or underneath, negative indices waiting to cross */
      R.story = "frac";
      const preT = [], preB = [];
      const addTerm = (t, side, src, idp) => {
        const keys = posKeys(t);
        (side ? preB : preT).push({ type:"t", src, tiles:tilesFor(keys, idp) });
        negParts(t).forEach(np => (side ? preB : preT).push({ type:"n", src, key:np.key, n:np.n, id:"ng" + idp, ids:Array.from({ length:np.n }, (_, i) => "x" + idp + np.key + i) }));
      };
      q.items.forEach((it, i) => {
        const side = it.op === "÷" ? 1 : 0;
        if(isBr(it) && !it.f) for(let c = 0; c < it.p; c++) addTerm(it.t, side, "cp" + c, "c" + c + "_");
        else addTerm(it.t, side, "it" + i, "i" + i + "_");
      });
      R.preT = preT; R.preB = preB;
      R.cross = preT.concat(preB).some(e => e.type === "n");
      R.top = []; R.bot = []; R.gT = []; R.gB = [];
      preT.forEach(e => { if(e.type === "t" && e.tiles.length){ R.top.push(...e.tiles); R.gT.push(e.tiles.length); } });
      preB.forEach(e => { if(e.type === "t" && e.tiles.length){ R.bot.push(...e.tiles); R.gB.push(e.tiles.length); } });
      /* crossed factors join the far side, in a group of their own */
      preB.forEach(e => { if(e.type === "n"){ const ts = e.ids.map(id => ({ id, key:e.key, crossed:true })); R.top.push(...ts); R.gT.push(ts.length); } });
      preT.forEach(e => { if(e.type === "n"){ const ts = e.ids.map(id => ({ id, key:e.key, crossed:true })); R.bot.push(...ts); R.gB.push(ts.length); } });
      R.P = pairUp(R.top.map(t => t.key), R.bot.map(t => t.key));
      R.pairs = R.P.pairs.length;
      R.tl = R.P.tl.map(i => R.top[i]); R.bl = R.P.bl.map(j => R.bot[j]);
      R.hcf = monoOfKeys(R.P.pairs.map(p => R.top[p[0]].key));
      /* a pronumeral that pairs away completely: the law says index 0 (or below 0) */
      const inQ = new Set(R.top.concat(R.bot).map(t => t.key).filter(isLet));
      R.zeroLets = [...inQ].filter(l => !R.cnt[l]).sort();
      R.negLets = [...inQ].filter(l => R.cnt[l] < 0).sort();
      /* dividing that leaves a pronumeral with index 0 shows the zero index */
      if(q.tab === 2 && R.zeroLets.length) R.law = "zero";
    }
    R.mis = misOf(q, R);
    return R;
  }

  /* ---------------- the tempting mistake ----------------
     never one that lands on the right answer (checked by value at two sets of numbers) */
  const VCHK = [{ a:2, b:3, x:2, y:3, m:2, n:3, p:2, q:3, s:2, t:3, k:2 }, { a:3, b:5, x:5, y:2, m:5, n:2, p:5, q:2, s:5, t:2, k:5 }];
  function letterIn(q, many){
    const c = {}; q.items.forEach(it => { if(it.t) tL(it.t).forEach(l => { if(it.t.b[l]) c[l] = (c[l] || 0) + 1; }); });
    return Object.keys(c).sort().find(l => c[l] >= many);
  }
  function misOf(q, R){
    const A = R.ans, k = q.kind;
    let m = null;
    const withB = (key, v) => { const top = Tm(A.top.co, A.top.nb, A.top.b), bot = Tm(A.bot.co, A.bot.nb, A.bot.b); delete top.b[key]; delete bot.b[key]; delete top.nb[key]; delete bot.nb[key];
      if(v > 0){ if(isLet(key)) top.b[key] = v; else top.nb[key] = v; } else if(v < 0){ if(isLet(key)) bot.b[key] = -v; else bot.nb[key] = -v; } return { top, bot }; };
    const nbOnly = q.kind !== "primes" && q.items.length > 1 && q.items.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && new Set(q.items.map(it => tN(it.t)[0])).size === 1;
    if(q.tab === 1 && k !== "primes"){
      if(nbOnly){
        const p = tN(q.items[0].t)[0], tot = q.items.reduce((s, it) => s + it.t.nb[p], 0);
        m = { top:Tm(1, { [String(Math.pow(+p, q.items.length))]:tot }), bot:Tm(1), kind:"mulbase", p };
      } else if(q.items.filter(it => it.t.co > 1).length >= 2){
        m = { top:Tm(q.items.reduce((s, it) => s + it.t.co, 0), null, A.top.b), bot:Tm(1), kind:"addco" };
      } else {
        const l = letterIn(q, 2);
        if(l){ const prod = q.items.reduce((s, it) => s * (it.t.b[l] || 1), 1); m = Object.assign(withB(l, prod), { kind:"mulidx", l }); }
      }
    } else if(q.tab === 2){
      if(k === "use0"){ const t = q.items[0].t; m = tL(t).filter(l => t.b[l]).length ? { top:Tm(0), bot:Tm(1), kind:"zero0" } : { top:Tm(1), bot:Tm(1), kind:"all1" }; }
      else if(k === "zero") m = { top:Tm(0), bot:Tm(1), kind:"zero0" };
      else {
        const n = q.items[0].t, d = q.items[1].t;
        const key = tL(n).concat(tN(n)).find(x => { const a = (n.b[x] || n.nb[x] || 0), b = (d.b[x] || d.nb[x] || 0); return b >= 2 && a % b === 0 && a / b !== a - b; });
        if(nbOnly){ const p = tN(n)[0]; m = { top:Tm(1, { "1":n.nb[p] - d.nb[p] }), bot:Tm(1), kind:"divbase", p }; }
        else if((k === "coef" || k === "two" || k === "own") && n.co > d.co && d.co > 1 && n.co % d.co === 0) m = { top:Tm(n.co - d.co, null, A.top.b), bot:A.bot, kind:"subco" };
        else if(key){ const a = n.b[key] || n.nb[key], b = d.b[key] || d.nb[key]; m = Object.assign(withB(key, a / b), { kind:"dividx", key, a, b }); }
      }
    } else if(q.tab === 3){
      const it = q.items[0];
      if(k === "zero") m = { top:Tm(it.t.co), bot:Tm(1), kind:"co0" };
      else if(k === "quot") m = { top:Tm(Math.pow(it.f.n.co, it.p), null, Object.fromEntries(tL(it.f.n).map(l => [l, it.f.n.b[l] * it.p]))), bot:it.f.d, kind:"toponly" };
      else if(k === "prod" && it.t.co > 1) m = { top:Tm(it.t.co, it.t.nb, Object.fromEntries(tL(it.t).map(l => [l, it.t.b[l] * it.p]))), bot:Tm(1), kind:"coef" };
      else if(k === "pow" || k === "num" || k === "prod"){
        const t = it.t, nb = {}, b = {};
        tN(t).forEach(p => { nb[p] = t.nb[p] + it.p; }); tL(t).forEach(l => { b[l] = t.b[l] + it.p; });
        m = { top:Tm(Math.pow(t.co, it.p), nb, b), bot:Tm(1), kind:"addidx" };
      }
    } else if(q.tab === 4){
      if(k === "show") m = { top:A.bot, bot:Tm(1), kind:"side" };
      else if(k === "rewrite" || k === "toneg"){
        const top = Tm(1), bot = Tm(1);
        Object.keys(R.cnt).forEach(x => { const v = R.cnt[x]; if(!v) return; if(isLet(x)) top.b[x] = Math.abs(v); else if(v > 0) top.co *= Math.pow(+x, v); else bot.co *= Math.pow(+x, -v); });
        m = { top, bot, sign:-1, kind:"minus" };
      }
      else if(k === "flip") m = { top:R.ans.bot, bot:R.ans.top, sign:-1, kind:"minusflip" };
      else if(k === "prod"){ const l = letterIn(q, 2); if(l){ const prod = q.items.reduce((s, it) => s * it.t.b[l], 1); m = Object.assign(withB(l, prod), { kind:"mulidx", l }); } }
      else if(k === "quot"){
        const n = q.items[0].t, d = q.items[1].t, l = tL(n)[0];
        if(l && d.b[l] < 0){ const v = n.b[l] + d.b[l]; m = Object.assign(withB(l, v), { kind:"minusminus", l, a:n.b[l], b:d.b[l] }); }
      }
    }
    if(!m) return null;
    const ok = VCHK.some(V => { const a = aVal(A, V), b = aVal(m, V); return a && b && !rEq(a, b); });
    return ok ? m : null;
  }

  /* ---------------- is it a good question for the board? ---------------- */
  function okQ(q, own){
    const R = derive(q), L = own ? 1.34 : 1, k = q.kind;
    const has = t => !isOneT(t) || zeroLetters(t).length;
    if(q.kind !== "primes" && q.items.some((it, j) => !(j === 0 && q.frac) && (it.t ? !has(it.t) : !has(it.f.n) && !has(it.f.d)))) return { R, why:"one" };
    if(R.story === "row"){
      if(R.flat.length > 15 * L) return { R, why:"big" };
      if(k === "primes") return { R, ok:true };
      if(R.flat.length < 3) return { R, why:"small" };
      if(!own){
        if((k === "num" || k === "one") && !q.items.some(it => (it.t.b[tL(it.t)[0]] || it.t.nb[tN(it.t)[0]]) > 1)) return { R, why:"small" };
        if(k === "two"){ const ls = new Set(); q.items.forEach(it => tL(it.t).forEach(l => ls.add(l))); if(ls.size < 2 || !letterIn(q, 2)) return { R, why:"shape" }; }
        if(R.runs.filter(r => !r.num).every(r => r.i0 === r.i1)) return { R, why:"small" };
      }
      return { R, ok:true };
    }
    if(R.story === "use0") return R.zeros.length ? { R, ok:true } : { R, why:"shape" };
    if(R.story === "zeropow") return { R, ok:true };
    if(R.story === "array"){
      const rowLen = Math.max(R.rowsT[0].length, R.rowsB[0] ? R.rowsB[0].length : 0), rowsN = R.n * (R.bf ? 2 : 1);
      if(rowLen > (own ? 8 : 6) || rowsN > (own ? 6 : 6) || R.n > (own ? 5 : 4) || rowLen * rowsN > (own ? 36 : 24)) return { R, why:"big" };
      if(!rowLen) return { R, why:"one" };
      return { R, ok:true };
    }
    if(R.story === "toneg"){ if(R.topT.length + R.botGroups.length > 8 * L) return { R, why:"big" }; return { R, ok:true }; }
    if(R.top.length > 13 * L || R.bot.length > 13 * L) return { R, why:"big" };
    if(q.tab === 2 && !R.pairs) return { R, why:"none" };
    if(q.tab === 3 && !R.pairs) return { R, why:"none" };
    if(!own){
      if(q.tab === 2 && k !== "zero" && isOneT(R.ans.top) && isOneT(R.ans.bot)) return { R, why:"one" };
      if(q.tab === 2 && k !== "zero" && k !== "two" && !isOneT(R.ans.bot)) return { R, why:"shape" };
      if(q.tab === 3 && (!isOneT(R.ans.bot) || R.ans.top.co > 40)) return { R, why:"shape" };
      if(q.tab === 4 && k === "rewrite" && R.top.length + R.bot.length > 9) return { R, why:"big" };
    }
    return { R, ok:true };
  }
  function makeQ(set, tab, kind){
    const g = { 1:g1, 2:g2, 3:g3, 4:g4 }[tab];
    for(let n = 0; n < 600; n++){ const q = g(set, kind); if(q && okQ(q).ok) return q; }
    return DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => ({ tab:1, kind:"coef", items:[IT(Tm(3, null, { a:2 })), IT(Tm(4, null, { a:3 }), 1, "×")] }),
    2:() => ({ tab:2, kind:"one", items:[IT(Tm(1, null, { x:6 })), IT(Tm(1, null, { x:2 }), 1, "÷")] }),
    3:() => ({ tab:3, kind:"prod", items:[IT(Tm(2, null, { x:3 }), 2)] }),
    4:() => ({ tab:4, kind:"show", items:[IT(Tm(1, null, { x:2 })), IT(Tm(1, null, { x:5 }), 1, "÷")] })
  };
  const DEFAULTQ4 = {
    1:() => ({ tab:1, kind:"num", items:[IT(Tm(1, { 2:3 })), IT(Tm(1, { 2:4 }), 1, "×")] }),
    2:() => ({ tab:2, kind:"num", items:[IT(Tm(1, { 3:5 })), IT(Tm(1, { 3:2 }), 1, "÷")] }),
    3:() => ({ tab:3, kind:"num", items:[IT(Tm(1, { 2:3 }), 2)] })
  };

  /* =====================================================================
     YOUR OWN: 3a²b × 4ab³ · x⁶ ÷ x² · 12a⁵/4a² · (2x³)² · (a/b)³ · 3x⁻²y · (2x/y)⁻² · 5a⁰b²
     ===================================================================== */
  function parseOwn(src){
    let s = String(src || "").replace(/[−–—]/g, "-").replace(/[×*·]/g, "*").replace(/[÷:]/g, "÷").replace(/\s+/g, "").toLowerCase();
    s = s.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + (m[0] === "⁻" ? "-" : "") + [...m.replace("⁻", "")].map(ch => SUPD.indexOf(ch)).join(""));
    if(!s) return { err:"Type something to simplify, like 3a²b × 4ab³ or (2x³)²." };
    if(s.includes("+")) return { err:"Adding terms isn't an index law: use × or ÷ between the terms." };
    if(/[^0-9a-z()^/*÷\-]/.test(s)) return { err:"Use numbers, letters, ^ for an index, ×, ÷ or /, and brackets for a power." };
    let i = 0;
    const peek = () => s[i];
    function int(){ let sg = 1; if(peek() === "-"){ sg = -1; i++; } const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : sg * Number(s.slice(st, i)); }
    function term(){
      let co = 1, any = false; const nb = {}, b = {};
      if(/[0-9]/.test(peek() || "")){
        const c = int(); any = true;
        if(peek() === "^"){ i++; const e = int(); if(e == null) return { err:"Put a number after ^ for the index." }; if(c < 2 || c > 12) return { err:"A number written as a power needs a base from 2 to 12." }; nb[String(c)] = e; }
        else co = c;
      }
      while(i < s.length && /[a-z]/.test(peek())){
        const l = s[i]; i++; let e = 1;
        if(peek() === "^"){ i++; e = int(); if(e == null) return { err:"Put a number after ^ for the index." }; }
        b[l] = (b[l] || 0) + e; any = true;
      }
      if(!any) return null;
      return { t:Tm(co, nb, b) };
    }
    function item(){
      if(peek() === "("){
        i++;
        const a = term(); if(!a) return { err:"Something is missing inside the bracket." }; if(a.err) return a;
        let f = null;
        if(peek() === "/"){ i++; const d = term(); if(!d) return { err:"Put something under the fraction line." }; if(d.err) return d; f = { n:a.t, d:d.t }; }
        if(peek() !== ")") return { err:"A bracket is open: close it with )." };
        i++;
        let p = 1;
        if(peek() === "^"){ i++; p = int(); if(p == null) return { err:"Put a number after ^ for the power." }; }
        return f ? { it:IF(f.n, f.d, p) } : { it:IT(a.t, p) };
      }
      const a = term(); if(!a) return null; if(a.err) return a;
      return { it:IT(a.t) };
    }
    const items = []; let slash = false;
    const first = item(); if(!first) return { err:"Start with a term, like 3a² or (2x)³." }; if(first.err) return first;
    items.push(first.it);
    while(i < s.length){
      const o = peek(); i++;
      const op = o === "*" ? "×" : o === "÷" || o === "/" ? "÷" : null;
      if(!op) return { err:"Put × or ÷ between the terms." };
      if(o === "/") slash = true;
      const nx = item(); if(!nx) return { err:"Something is missing after " + (op === "×" ? "×" : "÷") + "." }; if(nx.err) return nx;
      nx.it.op = op; items.push(nx.it);
    }
    if(items.length > 3) return { err:"Three terms at most, so it fits on the board." };
    const terms = items.flatMap(it => it.f ? [it.f.n, it.f.d] : [it.t]);
    if(terms.some(t => t.co === 0)) return { err:"No zeros, please." };
    const lone = items.length === 1 && !isBr(items[0]) && !tL(items[0].t).length && !tN(items[0].t).length;
    if(lone){ const N = items[0].t.co; if(N < 4) return { err:"Type a bigger number to break into prime factors." }; if(N > 2000) return { err:"Keep it to 2000 or less, so the factors fit on the board." }; if(primes(N).length < 2) return { err:N + " is prime: it is its own prime factor. Try another." }; return { q:{ tab:1, kind:"primes", N, items:[] } }; }
    if(terms.some(t => t.co > 60)) return { err:"Keep the numbers to 60, so the factors fit on the board." };
    if(terms.some(t => tL(t).some(l => Math.abs(t.b[l]) > 8) || tN(t).some(p => Math.abs(t.nb[p]) > 8))) return { err:"Keep the indices between −8 and 8." };
    const ls = new Set(terms.flatMap(tL));
    if(ls.size > 2) return { err:"Two pronumerals at most." };
    if(items.some(it => Math.abs(it.p) > 5)) return { err:"Keep the power outside a bracket to 5 or less." };
    const neg = terms.some(t => tL(t).some(l => t.b[l] < 0) || tN(t).some(p => t.nb[p] < 0)) || items.some(it => it.p < 0);
    if(terms.some(t => tN(t).some(p => t.nb[p] < 0))) return { err:"Negative indices on numbers are the next tool (the Powers Ladder): use a pronumeral here." };
    const br = items.some(isBr);
    const q = { tab:1, kind:"own", items, frac:slash && items.length === 2 };
    if(neg){
      q.tab = 4;
      if(items.length === 1 && items[0].f && items[0].p < 0) q.kind = "flip";
      else if(br) return { err:"A bracket with a negative index inside is a step too far for one board: try (a/b)⁻² or 3x⁻²y." };
      else if(items.length === 1) q.kind = "rewrite";
      else if(items.length === 2 && items[1].op === "÷" && !tL(items[0].t).length && !tN(items[0].t).length && items[1].t.co === 1 && !posKeys(items[1].t).length) q.kind = "rewrite";
      else q.kind = items.some(it => it.op === "÷") ? "quot" : "prod";
      return { q };
    }
    if(br){
      q.tab = 3;
      if(items.length > 1) q.kind = "all";
      else { const it = items[0]; q.kind = it.p === 0 ? "zero" : it.f ? "quot" : tN(it.t).length && !tL(it.t).length ? "num" : (it.t.co === 1 && tL(it.t).length === 1) ? "pow" : "prod"; }
      if(q.kind === "all" && items.some((it, j) => j && isBr(it))) return { err:"One power at the start, then × or ÷ terms: (2a²)³ × 3a ÷ 6a⁴." };
      if(q.kind === "all" && !isBr(items[0])) return { err:"Put the bracket first: (2a²)³ × 3a ÷ 6a⁴." };
      return { q };
    }
    if(items.some(it => it.op === "÷")){
      if(items.length !== 2) return { err:"Divide one term by another: 12a⁵ ÷ 4a²." };
      q.tab = 2; q.kind = "own";
      return { q };
    }
    if(items.length === 1){
      const t = items[0].t;
      if(zeroLetters(t).length){ q.tab = 2; q.kind = "use0"; return { q }; }
      if(!tL(t).length && !tN(t).length && t.co > 3){ return { q:{ tab:1, kind:"primes", N:t.co, items:[] } }; }
      return { err:"That's one term already: multiply it by something, or type a number to break into primes." };
    }
    return { q };
  }
  function ownWhy(q, why){
    if(why === "none") return "No factor on top is also underneath, so nothing divides out: try another.";
    if(why === "big") return "That's too many factors to fit on the board: try smaller numbers or indices.";
    if(why === "one") return "Every term needs something in it: try another.";
    if(why === "small") return "That's too small to show much: try bigger indices.";
    return "Try another.";
  }


  /* =====================================================================
     THE LAWS (the Law Book is shared by the Indices tools, on this computer)
     ===================================================================== */
  const SA = x => `<span class="sp"><i class="lv">${x}</i></span>`;
  const LAWS = {
    prod:   { n:1, name:"Multiplying", core:true, tab:1, rule:`${LV("a")}${SA("m")} × ${LV("a")}${SA("n")} = ${LV("a")}${SA("m + n")}`, say:"Join the rows: add the indices.", who:"for any base a and any whole numbers m and n" },
    quot:   { n:2, name:"Dividing", core:true, tab:2, rule:`${LV("a")}${SA("m")} ÷ ${LV("a")}${SA("n")} = ${LV("a")}${SA("m − n")}`, say:"A factor on top and the same factor underneath make a pair, and each pair is 1: subtract the indices.", who:"for any base a (not 0) and any whole numbers m and n" },
    zero:   { n:3, name:"The zero index", core:true, tab:2, rule:`${LV("a")}<span class="sp">0</span> = 1`, say:"Every factor pairs, so 1 is left. The law says the index is 0.", who:"for any base a except 0" },
    pow:    { n:4, name:"A power of a power", core:true, tab:3, rule:`(${LV("a")}${SA("m")})${SA("n")} = ${LV("a")}${SA("mn")}`, say:"n copies of m factors make an array: multiply the indices.", who:"for any base a and any whole numbers m and n" },
    prodpow:{ n:5, name:"A power of a product", core:true, tab:3, rule:`(${LV("ab")})${SA("n")} = ${LV("a")}${SA("n")}${LV("b")}${SA("n")}`, say:"Every factor in the bracket is copied n times.", who:"for any a and b and any whole number n" },
    quotpow:{ n:6, name:"A power of a fraction", core:true, tab:3, rule:`${brH(hf(LV("a"), LV("b")), 1)}${SA("n")} = ${hf(LV("a") + SA("n"), LV("b") + SA("n"))}`, say:"The top and the bottom are each copied n times.", who:"for any a and b (b not 0) and any whole number n" },
    neg:    { n:7, name:"Negative indices", core:false, tab:4, rule:`${LV("a")}${SA("−n")} = ${hf("1", LV("a") + SA("n"))}`, say:"A negative index means the factors are on the other side of the fraction line.", who:"for any base a (not 0) and any whole number n" },
    negfrac:{ n:8, name:"A fraction to a negative power", core:false, tab:4, rule:`${brH(hf(LV("a"), LV("b")), 1)}${SA("−n")} = ${brH(hf(LV("b"), LV("a")), 1)}${SA("n")}`, say:"Turn the fraction over, and the index becomes positive.", who:"for any a and b (neither 0) and any whole number n" }
  };
  const letIt = s => s.replace(/\b([abmn])\b/g, (x, ch) => LV(ch));
  const LBKEY = "mmt.lawBook.v1";
  function lbLoad(){ try { const o = JSON.parse(localStorage.getItem(LBKEY) || "null"); if(o && o.laws) return o; } catch(e){} return { v:1, laws:{} }; }
  function lbSave(o){ try { localStorage.setItem(LBKEY, JSON.stringify(o)); } catch(e){} }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, k = q.kind, ids = ["card"];
    if(R.story === "row"){ ids.push("factors"); if(k !== "primes") ids.push("together"); ids.push("count"); }
    else if(R.story === "use0") ids.push("factors");
    else if(R.story === "zeropow") ids.push("copies");
    else if(R.story === "array"){ if(R.turned) ids.push("turn"); ids.push("copies", "factors", "count"); }
    else if(R.story === "toneg") ids.push("factors", "cross");
    else {
      if(q.tab === 3) ids.push("copies");
      else if(!q.frac) ids.push("asfrac");
      ids.push("factors");
      if(R.cross) ids.push("cross");
      if(R.pairs) ids.push("pairs", "ones", "close");
      if((q.tab === 2 && R.zeroLets.length) || (q.tab === 4 && k === "show" && R.negLets.length)) ids.push("two");
    }
    if(S.set.miscon && R.mis) ids.push("mis");
    ids.push("ans");
    if(S.set.law && R.law) ids.push("law");
    IDX = {}; ids.forEach((id, i) => { IDX[id] = i; });
    ST = ids.map(id => { const t = stepText(id); t.tip = HIDE("tip:" + id, t.tip); t.t = HIDE("t:" + id, t.t); return Object.assign({ id }, t); });
  }
  const lastStep = () => ST.length - 1;
  function stepA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  /* ---------------- the words ---------------- */
  const MX = s => `<span class="mx">${String(s).replace(/[a-z]/g, ch => LV(ch))}</span>`;
  const mxT = t => `<span class="mx">${tH(t)}</span>`;
  const mxA = A => `<span class="mx">${aH(A)}</span>`;
  const fH = k => isLet(k) ? LV(k) : k;
  const prodS = keys => keys.length ? keys.map(fH).join(" × ") : "1";
  const prodH = keys => `<span class="mx">${prodS(keys)}</span>`;
  const pw1 = (l, e) => `<span class="mx">${fH(l)}${supH(e)}</span>`;
  const lettersTxt = q => listAnd(lettersOf(q).map(LV));
  const idxOf = (t, key) => isLet(key) ? (t.b[key] || 0) : (t.nb[key] || 0);
  /* how each index was worked out, for each base: "3 + 4 = 7", "6 − 2 = 4", "3 × 2 = 6" */
  function arith(q, R){
    if(q.kind === "primes") return [];
    const keys = Object.keys(R.cnt).filter(k => isLet(k) || R.nbs.has(k)).sort(byKey), out = [];
    keys.forEach(key => {
      if(R.story === "array" || R.story === "zeropow"){
        const it = R.story === "array" ? R.g : q.items[0], f = it.f;
        const parts = f ? [[f.n, 1], [f.d, -1]] : [[it.t, 1]];
        parts.forEach(([t, sd]) => { const e = idxOf(t, key); if(e) out.push({ key, str:`${supT(e)} × ${it.p < 0 ? "(" + supT(it.p) + ")" : it.p} = ${supT(e * it.p)}`, side:sd }); });
        return;
      }
      const cs = [];
      q.items.forEach(it => {
        const s = it.op === "÷" ? -1 : 1;
        const add = (t, sd) => { const e = idxOf(t, key) * it.p; if(e || zeroLetters(t).includes(key)) cs.push({ v:e, s:s * sd }); };
        if(it.f){ add(it.f.n, 1); add(it.f.d, -1); } else add(it.t, 1);
      });
      if(cs.length < 2) return;
      let str = "", tot = 0;
      cs.forEach((c, i) => {
        tot += c.v * c.s;
        if(i === 0){ str += c.s < 0 ? "−" + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v) : supT(c.v); return; }
        if(c.s < 0) str += " − " + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v);
        else str += " + " + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v);
      });
      out.push({ key, str:`${str} = ${supT(tot)}` });
    });
    return out;
  }
  const arithH = (q, R) => arith(q, R).map(a => `<span class="mk cP">${isLet(a.key) ? LV(a.key) + ": " : ""}${a.str}</span>`).join("");
  function coefProd(q){ const cs = q.items.filter(it => it.t && it.t.co > 1).map(it => it.t.co); return cs.length > 1 ? `${cs.join(" × ")} = ${cs.reduce((a, b) => a * b, 1)}` : ""; }
  const termsOf = q => q.items.map(it => it.t).filter(Boolean);
  function firstPow(q){ for(const t of termsOf(q)) for(const k of tN(t).concat(tL(t))){ const e = idxOf(t, k); if(e > 1) return [k, e]; } return null; }
  const allNumbers = q => q.kind === "primes" || !lettersOf(q).length;

  function stepText(id){
    const q = S.q, R = S.R, k = q.kind;
    let tip = "";
    switch(id){
      case "card": return { t:"The question", tip:"", btn:"Start" };
      case "factors": {
        if(k === "primes"){ tip = `Break ${q.N} into its prime factors: ${q.N} = ${prodH(R.flat.map(t => t.key))}.`; return { t:"Prime factors", tip, btn:"Factors", dur:2600 }; }
        if(R.story === "row"){
          const fp = firstPow(q);
          tip = `Write each term as its factors.` + (fp ? ` ${pw1(fp[0], fp[1])} is ${word(fp[1])} factors of ${fH(fp[0])} multiplied: the index counts them.` : "");
          if(termsOf(q).some(t => t.co > 1 && primes(t.co).length > 1)) tip += ` A number in front is written as its primes, like ${termsOf(q).find(t => t.co > 1 && primes(t.co).length > 1).co} = ${prodH(primes(termsOf(q).find(t => t.co > 1 && primes(t.co).length > 1).co).map(String))}.`;
          return { t:"Write it as factors", tip, btn:"Factors", dur:2600 };
        }
        if(R.story === "use0"){
          const l = R.zeros[0];
          tip = `Write it as factors. ${pw1(l, 0)} is no factors of ${LV(l)} at all, and ${pw1(l, 0)} = 1 (the zero index), so it changes nothing.`;
          return { t:"Write it as factors", tip, btn:"Factors", dur:2400 };
        }
        if(R.story === "array"){
          const rowT = R.rowsT[0].map(t => t.key), many = R.bf;
          tip = `Each copy becomes a row of its factors: ${R.n} copies, so ${R.n} rows. The factors make an array.` + (many ? ` The tops make one array, the bottoms another.` : "");
          void rowT;
          return { t:"Each copy as factors", tip, btn:"Factors", dur:2500 };
        }
        if(R.story === "toneg"){ tip = `Write the top and the bottom as factors.`; return { t:"Write it as factors", tip, btn:"Factors", dur:2300 }; }
        const negs = R.preT.concat(R.preB).filter(e => e.type === "n");
        tip = `Write the top and the bottom as factors.`;
        if(negs.length) tip += ` ${listAnd(negs.map(e => pw1(e.key, -e.n)))} ${negs.length === 1 ? "has" : "have"} a negative index: leave ${negs.length === 1 ? "it" : "them"} for now.`;
        else { const fp = firstPow(q); if(fp) tip += ` ${pw1(fp[0], fp[1])} is ${word(fp[1])} factors of ${fH(fp[0])}.`; }
        return { t:"Write it as factors", tip, btn:"Factors", dur:2500 };
      }
      case "together": {
        const ks = new Set(R.flat.map(t => t.key)), reorder = R.flat.some((t, i) => t !== R.sorted[i]);
        if(reorder) tip = `Multiplying can be done in any order, so put the same factors together.`;
        else tip = ks.size === 1 ? `It's one long row of ${fH([...ks][0])}s, all multiplied.` : `It's one long row of factors, all multiplied.`;
        return { t:reorder ? "Like factors together" : "One long row", tip, btn:"Together", dur:2200 };
      }
      case "count": {
        if(R.story === "array"){
          const parts = [];
          const blk = (blks, rows) => blks.forEach(b => { const cols = b.j1 - b.j0 + 1; if(b.num){ const co = R.bf ? null : R.base.co; parts.push(co ? `${Array(R.n).fill(co).join(" × ")} = ${Math.pow(co, R.n)}` : ""); }
            else parts.push(`${R.n} rows of ${cols} ${fH(b.key)}${cols === 1 ? "" : "s"}: ${R.n} × ${cols} = ${R.n * cols}`); void rows; });
          blk(R.blkT); blk(R.blkB);
          tip = `Count each kind. ${parts.filter(Boolean).join("; ")}.`;
          return { t:"Count each kind", tip, btn:"Count", dur:2600 };
        }
        const parts = R.runs.map(r => { const n = r.i1 - r.i0 + 1, keys = R.sorted.slice(r.i0, r.i1 + 1).map(t => t.key);
          return r.num ? (n > 1 ? `${keys.join(" × ")} = ${keys.reduce((a, b) => a * +b, 1)}` : "") : `${word(n)} ${fH(r.key)}${n === 1 ? "" : "s"}`; }).filter(Boolean);
        tip = `Count each kind: ${listAnd(parts)}.`;
        const ar = arith(q, R);
        if(ar.length) tip += ` The indices: ${listAnd(ar.map(a => (isLet(a.key) ? LV(a.key) + ": " : "") + a.str))}.`;
        return { t:"Count each kind", tip, btn:"Count", dur:2500 };
      }
      case "asfrac": {
        if(q.tab === 4 && q.items.every(it => it.op !== "÷")) tip = `Put it on one fraction line: everything on top, 1 underneath. Nothing has changed yet.`;
        else tip = `Dividing is a fraction: ${MX("")}${hf(itH(q.items[0]), itH(q.items[1]))}${q.items.length > 2 ? " (and so on)" : ""}.`;
        return { t:q.tab === 4 && q.items.every(it => it.op !== "÷") ? "On one fraction line" : "As a fraction", tip, btn:"As a fraction", dur:2000 };
      }
      case "copies": {
        if(R.story === "zeropow"){ const it = q.items[0]; tip = `${MX("")}(${tH(it.t)})<span class="sp">0</span> is zero copies of ${mxT(it.t)}: nothing multiplied at all. Nothing multiplied is 1 (the zero index).`; return { t:"Zero copies", tip, btn:"Copies", dur:2300 }; }
        const it = R.story === "array" ? R.g : q.items[0], n = Math.abs(it.p);
        const base = it.f ? hf(tH(it.f.n), tH(it.f.d), "sm") : mxT(it.t);
        tip = `A power counts copies: ${MX("")}${itH(it)} is ${word(n)} copies of ${base}, multiplied.`;
        if(R.story === "frac") tip += ` The ÷ ${mxT(q.items[q.items.length - 1].t)} goes underneath.`;
        return { t:"Write out the copies", tip, btn:"Copies", dur:2300 };
      }
      case "turn": {
        const it = q.items[0];
        tip = `A fraction to a negative power: turn it over, and the index becomes positive. ${itH(it)} = ${itH(R.g)}. With numbers: ${brH(hf("2", "3"), -1)} = ${hf("3", "2")}, the reciprocal.`;
        return { t:"Turn it over", tip, btn:"Turn it over", dur:2200 };
      }
      case "cross": {
        if(R.story === "toneg"){
          const g = R.botGroups.map(gr => `${pw1(gr.key, gr.n)} underneath is ${pw1(gr.key, -gr.n)} on top`);
          tip = `A factor can move across the fraction line if its index changes sign: ${listAnd(g)}.`;
          return { t:"Move it across", tip, btn:"Move across", dur:2300 };
        }
        const T = R.preT.filter(e => e.type === "n").map(e => `${pw1(e.key, -e.n)} on top is ${word(e.n)} ${fH(e.key)}${e.n === 1 ? "" : "s"} underneath`);
        const B = R.preB.filter(e => e.type === "n").map(e => `${pw1(e.key, -e.n)} underneath is ${word(e.n)} ${fH(e.key)}${e.n === 1 ? "" : "s"} on top`);
        tip = `A negative index means the factors are on the other side of the line: ${listAnd(T.concat(B))}.`;
        return { t:"Below the line", tip, btn:"Move across", dur:2400 };
      }
      case "pairs": {
        const pl = pairList(R), n = pl.length;
        tip = `A factor on top and the same factor underneath make a pair. ${cap(word(n))} ${n === 1 ? "pair" : "pairs"}: ${listAnd(pl)}.`;
        return { t:"Find the pairs", tip, btn:"Pair them", dur:2300 };
      }
      case "ones": {
        const keys = R.P.pairs.map(p => R.top[p[0]].key), num = keys.find(x => !isLet(x)), l1 = keys.find(isLet);
        const ex = [num ? `${hf(num, num)} = 1` : "", l1 ? `${hf(LV(l1), LV(l1))} = 1 for every value of ${LV(l1)} except 0` : ""].filter(Boolean);
        tip = `Each pair is something divided by itself: ${listAnd(ex)}. Multiplying by 1 changes nothing, so the ${keys.length === 1 ? "pair goes" : "pairs go"}.`;
        return { t:"Each pair is 1", tip, btn:"Each is 1", dur:2200 };
      }
      case "close": {
        const tk = R.tl.map(t => t.key), bk = R.bl.map(t => t.key);
        if(!tk.length && !bk.length) tip = `Every factor was in a pair, and each pair is 1. So the answer is 1, not 0.`;
        else if(!tk.length) tip = `Every factor on top was in a pair, so the top is 1, not 0. Underneath: ${prodH(bk)}.`;
        else if(!bk.length) tip = `Every factor underneath was in a pair, so the bottom is 1. On top: ${prodH(tk)}.`;
        else tip = `What's left: ${prodH(tk)} on top, ${prodH(bk)} underneath.`;
        const ar = arith(q, R);
        if(ar.length) tip += ` The indices: ${listAnd(ar.map(a => (isLet(a.key) ? LV(a.key) + ": " : "") + a.str))}.`;
        return { t:"What's left", tip, btn:"What's left", dur:2000 };
      }
      case "two": {
        if(q.tab === 2){
          const l = R.zeroLets[0], a = countIn(q, l, 0), b = countIn(q, l, 1);
          tip = `Two ways, one answer. Every ${LV(l)} paired, so the ${LV(l)}s leave 1. The law says ${pw1(l, a)} ÷ ${pw1(l, b)} = ${LV(l)}<span class="sp">${a} − ${b}</span> = ${pw1(l, 0)}. Both are right, so ${pw1(l, 0)} = 1, for every value of ${LV(l)} except 0.`;
          return { t:"Two ways, one answer", tip, btn:"Two ways", dur:2800 };
        }
        const l = R.negLets[0], a = countIn(q, l, 0), b = countIn(q, l, 1), c = b - a;
        tip = `Two ways, one answer. The pairs leave ${hf("1", LV(l) + supH(c))}. The law says ${pw1(l, a)} ÷ ${pw1(l, b)} = ${LV(l)}<span class="sp">${a} − ${b}</span> = ${pw1(l, -c)}. Both are right, so ${pw1(l, -c)} = ${hf("1", LV(l) + supH(c))}.`;
        return { t:"Two ways, one answer", tip, btn:"Two ways", dur:2800 };
      }
      case "mis": {
        const m = R.mis, mf = mxA(m);
        if(m.kind === "mulbase") tip = `${mf}? The bases aren't multiplied: it's still a row of ${m.p}s, and 2 rows joined is still ${m.p}s.`;
        else if(m.kind === "addco") tip = `${mf}? The numbers in front are multiplied, not added: ${coefProd(q)}.`;
        else if(m.kind === "mulidx") tip = `${mf}? Joining the rows adds the counts: the indices aren't multiplied.`;
        else if(m.kind === "divbase") tip = `${mf}? The base isn't divided: the pairs leave ${m.p}s, so it is still a power of ${m.p}.`;
        else if(m.kind === "subco") tip = `${mf}? The numbers in front are divided, not subtracted: ${q.items[0].t.co} ÷ ${q.items[1].t.co} = ${q.items[0].t.co / q.items[1].t.co}.`;
        else if(m.kind === "dividx") tip = `${mf}? The indices aren't divided: ${m.b} pairs leave ${m.a} − ${m.b} = ${m.a - m.b}.`;
        else if(m.kind === "zero0") tip = `${mf}? The factors that pair don't leave 0: each pair is 1, so 1 is left.`;
        else if(m.kind === "all1") tip = `${mf}? Only the factor with index 0 is 1: the number in front stays.`;
        else if(m.kind === "co0") tip = `${mf}? The power 0 belongs to the whole bracket: zero copies of all of it is 1.`;
        else if(m.kind === "toponly") tip = `${mf}? The bottom is copied too: each copy is the whole fraction.`;
        else if(m.kind === "coef") tip = `${mf}? The number in the bracket is copied too: ${R.base.co} × ${R.base.co}${R.n > 2 ? " × " + R.base.co : ""} = ${Math.pow(R.base.co, R.n)}.`;
        else if(m.kind === "addidx") tip = `${mf}? ${word(R.n)} copies of the row make an array: the indices are multiplied, not added.`;
        else if(m.kind === "side") tip = `${mf}? The leftovers are underneath, where there were more of them.`;
        else if(m.kind === "minus" || m.kind === "minusflip") tip = `${mf}? A negative index doesn't make the answer negative: it moves the factors across the line.`;
        else if(m.kind === "minusminus") tip = `${mf}? Taking away a negative index adds: ${m.a} − (${supT(m.b)}) = ${m.a - m.b}.`;
        return { t:"A tempting mistake", tip, btn:"The mistake", dur:1900 };
      }
      case "ans": {
        const A = R.story === "toneg" ? R.ansN : R.ans;
        if(k === "primes") tip = `In index form: ${q.N} = ${mxA(A)}.`;
        else if(allNumbers(q)){
          const v = aVal(R.ans, {}), vs = v ? (v.q === 1n ? String(v.p) : `${v.p}/${v.q}`) : "";
          tip = `Back in index form: ${mxA(A)}.` + (vs && R.story !== "zeropow" ? ` Check it with the numbers: both sides are ${vs}.` : "");
        } else {
          tip = R.story === "toneg" ? `With negative indices: ${mxA(A)}.` : R.story === "zeropow" ? `The answer is 1.` : `Back in index form: ${mxA(A)}.`;
          tip += ` True for every value of ${lettersTxt(q)}${R.story === "row" || R.story === "array" ? "" : " except where it would mean dividing by 0"}. Try it with numbers.`;
        }
        return { t:"The answer", tip, btn:"Answer", dur:2200 };
      }
      case "law": {
        const L = LAWS[R.law];
        tip = `The law, ${letIt(L.who)}: <span class="mx">${L.rule}</span>. ${letIt(L.say)} It goes in the Law Book.`;
        return { t:"The law", tip, btn:"The law", dur:2600 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }
  function countIn(q, l, i){ const it = q.items[i]; return it && it.t ? (it.t.b[l] || 0) : 0; }
  function pairList(R){ return R.P.pairs.map(p => R.top[p[0]].key).sort(byKey).map(fH); }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a tile,
     a chip of text, a fraction bar, a pair's ring, a "1", a brace...). A frame blends
     the scene before with the scene after, so a step is a pure function of the step
     and its progress, and Back plays it in reverse.
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const INK = "#0f172a", SOFT = "#94a3b8", GREEN = "#15803d", ONEC = "#16a34a", RED = "#dc2626";
  const PAL = {
    num:{ f:"#fde68a", s:"#d97706", t:"#92400e" },
    l0:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" }, l1:{ f:"#99f6e4", s:"#0d9488", t:"#134e4a" }, l2:{ f:"#bfdbfe", s:"#2563eb", t:"#1e3a8a" }
  };
  let LETS = [];
  const palOf = k => isLet(k) ? (PAL["l" + Math.min(2, Math.max(0, LETS.indexOf(k)))] || PAL.l2) : PAL.num;

  /* ---------------- sprites and scenes ---------------- */
  const put = (m, o) => { m.set(o.id, o); return o; };
  const cloneM = m => new Map([...m].map(([k, v]) => [k, Object.assign({}, v)]));
  const STP = s => s * 1.16;
  const rows = (cy, s) => ({ yT:cy - s * .77, yB:cy + s * .77 });
  function rowX(n, cx, s){ const st = STP(s); return Array.from({ length:n }, (_, i) => cx + (i - (n - 1) / 2) * st); }
  /* a row in groups (the factors of each term kept together), a gap between the groups */
  function rowXg(groups, cx, s, gap){
    const st = STP(s), gp = s * (gap == null ? .5 : gap), xs = []; let x = 0, started = false;
    groups.forEach(n => { if(!n) return; if(started) x += gp; for(let i = 0; i < n; i++){ xs.push(x); x += st; } started = true; });
    const w = xs.length ? xs[xs.length - 1] - xs[0] : 0, off = cx - w / 2 - (xs[0] || 0);
    return xs.map(v => v + off);
  }
  const spanOf = xs => xs.length ? xs[xs.length - 1] - xs[0] : 0;
  const tileS = (id, key, x, y, s, o) => Object.assign({ id, k:"tile", key, x, y, s, z:3 }, o || {});
  const barS = (id, x, y, w, o) => Object.assign({ id, k:"bar", x, y, w, z:2 }, o || {});
  const chipS = (id, segs, x, y, h, o) => Object.assign({ id, k:"chip", segs, x, y, h, w:segW(segs) * h, z:3 }, o || {});
  const txtS = (id, t, x, y, h, o) => Object.assign({ id, k:"chip", segs:[{ t, op:1 }], x, y, h, w:.7 * h, z:3 }, o || {});
  const chipH = s => s * .8;
  const ONE = [{ t:"1", k:"#" }];

  /* a line of maths made of parts: { s:segs } a chip, { f:[top, bottom] } a fraction, { gap } room */
  function partW(p, h){
    if(p.gap) return p.gap * h;
    if(p.f) return Math.max(segW(p.f[0]), segW(p.f[1])) * h * .84 + h * .5;
    return segW(p.s) * h * (p.k || 1);
  }
  const emW = parts => parts.reduce((w, p) => w + partW(p, 1), 0);
  function rowParts(m, parts, cx, cy, h, o){
    o = o || {};
    const ws = parts.map(p => partW(p, h)), tot = ws.reduce((a, b) => a + b, 0), out = [];
    let x = cx - tot / 2;
    parts.forEach((p, i) => {
      const w = ws[i], xc = x + w / 2; x += w;
      if(p.gap) return;
      const ex = { col:o.col, dl:o.dl, de:o.de, from:o.from ? Object.assign({}, o.from) : undefined };
      if(p.f){
        const hf = h * .84, dy = h * .68, ids = p.ids || {};
        const n = put(m, chipS(ids.n || p.id + ":n", p.f[0], xc, cy - dy, hf, ex));
        const d = put(m, chipS(ids.d || p.id + ":d", p.f[1], xc, cy + dy, hf, ex));
        put(m, barS(ids.bar || p.id + ":bar", xc, cy, w - h * .22, Object.assign({}, ex, { th:Math.max(2, h * .065) })));
        out.push({ p, n, d, x:xc, w });
      } else out.push({ p, c:put(m, chipS(p.id, p.s, xc, cy + (p.dyk || 0) * h, h * (p.k || 1), ex)), x:xc, w });
    });
    return { w:tot, out, lo:cx - tot / 2, hi:cx + tot / 2 };
  }
  const opP = (id, op) => ({ id, s:[{ t:" " + op + " ", op:1 }] });
  const brP = (id, ch) => ({ id, s:[{ t:ch, br:1 }], k:1.6 });
  const supP = (id, t) => ({ id, s:[{ t, tx:1 }], k:.62, dyk:-1.02 });
  /* the question as parts: item i is the chip "q" + i (a fraction item: "q" + i + ":n" / ":d") */
  function qParts(q){
    if(q.kind === "primes") return [{ id:"q0", s:[{ t:String(q.N), k:"#" }] }];
    if(q.frac && q.items.length === 2) return [{ id:"qf", f:[itSeg(q.items[0]), itSeg(q.items[1])] }];
    const out = [];
    q.items.forEach((it, i) => {
      if(i) out.push(opP("qop" + i, it.op));
      if(it.f){ out.push(brP("qb" + i + "a", "("), { id:"q" + i, f:[tSeg(it.f.n), tSeg(it.f.d)] }, brP("qb" + i + "b", ")"), supP("qp" + i, supT(it.p))); }
      else out.push({ id:"q" + i, s:itSeg(it) });
    });
    return out;
  }
  function aParts(A, P){
    P = P || "a";
    const sg = A.sign === -1 ? [{ id:P + "sg", s:[{ t:"−", op:1 }] }] : [];
    if(A.neg && A.bot.co !== 1){
      const ls = tL(A.top).flatMap(l => [{ t:l, it:1, k:l }].concat(A.top.b[l] !== 1 ? [{ t:supT(A.top.b[l]), sup:1, k:l }] : []));
      return sg.concat([{ id:P + "f", f:[[{ t:String(A.top.co), k:"#" }], [{ t:String(A.bot.co), k:"#" }]] }], ls.length ? [{ id:P + "l", s:ls }] : []);
    }
    if(isOneT(A.bot)) return sg.concat([{ id:P, s:tSeg(A.top) }]);
    return sg.concat([{ id:P, f:[tSeg(A.top), tSeg(A.bot)] }]);
  }
  /* where each factor sits in a chip of text: its tile grows out of it (or shrinks back into it) */
  function glyphs(c){
    const out = []; let x = c.x - c.w / 2;
    c.segs.forEach(sg => { const w = segW([sg]) * c.h; out.push({ k:sg.k, x:x + w / 2, sup:sg.sup }); x += w; });
    return out;
  }
  function glyphOf(c, key){
    const gs = glyphs(c);
    const g = gs.find(g => g.k === key && !g.sup) || gs.find(g => g.k === key) || (!isLet(key) && gs.find(g => g.k === "#"));
    return g ? g.x : c.x;
  }
  function spawn(m, tiles, c, o){ if(!c) return; tiles.forEach(t => { const sp = m.get(t.id); if(sp) sp.from = Object.assign({ x:glyphOf(c, t.key), y:c.y, sc:.42, o:0 }, o || {}); }); }
  function bounds(m){
    let lo = 1e9, hi = -1e9;
    m.forEach(o => { if(o.o === 0 || o.k === "lbl") return; const hw = o.k === "tile" ? o.s / 2 : (o.w || 0) / 2; lo = Math.min(lo, o.x - hw); hi = Math.max(hi, o.x + hw); });
    return lo > hi ? { lo:0, hi:0, w:0 } : { lo, hi, w:hi - lo };
  }
  const xTimes = (m, id, xa, xb, y, h) => put(m, txtS(id, "×", (xa + xb) / 2, y, h * .72, { col:SOFT }));
  /* the × between groups in a row */
  function groupTimes(m, P, groups, xs, y, h){
    let i = 0, n = 0;
    groups.forEach((g, gi) => { if(!g) return; if(n) xTimes(m, P + gi, xs[i - 1], xs[i], y, h); i += g; n++; });
  }

  /* ---------------- the simplify block: factors, pairs, each pair is 1, what's left ---------------- */
  function simpBlock(R, cx, cy, s, gT, gB){
    const { yT, yB } = rows(cy, s), st = STP(s), out = {}, h = chipH(s);
    const nat = new Map();
    const xT = rowXg(gT || [R.top.length], cx, s), xB = rowXg(gB || [R.bot.length], cx, s);
    R.top.forEach((t, i) => put(nat, tileS(t.id, t.key, xT[i], yT, s)));
    R.bot.forEach((t, i) => put(nat, tileS(t.id, t.key, xB[i], yB, s)));
    if(!R.top.length) put(nat, chipS("one:t", ONE, cx, yT, h));
    if(!R.bot.length) put(nat, chipS("one:b", ONE, cx, yB, h));
    put(nat, barS("bar", cx, cy, Math.max(spanOf(xT), spanOf(xB)) + s * 1.6));
    out.nat = nat;
    const pairs = R.P.pairs.slice().sort((a, b) => byKey(R.top[a[0]].key, R.top[b[0]].key) || a[0] - b[0]);
    const np = pairs.length, nl = Math.max(R.tl.length, R.bl.length), pst = s * 1.42;
    const gapL = pst / 2 + s * .55 + st / 2;
    const totW = Math.max(0, np - 1) * pst + Math.max(0, nl - 1) * st + (np && nl ? gapL : 0);
    const x0 = cx - totW / 2, colX = [];
    const pr = new Map();
    pairs.forEach((p, i) => {
      const x = x0 + i * pst, dl = Math.min(.4, i * .05);
      colX.push(x);
      put(pr, tileS(R.top[p[0]].id, R.top[p[0]].key, x, yT, s, { dl, de:Math.min(1, dl + .6) }));
      put(pr, tileS(R.bot[p[1]].id, R.bot[p[1]].key, x, yB, s, { dl, de:Math.min(1, dl + .6) }));
      put(pr, { id:"cap" + i, k:"cap", x, y:cy, w:s * 1.3, hh:(yB - yT) + s * 1.36, z:1, dl:.6, de:1, key:R.top[p[0]].key });
    });
    const lx0 = np ? x0 + (np - 1) * pst + gapL : x0;
    R.tl.forEach((t, i) => put(pr, tileS(t.id, t.key, lx0 + i * st, yT, s, { dl:.15, de:.75 })));
    R.bl.forEach((t, i) => put(pr, tileS(t.id, t.key, lx0 + i * st, yB, s, { dl:.15, de:.75 })));
    if(!R.top.length) put(pr, chipS("one:t", ONE, cx, yT, h));
    if(!R.bot.length) put(pr, chipS("one:b", ONE, cx, yB, h));
    put(pr, barS("bar", cx, cy, totW + s * 1.6));
    pr.forEach(o => { if(o.k !== "tile") return; const a = nat.get(o.id); if(!a) return; const dx = o.x - a.x;
      if(Math.abs(dx) > s * .3) o.arcY = (o.y < cy ? -1 : 1) * (dx > 0 ? s * .62 : s * .12); });
    out.pr = pr; out.colX = colX;
    const ones = cloneM(pr);
    ones.forEach(o => { delete o.dl; delete o.de; delete o.arcY; });
    pairs.forEach((p, i) => {
      const dl = Math.min(.35, i * .06);
      [R.top[p[0]].id, R.bot[p[1]].id].forEach((id, j) => Object.assign(ones.get(id), { y:cy + (j ? 1 : -1) * s * .25, o:0, sc:.55, dl, de:dl + .45 }));
      put(ones, { id:"one" + i, k:"one", x:colX[i], y:cy, r:s * .34, key:R.top[p[0]].key, z:4, dl:dl + .3, de:Math.min(1, dl + .75), from:{ x:colX[i], y:cy, sc:.2, o:0 } });
      Object.assign(ones.get("cap" + i), { o:.55 });
    });
    out.ones = ones;
    const cl = new Map();
    const xtl = rowX(R.tl.length, cx, s), xbl = rowX(R.bl.length, cx, s);
    R.tl.forEach((t, i) => put(cl, tileS(t.id, t.key, xtl[i], yT, s)));
    R.bl.forEach((t, i) => put(cl, tileS(t.id, t.key, xbl[i], yB, s)));
    if(!R.tl.length) put(cl, chipS("one:t", ONE, cx, yT, h, R.top.length ? { from:{ x:colX[0] || cx, y:cy, o:0 }, dl:.25 } : {}));
    if(!R.bl.length) put(cl, chipS("one:b", ONE, cx, yB, h, R.bot.length ? { from:{ x:colX[np - 1] || cx, y:cy, o:0 }, dl:.25 } : {}));
    put(cl, barS("bar", cx, cy, Math.max(spanOf(xtl), spanOf(xbl)) + s * 1.6));
    out.cl = cl;
    return out;
  }
  /* the answer, back in index form: the tiles shrink into the text */
  function ansScene(A, tiles, cx, cy, s){
    const m = new Map(), h = chipH(s) * 1.15;
    const r = rowParts(m, aParts(A, "ans"), cx, cy, h, { dl:.32 });
    const chips = [];
    r.out.forEach(o => { if(o.n){ chips.push({ c:o.n, side:0 }); chips.push({ c:o.d, side:1 }); } else chips.push({ c:o.c, side:-1 }); });
    const has = (c, key) => c.segs.some(sg => sg.k === key || (sg.k === "#" && !isLet(key)));
    tiles.forEach(t => {
      const side = t.side || 0;
      const ch = (chips.find(x => (x.side === side || x.side === -1) && has(x.c, t.key)) || chips.find(x => has(x.c, t.key)) || chips.find(x => x.side === side) || chips[0]).c;
      put(m, tileS(t.id, t.key, glyphOf(ch, t.key), ch.y, s, { o:0, sc:.4, de:.55 }));
    });
    const fr = r.out.some(o => o.n);
    put(m, { id:"box", k:"box", x:cx, y:cy, w:r.w + s * 1.1, hh:fr ? h * 3.1 : h * 1.75, z:1, dl:.4, de:1, from:{ x:cx, y:cy, o:0, sc:.9 } });
    return m;
  }
  /* the tempting mistake, in red, beside what we have */
  function misScene(left, A, cx, cy, s){
    const m = new Map(), h = chipH(s) * 1.1;
    const lb = bounds(left), mp = aParts(A, "mis"), fw0 = emW(mp) * h, opW0 = s * 1.4;
    const k = Math.min(1, G.W * .93 / (lb.w + opW0 + fw0));
    const lw = lb.w * k, fw = fw0 * k, opW = opW0 * k, tot = lw + opW + fw, lc = lb.lo + lb.w / 2, nc = cx - tot / 2 + lw / 2;
    left.forEach((o, key) => {
      if(o.k === "brace" || o.k === "blk" || o.k === "lbl") return;
      const c = Object.assign({}, o);
      delete c.from; delete c.dl; delete c.de; delete c.arcY; delete c.arcX;
      c.x = nc + (o.x - lc) * k; c.y = cy + (o.y - cy) * k;
      ["s", "h", "w", "hh", "r"].forEach(f => { if(c[f] != null) c[f] *= k; });
      m.set(key, c);
    });
    const xm = cx + tot / 2 - fw / 2;
    rowParts(m, mp, xm, cy, h * k, { col:RED });
    put(m, txtS("neq", "≠", cx - tot / 2 + lw + opW / 2, cy, chipH(s * k) * 1.1, { col:RED }));
    /* the label sits over the mistake, clear of what we have on its left */
    const lh = Math.max(11, s * .22), lwid = 18 * lh * .66, mfr = mp.some(x => x.f), leftHi = cx - tot / 2 + lw;
    const want = Math.max(xm, leftHi + lwid / 2 + 8), lx = clamp(want, lwid / 2 + 4, G.W - lwid / 2 - 4), mTop = cy - h * k * (mfr ? 1.75 : 1.05);
    let ly = Math.max(lh * 1.1, mTop - lh * .7);
    if(want > lx + 1){
      /* no room beside: above everything, or below everything */
      let top = mTop, bot = cy + h * k * (mfr ? 1.75 : 1.05);
      m.forEach(o => { const hh = o.k === "tile" ? o.s / 2 : o.k === "chip" ? o.h * .6 : 0; top = Math.min(top, o.y - hh); bot = Math.max(bot, o.y + hh); });
      ly = top - lh * .9 > lh * .7 ? top - lh * .9 : bot + lh * .9;
    }
    put(m, { id:"misLbl", k:"lbl", t:"a tempting mistake", x:lx, y:ly, h:lh, col:RED, z:5 });
    return m;
  }

  /* ---------------- the timelines, one per story ---------------- */
  let G = null, TL = [], tlKey = "";
  const K = (id, kfs) => { if(IDX[id] != null) TL[IDX[id]] = kfs.map(([p, sc]) => ({ p, sc })); };
  function sizeFor(cols, rowsH){ return clamp(Math.min(G.W * .9 / (cols * 1.16), G.H / rowsH, 88 * G.fz), 13, 120); }
  /* the question, as big as it can be (it shrinks to fit the board) */
  function qScene(q, cx, cy, s){
    const m = new Map(), parts = qParts(q);
    const h = Math.min(chipH(s) * 1.2, G.W * .86 / Math.max(1, emW(parts)));
    rowParts(m, parts, cx, cy, h);
    return m;
  }
  function buildTL(){
    TL = ST.map(() => [{ p:1, sc:new Map() }]);
    LETS = lettersOf(S.q);
    ({ row:tlRow, use0:tlUse0, zeropow:tlZero, array:tlArray, toneg:tlToNeg, frac:tlFrac })[S.R.story]();
    if(IDX.law != null) K("law", [[1, lawScene()]]);
  }
  function endSteps(pre, A, tiles, cx, cy, s){
    if(IDX.mis != null) K("mis", [[1, misScene(pre, S.R.mis, cx, cy, s)]]);
    K("ans", [[1, ansScene(A, tiles, cx, cy, s)]]);
  }
  /* braces under each run: how many of each */
  function braceS(id, x0, x1, y, s, lab, col, o){
    const lh = Math.max(12, s * .4);
    return Object.assign({ id, k:"brace", x:(x0 + x1) / 2, w:x1 - x0, x0, x1, y, d:s * .3, lab, lh, col, z:2 }, o || {});
  }

  /* tab 1 (and prime factors): join the rows, like factors together, count */
  function tlRow(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .44;
    const groups = R.groups || [R.flat], gl = groups.map(g => g.length);
    const cols = R.flat.length + (groups.length - 1) * .85 + 1.3;
    const s = sizeFor(Math.max(cols, emW(qParts(q)) * .7), 4.4); G.s = s;
    const h = chipH(s);
    const Q = qScene(q, cx, cy, s);
    const F = new Map(), xs = rowXg(gl, cx, s, .95);
    let i = 0;
    groups.forEach(g => g.forEach(t => { put(F, tileS(t.id, t.key, xs[i], cy, s)); i++; }));
    groupTimes(F, "gx", gl, xs, cy, h);
    groups.forEach((g, gi) => spawn(F, g, Q.get(q.kind === "primes" ? "q0" : "q" + gi)));
    K("factors", [[.3, Q], [1, F]]);
    let last = F, xsS = xs;
    if(IDX.together != null){
      const T = new Map(), runs = R.runs, gaps = [];
      runs.forEach(r => gaps.push(r.i1 - r.i0 + 1));
      xsS = rowXg(gaps, cx, s, .32);
      const at = new Map(R.flat.map((t, j) => [t.id, xs[j]]));
      R.sorted.forEach((t, j) => { const dx = xsS[j] - at.get(t.id);
        put(T, tileS(t.id, t.key, xsS[j], cy, s, Math.abs(dx) > s * .6 ? { arcY:(dx > 0 ? -1 : 1) * s * .85, dl:Math.min(.3, j * .02) } : {})); });
      K("together", [[1, T]]);
      last = T;
    }
    const C = cloneM(last);
    C.forEach(o => { delete o.arcY; delete o.dl; delete o.from; });
    R.runs.forEach((r, ri) => {
      const n = r.i1 - r.i0 + 1, keys = R.sorted.slice(r.i0, r.i1 + 1).map(t => t.key);
      const lab = r.num ? (n > 1 ? `${keys.join(" × ")} = ${keys.reduce((a, b) => a * +b, 1)}` : "") : String(n);
      if(!lab) return;
      const dl = Math.min(.5, ri * .12);
      put(C, braceS("br" + ri, xsS[r.i0] - s * .46, xsS[r.i1] + s * .46, cy + s * .64, s, [{ t:lab }], palOf(r.key).s, { dl, de:Math.min(1, dl + .45), from:{ o:0 } }));
    });
    K("count", [[1, C]]);
    endSteps(C, R.ans, R.sorted, cx, cy, s);
  }

  /* tab 2, the zero index in a term: a⁰ is no factors of a, so 1 */
  function tlUse0(){
    const q = S.q, R = S.R, t = q.items[0].t, cx = G.W / 2, cy = G.H * .44;
    const co = primes(t.co).map(String), pos = R.tiles.filter(x => isLet(x.key));
    const groups = [], tilesIn = [];
    if(co.length){ groups.push({ tiles:R.tiles.slice(0, co.length) }); }
    tL(t).forEach(l => { if(t.b[l] === 0) groups.push({ slot:l }); else groups.push({ tiles:pos.filter(x => x.key === l) }); });
    const n = groups.reduce((a, g) => a + (g.slot ? 1 : g.tiles.length), 0);
    const s = sizeFor(Math.max(n + groups.length * .85 + 1.4, emW(qParts(q)) * .7), 4.6); G.s = s;
    const h = chipH(s);
    const Q = qScene(q, cx, cy, s), qc = Q.get("q0");
    const F = new Map(), xs = rowXg(groups.map(g => g.slot ? 1 : g.tiles.length), cx, s, .95);
    let i = 0;
    groups.forEach((g, gi) => {
      if(gi) xTimes(F, "gx" + gi, xs[i - 1], xs[i], cy, h);
      if(g.slot){ put(F, { id:"slot" + g.slot, k:"slot", key:g.slot, x:xs[i], y:cy, s, z:3, from:{ x:glyphOf(qc, g.slot), y:cy, sc:.42, o:0 } });
        put(F, { id:"slotL" + g.slot, k:"lbl", sent:1, t:"no " + g.slot + " at all", x:xs[i], y:cy + s * 1.02, h:Math.max(11, s * .26), col:SOFT, z:5, dl:.4 }); i++; }
      else g.tiles.forEach(x => { put(F, tileS(x.id, x.key, xs[i], cy, s, { from:{ x:glyphOf(qc, x.key), y:cy, sc:.42, o:0 } })); tilesIn.push(x); i++; });
    });
    K("factors", [[.3, Q], [1, F]]);
    endSteps(F, R.ans, tilesIn, cx, cy, s);
  }

  /* tab 3, the power 0: zero copies, nothing multiplied, 1 */
  function tlZero(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .5;
    const s = sizeFor(Math.max(6, emW(qParts(q)) * .8), 6); G.s = s;
    const Q = qScene(q, cx, cy, s);
    const C = new Map(), up = cy - s * 1.45;
    Q.forEach((o, id) => put(C, Object.assign({}, o, { y:o.y - (cy - up), h:o.h * .8, w:o.w * .8, x:cx + (o.x - cx) * .8 })));
    put(C, { id:"tray", k:"tray", x:cx, y:cy + s * .65, w:s * 3.6, hh:s * 1.6, z:0, dl:.25, from:{ x:cx, y:cy + s * .65, o:0, sc:.85 } });
    put(C, { id:"trayL", k:"lbl", t:"no copies: nothing multiplied", x:cx, y:cy + s * 1.85, h:Math.max(11, s * .26), col:SOFT, z:5, dl:.35 });
    put(C, { id:"one0", k:"one", x:cx, y:cy + s * .65, r:s * .38, key:"#", z:4, dl:.55, from:{ x:cx, y:cy + s * .65, sc:.2, o:0 } });
    K("copies", [[.3, Q], [1, C]]);
    endSteps(C, R.ans, [], cx, cy, s);
  }

  /* tab 3 (and a fraction to a negative power): copies, each copy a row, the array, count the columns */
  function tlArray(){
    const q = S.q, R = S.R, g = R.g, n = R.n, fr = !!R.bf, cx = G.W / 2;
    const rowLen = Math.max(R.rowsT[0].length, fr ? R.rowsB[0].length : 0);
    const one = fr ? { f:[tSeg(R.bf.n), tSeg(R.bf.d)] } : { s:tSeg(R.base) };
    const cps = [];
    for(let c = 0; c < n; c++){ if(c) cps.push(opP("cx" + c, "×")); cps.push(Object.assign({ id:"cp" + c }, one)); }
    const rowsH = fr ? 2 * n + 3.4 : n + 3.2;
    const s = sizeFor(Math.max(rowLen + 3, emW(cps) * .78, emW(qParts(q)) * .7), rowsH); G.s = s;
    const st = STP(s), h = chipH(s), cy = G.H * (fr ? .5 : .47);
    let Q = qScene(q, cx, cy, s);
    if(IDX.turn != null){
      /* turn it over: the top and the bottom swap places, the index loses its minus */
      const it = q.items[0], T = new Map();
      const parts = [brP("qb0a", "("), { id:"q0", f:[tSeg(it.f.d), tSeg(it.f.n)], ids:{ n:"q0:d", d:"q0:n", bar:"q0:bar" } }, brP("qb0b", ")"), supP("qpT", supT(g.p))];
      const hh = Q.get("q0:n").h / .84;
      rowParts(T, parts, cx, cy, hh);
      const w = Math.max(Q.get("q0:n").w, Q.get("q0:d").w);
      T.get("q0:d").arcX = w * .6 + s * .3; T.get("q0:n").arcX = -(w * .6 + s * .3);
      T.get("qpT").dl = .45;
      K("turn", [[.3, Q], [1, T]]);
      Q = T;
    }
    /* the copies, written out */
    const C = new Map();
    const hc = Math.min(h * 1.05, G.W * .9 / Math.max(1, emW(cps)));
    const rc = rowParts(C, cps, cx, cy, hc, { from:{ x:cx, y:cy, o:0, sc:.6 } });
    rc.out.forEach((o, i) => { const d = Math.min(.4, i * .05); [o.c, o.n, o.d].forEach(c => { if(c){ c.dl = d; c.de = Math.min(1, d + .55); } }); });
    if(IDX.turn != null) K("copies", [[1, C]]); else K("copies", [[.3, Q], [1, C]]);
    /* the array: copy c is row c */
    const A = new Map(), xs = rowX(rowLen, cx, s);
    const yOf = (side, c) => !fr ? cy + (c - (n - 1) / 2) * st : side ? cy + s * .78 + c * st : cy - s * .78 - (n - 1 - c) * st;
    const cpOf = c => C.get("cp" + c) || C.get("cp" + c + ":n");
    const lh = Math.max(10, s * .24), lx = cx - spanOf(xs) / 2 - s * .62 - 6 * lh * .3;
    for(let c = 0; c < n; c++){
      R.rowsT[c].forEach((t, j) => put(A, tileS(t.id, t.key, xs[j], yOf(0, c), s, { dl:Math.min(.4, c * .1), de:Math.min(1, c * .1 + .6) })));
      spawn(A, R.rowsT[c], fr ? C.get("cp" + c + ":n") : cpOf(c));
      if(fr){ R.rowsB[c].forEach((t, j) => put(A, tileS(t.id, t.key, xs[j], yOf(1, c), s, { dl:Math.min(.4, c * .1), de:Math.min(1, c * .1 + .6) }))); spawn(A, R.rowsB[c], C.get("cp" + c + ":d")); }
      put(A, { id:"rl" + c, k:"lbl", t:"copy " + (c + 1), x:lx, y:yOf(0, c), h:lh, col:SOFT, z:5, dl:.5 });
    }
    if(fr) put(A, barS("abar", cx, cy, spanOf(xs) + s * 1.6, { dl:.3 }));
    K("factors", [[1, A]]);
    /* count: each kind is a block of columns, rows × columns */
    const B = cloneM(A);
    B.forEach(o => { delete o.dl; delete o.de; delete o.from; });
    const labs = [];
    const blocks = (blks, side) => blks.forEach((b, bi) => {
      const x0 = xs[b.j0] - s * .53, x1 = xs[b.j1] + s * .53, ya = yOf(side, 0), yb = yOf(side, n - 1);
      const cols = b.j1 - b.j0 + 1;
      let lab;
      if(b.num){ const c = side ? R.bf.d.co : fr ? R.bf.n.co : R.base.co; lab = n <= 3 ? `${Array(n).fill(c).join(" × ")} = ${Math.pow(c, n)}` : `${c}${supS(n)} = ${Math.pow(c, n)}`; }
      else lab = `${n} × ${cols} = ${n * cols}`;
      const dl = Math.min(.5, bi * .14 + side * .2);
      const ly = side || !fr ? yb + s * .98 : ya - s * .98;
      put(B, { id:"blk" + side + bi, k:"blk", key:b.key, x:(x0 + x1) / 2, y:(ya + yb) / 2, w:x1 - x0, hh:Math.abs(yb - ya) + s * 1.16, z:1, dl, de:Math.min(1, dl + .45), from:{ o:0 } });
      labs.push(put(B, { id:"blkL" + side + bi, k:"lbl", t:lab, x:(x0 + x1) / 2, y:ly, h:Math.max(11, s * .3), col:palOf(b.key).t, z:5, math:1, dl:dl + .15, de:Math.min(1, dl + .55), side }));
    });
    blocks(R.blkT, 0); if(fr) blocks(R.blkB, 1);
    /* labels side by side never overlap: push right, then pull the row back inside the board */
    [0, 1].forEach(sd => {
      const ls = labs.filter(o => o.side === sd), gap = s * .35;
      const wOf = o => o.t.length * o.h * .54;
      for(let i = 1; i < ls.length; i++){ const a = ls[i - 1], b = ls[i], min = a.x + wOf(a) / 2 + gap + wOf(b) / 2; if(b.x < min) b.x = min; }
      if(ls.length){ const hi = ls[ls.length - 1].x + wOf(ls[ls.length - 1]) / 2, over = hi - (G.W - 6); if(over > 0) ls.forEach(o => { o.x -= over; }); }
    });
    K("count", [[1, B]]);
    const tiles = [];
    for(let c = 0; c < n; c++){ R.rowsT[c].forEach(t => tiles.push({ id:t.id, key:t.key, side:0 })); if(fr) R.rowsB[c].forEach(t => tiles.push({ id:t.id, key:t.key, side:1 })); }
    endSteps(B, R.ans, tiles, cx, cy, s);
  }

  /* tab 4: write it with negative indices (a factor underneath moves up, its index turns negative) */
  function tlToNeg(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .46;
    const nB = R.botNum.length + R.botGroups.reduce((a, g) => a + g.n, 0);
    const s = sizeFor(Math.max(R.topT.length + R.botGroups.length * 1.8 + 2, nB + R.botGroups.length * .6 + 2, emW(qParts(q)) * .7), 5.4); G.s = s;
    const { yT, yB } = rows(cy, s), h = chipH(s);
    const Q = qScene(q, cx, cy, s);
    const F = new Map();
    const xT = rowX(R.topT.length, cx, s);
    R.topT.forEach((t, i) => put(F, tileS(t.id, t.key, xT[i], yT, s)));
    if(!R.topT.length) put(F, chipS("one:t", ONE, cx, yT, h));
    const numT = R.botNum.map((k, i) => ({ id:"bn" + i, key:k }));
    const gB = [numT.length].concat(R.botGroups.map(g => g.n)), xB = rowXg(gB, cx, s, .6);
    const botT = numT.concat(R.botGroups.flatMap(g => g.tiles));
    botT.forEach((t, i) => put(F, tileS(t.id, t.key, xB[i], yB, s)));
    put(F, barS("bar", cx, cy, Math.max(spanOf(xT), spanOf(xB)) + s * 1.6));
    spawn(F, R.topT, Q.get("qf:n")); spawn(F, botT, Q.get("qf:d"));
    K("factors", [[.3, Q], [1, F]]);
    /* across the line */
    const X = new Map(), keep = !!numT.length, ry = keep ? yT : cy;
    const nchW = gr => segW([{ t:gr.key, it:1 }, { t:supT(-gr.n), sup:1 }]) * h + s * .5;
    const tw = Math.max(0, R.topT.length) * STP(s) + R.botGroups.reduce((a, gr) => a + nchW(gr) + s * .2, 0);
    let x = cx - tw / 2;
    R.topT.forEach(t => { put(X, tileS(t.id, t.key, x + STP(s) / 2, ry, s)); x += STP(s); });
    if(!R.topT.length) put(X, chipS("one:t", ONE, cx - tw / 2, ry, h, { o:0 }));
    R.botGroups.forEach((gr, gi) => {
      const w = nchW(gr), xc = x + w / 2 + s * .1;
      put(X, chipS("nc" + gr.key, [{ t:gr.key, it:1, k:gr.key }, { t:supT(-gr.n), sup:1, k:gr.key }], xc, ry, h, { ring:palOf(gr.key).s, dl:.35 + gi * .1, from:{ x:xc, y:yB, o:0, sc:.5 } }));
      gr.tiles.forEach(t => put(X, tileS(t.id, t.key, xc, ry, s, { o:0, sc:.4, de:.6, arcX:0 })));
      x += w + s * .2;
    });
    const xN = rowX(numT.length, cx, s);
    numT.forEach((t, i) => put(X, tileS(t.id, t.key, xN[i], yB, s)));
    put(X, barS("bar", cx, cy, keep ? Math.max(tw, spanOf(xN)) + s * 1.6 : 0, keep ? {} : { o:0 }));
    K("cross", [[1, X]]);
    const tiles = R.topT.map(t => ({ id:t.id, key:t.key, side:0 })).concat(numT.map(t => ({ id:t.id, key:t.key, side:1 })));
    endSteps(X, R.ansN, tiles, cx, cy, s);
  }

  /* tabs 2, 3 (all together) and 4: everything on one fraction line, factors, across the line, pairs, what's left */
  function tlFrac(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .46;
    const preW = es => es.reduce((a, e) => a + (e.type === "t" ? e.tiles.length : 1.7) + .5, 0);
    const cols = Math.max(preW(R.preT), preW(R.preB), R.top.length + R.gT.length * .45, R.bot.length + R.gB.length * .45,
      R.pairs * 1.22 + Math.max(R.tl.length, R.bl.length) + 1.1) + 1.6;
    let s = sizeFor(Math.max(cols, emW(qParts(q)) * .66), 5.8);
    G.s = s;
    const { yT, yB } = rows(cy, s), h = chipH(s);
    const Q = qScene(q, cx, cy, s);
    let pre = Q;
    const fq = q.frac && q.items.length === 2;
    const srcOf = src => fq ? (src === "it0" ? Q.get("qf:n") : Q.get("qf:d")) : null;
    let SRC = srcOf;
    const fracOf = (tops, bots, m) => {
      /* tops and bottoms as parts on one line each, with a bar */
      const hh = Math.min(h * 1.02, G.W * .86 / Math.max(1, emW(tops), emW(bots)));
      const rt = rowParts(m, tops.length ? tops : [{ id:"one:t", s:ONE }], cx, yT, hh);
      const rb = rowParts(m, bots.length ? bots : [{ id:"one:b", s:ONE }], cx, yB, hh);
      put(m, barS("bar", cx, cy, Math.max(rt.w, rb.w) + s * .7));
    };
    const join = its => { const out = []; its.forEach((x, j) => { if(j) out.push(opP("fx" + x.id, "×")); out.push(x); }); return out; };
    if(IDX.copies != null){
      /* (c aⁱ)ⁿ written out as n copies, the × terms on top, the ÷ terms underneath */
      const it = q.items[0], C = new Map(), tops = [];
      for(let c = 0; c < it.p; c++) tops.push({ id:"cp" + c, s:tSeg(it.t) });
      q.items.slice(1).forEach((x, j) => { if(x.op === "×") tops.push({ id:"q" + (j + 1), s:tSeg(x.t) }); });
      const bots = q.items.slice(1).map((x, j) => ({ x, j })).filter(o => o.x.op === "÷").map(o => ({ id:"q" + (o.j + 1), s:tSeg(o.x.t) }));
      fracOf(join(tops), join(bots), C);
      const q0 = Q.get("q0");
      for(let c = 0; c < it.p; c++){ const o = C.get("cp" + c); if(o){ o.from = { x:q0.x, y:q0.y, o:0, sc:.6 }; o.dl = Math.min(.4, c * .08); } }
      K("copies", [[.3, Q], [1, C]]);
      pre = C;
      SRC = src => C.get(src.startsWith("cp") ? src : "q" + src.slice(2));
    } else if(IDX.asfrac != null){
      const AF = new Map();
      const tops = q.items.map((x, i) => ({ x, i })).filter(o => o.x.op !== "÷").map(o => ({ id:"q" + o.i, s:itSeg(o.x) }));
      const bots = q.items.map((x, i) => ({ x, i })).filter(o => o.x.op === "÷").map(o => ({ id:"q" + o.i, s:itSeg(o.x) }));
      fracOf(join(tops), join(bots), AF);
      const one = AF.get("one:b"); if(one) one.dl = .4;
      K("asfrac", [[.3, Q], [1, AF]]);
      pre = AF;
      SRC = src => AF.get("q" + src.slice(2));
    }
    /* the factors, a negative index left as it is for now */
    const B = simpBlock(R, cx, cy, s, R.gT, R.gB);
    const P = new Map();
    const lay = (es, y, side) => {
      const widths = es.map(e => e.type === "t" ? e.tiles.length : 0);
      const items = [];
      es.forEach(e => { if(e.type === "t"){ if(e.tiles.length) items.push({ e, n:e.tiles.length }); } else items.push({ e, n:1.55 }); });
      const st = STP(s), gp = s * .5;
      const tot = items.reduce((a, it) => a + it.n * st, 0) + Math.max(0, items.length - 1) * gp;
      let x = cx - tot / 2;
      items.forEach(it => {
        const e = it.e, src = SRC(e.src);
        if(e.type === "t"){ e.tiles.forEach(t => { put(P, tileS(t.id, t.key, x + st / 2, y, s)); x += st; }); spawn(P, e.tiles, src); }
        else { const w = it.n * st, xc = x + w / 2;
          put(P, chipS(e.id, [{ t:e.key, it:1, k:e.key }, { t:supT(-e.n), sup:1, k:e.key }], xc, y, h, { ring:palOf(e.key).s, from:src ? { x:glyphOf(src, e.key), y:src.y, o:0, sc:.5 } : { o:0 } }));
          x += w; }
        x += gp;
      });
      void widths;
      if(!items.length) put(P, chipS(side ? "one:b" : "one:t", ONE, cx, y, h));
      return tot;
    };
    const wT = lay(R.preT, yT, 0), wB = lay(R.preB, yB, 1);
    put(P, barS("bar", cx, cy, Math.max(wT, wB) + s * 1.6));
    if(R.cross){
      K("factors", pre === Q ? [[.3, Q], [1, P]] : [[1, P]]);
      /* across the line: the factors of each negative index fly to the other side */
      const X = cloneM(B.nat);
      R.preT.concat(R.preB).forEach(e => {
        if(e.type !== "n") return;
        const nc = P.get(e.id);
        const tiles = e.ids.map(id => X.get(id)).filter(Boolean);
        const tx = tiles.length ? tiles.reduce((a, t) => a + t.x, 0) / tiles.length : cx, ty = tiles.length ? tiles[0].y : cy;
        put(X, Object.assign({}, nc, { x:tx, y:ty, o:0, sc:.6, from:undefined, de:.55 }));
        tiles.forEach((t, j) => { t.from = { x:nc.x, y:nc.y, o:0, sc:.45 }; t.dl = .25 + j * .04; t.de = Math.min(1, .7 + j * .04); });
      });
      K("cross", [[1, X]]);
    } else {
      R.top.concat(R.bot).forEach(t => { const a = P.get(t.id), b = B.nat.get(t.id); if(a && b && a.from) b.from = a.from; });
      K("factors", pre === Q ? [[.3, Q], [1, B.nat]] : [[1, B.nat]]);
    }
    let last = R.cross ? null : B.nat;
    if(R.pairs){
      K("pairs", [[1, B.pr]]); K("ones", [[1, B.ones]]); K("close", [[1, B.cl]]);
      last = B.cl;
    } else last = B.nat;
    if(IDX.two != null){ K("two", [[1, twoScene(last, R, cx, cy, s)]]); }
    const tiles = R.pairs ? R.tl.map(t => ({ id:t.id, key:t.key, side:0 })).concat(R.bl.map(t => ({ id:t.id, key:t.key, side:1 })))
      : R.top.map(t => ({ id:t.id, key:t.key, side:0 })).concat(R.bot.map(t => ({ id:t.id, key:t.key, side:1 })));
    endSteps(last, R.ans, tiles, cx, cy, s);
  }
  /* two ways, one answer: what the pairs leave, and what the law says */
  function twoScene(left, R, cx, cy, s){
    const q = S.q, m = new Map(), h = chipH(s) * 1.1;
    const l = q.tab === 2 ? R.zeroLets[0] : R.negLets[0], a = countIn(q, l, 0), b = countIn(q, l, 1), c = b - a;
    const L = q.tab === 2 ? [{ id:"twl", s:ONE }] : [{ id:"twl", f:[ONE, [{ t:l, it:1, k:l }].concat(c !== 1 ? [{ t:String(c), sup:1, k:l }] : [])] }];
    const Rt = [{ id:"twr", s:[{ t:l, it:1, k:l }, { t:`${a} − ${b}`, sup:1 }, { t:" = ", op:1 }, { t:l, it:1, k:l }, { t:supT(a - b), sup:1, k:l }] }];
    const wl = emW(L) * h, wr = emW(Rt) * h, gap = s * 1.9;
    const k = Math.min(1, G.W * .9 / (wl + wr + gap + s * 2.4));
    const hk = h * k, tot = (wl + wr) * k + gap * k, xl = cx - tot / 2 + wl * k / 2, xr = cx + tot / 2 - wr * k / 2, y = cy + s * .25;
    rowParts(m, L, xl, y, hk, { dl:.35 });
    rowParts(m, Rt, xr, y, hk, { dl:.55 });
    const bh = q.tab === 2 ? hk * 2.1 : hk * 3.3;
    put(m, { id:"twbl", k:"box", x:xl, y, w:wl * k + s * .9, hh:bh, z:1, soft:1, dl:.25, from:{ x:xl, y, o:0, sc:.9 } });
    put(m, { id:"twbr", k:"box", x:xr, y, w:wr * k + s * .9, hh:bh, z:1, soft:1, dl:.45, from:{ x:xr, y, o:0, sc:.9 } });
    put(m, txtS("tweq", "=", (xl + wl * k / 2 + xr - wr * k / 2) / 2, y, hk * 1.1, { col:GREEN, dl:.7 }));
    const lh = Math.min(Math.max(11, s * .26), (xr - xl - 12) / (20 * .54)), ly = y - bh / 2 - lh * 1.2;
    put(m, { id:"twLl", k:"lbl", t:"what the pairs leave", x:xl, y:ly, h:lh, col:SOFT, z:5, dl:.3 });
    put(m, { id:"twLr", k:"lbl", t:"what the law says", x:xr, y:ly, h:lh, col:SOFT, z:5, dl:.5 });
    put(m, { id:"twT", k:"lbl", t:"Two ways, one answer", x:cx, y:Math.max(lh * 1.5, ly - lh * 2), h:lh * 1.25, col:GREEN, z:5, dl:.75 });
    /* the leftovers shrink into the left-hand answer */
    const tgt = m.get("twl") || m.get("twl:d");
    left.forEach((o, id) => { if(o.k === "tile") put(m, Object.assign({}, o, { x:tgt.x, y:tgt.y, o:0, sc:.4, de:.5, from:undefined, dl:0, arcY:0 })); });
    return m;
  }

  /* the law: every question this session that showed it, then the law for any base and any whole numbers */
  function txtSegs(str){
    const out = [];
    for(const ch of String(str)){
      let sg;
      const d = SUPD.indexOf(ch);
      if(d >= 0) sg = { t:String(d), sup:1 }; else if(ch === "⁻") sg = { t:"−", sup:1 };
      else if(/[a-z]/.test(ch)) sg = { t:ch, it:1 }; else sg = { t:ch, tx:1 };
      const last = out[out.length - 1];
      if(last && !!last.sup === !!sg.sup && !!last.it === !!sg.it && !sg.it) last.t += sg.t; else out.push(sg);
    }
    return out;
  }
  const A_ = { t:"a", it:1 }, B_ = { t:"b", it:1 };
  const SUP = t => ({ t, sup:1, it:1 });
  const LAWPARTS = {
    prod:[{ id:"lr", s:[A_, SUP("m"), { t:" × ", op:1 }, A_, SUP("n"), { t:" = ", op:1 }, A_, SUP("m + n")] }],
    quot:[{ id:"lr", s:[A_, SUP("m"), { t:" ÷ ", op:1 }, A_, SUP("n"), { t:" = ", op:1 }, A_, SUP("m − n")] }],
    zero:[{ id:"lr", s:[A_, { t:"0", sup:1 }, { t:" = 1", op:1 }] }],
    pow:[{ id:"lr", s:[{ t:"(", br:1 }, A_, SUP("m"), { t:")", br:1 }, SUP("n"), { t:" = ", op:1 }, A_, SUP("mn")] }],
    prodpow:[{ id:"lr", s:[{ t:"(", br:1 }, A_, B_, { t:")", br:1 }, SUP("n"), { t:" = ", op:1 }, A_, SUP("n"), B_, SUP("n")] }],
    quotpow:[brP("lb1", "("), { id:"lf1", f:[[A_], [B_]] }, brP("lb2", ")"), { id:"ln", s:[{ t:"n", it:1 }], k:.62, dyk:-1.02 }, { id:"leq", s:[{ t:" = ", op:1 }] }, { id:"lf2", f:[[A_, SUP("n")], [B_, SUP("n")]] }],
    neg:[{ id:"lr", s:[A_, SUP("−n"), { t:" = ", op:1 }] }, { id:"lf", f:[[{ t:"1" }], [A_, SUP("n")]] }],
    negfrac:[brP("lb1", "("), { id:"lf1", f:[[A_], [B_]] }, brP("lb2", ")"), { id:"ln", s:[{ t:"−n", it:1 }], k:.62, dyk:-1.02 }, { id:"leq", s:[{ t:" = ", op:1 }] },
      brP("lb3", "("), { id:"lf2", f:[[B_], [A_]] }, brP("lb4", ")"), { id:"ln2", s:[{ t:"n", it:1 }], k:.62, dyk:-1.02 }]
  };
  function exText(){ const R = S.R; return `${qText(S.q)} = ${aStr(R.story === "toneg" ? R.ansN : R.ans)}`; }
  function lawScene(){
    const law = S.R.law, m = new Map(), cx = G.W / 2;
    const s = clamp(Math.min(G.W / 15, G.H / 8.6), 18, 96 * G.fz);
    const cur = exText();
    const exs = [cur].concat((S.ex[law] || []).filter(t => t !== cur)).slice(0, 3);
    const lh = Math.max(11, s * .28), hx = Math.min(s * .52, G.W * .8 / Math.max(6, ...exs.map(t => segW(txtSegs(t)))));
    put(m, { id:"lwT", k:"lbl", t:exs.length > 1 ? "Every question so far:" : "This question:", x:cx, y:G.H * .1, h:lh, col:SOFT, z:5, dl:.1 });
    exs.forEach((t, i) => put(m, chipS("lwx" + i, txtSegs(t), cx, G.H * .1 + lh * 1.3 + (i + .55) * hx * 1.55, hx, { col:i ? "#475569" : INK, dl:.15 + i * .1, de:Math.min(1, .55 + i * .1) })));
    const parts = LAWPARTS[law], hr = Math.min(s * .95, G.W * .8 / Math.max(1, emW(parts)));
    const fr = parts.some(p => p.f), ry = G.H * (exs.length > 2 ? .72 : .66);
    const rr = rowParts(m, parts, cx, ry, hr, { dl:.45 });
    put(m, { id:"lwBox", k:"box", x:cx, y:ry, w:rr.w + s * 1.2, hh:fr ? hr * 3.2 : hr * 1.9, z:1, dl:.45, from:{ x:cx, y:ry, o:0, sc:.9 } });
    const lwT = "The law, " + LAWS[law].who;
    put(m, { id:"lwL", k:"lbl", sent:1, t:lwT, h:Math.min(lh, G.W * .94 / (lwT.length * .54)), x:cx, y:ry - (fr ? hr * 1.6 : hr * .95) - lh * 1.1, col:GREEN, z:5, dl:.5 });
    return m;
  }

  /* ---------------- one frame: blend the keyframes either side of now ---------------- */
  const NUMK = ["x", "y", "s", "h", "w", "hh", "o", "sc", "hl", "r", "x0", "x1", "d"];
  const DEF = { o:1, sc:1, hl:0 };
  function blend(A, B, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(b.arcX) o.x += b.arcX * Math.sin(Math.PI * lt);
        if(b.arcY) o.y += b.arcY * Math.sin(Math.PI * lt);
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        ["x", "y", "sc"].forEach(k => { if(f[k] != null) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? 0 : f.o, b.o == null ? 1 : b.o, lt);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, .6));
        const o = Object.assign({}, a); o.o = (a.o == null ? 1 : a.o) * (1 - lt); out.push(o);
      }
    });
    return out;
  }
  const EMPTY = new Map();
  function frameSprites(){
    const k = S.step, tl = TL[k] || [];
    const pl = k > 0 && TL[k - 1] ? TL[k - 1] : null;
    let a = { p:0, sc:pl ? pl[pl.length - 1].sc : EMPTY };
    for(const kf of tl){
      if(S.pr <= kf.p + 1e-9){ const t = kf.p > a.p ? (S.pr - a.p) / (kf.p - a.p) : 1; return blend(a.sc, kf.sc, t); }
      a = kf;
    }
    return blend(a.sc, a.sc, 1);
  }

  /* ---------------- drawing ---------------- */
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(","), JSON.stringify(S.ex[S.R.law] || [])].join("|");
    if(key !== tlKey || !G){ tlKey = key; G = { W, H, fz }; buildTL(); }
  }
  function mtext(p, segs, x, y, h, fill, op, anchor){
    const t = E("text", { x, y, "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op, class:"mt" }, p);
    let up = false, prevIt = false;
    segs.forEach(sg => {
      const at = {};
      if(sg.it) at["font-style"] = "italic";
      if(sg.sup){ at["font-size"] = (h * .6).toFixed(1); at.dx = (h * (prevIt ? .13 : .07)).toFixed(1); if(!up){ at.dy = (-h * .4).toFixed(1); up = true; } }
      else if(up){ at.dy = (h * .4).toFixed(1); up = false; }
      if(sg.br) at["font-weight"] = "400";
      const sp = E("tspan", at, t); sp.textContent = sg.t.replace(/ /g, " "); prevIt = !!sg.it;
    });
    return t;
  }
  function valOf(key){ const V = S.probe.on && S.probe.V; if(!V) return null; return isLet(key) ? V[key] : Number(key); }
  const vtxt = v => v < 0 ? "−" + Math.abs(v) : String(v);
  function drawTile(g, o){
    const s = o.s * (o.sc == null ? 1 : o.sc), pal = palOf(o.key), op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005 || s < 1) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    E("rect", { x:o.x - s / 2, y:o.y - s / 2, width:s, height:s, rx:s * .22, fill:pal.f, stroke:pal.s, "stroke-width":Math.max(1.4, s * .045).toFixed(2) }, gg);
    const lab = o.key, fz = s * (lab.length > 2 ? .4 : lab.length > 1 ? .48 : .58);
    mtext(gg, [{ t:lab, it:isLet(o.key) ? 1 : 0 }], o.x, o.y + s * .02, fz, pal.t);
    const v = isLet(o.key) ? valOf(o.key) : null;
    if(v != null){
      const t = vtxt(v), bw = Math.max(s * .42, (t.length * .58 + .5) * s * .27), bh = s * .34, bx = o.x + s / 2 - bw * .35, by = o.y - s / 2 - bh * .25;
      E("rect", { x:bx - bw / 2, y:by - bh / 2, width:bw, height:bh, rx:bh / 2, fill:v === 0 ? RED : "#0f766e" }, gg);
      E("text", { x:bx, y:by, "font-size":(bh * .78).toFixed(1), fill:"#fff", "text-anchor":"middle", "dominant-baseline":"central", class:"ui" }, gg).textContent = t;
    }
  }
  function drawOne(g, o){
    const r = o.r * (o.sc == null ? 1 : o.sc), op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const v = isLet(o.key) ? valOf(o.key) : null, zero = v === 0;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    E("circle", { cx:o.x, cy:o.y, r, fill:"#fff", stroke:zero ? RED : ONEC, "stroke-width":Math.max(2, r * .16).toFixed(2) }, gg);
    mtext(gg, [{ t:zero ? "?" : "1" }], o.x, o.y + r * .04, r * 1.25, zero ? RED : ONEC);
    if(v != null){
      const t = `${vtxt(v)} ÷ ${vtxt(v)}`;
      E("text", { x:o.x, y:o.y + r * 1.75, "font-size":Math.max(10, r * .62).toFixed(1), fill:zero ? RED : "#475569", "text-anchor":"middle", "dominant-baseline":"central", class:"ui" }, gg).textContent = zero ? "0 ÷ 0: no value" : t;
    }
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const sc = o.sc == null ? 1 : o.sc, opS = op.toFixed(3);
    switch(o.k){
      case "tile": drawTile(g, o); break;
      case "one": drawOne(g, o); break;
      case "chip": {
        if(o.ring){ const w = o.w * sc + o.h * .5, hh = o.h * sc * 1.45; E("rect", { x:o.x - w / 2, y:o.y - hh / 2, width:w, height:hh, rx:hh * .3, fill:"#fff", stroke:o.ring, "stroke-width":2, "stroke-dasharray":"6 4", opacity:opS }, g); }
        mtext(g, o.segs, o.x, o.y, o.h * sc, o.col || INK, opS); break;
      }
      case "bar": if(o.w > 1) E("line", { x1:o.x - o.w / 2, x2:o.x + o.w / 2, y1:o.y, y2:o.y, stroke:o.col || INK, "stroke-width":(o.th || Math.max(2.2, (G.s || 40) * .055)).toFixed(2), "stroke-linecap":"round", opacity:opS }, g); break;
      case "cap": E("rect", { x:o.x - o.w / 2, y:o.y - o.hh / 2, width:o.w, height:o.hh, rx:o.w / 2, fill:"rgba(34,197,94,.1)", stroke:ONEC, "stroke-width":1.8, "stroke-dasharray":"6 5", opacity:opS }, g); break;
      case "tray": E("rect", { x:o.x - o.w / 2 * sc, y:o.y - o.hh / 2 * sc, width:o.w * sc, height:o.hh * sc, rx:Math.min(o.hh, o.w) * .28, fill:"rgba(148,163,184,.08)", stroke:SOFT, "stroke-width":1.8, "stroke-dasharray":"7 6", opacity:opS }, g); break;
      case "lbl": {
        if(o.math){ mtext(g, txtSegs(o.t), o.x, o.y, o.h * 1.08, o.col || SOFT, opS); break; }
        if(o.sent){
          /* a sentence in the board's own words, a single letter set as maths */
          const t = E("text", { x:o.x, y:o.y, "font-size":o.h.toFixed(1), fill:o.col || SOFT, "text-anchor":"middle", "dominant-baseline":"central", class:"ui", opacity:opS }, g);
          o.t.split(/(\b[a-z]\b)/).forEach(w => { if(!w) return; const sp = E("tspan", /^[a-z]$/.test(w) ? { class:"mt", "font-style":"italic", "font-size":(o.h * 1.15).toFixed(1) } : {}, t); sp.textContent = w; });
          break;
        }
        E("text", { x:o.x, y:o.y, "font-size":o.h.toFixed(1), fill:o.col || SOFT, "text-anchor":"middle", "dominant-baseline":"central", class:"ui lbl", opacity:opS }, g).textContent = o.t; break;
      }
      case "box": { const w = o.w * sc, hh = o.hh * sc; E("rect", { x:o.x - w / 2, y:o.y - hh / 2, width:w, height:hh, rx:Math.min(26, hh * .22), fill:o.soft ? "rgba(148,163,184,.07)" : "rgba(34,197,94,.1)", stroke:o.soft ? "#cbd5e1" : GREEN, "stroke-width":o.soft ? 1.8 : 2.4, opacity:opS }, g); break; }
      case "brace": {
        const x0 = o.x0, x1 = o.x1, y = o.y, d = Math.min(o.d, (x1 - x0) / 4), xm = (x0 + x1) / 2;
        const p = `M${x0},${y} q0,${d} ${d},${d} L${xm - d},${y + d} q${d},0 ${d},${d} q0,${-d} ${d},${-d} L${x1 - d},${y + d} q${d},0 ${d},${-d}`;
        E("path", { d:p, fill:"none", stroke:o.col || SOFT, "stroke-width":Math.max(2, o.d * .16).toFixed(2), "stroke-linecap":"round", "stroke-linejoin":"round", opacity:opS }, g);
        mtext(g, o.lab, xm, y + 2 * d + o.lh * .78, o.lh, o.col || SOFT, opS);
        break;
      }
      case "blk": {
        const pal = palOf(o.key);
        E("rect", { x:o.x - o.w / 2, y:o.y - o.hh / 2, width:o.w, height:o.hh, rx:Math.min(18, o.w * .2), fill:pal.f, "fill-opacity":.28, stroke:pal.s, "stroke-width":2.2, opacity:opS }, g);
        break;
      }
      case "slot": {
        const s = o.s * sc, gg = E("g", { opacity:opS }, g);
        E("rect", { x:o.x - s / 2, y:o.y - s / 2, width:s, height:s, rx:s * .22, fill:"#fff", stroke:palOf(o.key).s, "stroke-width":2, "stroke-dasharray":"6 5" }, gg);
        mtext(gg, [{ t:"1" }], o.x, o.y + s * .02, s * .55, ONEC);
        break;
      }
    }
  }
  function renderBoard(){
    const svg = $("board");
    if(!S.q){ svg.textContent = ""; return; }
    geom();
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    if(S.step === 0) return;
    const sp = frameSprites().sort((a, b) => (a.z || 0) - (b.z || 0));
    const root = E("g", {}, svg);
    sp.forEach(o => drawSprite(root, o));
  }

/* =====================================================================
   ALGEBRA FOR THE QUIZ: an answer is { top, bot, sign } of terms; two
   answers are equal when they give the same number at three sets of values
   ===================================================================== */
const ansA = R => R.story === "toneg" ? R.ansN : R.ans;
const Aof = (top, bot, sign) => ({ top, bot:bot || Tm(1), sign:sign || 1 });
const cloneT = t => Tm(t.co, t.nb, t.b);
const VALS = (() => {
  const P = [[2, 3, 5, 7, 11, 13], [3, 7, 2, 11, 5, 17], [5, 2, 11, 3, 13, 7]];
  return P.map(p => { const V = {}; "abcdefghijklmnopqrstuvwxyz".split("").forEach((l, i) => { V[l] = p[i % p.length] + Math.floor(i / p.length) * 19; }); return V; });
})();
function aEq(A, B){
  for(const V of VALS){ const a = aVal(A, V), b = aVal(B, V); if(!a || !b || !rEq(a, b)) return false; }
  return true;
}
/* the net index of each pronumeral (top minus bottom), and the number part */
function netIdx(A){ const o = {}; [[A.top, 1], [A.bot, -1]].forEach(([t, s]) => tL(t).forEach(l => { o[l] = (o[l] || 0) + s * t.b[l]; })); return o; }
function numVal(A){ const V = {}; "abcdefghijklmnopqrstuvwxyz".split("").forEach(l => { V[l] = 1; }); const r = aVal(A, V); return r; }
const sameLetters = (A, B) => { const a = netIdx(A), b = netIdx(B), ks = new Set(Object.keys(a).concat(Object.keys(b))); return [...ks].every(k => (a[k] || 0) === (b[k] || 0)); };
const sameNumber = (A, B) => { const a = numVal(A), b = numVal(B); return !!a && !!b && rEq(a, b); };

/* ---------------- reading what is typed: 3a^2b, 2^7, x^-2, 2^3 × 3^2 ---------------- */
const PARSE_MSG = { chars:"Use numbers, letters, ^ for an index, and × if you need it.", x2:"Type an index with ^, like x^2 (or x²), not x2.",
  pow:"Put a whole number after ^ for the index.", empty:"Type your answer first.", order:"Put the number in front: 3x, not x3.",
  plus:"This answer is one term: there is no + or −.", base:"A number written as a power needs a base of 2 or more, like 2^7." };
function readTerm(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  s = s.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + (m[0] === "⁻" ? "-" : "") + [...m.replace("⁻", "")].map(ch => SUPD.indexOf(ch)).join(""));
  s = s.replace(/\^\((-?\d+)\)/g, "^$1");
  if(!s) return { err:"empty" };
  let sign = 1;
  if(s[0] === "-"){ sign = -1; s = s.slice(1); }
  if(/^\(.*\)$/.test(s)) s = s.slice(1, -1);
  if(/[+]/.test(s) || /[^\^]-/.test(s)) return { err:"plus" };
  if(/[^0-9a-z^×*·\-.]/.test(s)) return { err:"chars" };
  const t = Tm(1); let i = 0, rep = false, nums = 0, zero = false, neg = false, any = false, letterSeen = false, one = false;
  while(i < s.length){
    if("×*·.".includes(s[i])){ i++; continue; }
    if(/[0-9]/.test(s[i])){
      if(letterSeen) return { err:"order" };
      const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++;
      const n = Number(s.slice(st, i));
      if(s[i] === "^"){
        i++; const s2 = i; if(s[i] === "-") i++; while(i < s.length && /[0-9]/.test(s[i])) i++;
        if(i === s2 || s.slice(s2, i) === "-") return { err:"pow" };
        const e = Number(s.slice(s2, i));
        if(n < 2) return { err:"base" };
        const k = String(n);
        if(t.nb[k] != null) rep = true;
        t.nb[k] = (t.nb[k] || 0) + e; if(e < 0) neg = true; if(e === 0) zero = true; if(e === 1) one = true;
      } else { t.co *= n; nums++; }
      any = true; continue;
    }
    if(/[a-z]/.test(s[i])){
      const l = s[i++]; let e = 1;
      if(s[i] === "^"){ i++; const s2 = i; if(s[i] === "-") i++; while(i < s.length && /[0-9]/.test(s[i])) i++;
        if(i === s2 || s.slice(s2, i) === "-") return { err:"pow" }; e = Number(s.slice(s2, i)); }
      else if(/[0-9]/.test(s[i] || "")) return { err:"x2" };
      if(t.b[l] != null) rep = true;
      t.b[l] = (t.b[l] || 0) + e; if(e < 0) neg = true; if(e === 0) zero = true;
      letterSeen = true; any = true; continue;
    }
    if(s[i] === "^") return { err:"pow" };
    return { err:"chars" };
  }
  if(!any) return { err:"empty" };
  return { t, sign, rep, mulnum:nums > 1, zero, neg, one };
}
const empty = s => String(s == null ? "" : s).trim() === "";
/* a typed answer: a top box over a bottom box (an empty bottom is 1); a / in the top box splits it */
function readAns(rawT, rawB){
  let T = rawT == null ? "" : String(rawT), B = rawB == null ? "" : String(rawB);
  if(T.includes("/") && empty(B)){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"top" };
  const a = readTerm(T); if(a.err) return { err:a.err };
  let b = { t:Tm(1), sign:1 };
  if(!empty(B)){ b = readTerm(B); if(b.err) return { err:b.err }; }
  if(b.t.co === 0) return { err:"zero" };
  return { A:Aof(a.t, b.t, a.sign * b.sign), flags:{ rep:a.rep || b.rep, mulnum:a.mulnum || b.mulnum, zero:a.zero || b.zero, neg:a.neg || b.neg, frac:!empty(B) && !isOneT(b.t), botNum:!empty(B) && !tL(b.t).length && !tN(b.t).length } };
}
/* is it in simplest index form? (nothing top and bottom both, numbers in lowest terms) */
function shareFactor(A){
  const lt = tL(A.top), lb = tL(A.bot);
  if(lt.some(l => lb.includes(l)) || tN(A.top).some(k => tN(A.bot).includes(k))) return true;
  return gcd(A.top.co, A.bot.co) > 1;
}
const isPrime = n => n > 1 && primes(n).length === 1;

/* =====================================================================
   THE WORKED SOLUTION (for the feedback), and the index arithmetic
   ===================================================================== */
const leftRowH = keys => keys.length ? keys.map(fH).join(`<span class="tms">×</span>`) : "1";
function factorsH(q, R){
  if(R.story === "row") return R.flat.length <= 14 ? leftRowH(R.flat.map(t => t.key)) : "";
  if(R.story === "frac") return R.top.length + R.bot.length <= 16 ? hf(leftRowH(R.top.map(t => t.key)), leftRowH(R.bot.map(t => t.key))) : "";
  if(R.story === "array"){ const rows2 = R.rowsT.flat().map(t => t.key), rb = R.rowsB.flat().map(t => t.key); return rows2.length + rb.length <= 16 ? (rb.length ? hf(leftRowH(rows2), leftRowH(rb)) : leftRowH(rows2)) : ""; }
  if(R.story === "use0"){ const t = q.items[0].t; return primes(t.co).map(String).map(fH).concat(R.zeros.map(() => "1"), tL(t).filter(l => t.b[l] > 0).flatMap(l => Array(t.b[l]).fill(LV(l)))).join(`<span class="tms">×</span>`); }
  return "";
}
function solH(q, R){
  const A = ansA(R), out = [`<span class="nw">${qH(q)}</span>`];
  const f = factorsH(q, R); if(f) out.push(`<span class="nw">${f}</span>`);
  out.push(`<span class="nw">${aH(A)}</span>`);
  const ar = arith(q, R).map(a => `${isLet(a.key) ? LV(a.key) + ": " : ""}${a.str}`);
  return `<span class="sol">${out.join(`<span class="eqS">=</span>`)}</span>${ar.length ? ` <span class="arL">(${ar.join("; ")})</span>` : ""}`;
}

/* =====================================================================
   THE USUAL MISTAKES — each a different value, with its own message
   ===================================================================== */
function withIdx(A, key, v){
  const top = cloneT(A.top), bot = cloneT(A.bot);
  [top, bot].forEach(t => { delete t.b[key]; delete t.nb[key]; });
  if(v){ const side = v > 0 ? top : bot; if(isLet(key)) side.b[key] = Math.abs(v); else side.nb[key] = Math.abs(v); }
  return Aof(top, bot, A.sign);
}
function slipsOf(q, R){
  const A = ansA(R), out = [];
  const add = (B, msg, kind) => { if(B && !aEq(B, A) && !out.some(o => aEq(o.A, B)) && aVal(B, VALS[0])) out.push({ A:B, msg, kind }); };
  const its = q.items || [], k = q.kind;
  const cnt = R.cnt;
  if(q.kind === "primes"){
    const ps = Object.keys(cnt).sort(byKey);
    add(Aof(Tm(1, Object.fromEntries(ps.map(p => [p, 1])))), `Each prime is used as many times as it divides in: count how many of each, and write that as the index.`, "count");
    return out;
  }
  const terms = its.filter(it => it.t && !isBr(it)).map(it => it.t);
  if(q.tab === 1){
    const nbOnly = its.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && new Set(its.map(it => tN(it.t)[0])).size === 1;
    if(nbOnly){ const p = tN(its[0].t)[0], tot = its.reduce((s, it) => s + it.t.nb[p], 0);
      add(Aof(Tm(1, { [String(Math.pow(+p, its.length))]:tot })), `The base doesn't change: it's still a row of ${p}s, so the answer is still a power of ${p}.`, "mulbase");
      add(Aof(Tm(1, { [p]:its.reduce((s, it) => s * it.t.nb[p], 1) })), `Joining the rows adds the counts: the indices are added, not multiplied.`, "mulidx"); }
    const ls = [...new Set(terms.flatMap(tL))];
    ls.forEach(l => { const ws = terms.filter(t => t.b[l]); if(ws.length > 1) add(withIdx(A, l, ws.reduce((s, t) => s * t.b[l], 1)), `Joining the rows adds the counts: the indices are added, not multiplied.`, "mulidx"); });
    const cos = terms.filter(t => t.co > 1);
    if(cos.length > 1){ const top = cloneT(A.top); top.co = cos.reduce((s, t) => s + t.co, 0); add(Aof(top, A.bot), `The numbers in front are multiplied, not added: ${cos.map(t => t.co).join(" × ")} = ${cos.reduce((s, t) => s * t.co, 1)}.`, "addco"); }
    if(cos.length){ const top = cloneT(A.top); top.co = 1; add(Aof(top, A.bot), `The numbers in front are factors too: multiply them.`, "noco"); }
    return out;
  }
  if(q.tab === 2){
    if(k === "use0"){
      const t = its[0].t;
      add(Aof(Tm(0)), `${LV(R.zeros[0])}<span class="sp">0</span> is 1, not 0: the rest of the term stays.`, "zero0");
      add(Aof(Tm(1)), `Only ${LV(R.zeros[0])}<span class="sp">0</span> is 1: the ${listAnd([t.co > 1 ? String(t.co) : ""].concat(tL(t).filter(l => t.b[l]).map(l => LV(l) + supH(t.b[l]))).filter(Boolean))} ${tL(t).filter(l => t.b[l]).length + (t.co > 1) > 1 ? "stay" : "stays"}.`, "all1");
      const b = cloneT(A.top); R.zeros.forEach(l => { b.b[l] = 1; }); add(Aof(b), `${LV(R.zeros[0])}<span class="sp">0</span> isn't ${LV(R.zeros[0])}: it's no factors of ${LV(R.zeros[0])} at all, which is 1.`, "zeroAsOne");
      return out;
    }
    const n = its[0].t, d = its[1].t;
    if(R.zeroLets && R.zeroLets.length && isOneT(Tm(1, A.top.nb, A.top.b)) && isOneT(A.bot)) add(Aof(Tm(0)), `The ${listAnd(R.zeroLets.map(LV))} all pair off, and each pair is 1, so they leave 1, not 0.`, "zero0");
    tL(n).concat(tN(n)).forEach(key => {
      const a = idxOf(n, key), b = idxOf(d, key); if(!a || !b) return;
      if(b >= 2 && a % b === 0 && a / b !== a - b) add(withIdx(A, key, a / b), `The indices aren't divided: ${word(b)} pairs come out, and ${a} − ${b} = ${a - b} ${a - b === 1 ? "is" : "are"} left.`, "dividx");
      add(withIdx(A, key, a + b), `Dividing takes away: each ${fH(key)} underneath pairs with one on top, and a pair is 1. The indices are subtracted, not added.`, "addidx");
    });
    if(n.co > d.co && d.co > 1 && n.co % d.co === 0){ const top = cloneT(A.top); top.co = n.co - d.co; add(Aof(top, A.bot), `The numbers in front are divided, not subtracted: ${n.co} ÷ ${d.co} = ${n.co / d.co}.`, "subco"); }
    const nbOnly = its.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && tN(n)[0] === tN(d)[0];
    if(nbOnly){ const p = tN(n)[0]; add(Aof(Tm(1, { "1":n.nb[p] - d.nb[p] })), `The base isn't divided: the pairs leave ${p}s, so it's still a power of ${p}.`, "divbase"); }
    if(!isOneT(A.bot) && tL(A.bot).length){ add(Aof(Tm(A.top.co, A.top.nb, Object.assign({}, A.top.b, A.bot.b)), Tm(A.bot.co)), `The leftovers stay where there were more of them: underneath.`, "side"); }
    return out;
  }
  if(q.tab === 3 && R.story === "zeropow"){
    const t = its[0].t;
    add(Aof(Tm(t.co)), `The power 0 belongs to the whole bracket: zero copies of all of it is 1.`, "co0");
    add(Aof(Tm(0)), `Zero copies isn't 0: nothing multiplied is 1.`, "zero0");
    return out;
  }
  if(R.story === "array"){
    const g = R.g, f = g.f, nn = R.n;
    const parts = f ? [[f.n, 0], [f.d, 1]] : [[g.t, 0]];
    /* indices added, not multiplied */
    const addI = parts.map(([t, sd]) => { const c = Tm(Math.pow(t.co, nn)); tN(t).forEach(p => { c.nb[p] = t.nb[p] + nn; }); tL(t).forEach(l => { c.b[l] = t.b[l] + nn; }); return c; });
    if(parts.some(([t]) => tL(t).some(l => t.b[l] * nn !== t.b[l] + nn) || tN(t).some(p => t.nb[p] * nn !== t.nb[p] + nn)))
      add(Aof(addI[0], addI[1]), `${cap(word(nn))} copies of the row make an array: the indices are multiplied, not added.`, "addidx");
    /* the index raised to the power: (x³)² = x⁹ */
    const expI = parts.map(([t]) => { const c = Tm(Math.pow(t.co, nn)); tN(t).forEach(p => { c.nb[p] = Math.pow(t.nb[p], nn); }); tL(t).forEach(l => { c.b[l] = Math.pow(t.b[l], nn); }); return c; });
    if(parts.some(([t]) => tL(t).some(l => t.b[l] > 1 && Math.pow(t.b[l], nn) !== t.b[l] * nn)))
      add(Aof(expI[0], expI[1]), `${nn} copies of a row of ${word(parts[0][0].b[tL(parts[0][0])[0]] || 2)} make ${nn} × ${parts[0][0].b[tL(parts[0][0])[0]] || 2}: multiply the indices, don't raise one to the other.`, "expidx");
    /* the number in front not powered, or multiplied by the power */
    parts.forEach(([t, sd]) => {
      if(t.co > 1){
        const c1 = sd ? cloneT(A.bot) : cloneT(A.top); c1.co = t.co;
        add(sd ? Aof(A.top, c1) : Aof(c1, A.bot), `The ${t.co} is in the bracket, so it is copied too: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}.`, "coef");
        const c2 = sd ? cloneT(A.bot) : cloneT(A.top); c2.co = t.co * nn;
        add(sd ? Aof(A.top, c2) : Aof(c2, A.bot), `The power counts copies: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}, not ${t.co} × ${nn}.`, "coefmul");
      }
    });
    if(f && !isOneT(f.d)) add(Aof(A.top, cloneT(f.d)), `Each copy is the whole fraction, so the bottom is copied too.`, "toponly");
    if(R.turned){ add(Aof(A.bot, A.top), `A negative power turns the fraction over first: the top goes underneath.`, "noturn"); add(Aof(A.top, A.bot, -1), `A negative index doesn't make it negative: it turns the fraction over.`, "minus"); }
    return out;
  }
  /* the fraction story: tabs 2 (own), 3 (all together) and 4 */
  if(q.tab === 4){
    if(k === "rewrite" || k === "toneg"){
      const top = Tm(1), bot = Tm(1);
      Object.keys(cnt).forEach(x => { const v = cnt[x]; if(!v) return; if(isLet(x)) top.b[x] = Math.abs(v); else if(v > 0) top.co *= Math.pow(+x, v); else bot.co *= Math.pow(+x, -v); });
      add(Aof(top, bot, -1), `A negative index doesn't make the answer negative: it moves the factors across the line.`, "minus");
      add(Aof(top, bot), `The negative index can't just be left off: ${k === "toneg" ? "a factor underneath has a negative index when it moves up" : "it means those factors are underneath"}.`, "side");
      if(k === "rewrite" && A.top.co > 1){ const b2 = cloneT(A.bot); b2.co *= A.top.co; const t2 = cloneT(A.top); t2.co = 1; add(Aof(t2, b2), `Only the pronumeral has the negative index: the ${A.top.co} stays on top.`, "coMoved"); }
    }
    if(k === "prod" || k === "quot" || k === "show" || k === "own"){
      const l = lettersOf(q)[0];
      if(l){
        const es = its.map(it => ({ e:idxOf(it.t, l), op:it.op }));
        if(k === "prod" && es.length === 2) add(withIdx(A, l, es[0].e * es[1].e), `Multiplying adds the indices: ${minus(es[0].e)} + ${es[1].e < 0 ? "(" + minus(es[1].e) + ")" : es[1].e} = ${es[0].e + es[1].e}.`, "mulidx");
        if(es.length === 2 && es[1].op === "÷" && es[1].e < 0) add(withIdx(A, l, es[0].e + es[1].e), `Taking away a negative adds: ${minus(es[0].e)} − (${minus(es[1].e)}) = ${es[0].e - es[1].e}.`, "minusminus");
        if(es.length === 2 && es[1].op === "÷" && es[1].e > 0 && es[0].e < es[1].e) add(withIdx(A, l, es[1].e - es[0].e), `The leftovers are underneath, where there were more of them.`, "side");
        const v = cnt[l]; if(v < 0) add(withIdx(Aof(A.top, A.bot, -1), l, -v), `A negative index doesn't make the answer negative: it moves the factors underneath.`, "minus");
      }
    }
    return out;
  }
  /* tab 3 all together: the slip is the same question with the bracket written out wrongly */
  if(its[0] && isBr(its[0]) && its[0].t){
    const t = its[0].t, nn = its[0].p, rest = its.slice(1);
    const redo = t2 => derive({ tab:3, kind:"own", items:[IT(t2)].concat(rest) }).ans;
    const tAdd = Tm(Math.pow(t.co, nn), null, Object.fromEntries(tL(t).map(l => [l, t.b[l] + nn])));
    if(tL(t).some(l => t.b[l] * nn !== t.b[l] + nn)) add(redo(tAdd), `${cap(word(nn))} copies of the bracket multiply its index: ${tL(t).map(l => `${t.b[l]} × ${nn} = ${t.b[l] * nn}`).join(", ")}, not ${tL(t).map(l => `${t.b[l]} + ${nn}`).join(", ")}.`, "addidx");
    if(t.co > 1){ const tCo = Tm(t.co, null, Object.fromEntries(tL(t).map(l => [l, t.b[l] * nn])));
      add(redo(tCo), `The ${t.co} in the bracket is copied too: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}.`, "coef"); }
  }
  return out;
}

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const SETS = { sweet:{ maxE:4, letters:"xy" }, mild:{ maxE:5, letters:"mix" }, medium:{ maxE:6, letters:"mix" }, spicy:{ maxE:7, letters:"mix" } };
const setOf = lv => ({ maxE:SETS[lv].maxE, s4:false, oneL:() => SETS[lv].letters === "xy" ? "x" : pick(ONEL), twoL:() => SETS[lv].letters === "xy" ? ["x", "y"] : pick(TWOL) });
/* a question from one of the tool's generators: new, fits the board, and passes the test */
function findQ(gen, ok, own){
  for(let t = 0; t < 900; t++){
    const q = gen(); if(!q) continue;
    const c = okQ(q, own); if(!c.ok) continue;
    const key = qText(q); if(USED.has(key)) continue;
    if(ok && !ok(q, c.R)) continue;
    USED.add(key); return q;
  }
  throw new Error("no question for " + gen);
}
const GEN = { 1:g1, 2:g2, 3:g3, 4:g4 };
const GQ = (tab, lv, kind, ok) => findQ(() => GEN[tab](setOf(lv), kind), ok);
const terms = q => (q.items || []).filter(it => it.t).map(it => it.t);
const hasCo = q => terms(q).some(t => t.co > 1) || (q.items || []).some(it => it.f && (it.f.n.co > 1 || it.f.d.co > 1));
const nLets = q => lettersOf(q).length;
const maxIdx = q => Math.max(0, ...terms(q).flatMap(t => Object.values(t.b).concat(Object.values(t.nb)).map(Math.abs)));
const three = q => (q.items || []).length === 3;
const plainA = q => { const A = ansA(derive(q)); return isOneT(A.bot); };

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => {
    f.base = base; base += f.t === "frac" ? 2 : 1;
    /* a usual mistake that lands on the answer is no mistake */
    if(f.wrongs){ const seen = new Set([f.ans]); f.wrongs = f.wrongs.filter(w => !seen.has(w.v) && seen.add(w.v)); }
    if(f.slips) f.slips = f.slips.filter(sl => !aEq(sl.A, f.ans));
  });
  if(o.slips && o.frameA) o.slips = o.slips.filter(sl => !aEq(sl.A, o.frameA));
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
/* the factor tiles for a question: how far they may go before checking (the count is the student's) */
function stopOf(q){
  const R = derive(q);
  if(R.story === "zeropow") return null;
  if(R.story === "row") return q.kind === "primes" ? "factors" : "together";
  if(R.story === "frac") return R.pairs ? "pairs" : "factors";
  return "factors";
}
function withModel(it, q, stop){
  if(!q) return Object.assign(it, { mq:null });
  const st = stop || stopOf(q);
  if(!st) return Object.assign(it, { mq:null });
  return Object.assign(it, { mq:q, stop:st });
}
const CAT_OF = q => q.kind === "primes" ? "il-primes" : q.tab === 1 ? "il-mult" : q.tab === 2 ? (q.kind === "zero" || q.kind === "use0" || derive(q).zeroLets && derive(q).zeroLets.length ? "il-zero" : "il-div") : q.tab === 3 ? (q.kind === "zero" ? "il-zero" : "il-pow") : "il-neg";
function qTxt(q){
  if(q.kind === "primes") return `Write ${q.N} as a product of prime factors, in index form.`;
  if(q.tab === 4 && q.kind === "toneg") return `Write with negative indices (no fraction).`;
  if(q.tab === 4 && q.kind === "rewrite") return `Write with positive indices.`;
  if(q.tab === 4) return `Simplify. Write the answer with positive indices.`;
  if(allNumbers(q)) return `Simplify. Write the answer as a single power.`;
  return `Simplify. Write the answer in index form.`;
}
const formOf = (q, A) => ({ idx:tN(A.top).length + tN(A.bot).length > 0, neg:q.tab === 4 && q.kind === "toneg", primes:q.kind === "primes" });
/* boxes in the answer: a number in front (when the question has one), an index on each base */
function frameOf(A, o){
  o = o || {}; const fields = [];
  const box = (ans, role) => { fields.push({ t:"num", ans, role, neg:!!o.neg, wrongs:[] }); return `@F${fields.length - 1}@`; };
  const part = (t, side) => {
    let h = ""; const ls = tL(t), ns = tN(t);
    if(o.co && t.co !== 1) h += `<span class="coBox">${box(t.co, { side, kind:"co" })}</span>`;
    else if(t.co !== 1 || (!ls.length && !ns.length)) h += String(t.co);
    ns.forEach((p, i) => { if(i && o.times) h += `<span class="tms">×</span>`; h += `<span class="nw">${p}<span class="pwBox">${box(t.nb[p], { side, kind:"nb", key:p })}</span></span>`; });
    ls.forEach(l => { h += `<span class="nw">${LV(l)}<span class="pwBox">${box(t.b[l], { side, kind:"l", key:l })}</span></span>`; });
    return h || "1";
  };
  let html;
  if(o.neg){
    const cop = A.bot.co !== 1 ? hf(String(A.top.co), String(A.bot.co), "sm") : A.top.co !== 1 ? String(A.top.co) : "";
    html = cop + tL(A.top).map(l => `<span class="nw">${LV(l)}<span class="pwBox">${box(A.top.b[l], { side:0, kind:"l", key:l })}</span></span>`).join("");
  } else html = isOneT(A.bot) ? part(A.top, 0) : hf(part(A.top, 0), part(A.bot, 1));
  return { html:`<span class="nw">${html}</span>`, fields };
}
/* what the boxes say, as an answer (to match a usual mistake) */
function impliedA(A, fields, vals){
  const top = cloneT(A.top), bot = cloneT(A.bot);
  fields.forEach(f => { const v = readInt(vals[f.base]); if(v == null || !f.role) return; const t = f.role.side ? bot : top;
    if(f.role.kind === "co") t.co = v; else if(f.role.kind === "nb") t.nb[f.role.key] = v; else t.b[f.role.key] = v; });
  return Aof(top, bot, A.sign);
}
function qAns(q, lv, cat, opts){
  opts = opts || {};
  const R = derive(q), A = ansA(R), frame = !opts.typed && (lv === "sweet" || lv === "mild");
  const it = { cat:cat || CAT_OF(q), q:opts.text || qTxt(q), qq:q, why:why(solH(q, R)) };
  const head = opts.head != null ? opts.head : `<span class="qx">${qH(q)}</span><span class="eqS">=</span>`;
  if(frame){
    const fr = frameOf(A, { co:hasCo(q) || A.top.co !== 1 && q.kind !== "primes" && !allNumbers(q), neg:q.tab === 4 && q.kind === "toneg", times:q.kind === "primes" });
    Object.assign(it, { lines:[head + fr.html + (opts.unit ? `<span class="unitW">${opts.unit}</span>` : "")], fields:fr.fields, frameA:A, slips:slipsOf(q, R) });
  } else {
    const one = q.tab === 1 || (q.tab === 4 && q.kind === "toneg");
    Object.assign(it, { lines:[head + `@F0@` + (opts.unit ? `<span class="unitW">${opts.unit}</span>` : "")], fields:[{ t:one ? "term" : "frac", ans:A, slips:slipsOf(q, R), form:formOf(q, A) }] });
  }
  return withModel(item(it), q, opts.stop);
}

/* write it as a power: x × x × x × x = x^□ */
function qWrite(lv){
  const fields = [], ls = lv === "sweet" ? [pick(["x", "a", "m"])] : pick([["a", "b"], ["x", "y"], ["m", "n"]]);
  const ns = ls.map(() => rnd(lv === "sweet" ? 3 : 2, lv === "sweet" ? 6 : 5));
  const rowH = ls.map((l, i) => Array(ns[i]).fill(LV(l)).join(`<span class="tms">×</span>`)).join(`<span class="tms">×</span>`);
  const ans = ls.map((l, i) => { fields.push({ t:"num", ans:ns[i], wrongs:[{ v:ns[i] - 1, msg:`Count every ${LV(l)}: there are ${ns[i]} of them multiplied, so the index is ${ns[i]}.` }] }); return `<span class="nw">${LV(l)}<span class="pwBox">@F${i}@</span></span>`; }).join("");
  return item({ cat:"il-write", q:`Write as ${ls.length > 1 ? "powers" : "a power"}.`, lines:[`<span class="qx">${rowH}</span><span class="eqS">=</span>${ans}`], fields,
    why:why(`The index counts the factors: ${listAnd(ls.map((l, i) => `${word(ns[i])} ${LV(l)}s make ${LV(l)}${supH(ns[i])}`))}.`) });
}
/* prime factors in index form */
function qPrimes(lv){
  const pool = PRIMEN.filter(n => lv === "sweet" ? n <= 120 && primes(n).length <= 5 && new Set(primes(n)).size === 2 : lv === "mild" ? n <= 250 : lv === "medium" ? n >= 100 : n >= 180 && new Set(primes(n)).size === 3);
  const N = (() => { for(let t = 0; t < 200; t++){ const n = pick(pool); if(!USED.has("N" + n)){ USED.add("N" + n); return n; } } return pick(pool); })();
  const q = { tab:1, kind:"primes", N, items:[] };
  return qAns(q, lv, "il-primes", { head:`<span class="qx">${N}</span><span class="eqS">=</span>` });
}
/* the missing index (no tiles: they would show it) */
function qIdx(kind, lv){
  const l = lv === "sweet" ? "x" : pick(["a", "m", "p", "x", "y", "n"]), P = e => `<span class="nw">${LV(l)}${supH(e)}</span>`, B = `<span class="nw">${LV(l)}<span class="pwBox">@F0@</span></span>`;
  const mk = (line, ans, wrongs, w) => item({ cat:"il-index", q:`What number goes in the box?`, lines:[line.split('<span class="eqS">=</span>').map(x => `<span class="qx">${x}</span>`).join('<span class="eqS">=</span>')], fields:[{ t:"num", ans, neg:ans < 0 || kind === "neg", wrongs }], why:why(w) });
  const E = lv === "sweet" ? 6 : lv === "mild" ? 8 : 10;
  if(kind === "mul"){ const a = rnd(2, E - 2), b = rnd(2, E - a), c = a + b;
    return mk(`${B}<span class="op">×</span>${P(b)}<span class="eqS">=</span>${P(c)}`, a, [{ v:c + b, msg:`The rows join, so the counts add: □ + ${b} = ${c}.` }, { v:c / b, msg:`Joining the rows adds the indices: □ + ${b} = ${c}, not □ × ${b}.` }].filter(x => Number.isInteger(x.v)), `Joining the rows adds the indices: □ + ${b} = ${c}, so □ = ${c} − ${b} = ${a}.`); }
  if(kind === "div"){ const a = rnd(5, E + 2), b = rnd(2, a - 2), c = a - b;
    if(Math.random() < .5) return mk(`${P(a)}<span class="op">÷</span>${B}<span class="eqS">=</span>${P(c)}`, b, [{ v:a + c, msg:`Dividing takes away: ${a} − □ = ${c}.` }], `${a} − □ = ${c}: ${b} factors of ${LV(l)} pair off underneath, so □ = ${b}.`);
    return mk(`${B}<span class="op">÷</span>${P(b)}<span class="eqS">=</span>${P(c)}`, a, [{ v:c - b, msg:`Dividing takes away: □ − ${b} = ${c}, so □ is bigger than ${c}.` }], `□ − ${b} = ${c}, so □ = ${c} + ${b} = ${a}.`); }
  if(kind === "pow"){ const a = rnd(2, lv === "sweet" ? 4 : 5), n = rnd(2, lv === "sweet" ? 3 : 4), c = a * n;
    if(Math.random() < .5) return mk(`(${B})${supH(n)}<span class="eqS">=</span>${P(c)}`, a, [{ v:c - n, msg:`${cap(word(n))} copies make an array: □ × ${n} = ${c}, not □ + ${n}.` }], `${cap(word(n))} copies of a row of □ make ${c}: □ × ${n} = ${c}, so □ = ${a}.`);
    return mk(`(${P(a)})<span class="pwBox">@F0@</span><span class="eqS">=</span>${P(c)}`, n, [{ v:c - a, msg:`Copies make an array: ${a} × □ = ${c}, not ${a} + □.` }], `${a} × □ = ${c}, so □ = ${n} copies.`); }
  /* negative indices */
  const r = rnd(0, 2);
  if(r === 0){ const a = rnd(2, 6); return mk(`${P(-a)}<span class="eqS">=</span>${hf("1", B)}`, a, [{ v:-a, msg:`Underneath, the index is positive: ${P(-a)} means ${word(a)} factors of ${LV(l)} below the line.` }], `${P(-a)} = ${hf("1", P(a))}: the negative index puts the factors underneath.`); }
  if(r === 1){ const a = rnd(2, 6); return mk(`${hf("1", P(a))}<span class="eqS">=</span>${B}`, -a, [{ v:a, msg:`The ${LV(l)}s are underneath, so on top the index is negative: ${minus(-a)}.` }], `${hf("1", P(a))} moves up with the index changing sign: ${P(-a)}.`); }
  const a = rnd(2, 6), c = rnd(1, 5), b = c - a;
  return mk(`${B}<span class="op">×</span>${P(a)}<span class="eqS">=</span>${P(c)}`, b, [{ v:c + a, msg:`□ + ${a} = ${c}, so □ is smaller than ${c}.` }], `□ + ${a} = ${c}, so □ = ${c} − ${a} = ${minus(b)}.`);
}
/* check it with numbers: both sides come to the same number */
function qValue(kind, lv){
  const b = pick(lv === "sweet" ? [2, 3] : [2, 3, 5]), lim = b === 2 ? 10 : b === 3 ? 6 : 4;
  const pw = (x, e) => `${x}${supH(e)}`;
  if(kind === "mul"){ const m = rnd(1, lim - 2), n = rnd(1, lim - 1 - m), s = m + n;
    return item({ cat:"il-value", q:`Check the law with numbers. Work out each side.`, lines:[`<span class="qx">${pw(b, m)}<span class="op">×</span>${pw(b, n)}</span><span class="eqS">=</span><span class="mxs">${b ** m} × ${b ** n}</span><span class="eqS">=</span>@F0@`, `<span class="qx">${pw(b, s)}</span><span class="eqS">=</span>@F1@`],
      fields:[{ t:"num", ans:b ** s, wrongs:[] }, { t:"num", ans:b ** s, wrongs:[] }], why:why(`${b ** m} × ${b ** n} = ${b ** s}, and ${pw(b, s)} is ${s} factors of ${b}: ${b ** s}. Both the same, as the law says: ${pw(b, m)} × ${pw(b, n)} = ${pw(b, s)}.`) }); }
  if(kind === "div"){ const s = rnd(3, lim), n = rnd(1, s - 2), m = s - n;
    return item({ cat:"il-value", q:`Check the law with numbers. Work out each side.`, lines:[`<span class="qx">${pw(b, s)}<span class="op">÷</span>${pw(b, n)}</span><span class="eqS">=</span><span class="mxs">${b ** s} ÷ ${b ** n}</span><span class="eqS">=</span>@F0@`, `<span class="qx">${pw(b, m)}</span><span class="eqS">=</span>@F1@`],
      fields:[{ t:"num", ans:b ** m, wrongs:[] }, { t:"num", ans:b ** m, wrongs:[] }], why:why(`${b ** s} ÷ ${b ** n} = ${b ** m}, and ${pw(b, m)} = ${b ** m}. Both the same: ${pw(b, s)} ÷ ${pw(b, n)} = ${pw(b, m)}.`) }); }
  if(kind === "zero"){ const s = rnd(2, Math.min(lim, 5));
    return item({ cat:"il-zero", q:`Every factor pairs. Work out the left side, then write what the law says.`, lines:[`<span class="qx">${pw(b, s)}<span class="op">÷</span>${pw(b, s)}</span><span class="eqS">=</span><span class="mxs">${b ** s} ÷ ${b ** s}</span><span class="eqS">=</span>@F0@`, `<span class="qx">${b}<span class="sp">${s} − ${s}</span></span><span class="eqS">=</span><span class="nw">${b}<span class="pwBox">@F1@</span></span>`],
      fields:[{ t:"num", ans:1, wrongs:[{ v:0, msg:`${b ** s} ÷ ${b ** s} is 1: any number divided by itself is 1.` }] }, { t:"num", ans:0, wrongs:[] }], why:why(`${b ** s} ÷ ${b ** s} = 1, and the law gives ${b}<span class="sp">${s} − ${s}</span> = ${b}<span class="sp">0</span>. Two ways, one answer: ${b}<span class="sp">0</span> = 1.`) }); }
  if(kind === "pow"){ const m = rnd(1, 3), n = rnd(2, 3); if(m * n > lim) return qValue("mul", lv);
    return item({ cat:"il-value", q:`Check the law with numbers. Work out each side.`, lines:[`<span class="qx">(${pw(b, m)})${supH(n)}</span><span class="eqS">=</span><span class="mxs">${b ** m}${supH(n)}</span><span class="eqS">=</span>@F0@`, `<span class="qx">${pw(b, m * n)}</span><span class="eqS">=</span>@F1@`],
      fields:[{ t:"num", ans:b ** (m * n), wrongs:[] }, { t:"num", ans:b ** (m * n), wrongs:[] }], why:why(`${b ** m}${supH(n)} = ${b ** (m * n)}, and ${pw(b, m * n)} = ${b ** (m * n)}. Both the same: (${pw(b, m)})${supH(n)} = ${pw(b, m * n)}.`) }); }
  /* negative indices with numbers */
  const e = rnd(1, b === 2 ? 4 : 2);
  if(lv === "sweet" || Math.random() < .5)
    return item({ cat:"il-value", q:`A negative index puts the factors underneath. Write as a fraction.`, lines:[`<span class="qx">${b}<span class="sp">−${e}</span></span><span class="eqS">=</span><span class="mxs">${hf("1", pw(b, e))}</span><span class="eqS">=</span>@F0@`],
      fields:[{ t:"frac", ans:Aof(Tm(1), Tm(b ** e)), slips:[{ A:Aof(Tm(b ** e), Tm(1), -1), msg:`A negative index doesn't make it negative: it puts the ${b}s underneath, ${hf("1", b ** e)}.` }, { A:Aof(Tm(b * e), Tm(1), -1), msg:`${b}<span class="sp">−${e}</span> is ${hf("1", pw(b, e))}, not −${b} × ${e}.` }], form:{} }],
      why:why(`${b}<span class="sp">−${e}</span> = ${hf("1", pw(b, e))} = ${hf("1", b ** e)}.`) });
  const p = rnd(2, 3), m = e + p;
  return item({ cat:"il-value", q:`Check the law with numbers. Work out each side.`, lines:[`<span class="qx">${b}<span class="sp">−${e}</span><span class="op">×</span>${pw(b, m)}</span><span class="eqS">=</span><span class="mxs">${hf("1", b ** e)} × ${b ** m}</span><span class="eqS">=</span>@F0@`, `<span class="qx">${pw(b, p)}</span><span class="eqS">=</span>@F1@`],
    fields:[{ t:"num", ans:b ** p, wrongs:[] }, { t:"num", ans:b ** p, wrongs:[] }], why:why(`${hf("1", b ** e)} × ${b ** m} = ${b ** p}, and ${pw(b, p)} = ${b ** p}: −${e} + ${m} = ${p}, as the law says.`) });
}
/* the zero index */
function qZeroNum(lv){
  const r = lv === "sweet" ? 0 : rnd(0, 2), l = pick(["x", "a", "m", "p"]);
  if(r === 0){ const b = pick([2, 3, 5, 7, 9, 10]);
    return item({ cat:"il-zero", q:`What is the value?`, lines:[`<span class="qx">${b}<span class="sp">0</span></span><span class="eqS">=</span>@F0@`], fields:[{ t:"num", ans:1, wrongs:[{ v:0, msg:`Zero factors isn't 0: nothing multiplied is 1, and ${b}<span class="sp">3</span> ÷ ${b}<span class="sp">3</span> = 1 shows it.` }, { v:b, msg:`${b}<span class="sp">0</span> is no factors of ${b} at all, not one of them: it's 1.` }] }],
      why:why(`${b}<span class="sp">3</span> ÷ ${b}<span class="sp">3</span> = 1 (every factor pairs), and the law says ${b}<span class="sp">3 − 3</span> = ${b}<span class="sp">0</span>. So ${b}<span class="sp">0</span> = 1.`) }); }
  if(r === 1){ const c = rnd(2, 9);
    return item({ cat:"il-zero", q:`Simplify.`, lines:[`<span class="qx">${c}${LV(l)}<span class="sp">0</span></span><span class="eqS">=</span>@F0@`], fields:[{ t:"num", ans:c, wrongs:[{ v:1, msg:`Only ${LV(l)}<span class="sp">0</span> is 1: the ${c} stays. ${c} × 1 = ${c}.` }, { v:0, msg:`${LV(l)}<span class="sp">0</span> is 1, not 0: ${c} × 1 = ${c}.` }] }],
      why:why(`${LV(l)}<span class="sp">0</span> = 1, so ${c}${LV(l)}<span class="sp">0</span> = ${c} × 1 = ${c}. The 0 index belongs to the ${LV(l)} only.`) }); }
  const c = rnd(2, 9);
  return item({ cat:"il-zero", q:`What is the value?`, lines:[`<span class="qx">(${c}${LV(l)})<span class="sp">0</span></span><span class="eqS">=</span>@F0@`], fields:[{ t:"num", ans:1, wrongs:[{ v:c, msg:`The 0 belongs to the whole bracket: zero copies of ${c}${LV(l)} is 1.` }, { v:0, msg:`Zero copies isn't 0: nothing multiplied is 1.` }] }],
    why:why(`The power 0 belongs to the whole bracket: zero copies of ${c}${LV(l)}, which is 1.`) });
}
function qZeroSum(lv){
  const c = rnd(2, 9), l = pick(["x", "a", "y"]);
  return item({ cat:"il-zero", q:`What is the value?`, lines:[`<span class="qx">${c}${LV(l)}<span class="sp">0</span><span class="op">+</span>(${c}${LV(l)})<span class="sp">0</span></span><span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:c + 1, wrongs:[{ v:2, msg:`${c}${LV(l)}<span class="sp">0</span> is ${c} × 1 = ${c}: only the ${LV(l)} has the 0 index. The bracket is 1.` }, { v:2 * c, msg:`(${c}${LV(l)})<span class="sp">0</span> is 1: the 0 belongs to the whole bracket.` }, { v:0, msg:`Nothing is 0 here: a 0 index gives 1.` }] }],
    why:why(`${c}${LV(l)}<span class="sp">0</span> = ${c} × 1 = ${c}, and (${c}${LV(l)})<span class="sp">0</span> = 1. ${c} + 1 = ${c + 1}.`) });
}
/* two ways, one answer: the pairs and the law */
function qTwoWays(lv, neg){
  const l = lv === "sweet" ? "x" : pick(["a", "m", "x", "p"]), a = rnd(2, 5), b = neg ? a + rnd(1, 3) : a, c = a - b;
  const q = { tab:neg ? 4 : 2, kind:neg ? "show" : "own", frac:true, items:[IT(Tm(1, null, { [l]:a })), IT(Tm(1, null, { [l]:b }), 1, "÷")] };
  const left = neg ? hf("1", `${LV(l)}${supH(-c)}`) : "1";
  return withModel(item({ cat:neg ? "il-neg" : "il-zero", qq:q, q:`Every ${LV(l)} on top pairs with one underneath${neg ? `, so ${hf("1", LV(l) + supH(-c), "sm")} is left` : `, so 1 is left`}. What does the law say?`,
    lines:[`<span class="qx">${hf(LV(l) + supH(a), LV(l) + supH(b))}</span><span class="eqS">=</span><span class="mxs">${LV(l)}<span class="sp">${a} − ${b}</span></span><span class="eqS">=</span><span class="nw">${LV(l)}<span class="pwBox">@F0@</span></span><span class="eqS">=</span><span class="mxs">${left}</span>`],
    fields:[{ t:"num", ans:c, neg:true, wrongs:[{ v:-c, msg:`${a} − ${b} = ${minus(c)}.` }, { v:1, msg:`The answer is 1, but the index is ${a} − ${b} = 0: that's why ${LV(l)}<span class="sp">0</span> = 1.` }].filter(w => w.v !== c) }],
    why:why(`Two ways, one answer: the pairs leave ${left}, and the law says ${LV(l)}<span class="sp">${a} − ${b}</span> = ${LV(l)}<span class="sp">${minus(c)}</span>. So ${LV(l)}<span class="sp">${minus(c)}</span> = ${left}.`) }), q, "ones");
}
/* which is equal? (multiple choice: the answer and the usual slips) */
function fillOpts(A, list){
  const opts = [A];
  list.forEach(B => { if(opts.length < 4 && !opts.some(o => aEq(o, B))) opts.push(B); });
  for(let t = 0; opts.length < 4 && t < 20; t++){
    const key = tL(A.top)[0] || tN(A.top)[0] || tL(A.bot)[0];
    if(!key){ const B = Aof(Tm(A.top.co + opts.length), A.bot); if(!opts.some(o => aEq(o, B))) opts.push(B); continue; }
    const v = (A.top.b[key] || A.top.nb[key] || -(A.bot.b[key] || A.bot.nb[key] || 0)) + (t % 2 ? -1 : 1) * (1 + Math.floor(t / 2));
    const B = withIdx(A, key, v); if(v && !opts.some(o => aEq(o, B))) opts.push(B);
  }
  return opts;
}
function qWhich(q){
  const R = derive(q), A = ansA(R), opts = fillOpts(A, slipsOf(q, R).map(o => o.A));
  return withModel(item({ cat:"il-mistake", qq:q, q:`Which of these is equal to ${qH(q)}?`,
    mc:shuffle(opts.map((B, i) => ({ h:`<span class="mo m">${aH(B)}</span>`, ok:i === 0 }))), why:why(solH(q, R)) }), q);
}
/* which is NOT equal to x¹²? */
function qWhichNot(lv){
  const l = pick(["x", "a", "m"]), n = rnd(10, 14), P = e => `${LV(l)}${supH(e)}`;
  const goods = shuffle([`${P(n - 4)}<span class="op">×</span>${P(4)}`, `${P(n - 7)}<span class="op">×</span>${P(7)}`, `${P(2)}<span class="op">×</span>${P(n - 5)}<span class="op">×</span>${P(3)}`, `${P(n + 3)}<span class="op">÷</span>${P(3)}`]).slice(0, 3);
  const a = rnd(3, 5), b = n / a;
  const bad = Number.isInteger(b) && b !== a ? `${P(a)}<span class="op">×</span>${P(b)}` : `${P(n - 6)}<span class="op">×</span>${P(n - 7 > 1 ? 6 : 5)}`.replace(/./, m => m);
  const badSafe = (() => { for(let x = 2; x < n; x++){ const y = n / x; if(Number.isInteger(y) && x + y !== n && x !== y && y > 1) return `${P(x)}<span class="op">×</span>${P(y)}`; } return `${P(n - 2)}<span class="op">×</span>${P(3)}`; })();
  void bad;
  return item({ cat:"il-mistake", q:`Which of these is NOT equal to ${P(n)}?`, mc:shuffle([{ h:`<span class="mo m">${badSafe}</span>`, ok:true }].concat(goods.map(h => ({ h:`<span class="mo m">${h}</span>`, ok:false })))),
    why:why(`Multiplying adds the indices and dividing takes them away. The odd one out multiplies the indices instead of adding them, so it isn't ${P(n)}.`) });
}
/* what went wrong? A worked answer with one classic slip */
const WRONG_POOL = {
  1:[`The indices should have been multiplied.`, `The bases should have been added.`, `The numbers in front should have been added.`],
  2:[`The indices should have been divided.`, `The numbers in front should have been subtracted.`, `Anything to the power 0 is 0.`],
  3:[`The indices should have been added.`, `Only the pronumeral is inside the bracket.`, `The power should only go on the top of the fraction.`],
  4:[`A negative index makes the answer negative.`, `The negative index should just be left off.`, `The indices should have been multiplied.`]
};
function qWhatSlip(q, kind){
  const R = derive(q), sl = slipsOf(q, R), slip = sl.find(o => o.kind === kind) || sl[0];
  if(!slip) return qWhich(q);
  const n = who();
  const opts = [slip.msg, `Nothing is wrong: this is right.`].concat(shuffle(WRONG_POOL[q.tab]).slice(0, 2));
  return withModel(item({ cat:"il-mistake", qq:q, ask:`What went wrong?`,
    working:`<span class="who">${n}'s answer</span><span class="nw">${qH(q)}</span><span class="eqS">=</span><span class="nw">${aH(slip.A)}</span>`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))), why:why(`${slip.msg} ${solH(q, R)}`) }), q, "last");
}
/* fill in the working: the index arithmetic, one box or more (never the answer line) */
function qWorking(q, n, lv){
  const R = derive(q), A = ansA(R), ar = arith(q, R);
  if(!ar.length) return qAns(q, lv);
  /* every base in the answer is on the line: worked out where it came from two places, else written as it is */
  const keysAll = Object.keys(R.cnt).filter(k => (isLet(k) || R.nbs.has(k)) && R.cnt[k]).sort(byKey);
  const lone = keysAll.filter(k => !ar.some(a => a.key === k));
  if(lone.some(k => R.cnt[k] < 0) || (q.tab !== 4 && ar.some(a => Number(a.str.split(" = ")[1].replace("−", "-")) < 0))) return qAns(q, lv);
  const fields = [], cands = [], parts = [];
  const tokNum = tk => { const v = Number(tk.replace(/[()]/g, "").replace("−", "-")); return Number.isFinite(v) ? v : null; };
  ar.forEach((a, i) => { const toks = a.str.split(" = ")[0].split(" "); parts.push({ key:a.key, side:a.side, toks }); toks.forEach((tk, j) => { if(tokNum(tk) != null) cands.push([i, j]); }); });
  const pickC = shuffle(cands), chosen = new Set(), usedP = new Set();
  /* one box in each line of index arithmetic at most: two boxes in "□ − □ = 1" would have many answers */
  pickC.forEach(([i, j]) => { if(chosen.size < n && !usedP.has(i)){ chosen.add(i + ":" + j); usedP.add(i); } });
  const html = keysAll.map(key => {
    const i = parts.findIndex(p => p.key === key);
    if(i < 0) return `<span class="nw">${fH(key)}${supH(R.cnt[key])}</span>`;
    const p = parts[i];
    return `<span class="nw">${fH(p.key)}<span class="ixE">${p.toks.map((tk, j) => {
      if(chosen.has(i + ":" + j)){ fields.push({ t:"num", ans:tokNum(tk), neg:true, wrongs:[] }); return `<span class="ixB">@F${fields.length - 1}@</span>`; }
      return tk;
    }).join(" ")}</span></span>`;
  }).join(" ");
  const coH = A.top.co !== 1 || A.bot.co !== 1 ? `<span class="mxs">${A.bot.co !== 1 ? hf(String(A.top.co), String(A.bot.co), "sm") : A.top.co}</span> ` : "";
  return withModel(item({ cat:"il-working", qq:q, q:`Fill in the missing numbers in the working.`,
    workLines:[`<span class="qx">${qH(q)}</span><span class="eqS">=</span>${coH}${html}`, `<span class="eqS">=</span><span class="nw">${aH(A)}</span>`], lines:[], fields,
    why:why(`The working: ${solH(q, R)}`) }), q);
}
/* work backwards: the missing term */
function qBack(kind, lv){
  const l = pick(["x", "a", "m", "y"]), E = lv === "spicy" ? 6 : 4;
  let qA, line, ans, wrongs, w;
  if(kind === "mul"){
    const c1 = rnd(2, 6), c2 = rnd(2, 6), e1 = rnd(1, E), e2 = rnd(1, E);
    ans = Tm(c1, null, { [l]:e1 }); const kn = Tm(c2, null, { [l]:e2 }), tot = Tm(c1 * c2, null, { [l]:e1 + e2 });
    line = `@F0@<span class="op">×</span><span class="qx">${tH(kn)}</span><span class="eqS">=</span><span class="qx">${tH(tot)}</span>`;
    wrongs = [{ A:Aof(Tm(c1 * c2 - c2, null, { [l]:e1 })), msg:`The numbers in front are multiplied, so ${c2} × □ = ${c1 * c2}: divide, don't subtract.` }, { A:Aof(Tm(c1, null, { [l]:e1 + 2 * e2 })), msg:`${tH(tot)} ÷ ${tH(kn)}: the indices are subtracted.` }];
    w = `□ = ${tH(tot)} ÷ ${tH(kn)} = ${tH(ans)}. Check: ${tH(ans)} × ${tH(kn)} = ${tH(tot)}.`;
    qA = Aof(ans);
  } else if(kind === "div"){
    const c1 = rnd(2, 6), c2 = rnd(2, 6), e1 = rnd(1, E), e2 = rnd(1, E);
    const kn = Tm(c2, null, { [l]:e2 }), res = Tm(c1, null, { [l]:e1 }); ans = Tm(c1 * c2, null, { [l]:e1 + e2 });
    line = `@F0@<span class="op">÷</span><span class="qx">${tH(kn)}</span><span class="eqS">=</span><span class="qx">${tH(res)}</span>`;
    wrongs = [{ A:Aof(Tm(c1, null, { [l]:Math.abs(e1 - e2) || 1 })), msg:`The box divided by ${tH(kn)} gives ${tH(res)}, so the box is ${tH(res)} × ${tH(kn)}.` }];
    w = `□ = ${tH(res)} × ${tH(kn)} = ${tH(ans)}. Check: ${tH(ans)} ÷ ${tH(kn)} = ${tH(res)}.`;
    qA = Aof(ans);
  } else if(kind === "pow"){
    const c = rnd(2, 5), e = rnd(1, E - 1), n = lv === "spicy" ? pick([2, 3]) : 2;
    ans = Tm(c, null, { [l]:e }); const tot = Tm(Math.pow(c, n), null, { [l]:e * n });
    line = `<span class="qx">(@F0@)${supH(n)}</span><span class="eqS">=</span><span class="qx">${tH(tot)}</span>`;
    wrongs = [{ A:Aof(Tm(Math.pow(c, n), null, { [l]:e })), msg:`The number in front is in the bracket too, so it is ${n === 2 ? "squared" : "cubed"}: the box has ${c}, as ${Array(n).fill(c).join(" × ")} = ${Math.pow(c, n)}.` }, { A:Aof(Tm(c, null, { [l]:e * n - n })), msg:`${cap(word(n))} copies multiply the index: □ × ${n} = ${e * n}.` }];
    w = `${cap(word(n))} copies of the box make ${tH(tot)}: ${Array(n).fill(c).join(" × ")} = ${Math.pow(c, n)} and ${e} × ${n} = ${e * n}, so □ = ${tH(ans)}.`;
    qA = Aof(ans);
  } else {
    const e1 = rnd(2, 5), e2 = -rnd(1, 4), c = rnd(1, 4);
    ans = Tm(c, null, { [l]:e1 - e2 }); const kn = Tm(1, null, { [l]:e2 }), tot = Tm(c, null, { [l]:e1 });
    line = `@F0@<span class="op">×</span><span class="qx">${tH(kn)}</span><span class="eqS">=</span><span class="qx">${tH(tot)}</span>`;
    wrongs = [{ A:Aof(Tm(c, null, { [l]:e1 + e2 })), msg:`□ + (${minus(e2)}) = ${e1}, so the index in the box is ${e1} − (${minus(e2)}) = ${e1 - e2}.` }];
    w = `The indices add: □ + (${minus(e2)}) = ${e1}, so □ = ${e1 - e2}: ${tH(ans)}.`;
    qA = Aof(ans);
  }
  return item({ cat:"il-back", q:`What goes in the box?`, lines:[line], fields:[{ t:"term", ans:qA, slips:wrongs, form:{ idx:false, neg:false } }], why:why(w) });
}
/* change the base first: 2³ × 4 = 2^□ */
function qExtra(kind, lv){
  const b = pick([2, 3]), k = b === 2 ? pick([2, 3]) : 2, nb = b ** k, m = rnd(2, 5), P = e => `${b}${supH(e)}`, B = `<span class="nw">${b}<span class="pwBox">@F0@</span></span>`;
  if(kind === "mul") return item({ cat:"il-extra", q:`Write ${nb} as a power of ${b} first. What number goes in the box?`, lines:[`<span class="qx">${P(m)}<span class="op">×</span>${nb}</span><span class="eqS">=</span>${B}`],
    fields:[{ t:"num", ans:m + k, wrongs:[{ v:m + nb, msg:`${nb} isn't ${P(nb)}: ${nb} = ${P(k)}, so add ${k}.` }, { v:m * k, msg:`${nb} = ${P(k)}, and multiplying adds the indices: ${m} + ${k}.` }] }], why:why(`${nb} = ${P(k)}, so ${P(m)} × ${P(k)} = ${P(m + k)}.`) });
  if(kind === "div") return item({ cat:"il-extra", q:`Write ${nb} as a power of ${b} first. What number goes in the box?`, lines:[`<span class="qx">${P(m + k + 1)}<span class="op">÷</span>${nb}</span><span class="eqS">=</span>${B}`],
    fields:[{ t:"num", ans:m + 1, wrongs:[{ v:m + k + 1 - nb, msg:`${nb} = ${P(k)}: take away ${k}, not ${nb}.` }] }], why:why(`${nb} = ${P(k)}, so ${P(m + k + 1)} ÷ ${P(k)} = ${P(m + 1)}.`) });
  if(kind === "pow") return item({ cat:"il-extra", q:`Write ${nb} as a power of ${b} first. What number goes in the box?`, lines:[`<span class="qx">${nb}${supH(m)}</span><span class="eqS">=</span>${B}`],
    fields:[{ t:"num", ans:m * k, wrongs:[{ v:m + k, msg:`${nb} = ${P(k)}, and (${P(k)})${supH(m)} multiplies the indices: ${k} × ${m}.` }] }], why:why(`${nb} = ${P(k)}, so ${nb}${supH(m)} = (${P(k)})${supH(m)} = ${P(m * k)}.`) });
  return item({ cat:"il-extra", q:`Write ${hf("1", nb, "sm")} as a power of ${b}. What number goes in the box?`, lines:[`<span class="qx">${hf("1", nb)}</span><span class="eqS">=</span>${B}`],
    fields:[{ t:"num", ans:-k, neg:true, wrongs:[{ v:k, msg:`${hf("1", nb, "sm")} is ${P(k)} underneath, so on top the index is negative: ${b}<span class="sp">−${k}</span>.` }, { v:-nb, msg:`${nb} = ${P(k)}: the index is −${k}.` }] }], why:why(`${nb} = ${P(k)}, so ${hf("1", nb, "sm")} = ${hf("1", P(k), "sm")} = ${b}<span class="sp">−${k}</span>.`) });
}
/* worded questions */
function qContext(kind, lv){
  const n = who(), ty = lv === "medium" || lv === "spicy";
  if(kind === "rect"){
    const q = lv === "sweet" ? GQ(1, lv, "one", qq => qq.items.length === 2) : GQ(1, lv, "coef");
    const [a, b] = q.items.map(it => it.t);
    return qAns(q, lv, "il-context", { text:`A rectangle is ${tH(a)} cm long and ${tH(b)} cm wide. What is its area?`, head:`<span class="whenL">area</span><span class="eqS">=</span>`, unit:"cm²" });
  }
  if(kind === "files"){
    const b = 2, m = rnd(4, 10), k = rnd(3, 6);
    const q = { tab:1, kind:"num", items:[IT(Tm(1, { 2:m })), IT(Tm(1, { 2:k }), 1, "×")] };
    return qAns(q, lv, "il-context", { text:`A memory card has ${b}${supH(m)} folders, and each folder holds ${b}${supH(k)} photos. How many photos is that, as a power of 2?`, head:`<span class="whenL">photos</span><span class="eqS">=</span>`, typed:false });
  }
  if(kind === "share"){
    const m = rnd(9, 14), k = rnd(3, 6);
    const q = { tab:2, kind:"num", items:[IT(Tm(1, { 2:m })), IT(Tm(1, { 2:k }), 1, "÷")] };
    return qAns(q, lv, "il-context", { text:`${n} shares 2${supH(m)} beads equally into 2${supH(k)} jars. How many beads go in each jar, as a power of 2?`, head:`<span class="whenL">each jar</span><span class="eqS">=</span>` });
  }
  if(kind === "rectLen"){
    const q = GQ(2, lv, "coef", qq => true);
    const [a, b] = q.items.map(it => it.t);
    return qAns(q, lv, "il-context", { text:`A rectangle has an area of ${tH(a)} m² and a width of ${tH(b)} m. What is its length?`, head:`<span class="whenL">length</span><span class="eqS">=</span>`, unit:"m" });
  }
  if(kind === "square"){
    const c = lv === "sweet" ? 1 : rnd(2, 6), e = rnd(2, 4), l = lv === "sweet" ? "x" : pick(["a", "x", "m"]);
    const q = { tab:3, kind:c > 1 ? "prod" : "pow", items:[IT(Tm(c, null, { [l]:e }), 2)] };
    return qAns(q, lv, "il-context", { text:`A square has sides ${tH(q.items[0].t)} cm long. What is its area?`, head:`<span class="whenL">area</span><span class="eqS">=</span>`, unit:"cm²" });
  }
  if(kind === "cube"){
    const c = rnd(2, 4), e = rnd(1, 3), l = pick(["a", "x", "k"]);
    const q = { tab:3, kind:"prod", items:[IT(Tm(c, null, { [l]:e }), 3)] };
    return qAns(q, lv, "il-context", { text:`A cube has edges ${tH(q.items[0].t)} cm long. What is its volume?`, head:`<span class="whenL">volume</span><span class="eqS">=</span>`, unit:"cm³" });
  }
  void ty;
  return qContext("rect", lv);
}

/* questions of our own the generators don't make */
function genDivFrac(lv){
  const [a, b] = pick(TWOL), E = lv === "spicy" ? 7 : 5;
  const c1 = pick([2, 3, 4, 6, 8, 9, 10, 12, 15]), c2 = pick([2, 3, 4, 5, 6, 8, 9, 12]);
  const ea = rnd(1, E), fa = rnd(1, E), eb = rnd(0, 4), fb = rnd(0, 4);
  return { tab:2, kind:"own", frac:Math.random() < .5, items:[IT(Tm(c1, null, Object.fromEntries([[a, ea], [b, eb]].filter(x => x[1])))), IT(Tm(c2, null, Object.fromEntries([[a, fa], [b, fb]].filter(x => x[1]))), 1, "÷")] };
}
const DIVF = lv => findQ(() => genDivFrac(lv), (q, R) => !isOneT(R.ans.bot) && tL(R.ans.bot).length && tL(R.ans.top).length + (R.ans.top.co > 1) > 0 && R.ans.top.co <= 20 && R.ans.bot.co <= 20, true);
function genNegTwo(lv){
  const [a, b] = pick(TWOL), r = () => { let v = rnd(-4, 5); return v || 1; };
  const c1 = pick([1, 2, 3, 4, 6, 8, 10, 12]), c2 = pick([1, 2, 3, 4]);
  return { tab:4, kind:pick(["prod", "quot"]), frac:false, items:[IT(Tm(c1, null, { [a]:r(), [b]:r() })), IT(Tm(c2, null, { [a]:r(), [b]:r() }), 1, Math.random() < .5 ? "×" : "÷")] };
}
const NEG2 = lv => findQ(() => { const q = genNegTwo(lv); q.kind = q.items[1].op === "÷" ? "quot" : "prod"; return q; },
  (q, R) => terms(q).some(t => Object.values(t.b).some(v => v < 0)) && R.ans.top.co <= 40 && R.ans.bot.co <= 40 && (tL(R.ans.top).length || tL(R.ans.bot).length), true);

/* ---- the levels ---- */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}" },
  mild:   { name:"Mild",   ico:"\u{1F343}" },
  medium: { name:"Medium", ico:"\u{1F336}️" },
  spicy:  { name:"Spicy",  ico:"\u{1F525}" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  mul:{ sweet:"Numbers first (2³ × 2⁴), then one pronumeral. Write a row of factors as a power, check the law with numbers, and prime factors in index form. Boxes for the index.",
        mild:"Numbers in front and two pronumerals: 3a²b × 4ab³. Fill in the working, spot the mistake, and a worded question.",
        medium:"Type the whole answer. Three terms, a missing term, prime factors typed in index form. The tiles if you ask for them.",
        spicy:"Bigger indices, changing the base (2³ × 4), which one isn't equal, and the hardest slips. No factor tiles." },
  div:{ sweet:"Numbers first (3⁵ ÷ 3²), then one pronumeral. Every factor pairs: the zero index. Boxes for the index.",
        mild:"Numbers in front and two pronumerals, 5a⁰b², filling in the working, and two ways, one answer.",
        medium:"Type the whole answer, including answers with pronumerals underneath. A missing term. The tiles if you ask for them.",
        spicy:"Bigger indices, changing the base (2⁶ ÷ 4), and the hardest slips. No factor tiles." },
  pow:{ sweet:"(2³)², (x³)² and (2x)³: copies make an array. Check the law with numbers, and the power 0. Boxes for the index.",
        mild:"(2a³)², (3a²b)², a power of a fraction, filling in the working, and a cube's volume.",
        medium:"Type the whole answer, a power then × and ÷ ((2a²)³ × 3a ÷ 6a⁴), and a missing term. The tiles if you ask for them.",
        spicy:"Putting it all together, changing the base (4³ = 2^?), 3x⁰ + (3x)⁰, and the hardest slips. No factor tiles." },
  neg:{ sweet:"x⁻³ = 1/x³ and back again, 2⁻³ as a fraction, and x² ÷ x⁵: two ways, one answer. Boxes for the index.",
        mild:"Two pronumerals, multiplying and dividing with negative indices, and a fraction to a negative power.",
        medium:"Type the whole answer: with positive indices, or with negative indices and no fraction. The tiles if you ask for them.",
        spicy:"Two pronumerals with negative indices, (2x/y)⁻², 1/8 as a power of 2, and the hardest slips. No factor tiles." },
  mix:{ sweet:"Multiply, divide and powers: numbers first, then one pronumeral, with boxes for the index.",
        mild:"All three with numbers in front and two pronumerals.",
        medium:"All three, typed. The tiles if you ask for them.",
        spicy:"All three at their hardest. No factor tiles." }
};

function paperMul(lv){
  const co = (q, R) => hasCo(q), two = q => nLets(q) === 2, one = q => nLets(q) === 1;
  if(lv === "sweet") return [
    qWrite(lv), qAns(GQ(1, lv, "num"), lv), qAns(GQ(1, lv, "one", qq => !three(qq)), lv), qValue("mul", lv), qIdx("mul", lv),
    qAns(GQ(1, lv, "one", three), lv), qPrimes(lv), qWhich(GQ(1, lv, "one")), qAns(GQ(1, lv, "one"), lv), qContext("files", lv)
  ];
  if(lv === "mild") return [
    qAns(GQ(1, lv, "coef"), lv), qAns(GQ(1, lv, "coef"), lv), qAns(GQ(1, lv, "two"), lv), qWorking(GQ(1, lv, "coef"), 1, lv),
    qWhatSlip(GQ(1, lv, "coef"), "addco"), qAns(GQ(1, lv, "two"), lv), qPrimes(lv), qIdx("mul", lv), qContext("rect", lv), qWhich(GQ(1, lv, "two"))
  ];
  if(lv === "medium") return [
    qAns(GQ(1, lv, "two"), lv), qAns(GQ(1, lv, "coef"), lv), qAns(GQ(1, lv, "one", three), lv), qBack("mul", lv),
    qWhatSlip(GQ(1, lv, "two"), "mulidx"), qPrimes(lv), qWorking(GQ(1, lv, "two", co), 2, lv), qAns(GQ(1, lv, "two", co), lv), qContext("rect", lv), qExtra("mul", lv)
  ];
  return [
    qAns(GQ(1, lv, "two", (q) => maxIdx(q) >= 4), lv), qAns(GQ(1, lv, "two", co), lv), qBack("mul", lv), qExtra("mul", lv),
    qWhatSlip(GQ(1, lv, "num"), "mulbase"), qWhichNot(lv), qPrimes(lv), qWorking(GQ(1, lv, "two", co), 2, lv), qContext("files", lv), qAns(GQ(1, lv, "one", three), lv)
  ];
}
function paperDiv(lv){
  const nz = (q, R) => !R.zeroLets || !R.zeroLets.length;
  if(lv === "sweet") return [
    qAns(GQ(2, lv, "num"), lv), qAns(GQ(2, lv, "one", qq => !qq.frac), lv), qAns(GQ(2, lv, "one", qq => qq.frac), lv), qAns(GQ(2, lv, "zero"), lv, "il-zero"),
    qValue("div", lv), qIdx("div", lv), qWhich(GQ(2, lv, "one")), qZeroNum(lv), qAns(GQ(2, lv, "coef", nz), lv), qContext("share", lv)
  ];
  if(lv === "mild") return [
    qAns(GQ(2, lv, "coef", nz), lv), qAns(GQ(2, lv, "two", nz), lv), qAns(GQ(2, lv, "use0"), lv, "il-zero"), qWhatSlip(GQ(2, lv, "coef", nz), "subco"),
    qWorking(GQ(2, lv, "coef", nz), 1, lv), qTwoWays(lv), qAns(GQ(2, lv, "two", nz), lv), qContext("rectLen", lv), qIdx("div", lv), qValue("zero", lv)
  ];
  if(lv === "medium") return [
    qAns(GQ(2, lv, "two", nz), lv), qAns(GQ(2, lv, "coef", nz), lv), qAns(DIVF(lv), lv), qAns(GQ(2, lv, "use0"), lv, "il-zero"),
    qBack("div", lv), qWhatSlip(GQ(2, lv, "two", nz), "addidx"), qWorking(GQ(2, lv, "two", (q, R) => nz(q, R) && isOneT(R.ans.bot)), 2, lv), qZeroNum(lv), qContext("rectLen", lv), qAns(DIVF(lv), lv)
  ];
  return [
    qAns(DIVF(lv), lv), qAns(GQ(2, lv, "two", (q, R) => nz(q, R) && maxIdx(q) >= 5), lv), qBack("div", lv), qExtra("div", lv),
    qWhatSlip(DIVF(lv), "side"), qAns(GQ(2, lv, "zero"), lv, "il-zero"), qWorking(GQ(2, lv, "two", (q, R) => nz(q, R) && isOneT(R.ans.bot)), 2, lv), qZeroNum(lv), qContext("share", lv), qAns(DIVF(lv), lv)
  ];
}
function paperPow(lv){
  const co = q => hasCo(q), two = q => nLets(q) === 2;
  if(lv === "sweet") return [
    qAns(GQ(3, lv, "num"), lv), qAns(GQ(3, lv, "pow"), lv), qAns(GQ(3, lv, "pow"), lv), qValue("pow", lv), qIdx("pow", lv),
    qAns(GQ(3, lv, "prod", qq => nLets(qq) === 1), lv), qWhich(GQ(3, lv, "pow")), qZeroNum("mild"), qAns(GQ(3, lv, "prod", qq => nLets(qq) === 1), lv), qContext("square", lv)
  ];
  if(lv === "mild") return [
    qAns(GQ(3, lv, "prod", co), lv), qAns(GQ(3, lv, "prod", two), lv), qAns(GQ(3, lv, "quot"), lv), qWhatSlip(GQ(3, lv, "prod", co), "coef"),
    qWorking(GQ(3, lv, "prod", co), 1, lv), qContext("cube", lv), qAns(GQ(3, lv, "quot"), lv), qIdx("pow", lv), qWhich(GQ(3, lv, "prod", co)), qAns(GQ(3, lv, "pow"), lv)
  ];
  if(lv === "medium") return [
    qAns(GQ(3, lv, "prod", two), lv), qAns(GQ(3, lv, "quot"), lv), qAns(GQ(3, lv, "all"), lv), qBack("pow", lv),
    qWhatSlip(GQ(3, lv, "pow"), "addidx"), qWorking(GQ(3, lv, "prod", co), 2, lv), qAns(GQ(3, lv, "all"), lv), qZeroNum(lv), qContext("cube", lv), qAns(GQ(3, lv, "prod", co), lv)
  ];
  return [
    qAns(GQ(3, lv, "all"), lv), qAns(GQ(3, lv, "quot", co), lv), qBack("pow", lv), qExtra("pow", lv),
    qWhatSlip(GQ(3, lv, "quot"), "toponly"), qZeroSum(lv), qAns(GQ(3, lv, "all"), lv), qWorking(GQ(3, lv, "prod", two), 2, lv), qContext("square", lv), qWhich(GQ(3, lv, "all"))
  ];
}
function paperNeg(lv){
  const one = q => nLets(q) === 1, two = q => nLets(q) === 2, single = q => q.items.length === 1, co1 = q => terms(q).every(t => t.co === 1);
  if(lv === "sweet") return [
    qAns(GQ(4, lv, "rewrite", qq => single(qq) && one(qq) && co1(qq)), lv), qAns(GQ(4, lv, "toneg", qq => one(qq) && co1(qq)), lv), qValue("neg", lv), qTwoWays(lv, true),
    qAns(GQ(4, lv, "rewrite", qq => single(qq) && one(qq) && !co1(qq)), lv), qWhich(GQ(4, lv, "rewrite", qq => single(qq) && one(qq))), qExtra("neg", lv),
    qAns(GQ(4, lv, "prod", qq => co1(qq)), lv), qIdx("neg", lv), qAns(GQ(4, lv, "show"), lv)
  ];
  if(lv === "mild") return [
    qAns(GQ(4, lv, "rewrite", two), lv), qAns(GQ(4, lv, "toneg"), lv), qAns(GQ(4, lv, "prod"), lv), qAns(GQ(4, lv, "quot"), lv),
    qWhatSlip(GQ(4, lv, "rewrite", single), "minus"), qWorking(GQ(4, lv, "prod"), 1, lv), qAns(GQ(4, lv, "flip"), lv), qIdx("neg", lv), qWhich(GQ(4, lv, "quot")), qValue("neg", lv)
  ];
  if(lv === "medium") return [
    qAns(GQ(4, lv, "rewrite", two), lv), qAns(GQ(4, lv, "prod", qq => !co1(qq)), lv), qAns(GQ(4, lv, "quot"), lv), qAns(GQ(4, lv, "toneg", two), lv),
    qBack("neg", lv), qWhatSlip(GQ(4, lv, "quot", (q) => q.items[1].t && Object.values(q.items[1].t.b).some(v => v < 0)), "minusminus"), qAns(GQ(4, lv, "flip"), lv), qWorking(GQ(4, lv, "quot"), 2, lv),
    qAns(GQ(4, lv, "rewrite", qq => !single(qq)), lv), qWhich(GQ(4, lv, "prod"))
  ];
  return [
    qAns(NEG2(lv), lv), qAns(GQ(4, lv, "flip", qq => Math.abs(qq.items[0].p) >= 2), lv), qAns(GQ(4, lv, "toneg"), lv), qBack("neg", lv),
    qWhatSlip(GQ(4, lv, "flip"), "noturn"), qAns(NEG2(lv), lv), qExtra("neg", lv), qWorking(NEG2(lv), 2, lv), qValue("neg", lv), qWhich(NEG2(lv))
  ];
}
function buildPaper(lv, scope){
  USED = new Set(); lastNames = [];
  scope = scope || CFG.scope;
  if(scope === "mul") return paperMul(lv);
  if(scope === "div") return paperDiv(lv);
  if(scope === "pow") return paperPow(lv);
  if(scope === "neg") return paperNeg(lv);
  const a = paperMul(lv), b = paperDiv(lv), c = paperPow(lv);
  const take = (arr, idx) => idx.map(i => arr[i]);
  const P = { sweet:[[1, 2, 7], [1, 3, 7], [1, 2, 5, 7]], mild:[[0, 2, 4], [0, 1, 2], [0, 1, 3, 5]], medium:[[0, 1, 3], [0, 2, 5], [0, 2, 3, 4]], spicy:[[0, 2, 4], [0, 1, 4], [0, 1, 3, 5]] }[lv];
  return take(a, P[0]).concat(take(b, P[1]), take(c, P[2]));
}

/* =====================================================================
   THE FACTOR TILES ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium";            /* Spicy has no factor tiles at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const i = IDX[MQ.stop];
  return i == null ? 1 : i;
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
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
  if(performance.now() < S.settle) busy = true;
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1900 };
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
/* Medium and Spicy: the tiles on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING
   ===================================================================== */
function readInt(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  const m = s.match(/^\(([+-]?\d+)\)$/); if(m) s = m[1];
  if(!/^[+-]?\d+$/.test(s)) return null;
  return parseInt(s, 10);
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const v = readInt(raw);
  if(v == null) return { invalid:f.neg ? "Type a whole number, like 5 or −3." : "Type a whole number, like 12." };
  if(v === f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans && v !== 0) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
const hasNegIdx = A => [A.top, A.bot].some(t => tL(t).some(l => t.b[l] < 0) || tN(t).some(k => t.nb[k] < 0));
const flipA = A => Aof(A.bot, A.top, A.sign);
/* what is typed now goes through the maths box, so the parser's ^ messages are said its way */
const EDIT_MSG = { x2:"Put the index up high: after the letter press ^ (or ↑), type the number, then → to come back down.",
  pow:"Type a whole number in the index: press ^ to go up, → to come back down.",
  chars:"Use numbers, letters, × if you need it, and ^ to go up into an index." };
/* a typed answer: one term (t:"term") or a top over a bottom (t:"frac") */
function markTyped(f, rawT, rawB){
  if(empty(rawT)) return { invalid:f.t === "frac" ? "Fill in the top of the answer (the bottom can stay empty)." : "Type your answer first." };
  const r = readAns(rawT, f.t === "frac" ? rawB : "");
  if(r.err) return { invalid:r.err === "zero" ? "The bottom can't be 0: dividing by 0 has no value." : r.err === "top" ? "Fill in the top of the answer." : EDIT_MSG[r.err] || PARSE_MSG[r.err] || "Type it like 3a²b." };
  const A = r.A, F = r.flags, form = f.form || {}, ans = f.ans;
  if(aEq(A, ans)){
    if(F.rep) return { nudge:"That's equal: now write each repeated factor once, with an index (a × a × a is a³)." };
    if(F.zero) return { nudge:"That's equal, but a factor with index 0 is 1: leave it out." };
    if(F.mulnum) return { nudge:"That's equal: now multiply the numbers into one number." };
    if(form.neg){
      if(tL(A.bot).length) return { nudge:"That's equal, but write it with negative indices and no fraction: move the pronumerals up from underneath." };
    } else if(hasNegIdx(A)) return { nudge:"That's equal, but write it with positive indices: a negative index means those factors belong underneath." };
    if(form.idx || form.primes){
      if(A.top.co !== ans.top.co || A.bot.co !== ans.bot.co || tN(A.top).length + tN(A.bot).length < tN(ans.top).length + tN(ans.bot).length)
        return { nudge:form.primes ? "That's the right value: now write it in index form, each prime with an index (like 2³ × 3²)." : `That's the right value: now write it as a power${tN(ans.top).length === 1 ? " of " + tN(ans.top)[0] : ""} (index form).` };
    } else if(tN(A.top).length || tN(A.bot).length) return { nudge:"That's equal: now work out the number (2³ is 8)." };
    if(shareFactor(A)) return { nudge:"That's equal, but not simplest: a factor on top is still underneath too. Pair it off." };
    if(A.bot.co < 0) return { nudge:"That's equal, but put the negative sign on the top." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => aEq(A, o.A));
  if(sl) return { ok:false, why:sl.msg };
  if(aVal(A, VALS[0]) && aVal(A, VALS[0]).p === 0n) return { ok:false, why:"The answer isn't 0: each pair is 1, and a 0 index gives 1." };
  if(!isOneT(ans.bot) && aEq(A, flipA(ans))) return { ok:false, why:"That's upside down: what's left on top stays on top, and what's left underneath stays underneath." };
  if(aEq(A, Aof(ans.top, ans.bot, -(ans.sign || 1)))) return { ok:false, why:"Check the sign." };
  if(sameLetters(A, ans) && !sameNumber(A, ans)) return { ok:false, why:"The pronumerals and their indices are right; check the number." };
  if(sameNumber(A, ans) && !sameLetters(A, ans)) return { ok:false, why:"The number is right; check the pronumerals and their indices." };
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : markTyped(f, s.vals[f.base], s.vals[f.base + 1]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    let slip = res.map(r => r.why).find(Boolean);
    /* boxes in the answer: what they say together may be one of the usual mistakes */
    if(!ok && it.frameA && it.slips){
      const B = impliedA(it.frameA, s.fields, s.vals), m = it.slips.find(o => aEq(B, o.A));
      if(m) slip = m.msg;
    }
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE MATHS BOX — an equation editor for a typed answer, like the one in
   Google Docs: ^ (or ↑) goes up into the index, → (or ↓) comes back down.
   What is typed is kept as a list of characters, each low (on the line) or
   up (in the index); s.vals holds it as text ("3a^(2)b"), which readTerm reads.
   A transparent <input> on top of the box takes the keys (and the phone's
   keyboard); the box draws the maths and a caret.
   ===================================================================== */
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0;
  while(i < s.length){
    const ch = s[i];
    if(ch === "^"){
      i++;
      if(s[i] === "("){ const j = s.indexOf(")", i), run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); [...run].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); i = j < 0 ? s.length : j + 1; }
      else { const st = i; if(s[i] === "-" || s[i] === "−") i++; while(i < s.length && /[0-9]/.test(s[i])) i++; [...s.slice(st, i)].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); }
      continue;
    }
    if(ch === "⁻" || SUPS.includes(ch)){ out.push({ c:ch === "⁻" ? "-" : String(SUPS.indexOf(ch)), up:true }); i++; continue; }
    if(/\s/.test(ch)){ i++; continue; }
    out.push({ c:ch, up:false }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].up){ let run = ""; while(i < seq.length && seq[i].up) run += seq[i++].c; t += "^(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
function meChar(ch, i){
  const c = ch.c;
  if(/[a-z]/i.test(c)) return `<span class="mc" data-i="${i}">${LV(c.toLowerCase())}</span>`;
  if(c === "-" || c === "−") return `<span class="mc" data-i="${i}">−</span>`;
  if(c === "*" || c === "×" || c === "·") return `<span class="mc op" data-i="${i}">×</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
/* the maths, with the caret at (pos, up) when caret is true */
function meView(seq, pos, up, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyUp = caret && up && !(seq[pos] && seq[pos].up) && !(seq[pos - 1] && seq[pos - 1].up);
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && !up) h += C;
    if(i === pos && emptyUp) h += `<sup class="meS emp">${C}</sup>`;
    if(i === seq.length) break;
    if(seq[i].up){
      let run = `<sup class="meS">`;
      while(i < seq.length && seq[i].up){ if(i === pos && up) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && up) run += C;
      h += run + `</sup>`;
      if(i === seq.length){ if(i === pos && !up) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();         /* the hidden input → its box */
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, up:false, all:false };
  st.pos = st.seq.length;
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.up, focused()) || (focused() ? "" : "");
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length);
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    box.classList.remove("right", "wrong");
    draw();
    const line = box.closest(".eqLine, .wSol");
    if(line && line.scrollWidth > line.clientWidth + 1) fitEqs();
  }
  const isUp = i => !!(st.seq[i] && st.seq[i].up);
  function clearAll(){ st.seq = []; st.pos = 0; st.up = false; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "^"){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "*" || c === "·") c = "×";
    if(SUPS.includes(c) || c === "⁻"){           /* x² typed straight in: up, then back down */
      st.seq.splice(st.pos, 0, { c:c === "⁻" ? "-" : String(SUPS.indexOf(c)), up:true }); st.pos++; st.up = false; return;
    }
    if(st.up){
      const runStart = !isUp(st.pos - 1);
      const okUp = /[0-9]/.test(c) || (c === "-" && runStart);
      if(!okUp){                                  /* an index is a whole number: anything else comes back down */
        while(isUp(st.pos)) st.pos++;
        st.up = false;
      }
    }
    st.seq.splice(st.pos, 0, { c, up:st.up }); st.pos++;
  }
  function insert(text){
    for(const c of String(text)) typeChar(c);
    commit();
  }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.up && !isUp(st.pos - 1)){ st.up = false; return; }        /* at the start of the index: come back down */
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
    if(st.up && !isUp(st.pos - 1) && !isUp(st.pos)) st.up = !!st.pos;
  }
  function del(){
    if(st.all){ clearAll(); return; }
    if(st.pos >= st.seq.length) return;
    if(!st.up && isUp(st.pos)){ st.up = true; }
    st.seq.splice(st.pos, 1);
  }
  function move(d){
    st.all = false;
    if(d > 0){
      if(st.pos >= st.seq.length){ st.up = false; return; }
      const nx = st.seq[st.pos];
      if(nx.up === st.up){ st.pos++; return; }
      st.up = nx.up;                              /* step into or out of the index */
    } else {
      if(st.pos <= 0){ st.up = false; return; }
      const pv = st.seq[st.pos - 1];
      if(pv.up === st.up){ st.pos--; return; }
      st.up = pv.up;
    }
  }
  function upDown(goUp){
    st.all = false;
    if(goUp){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(st.up){ while(isUp(st.pos)) st.pos++; st.up = false; }
  }
  const api = { insert, move:d => { move(d); draw(); }, upDown:g => { upDown(g); draw(); }, back:() => { back(); commit(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, false, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;                      /* the card's own Enter handler checks */
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowUp:() => upDown(true), ArrowDown:() => upDown(false),
      Home:() => { st.pos = 0; st.up = false; st.all = false; }, End:() => { st.pos = st.seq.length; st.up = false; st.all = false; } }[k];
    if(nav){ e.preventDefault(); nav(); draw(); return; }
    if(k === "Backspace"){ e.preventDefault(); back(); commit(); return; }
    if(k === "Delete"){ e.preventDefault(); del(); commit(); return; }
  });
  inp.addEventListener("beforeinput", e => {
    const t = e.inputType || "";
    if(t === "insertCompositionText") return;
    if(t.startsWith("delete")){ if(e.cancelable) e.preventDefault(); if(t.includes("Forward")) del(); else back(); commit(); return; }
    if(t.startsWith("insert") && e.data != null){ if(e.cancelable){ e.preventDefault(); insert(e.data); } }
  });
  inp.addEventListener("input", () => {             /* anything the browser put in the input anyway (composition, old browsers) */
    if(inp.value){ const x = inp.value; inp.value = ""; insert(x); }
  });
  inp.addEventListener("compositionend", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; draw(); });
  inp.addEventListener("click", e => {             /* put the caret where the box was clicked */
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.up = false; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    const ch = st.seq[best.i];
    st.pos = best.i + (best.after ? 1 : 0); st.up = ch.up;
    draw();
  });
  draw();
  return api;
}
const PW_ICON = `<svg class="kbI" viewBox="0 0 26 22" aria-hidden="true"><rect x="2" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="2" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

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
    if(s.t === "mc" || !it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the factor tiles.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the factor tiles if they help: press Show me.</span>`, "hint");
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
  if(f.t === "num") return `<input class="cell ans${m}" data-v="${f.base}" inputmode="${f.neg ? "text" : "numeric"}" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  const box = (cls, j, ty, label) => `<span class="cell me ${cls}${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${j}" data-ty="${ty}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="${label}"></span>`;
  if(f.t === "term") return box("tmI", f.base, "term", "Your answer. Type ^ to go up into an index, right arrow to come back down");
  return `<span class="fIn">${box("num", f.base, "top", "The top of the answer. Type ^ to go up into an index")}<span class="bar"></span>${box("den", f.base + 1, "bot", "The bottom of the answer, empty if it isn't a fraction")}</span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function typedLetters(it){
  const qq = it.qq; let ls = qq && qq.kind !== "primes" ? lettersOf(qq) : [];
  if(!ls.length) ls = [...new Set((it.lines.concat(it.workLines || []).join(" ").match(/<i class="lv">([a-z])<\/i>/g) || []).map(x => x.slice(14, 15)))].sort();
  return ls.slice(0, 3);
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.workLines) h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  const tf = s.fields.find(f => f.t === "frac" || f.t === "term");
  if(tf && !locked){
    const ls = typedLetters(it), form = tf.form || {};
    const k0 = LV(ls[0] || "x");
    h += `<div class="keys">` + ls.map(l => `<button type="button" class="kb" data-ins="${l}" title="${l}">${LV(l)}</button>`).join("")
      + (ls.length ? `<button type="button" class="kb" data-ins="${ls[0]}²" title="${ls[0]} squared">${k0}²</button><button type="button" class="kb" data-ins="${ls[0]}³" title="${ls[0]} cubed">${k0}³</button>` : "")
      + `<button type="button" class="kb pw" data-ins="^" title="Up into the index (^)" aria-label="Up into the index">${PW_ICON}</button>`
      + (form.primes || form.idx ? `<button type="button" class="kb" data-ins="×" title="Times">×</button>` : "")
      + `<button type="button" class="kb" data-ins="−" title="Minus">−</button>`
      + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back down from the index)" aria-label="Move right">${ARROW_R}</button></div>`;
    const eA = ls[0] || "a", eB = ls[1] || (eA === "b" ? "c" : "b");
    const up = `<kbd class="ui">^</kbd> goes up into the index and <kbd class="ui">→</kbd> comes back down`;
    const hint = form.primes ? `${up}: 2 ^ 3 → × 3 ^ 2 is 2³ × 3²`
      : form.idx ? `${up}: 2 ^ 7 is 2⁷`
      : form.neg ? `${up}. A negative index: ${LV("x")} ^ − 2 is ${LV("x")}⁻², and no fraction`
      : `${up}: 3${LV(eA)} ^ 2 → ${LV(eB)} is 3${LV(eA)}²${LV(eB)}${tf.t === "frac" ? ". The bottom stays empty when the answer isn't a fraction" : ""}`;
    h += `<div class="typeHint">${hint}</div>`;
  } else if(s.fields.some(f => f.t === "num") && !locked){
    h += `<div class="typeHint">${s.fields.some(f => f.neg) ? "Type a whole number (it may be negative)." : "Type a whole number in each box."}</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.workLines ? " isWork" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  preview();
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .wSol").forEach(el => {
    el.style.fontSize = ""; el.classList.remove("split"); el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => [el].concat([...el.querySelectorAll(".wLine")]).some(x => x.scrollWidth > x.clientWidth + 1) || el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
/* what is typed, set out as maths as it is typed */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const f = s.fields.find(x => x.t === "frac" || x.t === "term"); if(!f) return;
  const t = s.vals[f.base], b = f.t === "frac" ? s.vals[f.base + 1] : "";
  if(empty(t) && empty(b)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
  if(empty(t)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">${hf("?", "…")}</span>`; return; }
  const r = readAns(t, b);
  if(r.err){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[r.err] || "?"}</span>`; return; }
  /* show it as typed (index form kept), not simplified */
  const show = (raw) => { const x = readTerm(raw); return x.err ? "?" : (x.sign < 0 ? "−" : "") + tH(x.t); };
  let T = t, B = b; if(String(T).includes("/") && empty(B)){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE">${empty(B) ? show(T) : hf(show(T), show(B))}</span>`;
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    const isBox = inp.classList.contains("meIn");
    if(isBox) makeBox(inp, s);
    inp.addEventListener("focus", () => { lastInput = inp; });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty && nextEmpty.dataset.ty !== "bot"){ nextEmpty.focus(); return; }
      check();
    });
  });
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.dataset.ty ? lastInput : card.querySelector("input[data-ty]:not([readonly])"); return inp ? ME.get(inp) : null; };
  card.querySelectorAll("[data-ins], [data-mv]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const bx = boxNow(); if(!bx) return;
      if(b.dataset.mv) bx.move(+b.dataset.mv); else bx.insert(b.dataset.ins);
      bx.focus(); bx.draw();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;     /* or the next paint restarts a model that was gated at Medium */
  if(!it.mq) return;
  const keep = S.step;
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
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
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 220, 560));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = "";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "il-mult":"Multiplying", "il-div":"Dividing", "il-zero":"The zero index", "il-pow":"Powers of powers, products and fractions",
  "il-neg":"Negative indices", "il-write":"Writing as a power", "il-primes":"Prime factors in index form", "il-index":"Missing indices",
  "il-working":"Completing the working", "il-value":"Checking with numbers", "il-context":"Worded questions", "il-back":"Working backwards",
  "il-mistake":"Spot the mistake", "il-extra":"Changing the base" };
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
function buildLevelList(){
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
$("toolsBtn").addEventListener("click", e => {
  e.stopPropagation();
  const m = $("toolsMenu"), was = m.classList.contains("open");
  m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
});
document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });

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
window.__ILQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markTyped, markNum,
  readAns, readTerm, aEq, slipsOf, solH, modelNext, modelBack, limitStep, HIDE, paintModel, derive, modelTag, qVal, aVal, okQ, ansA, impliedA, Aof, Tm, IT,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
