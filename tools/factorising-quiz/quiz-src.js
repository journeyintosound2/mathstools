/* =====================================================================
   FACTORISING — STUDENT QUIZZES (2026-12-10)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/factorising-quiz/quiz-src.js + the teaching tool's maths,
   steps, algebra tiles and board (tools/tool-shell/src/factorising.html),
   joined by tools/factorising-quiz/build.py. Fix the engine in the tool,
   then re-run build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.FQ.scope): Common factor · Monic ·
   Non-monic · Mixed. Each runs Sweet to Spicy within its dot point.

   The card on the left is ONE question and ONE answer. The panel on the
   right is the TEACHING TOOL'S BOARD for that question and nothing else:
   the algebra tiles (take them from the panel, build the rectangle, Check
   it) for a quadratic, the factor tiles for a common factor, the grid or
   the pairs when the tiles would be too many. Before checking, the model
   stops short of the answer (the build, the factors, the pairs, the
   corners) and the tiles' own Check never says the sides; after checking
   it unlocks (a wrong first answer plays it to the sides). Sweet and Mild
   have the model beside the question; Medium and Spicy have it on
   request, and opening it is recorded (model:n/total). Questions the tool
   can't draw (two pronumerals in a quadratic, grouping, quartics) have none.

   Answers: a frame of boxes at Sweet and Mild (the brackets printed, a
   box for each number; ± buttons at Mild); typed from Medium (any order;
   equal but not a product, or not FULLY factorised, is a free nudge).
   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge, is free; Next on an unanswered
   question counts as wrong. A wrong factorisation is expanded back for
   the student ("Expand yours: …"). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"factorising-mixed-student-quiz", title:"Factorising", short:"Factorising", mastery:"factorising" }, window.FQ || {});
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
const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);
const sgnd = n => n < 0 ? "−" + Math.abs(n) : "+" + n;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's board expects. The tiles are taken from the panel (the tool's default) */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0, from:null,
  v:5.4, sh:5.4, probe:{ on:false, val:null, w:0 }, drag:null, dragged:false, td:null, mq:null,
  rows:[], sel:-1, note:"", lastSig:"", vary:null, hl:null, seen:{}, T:null,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", neg:"any", letters:"mix", side:false, tiles:true, pal:true, takeNeg:true, miscon:false, grid:true, method:"split" }
};
let MQ = null;                       /* the item whose model is on the board */
const save = () => {};
const tilesOn = q => !!(q && S.set.tiles && (q.tab !== 1 || q.qt));

/* =====================================================================
   HIDING THE ANSWER — the tool passes its give-aways through HIDE
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(kind === "lock") return id === "turned" ? "✓ It's a rectangle: turned round so the common factor goes down the side, and locked in. Now read its sides." : "✓ It's a rectangle, locked in. Now read its sides: down the left and along the top.";
  if(kind === "tip" || kind === "t"){
    if(m[kind] && m[kind][id] != null) return m[kind][id];
    return kind === "tip" ? s.replace(/ (Click|Click one|Click a pair) to try it\./g, "").replace(/ Which pair closes the rectangle\?/, " Which pair closes the rectangle?") : s;
  }
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS, TILES AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   ALGEBRA FOR THE QUIZ: any number of letters, any powers
   A monomial is a key like "", "x", "x^2", "ab", "a^2b"; a polynomial is { key: coefficient }.
   (The tool's own names — Mo, degOf, monoOf… — are its; these are kept apart.)
   ===================================================================== */
const SUP = { 2:"²", 3:"³", 4:"⁴" };
function keyOf(m){ return Object.keys(m).filter(l => m[l]).sort().map(l => l + (m[l] > 1 ? "^" + m[l] : "")).join(""); }
function keyMono(key){ const m = {}; (key.match(/[a-z](\^\d+)?/g) || []).forEach(t => { m[t[0]] = (m[t[0]] || 0) + (t.length > 1 ? +t.slice(2) : 1); }); return m; }
function keyMul(a, b){ const m = keyMono(a), n = keyMono(b); for(const l in n) m[l] = (m[l] || 0) + n[l]; return keyOf(m); }
const keyDeg = key => Object.values(keyMono(key)).reduce((s, v) => s + v, 0);
function pClean(P){ const o = {}; for(const k in P) if(P[k]) o[k] = P[k]; return o; }
function pAdd(A, B, s){ const o = Object.assign({}, A); for(const k in B) o[k] = (o[k] || 0) + (s == null ? 1 : s) * B[k]; return pClean(o); }
function pMul(A, B){ const o = {}; for(const a in A) for(const b in B){ const k = keyMul(a, b); o[k] = (o[k] || 0) + A[a] * B[b]; } return pClean(o); }
function pEq(A, B){ const a = pClean(A), b = pClean(B), ks = new Set([...Object.keys(a), ...Object.keys(b)]); for(const k of ks) if((a[k] || 0) !== (b[k] || 0)) return false; return true; }
const pNeg = A => pAdd({}, A, -1);
function pAt(A, vals){ let s = 0; for(const k in A){ const m = keyMono(k); let t = A[k]; for(const l in m) t *= Math.pow(vals[l], m[l]); s += t; } return s; }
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
const bracketPoly = F => F.reduce((P, t) => pAdd(P, tmP(t.c, t.k)), {});
function partPoly(pt){ let P = tmP(pt.s * pt.m.c, pt.m.k); pt.brs.forEach(F => { P = pMul(P, bracketPoly(F)); }); return P; }
const exPoly = ex => ex.parts.reduce((P, pt) => pAdd(P, partPoly(pt)), {});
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
   WHAT IS BEING FACTORISED: a spec = the area, its answer, and how the
   tool can draw it
   cf:   { kind:"cf", h:{c,k}, inner:[{c,k}…] }            h(inner)
   quad: { kind:"quad", l, k, f1:{a,b}, f2:{a,b} }          k(a1 l + b1)(a2 l + b2)
   x:    anything else (grouping, two letters, powers): { kind:"x", q, ans }
   Every spec carries P (the area as a polynomial), ans (the answer as a parsed product) and qH (the question as HTML).
   ===================================================================== */
const fxN = n => n < 0 ? "(" + minus(n) + ")" : String(n);
const tS = t => termS(t.c, t.k, true);
const innerS = ts => ts.map((t, j) => termS(t.c, t.k, j === 0)).join("");
const brS = (f, l) => { const a = f.a === 1 ? "" : f.a === -1 ? "−" : String(f.a); return `(${a}${l} ${f.b < 0 ? "−" : "+"} ${Math.abs(f.b)})`; };
function cfSpec(h, inner){
  const P = pMul(tmP(h.c, h.k), inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}));
  const lead = !h.k && Math.abs(h.c) === 1 ? (h.c < 0 ? "−" : "") : tS(h);
  const ans = E_(`${lead}(${innerS(inner)})`);
  const L = lettersOfP(P);
  return { kind:"cf", h, inner, P, ans, l:L[0] || "x", L, qH:pH(P, true), key:"cf:" + pS(P) };
}
function quadSpec(l, k, f1, f2){
  const P = pMul(tmP(k, ""), pMul({ [l]:f1.a, "":f1.b }, { [l]:f2.a, "":f2.b }));
  /* the answer as it is written: k in front, the brackets smaller number first (a perfect square as a square) */
  const same = f1.a === f2.a && f1.b === f2.b;
  const lead = k === 1 ? "" : k === -1 ? "−" : String(k);
  const ord = (f1.a < f2.a || (f1.a === f2.a && f1.b <= f2.b)) ? [f1, f2] : [f2, f1];
  const ansStr0 = same ? `${lead}${brS(f1, l)}^2` : `${lead}${brS(ord[0], l)}${brS(ord[1], l)}`;
  const A = P[l + "^2"] || 0, B = P[l] || 0, C = P[""] || 0;
  return { kind:"quad", l, k, f1, f2, P, A, B, C, ans:E_(ansStr0), qH:pH(P, true), key:"q:" + pS(P), monic:A === 1 };
}
/* anything else: the question as written (it may have brackets in it) and its answer */
function xSpec(qStr, ansStr0, o){
  const qx = E_(qStr), ans = E_(ansStr0), P = exPoly(qx);
  if(!pEq(P, exPoly(ans))) throw new Error("xSpec: " + qStr + " ≠ " + ansStr0);
  const L = lettersOfP(P);
  return Object.assign({ kind:"x", qx, P, ans, l:L[0] || "x", L, qH:qx.parts.length > 1 && qx.parts.some(pt => pt.brs.length) ? exH(qx) : pH(P, true), key:"x:" + pS(P) }, o || {});
}
/* a quadratic in one letter that does NOT factorise (whole numbers) */
function noneSpec(l, A, B, C){
  const P = pClean({ [l + "^2"]:A, [l]:B, "":C });
  return { kind:"none", l, A, B, C, P, ans:null, qH:pH(P, true), key:"n:" + pS(P), monic:A === 1 };
}
let USED = new Set();
function fresh(gen, ok){
  for(let t = 0; t < 500; t++){
    const sp = gen(); if(!sp) continue;
    if(USED.has(sp.key)) continue;
    if(ok && !ok(sp)) continue;
    USED.add(sp.key); return sp;
  }
  throw new Error("no question for " + gen);
}
const LETTERS = ["x", "x", "x", "a", "m", "n", "p", "t", "k", "y"];
let LET = "x";
const newLet = lv => { LET = lv === "sweet" ? "x" : pick(LETTERS); return LET; };
const X = () => LET;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
const sgnR = () => Math.random() < .5 ? -1 : 1;
const coprime = (a, b) => gcd(a, b) === 1;
/* an inner bracket that has nothing left in common and doesn't factorise again */
function innerOk(inner){
  const P = inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}), ct = contentOf(P);
  if(pKeys(P).length !== inner.length) return false;
  if(ct.c !== 1 || ct.k) return false;
  const sh = quadShape(P);
  return !(sh && sh.A && sh.C && splits(sh.A, sh.B, sh.C));
}

/* ---------------- common factor templates ---------------- */
const CF = {
  /* 12x + 18 = 6(2x + 3): a number */
  num:    () => { const h = rnd(2, 7), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:"" }, [{ c:a, k:X() }, { c:b, k:"" }]) : null; },
  /* 5x + 5 = 5(x + 1): one term IS the HCF */
  numOne: () => { const h = rnd(2, 9); return Math.random() < .5 ? cfSpec({ c:h, k:"" }, [{ c:rnd(2, 5), k:X() }, { c:1, k:"" }]) : cfSpec({ c:h, k:"" }, [{ c:1, k:X() }, { c:rnd(2, 6), k:"" }]); },
  /* x² + 5x = x(x + 5) */
  x:      () => cfSpec({ c:1, k:X() }, [{ c:1, k:X() }, { c:rnd(2, 9), k:"" }]),
  /* 6x² + 9x = 3x(2x + 3) */
  ax:     () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:X() }, [{ c:a, k:X() }, { c:b, k:"" }]) : null; },
  /* 4x² + x = x(4x + 1) */
  axOne:  () => cfSpec({ c:1, k:X() }, [{ c:rnd(2, 7), k:X() }, { c:1, k:"" }]),
  /* 12x − 18 = 6(2x − 3) */
  numN:   () => { const h = rnd(2, 7), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:"" }, [{ c:a, k:X() }, { c:-b, k:"" }]) : null; },
  /* 6x² − 9x = 3x(2x − 3), or 10 − 15x */
  axN:    () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:X() }, [{ c:a, k:X() }, { c:-b, k:"" }]) : null; },
  /* 4x² + 8x + 12 = 4(x² + 2x + 3) */
  three:  () => { const h = rnd(2, 5), inner = [{ c:1, k:X() + "^2" }, { c:sgnR() * rnd(1, 6), k:X() }, { c:sgnR() * rnd(1, 9), k:"" }]; return innerOk(inner) ? cfSpec({ c:h, k:"" }, inner) : null; },
  /* −6x − 9 = −3(2x + 3) */
  negH:   () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:-h, k:Math.random() < .4 ? X() : "" }, [{ c:a, k:X() }, { c:sgnR() * b, k:"" }]) : null; },
  /* −x² + 5x = −x(x − 5) */
  negX:   () => cfSpec({ c:-1, k:X() }, [{ c:1, k:X() }, { c:-rnd(2, 9), k:"" }]),
  /* 12x³ + 8x² = 4x²(3x + 2) */
  idx:    () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9), e = rnd(2, 3); return coprime(a, b) ? cfSpec({ c:h, k:X() + "^" + e }, [{ c:a, k:X() }, { c:sgnR() * b, k:"" }]) : null; },
  /* 6ab + 9a = 3a(2b + 3) */
  two:    () => { const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]), h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 7); return coprime(a, b) ? cfSpec({ c:h, k:u }, [{ c:a, k:w }, { c:sgnR() * b, k:"" }]) : null; },
  /* 4x³ − 8x² + 12x = 4x(x² − 2x + 3) */
  threeX: () => { const h = rnd(2, 5), inner = [{ c:1, k:X() + "^2" }, { c:sgnR() * rnd(1, 6), k:X() }, { c:sgnR() * rnd(1, 9), k:"" }]; return innerOk(inner) ? cfSpec({ c:sgnR() > 0 ? h : -h, k:X() }, inner) : null; },
  /* 12a²b − 18ab² = 6ab(2a − 3b) */
  twoIdx: () => { const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]), h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 5); return coprime(a, b) && a !== b ? cfSpec({ c:h, k:u + w }, [{ c:a, k:u }, { c:-b, k:w }]) : null; }
};
const E1 = (k, ok) => fresh(CF[k], ok);

