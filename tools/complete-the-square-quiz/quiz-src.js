/* =====================================================================
   COMPLETE THE SQUARE — STUDENT QUIZZES (2026-12-12)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/complete-the-square-quiz/quiz-src.js + the teaching tool's
   maths, question makers, steps, scenes and board (tools/tool-shell/src/
   complete-the-square.html), joined by tools/complete-the-square-quiz/build.py.
   Fix the engine in the tool, then re-run build.py so the quiz draws exactly
   what the class saw.

   Three pages, one engine (window.CTQ.scope): Completed square form ·
   Solve by completing the square · Mixed. Each runs Sweet to Spicy.

   THE LADDER (the same on every page) is what the student is asked to do,
   and how much of the tool they keep:
     Sweet   positive areas only (the tool's default), even x terms, a = 1.
             One step of the method at a time, in boxes: halve, the corner,
             x² + 6x + 9 = (x + 3)², (x + 3)² = 25, x + 3 = ±5. The model is
             beside every question.
     Mild    still positive areas; the whole method in boxes, halves (odd b),
             spot the mistake, expand to check, the smallest value. Model beside.
     Medium  NEGATIVE EXAMPLES (the tool's switch): a negative x term, too few
             ones, a square that is negative. Answers typed: the completed
             square form, exact surds. The model on request (recorded).
     Spicy   a ≠ 1, the turning point, why it is always positive, working
             backwards, a rectangle's area; on Mixed, the proof of the
             quadratic formula and the discriminant. Model on request.

   The card on the left is ONE question and ONE answer. The panel on the
   right is the TEACHING TOOL'S BOARD for that question and nothing else,
   stopped before the step that would show the answer (Show me ▸ steps it).
   Once the question is checked the rest unlocks; a wrong first answer plays
   it to the answer. Questions whose picture would give the answer away
   (expand to check, a missing number) show it after the check.

   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge (equal but not in completed square
   form, a decimal where an exact answer is wanted, a surd that isn't in its
   simplest form, a sign typed in a box with a ± button), is free; Next on an
   unanswered question counts as wrong. The tempting mistakes are named when
   they are made (b not halved, the corner not taken away again, the corner
   added to one side only, one answer instead of two, the sign in the bracket,
   a not divided out, a corner not multiplied by a). Nothing typed is saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"complete-the-square-mixed-student-quiz", title:"Complete the Square: Mixed", short:"Mixed", mastery:"complete-the-square-mixed" }, window.CTQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => b <= a ? (p >= b ? 1 : 0) : clamp((p - a) / (b - a), 0, 1);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const shuffle = a => { const r = a.slice(); for(let i = r.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's board expects. The tool's settings that change the story are fixed here:
   no tempting-mistake step (they break the flow, Jeff 2026-12-11), no "another way" ending, the smallest value only when asked. */
const S = {
  step:1, pr:1, tw:null, q:null, speed:1, settle:0,
  V:{ x:4.2 },
  probe:{ on:false, V:null, draw:null }, drag:null, dragged:false, vary:null,
  rows:[], sel:-1,
  set:{ tab:1, nums:"any", lead:"1", ans:"mix", eq:"mix", miscon:false, minstep:false, bridge:false, neg:false, negMode:"take" }
};
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (cut from the tool by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   READING WHAT IS TYPED
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const clean = s => String(s == null ? "" : s).replace(/[−–—]/g, "-").replace(/[×✕]/g, "*").replace(/÷/g, "/").replace(/\s+/g, " ").trim();
const sgnOf = n => n < 0 ? -1 : 1;
/* a number: 3, −3, 5/2, −1/4, 2.5, 2 1/2 (a bracket round it is fine) */
function readQ(raw){
  let s = clean(raw).replace(/^\((.*)\)$/, "$1").replace(/\s*\/\s*/g, "/").replace(/^([+-])\s+/, "$1");
  let m;
  if((m = s.match(/^([+-]?)(\d+)$/))) return Fr((m[1] === "-" ? -1 : 1) * +m[2]);
  if((m = s.match(/^([+-]?)(\d+)\/(\d+)$/))) return +m[3] ? Fr((m[1] === "-" ? -1 : 1) * +m[2], +m[3]) : null;
  if((m = s.match(/^([+-]?)(\d*)\.(\d+)$/))){ const d = Math.pow(10, m[3].length); return Fr((m[1] === "-" ? -1 : 1) * (+(m[2] || 0) * d + +m[3]), d); }
  if((m = s.match(/^([+-]?)(\d+) (\d+)\/(\d+)$/))){ const w = +m[2], n = +m[3], d = +m[4]; return d && n < d ? Fr((m[1] === "-" ? -1 : 1) * (w * d + n), d) : null; }
  return null;
}
const isDec = raw => /\d\.\d/.test(String(raw || ""));
/* does a fraction have a terminating decimal? (only 2s and 5s under it) */
const terminates = f => { let d = f.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };

/* an answer to an equation: a whole number, a fraction or a surd: −3 + √5, (−5 + √13)/2, −5/2 + √13/2, 2√3 */
function readRoot(raw){
  const s = clean(raw).replace(/sqrt/gi, "√").replace(/\s+/g, "");
  if(!s) return { err:"Type your answer first." };
  if(/[^0-9.+\-*/√()]/.test(s)) return { err:"Use numbers, √, +, −, / and brackets, like −3 + √5." };
  let i = 0;
  const info = { root:false, dec:/\d\.\d/.test(s), rads:[] };
  const peek = () => s[i];
  function expr(){ let v = term(); while(peek() === "+" || peek() === "-"){ const op = s[i++]; const w = term(); v = op === "+" ? v + w : v - w; } return v; }
  function term(){
    let v = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; v *= unary(); }
      else if(c === "/"){ i++; const w = unary(); if(w === 0) throw "div0"; v /= w; }
      else if(c === "√" || c === "("){ v *= unary(); }
      else return v;
    }
  }
  function unary(){ if(peek() === "-"){ i++; return -unary(); } if(peek() === "+"){ i++; return unary(); } return prim(); }
  function prim(){
    const c = peek();
    if(c === "√"){
      i++; info.root = true; let v;
      if(peek() === "("){ i++; v = expr(); if(peek() !== ")") throw "open"; i++; }
      else { const m = s.slice(i).match(/^\d+(\.\d+)?/); if(!m) throw "rad"; i += m[0].length; v = +m[0]; }
      if(v < 0) throw "neg";
      info.rads.push(v); return Math.sqrt(v);
    }
    if(c === "("){ i++; const v = expr(); if(peek() !== ")") throw "open"; i++; return v; }
    const m = s.slice(i).match(/^\d*\.?\d+/); if(!m) throw "gap";
    i += m[0].length; return +m[0];
  }
  try {
    const v = expr();
    if(i < s.length) throw "gap";
    if(!isFinite(v)) throw "gap";
    return Object.assign({ v }, info);
  } catch(e){
    return { err:e === "open" ? "A bracket is open: close it with )." : e === "neg" ? "There's no real square root of a negative number." : e === "rad" ? "Put a number after √, like √5." : e === "div0" ? "That divides by 0." : "That can't be read: type it like −3 + √5 or (−5 + √13)/2." };
  }
}
/* a surd in its simplest form? √8 is 2√2; √25 is 5 */
function surdNudge(info){
  for(const r of info.rads){
    if(!Number.isInteger(r)) continue;
    const s = simpSurd(r);
    if(s.r === 1) return `√${r} is ${s.m}: write it without the square root sign.`;
    if(s.m > 1) return `Simplify the surd: √${r} = ${s.m}√${s.r}.`;
  }
  return null;
}

/* a quadratic in x, typed: (x + 3)^2 + 2, 2(x − 3/2)² − 1/4, x^2 + 6x + 11. Exact: every coefficient a fraction.
   The tree is kept so the SHAPE can be checked (completed square form, or expanded). */
const PZ = () => [Fr(0), Fr(0), Fr(0)];
const pK = f => [f, Fr(0), Fr(0)];
const pAdd = (A, B, s) => A.map((a, k) => s < 0 ? fS(a, B[k]) : fA(a, B[k]));
function pMul(A, B){
  const o = [Fr(0), Fr(0), Fr(0), Fr(0), Fr(0)];
  for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) o[i + j] = fA(o[i + j], fM(A[i], B[j]));
  if(o[3].n || o[4].n) throw "deg";
  return o.slice(0, 3);
}
const pDeg = A => A[2].n ? 2 : A[1].n ? 1 : 0;
const pEq = (A, B) => A.every((a, k) => fEq(a, B[k]));
const PARSE_MSG = { chars:"Use x, numbers, brackets, + and −. Type the square as ^2 (or ²).", x2:"Type the square as ^2 (or ²): (x + 3)^2.",
  pow:"Only squares here: type ^2.", gap:"Something is missing: check the + and − signs and the brackets.", inner:"A bracket needs something in it.",
  open:"A bracket is open: close it with ).", close:"There's a ) without its (.", deg:"That has a power of x higher than 2: check the brackets.", div:"Divide by a number only.", empty:"Type your answer first." };
