/* =====================================================================
   ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZ (2026-12-08)
                                                    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/algebraic-fractions-quiz/quiz-src.js + the teaching tool's
   engine (tools/tool-shell/src/algebraic-fractions.html), joined by
   tools/algebraic-fractions-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Area of a Trapezium / Earning Money pattern: the card on the left is
   ONE question and ONE answer; the panel on the right is THE MODEL — the
   teaching tool's own bars, number line and working for that question,
   every step (Show me ▸ / ◀), and bars the student can stretch (drag an
   end, or Vary). The model never shows the answer: everything that would
   (the last count, the counted and simplified lines of the working, the
   answer pill, a value on the ruler, the step text) goes through HIDE and
   reads "?" until the question is settled, and the model stops one step
   before the answer.

   Answers are typed as a real fraction: a top box over a bottom box, in
   the line of maths. The top takes 7x, −x, 3x + 2y. Equivalent but not in
   simplest form, a missing pronumeral, or the sign on the bottom is a
   free nudge; the usual mistakes are marked wrong with their own message.

   The ladder (MA5-ALG-C-01, numerical denominators):
     Sweet   same denominators, renaming into a related denominator, related
             denominators, substituting a value. No answer needs simplifying.
     Mild    different denominators, the lowest common denominator, renaming
             both, coefficients, a whole x, simplest form, a value, a worded
             question, spot the mistake.
     Medium  two pronumerals, common factors in the denominators, simplest
             form, a negative answer, a whole minus a fraction, a worded
             difference, a value that is a fraction, spot the mistake.
     Spicy   work backwards to a missing fraction and a missing denominator,
             solve for x, a bigger simplest form, two pronumerals subtracted,
             a worded two-step question, and two reasoning questions (one
             value doesn't prove an identity; cancelling one term only).

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"algebraic-fractions-student-quiz", title:"Adding and Subtracting Algebraic Fractions", mastery:"algebraic-fractions" };
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
const lcm = (a, b) => a / gcd(a, b) * b;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  v:{}, sh:{}, probe:{ on:false, val:{}, w:0 }, drag:null, dragged:false, noDrag:false,
  rows:[], sel:-1, note:"", lastSig:"", vary:null,
  set:{ mode:"add", kind:"mix", den:"lcm", letters:"mix", neg:false, miscon:false }
};
const VMIN = .3;
let qKey = 0;
let MQ = null;                       /* the question whose model is on the board */
/* what the engine calls that belongs to the tool's panel: nothing to do here */
const save = () => {}, setNote = () => {}, syncInputs = () => {}, matchRow = () => -1;

/* =====================================================================
   HIDING THE ANSWER — the engine passes every give-away through HIDE
   ===================================================================== */