/* ---------------- quadratic templates ---------------- */
const QT = {
  /* x² + 5x + 6: both positive, c ≤ 24 */
  pp:   () => { const a = rnd(1, 6), b = rnd(a, 8); return a * b <= 24 && a !== b ? quadSpec(X(), 1, { a:1, b:a }, { a:1, b:b }) : null; },
  /* x² + 8x + 7: a pair with 1 */
  p1:   () => quadSpec(X(), 1, { a:1, b:1 }, { a:1, b:rnd(3, 9) }),
  /* x² − 7x + 12 */
  mm:   () => { const a = rnd(1, 6), b = rnd(a + 1, 9); return a * b <= 30 ? quadSpec(X(), 1, { a:1, b:-a }, { a:1, b:-b }) : null; },
  /* x² + x − 12, x² − 2x − 15 */
  pm:   () => { const a = rnd(1, 7), b = rnd(1, 9); return a !== b && a * b <= 30 ? quadSpec(X(), 1, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* x² + 6x + 9 = (x + 3)², and x² − 10x + 25 */
  sq:   () => { const a = rnd(2, 6) * (Math.random() < .5 ? -1 : 1); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:a }); },
  sqP:  () => { const a = rnd(2, 6); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:a }); },
  /* x² − 49 */
  dos:  () => { const a = rnd(2, 9); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:-a }); },
  /* 81 − a²: written number first */
  dosR: () => { const a = rnd(3, 10), l = X(); return xSpec(`${a * a}-${l}^2`, `(${a}-${l})(${a}+${l})`, { l, quadLike:true }); },
  /* bigger numbers: x² + 2x − 48 */
  big:  () => { const a = rnd(4, 12), b = rnd(4, 12) * sgnR(); return a !== Math.abs(b) && Math.abs(a * b) >= 30 && Math.abs(a * b) <= 96 ? quadSpec(X(), 1, { a:1, b:a * sgnR() }, { a:1, b:b }) : null; },
  /* 2x² + 10x + 12 = 2(x + 2)(x + 3) */
  kmon: () => { const k = rnd(2, 4), a = rnd(1, 5), b = rnd(1, 6) * sgnR(); return a !== Math.abs(b) && k * Math.abs(a * b) <= 36 ? quadSpec(X(), k, { a:1, b:a * (Math.random() < .3 ? -1 : 1) }, { a:1, b:b }) : null; },
  /* 3x² − 3x − 36 = 3(x − 4)(x + 3) */
  kmonN:() => { const k = rnd(2, 5), a = rnd(1, 6), b = rnd(1, 6); return a !== b ? quadSpec(X(), k, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* −x² + x + 12 = −(x − 4)(x + 3) */
  negA: () => { const a = rnd(1, 6), b = rnd(1, 6); return a !== b ? quadSpec(X(), -1, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* non-monic, a prime (2, 3, 5), all positive: (2x + 1)(x + 3) */
  nmP:  () => { const p = pick([2, 2, 3, 3, 5]), m = rnd(1, 6), n = rnd(1, 6); return coprime(p, m) && (p * n + m) <= 16 && !(m === n) ? quadSpec(X(), 1, { a:p, b:m }, { a:1, b:n }) : null; },
  /* a prime with negatives: (2x − 3)(x + 2) */
  nmPN: () => { const p = pick([2, 2, 3, 3, 5]), m = rnd(1, 6) * sgnR(), n = rnd(1, 6) * sgnR(); return coprime(p, m) && (m < 0 || n < 0) && p * n + m !== 0 && Math.abs(p * n + m) <= 15 && Math.abs(m * n) <= 24 ? quadSpec(X(), 1, { a:p, b:m }, { a:1, b:n }) : null; },
  /* composite a: (2x + 1)(3x + 2), (2x − 3)(2x + 1) */
  nmC:  () => { const a1 = pick([2, 3]), a2 = pick([2, 3, 4]), m = rnd(1, 5) * sgnR(), n = rnd(1, 5) * sgnR(); const B = a1 * n + m * a2;
          return coprime(a1, m) && coprime(a2, n) && a1 * a2 >= 4 && B !== 0 && Math.abs(B) <= 20 && !(a1 === a2 && m === n) ? quadSpec(X(), 1, { a:a1, b:m }, { a:a2, b:n }) : null; },
  /* 6x² + 15x + 9 = 3(2x + 3)(x + 1) */
  nmK:  () => { const k = pick([2, 3]), p = pick([2, 3]), m = rnd(1, 5) * (Math.random() < .35 ? -1 : 1), n = rnd(1, 4) * (Math.random() < .35 ? -1 : 1);
          return coprime(p, m) && p * n + m !== 0 && k * Math.abs(p * n + m) <= 24 && k * Math.abs(m * n) <= 30 ? quadSpec(X(), k, { a:p, b:m }, { a:1, b:n }) : null; },
  /* 4x² − 9 = (2x − 3)(2x + 3) */
  nmDos:() => { const a = pick([2, 3, 4, 5]), b = rnd(1, 7); return coprime(a, b) ? quadSpec(X(), 1, { a, b }, { a, b:-b }) : null; },
  /* 4x² + 12x + 9 = (2x + 3)² */
  nmSq: () => { const a = pick([2, 3]), b = rnd(1, 5) * sgnR(); return coprime(a, b) ? quadSpec(X(), 1, { a, b }, { a, b }) : null; },
  /* −2x² + 7x − 3 = −(2x − 1)(x − 3) */
  nmNeg:() => { const p = pick([2, 3]), m = rnd(1, 5) * sgnR(), n = rnd(1, 5) * sgnR(); return coprime(p, m) && p * n + m !== 0 ? quadSpec(X(), -1, { a:p, b:m }, { a:1, b:n }) : null; }
};
const EQ_ = (k, ok) => fresh(QT[k], ok);
const okC = lim => sp => Math.abs(sp.C) <= lim;

/* ---------------- the extras: two pronumerals, grouping, powers ---------------- */
const asIn = P => pS(P).replace(/−/g, "-").replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/\s+/g, "");
/* the question is the answer expanded */
const xFrom = (ansStr0, o) => { const P = exPoly(E_(ansStr0)); return xSpec(asIn(P), ansStr0, o); };
function exGroup(kind){
  const LP = () => pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]);
  const sg = n => n < 0 ? "-" + Math.abs(n) : "+" + n;
  const gens = {
    /* x(x + 2) + 3(x + 2) = (x + 2)(x + 3) */
    bin:   () => { const a = rnd(1, 7), b = rnd(2, 8), l = X(); return a === b ? null : xSpec(`${l}(${l}+${a})+${b}(${l}+${a})`, `(${l}+${a})(${l}+${b})`, { l, bin:true }); },
    /* 2a(a − 5) − 3(a − 5) = (a − 5)(2a − 3) */
    binN:  () => { const a = rnd(2, 7), b = rnd(2, 3), c = rnd(1, 6), l = X(); return coprime(b, c) ? xSpec(`${b}${l}(${l}-${a})-${c}(${l}-${a})`, `(${l}-${a})(${b}${l}-${c})`, { l, bin:true }) : null; },
    /* (x + 1)² + 2(x + 1) = (x + 1)(x + 3) */
    binSq: () => { const a = rnd(1, 5), b = rnd(2, 6), l = X(); return xSpec(`(${l}+${a})^2+${b}(${l}+${a})`, `(${l}+${a})(${l}+${a + b})`, { l, bin:true }); },
    /* ax + ay + 3x + 3y = (a + 3)(x + y) */
    pairs: () => { const c = rnd(2, 7), [s, t] = pick([["x", "y"], ["m", "n"]]), u = pick(["a", "b", "p"]); return xFrom(`(${u}+${c})(${s}+${t})`, { l:u, grp:true }); },
    /* xy − 2x + 5y − 10 = (x + 5)(y − 2) */
    pairsN:() => { const [u, w] = LP(), a = rnd(2, 7), b = rnd(2, 7); return xFrom(`(${u}+${b})(${w}-${a})`, { l:u, grp:true }); },
    /* x² + 5xy + 6y² = (x + 2y)(x + 3y) */
    two:   () => { const [u, w] = LP(), a = rnd(1, 5), b = rnd(1, 6) * sgnR(); return a === Math.abs(b) ? null : xFrom(`(${u}+${a}${w})(${u}${sg(b)}${w})`.replace(/([+-])1([a-z])\)$/, "$1$2)").replace(/\+1([a-z])\)/, "+$1)"), { l:u, two:true }); },
    /* 2x² + 7xy + 3y² = (2x + y)(x + 3y) */
    two2:  () => { const [u, w] = LP(), p = pick([2, 3]), m = rnd(1, 4), n = rnd(1, 4) * sgnR(); return coprime(p, m) && p * n + m !== 0 ? xFrom(`(${p}${u}+${m === 1 ? "" : m}${w})(${u}${n < 0 ? "-" : "+"}${Math.abs(n) === 1 ? "" : Math.abs(n)}${w})`, { l:u, two:true }) : null; },
    /* a² − 25b² = (a − 5b)(a + 5b) */
    dos2:  () => { const [u, w] = LP(), a = rnd(2, 7); return xFrom(`(${u}-${a}${w})(${u}+${a}${w})`, { l:u, two:true }); },
    /* 9a² − 16b² = (3a − 4b)(3a + 4b) */
    dos3:  () => { const [u, w] = LP(), a = rnd(2, 5), b = rnd(2, 7); return coprime(a, b) ? xFrom(`(${a}${u}-${b}${w})(${a}${u}+${b}${w})`, { l:u, two:true }) : null; },
    /* 2x² − 18 = 2(x − 3)(x + 3) */
    dosK:  () => { const k = rnd(2, 5), a = rnd(2, 6), l = X(); return xFrom(`${k}(${l}-${a})(${l}+${a})`, { l }); },
    /* 8x² − 18 = 2(2x − 3)(2x + 3) */
    dosK2: () => { const k = pick([2, 3, 5]), a = pick([2, 3]), b = rnd(1, 5), l = X(); return coprime(a, b) ? xFrom(`${k}(${a}${l}-${b})(${a}${l}+${b})`, { l }) : null; },
    /* x⁴ − 5x² + 4 = (x − 1)(x + 1)(x − 2)(x + 2) */
    quart: () => { const a = rnd(1, 3), b = rnd(a + 1, 4), l = X(); return xFrom(`(${l}-${a})(${l}+${a})(${l}-${b})(${l}+${b})`, { l, pow:true }); },
    /* x⁴ − 16 = (x² + 4)(x − 2)(x + 2) */
    quartD:() => { const a = rnd(1, 3), l = X(); return xFrom(`(${l}^2+${a * a})(${l}-${a})(${l}+${a})`, { l, pow:true }); },
    /* 6x³ + 7x² + 2x = x(2x + 1)(3x + 2) */
    cubic: () => { const sp = QT.nmC(); if(!sp) return null; const l = sp.l; return xFrom(`${l}${brS(sp.f1, l)}${brS(sp.f2, l)}`.replace(/−/g, "-").replace(/\s+/g, ""), { l, pow:true }); }
  };
  return fresh(gens[kind]);
}

/* =====================================================================
   THE TOOL'S OWN QUESTION (for its board), when it can draw it
   ===================================================================== */
