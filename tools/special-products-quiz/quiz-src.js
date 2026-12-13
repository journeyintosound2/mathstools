/* =====================================================================
   SPECIAL PRODUCTS — STUDENT QUIZZES (2026-12-10)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/special-products-quiz/quiz-src.js + the teaching tool's
   maths, steps, scenes and board (tools/tool-shell/src/special-products.html),
   joined by tools/special-products-quiz/build.py. Fix the engine in the tool,
   then re-run build.py so the quiz draws exactly what the class saw.

   Three pages, one engine (window.SPQ.scope): Perfect squares (a ± b)² ·
   The difference of two squares (a + b)(a − b) · Mixed. Each runs Sweet to
   Spicy within its pattern.

   The card on the left is ONE question and ONE answer. The panel on the
   right is the TEACHING TOOL'S BOARD for that question and nothing else:
   the square cut into a², ab, ab and b², the strips taken away and the
   corner given back, the L turned into a rectangle, 103² as (100 + 3)².
   Before checking, the model stops short of the answer (the pieces named
   as a², ab, b² or as (2x)², 2 × 2x × 3, 3², never their values; when
   factorising the sides read "?") and after checking it unlocks (a wrong
   first answer plays it to the answer). Sweet and Mild have the model
   beside the question; Medium and Spicy have it on request, and opening it
   is recorded (model:n/total). Questions whose model would give the answer
   away (find a and b, a missing term, which pattern?) show it after the
   check. Questions the tool can't draw (powers of x², two brackets taken
   away, the identities used with numbers) have none.

   Answers: boxes at Sweet and Mild (the pronumerals printed, a box for each
   number; ± buttons where a sign is to be chosen; the brackets printed when
   factorising), typed from Medium (in any order; equal but not expanded or
   collected, or not a product, or not FULLY factorised, is a free nudge).
   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge, is free; Next on an unanswered
   question counts as wrong. The tempting mistakes (a² + b², (2x)² as 2x²,
   −b², a² + b² for (a + b)(a − b), the terms instead of their square roots)
   are named when they are made. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"special-products-mixed-student-quiz", title:"Special Products: Mixed", short:"Mixed", mastery:"special-products-mixed" }, window.SPQ || {});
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
const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);
const fxN = n => n < 0 ? "(" + minus(n) + ")" : String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, speed:1, settle:0,
  V:{ a:4.6, b:1.8, x:4.3, y:1.7 },
  probe:{ on:false, V:null, draw:null }, drag:null, dragged:false, vary:null, vote:null,
  rows:[], sel:-1, note:"",
  set:{ tab:1, use:{ 1:true, 2:true, 3:true }, kind:"mix", terms:"mix", miscon:true }
};
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — the tool passes its give-aways through HIDE
     lab:a, lab:b   the side labels (a and b ARE the answer when factorising)
     t:id, tip:id   a step's title and words (replaced by the item's own mask)
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(kind === "lab") return m.lab ? "?" : s;
  if((kind === "tip" || kind === "t") && m[kind] && m[kind][id] != null) return m[kind][id];
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS, SCENES AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   ALGEBRA FOR THE QUIZ: any number of letters, any powers
   A monomial is a key like "", "x", "x^2", "ab", "a^2b"; a polynomial is { key: coefficient }.
   (The tool's own polynomials are lists of { c, v }: mMul, pCollect, pStr…; these object
   polynomials are the quiz's, for reading what is typed: oAdd, oMul, oEq, oNeg, oAt.)
   ===================================================================== */
function keyOf(m){ return Object.keys(m).filter(l => m[l]).sort().map(l => l + (m[l] > 1 ? "^" + m[l] : "")).join(""); }
function keyMono(key){ const m = {}; (key.match(/[a-z](\^\d+)?/g) || []).forEach(t => { m[t[0]] = (m[t[0]] || 0) + (t.length > 1 ? +t.slice(2) : 1); }); return m; }
function keyMul(a, b){ const m = keyMono(a), n = keyMono(b); for(const l in n) m[l] = (m[l] || 0) + n[l]; return keyOf(m); }
const keyDeg = key => Object.values(keyMono(key)).reduce((s, v) => s + v, 0);
function pClean(P){ const o = {}; for(const k in P) if(P[k]) o[k] = P[k]; return o; }
function oAdd(A, B, s){ const o = Object.assign({}, A); for(const k in B) o[k] = (o[k] || 0) + (s == null ? 1 : s) * B[k]; return pClean(o); }
function oMul(A, B){ const o = {}; for(const a in A) for(const b in B){ const k = keyMul(a, b); o[k] = (o[k] || 0) + A[a] * B[b]; } return pClean(o); }
function oEq(A, B){ const a = pClean(A), b = pClean(B), ks = new Set([...Object.keys(a), ...Object.keys(b)]); for(const k of ks) if((a[k] || 0) !== (b[k] || 0)) return false; return true; }
const oNeg = A => oAdd({}, A, -1);
function oAt(A, vals){ let s = 0; for(const k in A){ const m = keyMono(k); let t = A[k]; for(const l in m) t *= Math.pow(vals[l], m[l]); s += t; } return s; }
function keyCmp(a, b){
  const d = keyDeg(b) - keyDeg(a); if(d) return d;
  const ma = keyMono(a), mb = keyMono(b), ls = [...new Set([...Object.keys(ma), ...Object.keys(mb)])].sort();
  for(const l of ls){ const x = (mb[l] || 0) - (ma[l] || 0); if(x) return x; }
  return 0;
}
const pKeys = P => Object.keys(pClean(P)).sort(keyCmp);
function monoH(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => LV(t[0]) + (t.length > 1 ? '<sup class="pw">' + t.slice(2) + "</sup>" : "")).join(""); }
function monoS(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => t[0] + (t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : "")).join(""); }
const kCls = key => { const d = keyDeg(key); return d >= 2 ? "k2" : d === 1 ? "k1" : "k0"; };
function bodyH(c, key){ const a = Math.abs(c); return (a === 1 && key ? "" : String(a)) + monoH(key); }
function bodyS(c, key){ const a = Math.abs(c); return (a === 1 && key ? "" : String(a)) + monoS(key); }
function termH(c, key, first, colour){
  const sg = first ? (c < 0 ? "−" : "") : `<span class="op">${c < 0 ? "−" : "+"}</span>`;
  const b = bodyH(c, key);
  return first ? `<span class="tm${colour ? " " + kCls(key) : ""}">${sg}${b}</span>` : `${sg}<span class="tm${colour ? " " + kCls(key) : ""}">${b}</span>`;
}
function termS(c, key, first){ return (first ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + bodyS(c, key); }
function pH(P, colour, keys){ const ks = keys || pKeys(P); return ks.length ? ks.map((k, i) => termH(P[k], k, i === 0, colour)).join("") : "0"; }
function pS(P, keys){ const ks = keys || pKeys(P); return ks.length ? ks.map((k, i) => termS(P[k], k, i === 0)).join("") : "0"; }
const tmP = (c, key) => ({ [key]:c });
const lettersOfP = P => [...new Set(Object.keys(P).join("").replace(/[^a-z]/g, "").split(""))].filter(Boolean).sort();
/* the content of a polynomial: the HCF of its terms (positive), as a term {c, k} */
function contentOf(P){
  const ks = pKeys(P); if(!ks.length) return { c:0, k:"" };
  let g = 0; ks.forEach(k => { g = gcd(g, P[k]); });
  const ms = ks.map(keyMono), m = {};
  Object.keys(ms[0]).forEach(l => { const e = Math.min(...ms.map(x => x[l] || 0)); if(e) m[l] = e; });
  return { c:g, k:keyOf(m) };
}
function pDivT(P, t){ const o = {}; for(const k in P){ const m = keyMono(k), n = keyMono(t.k); for(const l in n) m[l] -= n[l]; o[keyOf(m)] = P[k] / t.c; } return pClean(o); }

/* =====================================================================
   EXPRESSIONS WITH THEIR STRUCTURE: 3(2x + 5), (x + 3)(x − 2), (x − 4)², x(x + 2) + 3(x + 2)
   part = { s:±1, m:{c, k} (what is in front, c > 0), brs:[ [{c,k}, …], … ], sq }
   ===================================================================== */
function parseEx(src){
  let s = String(src == null ? "" : src).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "")
    .replace(/[\u{1D44E}-\u{1D467}ℎ]/gu, ch => ch === "ℎ" ? "h" : String.fromCharCode(97 + ch.codePointAt(0) - 0x1D44E))
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/\[/g, "(").replace(/\]/g, ")");
  if(!s) return { err:"empty" };
  if(/[^0-9a-z()+\-^]/.test(s)) return { err:"chars" };
  if(/[a-z]\d/.test(s)) return { err:"x2" };
  let i = 0;
  const peek = () => s[i];
  function num(){ const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : Number(s.slice(st, i)); }
  function term(){
    const st = i, n = num(); const m = {};
    while(i < s.length && /[a-z]/.test(s[i])){
      const l = s[i++]; let p = 1;
      if(peek() === "^"){ i++; const e = num(); if(e == null) return { err:"pow" }; p = e; }
      m[l] = (m[l] || 0) + p;
    }
    if(i === st) return null;
    if(peek() === "^") return { err:"pow" };
    return { c:n == null ? 1 : n, k:keyOf(m) };
  }
  function brk(){
    if(peek() !== "(") return null;
    i++;
    const ts = []; let first = true;
    while(i < s.length && peek() !== ")"){
      let sg = 1;
      if(peek() === "+" || peek() === "-"){ sg = peek() === "-" ? -1 : 1; i++; }
      else if(!first) return { err:"gap" };
      const t = term(); if(!t) return { err:"inner" }; if(t.err) return t;
      ts.push({ c:sg * t.c, k:t.k }); first = false;
    }
    if(peek() !== ")") return { err:"open" };
    i++;
    if(!ts.length) return { err:"inner" };
    return { F:ts };
  }
  const parts = [];
  while(i < s.length){
    let sg = 1;
    if(peek() === "+" || peek() === "-"){ sg = peek() === "-" ? -1 : 1; i++; }
    else if(parts.length) return { err:"gap" };
    const t = term(); if(t && t.err) return t;
    const brs = []; let sq = false;
    for(;;){
      const b = brk(); if(!b) break; if(b.err) return b;
      if(peek() === "^"){ i++; const e = num(); if(e == null || e < 2 || e > 4) return { err:"pow" }; for(let r = 0; r < e; r++) brs.push(r ? b.F.map(x => ({ c:x.c, k:x.k })) : b.F); sq = e === 2; }
      else brs.push(b.F);
      const t2 = term(); if(t2){ if(t2.err) return t2; return { err:"order" }; }
    }
    if(!t && !brs.length) return { err:"gap" };
    parts.push({ s:sg, m:t || { c:1, k:"" }, brs, sq });
  }
  if(!parts.length) return { err:"empty" };
  return { parts };
}
const bracketPoly = F => F.reduce((P, t) => oAdd(P, tmP(t.c, t.k)), {});
function partPoly(pt){ let P = tmP(pt.s * pt.m.c, pt.m.k); pt.brs.forEach(F => { P = oMul(P, bracketPoly(F)); }); return P; }
const exPoly = ex => ex.parts.reduce((P, pt) => oAdd(P, partPoly(pt)), {});
function bracketH(F){ return "(" + F.map((t, j) => termH(t.c, t.k, j === 0)).join("") + ")"; }
function bracketS(F){ return "(" + F.map((t, j) => termS(t.c, t.k, j === 0)).join("") + ")"; }
const sameF = (A, B) => A.length === B.length && A.every((t, j) => t.c === B[j].c && t.k === B[j].k);
/* brackets written as powers where they repeat: (x + 3)(x + 3) → (x + 3)² */
function brsGrouped(brs){
  const out = [];
  brs.forEach(F => { const g = out.find(o => sameF(o.F, F)); if(g) g.n++; else out.push({ F, n:1 }); });
  return out;
}
function partH(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : `<span class="op">${pt.s < 0 ? "−" : "+"}</span>`;
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyH(pt.m.c, pt.m.k);
  const brs = brsGrouped(pt.brs).map(g => bracketH(g.F) + (g.n > 1 ? `<sup class="pw">${g.n}</sup>` : "")).join("");
  return `${lead}<span class="nw">${mul}${brs}</span>`;
}
function partS(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : (pt.s < 0 ? " − " : " + ");
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyS(pt.m.c, pt.m.k);
  const brs = brsGrouped(pt.brs).map(g => bracketS(g.F) + (g.n > 1 ? (SUP[g.n] || "^" + g.n) : "")).join("");
  return lead + mul + brs;
}
const exH = ex => ex.parts.map(partH).join("");
const exS = ex => ex.parts.map(partS).join("");
const E_ = s => { const ex = parseEx(s); if(ex.err) throw new Error("bad expression " + s + " " + ex.err); return ex; };

/* =====================================================================
   FULLY FACTORISED? A product, every bracket with nothing in common, and
   no bracket that still factorises (a quadratic, or a quadratic in x²)
   ===================================================================== */
/* a bracket's quadratic shape: A u² + B u v + C v², or A u² + B u + C, with u (and v) letters or u = x² */
function quadShape(P){
  const ks = pKeys(P); if(ks.length < 2) return null;
  const ms = ks.map(keyMono), deg = ks.map(keyDeg), L = lettersOfP(P);
  if(L.length === 1){
    const l = L[0], ds = ms.map(m => m[l] || 0), top = Math.max(...ds);
    if(top === 2 || (top === 4 && ds.every(d => d % 2 === 0))){
      const h = top / 2, C3 = [0, 0, 0];
      for(let j = 0; j < ks.length; j++){ if(ds[j] % h) return null; C3[ds[j] / h] += P[ks[j]]; }
      return { A:C3[2], B:C3[1], C:C3[0], l, h };
    }
    return null;
  }
  if(L.length === 2 && deg.every(d => d === 2)){
    const [u, v] = L, C3 = [0, 0, 0];
    for(let j = 0; j < ks.length; j++){ const e = ms[j][u] || 0; C3[e] += P[ks[j]]; }
    return { A:C3[2], B:C3[1], C:C3[0], l:u, v };
  }
  return null;
}
function splits(A, B, C){
  if(A < 0){ A = -A; B = -B; C = -C; }
  const D = B * B - 4 * A * C; if(D < 0) return false;
  const r = Math.round(Math.sqrt(D)); return r * r === D;
}
/* why an answer that is equal to the area is still not right, or null */
function notFully(ex){
  const isProd = ex.parts.length === 1;
  if(!isProd) return { kind:"sum", msg:"That's equal to it, but it's still a sum. Factorising writes it as ONE product, like 3(2x + 5) or (x + 2)(x + 3)." };
  const pt = ex.parts[0];
  /* single-term brackets are just numbers in front */
  const brs = pt.brs.filter(F => F.length > 1);
  if(!brs.length) return { kind:"none", msg:"That's equal to it, but nothing has been factorised: write it as a product with brackets." };
  for(const F of brs){
    const Pb = bracketPoly(F), ct = contentOf(Pb);
    if(ct.c > 1 || ct.k){
      const t = ct.k ? bodyH(ct.c, ct.k) : String(ct.c);
      return { kind:"cf", msg:`That's equal to it, but not FULLY factorised: ${bracketH(F)} still has ${t} in every term. Take it out to the front too.` };
    }
    const sh = quadShape(Pb);
    if(sh && sh.A && sh.C && splits(sh.A, sh.B, sh.C)){
      return { kind:"more", msg:`That's equal to it, but not FULLY factorised: ${bracketH(F)} factorises again.` };
    }
  }
  return null;
}

