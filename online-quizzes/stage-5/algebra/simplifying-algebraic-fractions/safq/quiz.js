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
  /* =====================================================================
     MATHS ("maths" section: the quiz and worksheet can cut from here)
     A monomial is { c, e }: c a signed whole number, e = { letter: index }.
     A fraction is { n:[monomials] (a sum: one term, or two after adding), d:monomial }.
     A factor is a key: "-1", a prime ("2", "3", "5", ...) or a letter. Each one is a tile.
     A letter is treated like a prime we don't know: it can't be broken down.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const Mo = (c, e) => { const o = {}; for(const k in (e || {})) if(e[k]) o[k] = e[k]; return { c, e:o }; };
  const letOf = m => Object.keys(m.e).sort();
  const isLet = k => /^[a-z]$/.test(k);
  const isOne = m => m.c === 1 && !letOf(m).length;
  function primes(n){ n = Math.abs(n); const out = []; for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const keyRank = k => k === "-1" ? -1 : isLet(k) ? 1000 + k.charCodeAt(0) : Number(k);
  const byKey = (a, b) => keyRank(a) - keyRank(b);
  /* the factors of a monomial, in order: −1, the primes, then each letter as many times as its index */
  function factorsOf(m){
    const out = [];
    if(m.c < 0) out.push("-1");
    primes(m.c).forEach(p => out.push(String(p)));
    letOf(m).forEach(l => { for(let i = 0; i < m.e[l]; i++) out.push(l); });
    return out;
  }
  function monoOf(keys){
    let c = 1; const e = {};
    keys.forEach(k => { if(k === "-1") c = -c; else if(isLet(k)) e[k] = (e[k] || 0) + 1; else c *= Number(k); });
    return Mo(c, e);
  }
  const mMul = (a, b) => { const e = Object.assign({}, a.e); for(const k in b.e) e[k] = (e[k] || 0) + b.e[k]; return Mo(a.c * b.c, e); };
  const mNeg = m => Mo(-m.c, m.e);
  const like = (a, b) => { const la = letOf(a), lb = letOf(b); return la.length === lb.length && la.every((l, i) => l === lb[i] && a.e[l] === b.e[l]); };
  const mEq = (a, b) => a.c === b.c && like(a, b);
  /* a + b: one term if they are like terms, two if not, none if they make 0 */
  function addM(a, b){
    if(like(a, b)){ const c = a.c + b.c; return c ? [Mo(c, a.e)] : []; }
    return [a, b];
  }
  /* the highest common factor of two monomials (positive) */
  function hcfM(a, b){
    const e = {}; letOf(a).forEach(l => { if(b.e[l]) e[l] = Math.min(a.e[l], b.e[l]); });
    return Mo(gcd(a.c, b.c), e);
  }
  /* pair the k-th of each key on top with the k-th of the same key underneath */
  function pairUp(T, B){
    const used = new Set(), pairs = [];
    T.forEach((k, i) => { const j = B.findIndex((kb, jj) => kb === k && !used.has(jj)); if(j >= 0){ used.add(j); pairs.push([i, j]); } });
    const pt = new Set(pairs.map(p => p[0]));
    return { pairs, tl:T.map((k, i) => i).filter(i => !pt.has(i)), bl:B.map((k, j) => j).filter(j => !used.has(j)) };
  }
  /* a single-term fraction in simplest form: every pair is 1; a −1 left underneath moves to the top */
  function simplest(n, d){
    const T = factorsOf(n), B = factorsOf(d), P = pairUp(T, B);
    let sn = monoOf(P.tl.map(i => T[i])), sd = monoOf(P.bl.map(j => B[j]));
    if(sd.c < 0){ sn = mNeg(sn); sd = mNeg(sd); }
    return { f:{ n:[sn], d:sd }, P, T, B };
  }
  const FR = (n, d) => ({ n:Array.isArray(n) ? n : [n], d:d || Mo(1) });
  const flipF = f => FR(f.d, f.n[0]);

  /* ---------------- exact values (BigInt rationals) for Test it with numbers ---------------- */
  const BI = v => BigInt(v);
  const bAbs = v => v < 0n ? -v : v;
  function bgcd(a, b){ a = bAbs(a); b = bAbs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function rat(p, q){ if(q === 0n) return null; if(q < 0n){ p = -p; q = -q; } const g = bgcd(p, q) || 1n; return { p:p / g, q:q / g }; }
  function monoVal(m, V){ let v = BI(m.c); letOf(m).forEach(l => { v *= BI(V[l]) ** BI(m.e[l]); }); return v; }
  function fracVal(f, V){ return rat(f.n.reduce((s, m) => s + monoVal(m, V), 0n), monoVal(f.d, V)); }
  const rAdd = (a, b, sg) => a && b ? rat(a.p * b.q + (sg || 1n) * b.p * a.q, a.q * b.q) : null;
  const rMul = (a, b) => a && b ? rat(a.p * b.p, a.q * b.q) : null;
  const rDiv = (a, b) => a && b && b.p !== 0n ? rat(a.p * b.q, a.q * b.p) : null;
  const rEq = (a, b) => !!a && !!b && a.p === b.p && a.q === b.q;
  function qVal(q, V){
    if(q.tab === 1) return fracVal(q.f, V);
    const a = fracVal(q.f1, V), b = fracVal(q.f2, V);
    if(q.tab === 2) return q.op === "÷" ? rDiv(a, b) : rMul(a, b);
    return rAdd(a, b, q.op === "−" ? -1n : 1n);
  }
  /* why the question has no value here (a bottom is 0, or dividing by a fraction that is 0) */
  function noValWhy(q, V){
    const z = f => monoVal(f.d, V) === 0n;
    if(q.tab === 1) return z(q.f) ? "bottom" : "";
    if(z(q.f1) || z(q.f2)) return "bottom";
    if(q.tab === 2 && q.op === "÷" && monoVal(q.f2.n[0], V) === 0n) return "divzero";
    return "";
  }

  /* ---------------- writing it: plain text, HTML, and segments for the board ---------------- */
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supS = n => n === 1 ? "" : String(n).split("").map(d => SUPD[+d]).join("");
  function mStr(m){ const ls = letOf(m), a = Math.abs(m.c); return (m.c < 0 ? "−" : "") + (a === 1 && ls.length ? "" : a) + ls.map(l => l + supS(m.e[l])).join(""); }
  function polyStr(ms){ return ms.length ? ms.map((m, i) => i === 0 ? mStr(m) : (m.c < 0 ? " − " : " + ") + mStr(Mo(Math.abs(m.c), m.e))).join("") : "0"; }
  function fracStr(f){
    if(isOne(f.d)) return polyStr(f.n);
    return (f.n.length > 1 ? "(" + polyStr(f.n) + ")" : polyStr(f.n)) + "/" + mStr(f.d);
  }
  function qText(q){
    if(q.tab === 1) return fracStr(q.f);
    return `${fracStr(q.f1)} ${q.op} ${fracStr(q.f2)}`;
  }
  const LV = l => `<i class="lv">${l}</i>`;
  const supH = n => n === 1 ? "" : `<span class="sp">${n}</span>`;
  function mH(m, noSign){ const ls = letOf(m), a = Math.abs(m.c); return (m.c < 0 && !noSign ? "−" : "") + (a === 1 && ls.length ? "" : a) + ls.map(l => LV(l) + supH(m.e[l])).join(""); }
  function polyH(ms){ return ms.length ? ms.map((m, i) => i === 0 ? mH(m) : `<span class="op">${m.c < 0 ? "−" : "+"}</span>` + mH(m, true)).join("") : "0"; }
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  function fracH(f, cls){ return isOne(f.d) ? polyH(f.n) : hf(polyH(f.n), mH(f.d), cls); }
  function qH(q){
    if(q.tab === 1) return fracH(q.f);
    return `${fracH(q.f1)}<span class="op">${q.op}</span>${fracH(q.f2)}`;
  }
  /* a factor as text: −1, 2, x */
  const fS = k => k === "-1" ? "(−1)" : k;
  const fH = k => k === "-1" ? "(−1)" : isLet(k) ? LV(k) : k;
  const prodS = keys => keys.length ? keys.map(fS).join(" × ") : "1";
  /* segments for an SVG text: { t, it (italic), sup, k (which factor it shows) } */
  function mSeg(m, noSign){
    const out = [], ls = letOf(m), a = Math.abs(m.c);
    if(m.c < 0 && !noSign) out.push({ t:"−", k:"-1" });
    if(!(a === 1 && ls.length)) out.push({ t:String(a), k:"#" });
    ls.forEach(l => { out.push({ t:l, it:1, k:l }); if(m.e[l] > 1) out.push({ t:String(m.e[l]), sup:1, k:l }); });
    return out;
  }
  function polySeg(ms){
    if(!ms.length) return [{ t:"0" }];
    const out = [];
    ms.forEach((m, i) => { if(i) out.push({ t:m.c < 0 ? " − " : " + ", op:1 }); mSeg(m, i > 0).forEach(s => out.push(s)); });
    return out;
  }
  /* width of a segment list in ems (math font, bold) */
  function segW(segs){
    return segs.reduce((w, s) => w + (s.sup ? .36 * s.t.length + .13 : s.op ? .34 * (s.t.match(/ /g) || []).length + .62 : s.it ? .52 : s.t === "−" ? .62 : .54 * s.t.length), 0);
  }

  /* =====================================================================
     QUESTIONS
       tab 1: { tab:1, kind, f }            simplify
       tab 2: { tab:2, kind, op:"×"|"÷", f1, f2 }   multiply or divide, then simplify
       tab 3: { tab:3, kind, op:"+"|"−", f1, f2 }   add or take away, then simplify
     ===================================================================== */
  const ONEL = ["x", "a", "m", "n", "p", "t", "k", "y"];
  const TWOL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "Numbers first (like 12/18)"], ["one", "One pronumeral"], ["two", "Two pronumerals"]],
    2:[["mix", "A mix of everything"], ["mul", "Multiply"], ["div", "Divide"]],
    3:[["mix", "A mix of everything"], ["same", "The same bottom"], ["nums", "Different numbers underneath"], ["pows", "Different powers underneath"], ["lets", "Different pronumerals underneath"]]
  };
  const SHORT = { num:"Numbers first", one:"One pronumeral", two:"Two pronumerals", mul:"Multiply", div:"Divide", same:"The same bottom",
    nums:"Different numbers underneath", pows:"Different powers underneath", lets:"Different pronumerals underneath", own:"Your own" };
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function wpick(ws){ let r = Math.random() * ws.reduce((s, w) => s + w[1], 0); for(const w of ws){ r -= w[1]; if(r < 0) return w[0]; } return ws[0][0]; }
  const oneL = set => set.letters === "xy" ? "x" : pick(ONEL);
  const twoL = set => set.letters === "xy" ? ["x", "y"] : pick(TWOL);
  /* a whole number, a common part times coprime parts: c1 = g·u, c2 = g·v */
  function coefPair(gs, us, cap){
    for(let n = 0; n < 60; n++){
      const g = pick(gs), u = pick(us), v = pick(us);
      if(gcd(u, v) !== 1 || g * u > cap || g * v > cap) continue;
      return [g * u, g * v];
    }
    return [2, 3];
  }
  const sgn = (set, p) => set.neg && Math.random() < (p || .3) ? -1 : 1;

  function gen1(set, kind){
    if(kind === "mix") kind = wpick([["num", .08], ["one", .46], ["two", .46]]);
    const E = set.maxE;
    if(kind === "num"){
      const [a, b] = coefPair([2, 3, 4, 5, 6, 7, 8, 9, 12], [1, 2, 3, 4, 5, 7], 96);
      return { tab:1, kind, f:FR(Mo(sgn(set) * a), Mo(b)) };
    }
    if(kind === "one"){
      const l = oneL(set);
      const [a, b] = coefPair([1, 2, 2, 3, 3, 4, 5, 6], [1, 1, 2, 3, 4, 5, 7], 60);
      let e1 = rnd(1, E), e2 = rnd(1, E);
      if(e1 === e2 && Math.random() < .75) e2 = e1 === 1 ? 2 : e1 - 1;
      return { tab:1, kind, f:FR(Mo(sgn(set) * a, { [l]:e1 }), Mo(sgn(set, .15) * b, { [l]:e2 })) };
    }
    const [l1, l2] = twoL(set);
    const [a, b] = coefPair([1, 2, 3, 3, 4, 5, 6], [1, 1, 2, 3, 4, 5, 7], 60);
    const e = () => rnd(0, Math.min(E, 4));
    const t = { [l1]:e(), [l2]:e() }, d = { [l1]:e(), [l2]:e() };
    return { tab:1, kind, f:FR(Mo(sgn(set) * a, t), Mo(sgn(set, .15) * b, d)) };
  }
  function gen2(set, kind){
    if(kind === "mix") kind = Math.random() < .5 ? "mul" : "div";
    const two = Math.random() < .6, ls = two ? twoL(set) : [oneL(set)];
    const E = Math.min(set.maxE, 4), cs = [1, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12];
    const mono = (allowNum) => {
      const e = {}; ls.forEach(l => { e[l] = rnd(allowNum ? 0 : 0, E - 1); });
      return Mo(pick(cs), e);
    };
    const f1 = FR(Mo(sgn(set, .25) * pick(cs), mono().e), mono()), f2 = FR(Mo(sgn(set, .25) * pick(cs), mono().e), mono());
    return { tab:2, kind, op:kind === "div" ? "÷" : "×", f1, f2 };
  }
  function gen3(set, kind){
    if(kind === "mix") kind = wpick([["same", .14], ["nums", .3], ["pows", .26], ["lets", .3]]);
    const op = Math.random() < .55 ? "+" : "−";
    const n = () => Mo(rnd(1, 7));
    if(kind === "same"){
      const l = oneL(set), d = Mo(rnd(2, 9), { [l]:rnd(1, 2) });
      return { tab:3, kind, op, f1:FR(n(), d), f2:FR(n(), d) };
    }
    if(kind === "nums"){
      const l = oneL(set); let c1 = rnd(2, 6), c2 = rnd(2, 8);
      return { tab:3, kind, op, f1:FR(n(), Mo(c1, { [l]:1 })), f2:FR(n(), Mo(c2, { [l]:pick([1, 1, 1, 2]) })) };
    }
    if(kind === "pows"){
      const l = oneL(set), e1 = rnd(1, 3); let e2 = rnd(1, 3); if(e2 === e1) e2 = e1 === 3 ? 2 : e1 + 1;
      return { tab:3, kind, op, f1:FR(n(), Mo(pick([1, 1, 2, 3, 4]), { [l]:e1 })), f2:FR(n(), Mo(pick([1, 1, 2, 3, 5, 6]), { [l]:e2 })) };
    }
    const [a, b] = twoL(set);
    const shapes = [[{ [a]:1 }, { [b]:1 }], [{ [a]:2 }, { [a]:1, [b]:1 }], [{ [a]:1, [b]:1 }, { [b]:2 }], [{ [a]:1 }, { [a]:1, [b]:1 }], [{ [a]:2, [b]:1 }, { [a]:1, [b]:2 }]];
    const [e1, e2] = pick(shapes);
    const top = (lt) => Math.random() < .3 ? Mo(rnd(1, 3), { [lt]:1 }) : n();
    return { tab:3, kind, op, f1:FR(top(b), Mo(pick([1, 2, 3, 4, 5, 6]), e1)), f2:FR(top(a), Mo(pick([1, 2, 3, 4, 6]), e2)) };
  }

  /* ---------------- everything that follows from a question ---------------- */
  const tilesOf = (m, src, idp) => factorsOf(m).map((k, i) => ({ id:idp + i, key:k, src, i }));
  function derive(q){
    const R = { q };
    if(q.tab === 1 || q.tab === 2){
      let tops, bots;
      if(q.tab === 1){ tops = tilesOf(q.f.n[0], "n", "n"); bots = tilesOf(q.f.d, "d", "d"); }
      else {
        const g = q.op === "÷" ? flipF(q.f2) : q.f2;
        R.g2 = g;
        /* the tiles keep their own ids through the flip: a factor of the second top goes underneath */
        const t2 = tilesOf(q.f2.n[0], "n2", "p"), b2 = tilesOf(q.f2.d, "d2", "q");
        tops = tilesOf(q.f1.n[0], "n1", "a").concat(q.op === "÷" ? b2 : t2);
        bots = tilesOf(q.f1.d, "d1", "b").concat(q.op === "÷" ? t2 : b2);
        R.N = mMul(q.f1.n[0], g.n[0]); R.D = mMul(q.f1.d, g.d);
      }
      const P = pairUp(tops.map(t => t.key), bots.map(t => t.key));
      R.top = tops; R.bot = bots; R.P = P;
      const N = q.tab === 1 ? q.f.n[0] : R.N, D = q.tab === 1 ? q.f.d : R.D;
      R.ans = simplest(N, D).f;
      R.hcf = monoOf(P.pairs.map(p => tops[p[0]].key));
      R.tl = P.tl.map(i => tops[i]); R.bl = P.bl.map(j => bots[j]);
    } else {
      const D1 = factorsOf(q.f1.d), D2 = factorsOf(q.f2.d);
      const keys = [...new Set(D1.concat(D2))].sort(byKey), slots = [];
      keys.forEach(k => {
        const c1 = D1.filter(x => x === k).length, c2 = D2.filter(x => x === k).length;
        for(let j = 0; j < Math.max(c1, c2); j++) slots.push({ key:k, j, in1:j < c1, in2:j < c2,
          i1:j < c1 ? D1.indexOf(k) + j : -1, i2:j < c2 ? D2.indexOf(k) + j : -1 });
      });
      slots.forEach((s, i) => { s.id = "c" + i; });
      R.D1 = D1; R.D2 = D2; R.slots = slots;
      R.L = monoOf(slots.map(s => s.key));
      R.k1 = monoOf(slots.filter(s => !s.in1).map(s => s.key));
      R.k2 = monoOf(slots.filter(s => !s.in2).map(s => s.key));
      R.N1 = mMul(q.f1.n[0], R.k1); R.N2 = mMul(q.f2.n[0], R.k2);
      R.same = mEq(q.f1.d, q.f2.d);
      R.sum = addM(R.N1, q.op === "−" ? mNeg(R.N2) : R.N2);
      R.zero = R.sum.length === 0;
      if(R.sum.length === 1){
        const s = simplest(R.sum[0], R.L);
        R.ans = s.f;
        R.top = tilesOf(R.sum[0], "s", "s"); R.bot = tilesOf(R.L, "L", "L");
        R.P = pairUp(R.top.map(t => t.key), R.bot.map(t => t.key));
        R.hcf = monoOf(R.P.pairs.map(p => R.top[p[0]].key));
        R.tl = R.P.tl.map(i => R.top[i]); R.bl = R.P.bl.map(j => R.bot[j]);
      } else if(R.sum.length === 2){
        R.ans = FR(R.sum, R.L);
        const h = hcfM(R.sum[0], R.sum[1]);
        R.needsFactor = pairUp(factorsOf(h), factorsOf(R.L)).pairs.length > 0;
        R.trays = R.sum.map((m, t) => tilesOf(t ? Mo(Math.abs(m.c), m.e) : m, "t" + t, "t" + t + "_"));
        R.bot = tilesOf(R.L, "L", "L");
      }
      R.renamed = !R.same;
    }
    R.pairs = R.P ? R.P.pairs.length : 0;
    R.mis = R.zero || R.needsFactor ? null : mistakeOf(q, R);
    return R;
  }

  /* ---------------- the tempting mistake ----------------
     never one that lands on the right answer (checked by value at two sets of numbers) */
  const VCHK = [{ a:2, b:3, x:2, y:3, m:2, n:3, p:2, q:3, s:2, t:3, k:2 }, { a:3, b:5, x:5, y:2, m:5, n:2, p:5, q:2, s:5, t:2, k:5 }];
  function simpMis(N, D){
    /* (1) the top cancels away completely: the answer is 1 over something, so "it's 2x" */
    const s = simplest(N, D), a = s.f;
    if(isOne(Mo(Math.abs(a.n[0].c), a.n[0].e)) && !isOne(a.d)) return { kind:"top", f:FR(a.n[0].c < 0 ? mNeg(a.d) : a.d) };
    /* (2) a leftover written on the wrong side: every index difference put on top */
    const ls = [...new Set(letOf(N).concat(letOf(D)))];
    if(ls.some(l => (N.e[l] || 0) < (D.e[l] || 0))){
      const e = {}; ls.forEach(l => { e[l] = Math.abs((N.e[l] || 0) - (D.e[l] || 0)); });
      const sn = Mo(a.n[0].c, e);
      return { kind:"side", f:FR(sn, Mo(a.d.c)), l:ls.find(l => (N.e[l] || 0) < (D.e[l] || 0)) };
    }
    /* (3) dividing the indices instead of taking away the pairs: x⁶ ÷ x² = x³ */
    const dl = ls.find(l => N.e[l] && D.e[l] >= 2 && N.e[l] % D.e[l] === 0 && N.e[l] / D.e[l] !== N.e[l] - D.e[l]);
    if(dl){ const e = Object.assign({}, a.n[0].e); e[dl] = N.e[dl] / D.e[dl]; return { kind:"divide", f:FR(Mo(a.n[0].c, e), a.d), l:dl }; }
    return null;
  }
  function mistakeOf(q, R){
    let mis = null;
    if(q.tab === 1) mis = simpMis(q.f.n[0], q.f.d);
    else if(q.tab === 2){
      if(q.op === "÷") mis = { kind:"noflip", f:simplest(mMul(q.f1.n[0], q.f2.n[0]), mMul(q.f1.d, q.f2.d)).f };
      else mis = simpMis(R.N, R.D);
    } else {
      const sg = q.op === "−" ? mNeg(q.f2.n[0]) : q.f2.n[0];
      if(!R.same){
        const top = addM(q.f1.n[0], sg);
        if(top.length) mis = { kind:"bottoms", f:top.length === 1 ? simplest(top[0], R.L).f : FR(top, R.L) };
      } else {
        const top = addM(q.f1.n[0], sg);
        if(top.length === 1) mis = { kind:"both", f:simplest(top[0], mMul(Mo(2), q.f1.d)).f };
      }
    }
    if(!mis) return null;
    const ok = VCHK.some(V => { const a = fracVal(R.ans, V), b = fracVal(mis.f, V); return a && b && !rEq(a, b); });
    return ok ? mis : null;
  }

  /* ---------------- is it a good question for the board? ---------------- */
  const tc = m => factorsOf(m).length;
  function okQ(q, own){
    const R = derive(q);
    const hasLet = f => letOf(f.d).length || f.n.some(m => letOf(m).length);
    if(q.tab === 1){
      const f = q.f, nT = tc(f.n[0]), nB = tc(f.d);
      if(!R.pairs) return { R, why:"none" };
      if(nT > (own ? 14 : 11) || nB > (own ? 14 : 11)) return { R, why:"big" };
      if(!own){
        if(q.kind !== "num" && !hasLet(f)) return { R, why:"nolet" };
        if(isOne(f.d) || Math.abs(f.d.c) === 1 && !letOf(f.d).length) return { R, why:"whole" };
        if(q.kind === "two"){ const ls = new Set(letOf(f.n[0]).concat(letOf(f.d))); if(ls.size < 2 || !letOf(f.d).length || !letOf(f.n[0]).length) return { R, why:"shape" }; }
        if(q.kind !== "num" && !letOf(f.d).length) return { R, why:"noden" };
        if(nT + nB < 4) return { R, why:"small" };
      }
      return { R, ok:true };
    }
    if(q.tab === 2){
      if(!R.pairs) return { R, why:"none" };
      if(R.top.length > (own ? 16 : 12) || R.bot.length > (own ? 16 : 12)) return { R, why:"big" };
      if(!own){
        if(pairUp(factorsOf(q.f1.n[0]), factorsOf(q.f1.d)).pairs.length || pairUp(factorsOf(q.f2.n[0]), factorsOf(q.f2.d)).pairs.length) return { R, why:"notsimp" };
        if(!letOf(q.f1.d).length && !letOf(q.f2.d).length) return { R, why:"noden" };
        if(R.pairs < 2) return { R, why:"few" };
        if(isOne(R.ans.d) && isOne(Mo(Math.abs(R.ans.n[0].c), R.ans.n[0].e))) return { R, why:"one" };
        if(isOne(q.f1.d) || isOne(q.f2.d)) return { R, why:"whole" };
        if(!R.P.pairs.some(p => isLet(R.top[p[0]].key))) return { R, why:"nolet" };
        if(Math.abs(R.ans.n[0].c) > 40 || R.ans.d.c > 40) return { R, why:"big" };
        if(!letOf(R.ans.n[0]).length && !letOf(R.ans.d).length) return { R, why:"nolet" };
      }
      return { R, ok:true };
    }
    if(R.zero) return { R, why:"zero" };
    if(R.needsFactor) return { R, why:"factor" };
    if(R.slots.length > (own ? 9 : 7) || R.D1.length > (own ? 7 : 6) || R.D2.length > (own ? 7 : 6)) return { R, why:"big" };
    if(tc(R.N1) > 8 || tc(R.N2) > 8 || R.sum.some(m => tc(m) > 9)) return { R, why:"big" };
    if(!own){
      const simp = f => !pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length;
      if(!simp(q.f1) || !simp(q.f2)) return { R, why:"notsimp" };
      if(!letOf(q.f1.d).length || !letOf(q.f2.d).length) return { R, why:"noden" };
      if(q.kind === "same" && !R.same) return { R, why:"shape" };
      if(q.kind !== "same" && R.same) return { R, why:"shape" };
      if(R.sum.length === 1 && Math.abs(R.sum[0].c) > 40) return { R, why:"big" };
    }
    return { R, ok:true };
  }
  function makeQ(set, tab, kind){
    const g = { 1:gen1, 2:gen2, 3:gen3 }[tab];
    let last = null;
    for(let n = 0; n < 800; n++){
      const q = g(set, kind);
      if(!q) continue;
      const c = okQ(q);
      if(c.ok && (!last || qText(q) !== last)) return q;
    }
    return DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => ({ tab:1, kind:"two", f:FR(Mo(12, { a:2, b:1 }), Mo(18, { a:1, b:3 })) }),
    2:() => ({ tab:2, kind:"mul", op:"×", f1:FR(Mo(1, { a:2 }), Mo(3, { b:1 })), f2:FR(Mo(6, { b:2 }), Mo(1, { a:5 })) }),
    3:() => ({ tab:3, kind:"nums", op:"+", f1:FR(Mo(3), Mo(2, { x:1 })), f2:FR(Mo(5), Mo(3, { x:1 })) })
  };

  /* =====================================================================
     YOUR OWN: 12a²b/18ab³ · a²/3b × 6b²/a⁵ · 4x/y² ÷ 2x³/y · 3/2x + 5/3x
     ===================================================================== */
  function parseOwn(src){
    let s = String(src || "").replace(/[−–—]/g, "-").replace(/[×*·]/g, "*").replace(/[÷:]/g, "÷").replace(/\s+/g, "").toLowerCase();
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(ch => SUPD.indexOf(ch)).join(""));
    if(!s) return { err:"Type a fraction, like 12a²b/18ab³, or two with ×, ÷, + or − between them." };
    if(/[^0-9a-z()^/*÷+\-]/.test(s)) return { err:"Use numbers, letters, ^ for an index, / for the fraction line, and ×, ÷, + or −." };
    let i = 0;
    const peek = () => s[i];
    function num(){ const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : Number(s.slice(st, i)); }
    function mono(){
      let par = false;
      if(peek() === "("){ par = true; i++; }
      let sg = 1;
      if(peek() === "-"){ sg = -1; i++; }
      const c = num(); const e = {}; let any = c != null;
      while(i < s.length && /[a-z]/.test(peek())){
        const l = s[i]; i++; let p = 1;
        if(peek() === "^"){ i++; p = num(); if(p == null) return { err:"Put a number after ^ for the index." }; }
        e[l] = (e[l] || 0) + p; any = true;
      }
      if(par){ if(peek() !== ")") return { err:"A bracket is open: close it with )." }; i++; }
      if(!any) return null;
      return Mo(sg * (c == null ? 1 : c), e);
    }
    function frac(first){
      const n = mono(); if(!n) return { err:"Something is missing: each fraction needs a top." }; if(n.err) return n;
      if(peek() === "/"){ i++; const d = mono(); if(!d) return { err:"Put something under the fraction line." }; if(d.err) return d; return { f:FR(n, d) }; }
      return { f:FR(n) };
    }
    const a = frac(true); if(a.err) return a;
    let op = null, b = null;
    if(i < s.length){
      const o = peek(); i++;
      op = o === "*" ? "×" : o === "÷" ? "÷" : o === "+" ? "+" : o === "-" ? "−" : null;
      if(!op) return { err:"Put ×, ÷, + or − between two fractions." };
      b = frac(); if(b.err) return b;
      if(i < s.length) return { err:"Two fractions at most, so it fits on the board." };
    }
    const fs = [a.f].concat(b ? [b.f] : []);
    const all = fs.flatMap(f => f.n.concat([f.d]));
    if(all.some(m => m.c === 0)) return { err:"No zeros, please: 0 on the bottom has no value, and 0 on top is just 0." };
    if(all.some(m => Math.abs(m.c) > 99)) return { err:"Keep the numbers to 99, so the factors fit on the board." };
    if(all.some(m => letOf(m).some(l => m.e[l] > 8))) return { err:"Keep the indices to 8, so the factors fit on the board." };
    const ls = new Set(all.flatMap(letOf));
    if(ls.size > 2) return { err:"Two pronumerals at most." };
    if(!op){
      if(isOne(a.f.d)) return { err:"Write it as a fraction, with / for the fraction line: 12a²b/18ab³." };
      return { q:{ tab:1, kind:"own", f:a.f } };
    }
    if(op === "×" || op === "÷") return { q:{ tab:2, kind:"own", op, f1:a.f, f2:b.f } };
    return { q:{ tab:3, kind:"own", op, f1:a.f, f2:b.f } };
  }
  /* why Your own was turned down, in words */
  function ownWhy(q, why){
    if(why === "none") return q.tab === 1 ? "Nothing to simplify: no factor is on both the top and the bottom. It's already simplest." : "No factor on a top is also on a bottom, so nothing divides out: try another.";
    if(why === "big") return "That's too many factors to fit on the board: try smaller numbers or indices.";
    if(why === "zero") return q.tab === 3 ? "That comes to 0: try another." : "That divides by 0: try another.";
    if(why === "factor") return "After adding, that one needs the top factorised (taking out a common factor, the next topic): try another.";
    return "Try another.";
  }


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, ids = ["card"];
    if(q.tab === 1) ids.push("factors", "pairs", "ones", "close");
    else if(q.tab === 2){ if(q.op === "÷") ids.push("flip"); ids.push("one", "factors", "pairs", "ones", "close"); }
    else {
      if(!R.same) ids.push("bottoms", "lcd", "rename");
      ids.push("add", "check");
      if(R.sum.length === 1 && R.pairs) ids.push("ones", "close");
    }
    if(S.set.miscon && R.mis) ids.push("mis");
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

  /* ---------------- the words ---------------- */
  const MX = s => `<span class="mx">${String(s).replace(/[a-z]/g, ch => LV(ch))}</span>`;
  const mx = m => `<span class="mx">${mH(m)}</span>`;
  const FX = f => fracH(f);
  const FXN = (n, d) => isOne(d) ? mx(n) : hf(mH(n), mH(d));
  const prodH = keys => MX(prodS(keys));
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const ordKeys = keys => keys.slice().sort(byKey);
  function lettersOf(q){ const fs = q.tab === 1 ? [q.f] : [q.f1, q.f2]; return [...new Set(fs.flatMap(f => f.n.concat([f.d]).flatMap(letOf)))].sort(); }
  const lettersTxt = q => listAnd(lettersOf(q).map(LV));
  /* the answer with negative indices, when it has a pronumeral underneath: 2a/3b² = ⅔ab⁻² */
  function negIdxH(f){
    if(f.n.length !== 1 || !letOf(f.d).length) return "";
    const n = f.n[0], d = f.d, cn = n.c, cd = d.c;
    const coef = cd === 1 ? (Math.abs(cn) === 1 ? (cn < 0 ? "−" : "") : String(cn)) : (cn < 0 ? "−" : "") + hf(String(Math.abs(cn)), String(cd), "sm");
    const ls = [...new Set(letOf(n).concat(letOf(d)))].sort();
    return coef + ls.map(l => LV(l) + (n.e[l] ? supH(n.e[l]) : `<span class="sp">−${d.e[l]}</span>`)).join("");
  }
  function idxNote(tops, bots){
    /* a letter on both sides with different counts: the index law, seen as pairs */
    const ls = [...new Set(tops.concat(bots).filter(isLet))].sort();
    for(const l of ls){
      const a = tops.filter(k => k === l).length, b = bots.filter(k => k === l).length;
      if(a && b && a !== b){
        const big = Math.max(a, b), sm = Math.min(a, b);
        return ` ${MX(l + supS(a))} over ${MX(l + supS(b))}: ${word(sm)} ${sm === 1 ? "pair" : "pairs"}, and ${big} − ${sm} = ${big - sm} ${big - sm === 1 ? "factor" : "factors"} of ${LV(l)} left ${a > b ? "on top" : "underneath"}, the side that had more.`;
      }
    }
    return "";
  }
  function pairList(R){ return ordKeys(R.P.pairs.map(p => R.top[p[0]].key)).map(fH); }

  function stepText(id){
    const q = S.q, R = S.R, add = q.op === "+";
    let tip = "";
    switch(id){
      case "card": return { t:"The question", tip:"", btn:"Start" };
      case "factors": {
        if(q.tab === 1){
          const n = q.f.n[0], d = q.f.d;
          tip = `Write the top and the bottom as factors: ${mx(n)} = ${prodH(factorsOf(n))}, and ${mx(d)} = ${prodH(factorsOf(d))}.`;
          const pw = [n, d].flatMap(m => letOf(m).filter(l => m.e[l] > 1).map(l => [l, m.e[l]]))[0];
          if(pw) tip += ` ${MX(pw[0] + supS(pw[1]))} is ${word(pw[1])} factors of ${LV(pw[0])}.`;
          else if(!lettersOf(q).length) tip += ` Each number is written as a product of primes.`;
        } else {
          tip = `Write every number and pronumeral as its factors. A factor on one fraction's top can pair with a factor on the other's bottom.`;
        }
        return { t:"Write it as factors", tip, btn:"Factors", dur:2600 };
      }
      case "pairs": {
        const pl = pairList(R), k = pl.length;
        tip = `A factor on top and the same factor underneath make a pair. ${cap(word(k))} ${k === 1 ? "pair" : "pairs"}: ${listAnd(pl)}.`;
        if(k > 1) tip += ` Together they make ${mx(R.hcf)}${R.hcf.c > 0 ? ", the highest common factor" : ""}.`;
        if(R.P.pairs.some(p => R.top[p[0]].key === "-1")) tip += ` A (−1) on top and a (−1) underneath pair up too.`;
        return { t:"Find the pairs", tip, btn:"Pair them", dur:2300 };
      }
      case "ones": {
        const ks = pairList(R);
        const num = R.P.pairs.map(p => R.top[p[0]].key).find(k => !isLet(k) && k !== "-1"), let1 = R.P.pairs.map(p => R.top[p[0]].key).find(isLet);
        const neg1 = R.P.pairs.some(p => R.top[p[0]].key === "-1");
        const ex = [neg1 ? `${hf("−1", "−1")} = 1` : "", num ? `${hf(num, num)} = 1` : "", let1 ? `${hf(LV(let1), LV(let1))} = 1 for every value of ${LV(let1)} except 0` : ""].filter(Boolean);
        tip = `Each pair is something divided by itself: ${listAnd(ex)}. Multiplying by 1 changes nothing, so the ${ks.length === 1 ? "pair goes" : "pairs go"}.`;
        return { t:"Each pair is 1", tip, btn:"Each is 1", dur:2200 };
      }
      case "close": {
        const tk = R.tl.map(t => t.key), bk = R.bl.map(t => t.key);
        if(!tk.length) tip = `Every factor on top was in a pair, so the top is 1, not 0: the pairs were all 1s. Underneath: ${prodH(bk)}.`;
        else if(!bk.length) tip = `Every factor underneath was in a pair, so the bottom is 1, and dividing by 1 changes nothing. On top: ${prodH(tk)}.`;
        else tip = `What's left: ${prodH(tk)} on top, ${prodH(bk)} underneath. Each leftover stays on its own side.`;
        tip += idxNote(R.top.map(t => t.key), R.bot.map(t => t.key));
        return { t:"What's left", tip, btn:"What's left", dur:2000 };
      }
      case "flip": {
        tip = `Dividing by a fraction is multiplying by its reciprocal: turn the second fraction over, and ÷ becomes ×. With numbers, ÷ ${hf(2, 3)} is × ${hf(3, 2)}. So ÷ ${FX(q.f2)} is × ${FX(R.g2)}.`;
        return { t:"Turn the second over", tip, btn:"Turn it over", dur:2100 };
      }
      case "one": {
        const g = R.g2;
        tip = `Multiply the tops together and the bottoms together: ${mx(q.f1.n[0])} × ${mx(g.n[0])} over ${mx(q.f1.d)} × ${mx(g.d)}. Don't multiply them out: the factors are what we're after.`;
        return { t:"One fraction", tip, btn:"One fraction", dur:2200 };
      }
      case "bottoms": {
        const fd = (m, F) => F.length > 1 ? `${mx(m)} = ${prodH(F)}` : mx(m);
        tip = `To ${add ? "add" : "subtract"} fractions, they need the same bottom. `;
        tip += R.D1.length > 1 || R.D2.length > 1 ? `Write each bottom as factors: ${fd(q.f1.d, R.D1)} and ${fd(q.f2.d, R.D2)}.` : `Each bottom, ${mx(q.f1.d)} and ${mx(q.f2.d)}, is a single factor already.`;
        return { t:"The bottoms as factors", tip, btn:"Factors", dur:2300 };
      }
      case "lcd": {
        const adds = R.slots.filter(s => !s.in1).map(s => s.key), shared = R.slots.filter(s => s.in1 && s.in2).map(s => s.key);
        tip = `The common denominator must contain each bottom. Take all of ${mx(q.f1.d)}${R.D1.length > 1 ? `: ${prodH(R.D1)}` : ""}. `;
        if(!adds.length) tip += `${mx(q.f2.d)} is already in it. `;
        else if(!shared.length) tip += `${mx(q.f2.d)} has nothing in it yet, so all of ${mx(q.f2.d)} goes in. `;
        else {
          const parts = [...new Set(adds)].sort(byKey).map(k => { const n = adds.filter(x => x === k).length, more = shared.includes(k);
            return more ? (n === 1 ? `another ${fH(k)}` : `${word(n)} more ${fH(k)}s`) : (n === 1 ? fH(k) : `${word(n)} ${fH(k)}s`); });
          tip += `${mx(q.f2.d)} needs ${listAnd(parts)} as well. `;
        }
        tip += `So ${mx(R.L)}: the lowest common denominator.`;
        return { t:"The common denominator", tip, btn:"Common denominator", dur:2800 };
      }
      case "rename": {
        const parts = [];
        [[q.f1, R.k1, R.N1, "c1"], [q.f2, R.k2, R.N2, "c2"]].forEach(([f, k, N]) => {
          if(isOne(k)) parts.push(`${FX(f)} already has ${mx(R.L)} underneath, so it stays`);
          else parts.push(`${FX(f)} = ${hf(mH(N), mH(R.L))}`);
        });
        const k = !isOne(R.k1) ? R.k1 : R.k2;
        tip = `Each fraction gets what its bottom is missing, on the top and the bottom: ${hf("×" + mH(k), "×" + mH(k))} is ×1, so its value doesn't change. ${parts.join("; ")}.`;
        return { t:"Rename each fraction", tip, btn:"Rename", dur:2900 };
      }
      case "add": {
        const verb = add ? "add" : "subtract";
        if(R.sum.length === 1){
          const a = R.N1, b = R.N2;
          tip = `${R.same ? "The bottoms are the same already" : "Same bottoms now"}: ${verb} the tops. ${mx(a)} ${q.op} ${mx(b)} = ${mx(R.sum[0])}, so ${hf(mH(R.sum[0]), mH(R.L))}.`;
        } else tip = `Same bottoms now: ${verb} the tops. ${mx(R.N1)} and ${mx(R.N2)} aren't like terms, so they can't be ${add ? "added" : "subtracted"} into one term: the top is ${MX(polyStr(R.sum))}.`;
        return { t:add ? "Add the tops" : "Subtract the tops", tip, btn:add ? "Add" : "Subtract", dur:2300 };
      }
      case "check": {
        if(R.sum.length === 1){
          if(R.pairs) tip = `Write the top and the bottom as factors and look for pairs: ${listAnd(pairList(R))} ${R.pairs === 1 ? "is on both sides" : "are on both sides"}.`;
          else tip = `As factors, nothing on top is also underneath, so ${FX(R.ans)} is already in simplest form.`;
        } else {
          const tk = R.trays.map(tr => tr.map(t => t.key)), bk = R.bot.map(t => t.key);
          const k = [...new Set(bk)].find(key => tk.some(t => t.includes(key)) && !tk.every(t => t.includes(key)));
          tip = `The top is a sum, so a factor can only divide out if it is in every term on top. `;
          if(k){ const hasI = tk.findIndex(t => t.includes(k)), noI = tk.findIndex(t => !t.includes(k));
            const ab = m => mx(Mo(Math.abs(m.c), m.e));
            tip += `${fH(k)} is in ${ab(R.sum[hasI])} but not in ${ab(R.sum[noI])}, so it can't divide out. `; }
          else tip += `No factor underneath is in every term on top. `;
          tip += `Already in simplest form.`;
        }
        return { t:"Can it simplify?", tip, btn:"Simplify?", dur:R.sum.length === 1 && R.pairs ? 2900 : 2600 };
      }
      case "mis": {
        const m = R.mis, mf = FX(m.f);
        if(m.kind === "top") tip = `${mf}? The top didn't disappear: every factor on top was in a pair, and each pair is 1. So 1 is left on top: ${FX(R.ans)}.`;
        else if(m.kind === "side") tip = `${mf}? The ${LV(m.l)}s left over are underneath, not on top: there were more of them underneath, so that's where the leftovers stay.`;
        else if(m.kind === "divide"){ const N = q.tab === 1 ? q.f.n[0] : R.N, D = q.tab === 1 ? q.f.d : R.D, a = N.e[m.l], b = D.e[m.l];
          tip = `${mf}? ${MX(m.l + supS(a))} over ${MX(m.l + supS(b))} isn't ${MX(m.l + supS(a / b))}: the indices aren't divided. There are ${word(b)} ${b === 1 ? "pair" : "pairs"}, and ${a} − ${b} = ${a - b} factors of ${LV(m.l)} are left.`; }
        else if(m.kind === "noflip") tip = `${mf}? That multiplies straight across without turning the second fraction over. Dividing by ${FX(q.f2)} is multiplying by ${FX(R.g2)}.`;
        else if(m.kind === "bottoms") tip = `${mf}? That renames the bottoms but not the tops, which changes what each fraction is worth. The top and the bottom are both multiplied.`;
        else tip = `${mf}? That ${add ? "adds" : "subtracts"} the bottoms too. The bottom says what the top is counting, and that doesn't change: the answer is still over ${mx(q.f1.d)}.`;
        return { t:"A tempting mistake", tip, btn:"The mistake", dur:1900 };
      }
      case "ans": {
        const A = R.ans, ls = lettersOf(q);
        if(!ls.length) tip = `So ${FX(q.f)} = ${FX(A)}: the top and the bottom were both divided by ${mx(R.hcf)}, the highest common factor. The same moves work with pronumerals.`;
        else {
          tip = q.tab === 3 ? `The answer: ${FX(A)}.` : `Back in index form: ${FX(A)}.`;
          tip += ` True for every value of ${lettersTxt(q)}, except where a bottom is 0 (there the question has no value). Try it with numbers.`;
          if(S.set.negIdx && negIdxH(A)) tip += ` With negative indices: <span class="mx">${negIdxH(A)}</span>.`;
        }
        return { t:"The answer", tip, btn:"Answer", dur:2200 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a tile,
     a chip of text, a fraction bar, a pair's ring, a "1"...). A frame blends the
     scene before with the scene after, so a step is a pure function of the step
     and its progress, and Back plays it in reverse.
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const INK = "#0f172a", SOFT = "#94a3b8", GREEN = "#15803d", ONEC = "#16a34a", RED = "#dc2626", C1 = "#2563eb", C2 = "#ea580c";
  const PAL = {
    num:{ f:"#fde68a", s:"#d97706", t:"#92400e" }, neg:{ f:"#fce7f3", s:"#db2777", t:"#9d174d" },
    l0:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" }, l1:{ f:"#99f6e4", s:"#0d9488", t:"#134e4a" }, l2:{ f:"#bfdbfe", s:"#2563eb", t:"#1e3a8a" }
  };
  let LETS = [];
  const palOf = k => k === "-1" ? PAL.neg : isLet(k) ? (PAL["l" + Math.min(2, Math.max(0, LETS.indexOf(k)))] || PAL.l2) : PAL.num;

  /* ---------------- sprites and scenes ---------------- */
  const put = (m, o) => { m.set(o.id, o); return o; };
  const cloneM = m => new Map([...m].map(([k, v]) => [k, Object.assign({}, v)]));
  function merge(){ const out = new Map(); [...arguments].forEach(m => m && m.forEach((v, k) => out.set(k, Object.assign({}, v)))); return out; }
  const STP = s => s * 1.16;
  const rows = (cy, s) => ({ yT:cy - s * .77, yB:cy + s * .77 });
  function rowX(n, cx, s){ const st = STP(s); return Array.from({ length:n }, (_, i) => cx + (i - (n - 1) / 2) * st); }
  /* a row in groups (the factors of each term kept together), a small gap between the groups */
  function rowXg(groups, cx, s){
    const st = STP(s), gp = s * .5, xs = []; let x = 0, started = false;
    groups.forEach(n => { if(!n) return; if(started) x += gp; for(let i = 0; i < n; i++){ xs.push(x); x += st; } started = true; });
    const w = xs.length ? xs[xs.length - 1] - xs[0] : 0, off = cx - w / 2 - (xs[0] || 0);
    return xs.map(v => v + off);
  }
  const spanOf = xs => xs.length ? xs[xs.length - 1] - xs[0] : 0;
  const tileS = (id, key, x, y, s, o) => Object.assign({ id, k:"tile", key, x, y, s, z:3 }, o || {});
  const barS = (id, x, y, w, o) => Object.assign({ id, k:"bar", x, y, w, z:2 }, o || {});
  function chipS(id, m, x, y, h, o){
    const segs = Array.isArray(m) ? polySeg(m) : mSeg(m);
    return Object.assign({ id, k:"chip", segs, x, y, h, w:segW(segs) * h, z:3 }, o || {});
  }
  const txtS = (id, t, x, y, h, o) => Object.assign({ id, k:"chip", segs:[{ t, op:1 }], x, y, h, w:.7 * h, z:3 }, o || {});
  const chipH = s => s * .8;
  /* a fraction as chips of text: top, bar, bottom (or just the top when the bottom is 1) */
  function fChips(m, P, f, x, cy, s, o){
    o = o || {};
    const { yT, yB } = rows(cy, s), h = chipH(s), col = o.col;
    const ids = o.ids || {};
    if(isOne(f.d)){
      put(m, chipS(ids.n || P + ":n", f.n.length > 1 ? f.n : f.n[0], x, cy, h, { col }));
      if(o.bar !== false) put(m, barS(ids.bar || P + ":bar", x, cy, 0, { o:0, col }));
      return { w:segW(f.n.length > 1 ? polySeg(f.n) : mSeg(f.n[0])) * h };
    }
    const n = put(m, chipS(ids.n || P + ":n", f.n.length > 1 ? f.n : f.n[0], x, yT, h, { col }));
    const d = put(m, chipS(ids.d || P + ":d", f.d, x, yB, h, { col }));
    const w = Math.max(n.w, d.w) + s * .55;
    put(m, barS(ids.bar || P + ":bar", x, cy, w, { col }));
    return { w };
  }
  /* where each factor sits in a chip of text: the tile for that factor grows out of it */
  function glyphs(c){
    const out = []; let x = c.x - c.w / 2;
    c.segs.forEach(sg => { const w = segW([sg]) * c.h; out.push({ k:sg.k, x:x + w / 2, sup:sg.sup }); x += w; });
    return out;
  }
  function glyphOf(c, key){
    const gs = glyphs(c);
    const want = key === "-1" ? "-1" : isLet(key) ? key : "#";
    const g = gs.find(g => g.k === want && !g.sup) || gs.find(g => g.k === want);
    return g ? g.x : c.x;
  }
  function spawn(m, tiles, c){ if(!c) return; tiles.forEach(t => { const sp = m.get(t.id); if(sp) sp.from = { x:glyphOf(c, t.key), y:c.y, sc:.42, o:0 }; }); }
  function bounds(m){
    let lo = 1e9, hi = -1e9;
    m.forEach(o => { if(o.o === 0) return; const hw = o.k === "tile" ? o.s / 2 : (o.w || 0) / 2; lo = Math.min(lo, o.x - hw); hi = Math.max(hi, o.x + hw); });
    return lo > hi ? { lo:0, hi:0, w:0 } : { lo, hi, w:hi - lo };
  }

  /* ---------------- the simplify block: factors, pairs, each pair is 1, what's left ---------------- */
  function simpBlock(R, cx, cy, s, gT, gB){
    const { yT, yB } = rows(cy, s), st = STP(s), out = {};
    const nat = new Map();
    const xT = rowXg(gT || [R.top.length], cx, s), xB = rowXg(gB || [R.bot.length], cx, s);
    R.top.forEach((t, i) => put(nat, tileS(t.id, t.key, xT[i], yT, s)));
    R.bot.forEach((t, i) => put(nat, tileS(t.id, t.key, xB[i], yB, s)));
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
    put(pr, barS("bar", cx, cy, totW + s * 1.6));
    pr.forEach(o => { if(o.k !== "tile") return; const a = nat.get(o.id); if(!a) return; const dx = o.x - a.x;
      if(Math.abs(dx) > s * .3) o.arcY = (o.y < cy ? -1 : 1) * (dx > 0 ? s * .62 : s * .12); });
    out.pr = pr; out.colX = colX;
    const ones = cloneM(pr);
    ones.forEach(o => { delete o.dl; delete o.de; });
    pairs.forEach((p, i) => {
      const dl = Math.min(.35, i * .06);
      [R.top[p[0]].id, R.bot[p[1]].id].forEach((id, j) => Object.assign(ones.get(id), { y:cy + (j ? 1 : -1) * s * .25, o:0, sc:.55, dl, de:dl + .45 }));
      put(ones, { id:"one" + i, k:"one", x:colX[i], y:cy, r:s * .34, key:R.top[p[0]].key, z:4, dl:dl + .3, de:Math.min(1, dl + .75), from:{ x:colX[i], y:cy, sc:.2, o:0 } });
      Object.assign(ones.get("cap" + i), { o:.55 });
    });
    out.ones = ones;
    const cl = new Map();
    const xtl = rowX(R.tl.length, cx, s), xbl = rowX(R.bl.length, cx, s), h = chipH(s);
    R.tl.forEach((t, i) => put(cl, tileS(t.id, t.key, xtl[i], yT, s)));
    R.bl.forEach((t, i) => put(cl, tileS(t.id, t.key, xbl[i], yB, s)));
    if(!R.tl.length) put(cl, chipS("one:t", Mo(1), cx, yT, h, { from:{ x:colX[0] || cx, y:cy, o:0 }, dl:.25 }));
    if(!R.bl.length) put(cl, chipS("one:b", Mo(1), cx, yB, h, { from:{ x:colX[np - 1] || cx, y:cy, o:0 }, dl:.25 }));
    put(cl, barS("bar", cx, cy, Math.max(spanOf(xtl), spanOf(xbl)) + s * 1.6));
    out.cl = cl;
    return out;
  }
  /* the sum on top in trays, one per term: a factor only comes out if it is in every tray */
  function trayScene(R, cx, cy, s, hlKey){
    const { yT, yB } = rows(cy, s), st = STP(s), m = new Map();
    const ws = R.trays.map(tr => Math.max(1, tr.length - 1) * st + s * 1.5), opW = s * 1.2;
    const tot = ws[0] + opW + ws[1];
    const xc = [cx - tot / 2 + ws[0] / 2, cx + tot / 2 - ws[1] / 2];
    R.trays.forEach((tr, t) => {
      put(m, { id:"tray" + t, k:"tray", x:xc[t], y:yT, w:ws[t], hh:s * 1.42, z:0 });
      rowX(tr.length, xc[t], s).forEach((x, i) => put(m, tileS(tr[i].id, tr[i].key, x, yT, s, { hl:tr[i].key === hlKey ? 1 : 0 })));
    });
    put(m, txtS("aop", R.sum[1].c < 0 ? "−" : "+", cx - tot / 2 + ws[0] + opW / 2, yT, chipH(s)));
    const xb = rowX(R.bot.length, cx, s);
    R.bot.forEach((t, i) => put(m, tileS(t.id, t.key, xb[i], yB, s, { hl:t.key === hlKey ? 1 : 0 })));
    put(m, barS("bar", cx, cy, Math.max(tot, spanOf(xb) + s * 1.6)));
    return m;
  }
  /* the answer, back in index form: the leftover tiles shrink into the text */
  function ansScene(R, cx, cy, s, mergeTop, mergeBot){
    const m = new Map();
    fChips(m, "ans", R.ans, cx, cy, s, { ids:{ bar:"bar" } });
    const n = m.get("ans:n"), d = m.get("ans:d") || n;
    m.forEach(o => { if(o.k === "chip") o.dl = .32; });
    mergeTop.forEach(t => put(m, tileS(t.id, t.key, glyphOf(n, t.key), n.y, s, { o:0, sc:.4, de:.55 })));
    mergeBot.forEach(t => { const c = t.key === "-1" ? n : d; put(m, tileS(t.id, t.key, glyphOf(c, t.key), c.y, s, { o:0, sc:.4, de:.55 })); });
    const b = bounds(new Map([...m].filter(([k]) => k.startsWith("ans:"))));
    const hh = isOne(R.ans.d) ? chipH(s) * 1.7 : (rows(cy, s).yB - rows(cy, s).yT) + chipH(s) * 1.6;
    put(m, { id:"box", k:"box", x:cx, y:cy, w:b.w + s * 1.1, hh, z:1, dl:.4, de:1, from:{ x:cx, y:cy, o:0, sc:.9 } });
    return m;
  }
  /* the tempting mistake, in red, beside what we have */
  function misScene(left, R, cx, cy, s){
    const m = new Map(), tmp = new Map();
    const fw0 = fChips(tmp, "mis", R.mis.f, 0, cy, s).w;
    const lb = bounds(left), opW0 = s * 1.4;
    /* everything shrinks a little if the mistake won't fit beside what we have */
    const k = Math.min(1, G.W * .93 / (lb.w + opW0 + fw0));
    const lw = lb.w * k, fw = fw0 * k, opW = opW0 * k, tot = lw + opW + fw, lc = lb.lo + lb.w / 2, nc = cx - tot / 2 + lw / 2;
    left.forEach((o, key) => {
      const c = Object.assign({}, o);
      c.x = nc + (o.x - lc) * k; c.y = cy + (o.y - cy) * k;
      ["s", "h", "w", "hh", "r"].forEach(f => { if(c[f] != null) c[f] *= k; });
      m.set(key, c);
    });
    const xm = cx + tot / 2 - fw / 2;
    fChips(m, "mis", R.mis.f, xm, cy, s * k, { col:RED });
    put(m, txtS("neq", "≠", cx - tot / 2 + lw + opW / 2, cy, chipH(s * k) * 1.1, { col:RED }));
    const lh = Math.max(11, s * .22), lwid = 18 * lh * .72;
    put(m, { id:"misLbl", k:"lbl", t:"a tempting mistake", x:clamp(xm, lwid / 2 + 4, G.W - lwid / 2 - 4), y:cy - s * k * 1.9, h:lh, col:RED, z:5 });
    return m;
  }
  /* ---------------- the timelines, one per tab ---------------- */
  let G = null, TL = [], tlKey = "";
  const K = (id, kfs) => { if(IDX[id] != null) TL[IDX[id]] = kfs.map(([p, sc]) => ({ p, sc })); };
  function sizeFor(cols, rowsH){ return clamp(Math.min(G.W * .9 / (cols * 1.16), G.H / rowsH, 92 * G.fz), 14, 130); }
  function buildTL(){
    const q = S.q;
    TL = ST.map(() => [{ p:1, sc:new Map() }]);
    LETS = lettersOf(q);
    if(q.tab === 1) tl1(); else if(q.tab === 2) tl2(); else tl3();
  }
  function simpCols(R){ return Math.max(R.top.length, R.bot.length, R.pairs * 1.22 + Math.max(R.tl.length, R.bl.length) + 1.1) + 1.4; }
  function endSteps(R, B, cx, cy, s, again){
    /* the mistake (beside what's left), then the answer */
    if(IDX.mis != null) K("mis", [[1, misScene(again(), R, cx, cy, s)]]);
    K("ans", [[1, ansScene(R, cx, cy, s, R.tl, R.bl)]]);
  }
  function tl1(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .48;
    const s = sizeFor(simpCols(R), 5.6); G.s = s;
    const Q = new Map(); fChips(Q, "q", q.f, cx, cy, s, { ids:{ bar:"bar" } });
    const B = simpBlock(R, cx, cy, s);
    spawn(B.nat, R.top, Q.get("q:n")); spawn(B.nat, R.bot, Q.get("q:d"));
    K("factors", [[.3, Q], [1, B.nat]]);
    K("pairs", [[1, B.pr]]); K("ones", [[1, B.ones]]); K("close", [[1, B.cl]]);
    endSteps(R, B, cx, cy, s, () => B.cl);
  }
  function tl2(){
    const q = S.q, R = S.R, cx = G.W / 2, cy = G.H * .48, g = R.g2, div = q.op === "÷";
    const ca = q.f1.n[0], cb = q.f1.d, cc = g.n[0], cd = g.d;
    const em = (m) => segW(mSeg(m));
    const qw = Math.max(em(q.f1.n[0]), em(q.f1.d)) + Math.max(em(q.f2.n[0]), em(q.f2.d)) + 2.2;
    let s = sizeFor(Math.max(simpCols(R), qw * .7 + 1), 5.6);
    s = Math.min(s, G.W * .86 / (qw * .8 + 1.2));
    G.s = s;
    const { yT, yB } = rows(cy, s), h = chipH(s);
    /* the question: two fractions */
    const w1 = Math.max(em(q.f1.n[0]), em(q.f1.d)) * h + s * .55, w2 = Math.max(em(q.f2.n[0]), em(q.f2.d)) * h + s * .55, ow = s * 1.5;
    const tot = w1 + ow + w2, x1 = cx - tot / 2 + w1 / 2, x2 = cx + tot / 2 - w2 / 2, xo = cx - tot / 2 + w1 + ow / 2;
    const Q = new Map();
    fChips(Q, "f1", q.f1, x1, cy, s, { ids:{ bar:"bar" } });
    fChips(Q, "f2", q.f2, x2, cy, s);
    put(Q, txtS("op" + q.op, q.op, xo, cy, h * 1.05));
    /* turn the second over */
    const FL = cloneM(Q);
    if(div){
      FL.delete("op÷"); put(FL, txtS("op×", "×", xo, cy, h * 1.05, { dl:.45 }));
      Object.assign(FL.get("f2:n"), { y:yB, arcX:w2 * .62 + s * .3 }); Object.assign(FL.get("f2:d"), { y:yT, arcX:-(w2 * .62 + s * .3) });
    }
    /* one fraction: tops together, bottoms together */
    const ON = new Map();
    const topC = div ? "f2:d" : "f2:n", botC = div ? "f2:n" : "f2:d";
    const wa = em(ca) * h, wc = em(cc) * h, wb = em(cb) * h, wd = em(cd) * h, wx = h * .9;
    const tw1 = wa + wx + wc, tw2 = wb + wx + wd;
    put(ON, chipS("f1:n", ca, cx - tw1 / 2 + wa / 2, yT, h)); put(ON, txtS("x:t", "×", cx - tw1 / 2 + wa + wx / 2, yT, h * .8, { col:SOFT }));
    put(ON, chipS(topC, cc, cx + tw1 / 2 - wc / 2, yT, h));
    put(ON, chipS("f1:d", cb, cx - tw2 / 2 + wb / 2, yB, h)); put(ON, txtS("x:b", "×", cx - tw2 / 2 + wb + wx / 2, yB, h * .8, { col:SOFT }));
    put(ON, chipS(botC, cd, cx + tw2 / 2 - wd / 2, yB, h));
    put(ON, barS("bar", cx, cy, Math.max(tw1, tw2) + s * .6));
    put(ON, barS("f2:bar", cx, cy, Math.max(tw1, tw2) + s * .6, { o:0 }));
    /* the factors, kept in their groups */
    const nA = factorsOf(ca).length, nC = factorsOf(cc).length, nB = factorsOf(cb).length, nD = factorsOf(cd).length;
    const B = simpBlock(R, cx, cy, s, [nA, nC], [nB, nD]);
    const srcChip = { n1:"f1:n", d1:"f1:d", n2:"f2:n", d2:"f2:d" };
    R.top.concat(R.bot).forEach(t => spawn(B.nat, [t], ON.get(srcChip[t.src])));
    if(div){ K("flip", [[.3, Q], [1, FL]]); K("one", [[1, ON]]); }
    else K("one", [[.3, Q], [1, ON]]);
    K("factors", [[1, B.nat]]); K("pairs", [[1, B.pr]]); K("ones", [[1, B.ones]]); K("close", [[1, B.cl]]);
    endSteps(R, B, cx, cy, s, () => B.cl);
  }
  function tl3(){
    const q = S.q, R = S.R, cx = G.W / 2, same = R.same;
    const Lc = R.slots.length, em = m => segW(mSeg(m));
    const colTiles = Math.max(Lc, (em(R.N1) + .3), (em(q.f1.n[0]) + .6 + (Lc - R.D1.length)));
    const multi = R.sum.length === 2;
    const checkCols = multi ? R.trays[0].length + R.trays[1].length + 3.4 : simpCols(R);
    let s = sizeFor(Math.max(2 * colTiles + 2.6, checkCols), same ? 5.6 : 7.6);
    G.s = s;
    const h = chipH(s), st = STP(s);
    const cy1 = same ? G.H * .48 : G.H * .32, ty = G.H * .76, cyM = G.H * .48;
    const { yT, yB } = rows(cy1, s);
    const cw = Math.max(Lc * st, em(R.N1) * h, em(R.N2) * h, (em(q.f1.n[0]) * h + h * .9 + Math.max(0, Lc - R.D1.length) * st)) / 2 + s * .4;
    const og = s * 1.5, x1 = cx - og / 2 - cw, x2 = cx + og / 2 + cw;
    const ids1 = same ? { n:"r1:n", d:"r1:d", bar:"bar" } : { n:"f1:n", d:"f1:d", bar:"bar" };
    const ids2 = same ? { n:"r2:n", d:"r2:d", bar:"f2:bar" } : { n:"f2:n", d:"f2:d", bar:"f2:bar" };
    const Q = new Map();
    fChips(Q, "f1", q.f1, x1, cy1, s, { ids:ids1 }); fChips(Q, "f2", q.f2, x2, cy1, s, { ids:ids2 });
    put(Q, txtS("op", q.op, cx, cy1, h * 1.05));
    let pre = Q;
    if(!same){
      /* the bottoms as factors */
      const BT = cloneM(Q); BT.delete("f1:d"); BT.delete("f2:d");
      const d1x = rowX(R.D1.length, x1, s), d2x = rowX(R.D2.length, x2, s);
      R.D1.forEach((k, i) => put(BT, tileS("d1_" + i, k, d1x[i], yB, s, { from:{ x:glyphOf(Q.get("f1:d"), k), y:yB, sc:.42, o:0 } })));
      R.D2.forEach((k, i) => put(BT, tileS("d2_" + i, k, d2x[i], yB, s, { from:{ x:glyphOf(Q.get("f2:d"), k), y:yB, sc:.42, o:0 } })));
      BT.get("bar").w = Math.max(BT.get("bar").w, spanOf(d1x) + s * 1.6); BT.get("f2:bar").w = Math.max(BT.get("f2:bar").w, spanOf(d2x) + s * 1.6);
      K("bottoms", [[.3, Q], [1, BT]]);
      /* the common denominator, built in a tray */
      const sx = rowX(Lc, cx, s);
      const L1 = cloneM(BT);
      put(L1, { id:"ctray", k:"tray", x:cx, y:ty, w:Math.max(1, Lc - 1) * st + s * 1.6, hh:s * 1.5, z:0 });
      put(L1, { id:"ctrayL", k:"lbl", t:"common denominator", x:cx, y:ty - s * 1.1, h:Math.max(11, s * .24), col:SOFT, z:5 });
      const L2 = cloneM(L1);
      R.slots.forEach((sl, i) => { if(sl.in1) put(L2, tileS(sl.id, sl.key, sx[i], ty, s, { from:{ x:d1x[sl.i1], y:yB, o:1, sc:1 }, dl:Math.min(.4, i * .06) })); });
      R.D1.forEach((k, i) => { L2.get("d1_" + i).hl = 1; });
      const L3 = cloneM(L2);
      R.D1.forEach((k, i) => { L3.get("d1_" + i).hl = 0; });
      R.slots.forEach((sl, i) => { if(sl.in1 && sl.in2){ L3.get(sl.id).hl = 1; L3.get("d2_" + sl.i2).hl = 1; } });
      L3.forEach(o => { delete o.from; delete o.dl; });
      const L4 = cloneM(L3);
      L4.forEach(o => { if(o.hl) o.hl = 0; });
      R.slots.forEach((sl, i) => { if(!sl.in1) put(L4, tileS(sl.id, sl.key, sx[i], ty, s, { from:{ x:d2x[sl.i2], y:yB, o:1, sc:1 }, dl:Math.min(.4, i * .06) })); });
      K("lcd", [[.22, L1], [.55, L2], [.7, L3], [1, L4]]);
      /* rename: what each is missing, on the top and the bottom */
      const N0 = cloneM(L4); N0.forEach(o => { delete o.from; delete o.dl; });
      const RN1 = cloneM(N0);
      const k1 = !isOne(R.k1), k2 = !isOne(R.k2);
      R.slots.forEach(sl => { const o = RN1.get(sl.id); if(!sl.in1){ o.hl = 1; o.hc = C1; } else if(!sl.in2){ o.hl = 1; o.hc = C2; } });
      const pill = (id, mono, x, y, col) => put(RN1, { id, k:"pill", segs:[{ t:"×", op:1 }].concat(mSeg(mono)), x, y, h:h * .6, col, z:5, w:(segW(mSeg(mono)) + 1.5) * h * .6 });
      if(k1){ pill("p1t", R.k1, x1, yT - s * .98, C1); pill("p1b", R.k1, x1, yB + s * .98, C1); }
      if(k2){ pill("p2t", R.k2, x2, yT - s * .98, C2); pill("p2b", R.k2, x2, yB + s * .98, C2); }
      const RN2 = cloneM(RN1);
      const moveIn = (fi, xF, Dn, nChip, nMono) => {
        const miss = R.slots.map((sl, i) => ({ sl, i })).filter(o => fi === 1 ? !o.sl.in1 : !o.sl.in2);
        if(!miss.length) return;
        const bx = rowX(Dn + miss.length, xF, s);
        for(let i = 0; i < Dn; i++) RN2.get(`d${fi}_` + i).x = bx[i];
        const wn = em(nMono) * h, tw = wn + h * .9 + Math.max(0, miss.length - 1) * st + s;
        const nx = xF - tw / 2 + wn / 2, xx = xF - tw / 2 + wn + h * .45, tx0 = xF - tw / 2 + wn + h * .9 + s / 2;
        RN2.get(nChip).x = nx;
        put(RN2, txtS(`x${fi}t`, "×", xx, yT, h * .8, { col:fi === 1 ? C1 : C2 }));
        miss.forEach((o, j) => {
          const src = { x:sx[o.i], y:ty, o:1, sc:1 }, dl = Math.min(.35, j * .07);
          put(RN2, tileS(`m${fi}t_` + j, o.sl.key, tx0 + j * st, yT, s, { from:src, dl, hl:1, hc:fi === 1 ? C1 : C2 }));
          put(RN2, tileS(`m${fi}b_` + j, o.sl.key, bx[Dn + j], yB, s, { from:src, dl, hl:1, hc:fi === 1 ? C1 : C2 }));
        });
        const bw = spanOf(bx) + s * 1.6, tw2 = tw + s * .4;
        RN2.get(fi === 1 ? "bar" : "f2:bar").w = Math.max(bw, tw2);
      };
      moveIn(1, x1, R.D1.length, "f1:n", q.f1.n[0]); moveIn(2, x2, R.D2.length, "f2:n", q.f2.n[0]);
      /* collapse each into index form: the renamed fractions */
      const RN3 = new Map();
      fChips(RN3, "r1", FR(R.N1, R.L), x1, cy1, s, { ids:{ n:"r1:n", d:"r1:d", bar:"bar" } });
      fChips(RN3, "r2", FR(R.N2, R.L), x2, cy1, s, { ids:{ n:"r2:n", d:"r2:d", bar:"f2:bar" } });
      put(RN3, txtS("op", q.op, cx, cy1, h * 1.05));
      RN3.forEach(o => { if(o.k === "chip" && o.id !== "op"){ o.dl = .42; } });
      const into = (id, c) => { const o = RN2.get(id); if(o) put(RN3, Object.assign({}, o, { x:o.k === "tile" ? glyphOf(c, o.key) : c.x, y:c.y, o:0, sc:.45, from:undefined, dl:0, de:.6, hl:0 })); };
      [["f1:n", "r1:n"], ["x1t", "r1:n"], ["f2:n", "r2:n"], ["x2t", "r2:n"]].forEach(([a, b]) => into(a, RN3.get(b)));
      RN2.forEach((o, id) => {
        if(/^m1t_/.test(id)) into(id, RN3.get("r1:n")); else if(/^m2t_/.test(id)) into(id, RN3.get("r2:n"));
        else if(/^(d1_|m1b_)/.test(id)) into(id, RN3.get("r1:d")); else if(/^(d2_|m2b_)/.test(id)) into(id, RN3.get("r2:d"));
      });
      K("rename", [[.3, RN1], [.72, RN2], [1, RN3]]);
      pre = RN3;
    }
    /* add (or subtract) the tops: one fraction */
    const { yT:mT, yB:mB } = rows(cyM, s);
    const AD = new Map();
    const n1 = pre.get("r1:n"), n2 = pre.get("r2:n");
    const sg2 = q.op === "−" ? mNeg(R.N2) : R.N2;
    const wn1 = em(R.N1) * h, wn2 = segW(mSeg(sg2, true)) * h, wop = h * 1.1;
    const tw = wn1 + wop + wn2;
    put(AD, chipS("r1:n", R.N1, cx - tw / 2 + wn1 / 2, mT, h));
    put(AD, txtS("aop", sg2.c < 0 ? "−" : "+", cx - tw / 2 + wn1 + wop / 2, mT, h));
    put(AD, chipS("r2:n", Mo(Math.abs(sg2.c), sg2.e), cx + tw / 2 - wn2 / 2, mT, h));
    put(AD, chipS("r1:d", R.L, cx, mB, h));
    put(AD, chipS("r2:d", R.L, cx, mB, h, { o:0 }));
    put(AD, barS("bar", cx, cyM, Math.max(tw, em(R.L) * h) + s * .7));
    put(AD, barS("f2:bar", cx, cyM, Math.max(tw, em(R.L) * h) + s * .7, { o:0 }));
    void n1; void n2;
    const AD2 = cloneM(AD);
    if(R.sum.length === 1){
      const sc = put(AD2, chipS("sum:n", R.sum[0], cx, mT, h, { dl:.3 }));
      ["r1:n", "aop", "r2:n"].forEach(id => Object.assign(AD2.get(id), { x:sc.x, o:0, sc:.6 }));
      AD2.get("bar").w = Math.max(sc.w, em(R.L) * h) + s * .7;
    }
    if(same) K("add", [[.25, Q], [.62, AD], [1, AD2]]);
    else K("add", [[.55, AD], [1, AD2]]);
    /* can it simplify? */
    if(R.sum.length === 1){
      const B = simpBlock(R, cx, cyM, s);
      spawn(B.nat, R.top, AD2.get("sum:n")); spawn(B.nat, R.bot, AD2.get("r1:d"));
      if(R.pairs){ K("check", [[.45, B.nat], [1, B.pr]]); K("ones", [[1, B.ones]]); K("close", [[1, B.cl]]); endSteps(R, B, cx, cyM, s, () => B.cl); }
      else {
        K("check", [[.45, B.nat], [1, cloneM(B.nat)]]);
        if(IDX.mis != null) K("mis", [[1, misScene(B.nat, R, cx, cyM, s)]]);
        K("ans", [[1, ansScene(R, cx, cyM, s, R.top, R.bot)]]);
      }
    } else {
      const tk = R.trays.map(tr => tr.map(t => t.key));
      const hk = [...new Set(R.bot.map(t => t.key))].find(key => tk.some(t => t.includes(key)) && !tk.every(t => t.includes(key)));
      const T0 = trayScene(R, cx, cyM, s, null), T1 = trayScene(R, cx, cyM, s, hk);
      R.trays[0].forEach(t => spawn(T0, [t], AD2.get("r1:n"))); R.trays[1].forEach(t => spawn(T0, [t], AD2.get("r2:n")));
      spawn(T0, R.bot, AD2.get("r1:d"));
      K("check", [[.45, T0], [.8, T1], [1, cloneM(T1)]]);
      if(IDX.mis != null) K("mis", [[1, misScene(T0, R, cx, cyM, s)]]);
      const A = ansScene(R, cx, cyM, s, [], R.bot);
      const an = A.get("ans:n");
      R.trays.flat().forEach(t => put(A, tileS(t.id, t.key, an.x, an.y, s, { o:0, sc:.4 })));
      ["tray0", "tray1"].forEach(id => put(A, { id, k:"tray", x:an.x, y:an.y, w:s, hh:s, o:0, z:0 }));
      put(A, txtS("aop", "+", an.x, an.y, h, { o:0 }));
      K("ans", [[1, A]]);
    }
  }

  /* ---------------- one frame: blend the keyframes either side of now ---------------- */
  const NUMK = ["x", "y", "s", "h", "w", "hh", "o", "sc", "hl", "r"];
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
        if(a.hc && !b.hc) o.hc = a.hc;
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
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(",")].join("|");
    if(key !== tlKey || !G){ tlKey = key; G = { W, H, fz, fs:clamp(Math.min(W / 40, H / 23), 11, 23) * fz }; buildTL(); }
  }
  function mtext(p, segs, x, y, h, fill, op, anchor){
    const t = E("text", { x, y, "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op, class:"mt" }, p);
    let up = false, prevIt = false;
    segs.forEach(sg => {
      const at = {};
      if(sg.it) at["font-style"] = "italic";
      if(sg.sup){ at["font-size"] = (h * .6).toFixed(1); at.dx = (h * (prevIt ? .13 : .07)).toFixed(1); if(!up){ at.dy = (-h * .4).toFixed(1); up = true; } }
      else if(up){ at.dy = (h * .4).toFixed(1); up = false; }
      const sp = E("tspan", at, t); sp.textContent = sg.t.replace(/ /g, " "); prevIt = !!sg.it;
    });
    return t;
  }
  function valOf(key){ const V = S.probe.on && S.probe.V; if(!V) return null; return isLet(key) ? V[key] : key === "-1" ? -1 : Number(key); }
  const vtxt = v => v < 0 ? "−" + Math.abs(v) : String(v);
  function drawTile(g, o){
    const s = o.s * (o.sc == null ? 1 : o.sc), pal = palOf(o.key), op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005 || s < 1) return;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    if(o.hl > .01){ const p = s * .16; E("rect", { x:o.x - s / 2 - p, y:o.y - s / 2 - p, width:s + 2 * p, height:s + 2 * p, rx:s * .3, fill:"none", stroke:o.hc || "#f59e0b", "stroke-width":(s * .085).toFixed(2), opacity:o.hl.toFixed(3) }, gg); }
    E("rect", { x:o.x - s / 2, y:o.y - s / 2, width:s, height:s, rx:s * .22, fill:pal.f, stroke:pal.s, "stroke-width":Math.max(1.4, s * .045).toFixed(2) }, gg);
    const lab = o.key === "-1" ? "−1" : o.key, fz = s * (lab.length > 2 ? .4 : lab.length > 1 ? .48 : .58);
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
    const v = valOf(o.key), zero = v === 0;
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
    const sc = o.sc == null ? 1 : o.sc;
    switch(o.k){
      case "tile": drawTile(g, o); break;
      case "one": drawOne(g, o); break;
      case "chip": mtext(g, o.segs, o.x, o.y, o.h * sc, o.col || INK, op.toFixed(3)); break;
      case "bar": if(o.w > 1) E("line", { x1:o.x - o.w / 2, x2:o.x + o.w / 2, y1:o.y, y2:o.y, stroke:o.col || INK, "stroke-width":Math.max(2.2, (G.s || 40) * .055).toFixed(2), "stroke-linecap":"round", opacity:op.toFixed(3) }, g); break;
      case "cap": E("rect", { x:o.x - o.w / 2, y:o.y - o.hh / 2, width:o.w, height:o.hh, rx:o.w / 2, fill:"rgba(34,197,94,.1)", stroke:ONEC, "stroke-width":1.8, "stroke-dasharray":"6 5", opacity:op.toFixed(3) }, g); break;
      case "tray": E("rect", { x:o.x - o.w / 2, y:o.y - o.hh / 2, width:o.w, height:o.hh, rx:Math.min(o.hh, o.w) * .28, fill:"rgba(148,163,184,.08)", stroke:SOFT, "stroke-width":1.8, "stroke-dasharray":"7 6", opacity:op.toFixed(3) }, g); break;
      case "lbl": E("text", { x:o.x, y:o.y, "font-size":o.h.toFixed(1), fill:o.col || SOFT, "text-anchor":"middle", "dominant-baseline":"central", class:"ui lbl", opacity:op.toFixed(3) }, g).textContent = o.t; break;
      case "box": { const w = o.w * sc, hh = o.hh * sc; E("rect", { x:o.x - w / 2, y:o.y - hh / 2, width:w, height:hh, rx:Math.min(26, hh * .22), fill:"rgba(34,197,94,.1)", stroke:GREEN, "stroke-width":2.4, opacity:op.toFixed(3) }, g); break; }
      case "pill": {
        const w = o.w, hh = o.h * 1.55;
        const gg = E("g", { opacity:op.toFixed(3) }, g);
        E("rect", { x:o.x - w / 2, y:o.y - hh / 2, width:w, height:hh, rx:hh / 2, fill:o.col === C1 ? "#dbeafe" : "#ffedd5", stroke:o.col, "stroke-width":1.6 }, gg);
        mtext(gg, o.segs, o.x, o.y, o.h, o.col);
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