const TILE_CAP = { A:6, B:16, C:24 };
function toolPolyOf(q){
  if(q.tab === 1) return q.ts.reduce((P, t) => pAdd(P, tmP(t.c, keyOf(t.e))), {});
  const P3 = quadP(q); return pClean({ [q.l + "^2"]:P3[2], [q.l]:P3[1], "":P3[0] });
}
/* side: for a common factor, the side given ({c,k}); for a quadratic, which bracket is given (1 or 2). ctx: a thing, or PLAIN */
function toolQ(sp, o){
  o = o || {};
  let q = null, tiles = false;
  try {
    if(sp.kind === "cf"){
      const ts = pKeys(sp.P).map(k => Mo(sp.P[k], keyMono(k)));
      if(ts.length > 3 || ts.some(t => tilesOf(t).length > 9) || sp.L.length > 2) return null;
      q = o.side ? cfQ(ts, "own", Mo(sp.h.c, keyMono(sp.h.k)), o.ctx || PLAIN) : cfQ(ts, "own");
      tiles = false;                    /* a common factor: the factor tiles */
    } else if(sp.kind === "quad"){
      const A = sp.A, B = sp.B, C = sp.C, l = sp.l;
      if(A < 1 || Math.abs(B) > 24 || Math.abs(C) > 48 || A > 8) return null;
      tiles = A <= TILE_CAP.A && Math.abs(B) <= TILE_CAP.B && Math.abs(C) <= TILE_CAP.C;
      if(A === 1 && sp.k === 1){
        const side = o.side ? (o.side === 2 ? sp.f2 : sp.f1) : null;
        q = quadQ(2, "own", { l, b:B, c:C, side:!!side, sd:side ? side.b : null, ctx:side ? (o.ctx || PLAIN) : null });
      } else {
        if(o.side){
          const g = o.side === 2 ? sp.f2 : sp.f1, h = o.side === 2 ? sp.f1 : sp.f2;
          q = nmQ("own", { l, k:sp.k, sx:g.a, sn:g.b, tx:h.a, tn:h.b, side:true, ctx:o.ctx || PLAIN });
        } else {
          const f = factorQuad(A, B, C); if(!f) return null;
          q = nmQ("own", Object.assign({ l }, f));
        }
      }
    } else if(sp.kind === "none"){
      if(sp.A !== 1 || Math.abs(sp.C) > 30) return null;
      q = quadQ(2, "own", { l:sp.l, b:sp.B, c:sp.C });
      if(q.fac || q.pairs.length > 6) return null;
      tiles = Math.abs(sp.B) <= TILE_CAP.B && Math.abs(sp.C) <= TILE_CAP.C;
    } else return null;
  } catch(e){ return null; }
  if(!q || !pEq(toolPolyOf(q), sp.P)) return null;
  return { q, tiles };
}

/* =====================================================================
   THE WORKED SOLUTION, line by line, as tokens (a token can become a box)
   A token is { h } or { h, box:{c,k}, mag } (mag: the box holds the size; the sign is printed before it)
   ===================================================================== */