function parsePoly(raw){
  const s = clean(raw).replace(/\^\s*2/g, "²").replace(/\s+/g, "").replace(/X/g, "x");
  if(!s) return { err:"empty" };
  if(/[^0-9x²+\-*/().]/.test(s)) return { err:/\^/.test(s) ? "pow" : "chars" };
  if(/x\d/.test(s) || /\)\d/.test(s)) return { err:"x2" };
  let i = 0;
  const peek = () => s[i];
  function sum(){
    const terms = [];
    let sg = 1;
    if(peek() === "+") i++; else if(peek() === "-"){ i++; sg = -1; }
    terms.push({ s:sg, n:prod() });
    while(peek() === "+" || peek() === "-"){ const g = s[i++] === "+" ? 1 : -1; terms.push({ s:g, n:prod() }); }
    let p = PZ(); terms.forEach(t => { p = pAdd(p, t.n.p, t.s); });
    return { k:"sum", terms, p };
  }
  function prod(){
    let a = pw();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; const b = pw(); a = { k:"mul", a, b, p:pMul(a.p, b.p) }; }
      else if(c === "/"){ i++; const b = pw(); if(pDeg(b.p) || !b.p[0].n) throw "div"; a = { k:"div", a, b, p:a.p.map(f => fD(f, b.p[0])) }; }
      else if(c === "(" || c === "x" || (c && /[0-9.]/.test(c))){ const b = pw(); a = { k:"mul", a, b, p:pMul(a.p, b.p) }; }
      else return a;
    }
  }
  function pw(){ let a = atom(); while(peek() === "²"){ i++; a = { k:"pow", a, p:pMul(a.p, a.p) }; } return a; }
  function atom(){
    const c = peek();
    if(c === "("){ i++; if(peek() === ")") throw "inner"; const a = sum(); if(peek() !== ")") throw "open"; i++; return { k:"br", a, p:a.p }; }
    if(c === "x"){ i++; return { k:"x", p:[Fr(0), Fr(1), Fr(0)] }; }
    const m = s.slice(i).match(/^\d*\.?\d+/);
    if(m){ i += m[0].length; const f = readQ(m[0]); return { k:"num", v:f, p:pK(f) }; }
    throw c == null ? "gap" : c === ")" ? "close" : "gap";
  }
  try {
    const n = sum();
    if(i < s.length) throw s[i] === ")" ? "close" : "gap";
    return { n, p:n.p };
  } catch(e){ return { err:typeof e === "string" ? e : "gap" }; }
}
/* the shape of what was typed */
const isSq = u => u && u.k === "pow" && u.a.k === "br" && pDeg(u.a.p) === 1 && fEq(u.a.p[1], Fr(1));
const isSqAny = u => u && u.k === "pow" && u.a.k === "br" && pDeg(u.a.p) === 1;
function csfShape(n){
  const terms = n.k === "sum" ? n.terms : [{ s:1, n }];
  const withX = terms.filter(t => pDeg(t.n.p) > 0);
  if(withX.length !== 1) return { ok:false, why:withX.length ? "split" : "none" };
  const t = withX[0].n;
  const sq = isSq(t) || (t.k === "mul" && ((pDeg(t.a.p) === 0 && isSq(t.b)) || (pDeg(t.b.p) === 0 && isSq(t.a)))) || (t.k === "div" && isSq(t.a));
  if(sq) return { ok:true };
  const sqA = isSqAny(t) || (t.k === "mul" && ((pDeg(t.a.p) === 0 && isSqAny(t.b)) || (pDeg(t.b.p) === 0 && isSqAny(t.a))));
  return { ok:false, why:sqA ? "coef" : "notsq" };
}
const hasBr = n => !n ? false : n.k === "br" || n.k === "pow" ? true : n.k === "sum" ? n.terms.some(t => hasBr(t.n)) : n.k === "mul" || n.k === "div" ? hasBr(n.a) || hasBr(n.b) : false;
/* a, h, q of a(x + h)² + q read from a polynomial */
function ahq(P){ const a = P[2]; if(!a.n) return null; const h = fD(P[1], fM(Fr(2), a)); return { a, h, q:fS(P[0], fM(a, fM(h, h))) }; }
/* the typing set out as maths, as it is typed */
function polyH(raw){
  return MH(clean(raw).replace(/\^\s*2/g, "²").replace(/\*/g, " × ").replace(/\s*([+-])\s*/g, (m, o, k) => k === 0 ? (o === "-" ? "−" : "") : ` ${o === "-" ? "−" : "+"} `)
    .replace(/\(\s*([+−])\s/g, "($1").replace(/(\d+)\/(\d+)/g, (m, n, d) => F(n, d)));
}
function rootH(raw){
  let s = clean(raw).replace(/sqrt/gi, "√").replace(/\s+/g, "");
  s = s.replace(/√\(([^()]*)\)/g, (m, r) => R(r)).replace(/√(\d+)/g, (m, r) => R(r));
  s = s.replace(/\(([^()]*)\)\/(\d+)/g, (m, n, d) => F(n, d)).replace(/(\d+)\/(\d+)/g, (m, n, d) => F(n, d));
  s = s.replace(/([^⟨¦(])([+-])/g, (m, a, o) => `${a} ${o === "-" ? "−" : "+"} `).replace(/^-/, "−").replace(/\*/g, " × ");
  return MH(s);
}

/* =====================================================================
   THE QUESTIONS, made with the tool's own makers so the model can draw them
   ===================================================================== */
let UIDQ = 0;
/* form: ax² + bx + c */
function Q1(a, b, c){
  if(!b || !c) return null;
  if(b % a) return null;
  const q = classify(derive({ tab:1, a, b, c, form:"zero" }));
  if(!q.qv.n) return null;                                /* a perfect square already: Special Products */
  q.text = quadW(a, b, c);
  return q;
}
/* the picture is drawn at the answer: the tool's rule for which equations it can draw (from makeSolve) */
function drawable(q){
  if(q.k.n < 0) return true;
  const pin = pinX(q), Hh = Math.abs(fV(q.h)), m = Math.sqrt(fV(q.k)), least = Math.max(.6, .2 * Hh);
  if(pin == null) return !!q.neg && q.h.n > 0;
  return q.h.n > 0 ? pin >= least : !(q.k.n > 0 && m < least);
}
/* solve: ax² + bx + c = 0, written as = 0 (zero) or as ax² + bx = d (move) */
function Q2(a, b, c, form){
  if(!b || b % a) return null;
  const q = classify(derive({ tab:2, a, b, c, form:c ? form : "zero" }));
  q.text = q.form === "zero" ? `${quadW(a, b, c)} = 0` : `${quadW(a, b, 0)} = ${nfmt(-c)}`;
  q.sol = sols(q);
  return drawable(q) ? q : null;
}
/* from the answers r1, r2 (whole numbers): (x − r1)(x − r2) */
const fromRoots = (r1, r2, form, a) => Q2(a || 1, -(a || 1) * (r1 + r2), (a || 1) * r1 * r2, form);
let USED = new Set();
function fresh(gen, ok){
  let last = null;
  for(let t = 0; t < 600; t++){
    const q = gen(); if(!q) continue;
    last = q;
    const key = q.tab + "|" + q.a + "|" + q.b + "|" + q.c;
    if(USED.has(key)) continue;
    if(ok && !ok(q)) continue;
    USED.add(key); return q;
  }
  return last;
}
/* ---- the numbers, by level ---- */
const FM = {
  /* positive areas: enough ones to fill the corner, and some over */
  pos:(lo, hi) => () => { const B = 2 * rnd(lo, hi); return Q1(1, B, B * B / 4 + rnd(1, 14)); },
  /* odd b: half of it is a half, the corner a quarter */
  posOdd:(lo, hi) => () => { const B = 2 * rnd(lo || 1, hi || 6) + 1; return Q1(1, B, Math.ceil(B * B / 4) + rnd(0, 9)); },
  /* negative examples: a negative x term */
  negx:(lo, hi, odd) => () => { const B = -(odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi)); return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(12, Math.min(40, B * B / 4 + 9)))); },
  /* negative examples: too few ones to fill the corner (the corner is a zero pair) */
  few:(lo, hi, odd) => () => { const B = odd ? 2 * rnd(lo, hi) + 1 : 2 * rnd(lo, hi), h2 = B * B / 4; return Q1(1, B, pick([1, 1, -1]) * rnd(1, Math.max(1, Math.ceil(h2) - 1))); },
  /* a ≠ 1: taken out of the x terms first */
  lead:(neg) => () => { const a = pick([2, 3, 2, 4, 5]), B = (neg ? pick([-1, 1]) : 1) * 2 * rnd(1, 5); return Q1(a, a * B, pick([1, -1]) * rnd(1, 30)); }
};
const SV = {
  /* positive areas: x² + bx = d with b, d > 0: one answer positive, the other more negative */
  pos:(form, hi, even) => () => { const r1 = rnd(1, 8), r2 = -rnd(r1 + 1, hi || 12); if(even !== false && (r1 + r2) % 2) return null; return fromRoots(r1, r2, form); },
  /* negative examples with whole answers: a negative x term (or both answers on one side) */
  negW:(form) => () => { const r1 = pick([-1, 1]) * rnd(1, 9), r2 = pick([-1, 1]) * rnd(1, 9); if(r1 === r2 || r1 + r2 <= 0) return null; return fromRoots(r1, r2, form); },
  /* surds: (x + p)² = m, m not a square. pos: b > 0 and d > 0 */
  surd:(neg, odd) => () => {
    const B = (neg ? -1 : 1) * (odd ? 2 * rnd(1, 6) + 1 : 2 * rnd(1, 7));
    const C = neg ? pick([1, -1]) * rnd(1, 20) : -rnd(1, 20);
    const k = Fr(B * B - 4 * C, 4);
    if(k.n <= 0 || fSqrt(k)) return null;
    return Q2(1, B, C, pick(["zero", "move"]));
  },
  /* one answer: (x − r)² = 0 */
  one:() => () => { const r = pick([-1, 1, 1]) * rnd(2, 8); return Q2(1, -2 * r, r * r, "zero"); },
  /* no real answers: (x + p)² = negative */
  none:(odd) => () => { const B = pick([-1, 1]) * (odd ? 2 * rnd(1, 5) + 1 : 2 * rnd(1, 6)); return Q2(1, B, Math.ceil(B * B / 4) + rnd(1, 9), "zero"); },
  /* a ≠ 1: divide first */
  lead:(surd) => () => {
    const a = pick([2, 3, 2, 4]);
    if(!surd){ const r1 = pick([-1, 1]) * rnd(1, 7), r2 = pick([-1, 1]) * rnd(1, 7); if(r1 === r2 || (r1 + r2) % 2) return null; return fromRoots(r1, r2, "zero", a); }
    const B = pick([-1, 1]) * 2 * rnd(1, 5), C = pick([1, -1]) * rnd(1, 12), k = Fr(B * B - 4 * C, 4);
    if(k.n <= 0 || fSqrt(k)) return null;
    return Q2(a, a * B, a * C, "zero");
  }
};
const F1 = (g, ok) => fresh(g, ok);

/* ---- written forms (the tool's maths strings: F() a fraction, R() a root) ---- */
const sqW = f => (f.n < 0 || !fInt(f) ? `(${fW(f)})` : fW(f)) + "²";            /* (−4)², (⟨5¦2⟩)², 3² */
const Atxt = q => q.a === 1 ? "" : nfmt(q.a);
const csfW = q => `${Atxt(q)}(${xh(q.h)})²${q.qv.n ? " " + sgnW(q.qv) : ""}`;      /* a(x + h)² + q */
const csfWith = (a, h, qv) => `${a === 1 ? "" : nfmt(a)}(${xh(h)})²${qv.n ? " " + sgnW(qv) : ""}`;
const MQx = s => `<span class="nw">${MH(s)}</span>`;
const SOL = s => `<span class="sol">${s}</span>`;
const cTerm = c => c ? (c < 0 ? " − " : " + ") + nfmt(Math.abs(c)) : "";
/* the right side of (x + h)² = k in Solve, and the line before the answer */
const rootLine = q => q.sq ? `${xh(q.h)} = ±${fW(q.sq)}` : `${xh(q.h)} = ±${rootW(q.k)}`;
const ansLine = q => q.sol.n === 0 ? "no real solutions" : q.sol.w.length === 2 ? `x = ${q.sol.w[0]} or x = ${q.sol.w[1]}` : `x = ${q.sol.w[0]}`;
/* the worked answers */
const tX = f => (f.n < 0 ? "− " : "+ ") + (fEq(fAbs(f), Fr(1)) ? "" : fW(fAbs(f))) + "x";      /* + 6x, − x, + ⟨5¦2⟩x */
function formWhy(q){
  const B = q.B, h = q.h, ah2 = fM(Fr(q.a), q.h2);
  let s = `Half of ${MQx(fW(B))} is ${MQx(fW(h))}, and ${MQx(`${sqW(h)} = ${fW(q.h2)}`)}. `;
  if(q.a === 1){
    s += MQx(`${q.text} = x² ${tX(B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${csfW(q)}`);
    if(!q.neg) s += `: the ${MQx(fW(q.h2))} comes out of the ${MQx(nfmt(q.c))} ones, and ${MQx(fW(q.qv))} ${fEq(q.qv, Fr(1)) ? "is" : "are"} left.`;
    else if(q.b < 0) s += `: the strips are taken away, so the corner is taken away twice; ${MQx(fW(q.h2))} is added back and taken from the number.`;
    else s += `: there aren't enough ones to fill the corner, so ${MQx(fW(q.h2))} is added and taken away (a zero pair).`;
  } else {
    s = `Take ${MQx(nfmt(q.a))} out of the ${MQx("x")} terms: ${MQx(`${q.text} = ${nfmt(q.a)}(x² ${tX(B)})${cTerm(q.c)}`)}. ` + s;
    s += `Inside the bracket ${MQx(`x² ${tX(B)} = (${xh(h)})² − ${fW(q.h2)}`)}, and ${MQx(`${nfmt(q.a)} × ${fW(q.h2)} = ${fW(ah2)}`)}: ${MQx(`${q.text} = ${nfmt(q.a)}(${xh(h)})² − ${fW(ah2)}${cTerm(q.c)} = ${csfW(q)}`)}.`;
  }
  return SOL(s);
}
function solveWhy(q, upTo){
  const parts = [];
  const B = q.B, d = fN(q.C);
  if(q.a !== 1) parts.push(`Divide every term by ${MQx(nfmt(q.a))}: ${MQx(`x² ${tX(B)}${q.C.n ? " " + sgnW(q.C) : ""} = 0`)}.`);
  if(q.form === "zero" && q.C.n) parts.push(`Move the number: ${MQx(`x² ${tX(B)} = ${fW(d)}`)}.`);
  parts.push(`Half of ${MQx(fW(B))} is ${MQx(fW(q.h))}; add ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)} to both sides: ${MQx(`(${xh(q.h)})² = ${fW(d)} + ${fW(q.h2)} = ${fW(q.k)}`)}.`);
  if(upTo === "sq") return SOL(parts.join(" "));
  if(q.k.n < 0) parts.push(`No square is negative, so there are no real solutions.`);
  else if(q.k.n === 0) parts.push(`${MQx(`${xh(q.h)} = 0`)}, so ${MQx(ansLine(q))}: one solution.`);
  else parts.push(`${MQx(rootLine(q))} (two square roots), so ${MQx(ansLine(q))}.`);
  return SOL(parts.join(" "));
}

