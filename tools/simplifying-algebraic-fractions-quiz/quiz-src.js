/* =====================================================================
   SIMPLIFYING ALGEBRAIC FRACTIONS — STUDENT QUIZZES (2026-12-09)    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/simplifying-algebraic-fractions-quiz/quiz-src.js + the
   teaching tool's maths, steps and board
   (tools/tool-shell/src/simplifying-algebraic-fractions.html), joined by
   tools/simplifying-algebraic-fractions-quiz/build.py. Fix the engine in the
   tool, then re-run build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.SAFQ.scope): Simplify · Multiply and
   divide · Add and subtract · Mixed. Each runs Sweet to Spicy within its
   dot point (MA5-ALG-P-01, fractions with pronumerals and indices).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE FACTOR TILES and nothing else: the tool's own board for
   that question, with Show me ▸ / ◀. Before checking it stops early (the
   factors; for adding, the common denominator), so the answer stays
   hidden; after checking it unlocks, and a wrong first answer plays it to
   the end. Sweet and Mild have the tiles beside the question; Medium and
   Spicy have them on request, and opening them is recorded.

   Answers: a stacked fraction (a top box over a bottom box) typed like
   2a over 3b^2; a single term; a whole number; or multiple choice.
   Marking: only the FIRST check scores; Check again lets them fix it; an
   empty or unreadable check, or a nudge (equal but not simplest, the
   negative underneath, a × a not written as a²), is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"simplifying-algebraic-fractions-mixed-student-quiz", title:"Simplifying Algebraic Fractions", short:"Mixed", mastery:"simplifying-algebraic-fractions" }, window.SAFQ || {});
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
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, speed:1, settle:0,
  probe:{ on:false, V:null }, rows:[], sel:-1, note:"",
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", neg:false, maxE:5, letters:"mix", miscon:false, negIdx:false }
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
   THE TEACHING TOOL'S MATHS, STEPS AND BOARD (copied by build.py)
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   ALGEBRA FOR THE QUIZ: sums of monomials, compared exactly
   ===================================================================== */
const mKey = m => letOf(m).map(l => l + m.e[l]).join("");
function pNorm(ms){ const map = new Map(); ms.forEach(m => { const k = mKey(m), o = map.get(k); if(o) o.c += m.c; else map.set(k, Mo(m.c, m.e)); }); return [...map.values()].filter(m => m.c !== 0); }
function pMulP(A, B){ const out = []; A.forEach(a => B.forEach(b => out.push(mMul(a, b)))); return pNorm(out); }
function pEqP(A, B){ const a = pNorm(A), b = pNorm(B); return a.length === b.length && a.every(m => b.some(n => mEq(m, n))); }
/* two fractions are equal when they cross-multiply to the same thing */
const fEq = (f, g) => pEqP(pMulP(f.n, [g.d]), pMulP(g.n, [f.d]));
const fNeg = f => FR(f.n.map(mNeg), f.d);
const fFlip = f => f.n.length === 1 ? FR(f.d, f.n[0]) : null;
function mDiv(a, b){ /* a over b as a fraction in simplest form */ return simplest(a, b).f; }
function fMul(f, g){ return simplest(mMul(f.n[0], g.n[0]), mMul(f.d, g.d)).f; }
function lcmM(ms){
  const cnt = {};
  ms.forEach(m => { const ks = factorsOf(Mo(Math.abs(m.c), m.e)), here = {}; ks.forEach(k => { here[k] = (here[k] || 0) + 1; }); for(const k in here) cnt[k] = Math.max(cnt[k] || 0, here[k]); });
  const keys = []; Object.keys(cnt).sort(byKey).forEach(k => { for(let i = 0; i < cnt[k]; i++) keys.push(k); });
  return monoOf(keys);
}
/* the sum of fractions over their lowest common denominator, in simplest form */
function fSum(fs, signs){
  const L = lcmM(fs.map(f => f.d));
  let top = [];
  fs.forEach((f, i) => { const k = simplest(L, f.d).f.n[0]; top = top.concat(f.n.map(m => { const t = mMul(m, k); return signs && signs[i] < 0 ? mNeg(t) : t; })); });
  top = pNorm(top);
  if(top.length === 1) return simplest(top[0], L).f;
  return FR(top, L);
}
/* simplest form: no factor on top (of every term) also underneath, a positive bottom, like terms collected */
function isSimplest(f){
  if(f.d.c < 0) return false;
  const n = pNorm(f.n); if(n.length !== f.n.length) return false;
  if(n.length === 1) return !pairUp(factorsOf(Mo(Math.abs(n[0].c), n[0].e)), factorsOf(f.d)).pairs.length;
  const h = n.slice(1).reduce((a, m) => hcfM(a, m), n[0]);
  return !pairUp(factorsOf(h), factorsOf(f.d)).pairs.length;
}

/* ---------------- reading what is typed: 2a, −3x^2y, 9x − 2, b², (x + 1) ---------------- */
const PARSE_MSG = { chars:"Use numbers, letters, ^ for an index, + and −.", x2:"Type an index with ^, like x^2 (or x²), not x2.",
  pow:"Put a number after ^ for the index.", gap:"Something is missing: check the + and − signs.", empty:"Type your answer first.", order:"Put the number in front: 3x, not x3." };
function readPoly(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(ch => SUPD.indexOf(ch)).join(""));
  if(!s) return { err:"empty" };
  if(/^\(.*\)$/.test(s) && !/\).*\(/.test(s.slice(1, -1))) s = s.slice(1, -1);
  if(/[^0-9a-z^+\-]/.test(s)) return { err:"chars" };
  let i = 0, rep = false; const ms = [];
  while(i < s.length){
    let sg = 1;
    if(s[i] === "+" || s[i] === "-"){ sg = s[i] === "-" ? -1 : 1; i++; } else if(ms.length) return { err:"gap" };
    const st = i; let c = null;
    while(i < s.length && /[0-9]/.test(s[i])) i++;
    if(i > st) c = Number(s.slice(st, i));
    const e = {};
    while(i < s.length && /[a-z]/.test(s[i])){
      const l = s[i++]; let p = 1;
      if(s[i] === "^"){ i++; const s2 = i; while(i < s.length && /[0-9]/.test(s[i])) i++; if(i === s2) return { err:"pow" }; p = Number(s.slice(s2, i)); }
      else if(/[0-9]/.test(s[i] || "")) return { err:"x2" };
      if(e[l]) rep = true;
      e[l] = (e[l] || 0) + p;
    }
    if(s[i] === "^") return { err:"pow" };
    if(i === st) return { err:"gap" };
    ms.push(Mo(sg * (c == null ? 1 : c), e));
  }
  if(!ms.length) return { err:"empty" };
  return { ms, rep };
}
const empty = s => String(s == null ? "" : s).trim() === "";

/* =====================================================================
   THE WORKED SOLUTION, line by line, as tokens (a token can become a box)
   A line is { lead, parts:[ {h} | {fr:[rowTokens, rowTokens]} ] }; a token is { h, box:Mo? }.
   ===================================================================== */