const opT = s => ({ h:`<span class="op">${s}</span>` });
const tmT = (c, k, first) => first ? { h:termH(c, k, true), box:{ c, k } } : { h:bodyH(c, k), box:{ c:Math.abs(c), k }, mag:true };
const lineH = toks => toks.map(t => t.h).join("");
/* a bracket a l + b as tokens; the numbers can be boxes */
function brT(a, b, l, boxable){
  const out = [{ h:"(" }];
  out.push(Object.assign({ h:bodyH(a, l).replace(/^/, a < 0 ? "−" : "") }, boxable && Math.abs(a) > 1 ? { box:{ c:a, k:"" }, coef:l } : {}));
  if(b){ out.push(opT(b < 0 ? "−" : "+")); out.push(Object.assign({ h:String(Math.abs(b)) }, boxable ? { box:{ c:Math.abs(b), k:"" }, mag:true } : {})); }
  out.push({ h:")" });
  return out;
}
/* the lines that lead to the answer (the answer line itself is last, never a box) */
function workOf(sp){
  const L = [];
  if(sp.kind === "cf"){
    const toks = [];
    sp.inner.forEach((t, j) => {
      if(j > 0) toks.push(opT(t.c < 0 ? "−" : "+"));
      const hh = termH(sp.h.c, sp.h.k, true).replace(/^<span class="tm">/, '<span class="tm hcf">');
      toks.push({ h:sp.h.c < 0 && j > 0 ? `(${hh})` : hh, box:{ c:sp.h.c, k:sp.h.k }, hcf:true, prod:j, paren:sp.h.c < 0 && j > 0 });
      toks.push({ h:`<span class="op tx">×</span>` });
      toks.push(Object.assign(j === 0 ? tmT(t.c, t.k, true) : tmT(t.c, t.k, false), { prod:j }));
    });
    L.push({ kind:"split", toks });
    L.push({ kind:"ans", toks:[{ h:exH(sp.ans) }] });
    return L;
  }
  if(sp.kind !== "quad") return [{ kind:"ans", toks:[{ h:exH(sp.ans) }] }];
  const l = sp.l, k = sp.k, f1 = sp.f1, f2 = sp.f2;
  /* split the middle: a1 b2 l + b1 a2 l; group: a1 l(a2 l + b2) + b1(a2 l + b2) */
  const m1 = f1.a * f2.b, m2 = f1.b * f2.a, A = f1.a * f2.a, C = f1.b * f2.b;
  const wrapK = toks => k === 1 ? toks : [{ h:k === -1 ? "−" : String(k), box:Math.abs(k) > 1 ? { c:k, k:"" } : null, kf:true }, { h:"[" }].concat(toks, [{ h:"]" }]);
  if(Math.abs(k) !== 1 || k === -1){
    const inner = pClean({ [l + "^2"]:A, [l]:m1 + m2, "":C });
    L.push({ kind:"take", toks:[{ h:k === -1 ? "−" : String(k), box:Math.abs(k) > 1 ? { c:k, k:"" } : null }, { h:"(" + pH(inner, true) + ")" }] });
  }
  const sTok = [tmT(A, l + "^2", true)];
  if(m1){ sTok.push(opT(m1 < 0 ? "−" : "+")); sTok.push(Object.assign(tmT(m1, l, false), { split:1 })); }
  if(m2){ sTok.push(opT(m2 < 0 ? "−" : "+")); sTok.push(Object.assign(tmT(m2, l, false), { split:2 })); }
  if(C){ sTok.push(opT(C < 0 ? "−" : "+")); sTok.push({ h:String(Math.abs(C)) }); }
  if(m1 && m2) L.push({ kind:"split", toks:wrapK(sTok.map(t => Object.assign({}, t, { h:t.h }))) });
  /* group */
  const g1 = { h:bodyH(f1.a, l).replace(/^/, f1.a < 0 ? "−" : ""), box:Math.abs(f1.a) > 1 ? { c:f1.a, k:l } : null, gf:1 };
  const gTok = [g1].concat(brT(f2.a, f2.b, l, true));
  gTok.push(opT(f1.b < 0 ? "−" : "+"));
  gTok.push({ h:String(Math.abs(f1.b)), box:{ c:Math.abs(f1.b), k:"" }, mag:true, gf:2 });
  gTok.push(...brT(f2.a, f2.b, l, false));
  if(m1 && m2 && C) L.push({ kind:"group", toks:wrapK(gTok) });
  L.push({ kind:"ans", toks:[{ h:exH(sp.ans) }] });
  return L;
}
/* the worked solution as one line of HTML (the why after a check) */
function solHTML(sp){
  if(sp.kind === "none") return `No two whole numbers multiply to ${minus(sp.A * sp.C)}${sp.A !== 1 ? ` (${sp.A} × ${fxN(sp.C)})` : ""} and add to ${minus(sp.B)}, so ${pH(sp.P, true)} doesn't factorise (with whole numbers).`;
  const L = workOf(sp);
  let pre = "";
  if(sp.kind === "quad" && sp.A * sp.C !== 0){
    const m1 = sp.f1.a * sp.f2.b, m2 = sp.f1.b * sp.f2.a, a = sp.f1.a * sp.f2.a, c = sp.f1.b * sp.f2.b;
    const same = (m1 === a && m2 === c) || (m1 === c && m2 === a);
    if(m1 && m2) pre = a === 1 ? `${minus(m1)} × ${fxN(m2)} = ${minus(c)} and ${minus(m1)} + ${fxN(m2)} = ${minus(m1 + m2)}. ` : `${minus(m1)} × ${fxN(m2)} = ${minus(a * c)}${same ? "" : ` (that's ${a} × ${fxN(c)})`} and ${minus(m1)} + ${fxN(m2)} = ${minus(m1 + m2)}. `;
    else if(!m1 || !m2) pre = "";
  }
  if(sp.kind === "quad" && (sp.B === 0)) pre = `A difference of two squares: ${pH(sp.P, true)} = ${Math.abs(sp.k) !== 1 ? sp.k + "(" : ""}${sp.f1.a === 1 ? LV(sp.l) : "(" + bodyH(Math.abs(sp.f1.a), sp.l) + ")"}<sup class="pw">2</sup> − ${Math.abs(sp.f1.b)}<sup class="pw">2</sup>${Math.abs(sp.k) !== 1 ? ")" : ""}. `;
  return pre + `<span class="sol">${sp.qx ? exH(sp.qx) : pH(sp.P, true)} = ${L.map(x => lineH(x.toks)).join(" = ")}</span>`;
}

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frame" ? f.nb : f.t === "pair" ? 2 : f.t === "grid" ? f.nb : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], sgn:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
/* the board for a spec: the tool's question, and how far it may go before checking */
function withModel(it, sp, o){
  o = o || {};
  const t = toolQ(sp, o);
  if(!t) return Object.assign(it, { mq:null });
  return Object.assign(it, { mq:t.q, tiles:t.tiles, stop:o.stop || null, sideCard:!!o.side && !o.noDia });
}

/* ---- frames: the brackets printed, a box for each number ---- */
/* template: [n] a whole-number box, [t] a term box, ± a sign button, letters and ( ) + − printed. Sweet prints + where every sign is +. */
function frameOf(tpl){
  const toks = [], re = /\[(n|t)\]|±|[a-z](?:\^\d)?|\d+|[()+−\-]/g; let m, nb = 0;
  while((m = re.exec(tpl))){
    const s = m[0];
    if(s === "[n]" || s === "[t]") toks.push({ t:"box", w:s[1], i:nb++ });
    else if(s === "±") toks.push({ t:"sg", i:nb - 0 });
    else toks.push({ t:"p", s });
  }
  /* a sign button belongs to the box after it */
  toks.forEach((tk, j) => { if(tk.t === "sg"){ const b = toks.slice(j + 1).find(x => x.t === "box"); tk.i = b.i; b.signed = true; } });
  return { toks, nb };
}
function frameFor(sp, lv, o){
  o = o || {};
  const l = sp.l, signs = lv === "sweet" && !o.signed ? "+" : "±";
  if(sp.kind === "cf"){
    const allPos = sp.inner.every(t => t.c > 0) && lv === "sweet";
    return "[t](" + sp.inner.map((t, j) => j === 0 ? "[t]" : (allPos ? "+" : "±") + "[t]").join("") + ")";
  }
  const f1 = sp.f1, f2 = sp.f2, k = sp.k, A = sp.A;
  const pos = f1.b > 0 && f2.b > 0;
  const sg = lv === "sweet" && pos && !o.signed ? "+" : "±";
  const front = k === 1 ? "" : "[n]";
  if(A === 1 || (A === k && f1.a === 1 && f2.a === 1)) return `${front}(${l}${sg}[n])(${l}${sg}[n])`;
  /* non-monic: at Sweet the x terms are printed (a prime: they can only be a and 1) */
  if(o.coefs) return `${front}(${f1.a === 1 ? "" : f1.a}${l}${sg}[n])(${f2.a === 1 ? "" : f2.a}${l}${sg}[n])`;
  return `${front}([n]${l}${sg}[n])([n]${l}${sg}[n])`;
}
/* the answer field: a frame of boxes (Sweet, Mild) or typed (Medium, Spicy) */
function facField(sp, lv, o){
  o = o || {};
  if((lv === "sweet" || lv === "mild") && !o.typed){
    const tpl = o.tpl || frameFor(sp, lv, o), fr = frameOf(tpl);
    return { t:"frame", tpl, toks:fr.toks, nb:fr.nb, P:sp.P, sp, mode:"fac" };
  }
  return { t:"expr", P:sp.P, sp, mode:"fac" };
}
const lineQ = (sp, f) => `<span class="qx">${sp.qH}</span><span class="eqS">=</span>@F0@`;
const fullyNeeded = sp => (sp.kind === "quad" && Math.abs(sp.k) > 1) || (sp.kind === "x" && /^\d/.test(exS(sp.ans).replace(/−/, ""))) || (sp.kind === "x" && sp.pow);
/* factorise */
function qFac(sp, lv, o){
  o = o || {};
  const f = facField(sp, lv, o);
  const qt = o.q || (sp.kind === "cf" ? "Factorise by taking out the highest common factor." : fullyNeeded(sp) ? "Factorise fully." : sp.bin ? "Factorise: look for the bracket in both terms." : sp.grp ? "Factorise by grouping in pairs." : "Factorise.");
  const it = item({ cat:o.cat || (sp.kind === "x" ? "fq-extra" : "fq-factorise"), sp, q:qt, lines:[lineQ(sp, f)], fields:[f], why:why(solHTML(sp)) });
  return withModel(it, sp, o);
}
const qTyped = (sp, o) => qFac(sp, "spicy", Object.assign({ typed:true }, o));

/* the highest common factor of two or three terms */
function qHcf(sp, lv){
  const ts = pKeys(sp.P).map(k => ({ c:sp.P[k], k }));
  const list = ts.map(t => termH(t.c, t.k, true));
  const h = contentOf(sp.P);
  const it = item({ cat:"fq-hcf", sp, q:`What is the highest common factor of ${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}?`,
    lines:[`<span class="lab">HCF</span><span class="eqS">=</span>@F0@`],
    fields:[{ t:"term", ans:tmP(h.c, h.k), hcfOf:ts }],
    why:why(`${ts.map(t => `${termH(t.c, t.k, true)} = ${factorList(t)}`).join(", ")}. In every term: ${factorList(h) || "1"}, so the HCF is ${bodyH(h.c, h.k) || h.c}.`) });
  return withModel(it, sp, {});
}
function factorList(t){
  const out = []; let c = Math.abs(t.c);
  if(t.c < 0) out.push("(−1)");
  for(let p = 2; p * p <= c; p++) while(c % p === 0){ out.push(String(p)); c /= p; }
  if(c > 1) out.push(String(c));
  const m = keyMono(t.k); Object.keys(m).sort().forEach(l => { for(let i = 0; i < m[l]; i++) out.push(LV(l)); });
  return out.join(" × ");
}

/* two numbers that multiply to … and add to … */
function qPairs(sp, lv){
  const m1 = sp.f1.a * sp.f2.b, m2 = sp.f1.b * sp.f2.a, prod = sp.A * sp.C, sum = sp.B;
  const pre = sp.A === 1 ? `To factorise ${sp.qH}, find two numbers that multiply to ${minus(prod)} and add to ${minus(sum)}.`
    : `To factorise ${sp.qH}, find two numbers that multiply to ${sp.A} × ${fxN(sp.C)} = ${minus(prod)} and add to ${minus(sum)}.`;
  const it = item({ cat:"fq-pairs", sp, q:pre, lines:[`@F0@`], fields:[{ t:"pair", prod, sum, ans:[m1, m2] }],
    why:why(solHTML(sp)) });
  return withModel(it, sp, {});
}

/* the area model filled in: write the sides */
function qGrid(sp){
  let rows, cols;
  if(sp.kind === "cf"){ rows = [{ c:sp.h.c, k:sp.h.k }]; cols = sp.inner.slice(); }
  else { rows = [{ c:sp.f1.a, k:sp.l }, { c:sp.f1.b, k:"" }]; cols = [{ c:sp.f2.a, k:sp.l }, { c:sp.f2.b, k:"" }]; }
  const cells = rows.map(r => cols.map(c => ({ c:r.c * c.c, k:keyMul(r.k, c.k) })));
  const nb = rows.length + cols.length;
  const it = item({ cat:"fq-model", sp, grid:{ rows, cols, cells },
    q:sp.kind === "cf" ? `The area model for ${sp.qH} is filled in. Write its sides: the highest common factor down the side, and what is left of each term along the top.`
      : `The area model for ${sp.qH} is filled in. Write its sides: each piece is its height × its width.`,
    lines:[], fields:[{ t:"grid", nb, rows, cols, cells, sp }],
    why:why(`${rows.map((r, i) => cols.map((c, j) => `${fxH(r)} × ${fxH(c)} = ${termH(cells[i][j].c, cells[i][j].k, true)}`).join(", ")).join("; ")}. So ${sp.qH} = <span class="sol">${exH(sp.ans)}</span>.`) });
  return withModel(it, sp, {});
}
const fxH = t => t.c < 0 ? `(${termH(t.c, t.k, true)})` : termH(t.c, t.k, true);

/* fill the missing values in the working: never the answer line, one box a line at most two */
function qWorking(sp, nBlanks){
  const L = workOf(sp), body = L.filter(x => x.kind !== "ans");
  const cands = [];
  body.forEach((ln, a) => ln.toks.forEach((t, b) => { if(t.box && !(t.box.c === 1 && t.box.k) && t.box.c !== 0) cands.push({ a, b, ln }); }));
  const chosen = [];
  shuffle(cands).forEach(c => {
    if(chosen.length >= nBlanks) return;
    if(chosen.filter(d => d.ln === c.ln).length >= 2) return;
    if(chosen.some(d => d.ln === c.ln && Math.abs(d.b - c.b) < 2)) return;
    /* never both halves of the split (they could go either way round) */
    if(c.ln.toks[c.b].split && chosen.some(d => d.ln === c.ln && d.ln.toks[d.b].split)) return;
    /* a common factor: never both numbers of one product (then it would have more than one answer) */
    const pr = c.ln.toks[c.b].prod;
    if(pr != null && chosen.some(d => d.ln === c.ln && d.ln.toks[d.b].prod === pr)) return;
    chosen.push(c);
  });
  chosen.sort((p, q) => body.indexOf(p.ln) - body.indexOf(q.ln) || p.b - q.b);
  const fields = [];
  const lines = L.map((ln, a) => {
    const lead = a === 0 ? `<span class="qx">${sp.qH}</span><span class="brk"></span><span class="eqS">=</span>` : `<span class="eqS">=</span>`;
    return lead + ln.toks.map((t, b) => {
      const c = chosen.find(d => d.ln === ln && d.b === b);
      if(!c) return t.h;
      fields.push({ t:"term", ans:tmP(t.box.c, t.box.k), mag:t.mag });
      const bx = `@F${fields.length - 1}@` + (t.coef ? monoH(t.coef) : "");
      return t.paren ? `(${bx})` : bx;
    }).join("");
  });
  return withModel(item({ cat:"fq-working", sp, q:`Fill in the missing values in this worked solution.`, workLines:lines, lines:[], fields,
    why:why(`The full working: ${solHTML(sp)}`) }), sp, {});
}

/* true for every value: put a number into the area and into the factorised form */
function substProd(sp, v){
  const pt = sp.ans.parts[0], val = F => F.reduce((s, t) => s + t.c * Math.pow(v, keyDeg(t.k)), 0);
  const front = pt.s * pt.m.c * Math.pow(v, keyDeg(pt.m.k));
  const bits = pt.brs.map(val).map(n => n < 0 ? `(${minus(n)})` : String(n));
  if(pt.m.k || pt.m.c !== 1 || pt.s < 0) bits.unshift(front < 0 ? `(${minus(front)})` : String(front));
  return bits.join(" × ");
}
function substArea(sp, v){
  return pKeys(sp.P).map((k, i) => {
    const c = sp.P[k], d = keyDeg(k), vv = v < 0 ? `(${minus(v)})` : String(v);
    const body = d === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? "" : Math.abs(c) + " × ") + vv + (d > 1 ? `<sup class="pw">${d}</sup>` : "");
    return (i === 0 ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + body;
  }).join("");
}
function qValue(sp, v){
  const l = sp.l, val = pAt(sp.P, { [l]:v });
  const it = item({ cat:"fq-value", sp, q:`Test the factorisation with a number: work out both when ${LV(l)} = ${minus(v)}.`,
    lines:[`<span class="qx">${sp.qH}</span><span class="eqS">=</span><span class="mxs">${substArea(sp, v)}</span><span class="eqS">=</span>@F0@`,
      `<span class="qx">${exH(sp.ans)}</span><span class="eqS">=</span><span class="mxs">${substProd(sp, v)}</span><span class="eqS">=</span>@F1@`],
    fields:[{ t:"num", ans:val }, { t:"num", ans:val }],
    why:why(`Both come to ${minus(val)}${v === 10 ? ` (${substProd(sp, v)} = ${minus(val)})` : ""}. That isn't luck: ${sp.qH} and ${exH(sp.ans)} are the same area, so they are equal for every value of ${LV(l)}.`) });
  return withModel(it, sp, {});
}

/* multiple choice: which is the factorised form? */
function wrongProducts(sp){
  /* a wrong product is a different area, except "not fully factorised", which is the same area */
  const out = [], l = sp.l, add = (s, kind) => { try { const ex = E_(s); if(!out.some(o => exS(o.ex) === exS(ex)) && exS(ex) !== exS(sp.ans) && (kind === "notfully") === pEq(exPoly(ex), sp.P)) out.push({ ex, kind }); } catch(e){} };
  if(sp.kind === "cf"){
    const h = sp.h, g = Math.abs(h.c);
    /* a smaller common factor: equal, not fully */
    const pf = []; for(let p = 2; p <= g; p++) if(g % p === 0) pf.push(p);
    pf.filter(p => p !== g).forEach(p => add(`${h.c < 0 ? "-" : ""}${p}(${innerS(sp.inner.map(t => ({ c:t.c * g / p, k:keyMul(t.k, h.k) })))})`, "notfully"));
    if(h.k) add(`${h.c < 0 ? "-" : ""}${g === 1 ? "" : g}(${innerS(sp.inner.map(t => ({ c:t.c, k:keyMul(t.k, h.k) })))})`, "notfully");
    if(h.k && g > 1) add(`${h.c < 0 ? "-" : ""}${monoS(h.k)}(${innerS(sp.inner.map(t => ({ c:t.c * g, k:t.k })))})`, "notfully");
    /* only the first term divided */
    add(`${termS(h.c, h.k, true)}(${innerS(sp.inner.map((t, j) => j === 0 ? t : { c:t.c * h.c, k:keyMul(t.k, h.k) }))})`, "one");
    /* a sign changed */
    add(`${termS(h.c, h.k, true)}(${innerS(sp.inner.map((t, j) => j === sp.inner.length - 1 ? { c:-t.c, k:t.k } : t))})`, "sign");
    return out;
  }
  if(sp.kind !== "quad") return out;
  const f1 = sp.f1, f2 = sp.f2, k = sp.k === 1 ? "" : sp.k === -1 ? "-" : String(sp.k);
  const br = (a, b) => `(${a === 1 ? "" : a}${l}${b < 0 ? "-" : "+"}${Math.abs(b)})`;
  /* signs the wrong way round */
  add(k + br(f1.a, -f1.b) + br(f2.a, -f2.b), "signs");
  /* numbers swapped between the brackets */
  if(f1.a !== f2.a) add(k + br(f1.a, f2.b) + br(f2.a, f1.b), "swap");
  /* another pair of the same product */
  const c = f1.b * f2.b;
  for(let p = 1; p <= Math.abs(c); p++) if(c % p === 0){
    const q = c / p;
    [[p, q], [-p, -q]].forEach(([u, w]) => { if(f1.a === 1 && f2.a === 1 && u + w !== f1.b + f2.b) add(k + br(1, u) + br(1, w), "sum"); });
  }
  /* the common factor left out */
  if(Math.abs(sp.k) > 1) add(br(f1.a, f1.b) + br(f2.a, f2.b), "forgot");
  if(sp.k > 1){ if(f2.a === 1) add(br(f1.a, f1.b) + br(sp.k, sp.k * f2.b), "notfully"); else if(f1.a === 1) add(br(sp.k, sp.k * f1.b) + br(f2.a, f2.b), "notfully"); else add(br(sp.k * f1.a, sp.k * f1.b) + br(f2.a, f2.b), "notfully"); }
  /* a perfect square for two squares, and the other way */
  if(sp.B === 0) add(k + br(f1.a, -Math.abs(f1.b)) + "^2", "square");
  return out;
}
function qWhich(sp){
  const opts = [{ h:exH(sp.ans), ok:true }];
  shuffle(wrongProducts(sp)).sort((a, b) => (b.kind === "notfully") - (a.kind === "notfully")).forEach(w => { if(opts.length < 4) opts.push({ h:exH(w.ex), ok:false, kind:w.kind }); });
  return withModel(item({ cat:"fq-mistake", sp, q:`Which is ${sp.qH} fully factorised?`, mc:shuffle(opts),
    why:why(`${solHTML(sp)} Expand the others: one is a different area, or a bracket still has a common factor.`) }), sp, {});
}
/* what went wrong? A worked answer with one classic slip */
function slipWords(sp, w){
  const l = sp.l, Q = exPoly(w.ex);
  switch(w.kind){
    case "notfully": { const nf = notFully(w.ex); return `It isn't fully factorised: ${nf ? nf.msg.replace(/^That's equal to it, but not FULLY factorised: /, "") : "a bracket still has a common factor."}`; }
    case "one": return `Only the first term was divided by ${bodyH(sp.h.c, sp.h.k) || minus(sp.h.c)}: every term must be divided.`;
    case "sign": return `A sign is wrong: expand it and it's ${pH(Q, true)}.`;
    case "signs": return `The signs are the wrong way round: expand it and the middle term is ${termH(Q[l] || 0, l, true)}, not ${termH(sp.B, l, true)}.`;
    case "swap": return `The right numbers are in the wrong brackets: expand it and the middle term is ${termH(Q[l] || 0, l, true)}, not ${termH(sp.B, l, true)}.`;
    case "sum": { const k = sp.k || 1; return `The two numbers in the brackets multiply to ${minus(sp.C / k)}, but they add to ${minus((Q[l] || 0) / k)}, not ${minus(sp.B / k)}.`; }
    case "forgot": return `The ${Math.abs(sp.k)} taken out first has been left off: expand it and it's ${pH(Q, true)}, only part of the area.`;
    case "square": return `A difference of two squares isn't a square: ${exH(w.ex)} = ${pH(Q, true)}.`;
  }
  return `Expand it: it's ${pH(Q, true)}.`;
}
const WHAT_WRONG = [`Nothing is wrong: it's fully factorised.`, `The highest common factor goes at the end, not the front.`, `The brackets should be added, not multiplied.`, `Factorising always gives two brackets.`];
function qWhat(sp, kind){
  const ws = wrongProducts(sp), w = ws.find(x => x.kind === kind) || ws[0];
  const n = who(), right = slipWords(sp, w);
  const others = ws.filter(x => x !== w && x.kind !== w.kind).map(x => slipWords(sp, x)).filter(h => h !== right);
  const opts = [right, WHAT_WRONG[0]].concat(shuffle(others).slice(0, 1), shuffle(WHAT_WRONG.slice(1))).slice(0, 4);
  return withModel(item({ cat:"fq-mistake", sp, ask:`What went wrong?`,
    working:`<span class="who">${n}'s answer</span>${sp.qH} = ${exH(w.ex)}`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))),
    why:why(`${right} ${solHTML(sp)}`) }), sp, { stop:"last" });
}
/* does it factorise? (sometimes it does) */
function qNone(sp){
  const yes = sp.kind !== "none";
  const l = sp.l, opts = [];
  if(yes){
    opts.push({ h:exH(sp.ans), ok:true });
    wrongProducts(sp).filter(w => w.kind !== "notfully").slice(0, 2).forEach(w => opts.push({ h:exH(w.ex), ok:false }));
  } else {
    /* the nearest pairs: right product, wrong sum */
    const c = sp.C, ps = [];
    for(let p = 1; p <= Math.abs(c); p++) if(c % p === 0) [[p, c / p], [-p, -c / p]].forEach(pr => { if(!ps.some(x => x[0] === pr[1] && x[1] === pr[0])) ps.push(pr); });
    shuffle(ps).sort((a, b) => Math.abs(a[0] + a[1] - sp.B) - Math.abs(b[0] + b[1] - sp.B)).slice(0, 3).forEach(([u, w]) => {
      try { opts.push({ h:exH(E_(`(${l}${u < 0 ? "-" : "+"}${Math.abs(u)})(${l}${w < 0 ? "-" : "+"}${Math.abs(w)})`)), ok:false }); } catch(e){}
    });
  }
  const mc = shuffle(opts.slice(0, 3)).concat([{ h:`It doesn't factorise (with whole numbers).`, ok:!yes, none:true }]);
  return withModel(item({ cat:"fq-none", sp, q:`Factorise ${sp.qH}, if it can be.`, mc,
    why:why(solHTML(sp)) }), sp, {});
}
/* one side given: find the other (area ÷ side) */
function sideOf(sp, which){
  if(sp.kind === "cf") return { given:{ [sp.h.k]:sp.h.c }, other:sp.inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}) };
  const g = which === 2 ? sp.f2 : sp.f1, h = which === 2 ? sp.f1 : sp.f2;
  return { given:pClean({ [sp.l]:g.a, "":g.b }), other:pMul(tmP(sp.k, ""), pClean({ [sp.l]:h.a, "":h.b })), g, h };
}
function qSide(sp, lv, o){
  o = o || {};
  const which = o.which || 1, sd = sideOf(sp, which), l = sp.l;
  const ctx = o.ctx || PLAIN, real = !ctx.plain, u = real ? " " + ctx.u : "";
  const gH = pKeys(sd.given).length > 1 ? `(${pH(sd.given, true)})` : pH(sd.given, true);
  const q = real ? `A ${ctx.what} has an area of (${sp.qH})${u}² and one side is ${gH}${u}. Find the other side.`
    : `A rectangle has an area of ${sp.qH} and one side is ${pH(sd.given, true)}. Find the other side.`;
  let f;
  if((lv === "sweet" || lv === "mild") && !o.typed){
    let tpl;
    if(sp.kind === "cf") tpl = sp.inner.map((t, j) => j === 0 ? "[t]" : (lv === "sweet" && t.c > 0 ? "+" : "±") + "[t]").join("");
    else { const h = sd.h, k = sp.k; tpl = (h.a * k === 1 ? l : `[n]${l}`) + (lv === "sweet" && h.b > 0 ? "+" : "±") + "[n]"; }
    const fr = frameOf(tpl);
    f = { t:"frame", tpl, toks:fr.toks, nb:fr.nb, P:sd.other, sp, mode:"side", whole:sp.P, given:sd.given };
  } else f = { t:"expr", P:sd.other, sp, mode:"side", whole:sp.P, given:sd.given };
  const it = item({ cat:"fq-side", sp, q, lines:[`<span class="lab">The other side</span><span class="eqS">=</span>@F0@${u ? `<span class="unitW">${ctx.u}</span>` : ""}`], fields:[f],
    why:why(`The area ÷ one side = the other side: ${sp.qH} = <span class="sol">${exH(sp.ans)}</span>, so the other side is ${pH(sd.other, true)}${u}.`) });
  return withModel(it, sp, Object.assign({ side:which, ctx }, o));
}
/* work backwards */
function qBackHcf(sp){
  /* □(2x + 5) = 6x² + 15x */
  const it = item({ cat:"fq-back", sp, q:`What goes in the box?`,
    lines:[`@F0@<span class="nw">(${innerS(sp.inner).replace(/[a-z]/g, ch => LV(ch)).replace(/\^(\d)/g, '<sup class="pw">$1</sup>').replace(/ ([+−]) /g, '<span class="op">$1</span>')})</span><span class="eqS">=</span><span class="qx">${sp.qH}</span>`],
    fields:[{ t:"term", ans:tmP(sp.h.c, sp.h.k) }],
    why:why(`Each term ÷ its part of the bracket: ${termH(sp.P[pKeys(sp.P)[0]], pKeys(sp.P)[0], true)} ÷ ${termH(sp.inner[0].c, sp.inner[0].k, true)} = ${termH(sp.h.c, sp.h.k, true)}. Check: ${exH(sp.ans)} = ${sp.qH}.`) });
  return withModel(it, sp, {});
}
function qBackSq(lv, nm){
  /* x² − 8x + □ is a perfect square */
  const l = X(), a = nm ? pick([2, 3]) : 1, b = rnd(2, 8) * sgnR(), sp = quadSpec(l, 1, { a, b }, { a, b });
  USED.add(sp.key);
  const P0 = pClean({ [l + "^2"]:sp.A, [l]:sp.B });
  const it = item({ cat:"fq-back", sp, q:`What number goes in the box so that it's a perfect square?`,
    lines:[`<span class="qx">${pH(P0, true)}<span class="op">+</span></span>@F0@`],
    fields:[{ t:"num", ans:sp.C, wrongs:a === 1 ? [{ v:Math.abs(b), msg:`${Math.abs(b)} is half of ${Math.abs(sp.B)}: the number is that half SQUARED.` }, { v:Math.abs(sp.B), msg:`Halve ${Math.abs(sp.B)}, then square it.` }, { v:sp.B * sp.B, msg:`Halve ${Math.abs(sp.B)} first, then square it.` }]
      : [{ v:Math.abs(b), msg:`${Math.abs(b)} goes in the bracket: the number is ${Math.abs(b)} SQUARED.` }] }],
    why:why(a === 1 ? `Half of ${minus(sp.B)} is ${minus(b)}, and ${b < 0 ? "(" + minus(b) + ")" : b}<sup class="pw">2</sup> = ${sp.C}: ${pH(sp.P, true)} = <span class="sol">${exH(sp.ans)}</span>.`
      : `(${a}${LV(l)} ${b < 0 ? "−" : "+"} □)<sup class="pw">2</sup> has ${2 * a}${LV(l)} × □ in the middle: ${2 * a} × □ = ${Math.abs(sp.B)}, so □ = ${Math.abs(b)} and the number is ${Math.abs(b)}<sup class="pw">2</sup> = ${sp.C}. ${pH(sp.P, true)} = <span class="sol">${exH(sp.ans)}</span>.`) });
  /* no model: the board is built from the whole area, so it would show the number */
  return Object.assign(it, { mq:null });
}
function qBackB(lv){
  /* find a value of b so that x² + bx + 12 factorises: any pair's sum */
  const l = X(), c = pick([12, 18, 20, 24, 30, -12, -18, -20, -24, 16, 36]);
  const sums = new Set(); for(let p = 1; p <= Math.abs(c); p++) if(c % p === 0){ sums.add(p + c / p); sums.add(-(p + c / p)); }
  const list = [...sums].sort((a, b) => a - b);
  const sp = { kind:"open", l, P:pClean({ [l + "^2"]:1, "":c }), qH:"", key:"b:" + c };
  const it = item({ cat:"fq-back", sp, q:`Find a whole number to go in the box so that the quadratic factorises.`,
    lines:[`<span class="qx">${LV(l)}<sup class="pw">2</sup><span class="op">+</span></span>@F0@<span class="qx">${LV(l)}<span class="op">${c < 0 ? "−" : "+"}</span>${Math.abs(c)}</span>`],
    fields:[{ t:"num", ans:null, accept:v => sums.has(v), anyOf:list, c, l }],
    why:why(`The box is the sum of two numbers that multiply to ${minus(c)}. Any of these work: ${list.map(minus).join(", ")}.`) });
  return Object.assign(it, { mq:null });
}