/* =====================================================================
   READING A WRONG ANSWER BACK: expand it, and say what is off
   ===================================================================== */
const termsH = P => pH(P, true);
function linPair(F, l){
  /* a bracket ax + b in the letter l: {a, b} */
  if(F.length > 2) return null;
  let a = 0, b = 0;
  for(const t of F){ if(t.k === l) a += t.c; else if(t.k === "") b += t.c; else return null; }
  return a ? { a, b } : null;
}
function explainWrong(ex, P, l, areaH){
  const Q = exPoly(ex);
  let msg = `Expand yours: ${exH(ex)} = ${termsH(Q)}. It should come to ${areaH ? areaH + " = " + termsH(P) : termsH(P)}.`;
  if(ex.parts.length !== 1 || !l) return msg;
  const pt = ex.parts[0], brs = pt.brs.filter(F => F.length > 1);
  const k = pt.s * pt.m.c;
  if(brs.length === 2 && !pt.m.k){
    const u = linPair(brs[0], l), v = linPair(brs[1], l), A = P[l + "^2"] || 0, B = P[l] || 0, C = P[""] || 0;
    if(u && v && Object.keys(P).every(key => ["", l, l + "^2"].includes(key))){
      const a2 = k * u.a * v.a, c2 = k * u.b * v.b, b2 = k * (u.a * v.b + u.b * v.a);
      const endsOk = a2 === A && c2 === C;
      if(endsOk && b2 !== B){
        if(b2 === -B) return msg + ` The ends are right but the middle has the wrong sign: check the signs in the brackets.`;
        if(A === 1 && k === 1) return msg + ` ${minus(u.b)} × ${fxN(v.b)} = ${minus(C)} ✓, but ${minus(u.b)} + ${fxN(v.b)} = ${minus(u.b + v.b)}, not ${minus(B)}: the two numbers must MULTIPLY to ${minus(C)} and ADD to ${minus(B)}.`;
        return msg + ` The first terms and the last terms are right, but the middle is ${termH(b2, l, true)}, not ${termH(B, l, true)}: try the numbers the other way round, or another pair.`;
      }
      if(!endsOk && b2 === B && A === 1 && k === 1) return msg + ` ${minus(u.b)} + ${fxN(v.b)} = ${minus(B)} ✓, but ${minus(u.b)} × ${fxN(v.b)} = ${minus(u.b * v.b)}, not ${minus(C)}.`;
      if(a2 !== A && A !== 1) return msg + ` The ${monoH(l + "^2")} term needs ${A}${monoH(l + "^2")}: ${k !== 1 ? "the number in front and " : ""}the ${LV(l)} terms must multiply to ${A}${monoH(l + "^2")}.`;
    }
  }
  if(brs.length === 1 && brs[0].length >= 2){
    /* a common factor: did every term get divided? */
    const front = { c:k, k:pt.m.k }, F = brs[0];
    const ks = pKeys(P), backs = ks.map(key => { const m = keyMono(key), n = keyMono(front.k); for(const x in n) m[x] -= n[x]; return { c:P[key] / front.c, k:keyOf(m), ok:Object.values(m).every(e => e >= 0) && Number.isInteger(P[key] / front.c) }; });
    if(backs.every(b => b.ok) && F.length === backs.length){
      const bad = F.filter(t => !backs.some(b => b.c === t.c && b.k === t.k));
      if(bad.length) return msg + ` Divide EVERY term by ${front.c < 0 ? "(" + termH(front.c, front.k, true) + ")" : termH(front.c, front.k, true)}: ${ks.map((key, j) => `${termH(P[key], key, true)} ÷ ${front.c < 0 ? "(" + termH(front.c, front.k, true) + ")" : termH(front.c, front.k, true)} = ${termH(backs[j].c, backs[j].k, true)}`).join(", ")}.`;
    }
  }
  return msg;
}

/* =====================================================================
   THE TOOL'S TERMS ON THE CARD
   ===================================================================== */
/* a polynomial of the tool ([{c, v}]) as the quiz's object polynomial */
const toO = P => pClean(P.reduce((o, m) => { const k = keyOf(m.v); o[k] = (o[k] || 0) + m.c; return o; }, {}));
/* a maths string as HTML, with real superscripts */
const SUPN = { "²":2, "³":3, "⁴":4 };
const MHs = s => MH(s).replace(/[²³⁴]/g, ch => `<sup class="pw">${SUPN[ch]}</sup>`);
const MQx = s => `<span class="nw">${MHs(s)}</span>`;
/* a piece of a line of maths between boxes (a flex row would otherwise eat its spaces and drop its powers) */
const MP = s => `<span class="mp">${MHs(String(s).trim())}</span>`;
const SOL = s => `<span class="sol">${s}</span>`;
const T = (c, l) => l ? Mo(c, { [l]:1 }) : Mo(c, {});
const Xm = () => Mo(1, { x:1 });
const TAB = { pp:1, pm:2, dos:3 };
const PATTERN = { pp:"(a + b)²", pm:"(a − b)²", dos:"(a + b)(a − b)" };
const RULE = { pp:"a² + 2ab + b²", pm:"a² − 2ab + b²", dos:"a² − b²" };

/* =====================================================================
   A SPECIAL PRODUCT: the pattern (pp, pm, dos), its a and b, both ways
   ===================================================================== */
function SPx(id, A, B, o){
  o = o || {};
  const P = expandId(id, A, B);
  const sp = { id, A, B, flip:!!o.flip, P, O:toO(P), lets:[...new Set([A, B].flatMap(mLets))].sort() };
  sp.fac = factorStr(id, A, B, sp.flip);
  sp.exp = patText(id, A, B);
  sp.key = id + ":" + mStr(A) + ":" + mStr(B);
  return sp;
}
/* the worked lines: (2x + 3)² = (2x)² + 2 × 2x × 3 + 3² = 4x² + 12x + 9 */
const subOf = sp => subStr(sp.id, sp.A, sp.B);
const expandSol = sp => SOL(`${MQx(sp.fac)} = ${MQx(subOf(sp))} = ${MQx(sp.exp)}`);
function factorSol(sp, lead){
  const A = sp.A, B = sp.B, A2 = mMul(A, A), B2 = mMul(B, B), AB2 = mMul(Mo(2, {}), mMul(A, B));
  const sq = `${MQx(mStr(A2))} = ${MQx(sqW(A))} and ${MQx(mStr(B2))} = ${MQx(sqW(B))}`;
  if(sp.id === "dos") return `${sq}, one taken away from the other and no middle term: ${MQx("a² − b²")}. ${SOL(`${MQx(lead || sp.exp)} = ${MQx(factorStr("dos", A, B))}`)}`;
  return `${sq}, and the middle term is ${MQx(`${sp.id === "pp" ? "" : "−"}2 × ${mFac(A)} × ${mFac(B)} = ${sp.id === "pp" ? "" : "−"}${mStr(AB2)}`)} ✓. ${SOL(`${MQx(lead || sp.exp)} = ${MQx(factorStr(sp.id, A, B))}`)}`;
}

/* the tempting mistakes when expanding, as the polynomials they give and what to say */
function expSlips(sp){
  const A = sp.A, B = sp.B, id = sp.id, out = [], A2 = mMul(A, A), B2 = mMul(B, B), AB = mMul(A, B);
  const add = (ms, msg) => { const Q = toO(pCollect(ms)); if(!oEq(Q, sp.O) && !out.some(o => oEq(o.Q, Q))) out.push({ Q, msg }); };
  const a = mFac(A), b = mFac(B);
  const sqx = M => isNum(M) || M.c === 1 ? null : Mo(M.c, mMul(M, M).v);
  if(id !== "dos"){
    const g = id === "pp" ? 1 : -1, mid = mMul(Mo(2 * g, {}), AB);
    add([A2, B2], `That's only the two squares ${MQx(sqW(A))} and ${MQx(sqW(B))}: the two rectangles, ${MQx(`2 × ${a} × ${b} = ${mStr(mMul(Mo(2, {}), AB))}`)}, are missing.`);
    if(id === "pm") add([A2, mNeg(B2)], `That only takes the corner away. The two strips ${MQx(`${a} × ${b}`)} have to go as well, and the corner is given back: ${MQx(sp.exp)}.`);
    add([A2, mMul(Mo(g, {}), AB), B2], `There are TWO rectangles, so the middle term is ${MQx(id === "pp" ? "2ab" : "−2ab")}: ${MQx(`2 × ${a} × ${b} = ${mStr(mMul(Mo(2, {}), AB))}`)}.`);
    add([A2, mNeg(mid), B2], `Check the sign of the middle term: it is ${MQx(id === "pp" ? "+2ab" : "−2ab")}.`);
    if(id === "pm") add([A2, mid, mNeg(B2)], `The last term of a square is never negative: ${MQx(`(−${mStr(B)})²`)} or ${MQx(sqW(B))} is ${MQx(mStr(B2))}.`);
    const sa = sqx(A), sb = sqx(B);
    if(sa) add([sa, mid, B2], `${MQx(sqW(A))} is ${MQx(`${mStr(A)} × ${mStr(A)} = ${mStr(A2)}`)}, not ${MQx(mStr(sa))}: square the number as well as the letter.`);
    if(sb) add([A2, mid, sb], `${MQx(sqW(B))} is ${MQx(`${mStr(B)} × ${mStr(B)} = ${mStr(B2)}`)}, not ${MQx(mStr(sb))}: square the number as well as the letter.`);
    if(isNum(B) && B.c > 1) add([A2, mid, Mo(2 * B.c, {})], `${MQx(sqW(B))} is ${MQx(`${mStr(B)} × ${mStr(B)} = ${mStr(B2)}`)}, not ${MQx(`2 × ${mStr(B)}`)}.`);
  } else {
    add([A2, B2], `${MQx(`${mStr(B)} × (−${mStr(B)})`)} is ${MQx("−" + mStr(B2))}: the corner is taken away, not added.`);
    add([A2, mMul(Mo(2, {}), AB), mNeg(B2)], `The two middle terms, ${MQx(`+${mStr(AB)}`)} and ${MQx(`−${mStr(AB)}`)}, cancel: a difference of two squares has no middle term.`);
    const sa = sqx(A), sb = sqx(B);
    if(sa) add([sa, mNeg(B2)], `${MQx(sqW(A))} is ${MQx(mStr(A2))}, not ${MQx(mStr(sa))}: square the number as well as the letter.`);
    if(sb) add([A2, mNeg(sb)], `${MQx(sqW(B))} is ${MQx(mStr(B2))}, not ${MQx(mStr(sb))}: square the number as well as the letter.`);
    if(isNum(B) && B.c > 1) add([A2, Mo(-B.c, {})], `${MQx(sqW(B))} is ${MQx(mStr(B2))}, not ${MQx(mStr(B))}: square it.`);
    if(isNum(A) && A.c > 1) add([Mo(A.c, {}), mNeg(B2)], `${MQx(sqW(A))} is ${MQx(mStr(A2))}, not ${MQx(mStr(A))}: square it.`);
  }
  return out;
}
/* the tempting mistakes when factorising: what the wrong product expands to, and what to say */
function facSlips(sp){
  const A = sp.A, B = sp.B, id = sp.id, out = [];
  const add = (P, msg) => { const Q = toO(P); if(!oEq(Q, sp.O) && !out.some(o => oEq(o.Q, Q))) out.push({ Q, msg }); };
  const A2 = mMul(A, A), B2 = mMul(B, B);
  /* the terms instead of their square roots */
  const wa = !isNum(A) && A.c > 1 ? A2 : isNum(A) && A.c > 1 ? A2 : A, wb = isNum(B) && B.c > 1 ? B2 : !isNum(B) && B.c > 1 ? B2 : B;
  if(wa !== A || wb !== B) add(expandId(id === "dos" ? "dos" : id, wa, wb), `${MQx("a")} and ${MQx("b")} are the SQUARE ROOTS: ${MQx(`${mStr(A2)} = ${sqW(A)}`)} and ${MQx(`${mStr(B2)} = ${sqW(B)}`)}, so ${MQx(`a = ${mStr(A)}`)} and ${MQx(`b = ${mStr(B)}`)}.`);
  if(id === "dos"){
    add(expandId("pm", A, B), `A square like ${MQx(`(${mStr(A)} − ${mStr(B)})²`)} has a middle term; ${MQx(sp.exp)} has none. It is ${MQx("(a + b)(a − b)")}.`);
    add(expandId("pp", A, B), `${MQx(`(${mStr(A)} + ${mStr(B)})²`)} has a middle term and adds the corner; ${MQx(sp.exp)} takes it away. It is ${MQx("(a + b)(a − b)")}.`);
  } else {
    add(expandId(id === "pp" ? "pm" : "pp", A, B), `Check the sign: the middle term is ${id === "pp" ? "+" : "−"}, so it is ${MQx(PATTERN[id])}.`);
    add(expandId("dos", A, B), `${MQx("(a + b)(a − b)")} has no middle term. With a middle term it is a perfect square, ${MQx(PATTERN[id])}.`);
  }
  return out;
}

/* =====================================================================
   THE TOOL'S OWN QUESTION FOR THE BOARD, when it can draw it
   ===================================================================== */