/* =====================================================================
   ITEMS: one question, one answer
   ===================================================================== */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frame" ? f.nb : f.t === "roots" ? f.n : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], sgn:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false, slotOk:null };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
/* a model: the tool's question, its story stopped at `stop` until the question is checked */
function withModel(it, q, stop, o){
  if(!q) return it;
  q.uid = ++UIDQ;
  return Object.assign(it, { mq:q, stop:stop || null, minstep:!!(o && o.minstep), after:!!(o && o.after) });
}
/* ---- fields ---- */
/* a number box: whole numbers or fractions; slips are { v:Fr, msg } */
const NUM = (ans, slips, o) => Object.assign({ t:"num", ans, slips:slips || [] }, o || {});
/* a frame: maths printed (MH strings) and boxes { ans:Fr, signed, slips } */
function FRAME(parts){
  const toks = []; let nb = 0;
  parts.forEach(p => { if(typeof p === "string") toks.push({ t:"p", s:p }); else toks.push(Object.assign({ t:"box", i:nb++ }, p)); });
  return { t:"frame", toks, nb };
}
const BX = (ans, slips, signed, wide) => ({ ans, slips:slips || [], signed:!!signed, wide:!!wide || !fInt(ans) });
/* the answers to an equation, in any order: vals are numbers, w their exact form; surd = the answers are irrational */
const ROOTS = (q, o) => Object.assign({ t:"roots", n:q.sol.v.length, v:q.sol.v.slice(), w:q.sol.w.slice(), surd:!!q.sol.surd, lhs:"x", slips:[] }, o || {});
/* the typed completed square form of ax² + bx + c */
const EXPR = (q, o) => Object.assign({ t:"expr", mode:"csf", P:[Fr(q.c), Fr(q.b), Fr(q.a)], a:q.a, h:q.h, qv:q.qv, B:q.B, c:q.c }, o || {});
const qLine = (lhs, f) => `<span class="qx">${MH(lhs)}</span><span class="eqS">=</span>${f || "@F0@"}`;
const fracHint = q => !fInt(q.h) || !fInt(q.qv);

/* ---- the slips (the tempting mistakes), named when they are made ---- */
function cornerSlips(q){
  const B = fAbs(q.B), h = fAbs(q.h);
  return [
    { v:B, msg:`That's the ${MQx(fW(B) + "x")} strip's number: halve it, then square the half.` },
    { v:h, msg:`That's the corner's side, half of ${MQx(fW(B))}. The corner is a square: its area is ${MQx(sqW(h) + " = " + fW(q.h2))}.` },
    { v:fM(B, B), msg:`Halve first, then square: ${MQx(`(${fW(B)} ÷ 2)² = ${fW(q.h2)}`)}.` },
    { v:fM(Fr(2), h), msg:`The corner is ${MQx(fW(h))} by ${MQx(fW(h))}: multiply, don't add.` }
  ];
}
function hSlips(q){
  return [
    { v:q.B, msg:`Halve the ${MQx("x")} term: half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}. Each strip is half of it.` },
    { v:q.h2, msg:`That's the corner's area. The bracket has its side: half of ${MQx(fW(q.B))}.` },
    { v:fN(q.h), msg:`Check the sign: ${MQx(`(${xh(q.h)})²`)} gives ${MQx(`${tX(q.B)}`.replace(/^\+ /, ""))}.` }
  ];
}
function qvSlips(q){
  const c = Fr(q.c), ah2 = fM(Fr(q.a), q.h2);
  const out = [
    { v:c, msg:`The ${MQx(fW(ah2))} that completes the square has to be taken away again: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` },
    { v:fA(c, ah2), msg:`The corner is taken away, not added: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` },
    { v:ah2, msg:`That's the corner. What is left: ${MQx(`${nfmt(q.c)} − ${fW(ah2)} = ${fW(q.qv)}`)}.` }
  ];
  if(q.a !== 1) out.push({ v:fS(c, q.h2), msg:`The ${MQx(fW(q.h2))} is inside the bracket, so it is multiplied by ${MQx(nfmt(q.a))}: take away ${MQx(fW(ah2))}.` });
  return out;
}

