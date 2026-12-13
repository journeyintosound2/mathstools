/* =====================================================================
   EXPANDING BRACKETS — STUDENT QUIZZES (2026-12-08)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/expanding-brackets-quiz/quiz-src.js + the teaching tool's
   maths, steps and board (tools/tool-shell/src/expanding-brackets.html),
   joined by tools/expanding-brackets-quiz/build.py. Fix the engine in the
   tool, then re-run build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.EBQ.scope): One bracket · Expand and
   simplify · Two brackets · Mixed. Each runs Sweet to Spicy within its dot
   point (Jeff, 2026-12-08).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE AREA MODEL and nothing else (no working panel): the tool's
   own board for that question, signed pieces, Show me ▸ / ◀, and a pronumeral
   that can be dragged or varied. Before checking, the model stops at the
   cut (every piece reads "?"); after checking it unlocks. Sweet and Mild
   have the model beside the question; Medium and Spicy have it on request,
   and opening it is recorded. Questions the tool can't draw (two
   pronumerals, three-term brackets) have no model.

   Answers: term boxes at Sweet and Mild (a coefficient box before each
   printed pronumeral, ± buttons between terms at Mild); typed from Medium
   (any order; brackets left in or like terms not collected is a free nudge).
   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge, is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"expanding-brackets-mixed-student-quiz", title:"Expanding Brackets", short:"Expanding Brackets", mastery:"expanding-brackets" }, window.EBQ || {});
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
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  v:6.4, sh:6.4, probe:{ on:false, val:null, w:0 }, drag:null, dragged:false,
  rows:[], sel:-1, note:"", lastSig:"", vary:null, named:new Set(), hl:null,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", neg:"any", coef:"one", letters:"mix", model:"signed", mult:true, miscon:false, grid:true }
};
let MQ = null;                       /* the question whose model is on the board */
const save = () => {};

/* =====================================================================
   HIDING THE ANSWER — the tool passes every give-away through HIDE
   ===================================================================== */
function HIDE(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(kind === "pc" || kind === "lane" || kind === "ans") return "?";
  if(kind === "tip" || kind === "t"){ if(m[kind] && m[kind][id] != null) return m[kind][id]; return kind === "tip" ? s.replace(/ Click a piece to name it\./g, "") : s; }
  if(kind === "ax") return m.ax && m.ax.includes(id) ? "?" : s;
  if(kind === "area" || kind === "row" || kind === "brace") return m.text ? m.text(kind, id, s) : s;
  return s;
}

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   ALGEBRA FOR THE QUIZ: any number of letters, any powers
   A monomial is a key like "", "x", "x^2", "ab", "a^2b"; a polynomial is { key: coefficient }.
   ===================================================================== */
const SUP = { 2:"²", 3:"³", 4:"⁴" };
function keyOf(m){ return Object.keys(m).filter(l => m[l]).sort().map(l => l + (m[l] > 1 ? "^" + m[l] : "")).join(""); }
function monoOf(key){ const m = {}; (key.match(/[a-z](\^\d+)?/g) || []).forEach(t => { m[t[0]] = (m[t[0]] || 0) + (t.length > 1 ? +t.slice(2) : 1); }); return m; }
function keyMul(a, b){ const m = monoOf(a), n = monoOf(b); for(const l in n) m[l] = (m[l] || 0) + n[l]; return keyOf(m); }
const degOf = key => Object.values(monoOf(key)).reduce((s, v) => s + v, 0);
function pClean(P){ const o = {}; for(const k in P) if(P[k]) o[k] = P[k]; return o; }
function pAdd(A, B, s){ const o = Object.assign({}, A); for(const k in B) o[k] = (o[k] || 0) + (s == null ? 1 : s) * B[k]; return pClean(o); }
function pMul(A, B){ const o = {}; for(const a in A) for(const b in B){ const k = keyMul(a, b); o[k] = (o[k] || 0) + A[a] * B[b]; } return pClean(o); }
function pEq(A, B){ const a = pClean(A), b = pClean(B), ks = new Set([...Object.keys(a), ...Object.keys(b)]); for(const k of ks) if((a[k] || 0) !== (b[k] || 0)) return false; return true; }
const pNeg = A => pAdd({}, A, -1);
function pAt(A, vals){ let s = 0; for(const k in A){ const m = monoOf(k); let t = A[k]; for(const l in m) t *= Math.pow(vals[l], m[l]); s += t; } return s; }
/* the order an answer is written in: highest power first, then the letters in alphabetical order */
function keyCmp(a, b){
  const d = degOf(b) - degOf(a); if(d) return d;
  const ma = monoOf(a), mb = monoOf(b), ls = [...new Set([...Object.keys(ma), ...Object.keys(mb)])].sort();
  for(const l of ls){ const x = (mb[l] || 0) - (ma[l] || 0); if(x) return x; }
  return 0;
}
const pKeys = P => Object.keys(pClean(P)).sort(keyCmp);
/* HTML: letters italic, powers raised */
function monoH(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => LV(t[0]) + (t.length > 1 ? '<sup class="pw">' + t.slice(2) + "</sup>" : "")).join(""); }
function monoS(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => t[0] + (t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : "")).join(""); }
const kCls = key => { const d = degOf(key); return d >= 2 ? "k2" : d === 1 ? "k1" : "k0"; };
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
/* a term inside a product: negatives in brackets */
const fxTH = (c, key) => c < 0 ? `(−${bodyH(c, key)})` : bodyH(c, key);
const tmP = (c, key) => ({ [key]:c });

/* =====================================================================
   EXPRESSIONS WITH THEIR STRUCTURE: 3(x − 4), (x + 3)(x − 2), 5 − 2(x + 1), (x − 4)²
   part = { s:±1, m:{c, k} (what is in front, c > 0), brs:[ [{c,k}, …], … ], sq }
   ===================================================================== */
function parseEx(src){
  let s = String(src == null ? "" : src).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "")
    .replace(/²/g, "^2").replace(/³/g, "^3");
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
      if(peek() === "^"){ i++; const e = num(); if(e !== 2) return { err:"pow" }; brs.push(b.F, b.F.map(x => ({ c:x.c, k:x.k }))); sq = true; }
      else brs.push(b.F);
      const t2 = term(); if(t2){ return { err:"order" }; }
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
const letters = ex => [...new Set(ex.parts.flatMap(pt => [pt.m.k].concat(pt.brs.flat().map(t => t.k))).join("").replace(/[^a-z]/g, "").split(""))].filter(Boolean).sort();
function bracketH(F, colour){ return "(" + F.map((t, j) => termH(t.c, t.k, j === 0)).join("") + ")"; }
function bracketS(F){ return "(" + F.map((t, j) => termS(t.c, t.k, j === 0)).join("") + ")"; }
function partH(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : `<span class="op">${pt.s < 0 ? "−" : "+"}</span>`;
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyH(pt.m.c, pt.m.k);
  const brs = pt.sq ? bracketH(pt.brs[0]) + "²" : pt.brs.map(F => bracketH(F)).join("");
  return `${lead}<span class="nw">${mul}${brs}</span>`;
}
function partS(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : (pt.s < 0 ? " − " : " + ");
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyS(pt.m.c, pt.m.k);
  const brs = pt.sq ? bracketS(pt.brs[0]) + "²" : pt.brs.map(bracketS).join("");
  return lead + mul + brs;
}
const exH = ex => ex.parts.map(partH).join("");
const exS = ex => ex.parts.map(partS).join("");
/* the tool's own question (for its area model), when it can draw it */
function toolQ(ex){
  if(letters(ex).length !== 1) return null;
  if(ex.parts.some(pt => pt.brs.some(F => F.length !== 2 || F.some(t => degOf(t.k) > 1)) || degOf(pt.m.k) > 1)) return null;
  const src = exS(ex).replace(/−/g, "-").replace(/²/g, "^2");
  const r = parseOwn(src);
  if(!r.q) return null;
  /* the tool's expansion must be ours */
  const P = polyOf(pieces(r.q)), l = r.q.l, mine = exPoly(ex);
  const back = {}; [0, 1, 2].forEach(p => { if(P[p]) back[p === 0 ? "" : p === 1 ? l : l + "^2"] = P[p]; });
  return pEq(back, mine) ? r.q : null;
}

/* =====================================================================
   THE WORKED SOLUTION, line by line, as tokens (a token can become a box)
   ===================================================================== */