/* ---- quadratics that don't factorise ---- */
function noneQ(nm){
  for(let t = 0; t < 400; t++){
    const l = X(), A = nm ? pick([2, 3, 4, 5, 6]) : 1, B = rnd(1, 12) * sgnR(), C = rnd(2, nm ? 9 : 24) * (Math.random() < .35 ? -1 : 1);
    if(splits(A, B, C) || gcd(gcd(A, B), C) > 1) continue;
    /* near misses only: a pair of A × C adds to within 1 of B */
    const P = A * C; let near = false;
    for(let p = 1; p <= Math.abs(P); p++) if(P % p === 0){ const q = P / p; if([p + q, -p - q].some(s => Math.abs(s - B) === 1)) near = true; }
    if(!near) continue;
    const sp = noneSpec(l, A, B, C);
    if(USED.has(sp.key)) continue; USED.add(sp.key); return sp;
  }
  return noneSpec("x", 1, 4, 6);
}
const ctxR = () => pick(CTX);

/* ---- the levels ---- */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}" },
  mild:   { name:"Mild",   ico:"\u{1F343}" },
  medium: { name:"Medium", ico:"\u{1F336}️" },
  spicy:  { name:"Spicy",  ico:"\u{1F525}" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  cf:{ sweet:"A number or the pronumeral in common, everything positive: 12x + 18, x² + 5x, 5x + 5. Boxes to fill, the factor tiles beside you.",
       mild:"A number and a pronumeral in common, negatives inside, three terms: 6x² + 9x, 12x − 18, 4x² + 8x + 12. Choose + or − between the terms.",
       medium:"A negative common factor, indices, two pronumerals: −6x − 9, 12x³ + 8x², 6ab + 9a. Type the whole answer; the factor tiles if you ask.",
       spicy:"A bracket in common, grouping in pairs, two pronumerals with indices: x(x + 2) + 3(x + 2), xy − 2x + 5y − 10, 12a²b − 18ab²." },
  mon:{ sweet:"Monic quadratics, everything positive: x² + 5x + 6. Two numbers that multiply and add, the algebra tiles beside you, boxes to fill.",
       mild:"Negatives and perfect squares: x² − 7x + 12, x² + x − 12, x² + 6x + 9. Choose + or − in the brackets.",
       medium:"The difference of two squares, bigger numbers, a common factor first, and ones that don't factorise: x² − 49, 2x² + 10x + 12. Type the whole answer.",
       spicy:"Factorise fully: 3x² − 3x − 36, −x² + x + 12, x² + 5xy + 6y², x⁴ − 5x² + 4, and the number that makes a perfect square." },
  nm:{ sweet:"Non-monic quadratics with a prime in front, everything positive: 2x² + 7x + 3. The x terms are printed for you; the algebra tiles beside you.",
       mild:"Negatives, perfect squares and the difference of two squares: 2x² + x − 6, 4x² + 12x + 9, 4x² − 9. Write every number in the brackets.",
       medium:"Any number in front, a common factor first, and ones that don't factorise: 6x² + 7x + 2, 6x² + 15x + 9. Type the whole answer.",
       spicy:"Factorise fully: −2x² + 7x − 3, 2x² + 7xy + 3y², 8x² − 18, 6x³ + 7x² + 2x, 16x⁴ − 81." },
  mix:{ sweet:"All three, everything positive: a common factor, monic quadratics, and non-monic with a prime in front.",
       mild:"All three with negatives inside the brackets, perfect squares and two squares. Choose + or − in the brackets.",
       medium:"All three with negative common factors, bigger numbers and a common factor first. Type the whole answer.",
       spicy:"All three at their hardest: grouping, two pronumerals, powers, and factorising fully." }
};