/* Halve: the strip cut down the middle */
function qHalf(q){
  const it = item({ cat:"cts-half", q:`Cut the strip in half.`, lines:[qLine(`${coefX(q.b, "x")}`)],
    fields:[FRAME([BX(q.h, [{ v:q.B, msg:`That's the whole strip. Half of it goes on each side of the square.` }, { v:fM(Fr(2), q.B), msg:`Half, not double.` }]), "x + ",
      BX(q.h, [{ v:q.B, msg:`That's the whole strip. Half of it goes on each side of the square.` }]), "x"])],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}: ${MQx(`${coefX(q.b, "x")} = ${fW(q.h)}x + ${fW(q.h)}x`)}.`)) });
  return withModel(it, q, "pieces");
}
/* The corner: what completes the square */
function qCorner(q){
  const it = item({ cat:"cts-corner", q:`What number completes the square?`,
    lines:[`<span class="qx">${MH(quadW(1, q.b, 0))}</span><span class="op">+</span>@F0@`],
    fields:[NUM(q.h2, cornerSlips(q))],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}, and the corner is ${MQx(fW(q.h))} by ${MQx(fW(q.h))}: ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)}. ${MQx(`${quadW(1, q.b, 0)} + ${fW(q.h2)} = (${xh(q.h)})²`)}.`)) });
  return withModel(it, q, "L");
}
/* x² + 8x + □ = (x + □)²; the sign chosen with ± when the x term is negative */
function qIdentity(q, signed){
  const H = signed ? q.h : fAbs(q.h);
  const parts = [BX(q.h2, cornerSlips(q)), signed ? ` = (x ` : ` = (x ${q.h.n < 0 ? "−" : "+"} `, BX(H, hSlips(q), signed), ")²"];
  const it = item({ cat:"cts-identity", q:`Complete the square.`,
    lines:[`<span class="qx">${MH(quadW(1, q.b, 0))}</span><span class="op">+</span>@F0@`], fields:[FRAME(parts)],
    why:why(SOL(`Half of ${MQx(fW(q.B))} is ${MQx(fW(q.h))}; the corner is ${MQx(`${sqW(q.h)} = ${fW(q.h2)}`)}: ${MQx(`${quadW(1, q.b, 0)} + ${fW(q.h2)} = (${xh(q.h)})²`)}.`)) });
  return withModel(it, q, "L");
}
/* completed square form in boxes: x² + 6x + 11 = (x + □)² + □ (positive areas) */
function qFormBox(q, stop){
  const parts = [`(x + `, BX(q.h, hSlips(q)), `)² + `, BX(q.qv, qvSlips(q))];
  const it = item({ cat:"cts-form", q:`Write it in completed square form.`, lines:[qLine(q.text)], fields:[FRAME(parts)], why:why(formWhy(q)),
    hint:fracHint(q) ? "fr" : null });
  return withModel(it, q, stop || "corner");
}
/* completed square form, typed */
function qFormT(q, stop){
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-form", q:`Write it in completed square form.`, lines:[qLine(q.text)], fields:[EXPR(q)], why:why(formWhy(q)) });
  return withModel(it, q, stop || "corner");
}
/* expand to check: (x + 3)² + 2 = x² + □x + □ */
function qExpand(q, signed){
  const B = Fr(q.b), C = Fr(q.c);
  const cS = [{ v:fA(q.qv, fAbs(q.h)), msg:`Square the whole of ${MQx(fW(fAbs(q.h)))}: ${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}.` },
    { v:q.h2, msg:`Add the ${MQx(sgnW(q.qv))} on the end too.` }, { v:q.qv, msg:`${MQx(`(${xh(q.h)})²`)} has a number term of its own: ${MQx(fW(q.h2))}.` }];
  const bS = [{ v:q.h, msg:`The middle term is ${MQx(`2 × ${fW(q.h)}x = ${fW(q.B)}x`)}: one strip on each side of the square.` }, { v:fM(q.h, q.h), msg:`The middle term is twice ${MQx(fW(q.h) + "x")}, not its square.` }];
  const parts = signed ? ["x² ", BX(B, bS, true), "x ", BX(C, cS, true)] : ["x² + ", BX(B, bS), "x + ", BX(C, cS)];
  const it = item({ cat:"cts-check", q:`Expand and simplify.`, lines:[qLine(csfW(q))], fields:[FRAME(parts)],
    why:why(SOL(MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${q.text}`))) });
  return withModel(it, q, null, { after:true });
}
/* which is the completed square form? */
function qWhichForm(q){
  const h = q.h, ah2 = fM(Fr(q.a), q.h2), c = Fr(q.c), A = q.a;
  const right = csfW(q);
  const cands = [
    csfWith(A, q.B, fS(c, fM(Fr(A), fM(q.B, q.B)))),     /* not halved */
    csfWith(A, h, c),                                   /* the corner not taken away */
    csfWith(A, h, fA(c, ah2)),                          /* the corner added */
    csfWith(A, fN(h), q.qv),                            /* the sign */
    A !== 1 ? csfWith(A, h, fS(c, q.h2)) : null,        /* the corner not multiplied by a */
    csfWith(A, h, fN(q.qv))
  ].filter(s => s && s !== right);
  const opts = [{ h:MQx(right), ok:true }];
  shuffle([...new Set(cands)]).slice(0, 3).forEach(s => opts.push({ h:MQx(s) }));
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-form", q:`Which is ${MQx(q.text)} in completed square form?`, mc:shuffle(opts), why:why(formWhy(q)) });
  return withModel(it, q, "corner");
}
/* spot the mistake (completed square form) */
function qMistakeForm(q, kind){
  const h = q.h, c = Fr(q.c), ah2 = fM(Fr(q.a), q.h2), A = q.a;
  const WR = { nohalf:csfWith(A, q.B, fS(c, fM(Fr(A), fM(q.B, q.B)))), forgot:csfWith(A, h, c), added:csfWith(A, h, fA(c, ah2)), sign:csfWith(A, fN(h), q.qv), lead:csfWith(A, h, fS(c, q.h2)) };
  const D = {
    nohalf:`The ${MQx("x")} term wasn't halved: the bracket should be ${MQx(`(${xh(h)})²`)}.`,
    forgot:`The ${MQx(fW(ah2))} added to make the square wasn't taken away again.`,
    added:`The ${MQx(fW(ah2))} was added to the number instead of taken away.`,
    sign:`The sign in the bracket is wrong: ${MQx(`x² ${tX(q.B)}`)} comes from ${MQx(`(${xh(h)})²`)}.`,
    lead:`The ${MQx(fW(q.h2))} inside the bracket wasn't multiplied by ${MQx(nfmt(A))}: take away ${MQx(fW(ah2))}.`,
    none:`Nothing: it's right.`
  };
  if(kind === "sign" && q.b > 0) kind = "forgot";
  if(kind === "lead" && A === 1) kind = "added";
  const pool = Object.keys(D).filter(k => k !== kind && (k !== "sign" || q.b < 0) && (k !== "lead" || A !== 1));
  const opts = [{ h:D[kind], ok:true }].concat(shuffle(pool).slice(0, 3).map(k => ({ h:D[k], none:k === "none" })));
  const name = who();
  const it = item({ cat:"cts-mistake", q:`${name} wrote:`, working:`<span class="nw">${MH(`${q.text} = ${WR[kind]}`)}</span>`, ask:`What went wrong?`,
    mc:shuffle(opts), why:why(formWhy(q)) });
  return withModel(it, q, "corner");
}
/* a missing number: x² + 10x + c = (x + 5)² + 3 */
function qMissingC(q){
  const it = item({ cat:"cts-back", q:`Find ${MQx("c")}.`, lines:[`<span class="qx">${MH(`x² ${tX(q.B)} + c = ${csfW(q)}`)}</span>`, qLine("c")],
    fields:[NUM(Fr(q.c), [{ v:q.qv, msg:`${MQx(`(${xh(q.h)})²`)} is ${MQx(`x² ${tX(q.B)} + ${fW(q.h2)}`)}: add its ${MQx(fW(q.h2))} too.` },
      { v:q.h2, msg:`${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}, and the ${MQx(sgnW(q.qv))} is added on.` },
      { v:fS(q.h2, q.qv), msg:`Add the ${MQx(sgnW(q.qv))}: ${MQx(`${fW(q.h2)} ${sgnW(q.qv)}`)}.` }])],
    why:why(SOL(`${MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = x² ${tX(q.B)} ${sgnW(Fr(q.c))}`)}, so ${MQx(`c = ${nfmt(q.c)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* the smallest value, and where */
function qMin(q){
  const xv = fN(q.h), it = item({ cat:"cts-min", q:`What is the smallest value of ${MQx(q.text)}, and which ${MQx("x")} gives it?`,
    lines:[`<span class="lab">smallest value</span>@F0@<span class="lab">when</span><span class="qx">${MH("x")}</span><span class="eqS">=</span>@F1@`],
    fields:[NUM(q.qv, [{ v:Fr(q.c), msg:`Complete the square first: ${MQx(`${q.text} = ${csfW(q)}`)}.` }, { v:fM(Fr(q.a), q.h2), msg:`That's the corner. The smallest value is what's left when the square is 0.` }]),
      NUM(xv, [{ v:q.h, msg:`${MQx(`(${xh(q.h)})²`)} is 0 when ${MQx(`x = ${fW(xv)}`)}: check the sign.` }, { v:q.B, msg:`The square is 0 when ${MQx(`${xh(q.h)} = 0`)}.` }])],
    why:why(SOL(`${MQx(`${q.text} = ${csfW(q)}`)}. A square is never negative, so the smallest value is ${MQx(fW(q.qv))}, when ${MQx(`${xh(q.h)} = 0`)}: ${MQx(`x = ${fW(xv)}`)}.`)) });
  return withModel(it, q, "corner", { minstep:true });
}
/* the turning point of y = ax² + bx + c */
function qVertex(q){
  const xv = fN(q.h), it = item({ cat:"cts-min", q:`Complete the square to find the turning point of the parabola ${MQx("y = " + q.text)}.`,
    lines:[`<span class="lab">turning point</span>@F0@`],
    fields:[FRAME(["(", BX(xv, [{ v:q.h, msg:`${MQx(`(${xh(q.h)})²`)} is 0 when ${MQx(`x = ${fW(xv)}`)}: check the sign.` }]), ", ", BX(q.qv, qvSlips(q)), ")"])],
    why:why(SOL(`${MQx(`y = ${csfW(q)}`)}. The square is 0 when ${MQx(`x = ${fW(xv)}`)}, so the turning point is ${MQx(`(${fW(xv)}, ${fW(q.qv)})`)}.`)) });
  return withModel(it, q, "corner", { minstep:true });
}
/* why it is always positive */
function qPositive(q){
  const opts = [
    { h:`${MQx(`(${xh(q.h)})²`)} is never negative, so ${MQx(q.text)} is never less than ${MQx(fW(q.qv))}.`, ok:true },
    { h:`When ${MQx("x = 0")} it is ${MQx(nfmt(q.c))}, which is positive.` },
    { h:`${MQx("x²")} is always bigger than ${MQx(coefX(Math.abs(q.b), "x"))}.` },
    { h:`All of its terms are positive.` }
  ];
  const it = item({ cat:"cts-min", q:`${MQx(`${q.text} = ${csfW(q)}`)}`, ask:`Why is ${MQx(q.text)} positive for every value of ${MQx("x")}?`, mc:shuffle(opts),
    why:why(SOL(`${MQx(`(${xh(q.h)})²`)} is a square: 0 or more. Add ${MQx(fW(q.qv))} and it is at least ${MQx(fW(q.qv))}. One value of ${MQx("x")} (like ${MQx("x = 0")}) can't show every value is positive, and ${MQx(coefX(q.b, "x"))} is negative when ${MQx("x")} is positive.`)) });
  return withModel(it, q, "read", { minstep:true });
}
/* working backwards: b and c from the completed square form */
function qBack(q){
  const it = item({ cat:"cts-back", q:`${MQx(`x² + bx + c = ${csfW(q)}`)}. Find ${MQx("b")} and ${MQx("c")}.`,
    lines:[`<span class="qx">${MH("b")}</span><span class="eqS">=</span>@F0@<span class="gapW"></span><span class="qx">${MH("c")}</span><span class="eqS">=</span>@F1@`],
    fields:[NUM(Fr(q.b), [{ v:q.h, msg:`${MQx(`(${xh(q.h)})² = x² ${tX(q.B)} + ${fW(q.h2)}`)}: the middle term is twice ${MQx(fW(q.h))}.` }, { v:fN(Fr(q.b)), msg:`Check the sign of the middle term.` }]),
      NUM(Fr(q.c), [{ v:q.qv, msg:`Expand the square first: it has ${MQx(fW(q.h2))} of its own.` }, { v:q.h2, msg:`Add the ${MQx(sgnW(q.qv))} too.` }])],
    why:why(SOL(`${MQx(`${csfW(q)} = x² ${tX(q.B)} + ${fW(q.h2)} ${sgnW(q.qv)} = ${q.text}`)}: ${MQx(`b = ${nfmt(q.b)}`)}, ${MQx(`c = ${nfmt(q.c)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}

/* ---- solving ---- */
const dOf = q => fN(q.C);               /* the number on the right once it is moved */
function qAddBoth(q){
  const it = item({ cat:"cts-step", q:`What number is added to both sides to complete the square?`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">add</span>@F0@<span class="lab">to both sides</span>`],
    fields:[NUM(q.h2, cornerSlips(q))], why:why(solveWhy(q, "sq")) });
  return withModel(it, q, "L");
}
function qSquareEq(q, signed){
  const d = dOf(q);
  const kS = [{ v:d, msg:`Add the corner, ${MQx(fW(q.h2))}, to the right side too, so the two sides stay equal: ${MQx(`${fW(d)} + ${fW(q.h2)}`)}.` },
    { v:fS(d, q.h2), msg:`The corner is added to both sides, not taken away.` }];
  if(q.form === "zero" && q.C.n) kS.push({ v:fA(q.C, q.h2), msg:`Move the number first: ${MQx(`x² ${tX(q.B)} = ${fW(d)}`)}, then add ${MQx(fW(q.h2))}.` });
  const parts = signed ? ["(x ", BX(q.h, hSlips(q), true), ")² = ", BX(q.k, kS)] : [`(x ${q.h.n < 0 ? "−" : "+"} `, BX(fAbs(q.h), hSlips(q)), ")² = ", BX(q.k, kS)];
  const it = item({ cat:"cts-step", q:`Complete the square.`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">becomes</span>@F0@`],
    fields:[FRAME(parts)], why:why(solveWhy(q, "sq")) });
  return withModel(it, q, "corner");
}
/* x + 3 = ±5: both square roots */
function qRootStep(q){
  const m = q.sq;
  const it = item({ cat:"cts-step", q:`Both sides are squares. Find the two values of ${MQx(xh(q.h))}.`, lines:[`<span class="qx">${MH(`(${xh(q.h)})² = ${fW(q.k)}`)}</span>`, `@F0@`],
    fields:[ROOTS(q, { lhs:xh(q.h), v:[fV(m), -fV(m)], w:[fW(m), fW(fN(m))], surd:false, kind:"pm",
      slips:[{ vals:[fV(q.k), -fV(q.k)], msg:`Take the square root: ${MQx(`${fW(m)}² = ${fW(q.k)}`)}.` }] })],
    why:why(SOL(`${MQx(`${fW(m)}² = ${fW(q.k)}`)} and ${MQx(`(${fW(fN(m))})² = ${fW(q.k)}`)}, so ${MQx(`${xh(q.h)} = ${fW(m)}`)} or ${MQx(`${xh(q.h)} = ${fW(fN(m))}`)}.`)) });
  return withModel(it, q, "add");
}
function qMove(q){
  const d = dOf(q);
  const it = item({ cat:"cts-step", q:`First move the number to the right side.`, lines:[`<span class="qx">${MH(q.text)}</span>`, qLine(`x² ${tX(q.B)}`)],
    fields:[NUM(d, [{ v:q.C, msg:`${d.n > 0 ? "Add" : "Take"} ${MQx(fW(fAbs(d)))} ${d.n > 0 ? "to" : "from"} both sides: the right side becomes ${MQx(fW(d))}.` }])],
    why:why(SOL(`${d.n > 0 ? "Add" : "Take"} ${MQx(fW(fAbs(d)))} ${d.n > 0 ? "to" : "from"} both sides: ${MQx(`x² ${tX(q.B)} = ${fW(d)}`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* the answers, in any order */
function rootSlips(q){
  const out = [];
  if(q.sol.n === 2){
    out.push({ vals:q.sol.v.map(v => -v), msg:`To get ${MQx("x")} on its own, ${q.h.n > 0 ? "take" : "add"} ${MQx(fW(fAbs(q.h)))} ${q.h.n > 0 ? "away from" : "to"} both sides: ${MQx(ansLine(q))}.` });
    const d = fV(dOf(q)), hv = fV(q.h);
    if(d >= 0) out.push({ vals:[-hv + Math.sqrt(d), -hv - Math.sqrt(d)], msg:`Add the corner, ${MQx(fW(q.h2))}, to the right side too: ${MQx(`(${xh(q.h)})² = ${fW(q.k)}`)}.` });
  }
  return out;
}
function qSolve(q, stop){
  const f = ROOTS(q, { slips:rootSlips(q) });
  const it = item({ cat:q.a !== 1 ? "cts-lead" : "cts-solve", q:`Solve by completing the square.${q.sol.surd ? " Leave the answers exact." : ""}`, lines:[`<span class="qx">${MH(q.text)}</span>`, `@F0@`],
    fields:[f], why:why(solveWhy(q)) });
  return withModel(it, q, stop || "corner");
}
/* how many solutions? */
function qHowMany(q){
  const n = q.sol.n;
  const opts = [{ h:`Two solutions`, ok:n === 2 }, { h:`One solution`, ok:n === 1 }, { h:`No real solutions`, ok:n === 0 }];
  const it = item({ cat:"cts-roots", q:`Complete the square. How many real solutions does ${MQx(q.text)} have?`, mc:opts, why:why(solveWhy(q)) });
  return withModel(it, q, "corner");
}
/* which is a solution? */
function qCheckSol(q){
  const r = pick(q.sol.v.filter(v => Number.isInteger(v)));
  const isRoot = v => q.sol.v.some(w => Math.abs(w - v) < 1e-9);
  const pool = [-r, r + 1, r - 1, -fV(q.h), fV(q.h), r + 2].filter(v => Number.isInteger(v) && !isRoot(v));
  const ds = [...new Set(pool)].slice(0, 3);
  const opts = [{ h:MQx(`x = ${nfmt(r)}`), ok:true }].concat(ds.map(v => ({ h:MQx(`x = ${nfmt(v)}`) })));
  const it = item({ cat:"cts-check", q:`Which of these is a solution of ${MQx(q.text)}?`, mc:shuffle(opts),
    why:why(SOL(`${solveWhy(q)} Check ${MQx(`x = ${nfmt(r)}`)}: ${MQx(subW(q, r))} ✓.`)) });
  return withModel(it, q, "L");
}
/* put a number in: x² + 6x = 16 at x = 2 → 2² + 6 × 2 = 16 */
function subW(q, v){
  const p = v < 0 ? `(${nfmt(v)})` : nfmt(v), A = q.a === 1 ? "" : `${q.a} × `;
  const bt = q.b ? ` ${q.b < 0 ? "−" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b) + " × "}${p}` : "";
  if(q.form === "zero") return `${A}${p}² ${bt.trim()}${cTerm(q.c)} = 0`.replace("  ", " ");
  return `${A}${p}²${bt} = ${nfmt(-q.c)}`;
}
/* spot the mistake (solving) */
function qMistakeSolve(q, kind){
  const name = who();
  const d = dOf(q), m = q.sq ? fW(q.sq) : rootW(q.k);
  const W1 = {
    one:[`(${xh(q.h)})² = ${fW(q.k)}`, `${xh(q.h)} = ${m}, so x = ${q.sol.w[0]}`],
    side:[`(${xh(q.h)})² = ${fW(d)}`],
    sign:[`(${xh(q.h)})² = ${fW(q.k)}`, `${xh(q.h)} = ±${m}, so x = ${q.sq ? fW(fA(q.sq, q.h)) : "?"} or x = ${q.sq ? fW(fS(fN(q.sq), fN(q.h))) : "?"}`],
    div:[`(${xh(q.h)})² = ${fW(fA(Fr(-q.c), q.h2))}`]
  };
  const D = {
    one:`${MQx(xh(q.h))} could also be ${MQx("−" + m)}: there's a second answer.`,
    side:`The ${MQx(fW(q.h2))} was added to the left side only.`,
    sign:`To get ${MQx("x")} on its own, ${q.h.n > 0 ? "take away" : "add"} ${MQx(fW(fAbs(q.h)))}: the signs are wrong.`,
    div:`Every term had to be divided by ${MQx(nfmt(q.a))} first.`,
    half:`The corner should be ${MQx(fW(fAbs(q.B)))}, not ${MQx(fW(q.h2))}.`,
    none:`Nothing: it's right.`
  };
  if(kind === "div" && q.a === 1) kind = "side";
  const lines = W1[kind].map(s => `<span class="nw">${MH(s)}</span>`).join("<br>");
  const pool = Object.keys(D).filter(k => k !== kind && k !== "div" && (k !== "sign" || q.sq));
  const opts = [{ h:D[kind], ok:true }].concat(shuffle(pool).slice(0, 3).map(k => ({ h:D[k], none:k === "none" })));
  const it = item({ cat:"cts-mistake", q:`${name} solved ${MQx(q.text)}:`, working:lines, ask:`What went wrong?`, mc:shuffle(opts), why:why(solveWhy(q)) });
  return withModel(it, q, kind === "div" ? null : "corner", kind === "div" ? { after:true } : null);
}
/* a ≠ 1: divide every term first */
function qDivide(q){
  const it = item({ cat:"cts-lead", q:`A square needs one ${MQx("x²")}. Divide every term by ${MQx(nfmt(q.a))}.`, lines:[`<span class="qx">${MH(q.text)}</span>`, `<span class="lab">becomes</span>@F0@`],
    fields:[FRAME(["x² ", BX(q.B, [{ v:Fr(q.b), msg:`Divide the ${MQx("x")} term by ${MQx(nfmt(q.a))} too.` }], true), "x ", BX(q.C, [{ v:Fr(q.c), msg:`Divide the number by ${MQx(nfmt(q.a))} too.` }], true), " = 0"])],
    why:why(SOL(`${MQx(`${q.text}`)}: divide every term by ${MQx(nfmt(q.a))}: ${MQx(`x² ${tX(q.B)} ${sgnW(q.C)} = 0`)}.`)) });
  return withModel(it, q, null, { after:true });
}
/* in context: a rectangle; a number */
function qContext(kind){
  let q, it;
  for(let t = 0; t < 200; t++){
    const w = rnd(2, 9), p = 2 * rnd(1, 5);
    q = Q2(1, p, -w * (w + p), "move");
    if(q && !USED.has("ctx" + q.b + q.c)){ USED.add("ctx" + q.b + q.c); break; }
  }
  const w = q.sol.v.find(v => v > 0), neg = q.sol.v.find(v => v < 0), p = q.b, A = -q.c;
  if(kind === "rect"){
    it = item({ cat:"cts-context", q:`A rectangle is ${p} m longer than it is wide, and its area is ${A} m². Its width is ${MQx("x")} m, so ${MQx(`x(x + ${p}) = ${A}`)}: ${MQx(q.text)}. Find the width.`,
      lines:[`<span class="lab">width</span><span class="eqS">=</span>@F0@<span class="unitW">m</span>`],
      fields:[NUM(Fr(w), [{ v:Fr(neg), msg:`That answers the equation, but a width can't be negative: the other answer is the width.` }, { v:Fr(w + p), msg:`That's the length: the width is ${p} m less.` }])],
      why:why(SOL(`${solveWhy(q)} A width can't be negative, so the width is ${MQx(nfmt(w))} m (and the length ${MQx(nfmt(w + p))} m: ${MQx(`${w} × ${w + p} = ${A}`)}).`)) });
  } else {
    const name = who();
    it = item({ cat:"cts-context", q:`${name} thinks of a positive number. Its square, plus ${p} times the number, is ${A}. What is the number?`,
      lines:[`<span class="lab">the number</span><span class="eqS">=</span>@F0@`],
      fields:[NUM(Fr(w), [{ v:Fr(neg), msg:`That solves ${MQx(q.text)}, but the number is positive.` }])],
      why:why(SOL(`${MQx(q.text)}. ${solveWhy(q)} The number is positive: ${MQx(nfmt(w))}.`)) });
  }
  return withModel(it, q, "add");
}
/* Mixed, Spicy: the proof of the quadratic formula */
function qProof(kind){
  const q = makeProof();
  let it;
  if(kind === "add"){
    it = item({ cat:"cts-proof", q:`Proving the quadratic formula: ${MQx("ax² + bx + c = 0")} becomes ${MQx(`x² + ${F("b", "a")}x = −${F("c", "a")}`)}.`, ask:`What is added to both sides to complete the square?`,
      mc:shuffle([{ h:MQx(`(${F("b", "2a")})²`), ok:true }, { h:MQx(`(${F("b", "a")})²`) }, { h:MQx(F("b", "2a")) }, { h:MQx(F("b²", "2a")) }]),
      why:why(SOL(`Half of ${MQx(F("b", "a"))} is ${MQx(F("b", "2a"))}: the corner is ${MQx(`(${F("b", "2a")})² = ${F("b²", "4a²")}`)}, added to both sides.`)) });
    return withModel(it, q, "halve");
  }
  it = item({ cat:"cts-proof", q:`Proving the quadratic formula:`, working:`<span class="nw">${MH(`(x + ${F("b", "2a")})² = ${F("b² − 4ac", "4a²")}`)}</span>`, ask:`Which line comes next?`,
    mc:shuffle([{ h:MQx(`x + ${F("b", "2a")} = ±${F(R("b² − 4ac"), "2a")}`), ok:true }, { h:MQx(`x + ${F("b", "2a")} = ${F(R("b² − 4ac"), "2a")}`) },
      { h:MQx(`x + ${F("b", "2a")} = ±${F(R("b² − 4ac"), "4a²")}`) }, { h:MQx(`x = ±${F(R("b² − 4ac"), "2a")}`) }]),
    why:why(SOL(`Two squares are equal, so their sides are equal or opposite: the square root of both sides, ${MQx("±")}. ${MQx(`${R("4a²")} = 2a`)}. Then take ${MQx(F("b", "2a"))} away: ${MQx(`x = ${F(`−b ± ${R("b² − 4ac")}`, "2a")}`)}.`)) });
  return withModel(it, q, "one");
}
/* Mixed, Spicy: the discriminant */
function qDisc(q){
  const D = q.b * q.b - 4 * q.a * q.c, n = q.sol.n;
  const opts = [{ h:`Two solutions`, ok:n === 2 }, { h:`One solution`, ok:n === 1 }, { h:`No real solutions`, ok:n === 0 }];
  const it = item({ cat:"cts-roots", q:`Use ${MQx("b² − 4ac")} to decide how many real solutions ${MQx(`${quadW(q.a, q.b, q.c)} = 0`)} has.`, mc:opts,
    why:why(SOL(`${MQx(`b² − 4ac = ${q.b < 0 ? "(" + nfmt(q.b) + ")" : nfmt(q.b)}² − 4 × ${nfmt(q.a)} × ${q.c < 0 ? "(" + nfmt(q.c) + ")" : nfmt(q.c)} = ${nfmt(D)}`)}: ${D > 0 ? "positive, two solutions" : D === 0 ? "zero, one solution" : "negative, no real solutions"}. It is the square on the right, ${MQx(`(${xh(q.h)})² = ${fW(q.k)}`)}, times ${MQx(nfmt(4 * q.a * q.a))}.`)) });
  return withModel(it, q, "corner");
}

/* =====================================================================
   THE PAPERS
   ===================================================================== */
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" },
  mild:{ name:"Mild", ico:"🍃" },
  medium:{ name:"Medium", ico:"🌶️" },
  spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  form:{
    sweet:"Positive areas, even x terms: halve 10x, the corner that completes x² + 8x, x² + 8x + 16 = (x + 4)², the corner filled from the ones, expand to check. The model is beside you.",
    mild:"Bigger numbers and halves (x² + 5x): completed square form in boxes, spot the mistake, the missing number, the smallest value. The model is beside you.",
    medium:"Negative examples: x² − 8x + 5 and too few ones to fill the corner. Type the completed square form; the turning point. The model on request.",
    spicy:"a ≠ 1 (2x² + 12x + 5), halves with negatives, why x² − 6x + 13 is always positive, working backwards, the turning point. The model on request."
  },
  solve:{
    sweet:"Positive areas: x² + 6x = 16. Add the corner to both sides, (x + 3)² = 25, x + 3 = ±5, then both answers. The model is beside you.",
    mild:"x² + 10x − 11 = 0: move the number first. Bigger numbers, odd x terms, spot the mistake, which is a solution. The model is beside you.",
    medium:"Negative examples (x² − 6x + 8 = 0), exact surd answers like −3 ± √5, a square that is negative, one solution. The model on request.",
    spicy:"a ≠ 1 (divide first), surds over 2, a rectangle's width, a number puzzle, one answer or none, spot the mistake. The model on request."
  },
  mix:{
    sweet:"Both: the corner, completed square form in boxes, add the corner to both sides, x + 3 = ±5, both answers. The model is beside you.",
    mild:"Halves, completed square form, the smallest value, solving from = 0, spot the mistake, which is a solution. The model is beside you.",
    medium:"Negative examples in both: typed completed square forms, the turning point, surd answers, how many solutions. The model on request.",
    spicy:"a ≠ 1 in both, the proof of the quadratic formula, the discriminant, a rectangle's width, why it is always positive. The model on request."
  }
};
const posF = q => !q.neg;
const negF = q => q.neg;
const wholeRoots = q => q.sol.v.every(v => Number.isInteger(Math.round(v * 1e9) / 1e9));
const sqK = q => !!q.sq && q.k.n > 0;
function paperForm(lv){
  if(lv === "sweet") return [
    () => qHalf(F1(FM.pos(1, 6), posF)),
    () => qCorner(F1(FM.pos(1, 6), posF)),
    () => qIdentity(F1(FM.pos(1, 6), posF)),
    () => qFormBox(F1(FM.pos(1, 5), posF), "corner"),
    () => qFormBox(F1(FM.pos(2, 6), posF), "corner"),
    () => qIdentity(F1(FM.pos(4, 8), posF)),
    () => qExpand(F1(FM.pos(1, 6), posF)),
    () => qWhichForm(F1(FM.pos(1, 6), posF)),
    () => qFormBox(F1(FM.pos(3, 7), posF), "corner"),
    () => qCorner(F1(FM.pos(5, 9), posF))
  ];
  if(lv === "mild") return [
    () => qIdentity(F1(FM.posOdd(1, 5), posF)),
    () => qFormBox(F1(FM.pos(4, 10), posF), "L"),
    () => qFormBox(F1(FM.pos(2, 8), posF), "L"),
    () => qMistakeForm(F1(FM.pos(2, 7), posF), pick(["nohalf", "forgot", "added"])),
    () => qMissingC(F1(FM.pos(2, 9), posF)),
    () => qFormBox(F1(FM.posOdd(1, 5), posF), "L"),
    () => qExpand(F1(FM.pos(3, 9), posF)),
    () => qMin(F1(FM.pos(2, 8), posF)),
    () => qCorner(F1(FM.posOdd(2, 6), posF)),
    () => qFormBox(F1(FM.pos(6, 10), posF), "L")
  ];
  if(lv === "medium") return [
    () => qFormT(F1(FM.negx(1, 6), q => q.neg && q.b < 0)),
    () => qFormT(F1(FM.few(2, 6), q => q.neg && q.b > 0)),
    () => qFormT(F1(FM.posOdd(1, 6), posF)),
    () => qWhichForm(F1(FM.negx(2, 7), q => q.b < 0)),
    () => qMin(F1(FM.negx(1, 7), q => q.b < 0)),
    () => qMistakeForm(F1(FM.negx(2, 7), q => q.b < 0), pick(["sign", "forgot", "added"])),
    () => qIdentity(F1(FM.negx(2, 9), q => q.b < 0), true),
    () => qFormT(F1(FM.negx(4, 9), q => q.b < 0)),
    () => qVertex(F1(FM.few(2, 7), q => q.neg)),
    () => qExpand(F1(FM.negx(1, 6), q => q.b < 0 && q.c > 0), true)
  ];
  return [
    () => qFormT(F1(FM.lead(false), q => q.a !== 1)),
    () => qFormT(F1(FM.lead(true), q => q.a !== 1 && q.b < 0)),
    () => qPositive(F1(FM.negx(2, 8), q => q.b < 0 && q.qv.n > 0 && q.c > 0)),
    () => qVertex(F1(FM.lead(true), q => q.a !== 1)),
    () => qMin(F1(FM.negx(1, 5, true), q => q.b < 0)),
    () => qMistakeForm(F1(FM.lead(false), q => q.a !== 1), "lead"),
    () => qBack(F1(FM.negx(2, 8), q => q.b < 0)),
    () => qFormT(F1(FM.negx(2, 7, true), q => q.b < 0)),
    () => qWhichForm(F1(FM.lead(true), q => q.a !== 1)),
    () => qFormT(F1(FM.few(1, 6, true), q => q.neg))
  ];
}
function paperSolve(lv){
  if(lv === "sweet") return [
    () => qAddBoth(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qSquareEq(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qRootStep(F1(SV.pos("move", 10), q => !q.neg && sqK(q))),
    () => qSolve(F1(SV.pos("move", 9), q => !q.neg && Math.abs(q.b) <= 10), "read"),
    () => qSolve(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12), "read"),
    () => qAddBoth(F1(SV.pos("move", 12), q => !q.neg && q.b >= 8)),
    () => qSquareEq(F1(SV.pos("move", 12), q => !q.neg)),
    () => qCheckSol(F1(SV.pos("move", 10), q => !q.neg)),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read"),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read")
  ];
  if(lv === "mild") return [
    () => qMove(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 14), q => !q.neg), "add"),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add"),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), "one"),
    () => qSquareEq(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 13, false), q => !q.neg && q.b % 2 !== 0), "add"),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), "side"),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add"),
    () => qCheckSol(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("move", 13, false), q => !q.neg && q.b % 2 !== 0), "add")
  ];
  if(lv === "medium") return [
    () => qSolve(F1(SV.negW(pick(["zero", "move"])), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.negW("zero"), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0)),
    () => qHowMany(F1(SV.none(false), q => q.sol.n === 0)),
    () => qSquareEq(F1(SV.negW("move"), q => q.neg && q.b < 0), true),
    () => qSolve(F1(SV.surd(pick([true, false])), q => !!q.sol.surd)),
    () => qHowMany(F1(SV.one(), q => q.sol.n === 1)),
    () => qMistakeSolve(F1(SV.negW("move"), q => q.b < 0 && !!q.sq), "sign"),
    () => qSolve(F1(SV.surd(false, true), q => !!q.sol.surd))
  ];
  return [
    () => qDivide(F1(SV.lead(false), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(false), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(true), q => q.a !== 1 && !!q.sol.surd)),
    () => qContext("rect"),
    () => qSolve(F1(SV.one(), q => q.sol.n === 1)),
    () => qHowMany(F1(SV.none(true), q => q.sol.n === 0)),
    () => qSolve(F1(SV.surd(true, true), q => !!q.sol.surd)),
    () => qContext("num"),
    () => qMistakeSolve(F1(SV.lead(false), q => q.a !== 1 && !!q.sq), "div"),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0))
  ];
}
function paperMix(lv){
  if(lv === "sweet") return [
    () => qCorner(F1(FM.pos(1, 6), posF)),
    () => qIdentity(F1(FM.pos(2, 7), posF)),
    () => qFormBox(F1(FM.pos(1, 5), posF), "corner"),
    () => qAddBoth(F1(SV.pos("move", 10), q => !q.neg && Math.abs(q.b) <= 12)),
    () => qFormBox(F1(FM.pos(2, 7), posF), "corner"),
    () => qSquareEq(F1(SV.pos("move", 10), q => !q.neg)),
    () => qRootStep(F1(SV.pos("move", 10), q => !q.neg && sqK(q))),
    () => qSolve(F1(SV.pos("move", 10), q => !q.neg), "read"),
    () => qWhichForm(F1(FM.pos(1, 6), posF)),
    () => qSolve(F1(SV.pos("move", 12), q => !q.neg), "read")
  ];
  if(lv === "mild") return [
    () => qIdentity(F1(FM.posOdd(1, 5), posF)),
    () => qFormBox(F1(FM.pos(3, 9), posF), "L"),
    () => qMove(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qMistakeForm(F1(FM.pos(2, 7), posF), pick(["nohalf", "forgot", "added"])),
    () => qSolve(F1(SV.pos("zero", 14), q => !q.neg), "add"),
    () => qMin(F1(FM.pos(2, 8), posF)),
    () => qMistakeSolve(F1(SV.pos("move", 12), q => !q.neg), pick(["one", "side"])),
    () => qFormBox(F1(FM.posOdd(1, 5), posF), "L"),
    () => qCheckSol(F1(SV.pos("zero", 14), q => !q.neg)),
    () => qSolve(F1(SV.pos("zero", 16), q => !q.neg), "add")
  ];
  if(lv === "medium") return [
    () => qFormT(F1(FM.negx(1, 6), q => q.neg && q.b < 0)),
    () => qSolve(F1(SV.negW("zero"), q => q.neg && q.b < 0)),
    () => qFormT(F1(FM.few(2, 6), q => q.neg && q.b > 0)),
    () => qSolve(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qVertex(F1(FM.negx(1, 7), q => q.b < 0)),
    () => qHowMany(F1(SV.none(false), q => q.sol.n === 0)),
    () => qWhichForm(F1(FM.negx(2, 7), q => q.b < 0)),
    () => qSolve(F1(SV.surd(true), q => !!q.sol.surd && q.b < 0)),
    () => qMistakeSolve(F1(SV.negW("move"), q => q.b < 0 && !!q.sq), "sign"),
    () => qMin(F1(FM.few(2, 6), q => q.neg))
  ];
  return [
    () => qFormT(F1(FM.lead(true), q => q.a !== 1)),
    () => qSolve(F1(SV.lead(true), q => q.a !== 1 && !!q.sol.surd)),
    () => qProof("add"),
    () => qDisc(F1(SV.none(true), q => q.sol.n === 0)),
    () => qContext("rect"),
    () => qProof("next"),
    () => qPositive(F1(FM.negx(2, 8), q => q.b < 0 && q.qv.n > 0 && q.c > 0)),
    () => qSolve(F1(SV.surd(true, true), q => !!q.sol.surd)),
    () => qDisc(F1(SV.surd(false), q => !!q.sol.surd)),
    () => qBack(F1(FM.negx(2, 8), q => q.b < 0))
  ];
}
function buildPaper(lv, scope){
  scope = scope || CFG.scope;
  USED = new Set(); lastNames = []; UIDQ = 0;
  const gens = scope === "form" ? paperForm(lv) : scope === "solve" ? paperSolve(lv) : paperMix(lv);
  return gens.map(g => g());
}

/* =====================================================================
   THE MODEL: the tool's board for this question, stopped short of the answer
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
/* gated: the gate covers the board (on request and not asked for yet, or a board that would give the answer away) */
const gated = it => !!(it && it.mq && !it.settled && (it.after || (onRequest() && !it.modelOpen)));
function quizSteps(){
  S.set.tab = S.q.tab; S.set.neg = !!S.q.neg; S.set.minstep = !!(MQ && MQ.minstep);
  buildSteps();
}
function limitStep(){
  if(!MQ || !MQ.mq || !S.q) return 1;
  if(MQ.settled) return lastStep();
  const i = MQ.stop ? IDX[MQ.stop] : null;
  return i == null ? lastStep() : Math.max(1, i);
}
/* a wrong first answer plays the model to the answer */
function ansStep(){
  const i = IDX[ansStepId()];
  return i == null ? lastStep() : i;
}
function keepModel(){ if(MQ && MQ.mq){ MQ.V = Object.assign({}, S.V); MQ.mStep = S.step; MQ.negMode = S.set.negMode; } }
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ !== it) keepModel();
  MQ = it; S.tw = null; S.vary = null; S.drag = null;
  if(!it || !it.mq){ S.q = null; ST = []; IDX = {}; return; }
  S.q = it.mq;
  if(it.negMode) S.set.negMode = it.negMode;
  quizSteps();
  if(it.V) S.V = Object.assign({}, it.V);
  else { seedX(); it.V = Object.assign({}, S.V); }
  tlKey = ""; scaleKey = ""; SC = null; hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
/* the board in real pixels. The tool's layout() with the page around its board left out (no statement above it here):
   the same margins, the same scale rule (the whole story measured once, so the board never zooms between steps). */
function modelLayout(){
  const wrap = $("boardWrap");
  const Wd = Math.max(260, wrap.clientWidth), Hd = Math.max(220, wrap.clientHeight);
  const fs = clamp(Math.min(Wd / 40, Hd / 24), 12, 20);
  const q = S.q, top = fs * .2;
  const xhL = q.tab === 3 ? `x + ${F("b", "2a")}` : W.xh || "x + 1";
  const ml = fs * Math.max(4.2, 2 + emW(xhL) * 1.02), mt = fs * 3.7, mr = fs * 1.6, mb = fs * (q.tab === 1 && S.set.minstep ? 2.3 : q.tab === 2 ? 1.9 : 1.2);
  let pillPx = 0;
  if(q.tab === 1 && q.a !== 1){ const ah2 = fW(fM(Fr(q.a), q.h2)); pillPx = fs * (2.8 + 1.3 * Math.max(emW(nfmt(q.c)) + 1, emW(sgnW(q.qv)), q.neg ? 0 : emW(`+ ${nfmt(q.c)} − ${ah2}`))); }
  const box = { x:fs * .6 + ml, y:top + mt, w:Math.max(80, Wd - fs * 1.2 - ml - mr - pillPx), h:Math.max(80, Hd - top - mt - mb) };
  G = { W:Wd, H:Hd, fs, fz:1, top, side:0, box };
  const sk = [q.uid, Wd, Hd, fs, box.w, box.h, ST.length, S.set.negMode].join("|");
  if(sk !== scaleKey || !SC){ scaleKey = sk; SC = scaleFor(box); }
  G.u = SC.u;
  G.ox = box.x - SC.x0 * SC.u + Math.max(0, (box.w - SC.w * SC.u) / 2);
  G.oy = box.y - SC.y0 * SC.u + Math.max(0, (box.h - SC.h * SC.u) / 2) * .35;
}
function drawBoard(){
  modelLayout();
  const key = [S.q.uid, G.W, G.H, G.fs, G.ox, G.oy, G.u, ST.length, xNow(), S.set.negMode].join("|");
  if(key !== tlKey){ tlKey = key; buildTL(); }
  renderBoard();
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function fitHint(){
  const h = $("bHint"), key = (S.q && S.q.uid) + "|" + ST.length + "|" + (MQ && MQ.settled) + "|" + S.set.negMode + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip} ${LOCK}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = Math.min(mx, 150) + "px";
}
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
const VIEW = { 1:"The area model", 2:"Equal areas", 3:"The proof" };
const canVary = () => !!S.q && !pinned() && S.step > 0 && !(S.q.tab === 3 && stepId(S.step) === "card") && ["pieces", "halve", "L", "corner", "add", "read", "back", "left", "min", "one", "root", "formula", "disc"].includes(stepId(S.step));
const negPieces = () => !!(S.q && S.q.neg && S.q.tab !== 3 && S.q.h.n < 0);
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  $("varyBtn").style.visibility = has && canVary() ? "" : "hidden";
  $("viewTag").textContent = !S.q ? "" : (S.q.neg ? "Negative example" : VIEW[S.q.tab] || "The model");
  $("viewTag").classList.toggle("neg", !!(S.q && S.q.neg));
  const ns = $("negSeg"); ns.hidden = !(has && negPieces());
  if(!ns.hidden) ns.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.nm === S.set.negMode)));
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked0 = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked0 ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked0 ? "Check your answer to see the rest of the model" : "Next step of the model";
  $("varyBtn").classList.toggle("on", !!S.vary);
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  if(g){
    const after = !!it.after;
    $("gateP").textContent = after ? "The picture for this one would give the answer away. It appears when you've checked your answer." : "Try it first. If you're stuck, the model can help: the area model, step by step.";
    $("gateBtn").hidden = after; $("gateSmall").hidden = after;
  }
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  panelHead(); renderHint();
  /* the head can wrap onto a second row (a long step name, the Take away | Negative pieces switch): the board gives up the room */
  const hh = $("boardCard").offsetHeight - $("boardWrap").offsetHeight;
  if(hh !== headH){ headH = hh; fitBoard(); }
  drawBoard();
  it.mStep = S.step;
}
let headH = 0;
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; afterStep(); }
    else busy = true;
  }
  if(S.vary) busy = true;
  if(MQ && MQ.mq && !gated(MQ)) paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; afterStep(); } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 2000 };
  wake();
}
/* the tool's rules for x around the smallest-value step */
function afterStep(){ if(S.q && stepId(S.step) !== "min" && !pinned()){ const r = xRange(); if(S.V.x < r.lo) S.V.x = r.lo + .013; } }
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.vary = null;
  S.step++; S.pr = 0;
  if(stepId(S.step) === "min") S.xMin0 = S.V.x;
  startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; afterStep(); paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.vary = null;
  if(stepId(S.step) === "min"){ const r = xRange(); if(S.V.x < r.lo || S.V.x > r.hi) S.V.x = S.xMin0 != null ? S.xMin0 : r.lo + .013; }
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium and Spicy: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq || it.after) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
/* Negative examples with a negative x term: the strips taken away inside the square, or joined on outside as negative pieces */
$("negSeg").addEventListener("click", e => {
  const b = e.target.closest("button[data-nm]"); if(!b || !S.q) return;
  if(S.set.negMode === b.dataset.nm) return;
  S.set.negMode = b.dataset.nm; if(MQ) MQ.negMode = S.set.negMode;
  S.tw = null; S.vary = null;
  const was = stepId(S.step);
  quizSteps(); seedX(); if(MQ) MQ.V = Object.assign({}, S.V);
  S.step = clamp(IDX[was] != null ? IDX[was] : S.step, 1, limitStep()); S.pr = 1;
  tlKey = ""; scaleKey = ""; SC = null; hintKey = "";
  paintModel();
});
/* vary: x sweeps longer and shorter on its own; every piece stretches with it (not when x is pinned at the answer) */
function xLims(){
  const r = xRange(), H = Hnum(), up = isUp(), hi = Math.min(r.hi, SC && SC.X ? SC.X : r.hi);
  if(stepId(S.step) === "min") return { lo:up ? -H : H, hi };
  return { lo:r.lo, hi };
}
function startVary(){
  if(!S.q || gated(MQ) || !G || !canVary()) return;
  if(S.vary){ S.vary = null; wake(); return; }
  const lim = xLims(), base = S.V.x, min = stepId(S.step) === "min";
  S.vary = min ? { t0:performance.now(), dur:3600, base, lo:lim.lo, hi:lim.hi, dir:-1 }
    : { t0:performance.now(), dur:3600, base, lo:lim.lo, hi:Math.min(lim.hi, base * 1.45 + .5), dir:base - lim.lo > (lim.hi - base) ? -1 : 1, amp:.85 };
  wake();
}
$("varyBtn").addEventListener("click", startVary);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});
/* drag x along the top edge (the tool's handle) */
const svgEl = $("board");
const live = () => !!(MQ && MQ.mq && S.q && !gated(MQ) && G);
function boardPt(e){ const r = svgEl.getBoundingClientRect(); return { x:(e.clientX - r.left) * G.W / r.width, y:(e.clientY - r.top) * G.H / r.height }; }
svgEl.addEventListener("pointerdown", e => {
  if(!live()) return;
  const h = e.target.closest && e.target.closest(".grab"); if(!h) return;
  e.preventDefault();
  S.vary = null;
  S.drag = { id:e.pointerId, min:stepId(S.step) === "min" };
  try { svgEl.setPointerCapture(e.pointerId); } catch(err){}
});
svgEl.addEventListener("pointermove", e => {
  if(!S.drag || !live()) return;
  const p = boardPt(e), lim = xLims(), H = Hnum(), up = isUp();
  let v = (p.x - G.ox) / G.u;
  if(S.drag.min){ v = up ? v - H : v + H; v = Math.round(v * 10) / 10; }
  S.V.x = clamp(v, lim.lo, lim.hi);
  S.dragged = true;
  paintModel();
});
const endDrag = () => { if(!S.drag) return; S.drag = null; if(MQ) MQ.V = Object.assign({}, S.V); paintModel(); };
svgEl.addEventListener("pointerup", endDrag);
svgEl.addEventListener("pointercancel", endDrag);