let UIDQ = 0;
const lenDefaults = () => ({ a:4.6, b:1.8, x:4.3, y:1.7 });
function toolQ(kind, sp, o){
  o = o || {};
  let q;
  if(kind === "spot") q = spotFromP(o.P || sp.P);
  else if(kind === "num") q = finishQ({ tab:TAB[sp.id], mode:sp.mode, id:sp.id, A:sp.A, B:sp.B, flip:sp.flip });
  else q = finishQ({ tab:TAB[sp.id], mode:kind, id:sp.id, A:sp.A, B:sp.B, flip:sp.flip });
  if(o.mis !== undefined) q.mis = o.mis;
  return q;
}
/* the lengths the board will use, or null when the tool can't draw this question */
function canDraw(q){
  if(!q) return null;
  const keepQ = S.q, keepV = S.V;
  try {
    S.q = q;
    if(q.mode === "spot" && !(q.verdict !== "none" || (q.miss === "mid" && q.sg > 0))) return null;
    if(q.mode !== "num" && q.mode !== "numF"){
      if((q.lets || []).some(l => l !== "x" && l !== "y")) return null;
      if([q.A, q.B].some(M => M && mLets(M).some(l => M.v[l] !== 1))) return null;
    }
    S.V = lenDefaults();
    seedLens();
    if(!okLens(S.V)) return null;
    return Object.assign({}, S.V);
  } catch(e){ return null; }
  finally { S.q = keepQ; S.V = keepV; }
}
/* o.stop: the last step before checking · o.after: the board only after checking · o.mask: what HIDE hides */
function withModel(it, q, o){
  o = o || {};
  const V = canDraw(q);
  if(!V) return Object.assign(it, { mq:null });
  q.uid = ++UIDQ;
  return Object.assign(it, { mq:q, V, stop:o.stop || null, after:!!o.after, mask:o.mask || null });
}
/* factorising: the sides are the answer, so they read "?" until the check, and the words don't say them */
function facMask(sp){
  const A2 = mStr(mMul(sp.A, sp.A)), B2 = mStr(mMul(sp.B, sp.B));
  const sq = `Look for squares: ${MX(A2)} is the square of something, and so is ${MX(B2)}. Those somethings are ${MX("a")} and ${MX("b")}, the sides marked ?.`;
  return { lab:true, tip:{
    sq,
    mid:sp.id === "pp" ? `For ${MX("(a + b)²")} the middle term must be ${MX("2ab")}: it splits into two equal rectangles that fill the gaps. What are ${MX("a")} and ${MX("b")}?`
      : `For ${MX("(a − b)²")} the middle term must be ${MX("−2ab")}: two strips taken away, and the corner given back. What are ${MX("a")} and ${MX("b")}?`,
    turn:`Cut off the strip, turn it and stand it on the right: the L becomes a rectangle, ${MX("a + b")} by ${MX("a − b")}. What are ${MX("a")} and ${MX("b")}?`,
    match:sp.id === "dos" ? `Two squares, one taken away, and no middle term: ${MX("a² − b²")}.` : `The middle term should be ${MX(sp.id === "pp" ? "2ab" : "−2ab")}: two rectangles ${MX("ab")}. Does it fit?`
  } };
}

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frame" ? f.nb : f.t === "terms" ? f.slots.length : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], sgn:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false, slotOk:null };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
const qLine = (lhs, f) => `<span class="qx">${lhs}</span><span class="eqS">=</span>${f || "@F0@"}`;

/* ---- the answer when expanding: term boxes (Sweet, Mild) or typed ---- */
function slotsOf(sp){
  const A = sp.A, B = sp.B;
  const ms = sp.id === "dos" ? [mMul(A, A), mNeg(mMul(B, B))] : [mMul(A, A), mMul(Mo(sp.id === "pp" ? 2 : -2, {}), mMul(A, B)), mMul(B, B)];
  return ms.map(m => ({ k:keyOf(m.v), c:m.c }));
}
function expField(sp, lv, o){
  o = o || {};
  const slips = expSlips(sp);
  if((lv === "sweet" || lv === "mild") && !o.typed){
    const slots = slotsOf(sp).map((sl, j) => Object.assign(sl, { fixed:lv === "sweet" && j === 0 && Math.abs(sl.c) === 1 && sl.k !== "" }));
    const signed = lv === "mild" || slots.some((sl, j) => j > 0 && !sl.fixed && sl.c < 0);
    return { t:"terms", slots, P:sp.O, signed, slips };
  }
  return { t:"expr", P:sp.O, mode:"exp", slips, lets:sp.lets, pow:o.pow };
}
/* ---- the answer when factorising: a frame of boxes (Sweet, Mild) or typed ---- */
function frameOf(tpl){
  const toks = [], re = /\[(n|t)\]|±|[a-z](?:\^\d)?|\d+|[()+−\-²]/g; let m, nb = 0;
  while((m = re.exec(tpl))){
    const s = m[0];
    if(s === "[n]" || s === "[t]") toks.push({ t:"box", w:s[1], i:nb++ });
    else if(s === "±") toks.push({ t:"sg", i:nb });
    else toks.push({ t:"p", s });
  }
  /* a sign button belongs to the box after it; before a printed pronumeral (49 − x²: (7 ± x)) it stands on its own */
  toks.forEach((tk, j) => {
    if(tk.t !== "sg") return;
    const nx = toks[j + 1];
    if(nx && nx.t === "box"){ tk.i = nx.i; nx.signed = true; }
    else { tk.own = true; tk.i = nb++; }
  });
  return { toks, nb };
}
function facFrame(sp, lv){
  const A = sp.A, B = sp.B, sweet = lv === "sweet";
  /* the template, and (for the checks) the boxes and signs that complete it */
  const vals = [], signs = [];
  const part = M => { if(isNum(M)){ vals.push(M.c); return "[n]"; } if(M.c === 1) return mStr(M); vals.push(M.c); return "[n]" + mLets(M)[0]; };
  const sign = g => { signs.push(g); return "±"; };
  let tpl;
  if(sp.id === "dos"){
    if(sweet && !isNum(A) && A.c === 1){ tpl = `(${part(A)}+${part(B)})`; tpl += `(${part(A)}−${part(B)})`; }
    else { const a1 = part(A), s1 = sign(1), b1 = part(B), a2 = part(A), s2 = sign(-1), b2 = part(B); tpl = `(${a1}${s1}${b1})(${a2}${s2}${b2})`; }
  } else if(sweet && sp.id === "pp") tpl = `(${part(A)}+${part(B)})²`;
  else { const a1 = part(A), s1 = sign(sp.id === "pp" ? 1 : -1), b1 = part(B); tpl = `(${a1}${s1}${b1})²`; }
  return { tpl, vals, signs };
}
function facField(sp, lv, o){
  o = o || {};
  const qH = o.qH || MQx(sp.exp);
  if((lv === "sweet" || lv === "mild") && !o.typed){
    const ff = facFrame(sp, lv), fr = frameOf(ff.tpl);
    return { t:"frame", tpl:ff.tpl, toks:fr.toks, nb:fr.nb, P:sp.O, mode:"fac", slips:facSlips(sp), qH, fill:ff };
  }
  return { t:"expr", P:sp.O, mode:"fac", slips:o.slips || facSlips(sp), qH, lets:sp.lets, pow:o.pow, ansS:factorStr(sp.id, sp.A, sp.B) };
}
const unitW = u => u ? `<span class="unitW">${u}</span>` : "";

/* Expand. */
function qExp(sp, lv, o){
  o = o || {};
  const f = expField(sp, lv, o);
  const it = item({ cat:o.cat || "sp-expand", sp, q:o.q || (sp.id === "dos" ? "Expand." : "Expand and simplify."),
    lines:[qLine(MQx(sp.fac), "@F0@" + unitW(o.unit))], fields:[f], why:why(expandSol(sp)) });
  if(o.noModel) return Object.assign(it, { mq:null });
  return withModel(it, toolQ("expand", sp), { stop:lv === "sweet" ? "sub" : "pic" });
}
/* Factorise. */
function qFac(sp, lv, o){
  o = o || {};
  const f = facField(sp, lv, o);
  const it = item({ cat:o.cat || "sp-factor", sp, q:o.q || "Factorise.", lines:[qLine(MQx(sp.exp), "@F0@" + unitW(o.unit))], fields:[f], why:why(factorSol(sp)) });
  if(o.noModel) return Object.assign(it, { mq:null });
  return withModel(it, toolQ("factor", sp), { stop:sp.id === "dos" ? "turn" : "mid", mask:facMask(sp) });
}
/* Find a and b: the first step, on its own. The board comes after the check (it would say them). */
function qAB(sp){
  const tm = M => ({ t:"term", ans:toO([M]) });
  const it = item({ cat:"sp-ab", sp, q:`${MQx(sp.fac)} fits the pattern ${MQx(PATTERN[sp.id])}. What are ${LV("a")} and ${LV("b")}?`,
    lines:[`${LV("a")}<span class="eqS">=</span>@F0@<span class="andW">and</span>${LV("b")}<span class="eqS">=</span>@F1@`],
    fields:[tm(sp.A), tm(sp.B)],
    why:why(`${MQx(sp.fac)} is ${MQx(PATTERN[sp.id])} with ${MQx(`a = ${mStr(sp.A)}`)} and ${MQx(`b = ${mStr(sp.B)}`)}${!bare(sp.A) && !isNum(sp.A) ? `: ${LV("a")} is all of ${MQx(mStr(sp.A))}, the number and the letter` : ""}. So it is ${MQx(RULE[sp.id])} = ${MQx(subOf(sp))} = ${MQx(sp.exp)}.`) });
  return withModel(it, toolQ("expand", sp), { after:true });
}
/* Fill the missing values in the working: (2x − 5)² = (2x)² − 2 × 2x × 5 + 5² = [ ] − [ ] + [ ] */
function qWorking(sp){
  const sl = slotsOf(sp);
  const tok = (j) => `@F${j}@`;
  let last = "";
  sl.forEach((x, j) => { last += j === 0 ? tok(j) : `<span class="op">${x.c < 0 ? "−" : "+"}</span>${tok(j)}`; });
  const fields = sl.map((x, j) => ({ t:"term", ans:j === 0 ? { [x.k]:x.c } : { [x.k]:Math.abs(x.c) }, mag:j > 0 }));
  const it = item({ cat:"sp-working", sp, q:"Fill in the missing terms.",
    workLines:[`<span class="qx">${MP(sp.fac)}</span><span class="eqS">=</span>${MP(subOf(sp))}`, `<span class="eqS">=</span>${last}`],
    fields, why:why(expandSol(sp)) });
  return withModel(it, toolQ("expand", sp), { stop:"sub" });
}

/* ---------------- numbers: 103², 98², 47 × 53, 61² − 39² ---------------- */
function NUMx(id, a, b, o){
  o = o || {};
  const mode = o.numF ? "numF" : "num";
  const sp = { id, a, b, mode, flip:!!o.flip, A:T(a), B:T(b) };
  sp.val = mode === "numF" ? a * a - b * b : id === "pp" ? (a + b) * (a + b) : id === "pm" ? (a - b) * (a - b) : (a - b) * (a + b);
  sp.text = mode === "numF" ? `${nfmt(a)}² − ${nfmt(b)}²` : id === "pp" ? `${nfmt(a + b)}²` : id === "pm" ? `${nfmt(a - b)}²` : sp.flip ? `${nfmt(a + b)} × ${nfmt(a - b)}` : `${nfmt(a - b)} × ${nfmt(a + b)}`;
  sp.key = "n:" + sp.text;
  return sp;
}
function numSol(sp){
  const a = sp.a, b = sp.b, A = nfmt(a), B = nfmt(b);
  if(sp.mode === "numF") return SOL(`${MQx(sp.text)} = ${MQx(`(${A} + ${B})(${A} − ${B})`)} = ${MQx(`${nfmt(a + b)} × ${nfmt(a - b)}`)} = ${MQx(nfmt(sp.val))}`);
  if(sp.id === "dos") return SOL(`${MQx(sp.text)} = ${MQx(sp.flip ? `(${A} + ${B})(${A} − ${B})` : `(${A} − ${B})(${A} + ${B})`)} = ${MQx(`${A}² − ${B}²`)} = ${MQx(`${nfmt(a * a)} − ${nfmt(b * b)}`)} = ${MQx(nfmt(sp.val))}`);
  const g = sp.id === "pp" ? "+" : "−";
  return SOL(`${MQx(sp.text)} = ${MQx(`(${A} ${g} ${B})²`)} = ${MQx(`${A}² ${g} 2 × ${A} × ${B} + ${B}²`)} = ${MQx(`${nfmt(a * a)} ${g} ${nfmt(2 * a * b)} + ${nfmt(b * b)}`)} = ${MQx(nfmt(sp.val))}`);
}
function numWrongs(sp){
  const a = sp.a, b = sp.b, out = [];
  const add = (v, msg) => { if(v !== sp.val && !out.some(o => o.v === v)) out.push({ v, msg }); };
  if(sp.mode === "numF") add((a - b) * (a - b), `That's ${MQx(`(${nfmt(a)} − ${nfmt(b)})²`)}. ${MQx("a² − b²")} is ${MQx("(a + b)(a − b)")}.`);
  else if(sp.id === "dos"){ add(a * a + b * b, `${MQx(`${nfmt(b)} × (−${nfmt(b)})`)} takes the corner away: ${MQx(`${nfmt(a * a)} − ${nfmt(b * b)}`)}.`); add(a * a - b, `The corner is ${MQx(`${nfmt(b)}² = ${nfmt(b * b)}`)}.`); }
  else if(sp.id === "pp"){ add(a * a + b * b, `That's only ${MQx(`${nfmt(a)}² + ${nfmt(b)}²`)}: the two rectangles ${MQx(`2 × ${nfmt(a)} × ${nfmt(b)} = ${nfmt(2 * a * b)}`)} are missing.`); add(a * a + a * b + b * b, `There are TWO rectangles: ${MQx(`2 × ${nfmt(a)} × ${nfmt(b)} = ${nfmt(2 * a * b)}`)}.`); }
  else { add(a * a - b * b, `That's ${MQx(`${nfmt(a)}² − ${nfmt(b)}²`)}: the strips ${MQx(`2 × ${nfmt(a)} × ${nfmt(b)} = ${nfmt(2 * a * b)}`)} have to go, and the corner comes back.`); add(a * a - 2 * a * b - b * b, `The corner is given back: ${MQx(`+ ${nfmt(b)}² = + ${nfmt(b * b)}`)}.`); add(a * a - a * b + b * b, `Take away TWO strips: ${MQx(`2 × ${nfmt(a)} × ${nfmt(b)} = ${nfmt(2 * a * b)}`)}.`); }
  return out;
}
const numHint = sp => sp.mode === "numF" ? "a² − b²" : PATTERN[sp.id];
function qNum(sp, lv){
  const it = item({ cat:"sp-number", sp, q:`Work it out without a calculator: use ${MQx(numHint(sp))}.`,
    lines:[qLine(MQx(sp.text))], fields:[{ t:"num", ans:sp.val, wrongs:numWrongs(sp) }], why:why(numSol(sp)) });
  return withModel(it, toolQ("num", sp), { stop:"pic" });
}
/* the working with boxes: 103² = (100 + 3)² = 100² + 2 × 100 × 3 + 3² = [ ] + [ ] + [ ] = [ ] */
function qNumWork(sp){
  const a = sp.a, b = sp.b, A = nfmt(a), B = nfmt(b);
  const n = v => ({ t:"term", ans:{ "":v }, wide:true });
  let L, fields;
  if(sp.id === "dos"){
    L = [`<span class="qx">${MP(sp.text)}</span><span class="eqS">=</span>${MP(sp.flip ? `(${A} + ${B})(${A} − ${B})` : `(${A} − ${B})(${A} + ${B})`)}`,
      `<span class="eqS">=</span>${MP(`${A}² − ${B}²`)}`, `<span class="eqS">=</span>@F0@<span class="op">−</span>@F1@`, `<span class="eqS">=</span>@F2@`];
    fields = [n(a * a), n(b * b), n(sp.val)];
  } else {
    const g = sp.id === "pp" ? "+" : "−";
    L = [`<span class="qx">${MP(sp.text)}</span><span class="eqS">=</span>${MP(`(${A} ${g} ${B})²`)}`,
      `<span class="eqS">=</span>${MP(`${A}² ${g} 2 × ${A} × ${B} + ${B}²`)}`, `<span class="eqS">=</span>@F0@<span class="op">${g}</span>@F1@<span class="op">+</span>@F2@`, `<span class="eqS">=</span>@F3@`];
    fields = [n(a * a), n(2 * a * b), n(b * b), n(sp.val)];
  }
  fields.forEach((f, j) => { if(j > 0) f.mag = true; });
  const it = item({ cat:"sp-number", sp, q:`Work out ${MQx(sp.text)} without a calculator. Fill in the boxes.`, workLines:L, fields, why:why(numSol(sp)) });
  return withModel(it, toolQ("num", sp), { stop:"pic" });
}