const TMS = `<span class="tms">×</span>`;
const tk = (h, box) => ({ h, box:box || null });
const keyMo = k => k === "-1" ? Mo(-1) : isLet(k) ? Mo(1, { [k]:1 }) : Mo(Number(k));
function rowTok(keys, ids){ if(!keys.length) return [tk("1")]; const out = []; keys.forEach((k, i) => { if(i) out.push(tk(TMS)); out.push(Object.assign(tk(fH(k), k === "-1" ? null : keyMo(k)), { id:ids ? ids[i] : null })); }); return out; }
const opT = o => tk(`<span class="op">${o}</span>`);
function simpLinesT(R, top, bot){
  /* the factors (pairs struck once settled), then what's left ÷ the HCF */
  const pid = new Set(R.P.pairs.flatMap(p => [R.top[p[0]].id, R.bot[p[1]].id]));
  const L = [];
  L.push({ kind:"factors", parts:[{ fr:[rowTok(top.map(t => t.key), top.map(t => t.id)), rowTok(bot.map(t => t.key), bot.map(t => t.id))] }], pid });
  if(R.pairs){
    const lt = R.tl.map(t => t.key), lb = R.bl.map(t => t.key);
    const parts = [lb.length ? { fr:[rowTok(lt), rowTok(lb)] } : { h:rowTok(lt) }];
    parts.push({ hcf:true, h:[tk(`<span class="mk cG">÷ `), tk(mH(R.hcf), R.hcf.c > 0 ? R.hcf : null), tk(`</span>`)] });
    L.push({ kind:"left", parts });
  }
  return L;
}
/* every line of the worked solution for a question (the answer line last, never a box) */
function workLinesT(q, R){
  const L = [];
  if(q.tab === 2){
    const g = R.g2;
    if(q.op === "÷") L.push({ kind:"flip", parts:[{ h:[tk(fracH(q.f1)), opT("×")] }, { fr:[[tk(mH(g.n[0]), g.n[0])], [tk(mH(g.d), g.d)]] }] });
    L.push({ kind:"one", parts:[{ fr:[[tk(mH(q.f1.n[0]), q.f1.n[0]), tk(TMS), tk(mH(g.n[0]), g.n[0])], [tk(mH(q.f1.d), q.f1.d), tk(TMS), tk(mH(g.d), g.d)]] }] });
  }
  if(q.tab === 1 || q.tab === 2) simpLinesT(R, R.top, R.bot).forEach(x => L.push(x));
  if(q.tab === 3){
    if(!R.same){
      const ren = (f, k, c) => isOne(k) ? [{ h:[tk(fracH(f))] }] : [{ fr:[[tk(mH(f.n[0])), tk(TMS), tk(`<span class="${c}">${mH(k)}</span>`, k)], [tk(mH(f.d)), tk(TMS), tk(`<span class="${c}">${mH(k)}</span>`)]] }];
      L.push({ kind:"ren", parts:ren(q.f1, R.k1, "c1").concat([{ h:[opT(q.op)] }], ren(q.f2, R.k2, "c2")) });
      L.push({ kind:"renamed", parts:[{ fr:[[tk(mH(R.N1), R.N1)], [tk(mH(R.L), R.L)]] }, { h:[opT(q.op)] }, { fr:[[tk(mH(R.N2), R.N2)], [tk(mH(R.L), R.L)]] }] });
    }
    const sg2 = q.op === "−" ? mNeg(R.N2) : R.N2;
    L.push({ kind:"add", parts:[{ fr:[[tk(polyH([R.N1, sg2]))], [tk(mH(R.L))]] }] });
    if(R.sum.length === 1){
      L.push({ kind:"sum", parts:[{ fr:[[tk(mH(R.sum[0]), R.sum[0])], [tk(mH(R.L), R.L)]] }] });
      if(R.pairs) simpLinesT(R, R.top, R.bot).forEach(x => L.push(x));
    }
  }
  L.push({ kind:"ans", parts:[{ h:[tk(fracH(R.ans))] }] });
  return L;
}
/* a line as HTML; chosen boxes become @F#@ in order */
function lineHT(ln, boxes, fields, struck){
  const row = toks => toks.map(t => {
    if(t.box && boxes && boxes.has(t)){ fields.push({ t:"mono", ans:t.box, wrongs:[] }); return `@F${fields.length - 1}@`; }
    const cut = struck && t.id && ln.pid && ln.pid.has(t.id);
    return cut ? `<span class="fx cut">${t.h}</span>` : t.h;
  }).join("");
  return ln.parts.map(p => p.fr ? hf(row(p.fr[0]), row(p.fr[1])) : row(p.h)).join("");
}
function solH(q, R){
  const L = workLinesT(q, R);
  /* drop a line that only repeats the one before (the sum line when there was nothing to add up) */
  const out = [`<span class="nw">${qH(q)}</span>`]; let prev = "";
  L.forEach(ln => { const h = lineHT(ln, null, [], true); if(h !== prev) out.push(`<span class="nw">${h}</span>`); prev = h; });
  return `<span class="sol">${out.join(`<span class="eqS">=</span>`)}</span>`;
}

/* =====================================================================
   THE USUAL MISTAKES — each a different value, with its own message
   ===================================================================== */
function simpSlips(N, D, ans){
  const out = [];
  const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
  const a = ans.n[0], ls = [...new Set(letOf(N).concat(letOf(D)))].sort();
  /* the top cancels completely: "it's 2x" */
  if(isOne(Mo(Math.abs(a.c), a.e)) && !isOne(ans.d)) add(FR(a.c < 0 ? mNeg(ans.d) : ans.d), `The top didn't disappear: every factor on top was in a pair, and each pair is 1. So 1 is left on top.`);
  /* leftovers put on the wrong side: every index difference on top */
  if(ls.some(l => (N.e[l] || 0) < (D.e[l] || 0))){
    const e = {}; ls.forEach(l => { e[l] = Math.abs((N.e[l] || 0) - (D.e[l] || 0)); });
    const l0 = ls.find(l => (N.e[l] || 0) < (D.e[l] || 0));
    add(FR(Mo(a.c, e), Mo(ans.d.c)), `The ${LV(l0)}s left over stay underneath: there were more of them on the bottom, so that's where the leftovers are.`);
  }
  /* indices divided, not the pairs taken away */
  ls.forEach(l => { const t = N.e[l], b = D.e[l]; if(t && b >= 2 && t % b === 0 && t / b !== t - b){ const e = Object.assign({}, a.e); e[l] = t / b; add(FR(Mo(a.c, e), ans.d), `${LV(l)}${supH(t)} over ${LV(l)}${supH(b)} isn't ${LV(l)}${supH(t / b)}: the indices aren't divided. ${cap(word(b))} pairs come out, and ${t} − ${b} = ${t - b} factors of ${LV(l)} are left.`); } });
  /* indices added */
  ls.forEach(l => { const t = N.e[l], b = D.e[l]; if(t && b){ const e = Object.assign({}, a.e); const dd = Object.assign({}, ans.d.e); delete dd[l]; e[l] = t + b; add(FR(Mo(a.c, e), Mo(ans.d.c, dd)), `Dividing doesn't add the indices: each ${LV(l)} on top pairs with one underneath, and a pair is 1.`); } });
  /* the numbers the wrong way up (12/18 written as 3/2) */
  if(Math.abs(a.c) !== Math.abs(ans.d.c)) add(FR(Mo(Math.sign(a.c) * ans.d.c, a.e), Mo(Math.abs(a.c), ans.d.e)), `Check the numbers: what's left of ${minus(N.c)} stays on top, and what's left of ${D.c} stays underneath.`);
  /* the numbers left out */
  if(Math.abs(a.c) !== 1 || ans.d.c !== 1) add(FR(Mo(Math.sign(a.c), a.e), Mo(1, ans.d.e)), `The pronumerals are right, but the numbers are factors too: ${minus(N.c)} over ${D.c} simplifies as well.`);
  return out;
}
function slipsOfQ(q, R){
  const ans = R.ans;
  if(q.tab === 1) return simpSlips(q.f.n[0], q.f.d, ans);
  if(q.tab === 2){
    const out = [];
    const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
    if(q.op === "÷"){
      add(fMul(q.f1, q.f2), `Dividing by a fraction means multiplying by it turned over: ÷ ${fracH(q.f2)} is × ${fracH(R.g2)}.`);
      const f1r = fFlip(q.f1); if(f1r) add(fMul(f1r, R.g2), `Only the fraction you divide by is turned over (the second one), not the first.`);
      if(f1r) add(fMul(f1r, q.f2), `Turn over the second fraction (the one you divide by), not the first.`);
    }
    simpSlips(R.N, R.D, ans).forEach(o => add(o.f, o.msg));
    return out;
  }
  const out = [];
  const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
  const s2 = q.op === "−" ? -1 : 1;
  /* tops not renamed */
  if(!R.same){ const top = addM(q.f1.n[0], s2 < 0 ? mNeg(q.f2.n[0]) : q.f2.n[0]); if(top.length) add(top.length === 1 ? simplest(top[0], R.L).f : FR(top, R.L), `Renaming changes the bottom AND the top: each fraction is multiplied by what its bottom is missing, on the top as well, so its value doesn't change.`); }
  /* tops and bottoms both added */
  const db = addM(q.f1.d, s2 < 0 ? mNeg(q.f2.d) : q.f2.d), nt = addM(q.f1.n[0], s2 < 0 ? mNeg(q.f2.n[0]) : q.f2.n[0]);
  if(db.length === 1 && nt.length && db[0].c !== 0) add(nt.length === 1 ? simplest(nt[0], db[0]).f : FR(nt, db[0]), `The bottoms aren't ${q.op === "+" ? "added" : "subtracted"}: the fractions need the same bottom first, and then only the tops are ${q.op === "+" ? "added" : "subtracted"}.`);
  /* the second top added instead of taken away (or the other way) */
  const wrongS = fSum([FR(R.N1, R.L), FR(R.N2, R.L)], [1, -s2]);
  add(wrongS, q.op === "−" ? `The second top is taken away: ${mH(R.N1)} − ${mH(R.N2)}, not +.` : `The tops are added: ${mH(R.N1)} + ${mH(R.N2)}.`);
  /* a renamed top multiplied by the number only */
  [[q.f1, R.k1, 1], [q.f2, R.k2, 2]].forEach(([f, k, i]) => {
    if(isOne(k) || !letOf(k).length) return;
    const kn = Mo(k.c), n1 = i === 1 ? mMul(q.f1.n[0], kn) : R.N1, n2 = i === 2 ? mMul(q.f2.n[0], kn) : R.N2;
    add(fSum([FR(n1, R.L), FR(n2, R.L)], [1, s2]), `${fracH(f)} needs ${mH(k)} on the bottom, so its top is multiplied by ${mH(k)} too: the pronumeral as well as the number.`);
  });
  if(R.sum.length === 1) simpSlips(R.sum[0], R.L, ans).forEach(o => add(o.f, o.msg));
  return out;
}

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set();
const SETS = { sweet:{ neg:false, maxE:4, letters:"xy" }, mild:{ neg:false, maxE:4, letters:"mix" }, medium:{ neg:true, maxE:5, letters:"mix" }, spicy:{ neg:true, maxE:8, letters:"mix" } };
/* a question from one of the tool's generators: new, fits the board, and passes the test */
function findQ(gen, ok){
  for(let t = 0; t < 900; t++){
    const q = gen(); if(!q) continue;
    const c = okQ(q); if(!c.ok) continue;
    const key = qText(q); if(USED.has(key)) continue;
    if(ok && !ok(q, c.R)) continue;
    USED.add(key); return q;
  }
  throw new Error("no question for " + gen);
}
const qLetters = q => lettersOf(q);
const allE = q => (q.tab === 1 ? [q.f] : [q.f1, q.f2]).flatMap(f => f.n.concat([f.d])).flatMap(m => Object.values(m.e));
const hasNeg = q => (q.tab === 1 ? [q.f] : [q.f1, q.f2]).some(f => f.n.concat([f.d]).some(m => m.c < 0));
const F1 = { /* simplify: what's left, and where */
  top:(q, R) => !R.bl.length && R.tl.some(t => isLet(t.key)),
  bot:(q, R) => R.tl.length > 0 && !R.tl.some(t => isLet(t.key)) && R.bl.some(t => isLet(t.key)),
  one:(q, R) => !R.tl.length && R.bl.length > 0,
  both:(q, R) => R.tl.some(t => isLet(t.key)) && R.bl.some(t => isLet(t.key)),
  pos:q => !hasNeg(q),
  negTop:q => q.f.n[0].c < 0 && q.f.d.c > 0,
  negBoth:q => q.f.n[0].c < 0 && q.f.d.c < 0,
  big:q => Math.max(...allE(q)) >= 5
};
const all = (...fs) => (q, R) => fs.every(f => f(q, R));
const S1 = (lv, kind, ok) => findQ(() => gen1(SETS[lv], kind), ok);
const S2 = (lv, kind, ok) => findQ(() => gen2(SETS[lv], kind), ok);
const S3 = (lv, kind, ok) => findQ(() => gen3(SETS[lv], kind), ok);
const oneLet = q => qLetters(q).length === 1, twoLet = q => qLetters(q).length === 2;