/* every product of one part: [{ fs:[factors as {c,k}], c, k }] */
function partProducts(pt){
  const factors = [];
  if(!(pt.brs.length && pt.m.c === 1 && !pt.m.k && pt.s > 0)) factors.push([{ c:pt.s * pt.m.c, k:pt.m.k }]);
  else if(pt.s < 0) factors.push([{ c:-1, k:"" }]);
  pt.brs.forEach(F => factors.push(F));
  if(pt.s < 0 && factors.length === 1 && !pt.brs.length) return [{ fs:[], c:-pt.m.c, k:pt.m.k, lone:true }];
  if(!pt.brs.length) return [{ fs:[], c:pt.s * pt.m.c, k:pt.m.k, lone:true }];
  let out = [{ fs:[], c:1, k:"" }];
  factors.forEach(F => { const nx = []; out.forEach(o => F.forEach(t => nx.push({ fs:o.fs.concat([t]), c:o.c * t.c, k:keyMul(o.k, t.k) }))); out = nx; });
  return out;
}
const exProducts = ex => ex.parts.flatMap(partProducts);
/* the worked lines: [{ kind, toks:[{h} | {box:{c,k}, mag:bool, h}] }] */
function workLines(ex){
  const L = [], P = exPoly(ex), parts = ex.parts;
  const single2 = parts.length === 1 && parts[0].brs.length === 2 && parts[0].m.c === 1 && !parts[0].m.k && parts[0].s > 0;
  if(parts.length === 1 && parts[0].sq){
    const F = parts[0].brs[0];
    L.push({ kind:"sq", toks:[{ h:bracketH(F) + bracketH(F) }] });
  }
  if(single2){
    const [F, G2] = parts[0].brs, toks = [];
    F.forEach((t, j) => {
      if(j > 0) toks.push({ h:`<span class="op">${t.c < 0 ? "−" : "+"}</span>` });
      const mag = j > 0 || t.c > 0, val = { c:j > 0 ? Math.abs(t.c) : t.c, k:t.k };
      toks.push({ h:j === 0 ? (t.c < 0 ? "−" : "") + bodyH(t.c, t.k) : bodyH(t.c, t.k), box:val, mag:j > 0, cand:!!(j > 0 || !t.k) && Math.abs(t.c) > 1 || (j > 0 && !t.k) });
      toks.push({ h:bracketH(G2) });
    });
    L.push({ kind:"split", toks });
  }
  const prods = exProducts(ex);
  if(prods.some(p => !p.lone)){
    const toks = [];
    prods.forEach((p, j) => {
      if(j > 0) toks.push({ h:`<span class="op">+</span>` });
      if(p.lone){ toks.push({ h:j === 0 ? termH(p.c, p.k, true) : `(${termH(p.c, p.k, true)})` }); return; }
      p.fs.forEach((f, a) => {
        if(a > 0) toks.push({ h:`<span class="op tx">×</span>` });
        toks.push({ h:fxTH(f.c, f.k), box:{ c:f.c, k:f.k }, mag:false, cand:!f.k || degOf(f.k) === 0 || Math.abs(f.c) > 1 });
      });
    });
    L.push({ kind:"prod", toks });
  }
  /* the expanded line (before collecting): only when there is something to collect */
  const ks = pKeys(P), terms = prods.map(p => ({ c:p.c, k:p.k }));
  const collect = terms.length !== ks.length;
  if(collect){
    const toks = [];
    terms.forEach((t, j) => {
      if(j > 0) toks.push({ h:`<span class="op">${t.c < 0 ? "−" : "+"}</span>` });
      const val = { c:j > 0 ? Math.abs(t.c) : t.c, k:t.k };
      toks.push({ h:j === 0 ? termH(t.c, t.k, true, true) : `<span class="tm ${kCls(t.k)}">${bodyH(t.c, t.k)}</span>`, box:val, mag:j > 0, cand:true });
    });
    L.push({ kind:"exp", toks });
  }
  L.push({ kind:"ans", toks:[{ h:pH(P, true) }] });
  return L;
}
const lineH = ln => ln.toks.map(t => t.h).join("");
function solHTML(ex){ return `<span class="sol">${exH(ex)} = ${workLines(ex).map(lineH).join(" = ")}</span>`; }

/* =====================================================================
   THE USUAL MISTAKES — each a different expansion, with its own message
   ===================================================================== */
function slipsOf(ex){
  const out = [], P = exPoly(ex);
  const add = (Q, msg) => { if(Q && !pEq(Q, P) && !out.some(o => pEq(o.Q, Q))) out.push({ Q, msg }); };
  const with_ = (k, f) => ({ parts:ex.parts.map((pt, j) => j === k ? f(pt) : pt) });
  ex.parts.forEach((pt, k) => {
    if(pt.brs.length === 1 && pt.brs[0].length >= 2 && !(pt.m.c === 1 && !pt.m.k && pt.s > 0)){
      const F = pt.brs[0], M = pt.s * pt.m.c, mk = pt.m.k;
      /* only the first term multiplied */
      let Q = {}; ex.parts.forEach((p2, j) => { Q = pAdd(Q, j === k ? pAdd(tmP(M * F[0].c, keyMul(mk, F[0].k)), F.slice(1).reduce((A, t) => pAdd(A, tmP(pt.s * t.c, t.k)), {})) : partPoly(p2)); });
      add(Q, `Every term in the bracket is multiplied by ${bodyH(pt.m.c, mk) || (pt.s < 0 ? "−1" : "1")}${pt.s < 0 ? ", sign and all" : ""}, not just the first one: the area model has a piece for each term.`);
      /* a product's sign */
      if(F.slice(1).some(t => t.c < 0) || M < 0){
        Q = {}; ex.parts.forEach((p2, j) => { if(j !== k){ Q = pAdd(Q, partPoly(p2)); return; } F.forEach((t, a) => { const c = M * t.c; Q = pAdd(Q, tmP(a > 0 && (t.c < 0 || M < 0) ? -c : c, keyMul(mk, t.k))); }); });
        add(Q, M < 0 && F.some(t => t.c < 0) ? `A negative times a negative is positive: ${fxTH(M, mk)} × ${fxTH(F.find(t => t.c < 0).c, F.find(t => t.c < 0).k)} = ${termH(M * F.find(t => t.c < 0).c, keyMul(mk, F.find(t => t.c < 0).k), true)}.`
          : `Check the signs: the sign in front of a term goes with it into the product.`);
      }
      /* a subtracted bracket: only its first term taken away */
      if(k > 0 && pt.s < 0){
        Q = {}; ex.parts.forEach((p2, j) => { if(j !== k){ Q = pAdd(Q, partPoly(p2)); return; } F.forEach((t, a) => { Q = pAdd(Q, tmP((a === 0 ? -1 : 1) * pt.m.c * t.c, keyMul(mk, t.k))); }); });
        add(Q, `The − in front of ${bodyH(pt.m.c, mk) || ""}(…) multiplies every term in the bracket: it is ${fxTH(-pt.m.c, mk)} × each term.`);
      }
      /* order of operations: 5 − 2(x + 1) done as 3(x + 1) */
      if(k > 0 && !mk && ex.parts[k - 1].brs.length === 0 && ex.parts[k - 1].m.k === "" && k === 1){
        const a = ex.parts[0].s * ex.parts[0].m.c, b = pt.s * pt.m.c;
        Q = pMul(tmP(a + b, ""), bracketPoly(F)); ex.parts.slice(2).forEach(p2 => { Q = pAdd(Q, partPoly(p2)); });
        add(Q, `Multiply before you add or subtract: ${minus(a)} ${pt.s < 0 ? "−" : "+"} ${pt.m.c}(…) is not ${minus(a + b)}(…). Expand ${bodyH(pt.m.c, mk)}(…) first.`);
      }
    }
    if(pt.brs.length === 2){
      const [F, G2] = pt.brs;
      if(pt.sq){
        let Q = {}; F.forEach(t => { Q = pAdd(Q, tmP(t.c * t.c, keyMul(t.k, t.k))); });
        add(Q, `Squaring a bracket isn't squaring each term: ${bracketH(F)}² = ${bracketH(F)}${bracketH(F)}, four pieces, and the two middle ones are the same.`);
        if(F.length === 2) add(pAdd(tmP(F[0].c * F[0].c, keyMul(F[0].k, F[0].k)), tmP(-F[1].c * F[1].c, keyMul(F[1].k, F[1].k))),
          `That is ${bracketH(F)}${bracketH([F[0], { c:-F[1].c, k:F[1].k }])}. Squaring means the bracket times itself: ${bracketH(F)}${bracketH(F)}.`);
        if(F.length === 2) add(pAdd(P, tmP(-F[0].c * F[1].c, keyMul(F[0].k, F[1].k))), `The middle piece appears twice: ${bracketH(F)}${bracketH(F)} has two pieces of ${termH(F[0].c * F[1].c, keyMul(F[0].k, F[1].k), true)}.`);
      }
      if(F.length === 2 && G2.length === 2){
        const Q = pAdd(tmP(F[0].c * G2[0].c, keyMul(F[0].k, G2[0].k)), tmP(F[1].c * G2[1].c, keyMul(F[1].k, G2[1].k)));
        let QQ = Q; ex.parts.forEach((p2, j) => { if(j !== k) QQ = pAdd(QQ, partPoly(p2)); });
        add(QQ, `That's only the two corners (first × first and last × last). The area model has four pieces: every term in one bracket times every term in the other.`);
      }
      /* one product's sign flipped */
      const prods = partProducts(pt).filter(p => p.fs.some(f => f.c < 0));
      prods.forEach(p => { let Q = pAdd(P, tmP(-2 * p.c, p.k)); add(Q, `Check the sign of ${p.fs.map(f => fxTH(f.c, f.k)).join(" × ")}: ${p.fs.filter(f => f.c < 0).length === 2 ? "a negative times a negative is positive" : "a positive times a negative is negative"}.`); });
    }
  });
  /* x × x written as 2x */
  ex.parts.forEach(pt => partProducts(pt).forEach(p => {
    const m = monoOf(p.k), sq = Object.keys(m).find(l => m[l] === 2 && p.fs.filter(f => monoOf(f.k)[l] === 1).length === 2);
    if(sq){ const k2 = keyOf(Object.assign({}, m, { [sq]:1 })); add(pAdd(pAdd(P, tmP(-p.c, p.k)), tmP(2 * p.c, k2)), `${LV(sq)} × ${LV(sq)} is ${LV(sq)}², a square: not 2${LV(sq)}, which is ${LV(sq)} + ${LV(sq)}.`); }
  }));
  return out;
}

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const LETTERS = ["x", "x", "x", "a", "m", "n", "p", "t", "k", "y"];
let LET = "x";
const newLet = lv => { LET = lv === "sweet" ? "x" : pick(LETTERS); return LET; };
const sg = (n, first) => n < 0 ? (first ? "-" : " - ") + Math.abs(n) : (first ? "" : " + ") + n;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
/* an expression from a template: fresh numbers until it is new and fits */
function exFrom(gen, ok){
  for(let t = 0; t < 400; t++){
    const s = gen(); const ex = parseEx(s);
    if(ex.err) throw new Error("bad template " + s + " " + ex.err);
    const key = exS(ex);
    if(USED.has(key)) continue;
    if(ok && !ok(ex)) continue;
    if(Object.keys(exPoly(ex)).length === 0) continue;
    USED.add(key); return ex;
  }
  throw new Error("no question for " + gen);
}

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "terms" ? f.slots.length : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], sgn:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
/* the area model for an expression: the tool's question, the mask, how far it may go before checking */
function withModel(it, ex, o){
  o = o || {};
  const q = toolQ(ex);
  if(!q) return Object.assign(it, { mq:null });
  return Object.assign(it, { mq:q, mask:o.mask || null, stop:o.stop || "cut", probe:o.probe || null });
}
/* answer fields: the answer as term boxes (Sweet, Mild) or typed (Medium, Spicy) */
function ansField(ex, lv, o){
  o = o || {};
  const P = o.P || exPoly(ex), slips = o.slips || slipsOf(ex);
  if(lv === "sweet" || lv === "mild"){
    let keys = pKeys(P);
    /* one bracket keeps the bracket's order: 15 + 3x from 3(5 + x) */
    if(ex.parts.length === 1 && ex.parts[0].brs.length === 1){
      const pr = partProducts(ex.parts[0]); if(pr.length === keys.length && pr.every(p => P[p.k] != null)) keys = pr.map(p => p.k);
    }
    const signed = lv === "mild" || keys.some((k, i) => i > 0 && P[k] < 0);
    return { t:"terms", slots:keys.map((k, i) => ({ k, c:P[k], i })), P, signed, slips };
  }
  return { t:"expr", P, slips };
}
function qExpand(ex, lv, cat, o){
  o = o || {};
  const f = ansField(ex, lv);
  return withModel(item({ cat:cat || "eb-expand", ex, q:o.q || (ex.parts.length > 1 ? "Expand and simplify." : "Expand."),
    lines:[`<span class="qx">${exH(ex)}</span><span class="eqS">=</span>@F0@${o.unit ? `<span class="unitW">${o.unit}</span>` : ""}`],
    fields:[f], why:why(solHTML(ex)) }), ex, o);
}
/* typed only: the Spicy extras, whatever the level */
function qTyped(ex, cat){ return qExpand(ex, "spicy", cat); }