/* ---------------- testing with a number: is it the same for every x? ---------------- */
/* a string with x = v put in: x² + 6x + 9 → 3² + 6 × 3 + 9 */
const subX = (s, v) => s.replace(/(\d*)x/g, (m, c) => c ? `${c} × ${v}` : String(v));
function qValue(sp, lieKind){
  const A = sp.A, B = sp.B, x = rnd(2, 6), A2 = mMul(A, A), B2 = mMul(B, B);
  let rhs, msg;
  if(lieKind === "noab"){ rhs = `${mStr(A2)} + ${mStr(B2)}`; msg = `the two rectangles ${MQx(`2 × ${mStr(A)} × ${mStr(B)}`)} are missing`; }
  else if(lieKind === "nostrip"){ rhs = `${mStr(A2)} − ${mStr(B2)}`; msg = `that only takes the corner away, not the two strips`; }
  else if(lieKind === "plus"){ rhs = `${mStr(A2)} + ${mStr(B2)}`; msg = `the corner is taken away, not added`; }
  else rhs = sp.exp;
  const lhs = subX(sp.fac, x), rh = subX(rhs, x);
  const L = Math.round(evalS(lhs)), R = Math.round(evalS(rh)), name = who();
  const ok = !lieKind;
  const it = item({ cat:"sp-value", sp,
    q:ok ? `Check that ${MQx(`${sp.fac} = ${rhs}`)} works when ${LV("x")} = ${x}: work out both sides.` : `${name} says ${MQx(`${sp.fac} = ${rhs}`)}. Test it: put ${LV("x")} = ${x} into both sides.`,
    lines:[qLine(MQx(lhs)), qLine(MQx(rh), "@F1@")],
    fields:[{ t:"num", ans:L }, { t:"num", ans:R }],
    why:why(ok ? `Both sides are ${L} ✓. It works for every ${LV("x")}, not just ${x}: ${expandSol(sp)}.`
      : `${MQx(lhs)} = ${L} but ${MQx(rh)} = ${R}. They are different, so ${name} is wrong: ${msg}. ${expandSol(sp)}.`) });
  return withModel(it, toolQ("expand", sp, ok ? {} : { mis:{ s:rhs, P:[], kind:lieKind } }), { stop:"pic" });
}
/* a small arithmetic evaluator for the strings above: numbers, + − ×, ², brackets */
function evalS(s){
  const t = s.replace(/−/g, "-").replace(/×/g, "*").replace(/\s+/g, "").replace(/²/g, "^2");
  let i = 0;
  const num = () => { let j = i; while(i < t.length && /[0-9.]/.test(t[i])) i++; return parseFloat(t.slice(j, i)); };
  function atom(){ let v; if(t[i] === "("){ i++; v = sum(); i++; } else if(t[i] === "-"){ i++; return -atom(); } else v = num(); while(t[i] === "^"){ i++; const e = num(); v = Math.pow(v, e); } return v; }
  function prod(){ let v = atom(); while(t[i] === "*"){ i++; v *= atom(); } return v; }
  function sum(){ let v = prod(); while(t[i] === "+" || t[i] === "-"){ const o = t[i++]; const w = prod(); v = o === "+" ? v + w : v - w; } return v; }
  return sum();
}