/* multiplying and dividing: each fraction already simplest, the pairs across the two (a top in one, a bottom in the other) */
const TWO_L = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]];
function genMD(lv, op, nLet){
  const E = lv === "spicy" ? 5 : lv === "medium" ? 4 : 3, e = () => rnd(1, E);
  const g1 = pick([1, 2, 3, 4, 5, 6]), g2 = pick([1, 2, 3, 4, 5]);
  const A = g1 * pick([1, 1, 2, 3, 5]), D = g1 * pick([1, 2, 3, 4, 5, 7]), C = g2 * pick([1, 1, 2, 3, 5, 7]), B = g2 * pick([1, 2, 3, 4, 5]);
  if(gcd(A, B) !== 1 || gcd(C, D) !== 1 || A * C > 60 || B * D > 60) return null;
  const sA = SETS[lv].neg && Math.random() < .35 ? -1 : 1, sC = SETS[lv].neg && Math.random() < .25 ? -1 : 1;
  let f1, g;
  if(nLet === 1){
    const l = lv === "sweet" ? "x" : pick(["x", "a", "m", "p", "t", "n"]);
    if(Math.random() < .5){ f1 = FR(Mo(sA * A, { [l]:e() }), Mo(B)); g = FR(Mo(sC * C), Mo(D, { [l]:e() })); }
    else { f1 = FR(Mo(sA * A), Mo(B, { [l]:e() })); g = FR(Mo(sC * C, { [l]:e() }), Mo(D)); }
  } else {
    const [u, w] = pick(TWO_L);
    f1 = FR(Mo(sA * A, { [u]:e() }), Mo(B, { [w]:e() })); g = FR(Mo(sC * C, { [w]:e() }), Mo(D, { [u]:e() }));
    if(Math.random() < .3){ f1 = FR(Mo(sA * A, { [u]:e(), [w]:rnd(1, 2) }), Mo(B)); g = FR(Mo(sC * C), Mo(D, { [u]:e(), [w]:rnd(1, 3) })); }
  }
  return { tab:2, kind:op === "÷" ? "div" : "mul", op, f1, f2:op === "÷" ? FR(g.d, g.n[0]) : g };
}
const M2 = (lv, op, nLet, ok) => findQ(() => genMD(lv, op, nLet), ok);
/* simplifying with big indices: two pronumerals, indices up to 7 */
function genBig(lv){
  const [u, w] = pick(TWO_L), [a, b] = coefPair([1, 2, 3, 4], [1, 2, 3, 5], 40);
  const E = lv === "spicy" ? 7 : 6, ex = () => rnd(0, E);
  const s1 = SETS[lv].neg && Math.random() < .3 ? -1 : 1;
  return { tab:1, kind:"two", f:FR(Mo(s1 * a, { [u]:ex(), [w]:ex() }), Mo(b, { [u]:ex(), [w]:ex() })) };
}
const BIG = (lv, ok) => findQ(() => genBig(lv), (q, R) => F1.big(q) && qLetters(q).length === 2 && letOf(q.f.d).length && letOf(q.f.n[0]).length && (!ok || ok(q, R)));

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += f.t === "frac" ? 2 : 1; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false }, o, { steps:[s] });
}
const why = h => () => h;
const STOP = q => q.tab === 3 ? "lcd" : "factors";
/* the factor tiles for a question: how far they may go before checking */
function withModel(it, q, stop){
  if(!q || (q.tab === 3 && derive(q).same && stop !== "last")) return Object.assign(it, { mq:null });
  return Object.assign(it, { mq:q, stop:stop || STOP(q) });
}
const fracF = (q, R) => ({ t:"frac", ans:R.ans, slips:slipsOfQ(q, R) });
const QTXT = q => q.tab === 1 ? "Simplify." : q.tab === 2 ? "Simplify." : `${q.op === "+" ? "Add" : "Subtract"}, and simplify.`;
function qAns(q, cat){
  const R = derive(q);
  return withModel(item({ cat:cat || (q.tab === 1 ? "sf-simplify" : q.tab === 2 ? "sf-multiply" : "sf-add"), q:QTXT(q), qq:q,
    lines:[`<span class="qx">${qH(q)}</span><span class="eqS">=</span>@F0@`], fields:[fracF(q, R)], why:why(solH(q, R)) }), q);
}

/* the highest common factor: what the top and the bottom are both divided by */
function qHcf(q){
  const R = derive(q), n = q.f.n[0], d = q.f.d, h = R.hcf;
  const numOnly = Mo(gcd(n.c, d.c)), lets = Mo(1, h.e);
  const wrongs = [];
  if(!mEq(numOnly, h)) wrongs.push({ m:numOnly, msg:`That's the number part. The pronumerals pair up too: ${listAnd(letOf(h).map(l => LV(l) + supH(h.e[l])))} ${letOf(h).length > 1 ? "are" : "is"} on both the top and the bottom.` });
  if(!mEq(lets, h) && letOf(h).length) wrongs.push({ m:lets, msg:`The numbers pair up too: ${gcd(n.c, d.c)} goes into ${n.c} and ${d.c}.` });
  return withModel(item({ cat:"sf-hcf", qq:q, q:`To simplify ${fracH(q.f)} in one go, the top and the bottom are both divided by their highest common factor. What is it?`,
    lines:[`<span class="whenL">HCF</span><span class="eqS">=</span>@F0@`], fields:[{ t:"mono", ans:h, wrongs }],
    why:why(`The pairs are ${listAnd(ordKeys(R.P.pairs.map(p => R.top[p[0]].key)).map(fH))}: together ${mH(h)}. ${solH(q, R)}`) }), q);
}

/* the missing index (no tiles: they would show it) */
function qIndex(kind, lv){
  const l = lv === "sweet" ? "x" : pick(["a", "m", "p", "x", "y", "n"]);
  if(kind === "top"){
    let a = rnd(5, 9), b = rnd(2, a - 2); if(a % b === 0 && a / b === a - b) b++;
    return withModel(item({ cat:"sf-index", q:`What number goes in the box?`, lines:[`${hf(LV(l) + supH(a), LV(l) + supH(b))}<span class="eqS">=</span><span class="nw">${LV(l)}<span class="pwBox">@F0@</span></span>`],
      fields:[{ t:"num", ans:a - b, wrongs:[{ v:a + b, msg:`Dividing doesn't add the indices: each ${LV(l)} underneath pairs with one on top, and a pair is 1.` }].concat(a % b === 0 ? [{ v:a / b, msg:`The indices aren't divided: ${word(b)} pairs come out, and ${a} − ${b} factors of ${LV(l)} are left.` }] : []) }],
      why:why(`${cap(word(b))} factors of ${LV(l)} on top pair with the ${word(b)} underneath, and each pair is 1. ${a} − ${b} = ${a - b} are left, on top: ${LV(l)}${supH(a - b)}.`) }), { tab:1, kind:"own", f:FR(Mo(1, { [l]:a }), Mo(1, { [l]:b })) }, "factors");
  }
  if(kind === "bot"){
    let b = rnd(5, 9), a = rnd(2, b - 2);
    return withModel(item({ cat:"sf-index", q:`What number goes in the box?`, lines:[`${hf(LV(l) + supH(a), LV(l) + supH(b))}<span class="eqS">=</span>${hf("1", `${LV(l)}<span class="pwBox">@F0@</span>`)}`],
      fields:[{ t:"num", ans:b - a, wrongs:[{ v:a - b, msg:`The leftovers are underneath, where there were more of them, so the index there is ${b} − ${a} = ${b - a} (a positive number).` }, { v:a + b, msg:`Dividing doesn't add the indices: each ${LV(l)} on top pairs with one underneath.` }] }],
      why:why(`All ${word(a)} factors of ${LV(l)} on top pair with ${word(a)} underneath, so the top is 1. ${b} − ${a} = ${b - a} are left underneath: ${hf("1", LV(l) + supH(b - a))}.`) }), { tab:1, kind:"own", f:FR(Mo(1, { [l]:a }), Mo(1, { [l]:b })) }, "factors");
  }
  /* two letters, a missing index in the question (work backwards) */
  const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]);
  const p = rnd(4, lv === "spicy" ? 9 : 7), r = rnd(1, p - 2), s = rnd(1, 3), t = rnd(s + 2, lv === "spicy" ? 9 : 6);
  const top = `${LV(u)}${supH(p)}${LV(w)}${supH(s)}`, ans = hf(`${LV(u)}${supH(p - r)}`, `${LV(w)}${supH(t - s)}`);
  return item({ cat:"sf-index", q:`What number goes in the box?`, lines:[`${hf(top, `${LV(u)}<span class="pwBox">@F0@</span>${LV(w)}${supH(t)}`)}<span class="eqS">=</span>${ans}`],
    fields:[{ t:"num", ans:r, wrongs:[{ v:p + (p - r), msg:`The ${LV(u)}s left are on top, so there were more on top: the bottom has fewer.` }] }],
    why:why(`${LV(u)}${supH(p)} over ${LV(u)}${supH(r)} leaves ${p} − ${r} = ${p - r} factors of ${LV(u)} on top, so the box is ${r}.`) });
}