/* fill the area model: every cell a box, the sides printed */
function qGrid(ex){
  const pt = ex.parts[0], one = pt.brs.length === 1;
  const F = one ? [{ c:pt.s * pt.m.c, k:pt.m.k }] : pt.brs[0], G2 = one ? pt.brs[0] : pt.brs[1];
  const fields = [];
  F.forEach(r => G2.forEach(c => fields.push({ t:"term", ans:tmP(r.c * c.c, keyMul(r.k, c.k)), r, c })));
  const it = item({ cat:"eb-model", ex, grid:{ F, G:G2 }, q:`Fill in the area model for ${exH(ex)}: each piece is its height × its width.`,
    lines:[], fields, why:why(`Each piece is height × width, signs and all: ${fields.map(f => `${fxTH(f.r.c, f.r.k)} × ${fxTH(f.c.c, f.c.k)} = ${termH(f.r.c * f.c.c, keyMul(f.r.k, f.c.k), true)}`).join(", ")}. So <span class="sol">${exH(ex)} = ${pH(exPoly(ex), true)}</span>.`) });
  return withModel(it, ex);
}

/* fill the missing values in a worked solution: never in the answer line */
function qWorking(ex, nBlanks){
  const L = workLines(ex), body = L.filter(ln => ln.kind !== "ans" && ln.kind !== "sq");
  const cands = [];
  body.forEach((ln, a) => ln.toks.forEach((t, b) => { if(t.box && t.cand) cands.push({ a, b, ln }); }));
  /* spread the boxes over the lines, never two side by side */
  const chosen = [];
  /* never both factors of one product: then the product would have more than one answer */
  const seg = (ln, b) => ln.toks.slice(0, b).filter(t => /class="op"/.test(t.h)).length;
  shuffle(cands).forEach(c => { if(chosen.length >= nBlanks) return;
    if(chosen.some(d => d.ln === c.ln && (Math.abs(d.b - c.b) < 2 || (c.ln.kind === "prod" && seg(d.ln, d.b) === seg(c.ln, c.b))))) return; chosen.push(c); });
  chosen.sort((p, q) => body.indexOf(p.ln) - body.indexOf(q.ln) || p.b - q.b);
  const fields = [];
  const lines = L.map((ln, a) => {
    const lead = a === 0 ? `<span class="qx">${exH(ex)}</span><span class="brk"></span><span class="eqS">=</span>` : `<span class="eqS">=</span>`;
    return lead + ln.toks.map((t, b) => {
      const c = chosen.find(d => d.ln === ln && d.b === b);
      if(!c) return t.h;
      fields.push({ t:"term", ans:tmP(t.box.c, t.box.k), mag:t.mag, kind:ln.kind });
      return `@F${fields.length - 1}@`;
    }).join("");
  });
  return withModel(item({ cat:"eb-working", ex, q:`Fill in the missing values in this worked solution.`, workLines:lines, lines:[], fields,
    why:why(`The full working: ${solHTML(ex)}.`) }), ex);
}

/* true for every value: put a number into the question and into the expansion */
function substH(ex, v){
  const l = letters(ex)[0];
  const tv = (c, k) => { const m = monoOf(k); let s2 = Math.abs(c) === 1 && k ? "" : String(Math.abs(c)); for(const L0 in m) s2 += (s2 ? " × " : "") + (v < 0 ? `(${minus(v)})` : v) + (m[L0] > 1 ? SUP[m[L0]] : ""); return s2 || "1"; };
  const brV = F => F.reduce((s2, t) => s2 + t.c * Math.pow(v, degOf(t.k)), 0);
  const qv = ex.parts.map((pt, k) => {
    const lead = k === 0 ? (pt.s < 0 ? "−" : "") : ` ${pt.s < 0 ? "−" : "+"} `;
    const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : tv(pt.m.c, pt.m.k) + (pt.brs.length ? " × " : "");
    return lead + mul + pt.brs.map(F => minus(brV(F)).replace(/^−(.*)/, "(−$1)")).join(" × ");
  }).join("");
  void l; return qv;
}
function qValue(ex, v){
  const P = exPoly(ex), l = letters(ex)[0], val = pAt(P, { [l]:v });
  const ks = pKeys(P);
  const av = ks.map((k, i) => { const t = P[k] * Math.pow(v, degOf(k)); return i === 0 ? minus(t) : (t < 0 ? ` − ${-t}` : ` + ${t}`); }).join("");
  const it = item({ cat:"eb-value", ex, q:`Show that ${exH(ex)} and ${pH(P)} are equal when ${LV(l)} = ${minus(v)}.`,
    lines:[`<span class="qx">${exH(ex)}</span><span class="eqS">=</span><span class="mxs">${substH(ex, v)}</span><span class="eqS">=</span>@F0@`,
      `<span class="qx">${pH(P, true)}</span><span class="eqS">=</span><span class="mxs">${av}</span><span class="eqS">=</span>@F1@`],
    fields:[{ t:"num", ans:val }, { t:"num", ans:val }],
    why:why(`Both come to ${minus(val)}. That isn't luck: ${exH(ex)} and ${pH(P)} are the same area, so they are equal for every value of ${LV(l)}.`) });
  const q = toolQ(ex), probe = q && v > 0 && v <= derive(q).xhi + 1e-9 && Number.isInteger(v) ? { val:v } : null;
  return withModel(it, ex, { probe });
}

