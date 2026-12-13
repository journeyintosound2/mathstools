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
  /* =====================================================================
     TERMS. A term is { c, p }: c the signed coefficient, p the power of the
     letter (0 a number, 1 the letter, 2 its square). A factor is a list of
     terms. A model is one rectangle: rows F (down the side) × columns G
     (along the top). "maths" section: the quiz and worksheet can cut from here.
     ===================================================================== */
  const T = (c, p) => ({ c, p });
  const KIND = ["k0", "k1", "k2"];
  /* plain text (SVG), with a real minus sign */
  function tBody(t, l){ const a = Math.abs(t.c); return (a === 1 && t.p ? "" : String(a)) + (t.p ? l : "") + (t.p === 2 ? "²" : ""); }
  function tStr(t, l, first){ return first ? (t.c < 0 ? "−" : "") + tBody(t, l) : (t.c < 0 ? " − " : " + ") + tBody(t, l); }
  const facStr = (F, l) => F.map((t, i) => tStr(t, l, i === 0)).join("");
  /* the written multiplier in front of a bracket: 3, −3, x, 2x, − */
  const mulStr = (t, l) => t.p === 0 && Math.abs(t.c) === 1 ? (t.c < 0 ? "−" : "") : tStr(t, l, true);
  /* HTML */
  const LV = l => `<i class="lv">${l}</i>`;
  function tBodyH(t, l){ const a = Math.abs(t.c); return (a === 1 && t.p ? "" : String(a)) + (t.p ? LV(l) : "") + (t.p === 2 ? "²" : ""); }
  const opH = c => `<span class="op">${c < 0 ? "−" : "+"}</span>`;
  function tH(t, l, first, cls, pc, brk){
    const sg = first ? (t.c < 0 ? "−" : "") : opH(t.c);
    const at = pc != null ? ` data-pc="${pc}"` : "";
    return `${sg && !first ? sg + (brk ? "<wbr>" : "") : ""}<span class="tm ${cls || ""}"${at}>${first ? sg : ""}${tBodyH(t, l)}</span>`;
  }
  const facH = (F, l) => F.map((t, i) => tH(t, l, i === 0)).join("");
  const mulH = (t, l) => t.p === 0 && Math.abs(t.c) === 1 ? (t.c < 0 ? "−" : "") : (t.c < 0 ? "−" : "") + tBodyH(t, l);
  /* a term inside a product: negatives in brackets */
  const fxH = (t, l) => t.c < 0 ? `(−${tBodyH(t, l)})` : tBodyH(t, l);
  const fxS = (t, l) => t.c < 0 ? `(−${tBody(t, l)})` : tBody(t, l);

  /* polynomials as [c0, c1, c2] */
  function polyOf(list){ const r = [0, 0, 0]; list.forEach(t => { r[t.p] += t.c; }); return r; }
  const polyTerms = P => [2, 1, 0].filter(p => P[p] !== 0).map(p => T(P[p], p));
  function polyStr(P, l){ const ts = polyTerms(P); return ts.length ? ts.map((t, i) => tStr(t, l, i === 0)).join("") : "0"; }
  function polyH(P, l, colour){ const ts = polyTerms(P); return ts.length ? ts.map((t, i) => tH(t, l, i === 0, colour ? KIND[t.p] : "")).join("") : "0"; }
  const polyEq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const polyAt = (P, v) => P[0] + P[1] * v + P[2] * v * v;
  const facAt = (F, v) => F.reduce((s, t) => s + t.c * Math.pow(v, t.p), 0);

  /* =====================================================================
     QUESTIONS. q = { tab, l, kind, models:[ { op, F, G, lone, wm } ] }
       tab 1: one model, F = [the multiplier], G = the bracket
       tab 2: a model per part. op is the sign written in front of the part;
              F carries the sign, wm is the multiplier as written (no sign).
              A lone term is F = [1], G = [the term, signed].
       tab 3: one model, F and G the two brackets
     ===================================================================== */
  const ONE = ["x", "a", "m", "n", "p", "t", "k", "w", "y"];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "A number in front"], ["neg", "A negative number in front"], ["letter", "A pronumeral in front"]],
    2:[["mix", "A mix of everything"], ["sum", "Adding two brackets"], ["diff", "Taking a bracket away"], ["lone", "A term and a bracket"], ["letter", "A pronumeral in front"]],
    3:[["mix", "A mix of everything"], ["pos", "Both positive"], ["one", "One negative"], ["two", "Two negatives"], ["coef", "With coefficients"]]
  };
  const SHORT = { num:"A number in front", neg:"A negative in front", letter:"A pronumeral in front", sum:"Adding brackets", diff:"Taking a bracket away",
    lone:"A term and a bracket", pos:"Binomial product", one:"Binomial product", two:"Binomial product", coef:"Binomial product", own:"Your own" };

  function partModel(op, wm, G){ const s = op === "−" ? -1 : 1; return { op, F:[T(s * wm.c, wm.p)], G, lone:false, wm }; }
  function loneModel(op, t){ const s = op === "−" ? -1 : 1; return { op, F:[T(1, 0)], G:[T(s * t.c, t.p)], lone:true, wm:t }; }

  /* the question as text: the card, the working's first line and the table header */
  function modelText(q, m, k){
    const l = q.l;
    if(q.tab === 3) return `(${facStr(m.F, l)})(${facStr(m.G, l)})`;
    if(q.tab === 1) return `${mulStr(m.F[0], l)}(${facStr(m.G, l)})`;
    const lead = k === 0 ? (m.op === "−" ? "−" : "") : ` ${m.op} `;
    return lead + (m.lone ? tBody(m.wm, l) : `${mulStr(m.wm, l)}(${facStr(m.G, l)})`);
  }
  const qText = q => q.models.map((m, k) => modelText(q, m, k)).join("");
  function modelH(q, m, k){
    const l = q.l;
    if(q.tab === 3) return `(${facH(m.F, l)})(${facH(m.G, l)})`;
    if(q.tab === 1) return `${mulH(m.F[0], l)}(${facH(m.G, l)})`;
    const lead = k === 0 ? (m.op === "−" ? "−" : "") : `<span class="op">${m.op}</span>`;
    return lead + (m.lone ? tBodyH(m.wm, l) : `${mulH(m.wm, l)}(${facH(m.G, l)})`);
  }
  const qH = q => q.models.map((m, k) => modelH(q, m, k)).join("");
  const qSig = q => q.tab + ":" + qText(q);

  /* ---------------- making questions ---------------- */
  const letter = () => S.set.letters === "x" || Math.random() < .55 ? "x" : pick(ONE);
  const negIn = () => S.set.neg !== "none";
  const negOut = () => S.set.neg === "any";
  const sgn = on => on && Math.random() < .5 ? -1 : 1;
  /* a bracket ax ± b, with a coefficient only when allowed */
  function bracket(coef, neg, bmax){
    const a = coef ? pick([2, 2, 3]) : 1, b = rnd(1, bmax || 6);
    return [T(a, 1), T(sgn(neg) * b, 0)];
  }
  function gen1(kind){
    const l = letter(), coef = S.set.coef === "up3" && Math.random() < .4;
    if(kind === "mix"){ const x = Math.random(); kind = x < .45 ? "num" : x < .7 && negOut() ? "neg" : "letter"; }
    if(kind === "neg" && !negOut()) kind = "num";
    let M;
    if(kind === "num") M = T(rnd(2, 6), 0);
    else if(kind === "neg") M = T(-rnd(2, 6), 0);
    else { const c = S.set.coef === "up3" && Math.random() < .35 ? pick([2, 3]) : 1; M = T((negOut() && Math.random() < .25 ? -1 : 1) * c, 1); }
    const G = bracket(coef && kind !== "letter", negIn());
    return { tab:1, l, kind, models:[{ op:"+", F:[M], G, lone:false, wm:M }] };
  }
  function gen2(kind){
    const l = letter(), coef = S.set.coef === "up3";
    if(kind === "mix"){ const x = Math.random(); kind = x < .3 ? "sum" : x < .62 && negIn() ? "diff" : x < .84 ? "lone" : "letter"; }
    if(kind === "diff" && !negIn()) kind = "sum";
    const br = () => bracket(coef && Math.random() < .35, negIn(), 5);
    const k = () => T(rnd(2, 5), 0);
    if(kind === "sum") return { tab:2, l, kind, models:[partModel("+", k(), br()), partModel("+", k(), br())] };
    if(kind === "diff") return { tab:2, l, kind, models:[partModel("+", k(), br()), partModel("−", k(), br())] };
    if(kind === "letter"){
      const op = negIn() && Math.random() < .5 ? "−" : "+";
      return { tab:2, l, kind, models:[partModel("+", T(1, 1), [T(1, 1), T(sgn(negIn()) * rnd(1, 6), 0)]), partModel(op, k(), br())] };
    }
    /* a term and a bracket: x + 3(x − 2), 5 − 2(x + 1), 4(x + 3) − x */
    const form = rnd(0, 2), op = negIn() && Math.random() < .5 ? "−" : "+";
    if(form === 0) return { tab:2, l, kind, models:[loneModel("+", T(rnd(1, 3), 1)), partModel(op, k(), br())] };
    if(form === 1) return { tab:2, l, kind, models:[loneModel("+", T(rnd(2, 9), 0)), partModel(op, k(), br())] };
    return { tab:2, l, kind, models:[partModel("+", k(), br()), loneModel(op, T(rnd(1, 3), Math.random() < .6 ? 1 : 0))] };
  }
  function gen3(kind){
    const l = letter();
    if(kind === "mix"){
      const x = Math.random();
      kind = !negIn() ? (S.set.coef === "up3" && x < .3 ? "coef" : "pos")
        : x < .26 ? "pos" : x < .6 ? "one" : x < .82 ? "two" : S.set.coef === "up3" ? "coef" : "one";
    }
    if((kind === "one" || kind === "two") && !negIn()) kind = "pos";
    const a = rnd(1, 6), b = rnd(1, 6);
    if(kind === "pos") return { tab:3, l, kind, models:[{ op:"+", F:[T(1, 1), T(a, 0)], G:[T(1, 1), T(b, 0)], lone:false }] };
    if(kind === "one"){ const first = Math.random() < .5;
      return { tab:3, l, kind, models:[{ op:"+", F:[T(1, 1), T(first ? -a : a, 0)], G:[T(1, 1), T(first ? b : -b, 0)], lone:false }] }; }
    if(kind === "two") return { tab:3, l, kind, models:[{ op:"+", F:[T(1, 1), T(-a, 0)], G:[T(1, 1), T(-b, 0)], lone:false }] };
    /* coefficients: one bracket (or both) has 2x or 3x */
    const c1 = pick([2, 3]), c2 = Math.random() < .25 ? 2 : 1;
    const F = [T(c1, 1), T(sgn(negIn()) * rnd(1, 5), 0)], G = [T(c2, 1), T(sgn(negIn()) * rnd(1, 5), 0)];
    return { tab:3, l, kind:"coef", models:Math.random() < .5 ? [{ op:"+", F, G, lone:false }] : [{ op:"+", F:G, G:F, lone:false }] };
  }
  function okQ(q, own){
    const P = polyOf(pieces(q));
    if(polyTerms(P).length === 0) return false;
    if(q.tab === 2){
      const cnt = [0, 0, 0]; pieces(q).forEach(pc => { cnt[pc.p]++; });
      if(!cnt.some(n => n >= 2)) return false;                         /* something to collect */
      const units = pieces(q).reduce((s, pc) => s + (pc.p === 0 ? Math.abs(pc.c) : 0), 0);
      if(!own && units > 44) return false;
    }
    if(q.tab === 3 && !own){
      const m = q.models[0];
      if(m.F[1].c === -m.G[1].c && m.F[0].c === m.G[0].c && Math.random() < .85) return false;   /* (x + 3)(x − 3) now and then */
    }
    if(!own && qSig(q) === S.lastSig) return false;
    const xr = xRange(q);
    if(!own && S.set.model === "take" && (xr.lo > 8.4 || xr.hi - xr.lo < 1.5)) return false;
    return true;
  }
  function makeQ(){
    const tab = S.set.tab, kind = S.set["kind" + tab] || "mix";
    for(let t = 0; t < 400; t++){
      const q = tab === 1 ? gen1(kind) : tab === 2 ? gen2(kind) : gen3(kind);
      if(q && okQ(q)) return q;
    }
    return DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => ({ tab:1, l:"x", kind:"num", models:[{ op:"+", F:[T(3, 0)], G:[T(1, 1), T(4, 0)], lone:false, wm:T(3, 0) }] }),
    2:() => ({ tab:2, l:"x", kind:"diff", models:[partModel("+", T(3, 0), [T(1, 1), T(2, 0)]), partModel("−", T(2, 0), [T(1, 1), T(-5, 0)])] }),
    3:() => ({ tab:3, l:"x", kind:"pos", models:[{ op:"+", F:[T(1, 1), T(3, 0)], G:[T(1, 1), T(2, 0)], lone:false }] })
  };

  /* ---------------- pieces: every term of F times every term of G ---------------- */
  function pieces(q){
    const out = [];
    q.models.forEach((m, k) => m.F.forEach((f, i) => m.G.forEach((g, j) => {
      out.push({ id:out.length, m:k, i, j, c:f.c * g.c, p:f.p + g.p, f, g, lone:m.lone });
    })));
    return out;
  }

  /* ---------------- how long x may be on the board ----------------
     Taken away: every factor that is not all negative must keep a real length:
     (its positive terms) − (its negative terms) ≥ 1. */
  const XHI = 10;
  function xRange(q){
    let lo = 1, hi = XHI;
    q.models.forEach(m => [m.F, m.G].forEach(F => {
      if(F.every(t => t.c < 0)) return;
      let A = 0, B = 0;
      F.forEach(t => { if(t.p === 1) A += t.c; else B += t.c; });
      if(A > 0) lo = Math.max(lo, (1 - B) / A);
      else if(A < 0) hi = Math.min(hi, (B - 1) / -A);
      else if(B < 1) hi = -1;
    }));
    /* and small enough to fit: a side at most about 16 units, Expand and simplify's row about 30 */
    const sz = (F, cap) => { let A = 0, B = 0; F.forEach(t => { if(t.p === 1) A += Math.abs(t.c); else B += Math.abs(t.c); }); return A ? (cap - B) / A : XHI; };
    let cap = XHI;
    q.models.forEach(m => { cap = Math.min(cap, sz(m.F, 16), sz(m.G, 16)); });
    if(q.tab === 2) cap = Math.min(cap, sz(q.models.flatMap(m => m.G), 25));
    hi = Math.min(hi, Math.max(cap, lo + 1.5));
    return { lo, hi, cap:Math.max(2.5, cap) };
  }

  /* ---------------- the tempting mistake ---------------- */
  function mistakeOf(q, P){
    const ps = pieces(q);
    let mis = null;
    if(q.tab === 3){
      const a = ps.find(p => p.i === 0 && p.j === 0), b = ps.find(p => p.i === 1 && p.j === 1);
      mis = { kind:"corners", poly:polyOf([a, b]), pcs:ps.filter(p => p.i !== p.j).map(p => p.id) };
    } else {
      const parts = q.models.map((m, k) => ({ m, k })).filter(o => !o.m.lone);
      const subt = parts.find(o => o.m.F[0].c < 0);
      if(subt && (q.tab === 2 || subt.m.F[0].c < 0)){
        const pc = ps.find(p => p.m === subt.k && p.j === 1);
        mis = { kind:"sign", poly:polyOf(ps.map(p => p.id === pc.id ? T(-p.c, p.p) : p)), pcs:[pc.id] };
      } else {
        const o = parts[0], pc = ps.find(p => p.m === o.k && p.j === 1);
        mis = { kind:"forgot", poly:polyOf(ps.map(p => p.id === pc.id ? pc.g : p)), pcs:[pc.id] };
      }
    }
    if(!mis || polyEq(mis.poly, P)) return null;
    return mis;
  }

  /* ---------------- everything that follows from the question ---------------- */
  function derive(q){
    const ps = pieces(q), P = polyOf(ps), xr = xRange(q);
    const forced = S.set.model === "take" && (xr.hi - xr.lo < 1.2 || xr.lo > XHI - 1);
    const signed = S.set.model === "signed" || forced;
    const cnt = [0, 0, 0]; ps.forEach(pc => { cnt[pc.p]++; });
    /* what gets gathered: in Expand and simplify, everything (the collected row is the answer);
       with two brackets, only the kinds that have more than one piece (the strips of x) */
    const kinds = q.tab === 2 ? [2, 1, 0].filter(p => cnt[p] > 0) : q.tab === 3 ? [2, 1, 0].filter(p => cnt[p] > 1) : [];
    const R = { ps, P, signed, forced, xlo:signed ? 1 : xr.lo, xhi:signed ? Math.min(XHI, xr.cap) : Math.min(XHI, xr.hi), kinds, collect:kinds.length > 0 && kinds.some(p => cnt[p] > 1),
      mis:mistakeOf(q, P), cnt };
    R.lanes = R.collect ? lanesOf(q, R) : [];
    return R;
  }

  /* the collected row: every piece of a kind broken into its unit items (an x², a strip of x, a 1) */
  function itemsOf(pc){
    const f = pc.f, g = pc.g, out = [];
    for(let b = 0; b < Math.abs(f.c); b++) for(let a = 0; a < Math.abs(g.c); a++) out.push({ pc:pc.id, a, b, p:pc.p, s:Math.sign(pc.c), gp:g.p, fp:f.p });
    return out;
  }
  function lanesOf(q, R){
    return R.kinds.map(p => {
      const pos = [], neg = [];
      R.ps.filter(pc => pc.p === p).forEach(pc => itemsOf(pc).forEach(it => (it.s > 0 ? pos : neg).push(it)));
      pos.forEach((it, i) => { it.slot = i; }); neg.forEach((it, i) => { it.slot = i; });
      const pairs = Math.min(pos.length, neg.length), left = Math.abs(pos.length - neg.length);
      [pos, neg].forEach(arr => arr.forEach(it => { it.paired = it.slot < pairs; it.fin = it.slot - pairs; }));
      return { p, pos, neg, pairs, left, slots:Math.max(pos.length, neg.length), total:pos.length - neg.length };
    });
  }

  /* =====================================================================
     YOUR OWN: 3(x − 4), (x + 3)(x − 2), 2(x + 1) − 3(x − 4), x + 3(x − 2)
     ===================================================================== */
  function parseOwn(src){
    let s = String(src || "").replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "").replace(/²/g, "^2").toLowerCase();
    if(!s) return { err:"Type an expression with brackets, like 3(x − 4) or (x + 3)(x − 2)." };
    if(/[^0-9a-z()+\-^]/.test(s)) return { err:"Use numbers, one letter, brackets, + and −." };
    const letters = new Set((s.match(/[a-z]/g) || []));
    if(letters.size > 1) return { err:"One pronumeral only, for now: use the same letter all the way through." };
    const l = letters.size ? [...letters][0] : "x";
    if(!letters.size) return { err:"Put a pronumeral in it: these are about a length that can be any size." };
    let i = 0;
    const peek = () => s[i];
    function num(){ let st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : Number(s.slice(st, i)); }
    /* a term: [number][letter] (at least one) */
    function term(){
      const n = num(); let p = 0;
      if(peek() === l){ i++; p = 1; }
      if(n == null && p === 0) return null;
      if(peek() === "^") return { err:"Keep the squares out of the brackets: expand will make them." };
      return T(n == null ? 1 : n, p);
    }
    function brk(){
      if(peek() !== "(") return null;
      i++;
      const ts = [];
      let first = true;
      while(i < s.length && peek() !== ")"){
        let sg = 1;
        if(peek() === "+" || peek() === "-"){ sg = peek() === "-" ? -1 : 1; i++; }
        else if(!first) return { err:"Something is missing between the terms in a bracket." };
        const t = term();
        if(!t) return { err:"Each term in a bracket needs a number or the letter." };
        if(t.err) return t;
        ts.push(T(sg * t.c, t.p)); first = false;
      }
      if(peek() !== ")") return { err:"A bracket is open: close it with )." };
      i++;
      if(ts.length !== 2) return { err:"Use brackets with two terms, like (x + 3)." };
      if(ts[0].p === ts[1].p) return { err:`Those two terms are like terms: collect them first (${facStr(ts, l)}).` };
      return { F:ts };
    }
    const parts = [];
    while(i < s.length){
      let op = "+";
      if(peek() === "+" || peek() === "-"){ op = peek() === "-" ? "−" : "+"; i++; }
      else if(parts.length) return { err:"Put + or − between the parts." };
      const t = term();
      if(t && t.err) return t;
      const b1 = brk();
      if(b1 && b1.err) return b1;
      let b2 = null, sq = false;
      if(b1){
        if(peek() === "^"){ if(s.slice(i, i + 2) !== "^2") return { err:"Only squares (²), please." }; i += 2; sq = true; }
        else { b2 = brk(); if(b2 && b2.err) return b2; }
      }
      if(!t && !b1) return { err:"Something is missing: check the signs and brackets." };
      parts.push({ op, t, b1:b1 && b1.F, b2:sq ? b1.F.map(x => T(x.c, x.p)) : b2 && b2.F });
    }
    const big = parts.some(pt => [pt.t].concat(pt.b1 || [], pt.b2 || []).some(x => x && (x.p === 0 ? Math.abs(x.c) > 12 : Math.abs(x.c) > 5)));
    if(big) return { err:"Keep the numbers to 12 and the coefficients of the letter to 5, so the pieces fit on the board." };
    /* which tab */
    if(parts.length === 1){
      const pt = parts[0];
      if(pt.b1 && pt.b2){
        if(pt.t || pt.op === "−") return { err:"Two brackets on their own, please: (x + 3)(x − 2)." };
        return { q:{ tab:3, l, kind:"own", models:[{ op:"+", F:pt.b1, G:pt.b2, lone:false }] } };
      }
      if(pt.b1 && (pt.t || pt.op === "−")){
        const M = pt.t ? T((pt.op === "−" ? -1 : 1) * pt.t.c, pt.t.p) : T(-1, 0);
        if(M.p === 0 && Math.abs(M.c) > 9) return { err:"Keep the number in front to 9 or less." };
        return { q:{ tab:1, l, kind:"own", models:[{ op:"+", F:[M], G:pt.b1, lone:false, wm:M }] } };
      }
      if(pt.b1) return { err:"There's nothing to expand: put a number or the letter in front of the bracket." };
      return { err:"There's no bracket to expand." };
    }
    if(parts.length > 3) return { err:"Three parts at most, so they fit on the board." };
    if(parts.some(pt => pt.b2)) return { err:"Two brackets multiplied go on their own (the Two brackets tab)." };
    if(!parts.some(pt => pt.b1)) return { err:"There's no bracket to expand." };
    const models = parts.map(pt => pt.b1
      ? partModel(pt.op, pt.t ? T(pt.t.c, pt.t.p) : T(1, 0), pt.b1)
      : loneModel(pt.op, T(pt.t.c, pt.t.p)));
    if(models.some(m => !m.lone && m.wm.p === 0 && m.wm.c > 9)) return { err:"Keep the number in front of each bracket to 9 or less." };
    return { q:{ tab:2, l, kind:"own", models } };
  }


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  function buildSteps(){
    const q = S.q, R = S.R, ids = ["card", "sides", "area"];
    if(q.tab === 3) ids.push("rows");
    ids.push("cut");
    if(S.set.miscon && R.mis) ids.push("mis");
    ids.push("name");
    if(R.collect) ids.push("collect");
    ids.push("ans");
    if(q.tab === 3 && S.set.grid) ids.push("grid");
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
  /* on screen during its own step only, fading out over the start of the next one */
  function onlyA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step === i) return seg(S.pr, a, b);
    if(S.step === i + 1) return 1 - seg(S.pr, 0, .3);
    return 0;
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  /* how much each piece is named: clicked early, or in turn during "Name the pieces" */
  function nameA(id){
    const pc = S.R.ps[id];
    if(pc.lone) return stepA("cut", .5, .9);
    if(S.named.has(id)) return 1;
    const i = IDX.name; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    const rest = S.R.ps.filter(p => !p.lone && !S.named.has(p.id)), k = rest.findIndex(p => p.id === id), n = rest.length;
    return ease(seg(S.pr, .06 + .8 * k / n, .06 + .8 * (k + .7) / n));
  }

  /* ---------------- the words ---------------- */
  const MX = s => `<span class="mx">${String(s).replace(/[a-z]/g, ch => LV(ch))}</span>`;
  function lenDesc(F, l, signed){
    if(signed && F.some(t => t.c < 0)) return `${F.filter(t => t.c > 0).map(t => xPh(t, l)).join(" and ")}, then a red ${MX(F.filter(t => t.c < 0).map(t => "−" + tBody(t, l)).join(", "))}: a negative length`;
    const pos = F.filter(t => t.c > 0), neg = F.filter(t => t.c < 0);
    let s = pos.map((t, i) => i === 0 ? xPh(t, l) : `${MX(tBody(t, l))} more`).join(" and ");
    if(neg.length) s += ` with ${neg.map(t => MX(tBody(t, l))).join(" and ")} cut back off the end`;
    return s;
  }
  const xPh = (t, l) => t.p ? (t.c === 1 ? `an ${MX(l)}` : `${t.c} lots of ${MX(l)}`) : MX(tBody(t, l));
  function prodTxt(pc, l){ return `${MX(fxS(pc.f, l))} × ${MX(fxS(pc.g, l))} = ${MX(tStr(T(pc.c, pc.p), l, true))}`; }

  function stepText(id){
    const q = S.q, R = S.R, l = q.l, X = MX(l), m0 = q.models[0], signed = R.signed, take = !signed;
    const hasNeg = R.ps.some(pc => pc.f.c < 0 || pc.g.c < 0);
    let tip = "";
    switch(id){
      case "card": return { t:"The question", tip:"", btn:"Start" };
      case "sides": {
        if(q.tab === 3){
          tip = `${MX(facStr(m0.F, l))} is a length: ${lenDesc(m0.F, l, signed)}. ${MX(facStr(m0.G, l))} is ${lenDesc(m0.G, l, signed)}. `
            + `They are the same ${X}, so they stretch together. ${X} can be any length: drag the end of either ${X}.`;
        } else if(q.tab === 1){
          const M = m0.F[0];
          const side = M.p ? `${MX(mulStr(M, l) || l)} is the other side: the same ${X}` + (M.c < 0 ? (take ? `, and the − in front means take it all away` : `, drawn in red because it is negative`) : "")
            : M.c > 0 ? `${MX(M.c)} is the other side`
            : take ? `The − in ${MX(tStr(M, l, true))} means take away: first draw ${MX(-M.c)} lots of (${MX(facStr(m0.G, l))})` : `${MX(tStr(M, l, true))} is the other side, drawn in red: a negative length`;
          tip = `${MX(facStr(m0.G, l))} is a length: ${lenDesc(m0.G, l, signed)}. ${side}. ${X} can be any length: drag the end of it.`;
        } else {
          const parts = q.models.map((m, k) => m.lone ? `${MX(tBody(m.wm, l))} is a strip on its own` : `${MX(mulStr(m.wm, l) || "1")} by (${MX(facStr(m.G, l))})`);
          const sub = q.models.find(m => m.op === "−");
          tip = `Each part is its own rectangle: ${parts.join(", and ")}.` + (sub ? ` The − in front of ${MX(sub.lone ? tBody(sub.wm, l) : mulStr(sub.wm, l) + "(" + facStr(sub.G, l) + ")")} takes it away.` : "")
            + ` ${X} can be any length: drag the end of it.`;
        }
        return { t:"The sides", tip, btn:"Start", dur:2600 };
      }
      case "area": {
        if(q.tab === 2){
          const sub = q.models.some(m => m.F[0].c < 0 || m.G.every(t => t.c < 0));
          tip = `Each rectangle's area is its part of the question.` + (sub ? (take ? ` The part taken away is hatched: it is a negative amount.` : ` The part taken away will have red pieces.`) : "");
        } else {
          tip = `Make a rectangle with these sides. Its area is ${MX(qText(q))}: the question is another way to write this area.`;
          if(take && m0.F.every(t => t.c < 0)) tip += ` The − takes it all away, so the whole area is hatched: a negative amount.`;
          else if(take && hasNeg) tip += ` The dashed part was cut back, so it isn't in the area.`;
          else if(signed && hasNeg) tip += ` With signed pieces the outside isn't the real area: the pieces will carry the signs.`;
        }
        return { t:q.tab === 2 ? "The areas" : "The area", tip, btn:"Area", dur:2300 };
      }
      case "rows": {
        const F = m0.F, G = MX(facStr(m0.G, l));
        const row = t => MX(`${mulStr(t, l) || "1"}(${facStr(m0.G, l)})`);
        if(take && F[1].c < 0) tip = `The ${X} row is ${row(F[0])}. The ${MX(-F[1].c)} cut back is a row taken away: ${row(F[1])}. Each row is a one-bracket question.`;
        else tip = `Cut across where ${MX(tBody(F[0], l))} meets ${MX(tBody(F[1], l))}. Two rows: ${row(F[0])} and ${row(F[1])}. Each row is a one-bracket question you already know.`;
        return { t:"Split the side", tip, btn:"Split", dur:2200 };
      }
      case "cut": {
        if(q.tab === 3) tip = (take && m0.G[1].c < 0 && m0.G[0].c > 0 ? `Cut down where the ${MX(-m0.G[1].c)} was cut back.` : `Cut down where ${MX(tBody(m0.G[0], l))} meets ${MX(tBody(m0.G[1], l))}.`)
          + ` Four pieces: every term in the first bracket times every term in the second.` + (take && R.ps.some(pc => pc.f.c < 0 && pc.g.c < 0) ? ` The corner has been taken away twice.` : ``) + ` Click a piece to name it.`;
        else if(q.tab === 1){
          const M = m0.F[0], g = m0.G;
          if(take && g[1].c < 0 && g[0].c > 0) tip = `Cut where ${X} ends. ${MX(fxS(M, l))} × ${MX(tBody(g[0], l))} reaches the end of ${MX(tBody(g[0], l))}: ${MX(-g[1].c)} too far. So ${MX(fxS(M, l))} × ${MX(-g[1].c)} is taken away. Click a piece to name it.`;
          else tip = `Cut where ${MX(tBody(g[0], l))} meets ${MX(tBody(g[1], l))}. Two pieces: ${MX(fxS(M, l))} × ${MX(fxS(g[0], l))} and ${MX(fxS(M, l))} × ${MX(fxS(g[1], l))}. Click a piece to name it.`;
        } else tip = `Cut each rectangle where ${X} meets the number. Every term in a bracket is multiplied by what is in front of it, sign and all. Click a piece to name it.`;
        return { t:q.tab === 3 ? "Split the top" : q.tab === 2 ? "Cut each one" : "Cut it", tip, btn:q.tab === 3 ? "Split" : "Cut", dur:2200 };
      }
      case "mis": {
        const mis = R.mis, ms = MX(polyStr(mis.poly, l));
        if(mis.kind === "corners") tip = `${ms}? That counts the two corners and misses the other two pieces. All four pieces are in the area.`;
        else {
          const pc = R.ps[mis.pcs[0]];
          tip = mis.kind === "forgot"
            ? `${ms}? That piece is ${MX(fxS(pc.f, l))} by ${MX(tBody(pc.g, l))}: ${prodTxt(pc, l)}, not ${MX(tStr(pc.g, l, true))}. Every term in the bracket is multiplied.`
            : `${ms}? That piece is ${prodTxt(pc, l)}` + (pc.c > 0 ? (take ? `: taking away a piece that was taken away gives it back.` : `: a negative times a negative is positive.`) : `.`);
        }
        return { t:"A tempting mistake", tip, btn:"The mistake", dur:1800 };
      }
      case "name": {
        const list = R.ps.filter(pc => !pc.lone).map(pc => prodTxt(pc, l));
        tip = `Height × width for each piece: ${list.join(", ")}.`;
        const nn = R.ps.find(pc => pc.f.c < 0 && pc.g.c < 0);
        if(nn) tip += take ? (q.tab === 3 ? ` The corner was taken away twice, once by each cut-back, so one is given back: +${nn.c}.` : ` Taking away a piece that was taken away gives it back: +${MX(tBody(T(nn.c, nn.p), l))}.`)
          : ` A negative times a negative is positive.`;
        return { t:"Name the pieces", tip, btn:"Name", dur:clamp(700 + 520 * R.ps.length, 1800, 4200) };
      }
      case "collect": {
        const ans = MX(polyStr(R.P, l));
        if(q.tab === 3){
          const ln = R.lanes.find(a => a.p === 1), xs = R.ps.filter(pc => pc.p === 1).map(pc => MX(tStr(T(pc.c, pc.p), l, true)));
          if(ln && ln.pairs) tip = `${xs.join(" and ")}: a strip and a taken-away strip make nothing (a zero pair). ${cap(word(ln.pairs))} ${ln.pairs === 1 ? "pair cancels" : "pairs cancel"}`
            + (ln.left ? `, and ${MX(tStr(T(ln.total, 1), l, true))} is left.` : `, and nothing is left.`) + ` So ${MX(qText(q))} = ${ans}.`;
          else tip = `${xs.join(" and ")} are both strips of ${X}, 1 wide. Turn them the same way and put them together: ${Math.abs(ln.total)} ${ln.total < 0 ? "taken-away " : ""}strips, ${MX(tStr(T(ln.total, 1), l, true))}.`;
        } else {
          const pairs = R.lanes.some(a => a.pairs);
          tip = `Gather like pieces: strips of ${X} with strips of ${X}, ones with ones` + (R.cnt[2] ? `, ${MX(l + "²")} with ${MX(l + "²")}` : "") + `. `
            + (pairs ? `A piece and a taken-away piece make nothing (a zero pair). ` : "") + `What is left is the answer: ${ans}.`;
        }
        return { t:"Collect like terms", tip, btn:"Collect", dur:clamp(1800 + 60 * R.lanes.reduce((s, a) => s + a.pos.length + a.neg.length, 0), 2400, 4400) };
      }
      case "ans": {
        tip = `Watch ${X} change (press Vary ${X} to see it again): every piece stretches with it, and it is still ${MX(polyStr(R.P, l))}. So it is true for every value of ${X}.`;
        return { t:`True for every ${X}`, tip, btn:"Answer", dur:2900 };
      }
      case "grid": {
        tip = `You don't have to draw it to scale. Every term in the first bracket times every term in the second, in a grid: then collect like terms.`;
        return { t:"The grid", tip, btn:"The grid", dur:1900 };
      }
    }
    return { t:"", tip:"", btn:"Next" };
  }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const tw = s => [...String(s)].reduce((a, ch) => a + (ch === " " ? .27 : /[a-z]/.test(ch) ? .5 : ch === "²" ? .34 : ch === "+" || ch === "−" || ch === "=" || ch === "×" ? .62 : ch === "(" || ch === ")" ? .33 : ch === "?" ? .5 : .52), 0);
  /* text with every letter in italics */
  function mtext(p, str, x, y, size, fill, anchor, op, extra){
    const t = E("text", Object.assign({ x, y, "font-size":size.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", opacity:op }, extra || {}), p);
    String(str).split(/([a-z])/).forEach(s => { if(!s) return; const sp = E("tspan", /^[a-z]$/.test(s) ? { "font-style":"italic" } : {}, t); sp.textContent = s; });
    return t;
  }
  function brace(p, x1, x2, y, h, col, op){
    if(x2 - x1 < 6) return;
    const m = (x1 + x2) / 2, q = Math.min(Math.abs(h), (x2 - x1) / 4), hy = y + h * .5;
    const d = `M${x1},${y} Q${x1},${hy} ${x1 + q},${hy} L${m - q},${hy} Q${m},${hy} ${m},${y + h} Q${m},${hy} ${m + q},${hy} L${x2 - q},${hy} Q${x2},${hy} ${x2},${y}`;
    E("path", { d, fill:"none", stroke:col, "stroke-width":1.7, "stroke-linejoin":"round", "stroke-linecap":"round", opacity:op }, p);
  }
  function vbrace(p, y1, y2, x, w, col, op){
    if(y2 - y1 < 6) return;
    const m = (y1 + y2) / 2, q = Math.min(Math.abs(w), (y2 - y1) / 4), hx = x + w * .5;
    const d = `M${x},${y1} Q${hx},${y1} ${hx},${y1 + q} L${hx},${m - q} Q${hx},${m} ${x + w},${m} Q${hx},${m} ${hx},${m + q} L${hx},${y2 - q} Q${hx},${y2} ${x},${y2}`;
    E("path", { d, fill:"none", stroke:col, "stroke-width":1.7, "stroke-linejoin":"round", "stroke-linecap":"round", opacity:op }, p);
  }
  function pill(p, x, y, w, h, fill, op){ return E("rect", { x:x - w / 2, y:y - h / 2, width:w, height:h, rx:h / 2, fill, opacity:op }, p); }

  const FILL = { k0:"#fde68a", k1:"#bfdbfe", k2:"#ddd6fe", n:"#e2e8f0" };
  const STROKE = { k0:"#d97706", k1:"#2563eb", k2:"#7c3aed", n:"#475569" };
  const TEXT = { k0:"#92400e", k1:"#1e3a8a", k2:"#4c1d95", n:"#0f172a" };
  const PINK = "#db2777", PINKD = "#9d174d", INK = "#0f172a", SOFT = "#94a3b8", GREEN = "#15803d", RED = "#dc2626";

  /* one factor along an axis, in units. Taken away: the positive terms end to end, then each negative
     term cut back from the end. A factor that is all negative is drawn as its size and the model is negative. */
  function axisL(F, X, signed){
    const len = t => Math.abs(t.c) * (t.p ? X : 1);
    if(signed){ let p = 0; const segs = F.map(t => { const s = { a:p, b:p + len(t), neg:t.c < 0 }; p += len(t); return s; }); return { segs, ext:p, net:p, flip:false }; }
    const flip = F.every(t => t.c < 0), sg = t => flip ? -t.c : t.c;
    let p = 0; const segs = [];
    F.forEach((t, i) => { if(sg(t) > 0){ segs[i] = { a:p, b:p + len(t), neg:false }; p += len(t); } });
    let e = p;
    F.forEach((t, i) => { if(sg(t) < 0){ segs[i] = { a:e - len(t), b:e, neg:true }; e -= len(t); } });
    return { segs, ext:p, net:e, flip };
  }
  /* the label beside a term on an axis */
  function axLab(t, l, md, side){
    if(side === "F" && S.q.tab === 2 && !md.m.lone) return tBody(md.m.wm, l) || "1";
    return tStr(t, l, true);
  }

  let G = null;
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(180, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const fs = clamp(Math.min(W / 40, H / 23), 11, 23) * fz;
    const q = S.q, R = S.R, signed = R.signed, l = q.l, X = vNow();
    const negRow = F => !signed && F.some(t => t.c < 0) && !F.every(t => t.c < 0);
    const anyNegG = q.models.some(m => negRow(m.G)), anyNegF = q.models.some(m => negRow(m.F));
    const mT = fs * (2.3 + (anyNegG ? 1.75 : 0));
    const sideW = md => {
      if(md.m.lone) return fs * .4;
      const nr = negRow(md.m.F), pw = Math.max(...md.m.F.map(t => nr && t.c < 0 ? 0 : tw(axLab(t, l, md, "F") + (t.p ? " = 10" : "")) * 1.02), .6);
      const nw = nr ? Math.max(...md.m.F.filter(t => t.c < 0).map(t => tw(axLab(t, l, md, "F")) * 1.02)) + 1.45 : 0;
      return fs * (1.15 + pw + nw);
    };
    const mods = q.models.map((m, k) => {
      const md = { m, k, F0:axisL(m.F, R.xhi, signed), G0:axisL(m.G, R.xhi, signed), F:axisL(m.F, X, signed), G:axisL(m.G, X, signed) };
      md.sw = sideW(md); md.opW = q.tab === 2 && (k > 0 || m.op === "−") ? fs * 1.9 : 0;
      return md;
    });
    let u, ox, oy, row = null;
    if(q.tab !== 2){
      const md = mods[0], eG = md.G0.ext, eF = md.F0.ext;
      const braceR = fs * 1.9 + tw(q.tab === 1 ? mulStr(md.m.F[0], l) || "1" : facStr(md.m.F, l)) * fs * 1.05;
      const lane = R.lanes.find(a => a.p === 1), cw = q.tab === 3 && lane ? lane.slots * 1.1 + .4 : 0;
      const bottom = fs * 3.6;
      const u1 = (W - md.sw - braceR - fs * .6) / eG, u2 = cw ? (W - md.sw - fs * 2.4) / (eG + cw) : 1e9, uh = (H - mT - bottom) / eF;
      u = Math.max(2, Math.min(u1, u2, uh));
      const needW = md.sw + eG * u + Math.max(braceR, cw ? cw * u + fs * 1.8 : 0);
      ox = md.sw + Math.max(0, (W - needW) / 2);
      oy = mT + Math.max(0, (H - mT - bottom - eF * u) * .42);
      md.ox = ox; md.oy = oy;
    } else {
      const eSum = mods.reduce((s, md) => s + md.G0.ext, 0), fixedW = mods.reduce((s, md) => s + md.sw + md.opW, 0) + fs * 1.2;
      const maxH = Math.max(...mods.map(md => md.F0.ext));
      const lw = lanesWidth(R.xhi);
      const rowGap = fs * 2.7, bottom = fs * 4.4;
      const u1 = (W - fixedW) / eSum, u2 = (W - fs * 2) / Math.max(1, lw.w), uh = (H - mT - rowGap - bottom) / (maxH + lw.h);
      u = Math.max(2, Math.min(u1, u2, uh));
      const needW = Math.max(fixedW + eSum * u, lw.w * u + fs);
      let x = Math.max(fs * .4, (W - needW) / 2);
      oy = mT + Math.max(0, (H - mT - rowGap - bottom - (maxH + lw.h) * u) * .35);
      const x0 = x;
      mods.forEach(md => { x += md.opW + md.sw; md.ox = x; md.oy = oy; x += md.G0.ext * u; });
      row = { x:x0 + fs * .2, y:oy + maxH * u + rowGap };
      ox = mods[0].ox;
    }
    G = { W, H, fs, u, X, mods, ox, oy, row, signed, mT, hd:[], hits:[] };
  }

  /* the width and height of the collected row (Expand and simplify), in units, for x = X */
  function lanesWidth(X){
    let w = 0, h = 0;
    S.R.lanes.forEach((ln, i) => {
      const d = laneDims(ln, X);
      w += d.w + (i ? 1.8 : 0); h = Math.max(h, d.h);
    });
    return { w, h };
  }
  const H0 = n => Math.max(1, Math.min(n, 5));
  function laneDims(ln, X){
    const n = Math.max(1, ln.slots);
    if(ln.p === 2) return { w:n * X + (n - 1) * .35, h:X };
    if(ln.p === 1){ const cols = Math.ceil(n / 8); return { w:cols * X + (cols - 1) * .5, h:Math.min(n, 8) }; }
    const h0 = H0(n); return { w:Math.ceil(n / h0), h:h0 };
  }

  /* cells: the board cut along every edge; each cell knows how many pieces cover it, and their signs */
  function cellsOf(rects){
    const xs = [...new Set(rects.flatMap(r => [r.x0, r.x1]).map(v => +v.toFixed(3)))].sort((a, b) => a - b);
    const ys = [...new Set(rects.flatMap(r => [r.y0, r.y1]).map(v => +v.toFixed(3)))].sort((a, b) => a - b);
    const out = [];
    for(let a = 0; a < xs.length - 1; a++) for(let b = 0; b < ys.length - 1; b++){
      if(xs[a + 1] - xs[a] < .01 || ys[b + 1] - ys[b] < .01) continue;
      const cx = (xs[a] + xs[a + 1]) / 2, cy = (ys[b] + ys[b + 1]) / 2;
      const cov = rects.filter(r => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1);
      if(!cov.length) continue;
      const nP = cov.filter(r => r.s > 0).length, nN = cov.length - nP;
      const own = cov.filter(r => r.s > 0);
      out.push({ x0:xs[a], x1:xs[a + 1], y0:ys[b], y1:ys[b + 1], net:nP - nN, nP, nN, cov, owner:own[own.length - 1] });
    }
    return out;
  }
  function paintCells(p, cells, op){
    const g = E("g", { opacity:op.toFixed(3), "shape-rendering":"crispEdges" }, p);
    cells.forEach(c => {
      const at = { x:c.x0, y:c.y0, width:c.x1 - c.x0 + .4, height:c.y1 - c.y0 + .4 };
      if(c.net >= 1) E("rect", Object.assign({ fill:FILL[c.owner.k] || FILL.n }, at), g);
      else if(c.net === 0) E("rect", Object.assign({ fill:"url(#ghost)" }, at), g);
      else { E("rect", Object.assign({ fill:"url(#hatch)" }, at), g); if(c.nP >= 1 || c.net <= -2) E("rect", Object.assign({ fill:"url(#hatch2)" }, at), g); }
    });
    return g;
  }
  /* where a piece's name goes: its own part of the picture, not a part it shares */
  function labelCell(r, cells){
    const mine = cells.filter(c => c.cov.includes(r));
    if(!mine.length) return r;
    let best = mine[0], bs = -1;
    mine.forEach(c => {
      const area = (c.x1 - c.x0) * (c.y1 - c.y0), same = c.cov.filter(o => o !== r && Math.sign(o.s) === Math.sign(r.s)).length;
      let sc = area * (same ? .12 : 1);
      if(r.s > 0 && c.net < 1) sc *= .25;
      if(r.s < 0 && c.net >= 1) sc *= .25;
      if(sc > bs){ bs = sc; best = c; }
    });
    return best;
  }
  /* every piece gets its own cell for its name: pieces with one choice first, then the rest avoid cells already used */
  function assignLabels(rs, cells){
    const area = c => (c.x1 - c.x0) * (c.y1 - c.y0);
    const cand = rs.map(r => {
      const mine = cells.filter(c => c.cov.includes(r));
      const sc = mine.map(c => { const same = c.cov.filter(o => o !== r && Math.sign(o.s) === Math.sign(r.s)).length;
        let v = area(c) * (same ? .12 : 1) / c.cov.length;
        if(r.s > 0 && c.net < 1 && c.cov.length > 1) v *= .25;
        return { c, v }; }).sort((a, b) => b.v - a.v);
      return { r, sc };
    }).sort((a, b) => a.sc.length - b.sc.length);
    const taken = new Set(), out = new Map();
    cand.forEach(o => { const pk = o.sc.find(s => !taken.has(s.c)) || o.sc[0]; if(pk){ taken.add(pk.c); out.set(o.r.id, pk.c); } else out.set(o.r.id, o.r); });
    return out;
  }
  function fitLab(text, w, h, base){ const em = Math.max(.6, tw(text)); return clamp(Math.min(w * .84 / em, h * .66, base), Math.min(base, 10), base); }

  /* x breathes: as the sides arrive ("it can be any length"), and at the answer ("and the expansion stays") */
  function breath(){
    if(reduceMotion || S.drag || S.vary || S.probe.on || S.probe.w > .01 || !S.R) return 0;
    const bump = (t, a, b) => { const s = seg(t, a, b); return s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0; };
    let p = 0;
    if(S.step === IDX.sides) p = bump(S.pr, .72, 1);
    else if(S.step === IDX.ans) p = bump(S.pr, .38, .98);
    if(!p) return 0;
    const lo = S.R.xlo, hi = S.R.xhi, v = S.sh;
    const to = v > (lo + hi) / 2 ? Math.max(lo, v * .72) : Math.min(hi, v * 1.3);
    return (to - v) * p;
  }
  const vNow = () => clamp(S.sh + breath(), S.R ? S.R.xlo : 1, S.R ? S.R.xhi : XHI);

  function renderBoard(){
    const svg = $("board");
    if(!S.q){ svg.textContent = ""; return; }
    geom();
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    svg.textContent = "";
    if(S.step === 0) return;
    const q = S.q, R = S.R, l = q.l, fs = G.fs, u = G.u, X = G.X, signed = G.signed;
    const d = E("defs", {}, svg);
    const hatch = (id, rot, bg, col, w) => { const pt = E("pattern", { id, width:9, height:9, patternUnits:"userSpaceOnUse", patternTransform:`rotate(${rot})` }, d);
      if(bg) E("rect", { width:9, height:9, fill:bg }, pt); E("line", { x1:0, y1:0, x2:0, y2:9, stroke:col, "stroke-width":w }, pt); };
    hatch("hatch", 45, "#fce7f3", PINK, 2.6);
    hatch("hatch2", -45, null, PINK, 2.2);
    hatch("ghost", 45, "#fff7fb", "rgba(219,39,119,.34)", 1.4);
    hatch("ihatch", 45, "#fce7f3", PINK, 2.4);

    const sd = stepA("sides"), ar = stepA("area"), rw = stepA("rows"), ct = stepA("cut"), co = stepA("collect"), an = stepA("ans"), gr = stepA("grid");
    const picO = 1 - ease(seg(gr, 0, .55));
    const root = E("g", { opacity:picO.toFixed(3) }, svg);
    const probeOn = S.probe.w > .01;

    G.mods.forEach(md => drawModel(root, md, { sd, ar, rw, ct, co, an, probeOn }));

    /* the signs between the parts (Expand and simplify) */
    if(q.tab === 2) G.mods.forEach(md => {
      if(!md.opW) return;
      const x = md.ox - md.sw - md.opW / 2, y = md.oy + Math.max(md.F.ext * u, fs) / 2;
      mtext(root, md.m.op === "−" ? "−" : "+", x, y, fs * 1.7, md.m.op === "−" ? PINK : INK, "middle", ease(seg(sd, .1, .5)).toFixed(3));
    });

    if(R.collect && co > 0 && picO > .01) drawCollect(root, co, an);
    drawMistake(root);
    if(an > 0) drawAnswer(root, an);

    /* the handles, on top: drag one and x changes everywhere */
    const ho = ease(seg(sd, .6, 1)) * picO;
    G.hd.forEach(h => {
      const hg = E("g", { opacity:ho.toFixed(3), class:"grab" }, svg), hx = h.x, hy = h.y, hr = h.r;
      if(!S.dragged) E("circle", { cx:hx, cy:hy, r:hr, fill:"none", stroke:STROKE.k1, "stroke-width":3, class:"hPulse" }, hg);
      E("circle", { cx:hx, cy:hy, r:hr, fill:"#fff", stroke:INK, "stroke-width":2.2 }, hg);
      const c = hr * .42;
      const dd = h.vert
        ? `M${hx - c},${hy - c * .25} L${hx},${hy - c * 1.15} L${hx + c},${hy - c * .25} M${hx - c},${hy + c * .25} L${hx},${hy + c * 1.15} L${hx + c},${hy + c * .25}`
        : `M${hx - c * .25},${hy - c} L${hx - c * 1.15},${hy} L${hx - c * .25},${hy + c} M${hx + c * .25},${hy - c} L${hx + c * 1.15},${hy} L${hx + c * .25},${hy + c}`;
      E("path", { d:dd, fill:"none", stroke:INK, "stroke-width":2, "stroke-linecap":"round", "stroke-linejoin":"round" }, hg);
    });
    if(gr > 0) drawGrid(svg, ease(seg(gr, .35, 1)));
  }

  /* the rectangles of one set of pieces, in pixels */
  function rectsOf(md, set){
    const u = G.u, ox = md.ox, oy = md.oy, F = md.F, Gx = md.G, m = md.m, R = S.R;
    const X0 = v => ox + v * u, Y0 = v => oy + v * u;
    const sF = F.flip ? -1 : 1, sG = Gx.flip ? -1 : 1;
    if(set === "area"){
      const w = G.signed ? Gx.ext : Gx.net, h = G.signed ? F.ext : F.net;
      return [{ x0:X0(0), x1:X0(w), y0:Y0(0), y1:Y0(h), s:G.signed ? 1 : sF * sG, k:"n", id:"a" + md.k }];
    }
    if(set === "rows"){
      const w = G.signed ? Gx.ext : Gx.net;
      return m.F.map((t, i) => ({ x0:X0(0), x1:X0(w), y0:Y0(F.segs[i].a), y1:Y0(F.segs[i].b), s:Math.sign(t.c) * (G.signed ? 1 : sG), k:"n", id:"r" + i, i }));
    }
    return R.ps.filter(pc => pc.m === md.k).map(pc => ({ x0:X0(Gx.segs[pc.j].a), x1:X0(Gx.segs[pc.j].b), y0:Y0(F.segs[pc.i].a), y1:Y0(F.segs[pc.i].b),
      s:Math.sign(pc.c), k:KIND[pc.p], id:pc.id, pc }));
  }

  function drawModel(root, md, A){
    const q = S.q, R = S.R, l = q.l, fs = G.fs, u = G.u, X = G.X, signed = G.signed, m = md.m;
    const ox = md.ox, oy = md.oy, F = md.F, Gx = md.G;
    const X0 = v => ox + v * u, Y0 = v => oy + v * u;
    const g = E("g", {}, root);

    /* ---- the sides ---- */
    const axA = ease(seg(A.sd, .05, .55)), labA = ease(seg(A.sd, .3, .7));
    const ay = oy - fs * .55, axx = ox - fs * .55;
    const lineCol = t => t.c < 0 && (signed || !F.flip) ? PINK : INK;
    if(axA > 0){
      const ag = E("g", {}, g);
      /* along the top: the cut-backs ride above the term labels */
      const visMid = (sgm, net) => sgm.b > net + 1e-6 && net > sgm.a + 1e-6 && !signed ? (sgm.a + net) / 2 : (sgm.a + sgm.b) / 2;
      m.G.forEach((t, j) => {
        const sgm = Gx.segs[j], x1 = X0(sgm.a), x2 = X0(sgm.a + (sgm.b - sgm.a) * axA);
        const neg = sgm.neg || (signed && t.c < 0), cut = sgm.neg && !signed;
        const lab = HIDE("ax:" + md.k + ":G" + j, probeLab(t, l, axLab(t, l, md, "G")));
        if(cut){
          const yc = ay - fs * 1.6;
          E("line", { x1:X0(sgm.b), x2:X0(sgm.b - (sgm.b - sgm.a) * axA), y1:yc, y2:yc, stroke:PINK, "stroke-width":2.4, "stroke-dasharray":"5 4", "stroke-linecap":"round" }, ag);
          if(axA > .9) E("path", { d:`M${x1 + fs * .35},${yc - fs * .25} L${x1},${yc} L${x1 + fs * .35},${yc + fs * .25}`, fill:"none", stroke:PINK, "stroke-width":2.2, "stroke-linecap":"round", "stroke-linejoin":"round" }, ag);
          E("line", { x1:X0(sgm.b), x2:X0(sgm.b), y1:yc, y2:ay, stroke:PINK, "stroke-width":1.4, "stroke-dasharray":"3 3", opacity:axA.toFixed(3) }, ag);
          E("line", { x1:x1, x2:x1, y1:yc, y2:ay, stroke:PINK, "stroke-width":1.4, "stroke-dasharray":"3 3", opacity:(axA > .9 ? 1 : 0) }, ag);
          mtext(ag, lab, (x1 + X0(sgm.b)) / 2, yc - fs * .72, fs * 1.02, PINKD, "middle", labA.toFixed(3));
        } else {
          E("line", { x1, x2, y1:ay, y2:ay, stroke:neg ? PINK : INK, "stroke-width":2.4, "stroke-linecap":"round" }, ag);
          [x1, X0(sgm.b)].forEach(xx => E("line", { x1:xx, x2:xx, y1:ay - fs * .26, y2:ay + fs * .26, stroke:neg ? PINK : INK, "stroke-width":2, opacity:axA.toFixed(3) }, ag));
          mtext(ag, lab, X0(visMid(sgm, Gx.net)), ay - fs * .78, fs * 1.02, neg ? PINKD : INK, "middle", labA.toFixed(3));
        }
      });
      /* down the side: the cut-backs sit outside the term labels */
      if(!m.lone){
        const posW = Math.max(...m.F.map((t, i) => F.segs[i].neg && !signed ? 0 : tw(HIDE("ax:" + md.k + ":F" + i, probeLab(t, l, axLab(t, l, md, "F")))) * fs * 1.02), fs * .6);
        const t2 = q.tab === 2;
        m.F.forEach((t, i) => {
          const sgm = F.segs[i], y1 = Y0(sgm.a), y2 = Y0(sgm.a + (sgm.b - sgm.a) * axA);
          const neg = sgm.neg || (signed && t.c < 0) || (F.flip && !t2), cut = sgm.neg && !signed;
          const lab = HIDE("ax:" + md.k + ":F" + i, probeLab(t, l, axLab(t, l, md, "F")));
          const lcol = t2 ? (m.op === "−" ? PINKD : INK) : neg ? PINKD : INK;
          if(cut){
            const xc = axx - fs * .55 - posW - fs * .5;
            E("line", { x1:xc, x2:xc, y1:Y0(sgm.b), y2:Y0(sgm.b - (sgm.b - sgm.a) * axA), stroke:PINK, "stroke-width":2.4, "stroke-dasharray":"5 4", "stroke-linecap":"round" }, ag);
            if(axA > .9) E("path", { d:`M${xc - fs * .25},${y1 + fs * .35} L${xc},${y1} L${xc + fs * .25},${y1 + fs * .35}`, fill:"none", stroke:PINK, "stroke-width":2.2, "stroke-linecap":"round", "stroke-linejoin":"round" }, ag);
            E("line", { x1:xc, x2:axx, y1:Y0(sgm.b), y2:Y0(sgm.b), stroke:PINK, "stroke-width":1.4, "stroke-dasharray":"3 3", opacity:axA.toFixed(3) }, ag);
            E("line", { x1:xc, x2:axx, y1:y1, y2:y1, stroke:PINK, "stroke-width":1.4, "stroke-dasharray":"3 3", opacity:(axA > .9 ? 1 : 0) }, ag);
            mtext(ag, lab, xc - fs * .4, (y1 + Y0(sgm.b)) / 2, fs * 1.02, PINKD, "end", labA.toFixed(3));
          } else {
            E("line", { x1:axx, x2:axx, y1, y2, stroke:neg ? PINK : INK, "stroke-width":2.4, "stroke-linecap":"round" }, ag);
            [y1, Y0(sgm.b)].forEach(yy => E("line", { x1:axx - fs * .26, x2:axx + fs * .26, y1:yy, y2:yy, stroke:neg ? PINK : INK, "stroke-width":2, opacity:axA.toFixed(3) }, ag));
            mtext(ag, lab, axx - fs * .5, Y0(visMid(sgm, F.net)), fs * 1.02, lcol, "end", labA.toFixed(3));
          }
        });
      }
      /* handles: on the end of the first x along the top, and down the side */
      if(md.k === firstX()){
        const hj = m.G.findIndex(t => t.p === 1 && !Gx.segs[m.G.indexOf(t)].neg);
        if(hj >= 0){ const sgm = Gx.segs[hj]; G.hd.push({ x:X0(sgm.b), y:ay, r:clamp(fs * .62, 9, 15), vert:false, md, axis:"G", start:sgm.a, coef:Math.abs(m.G[hj].c) }); }
        const hi = m.F.findIndex(t => t.p === 1 && !F.segs[m.F.indexOf(t)].neg);
        if(hi >= 0 && !m.lone){ const sgm = F.segs[hi]; G.hd.push({ x:axx, y:Y0(sgm.b), r:clamp(fs * .62, 9, 15), vert:true, md, axis:"F", start:sgm.a, coef:Math.abs(m.F[hi].c) }); }
      }
    }

    /* ---- the factor names: braces, while the sides and the area are the story ---- */
    const brA = ease(seg(A.sd, .5, .9)) * (1 - ease(seg(q.tab === 3 ? A.rw : A.ct, 0, .35)));
    if(brA > .01 && q.tab !== 2 && !signed){
      const wN = Gx.net * u, hN = F.net * u;
      brace(g, X0(0) + 1, X0(0) + wN - 1, oy + hN + fs * .3, fs * .5, "#64748b", brA.toFixed(3));
      mtext(g, HIDE("brace:" + md.k + ":G", facStr(m.G, l)), X0(0) + wN / 2, oy + hN + fs * 1.45, fs * 1.02, INK, "middle", brA.toFixed(3));
      vbrace(g, oy + 1, oy + hN - 1, X0(0) + wN + fs * .3, fs * .5, "#64748b", brA.toFixed(3));
      mtext(g, HIDE("brace:" + md.k + ":F", q.tab === 1 ? (mulStr(m.F[0], l) || "1") : facStr(m.F, l)), X0(0) + wN + fs * 1.05, oy + hN / 2, fs * 1.02, INK, "start", brA.toFixed(3));
    }

    /* ---- the area, then the rows, then the pieces: each drawn over the one before ---- */
    const aIn = ease(seg(A.ar, 0, .45)), rIn = ease(seg(A.rw, .25, .65)), pIn = ease(seg(A.ct, .3, .7));
    const showArea = aIn > 0 && pIn < 1 && rIn < 1, showRows = q.tab === 3 && rIn > 0 && pIn < 1;
    /* the whole extent, dashed: what was drawn before anything was cut back */
    if(aIn > 0 && !signed && (Gx.net < Gx.ext - .01 || F.net < F.ext - .01)){
      E("rect", { x:X0(0), y:Y0(0), width:Gx.ext * u, height:F.ext * u, fill:"none", stroke:SOFT, "stroke-width":1.4, "stroke-dasharray":"5 4", opacity:aIn.toFixed(3) }, g);
    }
    if(showArea){
      const rs = rectsOf(md, "area"), r = rs[0];
      const grow = aIn, flipNeg = r.s < 0, sweep = flipNeg ? ease(seg(A.ar, .5, .95)) : 0;
      const rr = Object.assign({}, r, { x1:r.x0 + (r.x1 - r.x0) * grow });
      paintCells(g, cellsOf([Object.assign({}, rr, { s:1 })]), 1);
      if(flipNeg && sweep > 0){
        const cid = "clipA" + md.k, cp = E("clipPath", { id:cid }, g);
        E("rect", { x:r.x0, y:r.y0 - 2, width:(r.x1 - r.x0) * sweep, height:r.y1 - r.y0 + 4 }, cp);
        const hg = E("g", { "clip-path":`url(#${cid})` }, g);
        paintCells(hg, cellsOf([rr]), 1);
      }
      E("rect", { x:r.x0, y:r.y0, width:Math.max(0, rr.x1 - r.x0), height:r.y1 - r.y0, fill:"none", stroke:flipNeg && sweep > .5 ? PINK : "#475569", "stroke-width":2.2,
        "stroke-dasharray":flipNeg && sweep > .5 ? "7 4" : null }, g);
      const la = ease(seg(A.ar, .35, .75)) * (1 - (q.tab === 3 ? rIn : pIn));
      if(la > .01){
        const txt = HIDE("area:" + md.k, q.tab === 2 ? modelText(q, m, 0).trim() : qText(q).trim());
        const w = r.x1 - r.x0, h = r.y1 - r.y0, f = fitLab(txt, w, h, fs * 1.25);
        mtext(g, txt, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, f, flipNeg && sweep > .5 ? PINKD : INK, "middle", la.toFixed(3), { "font-weight":"700" });
      }
    }
    if(showRows){
      const rs = rectsOf(md, "rows"), cells = cellsOf(rs);
      paintCells(g, cells, rIn);
      /* the cut, sweeping across */
      const cutT = ease(seg(A.rw, 0, .45));
      rs.forEach((r, i) => { if(i === 0) return; const yy = F.segs[i].neg ? r.y0 : r.y0;
        E("line", { x1:X0(0), x2:X0(0) + (Gx.ext * u) * cutT, y1:yy, y2:yy, stroke:INK, "stroke-width":2.6, "stroke-linecap":"round" }, g); });
      rs.forEach(r => E("rect", { x:r.x0, y:r.y0, width:r.x1 - r.x0, height:r.y1 - r.y0, fill:"none", stroke:r.s < 0 ? PINK : "#475569", "stroke-width":2,
        "stroke-dasharray":r.s < 0 ? "7 4" : null, opacity:rIn.toFixed(3) }, g));
      const la = rIn * (1 - pIn);
      const labsR = assignLabels(rs, cells);
      rs.forEach(r => {
        const c = labsR.get(r.id) || r, t = m.F[r.i];
        const txt = HIDE("row:" + r.i, `${mulStr(t, l) || (t.c < 0 ? "−1" : "1")}(${facStr(m.G, l)})`);
        mtext(g, txt, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, fitLab(txt, c.x1 - c.x0, c.y1 - c.y0, fs * 1.15), r.s < 0 ? PINKD : INK, "middle", la.toFixed(3), { "font-weight":"700" });
      });
    }
    if(pIn > 0){
      const rs = rectsOf(md, "pieces");
      const back = r => !signed && r.pc.f.c < 0 && r.pc.g.c < 0 && !(F.flip || Gx.flip);
      const live = rs.filter(r => !back(r) || nameA(r.pc.id) >= .5), cells = cellsOf(live), labs = assignLabels(live, cells);
      paintCells(g, cells, pIn);
      /* the structure inside each piece: unit squares, strips of x */
      const sg = E("g", { opacity:(pIn * .9).toFixed(3) }, g);
      rs.forEach(r => {
        const pc = r.pc, f = pc.f, gg = pc.g, col = r.s > 0 ? "#fff" : "rgba(157,23,77,.5)";
        const stepX = gg.p ? X * u : u, nX = Math.abs(gg.c) * (gg.p ? 1 : 1);
        const stepY = f.p ? X * u : u;
        if(!(gg.p && Math.abs(gg.c) === 1)) for(let k = 1; k < (gg.p ? Math.abs(gg.c) : Math.abs(gg.c)); k++){ const xx = r.x0 + k * stepX; if(xx < r.x1 - 1) E("line", { x1:xx, x2:xx, y1:r.y0 + 1, y2:r.y1 - 1, stroke:col, "stroke-width":1.5 }, sg); }
        if(!(f.p && Math.abs(f.c) === 1)) for(let k = 1; k < Math.abs(f.c); k++){ const yy = r.y0 + k * stepY; if(yy < r.y1 - 1) E("line", { x1:r.x0 + 1, x2:r.x1 - 1, y1:yy, y2:yy, stroke:col, "stroke-width":1.5 }, sg); }
        void nX;
      });
      /* the cuts, sweeping */
      const cutT = ease(seg(A.ct, 0, .45));
      if(cutT < 1 || S.step === IDX.cut){
        const yTop = Y0(0), yBot = Y0(F.ext);
        Gx.segs.forEach((sgm, j) => { if(j === 0 && !sgm.neg) return; const xx = sgm.neg ? X0(sgm.a) : X0(sgm.a);
          E("line", { x1:xx, x2:xx, y1:yTop, y2:yTop + (yBot - yTop) * cutT, stroke:INK, "stroke-width":2.6, "stroke-linecap":"round", opacity:(1 - seg(A.ct, .75, 1)).toFixed(3) }, g); });
      }
      /* outlines */
      rs.forEach(r => E("rect", { x:r.x0 + .5, y:r.y0 + .5, width:Math.max(0, r.x1 - r.x0 - 1), height:Math.max(0, r.y1 - r.y0 - 1), fill:"none",
        stroke:r.s < 0 ? PINK : STROKE[r.k], "stroke-width":r.s < 0 ? 2.2 : 1.6, "stroke-dasharray":r.s < 0 ? "7 4" : null, opacity:pIn.toFixed(3) }, g));
      /* a unit grid when x is a number: (x + 3)(x + 2) at x = 10 is 13 × 12 */
      if(A.probeOn){
        const pg = E("g", { opacity:(S.probe.w * .5).toFixed(3) }, g);
        for(let k = 1; k < Gx.ext - 1e-6; k++) E("line", { x1:X0(k), x2:X0(k), y1:Y0(0), y2:Y0(F.ext), stroke:"#334155", "stroke-width":.7 }, pg);
        for(let k = 1; k < F.ext - 1e-6; k++) E("line", { x1:X0(0), x2:X0(Gx.ext), y1:Y0(k), y2:Y0(k), stroke:"#334155", "stroke-width":.7 }, pg);
      }
      /* the names: "?" until each piece is named */
      const collected = S.R.kinds || [];
      rs.forEach(r => {
        const pc = r.pc, c = labs.get(r.id) || r, na = nameA(pc.id), pop = na > 0 && na < 1 ? Math.sin(Math.PI * na) * .28 : 0;
        const named = na >= .5, txt = named ? HIDE("pc", tStr(T(pc.c, pc.p), l, true)) : "?";
        const w = c.x1 - c.x0, h = c.y1 - c.y0, base = fs * 1.3;
        const f = fitLab(txt, w, h, base) * (1 + pop);
        let o = pIn; void collected;
        const col = !named ? "#64748b" : r.s < 0 ? PINKD : TEXT[r.k];
        const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2 - (A.probeOn && named ? f * .3 : 0);
        mtext(g, txt, cx, cy, f, col, "middle", o.toFixed(3), { "font-weight":"700" });
        if(A.probeOn && named && S.probe.val != null){
          const v = pc.c * Math.pow(S.probe.val, pc.p);
          mtext(g, "= " + minus(v), cx, cy + f * .78, Math.max(9, f * .62), col, "middle", (o * S.probe.w).toFixed(3));
        }
        G.hits.push({ x0:c.x0, x1:c.x1, y0:c.y0, y1:c.y1, pc:pc.id, r });
        /* pointed at in the working */
        if(S.hl && S.hl.pc === pc.id && performance.now() - S.hl.t < 1600){
          const a = 1 - (performance.now() - S.hl.t) / 1600;
          E("rect", { x:r.x0 - 2, y:r.y0 - 2, width:r.x1 - r.x0 + 4, height:r.y1 - r.y0 + 4, fill:"none", stroke:"#ca8a04", "stroke-width":4, opacity:a.toFixed(3), rx:3 }, g);
        }
      });
    }
  }
  /* the model whose x has the handles: the first one with an x along the top */
  const firstX = () => { const i = G.mods.findIndex(md => md.m.G.some(t => t.p === 1) && !md.m.lone); return i < 0 ? 0 : i; };
  /* with a number in from the panel, x reads x = 10 */
  function probeLab(t, l, lab){
    if(!(S.probe.w > .5 && S.probe.val != null && t.p === 1)) return lab;
    return `${lab} = ${minus(Math.abs(t.c) * S.probe.val * (lab.startsWith("−") ? -1 : 1))}`;
  }

  /* ---------------- collecting like terms: copies of the pieces travel and join ---------------- */
  function laneGeo(){
    const q = S.q, u = G.u, X = G.X, out = {};
    if(q.tab === 3){
      const md = G.mods[0], lx = md.ox + md.G.ext * u + G.fs * 1.7, ly = md.oy;
      S.R.lanes.forEach(ln => {
        out[ln.p] = { ln, slot:s => ({ cx:lx + (s + .5) * u * 1.1, cy:ly + X * u / 2, w:u, h:X * u }), lab:{ x:lx + ln.slots * u * 1.1 / 2, y:ly + X * u + G.fs * .95 },
          labF:s => ({ x:lx + Math.max(1, s) * u * 1.1 / 2 }) , vert:true, x0:lx, y0:ly };
      });
      return out;
    }
    let x = G.row.x;
    S.R.lanes.forEach(ln => {
      const dm = laneDims(ln, X), x0 = x, y0 = G.row.y;
      let slot;
      if(ln.p === 2) slot = s => ({ cx:x0 + (s * (X + .35) + X / 2) * u, cy:y0 + X * u / 2, w:X * u, h:X * u });
      else if(ln.p === 1) slot = s => { const c = Math.floor(s / 8), r = s % 8; return { cx:x0 + (c * (X + .5) + X / 2) * u, cy:y0 + (r + .5) * u, w:X * u, h:u }; };
      else { const h0 = H0(Math.max(1, ln.slots)); slot = s => ({ cx:x0 + (Math.floor(s / h0) + .5) * u, cy:y0 + (s % h0 + .5) * u, w:u, h:u }); }
      out[ln.p] = { ln, slot, x0, y0, dm, vert:false };
      x += (dm.w + 1.8) * u;
    });
    return out;
  }
  function itemSrc(it){
    const pc = S.R.ps[it.pc], md = G.mods[pc.m], u = G.u, X = G.X;
    const bw = pc.g.p ? X : 1, bh = pc.f.p ? X : 1;
    const x0 = md.ox + (md.G.segs[pc.j].a + it.a * bw) * u, y0 = md.oy + (md.F.segs[pc.i].a + it.b * bh) * u;
    return { cx:x0 + bw * u / 2, cy:y0 + bh * u / 2, w:bw * u, h:bh * u };
  }
  function drawCollect(root, co, an){
    const geo = laneGeo(), g = E("g", {}, root), l = S.q.l;
    /* the like pieces glow where they are (nothing is copied, so the board never holds more than the question does) */
    const lanes = S.R.lanes.filter(ln => ln.pos.length + ln.neg.length > 1 || ln.pairs > 0);
    const NL = Math.max(1, lanes.length), fade = 1 - ease(an);
    lanes.forEach((ln, n) => {
      const t = ease(seg(co, .04 + .5 * n / NL, .04 + .5 * n / NL + .3));
      if(t <= 0 || fade <= .01) return;
      const gl = E("g", { opacity:(t * fade).toFixed(3) }, g);
      [...ln.pos, ...ln.neg].forEach(it => {
        const r = itemSrc(it), neg = it.s < 0, col = neg ? PINK : STROKE[KIND[it.p]];
        E("rect", { x:r.cx - r.w / 2 - 1, y:r.cy - r.h / 2 - 1, width:r.w + 2, height:r.h + 2, rx:4, fill:"none", stroke:col, "stroke-width":9, opacity:.28 }, gl);
        E("rect", { x:r.cx - r.w / 2 + .6, y:r.cy - r.h / 2 + .6, width:Math.max(1, r.w - 1.2), height:Math.max(1, r.h - 1.2), rx:3, fill:"none", stroke:col, "stroke-width":3 }, gl);
      });
    });
    /* what each glowing kind adds up to, written under the row it came from, and gone again at the answer */
    const la = ease(seg(co, .7, .95)) * fade;
    if(la > 0.01) lanes.forEach(ln => {
      const L = geo[ln.p], own = S.R.ps.filter(pc => pc.p === ln.p).map(pc => T(pc.c, pc.p));
      const sum = ln.total === 0 ? "0" : tStr(T(ln.total, ln.p), l, true);
      const txt = HIDE("lane", (own.length > 1 ? own.map((t, i) => tStr(t, l, i === 0)).join("") + " = " : "") + sum), sz = G.fs * 1.02, w = tw(txt) * sz;
      let x, y;
      if(L.vert){ x = L.x0 + w / 2; y = L.y0 + G.X * G.u + G.fs * .95; }
      else { const dmF = laneDims({ p:ln.p, slots:Math.max(1, ln.left) }, G.X); x = L.x0 + dmF.w * G.u / 2; y = L.y0 + G.fs * .95; }
      x = clamp(x, w / 2 + 4, G.W - w / 2 - 4);
      mtext(g, txt, x, y, sz, ln.total < 0 ? PINKD : TEXT[KIND[ln.p]], "middle", la.toFixed(3), { "font-weight":"700" });
    });
  }

  /* ---------------- the tempting mistake ---------------- */
  function drawMistake(root){
    const ma = ease(onlyA("mis", .1, .45));
    if(ma <= 0 || !S.R.mis) return;
    const g = E("g", { opacity:ma.toFixed(3) }, root), l = S.q.l, fs = G.fs;
    S.R.mis.pcs.forEach(id => {
      const pc = S.R.ps[id], md = G.mods[pc.m], r = rectsOf(md, "pieces").find(x => x.id === id);
      E("rect", { x:r.x0 - 3, y:r.y0 - 3, width:r.x1 - r.x0 + 6, height:r.y1 - r.y0 + 6, rx:4, fill:"none", stroke:RED, "stroke-width":2.6, "stroke-dasharray":"6 4" }, g);
      const txt = S.R.mis.kind === "corners" ? "missed" : `${fxS(pc.f, l)} × ${fxS(pc.g, l)} = ${tStr(T(pc.c, pc.p), l, true)}`;
      const w = tw(txt) * fs * .82 + fs * 1.1, cx = clamp((r.x0 + r.x1) / 2, w / 2 + 2, G.W - w / 2 - 2), cy = clamp(r.y0 - fs * .2, fs * .8, G.H - fs);
      pill(g, cx, cy, w, fs * 1.4, RED);
      mtext(g, txt, cx, cy + 1, fs * .82, "#fff", "middle");
    });
  }

  /* ---------------- the answer ---------------- */
  function drawAnswer(root, an){
    const q = S.q, R = S.R, fs = G.fs, u = G.u, l = q.l;
    const a1 = ease(seg(an, 0, .3)), g = E("g", { opacity:a1.toFixed(3) }, root);
    let bx, by;
    if(q.tab !== 2){
      const md = G.mods[0], w = (G.signed ? md.G.ext : md.G.net) * u, h = (G.signed ? md.F.ext : md.F.net) * u;
      E("rect", { x:md.ox - 3, y:md.oy - 3, width:w + 6, height:h + 6, rx:5, fill:"none", stroke:GREEN, "stroke-width":3.2 }, g);
      bx = md.ox + Math.max(w, md.G.ext * u) / 2; by = md.oy + Math.max(h, md.F.ext * u) + fs * 1.55;
    } else {
      const geo = laneGeo(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      R.lanes.forEach(ln => { const L = geo[ln.p], dm = laneDims({ p:ln.p, slots:Math.max(1, ln.left) }, G.X);
        x0 = Math.min(x0, L.x0); x1 = Math.max(x1, L.x0 + dm.w * u); y0 = Math.min(y0, L.y0); y1 = Math.max(y1, L.y0 + dm.h * u + fs * 1.8); });
      bx = (x0 + x1) / 2; by = y0 + fs * 1.6; void y1;
    }
    const pa = ease(seg(an, .1, .32));
    if(pa > 0){
      const txt = HIDE("ans", polyStr(R.P, l)), sz = fs * 1.1, w = tw(txt) * sz + fs * 1.4, h = fs * 1.9;
      const cx = clamp(bx, w / 2 + 4, G.W - w / 2 - 4), cy = clamp(by, h / 2 + 2, G.H - h / 2 - 2);
      const pg = E("g", { opacity:pa.toFixed(3) }, root);
      E("rect", { x:cx - w / 2, y:cy - h / 2, width:w, height:h, rx:h / 2, fill:GREEN }, pg);
      mtext(pg, txt, cx, cy, sz, "#fff");
    }
  }

  /* ---------------- the grid: the same products without the scale ---------------- */
  function drawGrid(svg, ga){
    const q = S.q, R = S.R, l = q.l, fs = G.fs, m = q.models[0];
    const nC = m.G.length, nR = m.F.length;
    const cw = clamp((G.W - fs * 8) / nC, fs * 4, fs * 8), ch = clamp((G.H - fs * 7) / nR, fs * 2.6, fs * 5.2);
    const x0 = (G.W - (nC * cw + fs * 3.4)) / 2 + fs * 3.4, y0 = (G.H - (nR * ch + fs * 2.4)) / 2 + fs * 2.4;
    const g = E("g", { opacity:ga.toFixed(3) }, svg);
    m.G.forEach((t, j) => mtext(g, tStr(t, l, true), x0 + (j + .5) * cw, y0 - fs * 1.05, fs * 1.2, t.c < 0 ? PINKD : INK, "middle", null, { "font-weight":"700" }));
    m.F.forEach((t, i) => mtext(g, tStr(t, l, true), x0 - fs * .7, y0 + (i + .5) * ch, fs * 1.2, t.c < 0 ? PINKD : INK, "end", null, { "font-weight":"700" }));
    R.ps.forEach(pc => {
      const x = x0 + pc.j * cw, y = y0 + pc.i * ch, neg = pc.c < 0;
      E("rect", { x, y, width:cw, height:ch, fill:neg ? "url(#hatch)" : FILL[KIND[pc.p]], stroke:"#fff", "stroke-width":3 }, g);
      mtext(g, tStr(T(pc.c, pc.p), l, true), x + cw / 2, y + ch / 2, fs * 1.3, neg ? PINKD : TEXT[KIND[pc.p]], "middle", null, { "font-weight":"700",
        stroke:neg ? "#fff" : null, "stroke-width":neg ? 4 : null, "paint-order":neg ? "stroke" : null });
    });
    E("rect", { x:x0, y:y0, width:nC * cw, height:nR * ch, fill:"none", stroke:INK, "stroke-width":2.4, rx:4 }, g);
    const txt = HIDE("ans", polyStr(R.P, l)), sz = fs * 1.15, w = tw(txt) * sz + fs * 1.6, h = fs * 2;
    const cx = x0 + nC * cw / 2, cy = Math.min(G.H - h / 2 - 2, y0 + nR * ch + fs * 1.7);
    E("rect", { x:cx - w / 2, y:cy - h / 2, width:w, height:h, rx:h / 2, fill:GREEN }, g);
    mtext(g, txt, cx, cy, sz, "#fff");
  }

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