/* which is equal? (multiple choice: the answer and the usual slips) */
function qWhich(q){
  const R = derive(q), opts = [R.ans];
  slipsOfQ(q, R).forEach(o => { if(opts.length < 4 && !opts.some(f => fEq(f, o.f))) opts.push(o.f); });
  const extra = [fNeg(R.ans), fFlip(R.ans)].filter(Boolean);
  extra.forEach(f => { if(opts.length < 4 && !opts.some(g => fEq(g, f))) opts.push(f); });
  return withModel(item({ cat:"sf-mistake", qq:q, q:`Which of these is ${fracH(q.f || q.f1).length && q.tab === 1 ? "equal to" : "the answer to"} ${qH(q)}?`,
    mc:shuffle(opts.map((f, i) => ({ h:`<span class="mo m">${fracH(f)}</span>`, ok:i === 0 }))), why:why(solH(q, R)) }), q);
}
/* what went wrong? A worked answer with one classic slip */
const WRONG_POOL = {
  1:[`The indices should have been added.`, `A pronumeral can't be divided by itself.`, `The numbers can't be simplified with pronumerals there.`],
  2:[`The fractions should have been added, not multiplied.`, `Both fractions should have been turned over.`, `The numbers can't be simplified with pronumerals there.`],
  3:[`The fractions should have been multiplied.`, `The bottoms should be added as well as the tops.`, `Fractions with pronumerals underneath can't be added.`]
};
function qWhatSlip(q, re){
  const R = derive(q), sl = slipsOfQ(q, R), slip = sl.find(o => re.test(o.msg)) || sl[0];
  if(!slip) return qWhich(q);
  const n = who();
  const opts = [slip.msg, `Nothing is wrong: this is right.`].concat(shuffle(WRONG_POOL[q.tab]).slice(0, 2));
  return withModel(item({ cat:"sf-mistake", qq:q, ask:`What went wrong?`,
    working:`<span class="who">${n}'s answer</span><span class="nw">${qH(q)}</span><span class="eqS">=</span><span class="nw">${fracH(slip.f)}</span>`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))), why:why(`${slip.msg} ${solH(q, R)}`) }), q, "last");
}
/* a factor divided out of a sum (Medium and Spicy, adding): the trays */
function qCancelSum(lv){
  const q = S3(lv, "lets", (qq, R) => R.sum.length === 2 && R.sum.some(m => letOf(m).some(l => letOf(R.L).includes(l))));
  const R = derive(q), n = who();
  const l = letOf(R.L).find(l2 => R.sum.some(m => m.e[l2]) && !R.sum.every(m => m.e[l2]));
  const fake = (() => { /* divide the l out of the one term that has it, and out of the bottom */
    const top = R.sum.map(m => m.e[l] ? Mo(m.c, Object.assign({}, m.e, { [l]:m.e[l] - 1 })) : m), e = Object.assign({}, R.L.e, { [l]:R.L.e[l] - 1 });
    return FR(top, Mo(R.L.c, e)); })();
  const opts = [`${LV(l)} isn't in every term on top, so it can't be divided out: it was right before.`, `Nothing is wrong: dividing out ${LV(l)} is right.`,
    `${LV(l)} should have been divided out of both terms on top.`, `The bottom should have been left alone, and ${LV(l)} only divided out of the top.`];
  return withModel(item({ cat:"sf-mistake", qq:q, ask:`What went wrong?`,
    working:`<span class="who">${n}'s answer</span><span class="nw">${qH(q)}</span><span class="eqS">=</span><span class="nw">${fracH(R.ans)}</span><span class="eqS">=</span><span class="nw">${fracH(fake)}</span>`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))),
    why:why(`The top is a sum: ${LV(l)} is in one term but not the other, so it isn't a factor of the whole top and can't be divided out. ${solH(q, R)}`) }), q, "last");
}

/* true for every value: the question and the answer give the same number */
const subM = (m, V) => { const ls = letOf(m), a = Math.abs(m.c), parts = []; if(a !== 1 || !ls.length) parts.push(String(a)); ls.forEach(l => { const v = V[l]; parts.push((v < 0 ? `(−${-v})` : String(v)) + (m.e[l] > 1 ? supH(m.e[l]) : "")); }); return (m.c < 0 ? "−" : "") + parts.join(" × "); };
function qValue(lv){
  for(let t = 0; t < 200; t++){
    const q = S1(lv, pick(["one", "two"]), (qq, R) => F1.top(qq, R));
    const R = derive(q), ls = qLetters(q), V = {}; ls.forEach(l => { V[l] = pick([2, 3, -2]); });
    const qv = fracVal(q.f, V), av = fracVal(R.ans, V);
    if(!qv || qv.q !== 1n || Math.abs(Number(qv.p)) > 2000) continue;
    const val = Number(qv.p), vl = ls.map(l => `${LV(l)} = ${minus(V[l])}`).join(", ");
    return withModel(item({ cat:"sf-value", qq:q, q:`${qH(q)} simplifies to ${fracH(R.ans)}. Check it with ${vl}: work out each one.`,
      lines:[`<span class="qx">${qH(q)}</span><span class="eqS">=</span><span class="mxs">${hf(subM(q.f.n[0], V), subM(q.f.d, V))}</span><span class="eqS">=</span>@F0@`,
        `<span class="qx">${fracH(R.ans)}</span><span class="eqS">=</span><span class="mxs">${subM(R.ans.n[0], V)}</span><span class="eqS">=</span>@F1@`],
      fields:[{ t:"num", ans:val, wrongs:[] }, { t:"num", ans:Number(av.p), wrongs:[] }],
      why:why(`Both come to ${minus(val)}. That isn't luck: dividing out the pairs divides by 1 each time, so they are equal for every value where the question has one.`) }), q, "last");
  }
  return qAns(S1(lv, "one"));
}
/* where has it no value? (dividing by 0) */
function zeroLetters(q){
  const fs = q.tab === 1 ? [q.f] : [q.f1, q.f2];
  const ls = new Set(fs.flatMap(f => letOf(f.d)));
  if(q.tab === 2 && q.op === "÷") letOf(q.f2.n[0]).forEach(l => ls.add(l));
  return [...ls].sort();
}
function qDomain(q){
  const R = derive(q), Z = zeroLetters(q), L0 = qLetters(q);
  const when = ls => ls.length === 1 ? `When ${LV(ls[0])} = 0` : `When ${LV(ls[0])} = 0 or ${LV(ls[1])} = 0`;
  const opts = [when(Z)];
  const cands = [];
  if(Z.length > 1) Z.forEach(l => cands.push(`Only when ${LV(l)} = 0`));
  L0.filter(l => !Z.includes(l)).forEach(l => cands.push(`When ${LV(l)} = 0`));
  cands.push(`When ${LV(L0[0])} = 1`, `It has a value for every number`, `When ${LV(L0[0])} is negative`);
  cands.forEach(c => { if(opts.length < 4 && !opts.includes(c)) opts.push(c); });
  const div = q.tab === 2 && q.op === "÷" && letOf(q.f2.n[0]).length;
  return withModel(item({ cat:"sf-value", qq:q, q:`For which values does ${qH(q)} have no value?`,
    mc:shuffle(opts.map((h, i) => ({ h, ok:i === 0 }))),
    why:why(`Dividing by 0 has no value. ${Z.length > 1 ? `A bottom is 0 when ${LV(Z[0])} = 0 or ${LV(Z[1])} = 0` : `A bottom is 0 when ${LV(Z[0])} = 0`}${div ? `, and dividing by ${fracH(q.f2)} means dividing by 0 when its top is 0` : ""}. The answer ${fracH(R.ans)} may have a value there, but the question doesn't: they are equal everywhere else.`) }), q, "last");
}
/* the answer with negative indices (Indices B) */
function qNegIdx(lv){
  const q = S1(lv, "two", (qq, R) => F1.both(qq, R) && !hasNeg(qq) && R.ans.d.c === 1 && Math.abs(R.ans.n[0].c) > 1);
  const R = derive(q), a = R.ans, n = a.n[0], d = a.d;
  const neg = (top, bot) => { const ls = [...new Set(letOf(top).concat(letOf(bot)))].sort(); return mH(Mo(top.c, {})).replace(/^1$/, "") + ls.map(l => LV(l) + (top.e[l] ? supH(top.e[l]) : `<span class="sp">−${bot.e[l]}</span>`)).join(""); };
  const right = neg(n, d);
  const flipped = (() => { const ls = [...new Set(letOf(n).concat(letOf(d)))].sort(); return String(n.c) + ls.map(l => LV(l) + (n.e[l] ? `<span class="sp">−${n.e[l]}</span>` : supH(d.e[l]))).join(""); })();
  const forgot = String(n.c) + [...new Set(letOf(n).concat(letOf(d)))].sort().map(l => LV(l) + supH(n.e[l] || d.e[l])).join("");
  const halfNeg = hf(String(n.c), "") ;
  void halfNeg;
  const opts = [right, flipped, forgot, `${hf(String(n.c), mH(Mo(1, d.e)))}<span class="sp">−1</span>`].filter((h, i, arr) => arr.indexOf(h) === i);
  return withModel(item({ cat:"sf-extra", qq:q, q:`Simplify ${qH(q)}, then write the answer with negative indices (no fraction).`,
    mc:shuffle(opts.slice(0, 4).map((h, i) => ({ h:`<span class="mo m">${h}</span>`, ok:i === 0 }))),
    why:why(`${solH(q, R)}. Underneath, ${mH(Mo(1, d.e))} is the same as multiplying by ${right.replace(/^[^<]*/, "")} with the indices negative: ${fracH(a)} = ${right}.`) }), q, "last");
}