const LOCK = `<span class="lock">Check your answer to see this step.</span>`;
function HIDE(k, s){
  const it = MQ; if(!it || it.settled || !it.mask) return s;
  const m = it.mask, i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  if(kind === "cnt") return m.cnt ? "?" : s;
  if(kind === "term") return m.ren ? "?" : s;
  if(kind === "ans") return m.ans ? "?" : s;
  if(kind === "val" || kind === "ruler") return m.val ? "?" : s;
  if(kind === "w") return m.lines && m.lines.includes(id) ? (id === "ren" && m.maskRen ? m.maskRen : `<span class="eq">=</span><span class="qm">?</span>`) : s;
  if(kind === "tip") return m.tips && m.tips[id] != null ? m.tips[id] : s;
  if(kind === "t") return m.titles && m.titles[id] != null ? m.titles[id] : s;
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py)
   ===================================================================== */
  /* exact numbers for the table: [numerator, denominator] */
  const rat = (n, d) => { if(d == null) d = 1; if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
  const rAdd = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const rEq = (a, b) => a[0] * b[1] === b[0] * a[1];

  const ORD = { 1:"whole", 2:"half", 3:"third", 4:"quarter", 5:"fifth", 6:"sixth", 7:"seventh", 8:"eighth", 9:"ninth", 10:"tenth", 11:"eleventh", 12:"twelfth",
    13:"thirteenth", 14:"fourteenth", 15:"fifteenth", 16:"sixteenth", 18:"eighteenth", 20:"twentieth", 21:"twenty-first", 22:"twenty-second", 24:"twenty-fourth" };
  const ord = d => ORD[d] || d + "th";
  const ordPl = d => d === 2 ? "halves" : ord(d) + "s";
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);

  /* ---------------- maths in HTML ---------------- */
  const LV = l => `<i class="lv">${l}</i>`;
  const cf = c => c === 1 ? "" : String(c);
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const hNum = (c, l) => cf(c) + LV(l);
  function hTerm(T, cls){ return T.d === 1 ? `<span class="${cls || ""}">${hNum(T.c, T.l)}</span>` : hf(hNum(T.c, T.l), T.d, cls); }
  /* a renamed fraction with ×k (or ÷k) on its top and bottom */
  function hMk(c, l, d, k, cls, sym){
    const f = d === 1 ? hNum(c, l) : hf(hNum(c, l), d);
    if(k === 1 || d === 1) return `<span class="${cls || ""}">${f}</span>`;
    return `<span class="frm ${cls || ""}">${f}<span class="mks"><span>${sym || "×"}${k}</span><span>${sym || "×"}${k}</span></span></span>`;
  }
  /* n·l/d for any whole n */
  function hLin(n, d, l, cls){
    if(n === 0) return `<span class="${cls || ""}">0</span>`;
    return (n < 0 ? `<span class="${cls || ""}">−</span>` : "") + hTerm({ c:Math.abs(n), l, d }, cls);
  }
  /* (n1·lx ± n2·ly)/d, with n2 carrying its sign */
  function hTwo(n1, n2, d, lx, ly, cls){
    const num = `${hNum(n1, lx)}<span class="op">${n2 < 0 ? "−" : "+"}</span>${hNum(Math.abs(n2), ly)}`;
    return d === 1 ? `<span class="${cls || ""}">${num}</span>` : hf(num, d, cls);
  }
  /* an exact number: whole, or a mixed number */
  function hRat(r){
    const n = r[0], d = r[1];
    if(d === 1) return minus(n);
    const a = Math.abs(n), w = Math.floor(a / d), f = a - w * d;
    return (n < 0 ? "−" : "") + (w ? w : "") + hf(f, d, "sm");
  }
  const hRatP = r => r[0] < 0 ? "(" + hRat(r) + ")" : hRat(r);


  /* ---------------- questions ---------------- */
  const SHORT = { same:"Same denominators", rel:"Related denominators", unrel:"Different denominators", whole:"A whole and a fraction", two:"Two pronumerals" };
  const ONE = ["x", "a", "m", "n", "p", "t", "k", "w"];
  const TWO = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const oneL = () => S.set.letters === "xy" || Math.random() < .45 ? "x" : pick(ONE);
  const twoL = () => S.set.letters === "xy" || Math.random() < .45 ? ["x", "y"] : pick(TWO);
  const PROPER = d => { const a = []; for(let c = 1; c < d; c++) if(gcd(c, d) === 1) a.push(c); return a; };
  const smallC = d => Math.random() < .55 ? 1 : (pick(PROPER(d).filter(c => c <= 3)) || 1);
  const REL = [[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [3, 12], [4, 8], [4, 12], [5, 10], [6, 12], [2, 10]];
  const UNREL = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [6, 8], [3, 8], [2, 7], [4, 10], [6, 9], [2, 9], [8, 12], [3, 7], [6, 10]];
  const TWOD = [[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6], [2, 6], [3, 5]];
  function classify(q){
    if(q.A.l !== q.B.l) return "two";
    if(q.A.d === 1 || q.B.d === 1) return "whole";
    if(q.A.d === q.B.d) return "same";
    return q.A.d % q.B.d === 0 || q.B.d % q.A.d === 0 ? "rel" : "unrel";
  }
  function denOf(q){
    const two = q.A.l !== q.B.l;
    if(q.A.d === q.B.d) return q.A.d;
    return S.set.den === "prod" && !two ? q.A.d * q.B.d : lcm(q.A.d, q.B.d);
  }
  function derive(q){
    const A = q.A, B = q.B, two = A.l !== B.l, sgn = q.op === "+" ? 1 : -1;
    const D = denOf(q), k1 = D / A.d, k2 = D / B.d, N1 = A.c * k1, N2 = B.c * k2;
    const r = { two, sgn, D, k1, k2, N1, N2, ren:k1 !== 1 || k2 !== 1, same:A.d === B.d };
    if(!two){ r.S = N1 + sgn * N2; r.g = r.S === 0 ? 1 : gcd(r.S, D); r.rn = r.S / r.g; r.rd = D / r.g; }
    else { r.g = gcd(gcd(N1, N2), D) || 1; r.rn1 = N1 / r.g; r.rn2 = sgn * N2 / r.g; r.rd = D / r.g; }
    r.sim = r.g > 1;
    return r;
  }
  function genKind(kind, add){
    const op = add ? "+" : "-";
    const wantNeg = !add && S.set.neg && Math.random() < .3;
    const order = (c1, d1, c2, d2) => {          /* subtracting: the bigger one first, unless a negative answer is wanted */
      if(add) return [c1, d1, c2, d2];
      const big = c1 / d1 > c2 / d2;
      return big !== wantNeg ? [c1, d1, c2, d2] : [c2, d2, c1, d1];
    };
    const mk = (c1, l1, d1, c2, l2, d2) => ({ op, A:{ c:c1, l:l1, d:d1 }, B:{ c:c2, l:l2, d:d2 }, kind });
    const prodOK = p => S.set.den !== "prod" || p[0] * p[1] <= 24;
    if(kind === "same"){
      const d = pick([3, 4, 5, 5, 6, 7, 8, 9, 10]), l = oneL(), P = PROPER(d);
      const [c1, , c2] = order(pick(P), d, pick(P), d);
      return mk(c1, l, d, c2, l, d);
    }
    if(kind === "rel" || kind === "unrel"){
      let p = pick((kind === "rel" ? REL : UNREL).filter(prodOK));
      if(Math.random() < .5) p = [p[1], p[0]];
      const l = oneL(), o = order(smallC(p[0]), p[0], smallC(p[1]), p[1]);
      return mk(o[0], l, o[1], o[2], l, o[3]);
    }
    if(kind === "whole"){
      const l = oneL(), d = pick([2, 3, 3, 4, 4, 5, 6]), c = smallC(d), w = add ? (Math.random() < .8 ? 1 : 2) : pick([1, 1, 2]);
      if(add && Math.random() < .3) return mk(c, l, d, w, l, 1);
      if(wantNeg) return mk(c, l, d, 1, l, 1);
      return mk(w, l, 1, c, l, d);
    }
    /* two pronumerals: the same denominator sometimes, so "same denominator, not like terms" comes up */
    const L = twoL();
    if(Math.random() < .22){ const d = pick([3, 4, 5]); return mk(smallC(d), L[0], d, smallC(d), L[1], d); }
    let p = pick(TWOD); if(Math.random() < .5) p = [p[1], p[0]];
    return mk(Math.random() < .75 ? 1 : smallC(p[0]), L[0], p[0], Math.random() < .75 ? 1 : smallC(p[1]), L[1], p[1]);
  }
  const qSig = q => `${q.A.c}${q.A.l}/${q.A.d}${q.op}${q.B.c}${q.B.l}/${q.B.d}`;
  function okQ(q, own){
    const r = derive(q), add = q.op === "+";
    if(r.D > 24 || r.N1 + r.N2 > 36) return false;
    if(!r.two && r.S === 0) return false;
    if(!own && !add && !r.two && r.S < 0 && !S.set.neg) return false;
    if(q.A.c > 2 * q.A.d || q.B.c > 2 * q.B.d) return false;
    if(!r.two && Math.abs(r.S) > 2 * r.D) return false;
    if(!own && qSig(q) === S.lastSig) return false;
    return true;
  }
  function makeQ(){
    const add = S.set.mode === "add";
    for(let t = 0; t < 400; t++){
      let kind = S.set.kind;
      if(kind === "mix"){ const x = Math.random(); kind = x < .13 ? "same" : x < .38 ? "rel" : x < .7 ? "unrel" : x < .83 ? "whole" : "two"; }
      const q = genKind(kind, add);
      if(q && okQ(q)) return q;
    }
    return add ? { op:"+", A:{ c:1, l:"x", d:3 }, B:{ c:1, l:"x", d:4 }, kind:"unrel" } : { op:"-", A:{ c:2, l:"x", d:3 }, B:{ c:1, l:"x", d:4 }, kind:"unrel" };
  }
  const letters = () => S.q.A.l === S.q.B.l ? [S.q.A.l] : [S.q.A.l, S.q.B.l];
  const vmax = () => Math.max(12, 2 * S.R.D);       /* the biggest value the board can draw */

  /* lengths, in slots (one slot = the longest a pronumeral can be drawn) */
  function measure(v){
    const q = S.q, A = q.A, B = q.B, sg = q.op === "+" ? 1 : -1;
    const a = A.c / A.d * v[A.l], b = B.c / B.d * v[B.l];
    return { a, b, ans:a + sg * b, rowA:Math.max(1, Math.ceil(A.c / A.d)) * v[A.l], rowB:Math.max(1, Math.ceil(B.c / B.d)) * v[B.l],
      mis:sg > 0 ? (A.c * v[A.l] + B.c * v[B.l]) / (A.d + B.d) : null };
  }
  function range(){
    const lo0 = Math.min(VMIN, 1 / vmax());                /* a number from the panel can be shorter than a drag can make it */
    const L = letters(), C = L.length === 1 ? [[lo0], [1]] : [[lo0, lo0], [lo0, 1], [1, lo0], [1, 1]];
    let lo = 0, hi = 1;
    C.forEach(c => {
      const v = {}; L.forEach((l, i) => { v[l] = c[i]; });
      const m = measure(v);
      [m.a, m.ans, m.rowA, m.rowB, m.mis].forEach(z => { if(z == null) return; hi = Math.max(hi, z); lo = Math.min(lo, z); });
    });
    return { lo:lo < 0 ? lo - .015 : 0, hi };
  }

  /* exact values for the table */
  function qVal(v){ const A = S.q.A, B = S.q.B, t1 = rat(A.c * v[A.l], A.d), t2 = rat(B.c * v[B.l], B.d); return S.R.sgn > 0 ? rAdd(t1, t2) : rAdd(t1, [-t2[0], t2[1]]); }
  function aVal(v){ const r = S.R, q = S.q; return r.two ? rat(r.rn1 * v[q.A.l] + r.rn2 * v[q.B.l], r.rd) : rat(r.rn * v[q.A.l], r.rd); }
  function mVal(v){ const A = S.q.A, B = S.q.B; return rat(A.c * v[A.l] + B.c * v[B.l], A.d + B.d); }
  function hQ(){ const q = S.q, add = q.op === "+"; return `${hTerm(q.A, "cA")}<span class="op">${add ? "+" : "−"}</span>${hTerm(q.B, add ? "cB" : "cT")}`; }
  function hAns(cls){ const r = S.R, q = S.q; return r.two ? hTwo(r.rn1, r.rn2, r.rd, q.A.l, q.B.l, cls) : hLin(r.rn, r.rd, q.A.l, cls); }
  function hMis(cls){
    const A = S.q.A, B = S.q.B;
    return A.l === B.l ? hf(hNum(A.c + B.c, A.l), A.d + B.d, cls) : hf(`${hNum(A.c, A.l)}<span class="op">+</span>${hNum(B.c, B.l)}`, A.d + B.d, cls);
  }

  /* ---------------- the steps ---------------- */
  let ST = [], IDX = {};
  function buildSteps(){
    const r = S.R, add = S.q.op === "+";
    const ids = ["card", "read", "join"];
    if(S.set.miscon && add) ids.push("mis");
    if(r.ren) ids.push("ren");
    ids.push("cnt");
    if(r.sim) ids.push("sim");
    ids.push("ans");
    IDX = {}; ids.forEach((id, i) => { IDX[id] = i; });
    ST = ids.map(id => { const t = stepText(id); t.tip = glue(HIDE("tip:" + id, t.tip)); t.t = glue(HIDE("t:" + id, t.t)); return Object.assign({ id }, t); });
  }
  const lastStep = () => ST.length - 1;
  /* a fraction keeps the punctuation after it on its own line */
  const glue = h => (h || "").replace(/(<span class="fr[^"]*"><span class="fn">[\s\S]*?<\/span><span class="fd">[^<]*<\/span><\/span>)([.,:;?])/g, '<span class="nw">$1$2</span>');
  function stepA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  /* on screen during its own step only, fading out over the start of the next one */
  function onlyA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step === i) return seg(S.pr, a, b);
    if(S.step === i + 1) return 1 - seg(S.pr, 0, .3);
    return 0;
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  function stepText(id){
    const q = S.q, r = S.R, add = q.op === "+", A = q.A, B = q.B;
    const hA = hTerm(A, "cA"), hB = hTerm(B, add ? "cB" : "cT"), l = A.l, L = LV(l), L1 = LV(A.l), L2 = LV(B.l);
    const unit = (ll, d) => hf(LV(ll), d);
    const pw = T => T.d === 1 ? `a whole ${LV(T.l)}` : `${ordPl(T.d)} of ${LV(T.l)}`;
    let tip = "";
    switch(id){
      case "card": return { t:"The question", tip:"", btn:"Start" };
      case "read": {
        if(r.two) return { t:`${L1} and ${L2} can change`, btn:"Start", dur:3300,
          tip:`${L1} and ${L2} are different pronumerals: they can be different lengths, and each one can change on its own. Drag the end of either bar.` };
        const means = (T, first) => T.d === 1 ? (T.c === 1 ? `${L} is the whole bar` : `${hTerm(T, T === A ? "cA" : add ? "cB" : "cT")} is ${T.c === 2 ? "two" : T.c} whole ${L} bars`)
          : `${hTerm(T, T === A ? "cA" : add ? "cB" : "cT")} is ${T.c === 1 ? "one" : T.c} of ${T.d} equal pieces${first || A.d === 1 ? ` of ${L}` : ""}`;
        tip = `${cap(means(A, true))}, and ${means(B, false)}. We don't know how long ${L} is: it can be any length. Drag the end of a bar.`;
        return { t:"What they mean", tip, btn:"Start", dur:3100 };
      }
      case "join": {
        const diff = r.two
          ? (A.d === B.d ? `Both are ${ordPl(A.d)}, but ${ordPl(A.d)} of ${L1} and ${ordPl(B.d)} of ${L2} are different sizes` : `${cap(pw(A))} and ${pw(B)} are different sizes`)
          : `${cap(pw(A))} and ${pw(B)} are different sizes`;
        if(add) tip = `Put ${hB} on the end of ${hA}. ` + (!r.two && r.same ? `Every piece is ${unit(l, A.d)}, so we can just count them.` : `${diff}, so the total has no name yet.`);
        else tip = `Start with ${hA} and take ${hB} off the end. ` + (!r.two && r.same ? `Every piece is ${unit(l, A.d)}, so we can count back.` : `${diff}, so what is left has no name yet.`)
          + (!r.two && r.S < 0 ? " The take-away is longer, so it reaches past 0." : "");
        return { t:add ? "Join the pieces" : "Take it away", tip, btn:add ? "Join" : "Take away", dur:1900 };
      }
      case "mis": {
        const hm = hMis("cM");
        if(r.two) tip = `Adding the tops and the bottoms gives ${hm}. That is shorter than the two pieces joined, whatever ${L1} and ${L2} are. Drag them and see.`;
        else {
          const va = A.c / A.d, vb = B.c / B.d;
          tip = va === vb ? `Adding the tops and the bottoms gives ${hm}: no longer than ${hA} on its own. Joining two pieces has to make something longer.`
            : `Adding the tops and the bottoms gives ${hm}. It lands short of ${va > vb ? hA : hB} on its own, and joining two lengths can't make something shorter.`;
        }
        return { t:"A tempting mistake", tip, btn:"The mistake", dur:1600 };
      }
      case "ren": {
        const D = r.D;
        const cut = (T, k) => T.d === 1 ? `cut the whole ${LV(T.l)} into ${k} ${ordPl(D)}` : `cut each ${ord(T.d)}${r.two ? " of " + LV(T.l) : ""} into ${k}`;
        if(r.two){
          tip = cap([r.k1 > 1 ? cut(A, r.k1) : null, r.k2 > 1 ? cut(B, r.k2) : null].filter(Boolean).join(" and "))
            + `. Both are now ${ordPl(D)}, but a ${ord(D)} of ${L1} and a ${ord(D)} of ${L2} are different sizes.`;
        } else if(r.k1 > 1 && r.k2 > 1) tip = `${cap(cut(A, r.k1))} and ${cut(B, r.k2)}. Every piece is now ${unit(l, D)}: nothing moved and nothing grew.`;
        else {
          const T = r.k1 > 1 ? A : B, O = r.k1 > 1 ? B : A, k = r.k1 > 1 ? r.k1 : r.k2;
          tip = `The ${ordPl(O.d)} already fit. ${cap(cut(T, k))}, so every piece is ${unit(l, D)}. Nothing moved and nothing grew.`;
        }
        return { t:r.two ? `Rename in ${ordPl(D)}` : `Rename in ${ordPl(D)} of ${L}`, tip, btn:"Rename", dur:2100 };
      }
      case "cnt": {
        if(r.two){
          tip = `${r.N1} ${r.N1 === 1 ? "piece" : "pieces"} of ${unit(A.l, r.D)} and ${r.N2} of ${unit(B.l, r.D)}. They are different sizes, so ${r.N1} and ${r.N2} can't be ${add ? "added" : "subtracted"}: the answer keeps both terms over ${r.D}.`;
          return { t:"Count each kind", tip, btn:"Count", dur:clamp(900 + 260 * (r.N1 + r.N2), 1600, 3600) };
        }
        const list = []; for(let j = 1; j <= r.N2; j++) list.push(minus(r.N1 + r.sgn * j));
        const said = list.length <= 6 ? list.join(", ") : `${list[0]}, ${list[1]}, … ${list[list.length - 1]}`;
        tip = `Every piece is ${unit(l, r.D)}. Count ${add ? "on" : "back"} ${r.N2} from ${r.N1}: ${said}.` + (r.S < 0 ? " We passed 0, so the answer is negative." : "");
        return { t:add ? "Count on" : "Count back", tip, btn:add ? "Count" : "Count back", dur:clamp(800 + 330 * r.N2, 1500, 3800) };
      }
      case "sim": {
        const g = r.g;
        if(r.two) tip = `Every term on the top and the bottom shares a factor of ${g}. Group the pieces in ${g}s and divide them all by ${g}.`;
        else tip = r.rd === 1 ? `Every ${g} pieces of ${unit(l, r.D)} make a whole ${L}. Divide the top and the bottom by ${g}.`
          : `Every ${g} pieces of ${unit(l, r.D)} make one piece of ${unit(l, r.rd)}. Divide the top and the bottom by ${g}.`;
        return { t:"Simplify", tip, btn:"Simplify", dur:2000 };
      }
      case "ans": {
        if(r.two) tip = `Watch ${L1} and ${L2} change (press Vary to see it again): the pieces stretch, and the counts stay the same. So the answer is true for every value of ${L1} and ${L2}.`;
        else tip = `Watch ${L} change (press Vary ${L} to see it again): every piece stretches with it, and the answer is still ${hAns("cG")}. So it is true for every value of ${L}.`;
        return { t:r.two ? `True for every ${L1} and ${L2}` : `True for every ${L}`, tip, btn:"Answer", dur:2900 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }

  /* ---------------- the working, built line by line ---------------- */
  let WL = [];
  function buildWork(){
    const q = S.q, r = S.R, add = q.op === "+", A = q.A, B = q.B, cB = add ? "cB" : "cT";
    const op = `<span class="op">${add ? "+" : "−"}</span>`;
    const L = [];
    L.push({ s:"read", cls:"", html:`<span class="eq"></span><span class="wexp" id="wQ">${hQ()}</span>` });
    if(IDX.mis != null) L.push({ s:"mis", cls:"misL", html:`<span class="eq">≠</span>${hMis("")}` });
    if(r.ren) L.push({ s:"ren", cls:"", html:`<span class="eq">=</span>${hMk(r.N1, A.l, r.D, r.k1, "cA")}${op}${hMk(r.N2, B.l, r.D, r.k2, cB)}` });
    L.push({ s:"cnt", cls:"", html:`<span class="eq">=</span>${r.two ? hTwo(r.N1, r.sgn * r.N2, r.D, A.l, B.l, "") : hLin(r.S, r.D, A.l, "")}` });
    if(r.sim){
      const body = r.two ? hTwo(r.rn1, r.rn2, r.rd, A.l, B.l, "")
        : (r.rn < 0 ? "−" : "") + hMk(Math.abs(r.rn), A.l, r.rd, r.g, "", "÷");
      L.push({ s:"sim", cls:"", html:`<span class="eq">=</span>${body}` });
    }
    WL = L;
    $("workIn").innerHTML = L.map((x, i) => `<div class="wl ${x.cls}" data-i="${i}">${HIDE("w:" + x.s, x.html)}</div>`).join("");
    $("wNote").innerHTML = "";
    workFit = "";
  }
  const lineStep = { read:"read", join:"read", mis:"mis", ren:"ren", cnt:"cnt", sim:"sim" };
  let workFit = "";
  function fitWork(){
    const col = $("workCol"), inn = $("workIn");
    const key = qKey + "@" + col.clientWidth + "x" + col.clientHeight + "/" + ($("app").dataset.fsz || "s");
    if(key === workFit) return;
    workFit = key;
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const stacked = col.getBoundingClientRect().top > $("boardWrap").getBoundingClientRect().top + 20;
    let f = clamp(Math.min(col.clientWidth / 7.6, stacked ? 27 : 36) * fz, 17, 44);
    inn.style.setProperty("--wf", f + "px");
    let need = 0; [...inn.children].forEach(c => { need = Math.max(need, c.scrollWidth); });
    const room = col.clientWidth - 18;
    if(need > room && need > 0) f = Math.max(13, f * room / need);
    /* and the height: every line is laid out from the start, so nothing shifts as they appear */
    inn.style.setProperty("--wf", f + "px");
    const hNeed = inn.scrollHeight + 60, hRoom = col.clientHeight;
    if(hRoom > 120 && hNeed > hRoom) f = Math.max(13, f * hRoom / hNeed);
    inn.style.setProperty("--wf", f.toFixed(2) + "px");
  }
  function renderWork(){
    fitWork();
    const rows = $("workIn").children, m = introM(), id = ST[S.step] ? ST[S.step].id : "card";
    const curS = lineStep[id];
    WL.forEach((x, i) => {
      const el = rows[i]; if(!el) return;
      let a;
      if(x.s === "read") a = m >= .3 ? 1 : 0;              /* the card's words land here */
      else if(x.s === "mis") a = stepA("mis", .38, .72);
      else if(x.s === "ren") a = stepA("ren", .64, .95);
      else if(x.s === "cnt") a = stepA("cnt", .8, 1);
      else a = stepA(x.s, .62, .92);
      el.style.opacity = a.toFixed(3);
      el.style.transform = a < 1 ? `translateY(${((1 - a) * 7).toFixed(1)}px)` : "";
      const last = i === WL.length - 1;
      el.classList.toggle("cur", x.s === curS && !(id === "ans" && last));
      el.classList.toggle("ansL", id === "ans" && last);
      if(x.s === "mis") el.classList.toggle("past", IDX.mis != null && S.step > IDX.mis);
    });
    const r = S.R, q = S.q;
    const note = id === "ans" ? (r.two ? `True for every ${LV(q.A.l)} and ${LV(q.B.l)}` : `True for every ${LV(q.A.l)}`) : "";
    const wn = $("wNote");
    if(wn.dataset.sig !== note){ wn.innerHTML = note; wn.dataset.sig = note; }
    wn.style.opacity = id === "ans" ? ease(seg(S.pr, .2, .45)).toFixed(3) : "0";
  }


  /* ---------------- the board ---------------- */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const tw = s => [...String(s)].reduce((a, ch) => a + (ch === " " ? .27 : /[a-z]/.test(ch) ? .5 : ch === "+" || ch === "−" || ch === "=" ? .62 : ch === "(" || ch === ")" ? .33 : .52), 0);
  /* text with every letter in italics */
  function mtext(p, str, x, y, size, fill, anchor, op){
    const t = E("text", { x, y, "font-size":size.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op }, p);
    String(str).split(/([a-z])/).forEach(s => { if(!s) return; const sp = E("tspan", /^[a-z]$/.test(s) ? { "font-style":"italic" } : {}, t); sp.textContent = s; });
    return t;
  }
  function mfrac(p, num, den, x, y, size, fill, anchor, op){
    const w = Math.max(tw(num), tw(String(den))) * size + size * .3;
    const cx = anchor === "start" ? x + w / 2 : anchor === "end" ? x - w / 2 : x;
    const g = E("g", { opacity:op }, p);
    mtext(g, num, cx, y - size * .6, size, fill);
    E("line", { x1:cx - w / 2, x2:cx + w / 2, y1:y, y2:y, stroke:fill, "stroke-width":Math.max(1.6, size * .075).toFixed(2), "stroke-linecap":"round" }, g);
    mtext(g, den, cx, y + size * .63, size, fill);
    return w;
  }
  /* a term c·l/d (or a signed n·l/d) */
  function mterm(p, c, l, d, x, y, size, fill, anchor, op){
    const num = (c < 0 ? "−" : "") + cf(Math.abs(c)) + l;
    if(d === 1){ mtext(p, num, x, y, size * 1.05, fill, anchor, op); return tw(num) * size; }
    return mfrac(p, num, d, x, y, size, fill, anchor, op);
  }
  function brace(p, x1, x2, y, h, col, op){
    if(x2 - x1 < 6) return;
    const m = (x1 + x2) / 2, q = Math.min(h, (x2 - x1) / 4), hy = y + h * .5;
    const d = `M${x1},${y} Q${x1},${hy} ${x1 + q},${hy} L${m - q},${hy} Q${m},${hy} ${m},${y + h} Q${m},${hy} ${m + q},${hy} L${x2 - q},${hy} Q${x2},${hy} ${x2},${y}`;
    E("path", { d, fill:"none", stroke:col, "stroke-width":1.7, "stroke-linejoin":"round", "stroke-linecap":"round", opacity:op }, p);
  }
  function pill(p, x, y, w, h, fill, op){ return E("rect", { x:x - w / 2, y:y - h / 2, width:w, height:h, rx:h / 2, fill, opacity:op }, p); }

  let G = null;
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const fs = clamp(Math.min(W / 36, H / 18), 11.5, 26) * fz;
    const braceH = fs * 1.95, rowGap = fs * .35, arcH = fs * 3.2, gapL = fs * .45, lineLab = fs * 1.5, rulerH = fs * 2.9, padT = fs * .35, padB = fs * .15;
    const fixed = padT + 2 * braceH + rowGap + arcH + gapL + lineLab + rulerH + padB;
    const barH = clamp((H - fixed) / 3, 15, fs * 3);
    const extra = Math.max(0, H - fixed - 3 * barH);
    const yA = padT + extra * .38, yB = yA + barH + braceH + rowGap, yJ = yB + barH + braceH + arcH, yL = yJ + barH + gapL, yR = yL + lineLab + fs * 1.1;
    const labW = fs * 3.6, padL = fs * .2, padR = fs * 1.9;
    const rg = range();
    const slot = (W - padL - labW - padR) / (rg.hi - rg.lo);
    const X0 = padL + labW - rg.lo * slot;
    G = { W, H, fs, barH, braceH, arcH, yA, yB, yJ, yL, yR, labW, padL, slot, X0, lo:rg.lo, hi:rg.hi, rx:Math.min(8, barH * .24), hd:[], grab:[] };
  }
  const X = u => G.X0 + u * G.slot;

  /* x breathes: once as the bars arrive ("it can be any length"), and once at the answer ("and the count stays") */
  function breath(l){
    if(reduceMotion || S.drag || S.vary || S.probe.on || S.probe.w > .01) return 0;
    const L = letters(), i = L.indexOf(l), two = L.length > 1;
    const bump = (t, a, b) => { const s = seg(t, a, b); return s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0; };
    let p = 0;
    if(S.step === IDX.read) p = two ? bump(S.pr, i ? .85 : .7, i ? 1 : .85) : bump(S.pr, .72, 1);
    else if(S.step === IDX.ans) p = two ? bump(S.pr, i ? .68 : .38, i ? .98 : .68) : bump(S.pr, .38, .98);
    if(!p) return 0;
    const v = S.sh[l], amp = v > .72 ? -.26 : Math.min(.32, 1 / v - 1);
    return amp * p;
  }
  const vNow = l => clamp(S.sh[l] * (1 + breath(l)), .05, 1.0001);

  function renderBoard(){
    geom();
    const svg = $("board");
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    if(S.step === 0 || !S.q) return;
    const q = S.q, r = S.R, add = q.op === "+", A = q.A, B = q.B, fs = G.fs, bh = G.barH, D = r.D;
    const d = E("defs", {}, svg);
    const pat = E("pattern", { id:"hatch", width:8, height:8, patternUnits:"userSpaceOnUse", patternTransform:"rotate(45)" }, d);
    E("rect", { width:8, height:8, fill:"rgba(219,39,119,.15)" }, pat);
    E("line", { x1:0, y1:0, x2:0, y2:8, stroke:"#db2777", "stroke-width":3 }, pat);

    const V = {}; letters().forEach(l => { V[l] = vNow(l); });
    const M = measure(V);
    const LA = V[A.l] * G.slot, LB = V[B.l] * G.slot;
    const uA = LA / D, uB = LB / D;                       /* one renamed piece */
    const colA = "#7c3aed", colB = add ? "#2563eb" : "#db2777", ink = "#0f172a", soft = "#94a3b8";
    const rd = stepA("read"), fr = ease(seg(rd, .26, .46)), ct = seg(rd, .42, .58), sh = ease(seg(rd, .54, .68));
    const jn = stepA("join"), jA = ease(seg(jn, .04, .55)), jB = ease(seg(jn, .32, .9));
    const rn = stepA("ren"), cn = stepA("cnt"), sm = stepA("sim"), an = stepA("ans");
    const aOut = ease(seg(an, 0, .3));
    const cntVis = IDX.cnt == null ? 0 : S.step === IDX.cnt ? 1 : S.step === IDX.cnt + 1 ? 1 - seg(S.pr, 0, .3) : 0;
    const xmin = X(G.lo), xmax = X(G.hi);
    const sweep = x => rn <= 0 ? 0 : rn >= 1 ? 1 : clamp((rn - (.06 + .68 * (x - xmin) / Math.max(1, xmax - xmin))) / .14, 0, 1);
    const simKeep = 1 - ease(seg(sm, .5, .8));
    const root = E("g", {}, svg);

    /* ---- the number line ---- */
    const yL = G.yL;
    const gl = E("g", { opacity:fr.toFixed(3) }, root);
    const lx2 = xmax + fs * 1.3;
    E("line", { x1:xmin - fs * .2, x2:lx2, y1:yL, y2:yL, stroke:"#1e293b", "stroke-width":2.4, "stroke-linecap":"round" }, gl);
    E("path", { d:`M${lx2 - fs * .5},${yL - fs * .34} L${lx2},${yL} L${lx2 - fs * .5},${yL + fs * .34}`, fill:"none", stroke:"#1e293b", "stroke-width":2.4, "stroke-linecap":"round", "stroke-linejoin":"round" }, gl);
    if(!r.two){
      /* the fine ticks once x is renamed: every piece of x/D */
      if(rn > 0){
        const i0 = Math.ceil((xmin - G.X0) / uA - 1e-6), i1 = Math.floor((xmax - G.X0) / uA + 1e-6);
        if(i1 - i0 < 400) for(let i = i0; i <= i1; i++){
          if(i % D === 0) continue;
          const x = G.X0 + i * uA; let a = sweep(x) * .9;
          if(r.sim && i % r.g !== 0) a *= simKeep;
          if(a < .02) continue;
          E("line", { x1:x, x2:x, y1:yL - fs * .24, y2:yL + fs * .24, stroke:soft, "stroke-width":1.4, opacity:a.toFixed(3) }, gl);
        }
      }
      const k0 = Math.ceil((xmin - G.X0) / LA - 1e-6), k1 = Math.floor((xmax + fs - G.X0) / LA + 1e-6);
      for(let k = k0; k <= k1; k++){
        const x = G.X0 + k * LA;
        E("line", { x1:x, x2:x, y1:yL - fs * .42, y2:yL + fs * .42, stroke:"#1e293b", "stroke-width":2.2, "stroke-linecap":"round" }, gl);
        mtext(gl, k === 0 ? "0" : (k < 0 ? "−" : "") + cf(Math.abs(k)) + A.l, x, yL + fs * 1.05, fs * 1.02, "#334155");
      }
    } else {
      E("line", { x1:G.X0, x2:G.X0, y1:yL - fs * .42, y2:yL + fs * .42, stroke:"#1e293b", "stroke-width":2.2, "stroke-linecap":"round" }, gl);
      mtext(gl, "0", G.X0, yL + fs * 1.05, fs * 1.02, "#334155");
    }

    /* ---- the two rows: each pronumeral as a bar of its own ---- */
    const rowOf = (T, y, L, col, cls, moved) => {
      const wb = Math.max(1, Math.ceil(T.c / T.d)), k = D / T.d, tot = wb * L * fr;
      if(tot <= .5) return;
      const g = E("g", {}, root);
      mterm(g, T.c, T.l, T.d, G.padL + G.labW * .44, y + bh / 2, fs * 1.18, col, "middle", fr.toFixed(3));
      for(let w = 0; w < wb; w++){
        const x = G.X0 + w * L, ww = clamp(tot - w * L, 0, L);
        if(ww <= 0) break;
        E("rect", { x, y, width:ww, height:bh, rx:G.rx, fill:"#fff", stroke:"#cbd5e1", "stroke-width":1.6 }, g);
        for(let i = 1; i < T.d; i++){                       /* its own denominator's cuts */
          const xi = x + i * L / T.d; if(xi > x + ww - 1) break;
          const a = clamp((ct - .7 * (i - 1) / Math.max(1, T.d - 1)) / .3, 0, 1); if(a <= 0) continue;
          E("line", { x1:xi, x2:xi, y1:y + bh / 2 - (bh / 2 - 4) * a, y2:y + bh / 2 + (bh / 2 - 4) * a, stroke:"#cbd5e1", "stroke-width":1.7 }, g);
        }
        if(k > 1 && rn > 0) for(let i = 1; i < D; i++){        /* the renamed pieces, faint */
          if(i % k === 0) continue;
          const xi = x + i * L / D; if(xi > x + ww - 1) break;
          const a = sweep(xi); if(a <= 0) continue;
          E("line", { x1:xi, x2:xi, y1:y + bh * .3, y2:y + bh * .7, stroke:"#cbd5e1", "stroke-width":1.3, opacity:a.toFixed(3) }, g);
        }
      }
      /* where the piece was, once it has gone to the line */
      if(moved > 0){
        const wv = T.c / T.d * L;
        E("rect", { x:G.X0, y:y + 1, width:wv, height:bh - 2, rx:G.rx, fill:col, "fill-opacity":(.07 * moved).toFixed(3), stroke:col, "stroke-width":1.6,
          "stroke-dasharray":"6 5", "stroke-opacity":(.55 * moved).toFixed(3) }, g);
      }
      /* the brace names the whole: x (or x = 12 with a number in) */
      const by = y + bh + fs * .28;
      brace(g, G.X0 + 1, G.X0 + L - 1, by, fs * .42, "#64748b", fr.toFixed(3));
      const lab = S.probe.on && S.probe.val[T.l] != null && S.probe.w > .5 ? `${T.l} = ${S.probe.val[T.l]}` : T.l;
      mtext(g, lab, G.X0 + L / 2, by + fs * 1.05, fs * 1.08, "#0f172a", "middle", fr.toFixed(3));
      G.grab.push({ l:T.l, x0:G.X0, x1:G.X0 + wb * L, y0:y, y1:y + bh });
      if(sh > .4) G.hd.push({ l:T.l, x:G.X0 + L, y:y + bh / 2, r:clamp(bh * .36, 9, 16), col, o:ease(seg(sh, .4, 1)) });
    };
    rowOf(A, G.yA, LA, colA, "cA", jA);
    rowOf(B, G.yB, LB, colB, "cB", jB);

    /* ---- the pieces: in their rows, then on the line ---- */
    const aLen = M.a * G.slot, bLen = M.b * G.slot;
    const ansX = X(M.ans), endJ = add ? X(M.a + M.b) : X(M.a - M.b);
    /* a run of n equal pieces of width u; the old cuts (every k) always show, the new ones sweep in with the rename */
    function run(p, x, y, n, u, k, opt){
      const g = E("g", { opacity:opt.op == null ? 1 : opt.op }, p);
      const w = n * u;
      E("rect", { x, y, width:Math.max(0, w), height:bh, rx:G.rx, fill:opt.hatch ? "url(#hatch)" : opt.col, "fill-opacity":opt.hatch ? 1 : .9,
        stroke:opt.hatch ? opt.col : "none", "stroke-width":opt.hatch ? 2.2 : 0 }, g);
      for(let i = 1; i < n; i++){
        const xi = x + i * u;
        let a = i % k === 0 ? 1 : sweep(xi);
        if(opt.grp && opt.inAns(opt.i0 + i) && (opt.i0 + i) % opt.grp !== 0) a *= simKeep;
        if(a <= .02) continue;
        const half = (bh / 2 - 3) * a;
        E("line", { x1:xi, x2:xi, y1:y + bh / 2 - half, y2:y + bh / 2 + half, stroke:opt.hatch ? opt.col : "#fff", "stroke-width":opt.hatch ? 2 : 2.6,
          "stroke-linecap":"round", opacity:Math.min(1, a * 1.2).toFixed(3) }, g);
      }
      return g;
    }
    if(sh > 0){
      const pg = E("g", { opacity:sh.toFixed(3) }, root);
      const sgS = r.two ? 1 : Math.sign(r.S) || 1, aS = r.two ? 0 : Math.abs(r.S);
      const inAns = i => !r.two && (sgS > 0 ? i > 0 && i < aS : i < 0 && i > -aS);
      const ay = lerp(G.yA, G.yJ, jA) - Math.sin(Math.PI * jA) * fs * .3;
      run(pg, G.X0, ay, r.N1, uA, r.k1, { col:colA, grp:r.sim && !r.two ? r.g : 0, inAns, i0:0 });
      const bx1 = add ? G.X0 + aLen : G.X0 + aLen - bLen;
      const bx = lerp(G.X0, bx1, jB), by = lerp(G.yB, G.yJ, jB) - Math.sin(Math.PI * jB) * fs * .3;
      run(pg, bx, by, r.N2, uB, r.k2, { col:colB, hatch:!add, grp:r.sim && !r.two ? r.g : 0, inAns, i0:add ? r.N1 : r.N1 - r.N2 });
      if(r.two && r.sim && sm > 0) {
        /* two pronumerals: group each kind on its own */
        const ringsOf = (x0, n, u, col) => { for(let j = 0; j < n / r.g; j++){ const a = seg(sm, .05 + .4 * j / (n / r.g), .14 + .4 * j / (n / r.g)) * (1 - seg(sm, .86, 1)); if(a <= 0) continue;
          E("rect", { x:x0 + j * r.g * u + 1.5, y:G.yJ - 4, width:r.g * u - 3, height:bh + 8, rx:G.rx + 3, fill:"none", stroke:col, "stroke-width":2.2, "stroke-dasharray":"6 4", opacity:a.toFixed(3) }, pg); } };
        ringsOf(G.X0, r.N1, uA, ink); ringsOf(bx1, r.N2, uB, ink);
      }
      /* subtracting, at the answer: what was taken away fades */
      if(!add && aOut > 0){
        const c0 = Math.max(X(M.ans), G.X0), c1 = G.X0 + aLen;
        if(c1 > c0) E("rect", { x:c0 - 1, y:G.yJ - 2, width:c1 - c0 + 2, height:bh + 4, fill:"#fff", opacity:(.66 * aOut).toFixed(3) }, root);
      }
    }

    /* ---- one letter: the answer becomes one bar of its own pieces ---- */
    const merge = r.two ? 0 : Math.max(r.sim ? ease(seg(sm, .5, .85)) : 0, ease(seg(an, 0, .3)));
    if(merge > 0 && sh > 0){
      const n = Math.abs(r.rn), uu = uA * r.g, x0 = Math.min(G.X0, ansX);
      const g = E("g", { opacity:merge.toFixed(3) }, root);
      E("rect", { x:x0, y:G.yJ, width:n * uu, height:bh, rx:G.rx, fill:"#16a34a" }, g);
      for(let i = 1; i < n; i++) E("line", { x1:x0 + i * uu, x2:x0 + i * uu, y1:G.yJ + 3, y2:G.yJ + bh - 3, stroke:"#fff", "stroke-width":2.6, "stroke-linecap":"round" }, g);
    }

    /* ---- "?": the end of the total has no name yet ---- */
    const qmA = ease(onlyA("join", .82, 1));
    if(qmA > 0){
      const cx = endJ, cy = G.yJ - fs * 1.25;
      const g = E("g", { opacity:qmA.toFixed(3) }, root);
      E("line", { x1:cx, x2:cx, y1:cy + fs * .7, y2:G.yJ - 2, stroke:"#db2777", "stroke-width":2 }, g);
      E("circle", { cx, cy, r:fs * .72, fill:"#fff", stroke:"#db2777", "stroke-width":2.2 }, g);
      mtext(g, "?", cx, cy + fs * .03, fs * 1.05, "#db2777");
    }

    /* ---- the tempting mistake: add the tops, add the bottoms ---- */
    const misA = ease(onlyA("mis", .08, .45));
    if(misA > 0 && M.mis != null){
      const g = E("g", { opacity:misA.toFixed(3) }, root);
      const y = G.yJ - fs * 1.45, h = Math.max(8, bh * .36), w = M.mis * G.slot * ease(seg(onlyA("mis", .1, .55), 0, 1));
      E("rect", { x:G.X0, y, width:Math.max(0, w), height:h, rx:h / 2, fill:"rgba(220,38,38,.12)", stroke:"#dc2626", "stroke-width":2, "stroke-dasharray":"6 4" }, g);
      E("line", { x1:G.X0 + w, x2:G.X0 + w, y1:y - fs * .2, y2:G.yJ + bh + 2, stroke:"#dc2626", "stroke-width":2, "stroke-dasharray":"4 3" }, g);
      const num = A.l === B.l ? cf(A.c + B.c) + A.l : `${cf(A.c)}${A.l} + ${cf(B.c)}${B.l}`;
      const lw = mfrac(g, num, A.d + B.d, G.X0 + w + fs * .55, y + h / 2, fs * .95, "#dc2626", "start");
      mtext(g, "?", G.X0 + w + fs * .85 + lw, y + h / 2, fs * 1.1, "#dc2626", "start");
    }

    /* ---- counting ---- */
    if(cntVis > 0 && cn > 0){
      const g = E("g", { opacity:cntVis.toFixed(3) }, root);
      const fsn = fs * .92, ly = G.yJ - G.arcH * .64;
      if(!r.two){
        const dir = r.sgn, N1 = r.N1, N2 = r.N2, colH = add ? colB : "#db2777";
        const show = j => uA >= fs * 1.15 || j === 0 || j === N2 || (N2 > 6 && (N1 + dir * j) % 5 === 0);
        const a0 = seg(cn, 0, .1);
        if(a0 > 0) mtext(g, minus(N1), G.X0 + N1 * uA, ly, fsn, ink, "middle", a0.toFixed(3));
        for(let j = 1; j <= N2; j++){
          const t0 = .1 + .76 * (j - 1) / N2, t1 = .1 + .76 * j / N2, f = seg(cn, t0, t1);
          if(f <= 0) break;
          const x0 = G.X0 + (N1 + dir * (j - 1)) * uA, x1 = G.X0 + (N1 + dir * j) * uA, y0 = G.yJ - 3;
          const hA = Math.min(G.arcH * .4, Math.abs(x1 - x0) * .55 + fs * .35), cx = (x0 + x1) / 2, cyy = y0 - 2 * hA;
          let dd = `M${x0},${y0}`;
          const nn = 14; for(let s = 1; s <= nn; s++){ const t = f * s / nn, it = 1 - t; dd += ` L${(it * it * x0 + 2 * it * t * cx + t * t * x1).toFixed(1)},${(it * it * y0 + 2 * it * t * cyy + t * t * y0).toFixed(1)}`; }
          E("path", { d:dd, fill:"none", stroke:colH, "stroke-width":2.4, "stroke-linecap":"round" }, g);
          const la = seg(cn, t1 - .01, Math.min(1, t1 + .06));
          if(la > 0 && show(j)) mtext(g, j === N2 ? HIDE("cnt", minus(N1 + dir * j)) : minus(N1 + dir * j), x1, ly, fsn, j === N2 ? ink : colH, "middle", la.toFixed(3));
        }
      } else {
        /* two kinds: number each kind's pieces on its own, then name each kind */
        const lab = (x0, n, u, col, t0, t1) => {
          for(let j = 1; j <= n; j++){
            const a = seg(cn, t0 + (t1 - t0) * (j - 1) / n, t0 + (t1 - t0) * j / n); if(a <= 0) break;
            if(u >= fs * .9 || j === n){ const t = mtext(g, String(j), x0 + (j - .5) * u, G.yJ + bh / 2, fs * .86, add || col === colA ? "#fff" : colB, "middle", a.toFixed(3));
              if(!(add || col === colA)){ t.setAttribute("stroke", "#fff"); t.setAttribute("stroke-width", 3.5); t.setAttribute("paint-order", "stroke"); } }
          }
        };
        const term = (x0, x1, n, l, col, above, a) => {
          if(a <= 0) return;
          const tg = E("g", { opacity:a.toFixed(3) }, g), y = above ? G.yJ - fs * .4 : yL + fs * .5, s = above ? -1 : 1;
          E("path", { d:`M${x0 + 2},${y - s * fs * .3} V${y} H${x1 - 2} V${y - s * fs * .3}`, fill:"none", stroke:col, "stroke-width":2, "stroke-linejoin":"round" }, tg);
          mfrac(tg, HIDE("term", cf(n) + l), D, (x0 + x1) / 2, y + s * fs * 1.3, fs * .88, col);
        };
        const bx0 = add ? G.X0 + aLen : G.X0 + aLen - bLen;
        lab(G.X0, r.N1, uA, colA, .04, .4);
        if(add) lab(bx0, r.N2, uB, colB, .44, .8);          /* taking away: the bracket names those pieces, so A's numbers stay readable */
        term(G.X0, G.X0 + aLen, r.N1, A.l, colA, true, ease(seg(cn, .82, 1)));
        term(bx0, bx0 + bLen, r.N2, B.l, colB, add, ease(seg(cn, .86, 1)));
      }
    }

    /* ---- simplify: group the pieces ---- */
    if(r.sim && !r.two && sm > 0){
      const n = Math.abs(r.S), sgS = Math.sign(r.S), groups = n / r.g;
      for(let j = 0; j < groups; j++){
        const a = seg(sm, .05 + .4 * j / groups, .14 + .4 * j / groups) * (1 - seg(sm, .86, 1)); if(a <= 0) continue;
        const xa = G.X0 + sgS * j * r.g * uA, xb = G.X0 + sgS * (j + 1) * r.g * uA;
        E("rect", { x:Math.min(xa, xb) + 1.5, y:G.yJ - 4, width:Math.abs(xb - xa) - 3, height:bh + 8, rx:G.rx + 3, fill:"none", stroke:ink, "stroke-width":2.2, "stroke-dasharray":"6 4", opacity:a.toFixed(3) }, root);
      }
    }

    /* ---- the answer ---- */
    if(an > 0){
      const a1 = ease(seg(an, 0, .3)), x0 = Math.min(G.X0, ansX), x1 = Math.max(G.X0, ansX);
      E("rect", { x:x0 - 2, y:G.yJ - 3, width:x1 - x0 + 4, height:bh + 6, rx:G.rx + 2, fill:"none", stroke:"#15803d", "stroke-width":3, opacity:a1.toFixed(3) }, root);
      E("line", { x1:ansX, x2:ansX, y1:yL - fs * .5, y2:yL + fs * .5, stroke:"#15803d", "stroke-width":3.2, "stroke-linecap":"round", opacity:a1.toFixed(3) }, root);
      const pa = ease(seg(an, .1, .32));
      if(pa > 0){
        const hid = HIDE("ans", "") === "?";
        const num = hid ? "?" : r.two ? `${cf(r.rn1)}${A.l} ${r.rn2 < 0 ? "−" : "+"} ${cf(Math.abs(r.rn2))}${B.l}` : (r.rn < 0 ? "−" : "") + cf(Math.abs(r.rn)) + A.l;
        const den = hid ? 1 : r.rd, sz = fs * 1.08;
        const w = (den === 1 ? tw(num) * sz * 1.05 : Math.max(tw(num), tw(String(den))) * sz) + fs * 1.3, h = den === 1 ? fs * 1.9 : fs * 2.55;
        const cx = clamp(ansX, w / 2 + 4, G.W - w / 2 - 4), cy = G.yJ - h / 2 - fs * .3;
        const g = E("g", { opacity:pa.toFixed(3) }, root);
        E("path", { d:`M${ansX - fs * .4},${cy + h / 2 - 1} L${ansX},${cy + h / 2 + fs * .42} L${ansX + fs * .4},${cy + h / 2 - 1} Z`, fill:"#15803d" }, g);
        E("rect", { x:cx - w / 2, y:cy - h / 2, width:w, height:h, rx:Math.min(14, h / 2), fill:"#15803d" }, g);
        if(den === 1) mtext(g, num, cx, cy, sz * 1.05, "#fff");
        else if(!r.two && r.rn < 0){ mtext(g, "−", cx - fs * .55, cy, sz * 1.05, "#fff"); mfrac(g, num.slice(1), den, cx + fs * .3, cy, sz, "#fff"); }
        else mfrac(g, num, den, cx, cy, sz, "#fff");
      }
    }

    /* ---- the handles, on top of everything: drag one and the pronumeral changes ---- */
    G.hd.forEach(h => {
      const hg = E("g", { opacity:h.o.toFixed(3), class:"grab" }, root), hx = h.x, hy = h.y, hr = h.r;
      if(!S.dragged) E("circle", { cx:hx, cy:hy, r:hr, fill:"none", stroke:h.col, "stroke-width":3, class:"hPulse" }, hg);
      E("circle", { cx:hx, cy:hy, r:hr, fill:"#fff", stroke:ink, "stroke-width":2.2 }, hg);
      const c = hr * .42;
      E("path", { d:`M${hx - c * .25},${hy - c} L${hx - c * 1.15},${hy} L${hx - c * .25},${hy + c} M${hx + c * .25},${hy - c} L${hx + c * 1.15},${hy} L${hx + c * .25},${hy + c}`,
        fill:"none", stroke:ink, "stroke-width":2, "stroke-linecap":"round", "stroke-linejoin":"round" }, hg);
    });

    /* ---- a number for the pronumeral: the ruler ---- */
    const pw = S.probe.w;
    if(pw > .01){
      const g = E("g", { opacity:pw.toFixed(3) }, root);
      const Vm = vmax(), up = G.slot / Vm, y = G.yR;
      const v0 = Math.ceil(G.lo * Vm - 1e-6), v1 = Math.floor(G.hi * Vm + 1e-6);
      const stepL = [1, 2, 5, 10, 20, 50].find(s => s * up >= fs * 2.1) || 50, stepM = [1, 2, 5, 10].find(s => s * up >= 6) || 10;
      E("line", { x1:G.X0 + v0 * up, x2:G.X0 + v1 * up, y1:y, y2:y, stroke:soft, "stroke-width":1.6 }, g);
      const pills = [];
      const vv = S.probe.val, L = letters();
      L.forEach((l, i) => { if(vv[l] != null) pills.push({ x:G.X0 + V[l] * G.slot, t:`${l} = ${vv[l]}`, col:i ? colB : colA, conn:!r.two }); });
      if(jn >= 1 && L.every(l => vv[l] != null)){
        const val = qVal(vv), ok = an > 0;
        const vh = HIDE("val", "") === "?";
        pills.push({ x:ansX, t:vh ? "?" : val[1] === 1 ? minus(val[0]) : null, r:val, col:ok ? "#15803d" : ink, conn:true });
      }
      /* a value that isn't whole is shown as a mixed number, as in the table */
      const mix = rr => { const a = Math.abs(rr[0]), w = Math.floor(a / rr[1]); return { neg:rr[0] < 0, w, f:a - w * rr[1], d:rr[1] }; };
      const pw0 = p => { if(p.t) return tw(p.t) * fs * .9 + fs * 1.1; const m = mix(p.r);
        return (m.neg ? fs * .5 : 0) + (m.w ? tw(String(m.w)) * fs * .9 + fs * .15 : 0) + Math.max(tw(String(m.f)), tw(String(m.d))) * fs * .72 + fs * 1.3; };
      pills.forEach((p, i) => { p.w = pw0(p); p.y = y; for(let j = 0; j < i; j++){ const o = pills[j]; if(Math.abs(o.x - p.x) < (o.w + p.w) / 2 + 4 && Math.abs(o.y - p.y) < fs) p.y = o.y + fs * 1.75; } });
      const rh = HIDE("ruler", "") === "?";          /* the quiz hides the scale until the value is checked */
      for(let v = v0; v <= v1; v++){
        if(v % stepM !== 0 || (rh && v !== 0)) continue;
        const x = G.X0 + v * up, big = v % stepL === 0;
        E("line", { x1:x, x2:x, y1:y - (big ? fs * .32 : fs * .18), y2:y + (big ? fs * .32 : fs * .18), stroke:soft, "stroke-width":big ? 1.6 : 1.1 }, g);
        if(big && !pills.some(p => Math.abs(p.x - x) < p.w / 2 + fs * .6 && p.y === y)) mtext(g, minus(v), x, y + fs * 1.0, fs * .82, "#64748b");
      }
      pills.forEach(p => {
        if(p.conn) E("line", { x1:p.x, x2:p.x, y1:yL + fs * .5, y2:p.y - fs * .7, stroke:p.col, "stroke-width":1.6, "stroke-dasharray":"4 3" }, g);
        const h = p.t ? fs * 1.45 : fs * 2.1;
        pill(g, clamp(p.x, p.w / 2 + 2, G.W - p.w / 2 - 2), p.y, p.w, h, p.col);
        const cx = clamp(p.x, p.w / 2 + 2, G.W - p.w / 2 - 2);
        if(p.t) mtext(g, p.t, cx, p.y + fs * .02, fs * .9, "#fff");
        else {
          const m = mix(p.r); let x = cx - p.w / 2 + fs * .62;
          if(m.neg){ mtext(g, "−", x, p.y, fs * .85, "#fff", "start"); x += fs * .5; }
          if(m.w){ mtext(g, String(m.w), x, p.y, fs * .9, "#fff", "start"); x += tw(String(m.w)) * fs * .9 + fs * .12; }
          mfrac(g, String(m.f), m.d, x, p.y, fs * .72, "#fff", "start");
        }
      });
    }
  }


  /* ---------------- vary: the pronumeral sweeps long and short on its own ---------------- */
  function startVary(){
    if(S.step === 0 || !S.q) return;
    if(S.vary){ endVary(true); return; }
    const L = letters();
    S.vary = { t:0, dur:L.length > 1 ? 5000 : 3000, base:{}, pv:{} };
    L.forEach(l => { S.vary.base[l] = S.v[l]; S.vary.pv[l] = S.probe.val[l]; });
    wake();
  }
  function endVary(restore){
    if(!S.vary) return;
    if(restore) letters().forEach(l => { S.v[l] = S.vary.base[l]; if(S.probe.on && S.vary.pv[l] != null) S.probe.val[l] = S.vary.pv[l]; });
    S.vary = null; if(S.probe.on){ S.sel = matchRow(); syncInputs(); } wake();
  }
  /* one sweep: up to the longest, down to the shortest, back to where it was (two letters take turns) */
  function varyTick(dt){
    const V0 = S.vary; V0.t += dt;
    const p = V0.t / V0.dur, L = letters(), Vm = vmax();
    if(p >= 1){ endVary(true); return; }
    L.forEach((l, i) => {
      const lp = L.length > 1 ? seg(p, i * .5, i * .5 + .5) : p, w = Math.sin(2 * Math.PI * lp);
      if(S.probe.on && V0.pv[l] != null){
        const b = V0.pv[l], n = clamp(Math.round(b + (w > 0 ? Vm - b : b - 1) * w), 1, Vm);
        if(n !== S.probe.val[l]){ S.probe.val[l] = n; S.sel = matchRow(); syncInputs(); }
      } else { const b = V0.base[l]; S.v[l] = b + (w > 0 ? 1 - b : b - VMIN) * w; }
    });
  }
  $("varyBtn").addEventListener("click", startVary);

  /* ---------------- dragging a pronumeral ---------------- */
  const svgEl = $("board");
  const ptX = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientX - b.left) / b.width * G.W; };
  const ptY = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientY - b.top) / b.height * G.H; };
  function hitGrab(x, y){
    if(!G || S.step === 0) return null;
    for(const h of G.hd) if(Math.hypot(x - h.x, y - h.y) <= h.r * 1.8) return { l:h.l, handle:true };
    for(const b of G.grab) if(x >= b.x0 - 2 && x <= b.x1 + 6 && y >= b.y0 - 4 && y <= b.y1 + 4) return { l:b.l, handle:false };
    return null;
  }
  svgEl.addEventListener("pointerdown", ev => {
    const x = ptX(ev), y = ptY(ev), h = hitGrab(x, y);
    if(!h || S.noDrag) return;
    ev.preventDefault();
    try { svgEl.setPointerCapture(ev.pointerId); } catch(e){}
    endVary(false);
    const v0 = S.sh[h.l];
    S.drag = { l:h.l, v0, px0:h.handle ? v0 * G.slot : Math.max(G.fs, x - G.X0) };
    if(!S.dragged){ S.dragged = true; save(); }
    wake();
  });
  svgEl.addEventListener("pointermove", ev => {
    if(!G) return;
    const x = ptX(ev);
    if(S.drag){
      const l = S.drag.l, v = clamp(S.drag.v0 * (x - G.X0) / S.drag.px0, VMIN, 1);
      if(S.probe.on){
        const n = clamp(Math.round(v * vmax()), 1, vmax());
        if(n !== S.probe.val[l]){ S.probe.val[l] = n; S.v[l] = n / vmax(); S.sel = matchRow(); syncInputs(); }
      } else S.v[l] = v;
      wake(); return;
    }
    svgEl.style.cursor = !S.noDrag && hitGrab(x, ptY(ev)) ? "ew-resize" : "";
  });
  const endDrag = () => { if(S.drag){ S.drag = null; wake(); } };
  svgEl.addEventListener("pointerup", endDrag);
  svgEl.addEventListener("pointercancel", endDrag);

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, stretch
   ===================================================================== */