function paperCF(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qHcf(E1("num"), lv), qFac(E1("num"), lv), qGrid(E1("num")), qFac(E1("x"), lv), qWhich(E1("num")),
    qFac(E1("numOne"), lv), qValue(E1("num"), 10), qSide(E1("num"), lv), qWorking(E1("num"), 1), qFac(E1("ax", sp => sp.h.c <= 4), lv)
  ];
  if(lv === "mild") return [
    qFac(E1("ax"), lv), qFac(E1("numN"), lv), qHcf(E1("ax")), qFac(E1("axOne"), lv), qWhat(E1("ax"), "notfully"),
    qGrid(E1("axN")), qFac(E1("three"), lv), qValue(E1("axN"), 10), qSide(E1("ax"), lv, { ctx:ctxR() }), qWorking(E1("axN"), 2)
  ];
  if(lv === "medium") return [
    qFac(E1("negH"), lv), qFac(E1("idx"), lv), qFac(E1("two"), lv), qFac(E1("negX"), lv), qWhat(E1("ax"), "one"),
    qFac(E1("threeX"), lv), qBackHcf(E1("ax")), qSide(E1("ax"), lv, { ctx:ctxR() }), qWhich(E1("idx")), qFac(E1("three"), lv)
  ];
  return [
    qTyped(exGroup("bin")), qTyped(exGroup("binN")), qTyped(exGroup("pairs")), qFac(E1("twoIdx"), lv), qTyped(exGroup("pairsN")),
    qFac(E1("threeX"), lv), qWhat(E1("twoIdx"), "notfully"), qBackHcf(E1("twoIdx")), qTyped(exGroup("binSq")), qSide(E1("two"), lv)
  ];
}
function paperMon(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qPairs(EQ_("pp"), lv), qFac(EQ_("pp"), lv), qGrid(EQ_("pp")), qFac(EQ_("pp"), lv), qWhich(EQ_("pp")),
    qFac(EQ_("p1"), lv), qValue(EQ_("pp"), 10), qSide(EQ_("pp"), lv), qWorking(EQ_("pp"), 2), qFac(EQ_("pp"), lv)
  ];
  if(lv === "mild") return [
    qPairs(EQ_("pm"), lv), qFac(EQ_("mm"), lv), qFac(EQ_("pm"), lv), qFac(EQ_("pm"), lv), qWhat(EQ_("pm"), "signs"),
    qFac(EQ_("sqP"), lv), qGrid(EQ_("pm")), qValue(EQ_("pm"), 10), qSide(EQ_("mm"), lv), qWorking(EQ_("pm"), 2)
  ];
  if(lv === "medium") return [
    qFac(EQ_("dos"), lv), qFac(EQ_("big"), lv), qFac(EQ_("kmon"), lv), qNone(Math.random() < .5 ? noneQ(false) : EQ_("pm")), qFac(EQ_("sq"), lv),
    qWhat(EQ_("kmon", sp => sp.k > 1), "forgot"), qFac(EQ_("pm"), lv), qBackB(lv), qSide(EQ_("pp"), lv, { ctx:ctxR() }), qTyped(EQ_("dosR"))
  ];
  return [
    qFac(EQ_("kmonN"), lv), qFac(EQ_("negA"), lv), qTyped(exGroup("two")), qTyped(exGroup("dosK")), qTyped(exGroup("quart")),
    qBackSq(lv), qWhat(EQ_("big"), "sum"), qTyped(exGroup("dos2")), qFac(EQ_("big"), lv), qNone(noneQ(false))
  ];
}
function paperNM(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qPairs(EQ_("nmP"), lv), qFac(EQ_("nmP"), lv, { coefs:true }), qGrid(EQ_("nmP")), qFac(EQ_("nmP"), lv, { coefs:true }), qWorking(EQ_("nmP"), 2),
    qWhich(EQ_("nmP")), qValue(EQ_("nmP"), 10), qSide(EQ_("nmP"), lv), qFac(EQ_("nmP"), lv, { coefs:true }), qFac(EQ_("nmP"), lv, { coefs:true })
  ];
  if(lv === "mild") return [
    qPairs(EQ_("nmPN"), lv), qFac(EQ_("nmPN"), lv), qFac(EQ_("nmPN"), lv), qWhat(EQ_("nmPN"), "swap"), qGrid(EQ_("nmPN")),
    qWorking(EQ_("nmPN"), 2), qFac(EQ_("nmSq", sp => sp.A === 4), lv), qFac(EQ_("nmDos", sp => sp.A === 4 && Math.abs(sp.C) <= 36), lv), qSide(EQ_("nmPN"), lv), qValue(EQ_("nmPN"), 10)
  ];
  if(lv === "medium") return [
    qFac(EQ_("nmC"), lv), qFac(EQ_("nmC"), lv), qFac(EQ_("nmK"), lv), qFac(EQ_("nmDos"), lv), qNone(Math.random() < .5 ? noneQ(true) : EQ_("nmC")),
    qWhat(EQ_("nmK"), "notfully"), qFac(EQ_("nmSq"), lv), qSide(EQ_("nmC", sp => sp.f1.b > 0 && sp.f2.b > 0 || true), lv), qFac(EQ_("nmC"), lv), qValue(EQ_("nmC"), 10)
  ];
  return [
    qFac(EQ_("nmNeg"), lv), qTyped(exGroup("two2")), qTyped(exGroup("dosK2")), qTyped(exGroup("dos3")), qTyped(exGroup("cubic")),
    qBackSq(lv, true), qWhat(EQ_("nmC"), "swap"), qFac(EQ_("nmK"), lv), qNone(noneQ(true)), qTyped(exGroup("quartD"))
  ];
}
function buildPaper(lv, scope){
  USED = new Set(); lastNames = [];
  scope = scope || CFG.scope;
  if(scope === "cf") return paperCF(lv);
  if(scope === "mon") return paperMon(lv);
  if(scope === "nm") return paperNM(lv);
  const a = paperCF(lv), b = paperMon(lv), c = paperNM(lv);
  const take = (arr, idx) => idx.map(i => arr[i]);
  const pickIdx = {
    sweet:[[1, 2, 7], [0, 3, 8], [1, 4, 6, 9]],
    mild:[[0, 1, 6], [1, 2, 5], [1, 3, 6, 7]],
    medium:[[0, 1, 2], [0, 2, 3], [0, 2, 3, 7]],
    spicy:[[0, 2, 3], [0, 1, 2], [0, 2, 4, 7]]
  }[lv];
  return take(a, pickIdx[0]).concat(take(b, pickIdx[1]), take(c, pickIdx[2]));
}

/* =====================================================================
   THE TOOL'S BOARD ON THE PANEL: load, step, build, stretch
   ===================================================================== */