/* multiple choice: which is the expansion? */
function qWhich(ex){
  const P = exPoly(ex), sl = slipsOf(ex).map(o => o.Q);
  const pool = sl.slice();
  /* if the slips run out: a sign changed, or a coefficient off by one */
  pKeys(P).forEach(k => { pool.push(pAdd(P, tmP(-2 * P[k], k))); pool.push(pAdd(P, tmP(1, k))); });
  const opts = [P];
  pool.forEach(Q => { if(opts.length < 4 && !opts.some(o => pEq(o, Q)) && Object.keys(Q).length) opts.push(Q); });
  return withModel(item({ cat:"eb-mistake", ex, q:`Which is the expansion of ${exH(ex)}?`,
    mc:shuffle(opts.map((Q, i) => ({ h:pH(Q), ok:i === 0 }))), why:why(solHTML(ex)) }), ex);
}
/* what went wrong? A worked answer with one classic slip */
const MIS_WRONG = [
  `Nothing is wrong: this is the right expansion.`,
  `The brackets should have been added, not multiplied.`,
  `Like terms can't be collected after expanding brackets.`,
  `The numbers should be multiplied first, then the pronumerals.`
];
function qWhatSlip(ex, slip){
  const n = who(), P = exPoly(ex);
  const opts = [slip.msg, MIS_WRONG[0]].concat(shuffle(MIS_WRONG.slice(1)).slice(0, 2));
  return withModel(item({ cat:"eb-mistake", ex, ask:`What went wrong?`,
    working:`<span class="who">${n}'s answer</span>${exH(ex)} = ${pH(slip.Q)}`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))),
    why:why(`${slip.msg} <span class="sol">${exH(ex)} = ${pH(P, true)}</span>.`) }), ex, { stop:"last" });
}

/* work backwards: the missing number in a bracket */
function qBack(gen, find){
  for(let t = 0; t < 300; t++){
    const o = gen(), ex = parseEx(o.s);
    if(ex.err) throw new Error("bad back " + o.s);
    const key = exS(ex); if(USED.has(key)) continue; USED.add(key);
    const P = exPoly(ex);
    /* the box: part k, bracket b (or the multiplier, b = -1), term j; printed sign kept, the box holds the size */
    const pt = ex.parts[o.k], tm = o.b < 0 ? { c:pt.s * pt.m.c, k:pt.m.k } : pt.brs[o.b][o.j];
    const mag = o.b >= 0 && o.j > 0, ans = mag ? Math.abs(tm.c) : tm.c;
    /* the question with a box in place of the number */
    const BOX = "@F0@";
    const ph = ex.parts.map((p2, k) => {
      const lead = k === 0 ? (p2.s < 0 && !(o.k === k && o.b < 0) ? "−" : "") : `<span class="op">${p2.s < 0 && !(o.k === k && o.b < 0 && k === 0) ? "−" : "+"}</span>`;
      const mul = o.k === k && o.b < 0 ? BOX : (p2.brs.length && p2.m.c === 1 && !p2.m.k ? "" : bodyH(p2.m.c, p2.m.k));
      const brs = p2.brs.map((F, b) => "(" + F.map((t2, j) => {
        if(o.k === k && o.b === b && o.j === j) return (j > 0 ? `<span class="op">${t2.c < 0 ? "−" : "+"}</span>` : (t2.c < 0 ? "−" : "")) + BOX + monoH(t2.k);
        return termH(t2.c, t2.k, j === 0);
      }).join("") + ")").join("");
      return `${lead}<span class="nw">${mul}${brs}</span>`;
    }).join("");
    /* in front of a later bracket, the box holds the number and its sign is printed */
    const fAns = o.b < 0 && o.k > 0 ? pt.m.c : ans;
    const it = item({ cat:"eb-back", ex, q:`What number goes in the box?`, lines:[`${ph}<span class="eqS">=</span><span class="qx">${pH(P, true)}</span>`],
      fields:[{ t:"num", ans:fAns, wrongs:o.wrongs ? o.wrongs(fAns) : [] }],
      why:why(`${o.why(fAns)} Check: ${solHTML(ex)}.`) });
    /* the model: the missing number reads "?" on the side, in the area and in the words */
    const q = toolQ(ex);
    if(!q) return Object.assign(it, { mq:null });
    const mi = o.b < 0 ? { side:"F", idx:0, k:o.k } : q.tab === 3 ? { side:o.b === 0 ? "F" : "G", idx:o.j, k:0 } : { side:"G", idx:o.j, k:o.k };
    const SENT = 987654, q2 = JSON.parse(JSON.stringify(q)), md2 = q2.models[mi.k];
    const arr = mi.side === "F" ? md2.F : md2.G; arr[mi.idx].c = Math.sign(arr[mi.idx].c) * SENT * (arr[mi.idx].p ? 1 : 1);
    if(mi.side === "F" && q.tab !== 3 && md2.wm){ md2.wm.c = Math.sign(md2.wm.c || 1) * SENT; }
    const msk = str => String(str).replace(new RegExp(SENT, "g"), "?");
    const tips = { sides:`One side has a number you don't know yet. The pieces are the expansion: use them to work out the missing side.`,
      area:`The area is the expansion. Which piece is made with the missing number?`,
      rows:`Each row is a one-bracket question. Look at the piece made with the missing number.`,
      cut:`Every term on one side times every term on the other. Which piece tells you the missing number? Check your answer to see the rest.` };
    return Object.assign(it, { mq:q, stop:"cut", mask:{ ax:[`${mi.k}:${mi.side}${mi.idx}`], tip:tips,
      text:(kind, id, s0) => {
        if(kind === "area") return msk(q2.tab === 2 ? modelText(q2, q2.models[+id], 0).trim() : qText(q2).trim());
        if(kind === "row"){ const t2 = q2.models[0].F[+id]; return msk(`${mulStr(t2, q2.l) || (t2.c < 0 ? "−1" : "1")}(${facStr(q2.models[0].G, q2.l)})`); }
        if(kind === "brace") return "?";
        return s0;
      } } });
  }
  throw new Error("no back question");
}