function freshLengths(L){
  if(L.length === 1) return { [L[0]]:.6 + Math.random() * .32 };
  let a, b; do { a = .5 + Math.random() * .45; b = .36 + Math.random() * .5; } while(Math.abs(a - b) < .2);
  return { [L[0]]:a, [L[1]]:b };
}
function limitStep(){
  if(!MQ) return 1;
  if(MQ.settled) return lastStep();
  /* before checking, only the first two steps (what they mean, join on the line): past that is just counting the answer */
  const OPEN = 2;
  let lim = lastStep();
  if(MQ.stop === "beforeAns") lim = Math.max(1, IDX.ans - 1);
  else if(MQ.stop && IDX[MQ.stop] != null) lim = IDX[MQ.stop];
  return Math.min(OPEN, lim);
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ && MQ !== it && !MQ.probe) MQ.v = Object.assign({}, S.v);       /* each question keeps its own lengths */
  MQ = it; S.tw = null; S.vary = null; S.drag = null;
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  const L = letters();
  if(!it.v) it.v = freshLengths(L);
  S.v = Object.assign({}, it.v); S.sh = Object.assign({}, it.v);
  S.probe.on = !!it.probe; S.probe.val = it.probe ? Object.assign({}, it.probe) : {}; S.probe.w = it.probe ? 1 : 0;
  if(it.probe) L.forEach(l => { S.v[l] = S.sh[l] = it.probe[l] / vmax(); });
  S.noDrag = !!it.noDrag;
  buildSteps(); buildWork(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
}
function renderHint(){
  fitHint();
  const k = S.step, st = ST[k], h = $("bHint");
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest of the model" : "Next step of the model";
  const L = letters();
  $("varyL").textContent = L.length > 1 ? "" : L[0];
  $("varyBtn").disabled = !!S.noDrag || k < 1;
  $("varyBtn").classList.toggle("on", !!S.vary);
  $("varyBtn").title = S.noDrag ? "This question gives the pronumeral a value" : `Watch ${L.join(" and ")} change (V)`;
}
function drawModel(){
  if(!MQ) return;
  /* before checking the working is only the question again: hide it until the answer is in */
  const hideW = !MQ.settled;
  if($("workCol").hidden !== hideW) $("workCol").hidden = hideW;
  renderBoard(); renderWork(); renderHint(); panelHead();
  MQ.mStep = S.step;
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
  if(S.vary){ varyTick(dt); busy = true; }
  if(S.q){
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 140), Vm = vmax();
    letters().forEach(l => {
      const t = S.probe.on && S.probe.val[l] != null ? S.probe.val[l] / Vm : S.v[l];
      if(S.drag && S.drag.l === l && !S.probe.on){ S.sh[l] = t; return; }
      if(Math.abs(S.sh[l] - t) > 1e-4){ S.sh[l] += (t - S.sh[l]) * k; busy = true; } else S.sh[l] = t;
    });
    const pt = S.probe.on ? 1 : 0;
    if(S.probe.w !== pt){ S.probe.w += (pt - S.probe.w) * k; if(Math.abs(pt - S.probe.w) < .004) S.probe.w = pt; else busy = true; }
  }
  if(S.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1600 };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !S.noDrag && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const T = (c, l, d) => ({ c, l, d });