/* ---------------- the missing term: x² + 10x + [ ] = (x + [ ])² ---------------- */
function qMissing(kind, lv){
  const n = v => ({ t:"num", ans:v });
  let sp, L, fields, w;
  if(kind === "c" || kind === "cN"){
    const b = rnd(lv === "sweet" ? 2 : 3, lv === "sweet" ? 7 : 11), id = kind === "c" ? "pp" : "pm";
    sp = SPx(id, Xm(), T(b));
    L = `${MP(`x² ${id === "pp" ? "+" : "−"} ${2 * b}x`)}<span class="op">+</span>@F0@<span class="eqS">=</span>${MP(`(x ${id === "pp" ? "+" : "−"} `)}@F1@${MP(")²")}`;
    fields = [n(b * b), n(b)];
    w = `Half of ${2 * b} is ${b}, so it is ${MQx(`(x ${id === "pp" ? "+" : "−"} ${b})²`)}: the middle term is ${MQx(`2 × x × ${b} = ${2 * b}x`)} and the corner is ${MQx(`${b}² = ${b * b}`)}. ${SOL(`${MQx(sp.exp)} = ${MQx(sp.fac)}`)}`;
  } else if(kind === "b"){
    const b = rnd(3, 10), id = pick(["pp", "pm"]);
    sp = SPx(id, Xm(), T(b));
    L = `${MP(`x²`)}<span class="op">${id === "pp" ? "+" : "−"}</span>@F0@${MP("x")}<span class="op">+</span>${MP(String(b * b))}<span class="eqS">=</span>${MP(`(x ${id === "pp" ? "+" : "−"} `)}@F1@${MP(")²")}`;
    fields = [n(2 * b), n(b)];
    w = `${MQx(`${b * b} = ${b}²`)}, so ${LV("b")} = ${b}, and the middle term is ${MQx(`2 × x × ${b} = ${2 * b}x`)}. ${SOL(`${MQx(sp.exp)} = ${MQx(sp.fac)}`)}`;
  } else if(kind === "k"){
    let k, b; do { k = rnd(2, 5); b = rnd(1, 7); } while(gcd(k, b) !== 1);
    const id = pick(["pp", "pm"]);
    sp = SPx(id, T(k, "x"), T(b));
    L = `${MP(`${k * k}x²`)}<span class="op">${id === "pp" ? "+" : "−"}</span>@F0@${MP("x")}<span class="op">+</span>${MP(String(b * b))}<span class="eqS">=</span>${MP(`(${k}x ${id === "pp" ? "+" : "−"} `)}@F1@${MP(")²")}`;
    fields = [n(2 * k * b), n(b)];
    w = `${MQx(`${b * b} = ${b}²`)}, so ${LV("b")} = ${b}, and the middle term is ${MQx(`2 × ${k}x × ${b} = ${2 * k * b}x`)}. ${SOL(`${MQx(sp.exp)} = ${MQx(sp.fac)}`)}`;
  } else if(kind === "d"){
    const b = rnd(lv === "sweet" ? 2 : 4, lv === "sweet" ? 9 : 10);
    sp = SPx("dos", Xm(), T(b));
    L = `${MP("x²")}<span class="op">−</span>@F0@<span class="eqS">=</span>${MP(`(x + ${b})(x − `)}@F1@${MP(")")}`;
    fields = [n(b * b), n(b)];
    w = `${MQx("(a + b)(a − b) = a² − b²")} with ${MQx(`b = ${b}`)}: ${SOL(`${MQx(`(x + ${b})(x − ${b})`)} = ${MQx(`x² − ${b * b}`)}`)}`;
  } else {
    let k, b; do { k = rnd(2, 5); b = rnd(1, 9); } while(gcd(k, b) !== 1);
    sp = SPx("dos", T(k, "x"), T(b));
    L = `@F0@${MP("x²")}<span class="op">−</span>${MP(String(b * b))}<span class="eqS">=</span>${MP(`(${k}x + ${b})(${k}x − `)}@F1@${MP(")")}`;
    fields = [n(k * k), n(b)];
    w = `${MQx(`(${k}x)² = ${k * k}x²`)} and ${MQx(`${b}² = ${b * b}`)}: ${SOL(`${MQx(`(${k}x + ${b})(${k}x − ${b})`)} = ${MQx(sp.exp)}`)}`;
  }
  const it = item({ cat:"sp-missing", sp, q:kind === "d" || kind === "dk" ? "Fill in the missing numbers." : "Fill in the missing numbers to make a perfect square.", lines:[L], fields, why:why(w) });
  return withModel(it, toolQ("factor", sp), { after:true });
}

/* ---------------- working backwards: (ax + b)² = 9x² + 24x + c ---------------- */
function qBack(){
  let k, b; do { k = rnd(2, 6); b = rnd(1, 9); } while(gcd(k, b) !== 1);
  const id = pick(["pp", "pm"]), sp = SPx(id, T(k, "x"), T(b)), g = id === "pp" ? "+" : "−";
  const n = v => ({ t:"num", ans:v });
  const v = Math.random() < .5;
  const L = v ? `${MHs("(")}@F0@${MHs(`x ${g} `)}@F1@${MHs(")²")}<span class="eqS">=</span>${MHs(`${k * k}x² ${g} ${2 * k * b}x + `)}@F2@`
    : `${MP("(")}@F0@${MP(`x ${g} `)}@F1@${MP(")²")}<span class="eqS">=</span>${MP(`${k * k}x²`)}<span class="op">${g}</span>@F2@${MP(`x + ${b * b}`)}`;
  const fields = v ? [n(k), n(b), n(b * b)] : [n(k), n(b), n(2 * k * b)];
  const w = v ? `${MQx(`${k * k}x² = (${k}x)²`)}, so ${LV("a")} = ${MQx(`${k}x`)}. The middle term is ${MQx(`${g === "+" ? "" : "−"}2ab`)}: ${MQx(`2 × ${k}x × b = ${2 * k * b}x`)}, so ${MQx(`b = ${b}`)}, and the corner is ${MQx(`${b}² = ${b * b}`)}. ${SOL(`${MQx(sp.fac)} = ${MQx(sp.exp)}`)}`
    : `${MQx(`${k * k}x² = (${k}x)²`)} and ${MQx(`${b * b} = ${b}²`)}, so the middle term is ${MQx(`2 × ${k}x × ${b} = ${2 * k * b}x`)}. ${SOL(`${MQx(sp.fac)} = ${MQx(sp.exp)}`)}`;
  const it = item({ cat:"sp-back", sp, q:"Find the missing numbers (they are all positive).", lines:[L], fields, why:why(w) });
  return withModel(it, toolQ("expand", sp), { after:true });
}

/* ---------------- the identities used with numbers ---------------- */
function qApply(kind){
  let a, b; do { a = rnd(3, 12); b = rnd(1, a - 1); } while(a - b < 1);
  const n = v => ({ t:"num", ans:v });
  const G = (...xs) => xs.map(s => `<span class="giv">${MHs(s)}</span>`).join(`<span class="andW">and</span>`);
  let giv, ask, ans, w;
  if(kind === "dos1"){ giv = G(`a + b = ${a + b}`, `a − b = ${a - b}`); ask = "a² − b²"; ans = a * a - b * b; w = `${MQx("a² − b² = (a + b)(a − b)")} = ${MQx(`${a + b} × ${a - b} = ${ans}`)}.`; }
  else if(kind === "dos2"){ giv = G(`a² − b² = ${a * a - b * b}`, `a + b = ${a + b}`); ask = "a − b"; ans = a - b; w = `${MQx("a² − b² = (a + b)(a − b)")}, so ${MQx(`${a * a - b * b} = ${a + b} × (a − b)`)} and ${MQx(`a − b = ${a * a - b * b} ÷ ${a + b} = ${ans}`)}.`; }
  else if(kind === "pp1"){ giv = G(`a² + b² = ${a * a + b * b}`, `ab = ${a * b}`); ask = "(a + b)²"; ans = (a + b) * (a + b); w = `${MQx("(a + b)² = a² + 2ab + b²")} = ${MQx(`${a * a + b * b} + 2 × ${a * b} = ${ans}`)}.`; }
  else if(kind === "pm1"){ giv = G(`a² + b² = ${a * a + b * b}`, `ab = ${a * b}`); ask = "(a − b)²"; ans = (a - b) * (a - b); w = `${MQx("(a − b)² = a² − 2ab + b²")} = ${MQx(`${a * a + b * b} − 2 × ${a * b} = ${ans}`)}.`; }
  else { giv = G(`a + b = ${a + b}`, `ab = ${a * b}`); ask = "a² + b²"; ans = a * a + b * b; w = `${MQx("(a + b)² = a² + 2ab + b²")}, so ${MQx(`${(a + b) * (a + b)} = a² + b² + 2 × ${a * b}`)} and ${MQx(`a² + b² = ${(a + b) * (a + b)} − ${2 * a * b} = ${ans}`)}.`; }
  return item({ cat:"sp-apply", q:`Use a special product: you don't need to find ${LV("a")} and ${LV("b")}.`, working:giv,
    lines:[qLine(MQx(ask))], fields:[n(ans)], why:why(w), mq:null });
}

/* ---------------- in context ---------------- */
function qContext(kind, lv){
  if(kind === "garden"){
    const b = rnd(2, 9), sp = SPx("pp", Xm(), T(b));
    return qExp(sp, lv, { cat:"sp-context", unit:"m²", q:`A square garden bed has sides of ${MQx(`(x + ${b})`)} metres. Write its area, expanded.` });
  }
  if(kind === "photo"){
    let k, b; do { k = rnd(2, 4); b = rnd(1, 5); } while(gcd(k, b) !== 1);
    const sp = SPx("pm", T(k, "x"), T(b));
    return qExp(sp, lv, { cat:"sp-context", unit:"cm²", q:`A square photo has sides of ${MQx(`(${k}x − ${b})`)} centimetres. Write its area, expanded.` });
  }
  if(kind === "rug"){
    const b = rnd(2, 9), sp = SPx("dos", Xm(), T(b));
    return qExp(sp, lv, { cat:"sp-context", unit:"m²", q:`A rug is ${MQx(`(x + ${b})`)} metres long and ${MQx(`(x − ${b})`)} metres wide. Write its area, expanded.` });
  }
  /* a square with a square cut from its corner: the area as a product */
  const b = rnd(2, 9), sp = SPx("dos", Xm(), T(b));
  return qFac(sp, lv, { cat:"sp-context", unit:"cm²", typed:true, q:`A square tile has sides of ${MQx("x")} cm. A square with sides of ${b} cm is cut from its corner. The area left is ${MQx(sp.exp)} cm². Write it as a product of two brackets.` });
}

/* ---------------- a common factor first ---------------- */
function qCF(kind){
  let sp, cfM;
  if(kind === "pp" || kind === "pm"){ cfM = Mo(rnd(2, 5), {}); sp = SPx(kind, Xm(), T(rnd(2, 6))); }   /* b is 2 or more: with b = 1 a middle piece is x, the same as a side */
  else if(kind === "dos"){ cfM = Mo(rnd(2, 5), {}); sp = SPx("dos", Xm(), T(rnd(2, 6))); }
  else if(kind === "dosK"){ let a, b; do { a = pick([2, 3]); b = rnd(2, 5); } while(gcd(a, b) !== 1); cfM = Mo(pick([2, 3, 5]), {}); sp = SPx("dos", T(a, "x"), T(b)); }
  else if(kind === "dosR"){ cfM = Mo(pick([2, 3, 5]), {}); sp = SPx("dos", T(rnd(3, 8)), Xm()); }
  /* a pronumeral in common: x³ − 9x = x(x + 3)(x − 3), 2x³ − 32x = 2x(x + 4)(x − 4) */
  else { cfM = Mo(pick([1, 1, 2, 3]), { x:1 }); sp = SPx("dos", Xm(), T(rnd(2, 6))); }
  const P = sp.P.map(m => mMul(cfM, m)), O = toO(P);
  const qs = kind === "dosR" ? `${cfM.c * sp.A.c * sp.A.c} − ${cfM.c}x²` : pStr(pCollect(P));
  const lead = mStr(cfM), ans = `${lead}${factorStr(sp.id, sp.A, sp.B)}`;
  const csp = Object.assign({}, sp, { O, exp:qs, key:"cf:" + qs });
  const cfO = toO([cfM]);
  const slips = [{ Q:sp.O, msg:`That's what is in the bracket: the common factor ${MQx(lead)} is missing from the front.` }]
    .concat(facSlips(sp).map(o => ({ Q:oMul(o.Q, cfO), msg:o.msg })));
  const it = item({ cat:"sp-cf", sp:csp, q:"Factorise fully: look for a common factor first.", lines:[qLine(MQx(qs))],
    fields:[{ t:"expr", P:O, mode:"fac", slips, qH:MQx(qs), lets:["x"], pow:kind === "x", ansS:ans }],
    why:why(`Every term has ${MQx(lead)} in it: ${MQx(`${qs} = ${lead}(${sp.exp})`)}. Inside the bracket, ${factorSol(sp)} ${SOL(`So ${MQx(qs)} = ${MQx(ans)}`)}`) });
  if(kind === "x") return Object.assign(it, { mq:null });
  return withModel(it, toolQ("spot", sp, { P }), { stop:"match", mask:facMask(sp) });
}

/* ---------------- harder: powers, two brackets, two pronumerals ---------------- */
function qExtra(kind){
  const E = s => E_(s);
  if(kind === "sqPow"){
    const b = rnd(2, 7), id = pick(["pp", "pm"]), k = pick([1, 1, 2, 3]);
    const sp = SPx(id, Mo(k, { x:2 }), T(b));
    return qExp(sp, "spicy", { cat:"sp-extra", noModel:true, pow:true });
  }
  if(kind === "two"){
    let k, l; do { k = rnd(2, 5); l = rnd(1, 5); } while(gcd(k, l) !== 1 || k === l);
    const [u, w] = pick([["a", "b"], ["m", "n"], ["p", "q"]]);
    const id = pick(["pp", "pm"]), sp = SPx(id, Mo(k, { [u]:1 }), Mo(l, { [w]:1 }));
    return qExp(sp, "spicy", { cat:"sp-extra", noModel:true });
  }
  if(kind === "twoF"){
    let k, l; do { k = rnd(2, 5); l = rnd(1, 5); } while(gcd(k, l) !== 1 || k === l);
    const [u, w] = pick([["a", "b"], ["m", "n"], ["p", "q"]]);
    const id = pick(["pp", "pm", "dos"]), sp = SPx(id, Mo(k, { [u]:1 }), Mo(l, { [w]:1 }));
    return qFac(sp, "spicy", { cat:"sp-extra", noModel:true });
  }
  if(kind === "diff" || kind === "plus" || kind === "dosDiff"){
    /* (x + 3)² − (x − 3)², (x + 4)² + (x − 4)², (2x + 1)² − (2x − 1)² */
    const b = rnd(1, 6), k = kind === "dosDiff" ? rnd(2, 4) : 1, A = k === 1 ? Xm() : T(k, "x");
    const s1 = SPx("pp", A, T(b)), s2 = SPx("pm", A, T(b)), op = kind === "plus" ? 1 : -1;
    const P = pCollect(s1.P.concat(op > 0 ? s2.P : pNeg(s2.P))), O = toO(P);
    const qs = `${s1.fac} ${op > 0 ? "+" : "−"} ${s2.fac}`;
    const slips = op < 0 ? [{ Q:toO(pCollect(s1.P.concat([mNeg(s2.P[0]), s2.P[1], s2.P[2]]))), msg:`The − in front of ${MQx(s2.fac)} takes away ALL of it: ${MQx(`−(${s2.exp}) = ${pStr(pNeg(s2.P))}`)}.` },
      { Q:toO(pCollect(s1.P.concat([mNeg(s2.P[0]), mNeg(s2.P[1]), s2.P[2]]))), msg:`The − in front of ${MQx(s2.fac)} takes away ALL of it, the ${MQx(mStr(s2.P[2]))} too: ${MQx(`−(${s2.exp}) = ${pStr(pNeg(s2.P))}`)}.` }] : [];
    const w = kind === "dosDiff" ? `${expandSol(s1)} and ${expandSol(s2)}, so the difference is ${MQx(pStr(P))}. Or: it is ${MQx("a² − b²")} with ${MQx(`a = ${s1.fac.replace("²", "")}`)}, ${MQx(`b = ${s2.fac.replace("²", "")}`)}: ${MQx(`(a + b)(a − b) = ${mStr(mMul(Mo(2, {}), A))} × ${2 * b} = ${pStr(P)}`)}.`
      : `${expandSol(s1)} and ${expandSol(s2)}. ${SOL(`${MQx(qs)} = ${MQx(`(${s1.exp}) ${op > 0 ? "+" : "−"} (${s2.exp})`)} = ${MQx(pStr(P))}`)}`;
    return item({ cat:"sp-extra", q:"Expand and simplify.", lines:[qLine(MQx(qs))], fields:[{ t:"expr", P:O, mode:"exp", slips, lets:["x"] }], why:why(w), mq:null });
  }
  if(kind === "dos4"){
    /* (x + 5)(x − 5)(x² + 25) = x⁴ − 625 */
    const b = rnd(2, 5), sp1 = SPx("dos", Xm(), T(b)), P = pMul(sp1.P, [Mo(1, { x:2 }), Mo(b * b, {})]);
    const qs = `${sp1.fac}(x² + ${b * b})`;
    return item({ cat:"sp-extra", q:"Expand and simplify.", lines:[qLine(MQx(qs))], fields:[{ t:"expr", P:toO(P), mode:"exp", slips:[], lets:["x"], pow:true }],
      why:why(`${SOL(`${MQx(sp1.fac)} = ${MQx(sp1.exp)}`)}, then ${MQx(`(x² − ${b * b})(x² + ${b * b})`)} is a difference of two squares again: ${SOL(`${MQx("(x²)² − " + b * b + "²")} = ${MQx(pStr(P))}`)}`), mq:null });
  }
  if(kind === "quart"){
    /* x⁴ − 16 = (x² + 4)(x + 2)(x − 2) */
    const b = rnd(1, 3), P = [Mo(1, { x:4 }), Mo(-b * b * b * b, {})], qs = pStr(P);
    const ans = `(x² + ${b * b})(x + ${b})(x − ${b})`.replace("(x² + 1)", "(x² + 1)");
    return item({ cat:"sp-extra", q:"Factorise fully.", lines:[qLine(MQx(qs))], fields:[{ t:"expr", P:toO(P), mode:"fac", slips:[], qH:MQx(qs), lets:["x"], pow:true, ansS:ans }],
      why:why(`${MQx(qs)} is ${MQx(`(x²)² − ${b * b}²`)} = ${MQx(`(x² + ${b * b})(x² − ${b * b})`)}, and ${MQx(`x² − ${b * b}`)} is a difference of two squares again. ${SOL(`${MQx(qs)} = ${MQx(ans)}`)}`), mq:null });
  }
  if(kind === "shift"){
    /* (x + 1)² − 9 = (x + 4)(x − 2) */
    const h = rnd(1, 5) * (Math.random() < .5 ? 1 : -1), b = rnd(2, 6);
    const inner = `x ${h < 0 ? "−" : "+"} ${Math.abs(h)}`, qs = `(${inner})² − ${b * b}`;
    const P = pCollect([Mo(1, { x:2 }), Mo(2 * h, { x:1 }), Mo(h * h - b * b, {})]);
    const r1 = h + b, r2 = h - b, br = r => r === 0 ? "x" : `(x ${r < 0 ? "−" : "+"} ${Math.abs(r)})`;
    const ans = r2 === 0 ? `x${br(r1)}` : r1 === 0 ? `x${br(r2)}` : `${br(r1)}${br(r2)}`;
    return item({ cat:"sp-extra", q:"Factorise.", lines:[qLine(MQx(qs))], fields:[{ t:"expr", P:toO(P), mode:"fac", slips:[], qH:MQx(qs), lets:["x"], ansS:ans }],
      why:why(`It is ${MQx("a² − b²")} with ${MQx(`a = ${inner}`)} and ${MQx(`b = ${b}`)}: ${SOL(`${MQx(`(${inner} + ${b})(${inner} − ${b})`)} = ${MQx(ans)}`)}`), mq:null });
  }
  /* x⁴ + 6x² + 9 = (x² + 3)²: b is not a square, or x² − b would factorise again */
  const b = pick([2, 3, 5, 6, 7]), id = pick(["pp", "pm"]), sp = SPx(id, Mo(1, { x:2 }), T(b));
  return qFac(sp, "spicy", { cat:"sp-extra", noModel:true, pow:true });
}

/* ---------------- which pattern? ---------------- */
const PAT_OPTS = () => [{ id:"pp", h:MQx(PATTERN.pp) }, { id:"pm", h:MQx(PATTERN.pm) }, { id:"dos", h:MQx(PATTERN.dos) }, { id:null, h:"None of them", none:true }];
/* a polynomial (the tool's) that is a special product, or nearly */
function nearMiss(kind, A, B){
  const A2 = mMul(A, A), B2 = mMul(B, B), AB2 = mMul(Mo(2, {}), mMul(A, B));
  if(kind === "sum") return [A2, B2];
  if(kind === "neg") return [A2, pick([AB2, mNeg(AB2)]), mNeg(B2)];
  if(kind === "half") return [A2, mMul(A, B), B2];
  if(kind === "notsq"){ let c; do { c = rnd(2, 50); } while(Number.isInteger(Math.sqrt(c))); return [A2, Mo(-c, {})]; }
  if(kind === "mid"){ let h; const b = B.c; do { h = rnd(Math.max(1, b - 3), b + 3); } while(h === b); return [A2, Mo((Math.random() < .5 ? 1 : -1) * 2 * h * (isNum(A) ? 1 : A.c), isNum(A) ? {} : A.v), B2]; }
  return [A2, mNeg(B2)];
}
function pairFor(lv){
  if(lv === "sweet") return { A:Xm(), B:T(rnd(2, 9)) };
  if(lv === "mild") return Math.random() < .5 ? { A:Xm(), B:T(rnd(3, 11)) } : (() => { let k, b; do { k = rnd(2, 5); b = rnd(1, 7); } while(gcd(k, b) !== 1); return { A:T(k, "x"), B:T(b) }; })();
  let k, l; do { k = rnd(1, 5); l = rnd(1, 7); } while(gcd(k, l) !== 1);
  return Math.random() < .4 ? { A:T(k, "x"), B:T(l, "y") } : { A:T(k, "x"), B:T(l) };
}
function qWhichPat(lv, ids){
  ids = ids || ["pp", "pm", "dos"];
  const misses = lv === "sweet" ? [] : lv === "mild" ? ["mid", "sum"] : ["mid", "sum", "neg", "notsq", "half"];
  let P, c, tries = 0;
  do {
    const { A, B } = pairFor(lv);
    P = misses.length && Math.random() < .4 ? nearMiss(pick(misses), A, B) : expandId(pick(ids), A, B);
    c = classify(P); tries++;
  } while(tries < 50 && (USED.has("w:" + pStr(pCollect(P))) || c.cf > 1));
  USED.add("w:" + pStr(pCollect(P)));
  P = pCollect(P);
  const right = c.id || null;
  const opts = PAT_OPTS().map(o => ({ h:o.h, ok:o.id === right, none:o.none }));
  const txt = pStr(P);
  let w;
  if(right){ const sp = SPx(right, c.A, c.B); w = factorSol(sp, txt); }
  else {
    const s = spotFromP(P); S.q = s;
    try { w = `None of them. ${matchTipQ(s)}`; } finally { S.q = null; }
  }
  const it = item({ cat:"sp-which", q:`Which special product is ${MQx(txt)}?`, mc:opts, why:why(w), P:toO(P), right });
  return withModel(it, toolQ("spot", null, { P }), { after:true });
}
/* the tool's own words for a near miss (matchTip reads S.q) */
function matchTipQ(q){ const keep = S.q; S.q = q; try { return matchTip().replace(/ ✗\.?$/, "."); } finally { S.q = keep; } }
/* Which of these is a perfect square / a difference of two squares? (or which ISN'T) */
function qWhichOne(kind, lv, not){
  const { A, B } = pairFor(lv);
  const right = kind === "dos" ? expandId("dos", A, B) : expandId(pick(["pp", "pm"]), A, B);
  const isK = P => { const c = classify(P); return kind === "dos" ? c.id === "dos" && c.cf === 1 : (c.id === "pp" || c.id === "pm") && c.cf === 1; };
  const pool = kind === "dos" ? ["sum", "notsq", "pm", "pp", "half"] : ["sum", "mid", "neg", "half", "dos"];
  const make = k => k === "pp" || k === "pm" || k === "dos" ? expandId(k, A, B) : nearMiss(k, A, B);
  let opts = [];
  if(!not){
    opts.push({ P:right, ok:true });
    shuffle(pool).forEach(k => { if(opts.length >= 4) return; const P = pCollect(make(k)); if(!isK(P) && !opts.some(o => pStr(pCollect(o.P)) === pStr(P))) opts.push({ P, ok:false }); });
  } else {
    /* three that are, one that isn't */
    const odd = pCollect(make(pick(kind === "dos" ? ["sum", "notsq"] : ["sum", "half", "neg"])));
    opts.push({ P:odd, ok:true });
    for(let t = 0; t < 60 && opts.length < 4; t++){ const p2 = pairFor(lv), P = pCollect(kind === "dos" ? expandId("dos", p2.A, p2.B) : expandId(pick(["pp", "pm"]), p2.A, p2.B)); if(!opts.some(o => pStr(pCollect(o.P)) === pStr(P))) opts.push({ P, ok:false }); }
  }
  opts = shuffle(opts);
  const what = kind === "dos" ? "a difference of two squares" : "a perfect square";
  const okP = opts.find(o => o.ok).P;
  const c = classify(okP);
  const w = not ? `${MQx(pStr(pCollect(okP)))} isn't ${what}: ${matchTipQ(spotFromP(okP))} The others are.`
    : `${factorSol(SPx(c.id, c.A, c.B), pStr(pCollect(okP)))}`;
  const it = item({ cat:"sp-which", q:not ? `Which of these is NOT ${what}?` : `Which of these is ${what}?`, mc:opts.map(o => ({ h:MQx(pStr(pCollect(o.P))), ok:o.ok, P:toO(pCollect(o.P)) })), why:why(w), kindW:kind, not:!!not });
  return not ? Object.assign(it, { mq:null }) : withModel(it, toolQ("spot", null, { P:okP }), { after:true });
}

/* ---------------- spot the mistake ---------------- */
const RIGHT_ANS = "Nothing: it's right.";
function qMistake(sp, kind){
  const A = sp.A, B = sp.B, A2 = mMul(A, A), B2 = mMul(B, B), AB = mMul(A, B), name = who();
  let wrong, right, others, verb = "expanded", subj = sp.fac;
  const two = mStr(mMul(Mo(2, {}), AB));
  if(kind === "noab"){ wrong = `${mStr(A2)} + ${mStr(B2)}`; right = `The two rectangles are missing: ${MQx(`2 × ${mFac(A)} × ${mFac(B)} = ${two}`)}.`;
    others = [`The ${MQx(mStr(B2))} should be ${MQx(String(2 * (B.c || 1)))}${isNum(B) ? "" : mLets(B)[0]}.`, `It should be ${MQx(`${mStr(A2)} − ${mStr(B2)}`)}.`]; }
  else if(kind === "nostrip"){ wrong = `${mStr(A2)} − ${mStr(B2)}`; right = `Only the corner was taken away: the two strips ${MQx(`2 × ${mFac(A)} × ${mFac(B)} = ${two}`)} are missing, and the corner comes back.`;
    others = [`It should be ${MQx(`${mStr(A2)} + ${mStr(B2)}`)}.`, `The ${MQx(mStr(B2))} should be ${MQx("−" + two)}.`]; }
  else if(kind === "sqx"){ const s2 = Mo(A.c, A2.v); wrong = sp.id === "dos" ? `${mStr(s2)} − ${mStr(B2)}` : pStr(pCollect([s2, mMul(Mo(sp.id === "pp" ? 2 : -2, {}), AB), B2]));
    right = `${MQx(sqW(A))} is ${MQx(mStr(A2))}, not ${MQx(mStr(s2))}: the number in front is squared too.`;
    others = sp.id === "dos" ? [`The ${MQx("−" + mStr(B2))} should be ${MQx("+" + mStr(B2))}.`, `There should be a middle term.`] : [`The middle term should be ${MQx(mStr(AB))}.`, `The last term should be ${MQx(String(2 * B.c))}.`]; }
  else if(kind === "plus"){ wrong = `${mStr(A2)} + ${mStr(B2)}`; right = `${MQx(`${mStr(B)} × (−${mStr(B)}) = −${mStr(B2)}`)}: the corner is taken away, not added.`;
    others = [`There should be a middle term, ${MQx(two)}.`, `It should be ${MQx(`${mStr(A2)} + ${two} + ${mStr(B2)}`)}.`]; }
  else if(kind === "negb2"){ wrong = pStr(pCollect([A2, mNeg(mMul(Mo(2, {}), AB)), mNeg(B2)])); right = `The last term of a square is never negative: ${MQx(`(−${mStr(B)})² = +${mStr(B2)}`)}.`;
    others = [`The middle term should be ${MQx("+" + two)}.`, `There should be no middle term.`]; }
  else if(kind === "roots"){
    verb = "factorised"; subj = sp.exp;
    const wa = A.c > 1 ? A2 : A, wb = isNum(B) && B.c > 1 ? B2 : B;
    wrong = factorStr(sp.id, wa, wb);
    right = `${LV("a")} and ${LV("b")} are the square roots: ${MQx(`${mStr(A2)} = ${sqW(A)}`)} and ${MQx(`${mStr(B2)} = ${sqW(B)}`)}. It is ${MQx(factorStr(sp.id, A, B))}.`;
    others = [`The sign in the bracket is wrong.`, `It should be two different brackets.`];
  } else if(kind === "psq"){
    verb = "factorised"; subj = sp.exp; wrong = `(${mStr(A)} − ${mStr(B)})²`;
    right = `${MQx(wrong)} = ${MQx(pStr(expandId("pm", A, B)))}: it has a middle term, and ${MQx(sp.exp)} has none. It is ${MQx(factorStr("dos", A, B))}.`;
    others = [`It should be ${MQx(`(${mStr(A)} + ${mStr(B)})²`)}.`, `${MQx(sp.exp)} can't be factorised.`];
  } else if(kind === "sum"){
    verb = "factorised"; subj = `${mStr(A2)} + ${mStr(B2)}`; wrong = factorStr("dos", A, B);
    right = `${MQx(wrong)} = ${MQx(sp.exp)}, with the corner taken away. A sum of two squares doesn't factorise like this.`;
    others = [`The signs in the brackets should both be +.`, `It should be ${MQx(`(${mStr(A)} + ${mStr(B)})²`)}.`];
  } else {
    /* not fully: 3x² − 27 = (3x + 9)(x − 3) */
    verb = "factorised";
    const k = 3, b = sp.B.c; subj = `${k}x² − ${k * b * b}`; wrong = `(${k}x + ${k * b})(x − ${b})`;
    right = `It's equal, but not FULLY factorised: ${MQx(`${k}x + ${k * b}`)} still has ${k} in both terms. ${MQx(`${subj} = ${k}(x + ${b})(x − ${b})`)}.`;
    others = [`The signs in the brackets are the wrong way round.`, `It should be ${MQx(`(${k}x − ${k * b})(x + ${b})`)}.`];
  }
  const opts = shuffle([{ h:right, ok:true }, { h:others[0], ok:false }, { h:others[1], ok:false }]).concat([{ h:RIGHT_ANS, ok:false, none:true }]);
  const it = item({ cat:"sp-mistake", q:`${name} ${verb} ${MQx(subj)} and wrote ${MQx(wrong)}. What went wrong?`, mc:opts, why:why(right) });
  if(kind === "notfully" || kind === "sum") return Object.assign(it, { mq:null });
  if(verb === "factorised") return withModel(it, toolQ("factor", sp), { stop:sp.id === "dos" ? "turn" : "mid", mask:facMask(sp) });
  const mis = ["noab", "nostrip", "sqx", "plus"].includes(kind) ? { s:wrong, P:[], kind } : null;
  return withModel(it, toolQ("expand", sp, { mis }), { stop:"pic" });
}
/* Which is (x + 7)²? The right expansion among the tempting ones */
function qRightOne(sp){
  const A = sp.A, B = sp.B, A2 = mMul(A, A), B2 = mMul(B, B), AB = mMul(A, B);
  const cands = sp.id === "dos" ? [[A2, B2], [A2, mMul(Mo(-2, {}), AB), mNeg(B2)], [A2, mNeg(B)], [A2, mMul(Mo(2, {}), AB), mNeg(B2)]]
    : [[A2, B2], [A2, mMul(Mo(sp.id === "pp" ? 1 : -1, {}), AB), B2], [mMul(Mo(2, {}), A), mMul(Mo(2, {}), B)], [A2, mMul(Mo(sp.id === "pp" ? 2 : -2, {}), AB), mNeg(B2)], [A2, mNeg(B2)]];
  const opts = [{ h:MQx(sp.exp), ok:true }];
  shuffle(cands).forEach(c => { if(opts.length >= 4) return; const P = pCollect(c); const s = pStr(P); if(!oEq(toO(P), sp.O) && !opts.some(o => o.s === s)) opts.push({ h:MQx(s), ok:false, s }); });
  const it = item({ cat:"sp-mistake", q:`Which is ${MQx(sp.fac)}, expanded?`, mc:shuffle(opts), why:why(expandSol(sp)) });
  return withModel(it, toolQ("expand", sp), { stop:"pic" });
}

/* =====================================================================
   THE PAPERS — ten questions, Sweet to Spicy, within each pattern
   ===================================================================== */
let USED = new Set();
function fresh(gen, ok){
  for(let t = 0; t < 400; t++){
    const sp = gen(); if(!sp) continue;
    if(USED.has(sp.key)) continue;
    if(ok && !ok(sp)) continue;
    USED.add(sp.key); return sp;
  }
  return gen();
}
const coK = (lo, hi, blo, bhi) => { let k, b; do { k = rnd(lo, hi); b = rnd(blo, bhi); } while(gcd(k, b) !== 1); return [k, b]; };
/* the specs */
const G_ = {
  /* (x + 3)², (x − 4)², (x + 5)(x − 5) */
  x:   (id, lo, hi, flip) => () => SPx(id, Xm(), T(rnd(lo || 2, Math.min(hi || 9, id === "dos" ? 10 : 12))), { flip:id === "dos" && (flip == null ? Math.random() < .5 : flip) }),
  /* (2x + 3)², (3x − 1)², (4x + 5)(4x − 5) */
  kx:  (id, khi, bhi, blo) => () => { const [k, b] = coK(2, khi || 5, blo || 1, bhi || 7); return SPx(id, T(k, "x"), T(b), { flip:id === "dos" && Math.random() < .5 }); },
  /* the number first: (7 − x)², (5 − 2x)², (9 + 2x)(9 − 2x) */
  num1:(id, k) => () => { const a = rnd(3, 9), c = k ? rnd(2, 3) : 1; return gcd(a, c) === 1 ? SPx(id, T(a), T(c, "x"), { flip:id === "dos" && Math.random() < .5 }) : null; },
  /* two pronumerals: (3x − 2y)², (5x + 2y)(5x − 2y) */
  two: (id) => () => { const [k, l] = coK(1, 5, 1, 5); return k === l ? null : SPx(id, T(k, "x"), T(l, "y"), { flip:id === "dos" && Math.random() < .5 }); }
};
const E1 = (g, ok) => fresh(g, ok);
/* numbers */
const N_ = {
  ppS:  () => pick([() => NUMx("pp", 100, rnd(1, 9)), () => NUMx("pp", 50, rnd(1, 3)), () => NUMx("pp", 20, rnd(1, 3))])(),
  pmS:  () => pick([() => NUMx("pm", 100, rnd(1, 3)), () => NUMx("pm", 50, rnd(1, 2))])(),
  dosS: () => NUMx("dos", pick([20, 30, 40, 50, 100]), rnd(1, 3), { flip:Math.random() < .5 }),
  ppM:  () => pick([() => NUMx("pp", 100, rnd(4, 12)), () => NUMx("pp", 50, rnd(2, 6)), () => NUMx("pp", 30, rnd(1, 4)), () => NUMx("pp", 20, rnd(4, 9))])(),
  pmM:  () => pick([() => NUMx("pm", 100, rnd(2, 8)), () => NUMx("pm", 50, rnd(1, 4)), () => NUMx("pm", 20, rnd(1, 3)), () => NUMx("pm", 40, rnd(1, 3))])(),
  dosM: () => NUMx("dos", pick([30, 40, 50, 60, 70, 80, 100]), rnd(2, 6), { flip:Math.random() < .5 }),
  fM:   () => { const pr = pick([[61, 39], [57, 43], [55, 45], [83, 17], [75, 25], [104, 96], [102, 98], [51, 49], [65, 35], [72, 28]]); return NUMx("dos", pr[0], pr[1], { numF:true }); },
  ppH:  () => pick([() => NUMx("pp", 200, rnd(1, 9)), () => NUMx("pp", 1000, rnd(1, 9)), () => NUMx("pp", 300, rnd(1, 4))])(),
  pmH:  () => pick([() => NUMx("pm", 200, rnd(1, 5)), () => NUMx("pm", 1000, rnd(1, 9)), () => NUMx("pm", 500, rnd(1, 4))])(),
  dosH: () => NUMx("dos", pick([100, 200, 1000]), rnd(2, 9), { flip:Math.random() < .5 }),
  fH:   () => { const a = pick([2026, 1999, 2025, 501, 1003]), d = pick([1, 2, 3, 4]); return NUMx("dos", a, a - 2 * d > 0 ? a - 2 * d : a - 2, { numF:true }); }
};
const NF = g => fresh(g);
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" },
  mild:{ name:"Mild", ico:"🍃" },
  medium:{ name:"Medium", ico:"🌶️" },
  spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  ps:{
    sweet:"(x + 3)² and (x − 4)² with the pronumerals printed: find a and b, expand, factorise x² + 8x + 16, 103² in your head, and test the tempting x² + 9.",
    mild:"(2x + 3)², (3x − 1)² and (7 − x)²: the working with gaps, 98² and 53², spot the mistake, factorise 4x² + 12x + 9, the missing term.",
    medium:"Typed answers: two pronumerals, (5 − 2x)², 1003², which pattern, a common factor first, a square garden; the model on request.",
    spicy:"(x² + 3)², (x + 3)² − (x − 3)², 997², (ax + b)² worked backwards, a² + b² and ab to (a + b)², x⁴ + 6x² + 9; the model on request."
  },
  dos:{
    sweet:"(x + 5)(x − 5) with the pronumerals printed: find a and b, expand, factorise x² − 25, 49 × 51 in your head, and test the tempting x² + 9.",
    mild:"(3x + 4)(3x − 4), the working with gaps, 47 × 53 and 61² − 39², spot the mistake, factorise 9x² − 16 and 49 − x², the missing term.",
    medium:"Typed answers: two pronumerals, (9 − 2x)(9 + 2x), 103 × 97, 75² − 25², a common factor first, a square cut from a square; the model on request.",
    spicy:"x⁴ − 16 fully, (x + 1)² − 9, 2026² − 2024², a + b and a − b to a² − b², x³ − 9x, (2x + 1)² − (2x − 1)²; the model on request."
  },
  mix:{
    sweet:"All three patterns with the pronumerals printed: expand, factorise, which pattern is it, 103² and 49 × 51 in your head.",
    mild:"(2x + 3)², (3x − 4)(3x + 4), the working with gaps, 98² and 61² − 39², which pattern, spot the mistake, the missing term.",
    medium:"Typed answers, all three patterns: two pronumerals, the number first, big numbers, which pattern, a common factor first; the model on request.",
    spicy:"Powers, two brackets, numbers in the thousands, working backwards, the identities with numbers, factorising fully; the model on request."
  }
};
function paperPS(lv){
  if(lv === "sweet") return [
    () => qAB(E1(G_.x(pick(["pp", "pm"]), 2, 9))),
    () => qExp(E1(G_.x("pp", 2, 9)), lv),
    () => qExp(E1(G_.x("pm", 2, 9)), lv),
    () => qRightOne(E1(G_.x("pp", 3, 9))),
    () => qNumWork(NF(N_.ppS)),
    () => qValue(E1(G_.x("pp", 2, 6)), "noab"),
    () => qFac(E1(G_.x("pp", 2, 9)), lv),
    () => qFac(E1(G_.x("pm", 2, 9)), lv),
    () => qMissing("c", lv),
    () => qExp(E1(G_.x(pick(["pp", "pm"]), 6, 12)), lv)
  ];
  if(lv === "mild") return [
    () => qExp(E1(G_.kx("pp")), lv),
    () => qExp(E1(G_.kx("pm")), lv),
    () => qWorking(E1(G_.kx(pick(["pp", "pm"])))),
    () => qMistake(E1(G_.kx(pick(["pp", "pm"]))), "sqx"),
    () => qNum(NF(N_.pmM), lv),
    () => qNum(NF(N_.ppM), lv),
    () => qFac(E1(G_.kx("pp", 4, 6, 2)), lv),
    () => qFac(E1(G_.x("pm", 5, 12)), lv),
    () => qMistake(E1(G_.x("pm", 3, 9)), pick(["nostrip", "negb2"])),
    () => qMissing("b", lv)
  ];
  if(lv === "medium") return [
    () => qExp(E1(G_.kx("pp", 5, 9)), lv),
    () => qExp(E1(G_.two("pm")), lv),
    () => qExp(E1(G_.num1("pm", true)), lv),
    () => qNum(NF(pick([N_.ppH, N_.pmH])), lv),
    () => qWhichPat(lv, ["pp", "pm"]),
    () => qFac(E1(G_.kx("pm", 5, 9, 2)), lv),
    () => qFac(E1(G_.two("pp")), lv),
    () => qCF(pick(["pp", "pm"])),
    () => qContext(pick(["garden", "photo"]), lv),
    () => qMissing("k", lv)
  ];
  return [
    () => qExtra("sqPow"),
    () => qExtra(pick(["diff", "plus"])),
    () => qNum(NF(pick([N_.ppH, N_.pmH])), lv),
    () => qBack(),
    () => qApply(pick(["pp1", "pm1", "sum"])),
    () => qExtra("two"),
    () => qCF(pick(["pp", "pm"])),
    () => qMistake(E1(G_.kx(pick(["pp", "pm"]), 4, 6, 2)), "roots"),
    () => qWhichOne("pp", lv, Math.random() < .5),
    () => qExtra("powF")
  ];
}
function paperDOS(lv){
  if(lv === "sweet") return [
    () => qAB(E1(G_.x("dos", 2, 9))),
    () => qExp(E1(G_.x("dos", 2, 9, false)), lv),
    () => qExp(E1(G_.x("dos", 4, 12, true)), lv),
    () => qRightOne(E1(G_.x("dos", 3, 9))),
    () => qNumWork(NF(N_.dosS)),
    () => qValue(E1(G_.x("dos", 2, 6)), "plus"),
    () => qFac(E1(G_.x("dos", 2, 9)), lv),
    () => qFac(E1(G_.x("dos", 6, 12)), lv),
    () => qMissing("d", lv),
    () => qWhichOne("dos", lv)
  ];
  if(lv === "mild") return [
    () => qExp(E1(G_.kx("dos")), lv),
    () => qExp(E1(G_.kx("dos", 4, 9)), lv),
    () => qWorking(E1(G_.kx("dos", 5, 9))),
    () => qNum(NF(N_.dosM), lv),
    () => qNum(NF(N_.fM), lv),
    () => qMistake(E1(G_.kx("dos")), "sqx"),
    () => qFac(E1(G_.kx("dos", 5, 7, 2)), lv),
    () => qFac(E1(G_.num1("dos")), lv),
    () => qMissing("dk", lv),
    () => qValue(E1(G_.x("dos", 2, 6)), null)
  ];
  if(lv === "medium") return [
    () => qExp(E1(G_.two("dos")), lv),
    () => qExp(E1(G_.num1("dos", true)), lv),
    () => qNum(NF(N_.dosH), lv),
    () => qNum(NF(N_.fM), lv),
    () => qWhichOne("dos", lv),
    () => qFac(E1(G_.kx("dos", 5, 9, 2)), lv),
    () => qFac(E1(G_.two("dos")), lv),
    () => qCF(pick(["dos", "dosR"])),
    () => qContext(pick(["cut", "rug"]), lv),
    () => qMistake(E1(G_.x("dos", 3, 9)), "psq")
  ];
  return [
    () => qExtra("quart"),
    () => qExtra("shift"),
    () => qNum(NF(N_.fH), lv),
    () => qApply("dos1"),
    () => qApply("dos2"),
    () => qCF(pick(["dosK", "x"])),
    () => qExtra("dosDiff"),
    () => qMistake(E1(G_.x("dos", 2, 5)), "notfully"),
    () => qWhichOne("dos", lv, true),
    () => qExtra("dos4")
  ];
}
function paperMix(lv){
  const ab = () => pick(["pp", "pm", "dos"]);
  if(lv === "sweet") return [
    () => qAB(E1(G_.x(ab(), 2, 9))),
    () => qExp(E1(G_.x("pp", 2, 9)), lv),
    () => qExp(E1(G_.x("dos", 2, 9)), lv),
    () => qExp(E1(G_.x("pm", 2, 9)), lv),
    () => qNumWork(NF(pick([N_.ppS, N_.dosS]))),
    () => qWhichPat(lv),
    () => qFac(E1(G_.x("pp", 2, 9)), lv),
    () => qFac(E1(G_.x("dos", 2, 9)), lv),
    () => qValue(E1(G_.x(pick(["pp", "dos"]), 2, 6)), null),
    () => qMissing(pick(["c", "d"]), lv)
  ].map((f, i) => i === 8 ? () => { const sp = E1(G_.x(pick(["pp", "dos"]), 2, 6)); return qValue(sp, sp.id === "pp" ? "noab" : "plus"); } : f);
  if(lv === "mild") return [
    () => qExp(E1(G_.kx("pm")), lv),
    () => qExp(E1(G_.kx("dos")), lv),
    () => qWorking(E1(G_.kx("pp"))),
    () => qNum(NF(N_.pmM), lv),
    () => qNum(NF(N_.fM), lv),
    () => qWhichPat(lv),
    () => qFac(E1(G_.kx("pp", 4, 6, 2)), lv),
    () => qFac(E1(G_.kx("dos", 5, 7, 2)), lv),
    () => qMistake(E1(G_.kx(ab())), "sqx"),
    () => qMissing(pick(["b", "dk"]), lv)
  ];
  if(lv === "medium") return [
    () => qExp(E1(G_.two("pp")), lv),
    () => qExp(E1(G_.num1(pick(["pm", "dos"]), true)), lv),
    () => qNum(NF(pick([N_.ppH, N_.pmH, N_.dosH])), lv),
    () => qWhichPat(lv),
    () => qFac(E1(G_.kx("pm", 5, 9, 2)), lv),
    () => qFac(E1(G_.two("dos")), lv),
    () => qCF(pick(["pp", "pm", "dos", "dosR"])),
    () => qContext(pick(["garden", "photo", "cut", "rug"]), lv),
    () => qMistake(E1(G_.x(pick(["pp", "dos"]), 3, 9)), "pick"),
    () => qMissing("k", lv)
  ].map((f, i) => i === 8 ? () => { const sp = E1(G_.x(pick(["pp", "dos"]), 3, 9)); return qMistake(sp, sp.id === "dos" ? "psq" : "noab"); } : f);
  return [
    () => qExtra(pick(["sqPow", "dos4"])),
    () => qExtra(pick(["diff", "plus", "dosDiff"])),
    () => qNum(NF(pick([N_.ppH, N_.pmH, N_.fH])), lv),
    () => qBack(),
    () => qApply(pick(["pp1", "pm1", "sum", "dos1", "dos2"])),
    () => qExtra("twoF"),
    () => qCF(pick(["pp", "dosK", "x"])),
    () => qExtra(pick(["quart", "shift", "powF"])),
    () => qWhichPat(lv),
    () => qMistake(E1(G_.x("dos", 2, 5)), "notfully")
  ];
}
function buildPaper(lv, scope){
  scope = scope || CFG.scope;
  USED = new Set(); lastNames = [];
  const gens = scope === "ps" ? paperPS(lv) : scope === "dos" ? paperDOS(lv) : paperMix(lv);
  const items = [];
  gens.forEach(g => {
    let it = null;
    for(let t = 0; t < 6 && !it; t++){ try { it = g(); } catch(e){ if(window.__SPQ_DEBUG__) console.error(e); it = null; } }
    if(it) items.push(it);
  });
  return items.slice(0, QUIZ_N);
}

/* =====================================================================
   THE MODEL: the tool's board for this question, stopped short of the answer
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
/* gated: the gate covers the board (on request and not asked for yet, or a board that would give the answer away) */
const gated = it => !!(it && it.mq && !it.settled && (it.after || (onRequest() && !it.modelOpen)));
/* the quiz's steps are the tool's, without the ones that draw nothing (find a and b is a question of its own; the vote is the class's) */
function quizSteps(){
  buildSteps();
  ST = ST.filter(s => s.id !== "ab" && s.id !== "vote");
  IDX = {}; ST.forEach((s, i) => { if(IDX[s.id] == null) IDX[s.id] = i; });
}
function limitStep(){
  if(!MQ || !MQ.mq || !S.q) return 1;
  if(MQ.settled) return lastStep();
  const i = MQ.stop ? IDX[MQ.stop] : null;
  return i == null ? lastStep() : Math.max(1, i);
}
/* a wrong first answer plays the model to the answer */
function ansStep(){
  for(const id of ["simp", "read", "add", "verdict", "ans"]) if(IDX[id] != null) return IDX[id];
  return lastStep();
}
function keepModel(){ if(MQ && MQ.mq){ MQ.V = Object.assign({}, S.V); MQ.mStep = S.step; } }
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ !== it) keepModel();
  MQ = it; S.tw = null; S.vary = null; S.drag = null;
  if(!it || !it.mq){ S.q = null; ST = []; IDX = {}; return; }
  S.q = it.mq; S.V = Object.assign({}, it.V);
  quizSteps(); hintKey = ""; tlKey = ""; scaleKey = ""; SC = null;
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
/* the board in real pixels: no statement above it here, the figure takes the board */
function modelLayout(){
  const wrap = $("boardWrap");
  const W = Math.max(260, wrap.clientWidth), H = Math.max(200, wrap.clientHeight);
  const fs = clamp(Math.min(W / 36, H / 22), 12, 20);
  G = { W, H, fs, fz:1, top:0, showPat:false, noFig:false, side:0 };
  placeFig({ x:fs * .4, y:-fs * .5, w:W - fs * .8, h:H + fs * .2 });
}
function drawBoard(){
  modelLayout();
  const V = lensNow();
  const key = [S.q.uid, G.W, G.H, G.fs, G.ox, G.oy, G.u, ST.length, V.a, V.b, V.x, V.y, !!(MQ && MQ.settled)].join("|");
  if(key !== tlKey){ tlKey = key; buildTL(); }
  renderBoard();
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function fitHint(){
  const h = $("bHint"), key = (S.q && S.q.uid) + "|" + ST.length + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip} ${LOCK}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
}
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : ""}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function varyLetsQ(){
  const q = S.q; if(!q || q.mode === "num" || q.mode === "numF" || (q.mode === "spot" && q.verdict === "none" && q.miss !== "mid")) return [];
  return (q.lets || []).filter(l => l === "x" || l === "y");
}
const VIEW = { expand:"The square", num:"Not to scale", numF:"Not to scale", factor:"Read the sides", spot:"Which pattern?" };
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  const lets = has ? varyLetsQ() : [];
  $("varyBtn").style.visibility = lets.length ? "" : "hidden";
  $("viewTag").textContent = !S.q ? "" : S.q.mode === "spot" && S.q.cf ? "Common factor first" : VIEW[S.q.mode] || "The model";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked0 = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked0 ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked0 ? "Check your answer to see the rest of the model" : "Next step of the model";
  $("varyL").innerHTML = lets.map(LV).join(", ");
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
    $("gateP").textContent = after ? "The picture for this one would give the answer away. It appears when you've checked your answer." : "Try it in your head first. If you're stuck, the model can help: the square cut into its pieces, step by step.";
    $("gateBtn").hidden = after; $("gateSmall").hidden = after;
  }
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; renderHint(); panelHead(); return; }
  drawBoard();
  renderHint(); panelHead();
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
  if(S.vary) busy = true;
  paintModel();
  if((busy || S.vary) && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1800 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  S.vary = null; S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.vary = null; S.pr = 1; startTw(-1);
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
/* vary: the pronumerals sweep long and short on their own; every piece stretches with them */
function startVary(){
  if(!S.q || gated(MQ) || !G) return;
  if(S.vary){ S.V = Object.assign({}, S.vary.base); S.vary = null; wake(); return; }
  const lets = varyLetsQ(); if(!lets.length) return;
  const R = {}; lets.forEach(l => { R[l] = rangeOf(l); });
  S.vary = { t0:performance.now(), dur:3600, lets, base:Object.assign({}, S.V), R };
  wake();
}
$("varyBtn").addEventListener("click", startVary);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});
/* drag a letter's length along the top edge (the tool's handles) */
const svgEl = $("board");
const live = () => !!(MQ && MQ.mq && S.q && !gated(MQ) && G);
function boardPt(e){ const r = svgEl.getBoundingClientRect(); return { x:(e.clientX - r.left) * G.W / r.width, y:(e.clientY - r.top) * G.H / r.height }; }
svgEl.addEventListener("pointerdown", e => {
  if(!live()) return;
  const h = e.target.closest && e.target.closest(".grab"); if(!h) return;
  e.preventDefault();
  const l = h.dataset.l;
  S.vary = null;
  S.drag = { l, base:+h.dataset.base, dir:+h.dataset.dir, R:rangeOf(l), id:e.pointerId };
  try { svgEl.setPointerCapture(e.pointerId); } catch(err){}
});
svgEl.addEventListener("pointermove", e => {
  if(!S.drag || !live()) return;
  const p = boardPt(e), d = S.drag;
  S.V[d.l] = clamp(d.dir * (p.x - d.base) / G.u, d.R.lo, d.R.hi);
  S.dragged = true;
  paintModel();
});
const endDrag = () => { if(!S.drag) return; S.drag = null; paintModel(); };
svgEl.addEventListener("pointerup", endDrag);
svgEl.addEventListener("pointercancel", endDrag);