/* work backwards: the missing top or bottom (simplify), the missing fraction (× ÷ + −) */
function qBackSimp(lv){
  const q = S1(lv, "two", (qq, R) => F1.both(qq, R) && !hasNeg(qq));
  const R = derive(q), topMiss = Math.random() < .5;
  const line = topMiss ? `${hf("@F0@", mH(q.f.d))}<span class="eqS">=</span>${fracH(R.ans)}` : `${hf(mH(q.f.n[0]), "@F0@")}<span class="eqS">=</span>${fracH(R.ans)}`;
  const ans = topMiss ? q.f.n[0] : q.f.d;
  const wrongs = [{ m:topMiss ? R.ans.n[0] : R.ans.d, msg:`That's what is left ${topMiss ? "on top" : "underneath"} after the pairs are divided out. The box is the whole ${topMiss ? "top" : "bottom"} before they were.` }];
  return item({ cat:"sf-back", q:`What goes in the box?`, lines:[line], fields:[{ t:"mono", ans, wrongs }],
    why:why(`${topMiss ? `The bottom ${mH(q.f.d)} is ${mH(R.ans.d)} × ${mH(R.hcf)}, so the top is ${mH(R.ans.n[0])} × ${mH(R.hcf)} = ${mH(ans)}` : `The top ${mH(q.f.n[0])} is ${mH(R.ans.n[0])} × ${mH(R.hcf)}, so the bottom is ${mH(R.ans.d)} × ${mH(R.hcf)} = ${mH(ans)}`}. ${solH(q, R)}`) });
}
function qBackOp(q){
  const R = derive(q), target = R.ans;
  let ansF, line, msg;
  if(q.tab === 2){
    const missSecond = true; void missSecond;
    ansF = q.op === "÷" ? q.f2 : q.f2;
    line = `${fracH(q.f1)}<span class="op">${q.op}</span>@F0@<span class="eqS">=</span>${fracH(target)}`;
    msg = q.op === "÷" ? `Check: ${fracH(q.f1)} × (your fraction turned over) should be ${fracH(target)}.` : `Check: ${fracH(q.f1)} × your fraction should be ${fracH(target)}.`;
  } else {
    ansF = q.f2;
    line = `${fracH(q.f1)}<span class="op">${q.op}</span>@F0@<span class="eqS">=</span>${fracH(target)}`;
    msg = `Check: ${fracH(q.f1)} ${q.op} your fraction should be ${fracH(target)}.`;
  }
  const slips = [];
  if(q.tab === 2){ const inv = q.op === "÷" ? fFlip(q.f2) : fFlip(q.f2); if(inv && !fEq(inv, ansF)) slips.push({ f:inv, msg:`That's upside down. ${msg}` }); }
  else { const wrongSign = fSum([target, q.f1], [1, 1]); if(!fEq(wrongSign, ansF)) slips.push({ f:wrongSign, msg:q.op === "+" ? `That adds ${fracH(q.f1)} to the answer. The missing fraction is what is added to ${fracH(q.f1)} to make ${fracH(target)}: ${fracH(target)} − ${fracH(q.f1)}.` : `That adds the two. The missing fraction is what is taken away from ${fracH(q.f1)} to leave ${fracH(target)}: ${fracH(q.f1)} − ${fracH(target)}.` }); }
  return item({ cat:"sf-back", q:`What fraction goes in the box? Write it in simplest form.`, lines:[line], fields:[{ t:"frac", ans:simplestF(ansF), slips }],
    why:why(`${q.tab === 2 ? (q.op === "÷" ? `Dividing by the box gives ${fracH(target)}, so the box is ${fracH(q.f1)} ÷ ${fracH(target)}` : `The box is ${fracH(target)} ÷ ${fracH(q.f1)}`) : q.op === "+" ? `The box is ${fracH(target)} − ${fracH(q.f1)}` : `The box is what is taken away from ${fracH(q.f1)} to leave ${fracH(target)}: ${fracH(q.f1)} − ${fracH(target)}`} = ${fracH(simplestF(ansF))}. Check: ${solH(q, R)}`) });
}
const simplestF = f => f.n.length === 1 ? simplest(f.n[0], f.d).f : f;

/* turn it over: dividing is multiplying by the reciprocal */
function qFlip(lv){
  const q = M2(lv, "÷", lv === "sweet" ? 1 : pick([1, 2]), qq => !hasNeg(qq));
  const g = derive(q).g2;
  return withModel(item({ cat:"sf-multiply", qq:q, q:`Dividing by ${fracH(q.f2)} is the same as multiplying by which fraction?`,
    lines:[`<span class="nw">÷ ${fracH(q.f2)}</span><span class="eqS">=</span><span class="nw">× @F0@</span>`],
    fields:[{ t:"frac", ans:simplestF(g), slips:[{ f:simplestF(q.f2), msg:`That's the same fraction. Dividing by a fraction is multiplying by it turned over (its reciprocal).` }] }],
    why:why(`Turn it over: the top goes underneath and the bottom goes on top. ÷ ${fracH(q.f2)} = × ${fracH(g)}, just as ÷ ${hf(2, 3)} = × ${hf(3, 2)}.`) }), q, "flip");
}
/* the lowest common denominator, and renaming */
function qLcd(q){
  const R = derive(q), prod = mMul(q.f1.d, q.f2.d);
  const wrongs = [];
  if(!mEq(prod, R.L)) wrongs.push({ m:prod, msg:`${mH(prod)} works as a common denominator, but it isn't the lowest: it has factors that both bottoms share twice. The lowest takes each factor as many times as the bottom that has the most of it.` });
  [q.f1.d, q.f2.d].forEach(d => { if(!mEq(d, R.L)) wrongs.push({ m:d, msg:`${mH(d)} is only one of the bottoms: the common denominator must contain both.` }); });
  return withModel(item({ cat:"sf-lcd", qq:q, q:`What is the lowest common denominator of ${fracH(q.f1)} and ${fracH(q.f2)}?`,
    lines:[`<span class="whenL">LCD</span><span class="eqS">=</span>@F0@`], fields:[{ t:"mono", ans:R.L, wrongs }],
    why:why(`It must contain each bottom: ${mH(q.f1.d)} = ${prodS(R.D1)}, ${mH(q.f2.d)} = ${prodS(R.D2)}. Take every factor as many times as the bottom with the most of it: ${prodS(R.slots.map(s2 => s2.key))} = ${mH(R.L)}.`) }), q, "bottoms");
}
function qRename(q){
  const R = derive(q), which = isOne(R.k1) ? 2 : 1, f = which === 1 ? q.f1 : q.f2, k = which === 1 ? R.k1 : R.k2, N = which === 1 ? R.N1 : R.N2;
  const wrongs = [{ m:f.n[0], msg:`The bottom was multiplied by ${mH(k)}, so the top must be multiplied by ${mH(k)} too, or the fraction changes.` }];
  if(!mEq(k, N)) wrongs.push({ m:k, msg:`${mH(k)} is what the top is multiplied by. Multiply: ${mH(f.n[0])} × ${mH(k)}.` });
  return withModel(item({ cat:"sf-lcd", qq:q, q:`Write ${fracH(f)} with the bottom ${mH(R.L)}.`,
    lines:[`<span class="qx">${fracH(f)}</span><span class="eqS">=</span>${hf("@F0@", mH(R.L))}`], fields:[{ t:"mono", ans:N, wrongs }],
    why:why(`${mH(f.d)} × ${mH(k)} = ${mH(R.L)}, so the top is multiplied by ${mH(k)} as well: ${mH(f.n[0])} × ${mH(k)} = ${mH(N)}. ${hf(`×${mH(k)}`, `×${mH(k)}`)} is ×1, so the value doesn't change.`) }), q, "lcd");
}