const mkQ = (A, op, B) => ({ op, A, B, kind:"quiz" });
const LET1 = () => Math.random() < .5 ? "x" : pick(["a", "m", "n", "p", "t", "k", "w"]);
const LET2 = () => Math.random() < .5 ? ["x", "y"] : pick([["a", "b"], ["m", "n"], ["p", "q"]]);
const COPR = d => { const a = []; for(let c = 1; c < d; c++) if(gcd(c, d) === 1) a.push(c); return a; };
const small = d => Math.random() < .55 ? 1 : (pick(COPR(d).filter(c => c <= 3)) || 1);
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
const sig = q => `${q.A.c}${q.A.l}/${q.A.d}${q.op}${q.B.c}${q.B.l}/${q.B.d}`;
let USED = new Set();
/* the usual limits: pieces no smaller than twenty-fourths, nothing past 2 wholes */
function fits(q){
  const r = derive(q);
  if(r.D > 24 || r.N1 + r.N2 > 30 || q.A.c > 2 * q.A.d || q.B.c > 2 * q.B.d) return false;
  if(!r.two && (r.S === 0 || Math.abs(r.S) > 2 * r.D)) return false;
  return true;
}
function find(gen, ok){
  for(let i = 0; i < 600; i++){
    const q = gen(); if(!q || !fits(q) || USED.has(sig(q))) continue;
    const r = derive(q); if(ok && !ok(q, r)) continue;
    /* never a question where a known wrong method lands on the right answer (3x/4 − 2x/3: 3 − 2 = 1 over 12) */
    const a = ansOf(q); if(slips(q).some(w => w.test(a.num, a.den))) continue;
    USED.add(sig(q)); return q;
  }
  throw new Error("no question found");
}
const PAIRS_REL = [[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [5, 10], [2, 10], [3, 12], [4, 12], [6, 12]];
const PAIRS_COP = [[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [2, 9], [3, 8], [5, 4]];
const PAIRS_SHARED = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [10, 4], [12, 8], [9, 6], [6, 4], [8, 6]];
const ord2 = p => Math.random() < .5 ? p : [p[1], p[0]];
/* the pickers: each makes one kind of question; find() keeps trying until it fits the level */
const gSame = op => () => { const d = pick([5, 7, 8, 9, 11, 10, 12]), l = LET1(), P = COPR(d); let a = pick(P), b = pick(P); if(op === "-" && a < b) [a, b] = [b, a]; return mkQ(T(a, l, d), op, T(b, l, d)); };
const bigC = d => { const a = COPR(d).filter(c => c > 1 && c <= 5); return a.length ? pick(a) : 1; };
/* coef: false = both tops 1; "first"/true = small tops; "one" = one top bigger than 1; "both" = both tops bigger than 1 */
const gPair = (pairs, op, coef, l0) => () => {
  const p = ord2(pick(pairs)), l = l0 || LET1();
  let c1 = 1, c2 = 1;
  if(coef === "both"){ c1 = bigC(p[0]); c2 = bigC(p[1]); }
  else if(coef === "one"){ if(Math.random() < .5) c1 = bigC(p[0]); else c2 = bigC(p[1]); }
  else if(coef){ c1 = small(p[0]); c2 = small(p[1]); }
  return mkQ(T(c1, l, p[0]), op, T(c2, l, p[1]));
};
const gWhole = (op, w) => () => { const l = LET1(), d = pick([2, 3, 4, 5, 6]), c = small(d); return mkQ(T(w || 1, l, 1), op, T(c, l, d)); };
const gTwo = (op, sameDen, coef) => () => {
  const L = LET2();
  if(sameDen){ const d = pick([3, 4, 5, 7]); return mkQ(T(coef ? pick(COPR(d)) : 1, L[0], d), op, T(coef ? pick(COPR(d)) : 1, L[1], d)); }
  const p = ord2(pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 4], [3, 6], [4, 5]]));
  return mkQ(T(coef ? pick(COPR(p[0]).slice(-2)) : 1, L[0], p[0]), op, T(coef ? pick(COPR(p[1]).slice(-2)) : 1, L[1], p[1]));
};
const pos = (q, r) => r.two || r.S > 0;
const noSim = (q, r) => !r.sim;