/* worded questions: the student writes the brackets */
function qContext(kind, lv){
  const n = who(), L0 = "x";
  if(kind === "tickets"){
    const k = rnd(3, 6), b = rnd(2, 9);
    const ex = parseEx(`${k}(x + ${b})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`${n} buys ${word(k)} tickets to a show. Each ticket costs $${LV(L0)} plus a $${b} booking fee. Write the total cost as an expanded expression.`, unit:"dollars" });
  }
  if(kind === "change"){
    const k = rnd(3, 6), b = rnd(2, 6);
    const ex = parseEx(`${k}(x - ${b})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`A shop takes $${b} off the price of every T-shirt in a sale. ${n} buys ${word(k)} T-shirts that normally cost $${LV(L0)} each. Write what ${n} pays as an expanded expression.`, unit:"dollars" });
  }
  if(kind === "family"){
    const a = rnd(2, 3), b = rnd(4, 9), c = rnd(2, 4), d = rnd(1, 5);
    const ex = parseEx(`${a}(x + ${b}) + ${c}(x + ${d})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`At the pool, ${word(a)} adults pay $${LV(L0)} + $${b} each and ${word(c)} children pay $${LV(L0)} + $${d} each. Write the total cost, expanded and simplified.`, unit:"dollars" });
  }
  if(kind === "cutout"){
    const a = rnd(4, 6), b = rnd(3, 8), c = rnd(2, a - 1), d = rnd(1, 4);
    const ex = parseEx(`${a}(x + ${b}) - ${c}(x - ${d})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`A rectangle ${a} m by (${LV(L0)} + ${b}) m has a rectangle ${c} m by (${LV(L0)} − ${d}) m cut out of it. Write the area that is left, expanded and simplified.`, unit:"m²" });
  }
  if(kind === "garden"){
    const a = rnd(2, 8), b = rnd(1, 7);
    const ex = parseEx(`(x + ${a})(x + ${b})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`A rectangular garden is (${LV(L0)} + ${a}) m long and (${LV(L0)} + ${b}) m wide. Write its area as an expanded expression.`, unit:"m²" });
  }
  if(kind === "square"){
    const a = rnd(2, 6), b = rnd(1, 4);
    const ex = parseEx(`(x + ${a})(x - ${b})`); USED.add(exS(ex));
    return qExpand(ex, lv, "eb-context", { q:`A square lawn is ${LV(L0)} m on each side. It is made ${a} m longer and ${b} m narrower. Write the new area as an expanded expression.`, unit:"m²" });
  }
  /* "rect2": coefficients */
  const a = rnd(2, 3), b = rnd(1, 5), c = rnd(1, 6);
  const ex = parseEx(`(${a}x + ${b})(x + ${c})`); USED.add(exS(ex));
  return qExpand(ex, lv, "eb-context", { q:`A rectangular deck is (${a}${LV(L0)} + ${b}) m long and (${LV(L0)} + ${c}) m wide. Write its area as an expanded expression.`, unit:"m²" });
}

/* ---- the templates ---- */
const X = () => LET;
const T1 = {
  ax_b:   () => `${rnd(2, 9)}(${X()} + ${rnd(1, 9)})`,
  ab_x:   () => `${rnd(2, 6)}(${rnd(2, 9)} + ${X()})`,
  x_xb:   () => `${X()}(${X()} + ${rnd(1, 9)})`,
  a_bxc:  () => `${rnd(2, 5)}(${rnd(2, 4)}${X()} + ${rnd(1, 7)})`,
  ax_mb:  () => `${rnd(2, 9)}(${X()} - ${rnd(1, 9)})`,
  a_bmx:  () => `${rnd(2, 6)}(${rnd(2, 9)} - ${X()})`,
  x_xmb:  () => `${X()}(${X()} - ${rnd(1, 9)})`,
  ax_bxc: () => `${rnd(2, 4)}${X()}(${rnd(2, 4)}${X()} ${pick(["+", "-"])} ${rnd(1, 7)})`,
  nax_b:  () => `-${rnd(2, 9)}(${X()} + ${rnd(1, 9)})`,
  nax_mb: () => `-${rnd(2, 9)}(${X()} - ${rnd(1, 9)})`,
  nx_xmb: () => `-${X()}(${X()} - ${rnd(1, 9)})`,
  n_xmb:  () => `-(${X()} - ${rnd(2, 9)})`,
  n_bmx:  () => `-${rnd(2, 6)}(${rnd(2, 9)} - ${rnd(2, 3)}${X()})`,
  nax_bxc:() => `-${rnd(2, 4)}${X()}(${rnd(2, 3)}${X()} - ${rnd(2, 7)})`
};
const T2 = {
  p_c:    () => `${rnd(2, 6)}(${X()} + ${rnd(1, 6)}) + ${rnd(2, 9)}`,
  c_p:    () => `${rnd(3, 9)} + ${rnd(2, 5)}(${X()} + ${rnd(1, 6)})`,
  x_p:    () => `${X()} + ${rnd(2, 5)}(${X()} + ${rnd(1, 6)})`,
  p_p:    () => `${rnd(2, 5)}(${X()} + ${rnd(1, 6)}) + ${rnd(2, 5)}(${X()} + ${rnd(1, 6)})`,
  p_cx:   () => `${rnd(2, 5)}(${X()} + ${rnd(1, 6)}) + ${rnd(2, 4)}${X()}`,
  pc_p:   () => `${rnd(2, 3)}(${rnd(2, 3)}${X()} + ${rnd(1, 5)}) + ${rnd(2, 4)}(${X()} + ${rnd(1, 5)})`,
  xx_bx:  () => `${X()}(${X()} + ${rnd(1, 6)}) + ${rnd(2, 5)}${X()}`,
  pm_c:   () => `${rnd(2, 6)}(${X()} - ${rnd(1, 6)}) + ${rnd(2, 9)}`,
  p_pm:   () => `${rnd(2, 5)}(${X()} + ${rnd(1, 6)}) + ${rnd(2, 5)}(${X()} - ${rnd(1, 6)})`,
  pm_pm:  () => `${rnd(2, 5)}(${X()} - ${rnd(1, 6)}) + ${rnd(2, 5)}(${X()} - ${rnd(1, 6)})`,
  xxm_bx: () => `${X()}(${X()} - ${rnd(1, 6)}) + ${rnd(2, 5)}${X()}`,
  p_mc:   () => `${rnd(2, 6)}(${X()} + ${rnd(3, 8)}) - ${rnd(1, 9)}`,
  xx_p:   () => `${X()}(${X()} + ${rnd(1, 5)}) + ${rnd(2, 4)}(${X()} + ${rnd(1, 5)})`,
  p_sp:   () => `${rnd(3, 6)}(${X()} + ${rnd(1, 6)}) - ${rnd(2, 5)}(${X()} - ${rnd(1, 6)})`,
  c_sp:   () => `${rnd(5, 12)} - ${rnd(2, 4)}(${X()} + ${rnd(1, 4)})`,
  xx_sp:  () => `${X()}(${X()} + ${rnd(1, 5)}) - ${rnd(2, 5)}(${X()} - ${rnd(1, 5)})`,
  p_s1:   () => `${rnd(2, 5)}(${X()} - ${rnd(1, 5)}) - (${X()} + ${rnd(1, 6)})`,
  pc_sp:  () => `${rnd(2, 3)}(${rnd(2, 3)}${X()} - ${rnd(1, 5)}) - ${rnd(2, 4)}(${X()} - ${rnd(1, 5)})`,
  xx_sxx: () => `${X()}(${X()} - ${rnd(1, 5)}) - ${X()}(${X()} + ${rnd(1, 5)})`,
  pm_sbx: () => `${rnd(2, 4)}(${X()} - ${rnd(1, 5)}) - ${rnd(2, 3)}(${rnd(2, 6)} - ${X()})`,
  cx_sx:  () => `${X()}(${rnd(2, 3)}${X()} - ${rnd(1, 5)}) - ${rnd(2, 3)}${X()}(${X()} - ${rnd(1, 4)})`
};
const T3 = {
  pp:   () => `(${X()} + ${rnd(1, 8)})(${X()} + ${rnd(1, 8)})`,
  pp2:  () => `(${rnd(1, 7)} + ${X()})(${X()} + ${rnd(1, 7)})`,
  pm:   () => `(${X()} + ${rnd(1, 8)})(${X()} - ${rnd(1, 8)})`,
  mp:   () => `(${X()} - ${rnd(1, 8)})(${X()} + ${rnd(1, 8)})`,
  mm:   () => `(${X()} - ${rnd(1, 8)})(${X()} - ${rnd(1, 8)})`,
  cpm:  () => `(${rnd(2, 3)}${X()} + ${rnd(1, 5)})(${X()} - ${rnd(1, 6)})`,
  cmp:  () => `(${rnd(2, 4)}${X()} - ${rnd(1, 5)})(${X()} + ${rnd(1, 6)})`,
  dos:  () => { const a = rnd(2, 9); return `(${X()} + ${a})(${X()} - ${a})`; },
  cc:   () => `(${rnd(2, 3)}${X()} + ${rnd(1, 4)})(${rnd(2, 3)}${X()} - ${rnd(1, 4)})`,
  rev:  () => `(${rnd(3, 8)} - ${X()})(${X()} + ${rnd(1, 6)})`,
  cmm:  () => `(${rnd(2, 3)}${X()} - ${rnd(1, 5)})(${rnd(2, 3)}${X()} - ${rnd(1, 5)})`
};
const okDistinct = ex => { const pt = ex.parts[0]; return !pt.brs[1] || pt.brs[0].map(t => t.c).join() !== pt.brs[1].map(t => t.c).join(); };
const okNoZero = ex => Object.keys(exPoly(ex)).length === pKeys(exPoly(ex)).length && Object.keys(exPoly(ex)).length > 0;
const okFull = ex => pKeys(exPoly(ex)).length >= (ex.parts[0].brs.length === 2 ? 3 : 2);
/* Expand and simplify needs something to collect, and a real answer */
const okColl = ex => { const pr = exProducts(ex), P = exPoly(ex); return pr.length > pKeys(P).length && pKeys(P).length >= 1 && pKeys(P).every(k => Math.abs(P[k]) <= 60); };
const E1 = (k, ok) => exFrom(T1[k], ok);
const E2 = (k, ok) => exFrom(T2[k], ex => okColl(ex) && (!ok || ok(ex)));
const E3 = (k, ok) => exFrom(T3[k], ex => okDistinct(ex) && (!ok || ok(ex)));

/* ---- the extras (Spicy) ---- */
function exTwoLetters(kind){
  const L2 = pick([["a", "b"], ["x", "y"], ["p", "q"], ["m", "n"]]), [u, w] = L2;
  const gens = {
    one:   () => `${rnd(2, 5)}${u}(${rnd(2, 4)}${w} - ${rnd(2, 7)})`,
    oneN:  () => `-${rnd(2, 5)}${u}(${w} + ${rnd(2, 3)}${u})`,
    simp:  () => `${u}(${u} + ${rnd(2, 3)}${w}) - ${rnd(2, 3)}${w}(${u} - ${w})`,
    simp2: () => `${rnd(2, 4)}${u}(${u} - ${w}) + ${rnd(2, 3)}${w}(${u} + ${w})`,
    two:   () => `(${u} + ${w})(${u} + ${rnd(2, 6)})`,
    two2:  () => `(${rnd(2, 3)}${u} + ${w})(${u} - ${rnd(2, 3)}${w})`
  };
  return exFrom(gens[kind]);
}
function exThree(kind){
  const gens = {
    one:  () => `${rnd(2, 5)}(${X()}^2 - ${rnd(2, 6)}${X()} + ${rnd(1, 9)})`,
    oneN: () => `-${X()}(${X()}^2 - ${rnd(2, 6)}${X()} + ${rnd(2, 9)})`,
    simp: () => `${rnd(2, 3)}(${X()}^2 - ${rnd(2, 5)}${X()} + ${rnd(1, 4)}) - ${rnd(2, 5)}(${X()} - ${rnd(2, 6)})`,
    two:  () => `(${X()} + ${rnd(2, 4)})(${X()}^2 + ${X()} - ${rnd(1, 5)})`
  };
  return exFrom(gens[kind]);
}
function exSquare(kind){
  const gens = { m:() => `(${X()} - ${rnd(2, 9)})^2`, p:() => `(${X()} + ${rnd(2, 9)})^2`, c:() => `(${rnd(2, 3)}${X()} + ${rnd(1, 5)})^2`, cm:() => `(${rnd(2, 3)}${X()} - ${rnd(1, 5)})^2` };
  return exFrom(gens[kind]);
}
const qSquare = kind => qTyped(exSquare(kind), "eb-extra");
const qTwoL = kind => qTyped(exTwoLetters(kind), "eb-extra");
const qThree = kind => qTyped(exThree(kind), "eb-extra");

/* ---- work backwards ---- */
const BK = {
  /* 3(x + □) = 3x + 21 */
  one:  () => { const a = rnd(2, 9), b = rnd(2, 9); return { s:`${a}(${X()} + ${b})`, k:0, b:0, j:1,
    wrongs:v => [{ v:a * b, msg:`${a * b} is the whole piece ${a} × □. The box is what ${a} multiplies to make it: ${a * b} ÷ ${a}.` }],
    why:v => `The number piece is ${a} × □ = ${a * b}, so □ = ${a * b} ÷ ${a} = ${v}.` }; },
  /* □(x − 5) = 4x − 20, or −3x + 15 */
  mul:  () => { const a = pick([2, 3, 4, 5, 6, -2, -3, -4]), b = rnd(2, 8); return { s:`${a}(${X()} - ${b})`, k:0, b:-1, j:0,
    wrongs:v => [{ v:-v, msg:`Check the sign: □ × ${LV(LET)} must give ${termH(a, LET, true)}.` }],
    why:v => `□ × ${LV(LET)} = ${termH(a, LET, true)}, so □ = ${minus(v)}.` }; },
  /* −2(x − □) = −2x + 14 */
  negIn:() => { const a = rnd(2, 6), b = rnd(2, 8); return { s:`-${a}(${X()} - ${b})`, k:0, b:0, j:1,
    wrongs:v => [{ v:a * b, msg:`${a * b} is the whole piece. The box is what −${a} multiplies to make it.` }],
    why:v => `The number piece is (−${a}) × (−□) = ${a * b}, so □ = ${a * b} ÷ ${a} = ${v}.` }; },
  /* 3(x + □) − 2(x − 1) = x + 17 */
  simp: () => { const a = rnd(3, 6), b = rnd(2, 6), c = rnd(2, a - 1), d = rnd(1, 5); return { s:`${a}(${X()} + ${b}) - ${c}(${X()} - ${d})`, k:0, b:0, j:1,
    wrongs:v => [],
    why:v => `The numbers: ${a} × □ + (−${c}) × (−${d}) = ${a * b + c * d}, so ${a} × □ = ${a * b}, and □ = ${v}.` }; },
  /* □(x + 3) + 2(x − 1) = 7x + 13 */
  simpM:() => { const a = rnd(3, 6), b = rnd(2, 6), c = rnd(2, 4), d = rnd(1, 5); return { s:`${a}(${X()} + ${b}) + ${c}(${X()} - ${d})`, k:0, b:-1, j:0,
    wrongs:v => [{ v:a + c, msg:`${a + c}${LV(LET)} is both x-pieces together: take away the ${c}${LV(LET)} from the second bracket.` }],
    why:v => `The ${LV(LET)}-pieces: □${LV(LET)} + ${c}${LV(LET)} = ${a + c}${LV(LET)}, so □ = ${v}. Check the numbers: ${v} × ${b} − ${c * d} = ${a * b - c * d}.` }; },
  /* (x + □)(x + 2) = x² + 7x + 10 */
  two:  () => { const a = rnd(2, 8), b = rnd(1, 7); return { s:`(${X()} + ${a})(${X()} + ${b})`, k:0, b:0, j:1,
    wrongs:v => [{ v:a + b, msg:`${a + b} is the whole middle term. It is made from two strips: □${LV(LET)} and ${b}${LV(LET)}.` }, { v:a * b, msg:`${a * b} is the corner, □ × ${b}.` }],
    why:v => `The corner is □ × ${b} = ${a * b}, so □ = ${v}. Check the middle: ${v}${LV(LET)} + ${b}${LV(LET)} = ${a + b}${LV(LET)}.` }; },
  /* (x − □)(x + 4) = x² + x − 12 */
  twoM: () => { let a, b; do { a = rnd(2, 8); b = rnd(2, 8); } while(a === b); return { s:`(${X()} - ${a})(${X()} + ${b})`, k:0, b:0, j:1,
    wrongs:v => [{ v:a * b, msg:`${a * b} is the corner, (−□) × ${b}.` }],
    why:v => `The corner is (−□) × ${b} = −${a * b}, so □ = ${v}. Check the middle: −${v}${LV(LET)} + ${b}${LV(LET)} = ${termH(b - a, LET, true)}.` }; }
};

/* ---- the levels ---- */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}" },
  mild:   { name:"Mild",   ico:"\u{1F343}" },
  medium: { name:"Medium", ico:"\u{1F336}️" },
  spicy:  { name:"Spicy",  ico:"\u{1F525}" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  one:{ sweet:"A number or the pronumeral in front of a bracket, everything positive: 4(x + 3), x(x + 5), 3(2x + 1). Term boxes to fill, the area model beside you.",
        mild:"A negative inside the bracket: 3(x − 4), 5(2 − x), 2x(3x − 4). Choose + or − between the terms.",
        medium:"A negative in front: −2(x + 5), −3(x − 4), −x(x − 6), −(x − 7). Type the whole answer; the area model if you ask for it.",
        spicy:"−3x(2x − 5), missing numbers in a bracket, two pronumerals and three-term brackets." },
  simplify:{ sweet:"Expand, then collect like terms, everything positive: 3(x + 2) + 4, x + 2(x + 5), 2(x + 3) + 4(x + 1).",
        mild:"A negative inside a bracket: 3(x − 2) + 4, 2(x + 3) + 3(x − 1), x(x − 4) + 3x, and an order-of-operations trap.",
        medium:"Taking a bracket away: 3(x + 2) − 2(x − 5), 5 − 2(x + 1), x(x + 4) − 3(x − 2). Type the whole answer.",
        spicy:"Two pronumerals, three-term brackets, missing numbers, and x² terms that cancel." },
  two:{ sweet:"Binomial products, everything positive: (x + 3)(x + 2). Fill the area model, and term boxes for the answer.",
        mild:"One or two negatives: (x + 4)(x − 3), (x − 5)(x − 2). Choose + or − between the terms.",
        medium:"Coefficients and the difference of two squares: (2x + 1)(x − 3), (x + 5)(x − 5). Type the whole answer.",
        spicy:"Squares of binomials, missing numbers, two pronumerals, a three-term bracket, and two products subtracted." },
  mix:{ sweet:"All three, everything positive: one bracket, expand and simplify, and binomial products.",
        mild:"All three with negatives inside the brackets. Choose + or − between the terms.",
        medium:"All three with negatives in front, subtracted brackets and coefficients. Type the whole answer.",
        spicy:"All three at their hardest: squares, missing numbers, two pronumerals and three-term brackets." }
};

function paperOne(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qExpand(E1("ax_b"), lv), qGrid(E1("ax_b")), qExpand(E1("x_xb"), lv), qWhich(E1("ax_b")),
    qWorking(E1("a_bxc"), 1), qExpand(E1("a_bxc"), lv), qContext("tickets", lv), qExpand(E1("ab_x"), lv),
    qGrid(E1("x_xb")), qValue(E1("ax_b"), 10)
  ];
  if(lv === "mild") return [
    qExpand(E1("ax_mb"), lv), qGrid(E1("ax_mb")), qExpand(E1("x_xmb"), lv), qExpand(E1("a_bmx"), lv),
    qWorking(E1("ax_mb"), 2), qWhat(E1("ax_mb"), null) , qExpand(E1("ax_bxc"), lv), qValue(E1("ax_mb", ex => true), 10),
    qContext("change", lv), qWhich(E1("x_xmb"))
  ];
  if(lv === "medium") return [
    qExpand(E1("nax_b"), lv), qExpand(E1("nax_mb"), lv), qGrid(E1("nax_mb")), qExpand(E1("nx_xmb"), lv),
    qWorking(E1("nax_mb"), 2), qExpand(E1("n_xmb"), lv), qWhat(E1("nax_mb"), "sign"), qExpand(E1("n_bmx"), lv),
    qValue(E1("nax_b"), pick([-2, -3, 3])), qExpand(E1("ax_bxc"), lv)
  ];
  return [
    qExpand(E1("nax_bxc"), lv), qBack(BK.one), qBack(BK.mul), qTwoL("one"), qWorking(E1("nax_bxc"), 3),
    qTwoL("oneN"), qThree("one"), qWhat(E1("nx_xmb"), "sign"), qThree("oneN"), qBack(BK.negIn)
  ];
}
function paperSimplify(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qExpand(E2("p_c"), lv), qExpand(E2("x_p"), lv), qExpand(E2("p_p"), lv), qWorking(E2("p_p"), 2),
    qWhich(E2("p_p")), qExpand(E2("p_cx"), lv), qContext("family", lv), qExpand(E2("pc_p"), lv),
    qExpand(E2("xx_bx"), lv), qWorking(E2("pc_p"), 2)
  ];
  if(lv === "mild") return [
    qExpand(E2("pm_c"), lv), qExpand(E2("p_pm"), lv), qExpand(E2("xxm_bx"), lv), qExpand(E2("pm_pm"), lv),
    qWorking(E2("p_pm"), 2), qValue(E2("p_pm"), 10), qWhat(E2("c_p"), "order"), qExpand(E2("p_mc"), lv),
    qExpand(E2("xx_p"), lv), qWhich(E2("pm_pm"))
  ];
  if(lv === "medium") return [
    qExpand(E2("p_sp"), lv), qExpand(E2("c_sp"), lv), qExpand(E2("xx_sp"), lv), qExpand(E2("p_s1"), lv),
    qWorking(E2("p_sp"), 3), qWhat(E2("p_sp"), "minus"), qWhat(E2("c_sp"), "order"), qContext("cutout", lv),
    qExpand(E2("pc_sp"), lv), qExpand(E2("xx_sxx"), lv)
  ];
  return [
    qTwoL("simp"), qThree("simp"), qBack(BK.simp), qBack(BK.simpM), qExpand(E2("cx_sx"), lv),
    qWorking(E2("pm_sbx"), 3), qWhat(E2("xx_sp"), "minus"), qTwoL("simp2"), qExpand(E2("pm_sbx"), lv), qExpand(E2("xx_sxx"), lv)
  ];
}
function paperTwo(lv){
  newLet(lv);
  if(lv === "sweet") return [
    qExpand(E3("pp"), lv), qGrid(E3("pp")), qExpand(E3("pp"), lv), qWhich(E3("pp")),
    qWorking(E3("pp"), 2), qContext("garden", lv), qExpand(E3("pp2"), lv), qGrid(E3("pp")),
    qExpand(E3("pp"), lv), qValue(E3("pp"), 10)
  ];
  if(lv === "mild") return [
    qExpand(E3("pm", okFull), lv), qExpand(E3("mm"), lv), qGrid(E3("pm")), qExpand(E3("mp", okFull), lv),
    qWorking(E3("pm", okFull), 2), qWhat(E3("pm", okFull), "corners"), qValue(E3("mp", okFull), 10), qGrid(E3("mm")),
    qContext("square", lv), qWhich(E3("mm"))
  ];
  if(lv === "medium") return [
    qExpand(E3("cpm", okFull), lv), qExpand(E3("cmp", okFull), lv), qExpand(E3("dos"), lv), qExpand(E3("cc", okFull), lv),
    qWorking(E3("cpm", okFull), 3), qWhat(E3("mm"), "sign"), qExpand(E3("mp", okFull), lv), qContext("rect2", lv),
    qExpand(E3("rev", okFull), lv), qGrid(E3("cmp", okFull))
  ];
  return [
    qSquare("m"), qSquare("c"), qBack(BK.two), qBack(BK.twoM), qTwoL("two"),
    qTwoL("two2"), qThree("two"), qWhat(exSquare("p"), "square"), qWorking(E3("cmm", okFull), 3), qDiff()
  ];
}
/* two binomial products subtracted (Spicy): no area model */
function qDiff(){
  const ex = exFrom(() => `(${X()} + ${rnd(2, 6)})(${X()} - ${rnd(1, 5)}) - (${X()} - ${rnd(1, 5)})(${X()} + ${rnd(1, 5)})`, ex => pKeys(exPoly(ex)).length >= 1);
  return qTyped(ex, "eb-extra");
}
/* what went wrong, with the slip that fits the kind */
const WHAT_RE = { sign:/negative|sign/i, order:/before you add/i, minus:/The − in front/i, corners:/corners/i, square:/each term/i, forgot:/not just the first/i };
function qWhat(ex, kind){ return qWhatSlip(ex, slipsOf(ex).find(o => WHAT_RE[kind || "forgot"].test(o.msg)) || slipsOf(ex)[0]); }
function buildPaper(lv, scope){
  USED = new Set(); lastNames = [];
  scope = scope || CFG.scope;
  if(scope === "one") return paperOne(lv);
  if(scope === "simplify") return paperSimplify(lv);
  if(scope === "two") return paperTwo(lv);
  const a = paperOne(lv), b = paperSimplify(lv), c = paperTwo(lv);
  const take = (arr, idx) => idx.map(i => arr[i]);
  const pickIdx = { sweet:[[0, 1, 4], [0, 3, 6], [0, 1, 4, 5]], mild:[[0, 3, 4], [1, 4, 6], [0, 2, 5, 6]], medium:[[0, 3, 4], [0, 1, 5], [0, 2, 4, 5]], spicy:[[0, 1, 3], [0, 2, 6], [0, 2, 4, 8]] }[lv];
  return take(a, pickIdx[0]).concat(take(b, pickIdx[1]), take(c, pickIdx[2]));
}

/* =====================================================================
   THE AREA MODEL ON THE BOARD: load, step, stretch
   ===================================================================== */
let qKey = 0;
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  const i = IDX[MQ.stop || "cut"];
  return i == null ? lastStep() : i;
}
function freshV(){ const lo = S.R.xlo, hi = S.R.xhi, w = hi - lo; return clamp(lo + w * (.32 + Math.random() * .4), lo, hi); }
function loadModel(it, force){
  if(MQ === it && !force) return;
  if(MQ && MQ !== it && MQ.mq && !MQ.probe) MQ.v = S.v;
  MQ = it; S.tw = null; S.vary = null; S.drag = null; S.named = new Set(); S.hl = null;
  if(!it || !it.mq){ S.q = null; S.R = null; ST = []; IDX = {}; return; }
  S.q = it.mq; S.R = derive(it.mq); qKey++;
  if(it.v == null) it.v = freshV();
  S.v = S.sh = it.v;
  S.probe = it.probe ? { on:true, val:it.probe.val, w:1 } : { on:false, val:null, w:0 };
  if(it.probe) S.v = S.sh = it.probe.val;
  buildSteps(); hintKey = "";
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
const LOCK = `<span class="lock">Check your answer to see the rest of the model.</span>`;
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
  $("varyBtn").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest of the model" : "Next step of the model";
  $("varyL").textContent = S.q.l;
  $("varyBtn").disabled = !!S.probe.on || k < 1;
  $("varyBtn").classList.toggle("on", !!S.vary);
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
  if(S.vary){ varyTick(dt); busy = true; }
  if(S.q){
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 140);
    const t = S.probe.on && S.probe.val != null ? S.probe.val : S.v;
    if(!(S.drag && !S.probe.on)){ if(Math.abs(S.sh - t) > 1e-4){ S.sh += (t - S.sh) * k; busy = true; } else S.sh = t; }
    else S.sh = t;
  }
  if(S.drag || performance.now() < S.settle) busy = true;
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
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
/* Medium and Spicy: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});
/* vary: the pronumeral sweeps long and short on its own */
function startVary(){
  if(!S.q || gated(MQ) || S.probe.on) return;
  if(S.vary){ S.v = S.vary.base; S.vary = null; wake(); return; }
  S.vary = { t:0, dur:3200, base:S.v }; wake();
}
function varyTick(dt){
  const V0 = S.vary; V0.t += dt;
  const p = V0.t / V0.dur, lo = S.R.xlo, hi = S.R.xhi;
  if(p >= 1){ S.v = V0.base; S.vary = null; return; }
  const w = Math.sin(2 * Math.PI * p), b = V0.base;
  S.v = b + (w > 0 ? hi - b : b - lo) * w;
}
$("varyBtn").addEventListener("click", startVary);
document.addEventListener("keydown", e => {
  const tag = (e.target && e.target.tagName) || "";
  if(tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
  if((e.key === "v" || e.key === "V") && MQ && !$("levelModal").classList.contains("open")){ startVary(); e.preventDefault(); }
});
/* dragging the end of x */
const svgEl = $("board");
const ptX = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientX - b.left) / b.width * G.W; };
const ptY = ev => { const b = svgEl.getBoundingClientRect(); return (ev.clientY - b.top) / b.height * G.H; };
function hitHandle(x, y){
  if(!G || !S.q || S.probe.on || gated(MQ) || stepA("sides") < .6) return null;
  for(const h of G.hd) if(Math.hypot(x - h.x, y - h.y) <= h.r * 1.8) return h;
  return null;
}
svgEl.addEventListener("pointerdown", ev => {
  const h = hitHandle(ptX(ev), ptY(ev)); if(!h) return;
  ev.preventDefault();
  try { svgEl.setPointerCapture(ev.pointerId); } catch(e){}
  if(S.vary){ S.v = S.vary.base; S.vary = null; }
  S.drag = { axis:h.axis, k:h.md.k, start:h.start, coef:h.coef }; S.dragged = true; wake();
});
svgEl.addEventListener("pointermove", ev => {
  if(!G || !S.q) return;
  const x = ptX(ev), y = ptY(ev);
  if(S.drag){
    const md = G.mods[S.drag.k], pos = S.drag.axis === "G" ? (x - md.ox) / G.u : (y - md.oy) / G.u;
    S.v = clamp((pos - S.drag.start) / S.drag.coef, S.R.xlo, S.R.xhi); wake(); return;
  }
  const h = hitHandle(x, y);
  svgEl.style.cursor = h ? (h.vert ? "ns-resize" : "ew-resize") : "";
});
const endDrag = () => { if(S.drag){ S.drag = null; wake(); } };
svgEl.addEventListener("pointerup", endDrag);
svgEl.addEventListener("pointercancel", endDrag);

/* =====================================================================
   MARKING
   ===================================================================== */
const empty = s => String(s == null ? "" : s).trim() === "";
const PARSE_MSG = { chars:"Use numbers, letters, brackets, + and −. Type x² as x^2.", x2:"Type the square as x^2 (or x²), not x2.",
  pow:"Write a power with ^, like x^2.", gap:"Something is missing: check the + and − signs.", inner:"A bracket needs something in it.",
  open:"A bracket is open: close it with ).", order:"Put the number in front: 3x, not x3.", empty:"Type your answer first." };
function readInt(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  const m = s.match(/^\(([+-]?\d+)\)$/); if(m) s = m[1];
  if(!/^[+-]?\d+$/.test(s)) return null;
  return parseInt(s, 10);
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number, like 12 or −3." };
  if(v === f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markTerm(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const neg = /^\s*[−–—-]/.test(String(raw));
  const ex = parseEx(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || "Type a term, like 6, −3 or 4x." };
  const P = exPoly(ex);
  if(pEq(P, f.ans)) return { ok:true };
  if(f.mag && neg && pEq(pNeg(P), f.ans)) return { nudge:"The sign in front of this box is written already: type the term without its sign." };
  if(pEq(pNeg(P), f.ans)) return { ok:false, why:"Check the sign: a negative times a negative is positive, a negative times a positive is negative." };
  const k = pKeys(f.ans)[0] || "", pk = pKeys(P)[0];
  if(pk != null && k !== pk && P[pk] === f.ans[k]) return { ok:false, why:k ? `The number is right; what about the pronumeral? It should be ${monoH(k)}.` : `This piece is a number only: no pronumeral.` };
  return { ok:false };
}
function analyse(ex){
  const lone = {}; let br = false, dup = false;
  ex.parts.forEach(pt => { if(pt.brs.length) br = true; else { const k = pt.m.k; if(lone[k]) dup = true; lone[k] = 1; } });
  return { br, dup };
}
function markExpr(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const ex = parseEx(raw);
  if(ex.err) return { invalid:PARSE_MSG[ex.err] || "Type the expansion, like x^2 + 5x + 6." };
  const P = exPoly(ex), a = analyse(ex);
  if(pEq(P, f.P)){
    if(a.br) return { nudge:"That's equal, but it still has brackets: expand them." };
    if(a.dup) return { nudge:"That's equal, but there are like terms to collect: add them into one term each." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => pEq(o.Q, P));
  if(sl) return { ok:false, why:sl.msg };
  if(pEq(pNeg(P), f.P)) return { ok:false, why:"Every sign is the wrong way round." };
  const ks = pKeys(f.P), ps = pKeys(P);
  const wrongK = ks.filter(k => (P[k] || 0) !== f.P[k]);
  if(wrongK.length === 1 && ps.length === ks.length) return { ok:false, why:`Nearly: check the ${monoH(wrongK[0]) || "number"} ${wrongK[0] ? "term" : "term (the number)"}.` };
  return { ok:false };
}
function markTerms(f, s){
  const P = {}, slotOk = [];
  for(let j = 0; j < f.slots.length; j++){
    const raw = s.vals[f.base + j];
    if(empty(raw)) return { invalid:f.slots[j].k ? `Fill in every box. One ${monoH(f.slots[j].k)} is 1${monoH(f.slots[j].k)}: type 1.` : "Fill in every box." };
    const v = readInt(raw);
    if(v == null) return { invalid:"Type whole numbers in the boxes; the pronumerals are printed for you." };
    let c = v;
    if(j > 0 && f.signed){
      const sg = s.sgn[f.base + j];
      if(!sg) return { invalid:"Choose + or − between the terms: press the ± button." };
      if(v < 0) return { nudge:"The sign is chosen with the ± button: type just the number in the box." };
      c = sg * v;
    }
    P[f.slots[j].k] = (P[f.slots[j].k] || 0) + c;
    slotOk.push(c === f.slots[j].c);
  }
  s.slotOk = slotOk;
  if(pEq(P, f.P)) return { ok:true };
  const sl = (f.slips || []).find(o => pEq(o.Q, P));
  return { ok:false, why:sl ? sl.msg : null };
}
function markStep(it, s){
  if(s.t === "fields"){
    s.slotOk = null;
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "term" ? markTerm(f, s.vals[f.base]) : f.t === "expr" ? markExpr(f, s.vals[f.base]) : markTerms(f, s));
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
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the area model.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the area model if it helps: Show me, or stretch ${LV(it.mq.l)}</span>`, "hint");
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
  if(f.t === "term") return `<input class="cell tmI${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="A missing value">`;
  if(f.t === "expr") return `<input class="cell expr${m}" data-v="${f.base}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your expansion">`;
  /* term boxes: a box before each printed pronumeral, + or ± between */
  return `<span class="slots">` + f.slots.map((sl, j) => {
    const b = f.base + j, okc = s.slotOk && s.marks ? (s.slotOk[j] ? " right" : " wrong") : m;
    let sign = "";
    if(j > 0){
      if(f.signed){ const sv = s.sgn[b]; sign = `<button class="sgn${sv ? " set" : ""}" type="button" data-sg="${b}"${locked ? " disabled" : ""} aria-label="Plus or minus">${sv === 1 ? "+" : sv === -1 ? "−" : "±"}</button>`; }
      else sign = `<span class="op">+</span>`;
    }
    return `${sign}<span class="slot"><input class="cell co${okc}" data-v="${b}" inputmode="${j === 0 ? "text" : "numeric"}" autocomplete="off" value="${val(b)}"${ro} aria-label="Coefficient ${j + 1}">${sl.k ? `<span class="mono">${monoH(sl.k)}</span>` : ""}</span>`;
  }).join("") + `</span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = "";
  if(it.grid){
    const { F, G: G2 } = it.grid; let n = 0;
    h += `<div class="gridWrap"><table class="agrid"><tr><th class="corner">×</th>${G2.map(t => `<th class="${t.c < 0 ? "ng" : ""}">${termH(t.c, t.k, true)}</th>`).join("")}</tr>`
      + F.map(r => `<tr><th class="${r.c < 0 ? "ng" : ""}">${termH(r.c, r.k, true)}</th>${G2.map(() => `<td>${fieldHTML(s, s.fields[n], n++)}</td>`).join("")}</tr>`).join("") + `</table></div>`;
  } else if(it.workLines){
    h += `<div class="wSol">` + it.workLines.map(L => `<div class="wLine">${fill(L, s)}</div>`).join("") + `</div>`;
  } else h += it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  const ex = s.fields.find(f => f.t === "expr");
  if(ex && !locked){
    const ls = [...new Set(pKeys(ex.P).join("").replace(/[^a-z]/g, "").split(""))].filter(Boolean);
    const cube = pKeys(ex.P).some(k => degOf(k) === 3);
    h += `<div class="preview" id="pv"></div><div class="keys">` + ls.map(l => `<button type="button" class="kb" data-ins="${l}">${LV(l)}</button>`).join("")
      + `<button type="button" class="kb" data-ins="²">${LV(ls[0] || "x")}²</button>` + (cube ? `<button type="button" class="kb" data-ins="³">${LV(ls[0] || "x")}³</button>` : "")
      + `<button type="button" class="kb" data-ins="−">−</button><span class="typeHint">Type it like <kbd>x^2 + 5x + 6</kbd>, in any order</span></div>`;
  } else if(s.fields.some(f => f.t === "terms") && !locked){
    h += `<div class="typeHint">Type the numbers; the pronumerals are printed.${s.fields.some(f => f.t === "terms" && f.signed) ? " Press <b>±</b> to choose + or −." : ""}</div>`;
  } else if(s.fields.some(f => f.t === "term") && !locked){
    h += `<div class="typeHint">Type a number or a term, like <kbd>6</kbd>, <kbd>−3</kbd> or <kbd>4x</kbd>.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.grid ? " isGrid" : ""}${it.workLines ? " isWork" : ""}">`;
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
    /* a worked solution whose first line is long puts the question on a line of its own, the way it is written by hand */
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
      /* a sign typed into a box after the first moves onto its ± button */
      const f = s.fields.find(x => x.t === "terms" && b >= x.base && b < x.base + x.slots.length);
      if(f && f.signed && b > f.base){
        const m = inp.value.match(/^\s*([+\-−–])/);
        if(m){ s.sgn[b] = m[1] === "+" ? 1 : -1; inp.value = inp.value.replace(/^\s*[+\-−–]\s*/, ""); const sb = card.querySelector(`[data-sg="${b}"]`); if(sb){ sb.textContent = s.sgn[b] > 0 ? "+" : "−"; sb.classList.add("set"); } }
      }
      s.vals[b] = inp.value; inp.classList.remove("right", "wrong");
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
  if(!it.probe) it.v = S.v;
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
  const extra = card.offsetHeight - wrap.offsetHeight;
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
const CAT_NAMES = { "eb-expand":"Expanding", "eb-model":"Filling the area model", "eb-working":"Completing the working", "eb-value":"True for every value",
  "eb-context":"Worded questions", "eb-back":"Working backwards", "eb-mistake":"Spot the mistake", "eb-extra":"Squares, two pronumerals and three-term brackets" };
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
  const withModel = Q.items.filter(it => it.mq);
  return "model:" + withModel.filter(it => it.modelUsed).length + "/" + withModel.length;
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
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null;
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

$("lvlSub").innerHTML = $("lvlSub").innerHTML;
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__EBQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markExpr, markTerm, markTerms, markNum,
  parseEx, exPoly, exH, exS, pEq, pKeys, pH, slipsOf, workLines, toolQ, modelNext, modelBack, limitStep, HIDE, paintModel, derive, modelTag,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