/* fill the missing values in a worked solution: never in the answer line, one box a line */
function qWorking(q, n){
  const R = derive(q), L = workLinesT(q, R);
  const lastH = lineHT(L[L.length - 1], null, [], false);
  const body = L.filter(ln => ln.kind !== "ans" && lineHT(ln, null, [], false) !== lastH);
  const cands = [];
  body.forEach(ln => { const toks = ln.parts.flatMap(p => p.fr ? p.fr[0].concat(p.fr[1]) : p.h); toks.forEach(t => { if(t.box && !(t.box.c === 1 && !letOf(t.box).length)) cands.push({ ln, t }); }); });
  const chosen = new Set(), lines = new Set();
  shuffle(cands).forEach(c => { if(chosen.size >= n || lines.has(c.ln)) return; chosen.add(c.t); lines.add(c.ln); });
  const fields = [];
  /* a line that only repeats the one before it is left out (the answer, when nothing was left to simplify) */
  const keep = L.filter((ln, a) => a === 0 || lineHT(ln, null, [], false) !== lineHT(L[a - 1], null, [], false));
  const html = keep.map((ln, a) => (a === 0 ? `<span class="qx">${qH(q)}</span><span class="brk"></span><span class="eqS">=</span>` : `<span class="eqS">=</span>`) + lineHT(ln, chosen, fields, false));
  fields.forEach(f => { f.wrongs = []; });
  return withModel(item({ cat:"sf-working", qq:q, q:`Fill in the missing values in this worked solution.`, workLines:html, lines:[], fields,
    why:why(`The full working: ${solH(q, R)}`) }), q);
}

/* three fractions (Spicy): no tiles */
function qThree(lv, tab){
  const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"]]);
  const M = () => Mo(pick([1, 1, 2, 3, 4, 6]), { [u]:rnd(0, 3), [w]:rnd(0, 2) });
  for(let t = 0; t < 400; t++){
    if(tab === 2){
      const f1 = FR(M(), M()), f2 = FR(M(), M()), f3 = FR(M(), M());
      if([f1, f2, f3].some(f => isOne(f.d) || pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length)) continue;
      const op2 = pick(["×", "÷"]), g3 = op2 === "÷" ? FR(f3.d, f3.n[0]) : f3;
      const ans = simplest(mMul(mMul(f1.n[0], f2.n[0]), g3.n[0]), mMul(mMul(f1.d, f2.d), g3.d)).f;
      const key = fracStr(f1) + fracStr(f2) + fracStr(f3);
      if(USED.has(key) || Math.abs(ans.n[0].c) > 30 || ans.d.c > 30 || (isOne(ans.d) && isOne(Mo(Math.abs(ans.n[0].c), ans.n[0].e)))) continue;
      USED.add(key);
      const qh = `${fracH(f1)}<span class="op">×</span>${fracH(f2)}<span class="op">${op2}</span>${fracH(f3)}`;
      return item({ cat:"sf-extra", q:`Simplify.`, lines:[`<span class="qx">${qh}</span><span class="eqS">=</span>@F0@`],
        fields:[{ t:"frac", ans, slips:op2 === "÷" ? [{ f:simplest(mMul(mMul(f1.n[0], f2.n[0]), f3.n[0]), mMul(mMul(f1.d, f2.d), f3.d)).f, msg:`Turn the fraction after ÷ over first: ÷ ${fracH(f3)} is × ${fracH(g3)}.` }] : [] }],
        why:why(`${op2 === "÷" ? `Turn the last one over: ÷ ${fracH(f3)} = × ${fracH(g3)}. ` : ""}One fraction: tops together, bottoms together, then divide out the pairs: ${fracH(ans)}.`) });
    }
    const l = pick(["x", "a", "m"]);
    const ds = [Mo(pick([1, 2, 3]), { [l]:1 }), Mo(pick([2, 3, 4, 6]), { [l]:pick([1, 2]) }), Mo(pick([2, 3, 4, 6]), { [l]:pick([1, 2]) })];
    const fs = ds.map(d => FR(Mo(rnd(1, 5)), d)), sg = [1, pick([1, -1]), pick([1, -1])];
    if(fs.some(f => pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length) || new Set(ds.map(mStr)).size < 3) continue;
    const ans = fSum(fs, sg);
    const key = fs.map(fracStr).join(sg.join(""));
    if(USED.has(key) || ans.n.some(m => m.c === 0) || ans.n.length > 2 || Math.abs(ans.n[0].c) > 60 || !isSimplest(ans)) continue;
    USED.add(key);
    const qh = fs.map((f, i) => (i ? `<span class="op">${sg[i] < 0 ? "−" : "+"}</span>` : "") + fracH(f)).join("");
    return item({ cat:"sf-extra", q:`Write as one fraction in simplest form.`, lines:[`<span class="qx">${qh}</span><span class="eqS">=</span>@F0@`],
      fields:[{ t:"frac", ans, slips:[] }],
      why:why(`The common denominator contains every bottom: ${mH(lcmM(ds))}. Rename each fraction, then add or take away the tops: ${fracH(ans)}.`) });
  }
  return qAns(M2(lv, "×", 2));
}
/* the hardest adds (Spicy): two pronumerals and powers underneath */
function genHard(){
  const [a, b] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]);
  const c1 = pick([4, 6, 8, 9, 10, 12]), c2 = pick([4, 6, 8, 9, 10, 12, 15]);
  return { tab:3, kind:"hard", op:pick(["+", "−"]), f1:FR(Mo(rnd(1, 7)), Mo(c1, { [a]:rnd(1, 2), [b]:1 })), f2:FR(Mo(rnd(1, 7)), Mo(c2, { [a]:1, [b]:rnd(2, 3) })) };
}

/* worded questions */
function qContext(kind, lv){
  const n = who();
  if(kind === "length"){
    const q = S1(lv, lv === "sweet" ? "one" : "two", (qq, R) => F1.top(qq, R) && !hasNeg(qq) && qq.f.n[0].c > qq.f.d.c);
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`A rectangle has an area of ${mH(q.f.n[0])} cm² and a width of ${mH(q.f.d)} cm. What is its length? Write it in simplest form.`,
      lines:[`<span class="whenL">length</span><span class="eqS">=</span>@F0@<span class="unitW">cm</span>`], fields:[fracF(q, R)], why:why(`Length = area ÷ width = ${solH(q, R)} cm.`) }), q);
  }
  if(kind === "tank"){
    const q = S1(lv, "one", (qq, R) => F1.top(qq, R) && !hasNeg(qq));
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`A tank holds ${mH(q.f.n[0])} litres. A pump fills it at ${mH(q.f.d)} litres a minute. How many minutes does it take to fill?`,
      lines:[`<span class="whenL">time</span><span class="eqS">=</span>@F0@<span class="unitW">minutes</span>`], fields:[fracF(q, R)], why:why(`Time = litres ÷ litres a minute = ${solH(q, R)} minutes.`) }), q);
  }
  if(kind === "share"){
    const q = S1(lv, "two", (qq, R) => F1.both(qq, R) && !hasNeg(qq));
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`${n} shares ${mH(q.f.n[0])} grams of trail mix equally into ${mH(q.f.d)} bags. How many grams go in each bag? Simplify.`,
      lines:[`<span class="whenL">each bag</span><span class="eqS">=</span>@F0@<span class="unitW">g</span>`], fields:[fracF(q, R)], why:why(`Each bag = total ÷ number of bags = ${solH(q, R)} g.`) }), q);
  }
  if(kind === "area"){
    const q = M2(lv, "×", lv === "sweet" ? 1 : 2, qq => !hasNeg(qq));
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`A garden bed is ${fracH(q.f1)} m long and ${fracH(q.f2)} m wide. What is its area? Simplify.`,
      lines:[`<span class="whenL">area</span><span class="eqS">=</span>@F0@<span class="unitW">m²</span>`], fields:[fracF(q, R)], why:why(`Area = length × width = ${solH(q, R)} m².`) }), q);
  }
  if(kind === "cut"){
    const q = M2(lv, "÷", lv === "sweet" ? 1 : 2, qq => !hasNeg(qq));
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`How many pieces ${fracH(q.f2)} m long can be cut from a rope ${fracH(q.f1)} m long? Write it in simplest form.`,
      lines:[`<span class="whenL">pieces</span><span class="eqS">=</span>@F0@`], fields:[fracF(q, R)], why:why(`Pieces = length of rope ÷ length of a piece = ${solH(q, R)}.`) }), q);
  }
  if(kind === "taps"){
    const q = S3(lv, "nums", (qq, R) => qq.op === "+" && R.sum.length === 1 && qq.f1.n[0].c === 1 && qq.f2.n[0].c === 1);
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`One tap fills ${fracH(q.f1)} of a tank each minute; another fills ${fracH(q.f2)} of it. How much of the tank do they fill together each minute?`,
      lines:[`<span class="whenL">together</span><span class="eqS">=</span>@F0@`], fields:[fracF(q, R)], why:why(`Together = ${solH(q, R)} of the tank each minute.`) }), q);
  }
  if(kind === "walk"){
    const q = S3(lv, lv === "medium" || lv === "spicy" ? "pows" : "nums", (qq, R) => qq.op === "+");
    const R = derive(q);
    return withModel(item({ cat:"sf-context", qq:q, q:`${n} walks ${fracH(q.f1)} km to the bus stop, then ${fracH(q.f2)} km from the bus to school. How far does ${n} walk altogether?`,
      lines:[`<span class="whenL">distance</span><span class="eqS">=</span>@F0@<span class="unitW">km</span>`], fields:[fracF(q, R)], why:why(`Altogether = ${solH(q, R)} km.`) }), q);
  }
  /* "flour": how much more */
  const q = S3(lv, lv === "medium" || lv === "spicy" ? "lets" : "nums", (qq, R) => qq.op === "−" && fracVal(R.ans, { a:3, b:5, x:5, y:3, m:5, n:3, p:5, q:3, s:5, t:3, k:5 }) && fracVal(R.ans, { a:3, b:5, x:5, y:3, m:5, n:3, p:5, q:3, s:5, t:3, k:5 }).p > 0n);
  const R = derive(q);
  return withModel(item({ cat:"sf-context", qq:q, q:`A recipe needs ${fracH(q.f1)} kg of flour. ${n} has ${fracH(q.f2)} kg. How much more flour is needed?`,
    lines:[`<span class="whenL">more</span><span class="eqS">=</span>@F0@<span class="unitW">kg</span>`], fields:[fracF(q, R)], why:why(`More = needed − have = ${solH(q, R)} kg.`) }), q);
}