/* ---- the colours of the model, in the question too ---- */
function qHTML(mq){ const add = mq.op === "+"; return `${hTerm(mq.A, "cA")}<span class="op">${add ? "+" : "−"}</span>${hTerm(mq.B, add ? "cB" : "cT")}`; }
function ansOf(mq){ const r = derive(mq); return r.two ? { num:{ [mq.A.l]:r.rn1, [mq.B.l]:r.rn2 }, den:r.rd } : { num:{ [mq.A.l]:r.rn }, den:r.rd }; }
function hAnsOf(mq, cls){ const r = derive(mq); return r.two ? hTwo(r.rn1, r.rn2, r.rd, mq.A.l, mq.B.l, cls) : hLin(r.rn, r.rd, mq.A.l, cls); }
const pw = T0 => T0.d === 1 ? `a whole ${LV(T0.l)}` : `${ordPl(T0.d)} of ${LV(T0.l)}`;
/* the worked answer: the question, renamed, counted, simplified */
function solHTML(mq){
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", cB = add ? "cB" : "cT", op = `<span class="op">${add ? "+" : "−"}</span>`;
  let h = qHTML(mq);
  if(r.ren) h += ` = ${hTerm(T(r.N1, A.l, r.D), "cA")}${op}${hTerm(T(r.N2, B.l, r.D), cB)}`;
  if(r.sim){
    h += ` = ${r.two ? hTwo(r.N1, r.sgn * r.N2, r.D, A.l, B.l, "") : hLin(r.S, r.D, A.l, "")}`;
    h += ` = ${hAnsOf(mq, "cG")}`;
  } else h += ` = ${hAnsOf(mq, "cG")}`;
  return `<span class="sol">${h}</span>`;
}
/* what the model's step text says while the answer is hidden */
function stdMask(mq){
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", L = LV(A.l);
  const tips = { ans:LOCK };
  tips.cnt = r.two ? `Count each kind of piece: pieces of ${hf(LV(A.l), r.D)} and pieces of ${hf(LV(B.l), r.D)}. Are they the same size? Can they be counted together?`
    : `Every piece is ${hf(L, r.D)}. Count ${add ? "on" : "back"} ${r.N2} ${r.N2 === 1 ? "piece" : "pieces"} from ${r.N1}.`;
  if(r.sim) tips.sim = r.two ? `Every term on the top and the bottom shares a factor of ${r.g}. Divide them all by ${r.g}.`
    : `Group the pieces: every ${r.g} pieces of ${hf(L, r.D)} make one bigger piece. Divide the top and the bottom by ${r.g}.`;
  return { cnt:true, ans:true, lines:["cnt", "sim"], tips };
}
/* the usual mistakes, each with its own message (tested only after the right answer) */
function sameVal(t, den, num, d){
  const keys = new Set([...Object.keys(t), ...Object.keys(num)]);
  for(const k of keys){ const a = t[k] || 0, b = num[k] || 0; if(a * d !== b * den) return false; }
  return true;
}
function slips(mq){
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", sg = add ? 1 : -1, out = [];
  const at = (num, d, msg) => { if(d) out.push({ test:(t, den) => sameVal(t, den, num, d), msg }); };
  if(!r.two){
    const l = A.l, whole = A.d === 1 || B.d === 1;
    if(add) at({ [l]:A.c + B.c }, A.d + B.d, A.d === B.d
      ? `The bottoms were added too. ${cap(ordPl(A.d))} of ${LV(l)} joined to ${ordPl(A.d)} of ${LV(l)} are still ${ordPl(A.d)}: add the tops only.`
      : `The bottoms were added as well as the tops. ${cap(pw(A))} and ${pw(B)} are different sizes, so rename both in ${ordPl(r.D)} first.`);
    if(whole){
      const W = A.d === 1 ? A : B, F = A.d === 1 ? B : A;
      at({ [l]:A.c + sg * B.c }, F.d, `The whole ${LV(l)} was counted as one ${ord(F.d)}. A whole ${LV(l)} is ${F.d} ${ordPl(F.d)}, so ${hTerm(W)} = ${hTerm(T(W.c * F.d, l, F.d))}.`);
    } else if(r.ren) at({ [l]:A.c + sg * B.c }, r.D, `The bottoms were changed to ${r.D} but the tops were not. Multiply the top by the same number as the bottom: ${hTerm(A)} = ${hTerm(T(r.N1, l, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, l, r.D))}.`);
    if(!add) at({ [l]:-r.rn }, r.rd, `That is the right size but the wrong sign. Which is bigger, ${hTerm(A)} or ${hTerm(B)}?`);
  } else {
    const lx = A.l, ly = B.l;
    const merged = Math.abs(r.N1 + sg * r.N2);
    out.push({ test:t => Object.keys(t).some(k => k.length > 1) || Object.keys(t).length === 0,
      msg:merged ? `${LV(lx)} and ${LV(ly)} pieces are different sizes, so they can't be joined into one term like ${cf(merged)}${LV(lx)}${LV(ly)}. The top keeps both terms.`
                 : `${LV(lx)} and ${LV(ly)} pieces are different sizes, so they don't cancel out: ${hTerm(A)} − ${hTerm(B)} isn't 0. The top keeps both terms.` });
    out.push({ test:t => Object.keys(t).length === 1 && Object.keys(t)[0].length === 1, msg:`Only one pronumeral is left on the top. A ${ord(r.D)} of ${LV(lx)} and a ${ord(r.D)} of ${LV(ly)} are different sizes, so the top keeps a term for each.` });
    if(add) at({ [lx]:A.c, [ly]:B.c }, A.d + B.d, `The bottoms were added. Rename both in ${ordPl(r.D)} first, then keep both terms on the top.`);
    if(r.ren) at({ [lx]:A.c, [ly]:sg * B.c }, r.D, `The bottoms were changed to ${r.D} but the tops were not: ${hTerm(A)} = ${hTerm(T(r.N1, lx, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, ly, r.D))}.`);
  }
  return out;
}