/* =====================================================================
   MARKING
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const PARSE_MSG = { chars:"Use numbers, letters, brackets, + and −. Type x² as x^2.", x2:"Type the square as x^2 (or x²), not x2.",
  pow:"Write a power with ^, like x^2 or (x + 3)^2.", gap:"Something is missing: check the + and − signs.", inner:"A bracket needs something in it.",
  open:"A bracket is open: close it with ).", order:"Put the number in front: 3x, not x3.", empty:"Type your answer first." };
function readInt(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/[\s,]+/g, "");
  const m = s.match(/^\(([+-]?\d+)\)$/); if(m) s = m[1];
  if(!/^[+-]?\d+$/.test(s)) return null;
  return parseInt(s, 10);
}
/* a single term typed in a box: 6, −3, 4x, 3x^2, 2xy */
function readTerm(raw){
  const ex = parseEx(String(raw == null ? "" : raw).replace(/(\d)[\s,](?=\d{3}\b)/g, "$1"));
  if(ex.err) return { err:PARSE_MSG[ex.err] || "Type a term, like 6, −3 or 4x." };
  if(ex.parts.length !== 1 || ex.parts[0].brs.length) return { err:"One term in each box, like 6, 4x or 9x^2." };
  const pt = ex.parts[0];
  return { c:pt.s * pt.m.c, k:pt.m.k };
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number, like 2491 or −3." };
  if(v === f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markTerm(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const t = readTerm(raw);
  if(t.err) return { invalid:t.err };
  const P = tmP(t.c, t.k);
  if(oEq(P, f.ans)) return { ok:true };
  if(f.mag && t.c < 0 && oEq(oNeg(P), f.ans)) return { nudge:"The sign in front of this box is printed already: type the term without its sign." };
  if(oEq(oNeg(P), f.ans)) return { ok:false, why:pKeys(f.ans).length === 1 && Object.keys(f.ans)[0] !== "" ? `${LV("a")} and ${LV("b")} are the parts of the pattern without their signs: the signs are in the pattern itself.` : "Check the sign." };
  const k = pKeys(f.ans)[0];
  if(k != null && pKeys(P)[0] === k && P[k] !== f.ans[k] && P[k] * P[k] === f.ans[k]) return { ok:false, why:`Square the number too: ${minus(P[k])}² = ${f.ans[k]}.` };
  return { ok:false };
}
function analyse(ex){
  const lone = {}; let br = false, dup = false;
  ex.parts.forEach(pt => { if(pt.brs.length) br = true; else { const k = pt.m.k; if(lone[k]) dup = true; lone[k] = 1; } });
  return { br, dup };
}
/* an answer read as a product: right value? fully factorised? */
function markFacEx(f, ex){
  const Q = exPoly(ex);
  if(oEq(Q, f.P)){
    const nf = notFully(ex);
    if(nf) return { nudge:nf.msg };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => oEq(o.Q, Q));
  return { ok:false, why:`Expand yours: ${exH(ex)} = ${pH(Q, true)}. It should come to ${f.qH || pH(f.P, true)}.` + (sl ? " " + sl.msg : "") };
}
function markExpr(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const ex = parseEx(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || (f.mode === "fac" ? "Type the factorised form, like (x + 3)² or (x + 5)(x − 5)." : "Type the expansion, like x^2 + 6x + 9.") };
  if(f.mode === "fac") return markFacEx(f, ex);
  const P = exPoly(ex), a = analyse(ex);
  if(oEq(P, f.P)){
    if(a.br) return { nudge:"That's equal, but it still has brackets: expand them." };
    if(a.dup) return { nudge:"That's equal, but there are like terms to collect: add them into one term each." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => oEq(o.Q, P));
  if(sl) return { ok:false, why:sl.msg };
  if(oEq(oNeg(P), f.P)) return { ok:false, why:"Every sign is the wrong way round." };
  const ks = pKeys(f.P), ps = pKeys(P);
  const wrongK = ks.filter(k => (P[k] || 0) !== f.P[k]);
  if(wrongK.length === 1 && ps.length === ks.length) return { ok:false, why:`Nearly: check the ${monoH(wrongK[0]) || "number"} ${wrongK[0] ? "term" : "term (the number on its own)"}.` };
  return { ok:false };
}
/* the term boxes when expanding: a box before each printed pronumeral, the first term printed at Sweet */
function markTerms(f, s){
  const P = {}, slotOk = [];
  for(let j = 0; j < f.slots.length; j++){
    const sl = f.slots[j];
    if(sl.fixed){ P[sl.k] = (P[sl.k] || 0) + sl.c; slotOk.push(true); continue; }
    const raw = s.vals[f.base + j];
    if(empty(raw)) return { invalid:sl.k ? `Fill in every box. One ${monoH(sl.k)} is 1${monoH(sl.k)}: type 1.` : "Fill in every box." };
    const v = readInt(raw);
    if(v == null) return { invalid:"Type whole numbers in the boxes; the pronumerals are printed for you." };
    let c = v;
    if(j > 0 && f.signed){
      const sg = s.sgn[f.base + j];
      if(!sg) return { invalid:"Choose + or − between the terms: press the ± button." };
      if(v < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
      c = sg * v;
    }
    P[sl.k] = (P[sl.k] || 0) + c;
    slotOk.push(c === sl.c);
  }
  s.slotOk = slotOk;
  if(oEq(P, f.P)) return { ok:true };
  const sl = (f.slips || []).find(o => oEq(o.Q, pClean(P)));
  return { ok:false, why:sl ? sl.msg : null };
}
/* the boxes of a frame put together, and read as one expression */
function frameString(f, s){
  let out = "";
  for(const tk of f.toks){
    if(tk.t === "p"){ out += tk.s === "²" ? "^2" : tk.s.replace(/−/g, "-"); continue; }
    if(tk.t === "sg"){
      if(!tk.own) continue;
      const sg = s.sgn[f.base + tk.i];
      if(!sg) return { invalid:"Choose + or − in the brackets: press the ± button." };
      out += sg < 0 ? "-" : "+"; continue;
    }
    const raw = s.vals[f.base + tk.i];
    if(empty(raw)) return { invalid:"Fill in every box." };
    const v = readInt(raw);
    if(v == null) return { invalid:"Type a whole number in each box; the brackets and the pronumerals are printed." };
    if(tk.signed){
      const sg = s.sgn[f.base + tk.i];
      if(!sg) return { invalid:"Choose + or − in the brackets: press the ± button." };
      if(v < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
      out += (sg < 0 ? "-" : "+") + v; continue;
    }
    out += (v < 0 ? "(" + v + ")" : String(v));
  }
  out = out.replace(/\+\(-(\d+)\)/g, "-$1").replace(/\+-/g, "-").replace(/\((-\d+)\)([a-z(])/g, (m, n, nx) => n + nx);
  return { str:out };
}
function markFrame(f, s){
  const r = frameString(f, s);
  if(r.invalid) return { invalid:r.invalid };
  if(r.nudge) return { nudge:r.nudge };
  const ex = parseEx(r.str);
  if(ex.err) return { invalid:"Check the boxes: " + (PARSE_MSG[ex.err] || "something can't be read.") };
  return markFacEx(f, ex);
}
function markStep(it, s){
  if(s.t === "fields"){
    s.slotOk = null;
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "term" ? markTerm(f, s.vals[f.base])
      : f.t === "expr" ? markExpr(f, s.vals[f.base]) : f.t === "frame" ? markFrame(f, s) : markTerms(f, s));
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
    if(!it.mq || it.after) return setPrompt("", "");
    const arr = `<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span>`;
    if(gated(it)) return setPrompt(`${arr}<span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`${arr}<span>${it.mq.mode === "num" || it.mq.mode === "numF" ? "The square shows the pieces: Show me if it helps." : it.mq.mode === "factor" || it.mq.mode === "spot" ? "Find the sides of the square in the model: Show me if it helps." : "Use the model if it helps: Show me, or drag the length of " + LV("x") + "."}</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
/* a printed bit of a frame: letters italic, signs spaced, the square raised */
function frameP(str){
  if(/^[a-z](\^\d)?$/.test(str)) return monoH(str);
  if(str === "+" || str === "−" || str === "-") return `<span class="op">${str === "+" ? "+" : "−"}</span>`;
  if(str === "²") return `<sup class="pw">2</sup>`;
  return esc(str);
}
const sgnBtn = (s, b, locked) => { const sv = s.sgn[b]; return `<button class="sgn${sv ? " set" : ""}" type="button" data-sg="${b}"${locked ? " disabled" : ""} aria-label="Plus or minus">${sv === 1 ? "+" : sv === -1 ? "−" : "±"}</button>`; };
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "term") return `<input class="cell tmI${f.wide ? " wide" : ""}${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="A missing value">`;
  if(f.t === "expr") return `<input class="cell expr${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "frame"){
    return `<span class="frame">` + f.toks.map(tk => {
      if(tk.t === "p") return frameP(tk.s);
      const b = f.base + tk.i;
      if(tk.t === "sg") return sgnBtn(s, b, locked);
      return `<input class="cell fbx fbN${m}" data-v="${b}" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(b)}"${ro} aria-label="A box">`;
    }).join("") + `</span>`;
  }
  /* term boxes: a box before each printed pronumeral, + or ± between */
  return `<span class="slots">` + f.slots.map((sl, j) => {
    const b = f.base + j, okc = s.slotOk && s.marks ? (s.slotOk[j] ? " right" : " wrong") : m;
    if(sl.fixed) return (j > 0 ? `<span class="op">${sl.c < 0 ? "−" : "+"}</span>` : (sl.c < 0 ? "−" : "")) + `<span class="slot fixed">${monoH(sl.k)}</span>`;
    let sign = "";
    if(j > 0) sign = f.signed ? sgnBtn(s, b, locked) : `<span class="op">+</span>`;
    return `${sign}<span class="slot"><input class="cell co${okc}" data-v="${b}" inputmode="numeric" autocomplete="off" value="${val(b)}"${ro} aria-label="Term ${j + 1}">${sl.k ? `<span class="mono">${monoH(sl.k)}</span>` : ""}</span>`;
  }).join("") + `</span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}${o.none ? " noneOpt" : ""}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.workLines) h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  const ex = s.fields.find(f => f.t === "expr");
  if(ex && !locked){
    const ls = (ex.lets && ex.lets.length ? ex.lets : ["x"]).slice(0, 2);
    h += `<div class="preview" id="pv"></div><div class="keys">` + ls.map(l => `<button type="button" class="kb" data-ins="${l}">${LV(l)}</button>`).join("")
      + `<button type="button" class="kb" data-ins="²">${LV(ls[0])}²</button>` + (ex.pow ? `<button type="button" class="kb" data-ins="⁴">${LV(ls[0])}⁴</button>` : "")
      + (ex.mode === "fac" ? `<button type="button" class="kb" data-ins="(">(</button><button type="button" class="kb" data-ins=")">)</button>` : "")
      + `<button type="button" class="kb" data-ins="−">−</button><span class="typeHint">Type it like <kbd>${ex.mode === "fac" ? "(x + 3)^2" : "x^2 + 6x + 9"}</kbd>${ex.mode === "fac" ? " or <kbd>(x + 5)(x − 5)</kbd>" : ", in any order"}</span></div>`;
  } else if(s.fields.some(f => f.t === "terms") && !locked){
    h += `<div class="typeHint">Type the numbers; the pronumerals are printed.${s.fields.some(f => f.t === "terms" && f.signed) ? " Press <b>±</b> to choose + or −." : ""}</div>`;
  } else if(s.fields.some(f => f.t === "frame") && !locked){
    const fr = s.fields.find(f => f.t === "frame");
    h += `<div class="typeHint">A whole number in each box; the brackets and the pronumerals are printed.${fr.toks.some(t => t.t === "sg") ? " Press <b>±</b> to choose + or −." : ""}</div>`;
  } else if(s.fields.some(f => f.t === "term") && !locked){
    const nums = s.fields.every(f => f.t !== "term" || pKeys(f.ans).every(k => k === ""));
    h += nums ? `<div class="typeHint">Type a number in each box.</div>` : `<div class="typeHint">Type a number or a term, like <kbd>9</kbd>, <kbd>3x</kbd> or <kbd>4x^2</kbd>.</div>`;
  } else if(s.fields.some(f => f.t === "num") && s.fields.length > 1 && !locked){
    h += `<div class="typeHint">Type a whole number in each box.</div>`;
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
  if(it.working) h += `<div class="working givens">${it.working}</div>`;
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
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => [el].concat([...el.querySelectorAll(".wLine")]).some(x => x.scrollWidth > x.clientWidth + 1) || el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
/* a typed answer, set out as maths as it is typed */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0], f = s.fields.find(x => x.t === "expr"); if(!f) return;
  const raw = s.vals[f.base];
  if(empty(raw)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
  const ex = parseEx(raw);
  pv.innerHTML = ex.err ? `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[ex.err] || "?"}</span>` : `<span class="pvL">Reads as</span><span class="pvE">${exH(ex)}</span>`;
}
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
      if(inp.classList.contains("expr")) preview();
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
      const inp = card.querySelector("input.expr:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      inp.focus(); inp.setSelectionRange(a + b.dataset.ins.length, a + b.dataset.ins.length);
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
    /* the sides and the words unmask: rebuild them */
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
const CAT_NAMES = { "sp-expand":"Expanding special products", "sp-factor":"Factorising special products", "sp-ab":"Finding a and b",
  "sp-working":"Completing the working", "sp-number":"Mental arithmetic", "sp-value":"Testing with numbers", "sp-which":"Spot the pattern",
  "sp-mistake":"Spot the mistake", "sp-missing":"The missing term", "sp-back":"Working backwards", "sp-apply":"Using the identities",
  "sp-cf":"A common factor first", "sp-context":"In context", "sp-extra":"Powers, two brackets and two pronumerals" };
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
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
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
  keepModel(); MQ = null;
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
window.__SPQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markExpr, markFrame, frameString,
  parseEx, exPoly, exH, oEq, pKeys, pH, pS, notFully, toO, SPx, NUMx, expSlips, facSlips, canDraw, toolQ, modelNext, modelBack, limitStep, ansStep, HIDE, paintModel, modelTag,
  qExp, qFac, qAB, qWorking, qNum, qNumWork, qValue, qMissing, qBack, qApply, qContext, qCF, qExtra, qWhichPat, qWhichOne, qMistake, qRightOne, evalS, settle, loadModel, classify, spotFromP,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