/* ---- the levels ---- */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}" },
  mild:   { name:"Mild",   ico:"\u{1F343}" },
  medium: { name:"Medium", ico:"\u{1F336}️" },
  spicy:  { name:"Spicy",  ico:"\u{1F525}" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  simp:{ sweet:"One pronumeral, everything positive: 6x³/2x, 4x/10x³, 12/18 first. The missing index, and the factor tiles beside you.",
        mild:"Two pronumerals: 12a²b/18ab³. The highest common factor, filling in the working, and a worded question.",
        medium:"Negatives, larger indices and a missing top or bottom. Check an answer with numbers. The tiles if you ask for them.",
        spicy:"Indices up to 8, where a fraction has no value, the answer with negative indices, and the harder mistakes." },
  md:{ sweet:"Multiplying with one pronumeral: x²/3 × 6/x. Turning a fraction over to divide.",
        mild:"Multiplying and dividing with two pronumerals: a²/3b × 6b²/a⁵, 4x/y² ÷ 2x³/y.",
        medium:"Negatives, a missing fraction, and the classic slips. The tiles if you ask for them.",
        spicy:"Three fractions at once, where a quotient has no value, and the hardest pairs." },
  as:{ sweet:"Different numbers underneath: 3/2x + 5/3x. The lowest common denominator and renaming.",
        mild:"Different powers underneath: 1/x + 1/x², and subtracting. Answers with two terms on top.",
        medium:"Different pronumerals underneath: 2/a + 3/b, a missing fraction, and why a factor can't come out of a sum.",
        spicy:"5/6a²b − 1/4ab³, three fractions at once, and the hardest mistakes." },
  mix:{ sweet:"All three: simplify, multiply and divide, add and subtract, with one pronumeral.",
        mild:"All three with two pronumerals.",
        medium:"All three with negatives and the classic slips. The tiles if you ask for them.",
        spicy:"All three at their hardest." }
};
const RE = { side:/stay underneath/, top:/didn't disappear/, divide:/aren't divided/, noflip:/turned over:/, bottoms:/AND the top/, both:/aren't (added|subtracted)/, sign:/is taken away/ };

function paperSimp(lv){
  if(lv === "sweet") return [
    qAns(S1(lv, "one", all(F1.top, F1.pos))), qAns(S1(lv, "num", F1.pos)), qAns(S1(lv, "one", all(F1.bot, F1.pos))), qIndex("top", lv),
    qHcf(S1(lv, "one", all(F1.pos, (q, R) => R.pairs >= 2))), qAns(S1(lv, "one", all(F1.one, F1.pos))), qWhich(S1(lv, "one", F1.pos)),
    qContext("length", lv), qIndex("bot", lv), qAns(S1(lv, "one", F1.pos))
  ];
  if(lv === "mild") return [
    qAns(S1(lv, "two", F1.pos)), qAns(S1(lv, "two", all(F1.both, F1.pos))), qHcf(S1(lv, "two", all(F1.pos, (q, R) => R.pairs >= 3))),
    qWorking(S1(lv, "two", all(F1.both, F1.pos)), 2), qWhatSlip(S1(lv, "two", all(F1.both, F1.pos)), RE.side), qAns(S1(lv, "two", all(F1.one, F1.pos))),
    qIndex("two", lv), qContext("tank", lv), qWhich(S1(lv, "two", all(F1.both, F1.pos))), qAns(S1(lv, "two", F1.pos))
  ];
  if(lv === "medium") return [
    qAns(S1(lv, "two", F1.negTop)), qAns(S1(lv, "one", F1.negBoth)), qAns(S1(lv, "two", F1.both)), qWorking(S1(lv, "two", F1.both), 2),
    qWhatSlip(S1(lv, "two", all(F1.one, F1.pos)), RE.top), qBackSimp(lv), qValue(lv), qAns(BIG(lv)),
    qContext("share", lv), qDomain(S1(lv, "two", F1.both))
  ];
  return [
    qAns(BIG(lv)), qIndex("two", lv), qBackSimp(lv), qWorking(BIG(lv, F1.both), 3),
    qWhatSlip(S1(lv, "one", (q, R) => RE.divide.test(slipsOfQ(q, R).map(o => o.msg).join(" "))), RE.divide), qDomain(S1(lv, "two", F1.both)),
    qAns(S1(lv, "two", all(F1.negTop, F1.both))), qNegIdx(lv), qContext("length", lv), qAns(BIG(lv, F1.both))
  ];
}
function paperMD(lv){
  const pos = q => !hasNeg(q), neg = q => hasNeg(q);
  if(lv === "sweet") return [
    qAns(M2(lv, "×", 1)), qAns(M2(lv, "×", 1)), qFlip(lv), qAns(M2(lv, "÷", 1)),
    qWhich(M2(lv, "×", 1)), qAns(M2(lv, "×", 1)), qContext("area", lv), qAns(M2(lv, "÷", 1)),
    qWorking(M2(lv, "×", 1), 1), qAns(M2(lv, "÷", 1))
  ];
  if(lv === "mild") return [
    qAns(M2(lv, "×", 2)), qAns(M2(lv, "÷", 2)), qWorking(M2(lv, "×", 2), 2),
    qWhatSlip(M2(lv, "÷", 2), RE.noflip), qAns(M2(lv, "×", 2)), qAns(M2(lv, "÷", 1)),
    qWhich(M2(lv, "÷", 2)), qContext("cut", lv), qFlip(lv), qAns(M2(lv, "÷", 2))
  ];
  if(lv === "medium") return [
    qAns(M2(lv, "×", 2, neg)), qAns(M2(lv, "÷", 2, neg)), qAns(M2(lv, "÷", 2)), qWorking(M2(lv, "÷", 2), 2),
    qWhatSlip(M2(lv, "×", 2, (q, R) => RE.side.test(slipsOfQ(q, R).map(o => o.msg).join(" "))), RE.side), qBackOp(M2(lv, "×", 2, pos)),
    qAns(M2(lv, "×", 2)), qAns(M2(lv, "÷", 1, neg)), qContext("area", lv), qDomain(M2(lv, "÷", 2))
  ];
  return [
    qAns(M2(lv, "÷", 2)), qThree(lv, 2), qBackOp(M2(lv, "÷", 2, pos)), qWorking(M2(lv, "÷", 2), 3),
    qWhatSlip(M2(lv, "÷", 2, pos), RE.noflip), qThree(lv, 2), qAns(M2(lv, "×", 2, neg)), qDomain(M2(lv, "÷", 2)),
    qAns(M2(lv, "÷", 2, neg)), qContext("cut", lv)
  ];
}
function paperAS(lv){
  const one = (q, R) => R.sum.length === 1, two = (q, R) => R.sum.length === 2, plus = q => q.op === "+", sub = q => q.op === "−";
  if(lv === "sweet") return [
    qAns(S3(lv, "nums", all(plus, one))), qAns(S3(lv, "same", all(plus, (q, R) => R.pairs > 0))), qLcd(S3(lv, "nums")), qRename(S3(lv, "nums")),
    qAns(S3(lv, "nums", all(plus, one))), qAns(S3(lv, "same", sub)), qWhatSlip(S3(lv, "same", plus), RE.both), qAns(S3(lv, "nums", one)),
    qContext("taps", lv), qAns(S3(lv, "nums", all(sub, one)))
  ];
  if(lv === "mild") return [
    qAns(S3(lv, "nums", sub)), qAns(S3(lv, "pows", all(plus, two))), qLcd(S3(lv, "pows")), qRename(S3(lv, "pows")),
    qAns(S3(lv, "pows", sub)), qWorking(S3(lv, "pows"), 2), qWhatSlip(S3(lv, "nums", one), RE.bottoms), qAns(S3(lv, "nums", (q, R) => R.L.e && Object.values(R.L.e).some(v => v > 1))),
    qWhich(S3(lv, "pows")), qContext("walk", lv)
  ];
  if(lv === "medium") return [
    qAns(S3(lv, "lets", plus)), qAns(S3(lv, "lets", sub)), qLcd(S3(lv, "lets")), qWorking(S3(lv, "lets"), 2),
    qCancelSum(lv), qBackOp(S3(lv, "nums")), qAns(S3(lv, "lets")), qWhatSlip(S3(lv, "pows", sub), RE.sign),
    qContext("flour", lv), qAns(S3(lv, "pows", two))
  ];
  return [
    qAns(findQ(genHard)), qAns(findQ(genHard)), qLcd(findQ(genHard)), qWorking(findQ(genHard), 3),
    qWhatSlip(findQ(genHard, sub), RE.sign), qBackOp(S3(lv, "lets")), qThree(lv, 3), qCancelSum(lv),
    qAns(findQ(genHard)), qDomain(S3(lv, "lets"))
  ];
}
function buildPaper(lv, scope){
  USED = new Set(); lastNames = [];
  scope = scope || CFG.scope;
  if(scope === "simp") return paperSimp(lv);
  if(scope === "md") return paperMD(lv);
  if(scope === "as") return paperAS(lv);
  const a = paperSimp(lv), b = paperMD(lv), c = paperAS(lv);
  const take = (arr, idx) => idx.map(i => arr[i]);
  const pickIdx = { sweet:[[0, 2, 5], [0, 3, 6], [0, 2, 4, 8]], mild:[[0, 1, 3], [0, 1, 3], [1, 2, 5, 6]], medium:[[0, 3, 5], [1, 3, 5], [0, 3, 4, 7]], spicy:[[0, 3, 7], [1, 3, 4], [0, 3, 6, 7]] }[lv];
  return take(a, pickIdx[0]).concat(take(b, pickIdx[1]), take(c, pickIdx[2]));
}

/* =====================================================================
   THE FACTOR TILES ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => Q.levelKey === "medium" || Q.levelKey === "spicy";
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
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number, like 12 or −3." };
  if(v === f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* the parts of a term: its number, and its pronumerals with their indices */
const lettersSame = (a, b) => like(Mo(1, a.e), Mo(1, b.e));
function markMono(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const r = readPoly(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || "Type a term, like 6, −3 or 4a²b." };
  if(r.ms.length !== 1) return { invalid:"One term in this box: a number and pronumerals multiplied, like 4a²b." };
  const m = r.ms[0];
  if(mEq(m, f.ans)) return r.rep ? { nudge:"That's right: now write the repeated factors with an index (a × a is a²)." } : { ok:true };
  const w = (f.wrongs || []).find(x => mEq(x.m, m));
  if(w) return { ok:false, why:w.msg };
  if(mEq(mNeg(m), f.ans)) return { ok:false, why:"Check the sign." };
  if(lettersSame(m, f.ans)) return { ok:false, why:"The pronumerals are right; check the number." };
  if(m.c === f.ans.c) return { ok:false, why:"The number is right; check the pronumerals and their indices." };
  return { ok:false };
}
function markFrac(f, rawT, rawB){
  if(empty(rawT)) return { invalid:"Fill in the top of the fraction." };
  const T = readPoly(rawT);
  if(T.err) return { invalid:PARSE_MSG[T.err] || "Type the top like 2a or 9x − 2." };
  let D, Brep = false;
  if(empty(rawB)) D = Mo(1);                     /* an empty bottom is 1: the answer isn't a fraction */
  else {
    const B = readPoly(rawB);
    if(B.err) return { invalid:PARSE_MSG[B.err] || "Type the bottom like 3b^2." };
    if(B.ms.length !== 1) return { invalid:"The bottom is one term here: a number and pronumerals multiplied, like 3b²." };
    D = B.ms[0]; Brep = B.rep;
  }
  if(D.c === 0) return { invalid:"The bottom can't be 0: dividing by 0 has no value." };
  const N = pNorm(T.ms), stu = FR(N.length ? N : [Mo(0)], D);
  if(fEq(stu, f.ans)){
    if(T.rep || Brep) return { nudge:"That's equal: now write repeated factors with an index (a × a is a²)." };
    if(T.ms.length > N.length) return { nudge:"That's equal, but there are like terms on top to collect into one." };
    if(D.c < 0) return { nudge:"That's equal, but put the negative sign on the top, not underneath." };
    if(!isSimplest(stu)) return { nudge:"That's equal, but not in simplest form: a factor on top is still underneath too. Divide it out." };
    return { ok:true };
  }
  const zeroTop = N.length === 0;
  if(zeroTop) return { ok:false, why:"The top isn't 0: each pair divides to 1, not 0." };
  const sl = (f.slips || []).find(o => fEq(stu, o.f));
  if(sl) return { ok:false, why:sl.msg };
  const fl = fFlip(f.ans);
  if(fl && fEq(stu, fl)) return { ok:false, why:"That's upside down: what's left on top stays on top, and what's left underneath stays underneath." };
  if(fEq(stu, fNeg(f.ans))) return { ok:false, why:"Check the sign." };
  if(N.length === 1 && f.ans.n.length === 1){
    const a = f.ans.n[0], b = f.ans.d, n = N[0];
    const coefOk = n.c * b.c === a.c * D.c;
    const ls = [...new Set(letOf(n).concat(letOf(D), letOf(a), letOf(b)))];
    const letOk = ls.every(l => (n.e[l] || 0) - (D.e[l] || 0) === (a.e[l] || 0) - (b.e[l] || 0));
    if(letOk && !coefOk) return { ok:false, why:"The pronumerals are right; check the numbers." };
    if(coefOk && !letOk) return { ok:false, why:"The numbers are right; check the pronumerals and their indices." };
  }
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => f.t === "num" ? markNum(f, s.vals[f.base]) : f.t === "mono" ? markMono(f, s.vals[f.base]) : markFrac(f, s.vals[f.base], s.vals[f.base + 1]));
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
  if(f.t === "num") return `<input class="cell ans${m}" data-v="${f.base}" inputmode="numeric" autocomplete="off" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "mono") return `<input class="cell tmI${m}" data-v="${f.base}" data-ty="mono" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="A term">`;
  return `<span class="fIn"><input class="cell num${m}" data-v="${f.base}" data-ty="top" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="The top of the answer"><span class="bar"></span><input class="cell den${m}" data-v="${f.base + 1}" data-ty="bot" autocomplete="off" autocapitalize="off" spellcheck="false" value="${val(f.base + 1)}"${ro} aria-label="The bottom of the answer"></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function typedLetters(it){
  const qq = it.qq; let ls = qq ? lettersOf(qq) : [];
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
  const typed = s.fields.some(f => f.t === "frac" || f.t === "mono");
  if(typed && !locked){
    const ls = typedLetters(it);
    h += `<div class="preview" id="pv"></div><div class="keys">` + ls.map(l => `<button type="button" class="kb" data-ins="${l}">${LV(l)}</button>`).join("")
      + `<button type="button" class="kb" data-ins="²">${LV(ls[0] || "x")}²</button><button type="button" class="kb" data-ins="³">${LV(ls[0] || "x")}³</button><button type="button" class="kb" data-ins="^">^</button>`
      + `<button type="button" class="kb" data-ins="−">−</button></div><div class="typeHint">Type an index with <kbd>^</kbd>: <kbd>3b^2</kbd> is 3${LV("b")}²${s.fields.some(f => f.t === "frac") ? ". The bottom can stay empty when the answer isn't a fraction" : ""}</div>`;
  } else if(s.fields.some(f => f.t === "num") && !locked){
    h += `<div class="typeHint">Type a whole number.</div>`;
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
    while(over() && f > base * (el.querySelector(".brk") ? .85 : .6) && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over() && el.querySelector(".brk")){ el.classList.add("split"); f = base; el.style.fontSize = ""; guard = 0;
      while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; } }
    if(over()) el.classList.remove("one");
  });
}
/* what is typed, set out as maths as it is typed */
function readH(raw){ const r = readPoly(raw); return r.err ? null : polyH(r.ms); }
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const f = s.fields.find(x => x.t === "frac") || s.fields.find(x => x.t === "mono"); if(!f) return;
  const inp = lastInput && lastInput.dataset.ty ? lastInput : null;
  let tf = f;
  if(inp){ const b = +inp.dataset.v; tf = s.fields.find(x => b >= x.base && b < x.base + (x.t === "frac" ? 2 : 1)) || f; }
  if(tf.t === "frac"){
    const t = s.vals[tf.base], b = s.vals[tf.base + 1];
    if(empty(t) && empty(b)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
    const th = empty(t) ? "?" : readH(t), bh = empty(b) ? "" : readH(b);
    if(th == null || bh == null){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[(readPoly(th == null ? t : b) || {}).err] || "?"}</span>`; return; }
    pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE">${bh ? hf(th, bh) : th}</span>`;
    return;
  }
  const raw = s.vals[tf.base];
  if(empty(raw)){ pv.innerHTML = `<span class="pvL">Reads as</span><span class="pvE muted">…</span>`; return; }
  const h = readH(raw);
  pv.innerHTML = h == null ? `<span class="pvL">Reads as</span><span class="pvE bad">${PARSE_MSG[readPoly(raw).err] || "?"}</span>` : `<span class="pvL">Reads as</span><span class="pvE">${h}</span>`;
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; preview(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); preview(); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(x.value));
      const fr = s.fields.find(f => f.t === "frac" && +inp.dataset.v === f.base);
      if(nextEmpty && !(fr && isOne(fr.ans.d) && nextEmpty.dataset.v == fr.base + 1)){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-ins]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const inp = lastInput && !lastInput.readOnly && lastInput.dataset.ty ? lastInput : card.querySelector("input[data-ty]:not([readonly])"); if(!inp) return;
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
  /* what the card needs besides the board (its head, the step words, padding): never its stretched height */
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
const CAT_NAMES = { "sf-simplify":"Simplifying", "sf-multiply":"Multiplying and dividing", "sf-add":"Adding and subtracting", "sf-index":"Missing indices",
  "sf-hcf":"The highest common factor", "sf-lcd":"The common denominator and renaming", "sf-working":"Completing the working", "sf-value":"True for every value",
  "sf-context":"Worded questions", "sf-back":"Working backwards", "sf-mistake":"Spot the mistake", "sf-extra":"Three fractions and negative indices" };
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

buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__SAFQ__ = { S, Q, CFG, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markFrac, markMono, markNum,
  readPoly, fEq, isSimplest, slipsOfQ, solH, workLinesT, modelNext, modelBack, limitStep, HIDE, paintModel, derive, modelTag, qVal, fracVal, FR, Mo, simplest, okQ,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