/* ---- one question = one item: a card, fields and the model's settings ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frac" && !f.fixDen ? 2 : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[] }, o, { steps:[s] });
}
const F = (num, den) => ({ num, den });
const fFrac = (mq, o) => Object.assign({ t:"frac", ans:ansOf(mq), wrongs:slips(mq) }, o || {});
const why = h => () => h;
const nw = h => `<span class="nw">${h}</span>`;

/* write as a single fraction */
function qSingle(mq, cat, o){
  o = o || {};
  return item({ mq, cat, mask:stdMask(mq), stop:"beforeAns",
    q:o.q || `Write as a single fraction in simplest form.`,
    lines:[ o.line || `${qHTML(mq)}<span class="eqS">=</span>@F0@${o.unit ? `<span class="unitW">${o.unit}</span>` : ""}` ],
    fields:[ fFrac(mq) ], why:why(solHTML(mq)) });
}
/* rename one (or both) into the common denominator: the box sits over the printed bottom */
function qRename(mq, both){
  const r = derive(mq), A = mq.A, B = mq.B, add = mq.op === "+", cB = add ? "cB" : "cT", op = `<span class="op">${add ? "+" : "−"}</span>`;
  const m = stdMask(mq);
  m.lines = ["ren", "cnt", "sim"]; m.ren = true;
  const box = cls => hf(`<span class="qm">?</span>`, r.D, cls);
  m.maskRen = `<span class="eq">=</span>${both || r.k1 > 1 ? box("cA") : hTerm(A, "cA")}${op}${both || r.k2 > 1 ? box(cB) : hTerm(B, cB)}`;
  const which = both ? `${hTerm(A, "cA")} and ${hTerm(B, cB)}` : hTerm(A, "cA");
  m.tips.ren = `Cut the pieces so that every piece is ${hf(LV(A.l), r.D)}. How many of those pieces make ${which}?`;
  const fA = { t:"frac", fixDen:r.D, ans:F({ [A.l]:r.N1 }, r.D), wrongs:[{ test:t => sameVal(t, r.D, { [A.l]:A.c }, r.D) && r.k1 > 1, msg:`${hf(LV(A.l), r.D)} is a smaller piece than ${hf(LV(A.l), A.d)}: you need more of them. Multiply the top by ${r.k1}, the same as the bottom.` }] };
  const fB = { t:"frac", fixDen:r.D, ans:F({ [B.l]:r.N2 }, r.D), wrongs:[{ test:t => sameVal(t, r.D, { [B.l]:B.c }, r.D) && r.k2 > 1, msg:`${hf(LV(B.l), r.D)} is a smaller piece than ${hf(LV(B.l), B.d)}: you need more of them. Multiply the top by ${r.k2}, the same as the bottom.` }] };
  const mul = (T0, k) => `${hTerm(T0)} = ${hf(`${T0.c === 1 ? "" : T0.c + " × "}${LV(T0.l)} × ${k}`, `${T0.d} × ${k}`)} = ${hTerm(T(T0.c * k, T0.l, r.D))}`;
  return item({ mq, cat:"af-rename", mask:m, stop:"ren",
    q:`To work out ${qHTML(mq)}, rename ${both ? "both fractions" : hTerm(A, "cA")} in ${ordPl(r.D)}${both ? "" : ` (${hTerm(B, cB)} is in ${ordPl(r.D)} already)`}.`,
    lines:both ? [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`, `${hTerm(B, cB)}<span class="eqS">=</span>@F1@`] : [`${hTerm(A, "cA")}<span class="eqS">=</span>@F0@`],
    fields:both ? [fA, fB] : [fA],
    why:why(`Multiply the top and the bottom by the same number: <span class="sol">${mul(A, r.k1)}</span>${both ? ` and <span class="sol">${mul(B, r.k2)}</span>` : ""}.`) });
}
/* the lowest common denominator */
function qLCD(mq){
  const r = derive(mq), A = mq.A, B = mq.B, big = Math.max(A.d, B.d), sm = Math.min(A.d, B.d);
  const m = stdMask(mq);
  m.lines = ["ren", "cnt", "sim"]; m.ren = true;
  m.maskRen = `<span class="eq">=</span>${hf(`<span class="qm">?</span>`, `<span class="qm">?</span>`, "cA")}<span class="op">+</span>${hf(`<span class="qm">?</span>`, `<span class="qm">?</span>`, "cB")}`;
  m.titles = { ren:"Rename in the same pieces" };
  m.tips.ren = `Cut both into pieces of the same size, as big as they can be. How many of those pieces make one whole ${LV(A.l)}?`;
  const mult = []; for(let k = 1; k * big <= r.D; k++) mult.push(k * big);
  return item({ mq, cat:"af-rename", mask:m, stop:"ren",
    q:`What is the lowest common denominator of ${hTerm(A, "cA")} and ${hTerm(B, "cB")}?`,
    lines:[`<span class="whenL">Lowest common denominator</span><span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:[r.D, 1], wrongs:[{ v:A.d * B.d, msg:`${A.d * B.d} works, but it isn't the lowest: ${r.D} is a multiple of both ${sm} and ${big}.` }] }],
    why:why(`Multiples of ${big}: ${mult.join(", ")}. The first one that ${sm} also divides into is ${r.D}.`) });
}
/* a value for the pronumeral: the model draws it on a ruler, the total stays "?" */
function valOf(mq, v){ const A = mq.A, B = mq.B, t1 = rat(A.c * v, A.d), t2 = rat(B.c * v, B.d); return mq.op === "+" ? rAdd(t1, t2) : rAdd(t1, [-t2[0], t2[1]]); }
function substHTML(T0, v){ const top = T0.c === 1 ? String(v) : `${T0.c} × ${v}`; return T0.d === 1 ? top : hf(top, T0.d); }
function qValue(mq, v){
  const A = mq.A, B = mq.B, l = A.l, val = valOf(mq, v), r = derive(mq), sg = mq.op === "+" ? "+" : "−";
  const viaAns = `${hAnsOf(mq, "")} = ${r.rd === 1 ? `${r.rn === 1 ? "" : r.rn + " × "}${v}` : hf(`${r.rn === 1 ? "" : r.rn + " × "}${v}`, r.rd)} = ${hRat(val)}`;
  return item({ mq, cat:"af-value", mask:{ val:true, tips:{} }, stop:null, probe:{ [l]:v }, noDrag:true,
    q:`Find the value of this expression when ${LV(l)} = ${v}.`,
    lines:[`${qHTML(mq)}<span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:val, wrongs:[] }],
    why:why(`<span class="sol">${qHTML(mq)} = ${substHTML(A, v)} ${sg} ${substHTML(B, v)} = ${hRat(rat(A.c * v, A.d))} ${sg} ${hRat(rat(B.c * v, B.d))} = ${hRat(val)}</span>. Or use the single fraction: <span class="sol">${viaAns}</span>.`) });
}
/* solve: the single fraction equals a number */
function qSolve(mq, mult){
  const r = derive(mq), l = mq.A.l, x = r.rd * mult, tot = r.rn * mult;
  return item({ mq, cat:"af-value", mask:null, stop:null, tot,
    q:`Find the value of ${LV(l)}.`,
    given:`${qHTML(mq)}<span class="eqS">=</span>${tot}`,
    lines:[`${LV(l)}<span class="eqS">=</span>@F0@`],
    fields:[{ t:"num", ans:[x, 1], wrongs:[
      { v:tot * r.rd, msg:`That is ${r.rn}${LV(l)}, not ${LV(l)}: divide by ${r.rn} as well.` },
      { v:tot * r.rn / r.rd, msg:`The fraction was turned upside down: multiply by ${r.rd} and divide by ${r.rn}.` }].filter(w => Math.abs(w.v - x) > 1e-9) },
    ],
    why:why(`<span class="sol">${qHTML(mq)} = ${hAnsOf(mq, "")}</span>, so <span class="sol">${hAnsOf(mq, "")} = ${tot}</span>. Then <span class="sol">${cf(r.rn)}${LV(l)} = ${tot} × ${r.rd} = ${tot * r.rd}</span>${r.rn === 1 ? "" : `, so <span class="sol">${LV(l)} = ${tot * r.rd} ÷ ${r.rn} = ${x}</span>`}.`) });
}
/* work backwards: known + ? = total, worked as total − known */
function qMissing(den){
  const l = LET1();
  for(let i = 0; i < 400; i++){
    const dA = pick([2, 3, 4, 5, 6]), dM = pick([2, 3, 4, 5, 6, 8].filter(d => d !== dA));
    const K = den ? T(1, l, dA) : T(small(dA), l, dA), M = den ? T(1, l, dM) : T(small(dM), l, dM);
    const sum = derive(mkQ(K, "+", M));
    if(sum.two || sum.rd === 1 || sum.rd > 24 || sum.rn > 2 * sum.rd) continue;
    const Tot = T(sum.rn, l, sum.rd), mq = mkQ(Tot, "-", K);
    if(!fits(mq) || USED.has(sig(mq))) continue;
    const r = derive(mq); if(r.S <= 0) continue;
    const a0 = ansOf(mq); if(slips(mq).some(w => w.test(a0.num, a0.den))) continue;
    USED.add(sig(mq));
    const known = hTerm(K, "cT"), total = hTerm(Tot, "cA"), plus = ansOf(mkQ(Tot, "+", K));
    const note = `<b>The model</b> works it out as ${qHTML(mq)}: take the piece you know away from the total.`;
    if(den) return item({ mq, cat:"af-back", mask:stdMask(mq), stop:"beforeAns", note,
      q:`What number goes in the box?`,
      lines:[`${known}<span class="op">+</span>@F0@<span class="eqS">=</span>${total}`],
      fields:[{ t:"den", top:LV(l), ans:[dM, 1], wrongs:[{ v:Tot.d - K.d, msg:`Denominators can't be added or subtracted like that. Take ${known} away from ${total} and simplify.` }] }],
      why:why(`<span class="sol">${solHTML(mq)}</span>, so the box is ${dM}. Check: <span class="sol">${hTerm(K)} + ${hTerm(M)} = ${total}</span>.`) });
    return item({ mq, cat:"af-back", mask:stdMask(mq), stop:"beforeAns", note,
      q:`Find the missing fraction. Write it in simplest form.`,
      lines:[`${known}<span class="op">+</span>@F0@<span class="eqS">=</span>${total}`],
      fields:[{ t:"frac", ans:ansOf(mq), wrongs:[{ test:(t, dd) => sameVal(t, dd, plus.num, plus.den), msg:`That adds ${known} on. The missing piece is what is left when ${known} is taken away from ${total}.` }].concat(slips(mq)) }],
      why:why(`<span class="sol">${solHTML(mq)}</span>. Check: <span class="sol">${hTerm(K)} + ${hTerm(M)} = ${total}</span>.`) });
  }
  throw new Error("no missing question");
}