let qKey = 0;
const locked = () => !!(S.T && S.T.locked);
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
/* how far the model may go before the question is checked: short of the sides */
function limitStep(){
  if(!MQ || !MQ.mq || !S.q) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const q = S.q, R = S.R;
  let id;
  if(R.story === "tiles") id = "build";
  else if(q.tab === 1) id = q.side ? "find" : "tiles";
  else if(R.story === "grid") id = q.side ? "gside" : "corners";
  else id = q.mode === "div" ? "x2" : "pairs";
  const i = IDX[id];
  return i == null ? lastStep() : i;
}
/* a wrong first answer plays the model to the sides (fully factorised where there's a step for it) */
function ansStep(){
  if(IDX.none != null) return IDX.none;
  if(IDX.full != null) return IDX.full;
  const r = S.q.tab === 1 && S.R.story !== "tiles" ? IDX.rect : IDX.read;
  return r != null ? r : lastStep();
}
function freshX(){
  const R = S.R;
  if(R.story === "tiles"){ let v; do { v = 3.3 + Math.random() * .55; } while(Math.abs(v - 3.5) < .06); return v; }
  const lo = Math.max(R.xlo + .6, 4), hi = Math.min(R.xhi - .4, 6.2);
  let v, n = 0;
  do { v = lo + Math.random() * (hi - lo); n++; } while(Math.abs(v - Math.round(v)) < .22 && n < 40);
  return clamp(v, R.xlo, R.xhi);
}
function keepModel(){ if(MQ && MQ.mq){ MQ.v = S.v; MQ.mStep = S.step; MQ.T = S.T; } }
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ !== it) keepModel();
  MQ = it; S.tw = null; S.from = null; S.vary = null; S.drag = null; S.td = null; S.mq = null; S.hl = null;
  if(!it || !it.mq){ S.q = null; S.R = null; S.T = null; ST = []; IDX = {}; return; }
  S.set.tiles = !!it.tiles;
  S.q = it.mq;
  if(it.T) S.T = it.T;
  else if(tilesOn(S.q)){ tileInit(S.q); it.T = S.T; }
  else { S.T = null; S.q.got = null; }
  S.R = derive(S.q); S.R.mis = mistakeOf(S.q); qKey++;
  if(it.v == null) it.v = freshX();
  S.v = S.sh = it.v;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
}
/* the tiles were locked in (or let go): the steps follow the rectangle */
function onLock(){
  S.R.mis = mistakeOf(S.q);
  buildSteps(); hintKey = "";
  wake();
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + ST.length + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { if(!i) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip} ${LOCK}</span>`; mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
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
const drawable = () => !!S.q && (S.R.story === "tiles" ? locked() && S.step > IDX.build : S.q.tab === 1 ? S.q.scale : S.R.story === "monic");
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  $("varyBtn").style.visibility = has ? "" : "hidden";
  const tag = $("viewTag");
  tag.textContent = !S.q ? "" : S.R.story === "tiles" ? "Algebra tiles" : S.q.tab === 1 ? "Factor tiles" : S.R.story === "grid" ? "The grid" : "The area";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked0 = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked0 ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked0 ? "Check your answer to see the rest of the model" : tStory() && curId() === "area" && palOn() && !madeArea() ? "Take the tiles for the area" : "Next step of the model";
  $("varyL").textContent = S.q.l;
  $("varyBtn").disabled = !drawable();
  $("varyBtn").classList.toggle("on", !!S.vary);
}
function hideTiles(){
  $("tileBar").hidden = true; $("tilePanel").hidden = true; $("app").classList.remove("building");
  const top = $("boardTop"); if(top) top.textContent = "";
}
function placeBar(){
  paintBar();
  const bar = $("tileBar");
  if(bar.hidden || !G || !G.bar) return;
  bar.style.width = G.bar.w.toFixed(1) + "px"; bar.style.left = G.bar.x.toFixed(1) + "px";
  bar.style.top = (G.ws ? G.ws.y + G.ws.h - bar.offsetHeight : G.bar.y).toFixed(1) + "px";
}
function paintModel(){
  const it = MQ;
  const none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ hideTiles(); return; }
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; hideTiles(); renderHint(); panelHead(); return; }
  renderBoard();
  if(S.R.story === "tiles" && S.T) placeBar(); else hideTiles();
  renderHint(); panelHead();
  it.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function landBack(){ S.step = S.from != null ? S.from : S.step - 1; S.from = null; S.pr = 1; S.tw = null; }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; S.from = null; }
    else if(S.tw.dir < 0 && S.pr <= 0) landBack();
    else busy = true;
  }
  if(S.vary){ varyTick(dt); busy = true; }
  if(S.q){
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 140);
    const t = S.v;
    if(S.drag) S.sh = t;
    else if(Math.abs(S.sh - t) > 1e-4){ S.sh += (t - S.sh) * k; busy = true; } else S.sh = t;
    if(S.settle && now < S.settle) busy = true;
    if(tStory() && S.T && G && G.X){
      const T = S.T, kk = reduceMotion ? 1 : 1 - Math.exp(-dt / 170);
      const tkT = T.locked && S.step > IDX.build ? 0 : 1;
      if(Math.abs(T.tk - tkT) > .002){ T.tk += (tkT - T.tk) * kk; busy = true; } else T.tk = tkT;
      if(!S.td){
        const e = extTarget();
        if(!T.ext) T.ext = e;
        else if(Math.abs(T.ext.w - e.w) > .01 || Math.abs(T.ext.h - e.h) > .01){ T.ext = { w:T.ext.w + (e.w - T.ext.w) * kk, h:T.ext.h + (e.h - T.ext.h) * kk }; busy = true; }
      }
      if(T.busy || S.td) busy = true;
    }
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0){ S.pr = 1; S.from = null; } else landBack(); S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1600 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; S.from = null; paintModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= limitStep()) return;
  if(tStory() && curId() === "area" && palOn() && !madeArea()){ makeArea(); paintModel(); wake(); return; }
  if(tStory() && curId() === "build" && !locked() && S.q.fac){
    const res = checkT(true);
    if(res) lockT(res, "built");
    else { solveT(); paintModel(); wake(); return; }
  }
  S.from = null; S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(S.tw){ if(S.tw.dir < 0){ landBack(); paintModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  S.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* Medium and Spicy: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
/* vary: x sweeps long and short on its own */
function startVary(){
  if(!S.q || gated(MQ) || !drawable()) return;
  if(S.vary){ endVary(true); return; }
  S.vary = { t:0, dur:3200, base:S.v }; wake();
}
function endVary(restore){ if(!S.vary) return; if(restore) S.v = S.vary.base; S.vary = null; wake(); }
function varyTick(dt){
  const V0 = S.vary; V0.t += dt;
  const p = V0.t / V0.dur, lo = S.R.xlo, hi = S.R.xhi;
  if(p >= 1){ endVary(true); return; }
  const w = Math.sin(2 * Math.PI * p), b = V0.base;
  S.v = b + (w > 0 ? hi - b : b - lo) * w;
}
$("varyBtn").addEventListener("click", startVary);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});
/* the board: build with the tiles, drag the end of x */
const svgEl = $("board");
const live = () => !!(MQ && MQ.mq && S.q && !gated(MQ) && G);
const ptX = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientX - b.left) / b.width * G.W; };
const ptY = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientY - b.top) / b.height * G.H; };
function hitHandle(x, y){
  if(!G || S.tw) return -1;
  return G.hd.findIndex(h => Math.hypot(x - h.x, y - h.y) <= (h.r || 12) * 1.8);
}
svgEl.addEventListener("pointerdown", ev => {
  if(!live()) return;
  const x = ptX(ev), y = ptY(ev);
  setShift(ev.shiftKey);
  if(ev.button === 0 && tDown(x, y)){
    ev.preventDefault();
    try { svgEl.setPointerCapture(ev.pointerId); } catch(e){}
    endVary(false); wake(); return;
  }
  const hi = hitHandle(x, y);
  if(hi >= 0){
    ev.preventDefault();
    try { svgEl.setPointerCapture(ev.pointerId); } catch(e){}
    endVary(false);
    S.drag = { i:hi, vert:G.hd[hi].vert }; S.dragged = true;
    wake();
  }
});
svgEl.addEventListener("pointermove", ev => {
  if(!live()) return;
  const x = ptX(ev), y = ptY(ev);
  if(S.mq){ mqMove(x, y); return; }
  if(S.td){ tMove(x, y); return; }
  if(S.drag){
    const h = G.hd[S.drag.i] || G.hd[0]; if(!h) return;
    const u = G.u, pos = h.vert ? (y - h.oy) / u : (x - h.ox) / u;
    S.v = clamp((pos - h.start) / h.coef, S.R.xlo, S.R.xhi);
    wake(); return;
  }
  const hh = hitHandle(x, y);
  svgEl.style.cursor = hh >= 0 ? (G.hd[hh].vert ? "ns-resize" : "ew-resize") : canBuild() && tileHit(x, y) ? "grab" : "";
});
const endDrag = () => { if(S.drag){ S.drag = null; wake(); } };
svgEl.addEventListener("pointerup", ev => { if(!G) return; if(S.mq){ mqUp(); return; } if(S.td){ tUp(ptX(ev), ptY(ev)); return; } endDrag(); });
svgEl.addEventListener("pointercancel", () => { if(S.mq){ S.mq = null; wake(); return; } if(S.td){ const d = S.td; S.td = null; (d.group || [d.t]).forEach(m => { m.key = null; }); wake(); return; } endDrag(); });
svgEl.addEventListener("dblclick", ev => { if(live() && tDbl(ptX(ev), ptY(ev))) ev.preventDefault(); });
/* Delete or Backspace puts the selected tiles back in the panel */
document.addEventListener("keydown", ev => {
  const T = S.T; if(!live() || !T || !T.sel || !T.sel.size || !canBuild()) return;
  const tag = (ev.target && ev.target.tagName) || ""; if(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if(ev.key === "Delete" || ev.key === "Backspace"){ ev.preventDefault(); const s = T.sel; T.tiles = T.tiles.filter(t => !s.has(t.id)); T.msg = null; afterMove(); }
  else if(ev.key === "Escape"){ T.sel = null; wake(); }
}, true);
/* the panel of tiles: press on one and drag, and the board's own drag takes over */
const tpEl = $("tilePanel");
tpEl.addEventListener("pointerdown", ev => {
  if(!live()) return;
  const b = ev.target.closest(".tpTile"); if(!b || ev.button !== 0) return;
  ev.preventDefault();
  if(!palStart(b, ptX(ev), ptY(ev))) return;
  try { svgEl.setPointerCapture(ev.pointerId); } catch(e){}
  endVary(false); wake();
});
tpEl.addEventListener("click", ev => { if(!live()) return; const b = ev.target.closest(".tpTile"); if(b && ev.detail === 0) palTake(b); });
tpEl.addEventListener("keydown", ev => {
  const b = ev.target.closest(".tpTile"); if(!b || !live() || (ev.key !== "Enter" && ev.key !== " ")) return;
  ev.preventDefault(); ev.stopPropagation(); palTake(b);
});
$("tpX").addEventListener("input", ev => { if(!live()) return; endVary(false); S.v = clamp(+ev.target.value, S.R.xlo, S.R.xhi); S.dragged = true; wake(); });
/* the bar along the foot of the workspace */
$("tbCheck").addEventListener("click", () => { if(!live()) return; const r = checkT(false); if(r) lockT(r, "built"); paintBar(); wake(); });
$("tbFill").addEventListener("click", () => { if(live()) fillOnes(0); });
$("tbClear").addEventListener("click", () => { if(live()) clearT(); });
$("tbZp").addEventListener("click", () => { if(!live()) return; addZero(); S.T.msg = null; afterMove(); });
$("tbZm").addEventListener("click", () => { if(!live()) return; dropZero(); S.T.msg = null; afterMove(); });
$("tbAgain").addEventListener("click", () => { if(!live()) return; unlockT(); if(S.step > IDX.build){ S.step = IDX.build; S.pr = 1; } afterMove(); });

/* =====================================================================
   MARKING
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const PARSE_MSG = { chars:"Use numbers, letters, brackets, + and −. Type x² as x^2.", x2:"Type the square as x^2 (or x²), not x2.",
  pow:"Write a power with ^, like x^2 or (x + 3)^2.", gap:"Something is missing: check the + and − signs.", inner:"A bracket needs something in it.",
  open:"A bracket is open: close it with ).", order:"Put the number in front: 3x, not x3.", empty:"Type your answer first." };
function readInt(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  const m = s.match(/^\(([+-]?\d+)\)$/); if(m) s = m[1];
  if(!/^[+-]?\d+$/.test(s)) return null;
  return parseInt(s, 10);
}
/* a single term typed in a box: 6, −3, 4x, 3x^2, 2ab */
function readTerm(raw){
  const ex = parseEx(raw);
  if(ex.err) return { err:PARSE_MSG[ex.err] || "Type a term, like 6, −3 or 4x." };
  if(ex.parts.length !== 1 || ex.parts[0].brs.length) return { err:"One term in each box, like 6, 4x or 3x^2." };
  const pt = ex.parts[0];
  return { c:pt.s * pt.m.c, k:pt.m.k };
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number, like 12 or −3." };
  if(f.accept) return f.accept(v) ? { ok:true } : { ok:false, why:f.c != null ? `Two numbers that multiply to ${minus(f.c)} would have to add to ${minus(v)}: no pair does.` : null };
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
  if(pEq(P, f.ans)) return { ok:true };
  if(f.mag && t.c < 0 && pEq(pNeg(P), f.ans)) return { nudge:"The sign in front of this box is written already: type the term without its sign." };
  if(f.hcfOf){
    const divides = f.hcfOf.every(s => { if(s.c % t.c !== 0) return false; const m = keyMono(s.k), n = keyMono(t.k); return Object.keys(n).every(l => (m[l] || 0) >= n[l]); });
    if(t.c < 0 && pEq(pNeg(P), f.ans)) return { nudge:"The highest common factor is written positive." };
    if(divides) return { ok:false, why:`${termH(t.c, t.k, true)} goes into every term, but it isn't the HIGHEST: there's more in common.` };
    return { ok:false, why:`${termH(t.c, t.k, true)} doesn't go into every term.` };
  }
  if(pEq(pNeg(P), f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* an answer read as a product: right value? fully factorised? */
function markFacEx(f, ex){
  const Q = exPoly(ex);
  if(f.mode === "side"){
    if(pEq(Q, f.P)) return { ok:true };
    if(pEq(Q, f.whole)) return { nudge:"That's the whole area. One side is given: the other side is the area ÷ that side." };
    const g = f.given || {};
    return { ok:false, why:Object.keys(g).length ? `Check it: ${pKeys(g).length > 1 ? "(" + pH(g, true) + ")" : pH(g, true)} × ${pKeys(Q).length > 1 ? "(" + pH(Q, true) + ")" : pH(Q, true)} = ${pH(pMul(g, Q), true)}, but the area is ${pH(f.whole, true)}.` : null };
  }
  if(pEq(Q, f.P)){
    const nf = notFully(ex);
    if(nf) return { nudge:nf.msg };
    return { ok:true };
  }
  return { ok:false, why:explainWrong(ex, f.P, f.sp && f.sp.l, f.sp && f.sp.qx ? exH(f.sp.qx) : null) };
}
function markExpr(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const ex = parseEx(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || "Type the factorised form, like 3(2x + 5) or (x + 2)(x + 3)." };
  return markFacEx(f, ex);
}
/* the boxes of a frame put together, and read as one expression */
function frameString(f, s){
  let out = "";
  for(const tk of f.toks){
    if(tk.t === "p"){ out += tk.s.replace(/−/g, "-"); continue; }
    if(tk.t === "sg") continue;
    const raw = s.vals[f.base + tk.i];
    if(empty(raw)) return { invalid:"Fill in every box." };
    let v;
    if(tk.w === "n"){
      v = readInt(raw);
      if(v == null) return { invalid:"Type a whole number in each box; the brackets and the pronumerals are printed." };
      if(tk.signed){
        const sg = s.sgn[f.base + tk.i];
        if(!sg) return { invalid:"Choose + or − in the brackets: press the ± button." };
        if(v < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
        out += (sg < 0 ? "-" : "+") + v; continue;
      }
      out += (v < 0 ? "(" + v + ")" : String(v));
    } else {
      const t = readTerm(raw);
      if(t.err) return { invalid:t.err };
      if(tk.signed){
        const sg = s.sgn[f.base + tk.i];
        if(!sg) return { invalid:"Choose + or − between the terms: press the ± button." };
        if(t.c < 0) return { nudge:"The sign is chosen with the ± button: type just the term in the box." };
        out += (sg < 0 ? "-" : "+") + termS(t.c, t.k, true).replace(/−/g, "-"); continue;
      }
      out += termS(t.c, t.k, true).replace(/−/g, "-");
    }
  }
  /* a negative in front of a bracket, or after a printed + */
  out = out.replace(/\+\(-(\d+)\)/g, "-$1").replace(/\+-/g, "-").replace(/^\((-\d+)\)\(/, "$1(").replace(/\((-\d+)\)([a-z(])/g, (m, n, nx) => n + nx);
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
function markPair(f, s){
  const a = readInt(s.vals[f.base]), b = readInt(s.vals[f.base + 1]);
  if(empty(s.vals[f.base]) || empty(s.vals[f.base + 1])) return { invalid:"Type a number in each box." };
  if(a == null || b == null) return { invalid:"Type whole numbers, like 4 or −3." };
  if(a * b === f.prod && a + b === f.sum) return { ok:true };
  const fa = fxN(b);
  if(a * b === f.prod) return { ok:false, why:`${minus(a)} × ${fa} = ${minus(f.prod)} ✓, but ${minus(a)} + ${fa} = ${minus(a + b)}, not ${minus(f.sum)}.` };
  if(a + b === f.sum) return { ok:false, why:`${minus(a)} + ${fa} = ${minus(f.sum)} ✓, but ${minus(a)} × ${fa} = ${minus(a * b)}, not ${minus(f.prod)}.` };
  if(-a * -b === f.prod && -a - b === f.sum) return { ok:false, why:"Nearly: check the signs." };
  return { ok:false, why:`${minus(a)} × ${fa} = ${minus(a * b)} and ${minus(a)} + ${fa} = ${minus(a + b)}: you need ${minus(f.prod)} and ${minus(f.sum)}.` };
}
function markGrid(f, s){
  const nc = f.cols.length, nr = f.rows.length, vals = [];
  for(let j = 0; j < nc + nr; j++){
    const raw = s.vals[f.base + j];
    if(empty(raw)) return { invalid:"Fill in every side." };
    const t = readTerm(raw); if(t.err) return { invalid:t.err };
    vals.push(t);
  }
  const top = vals.slice(0, nc), side = vals.slice(nc);
  for(let i = 0; i < nr; i++) for(let j = 0; j < nc; j++){
    const c = f.cells[i][j], p = { c:side[i].c * top[j].c, k:keyMul(side[i].k, top[j].k) };
    if(!(p.c === c.c && p.k === c.k)) return { ok:false, why:`Check a piece: ${fxH(side[i])} × ${fxH(top[j])} = ${termH(p.c, p.k, true)}, but that piece is ${termH(c.c, c.k, true)}.` };
  }
  if(nr === 1){
    const ct = contentOf(top.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}));
    if(ct.c > 1 || ct.k) return { nudge:`That works, but is the side the HIGHEST common factor? The top still has ${bodyH(ct.c, ct.k) || ct.c} in every term.` };
  } else {
    for(const pr of [top, side]){
      const ct = contentOf(pr.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}));
      if(ct.c > 1 || ct.k) return { nudge:`Those multiply to the pieces, but one side still has ${bodyH(ct.c, ct.k) || ct.c} in both terms: the sides should have nothing in common.` };
    }
  }
  return { ok:true };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "term" ? markTerm(f, s.vals[f.base])
      : f.t === "expr" ? markExpr(f, s.vals[f.base]) : f.t === "frame" ? markFrame(f, s) : f.t === "pair" ? markPair(f, s) : markGrid(f, s));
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
    if(s.t === "mc" || !it.mq) return setPrompt("", "");
    const arr = `<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span>`;
    if(gated(it)) return setPrompt(`${arr}<span>Stuck? You can ask for the ${it.tiles ? "algebra tiles" : "model"}.</span>`, "hint");
    return setPrompt(`${arr}<span>${it.tiles ? "Build it with the algebra tiles if it helps: take the tiles, make one rectangle, read its sides." : it.mq.tab === 1 ? "The factor tiles show what is in every term: Show me if it helps." : "Use the model if it helps: Show me."}</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
/* a printed bit of a frame: letters italic, signs spaced, powers raised */
function frameP(str){
  if(/^[a-z](\^\d)?$/.test(str)) return monoH(str);
  if(str === "+" || str === "−" || str === "-") return `<span class="op">${str === "+" ? "+" : "−"}</span>`;
  return esc(str);
}
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "term") return `<input class="cell tmI${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="A missing value">`;
  if(f.t === "expr") return `<input class="cell expr${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "pair") return `<span class="pairW"><input class="cell ans${m}" data-v="${f.base}" inputmode="text" autocomplete="off" value="${val(f.base)}"${ro} aria-label="The first number"><span class="andW">and</span><input class="cell ans${m}" data-v="${f.base + 1}" inputmode="text" autocomplete="off" value="${val(f.base + 1)}"${ro} aria-label="The second number"></span>`;
  if(f.t === "frame"){
    return `<span class="frame">` + f.toks.map(tk => {
      if(tk.t === "p") return frameP(tk.s);
      const b = f.base + tk.i;
      if(tk.t === "sg"){ const sv = s.sgn[b]; return `<button class="sgn${sv ? " set" : ""}" type="button" data-sg="${b}"${locked ? " disabled" : ""} aria-label="Plus or minus">${sv === 1 ? "+" : sv === -1 ? "−" : "±"}</button>`; }
      return `<input class="cell fbx ${tk.w === "n" ? "fbN" : "fbT"}${m}" data-v="${b}" inputmode="${tk.w === "n" && !tk.signed ? "text" : tk.w === "n" ? "numeric" : "text"}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(b)}"${ro} aria-label="A box">`;
    }).join("") + `</span>`;
  }
  return "";
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function gridHTML(it, s){
  const f = s.fields[0], m = markCls(s, 0), locked = s.last || s.skipped, ro = locked ? " readonly" : "";
  const box = j => `<input class="cell tmI${m}" data-v="${f.base + j}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${s.vals[f.base + j] == null ? "" : esc(s.vals[f.base + j])}"${ro} aria-label="A side">`;
  const nc = f.cols.length;
  return `<div class="gridWrap"><table class="agrid fgrid"><tr><th class="corner">×</th>${f.cols.map((c, j) => `<th class="sideB">${box(j)}</th>`).join("")}</tr>`
    + f.rows.map((r, i) => `<tr><th class="sideB">${box(nc + i)}</th>${f.cells[i].map(c => `<td class="${kCls(c.k)}${c.c < 0 ? " ng" : ""}">${termH(c.c, c.k, true)}</td>`).join("")}</tr>`).join("") + `</table></div>`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}${o.none ? " noneOpt" : ""}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.grid) h += gridHTML(it, s);
  else if(it.workLines) h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  const ex = s.fields.find(f => f.t === "expr");
  if(ex && !locked){
    const ls = (it.sp && it.sp.L && it.sp.L.length ? it.sp.L : [it.sp ? it.sp.l : "x"]).slice(0, 2);
    const pw = it.sp && it.sp.P && Object.keys(it.sp.P).some(k => keyDeg(k) >= 3);
    h += `<div class="preview" id="pv"></div><div class="keys">` + ls.map(l => `<button type="button" class="kb" data-ins="${l}">${LV(l)}</button>`).join("")
      + `<button type="button" class="kb" data-ins="²">${LV(ls[0] || "x")}²</button>` + (pw ? `<button type="button" class="kb" data-ins="³">${LV(ls[0] || "x")}³</button>` : "")
      + `<button type="button" class="kb" data-ins="(">(</button><button type="button" class="kb" data-ins=")">)</button>`
      + `<button type="button" class="kb" data-ins="−">−</button><span class="typeHint">Type it like <kbd>${ex.mode === "side" ? "x + 4" : "(x + 2)(x + 3)"}</kbd>${ex.mode === "side" ? "" : " or <kbd>3(2x + 5)</kbd>"}</span></div>`;
  } else if(s.fields.some(f => f.t === "frame") && !locked){
    const fr = s.fields.find(f => f.t === "frame");
    h += `<div class="typeHint">${fr.toks.some(t => t.t === "box" && t.w === "t") ? "A number or a term in each box, like 6 or 3x." : "A whole number in each box; the brackets and the pronumerals are printed."}${fr.toks.some(t => t.t === "sg") ? " Press <b>±</b> to choose + or −." : ""}</div>`;
  } else if((it.grid || s.fields.some(f => f.t === "term")) && !locked){
    h += `<div class="typeHint">Type a number or a term, like <kbd>6</kbd>, <kbd>−3</kbd> or <kbd>2x</kbd>.</div>`;
  } else if(s.fields.some(f => f.t === "pair") && !locked){
    h += `<div class="typeHint">Two whole numbers, in either order. They can be negative: <kbd>−3</kbd>.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.grid ? " isGrid" : ""}${it.workLines ? " isWork" : ""}${it.sideCard ? " isSide" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.sideCard) h += `<svg class="qDia" id="qDia" role="img" aria-label="The rectangle: its area and one side"></svg>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
  if(it.ask) h += `<div class="qText ask">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  if(it.sideCard && S.q){ try { paintDia(); } catch(e){ const d = $("qDia"); if(d) d.remove(); } }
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
    while(over() && f > base * (el.querySelector(".brk") ? .85 : .6) && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over() && el.querySelector(".brk")){ el.classList.add("split"); f = base; el.style.fontSize = ""; guard = 0;
      while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; } }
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
      s.vals[b] = inp.value; card.querySelectorAll(".right, .wrong").forEach(x => { if(x.tagName === "INPUT") x.classList.remove("right", "wrong"); });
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
  if(!it.mq) return;
  if(MQ !== it) loadModel(it, true);
  /* the tiles' own Check can say the sides now */
  if(S.T && S.T.locked && S.T.res) lockT(S.T.res, S.T.shown ? "shown" : "built");
  buildSteps(); hintKey = "";
  if(!ok){
    /* a wrong first answer: the model to the sides */
    if(tStory() && !locked() && S.q.fac){ geom(); solveT(); }
    S.tw = null; S.from = null; S.step = ansStep(); S.pr = reduceMotion ? 1 : 0;
    if(!reduceMotion) startTw(1);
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
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; if(S.T) S.T.bh = 0; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "fq-factorise":"Factorising", "fq-hcf":"The highest common factor", "fq-pairs":"Two numbers that multiply and add",
  "fq-model":"Reading the area model", "fq-working":"Completing the working", "fq-value":"Testing with numbers", "fq-side":"One side given",
  "fq-back":"Working backwards", "fq-mistake":"Spot the mistake", "fq-none":"Does it factorise?", "fq-extra":"Grouping, two pronumerals and powers" };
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
  const withM = Q.items.filter(it => it.mq);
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
window.__FQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markExpr, markFrame, frameString,
  parseEx, exPoly, exH, exS, pEq, pKeys, pH, pS, notFully, explainWrong, wrongProducts, toolQ, modelNext, modelBack, limitStep, ansStep, HIDE, paintModel, modelTag,
  workOf, solHTML, quadSpec, cfSpec, noneSpec, exGroup, CF, QT, E1, EQ_, noneQ, qFac, qWorking, qSide, qWhich, qWhat, qNone, qGrid, qPairs, qValue, qHcf, qBackHcf, qBackSq, qBackB, settle, loadModel, lockT, checkT, solveT,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; }, get T(){ return S.T; } };

})();
