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
  /* =====================================================================
     TEXT. Maths is written as plain text with − and superscript digits, and
     turned into HTML (italic letters, real <sup>) or SVG tspans when drawn.
     ===================================================================== */
  const SUPC = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supS = n => String(n).split("").map(d => SUPC[+d]).join("");
  const unsup = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, ch => String(SUPC.indexOf(ch)));
  /* letters are set the way Word's equation editor sets them: from the maths font's own italic alphabet
     (U+1D44E…), when the device has one; otherwise a plain letter in a real italic face */
  function mathItalic(str){
    let out = "";
    for(const ch of String(str)){
      const c = ch.codePointAt(0);
      if(ch === "h") out += "\u210E";
      else if(c >= 97 && c <= 122) out += String.fromCodePoint(0x1D44E + c - 97);
      else out += ch;
    }
    return out;
  }
  const MATH_STACK = '"Cambria Math","STIX Two Math","Latin Modern Math","Asana Math",Cambria,"Palatino Linotype","Book Antiqua",Palatino,"Times New Roman",Georgia,serif';
  const MALPHA = (() => { try {
    const cx = document.createElement("canvas").getContext("2d"); cx.font = "100px " + MATH_STACK;
    const real = cx.measureText("\u{1D465}\u{1D44E}\u{1D44F}\u{1D450}").width, gone = cx.measureText("\uE000\uE001\uE002\uE003").width;
    const ok = real > 0 && gone > 0 && Math.abs(real - gone) > 1;
    if(ok) document.documentElement.classList.add("malpha");
    return ok;
  } catch(e){ return false; } })();
  const mi = l => MALPHA ? mathItalic(l) : l;
  const LV = l => `<i class="lv">${mi(l)}</i>`;
  const PW = n => `<sup class="pw">${n}</sup>`;
  const mh = s => String(s).replace(/[a-z]/g, ch => LV(ch)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => PW(unsup(m)));
  const MX = s => `<span class="mx">${mh(s)}</span>`;

  /* =====================================================================
     MONOMIALS (Common factor): { c, e:{ x:2, y:1 } }
     ===================================================================== */
  function Mo(c, e){ const o = {}; Object.keys(e || {}).sort().forEach(k => { if(e[k]) o[k] = e[k]; }); return { c, e:o }; }
  const letsOf = t => Object.keys(t.e);
  const degOf = t => letsOf(t).reduce((s, k) => s + t.e[k], 0);
  function mBody(t){ const a = Math.abs(t.c), L = letsOf(t); return (a === 1 && L.length ? "" : String(a)) + L.map(k => k + (t.e[k] > 1 ? supS(t.e[k]) : "")).join(""); }
  const mStr = (t, first) => first ? (t.c < 0 ? "−" : "") + mBody(t) : (t.c < 0 ? " − " : " + ") + mBody(t);
  const sumStr = ts => ts.map((t, i) => mStr(t, i === 0)).join("");
  /* written in front of a bracket: 3x, −3, − (for −1), nothing for 1 */
  const frontStr = h => !letsOf(h).length && Math.abs(h.c) === 1 ? (h.c < 0 ? "−" : "") : mStr(h, true);
  const prodStr = (h, ws) => frontStr(h) + "(" + sumStr(ws) + ")";
  const mMul = (a, b) => { const e = Object.assign({}, a.e); letsOf(b).forEach(k => { e[k] = (e[k] || 0) + b.e[k]; }); return Mo(a.c * b.c, e); };
  const mDiv = (a, h) => { const e = Object.assign({}, a.e); letsOf(h).forEach(k => { e[k] = (e[k] || 0) - h.e[k]; }); return Mo(a.c / h.c, e); };
  const mAt = (t, V) => letsOf(t).reduce((s, k) => s * Math.pow(V[k], t.e[k]), t.c);
  const sumAt = (ts, V) => ts.reduce((s, t) => s + mAt(t, V), 0);
  function primeF(n){ const out = []; let m = Math.abs(n); for(let p = 2; p * p <= m; p++) while(m % p === 0){ out.push(p); m /= p; } if(m > 1) out.push(m); return out; }
  /* a term as its factor tiles: −1, then its primes, then its letters */
  function tilesOf(t){
    const out = [];
    if(t.c < 0) out.push("-1");
    primeF(t.c).forEach(p => out.push(String(p)));
    letsOf(t).forEach(k => { for(let i = 0; i < t.e[k]; i++) out.push(k); });
    return out;
  }
  /* the highest common factor: −1 comes out when every term is negative, or (taking it out) when the first is */
  function hcfOf(ts, takeNeg){
    let g = 0; ts.forEach(t => { g = gcd(g, t.c); });
    const neg = ts.every(t => t.c < 0) || (takeNeg && ts[0].c < 0);
    const e = {};
    letsOf(ts[0]).forEach(k => { const m = Math.min(...ts.map(t => t.e[k] || 0)); if(m) e[k] = m; });
    return Mo((neg ? -1 : 1) * g, e);
  }
  const KIND = ["k0", "k1", "k2"];
  const kindOf = t => KIND[Math.min(2, degOf(t))];

  /* =====================================================================
     QUADRATICS. The area is k(ax² + bx + c) = k(sx·x + sn)(tx·x + tn):
     (sx·x + sn) runs down the side, (tx·x + tn) along the top. A monic one
     keeps its older names too: tp = tn along the top, sd = sn down the side.
     ===================================================================== */
  function pairsOf(b, c){
    const out = [], m = Math.abs(c);
    for(let a = 1; a * a <= m; a++) if(m % a === 0){
      const big = m / a;
      if(c > 0){ const s = b < 0 ? -1 : 1; out.push([s * big, s * a]); }
      else { out.push([big, -a]); if(big !== a) out.push([-big, a]); }
    }
    return out;
  }
  const polyAt = (P, v) => P[0] + P[1] * v + P[2] * v * v;
  function polyStr(P, l){
    const ts = [[2, P[2]], [1, P[1]], [0, P[0]]].filter(x => x[1] !== 0);
    if(!ts.length) return "0";
    return ts.map(([p, c], i) => mStr(Mo(c, p ? { [l]:p } : {}), i === 0)).join("");
  }
  const cxS = (n, l) => mStr(Mo(n, n ? { [l]:1 } : {}), true);                       /* 3x, −x, x */
  const pcx = (n, l) => n < 0 ? "(" + cxS(n, l) + ")" : cxS(n, l);
  /* a bracket's inside: x + 3, 2x − 1, x */
  const facS = (v, l, cx) => { if(cx === 0) return minus(v); const xs = cxS(cx == null ? 1 : cx, l); return v === 0 ? xs : `${xs} ${v < 0 ? "−" : "+"} ${Math.abs(v)}`; };
  /* one side a single term (a common factor): 2, −3, x, 3x */
  const monoSide = f => f.sx === 0 || f.sn === 0;
  const monoOf = (f, l, k) => Mo((k || 1) * (f.sx || f.sn), f.sx ? { [l]:1 } : {});
  const bin = (v, l, cx) => `(${facS(v, l, cx)})`;
  /* the middle split in two, and grouped: x² + 3x + 2x + 6 = x(x + 3) + 2(x + 3) */
  const splitStr = (f, l) => sumStr([Mo(f.sx * f.tx, { [l]:2 }), Mo(f.sx * f.tn, { [l]:1 }), Mo(f.sn * f.tx, { [l]:1 }), Mo(f.sn * f.tn, {})].filter(t => t.c !== 0));
  const groupStr = (f, l) => `${cxS(f.sx, l)}(${facS(f.tn, l, f.tx)}) ${f.sn < 0 ? "−" : "+"} ${Math.abs(f.sn)}(${facS(f.tn, l, f.tx)})`;
  const sameBr = f => f.sx === f.tx && f.sn === f.tn;
  /* a product, written: (x + 2)(x + 3), 2(x + 2)(x + 3), (x + 3)² */
  function prodTxt(f, l){
    if(monoSide(f)){ const m = monoOf(f, l, f.k); return (!letsOf(m).length && Math.abs(m.c) === 1 ? minus(m.c) : frontStr(m)) + bin(f.tn, l, f.tx); }
    const front = f.k === 1 ? "" : f.k === -1 ? "−" : minus(f.k);
    if(sameBr(f)) return `${front}${bin(f.sn, l, f.sx)}²`;
    return `${front}${bin(f.sn, l, f.sx)}${bin(f.tn, l, f.tx)}`;
  }
  /* a factorisation with every common factor in front */
  function pulled(f){
    const g1 = gcd(f.sx, f.sn) || 1, g2 = gcd(f.tx, f.tn) || 1;
    return { k:(f.k || 1) * g1 * g2, sx:f.sx / g1, sn:f.sn / g1, tx:f.tx / g2, tn:f.tn / g2 };
  }
  /* the rectangle on show: the one locked in with the tiles, or the question's own with k along the top */
  const rectOf = q => q.got || { k:1, sx:q.sx, sn:q.sn, tx:q.k * q.tx, tn:q.k * q.tn };
  const finalOf = q => pulled(rectOf(q));
  const quadP = q => [q.k * q.c, q.k * q.b, q.k * q.a];
  /* two brackets, the wider one along the top */
  function orderBr(x1, n1, x2, n2){
    const top1 = x1 > x2 || (x1 === x2 && Math.abs(n1) >= Math.abs(n2));
    return top1 ? { tx:x1, tn:n1, sx:x2, sn:n2 } : { tx:x2, tn:n2, sx:x1, sn:n1 };
  }
  /* A x² + B x + C over the whole numbers (A > 0), or null */
  function factorQuad(A, B, C){
    const k = gcd(gcd(A, B), C) || 1, a = A / k, b = B / k, c = C / k;
    const D = b * b - 4 * a * c;
    if(D < 0) return null;
    const r = Math.round(Math.sqrt(D));
    if(r * r !== D) return null;
    const br = num => { let p = num, d = 2 * a; const g = gcd(p, d) || 1; p /= g; d /= g; if(d < 0){ p = -p; d = -d; } return [d, -p]; };
    const [x1, n1] = br(-b + r), [x2, n2] = br(-b - r);
    if(x1 * x2 !== a || n1 * n2 !== c) return null;
    return Object.assign({ k }, orderBr(x1, n1, x2, n2));
  }

  /* =====================================================================
     QUESTIONS
       tab 1: { tab:1, kind, ts, h, ws, L, l, div, side, negStep, scale, ctx }
       tab 2 (monic) and 3 (non-monic): { tab, kind, l, k, a, b, c, sx, sn, tx, tn, fac, side, ctx, pairs, right }
         Monic also keeps tp, sd and mode "tries" (every pair tried in turn) or "div" (one side given).
       side: one side is given (the switch on the question card). ctx: what the rectangle is.
     ===================================================================== */
  const ONE = ["x", "a", "m", "n", "p", "t", "k", "w", "y"];
  const TWO = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "A number in common"], ["letter", "A pronumeral in common"],
       ["index", "Indices and two pronumerals"], ["three", "Three terms"], ["neg", "Negatives"]],
    2:[["mix", "A mix of everything"], ["pos", "Both signs positive"], ["negb", "Middle term negative"], ["negc", "Last term negative"],
       ["square", "Perfect squares"], ["diff", "Difference of two squares"], ["none", "Doesn't factorise"]],
    3:[["mix", "A mix of everything"], ["plain", "Both signs positive"], ["neg", "Negatives"], ["cf", "A common factor first"]]
  };
  const SHORT = { num:"A number in common", letter:"A pronumeral in common", index:"Indices", three:"Three terms",
    neg:"Negatives", pos:"A monic quadratic", negb:"A monic quadratic", negc:"A monic quadratic", square:"A perfect square",
    diff:"Two squares", none:"Does it factorise?", plain:"A non-monic quadratic", cf:"Factorise fully", own:"Your own" };
  const CTX = [
    { what:"rectangular garden bed", u:"m", art:"bed" }, { what:"rectangular rug", u:"m", art:"rug" }, { what:"photo", u:"cm", art:"photo" },
    { what:"poster", u:"cm", art:"poster" }, { what:"courtyard", u:"m", art:"pave" }, { what:"vegetable patch", u:"m", art:"veg" },
    { what:"school banner", u:"cm", art:"banner" }, { what:"swimming pool", u:"m", art:"pool" }
  ];
  const PLAIN = { what:"rectangle", u:"", art:"plain", plain:true };
  const letter = () => S.set.letters === "x" || Math.random() < .6 ? "x" : pick(ONE);
  const negOn = () => S.set.neg !== "none";

  /* ---------------- tab 1 ---------------- */
  function cfQ(ts, kind, side, ctx){
    const L = [...new Set(ts.flatMap(letsOf))].sort();
    const h = side || hcfOf(ts, S.set.takeNeg);
    const ws = ts.map(t => mDiv(t, h));
    const l = L.length ? L.slice().sort((a, b) => Math.max(...ts.map(t => t.e[b] || 0)) - Math.max(...ts.map(t => t.e[a] || 0)))[0] : "x";
    const negStep = !side && S.set.takeNeg && ts[0].c < 0 && !ts.every(t => t.c < 0);
    const unit = t => degOf(t) ? 5 : 12;
    const scale = L.length === 1 && degOf(h) <= 1 && ws.every(w => degOf(w) <= 1) && Math.abs(h.c) <= (degOf(h) ? 4 : 6)
      && ws.every(w => Math.abs(w.c) <= unit(w)) && ws.length <= 3;
    const q = { tab:1, kind, ts, h, ws, L, l, div:!!side, side:!!side, negStep, scale, ctx:side ? ctx || null : null };
    if(q.side && !q.ctx) q.ctx = PLAIN;
    const qt = quad1(q);
    if(qt){ Object.assign(q, qt); q.qt = true; }
    return q;
  }
  /* A common factor the algebra tiles can build: one letter, the factor down the side (a number, or a number of x's)
     and two terms along the top, x's and ones, with the x part positive (there are no taken-away squares). */
  function quad1(q){
    if(q.L.length !== 1 || q.ws.length !== 2) return null;
    const l = q.l, he = q.h.e[l] || 0;
    if(degOf(q.h) !== he || he > 1) return null;
    let tx = 0, tn = 0;
    for(const w of q.ws){
      const e = w.e[l] || 0;
      if(degOf(w) !== e || e > 1) return null;
      if(e === 1){ if(tx) return null; tx = w.c; } else { if(tn) return null; tn = w.c; }
    }
    if(!tx || !tn || tx < 0) return null;
    const sx = he ? q.h.c : 0, sn = he ? 0 : q.h.c;
    if(sx < 0) return null;
    const a = sx * tx, b = sx * tn + sn * tx, c = sn * tn;
    if(a + Math.abs(b) + Math.abs(c) > 60 || tx > 6 || Math.abs(tn) > 12 || sx > 4 || Math.abs(sn) > 9) return null;
    return { k:1, a, b, c, sx, sn, tx, tn, fac:true, pairs:[] };
  }
  /* a real thing (a rug, a pool…) only when every length is positive and drawn to scale */
  const realOK1 = q => q.scale && q.L.length === 1 && q.h.c > 0 && q.ws.every(w => w.c > 0);
  /* widths with nothing in common, so the HCF really is the highest */
  function coprimeW(ws){
    let g = 0; ws.forEach(w => { g = gcd(g, w.c); });
    if(g !== 1) return false;
    const L = [...new Set(ws.flatMap(letsOf))];
    return !L.some(k => ws.every(w => (w.e[k] || 0) > 0));
  }
  function gen1(kind, side){
    if(side && !["num", "letter"].includes(kind)) kind = pick(["num", "letter", "letter"]);
    if(kind === "mix"){
      const opts = S.set.tiles ? ["num", "num", "letter", "letter"] : ["num", "num", "letter", "letter", "index", "three"]; if(negOn()) opts.push("neg", "neg");
      kind = pick(opts);
    }
    const wantT = S.set.tiles && ["num", "letter", "neg"].includes(kind);
    if(kind === "neg" && !negOn()) kind = "num";
    const l = letter(), sg = () => !side && negOn() && Math.random() < .3 ? -1 : 1;
    for(let t = 0; t < 200; t++){
      let h, ws;
      if(kind === "num"){
        h = Mo(rnd(2, 6), {});
        if(Math.random() < .25 && S.set.letters !== "x" && !side && !wantT){ const [a, b] = pick(TWO); ws = [Mo(rnd(1, 5), { [a]:1 }), Mo(sg() * rnd(1, 5), { [b]:1 })]; }
        else ws = [Mo(rnd(1, 5), { [l]:1 }), Mo(sg() * rnd(1, 9), {})];
      } else if(kind === "letter"){
        h = Mo(rnd(1, 4), { [l]:1 });
        ws = [Mo(rnd(1, 4), { [l]:1 }), Mo(sg() * rnd(1, 9), {})];
      } else if(kind === "index"){
        const f = rnd(0, 2);
        if(f === 0){ const e = rnd(2, 3); h = Mo(rnd(1, 6), { [l]:e }); ws = [Mo(rnd(1, 5), { [l]:rnd(1, 2) }), Mo(sg() * rnd(1, 9), {})]; }
        else if(f === 1){ const [a, b] = S.set.letters === "x" ? ["x", "y"] : pick(TWO); h = Mo(rnd(1, 6), { [a]:1, [b]:1 });
          ws = Math.random() < .5 ? [Mo(rnd(1, 5), { [a]:1 }), Mo(sg() * rnd(1, 5), { [b]:1 })] : [Mo(rnd(1, 4), { [a]:2 }), Mo(sg() * rnd(1, 5), { [b]:1 })]; }
        else { const [a, b] = S.set.letters === "x" ? ["x", "y"] : pick(TWO); h = Mo(rnd(2, 5), { [a]:rnd(1, 2), [b]:1 }); ws = [Mo(rnd(1, 4), { [b]:1 }), Mo(sg() * rnd(1, 6), { [a]:1 })]; }
      } else if(kind === "three"){
        h = Mo(rnd(2, 5), Math.random() < .4 ? { [l]:1 } : {});
        ws = [Mo(1, { [l]:2 }), Mo(sg() * rnd(1, 6), { [l]:1 }), Mo(sg() * rnd(1, 9), {})];
        if(Math.random() < .35 && S.set.letters !== "x"){ const [a, b] = pick(TWO); h = Mo(rnd(2, 5), {}); ws = [Mo(rnd(1, 4), { [a]:1 }), Mo(sg() * rnd(1, 4), { [b]:1 }), Mo(sg() * rnd(1, 9), {})]; }
      } else if(kind === "neg"){
        h = Mo(rnd(1, 5), Math.random() < .45 ? { [l]:1 } : {});
        ws = [Mo(-rnd(1, 4), { [l]:1 }), Mo((Math.random() < .5 ? -1 : 1) * rnd(1, 9), {})];
        if(Math.abs(h.c) === 1 && !letsOf(h).length) h = Mo(2, {});
      }
      if(!coprimeW(ws)) continue;
      const ts = ws.map(w => mMul(w, h));
      if(ts.some(t => Math.abs(t.c) > 72)) continue;
      if(ts.some(t => tilesOf(t).length > 8)) continue;
      if(ts.every(t => !letsOf(t).length)) continue;
      const q = side ? cfQ(ts, kind, h, pick(CTX)) : cfQ(ts, kind);
      if(side && !realOK1(q)) continue;
      if(kind !== "index" && kind !== "three" && !q.scale && Math.random() < .8) continue;
      if(hcfIsOne(q)) continue;
      if(wantT && !q.qt && t < 160) continue;
      return q;
    }
    return DEFAULTQ[1]();
  }
  const hcfIsOne = q => q.h.c === 1 && !letsOf(q.h).length;

  /* ---------------- tab 2: monic ---------------- */
  function quadNums(kind, cmax){
    for(let t = 0; t < 300; t++){
      let tp, sd;
      if(kind === "pos"){ sd = rnd(1, 6); tp = rnd(sd, 9); }
      else if(kind === "negb"){ sd = -rnd(1, 6); tp = -rnd(-sd, 9); }
      else if(kind === "square"){ const n = rnd(1, 5) * (negOn() && Math.random() < .4 ? -1 : 1); tp = n; sd = n; }
      else if(kind === "diff"){ const n = rnd(2, 5); tp = n; sd = -n; }
      else { const a = rnd(1, 5), bb = rnd(a + 1, 9); if(Math.random() < .5){ tp = bb; sd = -a; } else { tp = -bb; sd = a; } }
      const c = tp * sd, b = tp + sd;
      if(Math.abs(c) > cmax) continue;
      if(b === 0 && kind !== "diff") continue;
      return { tp, sd, b, c };
    }
    return { tp:4, sd:3, b:7, c:12 };
  }
  function quadQ(tab, kind, o){
    const q = Object.assign({ tab, kind, l:o.l || letter(), k:1, a:1, side:false, ctx:null }, o);
    q.pairs = pairsOf(q.b, q.c);
    q.right = q.pairs.findIndex(p => p[0] + p[1] === q.b);
    q.fac = q.right >= 0;
    if(q.fac){ q.tp = q.pairs[q.right][0]; q.sd = q.pairs[q.right][1]; }
    if(q.side && o.sd != null){ q.sd = o.sd; q.tp = q.b - o.sd; }
    q.mode = q.side ? "div" : "tries";
    q.sx = 1; q.tx = 1; q.sn = q.sd; q.tn = q.tp;
    if(q.side && !q.ctx) q.ctx = PLAIN;
    return q;
  }
  const tileCap = () => S.set.tiles ? 24 : 36;
  function gen2(kind, side){
    if(side){ const n = quadNums("pos", 24); return quadQ(2, kind === "mix" ? "pos" : kind, { b:n.b, c:n.c, side:true, sd:n.sd, ctx:pick(CTX) }); }
    if(kind === "mix") kind = pick(negOn() ? ["pos", "pos", "negb", "negc", "negc", "square", "diff"] : ["pos", "pos", "pos", "square"]);
    if(["negb", "negc", "diff"].includes(kind) && !negOn()) kind = "pos";
    for(let t = 0; t < 300; t++){
      if(kind === "none"){
        const c = (negOn() && Math.random() < .35 ? -1 : 1) * rnd(4, 20), ps = pairsOf(1, c).concat(c > 0 ? pairsOf(-1, c) : []);
        const sums = ps.map(p => p[0] + p[1]);
        const b0 = pick(sums.filter(s => s > 0)), b = b0 + pick([-1, 1]);
        if(!b0 || b === 0 || Math.abs(b) > 12 || sums.includes(b)) continue;
        const q = quadQ(2, "none", { b, c });
        if(q.pairs.length > 4 || q.fac) continue;
        return q;
      }
      const n = quadNums(kind, tileCap());
      const q = quadQ(2, kind, { b:n.b, c:n.c });
      if(q.right < 0 || q.right > 3) continue;
      if(q.right === 0 && q.pairs.length > 1 && Math.random() < .6) continue;
      return q;
    }
    return DEFAULTQ[2]();
  }

  /* ---------------- tab 3: non-monic ---------------- */
  function nmQ(kind, o){
    const q = Object.assign({ tab:3, kind, l:o.l || letter(), k:1, side:false, ctx:null, mode:"grid" }, o);
    q.a = q.sx * q.tx; q.b = q.sx * q.tn + q.sn * q.tx; q.c = q.sn * q.tn; q.fac = true;
    q.pairs = pairsOf(q.b, q.a * q.c); q.right = q.pairs.findIndex(p => p[0] + p[1] === q.b);
    if(q.side && !q.ctx) q.ctx = PLAIN;
    return q;
  }
  /* two brackets with nothing in common inside either, the x² terms making 2 to 6 squares */
  function nmBrackets(neg, aMax, lim){
    for(let t = 0; t < 500; t++){
      const a = pick([2, 2, 3, 3, 4, 5, 6].filter(v => v <= aMax));
      const fs = []; for(let d = 1; d <= a; d++) if(a % d === 0) fs.push([d, a / d]);
      const [x1, x2] = pick(fs);
      let n1 = rnd(1, lim), n2 = rnd(1, lim);
      if(neg){ const r = Math.random(); if(r < .4) n2 = -n2; else if(r < .7) n1 = -n1; else { n1 = -n1; n2 = -n2; } }
      if(gcd(x1, n1) !== 1 || gcd(x2, n2) !== 1) continue;
      const b = x1 * n2 + n1 * x2, c = n1 * n2;
      if(b === 0 || Math.abs(b) > 15 || Math.abs(c) > 20) continue;
      return orderBr(x1, n1, x2, n2);
    }
    return { sx:1, sn:3, tx:2, tn:1 };
  }
  function gen3(kind, side){
    if(side) kind = kind === "cf" ? "cf" : "plain";
    if(kind === "mix") kind = pick(negOn() ? ["plain", "plain", "neg", "neg", "cf"] : ["plain", "plain", "cf"]);
    if(kind === "neg" && !negOn()) kind = "plain";
    for(let t = 0; t < 300; t++){
      let o;
      if(kind === "cf"){
        const k = pick([2, 2, 3]), neg = !side && negOn() && Math.random() < .45;
        let br;
        if(Math.random() < .55){ const n = quadNums(neg ? pick(["negb", "negc"]) : "pos", 12); br = orderBr(1, n.tp, 1, n.sd); }
        else br = nmBrackets(neg, 3, 4);
        o = Object.assign({ k }, br);
        const A = k * br.sx * br.tx, B = k * (br.sx * br.tn + br.sn * br.tx), C = k * br.sn * br.tn;
        if(A > 6 || Math.abs(B) > 18 || Math.abs(C) > 24 || B === 0) continue;
      } else o = nmBrackets(kind === "neg", 6, 5);
      if(side && (o.sn <= 0 || o.tn <= 0)) continue;
      if(side) Object.assign(o, { side:true, ctx:pick(CTX) });
      return nmQ(kind, o);
    }
    return DEFAULTQ[3]();
  }

  const qSig = q => q.tab === 1 ? "1:" + sumStr(q.ts) + (q.side ? "/" + mStr(q.h, true) : "") : q.tab + ":" + q.k + ":" + q.a + ":" + q.b + ":" + q.c + ":" + q.l + (q.side ? "/s" : "");
  function okQ(q, own){
    if(!own && qSig(q) === S.lastSig) return false;
    return true;
  }
  function makeQ(){
    const tab = S.set.tab, kind = S.set["kind" + tab] || "mix", side = !!S.set.side;
    for(let t = 0; t < 60; t++){
      const q = tab === 1 ? gen1(kind, side) : tab === 2 ? gen2(kind, side) : gen3(kind, side);
      if(q && okQ(q)) return q;
    }
    return side ? withSide(DEFAULTQ[tab](), true) : DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => cfQ([Mo(6, { x:2 }), Mo(9, { x:1 })], "letter"),
    2:() => quadQ(2, "pos", { l:"x", b:7, c:12 }),
    3:() => nmQ("plain", { l:"x", sx:1, sn:3, tx:2, tn:1 })
  };
  /* the same area with one side given (the switch on the card), or not */
  function withSide(q, on){
    if(!!q.side === !!on) return q;
    if(q.tab === 1){
      if(!on) return Object.assign(cfQ(q.ts, q.kind), { own:q.own, ctx0:q.ctx0 });
      const h = hcfOf(q.ts, S.set.takeNeg), p = cfQ(q.ts, q.kind, h, PLAIN);
      const ctx = realOK1(p) ? (q.ctx0 || pick(CTX)) : PLAIN;
      return Object.assign(cfQ(q.ts, q.kind, h, ctx), { own:q.own, ctx0:ctx.plain ? q.ctx0 : ctx });
    }
    if(!q.fac) return null;
    const real = q.k * q.a > 0 && q.sn > 0 && q.tn > 0 && q.b > 0 && q.c > 0;
    const ctx = on ? (real ? (q.ctx0 || pick(CTX)) : PLAIN) : null;
    if(q.tab === 2) return Object.assign(quadQ(2, q.kind, { l:q.l, b:q.b, c:q.c, side:on, sd:on ? q.sd : null, ctx }), { own:q.own, ctx0:ctx && !ctx.plain ? ctx : q.ctx0 });
    return Object.assign(nmQ(q.kind, { l:q.l, k:q.k, sx:q.sx, sn:q.sn, tx:q.tx, tn:q.tn, side:on, ctx }), { own:q.own, ctx0:ctx && !ctx.plain ? ctx : q.ctx0 });
  }
  /* can this question have one side given? (one that doesn't factorise can't) */
  const sideable = q => q.tab === 1 ? !hcfIsOne(cfQ(q.ts, q.kind)) : !!q.fac;
  const realCtx = q => !!(q.ctx && !q.ctx.plain);

  /* the question as text: the card, the working's first line, the table header */
  function areaStr(q){ return q.tab === 1 ? sumStr(q.ts) : polyStr(quadP(q), q.l); }
  /* the answer: fully factorised. A division question's answer is the other side */
  function ansStr(q){ return q.tab === 1 ? prodStr(q.h, q.ws) : !q.fac ? null : prodTxt(finalOf(q), q.l); }
  /* the rectangle as built (it may still have a common factor in a side) */
  function rectStr(q){ return q.tab === 1 ? prodStr(q.h, q.ws) : !q.fac ? null : prodTxt(rectOf(q), q.l); }
  const brk = s => /^−?\d+$/.test(String(s).trim()) ? String(s) : "(" + s + ")";
  const sideStr = q => q.tab === 1 ? mStr(q.h, true) : facS(q.sn, q.l, q.sx);
  /* the other side when one is given */
  const otherStr = q => q.tab === 1 ? sumStr(q.ws) : facS(q.k * q.tn, q.l, q.k * q.tx);
  const isDiv = q => !!q.side;
  const valsOf = (q, v, v2) => { const V = {}; (q.tab === 1 ? q.L : [q.l]).forEach((k, i) => { V[k] = i === 0 ? v : v2; }); return V; };
  const qAt = (q, V) => q.tab === 1 ? sumAt(q.ts, V) : polyAt(quadP(q), V[q.l]);
  function ansAt(q, V){
    if(q.tab === 1) return mAt(q.h, V) * sumAt(q.ws, V);
    const x = V[q.l], f = finalOf(q);
    return f.k * (f.sx * x + f.sn) * (f.tx * x + f.tn);
  }

  /* ---------------- the tempting mistake ---------------- */
  function mistakeOf(q){
    const l = q.l;
    if(q.tab === 1){
      if(q.div) return null;
      const ht = tilesOf(q.h).filter(k => k !== "-1");
      if(ht.length >= 2){
        /* not the highest: take out the number part only (or one letter if there is no number) */
        const sg = q.h.c < 0 ? -1 : 1;
        const part = !letsOf(q.h).length ? Mo(sg * +ht[0], {}) : /^[0-9]+$/.test(ht[0]) && Math.abs(q.h.c) > 1 ? Mo(q.h.c, {}) : Mo(sg, { [letsOf(q.h)[0]]:1 });
        const ws = q.ts.map(t => mDiv(t, part));
        return { kind:"high", str:prodStr(part, ws), at:V => mAt(part, V) * sumAt(ws, V), same:true };
      }
      /* one term divided */
      const ws = q.ws.map((w, i) => i === 0 ? w : q.ts[i]);
      return { kind:"one", str:prodStr(q.h, ws), at:V => mAt(q.h, V) * sumAt(ws, V), same:false };
    }
    if(!q.fac || q.side) return null;
    const f = finalOf(q), r = rectOf(q);
    if(f.k > 1 && !sameAll(f, r)) return { kind:"high", str:prodTxt(r, l), at:V => (r.sx * V[l] + r.sn) * (r.tx * V[l] + r.tn), same:true };
    if(q.k > 1) return { kind:"forgot", str:prodTxt({ k:1, sx:f.sx, sn:f.sn, tx:f.tx, tn:f.tn }, l), at:V => (f.sx * V[l] + f.sn) * (f.tx * V[l] + f.tn), same:false };
    if(q.a === 1){
      if(q.c < 0) return { kind:"signs", str:prodTxt({ k:1, sx:1, sn:-f.sn, tx:1, tn:-f.tn }, l), at:V => (V[l] - f.sn) * (V[l] - f.tn), same:false };
      const wrong = q.pairs.find(p => p[0] + p[1] !== q.b);
      if(!wrong) return null;
      return { kind:"sum", pair:wrong, str:`${bin(wrong[1], l)}${bin(wrong[0], l)}`, at:V => (V[l] + wrong[1]) * (V[l] + wrong[0]), same:false };
    }
    /* non-monic: the numbers in the wrong brackets */
    const w = { k:1, sx:f.sx, sn:f.tn, tx:f.tx, tn:f.sn };
    const wb = w.sx * w.tn + w.sn * w.tx;
    if(wb === q.b || f.sx === f.tx || f.sn === f.tn) return null;
    return { kind:"swap", str:prodTxt(w, l), mid:wb, at:V => (w.sx * V[l] + w.sn) * (w.tx * V[l] + w.tn), same:false };
  }
  const sameAll = (a, b) => a.k === b.k && a.sx === b.sx && a.sn === b.sn && a.tx === b.tx && a.tn === b.tn;

  /* =====================================================================
     YOUR OWN: an area, or an area ÷ one side
     ===================================================================== */
  function parseSum(s){
    /* s has no spaces; returns terms or { err } */
    if(!s) return { err:"Type an expression." };
    if(/[^0-9a-z+\-^]/.test(s)) return { err:"Use numbers, letters, + and −, and ^ for a power." };
    const parts = s.match(/[+\-]?[^+\-]+/g);
    if(!parts || parts.join("") !== s) return { err:"Something is missing between the terms." };
    const ts = [];
    for(const p of parts){
      const m = p.match(/^([+\-]?)(\d*)((?:[a-z](?:\^\d+)?)*)$/);
      if(!m || (!m[2] && !m[3])) return { err:"Each term needs a number or a letter." };
      const e = {};
      (m[3].match(/[a-z](?:\^\d+)?/g) || []).forEach(x => { const k = x[0], n = x.length > 1 ? +x.slice(2) : 1; e[k] = (e[k] || 0) + n; });
      if(Object.values(e).some(n => n > 4)) return { err:"Keep the powers to 4 or less, so the tiles fit." };
      const c = (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1);
      if(c === 0) return { err:"A term of 0 isn't needed." };
      ts.push(Mo(c, e));
    }
    const keys = ts.map(t => JSON.stringify(t.e));
    if(new Set(keys).size !== keys.length) return { err:"Two of those are like terms: collect them first." };
    return { ts };
  }
  const BIG = "Keep it to 8 squares, 24 strips and 36 ones, so the pieces fit on the board.";
  const tooBig = (A, B, C) => A > 8 || Math.abs(B) > 24 || Math.abs(C) > 36;
  function parseOwn(src){
    const raw = String(src || "").replace(/[\u{1D44E}-\u{1D467}\u210E]/gu, ch => ch === "\u210E" ? "h" : String.fromCharCode(97 + ch.codePointAt(0) - 0x1D44E));
    if(/√|sqrt/i.test(raw)) return { err:"Factorising here needs whole-number sides, so leave out the root: type the area itself, like x² − 9." };
    if(/\^\s*$|\^[^0-9]/.test(raw.replace(/\s+/g, ""))) return { err:"Type the index after the ^ (or use the x² key): a whole number, like x^2." };
    let s = raw.replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "").toLowerCase()
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + unsup(m)).replace(/÷/g, "/");
    if(!s) return { err:"Type an area to factorise, like x² + 5x + 6, 2x² + 7x + 3 or 6x² + 9x." };
    let side = null;
    if(s.includes("/")){
      const [a, b] = s.split("/");
      if(s.split("/").length > 2) return { err:"One ÷ only: the area ÷ one side." };
      s = a.replace(/^\((.*)\)$/, "$1");
      side = b.replace(/^\((.*)\)$/, "$1");
      if(!side) return { err:"Put the side after the ÷." };
    }
    if(/[()]/.test(s)) return { err:"Type the area expanded (no brackets): it's the sides we're finding." };
    const r = parseSum(s);
    if(r.err) return r;
    const ts = r.ts.slice().sort((a, b) => degOf(b) - degOf(a));
    if(ts.length < 2) return { err:"Type at least two terms: there's nothing to take out of one term." };
    if(ts.length > 3) return { err:"Three terms at most, so it fits on the board." };
    const L = [...new Set(ts.flatMap(letsOf))];
    if(!L.length) return { err:"Put a pronumeral in it." };
    const quad = L.length === 1 && ts.every(t => degOf(t) <= 2) && ts.some(t => degOf(t) === 2);
    const l = L[0];
    if(side != null){
      const sr = parseSum(side);
      if(sr.err) return { err:"The side: " + sr.err.charAt(0).toLowerCase() + sr.err.slice(1) };
      if(sr.ts.length === 1){
        const h = sr.ts[0];
        const ok = ts.every(t => Number.isInteger(t.c / h.c) && letsOf(h).every(k => (t.e[k] || 0) >= h.e[k]));
        if(!ok) return { err:`${mStr(h, true)} doesn't go into every term, so it can't be a side.` };
        if(Math.abs(h.c) === 1 && !letsOf(h).length) return { err:"A side of 1 leaves the area as it is: try a bigger side." };
        if(ts.some(t => tilesOf(t).length > 9)) return { err:"Keep the numbers smaller, so the tiles fit." };
        const q = cfQ(ts, "own", h, PLAIN);
        if(realOK1(q)) q.ctx = pick(CTX);
        return { q };
      }
      if(!quad) return { err:"Divide by a bracket only when the area is a quadratic like x² + 7x + 12." };
      const P = [0, 0, 0]; ts.forEach(t => { P[degOf(t)] = t.c; });
      const [C, B, A] = P;
      if(A < 0) return { err:"Start with a positive square term: take out −1 first." };
      if(sr.ts.length !== 2 || degOf(sr.ts[0]) !== 1 || sr.ts[0].c < 1 || degOf(sr.ts[1]) !== 0 || letsOf(sr.ts[0])[0] !== l)
        return { err:`The side should be like (${l} + 3) or (2${l} − 1).` };
      const sx = sr.ts[0].c, sn = sr.ts[1].c;
      if(gcd(sx, sn) !== 1) return { err:`Take the common factor out of (${facS(sn, l, sx)}) first.` };
      const tx = A / sx, tn = (B - tx * sn) / sx;
      if(!Number.isInteger(tx) || !Number.isInteger(tn) || tn * sn !== C) return { err:`(${facS(sn, l, sx)}) isn't a side: the pieces can't make a rectangle with it.` };
      if(C === 0) return { err:"With no number term, the side is just the common factor: type it without the ÷." };
      if(tooBig(A, B, C)) return { err:BIG };
      const real = sn > 0 && tn > 0 && B > 0 && C > 0, ctx = real ? pick(CTX) : PLAIN;
      if(A === 1) return { q:Object.assign(quadQ(2, "own", { l, b:B, c:C, side:true, sd:sn, ctx }), { own:true }) };
      return { q:Object.assign(nmQ("own", { l, k:1, sx, sn, tx, tn, side:true, ctx }), { own:true }) };
    }
    if(quad){
      const P = [0, 0, 0]; ts.forEach(t => { P[degOf(t)] = t.c; });
      const [c, b, a] = P;
      if(c === 0){
        const q = cfQ(ts, "own");
        if(hcfIsOne(q)) return { err:"Nothing to take out: the HCF is 1." };
        return { q };
      }
      if(a < 0) return { err:`Start with a positive square term: take out −1 first, −(${polyStr([-c, -b, -a], l)}).` };
      if(a === 1){
        if(tooBig(1, b, c)) return { err:BIG };
        const q = quadQ(2, "own", { l, b, c });
        if(!q.fac && q.pairs.length > 6) return { err:`No pair of ${minus(c)} adds to ${minus(b)}, so it doesn't factorise with whole numbers (and there are too many pairs to try on the board).` };
        return { q };
      }
      const f = factorQuad(a, b, c);
      if(!f){
        const q = cfQ(ts, "own");
        if(!hcfIsOne(q)) return { q };
        return { err:`${polyStr(P, l)} doesn't factorise with whole numbers: no pair of ${a * c} (that's ${a} × ${fx(c)}) adds to ${minus(b)}.` };
      }
      if(tooBig(a, b, c)) return { err:BIG };
      return { q:nmQ("own", Object.assign({ l }, f)) };
    }
    const q = cfQ(ts, "own");
    if(hcfIsOne(q)) return { err:"These terms have nothing in common: the HCF is 1." };
    if(ts.some(t => tilesOf(t).length > 9)) return { err:"Keep the numbers and powers smaller, so the tiles fit." };
    return { q };
  }

  /* =====================================================================
     WHAT FOLLOWS FROM THE QUESTION
     ===================================================================== */
  /* which strip goes where (monic, without the tiles). Slots run in the order given ("v": the strips standing along
     the top, one for each of tp; "h": the strips lying down the side, one for each of sd). The strips there are fill
     the slots of their own sign; slots still empty must come in equal numbers of each sign: those are zero pairs. */
  function fillPlan(b, tp, sd, order){
    const sb = Math.sign(b), A = Math.abs(b), slots = [];
    order.forEach(r => { const n = r === "v" ? tp : sd; for(let j = 0; j < Math.abs(n); j++) slots.push({ r, j, s:Math.sign(n), fill:null }); });
    const dest = new Array(A).fill(null);
    let used = 0;
    slots.forEach(sl => { if(sl.s === sb && used < A){ sl.fill = { k:"s", i:used }; dest[used] = sl; used++; } });
    const unP = slots.filter(sl => !sl.fill && sl.s > 0), unN = slots.filter(sl => !sl.fill && sl.s < 0);
    const spare = A - used, ok = spare === 0 && unP.length === unN.length, z = ok ? unP.length : 0;
    if(ok){ unP.forEach((sl, i) => { sl.fill = { k:"zp", i }; }); unN.forEach((sl, i) => { sl.fill = { k:"zn", i }; }); }
    return { tp, sd, slots, dest, spare, unP:unP.length, unN:unN.length, ok, z, need:tp + sd };
  }
  /* the factor tiles: every term in a row, the ones in every term marked */
  function tileModel(q){
    const hk = tilesOf(q.h);
    return q.ts.map((t, i) => {
      const base = tilesOf(t).map((k, j) => ({ k, id:`t${i}_${j}` }));
      if(!base.length) base.push({ k:"1", id:`t${i}_0` });
      const extra = q.negStep && t.c > 0 ? [{ k:"-1", id:`t${i}_n0` }, { k:"-1", id:`t${i}_n1` }] : [];
      const all = extra.concat(base), taken = new Set();
      const com = [];
      hk.forEach(k => { const tl = all.find(x => x.k === k && !taken.has(x.id)); if(tl){ taken.add(tl.id); com.push(tl); } });
      const rest = all.filter(x => !taken.has(x.id));
      return { t, base, extra, com, rest };
    });
  }
  function derive(q){
    const R = { xlo:2.2, xhi:6.5, mis:mistakeOf(q) };
    if(q.tab === 1){ R.tm = tileModel(q); if(!tilesOn(q)) return R; }
    R.story = tilesOn(q) ? "tiles" : q.a === 1 && q.k === 1 ? "monic" : "grid";
    if(R.story === "tiles"){ R.xlo = 2; R.xhi = 5.4; }
    R.K = 1; R.ks = 1; R.A = Math.abs(q.b); R.C = Math.abs(q.c);
    if(R.story === "monic"){
      if(q.mode === "tries"){
        const n = q.right >= 0 ? q.right + 1 : q.pairs.length;
        R.tries = q.pairs.slice(0, n).map(p => fillPlan(q.b, p[0], p[1], ["v", "h"]));
      }
      if(q.tp != null) R.plan = fillPlan(q.b, q.tp, q.sd, q.mode === "div" ? ["h", "v"] : ["v", "h"]);
      const all = (R.tries || []).concat(R.plan ? [R.plan] : []);
      R.P = Math.max(1, ...all.map(p => Math.abs(p.tp)));
      R.Q = Math.max(0, ...all.map(p => Math.abs(p.sd)));
      R.Z = Math.max(0, ...all.map(p => p.z));
    }
    if(R.story === "grid"){
      /* the grid: inner coefficients (k comes out first); one side given keeps k in the other side */
      const f = q.side ? { sx:q.sx, sn:q.sn, tx:q.k * q.tx, tn:q.k * q.tn } : { sx:q.sx, sn:q.sn, tx:q.tx, tn:q.tn };
      R.g = { f, a:f.sx * f.tx, c:f.sn * f.tn, m:f.sx * f.tn, n:f.sn * f.tx, b:f.sx * f.tn + f.sn * f.tx };
      R.g.ac = R.g.a * R.g.c;
      R.g.pairs = pairsOf(R.g.b, R.g.ac);
    }
    return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function stepIds(){
    const q = S.q, R = S.R, mis = S.set.miscon && R.mis;
    if(q.tab === 1 && R.story === "tiles"){
      /* a common factor with the algebra tiles: build a rectangle, read it, then is it the highest? */
      const ids = ["card", "area", "build", "read"], r = rectOf(q);
      if(!q.side) ids.push(gcd(r.tx, r.tn) > 1 ? "full" : "check");
      if(mis && !q.side) ids.push("mis");
      return ids.concat(realCtx(q) ? ["perim", "num"] : ["ans"]);
    }
    if(q.tab === 1){
      if(q.side) return ["card", "tiles", "find", "divide", "rect"].concat(realCtx(q) ? ["perim", "num"] : ["ans"]);
      return ["card", "tiles"].concat(q.negStep ? ["neg"] : [], ["common", "hcf", "divide", "rect"], mis ? ["mis"] : [], ["check", "ans"]);
    }
    const ends = () => realCtx(q) ? ["perim", "num"] : ["ans"];
    if(R.story === "tiles"){
      const ids = ["card", "area", "build"];
      if(!q.fac){ ids.push("none"); return ids; }
      ids.push("read");
      if(q.k > 1 && !q.side) ids.push("full");
      if(mis) ids.push("mis");
      ids.push(...ends());
      if(S.set.grid && !q.side) ids.push("grid");
      return ids;
    }
    if(R.story === "grid"){
      if(q.side) return ["card", "gside", "c1", "bl", "tr", "c2", "chk", "read"].concat(ends());
      const ids = ["card"];
      if(q.k > 1) ids.push("take");
      ids.push("grid", "corners", "pairs", "split", "rows", "cols", "read");
      if(mis) ids.push("mis");
      ids.push("ans");
      return ids;
    }
    const ids = ["card", "area"];
    if(q.mode === "tries"){
      ids.push("corner", "pairs");
      R.tries.forEach((t, i) => ids.push("t" + i));
      if(q.right < 0){ ids.push("none"); return ids; }
      ids.push("rows", "read");
      if(mis) ids.push("mis");
      ids.push("ans");
      if(S.set.grid) ids.push("grid");
      return ids;
    }
    ids.push("x2", "qrow", "xrow", "units", "read");
    ids.push(...ends());
    return ids;
  }
  function buildSteps(){
    IDX = {}; const ids = stepIds(); ids.forEach((id, i) => { IDX[id] = i; });
    ST = ids.map(id => { const t = stepText(id); t.tip = HIDE("tip:" + id, t.tip); t.t = HIDE("t:" + id, t.t); return Object.assign({ id }, t); });
  }
  const lastStep = () => ST.length - 1;
  const curId = () => ST[S.step] ? ST[S.step].id : "card";
  function stepA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;
  /* which try the board shows (−1 before the first) */
  const tryAt = k => { const id = ST[k] ? ST[k].id : ""; return /^t\d+$/.test(id) ? +id.slice(1) : -1; };

  /* ---------------- words ---------------- */
  const fx = v => v < 0 ? `(−${-v})` : String(v);
  const pairTxt = p => `${minus(p[0])} × ${fx(p[1])}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function strips(n){ return n === 0 ? "no strips" : n > 0 ? plural(n, "strip") : plural(-n, "taken-away strip"); }
  function piecesTxt(A, B, C, l){
    const sq = `${A === 1 ? "one" : A} ${MX(l + "²")} square${A === 1 ? "" : "s"}`;
    const st = B === 0 ? "no strips" : `${Math.abs(B)} ${B < 0 ? "taken-away " : ""}strip${Math.abs(B) === 1 ? "" : "s"} of ${MX(l)} (each ${MX(l)} by 1)`;
    const un = C === 0 ? "no ones" : `${Math.abs(C)} ${C < 0 ? "taken-away " : ""}one${Math.abs(C) === 1 ? "" : "s"}`;
    return `${sq}, ${st} and ${un}`;
  }
  const inner = q => polyStr([q.c, q.b, q.a], q.l);
  const facsTxt = t => tilesOf(t).map(k => k === "-1" ? "(−1)" : k).join(" × ") || "1";
  /* what the tiles in every term are, in words: "a 3 and an x", "two x's" */
  function tileWords(keys){
    const cnt = {}; keys.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; });
    const ws = Object.keys(cnt).map(k => {
      const n = cnt[k], nm = k === "-1" ? "−1" : k;
      if(n === 1) return (/^[aeiouxnmf8]|^11/.test(k) ? "an " : "a ") + MX(nm);
      return `${word(n)} ${MX(nm)}'s`;
    });
    return ws.length > 1 ? ws.slice(0, -1).join(", ") + " and " + ws[ws.length - 1] : ws[0] || "nothing";
  }
  function tryMsg(p, q){
    const l = q.l, need = p.need, b = q.b;
    let s = `Try ${MX(pairTxt([p.tp, p.sd]))}: the corner is ${Math.abs(p.tp)} along and ${Math.abs(p.sd)} down, so it needs ${MX(`${minus(p.tp)} + ${fx(p.sd)}`)}, ${strips(need)}. There ${Math.abs(b) === 1 ? "is" : "are"} ${strips(b)}`;
    if(p.ok){
      s += p.z ? `: add ${plural(p.z, "zero pair")} (a strip and a taken-away strip make nothing, so the area doesn't change) and the rectangle closes ✓.`
        : `: the rectangle closes ✓.`;
    } else if(Math.sign(need) === Math.sign(b) && need !== 0){
      const d = Math.abs(need) - Math.abs(b);
      s += `: ${Math.abs(d)} ${d > 0 ? "short" : "too many"} ✗.`;
    } else s += `: it can't close ✗.`;
    return s;
  }
  /* perimeter and x = 10, for a real thing */
  function perimOf(q){
    const l = q.l;
    if(q.tab === 1){
      const terms = [q.h].concat(q.ws), P = {};
      terms.forEach(t => { const k = JSON.stringify(t.e); P[k] = (P[k] || 0) + 2 * t.c; });
      const ts = Object.keys(P).map(k => Mo(P[k], JSON.parse(k))).filter(t => t.c).sort((a, b) => degOf(b) - degOf(a));
      const V = { [l]:10 }, a = mAt(q.h, V), w = sumAt(q.ws, V);
      return { work:`2(${mStr(q.h, true)}) + 2(${sumStr(q.ws)}) = ${sumStr(ts)}`, P:sumStr(ts), a, w, area:a * w, pv:2 * (a + w), sideS:mStr(q.h, true), otherS:sumStr(q.ws) };
    }
    const sx = q.sx, sn = q.sn, ox = q.k * q.tx, on = q.k * q.tn;
    const P = sumStr([Mo(2 * (sx + ox), { [l]:1 }), Mo(2 * (sn + on), {})].filter(t => t.c));
    const a = 10 * sx + sn, w = 10 * ox + on;
    return { work:`2(${facS(sn, l, sx)}) + 2(${facS(on, l, ox)}) = ${P}`, P, a, w, area:a * w, pv:2 * (a + w), sideS:facS(sn, l, sx), otherS:facS(on, l, ox) };
  }

  /* a common factor built with the algebra tiles */
  function stepText1T(id){
    const q = S.q, l = q.l, X = MX(l), A = MX(areaStr(q)), r = q.got || rectOf(q);
    const sS = MX(facS(r.sn, l, r.sx)), tS = MX(facS(r.tn, l, r.tx)), hs = MX(mStr(q.h, true)), wsum = MX(sumStr(q.ws));
    const AA = q.a, BB = q.b, CC = q.c;
    switch(id){
      case "area": {
        if(S.set.pal !== false){
          const tip = (q.side ? `The area is ${A} and one side is ${hs}. ` : `The area is ${A}. `) + `Take the tiles that make it: a common factor is one side of the rectangle they make.`;
          return { t:"Make the area", tip, dur:1600 };
        }
        let tip = (q.side ? `The area is ${A} and one side is ${hs}: ` : `The area is ${A}: `) + piecesTxt(AA, BB, CC, l) + ".";
        tip += q.side ? " Build the rectangle on that side to find the other." : " A common factor is one side of a rectangle they make.";
        if(BB < 0 || CC < 0) tip += " The pink pieces are taken away.";
        return { t:"The pieces", tip, dur:1600 };
      }
      case "build": {
        const tip = q.side ? `Build the rectangle ${hs} high: the tiles go in rows along that side, every row the same.`
          : `Make one rectangle from all the tiles, in rows that are all the same. Try different numbers of rows.`;
        return { t:q.side ? "Build it on the side" : "Make a rectangle", tip, dur:900, btn:"Build it" };
      }
      case "read": {
        const tip = q.side ? `The side given is ${sS}, so the other side is ${tS}: ${A} = ${MX(prodTxt(r, l))}.`
          : `Read the sides: ${sS} down the side and ${tS} along the top. ${A} = ${MX(prodTxt(r, l))}.`;
        return { t:q.side ? "The other side" : "Read the sides", tip, dur:1700, btn:"Read the sides" };
      }
      case "full": {
        const g = gcd(r.tx, r.tn), inner = facS(r.tn / g, l, r.tx / g);
        return { t:"The highest common factor?", tip:`Is ${sS} the highest? ${tS} still has ${MX(String(g))} in every term: ${tS} = ${MX(g + "(" + inner + ")")}. Cut the rectangle into ${word(g)} equal pieces and stack them: the side becomes ${hs} and the top ${MX(inner)}. ${A} = ${MX(ansStr(q))}.`, dur:2600 };
      }
      case "ans": return { t:`True for every ${X}`, tip:`Drag ${X} (or press Vary ${X}): every tile stretches and it's still a rectangle, ${hs} by ${wsum}. ${A} = ${MX(ansStr(q))} for every value of ${X}.`, dur:2600 };
    }
    return { t:"", tip:"" };
  }
  function stepText(id){
    const q = S.q, R = S.R, l = q.l, X = MX(l), A = MX(areaStr(q)), ans = ansStr(q);
    if(id === "card") return { t:"The question", tip:"", btn:"Start" };
    if(q.tab === 1 && R.story === "tiles" && ["area", "build", "read", "full", "ans"].includes(id)) return stepText1T(id);
    if(q.tab === 1){
      const hs = MX(mStr(q.h, true)), wsum = MX(sumStr(q.ws));
      switch(id){
        case "tiles": {
          const list = q.ts.map(t => `${MX(mStr(t, true))} = ${MX(facsTxt(t))}`).join(" and ");
          return { t:"The factors", tip:(q.div ? `The area is ${A} and one side is ${hs}. ` : "") + `Break each term into its factors: ${list}.`, dur:2200 };
        }
        case "neg": return { t:"Take out −1 too", tip:`The first term is negative, so take out −1 as well. Each positive term gets a −1 × −1, which is 1, so nothing changes: ${q.ts.filter(t => t.c > 0).map(t => `${MX(mStr(t, true))} = ${MX("(−1) × (−1) × " + facsTxt(t))}`).join(" and ")}.`, dur:1900 };
        case "find": return { t:"Find the side in every term", tip:`The side is ${hs} = ${MX(facsTxt(q.h))}. Find those factors in every term.`, dur:1800 };
        case "common": {
          const hk = tilesOf(q.h);
          let tip = `What is in every term? ${tileWords(hk)}.`;
          const lk = letsOf(q.h).find(k => new Set(q.ts.map(t => t.e[k])).size > 1);
          if(lk){ const mx = q.ts.reduce((a, t) => (t.e[lk] > a.e[lk] ? t : a)), mn = q.ts.reduce((a, t) => (t.e[lk] < a.e[lk] ? t : a));
            tip += ` ${MX(mStr(mx, true))} has ${word(mx.e[lk])} ${MX(lk)}'s but ${MX(mStr(mn, true))} has only ${word(mn.e[lk])}: the HCF takes the fewest.`; }
          return { t:"In every term", tip, dur:1800 };
        }
        case "hcf": return { t:"The HCF", tip:`Take them out together: the highest common factor is ${hs}. It is a height every piece can share.`, dur:2000 };
        case "divide": {
          const list = q.ts.map((t, i) => `${MX(mStr(t, true) + " ÷ " + (q.h.c < 0 && !letsOf(q.h).length ? "(" + mStr(q.h, true) + ")" : mStr(q.h, true)) + " = " + mStr(q.ws[i], true))}`).join(", ");
          return { t:"Divide", tip:(q.div ? `Take the side out of each term: ` : `What's left of each term is its width: `) + list + ".", dur:2000 };
        }
        case "rect": {
          const tip = q.scale
            ? `A rectangle ${hs} tall: the pieces stand along it, ${q.ws.map(w => MX(mStr(w, true))).join(" and ")} wide. So ${A} = ${MX(ans)}.`
            : `The area model without the scale: ${hs} down the side, and each cell ÷ ${hs} along the top. So ${A} = ${MX(ans)}.`;
          return { t:q.div ? "The other side" : "The rectangle", tip:q.div ? `The other side is ${wsum}: ${A} = ${MX(ans)}.` : tip, dur:2400 };
        }
        case "mis": {
          const m = R.mis;
          if(m.kind === "high"){
            const part = m.str.slice(0, m.str.indexOf("("));
            return { t:"A tempting mistake", tip:`${MX(m.str)}? It's true (expand it and it's ${A}), but what's in the bracket still has a factor in common: it isn't fully factorised. Take out ${hs}, not just ${MX(part)}.`, dur:1800 };
          }
          return { t:"A tempting mistake", tip:`${MX(m.str)}? Only the first term was divided by ${hs}. Expand it: it isn't ${A} ✗.`, dur:1800 };
        }
        case "perim": { const p = perimOf(q); return { t:"The perimeter", tip:`The perimeter goes all the way round: ${MX(p.work)} ${q.ctx.u}.`, dur:2000 }; }
        case "num": { const p = perimOf(q), u = q.ctx.u; return { t:`When ${q.l} = 10`, tip:`When ${MX(q.l + " = 10")} the sides are ${p.a} ${u} and ${p.w} ${u}: the area is ${MX(minus(qAt(q, { [q.l]:10 })))} ${u}² (${p.a} × ${p.w} = ${p.area} ✓) and the perimeter is ${p.pv} ${u}.`, dur:1900 }; }
        case "check": return { t:"Fully factorised?", tip:`Is anything still in every width? ${q.ws.map(w => MX(mStr(w, true))).join(q.ws.length > 2 ? ", " : " and ")} have no factor in common, so it's fully factorised ✓.`, dur:1700 };
        case "ans": return { t:q.L.length > 1 ? "True for all values" : `True for every ${X}`, tip:q.scale ? `Drag ${X} (or press Vary ${X}): every piece stretches, and it is still ${hs} by ${wsum}. ${A} = ${MX(ans)} for every value of ${X}.`
            : `Expand to check: ${q.ws.map((w, i) => MX(`${mStr(q.h, true)} × ${fx2(w)} = ${mStr(q.ts[i], true)}`)).join(", ")} ✓. Test it with numbers too.`, dur:2600 };
      }
      return { t:"", tip:"" };
    }
    const K = q.k;
    const AA = K * q.a, BB = K * q.b, CC = K * q.c;
    const side = () => MX(facS(q.sn, l, q.sx));
    if(R.story === "tiles"){
      const r = q.got || rectOf(q), f = pulled(r);
      const sS = MX(facS(r.sn, l, r.sx)), tS = MX(facS(r.tn, l, r.tx));
      const negs = BB < 0 || CC < 0 || BB === 0;
      switch(id){
        case "area": {
          if(S.set.pal !== false){
            const tip = (q.side ? `The area is ${A} and one side is ${side()}. ` : `The area is ${A}. `) + `Take the tiles that make it: factorising finds the sides of the rectangle they make.`;
            return { t:"Make the area", tip, dur:1600 };
          }
          let tip = (q.side ? `The area is ${A} and one side is ${side()}: ` : `The area is ${A}: `) + piecesTxt(AA, BB, CC, l) + ".";
          tip += q.side ? " Build the rectangle on that side to find the other." : " Factorising finds the sides of the rectangle they make.";
          if(negs) tip += " The pink pieces are taken away.";
          return { t:"The pieces", tip, dur:1600 };
        }
        case "build": {
          let tip;
          if(q.side) tip = `Build the rectangle ${side()} high: the tiles go in rows along that side.`;
          else if(AA === 1) tip = `The square goes in the corner, then try different ways of sharing the strips between its two sides.`;
          else tip = `The ${AA} squares go together in the corner, then the strips along two sides. Try different ways.`;
          return { t:q.side ? "Build it on the side" : "Make a rectangle", tip, dur:900, btn:"Build it" };
        }
        case "read": {
          const sq = sameBr(r);
          const tip = q.side ? `The side given is ${sS}, so the other side is ${tS}: ${A} = ${MX(prodTxt(r, l))}.`
            : (sq ? `It's a square: ${sS} by ${sS}. ` : `Read the sides: ${sS} down the side and ${tS} along the top. `) + `${A} = ${MX(prodTxt(r, l))}.`;
          return { t:q.side ? "The other side" : sq ? "A square" : "Read the sides", tip, dur:1700, btn:"Read the sides" };
        }
        case "full": {
          const g1 = gcd(r.sx, r.sn), g2 = gcd(r.tx, r.tn), parts = [];
          if(g1 > 1) parts.push(`${sS} = ${MX(g1 + bin(r.sn / g1, l, r.sx / g1))}`);
          if(g2 > 1) parts.push(`${tS} = ${MX(g2 + bin(r.tn / g2, l, r.tx / g2))}`);
          return { t:"Fully factorised?", tip:`A side still has a common factor: ${parts.join(" and ")}. Take it out, and the rectangle is ${f.k} equal rectangles: ${A} = ${MX(prodTxt(f, l))}.`, dur:2300 };
        }
        case "mis": return misText(q);
        case "ans": return { t:`True for every ${X}`, tip:`Drag ${X} (or press Vary ${X}): every tile stretches and it's still a rectangle, ${sS} by ${tS}, for every value of ${X}.`, dur:2600 };
        case "perim": { const p = perimOf(q); return { t:"The perimeter", tip:`The perimeter goes all the way round: ${MX(p.work)} ${q.ctx.u}.`, dur:2000 }; }
        case "num": { const p = perimOf(q), u = q.ctx.u; return { t:`When ${l} = 10`, tip:`When ${X} = 10 the sides are ${p.a} ${u} and ${p.w} ${u}: the area is ${MX(minus(qAt(q, { [l]:10 })))} ${u}² (${p.a} × ${p.w} = ${p.area} ✓) and the perimeter is ${p.pv} ${u}.`, dur:1900 }; }
        case "grid": {
          const m = r.sx * r.tn, n = r.sn * r.tx;
          return { t:"The grid", tip:`Without the tiles: the same rectangle as a grid. The corner cells multiply to ${MX(cxS(AA * CC, l).replace(l, l + "²"))}, and so do the middle ones (${MX(cxS(m, l) + " × " + pcx(n, l))}): two terms that multiply to ${MX(String(AA * CC))} and add to ${MX(minus(BB))}.`, dur:1900 };
        }
        case "none": { const pT = AA === 1 ? minus(CC) : `${AA} × ${CC < 0 ? "(" + minus(CC) + ")" : CC} = ${minus(AA * CC)}`;
          return { t:"Does it factorise?", tip:`However the strips go, the ones never fill the corner: no two numbers multiply to ${MX(pT)} and add to ${MX(minus(BB))}, so ${A} doesn't make a rectangle with whole-number sides. It doesn't factorise (with whole numbers).`, dur:1900 }; }
      }
      return { t:"", tip:"" };
    }
    if(R.story === "grid"){
      const g = R.g, f = g.f, a = g.a, c = g.c, ga = MX(polyStr([0, 0, a], l)), gc = MX(minus(c));
      const ox = f.tx, on = f.tn;
      switch(id){
        case "take": return { t:"Take out the common factor", tip:`Every term has ${MX(String(K))} in it, so take it out first: ${A} = ${MX(K + "(" + inner(q) + ")")}.`, dur:2000 };
        case "grid": return { t:"The grid", tip:`Put ${K > 1 ? MX(inner(q)) : "the area"} in a grid: ${ga} in one corner, ${gc} in the other. The two middle cells share the ${MX(cxS(g.b, l))}.`, dur:1800 };
        case "corners": return { t:"Multiply the corners", tip:`${ga} × ${gc} = ${MX(polyStr([0, 0, g.ac], l))}. In a grid like this the middle cells multiply to the same, ${MX(polyStr([0, 0, g.ac], l))}.`, dur:1900 };
        case "pairs": {
          const list = g.pairs.map(p => `${MX(pairTxt(p))} → ${minus(p[0] + p[1])}${p[0] + p[1] === g.b ? " ✓" : ""}`).join(", ");
          return { t:"Two numbers", tip:`Pairs that multiply to ${MX(minus(g.ac))}, and what they add to: ${list}. Only ${MX(minus(g.m))} and ${MX(minus(g.n))} add to ${MX(minus(g.b))}.`, dur:2200 };
        }
        case "split": return { t:"Split the middle", tip:`${MX(cxS(g.b, l))} = ${MX(cxS(g.m, l) + " + " + pcx(g.n, l))}: they go in the middle cells.`, dur:1800 };
        case "rows": return { t:"Down the side", tip:`Take out the HCF of each row: ${MX(polyStr([0, g.m, a], l) + " = " + cxS(f.sx, l) + bin(on, l, ox))} and ${MX(polyStr([c, g.n, 0], l) + " = " + minus(f.sn) + bin(on, l, ox))}. Down the side: ${MX(facS(f.sn, l, f.sx))}.`, dur:2300 };
        case "cols": return { t:"Along the top", tip:`Each cell ÷ its row: ${MX(polyStr([0, 0, a], l) + " ÷ " + cxS(f.sx, l) + " = " + cxS(ox, l))} and ${MX(cxS(g.m, l) + " ÷ " + cxS(f.sx, l) + " = " + minus(on))}. Along the top: ${MX(facS(on, l, ox))}.`, dur:2200 };
        case "read": return { t:"Read the sides", tip:`${A} = ${MX(ansStr(q))}.` + (K > 1 ? ` The ${MX(String(K))} taken out first goes in front.` : ""), dur:1700 };
        case "mis": return misText(q);
        case "ans": return { t:`True for every ${X}`, tip:`Expand it to check, or test it with numbers: ${MX(ansStr(q))} gives the same number as ${A} for every value of ${X}.`, dur:2000 };
        case "gside": return { t:"The side goes down the grid", tip:`The area is ${A} and one side is ${side()}: put the side down the grid, ${MX(polyStr([0, 0, a], l))} in the top corner and ${gc} in the bottom one.`, dur:1800 };
        case "c1": return { t:"The first column", tip:`${MX(polyStr([0, 0, a], l) + " ÷ " + cxS(f.sx, l) + " = " + cxS(ox, l))}: the other side starts with ${MX(cxS(ox, l))}.`, dur:1800 };
        case "bl": return { t:"Fill the column", tip:`${MX(fx(f.sn) + " × " + cxS(ox, l) + " = " + cxS(g.n, l))}.`, dur:1600 };
        case "tr": return { t:"The middle cells", tip:`The middle cells add to ${MX(cxS(g.b, l))}, so the other one is ${MX(cxS(g.b, l) + " − " + pcx(g.n, l) + " = " + cxS(g.m, l))}.`, dur:1900 };
        case "c2": return { t:"The second column", tip:`${MX(cxS(g.m, l) + " ÷ " + cxS(f.sx, l) + " = " + minus(on))}: the other side is ${MX(facS(on, l, ox))}.`, dur:1800 };
        case "chk": return { t:"Check the corner", tip:`${MX(minus(f.sn) + " × " + fx(on) + " = " + minus(c))} ✓: it matches the last cell, so nothing is left over.`, dur:1700 };
        case "perim": { const p = perimOf(q); return { t:"The perimeter", tip:`The perimeter goes all the way round: ${MX(p.work)} ${q.ctx.u}.`, dur:2000 }; }
        case "num": { const p = perimOf(q), u = q.ctx.u; return { t:`When ${l} = 10`, tip:`When ${X} = 10 the sides are ${p.a} ${u} and ${p.w} ${u}: the area is ${MX(minus(qAt(q, { [l]:10 })))} ${u}² (${p.a} × ${p.w} = ${p.area} ✓) and the perimeter is ${p.pv} ${u}.`, dur:1900 }; }
      }
      return { t:"", tip:"" };
    }
    /* monic, without the tiles */
    const b = q.b, c = q.c, sd = q.sd, tp = q.tp;
    const top = () => MX(facS(tp, l));
    switch(id){
      case "area": {
        let tip = q.mode === "div" ? `The area is ${A} and one side is ${side()}. Area ÷ one side = the other side: ${piecesTxt(1, b, c, l)}.`
          : `The area is ${A}: ${piecesTxt(1, b, c, l)}. Factorising finds the sides of the rectangle they make.`;
        if(b < 0 || c < 0) tip += " The pink pieces are taken away.";
        return { t:"The area", tip, dur:1900 };
      }
      case "corner": return { t:"The corner", tip:`There is one ${MX(l + "²")}, so it goes in the corner: both sides start with ${X}. ${X} can be any length: drag the end of it.`, dur:1700 };
      case "pairs": {
        const chips = q.pairs.map(p => MX(pairTxt(p))).join(", ");
        const tip = c > 0 ? `The ${R.C} ones make the corner rectangle, so its sides multiply to ${R.C}: ${chips}. Which pair closes the rectangle? Click one to try it.`
          : `The ${R.C} ones are taken away, so the corner's sides multiply to ${minus(c)}: one is negative. ${chips}. Click one to try it.`;
        return { t:"Pairs that make the corner", tip, dur:1300 };
      }
      case "rows": return { t:"Two rows", tip:`The ${X} row is ${MX(`${l}(${facS(tp, l)})`)} and the ${MX(minus(sd))} row is ${MX(`${minus(sd)}(${facS(tp, l)})`)}. Both have ${top()} in them: that's the other side.`, dur:1800 };
      case "read": {
        const tip = q.mode === "div" ? `The other side is ${top()}: ${A} = ${MX(rectStr(q))}.` : `Read the sides: ${side()} down the side and ${top()} along the top. ${A} = ${MX(ansStr(q))}.`;
        return { t:q.mode === "div" ? "The other side" : "Read the sides", tip, dur:1900 };
      }
      case "mis": return misText(q);
      case "ans": return { t:`True for every ${X}`, tip:`Drag ${X} (or press Vary ${X}): the pieces stretch and it's still a rectangle, ${side()} by ${top()}, for every value of ${X}.`, dur:2900 };
      case "grid": return { t:"The grid", tip:`Without the scale: the same area in a grid. The corner multiplies to ${MX(minus(c))} and the two middle pieces add to ${MX(cxS(b, l))}: two numbers that multiply to ${MX(minus(c))} and add to ${MX(minus(b))}.`, dur:1900 };
      case "none": return { t:"Does it factorise?", tip:`No pair of ${MX(minus(c))} gives ${strips(b)}, so ${A} can't make a rectangle with whole-number sides: it doesn't factorise (with whole numbers).`, dur:1900 };
      case "x2": return { t:"The square", tip:`The ${MX(l + "²")} sits on the ${X} of the side: ${MX(l + "² ÷ " + l + " = " + l)}, so the other side starts with ${X}.`, dur:1700 };
      case "qrow": {
        let tip = `The ${MX(minus(sd))} row is ${Math.abs(sd)} high, so along the ${X} it needs ${strips(sd)}: ${MX(`${fx(sd)} × ${l} = ${cxS(sd, l)}`)}.`;
        const zq = R.plan.slots.filter(s => s.r === "h" && s.fill && s.fill.k !== "s").length;
        if(zq) tip += ` There aren't enough, so add ${plural(zq, "zero pair")}: a strip and a taken-away strip make nothing.`;
        return { t:`The ${minus(sd)} row`, tip, dur:2100 };
      }
      case "xrow": return { t:`The ${l} row`, tip:`The ${strips(tp)} left go in the ${X} row: ${MX(`${cxS(tp, l)} ÷ ${l} = ${minus(tp)}`)}. So the other side is ${top()}.`, dur:2000 };
      case "units": return { t:"The corner", tip:`The corner is ${Math.abs(sd)} by ${Math.abs(tp)}: ${MX(`${minus(sd)} × ${fx(tp)} = ${minus(c)}`)}, and there are ${R.C} ${c < 0 ? "taken-away " : ""}ones ✓. Nothing is left over.`, dur:1800 };
      case "perim": { const p = perimOf(q); return { t:"The perimeter", tip:`The perimeter goes all the way round: ${MX(p.work)} ${q.ctx.u}.`, dur:2000 }; }
      case "num": { const p = perimOf(q), u = q.ctx.u; return { t:`When ${l} = 10`, tip:`When ${X} = 10 the sides are ${p.a} ${u} and ${p.w} ${u}: the area is ${MX(minus(qAt(q, { [l]:10 })))} ${u}² (${p.a} × ${p.w} = ${p.area} ✓) and the perimeter is ${p.pv} ${u}.`, dur:1900 }; }
    }
    if(/^t\d+$/.test(id)){ const i = +id.slice(1), p = R.tries[i]; return { t:`Try ${pairTxt([p.tp, p.sd])}`, tip:tryMsg(p, q), dur:2300 }; }
    return { t:"", tip:"" };
  }
  function misText(q){
    const m = S.R.mis, A = MX(areaStr(q)), l = q.l;
    if(!m) return { t:"", tip:"" };
    if(m.kind === "high") return { t:"A tempting mistake", tip:`${MX(m.str)}? It's true (expand it and it's ${A}), but a side still has a common factor, so it isn't fully factorised. ${MX(ansStr(q))} is.`, dur:1800 };
    if(m.kind === "forgot") return { t:"A tempting mistake", tip:`${MX(m.str)}? That's only one of the ${q.k} equal rectangles: leave out the ${MX(String(q.k))} and the area is wrong ✗.`, dur:1800 };
    if(m.kind === "swap") return { t:"A tempting mistake", tip:`${MX(m.str)}? The right numbers in the wrong brackets: expand it and the middle is ${MX(cxS(m.mid, l))}, not ${MX(cxS(q.b, l))} ✗.`, dur:1800 };
    if(m.kind === "sum"){ const ex = MX(polyStr([m.pair[0] * m.pair[1], m.pair[0] + m.pair[1], 1], l));
      return { t:"A tempting mistake", tip:`${MX(m.str)}? Its corner is right (${MX(pairTxt(m.pair) + " = " + minus(q.c))}), but it needs ${strips(m.pair[0] + m.pair[1])} and there are ${strips(q.b)}. Expand it: ${ex} ✗.`, dur:1800 }; }
    if(m.kind === "signs") return { t:"A tempting mistake", tip:`${MX(m.str)}? The signs are the wrong way round: expand it and it's ${MX(polyStr([q.c, -q.b, 1], l))}, with ${MX(cxS(-q.b, l))} in the middle, not ${MX(cxS(q.b, l))} ✗.`, dur:1800 };
    return { t:"", tip:"" };
  }
  const fx2 = w => w.c < 0 ? "(" + mStr(w, true) + ")" : mStr(w, true);


  /* =====================================================================
     THE THING ITSELF: a garden bed, a rug, a pool… The same drawing is on
     the question card and, once the question starts, round the rectangle.
     ===================================================================== */
  function drawArt(p, art, x, y, w, h, op){
    const g = E("g", { opacity:op == null ? 1 : op }, p);
    const R = (ax, ay, aw, ah, at) => E("rect", Object.assign({ x:ax, y:ay, width:Math.max(0, aw), height:Math.max(0, ah) }, at), g);
    const m = Math.min(w, h), b = Math.max(2, m * .07);
    const seeded = (n, f) => { let s = 7; for(let i = 0; i < n; i++){ s = (s * 9301 + 49297) % 233280; f(i, s / 233280); } };
    switch(art){
      case "bed": case "veg": {
        R(x, y, w, h, { fill:"#a16207", rx:3 });
        R(x + b, y + b, w - 2 * b, h - 2 * b, { fill:"#6b4226", rx:2 });
        if(art === "bed"){
          const s = Math.max(16, m / 3), cols = Math.max(1, Math.floor((w - 2 * b) / s)), rows = Math.max(1, Math.floor((h - 2 * b) / s));
          for(let i = 0; i < cols; i++) for(let j = 0; j < rows; j++){
            const cx = x + b + (i + .5) * (w - 2 * b) / cols, cy = y + b + (j + .5) * (h - 2 * b) / rows, r = Math.min(s * .26, 13);
            E("circle", { cx, cy, r, fill:"#22c55e", stroke:"#15803d", "stroke-width":1.2 }, g);
            E("circle", { cx:cx + r * .35, cy:cy - r * .3, r:r * .42, fill:(i + j) % 3 ? "#86efac" : "#f472b6" }, g);
          }
        } else {
          const rows = Math.max(2, Math.floor((h - 2 * b) / Math.max(14, m / 4)));
          for(let j = 0; j < rows; j++){
            const cy = y + b + (j + .5) * (h - 2 * b) / rows, n = Math.max(2, Math.floor((w - 2 * b) / 13));
            for(let i = 0; i < n; i++) E("ellipse", { cx:x + b + (i + .5) * (w - 2 * b) / n, cy, rx:Math.min(5, m * .05), ry:Math.min(3.4, m * .035), fill:"#4ade80", stroke:"#15803d", "stroke-width":.8 }, g);
          }
        }
        return g;
      }
      case "rug": {
        R(x, y, w, h, { fill:"#9f1239", rx:2 });
        R(x + b, y + b, w - 2 * b, h - 2 * b, { fill:"none", stroke:"#fda4af", "stroke-width":Math.max(1.5, b * .35) });
        R(x + 2.1 * b, y + 2.1 * b, w - 4.2 * b, h - 4.2 * b, { fill:"#be123c" });
        const cx = x + w / 2, cy = y + h / 2, dx = (w - 4.2 * b) * .3, dy = (h - 4.2 * b) * .32;
        E("path", { d:`M${cx - dx},${cy} L${cx},${cy - dy} L${cx + dx},${cy} L${cx},${cy + dy} Z`, fill:"#fda4af", opacity:.85 }, g);
        const fr = Math.max(3, m * .05);
        for(let j = 0; j <= 8; j++){ const yy = y + 3 + j * (h - 6) / 8;
          E("line", { x1:x, y1:yy, x2:x - fr, y2:yy, stroke:"#fda4af", "stroke-width":1.2 }, g); E("line", { x1:x + w, y1:yy, x2:x + w + fr, y2:yy, stroke:"#fda4af", "stroke-width":1.2 }, g); }
        return g;
      }
      case "photo": {
        R(x, y, w, h, { fill:"#78350f", rx:2 });
        const ix = x + b, iy = y + b, iw = w - 2 * b, ih = h - 2 * b;
        R(ix, iy, iw, ih, { fill:"#bae6fd" });
        E("circle", { cx:ix + iw * .78, cy:iy + ih * .28, r:Math.min(iw, ih) * .12, fill:"#fde047" }, g);
        E("path", { d:`M${ix},${iy + ih * .72} Q${ix + iw * .3},${iy + ih * .42} ${ix + iw * .58},${iy + ih * .7} T${ix + iw},${iy + ih * .6} L${ix + iw},${iy + ih} L${ix},${iy + ih} Z`, fill:"#4ade80" }, g);
        E("path", { d:`M${ix},${iy + ih * .86} Q${ix + iw * .45},${iy + ih * .7} ${ix + iw},${iy + ih * .84} L${ix + iw},${iy + ih} L${ix},${iy + ih} Z`, fill:"#16a34a" }, g);
        return g;
      }
      case "poster": {
        R(x, y, w, h, { fill:"#fff", stroke:"#cbd5e1", "stroke-width":1.5 });
        R(x, y, w, h * .24, { fill:"#7c3aed" });
        R(x + w * .1, y + h * .06, w * .55, h * .08, { fill:"#ede9fe", rx:2 });
        for(let j = 0; j < 4; j++) R(x + w * .1, y + h * (.36 + j * .14), w * (j === 3 ? .45 : .8), Math.max(2, h * .05), { fill:"#e2e8f0", rx:2 });
        return g;
      }
      case "pave": {
        R(x, y, w, h, { fill:"#e7e5e4", stroke:"#a8a29e", "stroke-width":1.5 });
        const s = Math.max(16, m / 3.2);
        for(let i = 1; i * s < w; i++) E("line", { x1:x + i * s, y1:y, x2:x + i * s, y2:y + h, stroke:"#d6d3d1", "stroke-width":1.4 }, g);
        for(let j = 1; j * s < h; j++){ const off = j % 2 ? s / 2 : 0; E("line", { x1:x, y1:y + j * s, x2:x + w, y2:y + j * s, stroke:"#d6d3d1", "stroke-width":1.4 }, g); }
        seeded(6, (i, r) => E("circle", { cx:x + w * (.1 + .8 * r), cy:y + h * (.15 + .7 * ((r * 7) % 1)), r:Math.max(1.5, m * .02), fill:"#a3e635", opacity:.6 }, g));
        return g;
      }
      case "banner": {
        R(x, y, w, h, { fill:"#2563eb", rx:2 });
        R(x, y + h * .42, w, h * .16, { fill:"#fff", opacity:.9 });
        const st = (cx, cy, r) => { let d = ""; for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1); } E("path", { d:d + "Z", fill:"#fde047" }, g); };
        const r = Math.min(h * .14, w * .06);
        [.15, .5, .85].forEach(fx0 => st(x + w * fx0, y + h * .22, r));
        [.3, .7].forEach(fx0 => st(x + w * fx0, y + h * .8, r));
        return g;
      }
      case "pool": {
        R(x, y, w, h, { fill:"#e0f2fe", rx:3, stroke:"#94a3b8", "stroke-width":1.2 });
        R(x + b, y + b, w - 2 * b, h - 2 * b, { fill:"#38bdf8" });
        const lanes = Math.max(2, Math.round((h - 2 * b) / Math.max(18, m / 3)));
        for(let j = 1; j < lanes; j++){ const yy = y + b + j * (h - 2 * b) / lanes; E("line", { x1:x + b + 4, y1:yy, x2:x + w - b - 4, y2:yy, stroke:"#0369a1", "stroke-width":1.6, "stroke-dasharray":"6 4" }, g); }
        return g;
      }
    }
    R(x, y, w, h, { fill:"#f5f3ff", stroke:"#a78bfa", "stroke-width":1.6, "stroke-dasharray":"7 5", rx:3 });
    return g;
  }
  /* the rectangle's true shape, in units of 1 */
  function shapeOf(q, X){
    if(q.tab === 1){
      if(!q.scale) return { w:1.7, h:1, scale:false };
      const len = (t, x) => Math.abs(t.c) * (degOf(t) ? x : 1);
      return { w:q.ws.reduce((s, w) => s + len(w, X), 0), h:len(q.h, X), scale:true };
    }
    return { w:Math.abs(q.k * q.tx) * X + Math.abs(q.k * q.tn), h:q.sx * X + Math.abs(q.sn), scale:true };
  }
  /* the diagram on the card: the thing, its area, one side and a ? */
  function paintDia(){
    const q = S.q, svg = $("qDia"), fly = $("qDiaFly");
    svg.textContent = ""; fly.textContent = "";
    svg.toggleAttribute("hidden", !q.side);
    if(!q.side) return;
    const VW = 640, VH = 250, fs = 22, real = realCtx(q), u = real ? " " + q.ctx.u : "";
    const sh = shapeOf(q, S.v), sideT = (real ? brk(sideStr(q)) : sideStr(q)) + u;
    const leftW = tw(sideT) * fs + 34, topH = 46, at0 = (real ? "(" + areaStr(q) + ")" + u + "²" : areaStr(q));
    /* the area goes inside the shape, or under it when the shape is too narrow to hold it at a readable size */
    const fit = bh => Math.min((VW - leftW - 26) / sh.w, (VH - topH - bh) / sh.h);
    const inside = (fit(12) * sh.w - 24) / (tw("Area = " + at0) + 2) >= 16;
    const botH = inside ? 12 : 40, s = fit(botH);
    const w = sh.w * s, h = sh.h * s, x = leftW + Math.max(0, (VW - leftW - 26 - w) / 2), y = topH + Math.max(0, (VH - topH - botH - h) / 2);
    svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
    drawArt(svg, q.ctx.art, x, y, w, h);
    E("rect", { id:"qDiaArt", x, y, width:w, height:h, fill:"none" }, svg);
    /* the words are HTML (maths in the maths font), so they scale with the drawing */
    const fo = (fx0, fy0, fw0, fh0, html, cls, size) => {
      const f = E("foreignObject", { x:fx0, y:fy0, width:Math.max(1, fw0), height:Math.max(1, fh0) }, svg);
      const d = document.createElement("div"); d.className = "diaLab " + (cls || ""); d.style.fontSize = size + "px"; d.innerHTML = html; f.appendChild(d);
    };
    const at = (real ? "(" + areaStr(q) + ")" + u + "²" : areaStr(q));
    const UNI = t => t ? `<span class="un">${t.replace(/²/, "<sup>2</sup>")}</span>` : "";
    const atH = real ? MX("(" + areaStr(q) + ")") + UNI(q.ctx.u + "²") : MX(areaStr(q));
    if(inside) fo(x, y, w, h, `<span class="pill">Area = ${atH}</span>`, "", Math.min(fs, (w - 24) / Math.max(4, tw("Area = " + at) + 2)));
    else fo(0, y + h + 4, VW, 34, `<span class="pill">Area = ${atH}</span>`, "", Math.min(19, (VW - 20) / Math.max(4, tw("Area = " + at) + 1.2)));
    const dim = (x1, y1, x2, y2) => { E("line", { x1, y1, x2, y2, stroke:INK, "stroke-width":2 }, svg);
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 7, ny = dx / L * 7;
      [[x1, y1], [x2, y2]].forEach(([a, c]) => E("line", { x1:a - nx, y1:c - ny, x2:a + nx, y2:c + ny, stroke:INK, "stroke-width":2 }, svg)); };
    dim(x - 12, y, x - 12, y + h);
    fo(0, y + h / 2 - fs, x - 22, fs * 2, real ? MX(brk(sideStr(q))) + UNI(q.ctx.u) : MX(sideT), "end", fs);
    dim(x, y - 12, x + w, y - 12);
    fo(x - 60, 0, w + 120, y - 16, `<span class="q">?</span>${real ? UNI(q.ctx.u) : ""}`, "top", fs * 1.05);
    if(!sh.scale) mtext(svg, "not to scale", VW - 6, VH - 8, 13, SOFT, "end", null, { "font-family":"var(--uiFont)", "font-weight":"700" });
    /* the copy that flies to the board */
    const fs2 = E("svg", { viewBox:`0 0 ${w.toFixed(1)} ${h.toFixed(1)}`, preserveAspectRatio:"none", width:"100%", height:"100%" }, fly);
    drawArt(fs2, q.ctx.art, 0, 0, w, h);
  }


  /* =====================================================================
     ALGEBRA TILES (Monic and Non-monic; Settings › Algebra tiles, on).
     The pieces are dragged by hand into one rectangle and locked in with
     Check. A place on the board is kept as [how many x, how many 1], so the
     rectangle still stands when x changes, and Check can test it for every x.
     ===================================================================== */
  const SZ = { sq:{ v:[[1, 0], [1, 0]] }, st:{ v:[[0, 1], [1, 0]], h:[[1, 0], [0, 1]] }, un:{ v:[[0, 1], [0, 1]] } };
  const tsz = (k, o) => SZ[k][o] || SZ[k].v;
  const sAdd = (a, b) => [a[0] + b[0], a[1] + b[1]], sSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const sEq = (a, b) => a[0] === b[0] && a[1] === b[1];
  const sV = (a, X) => a[0] * X + a[1];
  const sK = a => a[0] + "," + a[1];
  const EPS = 1e-6;
  const GROUPS = ["sq", "qn", "sp", "sn", "up", "un"];
  const grpOf = t => t.k === "sq" ? (t.s > 0 ? "sq" : "qn") : t.k === "st" ? (t.s > 0 ? "sp" : "sn") : (t.s > 0 ? "up" : "un");
  const tStory = () => !!(S.R && S.R.story === "tiles");

  function tileInit(q){
    const A = q.k * q.a, B = q.k * q.b, C = q.k * q.c, T = [], pal = S.set.pal !== false;
    /* with the panel (Settings › Choose the tiles, on) the tray starts empty: the class makes the area themselves */
    if(!pal){
      for(let i = 0; i < A; i++) T.push({ id:"q" + i, k:"sq", s:1 });
      for(let i = 0; i < Math.abs(B); i++) T.push({ id:"s" + i, k:"st", s:Math.sign(B) });
      for(let i = 0; i < Math.abs(C); i++) T.push({ id:"u" + i, k:"un", s:Math.sign(C) });
    }
    T.forEach(t => { t.at = null; });
    S.T = { tiles:T, zp:0, nid:0, pal, locked:false, res:null, msg:null, hot:null, ext:null, tk:1, shown:false, palHot:false };
    q.got = null;
  }
  /* ---------------- the panel of tiles to take from ---------------- */
  /* the whole one-letter set, as a times table: 1 and x along the top, x down the side, x² where they meet; then the taken-away set */
  const PAL = [{ k:"un", s:1, pos:"1" }, { k:"st", s:1, o:"h", pos:"xh" }, { k:"st", s:1, o:"v", pos:"xv" }, { k:"sq", s:1, pos:"sq" },
    { k:"un", s:-1, pos:"1" }, { k:"st", s:-1, o:"h", pos:"xh" }, { k:"st", s:-1, o:"v", pos:"xv" }, { k:"sq", s:-1, pos:"sq" }];
  const PXL = 2.8;
  const palOn = () => !!(S.T && S.T.pal);
  const MAXT = 90;
  function newTile(k, s, from){
    const T = S.T, t = { id:"n" + (T.nid++), k, s, at:null };
    if(from) t.d = Object.assign({}, from);
    T.tiles.push(t);
    return t;
  }
  /* how many of each piece: squares, strips, taken-away strips, ones, taken-away ones */
  function tally(list){ const c = { sq:0, qn:0, sp:0, sn:0, up:0, un:0 }; (list || S.T.tiles).forEach(t => { c[grpOf(t)]++; }); return c; }
  const needOf = () => { const q = S.q, A = q.k * q.a, B = q.k * q.b, C = q.k * q.c; return { A, B, C }; };
  function madeArea(){ const c = tally(), n = needOf(); return c.sq - c.qn === n.A && c.sp - c.sn === n.B && c.up - c.un === n.C && S.T.tiles.length > 0; }
  /* what the tiles make, written out (the zero pairs show: x² + 3x − 3x − 9) */
  function tilesExpr(c){
    const l = S.q.l, ts = [];
    if(c.sq) ts.push(Mo(c.sq, { [l]:2 }));
    if(c.qn) ts.push(Mo(-c.qn, { [l]:2 }));
    if(c.sp) ts.push(Mo(c.sp, { [l]:1 }));
    if(c.sn) ts.push(Mo(-c.sn, { [l]:1 }));
    if(c.up) ts.push(Mo(c.up, {}));
    if(c.un) ts.push(Mo(-c.un, {}));
    return ts.length ? sumStr(ts) : "";
  }
  const netExpr = c => polyStr([c.up - c.un, c.sp - c.sn, c.sq - c.qn], S.q.l);
  /* make the tiles exactly these: keep what's there, take more from the panel, put the rest back */
  function ensureT(want, toTray){
    const T = S.T;
    GROUPS.forEach(g => {
      const have = T.tiles.filter(t => grpOf(t) === g).sort((a, b) => (a.at ? 1 : 0) - (b.at ? 1 : 0));
      const n = want[g] || 0;
      if(have.length > n){ const drop = new Set(have.slice(0, have.length - n)); T.tiles = T.tiles.filter(t => !drop.has(t)); }
      const p = PAL.find(x => grpOf(x) === g && x.o !== "h"), from = palT().find(x => x.k === p.k && x.s === p.s && x.o !== "h");
      for(let i = have.length; i < n; i++) newTile(p.k, p.s, from ? { cx:from.cx, cy:from.cy, w:from.w, h:from.h, rot:0 } : null);
    });
    if(toTray) T.tiles.forEach(t => { t.at = null; });
  }
  /* the tiles a rectangle needs (its zero pairs too), or the area's own when it doesn't factorise */
  function capOf(){
    const q = S.q, { A, B, C } = needOf();
    if(!q.fac) return { sq:A, qn:0, sp:Math.max(B, 0), sn:Math.max(-B, 0), up:Math.max(C, 0), un:Math.max(-C, 0) };
    const f = solveFac(), vN = Math.abs(f.tn) * f.sx, vS = Math.sign(f.tn) || 1, hN = f.tx * Math.abs(f.sn), hS = Math.sign(f.sn) || 1;
    return { sq:f.sx * f.tx, qn:0, sp:(vS > 0 ? vN : 0) + (hS > 0 ? hN : 0), sn:(vS < 0 ? vN : 0) + (hS < 0 ? hN : 0), up:Math.max(C, 0), un:Math.max(-C, 0) };
  }
  /* "Show me" on the area step: the area's own tiles, in the tray */
  function makeArea(){
    const { A, B, C } = needOf(), T = S.T;
    ensureT({ sq:A, qn:0, sp:Math.max(B, 0), sn:Math.max(-B, 0), up:Math.max(C, 0), un:Math.max(-C, 0) }, true);
    let n = 0; T.tiles.forEach(t => { t.dl = 40 * n++; t.fd = 480; });
    T.msg = { ok:true, txt:`Here are the tiles for ${MX(areaStr(S.q))}.` }; T.hot = null;
    afterMove();
  }
  /* the panel is HTML (#tilePanel) over the left of the board; where each of its tiles is, in board units */
  let palC = { sig:"", list:[] };
  function palT(){
    const P = G && G.pnl; if(!P) return [];
    const sig = [P.orient, P.w, P.h, Math.round(P.pu * 10), Math.round(P.x), Math.round(P.y), G.W, G.H].join("|");
    if(palC.sig === sig && palC.list.length) return palC.list;
    const svg = $("board"), b = svg.getBoundingClientRect(); if(!b.width) return [];
    const kx = G.W / b.width, ky = G.H / b.height, list = [];
    document.querySelectorAll("#tilePanel .tpTile").forEach(el => {
      const r = el.getBoundingClientRect(); if(!r.width || el.offsetParent === null) return;
      const o = el.dataset.o || "v", w = r.width * kx, h = r.height * ky;
      list.push({ k:el.dataset.k, s:+el.dataset.s, o, cx:(r.left + r.width / 2 - b.left) * kx, cy:(r.top + r.height / 2 - b.top) * ky,
        w:o === "h" ? h : w, h:o === "h" ? w : h, rot:o === "h" ? 90 : 0 });
    });
    if(list.length) palC = { sig, list };
    return list;
  }
  const inPal = (x, y) => { const P = palOn() && G.pnl; return !!(P && x >= P.x - 4 && x <= P.x + P.w + 4 && y >= P.y - 4 && y <= P.y + P.h + 4); };
  /* the panel's size: beside the workspace, or along the top when the board is narrow */
  function panelLayout(W, H){
    if(W < 600){
      const pu = clamp(Math.min((W - 90) / 12.5, 17), 9, 17);
      return { orient:"top", w:W - 16, h:Math.round(pu * PXL + 26), pu, help:false, slider:false };
    }
    /* measured: padding, title and the two sections' frames take 205px; the slider 68 more, the help 73 */
    const h = H - 16, puOf = fx => ((h - fx) / 2 - 6) / (1 + PXL);
    const slider = h >= 330, base = 205 - (slider ? 0 : 68), help = puOf(base + 73) >= 21;
    const pu = clamp(puOf(base + (help ? 73 : 0)), 11, 34);
    return { orient:"side", w:Math.round(Math.max(W < 760 ? 160 : 184, pu * (1 + PXL) + 6 + 18 + 26)), h, pu, help, slider };
  }
  const placedT = () => S.T.tiles.filter(t => t.at);
  const trayT = g => S.T.tiles.filter(t => !t.at && (!g || grpOf(t) === g));
  /* zero pairs: a strip and a taken-away strip, which together are nothing */
  function addZero(){ const T = S.T, i = T.zp++; T.tiles.push({ id:"zp" + i, k:"st", s:1, z:true, at:null }, { id:"zn" + i, k:"st", s:-1, z:true, at:null }); }
  function dropZero(){
    const T = S.T; if(!T.zp) return false;
    const i = --T.zp; T.tiles = T.tiles.filter(t => t.id !== "zp" + i && t.id !== "zn" + i);
    return true;
  }
  function setZero(n){ while(S.T.zp < n) addZero(); while(S.T.zp > n) dropZero(); }
  const needsZero = q => q.tab !== 1 && (q.k * q.b <= 0 || q.c < 0);

  /* ---------------- how big the board must be ---------------- */
  /* the rectangle "Show me" builds: the side given (or the question's own) down the side, k along the top */
  const solveFac = () => { const q = S.q; return { sx:q.sx, sn:q.sn, tx:q.k * q.tx, tn:q.k * q.tn }; };
  function extTarget(){
    const q = S.q, T = S.T, X = G.X;
    const Xr = T.locked && S.step > IDX.build ? S.R.xhi : X;
    let w, h;
    if(q.fac){ const f = solveFac(); w = f.tx * Xr + Math.abs(f.tn); h = f.sx * Xr + Math.abs(f.sn); }
    else { w = Xr + Math.max(...q.pairs.map(p => Math.abs(p[0]))); h = Xr + Math.max(...q.pairs.map(p => Math.abs(p[1]))); }
    let pw = 0, ph = 0;
    placedT().forEach(t => { const [a, b] = tsz(t.k, t.at.o); pw = Math.max(pw, sV(sAdd(t.at.x, a), X)); ph = Math.max(ph, sV(sAdd(t.at.y, b), X)); });
    const grow = T.locked ? 0 : 1.5;
    return { w:Math.max(w + (T.locked ? .4 : 1.2), pw + grow, X + 3), h:Math.max(h + (T.locked ? .4 : 1.2), ph + grow, X + 3) };
  }
  function grpDims(g, n, X, per){
    if(!n) return null;
    if(g === "sq" || g === "qn"){ const d = .3 * (n - 1); return { w:X + d, h:X + d }; }
    if(g === "sp" || g === "sn"){ const p = Math.max(1, Math.min(n, per)), rows = Math.ceil(n / p); return { w:p * 1.15 - .15, h:rows * X + (rows - 1) * .35, per:p }; }
    const hr = clamp(Math.floor(X), 2, 4), cols = Math.ceil(n / hr);
    return { w:cols * 1.12 - .12, h:Math.min(n, hr) * 1.12 - .12, hr };
  }
  /* the tray: its piles, flowed into rows no wider than maxW (units) */
  function flowTray(cnt, X, maxW){
    const per = Math.max(3, Math.min(12, Math.floor((maxW + .15) / 1.15)));
    const items = GROUPS.map(g => ({ g, d:grpDims(g, cnt[g], X, per) })).filter(it => it.d).map(it => ({ g:it.g, d:it.d, w:it.d.w, h:it.d.h, lab:true }));
    const rows = []; let cur = null;
    items.forEach(it => {
      const need = (cur && cur.items.length ? .9 : 0) + it.w;
      if(!cur || (cur.items.length && cur.w + need > maxW)){ cur = { items:[], w:0, h:0, lab:false }; rows.push(cur); }
      const x = cur.w + (cur.items.length ? .9 : 0);
      cur.items.push({ it, x }); cur.w = x + it.w; cur.h = Math.max(cur.h, it.h); cur.lab = cur.lab || it.lab;
    });
    return rows;
  }
  /* the bar along the foot of the workspace: its height at this width (kept, so the board doesn't breathe as messages change) */
  function barHeight(ww){
    const T = S.T, bar = $("tileBar");
    if(bar && !bar.hidden){
      const want = Math.round(ww) + "px";
      if(bar.style.width !== want) bar.style.width = want;
      bar.classList.toggle("narrow", ww < 560);
      const h = bar.offsetHeight;
      if(h){ if(!T.bh || Math.abs((T.bhW || 0) - ww) > 24){ T.bh = h; T.bhW = ww; } else T.bh = Math.max(T.bh, h); }
    }
    return T.bh || 92;
  }
  function geomT(){
    const q = S.q, T = S.T, fs = G.fs, X = G.X, W0 = G.W, H0 = G.H;
    const cnt = {}; GROUPS.forEach(g => { cnt[g] = 0; }); T.tiles.forEach(t => { cnt[grpOf(t)]++; });
    /* with the panel, room is kept for the tiles a rectangle needs, so nothing moves as tiles are taken */
    if(T.pal){ const cap = capOf(); GROUPS.forEach(g => { cnt[g] = Math.max(cnt[g], cap[g]); }); }
    if(!T.ext) T.ext = extTarget();
    const ext = T.ext, tk = T.tk;
    /* the build steps have a layout of their own: the panel of tiles, then the white workspace with its bar along the foot.
       tk takes them away (the panel slides off, the workspace grows to the whole board) once the rectangle is locked in */
    const PL = T.pal ? panelLayout(W0, H0) : null, m = 8 * tk;
    let wx = m, wy = m, ww = W0 - 2 * m, wh = H0 - 2 * m;
    if(PL){ if(PL.orient === "side"){ const s = (PL.w + 8) * tk; wx += s; ww -= s; } else { const s = (PL.h + 8) * tk; wy += s; wh -= s; } }
    G.pnl = PL ? Object.assign({}, PL, PL.orient === "side" ? { x:8 - (1 - tk) * (PL.w + 30), y:8 } : { x:8, y:8 - (1 - tk) * (PL.h + 30) }) : null;
    const barH = barHeight(ww), bh = (barH + fs * .3) * tk;
    G.ws = { x:wx, y:wy, w:ww, h:wh, k:tk };
    G.bar = { x:wx, y:wy + wh - barH, w:ww, h:barH };
    const W = ww, H = wh - bh;
    const r0 = q.fac ? solveFac() : { sx:1, sn:9, tx:1, tn:9 };
    const labW = fs * Math.max(tw(facS(r0.sn, q.l, r0.sx)), tw(facS(r0.tn, q.l, r0.tx)), tw("x + 10")) * 1.06 + fs * 2.2;
    const leftM = labW, rightM = fs * .8, topM = lerp(fs * 3.6, fs * 2.2, tk), botM = lerp(fs * (q.side ? 3.4 : 2.2), fs * .6, tk), pad = fs * .6;
    const labPx = fs * 1.5, gapPx = fs * 1.2, rgap = fs * .5;
    const aW = W - leftM - rightM, aH = H - topM - botM;
    const sumH = rows => rows.reduce((s, r) => s + r.h, 0), sumL = rows => rows.reduce((s, r) => s + (r.lab ? labPx : 0), 0) + Math.max(0, rows.length - 1) * rgap;
    const maxRW = rows => Math.max(0, ...rows.map(r => r.w));
    /* the tray is a shelf drawn at its own smaller scale, below the build area or beside it, so taking tiles never shrinks the build area:
       pick the layout and the biggest tray scale that leave the build area at least 80% of the whole workspace's (else the biggest build area) */
    const uFull = Math.min(aW / ext.w, aH / ext.h), uMin = Math.max(5, fs * .4);
    let pick = null;
    const consider = (right, c, rows) => {
      const trW = maxRW(rows) * c, trH = sumH(rows) * c + sumL(rows);
      if(right ? trH > aH : trW > W - 2 * pad) return;
      const ub = right ? Math.min((aW - gapPx - trW) / ext.w, aH / ext.h) : Math.min(aW / ext.w, (aH - gapPx - trH) / ext.h);
      const good = ub >= uFull * .8;
      if(!pick || (good && !pick.good) || (good === pick.good && (good ? c > pick.ut + .5 || (Math.abs(c - pick.ut) <= .5 && ub > pick.ub) : ub > pick.ub))) pick = { right, ut:c, rows, ub, good };
    };
    for(let c = Math.min(uFull, fs * 2.6); c >= uMin - .01; c -= 1){
      consider(false, c, flowTray(cnt, X, Math.max(4, (W - 2 * pad) / c)));
      [.2, .3, .4].forEach(f => consider(true, c, flowTray(cnt, X, Math.max(3, aW * f / c))));
    }
    if(!pick) pick = { right:false, ut:uMin, rows:flowTray(cnt, X, Math.max(4, (W - 2 * pad) / uMin)), ub:uFull };
    const { right, ut, rows, ub: uB } = pick;
    const u = clamp(lerp(uFull, Math.min(uB, uFull), tk), 6, fs * 3.4);
    G.u = u; G.ut = ut; G.right = right;
    const matW = ext.w * u, matH = ext.h * u, trW = maxRW(rows) * ut, trH = sumH(rows) * ut + sumL(rows);
    let ox, oy, tx0, ty0;
    if(!right){
      ox = leftM + Math.max(0, (aW - matW) / 2);
      oy = topM + Math.max(0, (aH - matH - tk * (gapPx + trH)) * .45);
      tx0 = Math.max(pad, (W - trW) / 2); ty0 = oy + matH + gapPx + (1 - tk) * H * .5;
    } else {
      ox = leftM + Math.max(0, (aW - matW - tk * (gapPx + trW)) / 2);
      oy = topM + Math.max(0, (aH - matH) * .45);
      tx0 = ox + matW + gapPx + (1 - tk) * W * .5; ty0 = topM + Math.max(0, (aH - trH) / 2);
    }
    ox += wx; oy += wy; tx0 += wx; ty0 += wy;
    const grp = {}; let y = ty0;
    rows.forEach(r => {
      const rx0 = right ? tx0 : tx0 + (trW - r.w * ut) / 2;
      r.items.forEach(({ it, x }) => { grp[it.g] = { x:rx0 + x * ut, y, w:it.w * ut, h:it.h * ut, d:it.d }; });
      y += r.h * ut + (r.lab ? labPx : 0) + rgap;
    });
    G.ox = ox; G.oy = oy; G.grp = grp; G.ext = ext;
    G.wsIn = { x0:wx, y0:wy, x1:wx + W, y1:wy + H };
    G.trayBox = right ? { x0:tx0 - fs * .5, y0:wy, x1:wx + ww, y1:wy + wh } : { x0:wx, y0:ty0 - fs * .5, x1:wx + ww, y1:wy + wh };
    if(q.side){ const f = solveFac(); G.frame = { x:ox, y:oy, w:(f.tx * X + Math.abs(f.tn)) * u, h:(f.sx * X + Math.abs(f.sn)) * u }; }
    else G.frame = null;
    G.info = { x:ox + matW / 2, y:oy + matH + fs * 1.6, dy:fs * 2 };
  }

  /* ---------------- where each tile goes ---------------- */
  /* the full step: a side with a common factor regroups into equal rectangles (columns or rows reordered) */
  function regroup(types, g){
    const xs = [], us = [];
    types.forEach((t, i) => (t === "X" ? xs : us).push(i));
    const nx = xs.length / g, nu = us.length / g, order = [];
    for(let k = 0; k < g; k++) order.push(...xs.slice(k * nx, (k + 1) * nx), ...us.slice(k * nu, (k + 1) * nu));
    const start = [], pos = [[0, 0]], grp = [];
    order.forEach((old, ni) => { start[old] = pos[ni]; grp[old] = Math.floor(ni / (nx + nu)); pos.push(sAdd(pos[ni], types[old] === "X" ? [1, 0] : [0, 1])); });
    return { start, grp, per:nx + nu, nx, nu, g };
  }
  function permOn(){ const T = S.T; return !!(T.res && IDX.full != null && S.step >= IDX.full && curId() !== "grid"); }
  /* a common factor (tab 1): the top still has a factor in common, so the rectangle is cut into that many equal
     pieces and they stack, one under the other: 2 rows of 6x + 9 become 6 rows of 2x + 3 */
  const stackOn = () => { const T = S.T; return !!(S.q.tab === 1 && T.res && T.res.pc && permOn()); };
  function placeOf(t){
    const T = S.T, res = T.res;
    let x = t.at.x, y = t.at.y;
    if(stackOn()){
      const pc = res.pc, c = res.colOf[t.id], k = pc.grp[c], H = sSub(res.by[res.by.length - 1], res.by[0]);
      x = sAdd(res.bx[0], sSub(pc.start[c], [pc.nx * k, pc.nu * k]));
      y = sAdd(y, [H[0] * k, H[1] * k]);
      return { x, y, k };
    }
    if(res && permOn()){
      const pc = res.pc, pr = res.pr, x0 = res.bx[0], y0 = res.by[0];
      if(pc) x = sAdd(x0, pc.start[res.colOf[t.id]]);
      if(pr) y = sAdd(y0, pr.start[res.rowOf[t.id]]);
    }
    return { x, y };
  }
  /* the pieces move a group at a time when they stack (and when they go back) */
  const T1STACK = t => !!(S.T && S.T.res && S.T.res.pc);
  function tileTarget(t){
    const X = G.X, u = G.u;
    const big = X * u, one = u;
    const dims = t.k === "sq" ? [big, big] : t.k === "st" ? [one, big] : [one, one];
    if(t.at){
      const p = placeOf(t), [w, h] = tsz(t.k, t.at.o);
      if(p.k != null) t.sk = p.k;
      if(S.q.tab === 1 && T1STACK(t)){ t.dl = (t.sk || 0) * 170; t.fd = 650; }
      const x0 = G.ox + sV(p.x, X) * u, y0 = G.oy + sV(p.y, X) * u, W0 = sV(w, X) * u, H0 = sV(h, X) * u;
      return { cx:x0 + W0 / 2, cy:y0 + H0 / 2, w:dims[0], h:dims[1], rot:t.at.o === "h" ? 90 : 0, key:"m" + sK(p.x) + "|" + sK(p.y) + t.at.o };
    }
    const g = grpOf(t), gp = G.grp[g], ut = G.ut || u;
    if(!gp) return { cx:-99, cy:-99, w:dims[0], h:dims[1], rot:0, key:"x" };
    const k = ut / u; dims[0] *= k; dims[1] *= k;
    const list = trayT(g), i = Math.max(0, list.indexOf(t)), d = gp.d;
    let dx, dy;
    if(g === "sq" || g === "qn"){ dx = i * .3; dy = i * .3; }
    else if(g === "sp" || g === "sn"){ dx = (i % d.per) * 1.15; dy = Math.floor(i / d.per) * (X + .35); }
    else { dx = Math.floor(i / d.hr) * 1.12; dy = (i % d.hr) * 1.12; }
    return { cx:gp.x + dx * ut + dims[0] / 2, cy:gp.y + dy * ut + dims[1] / 2, w:dims[0], h:dims[1], rot:0, key:"t" + g + i };
  }
  function animTile(t, tg, now){
    if(t.key !== tg.key){
      if(t.d && !reduceMotion) t.an = { from:Object.assign({}, t.d), t0:now, dur:t.fd || 380, delay:t.dl || 0 };
      t.key = tg.key; t.fd = 0; t.dl = 0;
    }
    let d = tg;
    if(t.an){
      const p = (now - t.an.t0 - t.an.delay) / t.an.dur;
      if(p >= 1) t.an = null;
      else {
        const e = ease(clamp(p, 0, 1)), f = t.an.from;
        d = { cx:lerp(f.cx, tg.cx, e), cy:lerp(f.cy, tg.cy, e), w:lerp(f.w, tg.w, e), h:lerp(f.h, tg.h, e), rot:lerp(f.rot, tg.rot, e), lift:p > 0 && p < 1 };
        S.T.busy = true;
      }
    }
    t.d = d;
    return d;
  }

  /* ---------------- snapping ---------------- */
  function overlapsT(x, y, w, h, P, X){
    const ax = sV(x, X), ay = sV(y, X), aw = sV(w, X), ah = sV(h, X);
    return P.some(p => { const [pw, ph] = tsz(p.k, p.at.o), bx = sV(p.at.x, X), by = sV(p.at.y, X);
      return ax < bx + sV(pw, X) - EPS && bx < ax + aw - EPS && ay < by + sV(ph, X) - EPS && by < ay + ah - EPS; });
  }
  /* the nearest free place that touches the corner, an edge or another piece */
  function snapT(t, o, wcx, wcy, lim){
    const X = G.X, u = G.u, [w, h] = tsz(t.k, o), P = S.T.tiles.filter(p => p.at && p !== t);
    const seen = new Set(), C = [];
    const add = (x, y) => {
      if(x[0] < 0 || x[1] < 0 || y[0] < 0 || y[1] < 0) return;
      const k = sK(x) + "|" + sK(y); if(seen.has(k)) return; seen.add(k);
      const cx = G.ox + (sV(x, X) + sV(w, X) / 2) * u, cy = G.oy + (sV(y, X) + sV(h, X) / 2) * u;
      C.push({ x, y, o, d:Math.hypot(cx - wcx, cy - wcy), cx, cy });
    };
    add([0, 0], [0, 0]);
    P.forEach(p => {
      const [pw, ph] = tsz(p.k, p.at.o), x1 = sAdd(p.at.x, pw), y1 = sAdd(p.at.y, ph);
      add(x1, p.at.y); add(x1, sSub(y1, h)); add(p.at.x, y1); add(sSub(x1, w), y1);
      add(sSub(p.at.x, w), p.at.y); add(p.at.x, sSub(p.at.y, h));
      add(x1, [0, 0]); add([0, 0], y1);
    });
    C.sort((a, b) => a.d - b.d);
    const L = lim || Math.max(u * 1.8, 30);
    for(const c of C){
      if(c.d > L) break;
      if(overlapsT(c.x, c.y, w, h, P, X)) continue;
      const pw = sV(w, X) * u, ph = sV(h, X) * u;
      const B = G.wsIn || { x1:G.W, y1:G.H };
      if(c.cx + pw / 2 > B.x1 + 2 || c.cy + ph / 2 > B.y1 + 2) continue;
      return c;
    }
    return null;
  }

  /* ---------------- the grid the pieces make ---------------- */
  function gridOf(P, X, full){
    const xs = new Map(), ys = new Map();
    P.forEach(t => { const [w, h] = tsz(t.k, t.at.o); xs.set(sK(t.at.x), t.at.x); xs.set(sK(sAdd(t.at.x, w)), sAdd(t.at.x, w)); ys.set(sK(t.at.y), t.at.y); ys.set(sK(sAdd(t.at.y, h)), sAdd(t.at.y, h)); });
    const ord = m => [...m.values()].sort((a, b) => sV(a, X) - sV(b, X));
    const bx = ord(xs), by = ord(ys);
    const types = arr => { const out = []; for(let i = 0; i + 1 < arr.length; i++){ const d = sSub(arr[i + 1], arr[i]); if(sEq(d, [1, 0])) out.push("X"); else if(sEq(d, [0, 1])) out.push("U"); else return null; } return out; };
    const cols = types(bx), rows = types(by);
    if(!cols || !rows) return null;
    const ci = new Map(bx.map((a, i) => [sK(a), i])), ri = new Map(by.map((a, i) => [sK(a), i]));
    const colOf = {}, rowOf = {}, occ = new Set(), bad = [];
    P.forEach(t => {
      const [w, h] = tsz(t.k, t.at.o), c = ci.get(sK(t.at.x)), r = ri.get(sK(t.at.y));
      if(c == null || r == null || sK(bx[c + 1]) !== sK(sAdd(t.at.x, w)) || sK(by[r + 1]) !== sK(sAdd(t.at.y, h))){ bad.push(t); return; }
      colOf[t.id] = c; rowOf[t.id] = r; occ.add(c + "," + r);
    });
    if(bad.length) return { bad };
    return { bx, by, cols, rows, colOf, rowOf, occ };
  }
  const say = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
  function trayWords(left){
    const c = { sq:0, qn:0, sp:0, sn:0, up:0, un:0 }; left.forEach(t => { c[grpOf(t)]++; });
    const ws = []; if(c.sq) ws.push(say(c.sq, "square")); if(c.qn) ws.push(say(c.qn, "taken-away square")); if(c.sp) ws.push(say(c.sp, "strip")); if(c.sn) ws.push(say(c.sn, "taken-away strip"));
    if(c.up) ws.push(say(c.up, "one")); if(c.un) ws.push(say(c.un, "taken-away one"));
    return ws.length > 1 ? ws.slice(0, -1).join(", ") + " and " + ws[ws.length - 1] : ws[0];
  }
  /* Check: is it one rectangle, are the signs right, is it the side given? */
  function checkT(silent){
    const q = S.q, T = S.T, X = G.X, l = q.l;
    const fail = (txt, hot) => { if(!silent){ T.msg = { txt, ok:false }; T.hot = hot && hot.length ? new Set(hot.map(t => t.id)) : null; } return null; };
    const left = trayT();
    if(T.pal && !T.tiles.length) return fail("Take tiles from the panel: click a tile to take one, or drag it onto the board.");
    if(left.length) return fail(T.pal ? `${left.length === 1 ? "The tile" : "The tiles"} ringed in red ${left.length === 1 ? "is" : "are"} still in the tray: put ${left.length === 1 ? "it" : "them"} on the board, or drag ${left.length === 1 ? "it" : "any you don't need"} back to the panel.`
      : `Use every piece: ${trayWords(left)} ${left.length === 1 ? "is" : "are"} still in the tray.`, left);
    const P = T.tiles;
    if(!P.length) return fail("Drag the pieces onto the board.");
    if(T.pal && !madeArea()){ const c = tally(); return fail(`Your tiles make ${MX(netExpr(c))}, but the area is ${MX(areaStr(q))}. Take tiles from the panel, or drag some back to it.`); }
    const g = gridOf(P, X);
    const area = Xv => P.reduce((s, t) => { const [w, h] = tsz(t.k, t.at.o); return s + sV(w, Xv) * sV(h, Xv); }, 0);
    if(g && !g.bad){
      const W0 = Xv => sV(g.bx[g.bx.length - 1], Xv) - sV(g.bx[0], Xv), H0 = Xv => sV(g.by[g.by.length - 1], Xv) - sV(g.by[0], Xv);
      if([X, X + .731].some(Xv => Math.abs(area(Xv) - W0(Xv) * H0(Xv)) > 1e-6)) return fail("Not a rectangle yet: fill the gaps and square off the corners.");
    } else {
      /* not lined up: a gap, or a piece across a row */
      return fail(g && g.bad ? "Not a rectangle yet: line the pieces up in rows and columns." : "Not a rectangle yet: fill the gaps and square off the corners.", g && g.bad);
    }
    const { cols, rows, colOf, rowOf } = g;
    /* every square in these rectangles is positive: a taken-away one only ever comes with a square to cancel it */
    const qn = P.filter(t => t.k === "sq" && t.s < 0);
    if(qn.length) return fail(`No rectangle here needs a taken-away ${MX(l + "²")}: every ${MX(l + "²")} square in it is positive. Drag the ${MX("−" + l + "²")} back to the panel${tally().sq > needOf().A ? ", with a square to cancel it" : ""}.`, qn);
    const cS = cols.map(() => 0), rS = rows.map(() => 0);
    for(const t of P){
      if(t.k !== "st") continue;
      const c = colOf[t.id], r = rowOf[t.id];
      if(cols[c] === "U"){
        if(cS[c] && cS[c] !== t.s) return fail("One column has a strip and a taken-away strip: they cancel. Every strip in a column must be the same colour.", P.filter(p => p.k === "st" && colOf[p.id] === c));
        cS[c] = t.s;
      } else {
        if(rS[r] && rS[r] !== t.s) return fail("One row has a strip and a taken-away strip: they cancel. Every strip in a row must be the same colour.", P.filter(p => p.k === "st" && rowOf[p.id] === r));
        rS[r] = t.s;
      }
    }
    /* a column (or row) with no strips in it takes its sign from the ones: there are no squares, so no x rows */
    for(const t of P){
      if(t.k !== "un") continue;
      const c = colOf[t.id], r = rowOf[t.id];
      if(!cS[c] && rS[r]) cS[c] = t.s * rS[r];
      else if(cS[c] && !rS[r]) rS[r] = t.s * cS[c];
      else if(!cS[c] && !rS[r]){ cS[c] = t.s; rS[r] = 1; }
    }
    const uc = cols.map((c, i) => c === "U" ? cS[i] : 0).filter(Boolean), ur = rows.map((c, i) => c === "U" ? rS[i] : 0).filter(Boolean);
    if(new Set(uc).size > 1 || new Set(ur).size > 1){
      const odd = new Set(uc).size > 1 ? P.filter(p => p.k === "st" && cols[colOf[p.id]] === "U" && cS[colOf[p.id]] < 0) : P.filter(p => p.k === "st" && rows[rowOf[p.id]] === "U" && rS[rowOf[p.id]] < 0);
      return fail("A strip and a taken-away strip side by side make nothing: that's a zero pair this rectangle doesn't need.", odd);
    }
    const badU = P.filter(t => t.k === "un" && t.s !== cS[colOf[t.id]] * rS[rowOf[t.id]]);
    if(badU.length){
      const want = cS[colOf[badU[0].id]] * rS[rowOf[badU[0].id]];
      return fail(want < 0 ? "Those ones should be taken away: a strip times a taken-away strip is taken away." : "Those ones should be positive: two taken-aways multiply to a positive.", badU);
    }
    const nXc = cols.filter(c => c === "X").length, nXr = rows.filter(c => c === "X").length;
    const f = { k:1, sx:nXr, sn:(ur[0] || 1) * (rows.length - nXr), tx:nXc, tn:(uc[0] || 1) * (cols.length - nXc) };
    if(q.side && !(f.sx === q.sx && f.sn === q.sn)){
      const sS = facS(q.sn, l, q.sx);
      if(f.tx === q.sx && f.tn === q.sn) return fail(`It's a rectangle, but ${MX(sS)} runs along the top: turn it round so the side given goes down the left.`);
      return fail(`It's a rectangle, but its height is ${MX(facS(f.sn, l, f.sx))}: build it ${MX(sS)} high, on the side given.`);
    }
    const res = Object.assign(g, { f, cS, rS });
    /* a common factor goes down the side: a rectangle built the other way round is turned when it's locked in */
    if(q.tab === 1 && !monoSide(f)){ res.turn = true; return res; }
    const g1 = gcd(f.sx, f.sn), g2 = gcd(f.tx, f.tn);
    res.pr = g1 > 1 ? regroup(rows, g1) : null;
    res.pc = g2 > 1 ? regroup(cols, g2) : null;
    return res;
  }
  function lockT(res, how){
    const q = S.q, T = S.T, l = q.l;
    if(res.turn){
      T.tiles.forEach(t => { if(!t.at) return; t.at = { x:t.at.y, y:t.at.x, o:t.k === "st" ? (t.at.o === "h" ? "v" : "h") : "v" }; t.dl = 0; t.fd = 620; });
      res = checkT(true);
      if(!res || res.turn) return;
      how = "turned";
    }
    T.locked = true; T.res = res; T.hot = null; q.got = res.f;
    const sS = MX(facS(res.f.sn, l, res.f.sx)), tS = MX(facS(res.f.tn, l, res.f.tx));
    T.msg = { ok:true, txt:HIDE("lock:" + (how === "turned" ? "turned" : how), (how === "shown" ? "Here's one way: " : "✓ ") + (sameBr(res.f) ? `a square, ${sS} by ${sS}.` : `a rectangle, ${sS} by ${tS}.`)
      + (how === "shown" ? "" : how === "turned" ? " Turned round so the common factor goes down the side, and locked in." : " Locked in.")) };
    T.shown = how === "shown";
    onLock();
  }
  function unlockT(){
    const T = S.T; if(!T || !T.locked) return;
    T.locked = false; T.res = null; T.shown = false; S.q.got = null; T.msg = null;
    onLock();
  }
  /* "Show me": the pieces fly into a rectangle that works */
  function solveT(){
    const q = S.q, T = S.T;
    if(!q.fac) return false;
    const f = solveFac();
    const vN = Math.abs(f.tn) * f.sx, vS = Math.sign(f.tn) || 1, hN = f.tx * Math.abs(f.sn), hS = Math.sign(f.sn) || 1;
    const pos = (vS > 0 ? vN : 0) + (hS > 0 ? hN : 0), neg = (vS < 0 ? vN : 0) + (hS < 0 ? hN : 0), C = q.k * q.c;
    if(T.pal) ensureT({ sq:f.sx * f.tx, qn:0, sp:pos, sn:neg, up:Math.max(C, 0), un:Math.max(-C, 0) });
    else setZero(pos - Math.max(q.k * q.b, 0));
    const cum = n => { const out = [[0, 0]]; n.forEach(t => out.push(sAdd(out[out.length - 1], t === "X" ? [1, 0] : [0, 1]))); return out; };
    const cols = [...Array(f.tx).fill("X"), ...Array(Math.abs(f.tn)).fill("U")], rows = [...Array(f.sx).fill("X"), ...Array(Math.abs(f.sn)).fill("U")];
    const bx = cum(cols), by = cum(rows);
    const pool = { sq:T.tiles.filter(t => t.k === "sq" && t.s > 0), sp:T.tiles.filter(t => t.k === "st" && t.s > 0), sn:T.tiles.filter(t => t.k === "st" && t.s < 0), un:T.tiles.filter(t => t.k === "un") };
    [pool.sp, pool.sn].forEach(a => a.sort((p, r) => (p.z ? 1 : 0) - (r.z ? 1 : 0)));
    let n = 0;
    const put = (t, c, r, o, base, step) => { if(!t) return; t.at = { x:bx[c], y:by[r], o }; t.dl = base + step * n++; t.fd = 560; };
    T.tiles.forEach(t => { t.at = null; });
    rows.forEach((rt, r) => cols.forEach((ct, c) => {
      if(rt === "X" && ct === "X"){ n = 0; put(pool.sq.shift(), c, r, "v", 0, 0); }
    }));
    n = 0;
    rows.forEach((rt, r) => cols.forEach((ct, c) => {
      if(rt === "X" && ct === "U") put((vS > 0 ? pool.sp : pool.sn).shift(), c, r, "v", 140, 45);
      if(rt === "U" && ct === "X") put((hS > 0 ? pool.sp : pool.sn).shift(), c, r, "h", 140, 45);
    }));
    const base = 160 + 45 * n; n = 0;
    rows.forEach((rt, r) => cols.forEach((ct, c) => { if(rt === "U" && ct === "U") put(pool.un.shift(), c, r, "v", base, 28); }));
    const res = checkT(true);
    if(!res) return false;
    lockT(res, "shown");
    return true;
  }
  /* the corner: ones into every empty one-by-one cell, in reading order */
  function fillOnes(max){
    const q = S.q, T = S.T, X = G.X, left = trayT().filter(t => t.k === "un");
    if(!left.length) return;
    const P = placedT(), g = P.length ? gridOf(P, X) : null;
    if(!g || g.bad){ T.msg = { txt:"Line the strips up first: the ones go in the corner they make.", ok:null }; return; }
    const cells = [];
    g.rows.forEach((rt, r) => g.cols.forEach((ct, c) => { if(rt === "U" && ct === "U" && !g.occ.has(c + "," + r)) cells.push([c, r]); }));
    if(!cells.length){ T.msg = { txt:"There's no corner for the ones yet: put strips along two sides of the squares first.", ok:null }; return; }
    let n = 0;
    cells.slice(0, Math.min(max || 99, left.length)).forEach(([c, r], i) => { const t = left[i]; t.at = { x:g.bx[c], y:g.by[r], o:"v" }; t.dl = 30 * n++; t.fd = 360; });
    const rem = left.length - n;
    T.msg = rem && !max ? { txt:`The corner is full: ${say(rem, "one")} ${rem === 1 ? "doesn't" : "don't"} fit.`, ok:null } : null;
    T.hot = null;
    afterMove();
  }
  function clearT(){ const T = S.T; if(T.pal) T.tiles = []; else { T.tiles.forEach(t => { t.at = null; t.dl = 0; }); setZero(0); } T.msg = null; T.hot = null; unlockT(); afterMove(); }
  /* a move made on the board: from the pieces step, it's now the building step */
  function afterMove(){
    const T = S.T;
    T.sel = null;
    if(!T.locked){ T.ext = T.ext || extTarget(); }
    if(curId() === "area" && IDX.build != null && placedT().length){ S.tw = null; S.from = null; S.step = IDX.build; S.pr = 1; }
    paintBar(); wake();
  }

  /* ---------------- the bar along the foot of the workspace ---------------- */
  const ICO = {
    tip:'<svg class="tbIco" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9.2v4.9" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="10" cy="6.2" r="1.25" fill="currentColor"/></svg>',
    ok:'<svg class="tbIco" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="M5.8 10.4l2.8 2.8 5.6-6.1" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bad:'<svg class="tbIco" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="M10 5.4v5.6" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/><circle cx="10" cy="14.3" r="1.35" fill="#fff"/></svg>'
  };
  ICO.warn = ICO.bad;
  /* what to do next, when Check has nothing to say */
  function barNote(){
    const T = S.T, id = curId();
    if(T.locked) return null;
    if(id === "area"){
      if(!T.pal) return { st:"tip", txt:"Drag the pieces onto the board to start building." };
      if(!T.tiles.length) return { st:"tip", txt:"Take the tiles for the area from the panel: click a tile, or drag it onto the board." };
      if(madeArea()) return { st:"ok", txt:"These tiles make the area. Now drag them into one rectangle." };
      return { st:"tip", txt:"Keep taking tiles until Your tiles shows the area." };
    }
    if(T.pal && !madeArea()) return { st:"tip", txt:"Your tiles don't make the area yet: take more from the panel, or drag some back to it." };
    const q = S.q, l = q.l;
    const zp = needsZero(q) && q.k * q.c < 0 ? (T.pal ? ` Not enough strips to close it? Take a ${MX(l)} and a ${MX("−" + l)} from the panel: together they make nothing.`
      : " Not enough strips to close it? Add a zero pair: a strip and a taken-away strip make nothing.") : "";
    return { st:"tip", txt:"Drag every tile into one rectangle, then press Check." + zp };
  }
  let msgSig = "";
  function paintBar(){
    const bar = $("tileBar"), q = S.q, T = S.T;
    const on = tStory() && S.step > 0 && ["area", "build"].includes(curId());
    bar.hidden = !on;
    $("app").classList.toggle("building", on);
    paintPanel(on);
    if(!on){ msgSig = ""; return; }
    const L = T.locked, id = curId(), placed = placedT().length;
    $("tbCheck").hidden = L || id !== "build"; $("tbAgain").hidden = !L;
    $("tbFill").hidden = L || !placed || !trayT().some(t => t.k === "un");
    $("tbClear").hidden = L || (T.pal ? !T.tiles.length : !placed && !T.zp);
    $("tbZero").hidden = L || T.pal || !needsZero(q);
    $("tbZn").textContent = T.zp; $("tbZm").disabled = !T.zp;
    /* what the tiles make so far */
    const sum = $("tbSum"); sum.hidden = !T.pal || L;
    if(T.pal && !L){
      const c = tally(), ex = tilesExpr(c), net = netExpr(c), ok = madeArea();
      const html = !T.tiles.length ? `<span class="tbLab">Your tiles</span><span class="tbNone">none yet</span>`
        : `<span class="tbLab">Your tiles</span><span class="mx">${mh(ex)}</span>` + (ex !== net ? `<span class="mx">${mh("= " + net)}</span>` : "") + (ok ? `<b class="tbOk">✓ the area</b>` : "");
      if(sum.dataset.sig !== html){ sum.innerHTML = html; sum.dataset.sig = html; }
      sum.classList.toggle("ok", ok);
    }
    /* the message: what Check found, or what to do next */
    const M = T.msg ? { st:T.msg.ok === true ? "ok" : T.msg.ok === false ? "bad" : "warn", txt:T.msg.txt, own:true } : barNote();
    const box = $("tbMsg"), html = M ? ICO[M.st] + `<span class="tbTxt">${M.txt}</span>` : "", sig = (M ? M.st : "") + html;
    if(sig !== msgSig){
      const fresh = !!(M && M.own && msgSig);
      msgSig = sig; box.innerHTML = html; box.className = "tbMsg tmsg " + (M ? M.st : "tip");
      if(fresh && !reduceMotion){ box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop"); }
    }
    /* a longer message makes the bar taller: lay the board out again so nothing sits under it */
    if(bar.offsetHeight > (T.bh || 0) + 1) wake();
  }
  /* ---------------- the panel of tiles ---------------- */
  let panSig = "";
  function tileBtn(p, l){
    const kk = p.k === "sq" ? "k2" : p.k === "st" ? "k1" : "k0", neg = p.s < 0;
    const nm = (neg ? "−" : "") + (p.k === "sq" ? LV(l) + "²" : p.k === "st" ? LV(l) : "1"), plain = (neg ? "−" : "") + (p.k === "sq" ? l + "²" : p.k === "st" ? l : "1");
    const how = p.k === "st" ? (p.o === "h" ? " (lying down)" : " (standing up)") : "";
    return `<button type="button" class="tpTile ${kk}${neg ? " neg" : ""}" data-k="${p.k}" data-s="${p.s}" data-o="${p.o || "v"}" data-pos="${p.pos}" aria-label="Take a ${neg ? "taken-away " : ""}tile: ${plain}${how}" title="${plain}${how}: click to take one, or drag it onto the board"><span class="tpShape"><span class="tpName">${nm}</span></span></button>`;
  }
  function paintPanel(on){
    const P = $("tilePanel"), T = S.T, pn = G && G.pnl;
    const show = !!(tStory() && S.step > 0 && T && T.pal && pn && (on || T.tk > .02));
    if(P.hidden === show) P.hidden = !show;
    if(!show) return;
    const l = S.q.l, sig = l + "|" + pn.orient + "|" + pn.help + "|" + pn.slider;
    if(sig !== panSig){
      panSig = sig; palC.sig = "";
      $("tpPos").innerHTML = PAL.filter(p => p.s > 0).map(p => tileBtn(p, l)).join("");
      $("tpNeg").innerHTML = PAL.filter(p => p.s < 0).map(p => tileBtn(p, l)).join("");
      $("tpXL").innerHTML = mi(l);
      P.classList.toggle("top", pn.orient === "top"); P.classList.toggle("noHelp", !pn.help); P.classList.toggle("noX", !pn.slider);
    }
    const px = v => Math.round(v) + "px";
    P.style.left = px(pn.x); P.style.top = px(pn.y); P.style.width = px(pn.w); P.style.height = pn.orient === "top" ? px(pn.h) : ""; P.style.maxHeight = px(pn.h);
    P.style.setProperty("--pu", pn.pu.toFixed(1) + "px"); P.style.setProperty("--pxl", PXL);
    P.style.opacity = (tileLayerOp() * clamp(T.tk * 1.4 - .4, 0, 1)).toFixed(3);
    P.classList.toggle("hot", !!(T.palHot && S.td && S.td.moved));
    P.classList.toggle("off", !on || T.locked);
    const sl = $("tpX");
    if(document.activeElement !== sl){ sl.min = S.R.xlo; sl.max = S.R.xhi; sl.step = "any"; sl.value = S.probe.on && S.probe.val != null ? S.probe.val : S.v; }
    sl.disabled = !!S.probe.on;
  }
  /* a tile taken from the panel: it starts where its button is */
  function palFrom(el){
    const svg = $("board"), b = svg.getBoundingClientRect(), r = el.getBoundingClientRect(), kx = G.W / b.width, ky = G.H / b.height, o = el.dataset.o || "v";
    const w = r.width * kx, h = r.height * ky;
    return { cx:(r.left + r.width / 2 - b.left) * kx, cy:(r.top + r.height / 2 - b.top) * ky, w:o === "h" ? h : w, h:o === "h" ? w : h, rot:o === "h" ? 90 : 0, k:el.dataset.k, s:+el.dataset.s, o };
  }
  function tooMany(){ const T = S.T; if(T.tiles.length < MAXT) return false; T.msg = { txt:"That's plenty of tiles: drag some back to the panel.", ok:null }; paintBar(); return true; }
  function palStart(el, x, y){
    if(!canBuild() || tooMany()) return false;
    const p = palFrom(el), t = newTile(p.k, p.s, { cx:p.cx, cy:p.cy, w:p.w, h:p.h, rot:p.rot });
    S.td = { t, sx:x, sy:y, moved:false, o:p.o, fx:.5, fy:.5, cand:null, disp:Object.assign({}, t.d), was:null, fromPal:true };
    return true;
  }
  /* from the keyboard: Enter or Space on a panel tile puts one in the tray */
  function palTake(el){
    if(!canBuild() || tooMany()) return;
    const p = palFrom(el); newTile(p.k, p.s, { cx:p.cx, cy:p.cy, w:p.w, h:p.h, rot:p.rot });
    S.T.msg = null; S.T.hot = null; afterMove();
  }
  /* the workspace: a white board on a soft grey surround, while the rectangle is being built */
  function drawWorkspace(svg){
    const w = G.ws, T = S.T; if(!w || !T) return;
    const op = tileLayerOp() * clamp(T.tk * 1.25 - .25, 0, 1);
    if(op < .01) return;
    const g = E("g", { opacity:op.toFixed(3) }, svg);
    E("rect", { x:0, y:0, width:G.W, height:G.H, rx:16, fill:"#eef2f7" }, g);
    E("rect", { x:w.x, y:w.y, width:w.w, height:w.h, rx:14, fill:"#fff", stroke:"#d6dee9", "stroke-width":1.2 }, g);
  }

  /* ---------------- drawing ---------------- */
  function tileLayerOp(){
    const id = curId(), k = S.step;
    if(k === 0) return 0;
    if(id === "area" && S.from == null) return ease(seg(S.pr, .15, .6));
    if(id === "grid") return 1 - ease(seg(S.pr, 0, .4));
    return 1;
  }
  function drawTiles(svg){
    const T = S.T, now = performance.now();
    T.busy = false;
    G.tl = [];
    const op = tileLayerOp();
    if(op < .01){ T.tiles.forEach(t => { const tg = tileTarget(t); t.key = tg.key; t.d = tg; t.an = null; }); return; }
    const g = E("g", { opacity:op.toFixed(3) }, svg);
    const fs = G.fs, td = S.td && S.td.moved ? S.td : null;
    const dragSet = new Set(td ? (td.group ? td.group.map(m => m.id) : [td.t.id]) : []), sel = T.sel;
    /* the piece being dragged goes on the layer above the panel, so it never slides underneath it */
    const top = E("g", { opacity:op.toFixed(3) }, $("boardTop"));
    const order = T.tiles.filter(t => t.at && !dragSet.has(t.id)).concat(T.tiles.filter(t => !t.at && !dragSet.has(t.id))).concat(T.tiles.filter(t => dragSet.has(t.id)));
    /* where a dragged piece would land */
    if(S.td && S.td.moved && S.td.cand){
      const c = S.td.cand, [w, h] = tsz(S.td.t.k, c.o), X = G.X, u = G.u;
      E("rect", { x:G.ox + sV(c.x, X) * u, y:G.oy + sV(c.y, X) * u, width:sV(w, X) * u, height:sV(h, X) * u, rx:3, fill:"rgba(37,99,235,.10)", stroke:BLUE, "stroke-width":2, "stroke-dasharray":"6 4" }, g);
    }
    order.forEach(t => {
      let d;
      if(dragSet.has(t.id)){ d = td.group ? td.gd[t.id] : td.disp; t.d = d; t.key = null; }
      else d = animTile(t, tileTarget(t), now);
      const gg = E("g", { transform:`translate(${d.cx.toFixed(1)},${d.cy.toFixed(1)}) rotate(${(d.rot || 0).toFixed(1)})`, "data-tile":t.id, "data-tray":t.at ? null : "1" }, dragSet.has(t.id) ? top : g);
      const lifted = dragSet.has(t.id) || d.lift;
      if(sel && sel.has(t.id)) E("rect", { x:-d.w / 2 - 3, y:-d.h / 2 - 3, width:d.w + 6, height:d.h + 6, rx:5, fill:"rgba(37,99,235,.12)", stroke:"#2563eb", "stroke-width":2.2, "stroke-dasharray":"5 3" }, gg);
      if(lifted) E("rect", { x:-d.w / 2 + 3, y:-d.h / 2 + 5, width:d.w, height:d.h, rx:3, fill:"rgba(15,23,42,.18)" }, gg);
      const kk = t.k === "sq" ? "k2" : t.k === "st" ? "k1" : "k0";
      const hot = T.hot && T.hot.has(t.id);
      E("rect", { x:-d.w / 2, y:-d.h / 2, width:Math.max(0, d.w), height:Math.max(0, d.h), rx:t.k === "un" ? 1.6 : 2.6,
        fill:t.s < 0 ? "url(#hatch)" : FILL[kk], stroke:hot ? RED : t.s < 0 ? PINK : STROKE[kk], "stroke-width":hot ? 3 : t.k === "un" ? 1.2 : 1.6 }, gg);
      if(t.z) E("rect", { x:-d.w / 2 + 1.8, y:-d.h / 2 + 1.8, width:Math.max(0, d.w - 3.6), height:Math.max(0, d.h - 3.6), rx:2, fill:"none", stroke:"#fff", "stroke-width":1.3, "stroke-dasharray":"2.5 2" }, gg);
      if(t.k === "sq" && d.w > fs * 2.4){
        const sz = Math.min(fs * 1.2, d.w * .3);
        if(t.s < 0) E("rect", { x:-sz * 1.05, y:-sz * .6, width:sz * 2.1, height:sz * 1.2, rx:sz * .3, fill:"#fff", stroke:"#fbcfe8", "stroke-width":.8 }, gg);
        mtext(gg, (t.s < 0 ? "−" : "") + S.q.l + "²", 0, 0, sz, t.s < 0 ? PINKD : TEXT.k2, "middle", null, { "font-weight":"700" });
      }
      const sw = (d.rot || 0) > 45 ? [d.h, d.w] : [d.w, d.h];
      G.tl.push({ t, x0:d.cx - sw[0] / 2, x1:d.cx + sw[0] / 2, y0:d.cy - sw[1] / 2, y1:d.cy + sw[1] / 2 });
    });
    const mq = S.mq;
    if(mq && mq.moved) E("rect", { x:Math.min(mq.sx, mq.x), y:Math.min(mq.sy, mq.y), width:Math.abs(mq.x - mq.sx), height:Math.abs(mq.y - mq.sy), rx:3, fill:"rgba(37,99,235,.10)", stroke:"#2563eb", "stroke-width":1.6, "stroke-dasharray":"6 4" }, top);
    if(T.busy) wake();
  }

  /* ---------------- dragging the pieces ---------------- */
  const canBuild = () => tStory() && !S.T.locked && ["area", "build"].includes(curId()) && S.step > 0;
  function tileHit(x, y){
    if(!G || !G.tl) return null;
    for(let i = G.tl.length - 1; i >= 0; i--){ const r = G.tl[i]; if(x >= r.x0 - 2 && x <= r.x1 + 2 && y >= r.y0 - 2 && y <= r.y1 + 2) return r.t; }
    return null;
  }
  function tDown(x, y){
    if(!canBuild()) return false;
    const t = tileHit(x, y), T = S.T;
    if(!t){
      /* empty space inside the workspace: drag a box round tiles to select them */
      const B = G.wsIn;
      if(!B || x < B.x0 || x > B.x1 || y < B.y0 || y > B.y1 || hitHandle(x, y) >= 0) return false;
      S.mq = { sx:x, sy:y, x, y, moved:false, base:ev_shift ? new Set(T.sel || []) : new Set() };
      return true;
    }
    if(T.sel && T.sel.has(t.id) && T.sel.size > 1){
      const ms = T.tiles.filter(m => T.sel.has(m.id)), g = { gs:{}, gd:{}, go:{} };
      ms.forEach(m => { const d0 = m.d || tileTarget(m); g.gs[m.id] = Object.assign({}, d0); g.gd[m.id] = Object.assign({}, d0); g.go[m.id] = m.at ? m.at.o : "v"; });
      S.td = Object.assign({ t, group:ms, sx:x, sy:y, moved:false, cand:null, disp:Object.assign({}, g.gd[t.id]), was:t.at }, g);
      return true;
    }
    T.sel = null;
    const d = t.d || tileTarget(t), o = t.at ? t.at.o : "v";
    const W0 = o === "h" ? d.h : d.w, H0 = o === "h" ? d.w : d.h;
    S.td = { t, sx:x, sy:y, moved:false, o, fx:clamp((x - (d.cx - W0 / 2)) / W0, 0, 1), fy:clamp((y - (d.cy - H0 / 2)) / H0, 0, 1), cand:null,
      disp:Object.assign({}, d), was:t.at };
    return true;
  }
  let ev_shift = false; const setShift = v => { ev_shift = !!v; };
  /* the selection box */
  function mqMove(x, y){
    const m = S.mq, T = S.T; if(!m) return;
    if(!m.moved && Math.hypot(x - m.sx, y - m.sy) < 5) return;
    m.moved = true; m.x = x; m.y = y;
    const x0 = Math.min(m.sx, x), x1 = Math.max(m.sx, x), y0 = Math.min(m.sy, y), y1 = Math.max(m.sy, y);
    const hit = new Set(m.base);
    (G.tl || []).forEach(r => { if(r.x1 >= x0 && r.x0 <= x1 && r.y1 >= y0 && r.y0 <= y1) hit.add(r.t.id); });
    T.sel = hit.size ? hit : null;
    wake();
  }
  function mqUp(){
    const m = S.mq; S.mq = null; if(!m) return;
    if(!m.moved && !m.base.size) S.T.sel = null;
    const n = S.T.sel ? S.T.sel.size : 0;
    if(n > 1){ S.T.msg = { txt:`${n} tiles selected: drag them together, or press Delete to put them back in the panel.`, ok:null }; }
    paintBar(); wake();
  }
  /* a selected group dropped: back to the panel, to the tray, or each tile to the nearest place it fits */
  function dropGroup(td, x, y){
    const T = S.T, u = G.u, ms = td.group.filter(t => T.tiles.includes(t));
    if(inPal(x, y)){ const s = new Set(ms); T.tiles = T.tiles.filter(t => !s.has(t)); T.sel = null; T.msg = null; T.hot = null; afterMove(); return; }
    const inTray = G.trayBox && x >= G.trayBox.x0 && y >= G.trayBox.y0;
    const info = ms.map(t => ({ t, d:Object.assign({}, td.gd[t.id]), o:td.go[t.id] }));
    ms.forEach(t => { t.d = Object.assign({}, td.gd[t.id]); t.key = null; t.at = null; t.fd = 300; t.dl = 0; });
    let miss = 0;
    if(!inTray){
      info.sort((a, b) => (a.d.cx + a.d.cy) - (b.d.cx + b.d.cy));
      info.forEach(({ t, d, o }) => {
        let best = null;
        (t.k === "st" ? [o, o === "v" ? "h" : "v"] : ["v"]).forEach(oo => { const c = snapT(t, oo, d.cx, d.cy, Math.max(u * 2.5, 40)); if(c && (!best || c.d < best.d)) best = c; });
        if(best){ t.at = { x:best.x, y:best.y, o:best.o }; t.fd = 240; } else miss++;
      });
    }
    T.msg = miss && !inTray ? { txt:`${miss} ${miss === 1 ? "tile didn't" : "tiles didn't"} fit there and went back to the tray.`, ok:null } : null;
    T.hot = null; afterMove();
    T.sel = new Set(ms.map(t => t.id));
  }
  function groupMove(x, y){
    const td = S.td, T = S.T;
    if(!td.moved && Math.hypot(x - td.sx, y - td.sy) < 5) return;
    td.moved = true;
    const dx = x - td.sx, dy = y - td.sy;
    td.group.forEach(m => { const s = td.gs[m.id]; td.gd[m.id] = { cx:s.cx + dx, cy:s.cy + dy, w:s.w, h:s.h, rot:s.rot || 0, lift:true }; });
    td.disp = td.gd[td.t.id];
    T.palHot = inPal(x, y);
    wake();
  }
  function tMove(x, y){
    const td = S.td; if(!td) return;
    if(td.group){ groupMove(x, y); return; }
    if(!td.moved && Math.hypot(x - td.sx, y - td.sy) < 5) return;
    td.moved = true;
    const t = td.t, X = G.X, u = G.u;
    const want = o => {
      const [w, h] = tsz(t.k, o), W0 = sV(w, X) * u, H0 = sV(h, X) * u;
      const fx = o === td.o ? td.fx : td.fy, fy = o === td.o ? td.fy : td.fx;
      return [x - fx * W0 + W0 / 2, y - fy * H0 + H0 / 2];
    };
    let best = null;
    (t.k === "st" ? ["v", "h"] : ["v"]).forEach(o => { const [cx, cy] = want(o), c = snapT(t, o, cx, cy); if(c && (!best || c.d < best.d)) best = c; });
    const inTray = G.trayBox && x >= G.trayBox.x0 && y >= G.trayBox.y0, onPal = inPal(x, y);
    td.cand = inTray || onPal ? null : best;
    if(S.T.palHot !== onPal){ S.T.palHot = onPal; }
    if(best && best.o !== td.o && t.k === "st"){ const f = td.fx; td.fx = td.fy; td.fy = f; td.o = best.o; }
    const [cx, cy] = want(td.o), big = X * u;
    const dims = t.k === "sq" ? [big, big] : t.k === "st" ? [u, big] : [u, u];
    const rot0 = td.disp.rot || 0, rot1 = td.o === "h" ? 90 : 0;
    td.disp = { cx, cy, w:dims[0], h:dims[1], rot:Math.abs(rot1 - rot0) < 2 ? rot1 : lerp(rot0, rot1, .35), lift:true };
    if(Math.abs(td.disp.rot - rot1) > .5) wake();
    wake();
  }
  function tUp(x, y){
    const td = S.td; if(!td) return;
    S.td = null;
    const t = td.t, T = S.T;
    T.palHot = false;
    if(td.group){ if(td.moved) dropGroup(td, x, y); else wake(); return; }
    if(!td.moved){
      if(td.fromPal){ T.msg = null; T.hot = null; afterMove(); return; }
      if(!t.at && t.k === "un"){ fillOnes(1); return; }
      wake(); return;
    }
    if(inPal(x, y)){ T.tiles = T.tiles.filter(p => p !== t); T.msg = null; T.hot = null; afterMove(); return; }
    const inTray = G.trayBox && x >= G.trayBox.x0 && y >= G.trayBox.y0;
    t.d = td.disp; t.key = null;
    if(td.cand && !inTray){ t.at = { x:td.cand.x, y:td.cand.y, o:td.cand.o }; t.fd = 220; }
    else { t.at = null; t.fd = 320; }
    T.msg = null; T.hot = null;
    afterMove();
  }
  function tDbl(x, y){
    if(!canBuild()) return false;
    const t = tileHit(x, y); if(!t || !t.at) return false;
    t.at = null; t.fd = 320; S.T.msg = null; S.T.hot = null; afterMove();
    return true;
  }

  /* =====================================================================
     THE BOARD. Every step is a scene: a map of sprites (a piece, a tile, a
     label...) by id. A frame blends the scene before with the scene of this
     step, so a step is a pure function of the step and its progress, and
     Back plays it in reverse.
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const tw = s => [...String(s)].reduce((a, ch) => a + (ch === "‹" || ch === "›" ? 0 : ch === " " ? .27 : /[mw]/.test(ch) ? .8 : /[a-z]/.test(ch) ? .52 : SUPC.includes(ch) ? .36 : ch === "+" || ch === "−" || ch === "=" || ch === "×" || ch === "÷" ? .62 : ch === "(" || ch === ")" ? .33 : ch === "·" ? .3 : /[A-Z]/.test(ch) ? .66 : ch === "✓" || ch === "✗" ? .7 : .55), 0);
  /* text with every letter in italics and real superscripts */
  function mtext(p, str, x, y, size, fill, anchor, op, extra){
    const t = E("text", Object.assign({ x:(+x).toFixed(1), y:(+y).toFixed(1), "font-size":size.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op }, extra || {}), p);
    let up = 0;
    if(extra && extra["font-family"] === "var(--uiFont)"){ t.removeAttribute("font-family"); t.style.fontFamily = "var(--uiFont)"; t.textContent = String(str); return t; }
    if(!extra || !(+extra["font-weight"] >= 800)) t.classList.add("mt");
    /* ‹…› marks words set upright (a unit, m or cm) */
    String(str).split(/(‹[^›]*›|[a-z]|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/).forEach(s => {
      if(!s) return;
      const at = {};
      if(/^‹/.test(s)){ s = s.slice(1, -1); at["font-family"] = null; at.style = "font-family:var(--uiFont);font-weight:700"; }
      else if(/^[a-z]$/.test(s)){ if(MALPHA) s = mathItalic(s); else at["font-style"] = "italic"; }
      if(/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(s)){ at["font-size"] = (size * .64).toFixed(1); at.dy = (-size * .38).toFixed(1); up = size * .38; s = unsup(s); }
      else if(up){ at.dy = up.toFixed(1); up = 0; }
      const sp = E("tspan", at, t); sp.textContent = s;
    });
    return t;
  }
  function braceD(x1, x2, y, h){
    const m = (x1 + x2) / 2, q = Math.min(Math.abs(h), (x2 - x1) / 4), hy = y + h * .5;
    return `M${x1},${y} Q${x1},${hy} ${x1 + q},${hy} L${m - q},${hy} Q${m},${hy} ${m},${y + h} Q${m},${hy} ${m + q},${hy} L${x2 - q},${hy} Q${x2},${hy} ${x2},${y}`;
  }
  function vbraceD(y1, y2, x, w){
    const m = (y1 + y2) / 2, q = Math.min(Math.abs(w), (y2 - y1) / 4), hx = x + w * .5;
    return `M${x},${y1} Q${hx},${y1} ${hx},${y1 + q} L${hx},${m - q} Q${hx},${m} ${x + w},${m} Q${hx},${m} ${hx},${m + q} L${hx},${y2 - q} Q${hx},${y2} ${x},${y2}`;
  }
  const FILL = { k0:"#fde68a", k1:"#bfdbfe", k2:"#ddd6fe" };
  const STROKE = { k0:"#d97706", k1:"#2563eb", k2:"#7c3aed" };
  const TEXT = { k0:"#92400e", k1:"#1e3a8a", k2:"#4c1d95" };
  const PINK = "#db2777", PINKD = "#9d174d", INK = "#0f172a", SOFT = "#94a3b8", GREEN = "#15803d", RED = "#dc2626", AMBER = "#d97706", BLUE = "#2563eb", ORANGE = "#ea580c";
  const TPAL = {
    num:{ f:"#fde68a", s:"#d97706", t:"#92400e" }, neg:{ f:"#fce7f3", s:"#db2777", t:"#9d174d" }, one:{ f:"#f1f5f9", s:"#94a3b8", t:"#475569" },
    l0:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" }, l1:{ f:"#99f6e4", s:"#0d9488", t:"#134e4a" }, l2:{ f:"#bfdbfe", s:"#2563eb", t:"#1e3a8a" }
  };
  const tPal = k => k === "-1" ? TPAL.neg : k === "1" ? TPAL.one : /^\d+$/.test(k) ? TPAL.num : (TPAL["l" + Math.min(2, Math.max(0, (S.q.L || [S.q.l]).indexOf(k)))] || TPAL.l2);

  /* x breathes as the square lands ("it can be any length") and at the end ("and it's still a rectangle") */
  function breath(){
    if(reduceMotion || S.drag || S.vary || S.probe.on || S.probe.w > .01 || !S.R) return 0;
    const bump = (t, a, b) => { const s = seg(t, a, b); return s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0; };
    const id = curId();
    let p = 0;
    if(id === "corner" || id === "x2") p = bump(S.pr, .62, 1);
    else if(id === "ans" || (id === "rect" && S.q.scale)) p = bump(S.pr, .4, .98);
    if(!p) return 0;
    const lo = S.R.xlo, hi = S.R.xhi, v = S.sh;
    const to = v > (lo + hi) / 2 ? Math.max(lo, v * .7) : Math.min(hi, v * 1.3);
    return (to - v) * p;
  }
  const vNow = () => clamp(S.sh + breath(), S.R ? S.R.xlo : 2, S.R ? S.R.xhi : 7);

  /* =====================================================================
     GEOMETRY
     ===================================================================== */
  let G = null;
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const fs = clamp(Math.min(W / 46, H / 26), 11, 20) * fz;
    G = { W, H, fs, X:vNow(), hd:[], chips:[] };
    if(S.R.story === "tiles") geomT(); else if(S.q.tab === 1) geom1(); else if(S.R.story === "grid") geomG(); else geomQ();
  }
  const hRows = x => clamp(Math.floor(x), 2, 6);
  function geomQ(){
    const q = S.q, R = S.R, fs = G.fs, W = G.W, H = G.H, xh = R.xhi, X = G.X;
    const K = R.K, P = R.P, Q = R.Q, A = R.A, C = R.C, Z = R.Z;
    const chips = q.mode === "tries" || q.mode === "fit";
    const chipW = chips ? fs * Math.max(5.6, Math.max(...q.pairs.map(p => tw(pairTxt(p) + " → −12"))) * .95 + 2.4) : 0;
    const chipSpan = chips ? fs * 1.1 + chipW : 0;
    const labS = Math.max(tw(q.l + " − " + Math.max(Q, 1)), tw(q.l + " + " + Math.max(Q, 1))) * fs * 1.1;
    const leftM = fs * 2.5 + labS, rightM = fs * 1.1;
    const topM = fs * 3.3;
    const rectW = x => K * (x + P) + (K - 1) * 1.6, rectH = x => x + Q;
    const nS = K * A, nZ = 2 * Z * K, nU = K * C;
    const pileW = x => K * x + (K - 1) * .35 + (nS ? .9 + nS * 1.08 : 0) + (nZ ? .7 + nZ * 1.08 : 0) + (nU ? .9 + Math.ceil(nU / hRows(x)) : 0);
    const grpOne = x => x + (A ? .5 + A * 1.08 : 0) + (Z ? .5 + 2 * Z * 1.08 : 0) + (C ? .5 + Math.ceil(C / hRows(x)) : 0);
    const grpW = x => K > 1 ? K * grpOne(x) + (K - 1) * 1.4 + .9 : 0;
    const trayW = x => Math.max(pileW(x), grpW(x));
    /* the tray goes under the rectangle, or beside it when that draws everything bigger */
    const gapB = fs * 2.1, botB = fs * 1.7;
    const uB = Math.min((W - leftM - rightM - chipSpan) / rectW(xh), (W - fs * 1.2) / trayW(xh), (H - topM - gapB - botB) / (rectH(xh) + xh));
    const gapR = fs * 1.5, botR = fs * 3.2;
    const uR = Math.min((W - leftM - rightM - chipSpan - gapR) / (rectW(xh) + trayW(xh)), (H - topM - botR) / Math.max(rectH(xh), xh + 1.8));
    const right = uR > uB * 1.06;
    const u = Math.max(3, right ? uR : uB);
    const span = rectW(xh) * u + chipSpan + (right ? gapR + trayW(xh) * u : 0);
    const blockH = right ? Math.max(rectH(xh), xh + 1.8) * u : (rectH(xh) + xh) * u + gapB;
    const ox = leftM + Math.max(0, (W - leftM - rightM - span) / 2);
    const oy = topM + Math.max(0, H - topM - (right ? botR : botB) - blockH) * .42;
    const chipX = ox + rectW(xh) * u + fs * 1.1;
    let ty, trX0, trX1;
    if(right){ trX0 = ox + rectW(xh) * u + chipSpan + gapR; trX1 = trX0 + trayW(xh) * u; ty = oy; }
    else { trX0 = 0; trX1 = W; ty = oy + rectH(xh) * u + gapB; }
    Object.assign(G, { u, ox, oy, ty, K, chipX, chipW, chips, right });
    G.frame = q.side ? { x:ox, y:oy, w:(X + Math.abs(q.tp || 0)) * u, h:(X + Math.abs(q.sd || 0)) * u } : null;
    G.cox = k => ox + k * (X + P + 1.6) * u;
    /* where notes about the whole rectangle go */
    G.info = right ? { x:(trX0 + trX1) / 2, y:oy + fs * 1.2, dy:fs * 2.2 } : { x:ox + rectW(X) * u / 2, y:oy + rectH(X) * u + fs * 2.9, dy:fs * 2 };
    /* tray: a pile by kind, or one group per copy */
    const pw = pileW(X) * u, px0 = (trX0 + trX1 - pw) / 2;
    const xsq = k => px0 + (k * (X + .35) + X / 2) * u;
    const xs0 = px0 + (K * X + (K - 1) * .35 + .9) * u;
    const xz0 = xs0 + (nS * 1.08 + (nZ ? .7 : 0)) * u;
    const xu0 = xz0 + (nZ ? nZ * 1.08 : 0) * u + (nU ? .9 * u : 0);
    const hu = hRows(X);
    G.pile = {
      sq:k => ({ cx:xsq(k), cy:ty + X * u / 2 }),
      st:i => ({ cx:xs0 + (i * 1.08 + .5) * u, cy:ty + X * u / 2 }),
      z:i => ({ cx:xz0 + (i * 1.08 + .5) * u, cy:ty + X * u / 2 }),
      un:n => ({ cx:xu0 + (Math.floor(n / hu) + .5) * u, cy:ty + (n % hu + .5) * u }),
      lab:{ sq:{ x:px0 + (K * X + (K - 1) * .35) * u / 2 }, st:{ x:xs0 + nS * 1.08 * u / 2 }, un:{ x:xu0 + Math.ceil(nU / hu) * u / 2 }, y:ty + X * u + fs * .95 }
    };
    if(K > 1){
      const gw = grpOne(X), tot = K * gw + (K - 1) * 1.4, g0 = (trX0 + trX1 - tot * u) / 2;
      const gx = g => g0 + g * (gw + 1.4) * u;
      G.grp = {
        x:gx, w:gw * u,
        sq:g => ({ cx:gx(g) + X * u / 2, cy:ty + X * u / 2 }),
        st:(g, i) => ({ cx:gx(g) + (X + .5 + i * 1.08 + .5) * u, cy:ty + X * u / 2 }),
        z:(g, i) => ({ cx:gx(g) + (X + (A ? .5 + A * 1.08 : 0) + .5 + i * 1.08 + .5) * u, cy:ty + X * u / 2 }),
        un:(g, n) => ({ cx:gx(g) + (X + (A ? .5 + A * 1.08 : 0) + (Z ? .5 + 2 * Z * 1.08 : 0) + .5 + Math.floor(n / hu) + .5) * u, cy:ty + (n % hu + .5) * u })
      };
    }
  }
  function geom1(){
    const q = S.q, R = S.R, fs = G.fs, W = G.W, H = G.H, X = G.X, xh = R.xhi, tm = R.tm, n = q.ts.length;
    const stacked = W < H * 1.3;
    const LW = stacked ? W : W * (q.scale ? .5 : .54), LH = stacked ? H * .52 : H;
    const nmax = Math.max(...tm.map(r => r.base.length + r.extra.length), tilesOf(q.h).length);
    const hs = mStr(q.h, true);
    const labEm = Math.max(...q.ts.map(t => tw(mStr(t, true) + " ÷ " + fx2(q.h))), tw(q.div ? "One side" : "HCF"));
    const wEm = Math.max(...q.ws.map(w => tw("= " + mStr(w, true))), tw("= " + hs));
    const tsW = (LW - fs * 1.2) / (labEm * .78 * 1.2 + 1 + nmax * 1.16 + .6 + wEm * .78 * 1.12);
    const tsH = (LH - fs * 1.4) / (n * 1.75 + 2.6);
    const ts = clamp(Math.min(tsW, tsH), 15, 48), fl = ts * .78;
    const pad = fs * .6, Lx = pad + labEm * fl * 1.2, tx0 = Lx + .95 * ts;
    const top = (LH - (n * 1.75 + 2.6) * ts) / 2;
    const hbY = Math.max(pad, top) + ts * .9;
    const rowY = i => hbY + ts * 2.25 + i * ts * 1.75;
    Object.assign(G, { ts, fl, Lx, tx0, hbY, rowY, stacked, slot:j => tx0 + (j + .5) * ts * 1.16, gap:.55 * ts });
    /* the rectangle, to scale or as a grid */
    const RX0 = stacked ? 0 : LW + fs * .6, RY0 = stacked ? LH : 0, RW = stacked ? W : W - RX0, RH = stacked ? H - LH : H;
    G.R0 = { x:RX0, y:RY0, w:RW, h:RH };
    const sideW = tw(hs) * fs * 1.08 + fs * 1.3;
    if(q.scale){
      const len = (t, x) => Math.abs(t.c) * (degOf(t) ? x : 1);
      const hU = x => len(q.h, x), wU = x => q.ws.reduce((s, w) => s + len(w, x), 0);
      const u = Math.max(3, Math.min((RW - sideW - fs * 1.2) / wU(xh), (RH - fs * 3 - fs * 3.2) / hU(xh)));
      const rx = RX0 + sideW + Math.max(0, (RW - sideW - fs * .6 - wU(xh) * u) / 2);
      const ry = RY0 + fs * 2.9 + Math.max(0, (RH - fs * 6.1 - hU(xh) * u) * .35);
      const xs = []; let acc = 0; q.ws.forEach(w => { xs.push(acc); acc += len(w, X); });
      Object.assign(G, { u, rx, ry, hPx:hU(X) * u, wPx:wU(X) * u, wx:xs.map(a => rx + a * u), wlen:q.ws.map(w => len(w, X) * u) });
      G.frame = { x:rx, y:ry, w:wU(X) * u, h:hU(X) * u };
    } else {
      const shW = Math.max(fs * 3.4, tw(hs) * fs * 1.3 + fs * 1.2);
      const cw = clamp((RW - shW - fs * 2) / n, fs * 3.2, fs * 7.5), ch = clamp(RH * .3, fs * 2.6, fs * 4.4);
      const gx = RX0 + shW + Math.max(fs * .3, (RW - shW - n * cw) / 2), gy = RY0 + fs * 3 + Math.max(0, (RH - fs * 6.4 - ch) * .4);
      Object.assign(G, { gx, gy, cw, ch, shW });
      G.frame = { x:gx, y:gy, w:n * cw, h:ch };
    }
  }

  /* =====================================================================
     SCENES
     ===================================================================== */
  const put = (m, o) => { m.set(o.id, o); return o; };
  const piece = (t, id, pos, extra) => Object.assign({ t, id, z:2 }, pos, extra || {});
  function sceneOf(k){
    if(k <= 0 || !ST[k]) return new Map();
    const id = ST[k].id;
    return S.R.story === "tiles" ? sceneT(id) : S.q.tab === 1 ? scene1(id) : S.R.story === "grid" ? sceneG(id) : sceneQ(id);
  }

  /* ---------------- quadratics ---------------- */
  const AFTER = (id, list) => list.includes(id);
  function sceneQ(id){
    const m = new Map(), q = S.q, R = S.R, K = R.K, u = G.u, X = G.X, fs = G.fs, oy = G.oy, l = q.l;
    const stOrder = ST.map(s => s.id), at = stOrder.indexOf(id), past = nm => IDX[nm] != null && at >= IDX[nm];
    const flipped = q.k < 0 && !past("flip");
    const fs1 = flipped ? -1 : 1, suf = flipped ? "f" : "";
    const grouped = K > 1 && past("share");
    const sb = Math.sign(q.b) || 1, sc = Math.sign(q.c);
    /* the arrangement on show */
    let plan = null, tri = -1;
    if(/^t\d+$/.test(id)){ tri = +id.slice(1); plan = R.tries[tri]; }
    else if(id === "none"){ tri = R.tries.length - 1; plan = R.tries[tri]; }
    else if(q.mode !== "tries" || past("rows")) plan = R.plan;
    const dv = q.mode === "div";
    const sqIn = dv ? past("x2") : past("corner");
    /* div: which rows are filled yet */
    const rowOn = r => !dv ? !!plan && (q.mode === "tries" ? tri >= 0 || past("rows") : past(q.mode === "cfx" ? "fitx" : "fit"))
      : r === "h" ? past("qrow") : past("xrow");
    const unitsIn = dv ? past("units") : !!plan && rowOn("v");
    const zeroBorn = dv ? (plan && plan.slots.some(s => s.r === "h" && s.fill && s.fill.k !== "s") ? past("qrow") : past("xrow")) : rowOn("v");
    const slotPos = (g, sl) => sl.r === "v" ? { cx:G.cox(g) + (X + sl.j + .5) * u, cy:oy + X * u / 2, w:u, h:X * u, rot:0 }
      : { cx:G.cox(g) + X * u / 2, cy:oy + (X + sl.j + .5) * u, w:u, h:X * u, rot:90 };
    const trayStrip = (g, i) => grouped ? G.grp.st(g, i) : G.pile.st(g * R.A + i);
    const trayZero = (g, i) => grouped ? G.grp.z(g, i) : G.pile.z(g * 2 * R.Z + i);
    const trayUnit = (g, n) => grouped ? G.grp.un(g, n) : G.pile.un(g * R.C + n);
    const traySq = g => grouped ? G.grp.sq(g) : G.pile.sq(g);
    if(q.side && G.frame) put(m, { t:"frame", id:"fr", x:G.frame.x, y:G.frame.y, w:G.frame.w, h:G.frame.h, art:q.ctx.art, z:0, fw:[.28, .36] });
    for(let g = 0; g < K; g++){
      /* the square */
      const sp = sqIn ? { cx:G.cox(g) + X * u / 2, cy:oy + X * u / 2 } : traySq(g);
      put(m, piece("sq", "q" + g + suf, sp, { w:X * u, h:X * u, k:"k2", neg:fs1 < 0, lab:"x²", w0:[.05 + .2 * g / K, .6 + .2 * g / K] }));
      /* the strips there are */
      for(let i = 0; i < R.A; i++){
        let pos = trayStrip(g, i), hl = null;
        const sl = plan && plan.dest[i];
        if(sl && rowOn(sl.r)) pos = slotPos(g, sl);
        else if(plan && !plan.ok && (tri >= 0) && !sl) hl = "spare";
        const n0 = R.A ? i / R.A : 0;
        put(m, piece("st", `s${g}_${i}${suf}`, Object.assign({ w:u, h:X * u, rot:0 }, pos), { k:"k1", neg:sb * fs1 < 0, hl, w0:[.08 + .42 * n0, .5 + .42 * n0] }));
      }
      /* zero pairs */
      if(plan && plan.z && zeroBorn){
        ["zp", "zn"].forEach((kz, a) => {
          for(let i = 0; i < plan.z; i++){
            const sl = plan.slots.find(s => s.fill && s.fill.k === kz && s.fill.i === i);
            const born = trayZero(g, 2 * i + a);
            const pos = sl && rowOn(sl.r) ? slotPos(g, sl) : Object.assign({ w:u, h:X * u, rot:0 }, born);
            put(m, piece("st", `${kz}${g}_${i}`, pos, { k:"k1", neg:kz === "zn", zero:true, from:Object.assign({ w:u, h:X * u, rot:0 }, born),
              w0:[.55 + .1 * i / plan.z, .95], fw:[.42, .58] }));
          }
        });
      }
      /* the ones */
      const cw = plan ? Math.abs(plan.tp) : 0;
      for(let n = 0; n < R.C; n++){
        const pos = unitsIn && cw ? { cx:G.cox(g) + (X + n % cw + .5) * u, cy:oy + (X + Math.floor(n / cw) + .5) * u } : trayUnit(g, n);
        const n0 = n / Math.max(1, R.C);
        put(m, piece("un", `u${g}_${n}${suf}`, Object.assign({ w:u, h:u }, pos), { k:"k0", neg:sc * fs1 < 0, w0:[.2 + .4 * n0, .55 + .4 * n0] }));
      }
      /* empty slots: what a wrong try still needs */
      if(plan && !plan.ok){
        plan.slots.forEach(sl => { if(sl.fill) return; put(m, Object.assign({ t:"slot", id:`sl${g}${sl.r}${sl.j}${sl.s}`, z:1, neg:sl.s < 0, fw:[.45, .8] }, slotPos(g, sl))); });
      }
    }
    /* the tray's names, before anything moves */
    if(id === "area"){
      const P = G.pile.lab, B = q.k * q.b, C = q.k * q.c, ly = P.y;
      const nm = (s, x, col) => put(m, { t:"lbl", id:"tl" + s, cx:x, cy:ly, txt:s, sz:fs * 1.05, col, z:5, fw:[.45, .85] });
      nm(polyStr([0, 0, q.k], l), P.sq.x, q.k < 0 ? PINKD : TEXT.k2);
      if(B) nm(polyStr([0, B, 0], l), P.st.x, B < 0 ? PINKD : TEXT.k1);
      if(C) nm(minus(C), P.un.x, C < 0 ? PINKD : TEXT.k0);
    }
    if((id === "share" || id === "flip") && K > 1){
      const each = id === "flip" ? inner(q) : polyStr([q.c * R.ks, q.b * R.ks, R.ks], l);
      for(let g = 0; g < K; g++){
        const x0 = G.grp.x(g), w = G.grp.w;
        put(m, { t:"box", id:"gb" + g, cx:x0 + w / 2, cy:G.ty + X * u / 2, w:w + u * .8, h:X * u + u * .8, stroke:SOFT, dash:"6 4", fill:"rgba(241,245,249,.5)", rx:10, z:0, fw:[.2, .6] });
        put(m, { t:"lbl", id:"gl" + g + each, cx:x0 + w / 2, cy:G.ty + X * u + fs * 1.15, txt:each, sz:fs * 1.0, col:INK, z:5, fw:[.4, .8] });
      }
    }
    if(id === "flip" && K === 1){
      put(m, { t:"lbl", id:"flipL", cx:G.W / 2, cy:G.ty + X * u + fs * 1.15, txt:"−(" + inner(q) + ")", sz:fs * 1.05, col:INK, z:5, fw:[.4, .8] });
    }
    /* the sides: x along the top and down the side once the square is in */
    const readOn = past("read") && id !== "grid";
    const sideLab = (g, show) => {
      const c0 = G.cox(g), ay = oy - fs * .45, ax = c0 - fs * .45;
      if(!show) return;
      if(readOn){
        put(m, { t:"line", id:"axT" + g, x1:c0, y1:ay, x2:c0 + X * u, y2:ay, col:INK, tick:true, z:3, fw:[.3, .7] });
        if(g === 0) put(m, { t:"line", id:"axS", x1:ax, y1:oy, x2:ax, y2:oy + X * u, col:INK, tick:true, z:3, fw:[.3, .7] });
        return;
      }
      put(m, { t:"line", id:"axT" + g, x1:c0, y1:ay, x2:c0 + X * u, y2:ay, col:INK, tick:true, z:3, fw:[.3, .7] });
      put(m, { t:"lbl", id:"lxT" + g, cx:c0 + X * u / 2, cy:ay - fs * .78, txt:S.probe.on && S.probe.w > .5 && S.probe.val != null ? `${l} = ${S.probe.val}` : l, sz:fs * 1.05, col:INK, z:5, fw:[.4, .8] });
      if(g === 0 && q.mode !== "div"){
        put(m, { t:"line", id:"axS", x1:ax, y1:oy, x2:ax, y2:oy + X * u, col:INK, tick:true, z:3, fw:[.3, .7] });
        put(m, { t:"lbl", id:"lxS", cx:ax - fs * .5, cy:oy + X * u / 2, txt:l, sz:fs * 1.05, col:INK, anchor:"end", z:5, fw:[.4, .8] });
      }
    };
    for(let g = 0; g < K; g++) sideLab(g, sqIn);
    /* the numbers on the sides: the pair being tried, or the one found */
    const numLabs = (p, g, topOn, sideOn) => {
      const c0 = G.cox(g), ay = oy - fs * .45, ax = c0 - fs * .45, quiet = readOn;
      if(topOn && p.tp){
        const x1 = c0 + X * u, x2 = x1 + Math.abs(p.tp) * u, col = p.tp < 0 ? PINK : INK;
        put(m, { t:"line", id:`axP${g}_${p.tp}`, x1, y1:ay, x2, y2:ay, col, tick:true, z:3, fw:[.35, .75] });
        if(!quiet) put(m, { t:"lbl", id:`lpT${g}_${p.tp}`, cx:(x1 + x2) / 2, cy:ay - fs * .78, txt:sgnd(p.tp), sz:fs * 1.05, col:p.tp < 0 ? PINKD : INK, z:5, fw:[.45, .85] });
      }
      if(sideOn && p.sd && (g === 0)){
        const y1 = oy + X * u, y2 = y1 + Math.abs(p.sd) * u, col = p.sd < 0 ? PINK : INK;
        put(m, { t:"line", id:`axQ${g}_${p.sd}`, x1:ax, y1, x2:ax, y2, col, tick:true, z:3, fw:[.35, .75] });
        if(!quiet) put(m, { t:"lbl", id:`lqS${g}_${p.sd}`, cx:ax - fs * .5, cy:(y1 + y2) / 2, txt:sgnd(p.sd), sz:fs * 1.05, col:p.sd < 0 ? PINKD : INK, anchor:"end", z:5, fw:[.45, .85] });
      }
    };
    if(dv){
      /* the side that is given, from the start */
      const ax = G.cox(0) - fs * .45;
      put(m, { t:"line", id:"axS", x1:ax, y1:oy, x2:ax, y2:oy + X * u, col:INK, tick:true, z:3, fw:[.2, .6] });
      if(!readOn) put(m, { t:"lbl", id:"lxS", cx:ax - fs * .5, cy:oy + X * u / 2, txt:l, sz:fs * 1.05, col:INK, anchor:"end", z:5, fw:[.3, .7] });
      numLabs({ tp:0, sd:q.sd }, 0, false, true);
      if(!past("read")) put(m, { t:"lbl", id:"giv", cx:ax - fs * .5, cy:oy - fs * 1.25, txt:"one side", sz:fs * .8, col:SOFT, anchor:"end", z:5, ui:true, fw:[.4, .8] });
      if(past("xrow")) for(let g = 0; g < K; g++) numLabs({ tp:q.tp, sd:0 }, g, true, false);
      if(past("x2") && !past("xrow")) put(m, { t:"lbl", id:"topQ", cx:G.cox(0) + X * u + fs * .95, cy:oy - fs * 1.05, txt:"+ ?", sz:fs * 1.05, col:SOFT, anchor:"start", z:5, fw:[.5, .9] });
    } else if(plan && rowOn("v")){
      for(let g = 0; g < K; g++) numLabs(plan, g, true, true);
    }
    /* the pairs */
    if(G.chips && (q.mode === "fit" ? past("fit") : past("pairs")) && !past("rows") && !past("read")){
      const ch = fs * 1.62, gap = fs * .42, x0 = G.chipX, cw = G.chipW;
      put(m, { t:"lbl", id:"chH", cx:x0, cy:oy - fs * 1.2, txt:`Pairs of ${minus(q.c)}`, sz:fs * .86, col:"#64748b", anchor:"start", ui:true, z:5, fw:[.2, .6] });
      q.pairs.forEach((p, i) => {
        const tried = q.mode === "fit" || (tri >= 0 && i <= tri) || id === "none";
        const isOk = p[0] + p[1] === q.b;
        const st = !tried ? "idle" : isOk ? "ok" : i === tri ? "cur" : "no";
        const txt = tried ? `${pairTxt(p)} → ${minus(p[0] + p[1])}` : pairTxt(p);
        const c = { t:"chip", id:"ch" + i, cx:x0 + cw / 2, cy:oy + ch / 2 + i * (ch + gap), w:cw, h:ch, txt, st, sz:fs * .95, z:6,
          fw:[.15 + .4 * i / q.pairs.length, .45 + .4 * i / q.pairs.length], go:q.mode === "tries" && i < R.tries.length ? "t" + i : null, mark:tried ? (isOk ? "✓" : "✗") : "" };
        put(m, c);
      });
      if(tri >= 0 && q.mode === "tries"){
        const p = plan, d = Math.abs(p.need) - Math.abs(q.b);
        const txt = p.ok ? "✓ it closes" : Math.sign(p.need) === Math.sign(q.b) && p.need ? `✗ ${Math.abs(d)} ${d > 0 ? "short" : "too many"}` : "✗ can't close";
        put(m, { t:"pill", id:"vd" + tri, cx:x0 + cw / 2, cy:oy + q.pairs.length * (ch + gap) + fs * .9, txt, sz:fs * .92, fill:p.ok ? GREEN : RED, ui:true, z:7, fw:[.6, .85] });
      }
    }
    if(id === "none"){
      put(m, { t:"pill", id:"nn", cx:G.right ? G.info.x : G.cox(0) + (X + R.P) * u / 2, cy:G.right ? G.info.y : oy + (X + R.Q) * u + fs * 1.6, txt:"no pair closes it: it doesn't factorise", sz:fs * .95, fill:RED, ui:true, z:8, fw:[.4, .8] });
    }
    /* the two rows */
    if(id === "rows" && plan){
      const c0 = G.cox(0), wR = (X + Math.abs(q.tp)) * u, hx = X * u, hq = Math.abs(q.sd) * u;
      put(m, { t:"box", id:"rbX", cx:c0 + wR / 2, cy:oy + hx / 2, w:wR + 6, h:hx + 4, stroke:BLUE, sw:3, rx:6, z:4, fw:[.1, .45] });
      put(m, { t:"box", id:"rbQ", cx:c0 + wR / 2, cy:oy + hx + hq / 2, w:wR + 6, h:hq + 4, stroke:q.sd < 0 ? PINK : AMBER, sw:3, rx:6, z:4, fw:[.35, .7] });
      put(m, { t:"lbl", id:"rlX", cx:c0 + wR + fs * .7, cy:oy + hx / 2, txt:`${l}(${facS(q.tp, l)})`, sz:fs * 1.08, col:TEXT.k1, anchor:"start", z:6, bg:true, fw:[.25, .6] });
      put(m, { t:"lbl", id:"rlQ", cx:c0 + wR + fs * .7, cy:oy + hx + hq / 2, txt:`${minus(q.sd)}(${facS(q.tp, l)})`, sz:fs * 1.08, col:q.sd < 0 ? PINKD : TEXT.k0, anchor:"start", z:6, bg:true, fw:[.5, .85] });
    }
    /* the sides read off, and the answer */
    if(readOn){
      for(let g = 0; g < K; g++){
        const c0 = G.cox(g), wR = (X + Math.abs(q.tp)) * u, hR = (X + Math.abs(q.sd)) * u, by = oy - fs * 1.2;
        put(m, { t:"box", id:"ro" + g, cx:c0 + wR / 2, cy:oy + hR / 2, w:wR + 8, h:hR + 8, stroke:GREEN, sw:3.2, rx:6, z:4, fw:[.1, .45] });
        put(m, { t:"brh", id:"bT" + g, x1:c0 + 1, x2:c0 + wR - 1, y1:by, d:-fs * .5, col:"#64748b", z:3, fw:[.2, .55] });
        put(m, { t:"lbl", id:"bTL" + g, cx:c0 + wR / 2, cy:by - fs * 1.05, txt:facS(q.tp, l), sz:fs * 1.1, col:INK, z:5, bg:true, fw:[.3, .65] });
        if(g === 0){
          const bx = c0 - fs * 1.2, tx = q.mode === "cfx" ? l : facS(q.sd, l);
          put(m, { t:"brv", id:"bS", y1:oy + 1, y2:oy + hR - 1, x1:bx, d:-fs * .5, col:"#64748b", z:3, fw:[.2, .55] });
          put(m, { t:"lbl", id:"bSL", cx:bx - fs * .75, cy:oy + hR / 2, txt:tx, sz:fs * 1.1, col:INK, anchor:"end", z:5, bg:true, fw:[.3, .65] });
        }
      }
    }
    const showAns = ["ans", "mis"].includes(id);
    const span = G.cox(K - 1) + (X + Math.abs(q.tp || 0)) * u - G.cox(0);
    const ansXY = { x:G.cox(0) + span / 2, y:oy + (X + Math.abs(q.sd || 0)) * u + fs * 1.6 };
    if(showAns || (id === "read" && q.mode !== "tries")){
      put(m, { t:"pill", id:"ans", cx:ansXY.x, cy:ansXY.y, txt:q.side ? rectStr(q) : ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.25, .6] });
    }
    if(id === "mis" && R.mis){
      put(m, { t:"pill", id:"mis", cx:G.right ? G.info.x : ansXY.x, cy:G.right ? G.info.y : ansXY.y + fs * 2.2, txt:R.mis.str + " ✗", sz:fs * 1.05, fill:RED, z:8, fw:[.2, .55] });
    }
    if(id === "perim" || id === "num"){
      m.delete("ans");
      perimSprites(m, G.cox(0), oy, (X + Math.abs(q.tp)) * u, (X + Math.abs(q.sd)) * u, q, id);
    }
    /* the grid: the same products without the scale */
    if(id === "grid"){
      m.clear();
      const cw = clamp(G.W * .16, fs * 4, fs * 7), chh = clamp(G.H * .2, fs * 2.6, fs * 4.6);
      const x0 = G.W / 2 - cw + fs * 1.2, y0 = G.H / 2 - chh - fs * .5;
      const tops = [l, sgnd(q.tp)], sides = [l, sgnd(q.sd)], tps = [1, q.tp], sds = [1, q.sd];
      tops.forEach((t, j) => put(m, { t:"lbl", id:"gT" + j, cx:x0 + (j + .5) * cw, cy:y0 - fs * 1.0, txt:t, sz:fs * 1.25, col:j && q.tp < 0 ? PINKD : INK, z:5, fw:[.4, .8] }));
      sides.forEach((t, i) => put(m, { t:"lbl", id:"gS" + i, cx:x0 - fs * .8, cy:y0 + (i + .5) * chh, txt:t, sz:fs * 1.25, col:i && q.sd < 0 ? PINKD : INK, anchor:"end", z:5, fw:[.4, .8] }));
      for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){
        const deg = (i === 0 ? 1 : 0) + (j === 0 ? 1 : 0), c = sds[i] * tps[j], kd = KIND[deg];
        const txt = deg === 2 ? l + "²" : deg === 1 ? cxS(c, l) : minus(c);
        put(m, { t:"cell", id:`gc${i}${j}`, cx:x0 + (j + .5) * cw, cy:y0 + (i + .5) * chh, w:cw, h:chh, k:kd, neg:c < 0, txt, sz:fs * 1.3, z:2, fw:[.45 + .08 * (i * 2 + j), .8 + .05 * (i * 2 + j)] });
      }
      put(m, { t:"pill", id:"gA", cx:x0 + cw, cy:y0 + 2 * chh + fs * 1.6, txt:ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.7, .95] });
    }
    /* the handles: drag x */
    if(sqIn && id !== "grid"){
      const c0 = G.cox(0);
      G.hd.push({ x:c0 + X * u, y:oy - fs * .45, vert:false, ox:c0, coef:1, start:0 });
      if(q.mode !== "div") G.hd.push({ x:c0 - fs * .45, y:oy + X * u, vert:true, oy, coef:1, start:0 });
    }
    return m;
  }

  /* ---------------- common factor ---------------- */
  function scene1(id){
    const m = new Map(), q = S.q, R = S.R, tm = R.tm, ts = G.ts, fs = G.fs, X = G.X, l = q.l, hs = mStr(q.h, true);
    const at = ST.findIndex(s => s.id === id), past = nm => IDX[nm] != null && at >= IDX[nm];
    const negIn = past("neg"), comOn = q.div ? past("find") : past("common");
    const outOn = q.div ? past("divide") : past("hcf"), packed = past("divide"), rectOn = past("rect");
    const hk = tilesOf(q.h);
    const box = j => ({ cx:G.tx0 + (j + .5) * ts * 1.16, cy:G.hbY });
    /* the box for the HCF (or the side that is given) */
    if(comOn || q.div){
      const bw = Math.max(hk.length, 1) * ts * 1.16 + ts * .5 + tw("= " + hs) * G.fl * 1.1 + ts * .4;
      const bx0 = G.tx0 - ts * .3;
      put(m, { t:"box", id:"HB", cx:bx0 + bw / 2, cy:G.hbY, w:bw, h:ts * 1.55, stroke:outOn || q.div ? AMBER : SOFT, dash:outOn || q.div ? null : "6 4", fill:outOn || q.div ? "#fffbeb" : "rgba(248,250,252,.7)", rx:12, sw:2, z:0, fw:[.1, .5] });
      put(m, { t:"lbl", id:"HBL", cx:G.Lx, cy:G.hbY, txt:q.div ? "One side" : "HCF", sz:G.fl * .92, col:"#64748b", anchor:"end", ui:true, z:5, fw:[.2, .6] });
      if(outOn || q.div) put(m, { t:"lbl", id:"HBV", cx:G.tx0 + hk.length * ts * 1.16 + ts * .2, cy:G.hbY, txt:"= " + hs, sz:G.fl * 1.08, col:INK, anchor:"start", z:5, fw:[.55, .9] });
      if(q.div) hk.forEach((k, j) => put(m, { t:"tile", id:"gv" + j, k, sz:ts, cx:box(j).cx, cy:box(j).cy, z:3, fw:[.3, .7] }));
    }
    tm.forEach((row, i) => {
      const y = G.rowY(i);
      /* the term, and = */
      const lab = packed ? `${mStr(row.t, true)} ÷ ${fx2(q.h)}` : mStr(row.t, true);
      put(m, { t:"lbl", id:"T" + i + (packed ? "d" : ""), cx:G.Lx, cy:y, txt:lab, sz:G.fl * 1.05, col:INK, anchor:"end", z:5, fw:[.3, .7] });
      put(m, { t:"lbl", id:"E" + i, cx:G.Lx + .48 * ts, cy:y, txt:"=", sz:G.fl * 1.05, col:SOFT, z:5, fw:[.3, .7] });
      /* the tiles */
      const list = (negIn ? row.extra : []).concat(row.base);
      const com = new Set(row.com.map(x => x.id));
      let pos = {};
      if(!comOn) list.forEach((x, j) => { pos[x.id] = { cx:G.slot(j), cy:y }; });
      else {
        row.com.forEach((x, j) => { pos[x.id] = { cx:G.slot(j), cy:y }; });
        const off = row.com.length ? G.slot(row.com.length) - G.slot(0) + G.gap : 0;
        row.rest.forEach((x, j) => { pos[x.id] = packed ? { cx:G.slot(j), cy:y } : { cx:G.slot(j) + off, cy:y }; });
      }
      list.forEach((x, j) => {
        let p = pos[x.id], o = 1, to = null, w0 = [.1, .75], ow = null;
        if(com.has(x.id) && outOn){
          const kk = row.com.indexOf(x);
          if(q.div){ if(packed) return; }
          else { p = box(kk); if(i > 0) o = 0; w0 = [.08 + .12 * i, .62 + .12 * i]; }
        }
        if(com.has(x.id) && comOn && !outOn && q.div){ to = box(row.com.indexOf(x)); ow = [.05, .55]; }
        if(!p) return;
        const ex = row.extra.includes(x);
        put(m, { t:"tile", id:x.id, k:x.k, sz:ts, cx:p.cx, cy:p.cy, o, z:com.has(x.id) && outOn ? 4 : 3, w0, to, ow,
          glow:comOn && !outOn && com.has(x.id), from:ex ? { cx:p.cx, cy:p.cy - ts * 1.3 } : null, fw:ex ? [.25, .6] : [.15 + .05 * i, .55 + .05 * i] });
      });
      /* a ring round the tiles in every term */
      if(comOn && !outOn && row.com.length){
        const x1 = G.slot(0) - ts * .62, x2 = G.slot(row.com.length - 1) + ts * .62;
        put(m, { t:"box", id:"Rg" + i, cx:(x1 + x2) / 2, cy:y, w:x2 - x1, h:ts * 1.32, stroke:"#ca8a04", sw:2.4, fill:"rgba(250,204,21,.18)", rx:10, z:1, fw:[.35, .75] });
      }
      /* what's left: the width */
      if(packed){
        const n = row.rest.length, x = G.slot(Math.max(n, 1) - 1) + ts * .75;
        put(m, { t:"lbl", id:"W" + i, cx:x, cy:y, txt:"= " + mStr(q.ws[i], true), sz:G.fl * 1.08, col:GREEN, anchor:"start", z:5, fw:[.55, .9] });
        if(n === 0) put(m, { t:"tile", id:"one" + i, k:"1", sz:ts, cx:G.slot(0), cy:y, z:3, fw:[.5, .85] });
      }
      if(id === "check"){
        const n = Math.max(1, row.rest.length), x1 = G.slot(0) - ts * .62, x2 = G.slot(n - 1) + ts * .62;
        put(m, { t:"box", id:"Ck" + i, cx:(x1 + x2) / 2, cy:y, w:x2 - x1, h:ts * 1.32, stroke:GREEN, sw:2.4, fill:"rgba(34,197,94,.1)", rx:10, z:1, fw:[.2, .6] });
      }
    });
    if(id === "check"){
      const y = G.rowY(tm.length - 1) + ts * 1.5;
      put(m, { t:"pill", id:"ckp", cx:G.tx0 + ts * 3, cy:Math.min(y, (G.stacked ? G.R0.y : G.H) - fs * 1.2), txt:"nothing else in every width ✓", sz:fs * .95, fill:GREEN, ui:true, z:8, fw:[.4, .8] });
    }
    /* one side given: the thing itself is on the board from the start, its side labelled */
    if(q.side && G.frame){
      const F = G.frame;
      put(m, { t:"frame", id:"fr", x:F.x, y:F.y, w:F.w, h:F.h, art:q.ctx.art, z:0, fw:[.28, .36] });
      if(!rectOn){
        const ax = F.x - fs * .45;
        put(m, { t:"line", id:"SA", x1:ax, y1:F.y, x2:ax, y2:F.y + F.h, col:INK, tick:true, z:3, fw:[.3, .6] });
        put(m, { t:"lbl", id:"SL", cx:ax - fs * .5, cy:F.y + F.h / 2, txt:hs, sz:fs * 1.08, col:INK, anchor:"end", z:5, fw:[.3, .6] });
        put(m, { t:"lbl", id:"fQ", cx:F.x + F.w / 2, cy:F.y - fs * 1.1, txt:"?", sz:fs * 1.2, col:BLUE, z:5, fw:[.35, .7] });
      }
    }
    /* the rectangle */
    if(rectOn){
      const hx = G.tx0 + hk.length * ts * 1.16 + ts * .2, hlab = { cx:hx + tw("= " + hs) * G.fl * .55, cy:G.hbY };
      if(q.scale){
        const u = G.u, rx = G.rx, ry = G.ry, hP = G.hPx, hneg = q.h.c < 0;
        q.ws.forEach((w, i) => {
          const x0 = G.wx[i], wl = G.wlen[i], t = q.ts[i];
          put(m, { t:"reg", id:"P" + i, cx:x0 + wl / 2, cy:ry + hP / 2, w:wl, h:hP, k:kindOf(t), neg:t.c < 0, rows:Math.abs(q.h.c), cols:Math.abs(w.c), z:2,
            from:{ w:0 }, w0:[.15 + .25 * i / q.ws.length, .6 + .25 * i / q.ws.length], fw:[.12, .4] });
          put(m, { t:"lbl", id:"PL" + i, cx:x0 + wl / 2, cy:ry + hP / 2, txt:mStr(t, true), sz:Math.min(fs * 1.3, wl * .8 / Math.max(.6, tw(mStr(t, true))), hP * .5), col:t.c < 0 ? PINKD : TEXT[kindOf(t)], z:5, wt:800, bg:true, fw:[.6, .9] });
          const ay = ry - fs * .45;
          put(m, { t:"line", id:"TA" + i, x1:x0, y1:ay, x2:x0 + wl, y2:ay, col:w.c < 0 ? PINK : INK, tick:true, z:3, fw:[.3, .7] });
          const wt = i === 0 ? mStr(w, true) : (w.c < 0 ? "−" : "+") + mBody(w);
          const wsrc = m.get("W" + i);
          put(m, { t:"lbl", id:"TL" + i, cx:x0 + wl / 2, cy:ay - fs * .8, txt:wt, sz:fs * 1.08, col:w.c < 0 ? PINKD : INK, z:5,
            from:wsrc ? { cx:wsrc.cx + tw(wsrc.txt) * wsrc.sz * .5, cy:wsrc.cy, sz:wsrc.sz } : null, w0:[.35, .8], fw:[.3, .5] });
        });
        const ax = rx - fs * .45;
        put(m, { t:"line", id:"SA", x1:ax, y1:ry, x2:ax, y2:ry + hP, col:hneg ? PINK : INK, tick:true, z:3, fw:[.3, .7] });
        put(m, { t:"lbl", id:"SL", cx:ax - fs * .5, cy:ry + hP / 2, txt:hs, sz:fs * 1.08, col:hneg ? PINKD : INK, anchor:"end", z:5, from:{ cx:hlab.cx, cy:hlab.cy }, w0:[.2, .7], fw:[.15, .35] });
        if(past("ans") || id === "rect" && q.div){
          put(m, { t:"box", id:"AO", cx:rx + G.wPx / 2, cy:ry + hP / 2, w:G.wPx + 8, h:hP + 8, stroke:GREEN, sw:3.2, rx:6, z:4, fw:[.1, .45] });
        }
        if(past("ans") || q.div) put(m, { t:"pill", id:"ANS", cx:rx + G.wPx / 2, cy:Math.min(ry + hP + fs * 1.7, G.R0.y + G.R0.h - fs * 1.1), txt:ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.3, .65] });
        /* drag x: the end of the first width with a pronumeral, or down the side */
        const wi = q.ws.findIndex(w => degOf(w) === 1);
        if(wi >= 0) G.hd.push({ x:G.wx[wi] + G.wlen[wi], y:ry - fs * .45, vert:false, ox:G.wx[wi], coef:Math.abs(q.ws[wi].c), start:0 });
        else if(degOf(q.h) === 1) G.hd.push({ x:rx - fs * .45, y:ry + hP, vert:true, oy:ry, coef:Math.abs(q.h.c), start:0 });
      } else {
        const gx = G.gx, gy = G.gy, cw = G.cw, ch = G.ch;
        put(m, { t:"cell", id:"GH", cx:gx - G.shW / 2 - fs * .2, cy:gy + ch / 2, w:G.shW, h:ch, k:"hd", txt:hs, sz:fs * 1.15, z:2, from:{ cx:hlab.cx, cy:hlab.cy, w:G.shW * .5, h:ch * .5 }, w0:[.1, .55], fw:[.1, .3] });
        q.ts.forEach((t, i) => {
          put(m, { t:"cell", id:"GC" + i, cx:gx + (i + .5) * cw, cy:gy + ch / 2, w:cw, h:ch, k:kindOf(t), neg:t.c < 0, txt:mStr(t, true), sz:Math.min(fs * 1.25, cw * .8 / Math.max(.8, tw(mStr(t, true)))), z:2, fw:[.2 + .1 * i, .55 + .1 * i] });
          const w = q.ws[i], wt = i === 0 ? mStr(w, true) : (w.c < 0 ? "−" : "+") + mBody(w), wsrc = m.get("W" + i);
          put(m, { t:"cell", id:"GT" + i, cx:gx + (i + .5) * cw, cy:gy - fs * 1.15, w:cw, h:fs * 1.9, k:"hd", txt:wt, sz:Math.min(fs * 1.15, cw * .8 / Math.max(.8, tw(wt))), col:w.c < 0 ? PINKD : INK, z:2,
            from:wsrc ? { cx:wsrc.cx + tw(wsrc.txt) * wsrc.sz * .5, cy:wsrc.cy, w:cw * .5, h:fs } : null, w0:[.35 + .1 * i, .8 + .05 * i], fw:[.3, .5] });
        });
        if(past("ans") || q.div) put(m, { t:"pill", id:"ANS", cx:gx + q.ts.length * cw / 2, cy:Math.min(gy + ch + fs * 1.8, G.R0.y + G.R0.h - fs * 1.1), txt:ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.3, .65] });
      }
    }
    if(id === "mis" && R.mis){
      const cx = q.scale ? G.rx + G.wPx / 2 : G.gx + q.ts.length * G.cw / 2;
      const cy = q.scale ? Math.min(G.ry + G.hPx + fs * 1.7, G.R0.y + G.R0.h - fs * 1.1) : Math.min(G.gy + G.ch + fs * 1.8, G.R0.y + G.R0.h - fs * 1.1);
      put(m, { t:"pill", id:"MP", cx, cy, txt:R.mis.str + (R.mis.same ? ": not fully factorised" : " ✗"), sz:fs * 1.0, fill:RED, z:8, fw:[.2, .55] });
    }
    if((id === "perim" || id === "num") && G.frame){ m.delete("ANS"); perimSprites(m, G.frame.x, G.frame.y, G.frame.w, G.frame.h, q, id); }
    return m;
  }

  /* =====================================================================
     BLENDING TWO SCENES
     ===================================================================== */
  const NUMF = ["cx", "cy", "x", "y", "w", "h", "rot", "o", "sz", "x1", "y1", "x2", "y2", "d"];
  function mix(a, b, t, o){
    const r = Object.assign({}, t < .5 ? a : b);
    Object.assign(r, b);
    NUMF.forEach(f => { if(a[f] != null && b[f] != null) r[f] = lerp(a[f], b[f], t); });
    r.o = o;
    return r;
  }
  function blend(A, B, p){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const w = b.w0 || [.1, .9], t = ease(seg(p, w[0], w[1]));
        out.push(mix(a, b, t, lerp(a.o == null ? 1 : a.o, b.o == null ? 1 : b.o, t)));
      } else if(b){
        const w = b.w0 || [.1, .9], f = b.fw || [.25, .75];
        const from = Object.assign({}, b, b.from || {});
        const t = b.from ? ease(seg(p, w[0], w[1])) : 1, tf = ease(seg(p, f[0], f[1]));
        out.push(mix(from, b, t, (b.o == null ? 1 : b.o) * tf));
      } else {
        const w = a.ow || [0, .35], tf = ease(seg(p, w[0], w[1]));
        const to = Object.assign({}, a, a.to || {});
        out.push(mix(a, to, a.to ? tf : 0, (a.o == null ? 1 : a.o) * (1 - tf)));
      }
    });
    return out.sort((x, y) => (x.z || 0) - (y.z || 0));
  }

  /* =====================================================================
     DRAWING
     ===================================================================== */
  function drawSp(svg, s){
    const o = clamp(s.o == null ? 1 : s.o, 0, 1);
    if(o < .01) return;
    const fs = G.fs;
    switch(s.t){
      case "sq": case "st": case "un": {
        if(s.w < .5 || s.h < .5) return;
        const g = E("g", { transform:`translate(${s.cx.toFixed(1)},${s.cy.toFixed(1)}) rotate(${(s.rot || 0).toFixed(1)})`, opacity:o.toFixed(3) }, svg);
        if(s.hl === "spare") E("rect", { x:-s.w / 2 - 3.5, y:-s.h / 2 - 3.5, width:s.w + 7, height:s.h + 7, rx:4, fill:"rgba(245,158,11,.18)", stroke:AMBER, "stroke-width":2, "stroke-dasharray":"4 3" }, g);
        E("rect", { x:-s.w / 2, y:-s.h / 2, width:s.w, height:s.h, rx:s.t === "un" ? 1.5 : 2.5,
          fill:s.neg ? "url(#hatch)" : FILL[s.k], stroke:s.neg ? PINK : STROKE[s.k], "stroke-width":s.t === "un" ? 1.1 : 1.5 }, g);
        if(s.zero) E("rect", { x:-s.w / 2 + 1.5, y:-s.h / 2 + 1.5, width:s.w - 3, height:s.h - 3, rx:2, fill:"none", stroke:"#fff", "stroke-width":1.2, "stroke-dasharray":"2 2" }, g);
        if(s.t === "sq" && s.w > fs * 2.4) mtext(g, (s.neg ? "−" : "") + S.q.l + "²", 0, 0, Math.min(fs * 1.25, s.w * .3), s.neg ? PINKD : TEXT.k2, "middle", null, { "font-weight":"700" });
        return;
      }
      case "frame": {
        if(s.w < 2 || s.h < 2) return;
        drawArt(svg, s.art, s.x, s.y, s.w, s.h, o);
        return;
      }
      case "slot": {
        const g = E("g", { transform:`translate(${s.cx.toFixed(1)},${s.cy.toFixed(1)}) rotate(${(s.rot || 0).toFixed(1)})`, opacity:o.toFixed(3) }, svg);
        E("rect", { x:-s.w / 2 + 1, y:-s.h / 2 + 1, width:Math.max(0, s.w - 2), height:Math.max(0, s.h - 2), rx:2, fill:s.neg ? "rgba(252,231,243,.55)" : "rgba(219,234,254,.55)",
          stroke:s.neg ? PINK : BLUE, "stroke-width":1.6, "stroke-dasharray":"4 3" }, g);
        return;
      }
      case "tile": {
        const z = s.sz, pal = tPal(s.k), g = E("g", { transform:`translate(${s.cx.toFixed(1)},${s.cy.toFixed(1)})`, opacity:o.toFixed(3) }, svg);
        if(s.glow) E("rect", { x:-z / 2 - 4, y:-z / 2 - 4, width:z + 8, height:z + 8, rx:z * .3, fill:"rgba(250,204,21,.4)" }, g);
        E("rect", { x:-z / 2, y:-z / 2, width:z, height:z, rx:z * .24, fill:pal.f, stroke:pal.s, "stroke-width":Math.max(1.4, z * .05) }, g);
        const txt = s.k === "-1" ? "−1" : s.k;
        mtext(g, txt, 0, 1, z * (txt.length > 1 ? .5 : .62), pal.t, "middle", null, { "font-weight":"800" });
        return;
      }
      case "lbl": {
        const at = { "font-weight":s.wt || 700 };
        if(s.ui) at["font-family"] = "var(--uiFont)";
        if(s.bg){ at.stroke = "#fff"; at["stroke-width"] = Math.max(3, s.sz * .22).toFixed(1); at["paint-order"] = "stroke"; at["stroke-linejoin"] = "round"; }
        mtext(svg, s.txt, s.cx, s.cy, s.sz, s.col || INK, s.anchor || "middle", o.toFixed(3), at);
        return;
      }
      case "line": {
        const g = E("g", { opacity:o.toFixed(3) }, svg);
        E("line", { x1:s.x1, y1:s.y1, x2:s.x2, y2:s.y2, stroke:s.col, "stroke-width":s.sw || 2.2, "stroke-linecap":"round", "stroke-dasharray":s.dash || null }, g);
        if(s.tick){
          const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * fs * .24, ny = dx / L * fs * .24;
          [[s.x1, s.y1], [s.x2, s.y2]].forEach(([x, y]) => E("line", { x1:x - nx, y1:y - ny, x2:x + nx, y2:y + ny, stroke:s.col, "stroke-width":1.8 }, g));
        }
        return;
      }
      case "box": {
        E("rect", { x:s.cx - s.w / 2, y:s.cy - s.h / 2, width:Math.max(0, s.w), height:Math.max(0, s.h), rx:s.rx || 6, fill:s.fill || "none", stroke:s.stroke || INK,
          "stroke-width":s.sw || 2, "stroke-dasharray":s.dash || null, opacity:o.toFixed(3) }, svg);
        return;
      }
      case "brh": E("path", { d:braceD(s.x1, s.x2, s.y1, s.d), fill:"none", stroke:s.col, "stroke-width":1.7, "stroke-linejoin":"round", "stroke-linecap":"round", opacity:o.toFixed(3) }, svg); return;
      case "brv": E("path", { d:vbraceD(s.y1, s.y2, s.x1, s.d), fill:"none", stroke:s.col, "stroke-width":1.7, "stroke-linejoin":"round", "stroke-linecap":"round", opacity:o.toFixed(3) }, svg); return;
      case "chip": {
        const C = { idle:["#fff", "#cbd5e1", INK], cur:["#fef2f2", RED, "#991b1b"], no:["#f8fafc", "#e2e8f0", "#94a3b8"], ok:["#dcfce7", GREEN, "#166534"] }[s.st];
        const g = E("g", { opacity:o.toFixed(3), class:s.go ? "chipHit" : null }, svg);
        E("rect", { x:s.cx - s.w / 2, y:s.cy - s.h / 2, width:s.w, height:s.h, rx:s.h * .42, fill:C[0], stroke:C[1], "stroke-width":s.st === "idle" ? 1.6 : 2.2 }, g);
        mtext(g, s.txt, s.cx - (s.mark ? s.sz * .45 : 0), s.cy + 1, s.sz, C[2], "middle", null, { "font-weight":"700" });
        if(s.mark) E("text", { x:s.cx + s.w / 2 - s.sz * .9, y:s.cy + 1, "font-size":s.sz.toFixed(1), fill:s.mark === "✓" ? GREEN : RED, "text-anchor":"middle", "dominant-baseline":"central", "font-weight":"900", "font-family":"var(--uiFont)" }, g).textContent = s.mark;
        if(s.go && o > .5) G.chips.push({ x0:s.cx - s.w / 2, x1:s.cx + s.w / 2, y0:s.cy - s.h / 2, y1:s.cy + s.h / 2, go:s.go });
        return;
      }
      case "pill": {
        const w = tw(s.txt) * s.sz + s.sz * 1.4, h = s.sz * 1.75;
        const cx = clamp(s.cx, w / 2 + 3, G.W - w / 2 - 3), cy = clamp(s.cy, h / 2 + 2, G.H - h / 2 - 2);
        const g = E("g", { opacity:o.toFixed(3) }, svg);
        E("rect", { x:cx - w / 2, y:cy - h / 2, width:w, height:h, rx:h / 2, fill:s.fill }, g);
        mtext(g, s.txt, cx, cy + 1, s.sz, "#fff", "middle", null, s.ui ? { "font-family":"var(--uiFont)", "font-weight":"800" } : { "font-weight":"700" });
        return;
      }
      case "reg": {
        if(s.w < .5) return;
        const g = E("g", { opacity:o.toFixed(3) }, svg), x0 = s.cx - s.w / 2, y0 = s.cy - s.h / 2;
        E("rect", { x:x0, y:y0, width:s.w, height:s.h, fill:s.neg ? "url(#hatch)" : FILL[s.k], stroke:s.neg ? PINK : STROKE[s.k], "stroke-width":1.8 }, g);
        const col = s.neg ? "rgba(157,23,77,.45)" : "#fff";
        for(let i = 1; i < s.cols; i++) E("line", { x1:x0 + s.w * i / s.cols, x2:x0 + s.w * i / s.cols, y1:y0 + 1, y2:y0 + s.h - 1, stroke:col, "stroke-width":1.5 }, g);
        for(let i = 1; i < s.rows; i++) E("line", { x1:x0 + 1, x2:x0 + s.w - 1, y1:y0 + s.h * i / s.rows, y2:y0 + s.h * i / s.rows, stroke:col, "stroke-width":1.5 }, g);
        return;
      }
      case "cell": {
        const g = E("g", { opacity:o.toFixed(3) }, svg), hd = s.k === "hd";
        E("rect", { x:s.cx - s.w / 2, y:s.cy - s.h / 2, width:Math.max(0, s.w), height:Math.max(0, s.h), fill:hd ? "#f8fafc" : s.neg ? "url(#hatch)" : FILL[s.k] || "#fff",
          stroke:hd ? "#cbd5e1" : "#fff", "stroke-width":hd ? 1.5 : 3, rx:hd ? 8 : 2 }, g);
        mtext(g, s.txt, s.cx, s.cy + 1, s.sz, s.col || (hd ? INK : s.neg ? PINKD : TEXT[s.k] || INK), "middle", null, { "font-weight":"700", stroke:s.neg ? "#fff" : null, "stroke-width":s.neg ? 4 : null, "paint-order":s.neg ? "stroke" : null });
        return;
      }
    }
  }

  function renderBoard(){
    const svg = $("board");
    const top = $("boardTop"); top.textContent = "";
    if(!S.q){ svg.textContent = ""; return; }
    geom();
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    top.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    if(S.step === 0) return;
    const d = E("defs", {}, svg);
    const hatch = (id, rot, bg, col, w) => { const pt = E("pattern", { id, width:9, height:9, patternUnits:"userSpaceOnUse", patternTransform:`rotate(${rot})` }, d);
      if(bg) E("rect", { width:9, height:9, fill:bg }, pt); E("line", { x1:0, y1:0, x2:0, y2:9, stroke:col, "stroke-width":w }, pt); };
    hatch("hatch", 45, "#fce7f3", PINK, 2.4);
    const prevK = S.from != null ? S.from : S.step - 1;
    const A = sceneOf(prevK);
    G.hd = [];
    const B = sceneOf(S.step);
    const sps = blend(A, B, S.pr);
    G.chips = [];
    if(S.R.story === "tiles" && S.T) drawWorkspace(svg);
    sps.filter(s => (s.z || 0) < 2).forEach(s => drawSp(svg, s));
    if(S.R.story === "tiles" && S.T) drawTiles(svg);
    sps.filter(s => (s.z || 0) >= 2).forEach(s => drawSp(svg, s));
    /* the handles, on top */
    const ho = S.tw ? (S.tw.dir > 0 ? seg(S.pr, .6, 1) : 1) : 1;
    G.hd.forEach(h => {
      const hr = clamp(G.fs * .6, 9, 14), hx = h.x, hy = h.y;
      const hg = E("g", { opacity:ho.toFixed(3), class:"grab" }, svg);
      if(!S.dragged) E("circle", { cx:hx, cy:hy, r:hr, fill:"none", stroke:BLUE, "stroke-width":3, class:"hPulse" }, hg);
      E("circle", { cx:hx, cy:hy, r:hr, fill:"#fff", stroke:INK, "stroke-width":2.2 }, hg);
      const c = hr * .42;
      const dd = h.vert
        ? `M${hx - c},${hy - c * .25} L${hx},${hy - c * 1.15} L${hx + c},${hy - c * .25} M${hx - c},${hy + c * .25} L${hx},${hy + c * 1.15} L${hx + c},${hy + c * .25}`
        : `M${hx - c * .25},${hy - c} L${hx - c * 1.15},${hy} L${hx - c * .25},${hy + c} M${hx + c * .25},${hy - c} L${hx + c * 1.15},${hy} L${hx + c * .25},${hy + c}`;
      E("path", { d:dd, fill:"none", stroke:INK, "stroke-width":2, "stroke-linecap":"round", "stroke-linejoin":"round" }, hg);
      h.r = hr;
    });
  }
  /* =====================================================================
     SCENES FOR THE NEW STORIES: the tiles (the pieces themselves are drawn
     by drawTiles; these are the edges, frames, braces and answers) and the
     grid (non-monic without the tiles).
     ===================================================================== */
  /* the perimeter, for a real thing: an orange outline round it */
  function perimSprites(m, x0, y0, w, h, q, id, ext){
    const fs = G.fs, p = perimOf(q), u = `‹${q.ctx.u}›`, e = ext || 0;
    put(m, { t:"box", id:"po", cx:x0 + w / 2, cy:y0 + h / 2, w:w + (e ? 6 : 16) + 2 * e, h:h + (e ? 6 : 16) + 2 * e, stroke:ORANGE, sw:3, dash:"8 5", rx:8, z:4, fw:[.1, .45] });
    put(m, { t:"lbl", id:"pR", cx:x0 + w + e + fs * .9, cy:y0 + h / 2, txt:p.sideS, sz:fs * 1.05, col:ORANGE, anchor:"start", z:5, bg:true, fw:[.3, .6] });
    put(m, { t:"lbl", id:"pB", cx:x0 + w / 2, cy:y0 + h + e + fs * 1.0, txt:p.otherS, sz:fs * 1.05, col:ORANGE, z:5, bg:true, fw:[.3, .6] });
    const txt = id === "perim" ? `P = ${p.P} ${u}` : `${q.l} = 10: ${p.a} × ${p.w} = ${p.area} ${u}², P = ${p.pv} ${u}`;
    /* the pill goes under the shape, or beside it (under the side's label) when there's no room underneath */
    let pcx = x0 + w / 2, pcy = y0 + h + e + fs * 2.9;
    if(pcy > G.H - fs * 1.2){
      const pw = tw(txt.replace(/[‹›]/g, "")) * fs + fs * 1.8, rx = x0 + w + e + fs * .9 + pw / 2;
      if(rx + pw / 2 <= G.W - 4){ pcx = rx; pcy = y0 + h / 2 + fs * 2.2; } else pcy = G.H - fs * 1.2;
    }
    put(m, { t:"pill", id:"pp" + id, cx:pcx, cy:pcy, txt, sz:fs * 1.0, fill:id === "perim" ? ORANGE : GREEN, z:8, fw:[.4, .8] });
  }
  /* a 2 × 2 grid for (sx x + sn)(tx x + tn), centred at (cx, cy) */
  function gridCells(m, f, l, cx, cy, fw0){
    const fs = G.fs, k = f.k || 1;
    const texts = [polyStr([0, 0, f.sx * f.tx], l), cxS(f.sx * f.tn, l), cxS(f.sn * f.tx, l), minus(f.sn * f.tn)];
    const cw = clamp(Math.max(...texts.map(tw)) * fs * 1.35 + fs * 2, fs * 4.2, fs * 8), chh = clamp(G.H * .2, fs * 2.6, fs * 4.6);
    const x0 = cx - cw, y0 = cy - chh;
    const tops = [cxS(f.tx, l), sgnd(f.tn)], sides = [cxS(f.sx, l), sgnd(f.sn)];
    tops.forEach((t, j) => put(m, { t:"lbl", id:"gT" + j, cx:x0 + (j + .5) * cw, cy:y0 - fs * 1.0, txt:t, sz:fs * 1.25, col:j && f.tn < 0 ? PINKD : INK, z:5, fw:[fw0, fw0 + .4] }));
    sides.forEach((t, i) => put(m, { t:"lbl", id:"gS" + i, cx:x0 - fs * .8, cy:y0 + (i + .5) * chh, txt:t, sz:fs * 1.25, col:i && f.sn < 0 ? PINKD : INK, anchor:"end", z:5, fw:[fw0, fw0 + .4] }));
    const vals = [[f.sx * f.tx, 2], [f.sx * f.tn, 1], [f.sn * f.tx, 1], [f.sn * f.tn, 0]];
    vals.forEach(([c, deg], n) => {
      const i = n >> 1, j = n & 1, txt = deg === 2 ? polyStr([0, 0, c], l) : deg === 1 ? cxS(c, l) : minus(c);
      put(m, { t:"cell", id:`gc${i}${j}`, cx:x0 + (j + .5) * cw, cy:y0 + (i + .5) * chh, w:cw, h:chh, k:KIND[deg], neg:c < 0, txt, sz:Math.min(fs * 1.3, cw * .8 / Math.max(.8, tw(txt))), z:2, fw:[fw0 + .05 + .08 * n, fw0 + .4 + .05 * n] });
    });
    return { x0, y0, cw, chh };
  }

  /* ---------------- the tiles ---------------- */
  function sceneT(id){
    const m = new Map(), q = S.q, T = S.T, u = G.u, X = G.X, fs = G.fs, l = q.l, ox = G.ox, oy = G.oy;
    const at = ST.findIndex(s => s.id === id), past = nm => IDX[nm] != null && at >= IDX[nm];
    const res = T.res, shown = T.locked && res && at >= IDX.build && id !== "grid";
    if(id === "grid"){
      const f = rectOf(q);
      const gd = gridCells(m, f, l, G.W / 2, G.H / 2 - fs, .35);
      put(m, { t:"pill", id:"gA", cx:G.W / 2, cy:gd.y0 + 2 * gd.chh + fs * 1.6, txt:ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.7, .95] });
      return m;
    }
    /* the corner of the board: two edges to build against */
    if(!shown){
      const L = (X + 2.2) * u;
      put(m, { t:"line", id:"mT", x1:ox - 3, y1:oy - 3, x2:ox + L, y2:oy - 3, col:"#94a3b8", sw:4, z:1, fw:[.15, .5] });
      put(m, { t:"line", id:"mL", x1:ox - 3, y1:oy - 3, x2:ox - 3, y2:oy + L, col:"#94a3b8", sw:4, z:1, fw:[.15, .5] });
      if(!placedT().length && !q.side) put(m, { t:"lbl", id:"mH", cx:ox + L * .5, cy:oy + L * .45, txt:"build here", sz:fs * .9, col:"#94a3b8", ui:true, z:1, fw:[.4, .8] });
    }
    /* one side given: the thing, with that side marked down the left */
    if(q.side && G.frame){
      const F = G.frame;
      put(m, { t:"frame", id:"fr", x:F.x, y:F.y, w:F.w, h:F.h, art:q.ctx.art, z:0, fw:[.28, .36] });
      if(!past("read")){
        const ax = F.x - fs * .55;
        put(m, { t:"line", id:"axS", x1:ax, y1:F.y, x2:ax, y2:F.y + F.h, col:INK, tick:true, z:3, fw:[.3, .6] });
        put(m, { t:"lbl", id:"lxS", cx:ax - fs * .5, cy:F.y + F.h / 2, txt:facS(q.sn, l, q.sx), sz:fs * 1.08, col:INK, anchor:"end", z:5, fw:[.3, .6] });
        put(m, { t:"lbl", id:"giv", cx:ax - fs * .5, cy:F.y - fs * .9, txt:"one side", sz:fs * .8, col:SOFT, anchor:"end", z:5, ui:true, fw:[.4, .8] });
        put(m, { t:"lbl", id:"fQ", cx:F.x + F.w / 2, cy:F.y - fs * 1.25, txt:"?", sz:fs * 1.25, col:BLUE, z:5, fw:[.35, .7] });
      }
    }
    /* the tray's names: what's still in it */
    if(["area", "build"].includes(id) && !T.locked){
      const names = { sq:n => polyStr([0, 0, n], l), qn:n => polyStr([0, 0, -n], l), sp:n => cxS(n, l), sn:n => cxS(-n, l), up:n => String(n), un:n => minus(-n) };
      Object.keys(G.grp).forEach(g => {
        const gp = G.grp[g], n = trayT(g).filter(t => !(S.td && S.td.moved && S.td.t === t)).length;
        const txt = n ? names[g](n) : "";
        if(txt) put(m, { t:"lbl", id:"tl" + g, cx:gp.x + gp.w / 2, cy:gp.y + gp.h + fs * .85, txt, sz:fs * .98, col:g === "sq" ? TEXT.k2 : g === "qn" ? PINKD : g[0] === "s" ? (g === "sn" ? PINKD : TEXT.k1) : (g === "un" ? PINKD : TEXT.k0), z:5, fw:[.4, .8] });
      });
    }
    if(id === "none") put(m, { t:"pill", id:"nn", cx:G.info.x, cy:Math.min(G.info.y, G.H - fs * 1.2), txt:"no rectangle closes: it doesn't factorise", sz:fs * .95, fill:RED, ui:true, z:8, fw:[.4, .8] });
    if(!shown) return m;
    /* the rectangle, locked in */
    const f = res.f, x0 = ox + sV(res.bx[0], X) * u, y0 = oy + sV(res.by[0], X) * u;
    const stack = q.tab === 1 && res.pc && past("full") && id !== "mis";
    const h0 = (sV(res.by[res.by.length - 1], X) - sV(res.by[0], X)) * u;
    const w = stack ? sV([res.pc.nx, res.pc.nu], X) * u : (sV(res.bx[res.bx.length - 1], X) - sV(res.bx[0], X)) * u, h = stack ? h0 * res.pc.g : h0;
    const perimOn = id === "perim" || id === "num";
    if(!perimOn) put(m, { t:"box", id:"lockO", cx:x0 + w / 2, cy:y0 + h / 2, w:w + 8, h:h + 8, stroke:GREEN, sw:3.2, rx:6, z:4, fw:[.1, .45] });
    const fullOn = past("full");
    if(past("read")){
      const g1 = gcd(f.sx, f.sn), g2 = gcd(f.tx, f.tn);
      const topT = stack ? facS(f.tn / g2, l, f.tx / g2) : fullOn && g2 > 1 ? g2 + bin(f.tn / g2, l, f.tx / g2) : facS(f.tn, l, f.tx);
      const sideT = stack ? mStr(monoOf(f, l, g2), true) : fullOn && g1 > 1 ? g1 + bin(f.sn / g1, l, f.sx / g1) : facS(f.sn, l, f.sx);
      const by = y0 - fs * 1.2, bx = x0 - fs * 1.2;
      put(m, { t:"brh", id:"bT", x1:x0 + 1, x2:x0 + w - 1, y1:by, d:-fs * .5, col:"#64748b", z:3, fw:[.2, .55] });
      put(m, { t:"lbl", id:"bTL" + (fullOn && g2 > 1 ? "f" : ""), cx:x0 + w / 2, cy:by - fs * 1.05, txt:topT, sz:fs * 1.1, col:INK, z:5, bg:true, fw:[.3, .65] });
      put(m, { t:"brv", id:"bS", y1:y0 + 1, y2:y0 + h - 1, x1:bx, d:-fs * .5, col:"#64748b", z:3, fw:[.2, .55] });
      put(m, { t:"lbl", id:"bSL" + (fullOn && g1 > 1 ? "f" : ""), cx:bx - fs * .75, cy:y0 + h / 2, txt:sideT, sz:fs * 1.1, col:INK, anchor:"end", z:5, bg:true, fw:[.3, .65] });
      /* equal rectangles: the side with a common factor, cut into that many groups */
      if(stack) for(let k = 1; k < g2; k++){ const yy = y0 + k * h0;
        put(m, { t:"line", id:"cuts" + k, x1:x0 - 6, y1:yy, x2:x0 + w + 6, y2:yy, col:ORANGE, sw:3, dash:"7 5", z:6, fw:[.7, .95] }); }
      else if(fullOn && id !== "mis"){
        if(res.pc) for(let k = 1; k < g2; k++){ const xx = x0 + k * sV([res.pc.nx, res.pc.nu], X) * u;
          put(m, { t:"line", id:"cut" + k, x1:xx, y1:y0 - 6, x2:xx, y2:y0 + h + 6, col:ORANGE, sw:3, dash:"7 5", z:6, fw:[.55, .85] }); }
        if(res.pr) for(let k = 1; k < g1; k++){ const yy = y0 + k * sV([res.pr.nx, res.pr.nu], X) * u;
          put(m, { t:"line", id:"cuth" + k, x1:x0 - 6, y1:yy, x2:x0 + w + 6, y2:yy, col:ORANGE, sw:3, dash:"7 5", z:6, fw:[.55, .85] }); }
      }
    }
    const ansXY = { x:x0 + w / 2, y:Math.min(y0 + h + fs * 1.7, G.H - fs * 1.2) };
    if(!perimOn && past("read")){
      const txt = fullOn ? ansStr(q) : prodTxt(f, l);
      put(m, { t:"pill", id:"ans" + (fullOn ? "f" : ""), cx:ansXY.x, cy:ansXY.y, txt, sz:fs * 1.15, fill:GREEN, z:8, fw:[.25, .6] });
    }
    if(id === "mis" && S.R.mis) put(m, { t:"pill", id:"mis", cx:ansXY.x, cy:Math.min(ansXY.y + fs * 2.2, G.H - fs * 1.2), txt:S.R.mis.str + (S.R.mis.same ? ": not fully" : " ✗"), sz:fs * 1.05, fill:RED, z:8, fw:[.2, .55] });
    if(perimOn) perimSprites(m, x0, y0, w, h, q, id);
    /* drag x: the end of the first x column, and of the first x row */
    if(id === "ans"){
      const ci = res.cols.indexOf("X"), ri = res.rows.indexOf("X");
      const permX = permOn() && res.pc ? sAdd(res.bx[0], res.pc.start[ci]) : res.bx[ci];
      const e1 = sAdd(permX, [1, 0]);
      G.hd.push({ x:ox + sV(e1, X) * u, y:y0 - fs * .45, vert:false, ox, coef:e1[0], start:e1[1] });
      if(ri >= 0){
        const permY = permOn() && res.pr ? sAdd(res.by[0], res.pr.start[ri]) : res.by[ri];
        const e2 = sAdd(permY, [1, 0]);
        G.hd.push({ x:x0 - fs * .45, y:oy + sV(e2, X) * u, vert:true, oy, coef:e2[0], start:e2[1] });
      }
    }
    return m;
  }

  /* ---------------- the grid (non-monic, no tiles) ---------------- */
  function geomG(){
    const q = S.q, R = S.R, g = R.g, f = g.f, fs = G.fs, W = G.W, H = G.H, l = q.l;
    const texts = [polyStr([0, 0, g.a], l), cxS(g.m, l), cxS(g.n, l), minus(g.c), cxS(g.b, l)];
    const cw = clamp(Math.max(...texts.map(tw)) * fs * 1.35 + fs * 2, Math.max(fs * 4.6, W * .1), fs * 9);
    const ch = clamp(H * .19, fs * 3, fs * 5);
    const chips = !q.side;
    const chipW = chips ? fs * Math.max(6, Math.max(...g.pairs.map(p => tw(pairTxt(p) + " → " + minus(p[0] + p[1])))) * .95 + 2.6) : 0;
    const sideW = fs * 1.3 * Math.max(tw(cxS(f.sx, l)), tw(sgnd(f.sn)), 1.2) + fs * (q.side ? 2.4 : 1.6);
    const total = sideW + 2 * cw + (chips ? fs * 2 + chipW : 0);
    const gx = Math.max(sideW, (W - total) / 2 + sideW), gy = fs * (q.side ? 4.9 : 4.2) + Math.max(0, (H - fs * 4.2 - 2 * ch - fs * 5) * .4);
    Object.assign(G, { gx, gy, cw, ch, chipX:gx + 2 * cw + fs * 2, chipW, chips });
    const pad = fs * .9;
    G.frame = q.side ? { x:gx - pad, y:gy - pad, w:2 * cw + 2 * pad, h:2 * ch + 2 * pad } : null;
    G.info = { x:gx + cw, y:gy + 2 * ch + fs * 2.4, dy:fs * 2 };
  }
  function sceneG(id){
    const m = new Map(), q = S.q, R = S.R, g = R.g, f = g.f, fs = G.fs, l = q.l, gx = G.gx, gy = G.gy, cw = G.cw, ch = G.ch;
    const at = ST.findIndex(s => s.id === id), past = nm => IDX[nm] != null && at >= IDX[nm];
    if(q.side && G.frame) put(m, { t:"frame", id:"fr", x:G.frame.x, y:G.frame.y, w:G.frame.w, h:G.frame.h, art:q.ctx.art, z:0, fw:[.28, .36] });
    const cell = (i, j, txt, deg, c, known) => {
      const key = `gc${i}${j}` + (known ? "" : "q");
      put(m, { t:"cell", id:key, cx:gx + (j + .5) * cw, cy:gy + (i + .5) * ch, w:cw, h:ch, k:known ? KIND[deg] : "hd", neg:known && c < 0,
        txt:known ? txt : "?", col:known ? null : SOFT, sz:Math.min(fs * 1.3, cw * .8 / Math.max(.8, tw(txt))), z:2, fw:[.3 + .06 * (i * 2 + j), .7 + .05 * (i * 2 + j)] });
    };
    const startOn = q.side ? past("gside") : past("grid");
    if(!startOn){
      if(id === "take") put(m, { t:"pill", id:"tk", cx:G.W / 2, cy:G.H / 2, txt:`${areaStr(q)} = ${q.k}(${inner(q)})`, sz:fs * 1.2, fill:BLUE, z:8, fw:[.3, .7] });
      return m;
    }
    const midOn = q.side ? null : past("split");
    cell(0, 0, polyStr([0, 0, g.a], l), 2, g.a, true);
    cell(1, 1, minus(g.c), 0, g.c, true);
    cell(0, 1, cxS(g.m, l), 1, g.m, q.side ? past("tr") : midOn);
    cell(1, 0, cxS(g.n, l), 1, g.n, q.side ? past("bl") : midOn);
    if(q.k > 1 && !q.side) put(m, { t:"lbl", id:"kk", cx:gx + cw, cy:gy - fs * 2.6, txt:`${areaStr(q)} = ${q.k}(${inner(q)})`, sz:fs * 1.0, col:"#475569", z:5, fw:[.3, .7] });
    /* the side down the grid; the top along it */
    const sideOn = q.side || past("rows"), top0 = q.side ? past("c1") : past("cols"), top1 = q.side ? past("c2") : past("cols");
    [[cxS(f.sx, l), 0, f.sx], [sgnd(f.sn), 1, f.sn]].forEach(([t, i, v]) => {
      put(m, { t:"lbl", id:"gS" + i + (sideOn ? "" : "q"), cx:gx - (q.side ? fs * 1.6 : fs * .8), cy:gy + (i + .5) * ch, txt:sideOn ? t : "?", sz:fs * 1.25, col:sideOn ? (i && v < 0 ? PINKD : INK) : SOFT, anchor:"end", z:5, fw:[.4, .8] });
    });
    [[cxS(f.tx, l), 0, f.tx, top0], [sgnd(f.tn), 1, f.tn, top1]].forEach(([t, j, v, on]) => {
      put(m, { t:"lbl", id:"gT" + j + (on ? "" : "q"), cx:gx + (j + .5) * cw, cy:gy - (q.side ? fs * 1.95 : fs * 1.0), txt:on ? t : "?", sz:fs * 1.25, col:on ? (j && v < 0 ? PINKD : INK) : SOFT, z:5, fw:[.4, .8] });
    });
    if(id === "corners"){
      [[0, 0], [1, 1]].forEach(([i, j]) => put(m, { t:"box", id:"cr" + i, cx:gx + (j + .5) * cw, cy:gy + (i + .5) * ch, w:cw - 6, h:ch - 6, stroke:AMBER, sw:3.4, rx:8, z:4, fw:[.1, .5] }));
      put(m, { t:"pill", id:"crp", cx:G.info.x, cy:G.info.y, txt:`${polyStr([0, 0, g.a], l)} × ${fx(g.c)} = ${polyStr([0, 0, g.ac], l)}`, sz:fs * 1.05, fill:AMBER, z:8, fw:[.4, .8] });
    }
    if(G.chips && past("pairs") && !past("rows")){
      /* a long list of pairs shrinks to fit the board, or goes into two columns */
      const n = g.pairs.length, avail = G.H - gy - fs * .4, x0 = G.chipX;
      let chh = fs * 1.62, gap = fs * .42, cols = 1, cwp = G.chipW;
      const tall = c => Math.ceil(n / c) * (chh + gap) - gap;
      if(tall(1) > avail){
        const k = avail / tall(1);
        if(k >= .74){ chh *= k; gap *= k; }
        else { cols = 2; const k2 = Math.min(1, avail / tall(2)); chh *= k2; gap *= k2; cwp = Math.min(cwp, (G.W - 4 - x0 - fs * .5) / 2); }
      }
      const csz = Math.min(fs * .95, chh * .6, cwp / Math.max(6, tw(pairTxt(g.pairs[0]) + " → 00") + 2.2));
      put(m, { t:"lbl", id:"chH", cx:x0, cy:gy - fs * 1.2, txt:`Multiply to ${minus(g.ac)}, add to ${minus(g.b)}`, sz:fs * .86, col:"#64748b", anchor:"start", ui:true, z:5, fw:[.2, .6] });
      g.pairs.forEach((p, i) => {
        const ok = p[0] + p[1] === g.b, rws = Math.ceil(n / cols), c = Math.floor(i / rws), r = i % rws;
        put(m, { t:"chip", id:"ch" + i, cx:x0 + c * (cwp + fs * .5) + cwp / 2, cy:gy + chh / 2 + r * (chh + gap), w:cwp, h:chh, txt:`${pairTxt(p)} → ${minus(p[0] + p[1])}`, st:ok ? "ok" : "no", sz:csz, z:6,
          fw:[.15 + .4 * i / g.pairs.length, .45 + .4 * i / g.pairs.length], go:null, mark:ok ? "✓" : "✗" });
      });
    }
    if(id === "rows") [0, 1].forEach(i => put(m, { t:"box", id:"rb" + i, cx:gx + cw, cy:gy + (i + .5) * ch, w:2 * cw + 8, h:ch - 4, stroke:i ? (f.sn < 0 ? PINK : AMBER) : BLUE, sw:3, rx:6, z:4, fw:[.1 + .25 * i, .45 + .25 * i] }));
    if(id === "cols" || id === "c1" || id === "c2"){ const j = id === "c2" ? 1 : 0; [j].concat(id === "cols" ? [1] : []).forEach(jj => put(m, { t:"box", id:"cb" + jj, cx:gx + (jj + .5) * cw, cy:gy + ch, w:cw - 4, h:2 * ch + 8, stroke:BLUE, sw:3, rx:6, z:4, fw:[.1, .45] })); }
    if(id === "chk") put(m, { t:"box", id:"ck", cx:gx + 1.5 * cw, cy:gy + 1.5 * ch, w:cw - 6, h:ch - 6, stroke:GREEN, sw:3.4, rx:8, z:4, fw:[.1, .5] });
    const perimOn = id === "perim" || id === "num";
    if(past("read") && !perimOn){
      put(m, { t:"box", id:"ro", cx:gx + cw, cy:gy + ch, w:2 * cw + 10, h:2 * ch + 10, stroke:GREEN, sw:3.2, rx:6, z:4, fw:[.1, .45] });
      put(m, { t:"pill", id:"ans", cx:G.info.x, cy:G.info.y, txt:q.side ? prodTxt(rectOf(q), l) : ansStr(q), sz:fs * 1.15, fill:GREEN, z:8, fw:[.3, .65] });
    }
    if(id === "mis" && R.mis) put(m, { t:"pill", id:"mis", cx:G.info.x, cy:G.info.y + fs * 2.3, txt:R.mis.str + (R.mis.same ? ": not fully" : " ✗"), sz:fs * 1.05, fill:RED, z:8, fw:[.2, .55] });
    if(perimOn) perimSprites(m, gx, gy, 2 * cw, 2 * ch, q, id, q.side ? fs * .9 : 0);
    return m;
  }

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
