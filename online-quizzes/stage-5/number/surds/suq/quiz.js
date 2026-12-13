/* =====================================================================
   SURDS: THE SQUARE — STUDENT QUIZZES (2026-12-13)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/surds-quiz/parts/*.js + the teaching tool's maths, steps
   and board (tools/tool-shell/src/surds.html), joined by
   tools/surds-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Five pages, one engine (window.SUQ.scope): Roots and simplify · Add and
   subtract · Multiply, divide and rationalise · Expand · Mixed (2 + 2 + 3
   + 3). Each runs Sweet to Spicy (Stage 5 Path, MA5-IND-P-02).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (the square
   on the grid, the square cut into equal squares, the rods on a number
   line, the rectangle of surd lengths, the area model of the brackets),
   with Show me ▸ / ◀. Before checking it stops short of the answer, so
   the student finishes the thinking; after checking it unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model at all.

   Answers: a maths box (√ goes under the root, → comes back out; r is a
   shortcut for √), a fraction of two boxes for rationalising, whole
   numbers, multiple choice. Marking is EXACT: every answer is read into
   a sum of k√m over a whole number and compared term by term. Only the
   FIRST check scores; Check again lets them fix it; an empty or
   unreadable check, or a nudge (equal but not simplified, like surds not
   collected, a surd left on the bottom, not one root when one root was
   asked for) is free; Next on an unanswered question counts as wrong.
   Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"surds-mixed-student-quiz", title:"Surds: Mixed", short:"Mixed", mastery:"surds-mixed" }, window.SUQ || {});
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
  step:1, pr:1, tw:null, q:null, R:null, speed:1,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", rep:"dot", why:true, check:true, dec:false, mis:false }
};
const genSet = () => ({});
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE.
   The model stops before any step that shows the answer; a mask is only
   needed where a step title before the stop would say it.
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
  /* =====================================================================
     MATHS ("maths" section: a quiz or worksheet can cut from here)
     A surd term is { c, r }: c√r (r = 1 is the whole number c).
     Tab 1: √x is the side of a square of area x (exact, or trapped between squares).
     Tab 2: simplify √n by cutting its square into a k × k grid of equal squares.
     Tab 3: add and subtract: surds as lengths laid end to end.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  function primesOf(n){ const out = []; n = Math.abs(n); for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const isSquare = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  /* n = k² × m with m square-free (the biggest square factor is k²) */
  function sqPart(n){ let k = 1, m = n; for(let f = 2; f * f <= m; f++) while(m % (f * f) === 0){ m /= f * f; k *= f; } return { k, m }; }
  /* the square numbers (bigger than 1) that go into n: [2, 3, 6] for 72 (4, 9, 36) */
  const sqFactors = n => { const out = []; for(let s = 2; s * s <= n; s++) if(n % (s * s) === 0) out.push(s); return out; };
  /* the side of a square of area n to 2 places (a calculator) */
  const dec2 = v => (Math.round(v * 100) / 100).toFixed(2);
  /* a square of area a² + b² drawn exactly on dot paper: a tilted square inside an (a + b) square */
  const ABS = { 2:[1, 1], 5:[2, 1], 8:[2, 2], 10:[3, 1], 13:[3, 2], 17:[4, 1], 18:[3, 3], 20:[4, 2], 26:[5, 1], 29:[5, 2] };

  /* ---------------- terms (tab 3) ---------------- */
  /* a term as typed: { s:+1 or −1, c, r }. Simplified: k√m */
  function simpTerm(t){ const p = sqPart(t.r); return { s:t.s, c:t.c, r:t.r, k:t.c * p.k, m:p.m, need:p.k > 1 }; }
  /* collect like surds: one group per m, in the order they first appear */
  function collect(ts){
    const groups = [];
    ts.forEach((t, i) => { let g = groups.find(x => x.m === t.m); if(!g){ g = { m:t.m, sum:0, idx:[] }; groups.push(g); } g.sum += t.s * t.k; g.idx.push(i); });
    const res = groups.filter(g => g.sum !== 0).map(g => ({ c:g.sum, m:g.m }));
    return { groups, res };
  }
  const termVal = t => t.s * t.c * Math.sqrt(t.r);

  /* ---------------- making questions ---------------- */
  const KINDS = {
    1:[["mix", "A mix"], ["sq", "A square number: a whole-number side"], ["between", "Not a square: between two whole numbers"], ["exact", "Drawn exactly on dot paper"], ["undo", "Square it back: (√x)² = x"], ["edge", "√0, √(−9) and the positive root"]],
    2:[["mix", "A mix"], ["simp", "Simplify: the biggest square first"], ["steps", "Simplify in two cuts"], ["entire", "Back to one root: 3√5 = √45"], ["none", "Already as simple as it gets"]],
    3:[["mix", "A mix"], ["like", "Like surds: 3√2 + 5√2"], ["simp", "Simplify first: √8 + √18"], ["part", "Some like, some not"], ["unlike", "Unlike: √2 + √3 isn't √5"]],
    4:[["mix", "A mix"], ["mul", "Multiply: √2 × √3"], ["coef", "With whole numbers: 2√3 × 4√5"], ["div", "Divide: 6√10 ÷ 2√5"], ["rat", "Rationalise: 5/√2"], ["half", "1/√2 = √2/2 on the drawing"]],
    5:[["mix", "A mix"], ["one", "One bracket: √3(√6 + 2)"], ["two", "Two brackets: (2 + √3)(1 + √3)"], ["psq", "Perfect squares: (√5 + 2)²"], ["dos", "Difference of squares: (√7 − 2)(√7 + 2)"]]
  };
  const SHORT = { sq:"square number", between:"between squares", exact:"dot paper", undo:"square it back", edge:"0 and negatives", simp:"simplify", steps:"two cuts", entire:"one root", none:"simplest", like:"like surds", part:"some like", unlike:"unlike surds",
    mul:"multiply", coef:"whole numbers", div:"divide", rat:"rationalise", half:"on the drawing", one:"one bracket", two:"two brackets", psq:"perfect square", dos:"difference of squares" };
  const NONSQ = []; for(let n = 2; n <= 99; n++) if(!isSquare(n)) NONSQ.push(n);
  const SIMP = []; for(let n = 8; n <= 200; n++){ const p = sqPart(n); if(p.k >= 2 && p.k <= 8 && p.m >= 2 && p.m <= 7) SIMP.push(n); }
  const STEPS = [32, 48, 80, 96, 112, 72, 108, 180, 128, 192];
  const NONE = [6, 10, 14, 15, 21, 22, 26, 30, 33, 35, 42, 7, 11, 13];
  const SQF = [2, 3, 5, 6, 7];
  function makeQ(set, tab, kind){
    if(kind === "mix"){
      kind = tab === 1 ? wpick([["sq", 2], ["between", 3.5], ["exact", 2], ["undo", 1.5], ["edge", 1]]) :
        tab === 2 ? wpick([["simp", 4], ["steps", 2], ["entire", 2], ["none", 1]]) :
        tab === 3 ? wpick([["like", 2], ["simp", 4], ["part", 2], ["unlike", 1.5]]) :
        tab === 4 ? wpick([["mul", 2.5], ["coef", 2.5], ["div", 2], ["rat", 3.5], ["half", .5]]) :
        wpick([["one", 2.5], ["two", 3], ["psq", 2], ["dos", 1.5]]);
    }
    if(tab === 4) return makeQ4(kind);
    if(tab === 5) return makeQ5(kind);
    if(tab === 1){
      if(kind === "sq") return { tab:1, kind, n:rnd(2, 12) ** 2 };
      if(kind === "between") return { tab:1, kind, n:Math.random() < .7 ? pick(NONSQ.filter(n => n <= 50)) : pick(NONSQ) };
      if(kind === "exact") return { tab:1, kind, n:+pick(Object.keys(ABS)) };
      if(kind === "undo") return { tab:1, kind, n:pick([2, 3, 5, 6, 7, 10, 11, 13]) };
      return { tab:1, kind:"edge", n:pick([4, 9, 16, 25, 36, 49]) };
    }
    if(tab === 2){
      if(kind === "simp") return { tab:2, kind, n:pick(SIMP) };
      if(kind === "steps"){ const n = pick(STEPS), k = sqPart(n).k, ds = []; for(let d = 2; d < k; d++) if(k % d === 0) ds.push(d); return { tab:2, kind, n, s0:pick(ds) }; }
      if(kind === "entire"){ for(let i = 0; i < 40; i++){ const c = rnd(2, 5), r = pick(SQF); if(c * c * r <= 200) return { tab:2, kind, c, r }; } return { tab:2, kind, c:3, r:5 }; }
      return { tab:2, kind:"none", n:pick(NONE) };
    }
    const T = (s, c, r) => ({ s, c, r });
    if(kind === "like"){
      const m = pick(SQF), n = Math.random() < .3 ? 3 : 2;
      for(let i = 0; i < 60; i++){
        const ts = [T(1, rnd(1, 7), m)];
        for(let j = 1; j < n; j++) ts.push(T(Math.random() < .45 ? -1 : 1, rnd(1, 6), m));
        const tot = ts.reduce((a, t) => a + t.s * t.c, 0);
        if(tot >= 1 && tot <= 12 && ts.some(t => t.c > 1) && !(n === 2 && ts[1].s < 0 && ts[1].c === ts[0].c)) return { tab:3, kind, terms:ts };
      }
      return { tab:3, kind, terms:[T(1, 3, m), T(1, 5, m)] };
    }
    if(kind === "simp"){
      const m = pick([2, 2, 3, 3, 5]);
      for(let i = 0; i < 80; i++){
        const n = Math.random() < .25 ? 3 : 2, ks = [], ts = [];
        for(let j = 0; j < n; j++){
          const k = rnd(1, m === 2 ? 6 : m === 3 ? 5 : 4), sim = Math.random() < .3 && k > 1;
          ts.push(sim ? T(j && Math.random() < .4 ? -1 : 1, k, m) : T(j && Math.random() < .4 ? -1 : 1, 1, k * k * m)); ks.push(k);
        }
        const tot = ts.reduce((a, t, j) => a + t.s * ks[j], 0), need = ts.filter(t => sqPart(t.r).k > 1).length;
        if(need >= 1 && ts.some((t, j) => ks[j] > 1 && sqPart(t.r).k > 1) && tot >= 1 && tot <= 12 && new Set(ts.map(t => t.c + "_" + t.r)).size === ts.length) return { tab:3, kind, terms:ts };
      }
      return { tab:3, kind, terms:[T(1, 1, 8), T(1, 1, 18)] };
    }
    if(kind === "part"){
      for(let i = 0; i < 80; i++){
        const m1 = pick([2, 3]), m2 = pick(SQF.filter(x => x !== m1)), k = rnd(2, 3);
        const a = Math.random() < .6 ? T(1, 1, k * k * m1) : T(1, k, m1), b = T(1, 1, m2), c = T(Math.random() < .3 ? -1 : 1, rnd(1, 2), m1);
        const ts = Math.random() < .5 ? [a, b, c] : [a, c, b];
        const tot = (a.c * sqPart(a.r).k) + c.s * c.c;
        if(tot >= 1 && !(c.s < 0 && ts[1] === c)) return { tab:3, kind, terms:ts };
      }
      return { tab:3, kind, terms:[T(1, 1, 8), T(1, 1, 3), T(1, 1, 2)] };
    }
    const pr = pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 6], [2, 6]]);
    return { tab:3, kind:"unlike", terms:[T(1, 1, pr[0]), T(1, 1, pr[1])] };
  }
  /* is a question one the tool can draw? (used for Your own) */
  function okQ(q){
    if(q.tab === 4) return okQ4(q);
    if(q.tab === 5) return okQ5(q);
    if(q.tab === 1){
      if(q.kind === "edge") return { ok:true };
      if(q.kind === "undo") return q.n >= 2 && q.n <= 30 && !isSquare(q.n) ? { ok:true } : { ok:false, why:q.n > 30 ? "undoBig" : "undoSq" };
      if(!(q.n >= 1 && q.n <= 400)) return { ok:false, why:"range1" };
      if(q.kind === "between" && q.n > 200) return { ok:false, why:"range1b" };
      return { ok:true };
    }
    if(q.tab === 2){
      if(q.kind === "entire") return q.c >= 2 && q.c <= 8 && q.r >= 2 && q.c * q.c * q.r <= 400 && sqPart(q.r).k === 1 ? { ok:true } : { ok:false, why:q.c < 2 ? "entire1" : sqPart(q.r).k > 1 ? "entireSimp" : "entireBig" };
      if(!(q.n >= 2 && q.n <= 400)) return { ok:false, why:"range2" };
      if(isSquare(q.n)) return { ok:false, why:"square" };
      if(sqPart(q.n).k > 10) return { ok:false, why:"range2" };
      return { ok:true };
    }
    if(!q.terms || !q.terms.length) return { ok:false, why:"empty" };
    if(q.terms.length > 4) return { ok:false, why:"many" };
    for(const t of q.terms){ if(t.r < 2 || t.r > 300 || t.c < 1 || t.c > 12) return { ok:false, why:"size" }; if(isSquare(t.r)) return { ok:false, why:"whole" }; }
    const ts = q.terms.map(simpTerm);
    if(ts.some(t => t.k > 15) || ts.reduce((a, t) => a + t.k, 0) > 30) return { ok:false, why:"size" };
    return { ok:true };
  }
  /* the kind a typed sum of surds is */
  function kind3(terms){
    const ts = terms.map(simpTerm), ms = new Set(ts.map(t => t.m));
    if(ms.size === ts.length) return "unlike";
    if(ms.size > 1) return "part";
    return ts.some(t => t.need) ? "simp" : "like";
  }
  /* everything the steps and the board need, worked out once */
  function derive(q){
    if(q.tab === 4) return derive4(q);
    if(q.tab === 5) return derive5(q);
    if(q.tab === 1){
      const n = q.n;
      if(q.kind === "edge") return { n, s:Math.sqrt(n) };
      const a0 = Math.floor(Math.sqrt(n));
      return { n, a0, s:Math.sqrt(n), sq:isSquare(n), ab:ABS[n] || null, d2:dec2(Math.sqrt(n)) };
    }
    if(q.tab === 2){
      if(q.kind === "entire"){ const n = q.c * q.c * q.r; return { n, k:q.c, m:q.r, sqf:sqFactors(n), d2:dec2(Math.sqrt(n)) }; }
      const p = sqPart(q.n);
      return { n:q.n, k:p.k, m:p.m, sqf:sqFactors(q.n), s0:q.s0 || 0, s1:q.s0 ? p.k / q.s0 : 0, d2:dec2(Math.sqrt(q.n)), primes:primesOf(q.n) };
    }
    const ts = q.terms.map(simpTerm), C = collect(ts);
    const pos = ts.filter(t => t.s > 0), neg = ts.filter(t => t.s < 0);
    const lenP = pos.reduce((a, t) => a + t.c * Math.sqrt(t.r), 0), lenN = neg.reduce((a, t) => a + t.c * Math.sqrt(t.r), 0);
    return { ts, groups:C.groups, res:C.res, val:ts.reduce((a, t) => a + termVal(t), 0), lenP, lenN, need:ts.some(t => t.need), multi:C.groups.length > 1,
      hasNeg:neg.length > 0 };
  }

  /* =====================================================================
     TAB 4: multiply and divide. A surd { c, r } is c√r (r = 1: the whole number c).
     × : two lengths make an area (a rectangle cut into cells of √a by √b).
     ÷ : an area and one side; the other side is the answer.
     Rationalise: multiply top and bottom by √b, and the pair √b × √b is the square of area b.
     ===================================================================== */
  const SQF4 = [2, 3, 5, 6, 7];
  const mono = (c, r) => ({ c, r });
  /* c√r simplified: { c, m } (m = 1 is a whole number) */
  const simpCR = (c, r) => { const p = sqPart(r); return { c:c * p.k, m:p.m, k:p.k }; };
  function makeQ4(kind){
    if(kind === "mul"){
      const roll = Math.random();
      if(roll < .18){ const a = pick([2, 3, 5, 6, 7, 10]); return { tab:4, kind, x:mono(1, a), y:mono(1, a) }; }
      const P = roll < .6 ? [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7], [3, 10], [2, 11], [5, 6], [2, 15], [3, 11], [6, 7]] :
        [[6, 3], [2, 6], [10, 5], [3, 15], [6, 10], [2, 10], [7, 14], [6, 15], [3, 6], [5, 15], [2, 14], [10, 15], [3, 12], [2, 18]];
      const p = pick(P), sw = Math.random() < .5;
      return { tab:4, kind, x:mono(1, sw ? p[1] : p[0]), y:mono(1, sw ? p[0] : p[1]) };
    }
    if(kind === "coef"){
      for(let i = 0; i < 80; i++){
        const one = Math.random() < .2, k = one && Math.random() < .5 ? 1 : rnd(2, 4), m = one && k !== 1 ? 1 : rnd(2, 4);
        const a = pick(SQF4), roll = Math.random();
        const nd = SQF4.filter(x => x !== a && sqPart(x * a).k > 1);
        const b = roll < .3 ? a : roll < .68 || !nd.length ? pick(SQF4.filter(x => x !== a && sqPart(x * a).k === 1)) : pick(nd);
        if(k * Math.sqrt(a) > 8.5 || m * Math.sqrt(b) > 6.6 || (k === 1 && m === 1)) continue;
        return { tab:4, kind, x:mono(k, a), y:mono(m, b) };
      }
      return { tab:4, kind, x:mono(2, 3), y:mono(4, 5) };
    }
    if(kind === "div"){
      for(let i = 0; i < 80; i++){
        const c = rnd(1, 3), n = rnd(1, 3), b = pick(SQF4);
        const whole = c === 1 && n === 1 && Math.random() < .3;
        const ds = SQF4.filter(x => x !== b && sqPart(x * b).k === 1);
        const d = whole ? pick([4, 9]) : pick(ds);
        if(c * Math.sqrt(b) > 6.6 || n * Math.sqrt(d) > 5.6) continue;
        if(c === 1 && n === 1 && !whole && Math.random() < .5) continue;
        return { tab:4, kind, x:mono(c * n, b * d), y:mono(c, b) };
      }
      return { tab:4, kind, x:mono(6, 10), y:mono(2, 5) };
    }
    if(kind === "rat"){
      for(let i = 0; i < 80; i++){
        const b = pick(SQF4), roll = Math.random();
        let x, y;
        if(roll < .42){ x = mono(pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21]), 1); y = mono(1, b); }
        else if(roll < .66){ x = mono(rnd(1, 12), 1); y = mono(rnd(2, 3), b); }
        else { const r1 = pick(SQF4.concat([10, 11]).filter(v => v !== b && v % b !== 0)); x = mono(rnd(1, 3), r1); y = mono(rnd(1, 3), b); }
        const D = derive4({ tab:4, kind, x, y });
        if(D.res.c > 40 || D.res.d > 40) continue;
        return { tab:4, kind, x, y };
      }
      return { tab:4, kind, x:mono(5, 1), y:mono(1, 2) };
    }
    return { tab:4, kind:"half", x:mono(1, 1), y:mono(1, 2) };
  }
  function okQ4(q){
    const { x, y } = q;
    if(!x || !y) return { ok:false, why:"empty4" };
    if(x.c < 1 || y.c < 1 || x.c > 40 || y.c > 12) return { ok:false, why:"size4" };
    if(y.r > 1 && isSquare(y.r)) return { ok:false, why:"sqRoot" };
    if(x.r > 1 && isSquare(x.r) && q.kind !== "div") return { ok:false, why:"sqRoot" };
    if(x.r > 80 || y.r > 80) return { ok:false, why:"size4" };
    if(q.kind === "mul" || q.kind === "coef"){
      if(x.r === 1 && y.r === 1) return { ok:false, why:"whole4" };
      if(x.c * Math.sqrt(x.r) > 11 || y.c * Math.sqrt(y.r) > 9) return { ok:false, why:"big4" };
      return { ok:true };
    }
    if(q.kind === "div"){
      if(x.c % y.c || x.r % y.r) return { ok:false, why:"divRat" };
      const n = x.c / y.c, d = x.r / y.r;
      if(y.c * Math.sqrt(y.r) > 9 || n * Math.sqrt(d) > 8) return { ok:false, why:"big4" };
      return { ok:true };
    }
    if(y.r === 1) return { ok:false, why:"botWhole" };
    if(x.r > 1 && x.r % y.r === 0) return { ok:false, why:"ratDiv" };
    return { ok:true };
  }
  function derive4(q){
    const { x, y } = q, k = q.kind;
    if(k === "mul" || k === "coef"){
      const P = x.c * y.c, Q = x.r * y.r, s = simpCR(P, Q), cell = simpCR(1, Q);
      return { x, y, P, Q, same:x.r === y.r && x.r > 1, res:{ c:s.c, m:s.m }, cell, need:cell.k > 1 && !(x.r === y.r),
        val:x.c * Math.sqrt(x.r) * y.c * Math.sqrt(y.r), wid:x.c * Math.sqrt(x.r), hei:y.c * Math.sqrt(y.r), cells:x.c * y.c };
    }
    if(k === "div"){
      const n = x.c / y.c, d = x.r / y.r, s = simpCR(n, d);
      return { x, y, n, d, res:{ c:s.c, m:s.m }, dk:sqPart(d).k, val:x.c * Math.sqrt(x.r) / (y.c * Math.sqrt(y.r)),
        wid:y.c * Math.sqrt(y.r), hei:n * Math.sqrt(d), cells:x.c, cols:y.c, rows:n };
    }
    /* rationalise (and half): x / y = (a√r1)/(c√b) */
    const a = x.c, r1 = x.r, c = y.c, b = y.r;
    const top = simpCR(a, r1 * b), den = c * b, g = gcd(top.c, den);
    return { x, y, a, r1, c, b, top, den, g, res:{ c:top.c / g, m:top.m, d:den / g }, needS:top.k > 1, needF:g > 1,
      val:a * Math.sqrt(r1) / (c * Math.sqrt(b)) };
  }

  /* =====================================================================
     TAB 5: expand. A term { s, c, r }: ± c√r (r = 1: a whole number).
     The brackets are the sides of a rectangle (lengths to scale); each cell is a product.
     ===================================================================== */
  const SQF5 = [2, 3, 5, 6, 7, 10];
  const tm = (s, c, r) => ({ s, c, r });
  const lenOf = t => t.c * Math.sqrt(t.r);
  const sameT = (p, q) => p.s === q.s && p.c === q.c && p.r === q.r;
  function makeQ5(kind){
    for(let i = 0; i < 120; i++){
      let A, B;
      if(kind === "one"){
        const r = pick(SQF4), c = Math.random() < .3 ? rnd(2, 3) : 1, roll = Math.random();
        const r2 = roll < .3 ? r : roll < .62 ? pick(SQF5.filter(v => v !== r && sqPart(v * r).k > 1).concat([r])) : pick(SQF5.filter(v => v !== r && sqPart(v * r).k === 1));
        const surd = tm(1, Math.random() < .2 ? 2 : 1, r2), whole = tm(Math.random() < .4 ? -1 : 1, rnd(1, 5), 1);
        A = [tm(1, c, r)];
        B = Math.random() < .6 ? [surd, whole] : [tm(1, whole.c, 1), tm(Math.random() < .4 ? -1 : 1, surd.c, r2)];
      } else if(kind === "two"){
        const r = pick(SQF4), same = Math.random() < .7, r2 = same ? r : pick(SQF4.filter(v => v !== r));
        const a1 = tm(1, rnd(1, 4), 1), b1 = tm(Math.random() < .3 ? -1 : 1, Math.random() < .25 ? 2 : 1, r);
        const a2 = tm(1, rnd(1, 4), 1), b2 = tm(Math.random() < .4 ? -1 : 1, Math.random() < .25 ? 2 : 1, r2);
        A = Math.random() < .7 ? [a1, b1] : [tm(1, b1.c, r), tm(b1.s, a1.c, 1)];
        B = Math.random() < .7 ? [a2, b2] : [tm(1, b2.c, r2), tm(b2.s, a2.c, 1)];
      } else if(kind === "psq"){
        const r = pick(SQF4), roll = Math.random(), sg = Math.random() < .4 ? -1 : 1;
        if(roll < .45) A = [tm(1, 1, r), tm(sg, rnd(1, 4), 1)];
        else if(roll < .7) A = [tm(1, rnd(1, 4), 1), tm(sg, 1, r)];
        else if(roll < .88){ const r2 = pick(SQF4.filter(v => v !== r)); A = [tm(1, 1, r), tm(sg, 1, r2)]; }
        else A = [tm(1, 2, r), tm(sg, rnd(1, 3), 1)];
        B = A.map(t => Object.assign({}, t));
      } else {
        const r = pick(SQF4.concat([10, 11])), roll = Math.random();
        if(roll < .5){ const a = rnd(1, 4); A = [tm(1, 1, r), tm(1, a, 1)]; B = [tm(1, 1, r), tm(-1, a, 1)]; }
        else if(roll < .7){ const a = rnd(1, 4); A = [tm(1, a, 1), tm(1, 1, r)]; B = [tm(1, a, 1), tm(-1, 1, r)]; }
        else if(roll < .88){ const r2 = pick(SQF4.filter(v => v !== r && v < r)); if(!r2) continue; A = [tm(1, 1, r), tm(1, 1, r2)]; B = [tm(1, 1, r), tm(-1, 1, r2)]; }
        else { const a = rnd(1, 3); A = [tm(1, 2, pick(SQF4)), tm(1, a, 1)]; B = [A[0], tm(-1, a, 1)].map(t => Object.assign({}, t)); }
        if(Math.random() < .5){ const t = A; A = B; B = t; }
        if(A[0].s < 0) continue;
      }
      const q = { tab:5, kind, A, B };
      if(!okQ5(q).ok) continue;
      /* every bracket is a length, so its value is positive (√7 − 2, never √2 − 2) */
      if(A.reduce((s, t) => s + t.s * lenOf(t), 0) <= .2 || B.reduce((s, t) => s + t.s * lenOf(t), 0) <= .2) continue;
      const R = derive5(q);
      if(kind === "two" && (R.allWhole || sameT(A[0], B[0]) && sameT(A[1], B[1]))) continue;
      if(kind === "one" && R.res.length < 2 && Math.random() < .7) continue;
      return q;
    }
    return { tab:5, kind:"two", A:[tm(1, 2, 1), tm(1, 1, 3)], B:[tm(1, 1, 1), tm(1, 1, 3)] };
  }
  function okQ5(q){
    const { A, B } = q;
    if(!A || !B || !A.length || !B.length) return { ok:false, why:"empty5" };
    if(A.length > 2 || B.length > 2 || A.length + B.length < 3) return { ok:false, why:"shape5" };
    for(const t of A.concat(B)){
      if(t.c < 1 || t.c > 9) return { ok:false, why:"size5" };
      if(t.r > 1 && isSquare(t.r)) return { ok:false, why:"sqRoot" };
      if(t.r > 1 && sqPart(t.r).k > 1) return { ok:false, why:"simpFirst" };
      if(t.r > 30) return { ok:false, why:"size5" };
    }
    if(A[0].s < 0 && A.length > 1) return { ok:false, why:"lead5" };
    if(!A.concat(B).some(t => t.r > 1)) return { ok:false, why:"noSurd5" };
    const wA = A.reduce((s, t) => s + lenOf(t), 0), wB = B.reduce((s, t) => s + lenOf(t), 0);
    if(Math.max(wA, wB) > 11 || Math.min(wA, wB) > 8) return { ok:false, why:"big5" };
    return { ok:true };
  }
  /* a cell: the product of a term on the top and a term on the side */
  function cellOf(p, q){
    const s = p.s * q.s, c = p.c * q.c, r = p.r * q.r, sp = sqPart(r);
    const type = p.r === 1 && q.r === 1 ? "whole" : p.r === 1 || q.r === 1 ? "times" : p.r === q.r ? "square" : "prod";
    return { s, c, r, k:c * sp.k, m:sp.m, type, need:type === "prod" && sp.k > 1, val:s * c * Math.sqrt(r), p, q };
  }
  function derive5(q){
    const { A, B } = q;
    /* FOIL order: each term of A times each term of B */
    const cells = [];
    A.forEach((p, i) => B.forEach((t, j) => cells.push(Object.assign(cellOf(p, t), { i, j }))));
    const groups = [];
    cells.forEach((c, n) => { let g = groups.find(x => x.m === c.m); if(!g){ g = { m:c.m, sum:0, idx:[] }; groups.push(g); } g.sum += c.s * c.k; g.idx.push(n); });
    const res = groups.filter(g => g.sum !== 0).map(g => ({ c:g.sum, m:g.m }));
    /* the grid: the bracket with two terms along the top */
    const topA = A.length > 1;
    const cols = topA ? A : B, rows = topA ? B : A;
    const at = (ci, ri) => cells.find(c => topA ? (c.i === ci && c.j === ri) : (c.j === ci && c.i === ri));
    const val = A.reduce((s, t) => s + t.s * lenOf(t), 0) * B.reduce((s, t) => s + t.s * lenOf(t), 0);
    return { A, B, cells, groups, res, topA, cols, rows, at, val, need:cells.some(c => c.need), sqC:cells.filter(c => c.type === "square"),
      allWhole:res.every(g => g.m === 1), wid:cols.reduce((s, t) => s + lenOf(t), 0), hei:rows.reduce((s, t) => s + lenOf(t), 0),
      cancel:groups.some(g => g.sum === 0 && g.idx.length > 1) };
  }
  /* the kind a typed product of brackets is */
  function kind5(A, B){
    if(A.length === 1 || B.length === 1) return "one";
    if(A.length === B.length && A.every((t, i) => sameT(t, B[i]))) return "psq";
    const R = derive5({ A, B });
    if(R.allWhole && R.cancel) return "dos";
    return "two";
  }

  /* ---------------- maths as HTML ---------------- */
  const LV = l => `<i class="lv">${l}</i>`;
  const MX = h => `<span class="mx">${h}</span>`;
  const RAD = (x, idx) => `<span class="rad">${idx ? `<span class="rix">${idx}</span>` : ""}<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const neg = s => String(s).replace(/^-/, "−");
  const SUP = (x, p) => `${x}<span class="sp">${p == null ? 2 : p}</span>`;
  /* c√m as HTML (m = 1: just c); sign:true writes a leading "+" or "−" for a term after the first */
  function surdH(c, m, first){
    const a = Math.abs(c), sg = c < 0 ? "−" : "";
    const body = m === 1 ? String(a) : (a === 1 ? "" : a) + RAD(m);
    if(first) return sg + body;
    return `<span class="op">${c < 0 ? "−" : "+"}</span>${body}`;
  }
  const surdT = (c, m) => (c < 0 ? "−" : "") + (m === 1 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? "" : Math.abs(c)) + "√" + m);
  /* a typed term (s, c, r) */
  const termH = (t, i) => surdH(t.s * t.c, t.r, i === 0);
  const termsH = ts => ts.map((t, i) => termH(t, i)).join("");
  const termsT = ts => ts.map((t, i) => (i ? (t.s < 0 ? " − " : " + ") : (t.s < 0 ? "−" : "")) + (t.c === 1 ? "" : t.c) + "√" + t.r).join("");
  const simpH = ts => ts.map((t, i) => surdH(t.s * t.k, t.m, i === 0)).join("");
  const resH = res => res.length ? res.map((g, i) => surdH(g.c, g.m, i === 0)).join("") : "0";
  const resT = res => res.length ? res.map((g, i) => (i ? (g.c < 0 ? " − " : " + ") : (g.c < 0 ? "−" : "")) + (Math.abs(g.c) === 1 && g.m !== 1 ? "" : Math.abs(g.c)) + (g.m === 1 ? "" : "√" + g.m)).join("") : "0";
  const FR = (t, b) => `<span class="fr"><span class="fn">${t}</span><span class="fd">${b}</span></span>`;
  /* tab 4: c√r as HTML and text (r = 1: the whole number) */
  const crH = t => t.r === 1 ? String(t.c) : (t.c === 1 ? "" : t.c) + RAD(t.r);
  const crT = t => t.r === 1 ? String(t.c) : (t.c === 1 ? "" : t.c) + "√" + t.r;
  /* a fraction N√m / D (D = 1: no fraction) */
  const qfH = (c, m, d) => { const top = m === 1 ? String(c) : (c === 1 ? "" : c) + RAD(m); return d === 1 ? top : FR(top, String(d)); };
  const qfT = (c, m, d) => { const top = m === 1 ? String(c) : (c === 1 ? "" : c) + "√" + m; return d === 1 ? top : (m === 1 || c === 1 ? top : "(" + top + ")") + "/" + d; };
  /* tab 5: a signed term, and a bracket of them */
  const tH = (t, first) => { const body = t.r === 1 ? String(t.c) : (t.c === 1 ? "" : t.c) + RAD(t.r); return first ? (t.s < 0 ? "−" : "") + body : `<span class="op">${t.s < 0 ? "−" : "+"}</span>${body}`; };
  const tT = (t, first) => { const body = t.r === 1 ? String(t.c) : (t.c === 1 ? "" : t.c) + "√" + t.r; return first ? (t.s < 0 ? "−" : "") + body : (t.s < 0 ? " − " : " + ") + body; };
  const brH = T => T.length === 1 ? tH(T[0], true) : "(" + T.map((t, i) => tH(t, !i)).join("") + ")";
  const brT = T => T.length === 1 ? tT(T[0], true) : "(" + T.map((t, i) => tT(t, !i)).join("") + ")";
  function q5H(q){ const psq = q.kind === "psq"; return psq ? brH(q.A) + '<span class="sp">2</span>' : brH(q.A) + brH(q.B); }
  function q5T(q){ return q.kind === "psq" ? brT(q.A) + "²" : brT(q.A) + brT(q.B); }
  function qText(q){
    if(q.tab === 4) return q.kind === "mul" || q.kind === "coef" ? `${crT(q.x)} × ${crT(q.y)}` : q.kind === "div" ? `${crT(q.x)} ÷ ${crT(q.y)}` : `${q.x.r === 1 || q.x.c === 1 ? crT(q.x) : "(" + crT(q.x) + ")"}/${q.y.c === 1 ? crT(q.y) : "(" + crT(q.y) + ")"}`;
    if(q.tab === 5) return q5T(q);
    if(q.tab === 1) return q.kind === "undo" ? `(√${q.n})²` : q.kind === "edge" ? `√${q.n}, √0, √(−${q.n})` : `√${q.n}`;
    if(q.tab === 2) return q.kind === "entire" ? `${q.c}√${q.r}` : `√${q.n}`;
    return termsT(q.terms);
  }
  function qH(q){
    if(q.tab === 4) return q.kind === "mul" || q.kind === "coef" ? `${crH(q.x)}<span class="op">×</span>${crH(q.y)}` : q.kind === "div" ? `${crH(q.x)}<span class="op">÷</span>${crH(q.y)}` : FR(crH(q.x), crH(q.y));
    if(q.tab === 5) return q5H(q);
    if(q.tab === 1){
      if(q.kind === "undo") return `(${RAD(q.n)})${'<span class="sp">2</span>'}`;
      if(q.kind === "edge") return `${RAD(q.n)}<span class="qc">,</span> ${RAD(0)}<span class="qc">,</span> ${RAD("−" + q.n)}`;
      return RAD(q.n);
    }
    if(q.tab === 2) return q.kind === "entire" ? surdH(q.c, q.r, true) : RAD(q.n);
    return termsH(q.terms);
  }
  /* the answer, written as it ends up */
  function ansH(q, R){
    if(q.tab === 4) return q.kind === "rat" || q.kind === "half" ? qfH(R.res.c, R.res.m, R.res.d) : qfH(R.res.c, R.res.m, 1);
    if(q.tab === 5) return resH(R.res);
    if(q.tab === 1){
      if(q.kind === "undo") return String(R.n);
      if(q.kind === "edge") return String(Math.round(R.s));
      return R.sq ? String(Math.round(R.s)) : RAD(R.n);
    }
    if(q.tab === 2){
      if(q.kind === "entire") return RAD(R.n);
      if(q.kind === "none") return RAD(R.n);
      return surdH(R.k, R.m, true);
    }
    return resH(R.res);
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, k = q.kind, ids = ["card"];
    if(q.tab === 1){
      if(k === "sq") ids.push("area", "count", "side");
      else if(k === "between"){ ids.push("area", "in", "out", "side", "surd"); if(S.set.check) ids.push("check"); if(S.set.dec) ids.push("dec"); }
      else if(k === "exact"){ ids.push("big", "tilt", "side", "between"); if(S.set.check) ids.push("check"); if(S.set.dec) ids.push("dec"); }
      else if(k === "undo") ids.push("square", "area", "other");
      else ids.push("pos", "zero", "neg");
    } else if(q.tab === 2){
      if(k === "simp"){ ids.push("big", "sqf", "cut", "piece", "side"); if(S.set.why) ids.push("why"); if(S.set.check) ids.push("check"); if(S.set.dec) ids.push("dec"); }
      else if(k === "steps"){ ids.push("big", "sqf", "cut1", "again", "piece", "side"); if(S.set.why) ids.push("why"); if(S.set.check) ids.push("check"); }
      else if(k === "entire"){ ids.push("grid", "side", "area", "root"); if(S.set.why) ids.push("why"); if(S.set.check) ids.push("check"); }
      else ids.push("big", "sqf", "try");
    } else if(q.tab === 4){
      if(k === "mul"){ if(R.same) ids.push("rect", "square"); else { ids.push("rect", "sq", "pair", "side"); if(R.need) ids.push("simp"); } }
      else if(k === "coef"){ ids.push("rect", "cut", "cell"); if(S.set.why && !R.same) ids.push("why"); ids.push("tot"); if(R.need) ids.push("simp"); }
      else if(k === "div"){ ids.push("rect"); if(R.cells > 1) ids.push("cells"); ids.push("cell", "side"); if(S.set.why) ids.push("why"); if(S.set.check) ids.push("check"); }
      else if(k === "rat"){ ids.push("frac", "one", "times", "pair"); if(R.r1 > 1) ids.push("top"); if(R.needS || R.needF) ids.push("simp"); }
      else ids.push("unit", "diag", "mid", "side1", "side2", "same");
      if(S.set.dec && k !== "half") ids.push("dec");
    } else if(q.tab === 5){
      ids.push("sides", "cut", "cells");
      if(R.need) ids.push("simp");
      ids.push("collect");
      if(S.set.why && (k === "psq" || k === "dos")) ids.push("why");
      if(S.set.dec) ids.push("dec");
    } else {
      ids.push("rods");
      if(k === "unlike") ids.push("cmp", "tri", "keep");
      else {
        if(R.need) ids.push("split");
        if(R.multi) ids.push("group");
        ids.push("count", "join");
      }
      if(S.set.dec) ids.push("dec");
    }
    if(S.set.mis && misOf(q, R)) ids.push("mis");
    ids.push("ans");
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

  /* the tempting mistake for a question (or null): h for the working, say for the step */
  function misOf(q, R){
    const k = q.kind;
    if(q.tab === 1){
      if(k === "sq" || k === "between"){ const h = R.n / 2, h2 = +(h * h).toFixed(2); return { h:`${RAD(R.n)} = ${String(h).replace(".", ".")}`, t:String(h), toks:[{ rad:String(R.n) }, " = " + h], say:`${MX(RAD(R.n))} isn't ${R.n} ÷ 2 = ${h}: ${MX(`${h}² = ${h2}`)}, not ${R.n}. Square rooting isn't halving.` }; }
      if(k === "undo") return { h:`(${RAD(R.n)})<span class="sp">2</span> = ${R.n * R.n}`, t:String(R.n * R.n), toks:["(", { rad:String(R.n) }, ")", { sup:"2" }, " = " + R.n * R.n], say:`${MX(`(${RAD(R.n)})²`)} isn't ${R.n * R.n}: that would be ${MX(`${R.n}²`)}. The side ${MX(RAD(R.n))} squared gives back the area, ${R.n}.` };
      return null;
    }
    if(q.tab === 2){
      if(k === "simp") return { h:`${R.k * R.k}${RAD(R.m)}`, t:`${R.k * R.k}√${R.m}`, toks:[String(R.k * R.k), { rad:String(R.m) }], say:`${MX(`${R.k * R.k}${RAD(R.m)}`)}? There are ${R.k * R.k} pieces, but only ${R.k} along a side: ${MX(`${RAD(R.n)} = ${R.k}${RAD(R.m)}`)}.` };
      if(k === "steps"){ const a = R.n / (R.s0 * R.s0); return { h:`${R.s0}${RAD(a)}`, t:`${R.s0}√${a}`, toks:[String(R.s0), { rad:String(a) }], say:`${MX(`${R.s0}${RAD(a)}`)} is true, but it isn't finished: ${a} still has the square factor ${R.s1 * R.s1}.` }; }
      if(k === "entire") return { h:RAD(R.k * R.m), t:`√${R.k * R.m}`, toks:[{ rad:String(R.k * R.m) }], say:`${MX(`${R.k}${RAD(R.m)}`)} isn't ${MX(RAD(R.k * R.m))}: the ${R.k} goes under the root as ${MX(`${R.k}² = ${R.k * R.k}`)}.` };
      const p = R.primes[0];
      return { h:`${RAD(p)} × ${RAD(R.n / p)}`, t:`√${p} × √${R.n / p}`, toks:[{ rad:String(p) }, " × ", { rad:String(R.n / p) }], say:`${MX(`${RAD(R.n)} = ${RAD(p)} × ${RAD(R.n / p)}`)} is true, but it isn't simpler: neither ${p} nor ${R.n / p} is a square number.` };
    }
    if(q.tab === 4) return misOf4(q, R);
    if(q.tab === 5) return misOf5(q, R);
    if(k === "unlike") return null;
    const ts = R.ts;
    if(k === "like"){
      const tot = R.res.length ? R.res[0].c : 0, m = ts[0].m, rr = m * ts.length;
      if(ts.some(t => t.s < 0)) return null;
      return { h:`${tot}${RAD(rr)}`, t:`${tot}√${rr}`, toks:[String(tot), { rad:String(rr) }], say:`Adding under the root as well gives ${MX(`${tot}${RAD(rr)}`)}, but every piece is still ${MX(RAD(m))} long: only the number of pieces changes.` };
    }
    if(k === "simp"){
      if(ts.some(t => t.s < 0 || t.c !== 1)) return null;
      const sr = ts.reduce((a, t) => a + t.r, 0);
      return { h:RAD(sr), t:`√${sr}`, toks:[{ rad:String(sr) }], say:`${MX(`${termsH(q.terms)}`)} isn't ${MX(RAD(sr))}: lengths add, but the numbers under the roots don't.` };
    }
    if(R.res.length !== 2 || R.res.some(g => g.c < 0)) return null;
    const c = R.res[0].c + R.res[1].c, mm = R.res[0].m + R.res[1].m;
    return { h:`${c}${RAD(mm)}`, t:`${c}√${mm}`, toks:[String(c), { rad:String(mm) }], say:`${MX(resH(R.res))} isn't ${MX(`${c}${RAD(mm)}`)}: ${MX(RAD(R.res[0].m))} and ${MX(RAD(R.res[1].m))} are different lengths, so they stay apart.` };
  }

  /* ---------------- the words ---------------- */
  /* "3 + 5 = 8", "7 − 2 = 5" for a group of like surds */
  function countSay(g){
    const ts = g.idx.map(i => S.R.ts[i]);
    const parts = ts.map((t, j) => (j ? (t.s < 0 ? " − " : " + ") : (t.s < 0 ? "−" : "")) + t.k).join("");
    return ts.length > 1 ? `${parts} = ${g.sum}` : `${g.sum}`;
  }
  function stepText(id){
    const q = S.q, R = S.R, k = q.kind;
    if(id === "card") return { t:"The question", tip:"" };
    if(id === "mis"){ const M = misOf(q, R); return { t:"A tempting mistake", tip:M.say, dur:1600 }; }
    if(q.tab === 1){
      const n = R.n, s = Math.round(R.s), a0 = R.a0, a1 = a0 + 1, rn = RAD(n);
      if(k === "sq") switch(id){
        case "area": return { t:`A square of area ${n}`, tip:`${MX(rn)} is the side of a square of area ${n}. Here is that square, on 1-unit squares.`, dur:1600 };
        case "count": return { t:"Count along the side", tip:`${s} rows of ${s} unit squares: ${MX(`${s} × ${s} = ${n}`)}.`, dur:1700 };
        case "side": return { t:`Its side is ${s}`, tip:`So ${MX(`${rn} = ${s}`)}: a whole number. ${n} is a square number, so ${MX(rn)} is rational, not a surd.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${rn} = ${s}`)}. Check: ${MX(`${s}² = ${n}`)}.`, dur:1200 };
      }
      if(k === "between") switch(id){
        case "area": return { t:`A square of area ${n}`, tip:`${MX(rn)} is the side of a square of area ${n}. Its corner doesn't land on the grid: ${n} isn't a square number.`, dur:1600 };
        case "in": return { t:`Inside: ${a0} by ${a0}`, tip:`A ${a0} by ${a0} square has area ${a0 * a0}, less than ${n}, so it fits inside.`, dur:1500 };
        case "out": return { t:`Outside: ${a1} by ${a1}`, tip:`A ${a1} by ${a1} square has area ${a1 * a1}, more than ${n}, so it goes round the outside.`, dur:1500 };
        case "side": return { t:"Between two whole numbers", tip:`So the side is longer than ${a0} and shorter than ${a1}: ${MX(`${a0} &lt; ${rn} &lt; ${a1}`)}.`, dur:1600 };
        case "surd": return { t:"A surd", tip:`No whole number or fraction squares to exactly ${n}, so ${MX(rn)} is irrational: its decimal never stops or loops. It is a <b>surd</b>, and we leave it as ${MX(rn)}: the exact length.`, dur:1800 };
        case "check": return { t:"Square it back", tip:`The side squared is the area: ${MX(`(${rn})² = ${n}`)}.`, dur:1300 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${rn} ≈ ${R.d2}`)}, between ${a0} and ${a1}. A calculator rounds; only ${MX(rn)} is exact.`, dur:1400 };
        case "ans": return { t:"The answer", tip:`${MX(rn)}: between ${a0} and ${a1}, a surd. It is the exact side of a square of area ${n}.`, dur:1200 };
      }
      if(k === "exact"){
        const [a, b] = R.ab, sz = a + b, ca = a * b / 2, cs = ca === .5 ? "½" : String(ca);
        switch(id){
          case "big": return { t:`A square of area ${sz * sz}`, tip:`On dot paper, draw a ${sz} by ${sz} square: its area is ${sz * sz}.`, dur:1500 };
          case "tilt": return { t:"Cut off the corners", tip:`Each corner is half of a ${a} by ${b} rectangle: ${cs} each. The tilted square left has area ${MX(`${sz * sz} − ${4 * ca} = ${n}`)}.`, dur:2000 };
          case "side": return { t:`Its side is ${rn}`, tip:`A square of area ${n} has side ${MX(rn)}: the diagonal of a ${a} by ${b} rectangle. A surd, drawn exactly.`, dur:1700 };
          case "between": return { t:"Between two whole numbers", tip:`${MX(`${a0}² = ${a0 * a0}`)} and ${MX(`${a1}² = ${a1 * a1}`)}, so ${MX(`${a0} &lt; ${rn} &lt; ${a1}`)}.`, dur:1500 };
          case "check": return { t:"Square it back", tip:`${MX(`(${rn})² = ${n}`)}: the side squared is the area of the tilted square.`, dur:1300 };
          case "dec": return { t:"On a calculator", tip:`${MX(`${rn} ≈ ${R.d2}`)}. The drawing is exact; the calculator rounds.`, dur:1400 };
          case "ans": return { t:"The answer", tip:`${MX(rn)}: the side of the tilted square of area ${n}, between ${a0} and ${a1}.`, dur:1200 };
        }
      }
      if(k === "undo") switch(id){
        case "square": return { t:`A square with side ${rn}`, tip:`Draw a square whose side is ${MX(rn)}. What is its area?`, dur:1500 };
        case "area": return { t:"Its area", tip:`Area = side × side = ${MX(`${rn} × ${rn}`)}. But ${MX(rn)} is the side of the square of area ${n}, so this is that square: ${MX(`(${rn})² = ${n}`)}.`, dur:2000 };
        case "other": return { t:"The other way", tip:`A ${n} by ${n} square has area ${n * n} and side ${n}: ${MX(`${RAD(SUP(n))} = ${RAD(n * n)} = ${n}`)}. Squaring and square rooting undo each other (for numbers more than 0).`, dur:2200 };
        case "ans": return { t:"The answer", tip:`${MX(`(${rn})² = ${n}`)}, and ${MX(`${RAD(SUP(n))} = ${n}`)}.`, dur:1200 };
      }
      switch(id){
        case "pos": return { t:"The positive root", tip:`${MX(`${s}² = ${n}`)}, and ${MX(`(−${s})² = ${n}`)} too, but a side is never negative: ${MX(rn)} means the positive one, ${MX(`${rn} = ${s}`)}.`, dur:2000 };
        case "zero": return { t:"A square of area 0", tip:`Shrink the square until its area is 0: it is just a point, with side 0. ${MX(`${RAD(0)} = 0`)}.`, dur:1800 };
        case "neg": return { t:`A square of area −${n}?`, tip:`No square has a negative area, and squaring any number gives 0 or more. So ${MX(RAD("−" + n))} isn't a real number: it is <b>undefined</b>.`, dur:1800 };
        case "ans": return { t:"The answer", tip:`${MX(`${rn} = ${s}`)}, ${MX(`${RAD(0)} = 0`)}, and ${MX(RAD("−" + n))} is undefined.`, dur:1200 };
      }
    }
    if(q.tab === 2){
      const n = R.n, kk = R.k, m = R.m, rn = RAD(n), km = `${kk}${RAD(m)}`;
      const facs = R.sqf.map(x => x * x);
      if(k === "simp" || k === "steps") switch(id){
        case "big": return { t:`A square of area ${n}`, tip:`${MX(rn)} is the side of this square. Can it be cut into equal smaller squares that each have a whole-number area?`, dur:1500 };
        case "sqf": return k === "simp" ?
          { t:"Square numbers that go in", tip:`${listAnd(facs.map(String))} ${facs.length > 1 ? "go" : "goes"} into ${n}.${facs.length > 1 ? ` The biggest is ${kk * kk}:` : ""} ${MX(`${n} = ${kk * kk} × ${m}`)}.`, dur:1800 } :
          { t:"Square numbers that go in", tip:`${listAnd(facs.map(String))} go into ${n}. Say we spot ${R.s0 * R.s0} first: ${MX(`${n} = ${R.s0 * R.s0} × ${n / (R.s0 * R.s0)}`)}.`, dur:1800 };
        case "cut": return { t:`Cut it ${kk} by ${kk}`, tip:`${kk} equal strips each way make ${kk * kk} equal squares.`, dur:1800 };
        case "cut1": { const a = n / (R.s0 * R.s0); return { t:`Cut it ${R.s0} by ${R.s0}`, tip:`${R.s0 * R.s0} equal squares, each of area ${a}: ${MX(`${rn} = ${R.s0}${RAD(a)}`)}. Finished?`, dur:1800 }; }
        case "again": { const a = n / (R.s0 * R.s0); return { t:"Cut again", tip:`${MX(`${a} = ${R.s1 * R.s1} × ${m}`)}: each piece cuts ${R.s1} by ${R.s1}. Now the big square is a ${kk} by ${kk} grid.`, dur:1900 }; }
        case "piece": return { t:`Each piece: area ${m}`, tip:`${MX(`${n} ÷ ${kk * kk} = ${m}`)}, so each small square has area ${m} and side ${MX(RAD(m))}.`, dur:1600 };
        case "side": return { t:`${kk} sides of ${RAD(m)}`, tip:`The big side is ${kk} small sides: ${MX(`${rn} = ${km}`)}.`, dur:1700 };
        case "why": return { t:"Why it works", tip:`${MX(`${rn} = ${RAD(`${kk * kk} × ${m}`)} = ${RAD(kk * kk)} × ${RAD(m)} = ${km}`)}: the square root of a product is the product of the square roots.`, dur:1800 };
        case "check": return { t:"Square it back", tip:`${MX(`(${km})² = ${kk * kk} × ${m} = ${n}`)}: ${kk * kk} pieces of area ${m}.`, dur:1500 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${rn} ≈ ${R.d2}`)} and ${MX(`${km} ≈ ${R.d2}`)}: the same length.`, dur:1400 };
        case "ans": return { t:"The answer", tip:`${MX(`${rn} = ${km}`)}. ${m} has no square factor, so it is as simple as it gets.${k === "steps" ? ` (The biggest square, ${kk * kk}, first does it in one cut.)` : ""}`, dur:1300 };
      }
      if(k === "entire") switch(id){
        case "grid": return { t:`${kk} by ${kk} squares of area ${m}`, tip:`Each small square has area ${m}, so its side is ${MX(RAD(m))}. Put ${kk * kk} of them together in a ${kk} by ${kk} square.`, dur:1700 };
        case "side": return { t:`The side: ${km}`, tip:`The big side is ${kk} small sides: ${MX(km)}.`, dur:1500 };
        case "area": return { t:`The area: ${n}`, tip:`${kk * kk} pieces of area ${m}: ${MX(`${kk * kk} × ${m} = ${n}`)}.`, dur:1500 };
        case "root": return { t:`So the side is ${rn}`, tip:`A square of area ${n} has side ${MX(rn)}, so ${MX(`${km} = ${rn}`)}.`, dur:1500 };
        case "why": return { t:"Why it works", tip:`${MX(`${km} = ${RAD(kk * kk)} × ${RAD(m)} = ${RAD(`${kk * kk} × ${m}`)} = ${rn}`)}.`, dur:1700 };
        case "check": return { t:"Square it back", tip:`${MX(`(${km})² = ${kk * kk} × ${m} = ${n}`)} and ${MX(`(${rn})² = ${n}`)}.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${km} = ${rn}`)}: one square root (an entire surd).`, dur:1200 };
      }
      switch(id){
        case "big": return { t:`A square of area ${n}`, tip:`${MX(rn)} is the side of this square. Can it be cut into equal smaller squares that each have a whole-number area?`, dur:1500 };
        case "sqf": return { t:"Square numbers that go in", tip:`${n} = ${R.primes.join(" × ")}: no prime comes twice, so no square number (4, 9, 16, 25…) goes into ${n}.`, dur:1800 };
        case "try": return { t:"Try to cut it", tip:`Cut it 2 by 2 and each piece has area ${MX(`${n} ÷ 4 = ${n / 4}`)}: not a whole number. No cut gives whole-number pieces.`, dur:1700 };
        case "ans": return { t:"The answer", tip:`${MX(rn)} is already as simple as it gets.`, dur:1200 };
      }
    }
    if(q.tab === 4) return stepText4(id);
    if(q.tab === 5) return stepText5(id);
    /* tab 3 */
    const P = termsH(q.terms), A = resH(R.res);
    if(k === "unlike"){
      const a = q.terms[0].r, b = q.terms[1].r;
      switch(id){
        case "rods": return { t:"Lengths end to end", tip:`${MX(RAD(a))} and ${MX(RAD(b))} are lengths. Lay them end to end along the line.`, dur:1600 };
        case "cmp": return { t:`Is it ${RAD(a + b)}?`, tip:`Lay a length of ${MX(RAD(a + b))} underneath: it is shorter. ${MX(`${RAD(a)} + ${RAD(b)} ≠ ${RAD(a + b)}`)}.`, dur:1700 };
        case "tri": return { t:"Why: a right-angled triangle", tip:`Put ${MX(RAD(a))} and ${MX(RAD(b))} at right angles. By Pythagoras the third side is ${MX(RAD(a + b))} (${a} + ${b} = ${a + b}). Going straight is shorter than going round two sides.`, dur:2200 };
        case "keep": return { t:"Unlike surds", tip:`${MX(RAD(a))} and ${MX(RAD(b))} are different lengths, like different letters, so they can't be collected: ${MX(P)} is as simple as it gets.`, dur:1700 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${RAD(a)} + ${RAD(b)} ≈ ${dec2(Math.sqrt(a))} + ${dec2(Math.sqrt(b))} = ${dec2(Math.sqrt(a) + Math.sqrt(b))}`)}, but ${MX(`${RAD(a + b)} ≈ ${dec2(Math.sqrt(a + b))}`)}.`, dur:1600 };
        case "ans": return { t:"The answer", tip:`${MX(P)} stays as it is: unlike surds.`, dur:1200 };
      }
    }
    switch(id){
      case "rods": return { t:"Lengths end to end", tip:`Each surd is a length. Lay them along the line${R.hasNeg ? ", and take the − ones away from the end" : ""}.`, dur:1800 };
      case "split": { const ns = R.ts.filter(t => t.need).map(t => MX(`${t.c > 1 ? t.c : ""}${RAD(t.r)} = ${t.c > 1 ? t.c + " × " : ""}${RAD(`${t.r / (t.m)} × ${t.m}`)} = ${t.k}${RAD(t.m)}`));
        return { t:"Simplify each one", tip:`${ns.join(", ")}. Each splits into pieces ${R.multi ? "of the same length as the others like it" : `of length ${RAD(R.ts[0].m)}`}.`, dur:2200 }; }
      case "group": return { t:"Like with like", tip:`Put pieces of the same length together: ${listAnd(R.groups.map(g => MX(RAD(g.m))))} are different lengths, so they stay apart (like ${LV("x")} and ${LV("y")}).`, dur:1900 };
      case "count": {
        if(!R.multi){ const g = R.groups[0]; return { t:`Count the ${RAD(g.m)} pieces`, tip:`Every piece is ${MX(RAD(g.m))} long, so count the pieces: ${countSay(g)}, just like ${simpLikeX(g)}.`, dur:1800 }; }
        return { t:"Count each kind", tip:R.groups.map(g => `${MX(RAD(g.m))}: ${countSay(g)}`).join("; ") + ".", dur:2000 };
      }
      case "join": return { t:R.res.length ? A : "0", tip:`${MX(`${P} = ${A}`)}${R.multi && R.res.length > 1 ? ": the unlike parts stay apart" : ""}.`, dur:1600 };
      case "dec": return { t:"On a calculator", tip:`${MX(P)} ≈ ${dec2(R.val)}, and ${MX(A)} ≈ ${dec2(R.val)}: the same length.`, dur:1500 };
      case "ans": return { t:"The answer", tip:`${MX(`${P} = ${A}`)}.`, dur:1200 };
    }
    return { t:id, tip:"" };
  }
  /* "3x + 5x = 8x" for a group of like surds */
  function simpLikeX(g){
    const ts = g.idx.map(i => S.R.ts[i]);
    const x = LV("x"), c = t => t.k === 1 ? "" : t.k;
    return MX(ts.map((t, j) => (j ? (t.s < 0 ? " − " : " + ") : (t.s < 0 ? "−" : "")) + c(t) + x).join("") + ` = ${g.sum === 1 ? "" : g.sum === -1 ? "−" : g.sum}${g.sum === 0 ? "0" : x}`);
  }


  /* =====================================================================
     TABS 4 AND 5: tempting mistakes, words and working
     ===================================================================== */
  const rH = x => RAD(x);
  const crHs = t => t.r === 1 ? String(t.c) : (t.c === 1 ? "" : t.c) + RAD(t.r);
  /* tokens for the board: c√r, and a fraction of token lists */
  const crK = (c, r) => r === 1 ? [String(c)] : (c === 1 ? [] : [String(c)]).concat([{ rad:String(r) }]);
  const sgK = (s, c, r, first) => (first ? (s < 0 ? ["−"] : []) : [s < 0 ? " − " : " + "]).concat(crK(c, r));
  const frK = (t, b) => ({ frt:[t, b] });
  const resK = (c, m, d) => d && d !== 1 ? [frK(crK(c, m), [String(d)])] : crK(c, m);
  const res5K = res => res.length ? res.flatMap((g, i) => sgK(g.c < 0 ? -1 : 1, Math.abs(g.c), g.m, !i)) : ["0"];
  function misOf4(q, R){
    const k = q.kind, x = q.x, y = q.y;
    if(k === "mul"){
      if(R.same) return { h:`2${RAD(x.r)}`, t:`2√${x.r}`, toks:crK(2, x.r), say:`${MX(`${RAD(x.r)} × ${RAD(x.r)}`)} isn't ${MX(`2${RAD(x.r)}`)}: that would be ${MX(`${RAD(x.r)} + ${RAD(x.r)}`)}. A pair multiplied is the square of area ${x.r}.` };
      return { h:RAD(x.r + y.r), t:`√${x.r + y.r}`, toks:[{ rad:String(x.r + y.r) }], say:`${MX(`${RAD(x.r)} × ${RAD(y.r)}`)} isn't ${MX(RAD(x.r + y.r))}: multiply the numbers under the roots, don't add them.` };
    }
    if(k === "coef"){
      const c = x.c + y.c, rr = R.same ? x.r : x.r * y.r;
      return { h:`${c}${RAD(rr)}`, t:`${c}√${rr}`, toks:crK(c, rr), say:`The whole numbers multiply too: ${MX(`${x.c} × ${y.c} = ${x.c * y.c}`)} cells, not ${MX(`${x.c} + ${y.c} = ${c}`)}.` };
    }
    if(k === "div"){
      if(x.r - y.r < 2 || isSquare(x.r - y.r)) return null;
      return { h:`${R.n === 1 ? "" : R.n}${RAD(x.r - y.r)}`, t:`${R.n === 1 ? "" : R.n}√${x.r - y.r}`, toks:crK(R.n, x.r - y.r), say:`${MX(`${RAD(x.r)} ÷ ${RAD(y.r)}`)} isn't ${MX(RAD(x.r - y.r))}: divide the numbers under the roots, ${MX(`${x.r} ÷ ${y.r} = ${R.d}`)}.` };
    }
    if(k === "rat"){
      const top = x.r === 1 ? (x.c === 1 ? RAD(y.r) : x.c + RAD(y.r)) : (x.c === 1 ? "" : x.c) + RAD(x.r * y.r);
      const toks = x.r === 1 ? crK(x.c, y.r) : crK(x.c, x.r * y.r);
      return { h:y.c === 1 ? top : FR(top, String(y.c)), t:"", toks:y.c === 1 ? toks : [frK(toks, [String(y.c)])], say:`Multiplying only the top changes the value. Multiply the top <b>and</b> the bottom by ${MX(RAD(y.r))}: that is multiplying by 1.` };
    }
    return null;
  }
  function misOf5(q, R){
    const k = q.kind, A = q.A, B = q.B;
    if(k === "one"){
      /* only the first term was multiplied */
      const c = R.cells[0], rest = R.cols.length > 1 ? R.cols : B, other = R.topA ? A[1] : B[1];
      const first = c.type === "square" ? [String(c.k)] : crK(c.c, c.r);
      const toks = first.concat(sgK(other.s, other.c, other.r, false));
      const h = (c.type === "square" ? String(c.k) : crHs({ c:c.c, r:c.r })) + tH(other, false);
      return { h, t:"", toks, say:`Every term in the bracket is multiplied: the ${MX(tH(other, true))} needs a cell too.` };
    }
    if(k === "two" || k === "psq"){
      const f = R.cells[0], l = R.cells[3];
      const v = [{ c:f.s * f.k, m:f.m }, { c:l.s * l.k, m:l.m }], g = [];
      v.forEach(t => { const e = g.find(x => x.m === t.m); if(e) e.c += t.c; else g.push(Object.assign({}, t)); });
      const res = g.filter(t => t.c !== 0);
      return { h:resH(res), t:"", toks:res5K(res), say:`That's only the first and last cells: the two middle cells are missing. A rectangle cut in 2 both ways has 4 cells.` };
    }
    if(k === "dos"){
      const w = R.cells.filter(c => c.m === 1), plus = w.reduce((a, c) => a + c.k, 0);
      return { h:String(plus), t:String(plus), toks:[String(plus)], say:`The last cell is negative: a + times a − is −, so it is taken away, not added.` };
    }
    return null;
  }
  function stepText4(id){
    const q = S.q, R = S.R, k = q.kind, x = q.x, y = q.y;
    const X = crHs(x), Y = crHs(y), resA = R.res ? (k === "rat" || k === "half" ? qfH(R.res.c, R.res.m, R.res.d) : qfH(R.res.c, R.res.m, 1)) : "";
    if(k === "mul"){
      const a = x.r, b = y.r, Q = R.Q, ra = RAD(a), rb = RAD(b);
      if(R.same) switch(id){
        case "rect": return { t:"Two lengths make an area", tip:`${MX(`${ra} × ${ra}`)} is the area of a rectangle ${MX(ra)} by ${MX(ra)}. Both sides are the same: it's a square.`, dur:1600 };
        case "square": return { t:`A square of area ${a}`, tip:`${MX(ra)} is the side of the square of area ${a}, so ${MX(`${ra} × ${ra} = (${ra})<span class="sp">2</span> = ${a}`)}. A pair of ${MX(ra)} is ${a}.`, dur:1800 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${dec2(Math.sqrt(a))} × ${dec2(Math.sqrt(a))} ≈ ${a}`)}: a calculator only gets close; ${MX(`${ra} × ${ra} = ${a}`)} exactly.`, dur:1400 };
        case "ans": return { t:"The answer", tip:`${MX(`${ra} × ${ra} = ${a}`)}.`, dur:1200 };
      }
      switch(id){
        case "rect": return { t:"Two lengths make an area", tip:`${MX(`${ra} × ${rb}`)} is the area of a rectangle ${MX(ra)} by ${MX(rb)}. How big is it?`, dur:1600 };
        case "sq": return { t:"Square the area", tip:`${MX(`(${ra} × ${rb})<span class="sp">2</span> = ${ra} × ${ra} × ${rb} × ${rb}`)}: the pairs are the squares on the two sides.`, dur:1900 };
        case "pair": return { t:"A pair is a square", tip:`${MX(`${ra} × ${ra} = ${a}`)} and ${MX(`${rb} × ${rb} = ${b}`)} (the areas of the squares), so the area squared is ${MX(`${a} × ${b} = ${Q}`)}.`, dur:1900 };
        case "side": return { t:`So the area is ${RAD(Q)}`, tip:`The area squared is ${Q}, so the area is ${MX(RAD(Q))}: ${MX(`${ra} × ${rb} = ${RAD(Q)}`)}. Multiply the numbers under the roots.`, dur:1800 };
        case "simp": return { t:"Simplify", tip:`${MX(`${RAD(Q)} = ${RAD(`${R.cell.k * R.cell.k} × ${R.cell.m}`)} = ${resA}`)}: ${R.cell.k * R.cell.k} is a square factor (the Simplify tab).`, dur:1700 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${dec2(Math.sqrt(a))} × ${dec2(Math.sqrt(b))} ≈ ${dec2(R.val)}`)}, and ${MX(`${resA} ≈ ${dec2(R.val)}`)}: the same area.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${ra} × ${rb} = ${resA}`)}.`, dur:1200 };
      }
    }
    if(k === "coef"){
      const a = x.r, b = y.r, K = R.cells, ra = RAD(a), rb = RAD(b), cellH = R.same ? String(a) : RAD(a * b), tot = R.same ? String(K * a) : `${K}${RAD(a * b)}`;
      switch(id){
        case "rect": return { t:"Two lengths make an area", tip:`${MX(`${X} × ${Y}`)} is a rectangle ${MX(X)} by ${MX(Y)}: ${x.c} ${x.c === 1 ? "piece" : "pieces"} of ${MX(ra)} along the bottom, ${y.c} ${y.c === 1 ? "piece" : "pieces"} of ${MX(rb)} up the side.`, dur:1800 };
        case "cut": return { t:`${K} cells`, tip:`Cut along the pieces: ${MX(`${x.c} × ${y.c} = ${K}`)} cells. The whole numbers multiply.`, dur:1700 };
        case "cell": return R.same ? { t:`Each cell: a square of area ${a}`, tip:`Each cell is ${MX(ra)} by ${MX(ra)}: ${MX(`${ra} × ${ra} = ${a}`)}.`, dur:1700 } :
          { t:`Each cell: ${RAD(a * b)}`, tip:`Each cell is ${MX(ra)} by ${MX(rb)}: ${MX(`${ra} × ${rb} = ${RAD(a * b)}`)}. The numbers under the roots multiply.`, dur:1800 };
        case "why": return { t:"Why it works", tip:`${MX(`(${ra} × ${rb})<span class="sp">2</span> = ${a} × ${b} = ${a * b}`)}: a pair of ${MX(ra)} is ${a} and a pair of ${MX(rb)} is ${b}. So ${MX(`${ra} × ${rb} = ${RAD(a * b)}`)}.`, dur:2000 };
        case "tot": return { t:R.same ? `${K} squares of area ${a}` : `${K} cells of ${RAD(a * b)}`, tip:`${MX(`${K} × ${cellH} = ${tot}`)}, so ${MX(`${X} × ${Y} = ${tot}`)}.`, dur:1700 };
        case "simp": return { t:"Simplify", tip:`${MX(`${RAD(a * b)} = ${R.cell.k}${RAD(R.cell.m)}`)}, so ${MX(`${K}${RAD(a * b)} = ${K} × ${R.cell.k}${RAD(R.cell.m)} = ${resA}`)}.`, dur:1800 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${X} × ${Y} ≈ ${dec2(R.val)}`)} and ${MX(`${resA} ≈ ${dec2(R.val)}`)}.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${X} × ${Y} = ${resA}`)}.`, dur:1200 };
      }
    }
    if(k === "div"){
      const A = x.r, b = y.r, d = R.d, n = R.n, C = x.c, c = y.c, ra = RAD(A), rb = RAD(b), rd = RAD(d), dw = isSquare(d) ? String(Math.round(Math.sqrt(d))) : rd;
      switch(id){
        case "rect": return { t:"An area and one side", tip:`${MX(`${X} ÷ ${Y}`)}: a rectangle of area ${MX(X)} has one side ${MX(Y)}. How long is the other side?`, dur:1700 };
        case "cells": return { t:`${C} cells of ${RAD(A)}`, tip:`${MX(X)} is ${C} cells of area ${MX(ra)}. The side ${MX(Y)} is ${c} ${c === 1 ? "piece" : "pieces"}, so the cells make ${c} ${c === 1 ? "column" : "columns"} of ${n}: ${MX(`${C} ÷ ${c} = ${n}`)}.`, dur:2000 };
        case "cell": return { t:"One cell", tip:`A cell is ${MX(rb)} wide with area ${MX(ra)}. ${MX(`${rb} × ${rd} = ${RAD(b * d)}`)}, so its height is ${MX(isSquare(d) ? `${rd} = ${dw}` : rd)}.`, dur:2000 };
        case "side": return { t:`The other side: ${resA}`, tip:`${n} ${n === 1 ? "cell" : "cells"} up the side, each ${MX(dw)} tall: ${MX(`${X} ÷ ${Y} = ${resA}`)}.`, dur:1700 };
        case "why": return { t:"Why it works", tip:`${MX(`${ra} ÷ ${rb} = ${RAD(`${A} ÷ ${b}`)} = ${dw}`)}: divide the numbers under the roots${C > 1 || c > 1 ? `, and the whole numbers: ${MX(`${C} ÷ ${c} = ${n}`)}` : ""}.`, dur:1900 };
        case "check": return { t:"Multiply back", tip:`${MX(`${Y} × ${resA} = ${X}`)}: the area of the rectangle.`, dur:1500 };
        case "dec": return { t:"On a calculator", tip:`${MX(`${X} ÷ ${Y} ≈ ${dec2(R.val)}`)} and ${MX(`${resA} ≈ ${dec2(R.val)}`)}.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${X} ÷ ${Y} = ${resA}`)}.`, dur:1200 };
      }
    }
    if(k === "rat"){
      const b = R.b, rb = RAD(b), F0 = FR(X, Y), topRaw = R.r1 === 1 ? (R.a === 1 ? rb : R.a + rb) : (R.a === 1 ? "" : R.a) + RAD(R.r1 * b);
      switch(id){
        case "frac": return { t:"A surd on the bottom", tip:`${MX(F0)} has ${MX(rb)} on the bottom. To rationalise the denominator, rewrite it so the bottom is a whole number.`, dur:1700 };
        case "one": return { t:"A pair is 1", tip:`${MX(FR(rb, rb) + " = 1")}: the same on top and below. Multiplying by 1 doesn't change the value.`, dur:1700 };
        case "times": return { t:`Multiply top and bottom by ${rb}`, tip:`${MX(`${F0} × ${FR(rb, rb)}`)}.`, dur:1700 };
        case "pair": return { t:`${rb} × ${rb} = ${b}`, tip:`On the bottom, a pair of ${MX(rb)} is the square of area ${b}${R.c > 1 ? `: ${MX(`${R.c} × ${rb} × ${rb} = ${R.c} × ${b} = ${R.den}`)}` : `: ${MX(`${rb} × ${rb} = ${b}`)}`}. The bottom is a whole number now.`, dur:2000 };
        case "top": return { t:"The top", tip:`${MX(`${X} × ${rb} = ${topRaw}`)}: the numbers under the roots multiply.`, dur:1600 };
        case "simp": {
          const bits = [];
          if(R.needS) bits.push(`${MX(`${RAD(R.r1 * b)} = ${R.top.k}${RAD(R.top.m)}`)}`);
          if(R.needF) bits.push(`${MX(`${R.top.c} ÷ ${R.g} = ${R.top.c / R.g}`)} and ${MX(`${R.den} ÷ ${R.g} = ${R.den / R.g}`)}`);
          return { t:"Simplify", tip:`${bits.join("; ")}.`, dur:1900 };
        }
        case "dec": return { t:"On a calculator", tip:`${MX(F0)} ≈ ${dec2(R.val)} and ${MX(resA)} ≈ ${dec2(R.val)}: the same number.`, dur:1500 };
        case "ans": return { t:"The answer", tip:`${MX(`${F0} = ${resA}`)}: a whole number on the bottom.`, dur:1300 };
      }
    }
    const r2 = RAD(2), half = FR("1", "2");
    switch(id){
      case "unit": return { t:"A square of area 1", tip:"A 1 by 1 square: area 1.", dur:1300 };
      case "diag": return { t:`Its diagonal is ${r2}`, tip:`The diagonal is the side of the square on it, of area ${MX(`1<span class="sp">2</span> + 1<span class="sp">2</span> = 2`)} (Pythagoras): ${MX(r2)}.`, dur:1700 };
      case "mid": return { t:"Join the middles", tip:`Join the middles of the sides: a tilted square. Fold the four corners in: they cover it exactly, so its area is ${MX(half)}.`, dur:2400 };
      case "side1": return { t:"Its side, one way", tip:`Its area is ${MX(half)}, so its side is ${MX(`${RAD(half)} = ${FR("1", r2)}`)}.`, dur:1800 };
      case "side2": return { t:"Its side, another way", tip:`Its side is also half of the diagonal: ${MX(`${r2} ÷ 2 = ${FR(r2, "2")}`)}.`, dur:2000 };
      case "same": return { t:"Two ways, one answer", tip:`The same length: ${MX(`${FR("1", r2)} = ${FR(r2, "2")}`)}. Rationalising gives it too: ${MX(`${FR("1", r2)} × ${FR(r2, r2)} = ${FR(r2, "2")}`)}.`, dur:2000 };
      case "ans": return { t:"The answer", tip:`${MX(`${FR("1", r2)} = ${FR(r2, "2")}`)}: the side of the square of area ${MX(half)}.`, dur:1300 };
    }
    return { t:id, tip:"" };
  }
  /* tab 5: words for one cell, a group sum */
  const cellRaw = c => c.type === "square" || c.type === "whole" ? { c:c.k, r:1 } : { c:c.c, r:c.r };
  const cellRawH = (c, first) => { const v = cellRaw(c); return tH({ s:c.s, c:v.c, r:v.r }, first); };
  const cellSimpH = (c, first) => tH({ s:c.s, c:c.k, r:c.m }, first);
  function groupSay(g){
    const cs = g.idx.map(i => S.R.cells[i]);
    const parts = cs.map((c, j) => cellSimpH(c, !j)).join("");
    return cs.length > 1 ? `${parts} = ${g.sum === 0 ? "0" : surdH(g.sum, g.m, true)}` : parts;
  }
  function stepText5(id){
    const q = S.q, R = S.R, k = q.kind, Q = q5H(q), RES = resH(R.res);
    const neg = R.cells.some(c => c.s < 0), nC = R.cols.length, nR = R.rows.length, n = R.cells.length;
    switch(id){
      case "sides": return { t:"The brackets are the sides", tip:`${MX(Q)}: a rectangle ${MX(brH(R.cols))} by ${MX(brH(R.rows))}, the lengths drawn to scale.${neg ? " A part taken away makes a − cell (red)." : ""}`, dur:1800 };
      case "cut": return { t:`${n} cells`, tip:`Cut where the terms meet: ${MX(`${nC} × ${nR} = ${n}`)} cells, each term on the top times each term on the side.`, dur:1600 };
      case "cells": {
        const sq = R.sqC[0], bits = [];
        if(sq){ const t = sq.p; bits.push(`${MX(`${RAD(t.r)} × ${RAD(t.r)} = ${t.r}`)}: that cell is a square of area ${t.r}.`); }
        if(neg) bits.push("A + times a − is −.");
        return { t:"Fill each cell", tip:`Each cell is its top times its side. ${bits.join(" ")}`, dur:2200 };
      }
      case "simp": return { t:"Simplify the cells", tip:R.cells.filter(c => c.need).map(c => MX(`${RAD(c.r)} = ${sqPart(c.r).k}${RAD(c.m)}`)).filter((v, i, a) => a.indexOf(v) === i).join(", ") + ": a square factor comes out (the Simplify tab).", dur:1700 };
      case "collect": {
        const bits = R.groups.filter(g => g.idx.length > 1).map(g => `${g.m === 1 ? "the numbers" : MX(RAD(g.m)) + "s"}: ${MX(groupSay(g))}`);
        const gone = R.groups.some(g => g.sum === 0) ? " The surds make 0: they're gone." : "";
        return { t:"Collect like terms", tip:(bits.length ? bits.join("; ") + "." : "No like terms to collect.") + gone, dur:2100 };
      }
      case "why": {
        if(k === "psq"){ const m = R.cells[1]; return { t:"The two middle cells", tip:`The middle cells are the same, ${MX(cellSimpH(m, true))} each, so the square has ${MX(`2 × ${cellSimpH(m, true)}`)} in the middle: ${MX(`${Q} = ${RES}`)}.`, dur:2000 }; }
        return { t:"Why the surds go", tip:`The middle cells are equal and opposite, so they make 0. Only the first and last cells are left: ${MX(`${Q} = ${RES}`)}.`, dur:2000 };
      }
      case "dec": return { t:"On a calculator", tip:`${MX(Q)} ≈ ${dec2(R.val)} and ${MX(RES)} ≈ ${dec2(R.val)}.`, dur:1500 };
      case "ans": return { t:"The answer", tip:`${MX(`${Q} = ${RES}`)}.`, dur:1200 };
    }
    return { t:id, tip:"" };
  }
  function buildWork4(push, note, eqn){
    const q = S.q, R = S.R, k = q.kind, x = q.x, y = q.y;
    if(k === "mul"){
      if(R.same){ push("square", .5, .95, String(x.r)); return; }
      push("pair", .5, .95, RAD(`${x.r} × ${y.r}`));
      push("side", .5, .95, RAD(R.Q));
      if(IDX.simp != null){ push("simp", .3, .7, RAD(`${R.cell.k * R.cell.k} × ${R.cell.m}`)); push("simp", .6, .98, qfH(R.res.c, R.res.m, 1)); }
    } else if(k === "coef"){
      push("cut", .5, .95, `${x.c} × ${y.c} × ${RAD(x.r)} × ${RAD(y.r)}`);
      push("tot", .5, .95, R.same ? `${R.cells} × ${x.r}` : `${R.cells}${RAD(x.r * y.r)}`);
      if(R.same) push("tot", .7, .98, String(R.cells * x.r));
      if(IDX.simp != null){ push("simp", .3, .7, `${R.cells} × ${R.cell.k}${RAD(R.cell.m)}`); push("simp", .6, .98, qfH(R.res.c, R.res.m, 1)); }
    } else if(k === "div"){
      const lead = x.c === 1 && y.c === 1 ? "" : `${x.c === y.c ? "" : `(${x.c} ÷ ${y.c})`}`;
      push("cell", .5, .95, `${lead}${RAD(`${x.r} ÷ ${y.r}`)}`);
      push("side", .5, .95, qfH(R.res.c, R.res.m, 1));
      if(IDX.check != null) eqn("check", .5, .95, `${crHs(y)} × ${qfH(R.res.c, R.res.m, 1)} = ${crHs(x)}`);
    } else if(k === "half"){
      const r2 = RAD(2), half = FR("1", "2");
      note("mid", .5, .95, `the tilted square has area ${half}`);
      eqn("side1", .5, .95, `side = ${RAD(half)} = ${FR("1", r2)}`);
      eqn("side2", .5, .95, `side = ${r2} ÷ 2 = ${FR(r2, "2")}`);
      push("same", .5, .95, FR(r2, "2"));
      return;
    } else {
      const rb = RAD(R.b), topRaw = R.r1 === 1 ? (R.a === 1 ? rb : R.a + rb) : (R.a === 1 ? "" : R.a) + RAD(R.r1 * R.b);
      push("times", .5, .95, `${FR(crHs(x), crHs(y))} × ${FR(rb, rb)}`);
      push("pair", .5, .95, FR(topRaw, String(R.den)));
      if(IDX.simp != null) push("simp", .55, .98, qfH(R.res.c, R.res.m, R.res.d));
    }
    if(IDX.dec != null) eqn("dec", .5, .95, `≈ ${dec2(R.val)}`);
  }
  function buildWork5(push, note, eqn){
    const R = S.R;
    push("cells", .6, .98, R.cells.map((c, i) => cellRawH(c, !i)).join(""));
    if(IDX.simp != null) push("simp", .5, .95, R.cells.map((c, i) => cellSimpH(c, !i)).join(""));
    push("collect", .55, .98, resH(R.res));
    if(IDX.dec != null) eqn("dec", .5, .95, `≈ ${dec2(R.val)}`);
  }

  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a digit,
     a remainder, a node of the dial, an arrow, a tile, the number line...). A frame
     blends the scene before with the scene after, so a step is a pure function of
     the step and its progress, and Back plays it in reverse.
     ===================================================================== */
  let G = null, TL = [], tlKey = "";
  const INK = "#0f172a", SOFT = "#94a3b8", MUTED = "#64748b", LINE = "#334155";
  const REM = "#7c3aed", REMF = "#ede9fe", REMD = "#5b21b6";
  const LOOP = "#ea580c", LOOPF = "#ffedd5", LOOPD = "#c2410c";
  const STOPC = "#16a34a", GREEN = "#15803d", GREENF = "#dcfce7";
  const BLUE = "#2563eb", BLUEF = "#dbeafe", BLUED = "#1d4ed8";
  const RATC = "#1d4ed8", RATF = "#dbeafe", IRRC = "#0f766e", IRRF = "#ccfbf1";
  const MISC = "#dc2626", MISF = "#fee2e2";
  const TILE = { f:"#fde68a", s:"#d97706", t:"#92400e" }, ONEC = "#16a34a";
  const NUMK = ["x", "y", "x0", "y0", "x1", "y1", "w", "hh", "h", "r", "o", "sw", "dr", "sc", "ang", "f", "lw", "v", "lp", "hl", "cur", "st", "fl", "cx", "rpx", "val", "val0", "val1", "rr", "dg", "u", "n", "strike", "lf"];
  const DEF = { o:1, sc:1, dr:1, hl:0, v:0, lp:0, cur:0, st:0, fl:0, dg:0 };
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const put = (m, o) => { m.set(o.id, o); return o; };

  function blend(A, B, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(a.pts && b.pts && a.pts.length === b.pts.length) o.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], lt), lerp(a.pts[i][1], p[1], lt)]);
        if(b.lin) NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(b.lin.includes(k) && va != null && vb != null) o[k] = lerp(va, vb, seg(t, b.dl || 0, b.de == null ? 1 : b.de)); });
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        Object.keys(f).forEach(k => { if(k !== "o" && NUMK.includes(k)) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? 0 : f.o, b.o == null ? 1 : b.o, lt);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, a.out || .6));
        const o = Object.assign({}, a); o.o = (a.o == null ? 1 : a.o) * (1 - lt); out.push(o);
      }
    });
    return out;
  }
  const EMPTY = new Map();
  function frameSprites(){
    const k = S.step, tl = TL[k] || [];
    const pl = (() => { for(let j = k - 1; j > 0; j--) if(TL[j] && TL[j].length) return TL[j]; return null; })();
    let a = { p:0, sc:pl ? pl[pl.length - 1].sc : EMPTY };
    if(!tl.length) return blend(a.sc, a.sc, 1);
    for(const kf of tl){
      if(S.pr <= kf.p + 1e-9){ const t = kf.p > a.p ? (S.pr - a.p) / (kf.p - a.p) : 1; return blend(a.sc, kf.sc, t); }
      a = kf;
    }
    return blend(a.sc, a.sc, 1);
  }

  /* =====================================================================
     MATHS ON THE BOARD: a small typesetter (text, fractions, roots, recurring decimals)
     A token list: "text", { fr:[n, d] }, { rad:"2", idx:"3" }, { dec:{ w, pre, blk, more } },
     { sp:k }, { sup:"2" }, { c:"#hex", t:"text" }.
     ===================================================================== */
  const CW = c => /[0-9]/.test(c) ? .5 : c === "." || c === "," ? .26 : c === " " ? .27 : "−+=×÷<>≈≠".includes(c) ? .68 : c === "…" ? .92 : c === "%" ? .82 : c === "π" ? .56 : /[a-z]/.test(c) ? .5 : c === "√" ? .62 : c === "(" || c === ")" ? .34 : c === "/" ? .36 : c === "?" ? .5 : c === "²" ? .34 : .56;
  const SWC = new Map();
  const strW = s => {
    s = String(s);
    if(SWC.has(s)) return SWC.get(s);
    let w = null;
    try {
      const c = strW.c || (strW.c = document.createElement("canvas").getContext("2d"));
      if(c && c.measureText){
        const f = (getComputedStyle(document.documentElement).getPropertyValue("--mathFont") || "").trim() || "serif";
        w = 0;
        s.split(/([a-z]+)/).forEach(part => { if(!part) return; c.font = (/^[a-z]+$/.test(part) ? "italic " : "") + "700 100px " + f; w += c.measureText(part.replace(/ /g, "\u00a0")).width / 100; });
        if(!(w > 0)) w = null;
      }
    } catch(e){ w = null; }
    if(w == null) w = [...s].reduce((a, ch) => a + CW(ch), 0);
    SWC.set(s, w);
    return w;
  };
  const DADV = .52;   /* the advance of one digit in a drawn decimal */
  function decW(d, spell){
    const body = (d.w ? [...d.w].reduce((w, c) => w + (c === "−" ? .68 : DADV), 0) : 0) + ((d.pre || d.blk || spell) ? .27 : 0);
    const n = spell ? spell : (d.pre.length + d.blk.length);
    return body + n * DADV + ((d.more || spell) ? .95 : 0);
  }
  function tokW(tk){
    if(typeof tk === "string") return strW(tk);
    if(tk.sp != null) return tk.sp;
    if(tk.t != null) return strW(tk.t);
    if(tk.frt) return Math.max(mW(tk.frt[0], 1), mW(tk.frt[1], 1)) * .72 + .34;
    if(tk.fr) return Math.max(strW(tk.fr[0]), strW(tk.fr[1])) * .72 + .3;
    if(tk.rad != null) return .58 + strW(tk.rad) + .12;
    if(tk.dec) return decW(tk.dec, tk.spell);
    if(tk.sup != null) return strW(tk.sup) * .6 + .06;
    if(tk.w != null){ const m = /^( *)(.*?)( *)$/.exec(tk.w); return (m[1].length + m[3].length) * .26 + wordW(m[2]); }
    return 0;
  }
  const mW = (toks, h) => toks.reduce((w, t) => w + tokW(t), 0) * h;
  function txtRun(g, s, x, y, h, fill, anchor){
    const t = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "start", "dominant-baseline":"central", class:"mt" }, g);
    String(s).split(/([a-z]+)/).forEach(part => { if(!part) return; const sp = E("tspan", /^[a-z]+$/.test(part) ? { "font-style":"italic" } : {}, t); sp.textContent = part.replace(/ /g, "\u00a0"); });
    return t;
  }
  function decDraw(g, d, x, y, h, fill, spell, rep){
    let cx = x;
    const put1 = (c, w) => { E("text", { x:(cx + w * h / 2).toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":"middle", "dominant-baseline":"central", class:"mt" }, g).textContent = c; cx += w * h; };
    [...(d.w || "")].forEach(c => put1(c, c === "−" ? .68 : DADV));
    if(d.pre || d.blk || spell) put1(".", .27);
    [...d.pre].forEach(c => put1(c, DADV));
    if(spell){
      let s = ""; while(s.length < spell - d.pre.length) s += d.blk;
      [...s.slice(0, spell - d.pre.length)].forEach(c => put1(c, DADV));
      put1("…", .95); return cx - x;
    }
    const b0 = cx;
    [...d.blk].forEach(c => put1(c, DADV));
    if(d.blk){
      if((rep || S.set.rep) === "bar") E("line", { x1:(b0 + h * .04).toFixed(1), x2:(cx - h * .04).toFixed(1), y1:(y - h * .6).toFixed(1), y2:(y - h * .6).toFixed(1), stroke:fill, "stroke-width":Math.max(1.3, h * .065).toFixed(2), "stroke-linecap":"round" }, g);
      else {
        const dot = i => E("circle", { cx:(b0 + (i + .5) * DADV * h).toFixed(1), cy:(y - h * .62).toFixed(1), r:Math.max(1.5, h * .072).toFixed(2), fill }, g);
        dot(0); if(d.blk.length > 1) dot(d.blk.length - 1);
      }
    }
    if(d.more) put1("…", .95);
    return cx - x;
  }
  function mDraw(g, toks, x, y, h, fill, anchor){
    const W = mW(toks, h);
    let cx = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x;
    toks.forEach(tk => {
      const w = tokW(tk) * h;
      if(typeof tk === "string"){ const lead = tk.length - tk.trimStart().length; txtRun(g, tk.trim(), cx + strW(tk.slice(0, lead)) * h, y, h, fill); }
      else if(tk.t != null) txtRun(g, tk.t, cx, y, h, tk.c || fill);
      else if(tk.frt){
        const fh = h * .72, mid = cx + w / 2, c = tk.c || fill;
        mDraw(g, tk.frt[0], mid, y - h * .5, fh, c, "middle");
        mDraw(g, tk.frt[1], mid, y + h * .52, fh, c, "middle");
        E("line", { x1:(cx + h * .1).toFixed(1), x2:(cx + w - h * .1).toFixed(1), y1:(y + h * .02).toFixed(1), y2:(y + h * .02).toFixed(1), stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linecap":"round" }, g);
      }
      else if(tk.fr){
        const fh = h * .72, m = cx + w / 2, c = tk.c || fill;
        txtRun(g, tk.fr[0], m, y - h * .43, fh, c, "middle");
        txtRun(g, tk.fr[1], m, y + h * .47, fh, c, "middle");
        E("line", { x1:(cx + h * .1).toFixed(1), x2:(cx + w - h * .1).toFixed(1), y1:(y + h * .02).toFixed(1), y2:(y + h * .02).toFixed(1), stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linecap":"round" }, g);
      } else if(tk.rad != null){
        const c = tk.c || fill, top = y - h * .64, rx = cx + h * .56;
        E("path", { d:`M${(cx + h * .02).toFixed(1)},${(y + h * .02).toFixed(1)} l${(h * .12).toFixed(1)},${(-h * .07).toFixed(1)} l${(h * .16).toFixed(1)},${(h * .5).toFixed(1)} L${(rx - h * .03).toFixed(1)},${top.toFixed(1)} H${(cx + w - h * .02).toFixed(1)}`,
          fill:"none", stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round" }, g);
        txtRun(g, tk.rad, rx, y + h * .04, h, c);
        if(tk.idx) txtRun(g, tk.idx, cx + h * .12, y - h * .34, h * .44, c, "middle");
      } else if(tk.dec) decDraw(g, tk.dec, cx, y, h, tk.c || fill, tk.spell, tk.rep);
      else if(tk.sup != null) txtRun(g, tk.sup, cx + h * .04, y - h * .42, h * .6, tk.c || fill);
      else if(tk.w != null){ const e = E("text", { x:cx.toFixed(1), y:y.toFixed(1), "font-size":(h * .86).toFixed(1), fill:tk.c || fill, "dominant-baseline":"central", class:"ui", "font-weight":800 }, g); const m = /^( *)(.*?)( *)$/.exec(tk.w); if(m[1]) e.setAttribute("x", (cx + h * m[1].length * .26).toFixed(1)); e.textContent = m[2].replace(/ /g, "\u00a0"); }
      cx += w;
    });
    return W;
  }
  const ui = (p, t, x, y, h, fill, op, anchor, wt, halo) => { const e = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", class:"ui", opacity:op, "font-weight":wt || null, stroke:halo ? "#fff" : null, "stroke-width":halo ? Math.max(3, h * .3).toFixed(1) : null, "paint-order":halo ? "stroke" : null, "stroke-linejoin":halo ? "round" : null }, p); e.textContent = t; return e; };
  function wordW(t){
    if(!t) return 0;
    try {
      const c = wordW.c || (wordW.c = document.createElement("canvas").getContext("2d"));
      if(c && c.measureText){
        const f = (getComputedStyle(document.documentElement).getPropertyValue("--uiFont") || "").trim() || "sans-serif";
        c.font = "850 100px " + f;
        const w = c.measureText(t).width;
        if(w > 0) return w / 100 * .86;
      }
    } catch(e){}
    return uiW(t, .86);
  }
  const uiW = (t, h) => [...String(t)].reduce((w, c) => w + (c === " " ? .28 : /[A-Z]/.test(c) ? .66 : /[mw]/.test(c) ? .82 : /[ijlt.,:;!'|]/.test(c) ? .3 : /[0-9]/.test(c) ? .56 : .54), 0) * h;
  /* =====================================================================
     DRAWING
     ===================================================================== */
  const AREA = "#16a34a", AREAF = "rgba(34,197,94,.13)", AREAD = "#15803d";
  const PIECE = { f:"#fef3c7", s:"#d97706", t:"#92400e" };
  /* one colour per kind of surd (tab 3): √2 blue, √3 purple, √5 teal, √6 orange, √7 pink */
  const FAMS = [{ c:"#2563eb", f:"#dbeafe", t:"#1d4ed8" }, { c:"#7c3aed", f:"#ede9fe", t:"#5b21b6" }, { c:"#0d9488", f:"#ccfbf1", t:"#0f766e" }, { c:"#ea580c", f:"#ffedd5", t:"#c2410c" }, { c:"#db2777", f:"#fce7f3", t:"#9d174d" }, { c:"#4d7c0f", f:"#ecfccb", t:"#3f6212" }];
  const famOf = m => FAMS[{ 2:0, 3:1, 5:2, 6:3, 7:4 }[m] != null ? { 2:0, 3:1, 5:2, 6:3, 7:4 }[m] : (m % 6)];
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(",")].join("|");
    if(key !== tlKey || !G){
      tlKey = key; G = { W, H, fz, fs:clamp(Math.min(W / 34, H / 17) * fz, 12, 30) };
      TL = ST.map(() => []);
      const t = S.q.tab;
      if(t === 1) buildTL1(); else if(t === 2) buildTL2(); else if(t === 3) buildTL3(); else if(t === 4) buildTL4(); else buildTL5();
    }
  }
  function arrowHead(g, x, y, ang, s, fill, op){
    const a1 = ang + 2.6, a2 = ang - 2.6;
    E("path", { d:`M${x.toFixed(1)},${y.toFixed(1)}L${(x + Math.cos(a1) * s).toFixed(1)},${(y + Math.sin(a1) * s).toFixed(1)}L${(x + Math.cos(a2) * s).toFixed(1)},${(y + Math.sin(a2) * s).toFixed(1)}Z`, fill, opacity:op }, g);
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const opS = op.toFixed(3);
    switch(o.k){
      case "m": {
        const gg = E("g", { opacity:opS }, g);
        if(o.hl > .01 || o.box){
          const W = mW(o.toks, o.h), x = o.anchor === "middle" ? o.x - W / 2 : o.anchor === "end" ? o.x - W : o.x, ph = o.h * (o.tall || (o.toks.some(t => t && (t.fr || t.frt)) ? 2.45 : 1.55));
          E("rect", { x:(x - o.h * .42).toFixed(1), y:(o.y - ph / 2).toFixed(1), width:(W + o.h * .84).toFixed(1), height:ph.toFixed(1), rx:(ph * .28).toFixed(1),
            fill:o.bf || GREENF, stroke:o.bs || GREEN, "stroke-width":2.2, opacity:o.box ? 1 : clamp(o.hl, 0, 1).toFixed(3) }, gg);
        }
        if(o.halo){ const hg = E("g", { stroke:"#fff", "stroke-width":(o.h * .28).toFixed(1), "stroke-linejoin":"round", "paint-order":"stroke" }, gg); mDraw(hg, o.toks, o.x, o.y, o.h, o.col || INK, o.anchor); hg.querySelectorAll("text").forEach(t => { t.setAttribute("stroke", "#fff"); t.setAttribute("paint-order", "stroke"); }); }
        else mDraw(gg, o.toks, o.x, o.y, o.h, o.col || INK, o.anchor);
        if(o.strike > .01){ const W = mW(o.toks, o.h), x = o.anchor === "middle" ? o.x - W / 2 : o.anchor === "end" ? o.x - W : o.x; E("line", { x1:(x - 3).toFixed(1), x2:(x + (W + 6) * clamp(o.strike, 0, 1)).toFixed(1), y1:o.y.toFixed(1), y2:o.y.toFixed(1), stroke:MISC, "stroke-width":2.4, "stroke-linecap":"round" }, gg); }
        break;
      }
      case "u": ui(g, o.t, o.x, o.y, o.h, o.col || MUTED, opS, o.anchor, o.wt || 800, o.halo); break;
      case "line": {
        const dr = clamp(o.dr == null ? 1 : o.dr, 0, 1); if(dr < .005) break;
        const x1 = lerp(o.x0, o.x1, dr), y1 = lerp(o.y0, o.y1, dr);
        E("line", { x1:o.x0.toFixed(1), y1:o.y0.toFixed(1), x2:x1.toFixed(1), y2:y1.toFixed(1), stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-dasharray":o.dash || null, "stroke-linecap":"round", opacity:opS }, g);
        if(o.head && dr > .95) arrowHead(g, x1, y1, Math.atan2(o.y1 - o.y0, o.x1 - o.x0), o.head, o.col || INK, opS);
        break;
      }
      case "rect": E("rect", { x:o.x.toFixed(1), y:o.y.toFixed(1), width:Math.max(0, o.w).toFixed(1), height:Math.max(0, o.hh).toFixed(1), rx:(o.rx || 0).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "circ": E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:Math.max(0, o.r).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "poly": E("polygon", { points:o.pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-linejoin":"round", "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "cross": { const s = o.r; E("path", { d:`M${(o.x - s).toFixed(1)},${(o.y - s).toFixed(1)}L${(o.x + s).toFixed(1)},${(o.y + s).toFixed(1)}M${(o.x + s).toFixed(1)},${(o.y - s).toFixed(1)}L${(o.x - s).toFixed(1)},${(o.y + s).toFixed(1)}`, stroke:o.col || MISC, "stroke-width":(o.sw || 3).toFixed(2), "stroke-linecap":"round", fill:"none", opacity:opS }, g); break; }
      case "badge": { const gg = E("g", { opacity:opS }, g); E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:o.r.toFixed(1), fill:o.fill || "#fff", stroke:o.col, "stroke-width":1.8 }, gg); ui(gg, o.t, o.x, o.y + o.r * .04, o.r * 1.1, o.col, 1, "middle", 950); break; }
      case "brace": {
        /* a bracket under (or over) a length, with its label */
        const y = o.y, d = o.up ? -1 : 1, hk = o.hk || 7;
        E("path", { d:`M${o.x0.toFixed(1)},${(y - d * hk).toFixed(1)}V${y.toFixed(1)}H${o.x1.toFixed(1)}V${(y - d * hk).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round", opacity:opS }, g);
        break;
      }
      case "axis": {
        /* a number line: 0, 1, 2 … n under a length scale u */
        const gg = E("g", { opacity:opS }, g), n = Math.round(o.n);
        E("line", { x1:(o.x - 6).toFixed(1), x2:(o.x + (n + .35) * o.u).toFixed(1), y1:o.y.toFixed(1), y2:o.y.toFixed(1), stroke:LINE, "stroke-width":2.2, "stroke-linecap":"round" }, gg);
        arrowHead(gg, o.x + (n + .35) * o.u + 4, o.y, 0, 8, LINE, 1);
        const every = [1, 2, 5, 10, 20, 50].find(e => e * o.u >= o.lf * 1.9) || 100;
        for(let i = 0; i <= n; i++){ const x = o.x + i * o.u; E("line", { x1:x.toFixed(1), x2:x.toFixed(1), y1:(o.y - (i % every ? 4 : 6)).toFixed(1), y2:(o.y + (i % every ? 4 : 6)).toFixed(1), stroke:LINE, "stroke-width":1.6 }, gg);
          if(o.lab && i % every === 0) txtRun(gg, String(i), x, o.y + o.lf * 1.15, o.lf, MUTED, "middle"); }
        break;
      }
      case "vbrace": {
        /* a bracket beside a height (opening to the right) */
        const x = o.x, hk = o.hk || 7;
        E("path", { d:`M${(x + hk).toFixed(1)},${o.y0.toFixed(1)}H${x.toFixed(1)}V${o.y1.toFixed(1)}H${(x + hk).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round", opacity:opS }, g);
        break;
      }
      case "arc": { const gg = E("path", { d:`M${(o.x + o.r).toFixed(1)},${o.y.toFixed(1)}A${o.r.toFixed(1)},${o.r.toFixed(1)} 0 0 0 ${o.x.toFixed(1)},${(o.y - o.r).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 1.6).toFixed(2), opacity:opS }, g); break; }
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
    sp.forEach(o => drawSprite(E("g", { "data-s":o.id }, root), o));
  }
  /* a scene builder: fresh sprites fade in over [dl, de] of the step */
  function scener(prev){
    const m = new Map();
    const add = (o, dl, de) => { if((!prev || !prev.has(o.id)) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    return { m, add };
  }
  /* the right-hand (or lower) column of statements: one slot each, in order */
  function chipCol(R0, keys, fs){
    const n = Math.max(1, keys.length), w = R0.cx1 - R0.cx0;
    const rowH = Math.min(fs * 2.35, (R0.cy1 - R0.cy0) / n);
    return { x:R0.cx0, w, rowH, y:i => R0.cy0 + rowH * (i + .5), h:Math.min(fs * 1.05, rowH * .52) };
  }
  function chipTok(C, toks, max){ const h0 = C.h; const need = mW(toks, 1); return Math.max(9, Math.min(h0, (C.w - 12) / Math.max(1e-6, need), max || 99)); }
  /* the board split into the picture and a column of statements */
  function region(){
    const W = G.W, H = G.H, fs = G.fs, pad = Math.max(12, fs * .8);
    const land = W >= H * 1.05;
    if(land){ const cw = clamp(W * .36, 150, 430); return { land, pad, sx0:pad, sx1:W - pad - cw - fs * .6, sy0:pad, sy1:H - pad, cx0:W - pad - cw, cx1:W - pad, cy0:pad + fs * .3, cy1:H - pad - fs * .3 }; }
    const ch = clamp(H * .3, 100, 250);
    return { land, pad, sx0:pad, sx1:W - pad, sy0:pad, sy1:H - pad - ch - fs * .5, cx0:pad + fs * .3, cx1:W - pad - fs * .3, cy0:H - pad - ch, cy1:H - pad };
  }

  /* =====================================================================
     TAB 1: a square of area n on 1-unit squares; its side is √n
     ===================================================================== */
  function layout1(){
    const fs = G.fs, R0 = region(), q = S.q, R = S.R, k = q.kind;
    const labW = fs * 3.6, labH = fs * 1.7;
    const cam = N => {
      const u = Math.max(4, Math.min((R0.sx1 - R0.sx0 - labW - fs * .4) / N, (R0.sy1 - R0.sy0 - labH - fs * .3) / N));
      const x0 = R0.sx0 + labW + Math.max(0, ((R0.sx1 - R0.sx0 - labW) - N * u) / 2), y0 = R0.sy1 - labH;
      return { N, u, X:v => x0 + v * u, Y:v => y0 - v * u };
    };
    const L = { R0, cam };
    if(k === "sq") L.N = Math.round(R.s) + .35;
    else if(k === "between") L.N = R.a0 + 1.35;
    else if(k === "exact") L.N = R.ab[0] + R.ab[1] + .35;
    else if(k === "undo"){ L.N = Math.ceil(R.s) + 1.2; L.NB = R.n + .35; }
    else L.N = Math.round(R.s) + 1.4;
    const keys = k === "sq" ? ["cnt", "side"] : k === "between" ? ["in", "out", "side", "surd", "chk", "dec"] : k === "exact" ? ["tilt", "side", "btw", "chk", "dec"] :
      k === "undo" ? ["ar", "oth"] : ["p1", "p3", "z", "neg"];
    if(IDX.mis != null) keys.push("mis");
    L.keys = keys.filter(x => !(x === "chk" && IDX.check == null) && !(x === "dec" && IDX.dec == null));
    L.C = chipCol(R0, L.keys, fs);
    G.L1 = L;
  }
  function sc1(st, prev){
    const { m, add } = scener(prev), q = S.q, R = S.R, L = G.L1, fs = G.fs, k = q.kind, n = R.n;
    const c = L.cam(st.N || L.N), X = c.X, Y = c.Y, u = c.u, lf = clamp(fs * .7, 10, 16);
    /* the grid of unit squares */
    const gn = Math.floor(st.N || L.N);
    for(let i = 0; i <= gn; i++){
      add({ id:"gx" + i, k:"line", x0:X(i), x1:X(i), y0:Y(0), y1:Y(gn), col:i ? "#e2e8f0" : "#94a3b8", sw:i ? 1.1 : 1.6, z:1, out:.35 }, .05, .5);
      add({ id:"gy" + i, k:"line", x0:X(0), x1:X(gn), y0:Y(i), y1:Y(i), col:i ? "#e2e8f0" : "#94a3b8", sw:i ? 1.1 : 1.6, z:1, out:.35 }, .05, .5);
      if(st.ax) add({ id:"ax" + i, k:"u", t:String(i), x:X(i), y:Y(0) + lf * 1.1, h:lf, col:MUTED, wt:850, z:6, out:.3 }, .1 + i * .03, .5 + i * .03);
    }
    /* the square of area n (side t) */
    if(st.sq != null){
      const t = st.sq;
      add({ id:"sq", k:"rect", x:X(0), y:Y(t), w:t * u, hh:t * u, fill:st.sqFill || AREAF, stroke:AREA, sw:2.6, z:4 }, .1, .6);
      if(st.row){ add({ id:"row", k:"rect", x:X(0), y:Y(1), w:t * u, hh:u, fill:"rgba(37,99,235,.14)", stroke:BLUE, sw:1.6, z:5, out:.3 }, .1, .5);
        for(let i = 0; i < Math.round(t); i++) add({ id:"rc" + i, k:"u", t:String(i + 1), x:X(i + .5), y:Y(.5), h:clamp(u * .42, 9, fs), col:BLUED, wt:900, z:6, out:.3 }, .2 + i * .05); }
      const ah = clamp(Math.min(t * u * .2, fs * 1.2), 10, fs * 1.25);
      if(st.aL === "n" && t * u > 26) add({ id:"aN", k:"u", t:`area ${n}`, x:X(t / 2), y:Y(t / 2), h:ah, col:AREAD, wt:950, halo:1, z:7, out:.3 }, .4);
      if(st.aL === "?" && t * u > 26) add({ id:"aQ", k:"u", t:"area ?", x:X(t / 2), y:Y(t / 2), h:ah, col:AREAD, wt:950, halo:1, z:7, out:.3 }, .4);
      if(st.sL){
        const toks = st.sL === "num" ? [String(Math.round(R.s))] : [{ rad:String(n) }];
        add({ id:"sL" + st.sL, k:"m", toks, x:X(0) - fs * .45, y:Y(t / 2), h:clamp(fs * 1.05, 12, 26), anchor:"end", col:BLUED, z:7, out:.3 }, .3);
      }
      if(st.edge) add({ id:"edge", k:"line", x0:X(0), y0:Y(0), x1:X(t), y1:Y(0), col:BLUE, sw:5, z:6, from:{ dr:0 } }, .05, .6);
    }
    if(st.pt) add({ id:"pt", k:"circ", x:X(0), y:Y(0), r:6, fill:AREA, stroke:"#fff", sw:2, z:8 }, .5, .9);
    if(st.inSq) add({ id:"inSq", k:"rect", x:X(0), y:Y(R.a0), w:R.a0 * u, hh:R.a0 * u, fill:"rgba(37,99,235,.07)", stroke:BLUE, sw:2.2, dash:"7 5", z:3 }, .1, .6);
    if(st.outSq) add({ id:"outSq", k:"rect", x:X(0), y:Y(R.a0 + 1), w:(R.a0 + 1) * u, hh:(R.a0 + 1) * u, fill:"none", stroke:REM, sw:2.2, dash:"7 5", z:3 }, .1, .6);
    /* tab 1, exact: the (a + b) square, cut down to the tilted square of area n */
    if(st.big){
      const [a, b] = R.ab, s = a + b;
      add({ id:"bigSq", k:"rect", x:X(0), y:Y(s), w:s * u, hh:s * u, fill:"rgba(148,163,184,.06)", stroke:LINE, sw:2.4, z:3, out:.3 }, .05, .5);
      if(st.bigLab) add({ id:"bigL", k:"u", t:`area ${s * s}`, x:X(s / 2), y:Y(s / 2), h:clamp(u * .5, 11, fs * 1.1), col:LINE, wt:900, halo:1, z:6, out:.3 }, .4);
      if(st.tilt){
        const P = (x, y) => [X(x), Y(y)], T = [[a, 0], [s, a], [b, s], [0, b]];
        const corners = [[[0, 0], [a, 0], [0, b]], [[a, 0], [s, 0], [s, a]], [[s, a], [s, s], [b, s]], [[b, s], [0, s], [0, b]]];
        corners.forEach((cc, i) => add({ id:"cn" + i, k:"poly", pts:cc.map(p => P(p[0], p[1])), fill:"rgba(148,163,184,.25)", stroke:"#94a3b8", sw:1.2, z:3, out:.3 }, .1 + i * .08, .45 + i * .08));
        add({ id:"tiltSq", k:"poly", pts:T.map(p => P(p[0], p[1])), fill:AREAF, stroke:AREA, sw:2.8, z:4, out:.3 }, .45, .85);
        const ca = a * b / 2, cl = ca === .5 ? "½" : String(ca);
        if(st.cl) corners.forEach((cc, i) => { const cx = (cc[0][0] + cc[1][0] + cc[2][0]) / 3, cy = (cc[0][1] + cc[1][1] + cc[2][1]) / 3; add({ id:"cl" + i, k:"m", toks:[cl], x:X(cx), y:Y(cy), h:clamp(u * .3, 9, fs * .9), anchor:"middle", col:MUTED, z:5, out:.3 }, .3 + i * .08); });
        add({ id:"tiltL", k:"u", t:`area ${n}`, x:X(s / 2), y:Y(s / 2), h:clamp(u * .42, 11, fs * 1.1), col:AREAD, wt:950, halo:1, z:7, out:.3 }, .8);
      }
      if(st.diag){
        add({ id:"rectD", k:"rect", x:X(0), y:Y(b), w:a * u, hh:b * u, fill:"rgba(37,99,235,.08)", stroke:BLUE, sw:2, dash:"6 4", z:4, out:.3 }, .05, .4);
        add({ id:"sideD", k:"line", x0:X(0), y0:Y(b), x1:X(a), y1:Y(0), col:BLUE, sw:4.5, z:6, out:.3, from:{ dr:0 } }, .2, .7);
        add({ id:"sideT", k:"m", toks:[{ rad:String(n) }], x:X(a / 2) - fs * .3, y:Y(b / 2) - fs * .2, h:clamp(fs * 1.05, 12, 26), anchor:"end", col:BLUED, halo:1, z:8, out:.3 }, .65);
      }
    }
    /* undo: the n by n square, its side n */
    if(st.sqB){
      add({ id:"sqB", k:"rect", x:X(0), y:Y(n), w:n * u, hh:n * u, fill:"rgba(124,58,237,.06)", stroke:REM, sw:2.4, z:3 }, .25, .7);
      add({ id:"sqBL", k:"u", t:`area ${n * n}`, x:X(n * .6), y:Y(n * .6), h:clamp(fs * 1.05, 11, 24), col:REMD, wt:950, halo:1, z:7 }, .55);
      add({ id:"sqBs", k:"m", toks:[String(n)], x:X(0) - fs * .45, y:Y(n * .62), h:clamp(fs * 1.05, 12, 26), anchor:"end", col:REMD, z:7 }, .6);
    }
    /* edge: a square of area −n can't be drawn */
    if(st.ghost){
      const t = Math.round(R.s);
      add({ id:"ghost", k:"rect", x:X(0), y:Y(t), w:t * u, hh:t * u, fill:"rgba(220,38,38,.05)", stroke:MISC, sw:2.2, dash:"8 6", z:4 }, .1, .5);
      add({ id:"ghostL", k:"u", t:`area −${n}?`, x:X(t / 2), y:Y(t * .64), h:clamp(fs * 1.05, 11, 24), col:MISC, wt:950, halo:1, z:7 }, .35);
      add({ id:"ghostX", k:"cross", x:X(t / 2), y:Y(t * .3), r:clamp(t * u * .14, 8, 26), col:MISC, sw:4, z:7 }, .55);
    }
    /* the statements */
    const C = L.C, chip = (key, toks, col, o) => {
      const i = L.keys.indexOf(key); if(i < 0) return;
      const h = chipTok(C, toks);
      add(Object.assign({ id:"ch_" + key, k:"m", toks, x:C.x + (o && o.box ? h * .5 : 0), y:C.y(i), h, anchor:"start", col:col || INK, z:9 }, o || {}), .45);
    };
    const rn = { rad:String(n) }, a0 = R.a0, a1 = a0 + 1, s = Math.round(R.s);
    (st.chips || []).forEach(key => {
      switch(key){
        case "cnt": chip(key, [`${s} × ${s} = ${n}`], BLUED); break;
        case "side": chip(key, k === "sq" ? [rn, ` = ${s}`] : [`${a0} < `, rn, ` < ${a1}`], INK, st.ansBox ? { box:1 } : null); break;
        case "in": chip(key, [`${a0}`, { sup:"2" }, ` = ${a0 * a0}`, { w:`   less than ${n}` }], BLUED); break;
        case "out": chip(key, [`${a1}`, { sup:"2" }, ` = ${a1 * a1}`, { w:`   more than ${n}` }], REMD); break;
        case "surd": chip(key, [rn, { w:"  a surd: an exact length" }], IRRC, st.ansBox ? { box:1, bf:IRRF, bs:IRRC } : null); break;
        case "chk": chip(key, ["(", rn, ")", { sup:"2" }, ` = ${n}`], AREAD); break;
        case "dec": chip(key, [rn, ` ≈ ${R.d2}`], MUTED); break;
        case "tilt": { const [aa, bb] = R.ab, sz = aa + bb, ca = aa * bb / 2; chip(key, [`${sz * sz} − 4 × ${ca === .5 ? "½" : ca} = ${n}`], AREAD); break; }
        case "btw": chip(key, [`${a0} < `, rn, ` < ${a1}`], INK, st.ansBox ? { box:1 } : null); break;
        case "ar": chip(key, ["(", rn, ")", { sup:"2" }, ` = ${n}`], AREAD, st.ansBox ? { box:1 } : null); break;
        case "oth": chip(key, [{ rad:`${n}²` }, ` = ${n}`], REMD, st.ansBox ? { box:1, bf:REMF, bs:REM } : null); break;
        case "p1": chip(key, [`${s}`, { sup:"2" }, ` = ${n}`, { w:"   and   " }, `(−${s})`, { sup:"2" }, ` = ${n}`], MUTED); break;
        case "p2": break;
        case "p3": chip(key, [rn, ` = ${s}`, { w:"   the positive one" }], BLUED, st.ansBox ? { box:1, bf:BLUEF, bs:BLUE } : null); break;
        case "z": chip(key, [{ rad:"0" }, " = 0"], AREAD, st.ansBox ? { box:1 } : null); break;
        case "neg": chip(key, [{ rad:"−" + n }, { w:"   undefined" }], MISC, st.ansBox ? { box:1, bf:MISF, bs:MISC } : null); break;
        case "mis": { const M = misOf(q, R); if(M) chip(key, M.toks.concat(["  ✗"]), MISC, { box:1, bf:MISF, bs:MISC, strike:st.misX ? 1 : 0 }); break; }
      }
    });
    return m;
  }
  function buildTL1(){
    layout1();
    const q = S.q, R = S.R, L = G.L1, k = q.kind, s = R.s;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); if(ch.chips === undefined && ch.addChip) st.chips = (st.chips || []).concat(ch.addChip); const sc = sc1(st, prev); TL[i].push({ p, sc }); prev = sc; };
    const C = (...ks) => ({ addChip:ks });
    if(k === "sq"){
      K("area", 1, { N:L.N, sq:s, aL:"n" });
      K("count", 1, Object.assign({ ax:1, row:1 }, C("cnt")));
      K("side", 1, Object.assign({ row:0, sL:"num", edge:1 }, C("side")));
    } else if(k === "between"){
      K("area", 1, { N:L.N, sq:s, aL:"n", sL:"rad" });
      K("in", 1, Object.assign({ inSq:1 }, C("in")));
      K("out", 1, Object.assign({ outSq:1 }, C("out")));
      K("side", 1, Object.assign({ ax:1, edge:1 }, C("side")));
      K("surd", 1, C("surd"));
      K("check", 1, C("chk"));
      K("dec", 1, C("dec"));
    } else if(k === "exact"){
      K("big", 1, { N:L.N, big:1, bigLab:1 });
      K("tilt", 1, Object.assign({ tilt:1, cl:1, bigLab:0 }, C("tilt")));
      K("side", 1, Object.assign({ diag:1, cl:0 }, C("side")));
      K("between", 1, C("btw"));
      K("check", 1, C("chk"));
      K("dec", 1, C("dec"));
    } else if(k === "undo"){
      K("square", 1, { N:L.N, sq:s, aL:"?", sL:"rad" });
      K("area", 1, Object.assign({ aL:"n" }, C("ar")));
      K("other", 1, Object.assign({ N:L.NB, sqB:1, aL:null }, C("oth")));
    } else {
      const t = Math.round(s);
      K("pos", .45, Object.assign({ N:L.N, sq:t, aL:"n", sL:"num" }, C("p1")));
      K("pos", 1, C("p3"));
      K("zero", .25, { aL:null, sL:null });
      K("zero", 1, Object.assign({ sq:0, pt:1 }, C("z")));
      K("neg", 1, Object.assign({ ghost:1, sq:null, pt:0 }, C("neg")));
    }
    K("mis", 1, C("mis"));
    K("ans", 1, { ansBox:1, misX:1 });
  }

  /* =====================================================================
     TAB 2: cut the square of area n into a k × k grid of equal squares
     ===================================================================== */
  function layout2(){
    const fs = G.fs, R0 = region(), q = S.q, R = S.R, k = q.kind;
    const labH = fs * 2.9;
    const P = Math.max(60, Math.min(R0.sx1 - R0.sx0 - fs, R0.sy1 - R0.sy0 - labH));
    const x0 = R0.sx0 + Math.max(0, (R0.sx1 - R0.sx0 - P) / 2), y0 = R0.sy0 + Math.max(0, (R0.sy1 - R0.sy0 - labH - P) / 2);
    const keys = k === "simp" ? ["f", "pc", "sd", "why", "chk", "dec"] : k === "steps" ? ["f", "c1", "c2", "pc", "sd", "why", "chk"] : k === "entire" ? ["pc", "sd", "ar", "rt", "why", "chk"] : ["pr", "tr", "nn"];
    if(IDX.mis != null) keys.push("mis");
    const keep = keys.filter(x => !(x === "why" && IDX.why == null) && !(x === "chk" && IDX.check == null) && !(x === "dec" && IDX.dec == null));
    G.L2 = { R0, P, x0, y0, labH, keys:keep, C:chipCol(R0, keep, fs) };
  }
  function sc2(st, prev){
    const { m, add } = scener(prev), q = S.q, R = S.R, L = G.L2, fs = G.fs, k = q.kind;
    const P = L.P, x0 = L.x0, y0 = L.y0, n = R.n, kk = R.k, mm = R.m, lf = clamp(fs * .8, 11, 19);
    const gap = st.gap || 0;
    /* the big square (for entire, the pieces make it) */
    if(st.big) add({ id:"big", k:"rect", x:x0, y:y0, w:P, hh:P, fill:k === "entire" ? "none" : AREAF, stroke:AREA, sw:3, z:3 }, .05, .55);
    if(st.aBig) add({ id:"aBig", k:"u", t:`area ${n}`, x:x0 + P / 2, y:y0 + P / 2, h:clamp(P * .09, 12, fs * 1.6), col:AREAD, wt:950, halo:1, z:8, out:.3 }, .4);
    /* cut lines */
    const cut = (pre, c, col, sw, dash, dl) => { for(let i = 1; i < c; i++){
      add({ id:pre + "v" + i, k:"line", x0:x0 + P * i / c, x1:x0 + P * i / c, y0:y0, y1:y0 + P, col, sw, dash, z:5, from:{ dr:0 } }, dl + i * .04, dl + .35 + i * .04);
      add({ id:pre + "h" + i, k:"line", x0:x0, x1:x0 + P, y0:y0 + P * i / c, y1:y0 + P * i / c, col, sw, dash, z:5, from:{ dr:0 } }, dl + .25 + i * .04, dl + .6 + i * .04); } };
    if(st.cut1) cut("f", R.s0, AREAD, 2.8, null, .05);
    if(st.cut) cut("c", kk, k === "steps" ? "rgba(21,128,61,.75)" : AREAD, st.cut1 ? 1.6 : 2.2, null, .05);
    if(st.tryCut) cut("t", 2, MISC, 2.4, "8 6", .05);
    /* pieces, each with its area */
    const ps = P / kk, pe = (P - gap * (kk - 1)) / kk;   /* pe: a piece while they are spread apart */
    const pX = i => x0 + i * (pe + gap), pY = j => y0 + j * (pe + gap);
    if(k === "entire" && st.pcs){
      for(let i = 0; i < kk; i++) for(let j = 0; j < kk; j++)
        add({ id:"pr" + i + "_" + j, k:"rect", x:pX(i) + 1, y:pY(j) + 1, w:pe - 2, hh:pe - 2, rx:3, fill:PIECE.f, stroke:PIECE.s, sw:1.6, z:4 }, .05 + (i + j) * .03, .45 + (i + j) * .03);
    }
    const pl = clamp(ps * .32, 9, fs * 1.15);
    if(st.pcs && ps > 18){
      for(let i = 0; i < kk; i++) for(let j = 0; j < kk; j++){
        const cx = k === "entire" ? pX(i) + pe / 2 : x0 + (i + .5) * ps, cy = k === "entire" ? pY(j) + pe / 2 : y0 + (j + .5) * ps;
        add({ id:"pl" + i + "_" + j, k:"u", t:String(mm), x:cx, y:cy, h:k === "entire" ? clamp(pe * .32, 9, fs * 1.15) : pl, col:PIECE.t, wt:900, z:7, out:.3 }, .3 + (i + j) * .02);
      }
    }
    if(st.hl) add({ id:"hl", k:"rect", x:x0, y:y0 + P - ps, w:ps, hh:ps, fill:"rgba(245,158,11,.35)", stroke:PIECE.s, sw:2.4, z:6, out:.3 }, .05, .45);
    if(st.qlab){
      const s0 = R.s0, qs = P / s0, a = n / (s0 * s0);
      for(let i = 0; i < s0; i++) for(let j = 0; j < s0; j++) add({ id:"ql" + i + "_" + j, k:"u", t:String(a), x:x0 + (i + .5) * qs, y:y0 + (j + .5) * qs, h:clamp(qs * .22, 11, fs * 1.4), col:AREAD, wt:950, halo:1, z:7, out:.3 }, .45);
    }
    if(st.tryLab){
      for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++) add({ id:"tl" + i + "_" + j, k:"u", t:String(n / 4), x:x0 + (i + .5) * P / 2, y:y0 + (j + .5) * P / 2, h:clamp(P * .07, 11, fs * 1.3), col:MISC, wt:950, halo:1, z:7, out:.3 }, .5);
    }
    /* the side, underneath */
    const by = y0 + P + fs * .45, sh = clamp(fs * 1.05, 13, 27);
    if(st.ticks){
      const each = mW([{ rad:String(mm) }], 1) * clamp(fs * .7, 9, 16) + 6 <= ps;
      for(let i = 0; i < kk; i++){
        add({ id:"bt" + i, k:"brace", x0:x0 + i * ps + 3, x1:x0 + (i + 1) * ps - 3, y:by, hk:6, col:BLUE, sw:2, z:6, out:.3 }, .05 + i * .05, .4 + i * .05);
        if(each || i === 0) add({ id:"btl" + i, k:"m", toks:[{ rad:String(mm) }], x:x0 + (i + .5) * ps, y:by + fs * .55, h:clamp(fs * .62, 9, 15), anchor:"middle", col:BLUED, z:7, out:.3 }, .3 + i * .05);
      }
    }
    if(st.sL){
      const toks = st.sL === "rad" ? [{ rad:String(n) }] : st.sL === "km" ? [{ rad:String(n) }, " = " + kk, { rad:String(mm) }] : st.sL === "kmOnly" ? [String(kk), { rad:String(mm) }] : st.sL === "root" ? [String(kk), { rad:String(mm) }, " = ", { rad:String(n) }] : [{ rad:String(n) }];
      add({ id:"sL_" + st.sL, k:"m", toks, x:x0 + P / 2, y:st.ticks ? y0 + P + fs * 2.05 : y0 + P + fs * 1.1, h:sh, anchor:"middle", col:st.sL === "rad" ? BLUED : INK, z:8, out:.3, box:st.ansBox && st.sL !== "rad" ? 1 : 0 }, .35);
    }
    /* the statements */
    const C = L.C, chip = (key, toks, col, o) => {
      const i = L.keys.indexOf(key); if(i < 0) return;
      const h = chipTok(C, toks);
      add(Object.assign({ id:"ch_" + key, k:"m", toks, x:C.x + (o && (o.box || o.hl) ? h * .5 : 0), y:C.y(i), h, anchor:"start", col:col || INK, z:9 }, o || {}), .45);
    };
    const facs = R.sqf, rad = x => ({ rad:String(x) });
    (st.chips || []).forEach(key => {
      switch(key){
        case "f": {
          const pickS = k === "steps" ? R.s0 : kk;
          const toks = []; facs.forEach((s, i) => { if(i) toks.push("   "); toks.push(`${s * s}`); });
          chip(key, [`${n} = ${pickS * pickS} × ${n / (pickS * pickS)}`].concat(facs.length > 1 ? [{ w:"   (" + facs.map(s => s * s).join(", ") + " go in)" }] : []), AREAD, { box:1, bf:"#f0fdf4", bs:"rgba(21,128,61,.45)" });
          break;
        }
        case "c1": chip(key, [rad(n), " = " + R.s0, rad(n / (R.s0 * R.s0)), { w:"   finished?" }], MUTED); break;
        case "c2": chip(key, [`${n / (R.s0 * R.s0)} = ${R.s1 * R.s1} × ${mm}`], AREAD); break;
        case "pc": chip(key, k === "entire" ? [{ w:`each piece: area ${mm}, side ` }, rad(mm)] : [`${n} ÷ ${kk * kk} = ${mm}`, { w:"   side " }, rad(mm)], PIECE.t); break;
        case "sd": chip(key, k === "entire" ? [{ w:"side  " }, String(kk), rad(mm)] : [rad(n), " = " + kk, rad(mm)], INK, st.ansBox && k !== "entire" ? { box:1 } : null); break;
        case "ar": chip(key, [{ w:"area  " }, `${kk * kk} × ${mm} = ${n}`], AREAD); break;
        case "rt": chip(key, [String(kk), rad(mm), " = ", rad(n)], INK, st.ansBox ? { box:1 } : null); break;
        case "why": chip(key, k === "entire" ? [String(kk), rad(mm), " = ", rad(kk * kk), " × ", rad(mm), " = ", rad(n)] : [rad(`${kk * kk} × ${mm}`), " = ", rad(kk * kk), " × ", rad(mm), " = " + kk, rad(mm)], BLUED); break;
        case "chk": chip(key, ["(" + kk, rad(mm), ")", { sup:"2" }, ` = ${kk * kk} × ${mm} = ${n}`], AREAD); break;
        case "dec": chip(key, [rad(n), ` ≈ ${R.d2}`], MUTED); break;
        case "pr": chip(key, [`${n} = ${R.primes.join(" × ")}`], INK); break;
        case "tr": chip(key, [`${n} ÷ 4 = ${n / 4}`, { w:"   not whole  ✗" }], MISC); break;
        case "nn": chip(key, [rad(n), { w:"   as simple as it gets" }], INK, st.ansBox ? { box:1 } : null); break;
        case "mis": { const M = misOf(q, R); if(M) chip(key, M.toks.concat(["  ✗"]), MISC, { box:1, bf:MISF, bs:MISC, strike:st.misX ? 1 : 0 }); break; }
      }
    });
    return m;
  }
  function buildTL2(){
    layout2();
    const q = S.q, k = q.kind;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); if(ch.addChip) st.chips = (st.chips || []).concat(ch.addChip); const sc = sc2(st, prev); TL[i].push({ p, sc }); prev = sc; };
    const C = (...ks) => ({ addChip:ks });
    if(k === "simp" || k === "steps"){
      K("big", 1, { big:1, aBig:1, sL:"rad" });
      K("sqf", 1, C("f"));
      if(k === "simp") K("cut", 1, { cut:1, aBig:0 });
      else { K("cut1", 1, Object.assign({ cut1:1, aBig:0, qlab:1 }, C("c1"))); K("again", 1, Object.assign({ cut:1, qlab:0 }, C("c2"))); }
      K("piece", 1, Object.assign({ pcs:1, hl:1 }, C("pc")));
      K("side", 1, Object.assign({ ticks:1, hl:0, sL:"km" }, C("sd")));
      K("why", 1, C("why"));
      K("check", 1, C("chk"));
      K("dec", 1, C("dec"));
    } else if(k === "entire"){
      const g = Math.max(6, G.L2.P / q.c * .14);
      K("grid", 1, Object.assign({ pcs:1, gap:g }, C("pc")));
      K("side", 1, Object.assign({ gap:0, big:1, ticks:1, sL:"kmOnly" }, C("sd")));
      K("area", 1, C("ar"));
      K("root", 1, Object.assign({ sL:"root" }, C("rt")));
      K("why", 1, C("why"));
      K("check", 1, C("chk"));
    } else {
      K("big", 1, { big:1, aBig:1, sL:"rad" });
      K("sqf", 1, C("pr"));
      K("try", 1, Object.assign({ tryCut:1, tryLab:1, aBig:0 }, C("tr")));
      K("ans", .4, { tryCut:0, tryLab:0, aBig:1 });
      K("ans", 1, C("nn"));
    }
    K("mis", 1, C("mis"));
    K("ans", 1, { ansBox:1, misX:1 });
  }

  /* =====================================================================
     TAB 3: surds as lengths, end to end on a number line
     Positive terms lie on the line from 0; a term taken away lies above the
     end of them, running back. A term that simplifies splits into pieces.
     ===================================================================== */
  function layout3(){
    const W = G.W, H = G.H, fs = G.fs, q = S.q, R = S.R, k = q.kind, pad = Math.max(12, fs * .8);
    const lf = clamp(fs * .72, 10, 16), labH = clamp(fs * 1.02, 12, 24);
    const wN = Math.max(R.lenP, k === "unlike" ? Math.sqrt(q.terms[0].r + q.terms[1].r) : 0);
    const nT = Math.max(1, Math.ceil(wN));
    const u = (W - 2 * pad - 40) / (nT + .55);
    const rodH = clamp(Math.min(H * .12, u * .62), 22, 58);
    const x0 = pad + 16;
    const lineY = k === "unlike" ? H * .62 : R.hasNeg ? Math.min(H - pad - lf * 2.4, H * .72) : Math.min(H - pad - lf * 2.4, H * .62);
    const yP = lineY - rodH / 2 - 3, yN = yP - rodH - labH * 2.3;
    /* pieces: every term as k pieces of √m (or one rod until it is split) */
    const items = [];
    R.ts.forEach((t, i) => { items.push({ i, t, len:t.c * Math.sqrt(t.r), pl:Math.sqrt(t.m), n:t.k }); });
    const pos = items.filter(it => it.t.s > 0), neg = items.filter(it => it.t.s < 0);
    /* in the order typed */
    let x = 0; pos.forEach(it => { it.x = x; x += it.len; it.row = "P"; });
    let e = R.lenP; neg.forEach(it => { e -= it.len; it.x = e; it.row = "N"; });
    /* grouped: like with like, each group's take-aways at the end of its block */
    const gx = new Map(); let gxv = 0;
    R.groups.forEach(g => {
      const ps = g.idx.map(i => items[i]).filter(it => it.t.s > 0), ns = g.idx.map(i => items[i]).filter(it => it.t.s < 0);
      const start = gxv;
      ps.forEach(it => { gx.set(it.i, gxv); gxv += it.len; });
      let ee = gxv; ns.forEach(it => { ee -= it.len; gx.set(it.i, ee); });
      if(ee < start){ const d = start - ee; ps.forEach(it => gx.set(it.i, gx.get(it.i) + d)); ns.forEach(it => gx.set(it.i, gx.get(it.i) + d)); gxv += d; }
      g.x0 = start; g.end = gxv;
    });
    items.forEach(it => { it.gx = gx.get(it.i); });
    G.L3 = { pad, lf, rodH, u, x0, X:v => x0 + v * u, lineY, yP, yN, nT, items };
  }
  /* the pieces of one item, as x positions (in units) */
  function piecesOf(it, base){ const out = []; for(let j = 0; j < it.n; j++) out.push(base + j * it.pl); return out; }
  function sc3(st, prev){
    const { m, add } = scener(prev), q = S.q, R = S.R, L = G.L3, fs = G.fs, k = q.kind, X = L.X, u = L.u, rh = L.rodH, lf = L.lf;
    add({ id:"axis", k:"axis", x:L.x0, u, y:L.lineY, n:L.nT, lab:1, lf, z:2 }, .05, .45);
    const labH = clamp(fs * 1.02, 12, 24);
    const kept = new Map();   /* group m → how many pieces count, and which are struck */
    if(st.count || st.join){
      R.groups.forEach(g => {
        const ps = [], ns = [];
        g.idx.forEach(i => { const it = L.items[i]; for(let j = 0; j < it.n; j++) (it.t.s > 0 ? ps : ns).push(it.i + "_" + j); });
        const struck = new Set();
        /* take-aways strike the positive pieces under them: the last ones of the group */
        const nStrike = Math.min(ps.length, ns.length);
        for(let j = 0; j < nStrike; j++) struck.add(ps[ps.length - 1 - j]);
        kept.set(g.m, { ps, ns, struck, nS:nStrike });
      });
    }
    L.items.forEach(it => {
      const t = it.t, fam = famOf(t.m), neg = t.s < 0, base = st.grouped ? it.gx : it.x, y = neg ? L.yN : L.yP;
      const fill = neg ? MISF : fam.f, stroke = neg ? MISC : fam.c;
      const split = !t.need || st.split;
      if(!split){
        add({ id:"rod" + it.i, k:"rect", x:X(base), y:y - rh / 2, w:it.len * u, hh:rh, rx:4, fill, stroke, sw:2, dash:neg ? "6 4" : null, z:4, out:.35 }, .05 + it.i * .12, .45 + it.i * .12);
        if(st.lab) add({ id:"rl" + it.i, k:"m", toks:termToks(t), x:X(base + it.len / 2), y:y - rh / 2 - labH * .9, h:labH, anchor:"middle", col:neg ? MISC : fam.t, z:7, out:.3 }, .3 + it.i * .12);
      } else {
        piecesOf(it, base).forEach((px, j) => {
          const id = it.i + "_" + j, K = kept.get(t.m), isStruck = K && K.struck.has(id) && !neg;
          const joinOut = st.join && (neg || isStruck);
          add({ id:"pc" + id, k:"rect", x:X(px) + 1, y:y - rh / 2, w:it.pl * u - 2, hh:rh, rx:3, fill, stroke, sw:1.8, dash:neg ? "5 4" : null, z:4, o:joinOut ? 0 : isStruck ? .35 : 1, out:.35 }, .05 + it.i * .12 + j * .03, .45 + it.i * .12 + j * .03);
          if(isStruck && !st.join) add({ id:"x" + id, k:"cross", x:X(px + it.pl / 2), y, r:Math.min(rh * .32, it.pl * u * .3), col:MISC, sw:2.6, z:6 }, .35, .7);
          const pw = it.pl * u, plab = clamp(Math.min(rh * .42, fs * .8), 8, 18);
          if(it.n > 1 && !st.join && pw > mW([{ rad:String(t.m) }], plab) + 6 && !st.count) add({ id:"pt" + id, k:"m", toks:[{ rad:String(t.m) }], x:X(px + it.pl / 2), y, h:plab, anchor:"middle", col:neg ? MISC : fam.t, z:6, out:.3 }, .35);
        });
        if(st.lab && !st.split && !st.count && !st.join) add({ id:"rl" + it.i, k:"m", toks:termToks(t), x:X(base + it.len / 2), y:y - rh / 2 - labH * .9, h:labH, anchor:"middle", col:neg ? MISC : fam.t, z:7, out:.3 }, .3 + it.i * .12);
        if(st.split && !st.join) add({ id:"rs" + it.i, k:"m", toks:simpToks(t), x:X(base + it.len / 2), y:y - rh / 2 - labH * .9, h:labH, anchor:"middle", col:neg ? MISC : fam.t, z:7, out:.3 }, .45 + it.i * .1);
      }
    });
    /* counting: number the pieces that count, group by group */
    if(st.count && !st.join){
      R.groups.forEach(g => {
        const K = kept.get(g.m), fam = famOf(g.m); let c = 0;
        K.ps.forEach(id => { if(K.struck.has(id)) return; c++; const [i, j] = id.split("_").map(Number), it = L.items[i], px = (st.grouped ? it.gx : it.x) + j * it.pl;
          add({ id:"nb" + id, k:"badge", t:String(c), x:X(px + it.pl / 2), y:L.yP, r:clamp(Math.min(rh * .36, it.pl * u * .36), 7, 15), col:fam.t, fill:"#fff", z:8, out:.3 }, .2 + c * .05, .45 + c * .05); });
        /* a group with more taken away than there was: count the leftover take-aways */
        if(K.ns.length > K.ps.length){ let d = 0; K.ns.slice(K.ps.length).forEach(id => { d++; const [i, j] = id.split("_").map(Number), it = L.items[i], px = (st.grouped ? it.gx : it.x) + j * it.pl;
          add({ id:"nb" + id, k:"badge", t:"−" + d, x:X(px + it.pl / 2), y:L.yN, r:clamp(Math.min(rh * .36, it.pl * u * .36), 8, 15), col:MISC, fill:"#fff", z:8, out:.3 }, .3 + d * .05); }); }
        const g0 = st.grouped ? g.x0 : null;
        const ctoks = [countSay(g), { w:Math.abs(g.sum) === 1 ? "  piece of " : "  pieces of " }, { rad:String(g.m) }];
        if(R.multi){ const gxm = st.grouped ? (g.x0 + g.end) / 2 : null; if(gxm != null) add({ id:"cs" + g.m, k:"m", toks:ctoks, x:X(gxm), y:R.hasNeg ? Math.max(labH, L.yN - rh / 2 - labH * 2.4) : L.yN - rh / 2 - labH * .2, h:clamp(labH * .9, 10, 20), anchor:"middle", col:fam.t, z:7, out:.3 }, .55); }
        else add({ id:"cs" + g.m, k:"m", toks:ctoks, x:X(Math.max(R.lenP, .5) / 2), y:Math.max(labH, (R.hasNeg ? L.yN - rh / 2 - labH * 2.4 : L.yP - rh / 2 - labH * 2.4)), h:clamp(labH * 1.1, 12, 24), anchor:"middle", col:fam.t, z:7, out:.3 }, .55);
      });
    }
    /* joined: one rod per kind, with its total */
    if(st.join){
      R.groups.forEach(g => {
        if(g.sum === 0) return;
        const fam = famOf(g.m), it0 = L.items[g.idx[0]], pl = Math.sqrt(g.m), len = Math.abs(g.sum) * pl;
        const xs = st.grouped ? g.x0 : Math.min(...g.idx.map(i => L.items[i].x));
        const neg = g.sum < 0, y = neg ? L.yN : L.yP, x = neg ? (st.grouped ? g.end - len : R.lenP - len) : xs;
        add({ id:"jn" + g.m, k:"rect", x:X(x), y:y - rh / 2, w:len * u, hh:rh, rx:5, fill:neg ? MISF : fam.f, stroke:neg ? MISC : fam.c, sw:2.8, z:5, out:.3 }, .2, .7);
        add({ id:"jl" + g.m, k:"m", toks:surdToks(g.sum, g.m), x:X(x + len / 2), y:y - rh / 2 - labH * .95, h:clamp(labH * 1.1, 12, 24), anchor:"middle", col:neg ? MISC : fam.t, z:8, out:.3, box:st.ansBox ? 1 : 0, bf:neg ? MISF : fam.f, bs:neg ? MISC : fam.c }, .55);
        void it0;
      });
      if(!R.res.length) add({ id:"zero", k:"m", toks:["= 0"], x:G.W / 2, y:L.yN, h:clamp(labH * 1.2, 12, 26), anchor:"middle", col:INK, z:8 }, .5);
    }
    /* unlike: compare with √(a + b), then the right-angled triangle */
    if(k === "unlike"){
      const a = q.terms[0].r, b = q.terms[1].r, c2 = a + b, lc = Math.sqrt(c2), yC = L.lineY + rh * .5 + lf * 2.2;
      if(st.cmp){
        add({ id:"cmpR", k:"rect", x:X(0), y:yC - rh / 2, w:lc * u, hh:rh, rx:4, fill:"rgba(34,197,94,.12)", stroke:AREA, sw:2.2, dash:"7 4", z:4 }, .1, .5);
        add({ id:"cmpL", k:"m", toks:[{ rad:String(c2) }], x:X(lc / 2), y:yC, h:clamp(rh * .45, 10, 20), anchor:"middle", col:AREAD, z:6 }, .35);
        add({ id:"cmpG", k:"line", x0:X(lc), x1:X(lc), y0:yC - rh / 2, y1:L.yP - rh / 2, col:AREA, sw:1.6, dash:"4 4", z:3, from:{ dr:0 } }, .45, .8);
        const nT = [{ rad:String(a) }, " + ", { rad:String(b) }, " ≠ ", { rad:String(c2) }], nh = clamp(labH, 11, 22), nw = mW(nT, nh);
        const nx = Math.max(X(lc) + fs * .6, X(Math.sqrt(a) + Math.sqrt(b)) + fs * .6), fits = nx + nw <= G.W - L.pad;
        add({ id:"cmpN", k:"m", toks:nT, x:fits ? nx : Math.min(X(0) + nw / 2, G.W - L.pad - nw / 2), y:fits ? yC : yC + rh / 2 + nh * 1.1, h:nh, anchor:fits ? "start" : "middle", col:MISC, z:7 }, .65);
      }
      if(st.tri){
        const la = Math.sqrt(a), lb = Math.sqrt(b), ay = L.yP - rh / 2 - labH * 3.3, topH = ay - L.pad - labH * .6;
        const ut = Math.max(10, Math.min(topH / lb, (G.W * .42) / la, u));
        const ax = Math.max(L.pad + labH * 2.2, X(la + lb) + labH * 2.2 + la * ut <= G.W - L.pad - labH * 5 ? X(la + lb) + labH * 2.2 : G.W * .5 - la * ut * .45);
        const A = [ax, ay], B = [ax + la * ut, ay], Cc = [ax, ay - lb * ut];
        add({ id:"tri", k:"poly", pts:[A, B, Cc], fill:"rgba(148,163,184,.08)", stroke:"none", sw:0, z:3 }, .05, .4);
        add({ id:"triA", k:"line", x0:A[0], y0:A[1], x1:B[0], y1:B[1], col:famOf(a).c, sw:4.5, z:5, from:{ dr:0 } }, .05, .4);
        add({ id:"triB", k:"line", x0:A[0], y0:A[1], x1:Cc[0], y1:Cc[1], col:famOf(b).c, sw:4.5, z:5, from:{ dr:0 } }, .2, .55);
        add({ id:"triC", k:"line", x0:B[0], y0:B[1], x1:Cc[0], y1:Cc[1], col:AREA, sw:3.5, dash:"8 5", z:5, from:{ dr:0 } }, .45, .8);
        const rs = Math.min(14, ut * .25);
        add({ id:"triR", k:"poly", pts:[[ax, ay - rs], [ax + rs, ay - rs], [ax + rs, ay], [ax, ay]], fill:"none", stroke:LINE, sw:1.4, z:6 }, .3);
        add({ id:"tla", k:"m", toks:[{ rad:String(a) }], x:(A[0] + B[0]) / 2, y:ay + labH * .85, h:labH, anchor:"middle", col:famOf(a).t, z:7 }, .3);
        add({ id:"tlb", k:"m", toks:[{ rad:String(b) }], x:ax - fs * .4, y:(A[1] + Cc[1]) / 2, h:labH, anchor:"end", col:famOf(b).t, z:7 }, .45);
        add({ id:"tlc", k:"m", toks:[{ rad:String(c2) }], x:(B[0] + Cc[0]) / 2 + fs * .5, y:(B[1] + Cc[1]) / 2 - fs * .3, h:labH, anchor:"start", col:AREAD, z:7, halo:1 }, .7);
        add({ id:"tlp", k:"u", t:`${a} + ${b} = ${c2}`, x:Math.min(G.W - L.pad - 60, B[0] + fs * 1.2), y:ay - lb * ut * .15, h:clamp(fs * .8, 10, 18), col:LINE, wt:900, anchor:"start", z:7 }, .8);
      }
    }
    if(st.mis){ const M = misOf(q, R); if(M) add({ id:"misc", k:"m", toks:M.toks.concat(["  ✗"]), x:G.W / 2, y:Math.max(labH * 1.2, L.yN - rh - labH * 1.2), h:clamp(labH * 1.05, 11, 22), anchor:"middle", col:MISC, box:1, bf:MISF, bs:MISC, strike:st.misX ? 1 : 0, z:9 }, .2, .6); }
    if(st.dec) add({ id:"dec", k:"u", t:`≈ ${dec2(R.val)}`, x:X(R.val) , y:L.lineY + lf * 2.6, h:clamp(lf, 10, 16), col:MUTED, wt:900, z:7 }, .3);
    return m;
  }
  /* tokens for a term as typed, simplified, and for c√m */
  const termToks = t => (t.s < 0 ? ["−"] : []).concat(t.c > 1 ? [String(t.c)] : [], [{ rad:String(t.r) }]);
  const simpToks = t => (t.s < 0 ? ["−"] : []).concat(t.k > 1 ? [String(t.k)] : [], [{ rad:String(t.m) }]);
  const surdToks = (c, m) => (c < 0 ? ["−"] : []).concat(Math.abs(c) > 1 ? [String(Math.abs(c))] : [], [{ rad:String(m) }]);
  function buildTL3(){
    layout3();
    const q = S.q, R = S.R, k = q.kind;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); const sc = sc3(st, prev); TL[i].push({ p, sc }); prev = sc; };
    K("rods", 1, { lab:1 });
    if(k === "unlike"){
      K("cmp", 1, { cmp:1 });
      K("tri", 1, { tri:1 });
      K("keep", 1, {});
    } else {
      K("split", 1, { split:1 });
      K("group", 1, { grouped:1, split:1 });
      K("count", 1, { count:1, split:1 });
      K("join", 1, { join:1 });
    }
    K("dec", 1, { dec:1 });
    K("mis", 1, { mis:1 });
    K("ans", 1, { ansBox:1, misX:1 });
  }

  /* =====================================================================
     TAB 4: multiply and divide (a rectangle of surd lengths), rationalise
     (fraction tiles: the bottom pair becomes a square), and 1/√2 drawn
     ===================================================================== */
  const tileCol = t => t.n ? TILE : famOf(t.m || sqPart(t.r || 2).m);
  function layout4(){
    const fs = G.fs, R0 = region(), q = S.q, R = S.R, k = q.kind;
    let keys;
    if(k === "rat") keys = ["one", "times", "pair", "top", "res", "simp", "dec"];
    else if(k === "half") keys = ["u", "d", "a", "s1", "s2", "same"];
    else if(k === "mul") keys = R.same ? ["sq", "dec"] : ["s1", "s2", "s3", "side", "simp", "dec"];
    else if(k === "coef") keys = ["cut", "cell", "why", "tot", "simp", "dec"];
    else keys = ["area", "cells", "cell", "side", "why", "chk", "dec"];
    if(IDX.mis != null) keys.push("mis");
    const need = { why:IDX.why != null, chk:IDX.check != null, dec:IDX.dec != null, simp:IDX.simp != null, top:IDX.top != null, cells:IDX.cells != null };
    keys = keys.filter(x => need[x] !== false);
    if(k === "rat" && IDX.simp == null) keys = keys.filter(x => x !== "simp");
    const L = { R0, keys, C:k === "rat" ? chipCol2(R0, keys, fs, ["one", "times", "res", "simp"].concat(IDX.mis != null ? ["mis"] : [])) : k === "half" ? chipCol2(R0, keys, fs, ["a", "s1", "s2", "same"]) : chipCol(R0, keys, fs) };
    if(k === "rat"){
      L.th = clamp(Math.min((R0.sy1 - R0.sy0) * .17, (R0.sx1 - R0.sx0) * .11, fs * 2.7), 26, 74);
      L.lh = L.th * .56;
      L.fx = R0.sx0 + (R0.sx1 - R0.sx0) * .4; L.cy = (R0.sy0 + R0.sy1) / 2;
    } else if(k === "half"){
      const S0 = Math.max(60, Math.min((R0.sx1 - R0.sx0) * .78, (R0.sy1 - R0.sy0) - fs * 2.6));
      L.S = S0; L.x0 = R0.sx0 + Math.max(fs * 1.6, (R0.sx1 - R0.sx0 - S0) / 2); L.y0 = R0.sy0 + (R0.sy1 - R0.sy0 + S0) / 2 - fs * .3;
    } else {
      const wid = R.wid, hei = R.hei, mul = k === "mul";
      const labB = fs * (mul ? 2 : 3.1), labL = mul ? 0 : fs * 4.4, labR = mul ? fs * 3.6 : fs * .6;
      let spanX = wid, spanY = hei, offX = 0;
      if(mul && !R.same){ spanX = wid + hei; spanY = hei + wid; offX = hei; }
      const aw = R0.sx1 - R0.sx0 - labL - labR, ah = R0.sy1 - R0.sy0 - labB - fs * .4;
      const u = Math.max(8, Math.min(aw / spanX, ah / spanY));
      const pw = spanX * u + labL + labR, ph = spanY * u + labB;
      L.u = u; L.x0 = R0.sx0 + Math.max(0, (R0.sx1 - R0.sx0 - pw) / 2) + labL + offX * u;
      L.y0 = R0.sy0 + Math.max(0, (R0.sy1 - R0.sy0 - ph) / 2) + spanY * u;
      if(k === "coef"){ L.cols = q.x.c; L.rows = q.y.c; L.pw = Math.sqrt(q.x.r); L.ph = Math.sqrt(q.y.r); }
      if(k === "div"){ L.cols = q.y.c; L.rows = R.n; L.pw = Math.sqrt(q.y.r); L.ph = Math.sqrt(R.d); }
    }
    G.L4 = L;
  }
  /* a statement column whose rows can be taller (a row with a fraction in it) */
  function chipCol2(R0, keys, fs, tall){
    const n = Math.max(1, keys.length), w = R0.cx1 - R0.cx0, wt = keys.map(k => tall.includes(k) ? 1.55 : 1), sw = wt.reduce((a, b) => a + b, 0);
    const base = Math.min(fs * 2.35, (R0.cy1 - R0.cy0) / sw), ys = []; let y = R0.cy0;
    wt.forEach(v => { ys.push(y + base * v / 2); y += base * v; });
    return { x:R0.cx0, w, rowH:base, y:i => ys[i], h:Math.min(fs * 1.05, base * .52), hOf:i => wt[i] > 1 ? Math.min(fs * 1.25, base * wt[i] * .38) : Math.min(fs * 1.05, base * .52) };
  }
  /* a chip in the statement column of tab 4 or 5 */
  function chipper(add, L){
    return (key, toks, col, o) => {
      const i = L.keys.indexOf(key); if(i < 0) return;
      const C = L.C, h0 = C.hOf ? C.hOf(i) : C.h, h = Math.max(9, Math.min(h0, (C.w - 12) / Math.max(1e-6, mW(toks, 1))));
      add(Object.assign({ id:"ch_" + key, k:"m", toks, x:L.C.x + (o && (o.box || o.hl) ? h * .5 : 0), y:L.C.y(i), h, anchor:"start", col:col || INK, z:9 }, o || {}), .45);
    };
  }
  function sc4(st, prev){
    const { m, add } = scener(prev), q = S.q, R = S.R, k = q.kind, L = G.L4, fs = G.fs;
    const chip = chipper(add, L), box = o => st.ansBox ? Object.assign({ box:1 }, o || {}) : (o || null);
    if(k === "rat") ratTiles(add, st);
    else if(k === "half") halfPic(add, st);
    else rectPic(add, st);
    const x = q.x, y = q.y, rad = v => ({ rad:String(v) });
    (st.chips || []).forEach(key => {
      if(k === "mul"){
        const a = x.r, b = y.r;
        switch(key){
          case "sq": chip(key, [rad(a), " × ", rad(a), ` = ${a}`], AREAD, box()); break;
          case "s1": chip(key, ["(", rad(a), " × ", rad(b), ")", { sup:"2" }], INK); break;
          case "s2": chip(key, [" = ", rad(a), " × ", rad(a), " × ", rad(b), " × ", rad(b)], MUTED); break;
          case "s3": chip(key, [` = ${a} × ${b} = ${R.Q}`], AREAD); break;
          case "side": chip(key, [rad(a), " × ", rad(b), " = ", rad(R.Q)], INK, IDX.simp == null ? box() : null); break;
          case "simp": chip(key, [rad(R.Q), " = "].concat(crK(R.res.c, R.res.m)), INK, box()); break;
          case "dec": chip(key, [`${dec2(Math.sqrt(a))} × ${dec2(Math.sqrt(b))} ≈ ${dec2(R.val)}`], MUTED); break;
        }
      } else if(k === "coef"){
        const a = x.r, b = y.r, K = R.cells;
        switch(key){
          case "cut": chip(key, [`${x.c} × ${y.c} = ${K}`, { w:K === 1 ? "  cell" : "  cells" }], BLUED); break;
          case "cell": chip(key, R.same ? [rad(a), " × ", rad(a), ` = ${a}`, { w:"  each cell" }] : [rad(a), " × ", rad(b), " = ", rad(a * b), { w:"  each cell" }], PIECE.t); break;
          case "why": chip(key, ["(", rad(a), " × ", rad(b), ")", { sup:"2" }, ` = ${a} × ${b} = ${a * b}`], BLUED); break;
          case "tot": chip(key, R.same ? [`${K} × ${a} = ${K * a}`] : [`${K} × `, rad(a * b), " = "].concat(crK(K, a * b)), INK, IDX.simp == null ? box() : null); break;
          case "simp": chip(key, crK(K, a * b).concat([" = "], crK(R.res.c, R.res.m)), INK, box()); break;
          case "dec": chip(key, [`≈ ${dec2(R.val)}`], MUTED); break;
        }
      } else if(k === "div"){
        const A = x.r, b = y.r, d = R.d;
        switch(key){
          case "area": chip(key, [{ w:"area " }].concat(crK(x.c, A), [{ w:"    one side " }], crK(y.c, b)), MUTED); break;
          case "cells": chip(key, [`${x.c} ÷ ${y.c} = ${R.n}`, { w:R.n === 1 ? "  cell in each column" : "  cells in each column" }], BLUED); break;
          case "cell": chip(key, [rad(b), " × ", rad(d), " = ", rad(A)].concat(isSquare(d) ? [{ w:"   " }, rad(d), ` = ${Math.round(Math.sqrt(d))}`] : []), PIECE.t); break;
          case "side": chip(key, [{ w:"other side " }].concat(crK(R.res.c, R.res.m)), INK, box()); break;
          case "why": chip(key, [rad(A), " ÷ ", rad(b), " = ", rad(`${A} ÷ ${b}`)], BLUED); break;
          case "chk": chip(key, crK(y.c, b).concat([" × "], crK(R.res.c, R.res.m), [" = "], crK(x.c, A)), AREAD); break;
          case "dec": chip(key, [`≈ ${dec2(R.val)}`], MUTED); break;
        }
      } else if(k === "rat"){
        const b = R.b, xT = crK(x.c, x.r), yT = crK(y.c, y.r), pr = frK([rad(b)], [rad(b)]);
        const topRaw = R.r1 === 1 ? crK(R.a, b) : crK(R.a, R.r1 * b);
        switch(key){
          case "one": chip(key, [pr, " = 1"], BLUED); break;
          case "times": chip(key, [frK(xT, yT), " × ", pr], INK); break;
          case "pair": chip(key, (R.c > 1 ? [`${R.c} × `] : []).concat([rad(b), " × ", rad(b), ` = ${R.den}`]), AREAD); break;
          case "top": chip(key, xT.concat([" × ", rad(b), " = "], topRaw), PIECE.t); break;
          case "res": chip(key, [" = ", frK(topRaw, [String(R.den)])], INK, IDX.simp == null ? box() : null); break;
          case "simp": chip(key, [" = "].concat(resK(R.res.c, R.res.m, R.res.d)), INK, box()); break;
          case "dec": chip(key, [`≈ ${dec2(R.val)}`], MUTED); break;
        }
      } else {
        const r2 = rad(2);
        switch(key){
          case "u": chip(key, [{ w:"area " }, "1 × 1 = 1"], AREAD); break;
          case "d": chip(key, [{ w:"diagonal " }, r2, { w:"    " }, "1", { sup:"2" }, " + 1", { sup:"2" }, " = 2"], BLUED); break;
          case "a": chip(key, [{ w:"tilted square: area " }, { fr:["1", "2"] }], PIECE.t); break;
          case "s1": chip(key, [{ w:"side " }, rad("½"), " = ", frK(["1"], [r2])], AREAD); break;
          case "s2": chip(key, [{ w:"side " }, r2, " ÷ 2 = ", frK([r2], ["2"])], BLUED); break;
          case "same": chip(key, [frK(["1"], [r2]), " = ", frK([r2], ["2"])], INK, box()); break;
        }
      }
      if(key === "mis"){ const M = misOf(q, R); if(M) chip(key, M.toks.concat(["  ✗"]), MISC, { box:1, bf:MISF, bs:MISC, strike:st.misX ? 1 : 0 }); }
    });
    return m;
  }
  /* multiply and divide: the rectangle */
  function rectPic(add, st){
    const q = S.q, R = S.R, k = q.kind, L = G.L4, fs = G.fs, u = L.u;
    const X = v => L.x0 + v * u, Y = v => L.y0 - v * u, wid = R.wid, hei = R.hei;
    const lf = clamp(fs * .95, 12, 24);
    if(k === "mul"){
      const a = q.x.r, b = q.y.r, fa = famOf(sqPart(a).m), fb = famOf(sqPart(b).m);
      /* a unit grid inside the rectangle: whole units, then the part left over */
      const gw = Math.floor(wid + 1e-9), gh = Math.floor(hei + 1e-9);
      for(let i = 1; i <= gw; i++) if(i < wid - .05) add({ id:"gx" + i, k:"line", x0:X(i), x1:X(i), y0:Y(0), y1:Y(hei), col:"rgba(21,128,61,.18)", sw:1.1, z:5, out:.3 }, .02, .35);
      for(let j = 1; j <= gh; j++) if(j < hei - .05) add({ id:"gy" + j, k:"line", x0:X(0), x1:X(wid), y0:Y(j), y1:Y(j), col:"rgba(21,128,61,.18)", sw:1.1, z:5, out:.3 }, .02, .35);
      add({ id:"rect", k:"rect", x:X(0), y:Y(hei), w:wid * u, hh:hei * u, fill:st.same ? AREAF : "rgba(34,197,94,.16)", stroke:AREA, sw:2.8, z:4 }, .05, .5);
      add({ id:"wl", k:"m", toks:[{ rad:String(a) }], x:X(wid / 2), y:Y(0) + lf * 1.05, h:lf, anchor:"middle", col:fa.t, z:7 }, .3);
      add({ id:"hl", k:"m", toks:[{ rad:String(b) }], x:X(wid) + fs * .45, y:Y(hei / 2), h:lf, anchor:"start", col:fb.t, z:7 }, .35);
      const ah = clamp(Math.min(wid, hei) * u * .2, 11, fs * 1.25), aT = st.aL === "?" ? [{ w:"area ?" }] : st.aL === "Q" ? [{ w:"area " }, { rad:String(R.Q) }] : st.aL === "res" ? [{ w:"area " }].concat(crK(R.res.c, R.res.m)) : st.aL === "a" ? [{ w:"area " }, String(a)] : null;
      if(aT) add({ id:"aL_" + st.aL, k:"m", toks:aT, x:X(wid / 2), y:Y(hei / 2), h:ah, anchor:"middle", col:AREAD, halo:1, z:8, out:.3, box:st.aBox ? 1 : 0 }, .3);
      if(st.sqs){
        const sh = clamp(Math.min(wid, hei) * u * .2, 10, fs * 1.1);
        add({ id:"sqW", k:"rect", x:X(0), y:Y(hei + wid), w:wid * u, hh:wid * u, fill:fa.f, stroke:fa.c, sw:st.pair ? 3 : 2, dash:"7 5", z:3 }, .05, .5);
        add({ id:"sqH", k:"rect", x:X(-hei), y:Y(hei), w:hei * u, hh:hei * u, fill:fb.f, stroke:fb.c, sw:st.pair ? 3 : 2, dash:"7 5", z:3 }, .25, .7);
        add({ id:"sqWl", k:"m", toks:[{ w:"area " }, String(a)], x:X(wid / 2), y:Y(hei + wid / 2), h:sh, anchor:"middle", col:fa.t, z:6, hl:st.pair ? 1 : 0, bf:"#fff", bs:fa.c }, .45);
        add({ id:"sqHl", k:"m", toks:[{ w:"area " }, String(b)], x:X(-hei / 2), y:Y(hei / 2), h:sh, anchor:"middle", col:fb.t, z:6, hl:st.pair ? 1 : 0, bf:"#fff", bs:fb.c }, .6);
      }
      return;
    }
    /* coef and div: cells */
    const cols = L.cols, rows = L.rows, pw = L.pw, ph = L.ph, div = k === "div";
    const cellR = div ? q.x.r : q.x.r * q.y.r, cm = sqPart(cellR).m, cf = (!div && R.same) || cm === 1 ? TILE : famOf(cm);
    const bR = div ? q.y.r : q.x.r, sR = div ? R.d : q.y.r, fbC = bR === 1 ? TILE : famOf(sqPart(bR).m), fsC = isSquare(sR) ? TILE : famOf(sqPart(sR).m);
    add({ id:"rect", k:"rect", x:X(0), y:Y(hei), w:wid * u, hh:hei * u, fill:"none", stroke:AREA, sw:3, z:5 }, .05, .5);
    if(!st.cellsOn) add({ id:"rbase", k:"rect", x:X(0), y:Y(hei), w:wid * u, hh:hei * u, fill:AREAF, stroke:"none", z:1, out:.5 }, .05, .5);
    if(st.cellsOn) for(let i = 0; i < cols; i++) for(let j = 0; j < rows; j++)
      add({ id:"cf" + i + "_" + j, k:"rect", x:X(i * pw) + 1, y:Y((j + 1) * ph) + 1, w:pw * u - 2, hh:ph * u - 2, fill:cf.f, stroke:"none", z:2 }, .05 + (i + (rows - 1 - j)) * .04, .45 + (i + (rows - 1 - j)) * .04);
    if(st.cut){
      for(let i = 1; i < cols; i++) add({ id:"cv" + i, k:"line", x0:X(i * pw), x1:X(i * pw), y0:Y(0), y1:Y(hei), col:cf.s || cf.c, sw:2, z:4, from:{ dr:0 } }, .05 + i * .05, .45 + i * .05);
      for(let j = 1; j < rows; j++) add({ id:"ch" + j, k:"line", x0:X(0), x1:X(wid), y0:Y(j * ph), y1:Y(j * ph), col:cf.s || cf.c, sw:2, z:4, from:{ dr:0 } }, .3 + j * .05, .7 + j * .05);
    }
    const cw = pw * u, chh = ph * u;
    if(st.badges){
      let n = 0; const br = clamp(Math.min(cw, chh) * .2, 8, 15);
      for(let j = rows - 1; j >= 0; j--) for(let i = 0; i < cols; i++){ n++; add({ id:"bd" + i + "_" + j, k:"badge", t:String(n), x:X(i * pw) + br + 4, y:Y((j + 1) * ph) + br + 4, r:br, col:BLUED, fill:"#fff", z:8, out:.3 }, .15 + n * .03, .4 + n * .03); }
    }
    const cellT = div ? [{ rad:String(cellR) }] : R.same ? [String(q.x.r)] : [{ rad:String(cellR) }];
    const clh = clamp(Math.min(chh * .3, cw / Math.max(1e-6, mW(cellT, 1) + .4)), 9, fs * 1.15), fitAll = clh >= 11 && chh > clh * 1.5;
    if(st.clab) for(let i = 0; i < cols; i++) for(let j = 0; j < rows; j++){
      if(!fitAll && !(i === 0 && j === 0)) continue;
      add({ id:"cl" + i + "_" + j, k:"m", toks:cellT, x:X((i + .5) * pw), y:Y((j + .5) * ph), h:Math.max(clh, 11), anchor:"middle", col:cf.t, z:7, halo:1, out:.3 }, .3 + (i + j) * .03);
    }
    if(st.hl) add({ id:"hlc", k:"rect", x:X(0), y:Y(ph), w:cw, hh:chh, fill:"none", stroke:cf.s || cf.c, sw:3.6, z:6, out:.3 }, .05, .4);
    /* the bottom: pieces of the known side */
    const by = Y(0) + fs * .5, plh = clamp(fs * .7, 9, 16), eachB = mW(crK(1, bR), plh) + 6 <= cw;
    for(let i = 0; i < cols; i++){
      add({ id:"bb" + i, k:"brace", x0:X(i * pw) + 3, x1:X((i + 1) * pw) - 3, y:by, hk:6, col:fbC.c, sw:2, z:6 }, .1 + i * .04, .45 + i * .04);
      if(eachB && cols > 1) add({ id:"bbl" + i, k:"m", toks:crK(1, bR), x:X((i + .5) * pw), y:by + fs * .6, h:plh, anchor:"middle", col:fbC.t, z:7 }, .3 + i * .04);
    }
    add({ id:"bTot", k:"m", toks:crK(div ? q.y.c : q.x.c, bR), x:X(wid / 2), y:by + fs * (eachB && cols > 1 ? 1.75 : .95), h:lf, anchor:"middle", col:fbC.t, z:7 }, .35);
    /* the side */
    const lx = X(0) - fs * .55;
    if(!div || st.sideOn){
      for(let j = 0; j < rows; j++) add({ id:"lb" + j, k:"vbrace", x:lx, y0:Y((j + 1) * ph) + 3, y1:Y(j * ph) - 3, hk:6, col:div ? fsC.c : (fsC.s || fsC.c), sw:2, z:6, out:.3 }, .1 + j * .04, .45 + j * .04);
      const sT = div ? crK(R.res.c, R.res.m) : crK(q.y.c, sR);
      add({ id:"lTot" + (div ? "a" : ""), k:"m", toks:sT, x:lx - fs * .35, y:Y(hei / 2), h:lf, anchor:"end", col:div ? INK : fsC.t, z:7, box:div && st.ansBox ? 1 : 0, out:.3 }, .35);
    } else {
      if(!st.cellH) add({ id:"lTotQ", k:"m", toks:["?"], x:lx, y:Y(hei / 2), h:lf * 1.15, anchor:"end", col:MUTED, z:7, out:.3 }, .4);
      else {
        add({ id:"lb0", k:"vbrace", x:lx, y0:Y(ph) + 3, y1:Y(0) - 3, hk:6, col:fsC.s || fsC.c, sw:2, z:6, out:.3 }, .1, .45);
        add({ id:"cH", k:"m", toks:isSquare(sR) ? [{ rad:String(sR) }, ` = ${Math.round(Math.sqrt(sR))}`] : [{ rad:String(sR) }], x:lx - fs * .35, y:Y(ph / 2), h:clamp(fs * .85, 11, 20), anchor:"end", col:fsC.t, z:8, out:.3 }, .45);
      }
    }
    /* the area, written inside */
    if(st.aL){
      const aT0 = st.aL === "x" ? [{ w:"area " }].concat(crK(q.x.c, q.x.r)) : st.aL === "tot" ? [{ w:"area " }].concat(R.same ? [String(R.cells * q.x.r)] : crK(R.cells, cellR)) : [{ w:"area " }].concat(crK(R.res.c, R.res.m));
      const aT = aT0, fitH = Math.min(fs * 1.3, hei * u * .2, wid * u * .74 / Math.max(1e-6, mW(aT, 1)));
      if(fitH >= Math.max(13, fs * .85)) add({ id:"aL_" + st.aL, k:"m", toks:aT, x:X(wid / 2), y:Y(hei / 2), h:fitH, anchor:"middle", col:AREAD, halo:1, z:9, out:.3 }, .35);
      else {
        /* too small to write inside: above a flat rectangle, beside a tall one */
        const h2 = clamp(fs * .95, 12, 22), aw = mW(aT, h2), R0 = L.R0;
        const pill = { k:"m", toks:aT, h:h2, col:AREAD, z:9, out:.3, box:1, bf:"#f0fdf4", bs:"rgba(21,128,61,.45)" };
        if(Y(hei) - h2 * 1.6 >= R0.sy0) add(Object.assign({ id:"aL_" + st.aL, x:X(wid / 2), y:Y(hei) - h2 * .95, anchor:"middle" }, pill), .35);
        else if(X(wid) + fs * .6 + aw + 12 <= R0.sx1) add(Object.assign({ id:"aL_" + st.aL, x:X(wid) + fs * .6, y:Y(hei / 2), anchor:"start" }, pill), .35);
        else add(Object.assign({ id:"aL_" + st.aL, x:X(wid / 2), y:Y(hei / 2), anchor:"middle", halo:1 }, pill, { box:0, h:Math.max(10, Math.min(h2, wid * u * .9 / Math.max(1e-6, mW(aT, 1)))) }), .35);
      }
    }
  }
  /* rationalise: tiles above and below the line */
  function ratTiles(add, st){
    const L = G.L4, th = L.th, lh = L.lh, R = S.R;
    const tw = t => Math.max(th * .95, mW(t.toks, lh) + th * .55);
    /* the bottom pair as a square (big), then as one whole-number tile */
    const sqLab = st.sq === "big" ? [{ w:"area " }, String(R.b)] : [String(st.dRes || R.den)];
    const sqW = st.sq === "big" ? th * 2.1 : tw({ toks:sqLab });
    const ph = st.sq ? { id:"bsq", ph:1, w:sqW } : null;
    const row = (ts, cx) => { const gap = th * .16, W = ts.reduce((s, t) => s + (t.ph ? t.w : tw(t)), 0) + gap * Math.max(0, ts.length - 1); let x = cx - W / 2; return { W, at:ts.map(t => { const o = { t, x, w:t.ph ? t.w : tw(t) }; x += o.w + gap; return o; }) }; };
    const gy = th * .28, yT = L.cy - gy - th / 2, yB = L.cy + gy + th / 2;
    const tile = (o, y) => {
      const c = tileCol(o.t);
      add({ id:"T" + o.t.id, k:"rect", x:o.x, y:y - th / 2, w:o.w, hh:th, rx:th * .2, fill:c.f, stroke:c.s || c.c, sw:2, z:4, out:.35 }, .05, .45);
      add({ id:"L" + o.t.id + "_" + o.t.key, k:"m", toks:o.t.toks, x:o.x + o.w / 2, y, h:lh, anchor:"middle", col:c.t, z:6, out:.3 }, .15, .55);
    };
    const top = row(st.top || [], L.fx), bot = row((st.bot || []).concat(ph ? [ph] : []), L.fx);
    top.at.forEach(o => tile(o, yT));
    bot.at.forEach(o => {
      if(!o.t.ph){ tile(o, yB); return; }
      const big = st.sq === "big", H = big ? sqW : th, y = big ? yB - th / 2 : yB - th / 2, c = big ? famOf(sqPart(R.b).m) : TILE;
      add({ id:"Tbsq", k:"rect", x:o.x, y, w:o.w, hh:H, rx:big ? 4 : th * .2, fill:c.f, stroke:c.s || c.c, sw:2.4, z:4 }, .1, .55);
      add({ id:"Lbsq_" + sqLab.map(t => t.w || t).join(""), k:"m", toks:sqLab, x:o.x + o.w / 2, y:y + H / 2, h:big ? lh * .78 : lh, anchor:"middle", col:c.t, z:6, out:.3 }, .45);
      if(big){
        add({ id:"sqSide", k:"m", toks:[{ rad:String(R.b) }], x:o.x - th * .18, y:y + H / 2, h:lh * .72, anchor:"end", col:c.t, z:6, out:.3 }, .55);
        add({ id:"sqTop", k:"m", toks:[{ rad:String(R.b) }], x:o.x + o.w / 2, y:y + H + lh * .7, h:lh * .72, anchor:"middle", col:c.t, z:6, out:.3 }, .6);
      }
    });
    const bw = Math.max(top.W, bot.W, th) + th * .5;
    if(st.bar !== 0) add({ id:"bar", k:"line", x0:L.fx - bw / 2, x1:L.fx + bw / 2, y0:L.cy, y1:L.cy, col:INK, sw:3.2, z:3, out:.35 }, .05, .4);
    /* leaving tiles: drawn at the centre of their row, fading */
    (st.gone || []).forEach(g => { const W = tw(g), c = tileCol(g); add({ id:"T" + g.id, k:"rect", x:L.fx - W / 2, y:(g.bot ? yB : yT) - th / 2, w:W, hh:th, rx:th * .2, fill:c.f, stroke:c.s || c.c, sw:2, z:3, o:0 }); });
    /* the pair, to the right: √b over √b is 1 */
    if(st.pill){
      const pt = { id:"pt", key:"p", toks:[{ rad:String(R.b) }], r:R.b }, w = tw(pt), px = L.fx + bw / 2 + th * 1.1 + w / 2;
      tile({ t:pt, x:px - w / 2, w }, yT); tile({ t:Object.assign({}, pt, { id:"pb" }), x:px - w / 2, w }, yB);
      add({ id:"pbar", k:"line", x0:px - w / 2 - th * .15, x1:px + w / 2 + th * .15, y0:L.cy, y1:L.cy, col:BLUED, sw:2.6, z:3, out:.3 }, .2, .5);
      add({ id:"p1", k:"m", toks:["= 1"], x:px + w / 2 + th * .35, y:L.cy, h:lh * 1.05, anchor:"start", col:BLUED, z:6, out:.3 }, .4);
      add({ id:"ptimes", k:"m", toks:["×"], x:L.fx + bw / 2 + th * .5, y:L.cy, h:lh * 1.05, anchor:"middle", col:INK, z:6, out:.3 }, .3);
    }
  }
  /* 1/√2: the unit square, its diagonal and the square joining the middles */
  function halfPic(add, st){
    const L = G.L4, S0 = L.S, fs = G.fs, X = v => L.x0 + v * S0, Y = v => L.y0 - v * S0, P = (a, b) => [X(a), Y(b)];
    const lf = clamp(fs * 1.05, 13, 26);
    add({ id:"us", k:"rect", x:X(0), y:Y(1), w:S0, hh:S0, fill:"rgba(34,197,94,.06)", stroke:AREA, sw:3, z:3 }, .05, .5);
    add({ id:"l1b", k:"m", toks:["1"], x:X(.5), y:Y(0) + lf * .95, h:lf, anchor:"middle", col:AREAD, z:7 }, .3);
    add({ id:"l1l", k:"m", toks:["1"], x:X(0) - lf * .55, y:Y(.5), h:lf, anchor:"end", col:AREAD, z:7 }, .35);
    if(st.inner){
      add({ id:"isq", k:"poly", pts:[P(.5, 0), P(1, .5), P(.5, 1), P(0, .5)], fill:PIECE.f, stroke:PIECE.s, sw:2.6, z:4 }, .05, .4);
      if(st.aHalf) add({ id:"aH", k:"m", toks:[{ w:"area " }, { fr:["1", "2"] }], x:X(.5), y:Y(.62), h:lf * .9, anchor:"middle", col:PIECE.t, z:8, halo:1, out:.3 }, .6);
    }
    const cn = [[[0, 0], [.5, 0], [0, .5]], [[1, 0], [1, .5], [.5, 0]], [[1, 1], [.5, 1], [1, .5]], [[0, 1], [0, .5], [.5, 1]]];
    if(st.corners) cn.forEach((c, i) => {
      const pts = c.map((p, j) => j === 0 && st.corners === "in" ? P(.5, .5) : P(p[0], p[1]));
      add({ id:"cn" + i, k:"poly", pts, fill:"rgba(148,163,184,.32)", stroke:"#94a3b8", sw:1.4, z:5, o:st.corners === "gone" ? 0 : 1, out:.4 }, .05 + i * .06, .45 + i * .06);
    });
    if(st.diag){
      add({ id:"dg", k:"line", x0:X(0), y0:Y(0), x1:X(1), y1:Y(1), col:BLUE, sw:st.diag === "faint" ? 2 : 4, dash:st.diag === "faint" ? "6 5" : null, z:6, o:st.diag === "faint" ? .55 : 1, from:{ dr:0 } }, .05, .55);
      add({ id:"dgL", k:"m", toks:[{ rad:"2" }], x:X(.2) - fs * .3, y:Y(.27), h:lf, anchor:"end", col:BLUED, z:8, halo:1, o:st.diag === "faint" ? .45 : 1, out:.3 }, .5);
    }
    if(st.s1){
      add({ id:"s1", k:"line", x0:X(.5), y0:Y(0), x1:X(1), y1:Y(.5), col:AREAD, sw:5, z:7, from:{ dr:0 } }, .05, .45);
      add({ id:"s1L", k:"m", toks:[{ frt:[["1"], [{ rad:"2" }]] }], x:X(.75) + fs * .7, y:Y(.25) + fs * .9, h:lf, anchor:"start", col:AREAD, z:8, halo:1, box:st.ansBox ? 1 : 0, bf:"#f0fdf4", bs:AREA }, .4);
    }
    if(st.hd){
      const off = st.hd === "moved" ? .5 : 0;
      add({ id:"hd", k:"line", x0:X(off), y0:Y(0), x1:X(.5 + off), y1:Y(.5), col:BLUE, sw:6, z:8 }, .05, .45);
      add({ id:"hdL", k:"m", toks:[{ frt:[[{ rad:"2" }], ["2"]] }], x:X(.25 + off) - fs * .7, y:Y(.25) - fs * .95, h:lf, anchor:"end", col:BLUED, z:9, halo:1, box:st.ansBox ? 1 : 0, bf:BLUEF, bs:BLUE }, .4);
    }
  }
  function buildTL4(){
    layout4();
    const q = S.q, R = S.R, k = q.kind;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); if(ch.addChip) st.chips = (st.chips || []).concat(ch.addChip); const sc = sc4(st, prev); TL[i].push({ p, sc }); prev = sc; };
    const C = (...ks) => ({ addChip:ks });
    if(k === "mul"){
      if(R.same){
        K("rect", 1, { aL:"?", same:1 });
        K("square", 1, Object.assign({ aL:"a" }, C("sq")));
      } else {
        K("rect", 1, { aL:"?" });
        K("sq", 1, Object.assign({ sqs:1 }, C("s1", "s2")));
        K("pair", 1, Object.assign({ pair:1 }, C("s3")));
        K("side", 1, Object.assign({ pair:0, aL:"Q" }, C("side")));
        K("simp", 1, Object.assign({ aL:"res" }, C("simp")));
      }
      K("dec", 1, C("dec"));
    } else if(k === "coef"){
      K("rect", 1, {});
      K("cut", 1, Object.assign({ cut:1, cellsOn:1, badges:1 }, C("cut")));
      K("cell", 1, Object.assign({ badges:0, clab:1, hl:1 }, C("cell")));
      K("why", 1, C("why"));
      K("tot", 1, Object.assign({ hl:0, clab:0, aL:"tot" }, C("tot")));
      K("simp", 1, Object.assign({ aL:"res" }, C("simp")));
      K("dec", 1, C("dec"));
    } else if(k === "div"){
      K("rect", 1, Object.assign({ aL:"x" }, C("area")));
      K("cells", 1, Object.assign({ cut:1, cellsOn:1, badges:1, aL:null }, C("cells")));
      K("cell", 1, Object.assign({ cut:1, cellsOn:1, badges:0, aL:null, clab:1, hl:1, cellH:1 }, C("cell")));
      K("side", 1, Object.assign({ hl:0, cellH:0, sideOn:1 }, C("side")));
      K("why", 1, C("why"));
      K("check", 1, C("chk"));
      K("dec", 1, C("dec"));
    } else if(k === "rat"){
      const nt = R.a > 1 || R.r1 === 1, b = R.b;
      const T = (id, toks, o) => Object.assign({ id, key:toks.map(t => typeof t === "string" ? t : "r" + t.rad).join(""), toks }, o);
      const ta = T("ta", [String(R.a)], { n:1 }), tr = T("tr", [{ rad:String(R.r1) }], { r:R.r1 }), bc = T("bc", [String(R.c)], { n:1 }), bs = T("bs", [{ rad:String(b) }], { r:b });
      const pt = T("pt", [{ rad:String(b) }], { r:b }), pb = T("pb", [{ rad:String(b) }], { r:b });
      const top0 = (nt ? [ta] : []).concat(R.r1 > 1 ? [tr] : []), bot0 = (R.c > 1 ? [bc] : []).concat([bs]);
      K("frac", 1, { top:top0, bot:bot0 });
      K("one", 1, Object.assign({ pill:1 }, C("one")));
      K("times", 1, Object.assign({ pill:0, top:top0.concat([pt]), bot:bot0.concat([pb]) }, C("times")));
      K("pair", .55, Object.assign({ bot:R.c > 1 ? [bc] : [], gone:[Object.assign({}, bs, { bot:1 }), Object.assign({}, pb, { bot:1 })], sq:"big" }, C("pair")));
      let topNow = top0.concat([pt]);
      if(R.r1 > 1){
        K("pair", 1, { bot:[], gone:R.c > 1 ? [Object.assign({}, bc, { bot:1 })] : [], sq:"tile" });
        const tm = T("tm", [{ rad:String(R.r1 * b) }], { r:R.r1 * b });
        topNow = (nt ? [ta] : []).concat([tm]);
        K("top", 1, Object.assign({ top:topNow, gone:[Object.assign({}, tr), Object.assign({}, pt)] }, C("top", "res")));
      } else K("pair", 1, Object.assign({ bot:[], gone:R.c > 1 ? [Object.assign({}, bc, { bot:1 })] : [], sq:"tile" }, C("res")));
      if(IDX.simp != null){
        const N0 = R.a * R.top.k, tn = T("tn", [String(N0)], { n:1 }), ts = T("ts", [{ rad:String(R.top.m) }], { r:R.top.m });
        const nT = N0 === 1 && R.top.m > 1 ? [] : [tn];
        if(R.needS) K("simp", R.needF ? .5 : 1, Object.assign({ top:nT.concat(R.top.m > 1 ? [ts] : []), gone:topNow.map(t => Object.assign({}, t)) }, C("simp")));
        else K("simp", .01, C("simp"));
        if(R.needF){
          const N = R.res.c, D = R.res.d, tn2 = T("tn", [String(N)], { n:1 });
          const nT2 = N === 1 && R.res.m > 1 ? [] : [tn2];
          K("simp", 1, { top:nT2.concat(R.res.m > 1 ? [ts] : []), gone:[], sq:D === 1 ? null : "tile", bar:D === 1 ? 0 : 1, dRes:D });
        }
      }
      K("dec", 1, C("dec"));
    } else {
      K("unit", 1, C("u"));
      K("diag", 1, Object.assign({ diag:"on" }, C("d")));
      K("mid", .4, Object.assign({ diag:"faint", inner:1, corners:"out" }, C("a")));
      K("mid", 1, { corners:"in", aHalf:1 });
      K("side1", 1, Object.assign({ corners:"gone", aHalf:0, s1:1 }, C("s1")));
      K("side2", .45, Object.assign({ diag:"on", hd:"diag" }, C("s2")));
      K("side2", 1, { hd:"moved", diag:"faint" });
      K("same", 1, C("same"));
    }
    K("mis", 1, C("mis"));
    K("ans", 1, { ansBox:1, misX:1 });
  }

  /* =====================================================================
     TAB 5: expand. The brackets are the sides of a rectangle (lengths to
     scale), cut where the terms meet; each cell is its top times its side.
     ===================================================================== */
  function layout5(){
    const fs = G.fs, R0 = region(), R = S.R;
    const labT = fs * 2.5, labL = fs * 4.4;
    const aw = R0.sx1 - R0.sx0 - labL - fs * .4, ah = R0.sy1 - R0.sy0 - labT - fs * .3;
    const u = Math.max(8, Math.min(aw / R.wid, ah / R.hei));
    const pw = R.wid * u + labL, ph = R.hei * u + labT;
    const x0 = R0.sx0 + Math.max(0, (R0.sx1 - R0.sx0 - pw) / 2) + labL, y0 = R0.sy0 + Math.max(0, (R0.sy1 - R0.sy0 - ph) / 2) + labT;
    const cx = [0]; R.cols.forEach(t => cx.push(cx[cx.length - 1] + lenOf(t)));
    const ry = [0]; R.rows.forEach(t => ry.push(ry[ry.length - 1] + lenOf(t)));
    const keys = ["cut"];
    if(R.sqC.length) keys.push("sq");
    if(IDX.simp != null) keys.push("simp");
    R.groups.forEach((g, i) => keys.push("g" + i));
    keys.push("res");
    if(IDX.dec != null) keys.push("dec");
    if(IDX.mis != null) keys.push("mis");
    G.L5 = { R0, u, x0, y0, cx, ry, keys, C:chipCol(R0, keys, fs) };
  }
  const cellCol = c => c.m === 1 ? TILE : famOf(c.m);
  function sc5(st, prev){
    const { m, add } = scener(prev), q = S.q, R = S.R, L = G.L5, fs = G.fs, u = L.u;
    const X = v => L.x0 + v * u, Y = v => L.y0 + v * u, W = R.wid, H = R.hei, lf = clamp(fs * .95, 12, 24);
    const chip = chipper(add, L), box = () => st.ansBox ? { box:1 } : null;
    add({ id:"r5", k:"rect", x:X(0), y:Y(0), w:W * u, hh:H * u, fill:st.cells ? "none" : "#f8fafc", stroke:LINE, sw:2.8, z:6 }, .05, .45);
    /* the sides: a bracket over each term on the top, beside each term on the side */
    R.cols.forEach((t, i) => {
      const c = t.r === 1 ? TILE : famOf(t.r), col = t.s < 0 ? MISC : c.t;
      add({ id:"tb" + i, k:"brace", x0:X(L.cx[i]) + 3, x1:X(L.cx[i + 1]) - 3, y:Y(0) - fs * .45, up:1, hk:6, col:t.s < 0 ? MISC : (c.s || c.c), sw:2, z:6 }, .1 + i * .1, .45 + i * .1);
      add({ id:"tl" + i, k:"m", toks:sgK(t.s, t.c, t.r, true), x:X((L.cx[i] + L.cx[i + 1]) / 2), y:Y(0) - fs * 1.35, h:lf, anchor:"middle", col, z:7 }, .3 + i * .1);
    });
    R.rows.forEach((t, j) => {
      const c = t.r === 1 ? TILE : famOf(t.r), col = t.s < 0 ? MISC : c.t;
      add({ id:"lb" + j, k:"vbrace", x:X(0) - fs * .55, y0:Y(L.ry[j]) + 3, y1:Y(L.ry[j + 1]) - 3, hk:6, col:t.s < 0 ? MISC : (c.s || c.c), sw:2, z:6 }, .25 + j * .1, .6 + j * .1);
      add({ id:"ll" + j, k:"m", toks:sgK(t.s, t.c, t.r, true), x:X(0) - fs * .85, y:Y((L.ry[j] + L.ry[j + 1]) / 2), h:lf, anchor:"end", col, z:7 }, .45 + j * .1);
    });
    if(st.cut){
      for(let i = 1; i < R.cols.length; i++) add({ id:"cv" + i, k:"line", x0:X(L.cx[i]), x1:X(L.cx[i]), y0:Y(0), y1:Y(H), col:LINE, sw:2, z:6, from:{ dr:0 } }, .05, .5);
      for(let j = 1; j < R.rows.length; j++) add({ id:"chz" + j, k:"line", x0:X(0), x1:X(W), y0:Y(L.ry[j]), y1:Y(L.ry[j]), col:LINE, sw:2, z:6, from:{ dr:0 } }, .3, .75);
    }
    /* the cells */
    if(st.cells){
      let n = 0;
      R.cols.forEach((tc, i) => R.rows.forEach((tr, j) => {
        const c = R.at(i, j), col = cellCol(c), negc = c.s < 0, gone = st.collect && R.groups.find(g => g.m === c.m).sum === 0;
        const x = X(L.cx[i]), y = Y(L.ry[j]), w = (L.cx[i + 1] - L.cx[i]) * u, h = (L.ry[j + 1] - L.ry[j]) * u, dl = .05 + n * .12; n++;
        add({ id:"cf" + i + "_" + j, k:"rect", x:x + 1.5, y:y + 1.5, w:w - 3, hh:h - 3, fill:col.f, stroke:negc ? MISC : c.type === "square" ? AREA : "none", sw:negc ? 2.2 : 2.6, dash:negc ? "6 4" : null, z:2, o:gone ? .35 : 1 }, dl, dl + .3);
        const simp = st.simp && c.need;
        const toks = simp || c.type === "square" || c.type === "whole" ? sgK(c.s, c.k, c.m, true) : sgK(c.s, c.c, c.r, true);
        const th = clamp(Math.min(h * .34, (w - 6) / Math.max(1e-6, mW(toks, 1))), 9, fs * 1.2);
        add({ id:"ct" + i + "_" + j + (simp ? "s" : ""), k:"m", toks, x:x + w / 2, y:y + h / 2, h:th, anchor:"middle", col:negc ? MISC : col.t, z:7, halo:1, out:.3 }, dl + .15, dl + .4);
        if(gone) add({ id:"cx" + i + "_" + j, k:"cross", x:x + w / 2, y:y + h / 2, r:Math.min(w, h) * .28, col:MISC, sw:3, z:8 }, .3, .65);
      }));
    }
    /* the statements */
    (st.chips || []).forEach(key => {
      if(key === "cut") chip(key, [`${R.cols.length} × ${R.rows.length} = ${R.cells.length}`, { w:R.cells.length === 1 ? "  cell" : "  cells" }], BLUED);
      else if(key === "sq"){ const r = R.sqC[0].p.r; chip(key, [{ rad:String(r) }, " × ", { rad:String(r) }, ` = ${r}`, { w:"  a square" }], AREAD); }
      else if(key === "simp"){ const seen = new Set(), toks = []; R.cells.filter(c => c.need).forEach(c => { if(seen.has(c.r)) return; seen.add(c.r); if(toks.length) toks.push("   "); toks.push({ rad:String(c.r) }, " = ", ...crK(sqPart(c.r).k, c.m)); }); chip(key, toks, PIECE.t); }
      else if(key[0] === "g"){
        const g = R.groups[+key.slice(1)], cs = g.idx.map(i => R.cells[i]), col = g.m === 1 ? TILE : famOf(g.m);
        const toks = cs.flatMap((c, j) => sgK(c.s, c.k, c.m, !j));
        if(cs.length > 1) toks.push(" = ", ...(g.sum === 0 ? ["0"] : sgK(g.sum < 0 ? -1 : 1, Math.abs(g.sum), g.m, true)));
        chip(key, toks, g.sum === 0 ? MUTED : col.t);
      }
      else if(key === "res") chip(key, [" = "].concat(res5K(R.res)), INK, box());
      else if(key === "dec") chip(key, [`≈ ${dec2(R.val)}`], MUTED);
      else if(key === "mis"){ const M = misOf(q, R); if(M) chip(key, M.toks.concat(["  ✗"]), MISC, { box:1, bf:MISF, bs:MISC, strike:st.misX ? 1 : 0 }); }
    });
    return m;
  }
  function buildTL5(){
    layout5();
    const R = S.R;
    let st = {}, prev = null;
    const K = (id, p, ch) => { const i = IDX[id]; if(i == null) return; st = Object.assign({}, st, ch); if(ch.addChip) st.chips = (st.chips || []).concat(ch.addChip); const sc = sc5(st, prev); TL[i].push({ p, sc }); prev = sc; };
    const C = (...ks) => ({ addChip:ks });
    K("sides", 1, {});
    K("cut", 1, Object.assign({ cut:1 }, C("cut")));
    K("cells", 1, Object.assign({ cells:1 }, C(...(R.sqC.length ? ["sq"] : []))));
    K("simp", 1, Object.assign({ simp:1 }, C("simp")));
    K("collect", 1, Object.assign({ simp:1, collect:1 }, C(...R.groups.map((g, i) => "g" + i), "res")));
    K("why", 1, {});
    K("dec", 1, C("dec"));
    K("mis", 1, C("mis"));
    K("ans", 1, { ansBox:1, misX:1 });
  }

/* =====================================================================
   EXACT VALUES: a value is (Σ n·√m) / d with every m square-free
   (m = 1 is a whole number) and d a whole number more than 0, kept in
   lowest terms. Two answers are equal when their values are the same
   object term by term: no decimals, so √8 is never mistaken for 2.83.
   ===================================================================== */
function vNorm(v){
  const t = {};
  Object.keys(v.t).forEach(m => { if(v.t[m]) t[m] = v.t[m]; });
  let d = v.d;
  if(d < 0){ d = -d; Object.keys(t).forEach(m => { t[m] = -t[m]; }); }
  const ks = Object.keys(t);
  if(!ks.length) return { t:{}, d:1 };
  let g = d; ks.forEach(m => { g = gcd(g, t[m]); });
  if(g > 1){ ks.forEach(m => { t[m] /= g; }); d /= g; }
  return { t, d };
}
const vZ = () => ({ t:{}, d:1 });
/* c√r / d */
function vT(c, r, d){ if(r === 0 || c === 0) return vZ(); const p = sqPart(r); return vNorm({ t:{ [p.m]:c * p.k }, d:d || 1 }); }
const vN = n => vT(n, 1);
function vAdd(a, b){
  const t = {};
  Object.keys(a.t).forEach(m => { t[m] = (t[m] || 0) + a.t[m] * b.d; });
  Object.keys(b.t).forEach(m => { t[m] = (t[m] || 0) + b.t[m] * a.d; });
  return vNorm({ t, d:a.d * b.d });
}
const vNeg = a => vNorm({ t:Object.fromEntries(Object.keys(a.t).map(m => [m, -a.t[m]])), d:a.d });
const vSub = (a, b) => vAdd(a, vNeg(b));
function vMul(a, b){
  let out = { t:{}, d:a.d * b.d };
  Object.keys(a.t).forEach(ma => Object.keys(b.t).forEach(mb => {
    const p = sqPart(+ma * +mb);
    out.t[p.m] = (out.t[p.m] || 0) + a.t[ma] * b.t[mb] * p.k;
  }));
  return vNorm(out);
}
const vDiv = (a, k) => vNorm({ t:Object.assign({}, a.t), d:a.d * k });
function vEq(a, b){
  a = vNorm(a); b = vNorm(b);
  if(a.d !== b.d) return false;
  const ka = Object.keys(a.t), kb = Object.keys(b.t);
  return ka.length === kb.length && ka.every(m => a.t[m] === b.t[m]);
}
const vSum = list => list.reduce((s, v) => vAdd(s, v), vZ());
/* a list of { c, m } (the engine's results) as a value */
const vRes = (res, d) => vDiv(vSum(res.map(g => vT(g.c, g.m))), d || 1);
const vVal = v => Object.keys(v.t).reduce((s, m) => s + v.t[m] * Math.sqrt(+m), 0) / v.d;
/* a value as maths: the whole number first, then the surds smallest first */
function vH(v){
  v = vNorm(v);
  const ks = Object.keys(v.t).map(Number).sort((a, b) => a - b);
  if(!ks.length) return "0";
  const top = ks.map((m, i) => surdH(v.t[m], m, i === 0)).join("");
  return v.d === 1 ? top : FR(ks.length > 1 && v.t[ks[0]] < 0 ? top : top, String(v.d));
}
/* text for keys: "3√2+1/2" style, only used to tell values apart */
const vKey = v => { v = vNorm(v); return Object.keys(v.t).sort().map(m => v.t[m] + "r" + m).join(",") + "/" + v.d; };

/* =====================================================================
   READING A TYPED ANSWER. The maths box gives text like "3√(5)+2" (a
   root is √ then its digits in brackets); √5 without brackets and r5 are
   read too. A term is a product of whole numbers and roots, so "√2√3"
   and "2×√3" are read, and flagged as not multiplied out.
   ===================================================================== */
const PARSE_MSG = { read:"Use numbers, √, + and −, like 3√2 + 1.", sign:"There's a sign with nothing after it.", root:"A √ needs a number under it.", zero:"The bottom can't be 0.", bot:"Write the bottom as one number (or one surd), like 2 or 3√2." };
function tokens(text){
  const s = String(text == null ? "" : text).replace(/[−–—]/g, "-").replace(/[*·x]/gi, "×").replace(/sqrt/gi, "√").replace(/\s+/g, "");
  const out = []; let i = 0;
  while(i < s.length){
    const ch = s[i];
    if(/[0-9]/.test(ch)){ let n = ""; while(i < s.length && /[0-9]/.test(s[i])) n += s[i++]; out.push({ k:"n", v:+n }); continue; }
    if(ch === "√" || ch === "r" || ch === "R"){
      i++; let n = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); n = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; if(!/^[0-9]*$/.test(n)) return { err:"read" }; }
      else while(i < s.length && /[0-9]/.test(s[i])) n += s[i++];
      if(n === "") return { err:"root" };
      out.push({ k:"r", v:+n }); continue;
    }
    if(ch === "+" || ch === "-" || ch === "×"){ out.push({ k:ch }); i++; continue; }
    return { err:"read" };
  }
  return { toks:out };
}
/* a sum of terms: [{ s, c, r, n (numbers multiplied), nr (roots multiplied) }] */
function readSum(text){
  const T = tokens(text); if(T.err) return T;
  const toks = T.toks; if(!toks.length) return { err:"empty" };
  const terms = []; let i = 0, sign = 1, first = true;
  while(i < toks.length){
    if(toks[i].k === "+" || toks[i].k === "-"){
      sign = toks[i].k === "-" ? -1 : 1; i++;
      if(i >= toks.length || toks[i].k === "+" || toks[i].k === "-") return { err:"sign" };
    } else if(!first) return { err:"read" };
    let c = 1, r = 1, nn = 0, nr = 0, any = false;
    while(i < toks.length && (toks[i].k === "n" || toks[i].k === "r" || toks[i].k === "×")){
      const tk = toks[i];
      if(tk.k === "×"){ if(!any || i + 1 >= toks.length || (toks[i + 1].k !== "n" && toks[i + 1].k !== "r")) return { err:"read" }; i++; continue; }
      if(tk.k === "n"){ if(nn && toks[i - 1] && toks[i - 1].k === "n") return { err:"read" }; c *= tk.v; nn++; }
      else { r *= tk.v; nr++; }
      any = true; i++;
    }
    if(!any) return { err:"read" };
    terms.push({ s:sign, c, r, nn, nr });
    sign = 1; first = false;
  }
  return { terms };
}
const termV = t => t.r === 0 ? vZ() : vT(t.s * t.c, t.r);
/* the whole answer: the top and (maybe) the bottom of a fraction */
function readAns(top, bot){
  let T = String(top == null ? "" : top), B = String(bot == null ? "" : bot);
  if(empty(B) && T.includes("/")){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"empty" };
  const A = readSum(T); if(A.err) return A;
  let v = vSum(A.terms.map(termV)), bt = null, rootBot = false;
  if(!empty(B)){
    const Bs = readSum(B); if(Bs.err) return Bs;
    if(Bs.terms.length !== 1) return { err:"bot" };
    bt = Bs.terms[0];
    if(bt.c === 0 || bt.r === 0) return { err:"zero" };
    if(bt.r > 1 && !isSquare(bt.r)){ rootBot = true; v = vDiv(vMul(v, vT(1, bt.r)), bt.s * bt.c * bt.r); }
    else v = vDiv(v, bt.s * bt.c * Math.round(Math.sqrt(bt.r)));
  }
  /* how it is written (for the nudges) */
  const ts = A.terms, ms = ts.map(t => t.r === 0 ? 0 : sqPart(t.r).m);
  const info = {
    unsimp:ts.filter(t => t.r > 1 && !isSquare(t.r) && sqPart(t.r).k > 1).map(t => t.r),
    wholeRoot:ts.filter(t => t.r > 1 && isSquare(t.r) || t.r === 0).map(t => t.r),
    prod:ts.some(t => t.nn > 1 || t.nr > 1),
    dup:new Set(ms).size < ms.length,
    rootBot,
    botWhole:bt && !rootBot ? bt.c * Math.round(Math.sqrt(bt.r)) : 0,
    one:ts.length === 1 && !bt ? ts[0] : null
  };
  if(bt && !rootBot && !info.unsimp.length && !info.prod){
    let g = Math.abs(info.botWhole); ts.forEach(t => { g = gcd(g, t.c * sqPart(t.r).k); });
    info.fracSimp = g > 1 ? g : 0;
  }
  return { v, info, terms:ts, bot:bt };
}

/* =====================================================================
   THE MATHS BOX — an equation editor for a surd, like the one in Google
   Docs: √ (or r) starts a square root, the digits go under it, → (or any
   sign) comes back out. What is typed is a list of characters, each on
   the line (g = 0) or under root number g. s.vals holds it as text
   ("3√(5)+2"), which readAns reads. A transparent <input> on top of the
   box takes the keys (and the phone's keyboard); the box draws the maths.
   ===================================================================== */
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0, gid = 0;
  while(i < s.length){
    const ch = s[i];
    if(ch === "√"){
      i++; gid++; let run = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; }
      else while(i < s.length && /[0-9]/.test(s[i])) run += s[i++];
      [...run].forEach(c => out.push({ c, g:gid }));
      continue;
    }
    if(/\s/.test(ch)){ i++; continue; }
    out.push({ c:ch === "−" ? "-" : ch, g:0 }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].g){ const g = seq[i].g; let run = ""; while(i < seq.length && seq[i].g === g) run += seq[i++].c; t += "√(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
function meChar(ch, i){
  const c = ch.c;
  if(c === "-") return `<span class="mc op" data-i="${i}">−</span>`;
  if(c === "+") return `<span class="mc op" data-i="${i}">+</span>`;
  if(c === "×" || c === "*") return `<span class="mc op" data-i="${i}">×</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
/* the maths, with the caret at (pos, g) when caret is true */
function meView(seq, pos, g, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyRoot = caret && g && !seq.some(ch => ch.g === g);
  const radOpen = `<span class="rad meR">${RSV}<span class="rx">`, radEnd = `</span></span>`;
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && emptyRoot) h += `<span class="rad meR emp">${RSV}<span class="rx">${C}</span></span>`;
    else if(i === pos && !g) h += C;
    if(i === seq.length) break;
    if(seq[i].g){
      const rg = seq[i].g; let run = radOpen;
      while(i < seq.length && seq[i].g === rg){ if(i === pos && g === rg) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && g === rg) run += C;
      h += run + radEnd;
      if(i === seq.length){ if(i === pos && !g) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();         /* the hidden input → its box */
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, g:0, all:false };
  st.pos = st.seq.length;
  let gMax = st.seq.reduce((a, c) => Math.max(a, c.g), 0);
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.g, focused());
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length && !(focused() && st.g));
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    box.classList.remove("right", "wrong");
    draw();
    const line = box.closest(".eqLine");
    if(line && line.scrollWidth > line.clientWidth + 1) fitEqs();
  }
  const inRun = i => !!(st.g && st.seq[i] && st.seq[i].g === st.g);
  const toRunEnd = () => { while(inRun(st.pos)) st.pos++; };
  function clearAll(){ st.seq = []; st.pos = 0; st.g = 0; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "√" || c === "r" || c === "R" || c === "s" || c === "S" || c === "\\"){
      if(st.g) toRunEnd();
      st.g = ++gMax; return;
    }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "*" || c === "·" || c === "x" || c === "X") c = "×";
    if(!/[0-9+\-×\/]/.test(c)) return;          /* nothing else belongs in a surd */
    if(st.g && !/[0-9]/.test(c)){ toRunEnd(); st.g = 0; }   /* under a root only digits: a sign comes back out */
    st.seq.splice(st.pos, 0, { c, g:st.g }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.g && !(st.seq[st.pos - 1] && st.seq[st.pos - 1].g === st.g)){ st.g = 0; return; }   /* at the start of the root: out (an empty root goes) */
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
  }
  function del(){
    if(st.all){ clearAll(); return; }
    if(st.pos >= st.seq.length) return;
    st.seq.splice(st.pos, 1);
  }
  function move(d){
    st.all = false;
    if(d > 0){
      if(st.pos >= st.seq.length){ st.g = 0; return; }
      const nx = st.seq[st.pos];
      if(nx.g === st.g){ st.pos++; return; }
      if(st.g){ st.g = 0; return; }                /* out of the root, just after it */
      st.g = nx.g; return;                          /* into the root, at its start */
    }
    if(st.pos <= 0){ st.g = 0; return; }
    const pv = st.seq[st.pos - 1];
    if(pv.g === st.g){ st.pos--; return; }
    if(st.g){ st.g = 0; return; }                  /* out of the root, just before it */
    st.g = pv.g;                                    /* into the root, at its end */
  }
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, 0, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;                      /* the card's own Enter handler checks */
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowDown:() => { if(st.g){ toRunEnd(); st.g = 0; } }, ArrowUp:() => {},
      Home:() => { st.pos = 0; st.g = 0; st.all = false; }, End:() => { st.pos = st.seq.length; st.g = 0; st.all = false; } }[k];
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
  inp.addEventListener("input", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("compositionend", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; if(st.g && !st.seq.some(ch => ch.g === st.g)) st.g = 0; draw(); });
  inp.addEventListener("click", e => {
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.g = 0; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    const ch = st.seq[best.i];
    st.pos = best.i + (best.after ? 1 : 0); st.g = ch.g;
    draw();
  });
  draw();
  return api;
}
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ROOT_KEY = `<span class="rad kbR">${RSV}<span class="rx"><span class="kbBox"></span></span></span>`;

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
const VIEW = mq => mq.tab === 1 ? "The square" : mq.tab === 2 ? "Cut the square" : mq.tab === 3 ? "Lengths end to end" : mq.tab === 4 ? (mq.kind === "half" ? "On the drawing" : mq.kind === "rat" ? "A pair is 1" : "Lengths make an area") : "The area model";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.set.tab = it.mq.tab;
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
/* a surd answer (one maths box, or a top and a bottom) */
function markSx(f, top, bot){
  if(empty(top) && empty(bot)) return { invalid:"Type your answer first." };
  if(empty(top)) return { invalid:"Fill in the top too." };
  const r = readAns(top, bot);
  if(r.err) return { invalid:r.err === "empty" ? "Type your answer first." : PARSE_MSG[r.err] || PARSE_MSG.read };
  const I = r.info;
  if(vEq(r.v, f.ans)){
    if(f.form === "any") return { ok:true };
    if(f.form === "entire"){
      const t = I.one;
      if(t && t.s > 0 && t.c === 1 && t.nn <= 1 && t.nr === 1) return { ok:true };
      return { nudge:`That's equal, but write it as <b>one</b> square root, like ${M(RAD(45))}: the number in front goes under the root as its square.` };
    }
    if(I.rootBot) return { nudge:`That's equal, but there's still a surd on the bottom. Rationalise it: multiply the top and the bottom by that surd.` };
    if(I.wholeRoot.length) return { nudge:`That's equal, but ${M(RAD(I.wholeRoot[0]))} is a whole number: write it as ${sqrtOf(I.wholeRoot[0])}.` };
    if(I.unsimp.length){ const n = I.unsimp[0], p = sqPart(n); return { nudge:`That's equal, but ${M(RAD(n))} isn't simplified yet: ${M(`${n} = ${p.k * p.k} × ${p.m}`)}.` }; }
    if(I.prod) return { nudge:`That's equal, but multiply it out into single terms.` };
    if(I.dup) return { nudge:`That's equal, but collect the like terms: one whole number and one of each surd.` };
    if(I.fracSimp) return { nudge:`That's equal, but the fraction isn't in simplest form: the top and the bottom can both be divided by ${I.fracSimp}.` };
    if(r.bot && I.botWhole === 1) return { ok:true };
    if(r.bot && I.botWhole < 0) return { nudge:`That's equal, but put the − on the top, not the bottom.` };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.v && vEq(r.v, o.v));
  if(sl) return { ok:false, why:sl.msg };
  if(vEq(r.v, vNeg(f.ans))) return { ok:false, why:"Check the sign." };
  if(I.rootBot) return { ok:false, why:"Rationalise by multiplying the top <b>and</b> the bottom by the same surd: that is multiplying by 1." };
  return { ok:false };
}
function readInt(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number." };
  if(v === +f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => +x.v === v);
  if(w) return { ok:false, why:w.msg };
  return { ok:false };
}
function markField(f, s){
  if(f.t === "num") return markNum(f, s.vals[f.base]);
  if(f.t === "sxf") return markSx(f, s.vals[f.base], s.vals[f.base + 1]);
  return markSx(f, s.vals[f.base], "");
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.pairSwap && !res.every(r => r.ok) && s.fields.length === 2){
      const a = readInt(s.vals[s.fields[0].base]), b = readInt(s.vals[s.fields[1].base]);
      if(a === +s.fields[1].ans && b === +s.fields[0].ans) return { nudge:"Right numbers: write the smaller one first." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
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
  if(f.t === "num") return `<input class="cell ans${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  const box = (cls, j, ty, label) => `<span class="cell me ${cls}${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${j}" data-ty="${ty}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="${label}"></span>`;
  if(f.t === "sx") return box("sxI", f.base, "sx", "Your answer. Type r (or press √) for a square root, then the right arrow to come back out");
  return `<span class="fIn">${box("num", f.base, "top", "The top of the answer. Type r for a square root")}<span class="bar"></span>${box("den", f.base + 1, "bot", "The bottom of the answer, empty if it isn't a fraction")}</span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  const tf = s.fields.find(f => f.t === "sx" || f.t === "sxf");
  if(tf && !locked){
    h += `<div class="keys">`
      + `<button type="button" class="kb rt" data-ins="√" title="A square root (r)" aria-label="Square root">${ROOT_KEY}</button>`
      + `<button type="button" class="kb" data-ins="+" title="Plus">+</button>`
      + `<button type="button" class="kb" data-ins="−" title="Minus">−</button>`
      + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back out of the root)" aria-label="Move right">${ARROW_R}</button></div>`;
    h += `<div class="typeHint"><kbd class="ui">r</kbd> starts a square root, <kbd class="ui">→</kbd> comes back out: <span class="nw">3 r 5 → + 2 is ${M(`${SH(3, 5)} + 2`)}</span>${tf.t === "sxf" ? ". The bottom stays empty when the answer isn't a fraction" : ""}</div>`;
  } else if(s.fields.some(f => f.t === "num") && !locked){
    h += `<div class="typeHint">Type a whole number${s.fields.length > 1 ? " in each box" : ""}.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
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
const CAT_NAMES = { "su-root":"Square roots", "su-between":"Between two whole numbers", "su-surd":"Surd or not?", "su-square":"Squaring a surd",
  "su-exact":"Exact lengths", "su-simp":"Simplifying surds", "su-entire":"One square root", "su-compare":"Comparing surds", "su-add":"Adding and subtracting",
  "su-mul":"Multiplying", "su-div":"Dividing", "su-rat":"Rationalising", "su-exp":"Expanding brackets", "su-psq":"Perfect squares",
  "su-dos":"Difference of two squares", "su-mistake":"Spot the mistake", "su-back":"Working backwards" };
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
const PT = `<span class="lvTag path">Path</span>`;
const DESC = {
  roots:{ sweet:`Square roots of square numbers, which two whole numbers a root is between, surd or not, (√7)², simplify √12 and √45, a tilted square on dot paper. The model beside.`,
    mild:`Simplify bigger roots, write 3√5 as one root, finish a simplification someone started, (2√3)², which is bigger, spot the mistake. The model beside.`,
    medium:`Simplify √98 and √192, 3√5 between whole numbers, the diagonal of a rectangle in simplest form, work backwards. The model on request.`,
    spicy:`Simplify √288 and √500, order three surds, find k in k√5 = √125, how many whole numbers have a root between 7 and 8. No model.` },
  add:{ sweet:`Like surds: 3√2 + 5√2 and 7√3 − 2√3, simplify first (√8 + √18), √2 + √3 isn't √5, spot the mistake. The model beside.`,
    mild:`Three like surds, simplify first, some like and some not, spot the mistake. The model beside.`,
    medium:`Whole numbers in the mix, perimeters, a negative answer, the missing surd. The model on request.`,
    spicy:`Three or four terms to simplify and collect, the perimeter of a triangle, the missing surd, spot the mistake. No model.` },
  mul:{ sweet:`√2 × √3, √5 × √5, 2√3 × 4√5, divide, and rationalise 1/√3. The model beside.`,
    mild:`Multiply and simplify, divide, rationalise 5/√2 and 3/(2√3), 1/√2 = √2/2, the area of a rectangle. The model beside.`,
    medium:`(2√3)², three factors, the side of a rectangle from its area, rationalise √3/√2. The model on request.`,
    spicy:`Rationalise 2√11/(3√2), the area of a triangle, the missing number, (3√2)² − (2√3)². No model.` },
  exp:{ sweet:`√3(√6 + 2), (2 + √3)(1 + √3), (√3 + 1)², (√5 + 1)(√5 − 1). The model beside.`,
    mild:`Two brackets, perfect squares with a minus, the difference of two squares, spot the mistake. The model beside.`,
    medium:`The area of a square with side √5 + 2, find a in (√7 − a)(√7 + a) = 3, simplify the cells. The model on request.`,
    spicy:`(2√3 − √2)², (3 + 2√5)(3 − 2√5), √2(√3 + 1)(√3 − 1), find x. No model.` },
  mix:{ sweet:`Two roots, two sums, three products and three expansions. The model beside.`,
    mild:`The same mix, a step harder. The model beside.`,
    medium:`Simplify, collect, rationalise and expand. The model on request.`,
    spicy:`The hardest of all four. No model.` }
};
const SUB = { roots:"Ten questions on square roots and simplifying surds.", add:"Ten questions on adding and subtracting surds.", mul:"Ten questions on multiplying, dividing and rationalising surds.", exp:"Ten questions on expanding brackets with surds.", mix:"Ten questions on surds: roots, sums, products and brackets." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Type <b>r</b> (or press √) for a square root.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${PT} ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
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
window.__SUQ__ = { S, Q, CFG, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markSx, readAns, readSum,
  vT, vN, vEq, vAdd, vMul, vNorm, vH, vKey, seqOf, textOf, derive, makeQ, okQ, qText, modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, ME,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