/* ---- worded questions ---- */
function qContext(kind){
  const n = who();
  if(kind === "sum"){
    const mq = find(gPair(PAIRS_COP.concat(PAIRS_REL), "+", false, "x"), noSim);
    return qSingle(mq, "af-context", { q:`A walking track is ${LV("x")} km long. ${n} walks ${hTerm(mq.A, "cA")} km of it before lunch and another ${hTerm(mq.B, "cB")} km after lunch. How far does ${n} walk altogether? Write it as a single fraction.`,
      line:`<span class="whenL">Distance</span><span class="eqS">=</span>@F0@<span class="unitW">km</span>` });
  }
  if(kind === "diff"){
    const mq = find(gPair(PAIRS_COP, "-", false, "x"), (q, r) => r.S > 0 && noSim(q, r));
    return qSingle(mq, "af-context", { q:`Two ribbons are cut from a roll that is ${LV("x")} m long. The red ribbon is ${hTerm(mq.A, "cA")} m long and the blue ribbon is ${hTerm(mq.B, "cT")} m long. How much longer is the red ribbon?`,
      line:`<span class="whenL">Difference</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>` });
  }
  const mq = find(() => { const d1 = pick([3, 4, 5, 6, 8]), d2 = pick([3, 4, 6, 8, 12].filter(d => d !== d1)); return mkQ(T(pick(COPR(d1).filter(c => c > 1)) || 2, "x", d1), "-", T(1, "x", d2)); }, (q, r) => r.S > 0 && q.A.c > 1);
  return qSingle(mq, "af-context", { q:`A rainwater tank holds ${LV("x")} litres when it is full. It has ${hTerm(mq.A, "cA")} litres of water in it. Then ${hTerm(mq.B, "cT")} litres are used on the garden. How many litres are left? Write it as a single fraction.`,
    line:`<span class="whenL">Left</span><span class="eqS">=</span>@F0@<span class="unitW">L</span>` });
}

