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
/*@ENGINE@*/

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