/* =====================================================================
   MARKING
   ===================================================================== */
const ROUNDED = "That's rounded: write it as a fraction, like 5/2 or −1/4.";
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readQ(raw);
  if(!v) return { invalid:/√|sqrt/i.test(String(raw)) ? "This answer doesn't need a square root: type a number." : "Type a number, like 9, −3 or 5/2." };
  if(fEq(v, f.ans)) return { ok:true };
  if(isDec(raw) && !terminates(f.ans) && Math.abs(fV(v) - fV(f.ans)) < .006) return { nudge:ROUNDED };
  const sl = (f.slips || []).find(x => x.v && fEq(x.v, v));
  if(sl) return { ok:false, why:sl.msg };
  if(fEq(fN(v), f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markFrame(f, s){
  const res = [];
  for(const tk of f.toks){
    if(tk.t !== "box") continue;
    const b = f.base + tk.i, raw = s.vals[b];
    if(empty(raw)) return { invalid:"Fill in every box." };
    let v = readQ(raw);
    if(!v) return { invalid:"Type a number in each box, like 3, −2 or 5/2." };
    if(tk.signed){
      const sg = s.sgn[b];
      if(!sg) return { invalid:"Choose + or − with the ± button." };
      if(v.n < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
      if(sg < 0) v = fN(v);
    }
    const ok = fEq(v, tk.ans);
    let why = null;
    if(!ok){
      if(isDec(raw) && !terminates(tk.ans) && Math.abs(fV(v) - fV(tk.ans)) < .006) return { nudge:ROUNDED };
      const sl = (tk.slips || []).find(x => x.v && fEq(x.v, v));
      if(sl) why = sl.msg; else if(fEq(fN(v), tk.ans)) why = "Check the sign.";
    }
    res.push({ b, ok, why });
  }
  res.forEach(r => { s.boxOk[r.b] = r.ok; });
  const ok = res.every(r => r.ok);
  return { ok, why:ok ? null : ((res.find(r => !r.ok && r.why) || {}).why || null) };
}
function markRoots(f, s){
  const typed = [];
  for(let j = 0; j < f.n; j++){
    const raw = s.vals[f.base + j];
    if(empty(raw)) return { invalid:f.n > 1 ? "Fill in both answers." : "Type your answer first." };
    const r = readRoot(raw);
    if(r.err) return { invalid:r.err };
    typed.push(r);
  }
  for(const t of typed){
    if(f.surd && !t.root && f.v.some(v => Math.abs(v - t.v) < .02)) return { nudge:"That's a decimal, rounded. Leave the answer exact, with a square root sign: like −3 + √5." };
    const sn = surdNudge(t);
    if(sn && f.v.some(v => Math.abs(v - t.v) < 1e-7)) return { nudge:sn };
  }
  const left = f.v.slice();
  const okEach = typed.map(t => { const k = left.findIndex(v => Math.abs(v - t.v) < 1e-7); if(k >= 0){ left.splice(k, 1); return true; } return false; });
  okEach.forEach((ok, j) => { s.boxOk[f.base + j] = ok; });
  if(okEach.every(Boolean)) return { ok:true };
  const tv = typed.map(t => t.v);
  const same = (A, B) => A.length === B.length && A.every(a => B.some(b => Math.abs(a - b) < 1e-7)) && B.every(b => A.some(a => Math.abs(a - b) < 1e-7));
  const sl = (f.slips || []).find(x => same(x.vals, tv));
  if(sl) return { ok:false, why:sl.msg };
  if(f.n === 2 && Math.abs(tv[0] - tv[1]) < 1e-7 && okEach.some(Boolean)) return { ok:false, why:"There are two answers: the square root can be + or −." };
  if(f.n === 2 && okEach.some(Boolean)) return { ok:false, why:"One of them is right." };
  return { ok:false };
}
function markExpr(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const ex = parsePoly(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || "That can't be read: type it like (x + 3)^2 + 2." };
  const sh = csfShape(ex.n), aw = f.a === 1 ? "" : f.a;
  if(pEq(ex.p, f.P)){
    if(sh.ok) return { ok:true };
    if(sh.why === "coef") return { nudge:`That's equal, but take ${f.a} out of the x terms first: write it as ${aw}(x + …)² + ….` };
    return { nudge:`That's equal, but it isn't in completed square form: write it as ${aw}(x + …)² + …, one square and a number.` };
  }
  const t = ahq(ex.p);
  if(!t) return { ok:false, why:`Completed square form still has an ${MQx("x²")} in it: ${aw}(x + …)² + ….` };
  if(!fEq(t.a, Fr(f.a))) return { ok:false, why:f.a === 1 ? `Expand yours: it has ${MQx(fW(t.a) + "x²")}, not ${MQx("x²")}.` : `The number in front of the bracket is the ${MQx(nfmt(f.a))} taken out of the ${MQx("x")} terms.` };
  if(!fEq(t.h, f.h)){
    if(fEq(t.h, f.B)) return { ok:false, why:`Halve the ${MQx("x")} term: half of ${MQx(fW(f.B))} is ${MQx(fW(f.h))}.` };
    if(fEq(t.h, fN(f.h))) return { ok:false, why:`Check the sign inside the bracket: ${MQx(`x² ${tX(f.B)}`)} comes from ${MQx(`(${xh(f.h)})²`)}.` };
    return { ok:false, why:`Check the number in the bracket: half of ${MQx(fW(f.B))}.` };
  }
  const c = Fr(f.c), ah2 = fM(Fr(f.a), fM(f.h, f.h));
  if(fEq(t.q, c)) return { ok:false, why:`The corner, ${MQx(fW(ah2))}, was added to make the square: take it away again.` };
  if(fEq(t.q, fA(c, ah2))) return { ok:false, why:`The corner is taken away, not added: ${MQx(`${nfmt(f.c)} − ${fW(ah2)}`)}.` };
  if(f.a !== 1 && fEq(t.q, fS(c, fM(f.h, f.h)))) return { ok:false, why:`The corner is inside the bracket, so it is multiplied by ${MQx(nfmt(f.a))}.` };
  return { ok:false, why:`The bracket is right; check the number on the end.` };
}
function markStep(it, s){
  if(s.t === "fields"){
    s.boxOk = {};
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "frame" ? markFrame(f, s) : f.t === "roots" ? markRoots(f, s) : markExpr(f, s.vals[f.base]));
    const inv = res.find(r => r.invalid); if(inv){ s.boxOk = null; return { invalid:inv.invalid }; }
    const nud = res.find(r => r.nudge); if(nud){ s.boxOk = null; return { nudge:nud.nudge }; }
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
const Q = { levelKey:null, items:[], i:0 };
const cur = () => Q.items[Q.i];
const lvl = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || it.after) return setPrompt("", "");
    const arr = `<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span>`;
    if(gated(it)) return setPrompt(`${arr}<span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`${arr}<span>${it.mq.tab === 3 ? "The model shows the proof on the area model: Show me if it helps." : it.mq.tab === 2 ? "The model keeps the two sides equal: Show me if it helps." : "Use the model if it helps: Show me, or drag the length of " + LV("x") + "."}</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
const boxCls = (s, b, i) => s.boxOk && s.boxOk[b] != null && s.marks ? (s.boxOk[b] ? " right" : " wrong") : markCls(s, i);
const sgnBtn = (s, b, locked) => { const sv = s.sgn[b]; return `<button class="sgn${sv ? " set" : ""}" type="button" data-sg="${b}"${locked ? " disabled" : ""} aria-label="Plus or minus">${sv === 1 ? "+" : sv === -1 ? "−" : "±"}</button>`; };
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${f.wide || !fInt(f.ans) ? " wide" : ""}${boxCls(s, f.base, i)}" data-v="${f.base}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "expr") return `<input class="cell expr${markCls(s, i)}" data-v="${f.base}" data-kind="expr" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "roots"){
    const box = j => `<input class="cell rt${f.surd ? " surd" : ""}${boxCls(s, f.base + j, i)}" data-v="${f.base + j}" data-kind="root" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base + j)}"${ro} aria-label="Answer ${j + 1}">`;
    const L = `<span class="qx">${MH(f.lhs)}</span><span class="eqS">=</span>`;
    let h = `<span class="rootsRow">${L}${box(0)}`;
    for(let j = 1; j < f.n; j++) h += `<span class="orW">or</span>${L}${box(j)}`;
    return h + `</span>`;
  }
  /* a frame: the maths printed, a box (and a ± button) where a number goes */
  return `<span class="frame">` + f.toks.map(tk => {
    if(tk.t === "p") return `<span class="fp">${MH(tk.s)}</span>`;
    const b = f.base + tk.i;
    return (tk.signed ? sgnBtn(s, b, locked) : "") + `<input class="cell fbx${tk.wide ? " wide" : ""}${boxCls(s, b, i)}" data-v="${b}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(b)}"${ro} aria-label="A box">`;
  }).join("") + `</span>`;
}
const fillF = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}${o.none ? " noneOpt" : ""}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fillF(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(locked) return h;
  const ex = s.fields.find(f => f.t === "expr"), rt = s.fields.find(f => f.t === "roots");
  if(ex){
    h += `<div class="preview" id="pv"></div><div class="keys">` + ["x", "²", "(", ")", "−", "/"].map(k => `<button type="button" class="kb" data-ins="${k}">${k === "x" ? LV("x") : k === "²" ? LV("x") + "²" : k}</button>`).join("")
      + `<span class="typeHint">Type it like <kbd>(x + 3)^2 + 2</kbd>${it.mq && it.mq.a !== 1 ? " or <kbd>2(x − 1)^2 − 5</kbd>" : ""}; a fraction like <kbd>5/2</kbd></span></div>`;
  } else if(rt){
    h += `<div class="preview" id="pv"></div><div class="keys">` + (rt.surd ? ["√", "(", ")", "−", "/"] : ["−", "/"]).map(k => `<button type="button" class="kb" data-ins="${k}"${k === "√" ? ' aria-label="Square root"' : ""}>${k === "√" ? `<span class="rad kbRad">${RADSVG}<span class="ri">&#8199;</span></span>` : k}</button>`).join("")
      + `<span class="typeHint">${rt.surd ? "Exact, with the √ key or sqrt: <kbd>−3 + sqrt5</kbd>, <kbd>(−5 + sqrt13)/2</kbd>" : rt.n > 1 ? "In either order" : "A whole number or a fraction, like <kbd>5/2</kbd>"}</span></div>`;
  } else if(s.fields.some(f => f.t === "frame" && f.toks.some(t => t.signed))){
    h += `<div class="typeHint">A number in each box${it.hint === "fr" ? " (a fraction like <kbd>5/2</kbd>)" : ""}. Press <b>±</b> to choose + or −.</div>`;
  } else if(it.hint === "fr" || s.fields.some(f => (f.t === "num" && !fInt(f.ans)) || (f.t === "frame" && f.toks.some(t => t.t === "box" && !fInt(t.ans))))){
    h += `<div class="typeHint">Type a fraction like <kbd>5/2</kbd> where it isn't a whole number.</div>`;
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
  $("qCard").querySelectorAll(".eqLine, .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
/* a typed answer, set out as maths as it is typed */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const ex = s.fields.find(x => x.t === "expr"), rt = s.fields.find(x => x.t === "roots");
  if(ex){
    const raw = s.vals[ex.base];
    if(empty(raw)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
    const r = parsePoly(raw);
    pv.innerHTML = r.err ? `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[r.err] || "?"}</span>` : `<span class="pvL">Reads as</span><span class="pvE">${polyH(raw)}</span>`;
    return;
  }
  if(rt){
    const parts = [];
    for(let j = 0; j < rt.n; j++){
      const raw = s.vals[rt.base + j];
      if(empty(raw)){ parts.push(`<span class="muted">…</span>`); continue; }
      const r = readRoot(raw);
      parts.push(r.err ? `<span class="bad">?</span>` : rootH(raw));
    }
    pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE">${MH(rt.lhs)} = ${parts.join(` <span class="orW">or</span> ${MH(rt.lhs)} = `)}</span>`;
  }
}
let lastInput = null;
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      const b = +inp.dataset.v;
      /* a sign typed into a box with a ± button moves onto the button */
      const sb = card.querySelector(`[data-sg="${b}"]`);
      if(sb){
        const m = inp.value.match(/^\s*([+\-−–])/);
        if(m){ s.sgn[b] = m[1] === "+" ? 1 : -1; inp.value = inp.value.replace(/^\s*[+\-−–]\s*/, ""); sb.textContent = s.sgn[b] > 0 ? "+" : "−"; sb.classList.add("set"); }
      }
      s.vals[b] = inp.value; card.querySelectorAll("input.right, input.wrong").forEach(x => x.classList.remove("right", "wrong"));
      if(inp.dataset.kind) preview();
    });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const all = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = all.indexOf(inp);
      const nextEmpty = all.slice(k + 1).find(x => empty(x.value));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => {
    const k = +b.dataset.sg; s.sgn[k] = s.sgn[k] === 1 ? -1 : 1;
    b.textContent = s.sgn[k] > 0 ? "+" : "−"; b.classList.add("set");
  }));
  card.querySelectorAll("[data-ins]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const inp = lastInput && card.contains(lastInput) && lastInput.dataset.kind ? lastInput : card.querySelector("input[data-kind]:not([readonly])"); if(!inp) return;
      const ins = b.dataset.ins === "²" ? "^2" : b.dataset.ins;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + ins + inp.value.slice(z);
      inp.focus(); inp.setSelectionRange(a + ins.length, a + ins.length);
      s.vals[+inp.dataset.v] = inp.value; preview();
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
  if(it.mq){
    if(MQ !== it) loadModel(it, true);
    quizSteps(); hintKey = ""; tlKey = "";
    if(!ok){ S.tw = null; S.step = ansStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
    else if(it.after || (onRequest() && !it.modelOpen)){ S.tw = null; S.step = it.after ? 1 : S.step; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  }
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
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 300, 620));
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
const CAT_NAMES = { "cts-half":"Halving the x term", "cts-corner":"The corner that completes the square", "cts-identity":"Perfect squares: x² + bx + (b/2)²",
  "cts-form":"Completed square form", "cts-check":"Checking: expanding and substituting", "cts-back":"Working backwards", "cts-min":"Smallest value and turning point",
  "cts-step":"A step of the method", "cts-solve":"Solving by completing the square", "cts-roots":"How many solutions", "cts-mistake":"Spot the mistake",
  "cts-lead":"When a ≠ 1", "cts-context":"In context", "cts-proof":"Proving the quadratic formula" };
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
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lvl();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lvl();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.title + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const Wv = innerWidth, Hv = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:Wv * (.15 + Math.random() * .7), y:-20 - Math.random() * Hv * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < Hv + 40) alive = true;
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
  keepModel(); MQ = null; S.set.negMode = "take";
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0;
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
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lvl().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
window.__CTQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markExpr, markFrame, markRoots, markNum,
  readQ, readRoot, parsePoly, csfShape, ahq, modelNext, modelBack, limitStep, ansStep, paintModel, modelTag, settle, loadModel, drawable,
  Q1, Q2, FM, SV, fresh, formWhy, solveWhy, csfW, ansLine,
  qHalf, qCorner, qIdentity, qFormBox, qFormT, qExpand, qWhichForm, qMistakeForm, qMissingC, qMin, qVertex, qPositive, qBack,
  qAddBoth, qSquareEq, qRootStep, qMove, qSolve, qHowMany, qCheckSol, qMistakeSolve, qDivide, qContext, qProof, qDisc,
  fV, fW, Fr, sols, derive, classify, PT,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