/* ---- multiple choice ---- */
function mcItem(mq, cat, o){
  const right = o.opts[0];
  return item({ mq, cat, mask:o.mask || null, stop:o.mask ? "beforeAns" : null, q:o.q, working:o.working, ask:o.ask,
    mc:shuffle(o.opts.map((h, i) => ({ h, ok:i === 0 }))), why:why(o.why || right) });
}
function qEquiv(){
  const mq = find(gSame("+"), (q, r) => !r.sim && r.S < r.D), A = mq.A, B = mq.B, l = A.l, d = A.d, s = A.c + B.c;
  return mcItem(mq, "af-same", { mask:stdMask(mq), q:`Which single fraction is equal to ${qHTML(mq)}?`,
    opts:[ hf(cf(s) + LV(l), d), hf(cf(s) + LV(l), 2 * d), hf(cf(s) + LV(l) + "²", d), hf(cf(A.c * B.c) + LV(l) + "²", d * d) ],
    why:`The pieces are all ${ordPl(d)} of ${LV(l)}, so count them: <span class="sol">${solHTML(mq)}</span>. The bottom stays ${d}.` });
}
function qMistake(kind){
  const n = who();
  if(kind === "tops"){
    const mq = find(gPair(PAIRS_COP, "+", false)), A = mq.A, B = mq.B, l = A.l, r = derive(mq);
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hf(cf(A.c + B.c) + LV(l), A.d + B.d)}`,
      opts:[ `The bottoms were added. ${cap(pw(A))} and ${pw(B)} are different sizes: rename both in ${ordPl(r.D)} first.`,
             `The tops should have been multiplied, not added, to give ${hf(LV(l) + "²", A.d + B.d)}.`,
             `The method is right, but ${hf(cf(A.c + B.c) + LV(l), A.d + B.d)} isn't in simplest form yet.`,
             `Nothing: with the same pronumeral on top, you add the tops and add the bottoms.` ],
      why:`The bottoms can't be added: the pieces are different sizes. <span class="sol">${solHTML(mq)}</span>.` });
  }
  if(kind === "ren"){
    const mq = find(gPair(PAIRS_COP, "+", false), (q, r) => !r.sim), A = mq.A, B = mq.B, l = A.l, r = derive(mq);
    const g2 = gcd(2, r.D), last = g2 > 1 ? ` = ${hf(cf(2 / g2) + LV(l), r.D / g2)}` : "";
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hf(LV(l), r.D)} + ${hf(LV(l), r.D)} = ${hf("2" + LV(l), r.D)}${last}`,
      opts:[ `The bottoms became ${r.D} but the tops didn't change: ${hTerm(A)} = ${hTerm(T(r.N1, l, r.D))} and ${hTerm(B)} = ${hTerm(T(r.N2, l, r.D))}.`,
             `${r.D} is the wrong denominator: ${ordPl(A.d)} and ${ordPl(B.d)} should be renamed in ${ordPl(A.d + B.d)}.`,
             last ? `The last line shouldn't have been simplified: ${hf("2" + LV(l), r.D)} should be left as it is.`
                  : `The method is right, but ${hf("2" + LV(l), r.D)} isn't in simplest form yet.`,
             `Nothing: once the bottoms are the same, you just add the tops together.` ],
      why:`<span class="sol">${solHTML(mq)}</span>. Multiply the top by the same number as the bottom.` });
  }
  if(kind === "unlike"){
    const mq = find(gTwo("+", false, false), (q, r) => r.ren && !r.sim), A = mq.A, B = mq.B, r = derive(mq);
    const sumC = r.N1 + r.N2;
    return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
      working:`<span class="who">${n} added two algebraic fractions:</span>${qHTML(mq)} = ${hTerm(T(r.N1, A.l, r.D))} + ${hTerm(T(r.N2, B.l, r.D))} = ${hf(cf(sumC) + LV(A.l) + LV(B.l), r.D)}`,
      opts:[ `${cf(r.N1)}${LV(A.l)} and ${cf(r.N2)}${LV(B.l)} aren't like terms: ${ordPl(r.D)} of ${LV(A.l)} and of ${LV(B.l)} are different sizes, so the top keeps two terms.`,
             `${r.D} is the wrong denominator: ${ordPl(A.d)} and ${ordPl(B.d)} make ${ordPl(A.d + B.d)}, so the bottom should be ${A.d + B.d}.`,
             `The answer should be ${hf(cf(sumC) + LV(A.l), r.D)}, because only the first pronumeral is kept.`,
             `Nothing: once the bottoms are the same, the tops can always be added together.` ],
      why:`<span class="sol">${solHTML(mq)}</span>. ${cf(r.N1)}${LV(A.l)} and ${cf(r.N2)}${LV(B.l)} can't be added.` });
  }
  if(kind === "identity"){
    const l = "x", p = pick([[2, 3], [2, 5], [3, 4], [3, 5]].filter(p => !USED.has(sig(mkQ(T(1, l, p[0]), "+", T(1, l, p[1]))))) || [4, 5]);
    const a = p[0], b = p[1], c = a + b, v = lcm(lcm(a, b), c);
    const mq = mkQ(T(1, l, a), "+", T(1, l, b)); USED.add(sig(mq));
    const L = v / a + v / b, Rv = 2 * v / c;
    return mcItem(mq, "af-mistake", { q:`${n} says that ${qHTML(mq)} = ${hf("2" + LV(l), c)}. To check, ${n} put in ${LV(l)} = 0, and both sides came to 0.`, ask:`What is wrong with ${n}'s check?`,
      opts:[ `Any fraction of 0 is 0, so ${LV(l)} = 0 proves nothing. With ${nw(`${LV(l)} = ${v}`)}, the left side is ${L} but the right side is ${Rv}.`,
             `Nothing: if both sides are equal for one value of ${LV(l)}, they are equal for every value of ${LV(l)}.`,
             `${nw(`${LV(l)} = 0`)} isn't allowed in a fraction. With ${nw(`${LV(l)} = 1`)} instead, both sides would match.`,
             `The check is fine: 0 is the best value to test, because it keeps the working simple.` ],
      why:`Both sides must be equal for EVERY value of ${LV(l)}, and any fraction of 0 is 0, so ${LV(l)} = 0 can't tell them apart. <span class="sol">${solHTML(mq)}</span>, not ${hf("2" + LV(l), c)}: with ${LV(l)} = ${v}, ${L} ≠ ${Rv}.` });
  }
  /* cancel: only one term divided */
  const L2 = LET2(), pr = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5]]), a = pr[0], b = pr[1];
  const mq = mkQ(T(1, L2[0], a), "+", T(1, L2[1], b)); USED.add(sig(mq));
  const D = a * b;          /* (b·x + a·y)/ab, wrongly (x + a·y)/a */
  return mcItem(mq, "af-mistake", { ask:`What went wrong?`,
    working:`<span class="who">${n} added two algebraic fractions, then simplified:</span>${qHTML(mq)} = ${hf(`${cf(b)}${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, D)} = ${hf(`${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, a)}`,
    opts:[ `Only ${cf(b)}${LV(L2[0])} was divided by ${b}, not ${cf(a)}${LV(L2[1])}. Every term on the top must be divided, so it can't be simplified.`,
           `The ${D} should have been divided by ${D} too, to leave ${nw(`${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`)} with no fraction at all.`,
           `The ${cf(a)}${LV(L2[1])} and the ${D} should have been divided by ${a} instead, to give ${hf(`${cf(b)}${LV(L2[0])} + ${LV(L2[1])}`, b)}.`,
           `Nothing: dividing the top and the bottom by the same number never changes a fraction.` ],
    why:`To divide a fraction's top by ${b}, EVERY term on the top must be divided. ${cf(a)}${LV(L2[1])} can't be, so <span class="sol">${hf(`${cf(b)}${LV(L2[0])} + ${cf(a)}${LV(L2[1])}`, D)}</span> stays as it is.` });
}

/* ---- the levels ---- */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Same denominators, renaming into a denominator that fits (halves into quarters), adding and subtracting with those, and putting in a value for the pronumeral." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Different denominators: the lowest common denominator, renaming both, a whole and a fraction, simplest form, a value, a worded question and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Two pronumerals, denominators with a common factor, simplest form, negative answers, a whole minus a fraction, worded questions and a mistake to spot." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Work backwards to a missing fraction or denominator, solve for the pronumeral, two pronumerals subtracted, and spot the flaw in someone's reasoning." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
/* values of the pronumeral that sit on the ruler (vmax() for this question) and give a whole number, or a half or quarter */
function valueOpts(mq, frac){
  const r = derive(mq), Vm = Math.max(12, 2 * r.D), opts = [];
  for(let v = 2; v <= Vm; v++){ const val = valOf(mq, v); if(frac ? [2, 4].includes(val[1]) : val[1] === 1) opts.push(v); }
  return opts;
}
const valueQ = (gen, ok, frac) => { const mq = find(gen, (q, r) => (!ok || ok(q, r)) && valueOpts(q, frac).length > 0); return qValue(mq, pick(valueOpts(mq, frac))); };
function buildPaper(level){
  USED = new Set(); lastNames = [];
  if(level === "sweet") return [
    qSingle(find(gSame("+"), (q, r) => !r.sim && r.S < r.D), "af-same"),
    qRename(find(gPair(PAIRS_REL, "+", "first"), (q, r) => r.k1 > 1 && r.k2 === 1), false),
    qSingle(find(gPair(PAIRS_REL, "+", false), (q, r) => noSim(q, r) && r.S < r.D), "af-diff"),
    qSingle(find(gSame("-"), (q, r) => pos(q, r) && noSim(q, r)), "af-same"),
    valueQ(gPair(PAIRS_REL, "+", false), noSim, false),
    qEquiv(),
    qSingle(find(gPair(PAIRS_REL, "-", false), (q, r) => pos(q, r) && noSim(q, r)), "af-diff"),
    qRename(find(gPair(PAIRS_REL, "+", "one"), (q, r) => r.k1 > 1 && r.k2 === 1 && q.A.c > 1), false),
    qSingle(find(gPair(PAIRS_REL, "+", "one"), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1)), "af-diff"),
    qSingle(find(gSame("+"), (q, r) => !r.sim && r.S > r.D), "af-same")
  ];
  if(level === "mild") return [
    qSingle(find(gPair(PAIRS_COP, "+", false), noSim), "af-diff"),
    qLCD(find(gPair(PAIRS_SHARED, "+", false))),
    qRename(find(gPair(PAIRS_COP, "+", "one"), (q, r) => r.k1 > 1 && r.k2 > 1), true),
    qSingle(find(gPair(PAIRS_COP, "-", false), (q, r) => pos(q, r) && noSim(q, r)), "af-diff"),
    qSingle(find(gPair(PAIRS_COP, "+", "one"), (q, r) => noSim(q, r) && (q.A.c > 1 || q.B.c > 1)), "af-diff"),
    qSingle(find(gWhole("+", 1), noSim), "af-whole"),
    qSingle(find(gPair(PAIRS_REL, "+", false), (q, r) => r.sim), "af-simplify"),
    valueQ(gPair(PAIRS_COP, "+", false), noSim, false),
    qMistake("tops"),
    qContext("sum")
  ];
  if(level === "medium") return [
    qSingle(find(gPair(PAIRS_COP, "-", "both"), (q, r) => pos(q, r) && noSim(q, r) && q.A.c > 1 && q.B.c > 1), "af-diff"),
    qSingle(find(gTwo("+", false, false), (q, r) => r.ren && !r.sim), "af-two"),
    qSingle(find(gPair(PAIRS_SHARED, pick(["+", "-"]), "both"), (q, r) => pos(q, r) && noSim(q, r) && r.D < q.A.d * q.B.d), "af-diff"),
    qSingle(find(gTwo(pick(["+", "-"]), true, false)), "af-two"),
    qSingle(find(gPair(PAIRS_REL.concat(PAIRS_SHARED), pick(["+", "-"]), "one"), (q, r) => pos(q, r) && r.sim), "af-simplify"),
    qSingle(find(gPair(PAIRS_COP.concat(PAIRS_REL), "-", "one"), (q, r) => !r.two && r.S < 0), "af-negative"),
    qSingle(find(gWhole("-", pick([1, 2])), (q, r) => pos(q, r) && noSim(q, r)), "af-whole"),
    qMistake(pick(["unlike", "ren"])),
    qContext("diff"),
    valueQ(gPair(PAIRS_COP, "+", false), noSim, true)
  ];
  return [
    qSingle(find(gTwo("-", false, true), (q, r) => r.ren && !r.sim && q.A.c > 1 && q.B.c > 1), "af-two"),
    qMissing(false),
    qSolve(find(gPair(PAIRS_COP, "+", false), noSim), pick([1, 2, 3])),
    qSingle(find(gPair(PAIRS_REL.concat(PAIRS_SHARED), "+", "both"), (q, r) => r.sim && r.rn > r.rd), "af-simplify"),
    qMissing(true),
    qSingle(find(gTwo("-", false, false), (q, r) => r.ren && !r.sim && r.N2 > 1), "af-two"),
    qMistake("identity"),
    qContext("tank"),
    qMistake("cancel"),
    qSolve(find(gPair(PAIRS_COP, "-", false), (q, r) => pos(q, r) && noSim(q, r)), pick([2, 3, 4]))
  ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const dpOf = raw => { const m = String(raw).match(/\.(\d+)/); return m ? m[1].length : 0; };
/* a top like 7x, -x, 3x + 2y, (3x+2y): { terms:{ x:7 } } — letters together (5xy) make one key */
function parseLin(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/[×*·]/g, "");
  if(!s) return null;
  if(/^\(.*\)$/.test(s)) s = s.slice(1, -1);
  const terms = {}; let i = 0, any = false;
  while(i < s.length){
    let sign = 1;
    if(s[i] === "+" || s[i] === "-"){ sign = s[i] === "-" ? -1 : 1; i++; }
    else if(any) return { bad:true };
    let num = ""; while(i < s.length && /[0-9]/.test(s[i])) num += s[i++];
    let lets = ""; while(i < s.length && /[a-z]/.test(s[i])) lets += s[i++];
    if(!num && !lets) return { bad:true };
    const key = lets.split("").sort().join("");
    terms[key] = (terms[key] || 0) + (num ? parseInt(num, 10) : 1) * sign;
    any = true;
  }
  for(const k in terms) if(terms[k] === 0) delete terms[k];
  return { terms };
}
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase().replace(/[−–—]/g, "-").replace(/^[a-z]\s*=\s*/, "").replace(/,/g, "").replace(/\s+/g, " ").trim();
  if(!s) return NaN;
  let neg = false; if(s[0] === "-"){ neg = true; s = s.slice(1).trim(); }
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").trim();
  let m, v = NaN;
  if((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) v = +m[3] ? +m[1] + m[2] / m[3] : NaN;
  else if((m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/))) v = +m[2] ? m[1] / m[2] : NaN;
  else if(/^\d*\.?\d+$/.test(s)) v = parseFloat(s);
  return neg ? -v : v;
}
function simplest(t, den){ let g = Math.abs(den); for(const k in t) g = gcd(g, t[k]); return g === 1; }
function markFrac(f, vNum, vDen){
  const fixed = !!f.fixDen;
  /* the whole fraction typed in the top box (7x/12): split it */
  const sl = String(vNum == null ? "" : vNum).split("/");
  if(sl.length === 2 && !empty(sl[0]) && !empty(sl[1])){
    const d2 = sl[1].trim().replace(/[−–—]/g, "-");
    if(fixed){ if(Number(d2) !== f.fixDen) return { invalid:`The bottom is ${f.fixDen} already: type just the top.` }; vNum = sl[0]; }
    else if(empty(vDen) || String(vDen).trim() === d2){ vNum = sl[0]; vDen = d2; }
    else return { invalid:"Type the top in the top box and the bottom in the bottom box." };
  }
  if(empty(vNum) && (fixed || empty(vDen))) return { invalid:"Type your answer first." };
  if(empty(vNum)) return { invalid:"Fill in the top of the fraction too." };
  if(!fixed && empty(vDen) && f.ans.den !== 1) return { invalid:"Fill in the bottom of the fraction too." };
  const p = parseLin(vNum);
  if(!p || p.bad) return { invalid:"Type the top like 7x, −x or 3x + 2y: whole numbers and the letters." };
  let den = fixed ? f.fixDen : empty(vDen) ? 1 : Number(String(vDen).trim().replace(/[−–—]/g, "-"));
  if(!Number.isInteger(den)) return { invalid:"Type the bottom as a whole number, like 12." };
  if(den === 0) return { invalid:"The bottom of a fraction can't be 0." };
  const t = p.terms;
  if(sameVal(t, den, f.ans.num, f.ans.den)){
    if(den < 0) return { nudge:"Right value. Now put the negative sign on the top, not the bottom." };
    if(!fixed && !simplest(t, den)) return { nudge:"That is equal to the answer, but it isn't in simplest form yet. Divide the top and the bottom by a common factor." };
    return { ok:true };
  }
  const keys = Object.keys(f.ans.num);
  if(keys.length === 1 && Object.keys(t).length === 1 && t[""] != null && sameVal({ [keys[0]]:t[""] }, den, f.ans.num, f.ans.den))
    return { nudge:`Nearly: don't forget the pronumeral. Pieces of ${LV(keys[0])} make a number of ${LV(keys[0])}s, so the top needs the ${LV(keys[0])}.` };
  const w = (f.wrongs || []).find(x => x.test(t, den));
  return { ok:false, why:w ? w.msg : null };
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:"Type a number, like 24, 7/2 or 3 1/2." };
  const a = f.ans[0] / f.ans[1];
  if(Math.abs(v - a) < 1e-9) return { ok:true };
  if(dpOf(raw) >= 1 && Math.abs(v - a) < .006) return { nudge:"Nearly: give the exact value, as a fraction or a mixed number." };
  const w = (f.wrongs || []).find(x => Math.abs(v - x.v) < 1e-9);
  return { ok:false, why:w ? w.msg : null };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "frac" ? markFrac(f, s.vals[f.base], f.fixDen ? null : s.vals[f.base + 1]) : markNum(f, s.vals[f.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean), slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(s.t === "mc") return setPrompt("", "");          /* room for the options: the model has its own buttons */
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: Show me, or stretch a bar</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "frac" && f.fixDen) return `<span class="fIn one"><input class="cell num${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="The top of the fraction"><span class="bar"></span><span class="fixd">${f.fixDen}</span></span>`;
  if(f.t === "frac") return `<span class="fIn"><input class="cell num${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="The top of the answer fraction"><span class="bar"></span><input class="cell den${m}" data-v="${f.base + 1}" inputmode="numeric" autocomplete="off" value="${val(f.base + 1)}"${ro} aria-label="The bottom of the answer fraction"></span>`;
  if(f.t === "den") return `<span class="fIn one"><span class="fixn">${f.top}</span><span class="bar"></span><input class="cell den${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="The missing denominator"></span>`;
  return `<input class="cell ans${m}" data-v="${f.base}" inputmode="decimal" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${L.replace(/@F(\d)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j))}</div>`).join("");
  if(s.fields.some(f => f.t === "frac" && !f.fixDen) && !(s.last || s.skipped)) h += `<div class="typeHint">Top: like <kbd>7x</kbd>, <kbd>−x</kbd> or <kbd>3x + 2y</kbd> &nbsp;·&nbsp; bottom: a number</div>`;
  else if(s.fields.some(f => f.fixDen) && !(s.last || s.skipped)) h += `<div class="typeHint">Type the top, like <kbd>4x</kbd></div>`;
  return h;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${glue(it.q)}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${glue(it.ask)}</div>`;
  if(it.given) h += `<div class="eqLine given">${it.given}</div>`;
  h += answerHTML(it, s);
  if(it.note && !it.settled) h += `<div class="qNote">${it.note}</div>`;
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(!it.seen){ it.seen = true; S.step = 1; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  drawModel();
  if(fitBoard()) drawModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      /* Enter in the top box moves to the bottom box first */
      if(inp.classList.contains("num") && !inp.closest(".fIn.one")){ const d = inp.parentNode.querySelector("input.den"); if(d && empty(d.value)){ d.focus(); return; } }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok;
  if(!it.probe) it.v = Object.assign({}, S.v);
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

/* The panel is sized to the real page (as the Earning Money quiz): the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 220, 540));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); hintKey = ""; drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer" (as Earning Money)
   ===================================================================== */
const CALC_KEY = "mmt.algebraicFractionsQuiz.calc";
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["=", "eq", "eq full"]
  ];
  /* recursive descent: + − × ÷, brackets, Ans, implicit × (3(4)) — no eval */
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= prim(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } return prim(); }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  const show = v => { if(Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-9 && v !== 0)) return v.toPrecision(8); return String(+v.toPrecision(11)); };
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = expr || "0";
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = !(shown != null || (() => { try{ evaluate(expr); return !!expr; } catch(e){ return false; } })()) || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷]$/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
    lastInput.value = show(v); s.vals[+lastInput.dataset.v] = lastInput.value; lastInput.classList.remove("right", "wrong");
    lastInput.focus({ preventScroll:true });
    lastInput.classList.add("flash"); setTimeout(() => lastInput && lastInput.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${lab === "⌫" ? "delete" : lab}">${lab}</button>`).join("")
      + `<button type="button" class="ck put" data-k="put" title="Copy the result into the answer box">Put in answer &#8629;</button>`;
    $("calcKeys").addEventListener("mousedown", e => { if(e.target.closest(".ck")) e.preventDefault(); });
    $("calcKeys").addEventListener("click", e => { const b = e.target.closest(".ck"); if(b) press(b.dataset.k); });
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      const inCalc = open && (document.activeElement === document.body || $("calc").contains(document.activeElement));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":"." };
      if(/^[0-9]$/.test(e.key)) press(e.key);
      else if(map[e.key]) press(map[e.key]);
      else if(e.key === "Enter" || e.key === "="){ press("eq"); }
      else if(e.key === "Backspace") press("back");
      else if(e.key === "Escape") toggle(false);
      else if(e.key === "Delete") press("clear");
      else return;
      e.preventDefault();
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ place(); paint(); }
  }
  return { build, toggle, press, evaluate, value, paint, allowed, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "af-same":"Same denominators", "af-rename":"Renaming and the lowest common denominator", "af-diff":"Different denominators",
  "af-simplify":"Simplest form", "af-whole":"A whole and a fraction", "af-two":"Two pronumerals", "af-negative":"Negative answers",
  "af-value":"Substituting and solving", "af-context":"Worded questions", "af-back":"Working backwards", "af-mistake":"Spot the mistake" };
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
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `Algebraic Fractions &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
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
    .concat(["level:" + Q.levelKey, "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:"Algebraic Fractions — " + L0.name + ": " + s.score + "/" + s.total,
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
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${L0.d}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; Q.calcUsed = Calc.open; MQ = null;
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

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__AFQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markFrac, markNum, parseLin, parseNum, Calc,
  modelNext, modelBack, limitStep, HIDE, drawModel, derive, ansOf, valOf, sameVal, get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };
})();
