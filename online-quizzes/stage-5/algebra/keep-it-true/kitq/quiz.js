/* =====================================================================
   KEEP IT TRUE: SOLVING EQUATIONS — STUDENT QUIZZES (2026-12-14)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/keep-it-true-quiz/parts/*.js + the teaching tool's maths,
   steps and board (tools/tool-shell/src/keep-it-true.html), joined by
   tools/keep-it-true-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Six pages, one engine (window.KITQ.scope): Choose the move · Clear the
   fractions · Words and formulas · Inequalities · Change the subject ·
   Mixed (2 from each). Each runs Sweet to Spicy (Stage 5, MA5-EQU-C-01;
   two fractions and long working MA5-EQU-P-02; inequalities MA5-EQU-P-01;
   changing the subject MA5-EQU-P-02).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question (at Sweet the
   first moves on the double number line, then the working with each move
   under both sides; the fractions ringed and the LCD; the bar model of a
   story; a formula with its values), with Show me ▸ / ◀. Before checking it
   stops short of the answer, so the student finishes the thinking; after
   checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: numbers (whole, negative or a fraction like −7/2), a move typed
   like −4 or ÷3, a line of working in boxes or typed in full, multiple
   choice, an inequality (a sign button and a number), a graph drawn on a
   number line (the circle, open or closed, and the arrow), a formula typed
   (marked by its value at several sets of numbers). Marking is EXACT (fractions, never decimals). Only the FIRST check
   scores; Check again lets them fix it; an empty or unreadable check, or a
   nudge (right but not simplest, a decimal that isn't exact, a line that is
   still true but isn't the one this move gives) is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"keep-it-true-mixed-student-quiz", title:"Keep It True: Mixed", short:"Mixed", mastery:"keep-it-true-mixed" }, window.KITQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = n => WORD[n] || String(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = {
  step:1, pr:1, tw:null, q:null, R:null, P:null, ch:{}, speed:1,
  set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", ans:"pos", dnl:false, chk:true, paths:false, mis:false, why:true, build:true, twin:true }
};
const genSet = o => Object.assign({ ans:"pos" }, o || {});
let MQ = null;                       /* the item whose model is on the board */
let qKey = 0;
/* the tool keeps room at the foot of its board for the move chooser; the quiz has none */
function chooserRoom(){ return 0; }
/* an inequality's truth line shows the answer, so it waits until the question is checked;
   the build's undo arrows are the answer to "what first?", so they wait too */
function truthOn(){ return !MQ || MQ.settled || !!MQ.showTruth; }
function buildUndo(){ return !MQ || MQ.settled || !MQ.hideUndo; }

/* =====================================================================
   HIDING THE ANSWER — the tool passes its step words through HIDE.
   The model stops before any step that shows the answer; a mask is only
   needed where a step title before the stop would say it.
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
     MATHS ("maths" section: a quiz or worksheet can cut from here)
     A number is an exact fraction { n, d }. A side of an equation is a list of terms:
       { t:"n", c }                    a number c
       { t:"x", c }                    c × the letter
       { t:"b", k, in:[terms] }        k(…): k a whole number, in = x and number terms
       { t:"f", k, top:[terms], d }    k × (top) ÷ d: k a whole number, d a whole number > 1
     An equation is { L:[terms], R:[terms] }; an inequality also has rel: "lt" <, "le" ≤, "gt" >, "ge" ≥. A move is
       { k:"add", v, x } (add v, or v × the letter, to both sides), { k:"mul", v }, { k:"div", v },
       { k:"lcd", v } (× v, every term), { k:"exp" } (expand), { k:"col" } (collect), { k:"swap" }.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  function Q(n, d){ if(d == null) d = 1; if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g + 0, d:d / g }; }
  const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
  const qs = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
  const qm = (a, b) => Q(a.n * b.n, a.d * b.d);
  const qdv = (a, b) => Q(a.n * b.d, a.d * b.n);
  const qng = a => ({ n:-a.n + 0, d:a.d });
  const qab = a => ({ n:Math.abs(a.n), d:a.d });
  const qz = a => a.n === 0;
  const qeq = (a, b) => a.n === b.n && a.d === b.d;
  const qv = a => a.n / a.d;
  const isInt = a => a.d === 1;
  const ONE = Q(1), ZERO = Q(0);
  const toQ = v => typeof v === "number" ? Q(v) : v;

  /* terms */
  const N = c => ({ t:"n", c:toQ(c) });
  const X = c => ({ t:"x", c:toQ(c) });
  const B = (k, inn) => ({ t:"b", k:toQ(k), in:inn });
  const F = (k, top, d) => ({ t:"f", k:toQ(k), top, d });
  const cloneT = t => t.t === "b" ? { t:"b", k:t.k, in:t.in.map(cloneT) } : t.t === "f" ? { t:"f", k:t.k, top:t.top.map(cloneT), d:t.d } : { t:t.t, c:t.c };
  const cloneE = e => { const o = { L:e.L.map(cloneT), R:e.R.map(cloneT) }; if(e.rel) o.rel = e.rel; return o; };
  /* an inequality's sign: turned round by × or ÷ a negative, and by swapping the sides */
  const FLIPR = { lt:"gt", gt:"lt", le:"ge", ge:"le" };
  const strictR = r => r === "lt" || r === "gt";
  /* u rel v, exactly */
  const relHolds = (u, rel, v) => { const d = qs(u, v).n; return rel === "lt" ? d < 0 : rel === "le" ? d <= 0 : rel === "gt" ? d > 0 : rel === "ge" ? d >= 0 : d === 0; };

  /* the value of a side: a × the letter + b */
  function lin(ts){
    let a = ZERO, b = ZERO;
    ts.forEach(t => {
      if(t.t === "n") b = qa(b, t.c);
      else if(t.t === "x") a = qa(a, t.c);
      else {
        const r = lin(t.t === "b" ? t.in : t.top), m = t.t === "b" ? t.k : qdv(t.k, Q(t.d));
        a = qa(a, qm(r.a, m)); b = qa(b, qm(r.b, m));
      }
    });
    return { a, b };
  }
  const valAt = (ts, x) => { const r = lin(ts); return qa(qm(r.a, x), r.b); };
  /* the answers: one number, every number, or none; for an inequality, the boundary x and the sign of "x rel boundary" */
  function solveSet(eq){
    const l = lin(eq.L), r = lin(eq.R), a = qs(l.a, r.a), b = qs(r.b, l.b);
    if(eq.rel){
      if(qz(a)) return relHolds(ZERO, eq.rel, b) ? { all:true } : { none:true };
      return { x:qdv(b, a), rel:a.n > 0 ? eq.rel : FLIPR[eq.rel] };
    }
    if(qz(a)) return qz(b) ? { all:true } : { none:true };
    return { x:qdv(b, a) };
  }
  const trueAt = (eq, x) => eq.rel ? relHolds(valAt(eq.L, x), eq.rel, valAt(eq.R, x)) : qeq(valAt(eq.L, x), valAt(eq.R, x));
  /* two lines with the same answers (the same number, or the same run of numbers) */
  const sameSet = (A, B) => !!A && !!B && (A.all ? !!B.all : A.none ? !!B.none : !!B.x && qeq(A.x, B.x) && (A.rel || "") === (B.rel || ""));
  /* × or ÷ by a negative: an inequality's sign turns round */
  const isFlip = mv => !!mv && (mv.k === "mul" || mv.k === "div") && qv(mv.v) < 0;

  /* a side with no 0 left over (a side of nothing is 0) */
  const tidyS = ts => { const o = ts.filter(t => !(t.t === "n" && qz(t.c)) && !(t.t === "x" && qz(t.c))); return o.length ? o : [N(0)]; };
  /* add a number or an x-term to a side: it joins the number (or x-term) already there */
  function addTerm(ts, term){
    const out = ts.map(cloneT);
    const i = out.findIndex(t => t.t === term.t);
    if(i >= 0) out[i] = { t:term.t, c:qa(out[i].c, term.c) };
    else out.push(cloneT(term));
    return tidyS(out);
  }
  /* m × (a list of x and number terms): one term takes m; m = 1 spreads them out; a whole m keeps a bracket; else a fraction */
  function bracketOf(m, inn){
    if(inn.length === 1) return [{ t:inn[0].t, c:qm(inn[0].c, m) }];
    if(isInt(m)) return m.n === 1 ? inn.map(cloneT) : [B(m, inn.map(cloneT))];
    return [F(Q(m.n), inn.map(cloneT), m.d)];
  }
  /* a term times v */
  function mulTerm(t, v){
    if(t.t === "n" || t.t === "x") return [{ t:t.t, c:qm(t.c, v) }];
    if(t.t === "b") return bracketOf(qm(t.k, v), t.in);
    const m = qm(qdv(t.k, Q(t.d)), v);
    if(t.top.length === 1) return [{ t:t.top[0].t, c:qm(t.top[0].c, m) }];
    return bracketOf(m, t.top);
  }
  const expandS = ts => tidyS(ts.flatMap(t => t.t === "b" ? t.in.map(u => ({ t:u.t, c:qm(u.c, t.k) })) : [cloneT(t)]));
  function collectS(ts){
    const out = []; let xi = -1, ni = -1;
    ts.forEach(t => {
      if(t.t === "x"){ if(xi < 0){ xi = out.length; out.push({ t:"x", c:t.c }); } else out[xi] = { t:"x", c:qa(out[xi].c, t.c) }; }
      else if(t.t === "n"){ if(ni < 0){ ni = out.length; out.push({ t:"n", c:t.c }); } else out[ni] = { t:"n", c:qa(out[ni].c, t.c) }; }
      else out.push(cloneT(t));
    });
    return tidyS(out);
  }
  const needCol = ts => ts.filter(t => t.t === "x").length > 1 || ts.filter(t => t.t === "n").length > 1;
  function applyMove(eq, mv){
    const both = (f, turn) => { const o = { L:f(eq.L), R:f(eq.R) }; if(eq.rel) o.rel = turn ? FLIPR[eq.rel] : eq.rel; return o; };
    switch(mv.k){
      case "add": return both(ts => addTerm(ts, mv.x ? X(mv.v) : N(mv.v)));
      case "mul": case "lcd": return both(ts => tidyS(ts.flatMap(t => mulTerm(t, mv.v))), qv(mv.v) < 0);
      case "div": return both(ts => tidyS(ts.flatMap(t => mulTerm(t, qdv(ONE, mv.v)))), qv(mv.v) < 0);
      case "exp": return both(expandS);
      case "col": return both(collectS);
      case "swap": { const o = { L:eq.R.map(cloneT), R:eq.L.map(cloneT) }; if(eq.rel) o.rel = FLIPR[eq.rel]; return o; }
    }
    return cloneE(eq);
  }
  /* rewrites change how a side is written, not the equation's numbers */
  const isRewrite = mv => mv.k === "exp" || mv.k === "col" || mv.k === "swap";
  const sameMove = (a, b) => !!a && !!b && a.k === b.k && !!a.x === !!b.x && ((a.v == null && b.v == null) || (a.v && b.v && qeq(a.v, b.v)));

  /* ---------------- the next move, as a good solver would choose it ---------------- */
  const isNumS = ts => ts.length === 1 && ts[0].t === "n";
  const isX1 = ts => ts.length === 1 && ts[0].t === "x" && qeq(ts[0].c, ONE);
  const hasT = (eq, ty) => eq.L.some(t => t.t === ty) || eq.R.some(t => t.t === ty);
  const plainX = ts => ts.filter(t => t.t === "x").reduce((a, t) => qa(a, t.c), ZERO);
  const plainN = ts => ts.filter(t => t.t === "n").reduce((a, t) => qa(a, t.c), ZERO);
  const solved = eq => isX1(eq.L) && isNumS(eq.R);
  function lcdOf(eq){
    let d = 1;
    eq.L.concat(eq.R).forEach(t => { if(t.t === "f") d = lcm(d, t.d); else if((t.t === "x" || t.t === "n") && t.c.d > 1) d = lcm(d, t.c.d); else if(t.t === "b") t.in.forEach(u => { if(u.c.d > 1) d = lcm(d, u.c.d); }); });
    return d;
  }
  function plan(eq){
    if(solved(eq)) return null;
    if(isNumS(eq.L) && isX1(eq.R)) return { k:"swap" };
    if(isNumS(eq.L) && isNumS(eq.R)) return null;
    if(hasT(eq, "f")) return { k:"lcd", v:Q(lcdOf(eq)) };
    if(hasT(eq, "b")){
      for(const [A, O] of [[eq.L, eq.R], [eq.R, eq.L]]){
        if(!isNumS(O)) continue;
        const bs = A.filter(t => t.t === "b"), ns = A.filter(t => t.t === "n");
        if(A.length === 2 && bs.length === 1 && ns.length === 1) return { k:"add", x:false, v:qng(ns[0].c) };
        if(A.length === 1 && bs.length === 1 && Math.abs(bs[0].k.n) > 1 && isInt(qdv(O[0].c, bs[0].k))) return { k:"div", v:bs[0].k };
      }
      return { k:"exp" };
    }
    if(needCol(eq.L) || needCol(eq.R)) return { k:"col" };
    const aL = plainX(eq.L), aR = plainX(eq.R);
    if(!qz(aL) && !qz(aR)) return { k:"add", x:true, v:qng(qv(aL) <= qv(aR) ? aL : aR) };
    const side = qz(aL) ? eq.R : eq.L, a = qz(aL) ? aR : aL, b = plainN(side);
    if(!qz(b)) return { k:"add", x:false, v:qng(b) };
    if(a.d !== 1) return FMT.dec && isTermDec(a) ? { k:"div", v:a } : { k:"mul", v:Q(a.d) };
    if(!qeq(a, ONE)) return { k:"div", v:a };
    return { k:"swap" };
  }
  /* other sensible moves at this point (not the planned one) */
  function altMoves(eq){
    const p = plan(eq); if(!p) return [];
    const out = [];
    const aL = plainX(eq.L), aR = plainX(eq.R);
    if(p.k === "add" && p.x) out.push({ k:"add", x:true, v:qng(qv(aL) <= qv(aR) ? aR : aL) });
    if(p.k === "add" && !p.x && !hasT(eq, "b") && !hasT(eq, "f")){
      const a = qz(aL) ? aR : aL;
      if(qv(a) < 0) out.push({ k:"add", x:true, v:qng(a) });          /* a negative x-term: add it to both sides instead */
      if(isInt(a) && Math.abs(a.n) > 1) out.push({ k:"div", v:a });
    }
    if(hasT(eq, "b") && !hasT(eq, "f")){
      if(p.k !== "exp") out.push({ k:"exp" });
      for(const [A, O] of [[eq.L, eq.R], [eq.R, eq.L]]){
        if(!isNumS(O)) continue;
        if(A.length === 1 && A[0].t === "b" && Math.abs(A[0].k.n) > 1) out.push({ k:"div", v:A[0].k });
      }
    }
    if(p.k === "lcd"){
      for(const Sd of [eq.L, eq.R]){
        const n = Sd.find(t => t.t === "n");
        if(n && Sd.some(t => t.t === "f")){ out.push({ k:"add", x:false, v:qng(n.c) }); break; }
      }
    }
    const seen = [];
    return out.filter(m => { if(sameMove(m, p) || seen.some(s => sameMove(s, m))) return false; seen.push(m); return true; });
  }
  /* the whole working from an equation: choices[i] (if any) replaces the planned move at line i */
  function pathOf(eq, choices){
    const lines = [cloneE(eq)], moves = [];
    let cur = lines[0];
    for(let i = 0; i < 16; i++){
      const mv = (choices && choices[i]) || plan(cur);
      if(!mv) return { lines, moves, ok:true };
      const nx = applyMove(cur, mv);
      moves.push(mv); lines.push(nx); cur = nx;
    }
    return { lines, moves, ok:false };
  }
  /* a move typed by the teacher: "−4", "+3x", "×6", "÷(−2)", "expand", "collect", "swap" */
  function parseMove(raw, letter){
    let s = String(raw || "").trim().toLowerCase().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/\*/g, "×").replace(/\//g, "÷").replace(/^x(?=\d|\()/, "×");
    if(!s) return { err:"Type a move, like −4, +3x, ×6 or ÷2." };
    if(/^(expand|e|exp)/.test(s)) return { mv:{ k:"exp" } };
    if(/^(collect|c|col|simplify)/.test(s)) return { mv:{ k:"col" } };
    if(/^(swap|flip|s)/.test(s)) return { mv:{ k:"swap" } };
    let m = s.match(/^([+\-×÷])\(?(-?\d+(?:\.\d+)?)?(?:\/(\d+))?\)?([a-z]?)$/);
    if(!m || (m[2] == null && !m[4])) return { err:"Type a move, like −4, +3x, ×6, ÷2, expand or collect." };
    const op = m[1], num = m[2] == null ? "1" : m[2], den = m[3] ? +m[3] : 1, lv = m[4];
    if(lv && lv !== letter) return { err:`Use the letter in the equation, ${letter}.` };
    const dp = (num.split(".")[1] || "").length, v = Q(Math.round(+num * Math.pow(10, dp)), Math.pow(10, dp) * den);
    if(lv && (op === "×" || op === "÷")) return { err:`Multiplying or dividing by ${letter} isn't safe: ${letter} might be 0. Use numbers.` };
    if(qz(v) && (op === "×" || op === "÷")) return { err:op === "×" ? "× 0 makes both sides 0: every number would work, so the answer is lost." : "÷ 0 can't be done." };
    if(qz(v)) return { err:"Adding 0 changes nothing." };
    if(op === "+" || op === "-") return { mv:{ k:"add", x:!!lv, v:op === "-" ? qng(v) : v } };
    return { mv:{ k:op === "×" ? "mul" : "div", v } };
  }

  /* ---------------- writing it down: HTML for the panel and the card, tokens for the board ---------------- */
  /* the letter in use, and whether numbers are written as decimals (a formula like F = 1.8C + 32) */
  const FMT = { v:"x", dec:false };
  const LV = l => `<i class="lv">${l}</i>`;
  const MX = h => `<span class="mx">${h}</span>`;
  const FR = (t, b) => `<span class="fr"><span class="fn">${t}</span><span class="fd">${b}</span></span>`;
  /* letters in a plain string become italic */
  const itH = s => String(s).replace(/[A-Za-z]+/g, m => LV(m));
  const isTermDec = r => { let d = r.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
  const decS = r => String(+(Math.abs(r.n) / r.d).toFixed(6));
  const useDec = r => FMT.dec && r.d > 1 && isTermDec(r);
  /* a number as plain text: −5, 7/2, 1.8 */
  const numT = r => (r.n < 0 ? "−" : "") + (r.d === 1 ? String(Math.abs(r.n)) : useDec(r) ? decS(r) : `${Math.abs(r.n)}/${r.d}`);
  const absNumH = r => { const a = qab(r); return a.d === 1 ? String(a.n) : useDec(a) ? decS(a) : FR(String(a.n), String(a.d)); };
  const numH = r => (r.n < 0 ? "−" : "") + absNumH(r);
  const absXH = c => { const a = qab(c), l = LV(FMT.v); if(a.d === 1) return (a.n === 1 ? "" : a.n) + l; if(useDec(a)) return decS(a) + l; return FR((a.n === 1 ? "" : a.n) + l, String(a.d)); };
  const negT = t => qv(t.t === "b" || t.t === "f" ? t.k : t.c) < 0;
  function absTermH(t){
    if(t.t === "n") return absNumH(t.c);
    if(t.t === "x") return absXH(t.c);
    const k = Math.abs(t.k.n);
    if(t.t === "b") return `${k === 1 ? "" : k}(${sideH(t.in)})`;
    return FR(k === 1 ? sideH(t.top) : `${k}(${sideH(t.top)})`, String(t.d));
  }
  const termH = (t, first) => first ? (negT(t) ? "−" : "") + absTermH(t) : `<span class="op">${negT(t) ? "−" : "+"}</span>${absTermH(t)}`;
  const sideH = ts => ts.map((t, i) => termH(t, !i)).join("");
  /* the sign between the sides: = or an inequality's < ≤ > ≥ (HTML escapes < and >) */
  const RELS = { lt:"<", le:"≤", gt:">", ge:"≥" }, RELH = { lt:"&lt;", le:"≤", gt:"&gt;", ge:"≥" };
  const relS = e => e && e.rel ? RELS[e.rel] : "=";
  const relH = e => e && e.rel ? RELH[e.rel] : "=";
  const eqH = e => `${sideH(e.L)}<span class="op">${relH(e)}</span>${sideH(e.R)}`;
  /* plain text (to compare questions, and for Your own) */
  function absTermT(t){
    if(t.t === "n") return numT(qab(t.c));
    if(t.t === "x"){ const a = qab(t.c); return (a.d === 1 ? (a.n === 1 ? "" : a.n) : useDec(a) ? decS(a) : `${a.n === 1 ? "" : a.n}`) + FMT.v + (a.d > 1 && !useDec(a) ? `/${a.d}` : ""); }
    const k = Math.abs(t.k.n);
    if(t.t === "b") return `${k === 1 ? "" : k}(${sideT(t.in)})`;
    return `${k === 1 ? (t.top.length > 1 ? "(" + sideT(t.top) + ")" : sideT(t.top)) : k + "(" + sideT(t.top) + ")"}/${t.d}`;
  }
  const sideT = ts => ts.map((t, i) => i ? (negT(t) ? " − " : " + ") + absTermT(t) : (negT(t) ? "−" : "") + absTermT(t)).join("");
  const eqT = e => `${sideT(e.L)} ${relS(e)} ${sideT(e.R)}`;
  /* board tokens: a string (letters are drawn italic), { fr:[a, b] }, { frt:[[top], [bottom]] } */
  function absNumK(r){ const a = qab(r); return a.d === 1 ? [String(a.n)] : useDec(a) ? [decS(a)] : [{ fr:[String(a.n), String(a.d)] }]; }
  function absTermK(t){
    if(t.t === "n") return absNumK(t.c);
    if(t.t === "x"){ const a = qab(t.c), l = FMT.v; if(a.d === 1) return [(a.n === 1 ? "" : a.n) + l]; if(useDec(a)) return [decS(a) + l]; return [{ frt:[[(a.n === 1 ? "" : a.n) + l], [String(a.d)]] }]; }
    const k = Math.abs(t.k.n);
    if(t.t === "b") return [`${k === 1 ? "" : k}(`, ...sideK(t.in), ")"];
    return [{ frt:[k === 1 ? sideK(t.top) : [`${k}(`, ...sideK(t.top), ")"], [String(t.d)]] }];
  }
  /* a side as chunks (one a term), so each term's place on the board is known */
  const sideChunks = ts => ts.map((t, i) => ({ op:i ? (negT(t) ? " − " : " + ") : (negT(t) ? "−" : ""), toks:absTermK(t) }));
  const sideK = ts => sideChunks(ts).flatMap(c => c.op ? [c.op, ...c.toks] : c.toks);

  /* a move, written for a pill and for the words */
  function moveT(mv){
    if(mv.k === "add"){ const neg = qv(mv.v) < 0, a = qab(mv.v); return (neg ? "−" : "+") + (mv.x ? (a.d === 1 ? (a.n === 1 ? "" : a.n) : numT(a)) + FMT.v : numT(a)); }
    if(mv.k === "mul" || mv.k === "lcd") return "×" + (qv(mv.v) < 0 ? `(${numT(mv.v)})` : numT(mv.v));
    if(mv.k === "div") return "÷" + (qv(mv.v) < 0 ? `(${numT(mv.v)})` : numT(mv.v));
    return mv.k === "exp" ? "expand" : mv.k === "col" ? "collect" : "swap";
  }
  const moveH = mv => itH(moveT(mv));
  function moveSay(mv){
    const a = qab(mv.v || ONE), what = mv.x ? (a.d === 1 && a.n === 1 ? "" : numT(a)) + FMT.v : numT(a);
    switch(mv.k){
      case "add": return qv(mv.v) < 0 ? `Take ${itH(what)} from both sides` : `Add ${itH(what)} to both sides`;
      case "mul": return `Multiply both sides by ${itH(numT(mv.v))}`;
      case "div": return `Divide both sides by ${itH(numT(mv.v))}`;
      case "lcd": return `Multiply every term by ${numT(mv.v)}`;
      case "exp": return "Expand the brackets";
      case "col": return "Collect like terms";
      case "swap": return "Swap the sides";
    }
    return "";
  }
  /* the first equation with a number in place of the letter: tokens and HTML, and its value */
  function subTermK(t, xv){
    const xs = xv.d === 1 && xv.n >= 0 ? String(xv.n) : null;
    const xk = xs ? [xs] : xv.d === 1 ? [`(${numT(xv)})`] : [{ fr:[(xv.n < 0 ? "−" : "") + Math.abs(xv.n), String(xv.d)] }];
    if(t.t === "n") return absNumK(t.c);
    if(t.t === "x"){ const a = qab(t.c); if(a.d === 1) return a.n === 1 ? xk : [a.n + " × ", ...xk]; return [{ frt:[[(a.n === 1 ? "" : a.n + " × "), ...xk], [String(a.d)]] }]; }
    const inner = ts => ts.flatMap((u, i) => [i ? (negT(u) ? " − " : " + ") : (negT(u) ? "−" : ""), ...subTermK({ t:u.t, c:qab(u.c) }, xv)]).filter(s => s !== "");
    const k = Math.abs(t.k.n);
    if(t.t === "b") return [`${k === 1 ? "" : k}(`, ...inner(t.in), ")"];
    return [{ frt:[k === 1 ? inner(t.top) : [`${k}(`, ...inner(t.top), ")"], [String(t.d)]] }];
  }
  const subSideK = (ts, xv) => ts.flatMap((t, i) => { const o = i ? (negT(t) ? " − " : " + ") : (negT(t) ? "−" : ""); return o ? [o, ...subTermK(t, xv)] : subTermK(t, xv); });
  function subTermH(t, xv){
    const xh = xv.d === 1 && xv.n >= 0 ? String(xv.n) : xv.d === 1 ? `(${numT(xv)})` : `(${numH(xv)})`;
    if(t.t === "n") return absNumH(t.c);
    if(t.t === "x"){ const a = qab(t.c); if(a.d === 1) return a.n === 1 ? xh : `${a.n} × ${xh}`; return FR((a.n === 1 ? "" : a.n + " × ") + xh, String(a.d)); }
    const inner = ts => ts.map((u, i) => (i ? `<span class="op">${negT(u) ? "−" : "+"}</span>` : (negT(u) ? "−" : "")) + subTermH({ t:u.t, c:qab(u.c) }, xv)).join("");
    const k = Math.abs(t.k.n);
    if(t.t === "b") return `${k === 1 ? "" : k}(${inner(t.in)})`;
    return FR(k === 1 ? inner(t.top) : `${k}(${inner(t.top)})`, String(t.d));
  }
  const subSideH = (ts, xv) => ts.map((t, i) => (i ? `<span class="op">${negT(t) ? "−" : "+"}</span>` : (negT(t) ? "−" : "")) + subTermH(t, xv)).join("");

  /* ---------------- new questions ---------------- */
  const KINDS = {
    1:[["two", "Two steps"], ["neg", "A negative x-term"], ["brk", "Brackets"], ["both", "x on both sides"], ["bbrk", "Brackets, x on both sides"], ["always", "Always or never true"], ["mix", "A mix"]],
    2:[["over", "x over a number"], ["one", "One fraction"], ["cross", "A fraction each side"], ["two", "Two fractions"], ["mix", "A mix"]],
    3:[["words", "Word problems"], ["formula", "Formulas"], ["mix", "A mix"]],
    4:[["two", "Two steps"], ["neg", "A negative x-term (turn the sign)"], ["brk", "Brackets"], ["both", "x on both sides"], ["frac", "A fraction"], ["mix", "A mix"]],
    5:[["one", "One step"], ["two", "Two steps"], ["frac", "Fractions (the subject on the bottom too)"], ["pow", "Squares and square roots"], ["twice", "The subject twice"], ["mix", "A mix"]]
  };
  const SHORT = { two:"Two steps", neg:"Negative x-term", brk:"Brackets", both:"x on both sides", bbrk:"Brackets, both sides", always:"Always or never", over:"x over a number", one:"One fraction",
    cross:"A fraction each side", two2:"Two fractions", words:"Word problem", formula:"Formula", frac:"A fraction", one1:"One step", pow:"Squares and roots", twice:"The subject twice" };
  const nz = (a, b) => { let v = 0; while(v === 0) v = rnd(a, b); return v; };
  const sgnR = (a, b) => (Math.random() < .5 ? -1 : 1) * rnd(a, b);
  /* the answer: whole numbers above 0, some negative, or some fractions too */
  function pickX(set, lo, hi){
    lo = lo || 1; hi = hi || 12;
    if(set.ans !== "pos" && Math.random() < .3) return -rnd(1, Math.min(9, hi));
    return rnd(lo, hi);
  }
  const wantFrac = set => set.ans === "frac" && Math.random() < .35;
  function make1(kind, set){
    const x = pickX(set);
    if(kind === "two"){
      const a = rnd(2, 9);
      let xv = Q(x);
      if(wantFrac(set)){ let p = 0; while(p === 0 || p % a === 0) p = sgnR(1, 3 * a); xv = Q(p, a); }
      const b = sgnR(1, 15), c = qa(qm(Q(a), xv), Q(b));
      const r = Math.random();
      if(r < .6) return { eq:{ L:[X(a), N(b)], R:[N(c)] } };
      if(r < .78 && b > 0) return { eq:{ L:[N(b), X(a)], R:[N(c)] } };
      return { eq:{ L:[N(c)], R:[X(a), N(b)] } };
    }
    if(kind === "neg"){
      const a = rnd(2, 9), b = rnd(8, 40), c = b - a * x;
      return Math.random() < .7 ? { eq:{ L:[N(b), X(-a)], R:[N(c)] } } : { eq:{ L:[X(-a), N(b)], R:[N(c)] } };
    }
    if(kind === "brk"){
      const a = rnd(2, 6); let b = 0; while(b === 0 || x + b === 0) b = sgnR(1, 9);
      if(Math.random() < .5){ const c = a * (x + b); return Math.random() < .8 ? { eq:{ L:[B(a, [X(1), N(b)])], R:[N(c)] } } : { eq:{ L:[N(c)], R:[B(a, [X(1), N(b)])] } }; }
      const e = sgnR(1, 12), d = a * (x + b) + e;
      return { eq:{ L:[B(a, [X(1), N(b)]), N(e)], R:[N(d)] } };
    }
    if(kind === "both"){
      let a = rnd(2, 9), c = rnd(2, 9); while(c === a) c = rnd(2, 9);
      const b = sgnR(1, 15), d = a * x + b - c * x;
      if(d === 0) return null;
      return Math.random() < .75 ? { eq:{ L:[X(a), N(b)], R:[X(c), N(d)] } } : { eq:{ L:[N(b), X(a)], R:[N(d), X(c)] } };
    }
    if(kind === "bbrk"){
      let a = rnd(2, 6), c = rnd(2, 6); while(c === a) c = rnd(2, 6);
      const b = sgnR(1, 6);
      if(Math.random() < .5){
        const dd = a * (x + b) - c * x;
        if(dd % c === 0 && dd !== 0){ const d = dd / c; return { eq:{ L:[B(a, [X(1), N(b)])], R:[B(c, [X(1), N(d)])] } }; }
      }
      const e = a * (x + b) - c * x;
      if(e === 0) return null;
      return { eq:{ L:[B(a, [X(1), N(b)])], R:[X(c), N(e)] } };
    }
    /* always or never true */
    const a = rnd(2, 6), b = sgnR(1, 8), never = Math.random() < .5;
    let e = a * b; if(never){ while(e === a * b) e = a * b + sgnR(1, 6); }
    if(Math.random() < .5) return { eq:{ L:[B(a, [X(1), N(b)])], R:[X(a), N(e)] }, always:!never };
    const p = rnd(1, 4);
    return { eq:{ L:[B(a, [X(1), N(b)]), X(p)], R:[X(a + p), N(e)] }, always:!never };
  }
  function make2(kind, set){
    const x0 = () => pickX(set);
    if(kind === "over"){
      const a = rnd(2, 6), m = pickX(set, 1, 9), x = a * m, b = sgnR(1, 12), c = m + b;
      if(Math.random() < .3){ const p = rnd(2, 5), q = rnd(2, 7); if(p % q === 0) return null; const mm = pickX(set, 1, 6), xx = q * mm; return { eq:{ L:[F(1, [X(p)], q)], R:[N(p * mm)] }, xv:xx }; }
      return Math.random() < .8 ? { eq:{ L:[F(1, [X(1)], a), N(b)], R:[N(c)] }, xv:x } : { eq:{ L:[N(c)], R:[F(1, [X(1)], a), N(b)] }, xv:x };
    }
    if(kind === "one"){
      const a = rnd(2, 7), x = x0(), r = Math.random();
      if(r < .4){ const m = x + rnd(-4, 6); const b = a * m - x; if(b === 0 || Math.abs(b) > 15) return null; return { eq:{ L:[F(1, [X(1), N(b)], a)], R:[N(m)] } }; }
      if(r < .7){ const p = rnd(2, 5); if(p % a === 0) return null; const m = rnd(1, 9); const b = a * m - p * x; if(b === 0 || Math.abs(b) > 20) return null; return { eq:{ L:[F(1, [X(p), N(b)], a)], R:[N(m)] } }; }
      const m = x + rnd(-3, 5), b = a * m - x, e = sgnR(1, 9); if(b === 0 || Math.abs(b) > 15) return null;
      return { eq:{ L:[F(1, [X(1), N(b)], a), N(e)], R:[N(m + e)] } };
    }
    if(kind === "cross"){
      let b = rnd(2, 6), d = rnd(2, 6); while(d === b) d = rnd(2, 6);
      if(Math.random() < .35){
        const m = pickX(set, 1, 6), x = b * m, k = d * m - x; if(k === 0 || Math.abs(k) > 18) return null;
        return { eq:{ L:[F(1, [X(1)], b)], R:[F(1, [X(1), N(k)], d)] } };
      }
      const m = sgnR(1, 6), x = x0(), a = b * m - x, c = d * m - x;
      if(a === 0 || c === 0 || Math.abs(a) > 15 || Math.abs(c) > 15) return null;
      return { eq:{ L:[F(1, [X(1), N(a)], b)], R:[F(1, [X(1), N(c)], d)] } };
    }
    /* two fractions */
    let b = rnd(2, 6), d = rnd(2, 6); while(d === b) d = rnd(2, 6);
    const r = Math.random();
    if(r < .35){ const L = lcm(b, d), m = pickX(set, 1, 4), x = L * m, c = x / b + x / d; return { eq:{ L:[F(1, [X(1)], b), F(1, [X(1)], d)], R:[N(c)] } }; }
    const x = x0(), m1 = rnd(-2, 6), m2 = rnd(-2, 6), a = b * m1 - x, c = d * m2 - x;
    if(a === 0 || c === 0 || Math.abs(a) > 14 || Math.abs(c) > 14) return null;
    if(r < .7) return { eq:{ L:[F(1, [X(1), N(a)], b), F(1, [X(1), N(c)], d)], R:[N(m1 + m2)] } };
    return { eq:{ L:[F(1, [X(1), N(a)], b), F(-1, [X(1), N(c)], d)], R:[N(m1 - m2)] } };
  }

  /* ---------------- inequalities (tab 4): the same kinds of equation with < ≤ > ≥ ----------------
     A negative x-term or a negative bracket means × or ÷ by a negative on the way, so the sign turns round. */
  const RELK = ["lt", "le", "gt", "ge"];
  function make4(kind, set){
    const rel = pick(RELK), x = pickX(set, 1, 10);
    let xv = Q(x);
    if(kind === "two"){
      const a = rnd(2, 9);
      if(wantFrac(set)){ let p = 0; while(p === 0 || p % a === 0) p = sgnR(1, 3 * a); xv = Q(p, a); }
      const b = sgnR(1, 15), c = qa(qm(Q(a), xv), Q(b)), r = Math.random();
      if(r < .62) return { eq:{ L:[X(a), N(b)], R:[N(c)], rel } };
      if(r < .78 && b > 0) return { eq:{ L:[N(b), X(a)], R:[N(c)], rel } };
      return { eq:{ L:[N(c)], R:[X(a), N(b)], rel } };
    }
    if(kind === "neg"){
      const r = Math.random();
      if(r < .2){ const b = rnd(2, 20), c = b - x; return { eq:{ L:[N(b), X(-1)], R:[N(c)], rel } }; }
      const a = rnd(2, 9), b = rnd(4, 30), c = b - a * x;
      return r < .7 ? { eq:{ L:[N(b), X(-a)], R:[N(c)], rel } } : { eq:{ L:[X(-a), N(b)], R:[N(c)], rel } };
    }
    if(kind === "brk"){
      const a = rnd(2, 6) * (Math.random() < .45 ? -1 : 1); let b = 0; while(b === 0 || x + b === 0) b = sgnR(1, 8);
      if(Math.random() < .6) return { eq:{ L:[B(a, [X(1), N(b)])], R:[N(a * (x + b))], rel } };
      const e = sgnR(1, 10);
      return { eq:{ L:[B(a, [X(1), N(b)]), N(e)], R:[N(a * (x + b) + e)], rel } };
    }
    if(kind === "both"){
      let a = rnd(2, 9), c = rnd(2, 9); while(c === a) c = rnd(2, 9);
      const b = sgnR(1, 15), d = a * x + b - c * x;
      if(d === 0) return null;
      return Math.random() < .75 ? { eq:{ L:[X(a), N(b)], R:[X(c), N(d)], rel } } : { eq:{ L:[N(b), X(a)], R:[N(d), X(c)], rel } };
    }
    /* a fraction: x over a number, a binomial over a number, or minus x over a number */
    const r = Math.random(), a = rnd(2, 6);
    if(r < .4){ const m = pickX(set, 1, 8), b = sgnR(1, 10); return { eq:{ L:[F(1, [X(1)], a), N(b)], R:[N(m + b)], rel }, xv:a * m }; }
    if(r < .72){ const m = rnd(1, 9), b = a * m - x; if(b === 0 || Math.abs(b) > 15) return null; return { eq:{ L:[F(1, [X(1), N(b)], a)], R:[N(m)], rel } }; }
    const m = pickX(set, 1, 6), b = sgnR(1, 10);
    return { eq:{ L:[F(-1, [X(1)], a), N(b)], R:[N(b - m)], rel } };
  }

  /* ---------------- word problems: a story, a bar model, an equation ----------------
     A bar model is a list of parts (each a list of segments: x, a number, or s·x) laid end to end, with a total. */
  const NAMES = [["Ava", "Ben"], ["Mia", "Sam"], ["Zoe", "Leo"], ["Ivy", "Max"], ["Ella", "Noah"], ["Ruby", "Jack"]];
  const STORIES = {
    consec(){
      const x = rnd(8, 40), s = 3 * x + 3;
      return { text:`Three whole numbers in a row add to ${s}. What are they?`, let:"the smallest number", eq:{ L:[X(1), B(1, [X(1), N(1)]), B(1, [X(1), N(2)])], R:[N(s)] },
        bars:{ parts:[{ lab:"1st", segs:[{ k:"x" }] }, { lab:"2nd", segs:[{ k:"x" }, { k:"n", v:1 }] }, { lab:"3rd", segs:[{ k:"x" }, { k:"n", v:2 }] }], total:s },
        ans:v => `The numbers are ${v}, ${v + 1} and ${v + 2}.`, check:v => `${v} + ${v + 1} + ${v + 2} = ${s}`, x };
    },
    think(){
      const a = rnd(3, 6), x = rnd(4, 15), b = rnd(3, 3 * x - 2), c = a * x - b;
      return { text:`I think of a number. I multiply it by ${a}, then take away ${b}. The answer is ${c}. What was my number?`, let:"my number", eq:{ L:[X(a), N(-b)], R:[N(c)] },
        bars:{ parts:[{ lab:"", segs:Array.from({ length:a }, () => ({ k:"x" })) }], take:b, total:c },
        ans:v => `My number was ${v}.`, check:v => `${a} × ${v} − ${b} = ${c}`, x };
    },
    thinkB(){
      const a = rnd(3, 5), x = rnd(2, 12), b = rnd(2, 9), c = a * (x + b);
      return { text:`I think of a number. I add ${b}, then multiply by ${a}. The answer is ${c}. What was my number?`, let:"my number", eq:{ L:[B(a, [X(1), N(b)])], R:[N(c)] },
        bars:{ parts:Array.from({ length:a }, () => ({ lab:"", segs:[{ k:"x" }, { k:"n", v:b }] })), total:c },
        ans:v => `My number was ${v}.`, check:v => `${a} × (${v} + ${b}) = ${c}`, x };
    },
    ages(){
      const [p, q] = pick(NAMES), k = rnd(2, 4), x = rnd(4, 14), s = (k + 1) * x;
      return { text:`${p} is ${word(k)} times as old as ${q}. Their ages add to ${s}. How old is each of them?`, let:`${q}'s age`, eq:{ L:[X(1), X(k)], R:[N(s)] },
        bars:{ parts:[{ lab:q, segs:[{ k:"x" }] }, { lab:p, segs:Array.from({ length:k }, () => ({ k:"x" })) }], total:s },
        ans:v => `${q} is ${v} and ${p} is ${k * v}.`, check:v => `${v} + ${k * v} = ${s}`, x };
    },
    share(){
      const [p, q] = pick(NAMES), x = rnd(5, 60), d = rnd(4, 30), s = 2 * x + d;
      return { text:`${p} and ${q} share $${s}. ${p} gets $${d} more than ${q}. How much does each get?`, let:`${q}'s share, in dollars`, eq:{ L:[X(1), B(1, [X(1), N(d)])], R:[N(s)] },
        bars:{ parts:[{ lab:q, segs:[{ k:"x" }] }, { lab:p, segs:[{ k:"x" }, { k:"n", v:d }] }], total:s, unit:"$" },
        ans:v => `${q} gets $${v} and ${p} gets $${v + d}.`, check:v => `${v} + ${v + d} = ${s}`, x };
    },
    perim(){
      const x = rnd(3, 15), d = rnd(2, 9), P = 4 * x + 2 * d;
      return { text:`A rectangle is ${d} cm longer than it is wide. Its perimeter is ${P} cm. How wide is it?`, let:"the width, in cm", eq:{ L:[X(2), B(2, [X(1), N(d)])], R:[N(P)] },
        bars:{ parts:[{ lab:"width", segs:[{ k:"x" }] }, { lab:"length", segs:[{ k:"x" }, { k:"n", v:d }] }, { lab:"width", segs:[{ k:"x" }] }, { lab:"length", segs:[{ k:"x" }, { k:"n", v:d }] }], total:P, unit:"cm" },
        ans:v => `It is ${v} cm wide (and ${v + d} cm long).`, check:v => `2 × ${v} + 2 × ${v + d} = ${P}`, x };
    },
    fee(){
      const f = 5 * rnd(4, 12), w = rnd(8, 25), x = rnd(4, 15), t = f + w * x;
      return { text:`A gym charges a $${f} joining fee and $${w} a week. Mia paid $${t} altogether. How many weeks was that?`, let:"the number of weeks", eq:{ L:[N(f), X(w)], R:[N(t)] },
        bars:{ parts:[{ lab:"joining fee", segs:[{ k:"n", v:f }] }, { lab:"the weeks", segs:[{ k:"xs", s:w }] }], total:t, unit:"$" },
        ans:v => `${v} weeks.`, check:v => `${f} + ${w} × ${v} = ${t}`, x };
    },
    tickets(){
      const x = rnd(6, 20), d = rnd(3, 12), na = rnd(2, 3), nc = rnd(2, 4), t = na * (x + d) + nc * x;
      return { text:`An adult ticket costs $${d} more than a child's ticket. ${cap(word(na))} adult and ${word(nc)} child tickets cost $${t}. How much is a child's ticket?`, let:"the price of a child's ticket, in dollars",
        eq:{ L:[B(na, [X(1), N(d)]), X(nc)], R:[N(t)] },
        bars:{ parts:Array.from({ length:na }, () => ({ lab:"adult", segs:[{ k:"x" }, { k:"n", v:d }] })).concat(Array.from({ length:nc }, () => ({ lab:"child", segs:[{ k:"x" }] }))), total:t, unit:"$" },
        ans:v => `A child's ticket is $${v} (an adult's is $${v + d}).`, check:v => `${na} × ${v + d} + ${nc} × ${v} = ${t}`, x };
    },
    plans(){
      const x = rnd(3, 12), p = rnd(3, 8), q = p + rnd(2, 6), b = 5 * rnd(1, 6), a = b + (q - p) * x;
      return { text:`Bike hire A costs $${a} plus $${p} a day. Bike hire B costs $${b} plus $${q} a day. After how many days do they cost the same?`, let:"the number of days",
        eq:{ L:[N(a), X(p)], R:[N(b), X(q)] },
        bars:{ rows:[{ lab:"A", segs:[{ k:"n", v:a }, { k:"xs", s:p }] }, { lab:"B", segs:[{ k:"n", v:b }, { k:"xs", s:q }] }], unit:"$" },
        ans:v => `After ${v} days (both cost $${a + p * v}).`, check:v => `${a} + ${p} × ${v} = ${b} + ${q} × ${v} = ${a + p * v}`, x };
    }
  };
  const STORY_KEYS = Object.keys(STORIES);

  /* ---------------- formulas: put the numbers in, then solve for the letter that is left ----------------
     A formula piece list: a string (letters drawn italic) or { fr:[top, bottom] }. */
  const FORMULAS = {
    vuat(){
      const u = rnd(0, 20), a = rnd(2, 9), t = rnd(2, 10), v = u + a * t, w = pick(["a", "u", "t"]);
      const f = { L:["v"], R:["u + at"] };
      if(w === "a") return { f, given:`v = ${v}, u = ${u}, t = ${t}`, letter:"a", sub:{ L:[`${v}`], R:[`${u} + a × ${t}`] }, eq:{ L:[N(v)], R:[N(u), X(t)] }, x:a, unit:"m/s²", what:"the acceleration", check:x => `${u} + ${x} × ${t} = ${v}` };
      if(w === "u") return { f, given:`v = ${v}, a = ${a}, t = ${t}`, letter:"u", sub:{ L:[`${v}`], R:[`u + ${a} × ${t}`] }, eq:{ L:[N(v)], R:[X(1), N(a * t)] }, x:u, unit:"m/s", what:"the starting speed", check:x => `${x} + ${a} × ${t} = ${v}` };
      return { f, given:`v = ${v}, u = ${u}, a = ${a}`, letter:"t", sub:{ L:[`${v}`], R:[`${u} + ${a} × t`] }, eq:{ L:[N(v)], R:[N(u), X(a)] }, x:t, unit:"s", what:"the time", check:x => `${u} + ${a} × ${x} = ${v}` };
    },
    perim(){
      const l = rnd(6, 20), w = rnd(2, l - 1), P = 2 * (l + w);
      return { f:{ L:["P"], R:["2(l + w)"] }, given:`P = ${P}, l = ${l}`, letter:"w", sub:{ L:[`${P}`], R:[`2(${l} + w)`] }, tidy:false, eq:{ L:[N(P)], R:[B(2, [N(l), X(1)])] }, x:w, unit:"cm", what:"the width", check:x => `2(${l} + ${x}) = ${P}` };
    },
    trap(){
      let a = rnd(2, 12), b = rnd(2, 14); if((a + b) % 2) b++;
      const h = rnd(2, 10), A = (a + b) / 2 * h;
      return { f:{ L:["A"], R:[{ fr:["1", "2"] }, "(a + b)h"] }, given:`A = ${A}, a = ${a}, b = ${b}`, letter:"h", sub:{ L:[`${A}`], R:[{ fr:["1", "2"] }, `(${a} + ${b}) × h`] }, eq:{ L:[N(A)], R:[X((a + b) / 2)] }, x:h, unit:"cm", what:"the height", check:x => `½ × (${a} + ${b}) × ${x} = ${A}` };
    },
    temp(){
      const C = 5 * rnd(1, 8), Fv = 9 * C / 5 + 32;
      return { f:{ L:["F"], R:["1.8C + 32"] }, given:`F = ${Fv}`, letter:"C", sub:{ L:[`${Fv}`], R:["1.8 × C + 32"] }, eq:{ L:[N(Fv)], R:[X(Q(9, 5)), N(32)] }, dec:true, x:C, unit:"°C", what:"the temperature", check:x => `1.8 × ${x} + 32 = ${Fv}` };
    },
    tempF(){
      const C = 5 * rnd(1, 8), Fv = 9 * C / 5 + 32;
      return { f:{ L:["C"], R:[{ frt:["5(F − 32)", "9"] }] }, given:`C = ${C}`, letter:"F", sub:{ L:[`${C}`], R:[{ frt:["5(F − 32)", "9"] }] }, tidy:false, eq:{ L:[N(C)], R:[F(5, [X(1), N(-32)], 9)] }, x:Fv, unit:"°F", what:"the temperature", check:x => `5 × (${x} − 32) ÷ 9 = ${C}` };
    },
    line(){
      const m = rnd(2, 7), c = sgnR(1, 12), x = rnd(1, 10), y = m * x + c;
      return { f:{ L:["y"], R:["mx + c"] }, given:`y = ${y}, m = ${m}, c = ${c}`, letter:"x", sub:{ L:[`${y}`], R:[`${m} × x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`] }, eq:{ L:[N(y)], R:[X(m), N(c)] }, x, unit:"", what:"the x-coordinate of the point", check:v => `${m} × ${v} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${y}` };
    },
    interest(){
      const P = 1000 * rnd(1, 9), Nn = rnd(2, 6), R = pick([2, 3, 4, 5, 6, 8, 10]), I = P * R * Nn / 100;
      return { f:{ L:["I"], R:["PRN"] }, given:`I = ${I}, P = ${P}, N = ${Nn}`, letter:"R", sub:{ L:[`${I}`], R:[`${P} × R × ${Nn}`] }, eq:{ L:[N(I)], R:[X(P * Nn)] }, dec:true, x:Q(R, 100), unit:"", pct:true, what:"the interest rate", check:x => `${P} × ${decS(x)} × ${Nn} = ${I}` };
    },
    dist(){
      const u = rnd(1, 10), v = u + 2 * rnd(1, 8), t = rnd(2, 12), s = (u + v) / 2 * t;
      return { f:{ L:["s"], R:[{ fr:["1", "2"] }, "(u + v)t"] }, given:`s = ${s}, u = ${u}, v = ${v}`, letter:"t", sub:{ L:[`${s}`], R:[{ fr:["1", "2"] }, `(${u} + ${v}) × t`] }, eq:{ L:[N(s)], R:[X((u + v) / 2)] }, x:t, unit:"s", what:"the time", check:x => `½ × (${u} + ${v}) × ${x} = ${s}` };
    },
    perim2(){
      const w = rnd(2, 12), l = w + rnd(1, 15), P = 2 * l + 2 * w;
      return { f:{ L:["P"], R:["2l + 2w"] }, given:`P = ${P}, w = ${w}`, letter:"l", sub:{ L:[`${P}`], R:[`2l + 2 × ${w}`] }, eq:{ L:[N(P)], R:[X(2), N(2 * w)] }, x:l, unit:"cm", what:"the length", check:x => `2 × ${x} + 2 × ${w} = ${P}` };
    }
  };
  const FORMULA_KEYS = Object.keys(FORMULAS);
  const tidyNeeded = f => f.tidy !== false;

  function makeQ(set, tab, kind){
    for(let i = 0; i < 60; i++){
      let q = null;
      if(tab === 1){
        const k = kind === "mix" ? wpick([["two", 20], ["neg", 14], ["brk", 24], ["both", 22], ["bbrk", 14], ["always", 6]]) : kind;
        const r = make1(k, set); if(!r) continue;
        q = { tab:1, kind:k, eq:r.eq, v:"x" };
      } else if(tab === 2){
        const k = kind === "mix" ? wpick([["over", 22], ["one", 28], ["cross", 22], ["two", 28]]) : kind;
        const r = make2(k, set); if(!r) continue;
        q = { tab:2, kind:k, eq:r.eq, v:"x" };
      } else if(tab === 5){
        const k = kind === "mix" ? wpick([["one", 10], ["two", 30], ["frac", 24], ["pow", 22], ["twice", 14]]) : kind;
        q = makeLit(k); if(!q) continue;
      } else if(tab === 4){
        const k = kind === "mix" ? wpick([["two", 22], ["neg", 26], ["brk", 20], ["both", 18], ["frac", 14]]) : kind;
        const r = make4(k, set); if(!r) continue;
        q = { tab:4, kind:k, eq:r.eq, v:"x" };
      } else {
        const k = kind === "mix" ? (Math.random() < .55 ? "words" : "formula") : kind;
        if(k === "words"){ const sid = pick(STORY_KEYS); const st = STORIES[sid](); q = { tab:3, kind:"words", sid, st, eq:st.eq, v:"x" }; }
        else { const fid = pick(FORMULA_KEYS); const fo = FORMULAS[fid](); q = { tab:3, kind:"formula", fid, fo, eq:fo.eq, v:fo.letter, dec:!!fo.dec }; }
      }
      if(q && okQ(q).ok) return q;
    }
    return DEFAULTQ[tab]();
  }
  /* a question is fine when the working ends, every number stays readable and the answer is what was asked for */
  function okQ(q){
    if(q.tab === 5) return litOk(q);
    const P = pathOf(q.eq, null);
    if(!P.ok) return { ok:false, why:"long" };
    const set = solveSet(q.eq);
    if(q.kind === "always"){ if(!set.all && !set.none) return { ok:false, why:"notAlways" }; }
    else if(!set.x) return { ok:false, why:set.all ? "all" : "none" };
    if(q.tab === 4 && (!q.eq.rel || !solved(P.lines[P.lines.length - 1]))) return { ok:false, why:"broken" };
    if(P.moves.length > 9) return { ok:false, why:"long" };
    let big = false;
    P.lines.forEach(e => e.L.concat(e.R).forEach(function walk(t){ const cs = t.t === "b" ? [t.k] : t.t === "f" ? [t.k] : [t.c]; cs.forEach(c => { if(Math.abs(c.n) > (q.tab === 3 ? 99999 : 999) || c.d > 60) big = true; }); if(t.in) t.in.forEach(walk); if(t.top) t.top.forEach(walk); }));
    if(big) return { ok:false, why:"big" };
    if(set.x && Math.abs(qv(set.x)) > 60) return { ok:false, why:"big" };
    /* every line of the working has the same answer (an inequality: the same run of numbers) */
    if(q.eq.rel ? !P.lines.every(e => sameSet(solveSet(e), set)) : set.x && !P.lines.every(e => trueAt(e, set.x))) return { ok:false, why:"broken" };
    if(eqH(q.eq).length > 900) return { ok:false, why:"long" };
    return { ok:true };
  }
  function derive(q){
    if(q.tab === 5) return litDerive(q);
    FMT.v = q.v || "x"; FMT.dec = !!q.dec;
    const set = solveSet(q.eq), P = pathOf(q.eq, null);
    /* "many paths, one answer": the best other way (no fractions on the way if there is such a way) */
    let alt = null, best = 1e9;
    if(set.x){
      for(let i = 0; i < P.lines.length - 1; i++){
        altMoves(P.lines[i]).forEach(m => {
          const ch = {}; for(let j = 0; j < i; j++) ch[j] = P.moves[j]; ch[i] = m;
          const A = pathOf(q.eq, ch), end = A.lines[A.lines.length - 1];
          if(!A.ok || !solved(end) || !sameSet(solveSet(end), set) || A.moves.length > P.moves.length + 3) return;
          const fr = A.lines.some(e => e.L.concat(e.R).some(t => (t.t === "n" || t.t === "x") && t.c.d > 1));
          if(fr && !(q.tab === 1 && (q.kind === "two" || q.kind === "neg" || q.kind === "own"))) return;
          /* an inequality: the best other way is the one that turns the sign when the plan doesn't, or avoids it when the plan does */
          const turn = q.tab === 4 && negMoves(P) !== negMoves(A) ? -3 : 0;
          const sc = (fr ? 4 : 0) + Math.abs(A.moves.length - P.moves.length) + i * .5 + turn;
          if(sc < best){ best = sc; alt = { at:i, mv:m, path:A, fr }; }
        });
      }
    }
    return { set, x0:set.x || null, plan:P, alt };
  }
  const negMoves = P => P.moves.some(isFlip);
  const DEFAULTQ = {
    1:() => ({ tab:1, kind:"two", eq:{ L:[X(3), N(4)], R:[N(19)] }, v:"x" }),
    2:() => ({ tab:2, kind:"two", eq:{ L:[F(1, [X(1), N(2)], 3), F(1, [X(1), N(1)], 4)], R:[N(5)] }, v:"x" }),
    3:() => { const st = { text:"Three whole numbers in a row add to 72. What are they?", let:"the smallest number", eq:{ L:[X(1), B(1, [X(1), N(1)]), B(1, [X(1), N(2)])], R:[N(72)] },
      bars:{ parts:[{ lab:"1st", segs:[{ k:"x" }] }, { lab:"2nd", segs:[{ k:"x" }, { k:"n", v:1 }] }, { lab:"3rd", segs:[{ k:"x" }, { k:"n", v:2 }] }], total:72 },
      ans:v => `The numbers are ${v}, ${v + 1} and ${v + 2}.`, check:v => `${v} + ${v + 1} + ${v + 2} = 72`, x:23 };
      return { tab:3, kind:"words", sid:"consec", st, eq:st.eq, v:"x" }; },
    4:() => ({ tab:4, kind:"neg", eq:{ L:[N(15), X(-3)], R:[N(6)], rel:"ge" }, v:"x" }),
    5:() => ({ tab:5, kind:"two", id:"vua", s:"a", v:"a", eq:LITF.vua, f:"v = u + at", env:{ u:PQ(Q(4)), a:PQ(Q(5)), t:PQ(Q(3)), v:PQ(Q(19)) }, ctx:VUAT, dec:false, pos:false })
  };

  /* ---------------- tab 5: change the subject of a formula (literal equations) ----------------
     A side of a formula is a tree:
       { t:"n", q, pk }            a number q × π^pk (π is a number here, not a letter)
       { t:"v", s }                a letter
       { t:"s", ts:[{ g, e }] }    a sum: g = 1 adds e, g = −1 takes it away
       { t:"m", fs:[…] }           a product: its number (if any) first, then the other factors in the order written
       { t:"d", n, d }             a fraction n over d
       { t:"w", b }                b squared
       { t:"r", a }                the square root of a
     A formula is { L, R }. A move is { k:"lsub", e, g } (take g × e from both sides: g = −1 adds e), { k:"lmul", e },
     { k:"ldiv", e }, { k:"lsq" } (square both sides), { k:"lrt" } (square root both sides), { k:"lfac" } (take the
     subject out as a factor: a rewrite), { k:"lswap" }. The numbers twin is the same working with a number in place
     of every letter but the subject: it is worked out, where the letters can't be. */
  const Ln = (q, pk) => ({ t:"n", q:toQ(q), pk:pk || 0 });
  const Lv = s => ({ t:"v", s });
  const Ls = ts => ({ t:"s", ts });
  const Lm = fs => ({ t:"m", fs });
  const Ld = (n, d) => ({ t:"d", n, d });
  const Lw = b => ({ t:"w", b });
  const Lr = a => ({ t:"r", a });
  const lkids = e => e.t === "s" ? e.ts.map(t => t.e) : e.t === "m" ? e.fs : e.t === "d" ? [e.n, e.d] : e.t === "w" ? [e.b] : e.t === "r" ? [e.a] : [];
  const lhas = (e, s) => e.t === "v" ? e.s === s : lkids(e).some(k => lhas(k, s));
  const lcount = (e, s) => e.t === "v" ? (e.s === s ? 1 : 0) : lkids(e).reduce((a, k) => a + lcount(k, s), 0);
  function lletters(e, out){ out = out || []; if(e.t === "v"){ if(!out.includes(e.s)) out.push(e.s); } else lkids(e).forEach(k => lletters(k, out)); return out; }
  /* a key for comparing two trees */
  function lkey(e){
    switch(e.t){
      case "n": return `${e.q.n}/${e.q.d}p${e.pk}`;
      case "v": return e.s;
      case "s": return "S(" + e.ts.map(t => (t.g > 0 ? "+" : "-") + lkey(t.e)).join("") + ")";
      case "m": return "M(" + e.fs.map(lkey).join("*") + ")";
      case "d": return "D(" + lkey(e.n) + "|" + lkey(e.d) + ")";
      case "w": return "W(" + lkey(e.b) + ")";
      case "r": return "R(" + lkey(e.a) + ")";
    }
    return "?";
  }
  /* numbers with π: { q, pk } */
  const PQ = (q, pk) => ({ q, pk:pk || 0 });
  const pqMul = (a, b) => PQ(qm(a.q, b.q), a.pk + b.pk);
  const pqDiv = (a, b) => qz(b.q) ? null : PQ(qdv(a.q, b.q), a.pk - b.pk);
  const isqrt = n => { if(n < 0) return null; const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };
  const qsqrt = q => { const a = isqrt(q.n), b = isqrt(q.d); return a == null || b == null ? null : Q(a, b); };
  /* the number in front of a term (if any) */
  const lcoef = e => e.t === "n" ? PQ(e.q, e.pk) : e.t === "m" && e.fs[0].t === "n" ? PQ(e.fs[0].q, e.fs[0].pk) : null;
  function lneg(e){
    if(e.t === "n") return Ln(qng(e.q), e.pk);
    if(e.t === "m" && e.fs[0].t === "n"){ const c = Ln(qng(e.fs[0].q), e.fs[0].pk), rest = e.fs.slice(1); return c.pk === 0 && qeq(c.q, ONE) ? (rest.length === 1 ? rest[0] : Lm(rest)) : Lm([c].concat(rest)); }
    return Lm([Ln(-1)].concat(e.t === "m" ? e.fs : [e]));
  }
  /* written the usual way: sums flattened and their numbers joined, a product's numbers multiplied into one in front */
  function lnorm(e){
    switch(e.t){
      case "n": case "v": return e;
      case "s": {
        let ts = [];
        e.ts.forEach(t => { const x = lnorm(t.e); if(x.t === "s") x.ts.forEach(u => ts.push({ g:t.g * u.g, e:u.e })); else ts.push({ g:t.g, e:x }); });
        ts = ts.map(t => { const c = lcoef(t.e); return c && c.q.n < 0 ? { g:-t.g, e:lneg(t.e) } : t; });
        /* numbers with the same power of π join; the first one keeps its place */
        const out = [], at = {};
        ts.forEach(t => {
          if(t.e.t === "n"){
            const k = "p" + t.e.pk, v = t.g < 0 ? qng(t.e.q) : t.e.q;
            if(at[k] != null){ const o = out[at[k]], sum = qa(o.g < 0 ? qng(o.e.q) : o.e.q, v); out[at[k]] = { g:sum.n < 0 ? -1 : 1, e:Ln(qab(sum), t.e.pk) }; }
            else { at[k] = out.length; out.push({ g:v.n < 0 ? -1 : 1, e:Ln(qab(v), t.e.pk) }); }
          } else out.push(t);
        });
        const keep = out.filter(t => !(t.e.t === "n" && qz(t.e.q)));
        if(!keep.length) return Ln(0);
        if(keep.length === 1 && keep[0].g === 1) return keep[0].e;
        if(keep.length === 1 && keep[0].e.t === "n") return Ln(qng(keep[0].e.q), keep[0].e.pk);
        return Ls(keep);
      }
      case "m": {
        let c = PQ(ONE, 0); const fs = [];
        e.fs.forEach(f => { const x = lnorm(f); if(x.t === "n") c = pqMul(c, PQ(x.q, x.pk)); else if(x.t === "m") x.fs.forEach(y => { if(y.t === "n") c = pqMul(c, PQ(y.q, y.pk)); else fs.push(y); }); else fs.push(x); });
        if(qz(c.q)) return Ln(0);
        if(!fs.length) return Ln(c.q, c.pk);
        const one = qeq(c.q, ONE) && c.pk === 0;
        if(one && fs.length === 1) return fs[0];
        return Lm(one ? fs : [Ln(c.q, c.pk)].concat(fs));
      }
      case "d": {
        const n = lnorm(e.n), d = lnorm(e.d);
        if(d.t === "n" && d.pk === 0 && qeq(d.q, ONE)) return n;
        if(n.t === "n" && d.t === "n" && !qz(d.q)) return Ln(qdv(n.q, d.q), n.pk - d.pk);
        if(lkey(n) === lkey(d)) return Ln(1);
        return Ld(n, d);
      }
      case "w": { const b = lnorm(e.b); if(b.t === "n") return Ln(qm(b.q, b.q), 2 * b.pk); if(b.t === "r") return b.a; return Lw(b); }
      case "r": { const a = lnorm(e.a); if(a.t === "n" && a.pk % 2 === 0 && a.q.n >= 0){ const r = qsqrt(a.q); if(r) return Ln(r, a.pk / 2); } if(a.t === "w") return a.b; return Lr(a); }
    }
    return e;
  }
  const ltermsOf = X => X.t === "s" ? X.ts.slice() : [{ g:1, e:X }];
  const lfacsOf = X => X.t === "m" ? X.fs.slice() : [X];
  /* take the factors fb out of the factors fa (numbers divide the number in front): the rest, or null */
  function lcancel(fa, fb){
    const out = fa.slice();
    for(const f of fb){
      if(f.t === "n"){
        const i = out.findIndex(x => x.t === "n");
        if(i < 0) return null;
        const r = PQ(qdv(out[i].q, f.q), out[i].pk - f.pk);
        if(r.pk < 0 || !(isInt(r.q) || qeq(r.q, ONE))) return null;
        out.splice(i, 1, Ln(r.q, r.pk));
      } else {
        const k = lkey(f), i = out.findIndex(x => lkey(x) === k);
        if(i < 0) return null;
        out.splice(i, 1);
      }
    }
    return out;
  }
  /* the moves, on one side */
  function lsideSub(X, e, g){
    const ts = ltermsOf(X), k = lkey(lnorm(e)), i = ts.findIndex(t => t.g === g && lkey(t.e) === k);
    if(i >= 0){ ts.splice(i, 1); return ts.length ? lnorm(Ls(ts)) : Ln(0); }
    return lnorm(Ls(ts.concat([{ g:-g, e }])));
  }
  function lsideMul(X, e){
    e = lnorm(e);
    if(X.t === "d"){
      if(lkey(X.d) === lkey(e)) return X.n;
      const r = lcancel(lfacsOf(X.d), lfacsOf(e));
      if(r) return lnorm(r.length ? Ld(X.n, Lm(r)) : X.n);
      return lnorm(Ld(Lm(lfacsOf(X.n).concat(lfacsOf(e))), X.d));
    }
    if(X.t === "s") return lnorm(Lm([e, X]));
    return lnorm(Lm(lfacsOf(X).concat(lfacsOf(e))));
  }
  function lsideDiv(X, e){
    e = lnorm(e);
    if(X.t === "d") return lnorm(Ld(X.n, Lm(lfacsOf(X.d).concat(lfacsOf(e)))));
    const r = X.t === "s" ? null : lcancel(lfacsOf(X), lfacsOf(e));
    if(r) return lnorm(r.length ? Lm(r) : Ln(1));
    return lnorm(Ld(X, e));
  }
  const lsideSq = X => X.t === "r" ? X.a : lnorm(Lw(X));
  const lsideRt = X => X.t === "w" ? X.b : lnorm(Lr(X));
  /* the subject in every term of a sum, once each: take it out as a factor (x(a − c)) */
  function lsideFac(X, s){
    const cs = [];
    for(const t of ltermsOf(X)){
      const fs = lfacsOf(t.e), i = fs.findIndex(f => f.t === "v" && f.s === s);
      if(i < 0 || lcount(t.e, s) !== 1) return null;
      const rest = fs.filter((f, j) => j !== i);
      cs.push({ g:t.g, e:rest.length ? lnorm(Lm(rest)) : Ln(1) });
    }
    return Lm([Lv(s), lnorm(Ls(cs))]);
  }
  function lapply(eq, mv, s){
    if(mv.k === "lswap") return { L:eq.R, R:eq.L };
    if(mv.k === "lfac"){ const o = { L:eq.L, R:eq.R }, sd = lhas(eq.L, s) ? "L" : "R"; o[sd] = lsideFac(eq[sd], s) || eq[sd]; return o; }
    const f = X => mv.k === "lsub" ? lsideSub(X, mv.e, mv.g) : mv.k === "lmul" ? lsideMul(X, mv.e) : mv.k === "ldiv" ? lsideDiv(X, mv.e) : mv.k === "lsq" ? lsideSq(X) : mv.k === "lrt" ? lsideRt(X) : X;
    return { L:f(eq.L), R:f(eq.R) };
  }
  const lsolved = (eq, s) => eq.L.t === "v" && eq.L.s === s && !lhas(eq.R, s);
  /* the next move: undo what was done to the subject, last thing first */
  function lplan(eq, s, dec){
    const inL = lhas(eq.L, s), inR = lhas(eq.R, s);
    if(!inL && !inR) return null;
    if(lsolved(eq, s)) return null;
    if(inR && !inL && eq.R.t === "v") return { k:"lswap" };
    if(inL && inR){
      /* the subject on both sides: take its terms from the right */
      const t = ltermsOf(eq.R).find(t => lhas(t.e, s));
      return t && lcount(t.e, s) === 1 ? { k:"lsub", e:t.e, g:t.g } : null;
    }
    const S0 = inL ? eq.L : eq.R;
    if(lcount(S0, s) > 1){
      if(S0.t !== "s") return null;
      const o = S0.ts.find(t => !lhas(t.e, s));
      if(o) return { k:"lsub", e:o.e, g:o.g };
      return lsideFac(S0, s) ? { k:"lfac" } : null;
    }
    switch(S0.t){
      case "s": {
        const sub = S0.ts.find(t => lhas(t.e, s));
        if(sub.g < 0) return { k:"lsub", e:sub.e, g:-1 };
        const o = S0.ts.find(t => !lhas(t.e, s));
        return { k:"lsub", e:o.e, g:o.g };
      }
      case "m": {
        const c = lcoef(S0);
        /* ½bh: × 2 first (but 1.8C is divided by 1.8 when the formula is written in decimals) */
        if(c && c.q.d > 1 && !(dec && isTermDec(c.q) && c.pk === 0)) return { k:"lmul", e:Ln(c.q.d) };
        const others = S0.fs.filter(f => !lhas(f, s));
        return others.length ? { k:"ldiv", e:lnorm(Lm(others)) } : null;
      }
      case "d": return { k:"lmul", e:S0.d };
      case "w": return { k:"lrt" };
      case "r": return { k:"lsq" };
    }
    return null;
  }
  function lpath(eq, s, dec){
    const lines = [eq], moves = [];
    let cur = eq;
    for(let i = 0; i < 12; i++){
      const mv = lplan(cur, s, dec);
      if(!mv) return { lines, moves, ok:lsolved(cur, s) };
      const nx = lapply(cur, mv, s);
      if(lkey(nx.L) === lkey(cur.L) && lkey(nx.R) === lkey(cur.R)) return { lines, moves, ok:false };
      moves.push(mv); lines.push(nx); cur = nx;
    }
    return { lines, moves, ok:false };
  }
  /* exact value (a number with π): null when it can't be worked out exactly */
  function lval(e, env){
    switch(e.t){
      case "n": return PQ(e.q, e.pk);
      case "v": return env[e.s] || null;
      case "s": {
        let acc = PQ(ZERO, 0);
        for(const t of e.ts){
          const v = lval(t.e, env); if(!v) return null;
          const sv = PQ(t.g < 0 ? qng(v.q) : v.q, v.pk);
          if(qz(sv.q)) continue;
          if(qz(acc.q)){ acc = sv; continue; }
          if(acc.pk !== sv.pk) return null;
          acc = PQ(qa(acc.q, sv.q), acc.pk);
        }
        return acc;
      }
      case "m": { let acc = PQ(ONE, 0); for(const f of e.fs){ const v = lval(f, env); if(!v) return null; acc = pqMul(acc, v); } return acc; }
      case "d": { const a = lval(e.n, env), b = lval(e.d, env); return a && b ? pqDiv(a, b) : null; }
      case "w": { const b = lval(e.b, env); return b ? PQ(qm(b.q, b.q), 2 * b.pk) : null; }
      case "r": { const a = lval(e.a, env); if(!a || a.pk % 2 || a.q.n < 0) return null; const r = qsqrt(a.q); return r ? PQ(r, a.pk / 2) : null; }
    }
    return null;
  }
  const pqEq = (a, b) => !!a && !!b && qeq(a.q, b.q) && (qz(a.q) || a.pk === b.pk);
  /* a value as a plain decimal (π as 3.14159…) */
  function lfloat(e, env){
    switch(e.t){
      case "n": return qv(e.q) * Math.pow(Math.PI, e.pk);
      case "v": return env[e.s];
      case "s": return e.ts.reduce((a, t) => a + t.g * lfloat(t.e, env), 0);
      case "m": return e.fs.reduce((a, f) => a * lfloat(f, env), 1);
      case "d": return lfloat(e.n, env) / lfloat(e.d, env);
      case "w": { const b = lfloat(e.b, env); return b * b; }
      case "r": return Math.sqrt(lfloat(e.a, env));
    }
    return NaN;
  }
  const pqF = v => qv(v.q) * Math.pow(Math.PI, v.pk);
  /* the numbers twin: every part without the subject worked out */
  function lfold(e, env, s){
    if(!lhas(e, s)){ const v = lval(e, env); return v ? Ln(v.q, v.pk) : e; }
    switch(e.t){
      case "v": return e;
      case "s": return lnorm(Ls(e.ts.map(t => ({ g:t.g, e:lfold(t.e, env, s) }))));
      case "m": return lnorm(Lm(e.fs.map(f => lfold(f, env, s))));
      case "d": return lnorm(Ld(lfold(e.n, env, s), lfold(e.d, env, s)));
      case "w": return lnorm(Lw(lfold(e.b, env, s)));
      case "r": return lnorm(Lr(lfold(e.a, env, s)));
    }
    return e;
  }

  /* ---------------- writing a formula: board tokens, HTML and plain text ----------------
     o: { s (the subject), sc (its colour on the board), env (numbers put in for letters: shown, not worked out), dec } */
  function lnumAbsK(q, pk, o){
    const a = qab(q), pi = pk === 0 ? [] : pk === 1 ? ["π"] : ["π", { sup:String(pk) }];
    if(pk > 0 && qeq(a, ONE)) return pi;
    const body = a.d === 1 ? [String(a.n)] : (o && o.dec && isTermDec(a)) ? [decS(a)] : [{ fr:[String(a.n), String(a.d)] }];
    return body.concat(pi);
  }
  function lnumK(q, pk, o){
    const sg = q.n < 0 ? ["−"] : [];
    if(pk < 0) return sg.concat([{ frt:[lnumAbsK(q, 0, o), lnumAbsK(ONE, -pk, o)] }]);
    return sg.concat(lnumAbsK(q, pk, o));
  }
  const lsubOf = (s, o) => o && o.env && s !== o.s && o.env[s] ? o.env[s] : null;
  function lK(e, o){
    o = o || {};
    switch(e.t){
      case "n": return lnumK(e.q, e.pk, o);
      case "v": {
        const v = lsubOf(e.s, o);
        if(v) return v.q.n < 0 ? ["(", ...lnumK(v.q, v.pk, o), ")"] : lnumK(v.q, v.pk, o);
        return e.s === o.s && o.sc ? [{ t:e.s, c:o.sc }] : [e.s];
      }
      case "s": {
        const out = [];
        e.ts.forEach((t, i) => { if(i) out.push(t.g < 0 ? " − " : " + "); else if(t.g < 0) out.push("−"); out.push(...(t.e.t === "s" ? ["(", ...lK(t.e, o), ")"] : lK(t.e, o))); });
        return out;
      }
      case "m": {
        const out = []; let started = false;
        e.fs.forEach((f, i) => {
          if(i === 0 && f.t === "n"){
            if(f.q.n < 0) out.push("−");
            if(!(f.pk === 0 && qeq(qab(f.q), ONE))){ out.push(...lnumAbsK(f.q, f.pk, o)); started = true; }
            return;
          }
          const lead = f.t === "w" ? f.b : f;
          const num = f.t === "n" || (lead.t === "v" && !!lsubOf(lead.s, o));
          if(started && num) out.push(" × ");
          out.push(...(f.t === "s" ? ["(", ...lK(f, o), ")"] : lK(f, o)));
          started = true;
        });
        return out;
      }
      case "d": return [{ frt:[lK(e.n, o), lK(e.d, o)] }];
      case "w": {
        const b = e.b, simple = (b.t === "v" && !(lsubOf(b.s, o) && lsubOf(b.s, o).q.n < 0)) || (b.t === "n" && b.q.n >= 0 && b.q.d === 1 && b.pk === 0);
        return (simple ? lK(b, o) : ["(", ...lK(b, o), ")"]).concat([{ sup:"2" }]);
      }
      case "r": return [{ radt:lK(e.a, o) }];
    }
    return [];
  }
  function lnumAbsH(q, pk, o){
    const a = qab(q), pi = pk === 0 ? "" : pk === 1 ? "π" : `π<sup>${pk}</sup>`;
    if(pk > 0 && qeq(a, ONE)) return pi;
    return (a.d === 1 ? String(a.n) : (o && o.dec && isTermDec(a)) ? decS(a) : FR(String(a.n), String(a.d))) + pi;
  }
  const lnumH = (q, pk, o) => pk < 0 ? (q.n < 0 ? "−" : "") + FR(lnumAbsH(q, 0, o), lnumAbsH(ONE, -pk, o)) : (q.n < 0 ? "−" : "") + lnumAbsH(q, pk, o);
  /* a radical is drawn, not typed: a tick and the radicand's own top border */
  const RTH = inner => `<span class="rt"><svg class="rts" viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.8 12.2 3.4 10.6 6.4 19.2 11.6 .4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><span class="rti">${inner}</span></span>`;
  function lH(e, o){
    o = o || {};
    switch(e.t){
      case "n": return lnumH(e.q, e.pk, o);
      case "v": {
        const v = lsubOf(e.s, o);
        if(v) return v.q.n < 0 ? `(${lnumH(v.q, v.pk, o)})` : lnumH(v.q, v.pk, o);
        return e.s === o.s ? `<i class="lv sbj">${e.s}</i>` : LV(e.s);
      }
      case "s": return e.ts.map((t, i) => (i ? `<span class="op">${t.g < 0 ? "−" : "+"}</span>` : t.g < 0 ? "−" : "") + (t.e.t === "s" ? `(${lH(t.e, o)})` : lH(t.e, o))).join("");
      case "m": {
        let out = "", started = false;
        e.fs.forEach((f, i) => {
          if(i === 0 && f.t === "n"){ if(f.q.n < 0) out += "−"; if(!(f.pk === 0 && qeq(qab(f.q), ONE))){ out += lnumAbsH(f.q, f.pk, o); started = true; } return; }
          const lead = f.t === "w" ? f.b : f, num = f.t === "n" || (lead.t === "v" && !!lsubOf(lead.s, o));
          if(started && num) out += `<span class="op">×</span>`;
          out += f.t === "s" ? `(${lH(f, o)})` : lH(f, o);
          started = true;
        });
        return out;
      }
      case "d": return FR(lH(e.n, o), lH(e.d, o));
      case "w": { const b = e.b, simple = (b.t === "v" && !(lsubOf(b.s, o) && lsubOf(b.s, o).q.n < 0)) || (b.t === "n" && b.q.n >= 0 && b.q.d === 1 && b.pk === 0); return (simple ? lH(b, o) : `(${lH(b, o)})`) + "<sup>2</sup>"; }
      case "r": return RTH(lH(e.a, o));
    }
    return "";
  }
  /* plain text: (v − u)/t, √(A/π), r² */
  function lT(e, o){
    o = o || {};
    const wrap = x => (x.t === "s" || x.t === "m" || x.t === "d") ? `(${lT(x, o)})` : lT(x, o);
    switch(e.t){
      case "n": { const a = qab(e.q), b = a.d === 1 ? String(a.n) : (o.dec && isTermDec(a)) ? decS(a) : `${a.n}/${a.d}`; return (e.q.n < 0 ? "−" : "") + (e.pk > 0 && qeq(a, ONE) ? "" : b) + (e.pk === 1 ? "π" : e.pk > 1 ? "π^" + e.pk : e.pk < 0 ? "/π" : ""); }
      case "v": { const v = lsubOf(e.s, o); return v ? lT(Ln(v.q, v.pk), o) : e.s; }
      case "s": return e.ts.map((t, i) => (i ? (t.g < 0 ? " − " : " + ") : t.g < 0 ? "−" : "") + (t.e.t === "s" ? `(${lT(t.e, o)})` : lT(t.e, o))).join("");
      case "m": return e.fs.map((f, i) => { const tx = f.t === "s" || f.t === "d" ? `(${lT(f, o)})` : lT(f, o); return (i && (f.t === "n" || /^[0-9(−]/.test(tx)) && !/^\(/.test(tx) ? " × " : "") + tx; }).join("");
      case "d": return `${wrap(e.n)}/${wrap(e.d)}`;
      case "w": return (e.b.t === "v" || (e.b.t === "n" && e.b.q.n >= 0)) ? lT(e.b, o) + "²" : `(${lT(e.b, o)})²`;
      case "r": return `√(${lT(e.a, o)})`;
    }
    return "";
  }
  /* how tall a written side is (for the board's line spacing) */
  const lTall = e => e.t === "d" ? 2.5 : e.t === "r" ? (lkids(e).some(k => lTallIn(k)) ? 2.75 : 1.7) : lkids(e).some(k => lTallIn(k)) ? 2.5 : e.t === "w" || lkids(e).some(k => k.t === "w") ? 1.6 : 1.42;
  const lTallIn = e => e.t === "d" || lkids(e).some(lTallIn);

  /* ---------------- a move, written down ---------------- */
  const lbrk = e => e.t === "s" ? ["(", ...lK(e, LO()), ")"] : lK(e, LO());
  /* the options for writing (the subject's colour is set by the board) */
  let LCOL = null;
  const LO = extra => Object.assign({ s:FMT.v, sc:LCOL, dec:FMT.dec }, extra || {});
  const lisRewrite = mv => mv.k === "lfac" || mv.k === "lswap";
  function lmoveK(mv, twin){
    switch(mv.k){
      case "lsub": return [mv.g < 0 ? "+" : "−", ...lbrk(mv.e)];
      case "lmul": return ["×", ...lbrk(mv.e)];
      case "ldiv": return ["÷", ...lbrk(mv.e)];
      case "lsq": return ["( )", { sup:"2" }];
      case "lrt": return [{ radt:[" ", { sp:.35 }] }];
      case "lfac": return [{ w:twin ? "collect" : "factorise" }];
      case "lswap": return [{ w:"swap" }];
    }
    return [];
  }
  function lmoveH(mv, twin){
    const b = e => e.t === "s" ? `(${lH(e, LO())})` : lH(e, LO());
    switch(mv.k){
      case "lsub": return (mv.g < 0 ? "+" : "−") + b(mv.e);
      case "lmul": return "×" + b(mv.e);
      case "ldiv": return "÷" + b(mv.e);
      case "lsq": return "( )<sup>2</sup>";
      case "lrt": return RTH("&ensp;");
      case "lfac": return twin ? "collect" : "factorise";
      case "lswap": return "swap";
    }
    return "";
  }
  function lmoveSay(mv){
    const b = e => MX(e.t === "s" ? `(${lH(e, LO())})` : lH(e, LO()));
    switch(mv.k){
      case "lsub": return mv.g < 0 ? `Add ${b(mv.e)} to both sides` : `Take ${b(mv.e)} from both sides`;
      case "lmul": return `Multiply both sides by ${b(mv.e)}`;
      case "ldiv": return `Divide both sides by ${b(mv.e)}`;
      case "lsq": return "Square both sides";
      case "lrt": return "Take the square root of both sides";
      case "lfac": return `Take ${LV(FMT.v)} out as a factor`;
      case "lswap": return "Swap the sides";
    }
    return "";
  }
  /* the build: what the formula does to the subject, in order (undo it last thing first) */
  const lbuildK = mv => mv.k === "lsub" ? [mv.g < 0 ? "−" : "+", ...lbrk(mv.e)] : mv.k === "lmul" ? ["÷", ...lbrk(mv.e)] : mv.k === "ldiv" ? ["×", ...lbrk(mv.e)] : mv.k === "lsq" ? [{ radt:[" ", { sp:.35 }] }] : mv.k === "lrt" ? ["( )", { sup:"2" }] : [];

  /* ---------------- reading a formula: "v = u + at", "A = ½bh", "C = 2πr", "s = d/t", "v = √(2gh)" ---------------- */
  function parseLit(raw){
    let s = String(raw || "").replace(/[−–]/g, "-").replace(/[×·*]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/\s+/g, "");
    s = s.replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/¼/g, "(1/4)").replace(/sqrt/gi, "√").replace(/pi/g, "π");
    if(!s) return { err:"Type a formula, like v = u + at." };
    if((s.match(/=/g) || []).length !== 1) return { err:"Type one = sign, with something on each side." };
    let pos = 0, str = "", dec = false;
    const peek = () => str[pos];
    function num(){ const m = /^\d+(?:\.\d+)?/.exec(str.slice(pos)); if(!m) return null; pos += m[0].length; if(m[0].includes(".")) dec = true; const dp = (m[0].split(".")[1] || "").length; return Q(Math.round(+m[0] * Math.pow(10, dp)), Math.pow(10, dp)); }
    function atom(){
      const c = peek();
      if(c == null) throw "Something is missing at the end.";
      if(c === "("){ pos++; const e = expr(); if(peek() !== ")") throw "A bracket isn't closed."; pos++; return e; }
      if(c === "√"){ pos++; return Lr(factor()); }
      if(c === "π"){ pos++; return Ln(1, 1); }
      if(/[a-zA-Z]/.test(c)){ pos++; return Lv(c); }
      if(/\d/.test(c)){
        const n = num();
        /* 1/2bh: a fraction in front of letters */
        const m = /^\/(\d+)(?=[a-zA-Zπ(√])/.exec(str.slice(pos));
        if(m && isInt(n)){ pos += m[0].length; return Ln(Q(n.n, +m[1])); }
        return Ln(n);
      }
      throw `“${c}” can't go there.`;
    }
    function factor(){
      let a = atom();
      while(peek() === "^"){ pos++; const m = /^\d+/.exec(str.slice(pos)); if(!m || m[0] !== "2") throw "Only squares (²) are used here."; pos += m[0].length; a = Lw(a); }
      return a;
    }
    function group(){
      const fs = [factor()];
      for(;;){
        const c = peek();
        if(c === "*"){ pos++; fs.push(factor()); continue; }
        if(c != null && /[a-zA-Z0-9(√π]/.test(c)){ fs.push(factor()); continue; }
        break;
      }
      return fs.length === 1 ? fs[0] : Lm(fs);
    }
    function term(){
      let a = group();
      while(peek() === "/"){ pos++; a = Ld(a, group()); }
      return a;
    }
    function expr(){
      const ts = []; let first = true;
      for(;;){
        let g = 1;
        if(peek() === "+" || peek() === "-"){ g = peek() === "-" ? -1 : 1; pos++; }
        else if(!first) break;
        ts.push({ g, e:term() });
        first = false;
        if(peek() !== "+" && peek() !== "-") break;
      }
      return ts.length === 1 && ts[0].g === 1 ? ts[0].e : Ls(ts);
    }
    const side = x => { str = x; pos = 0; if(!x) throw "Put something on each side of the = sign."; const e = expr(); if(pos < str.length) throw `“${str[pos]}” can't go there.`; return lnorm(e); };
    try {
      const [a, b] = s.split("=");
      const eq = { L:side(a), R:side(b) };
      return { eq, dec };
    } catch(e){ return { err:typeof e === "string" ? e : "That can't be read as a formula." }; }
  }

  /* ---------------- the formulas (tab 5) ---------------- */
  const VUAT = "{v} is the final speed, {u} the starting speed, {a} the acceleration and {t} the time";
  const LITS = [
    { id:"circC", kind:"one", f:"C = 2πr", s:"r", ctx:"{C} is the circumference of a circle and {r} its radius", gen:() => ({ r:rnd(2, 9) }), out:"C", pos:1 },
    { id:"dst", kind:"one", f:"d = st", s:"t", ctx:"{d} is the distance, {s} the speed and {t} the time", gen:() => ({ s:pick([20, 30, 40, 50, 60, 80, 90]), t:rnd(2, 6) }), out:"d" },
    { id:"fma", kind:"one", f:"F = ma", s:"a", ctx:"{F} is the force, {m} the mass and {a} the acceleration", gen:() => ({ m:rnd(2, 12), a:rnd(2, 9) }), out:"F" },
    { id:"box", kind:"one", f:"V = lwh", s:"h", ctx:"{V} is the volume of a box with length {l}, width {w} and height {h}", gen:() => ({ l:rnd(2, 9), w:rnd(2, 8), h:rnd(2, 9) }), out:"V" },
    { id:"vuu", kind:"one", f:"v = u + at", s:"u", ctx:VUAT, gen:() => ({ u:rnd(2, 20), a:rnd(2, 9), t:rnd(2, 9) }), out:"v" },
    { id:"ymc", kind:"one", f:"y = mx + c", s:"c", ctx:"a straight line: {m} is the gradient and {c} the {y}-intercept", gen:() => ({ m:rnd(2, 9), x:rnd(1, 9), c:rnd(1, 20) }), out:"y" },
    { id:"rect", kind:"one", f:"A = lw", s:"w", ctx:"{A} is the area of a rectangle with length {l} and width {w}", gen:() => ({ l:rnd(3, 12), w:rnd(2, 9) }), out:"A" },
    { id:"sq4", kind:"one", f:"P = 4s", s:"s", ctx:"{P} is the perimeter of a square with side {s}", gen:() => ({ s:rnd(3, 15) }), out:"P" },
    { id:"vua", kind:"two", f:"v = u + at", s:"a", ctx:VUAT, gen:() => ({ u:rnd(2, 20), a:rnd(2, 9), t:rnd(2, 9) }), out:"v" },
    { id:"vut", kind:"two", f:"v = u + at", s:"t", ctx:VUAT, gen:() => ({ u:rnd(2, 20), a:rnd(2, 9), t:rnd(2, 9) }), out:"v" },
    { id:"ymx", kind:"two", f:"y = mx + c", s:"x", ctx:"a straight line: {m} is the gradient and {c} the {y}-intercept", gen:() => ({ m:rnd(2, 9), x:rnd(1, 9), c:rnd(1, 20) }), out:"y" },
    { id:"per", kind:"two", f:"P = 2l + 2w", s:"w", ctx:"{P} is the perimeter of a rectangle with length {l} and width {w}", gen:() => { const w = rnd(2, 9); return { w, l:w + rnd(1, 9) }; }, out:"P" },
    { id:"tri", kind:"two", f:"A = ½bh", s:"h", ctx:"{A} is the area of a triangle with base {b} and height {h}", gen:() => ({ b:2 * rnd(2, 7), h:rnd(2, 12) }), out:"A" },
    { id:"temp", kind:"two", f:"F = 1.8C + 32", s:"C", ctx:"{F} is a temperature in degrees Fahrenheit and {C} the same temperature in degrees Celsius", gen:() => ({ C:5 * rnd(1, 8) }), out:"F", dec:true },
    { id:"pyr", kind:"two", f:"V = ⅓Ah", s:"h", ctx:"{V} is the volume of a pyramid with base area {A} and height {h}", gen:() => ({ A:3 * rnd(2, 9), h:rnd(2, 12) }), out:"V" },
    { id:"per2", kind:"two", f:"P = 2(l + w)", s:"w", ctx:"{P} is the perimeter of a rectangle with length {l} and width {w}", gen:() => { const w = rnd(2, 9); return { w, l:w + rnd(1, 9) }; }, out:"P" },
    { id:"trap", kind:"two", f:"A = ½(a + b)h", s:"h", ctx:"{A} is the area of a trapezium with parallel sides {a} and {b} and height {h}", gen:() => { const a = rnd(2, 9); return { a, b:a + 2 * rnd(1, 4), h:rnd(2, 9) }; }, out:"A" },
    { id:"spd", kind:"frac", f:"s = d/t", s:"t", ctx:"{s} is the speed, {d} the distance and {t} the time", gen:() => { const t = rnd(2, 6), sp = 10 * rnd(2, 9); return { t, d:sp * t }; }, out:"s" },
    { id:"den", kind:"frac", f:"D = m/V", s:"V", ctx:"{D} is the density, {m} the mass and {V} the volume", gen:() => { const V = rnd(2, 9), D = rnd(2, 12); return { V, m:D * V }; }, out:"D" },
    { id:"ohm", kind:"frac", f:"I = V/R", s:"R", ctx:"{I} is the current, {V} the voltage and {R} the resistance", gen:() => { const R = rnd(2, 12), I = rnd(2, 9); return { R, V:I * R }; }, out:"I" },
    { id:"mn2", kind:"frac", f:"m = (a + b)/2", s:"b", ctx:"{m} is the mean of two numbers {a} and {b}", gen:() => { const a = rnd(2, 20); return { a, b:a + 2 * rnd(1, 8) }; }, out:"m" },
    { id:"mn3", kind:"frac", f:"M = (a + b + c)/3", s:"c", ctx:"{M} is the mean of three scores {a}, {b} and {c}", gen:() => { const a = rnd(5, 20), b = rnd(5, 20); let c = rnd(5, 20); while((a + b + c) % 3) c++; return { a, b, c }; }, out:"M" },
    { id:"tmp9", kind:"frac", f:"F = 9C/5 + 32", s:"C", ctx:"{F} is a temperature in degrees Fahrenheit and {C} the same temperature in degrees Celsius", gen:() => ({ C:5 * rnd(1, 8) }), out:"F" },
    { id:"tds", kind:"frac", f:"t = d/s", s:"s", ctx:"{t} is the time, {d} the distance and {s} the speed", gen:() => { const s = 10 * rnd(3, 9), t = rnd(2, 6); return { s, d:s * t }; }, out:"t" },
    { id:"circA", kind:"pow", f:"A = πr²", s:"r", ctx:"{A} is the area of a circle and {r} its radius", gen:() => ({ r:rnd(2, 9) }), out:"A", pos:1 },
    { id:"sqA", kind:"pow", f:"A = s²", s:"s", ctx:"{A} is the area of a square with side {s}", gen:() => ({ s:rnd(3, 15) }), out:"A", pos:1 },
    { id:"ke", kind:"pow", f:"E = ½mv²", s:"v", ctx:"{E} is the energy of a moving object: {m} is its mass and {v} its speed", gen:() => ({ m:2 * rnd(1, 6), v:rnd(2, 10) }), out:"E", pos:1 },
    { id:"pyth", kind:"pow", f:"c² = a² + b²", s:"a", ctx:"Pythagoras' theorem: {c} is the hypotenuse and {a}, {b} the shorter sides", gen:() => { const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25]]); return { a, b, c }; }, pos:1 },
    { id:"fall", kind:"pow", f:"v = √(2gh)", s:"h", ctx:"{v} is the speed of an object dropped from a height {h}, and {g} is the pull of gravity", gen:() => pick([{ g:2, h:4 }, { g:2, h:16 }, { g:2, h:36 }, { g:5, h:10 }, { g:5, h:40 }, { g:10, h:5 }, { g:10, h:20 }, { g:8, h:4 }]), out:"v", pos:1 },
    { id:"vu2", kind:"pow", f:"v² = u² + 2as", s:"u", ctx:"{v} is the final speed, {u} the starting speed, {a} the acceleration and {s} the distance", gen:() => { for(let i = 0; i < 80; i++){ const u = rnd(2, 12), a = rnd(1, 6), s = rnd(1, 12), v2 = u * u + 2 * a * s, v = isqrt(v2); if(v) return { u, a, s, v }; } return null; }, pos:1 },
    { id:"cyl", kind:"pow", f:"V = πr²h", s:"r", ctx:"{V} is the volume of a cylinder with radius {r} and height {h}", gen:() => ({ r:rnd(2, 6), h:rnd(2, 10) }), out:"V", pos:1 },
    { id:"sph", kind:"pow", f:"A = 4πr²", s:"r", ctx:"{A} is the surface area of a sphere with radius {r}", gen:() => ({ r:rnd(2, 9) }), out:"A", pos:1 },
    { id:"tw1", kind:"twice", f:"ax + b = cx + d", s:"x", ctx:"", gen:() => { const c = rnd(2, 6), a = c + rnd(1, 5), x = rnd(2, 9), b = rnd(1, 15); return { a, b, c, x, d:(a - c) * x + b }; } },
    { id:"tw2", kind:"twice", f:"y = ax + bx", s:"x", ctx:"", gen:() => ({ a:rnd(2, 8), b:rnd(2, 8), x:rnd(2, 9) }), out:"y" },
    { id:"tw3", kind:"twice", f:"px − q = rx + s", s:"x", ctx:"", gen:() => { const r = rnd(2, 6), p = r + rnd(1, 5), x = rnd(2, 9), q = rnd(1, Math.max(1, Math.min(15, (p - r) * x - 1))); return { p, q, r, x, s:(p - r) * x - q }; } },
    { id:"tw4", kind:"twice", f:"A = ab + ac", s:"a", ctx:"", gen:() => ({ a:rnd(2, 9), b:rnd(2, 9), c:rnd(2, 9) }), out:"A" }
  ];
  const LITF = {};
  LITS.forEach(c => { const r = parseLit(c.f); LITF[c.id] = r.eq; if(r.dec) c.dec = true; });
  /* the numbers for the twin: every letter, the formula true; null when they don't come out readable */
  function litEnv(eq, gen, out){
    const g = gen(); if(!g) return null;
    const env = {};
    Object.keys(g).forEach(k => { const v = g[k]; env[k] = PQ(typeof v === "number" ? (Number.isInteger(v) ? Q(v) : Q(Math.round(v * 1000), 1000)) : v, 0); });
    if(out){ const other = eq.L.t === "v" && eq.L.s === out ? eq.R : eq.L; const v = lval(other, env); if(!v) return null; env[out] = v; }
    return env;
  }
  const readable = v => !!v && Math.abs(v.q.n) <= 9999 && v.q.d <= 12;
  function makeLit(kind, id){
    const cs = LITS.filter(c => id ? c.id === id : kind === "mix" || c.kind === kind);
    for(let i = 0; i < 40; i++){
      const c = pick(cs), eq = LITF[c.id], env = litEnv(eq, c.gen, c.out);
      if(!env) continue;
      const q = { tab:5, kind:c.kind, id:c.id, s:c.s, v:c.s, eq, env, ctx:c.ctx, dec:!!c.dec, pos:!!c.pos, f:c.f };
      if(litOk(q).ok) return q;
    }
    return null;
  }
  /* a formula is fine when the working ends with the subject on its own, every line is still true for the twin's
     numbers (exactly) and for other numbers (as decimals), and the twin's numbers stay readable */
  function litOk(q){
    const s = q.s, P = lpath(q.eq, s, q.dec);
    if(!P.ok) return { ok:false, why:"broken" };
    if(P.moves.length > 9) return { ok:false, why:"long" };
    if(!lhas(q.eq.L, s) && !lhas(q.eq.R, s)) return { ok:false, why:"none" };
    const ans = P.lines[P.lines.length - 1].R;
    if(q.env){
      for(const e of P.lines){ const a = lval(e.L, q.env), b = lval(e.R, q.env); if(a && b && !pqEq(a, b)) return { ok:false, why:"broken" }; if(!a || !b){ const fa = lfloat(e.L, fl(q.env)), fb = lfloat(e.R, fl(q.env)); if(!(Math.abs(fa - fb) <= 1e-7 * (1 + Math.abs(fa)))) return { ok:false, why:"broken" }; } }
      const av = lval(ans, q.env);
      if(!av || !pqEq(av, q.env[s])) return { ok:false, why:"broken" };
      if(!Object.keys(q.env).every(k => readable(q.env[k]))) return { ok:false, why:"big" };
      for(const e of P.lines){ for(const sd of [e.L, e.R]){ const f = lfold(sd, q.env, s); let bad = false; (function walk(x){ if(x.t === "n" && !readable(PQ(x.q, x.pk))) bad = true; lkids(x).forEach(walk); })(f); if(bad) return { ok:false, why:"big" }; } }
    }
    /* other numbers, as decimals: work the answer out, then every line must balance */
    const ls = lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== s);
    for(let k = 0; k < 6; k++){
      const env = {}; ls.forEach(l => { env[l] = 1.5 + Math.random() * 8; });
      if(q.env){ ls.forEach(l => { env[l] = pqF(q.env[l]) * (.9 + Math.random() * .2); }); }
      env[s] = lfloat(ans, env);
      if(!isFinite(env[s])) continue;
      for(const e of P.lines){ const fa = lfloat(e.L, env), fb = lfloat(e.R, env); if(!isFinite(fa) || !isFinite(fb)) continue; if(Math.abs(fa - fb) > 1e-6 * (1 + Math.abs(fa) + Math.abs(fb))) return { ok:false, why:"broken" }; }
    }
    if(lT(q.eq.L).length + lT(q.eq.R).length > 60) return { ok:false, why:"long" };
    return { ok:true };
  }
  const fl = env => { const o = {}; Object.keys(env).forEach(k => { o[k] = pqF(env[k]); }); return o; };
  function litDerive(q){
    FMT.v = q.s; FMT.dec = !!q.dec;
    const s = q.s, P = lpath(q.eq, s, q.dec);
    const twin = q.env ? P.lines.map(e => ({ L:lfold(e.L, q.env, s), R:lfold(e.R, q.env, s) })) : null;
    const x0 = q.env ? q.env[s].q : ONE, plan = { lines:P.lines, moves:P.moves, ok:P.ok, twin };
    return { set:{ x:x0 }, x0, plan, alt:null, lit:true, mis:litMis(q, plan), rows:q.env ? litRows(q, 3) : null };
  }
  /* the build: valid when every move keeps the subject on one side and undoes one thing done to it */
  function litChain(P, s){
    const L = P.lines, M = P.moves;
    let n = M.length; if(n && M[n - 1].k === "lswap") n--;
    if(n < 1) return null;
    const side = lhas(L[0].L, s) ? "L" : "R";
    for(let j = 0; j <= n; j++){ const e = L[j], other = side === "L" ? e.R : e.L; if(!lhas(e[side], s) || lhas(other, s)) return null; }
    for(let j = 0; j < n; j++){
      const mv = M[j];
      if(!["lsub", "lmul", "ldiv", "lsq", "lrt"].includes(mv.k)) return null;
      if(mv.k === "lsub" && (lhas(mv.e, s) || mv.g < 0)) return null;
      if(mv.k === "lmul" && L[j][side].t === "d" && lhas(L[j][side].d, s)) return null;
    }
    const stages = [];
    for(let j = n; j >= 0; j--) stages.push({ e:L[j][side], mv:j < n ? M[j] : null });
    return { side, stages, n, other:side === "L" ? L[0].R : L[0].L };
  }
  /* the tempting mistake: a term divided alone, a sign kept, a square root forgotten */
  function litMis(q, P, all){
    const s = q.s, L = P.lines, M = P.moves, env = q.env;
    if(!env) return null;
    const otherOf = e => lhas(e.L, s) ? "R" : "L";
    const finish = (line, from, skip) => { let cur = line; for(let j = from; j < M.length; j++){ if(j === skip) continue; cur = lapply(cur, M[j], s); } return cur; };
    const tries = [];
    M.forEach((mv, j) => {
      const e = L[j], od = otherOf(e), O = e[od];
      if(lhas(e.L, s) && lhas(e.R, s)) return;
      if(mv.k === "ldiv" && O.t === "s"){
        const ts = O.ts.slice(), last = ts.pop();
        /* written as it would be: the term over the divisor, not worked out */
        const wrongO = Ls(ltermsOf(lnorm(Ls(ts))).concat([{ g:last.g, e:Ld(last.e, mv.e) }]));
        const nx = lapply(e, mv, s), wl = Object.assign({}, nx); wl[od] = wrongO;
        tries.push({ kind:"one", j, line:wl, end:finish(wl, j + 1), mv });
      }
      if(mv.k === "lsub" && !lhas(mv.e, s)){
        const nx = lapply(e, mv, s), wl = Object.assign({}, nx); wl[od] = lsideSub(O, mv.e, -mv.g);
        tries.push({ kind:"sign", j, line:wl, end:finish(wl, j + 1), mv });
      }
      if(mv.k === "lrt" || mv.k === "lsq"){
        const end = finish(e, j + 1);
        tries.push({ kind:mv.k === "lrt" ? "root" : "square", j, line:e, end, mv });
      }
    });
    const order = ["one", "sign", "root", "square"], out = [];
    tries.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
    for(const t of tries){
      const end = t.end;
      if(!(end.L.t === "v" && end.L.s === s) || lhas(end.R, s)) continue;
      const wv = lfloat(end.R, fl(env)), rv = pqF(env[s]);
      if(!isFinite(wv) || Math.abs(wv - rv) < 1e-6 * (1 + Math.abs(rv))) continue;
      out.push(Object.assign(t, { wv, rv }));
      if(!all) break;
    }
    return all ? out : out[0] || null;
  }
  /* every tempting mistake for this formula (the student quizzes mark them by name) */
  const litMisAll = (q, P) => litMis(q, P, true);
  /* for "formula first or numbers first?": more sets of numbers (all different) */
  function litRows(q, n){
    const c = LITS.find(x => x.id === q.id), rows = [], seen = new Set([JSON.stringify(q.env)]);
    if(!c) return null;
    for(let i = 0; i < 80 && rows.length < n; i++){
      const env = litEnv(LITF[c.id], c.gen, c.out);
      if(!env || !Object.keys(env).every(k => readable(env[k]))) continue;
      const k = JSON.stringify(env); if(seen.has(k)) continue;
      seen.add(k); rows.push(env);
    }
    return rows.length === n ? rows : null;
  }



  /* =====================================================================
     THE QUESTION BEING SHOWN (the student quizzes cut from here to the board)
     ===================================================================== */
  /* the question as plain text (to tell two questions apart) */
  function qText(q){ FMT.v = q.v || "x"; FMT.dec = !!q.dec; if(q.tab === 5) return "lit|" + q.id + "|" + q.s + "|" + lT(q.eq.L) + "=" + lT(q.eq.R) + "|" + (q.env ? Object.keys(q.env).map(k => k + qv(q.env[k].q)).join(",") : ""); return (q.sid || q.fid || "") + "|" + eqT(q.eq); }
  const xv = () => FMT.v;
  const X0 = () => S.R.x0;
  const LINES = () => S.P.lines, MOVES = () => S.P.moves;
  const isAlways = () => !S.R.x0;
  /* the double number line can carry the first few moves (tab 1): how many (−1: no line) */
  let BR = -1, DN = null;
  function sideFits(ts){ return ts.length <= 3 && !ts.some(t => t.t === "f") && mW(sideK(ts), 1) <= 6.4; }
  function dnlPlace(k){
    const L = LINES(), M = MOVES(), x0 = X0();
    /* a rewrite (expand, collect) keeps the point where it is: it only gets a new name */
    const pt = [0]; for(let j = 1; j <= k; j++) pt[j] = isRewrite(M[j - 1]) ? pt[j - 1] : j;
    const vals = []; for(let j = 0; j <= k; j++) vals.push(qv(valAt(L[j].L, x0)));
    let zero = false; for(let j = 0; j < k; j++) if(M[j].k === "div" || M[j].k === "mul") zero = true;
    const all = vals.concat(zero ? [0] : []);
    let lo = Math.min(...all), hi = Math.max(...all);
    const single = pt.every(v => v === 0);
    if(hi - lo < 1e-9){ if(!single) return null; lo -= 1; hi += 1; }
    const u = v => .1 + .8 * (v - lo) / (hi - lo);
    const us = single ? vals.map(() => .5) : vals.map(u);
    const own = [...new Set(pt)].map(j => us[j]).concat(zero ? [u(0)] : []);
    for(let a = 0; a < own.length; a++) for(let b = a + 1; b < own.length; b++) if(Math.abs(own[a] - own[b]) < .19) return null;
    for(let j = 0; j < k; j++){ const mv = M[j]; if((mv.k === "div" || mv.k === "mul") && (!isInt(mv.v) || mv.v.n > 9)) return null; }
    return { us, pt, zero:zero ? u(0) : null, vals };
  }
  function bridgeOf(){
    const q = S.q;
    if(q.tab !== 1 || !S.set.dnl || isAlways()) return -1;
    const L = LINES(), M = MOVES();
    if(!sideFits(L[0].L) || !sideFits(L[0].R)) return -1;
    let k = 0;
    const maxK = Math.min(3, M.length - 1), x0 = qv(X0());
    let moves = 0;
    while(k < maxK && moves < 2){
      const mv = M[k];
      /* a jump of an x-term is drawn the way it really goes, so only when x is positive (taking away goes left) */
      const ok = (mv.k === "add" && (!mv.x || x0 > 0)) || ((mv.k === "div" || mv.k === "mul") && qv(mv.v) > 0) || mv.k === "exp" || mv.k === "col";
      if(!ok) break;
      if(!sideFits(L[k + 1].L) || !sideFits(L[k + 1].R)) break;
      if(!dnlPlace(k + 1)) break;
      if(!isRewrite(mv)) moves++;
      k++;
    }
    return k;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  const story = () => S.q.tab === 3 && S.q.kind === "words";
  const formula = () => S.q.tab === 3 && S.q.kind === "formula";
  const needTidy = () => formula() && S.q.fo.tidy !== false;
  function buildSteps(){
    const q = S.q, ids = q.tab === 5 ? buildSteps5() : ["card"], M = q.tab === 5 ? [] : MOVES(), text = q.tab === 5 ? stepText5 : stepText;
    if(q.tab === 5) return stepsOf(ids, text);
    BR = bridgeOf(); DN = BR >= 0 ? dnlPlace(BR) : null;
    if(q.tab < 3) ids.push(BR >= 0 ? "dnl" : "see");
    else if(q.tab === 4) ids.push("test");
    else if(story()) ids.push("let", "bar", "eq");
    else { ids.push("frm", "sub"); if(needTidy()) ids.push("tidy"); }
    let why = false;
    M.forEach((mv, i) => {
      if(BR >= 0 && i === BR) ids.push("fade");
      if(mv.k === "lcd") ids.push("lcd" + i);
      ids.push("m" + i);
      /* the first time the sign turns round: why (the half-turn) */
      if(q.tab === 4 && S.set.why && !why && isFlip(mv)){ ids.push("why"); why = true; }
    });
    if(S.set.chk) ids.push("check");
    if(S.set.mis && q.tab !== 3 && misOf()) ids.push("mis");
    if(S.set.paths && otherPath()) ids.push("paths");
    ids.push("ans");
    stepsOf(ids, text);
  }
  function stepsOf(ids, text){
    IDX = {}; ids.forEach((id, i) => { IDX[id] = i; });
    ST = ids.map(id => { const t = text(id); t.tip = HIDE("tip:" + id, t.tip); t.t = HIDE("t:" + id, t.t); return Object.assign({ id }, t); });
  }
  const lastStep = () => ST.length - 1;
  function stepA(id, a, b){
    const i = IDX[id]; if(i == null) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;
  /* which move comes next from a step (or −1) */
  function nextMoveAt(k){
    if(S.q && S.q.tab === 5) return -1;
    const a = ST[k], b = ST[k + 1] && ST[k + 1].id === "why" ? ST[k + 2] : ST[k + 1];
    if(!a || !b || /^lcd/.test(a.id) || a.id === "why") return -1;
    const m = /^(?:m|lcd)(\d+)$/.exec(b.id);
    return m ? +m[1] : -1;
  }
  const valH = r => numH(r);
  const valT = r => numT(r);
  const sideNumH = ts => numH(valAt(ts, X0()));
  /* the words for a move: what it undoes, and why */
  function moveTip(i){
    const t = moveTip0(i), L = LINES()[i], mv = MOVES()[i];
    if(!L.rel) return t;
    if(isFlip(mv)) return t + ` <b>${mv.k === "div" ? "Dividing" : "Multiplying"} by a negative turns the sign round</b>: ${MX(relH(L))} becomes ${MX(relH(LINES()[i + 1]))}, or the numbers that make it true would change.`;
    if(mv.k === "swap") return `Write ${LV(xv())} on the left. ${MX(eqH(L))} says the same as ${MX(eqH(LINES()[i + 1]))}: when the sides swap, the sign turns round with them.`;
    return t;
  }
  function moveTip0(i){
    const L = LINES()[i], mv = MOVES()[i], v = xv(), x = LV(v), mine = S.ch[i] != null;
    const pre = mine ? "<b>Your move.</b> " : "";
    const a = mv.v ? qab(mv.v) : ONE;
    const on = BR > i ? (isRewrite(mv) ? " On the line the point stays where it is: it only gets a new name." : " On the line the point moves: the same move on both lines.") : "";
    switch(mv.k){
      case "add":
        if(mv.x){
          const ax = MX(itH((a.d === 1 && a.n === 1 ? "" : numT(a)) + v));
          return pre + (qv(mv.v) < 0 ? `Take ${ax} from both sides: then the ${x}-terms are on one side only.` : `Add ${ax} to both sides: then the ${x}-terms are on one side only.`) + on;
        }
        return pre + (qv(mv.v) < 0 ? `There is + ${MX(numH(a))} with the ${x}-term, so take ${MX(numH(a))} from both sides.` : `There is − ${MX(numH(a))} with the ${x}-term, so add ${MX(numH(a))} to both sides.`) + on;
      case "div": {
        const br = L.L.concat(L.R).some(t => t.t === "b");
        return pre + (br ? `The bracket is multiplied by ${MX(numH(mv.v))}, so divide both sides by ${MX(numH(mv.v))}.` : `${x} is multiplied by ${MX(numH(mv.v))}, so divide both sides by ${MX(numH(mv.v))}.`) + on;
      }
      case "mul": return pre + `${x} is divided by ${MX(numH(mv.v))}, so multiply both sides by ${MX(numH(mv.v))}.` + on;
      case "lcd": return pre + `Multiply <b>every term</b> on both sides by ${MX(numH(mv.v))}. Each bottom divides into ${MX(numH(mv.v))}, so the fractions are gone.`;
      case "exp": return pre + "Multiply each term in the bracket by the number in front. The equation means the same: it is only written another way.";
      case "col": return pre + `Add the ${x}-terms together, and the numbers together. Nothing has changed but how it is written.`;
      case "swap": return pre + `Write ${x} on the left, so it reads ${MX(x + " = …")}. Swapping the sides keeps it true.`;
    }
    return "";
  }
  function stepText(id){
    if(S.q.tab === 5) return stepText5(id);
    const q = S.q, v = xv(), x = LV(v);
    let m;
    if(id === "card") return { t:"The question", tip:"", dur:1500 };
    if(id === "see") return q.tab === 2 ? { t:"Keep it true", tip:`An equation is true for its answer. Clear the fractions first, then every move is done to both sides, so every line stays true.`, dur:1300 }
      : { t:"Keep it true", tip:`An equation is true for its answer. Every move is done to both sides, so every line stays true and has the same answer.`, dur:1300 };
    if(id === "test"){
      const T = testNums(), L0 = LINES()[0], say = k => { const xq = Q(k), l = valAt(L0.L, xq), r = valAt(L0.R, xq), ok = trueAt(L0, xq); return `${x} = ${MX(numH(xq))} gives ${MX(numH(l) + " " + relH(L0) + " " + numH(r))}: ${ok ? "true" : "false"}`; };
      return { t:"Which numbers make it true?", tip:`Try numbers in it. ${say(T.inn)}; ${say(T.out)}. Not one answer this time: a whole run of numbers works. Solving finds where the run starts.`, dur:2200 };
    }
    if(id === "why"){ const W = whyNums(); return { t:"Why the sign turns round", tip:`Take ${MX(W.a + " &lt; " + W.b)}. Multiply both by −1: ${MX("−" + W.a)} and ${MX("−" + W.b)}, and now ${MX("−" + W.a + " &gt; −" + W.b)}. × (−1) is a half-turn of the number line about 0, so the order turns round. ${W.mv.k === "div" ? "÷" : "×"} ${MX("(" + numT(W.mv.v) + ")")} is ${W.mv.k === "div" ? "÷" : "×"} ${MX(numT(qab(W.mv.v)))} (which keeps the order) and × (−1), so the sign must turn round too.`, dur:2800 }; }
    if(id === "dnl") return { t:"One point on the line", tip:`The double number line from Stage 4: ${MX(sideH(LINES()[0].L))} and ${MX(sideH(LINES()[0].R))} are the same point, the left side above and the right side below.`, dur:1500 };
    if(id === "fade") return { t:"Over to the working", tip:BR > 0 ? "The line showed it: the same move on both lines keeps them equal. From here each move is written under both sides instead." :
      "The next move is hard to draw on the line, so from here each move is written under both sides: the same move on both, as on the line.", dur:1500 };
    if((m = /^lcd(\d+)$/.exec(id))){
      const i = +m[1], ds = [...new Set(denomsOf(LINES()[i]))];
      return { t:"The lowest common denominator", tip:`The bottoms are ${listAnd(ds.map(String))}. The smallest number they all divide into is ${MOVES()[i].v.n}.`, dur:1400 };
    }
    if((m = /^m(\d+)$/.exec(id))){ const i = +m[1], mv = MOVES()[i]; return { t:moveSay(mv) + (q.tab === 4 && isFlip(mv) ? ", and turn the sign round" : ""), tip:moveTip(i), dur:q.tab === 4 && isFlip(mv) ? 5200 : mv.k === "lcd" ? 2000 : 1800 }; }
    if(id === "let") return { t:`Let ${x} be …`, tip:`Choose the unknown: let ${x} be ${q.st.let}.`, dur:1300 };
    if(id === "bar") return { t:"Draw it", tip:q.st.bars.rows ? "A bar for each plan: after the right number of days the two bars are the same length." : q.st.bars.take ? "A bar model of the story: what is taken away comes off the end." : "A bar model of the story: the parts add to the total.", dur:1500 };
    if(id === "eq") return { t:"Write the equation", tip:"Read the bars from left to right: they make the equation.", dur:1500 };
    if(id === "frm") return { t:"The formula", tip:`${itH(q.fo.given)}. Find ${LV(q.fo.letter)}, ${q.fo.what.replace(/\bx\b/g, LV("x"))}.`, dur:1300 };
    if(id === "sub") return { t:"Substitute", tip:`Put each number in place of its letter. One letter is left, ${LV(q.fo.letter)}: that is the equation to solve.`, dur:1500 };
    if(id === "tidy") return { t:"Tidy it", tip:`${MX(itH(subStr(q.fo.sub.R)))} is written ${MX(sideH(q.eq.R))}.`, dur:1300 };
    if(id === "check" && q.tab === 4){
      const T = testNums(), b = X0(), L0 = LINES()[0], vb = valAt(L0.L, b), st = strictR(S.R.set.rel);
      return { t:"Still true?", tip:`Put numbers into the first inequality. ${x} = ${MX(numH(b))} makes both sides ${MX(numH(vb))}: it is the boundary, and ${st ? `${relH(L0)} needs more than equal, so it is <b>not</b> included` : `${relH(L0)} allows equal, so it <b>is</b> included`}. ${x} = ${MX(numH(Q(T.inn)))} works; ${x} = ${MX(numH(Q(T.out)))} doesn't.`, dur:2400 };
    }
    if(id === "check"){
      if(isAlways()) return S.R.set.all ? { t:"Still true?", tip:`Try any numbers in the first equation: both sides always come to the same.`, dur:2000 }
        : { t:"Still true?", tip:`Try any numbers in the first equation: the two sides are never equal.`, dur:2000 };
      if(q.tab === 3) return { t:"Still true?", tip:"Put the answer back into the story: it fits.", dur:1800 };
      const L0 = LINES()[0], val = valAt(L0.L, X0());
      return { t:"Still true?", tip:`Put ${x} = ${MX(numH(X0()))} into the first equation: both sides come to ${MX(numH(val))}. Any other number breaks it.`, dur:2200 };
    }
    if(id === "mis"){ const M = misOf(); return { t:"The tempting mistake", tip:M ? M.say : "", dur:1800 }; }
    if(id === "paths" && q.tab === 4){ const O = otherPath(), fa = O && negMoves(O.A), fb = O && negMoves(O.B);
      return { t:"Many paths, one answer", tip:O && fa !== fb ? `One way ${fa ? "divides by a negative and turns the sign round" : "keeps the x-term positive, so the sign never turns"}; the other ${fb ? "divides by a negative and turns the sign" : "moves the x-term so it stays positive, and the sign never turns"}. The same numbers either way.` :
        O && O.mine ? "Your moves and the planned moves: different working, the same numbers. Every line kept it true." : "A different first move: different working, the same numbers. Every line keeps it true.", dur:2000 }; }
    if(id === "paths"){ const O = otherPath(); return { t:"Many paths, one answer", tip:O && O.mine ? "Your moves and the planned moves: different working, the same answer. Every line kept it true." : "A different first move: different working, the same answer. Every line keeps it true.", dur:1800 }; }
    if(id === "ans") return { t:q.tab === 4 ? "Graph the answer" : "The answer", tip:ansTip(), dur:q.tab === 4 ? 1800 : 1300 };
    return { t:"", tip:"", dur:1200 };
  }
  const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const subStr = ps => ps.map(p => typeof p === "string" ? p : p.fr ? p.fr.join("/") : p.frt.join("/")).join(" ");
  function denomsOf(e){ const o = []; e.L.concat(e.R).forEach(t => { if(t.t === "f") o.push(t.d); else if((t.t === "x" || t.t === "n") && t.c.d > 1) o.push(t.c.d); }); return o; }
  function ansTip(){
    const q = S.q, x = LV(xv());
    if(q.tab === 4){
      const st = S.R.set, b = numH(st.x), lt = st.rel === "lt" || st.rel === "le";
      return `${MX(x + " " + RELH[st.rel] + " " + b)}: every number ${lt ? "less than" : "greater than"} ${MX(b)}${strictR(st.rel) ? "" : `, and ${MX(b)} itself`}. ${strictR(st.rel) ? `An <b>open</b> circle at ${MX(b)}: it is not included.` : `A <b>closed</b> circle at ${MX(b)}: it is included.`} The arrow shows the run carries on for ever.`;
    }
    if(isAlways()) return S.R.set.all ? `It ends with a true statement that has no ${x} in it: it is true for <b>every</b> number.` : `It ends with a false statement that has no ${x} in it: <b>no</b> number makes it true.`;
    const xh = MX(`${x} = ${numH(X0())}`);
    if(story()) return `${xh}. ${q.st.ans(qv(X0()))}`;
    if(formula()){ const f = q.fo, v0 = qv(X0()); return f.pct ? `${xh}: the interest rate is ${+(v0 * 100).toFixed(4)}% a year.` : `${xh}: ${f.what.replace(/\bx\b/g, LV("x"))} is ${+v0.toFixed(6)}${f.unit ? " " + f.unit : ""}.`; }
    return `${xh} is the one number that makes the first equation true.`;
  }
  /* the tempting mistake: a move done to one side only, or not to every term */
  function misOf(){
    if(S.q.tab === 4) return misSign();
    const q = S.q, P = S.R.plan, mv = P.moves[0], L0 = P.lines[0], x0 = X0();
    if(!mv || !x0) return null;
    const v = xv(), x = LV(v);
    let wrong = null, say = "", kind = "";
    const xSide = e => lin(e.L).a.n !== 0 ? "L" : "R";
    if(mv.k === "add" || mv.k === "div" || mv.k === "mul"){
      let sd = xSide(L0);
      if(mv.k === "add" && mv.x){ const aL = plainX(L0.L), aR = plainX(L0.R); sd = qeq(qa(aL, mv.v), ZERO) ? "L" : "R"; }
      const one = applyMove(L0, mv);
      wrong = sd === "L" ? { L:one.L, R:L0.R.map(cloneT) } : { L:L0.L.map(cloneT), R:one.R };
      kind = "one"; wrong.sd = sd;
      say = `${moveSay(mv).replace(/ both sides/, sd === "L" ? " the left side only" : " the right side only").replace(/to both sides|from both sides/, "")}: ${MX(eqH(wrong))}. Put ${x} = ${MX(numH(x0))} in and it says ${MX(numH(valAt(wrong.L, x0)) + " = " + numH(valAt(wrong.R, x0)))}: not true any more. A move must be done to both sides.`;
    } else if(mv.k === "exp"){
      const firstOnly = ts => tidyS(ts.flatMap(t => t.t === "b" ? [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT)) : [cloneT(t)]));
      wrong = { L:firstOnly(L0.L), R:firstOnly(L0.R) };
      kind = "exp";
      const b = L0.L.concat(L0.R).find(t => t.t === "b");
      say = `Only the first term was multiplied: ${MX(absTermH(b))} is ${MX(sideH(expandS([b])))}, not ${MX(sideH(firstOnly([b])))}. Put ${x} = ${MX(numH(x0))} in and the two sides aren't equal any more.`;
    } else if(mv.k === "lcd"){
      const fr = ts => tidyS(ts.flatMap(t => t.t === "f" || ((t.t === "x" || t.t === "n") && t.c.d > 1) ? mulTerm(t, mv.v) : [cloneT(t)]));
      wrong = { L:fr(L0.L), R:fr(L0.R) };
      kind = "lcd";
      say = `Only the fractions were multiplied by ${MX(numH(mv.v))}. The whole numbers must be multiplied too, or it isn't the same equation: at ${x} = ${MX(numH(x0))} it says ${MX(numH(valAt(wrong.L, x0)) + " = " + numH(valAt(wrong.R, x0)))}.`;
    } else return null;
    if(eqT(wrong) === eqT(applyMove(L0, mv))) return null;
    if(trueAt(wrong, x0)) return null;
    return { wrong, say, kind, mv };
  }
  /* an inequality's tempting mistake: dividing (or multiplying) by a negative and keeping the sign */
  function misSign(){
    const P = S.R.plan, j = P.moves.findIndex(isFlip);
    if(j < 0 || !S.R.x0) return null;
    const Lj = P.lines[j], mv = P.moves[j], right = P.lines[j + 1], wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:Lj.rel };
    const wset = solveSet(wrong), L0 = P.lines[0];
    /* a number the wrong answer lets in that the first inequality doesn't */
    let t = null;
    for(let d = 1; d <= 8 && t == null; d++) for(const k of [Math.round(qv(S.R.x0)) + d, Math.round(qv(S.R.x0)) - d]) if(t == null && trueAt(wrong, Q(k)) && !trueAt(L0, Q(k))) t = k;
    if(t == null || !wset.x) return null;
    const x = LV(xv()), tq = Q(t), l = valAt(L0.L, tq), r = valAt(L0.R, tq);
    const say = `${moveSay(mv)} and keep the sign: ${MX(eqH(wrong))}. Try ${x} = ${MX(numH(tq))}: it fits ${MX(eqH(wrong))}, but the first inequality says ${MX(numH(l) + " " + relH(L0) + " " + numH(r))}: not true. ${mv.k === "div" ? "Dividing" : "Multiplying"} by a negative turns the sign round.`;
    return { wrong, say, kind:"sign", mv, j, t, right };
  }
  /* numbers to try: one in the run, one out of it (not the boundary) */
  function testNums(){
    const st = S.R.set, b = qv(st.x), lt = st.rel === "lt" || st.rel === "le";
    const below = Math.ceil(b) - 1, above = Math.floor(b) + 1;
    return lt ? { inn:below, out:above } : { inn:above, out:below };
  }
  /* the half-turn: two numbers and where × or ÷ by the negative sends them */
  function whyNums(){
    const mv = MOVES().find(isFlip) || { k:"mul", v:Q(-1) }, k = isInt(mv.v) ? Math.abs(mv.v.n) : 2;
    const a = Math.max(1, Math.min(k, 4)), b = a + 3;
    return { a:String(a), b:String(b), av:a, bv:b, mv };
  }
  /* the second path for "many paths, one answer" */
  function otherPath(){
    if(S.q.tab === 5) return null;
    const P = S.P, R = S.R;
    if(!R.x0) return null;
    const sig = p => p.moves.map(moveT).join(",");
    if(Object.keys(S.ch).length && sig(P) !== sig(R.plan)) return { A:P, B:R.plan, mine:true };
    if(R.alt && sig(R.alt.path) !== sig(P)) return { A:P, B:R.alt.path, mine:false };
    return null;
  }

  /* =====================================================================
     THE WORKING (the side panel): the = signs in one column, each move a pill under both sides
     ===================================================================== */
  let WL = [];
  const pillH = (mv, cls) => `<span class="pl${isRewrite(mv) ? " rw" : ""}${cls ? " " + cls : ""}">${isRewrite(mv) ? moveT(mv) : moveH(mv)}</span>`;
  function changedSides(a, b, mv){
    if(mv.k === "swap") return { L:false, R:false, E:true };
    if(!isRewrite(mv)) return { L:true, R:true };
    return { L:sideT(a.L) !== sideT(b.L), R:sideT(a.R) !== sideT(b.R) };
  }
  function buildWork(){
    if(S.q.tab === 5) return buildWork5();
    const q = S.q, L = LINES(), M = MOVES(), rows = [];
    const eqRow = (s, a, b, e, cls, fl) => rows.push({ s, a, b, cls:cls || "", eq:true, html:`<div class="cL">${sideH(e.L)}</div><div class="cE${fl ? " flipR" : ""}">${relH(e)}</div><div class="cR">${sideH(e.R)}</div>` });
    const strRow = (s, a, b, ps, cls) => rows.push({ s, a, b, cls:cls || "", eq:true, html:`<div class="cL">${fpH(ps.L)}</div><div class="cE">=</div><div class="cR">${fpH(ps.R)}</div>` });
    const note = (s, a, b, h, cls) => rows.push({ s, a, b, cls:cls || "", html:`<div class="wN">${h}</div>` });
    if(story()){ note("let", .3, .9, `Let ${LV(xv())} = ${q.st.let}.`); eqRow("eq", .3, .9, L[0]); }
    else if(formula()){
      strRow("frm", .3, .9, q.fo.f);
      if(needTidy()){ strRow("sub", .3, .9, q.fo.sub); eqRow("tidy", .3, .9, L[0]); }
      else eqRow("sub", .3, .9, L[0]);
    } else eqRow(q.tab === 4 ? "test" : BR >= 0 ? "dnl" : "see", 0, .1, L[0]);
    M.forEach((mv, i) => {
      const c = changedSides(L[i], L[i + 1], mv);
      rows.push({ s:"m" + i, a:.1, b:.45, cls:"mvR", html:`<div class="cL mvR">${c.L ? pillH(mv) : ""}</div><div class="cE mvR">${c.E ? pillH(mv) : ""}</div><div class="cR mvR">${c.R ? pillH(mv) : ""}</div>` });
      eqRow("m" + i, .45, 1, L[i + 1], "", !!L[i].rel && (isFlip(mv) || mv.k === "swap"));
    });
    if(IDX.check != null){
      const x0 = X0(), x = LV(xv());
      if(q.tab === 4){
        const T = testNums(), L0 = L[0], one = k => { const xq = Q(k), ok = trueAt(L0, xq); return `${x} = ${numH(xq)}: ${MX(numH(valAt(L0.L, xq)) + " " + relH(L0) + " " + numH(valAt(L0.R, xq)))} ${ok ? "<b>✓</b>" : "<b class=\"no\">✗</b>"}`; };
        note("check", .2, .8, `Check in the first line. ${x} = ${MX(numH(x0))}: both sides ${MX(numH(valAt(L0.L, x0)))}, the boundary (${strictR(S.R.set.rel) ? "not included" : "included"}).<br>${one(T.inn)} &nbsp; ${one(T.out)}`);
      }
      else if(isAlways()) note("check", .2, .8, CHK().map(c => `${x} = ${numH(c.x)}: ${MX(numH(c.l) + (c.ok ? " = " : " ≠ ") + numH(c.r))}`).join("<br>") + `<br>${S.R.set.all ? "<b>always equal</b>" : "<b>never equal</b>"}`, S.R.set.all ? "" : "bad");
      else if(story()) note("check", .2, .8, `Check: ${MX(itH(q.st.check(qv(x0))))} <b>✓</b>`);
      else if(formula()) note("check", .2, .8, `Check: ${MX(itH(q.fo.check(qv(x0) === Math.round(qv(x0)) ? qv(x0) : x0)))} <b>✓</b>`);
      else {
        const L0 = L[0], rx = lin(L0.R).a.n !== 0, lx = lin(L0.L).a.n !== 0;
        const sd = (ts, has) => has ? MX(subSideH(ts, x0) + " = " + numH(valAt(ts, x0))) : MX(numH(valAt(ts, x0)));
        note("check", .2, .8, `Check ${x} = ${MX(numH(x0))}: ` + (lx && rx ? `${sd(L0.L, true)} and ${sd(L0.R, true)}` : lx ? `${MX(subSideH(L0.L, x0) + " = " + numH(valAt(L0.L, x0)))}` : `${MX(numH(valAt(L0.L, x0)) + " = " + subSideH(L0.R, x0))}`) + ` <b>✓</b>`);
      }
    }
    if(IDX.mis != null){ const Mi = misOf(); if(Mi) note("mis", .3, .8, Mi.kind === "sign" ? `<span class="misC">✗ ${MX(eqH(Mi.wrong))}</span> &nbsp;the sign kept: the numbers changed.` : `<span class="misC">✗ ${MX(eqH(Mi.wrong))}</span> &nbsp;one side only is not a move: it isn't true any more.`.replace("one side only is not a move", Mi.kind === "one" ? "one side only" : Mi.kind === "exp" ? "only the first term" : "only the fractions"), "bad misL"); }
    if(q.tab === 4) note("ans", .3, .9, `<b>${MX(LV(xv()) + " " + RELH[S.R.set.rel] + " " + numH(X0()))}</b>: ${strictR(S.R.set.rel) ? "an open circle" : "a closed circle"} at ${MX(numH(X0()))}, the arrow ${S.R.set.rel === "lt" || S.R.set.rel === "le" ? "to the left" : "to the right"}.`);
    else if(story()) note("ans", .3, .9, `<b>${q.st.ans(qv(X0()))}</b>`);
    else if(formula()) note("ans", .3, .9, `<b>${ansWords()}</b>`);
    else if(isAlways()) note("ans", .3, .9, S.R.set.all ? `<b>True for every number.</b>` : `<b>Never true: no number works.</b>`, S.R.set.all ? "" : "bad");
    WL = rows;
    const inn = $("workIn");
    inn.innerHTML = `<div class="wgrid">${rows.map((r, i) => r.html.replace(/<div class="/g, `<div data-r="${i}" class="${r.cls ? r.cls + " " : ""}`)).join("")}</div>`;
    rows.forEach((r, i) => { r.els = [...inn.querySelectorAll(`[data-r="${i}"]`)]; r.html = HIDE("w:" + r.s, r.html); });
    workFit = "";
  }
  function ansWords(){
    const f = S.q.fo, xh = `${f.letter} = ${numT(X0())}`;
    return f.pct ? `${itH(xh)}: a rate of ${+(qv(X0()) * 100).toFixed(4)}% a year.` : `${itH(xh)}${f.unit ? " " + f.unit : ""}`;
  }
  /* a formula as HTML (strings and fractions) */
  function fpH(ps){ return ps.map(p => typeof p === "string" ? itH(p) : p.fr ? FR(itH(p.fr[0]), itH(p.fr[1])) : FR(itH(p.frt[0]), itH(p.frt[1]))).join(" "); }
  /* the numbers tried for "always or never" */
  function CHK(){
    const L0 = LINES()[0];
    return [0, 1, 5].map(n => { const xq = Q(n), l = valAt(L0.L, xq), r = valAt(L0.R, xq); return { x:xq, l, r, ok:qeq(l, r) }; });
  }
  let workFit = "";
  function fitWork(){
    const col = $("workCol"), inn = $("workIn");
    const big = col.classList.contains("lensOn");
    const key = big + "/" + qKey + "@" + col.clientWidth + "x" + col.clientHeight + "/" + ($("app").dataset.fsz || "s") + "/" + WL.length;
    if(key === workFit) return;
    workFit = key;
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const wIn = Math.max(120, (big ? inn.parentElement.clientWidth - 40 : inn.parentElement.clientWidth) - 6);
    let f = clamp((big ? 46 : 28) * fz, 14, big ? 60 : 36);
    inn.style.setProperty("--wf", f + "px");
    const g = inn.firstElementChild;
    if(!g) return;
    const notes = [...g.querySelectorAll(".wN")];
    notes.forEach(n => { n.style.display = "none"; });
    const need = g.scrollWidth;
    notes.forEach(n => { n.style.display = ""; });
    if(need > wIn && need > 0) f = Math.max(11, f * wIn / need);
    inn.style.setProperty("--wf", f + "px");
    const hNeed = inn.scrollHeight + 24, hRoom = inn.parentElement.clientHeight;
    if(hRoom > 120 && hNeed > hRoom) f = Math.max(11, f * hRoom / hNeed);
    inn.style.setProperty("--wf", f.toFixed(2) + "px");
    notes.forEach(n => { n.style.maxWidth = Math.max(120, wIn) + "px"; });
  }
  function renderWork(){
    fitWork();
    const id = ST[S.step] ? ST[S.step].id : "card", fin = id === "ans", m = introM();
    let cur = -1;
    WL.forEach((r, i) => {
      const a = i === 0 && (r.s === "see" || r.s === "dnl" || r.s === "test") ? (m >= .3 ? 1 : 0) : stepA(r.s, r.a, r.b);
      r.els.forEach(el => { el.style.opacity = a.toFixed(3); el.style.transform = a < 1 ? `translateY(${((1 - a) * 6).toFixed(1)}px)` : ""; });
      if(a > .5 && r.eq) cur = i;
      if(r.s === "mis") r.els.forEach(el => el.classList.toggle("past", IDX.mis != null && S.step > IDX.mis));
    });
    WL.forEach((r, i) => {
      const on = !!r.eq && i === cur;
      r.els.forEach(el => { el.classList.toggle("ansC", !!(fin && on && !isAlways())); el.classList.toggle("cur", !fin && on); });
    });
  }

  /* =====================================================================
     TAB 5: CHANGE THE SUBJECT (the steps, the words and the working)
     ===================================================================== */
  let LCH = null;
  const twinOn = () => !!(S.set.twin && S.q && S.q.env);
  const subj = () => S.q.s;
  /* the letters, in the order the formula has them, without the subject */
  function litLetters(){ const q = S.q; return lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== q.s).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : a < b ? -1 : 1); }
  const envH = () => litLetters().map(l => `${LV(l)} = ${lnumH(S.q.env[l].q, S.q.env[l].pk, LO())}`).join(", ");
  const litE = e => MX(e.t === "s" ? `(${lH(e, LO())})` : lH(e, LO()));
  const litAns = () => { const L = LINES(); return L[L.length - 1].R; };
  const litVal = () => S.q.env[subj()];
  const valH5 = v => lnumH(v.q, v.pk, LO());
  /* a decimal, rounded for words */
  const fx2 = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)).replace("-", "−") : "≈ " + (+v.toFixed(2)).toString().replace("-", "−");
  function buildSteps5(){
    const q = S.q, M = MOVES(), ids = ["card"];
    BR = -1; DN = null;
    LCH = S.set.build ? litChain(S.P, q.s) : null;
    if(LCH) ids.push("build");
    ids.push("start");
    M.forEach((mv, i) => ids.push("m" + i));
    if(S.set.chk && q.env) ids.push("check");
    if(S.set.mis && S.R.mis) ids.push("mis");
    if(S.set.paths && S.R.rows) ids.push("first");
    ids.push("ans");
    return ids;
  }
  function litTip(i){
    const q = S.q, s = q.s, x = LV(s), L = LINES(), mv = MOVES()[i], e0 = L[i], e1 = L[i + 1];
    const sd = lhas(e0.L, s) ? "L" : "R", S0 = e0[sd], E = litE;
    let t = "";
    switch(mv.k){
      case "lsub":
        t = mv.g < 0 ? `${E(mv.e)} is taken away, so add ${E(mv.e)} to both sides.` : lhas(mv.e, s) ? `${x} is on both sides: take ${E(mv.e)} from both sides, so ${x} is on one side only.` :
          lcount(S0, s) > 1 ? `Take ${E(mv.e)} from both sides, so only the ${x} terms are left on that side.` : `${E(mv.e)} is added to the ${x} part, so take ${E(mv.e)} from both sides.`;
        break;
      case "lmul":
        t = S0.t === "d" && lhas(S0.d, s) ? `${x} is on the bottom of a fraction: multiply both sides by ${E(mv.e)} to bring it up.` :
          S0.t === "d" ? `The ${x} part is divided by ${E(mv.e)}, so multiply both sides by ${E(mv.e)}.` : `${x} is multiplied by a fraction: multiply both sides by ${E(mv.e)} to clear it.`;
        break;
      case "ldiv": t = `${x} is multiplied by ${E(mv.e)}, so divide both sides by ${E(mv.e)}.`; break;
      case "lsq": t = `${x} is under a square root, so square both sides.`; break;
      case "lrt": t = `${x} is squared, so take the square root of both sides.` + (q.pos ? ` ${x} is a length (or a speed), so it is positive: take the positive root.` : ` (A square root can be + or −; here the positive one.)`); break;
      case "lfac": t = `${x} is in both terms: take it out as a factor.${twinOn() ? ` With numbers this is collecting like terms.` : ""}`; break;
      case "lswap": t = `Write ${x} on the left: ${MX(x + " = …")}. ${x} is the subject now: on its own on one side, and nowhere on the other.`; break;
    }
    /* the twin: the numbers can be worked out, the letters can't */
    if(twinOn() && !lisRewrite(mv)){
      const od = lhas(e1.L, s) ? "R" : "L", lit = e1[od];
      if(!lhas(lit, s) && lit.t !== "v" && lit.t !== "n"){
        const val = lval(lit, q.env);
        if(val) t += ` With numbers it works out: ${MX(lH(lit, LO({ env:q.env })) + " = " + valH5(val))}. With letters it can't, so it stays ${MX(lH(lit, LO()))}.`;
      }
    }
    return t;
  }
  function stepText5(id){
    const q = S.q, x = LV(subj());
    let m;
    if(id === "card") return { t:"The formula", tip:"", dur:1500 };
    if(id === "build"){
      const C = LCH, ops = C.stages.slice(1).map(st => MX(lbuildH(st.mv))), und = C.stages.slice(1).reverse().map(st => MX(lmoveH(st.mv)));
      return { t:`Build it from ${x}`, tip:`Start with ${x} and follow the formula: ${listAnd(ops).replace(/ and /, ", then ")}. That makes ${MX(lH(C.stages[C.stages.length - 1].e, LO()))}. To get ${x} on its own, undo them in reverse order: first ${und.join(", then ")}.`, dur:2600 };
    }
    if(id === "start") return twinOn() ? { t:"With numbers, with letters", tip:`The same formula with numbers in (${envH()}) beside the letters. Each move is done to both sides, in both columns: the numbers can be worked out, the letters can't.`, dur:1600 }
      : { t:"Keep it true", tip:`Every move is done to both sides, so every line is still true. The letters can't be worked out, so they stay written as they are.`, dur:1400 };
    if((m = /^m(\d+)$/.exec(id))){ const i = +m[1], mv = MOVES()[i]; return { t:lmoveSay(mv), tip:litTip(i), dur:lisRewrite(mv) ? 1600 : 2200 }; }
    if(id === "check"){
      const all = LO({ env:q.env, s:"\u0000" }), a = litAns(), v = litVal();
      return { t:"Still true?", tip:`Put the numbers into the new formula: ${MX(x + " = " + lH(a, LO({ env:q.env })) + " = " + valH5(v))}, the same as with numbers. And back in the first formula: ${MX(lH(q.eq.L, all) + " = " + lH(q.eq.R, all))} ✓.`, dur:2200 };
    }
    if(id === "mis"){
      const M = S.R.mis, w = MX(x + " = " + lH(M.end.R, LO())), wv = fx2(M.wv), rv = valH5(litVal());
      const say = M.kind === "one" ? `Dividing only one term by ${litE(M.mv.e)}: ${w}. Put the numbers in and it gives ${MX(wv)}, but ${x} is ${MX(rv)}. The whole side must be divided.` :
        M.kind === "sign" ? `Moving ${litE(M.mv.e)} across without taking it away: ${w}. Put the numbers in and it gives ${MX(wv)}, not ${MX(rv)}. Do the same to both sides: take it away from the other side too.` :
        M.kind === "root" ? `Forgetting the square root: ${w}. Put the numbers in and it gives ${MX(wv)}, not ${MX(rv)}: that is ${x}², not ${x}.` :
        `Forgetting to square: ${w} gives ${MX(wv)}, not ${MX(rv)}.`;
      return { t:"The tempting mistake", tip:say, dur:1800 };
    }
    if(id === "first"){
      const n = MOVES().filter(mv => mv.k !== "lswap").length;
      return { t:"Formula first or numbers first?", tip:`Three more sets of numbers. Numbers first: solve three equations, ${n} ${n === 1 ? "move" : "moves"} each. Formula first: change the subject once, then put the numbers in three times.`, dur:2400 };
    }
    if(id === "ans") return { t:"The answer", tip:`${MX(x + " = " + lH(litAns(), LO()))}: ${x} is the subject, on its own on one side and nowhere on the other.` + (twinOn() ? ` With the numbers, ${MX(x + " = " + valH5(litVal()))}.` : ""), dur:1500 };
    return { t:"", tip:"", dur:1200 };
  }
  const lbuildH = mv => mv.k === "lsub" ? (mv.g < 0 ? "−" : "+") + (mv.e.t === "s" ? `(${lH(mv.e, LO())})` : lH(mv.e, LO())) : mv.k === "lmul" ? "÷" + (mv.e.t === "s" ? `(${lH(mv.e, LO())})` : lH(mv.e, LO())) : mv.k === "ldiv" ? "×" + (mv.e.t === "s" ? `(${lH(mv.e, LO())})` : lH(mv.e, LO())) : mv.k === "lsq" ? RTH("&ensp;") : mv.k === "lrt" ? "( )<sup>2</sup>" : "";
  function changedSides5(a, b, mv){
    if(mv.k === "lswap") return { L:false, R:false, E:true };
    if(mv.k === "lfac") return { L:lkey(a.L) !== lkey(b.L), R:lkey(a.R) !== lkey(b.R) };
    return { L:true, R:true };
  }
  const twinMove = mv => mv.e ? Object.assign({}, mv, { e:lfold(mv.e, S.q.env, S.q.s) }) : mv;
  function buildWork5(){
    const q = S.q, L = LINES(), M = MOVES(), TW = twinOn() ? S.R.plan.twin : null, o = LO(), rows = [];
    const tw = j => TW ? `<div class="cL tw">${lH(TW[j].L, o)}</div><div class="cE tw">=</div><div class="cR tw">${lH(TW[j].R, o)}</div><div class="cG"></div>` : "";
    const eqRow = (s, a, b, j) => rows.push({ s, a, b, cls:"", eq:true, html:tw(j) + `<div class="cL">${lH(L[j].L, o)}</div><div class="cE">=</div><div class="cR">${lH(L[j].R, o)}</div>` });
    const note = (s, a, b, h, cls) => rows.push({ s, a, b, cls:cls || "", html:`<div class="wN">${h}</div>` });
    if(TW) rows.push({ s:"start", a:0, b:.1, cls:"", html:`<div class="wH" style="grid-column:1 / 4">With numbers</div><div class="cG"></div><div class="wH" style="grid-column:5 / 8">With letters</div>` });
    eqRow("start", 0, .1, 0);
    M.forEach((mv, i) => {
      const c = changedSides5(L[i], L[i + 1], mv);
      const p = t => `<span class="pl${lisRewrite(mv) ? " rw" : ""}">${lmoveH(t ? twinMove(mv) : mv, t)}</span>`;
      rows.push({ s:"m" + i, a:.1, b:.45, cls:"mvR", html:(TW ? `<div class="cL mvR tw">${c.L ? p(1) : ""}</div><div class="cE mvR tw">${c.E ? p(1) : ""}</div><div class="cR mvR tw">${c.R ? p(1) : ""}</div><div class="cG mvR"></div>` : "") +
        `<div class="cL mvR">${c.L ? p(0) : ""}</div><div class="cE mvR">${c.E ? p(0) : ""}</div><div class="cR mvR">${c.R ? p(0) : ""}</div>` });
      eqRow("m" + i, .45, 1, i + 1);
    });
    const x = `<i class="lv sbj">${q.s}</i>`;
    if(IDX.check != null){ const all = LO({ env:q.env, s:"\u0000" }); note("check", .2, .8, `Check: ${MX(x + " = " + lH(litAns(), LO({ env:q.env })) + " = " + valH5(litVal()))} <b>✓</b><br>${MX(lH(q.eq.L, all) + " = " + lH(q.eq.R, all))} <b>✓</b>`); }
    if(IDX.mis != null){ const Mi = S.R.mis; note("mis", .3, .8, `<span class="misC">✗ ${MX(x + " = " + lH(Mi.end.R, o))}</span> &nbsp;gives ${MX(fx2(Mi.wv))}, not ${MX(valH5(litVal()))}.`, "bad misL"); }
    if(IDX.first != null) note("first", .3, .9, `Formula first: change the subject once, then put in the numbers each time.`);
    note("ans", .3, .9, `<b>${MX(x + " = " + lH(litAns(), o))}</b>: ${x} is the subject.`);
    WL = rows;
    const inn = $("workIn");
    inn.innerHTML = `<div class="wgrid${TW ? " w5" : ""}">${rows.map((r, i) => r.html.replace(/<div class="/g, `<div data-r="${i}" class="${r.cls ? r.cls + " " : ""}`)).join("")}</div>`;
    rows.forEach((r, i) => { r.els = [...inn.querySelectorAll(`[data-r="${i}"]`)]; r.html = HIDE("w:" + r.s, r.html); });
    workFit = "";
  }


  /* =====================================================================
     THE BOARD ("drawing" section: everything the picture needs is in here)
     Every step is a list of keyframe scenes. A scene is a map of sprites (a digit,
     a remainder, a node of the dial, an arrow, a tile, the number line...). A frame
     blends the scene before with the scene after, so a step is a pure function of
     the step and its progress, and Back plays it in reverse.
     ===================================================================== */
  let G = null, TL = [], tlKey = "";
  const INK = "#0f172a", SOFT = "#94a3b8", MUTED = "#64748b", LINE = "#334155";
  const REM = "#7c3aed", REMF = "#ede9fe", REMD = "#5b21b6";
  const LOOP = "#ea580c", LOOPF = "#ffedd5", LOOPD = "#c2410c";
  const STOPC = "#16a34a", GREEN = "#15803d", GREENF = "#dcfce7";
  const BLUE = "#2563eb", BLUEF = "#dbeafe", BLUED = "#1d4ed8";
  const RATC = "#1d4ed8", RATF = "#dbeafe", IRRC = "#0f766e", IRRF = "#ccfbf1";
  const MISC = "#dc2626", MISF = "#fee2e2";
  const TILE = { f:"#fde68a", s:"#d97706", t:"#92400e" }, ONEC = "#16a34a";
  const NUMK = ["x", "y", "x0", "y0", "x1", "y1", "w", "hh", "h", "r", "o", "sw", "dr", "sc", "ang", "f", "lw", "v", "lp", "hl", "cur", "st", "fl", "cx", "rpx", "val", "val0", "val1", "rr", "dg", "u", "n", "strike", "lf", "ht", "pw", "ph", "fx"];
  const DEF = { o:1, sc:1, dr:1, hl:0, v:0, lp:0, cur:0, st:0, fl:0, dg:0, fx:1 };
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
  const put = (m, o) => { m.set(o.id, o); return o; };

  function blend(A, B, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(a.pts && b.pts && a.pts.length === b.pts.length) o.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], lt), lerp(a.pts[i][1], p[1], lt)]);
        if(b.lin) NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(b.lin.includes(k) && va != null && vb != null) o[k] = lerp(va, vb, seg(t, b.dl || 0, b.de == null ? 1 : b.de)); });
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        Object.keys(f).forEach(k => { if(k !== "o" && NUMK.includes(k)) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? 0 : f.o, b.o == null ? 1 : b.o, lt);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, a.out || .6));
        const o = Object.assign({}, a); o.o = (a.o == null ? 1 : a.o) * (1 - lt); out.push(o);
      }
    });
    return out;
  }
  const EMPTY = new Map();
  function frameSprites(){
    const k = S.step, tl = TL[k] || [];
    const pl = (() => { for(let j = k - 1; j > 0; j--) if(TL[j] && TL[j].length) return TL[j]; return null; })();
    let a = { p:0, sc:pl ? pl[pl.length - 1].sc : EMPTY };
    if(!tl.length) return blend(a.sc, a.sc, 1);
    for(const kf of tl){
      if(S.pr <= kf.p + 1e-9){ const t = kf.p > a.p ? (S.pr - a.p) / (kf.p - a.p) : 1; return blend(a.sc, kf.sc, t); }
      a = kf;
    }
    return blend(a.sc, a.sc, 1);
  }

  /* =====================================================================
     MATHS ON THE BOARD: a small typesetter (text, fractions, roots, recurring decimals)
     A token list: "text", { fr:[n, d] }, { rad:"2", idx:"3" }, { dec:{ w, pre, blk, more } },
     { sp:k }, { sup:"2" }, { c:"#hex", t:"text" }.
     ===================================================================== */
  const CW = c => /[0-9]/.test(c) ? .5 : c === "." || c === "," ? .26 : c === " " ? .27 : "−+=×÷<>≈≠".includes(c) ? .68 : c === "…" ? .92 : c === "%" ? .82 : c === "π" ? .56 : /[a-z]/.test(c) ? .5 : /[A-Z]/.test(c) ? .64 : c === "√" ? .62 : c === "(" || c === ")" ? .34 : c === "/" ? .36 : c === "?" ? .5 : c === "²" ? .34 : .56;
  const SWC = new Map();
  const strW = s => {
    s = String(s);
    if(SWC.has(s)) return SWC.get(s);
    let w = null;
    try {
      const c = strW.c || (strW.c = document.createElement("canvas").getContext("2d"));
      if(c && c.measureText){
        const f = (getComputedStyle(document.documentElement).getPropertyValue("--mathFont") || "").trim() || "serif";
        w = 0;
        s.split(/([A-Za-z]+)/).forEach(part => { if(!part) return; c.font = (/^[A-Za-z]+$/.test(part) && !strW.up ? "italic " : "") + "700 100px " + f; w += c.measureText(part.replace(/ /g, "\u00a0")).width / 100; });
        if(!(w > 0)) w = null;
      }
    } catch(e){ w = null; }
    if(w == null) w = [...s].reduce((a, ch) => a + CW(ch), 0);
    SWC.set(s, w);
    return w;
  };
  const DADV = .52;   /* the advance of one digit in a drawn decimal */
  function decW(d, spell){
    const body = (d.w ? [...d.w].reduce((w, c) => w + (c === "−" ? .68 : DADV), 0) : 0) + ((d.pre || d.blk || spell) ? .27 : 0);
    const n = spell ? spell : (d.pre.length + d.blk.length);
    return body + n * DADV + ((d.more || spell) ? .95 : 0);
  }
  function tokW(tk){
    if(typeof tk === "string") return strW(tk);
    if(tk.sp != null) return tk.sp;
    if(tk.t != null) return strW(tk.t);
    if(tk.frt) return Math.max(mW(tk.frt[0], 1), mW(tk.frt[1], 1)) * .72 + .34;
    if(tk.fr) return Math.max(strW(tk.fr[0]), strW(tk.fr[1])) * .72 + .3;
    if(tk.rad != null) return .58 + strW(tk.rad) + .12;
    if(tk.radt) return .6 + mW(tk.radt, 1) + .14;
    if(tk.dec) return decW(tk.dec, tk.spell);
    if(tk.sup != null) return strW(tk.sup) * .6 + .12;
    if(tk.up != null){ strW.up = true; SWC.delete(tk.up); const w = strW(tk.up); SWC.delete(tk.up); strW.up = false; return w; }
    if(tk.w != null){ const m = /^( *)(.*?)( *)$/.exec(tk.w); return (m[1].length + m[3].length) * .26 + wordW(m[2]); }
    return 0;
  }
  const mW = (toks, h) => toks.reduce((w, t) => w + tokW(t), 0) * h;
  function txtRun(g, s, x, y, h, fill, anchor){
    const t = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "start", "dominant-baseline":"central", class:"mt" }, g);
    String(s).split(/([A-Za-z]+)/).forEach(part => { if(!part) return; const sp = E("tspan", /^[A-Za-z]+$/.test(part) && !txtRun.up ? { "font-style":"italic" } : {}, t); sp.textContent = part.replace(/ /g, "\u00a0"); });
    return t;
  }
  function decDraw(g, d, x, y, h, fill, spell, rep){
    let cx = x;
    const put1 = (c, w) => { E("text", { x:(cx + w * h / 2).toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":"middle", "dominant-baseline":"central", class:"mt" }, g).textContent = c; cx += w * h; };
    [...(d.w || "")].forEach(c => put1(c, c === "−" ? .68 : DADV));
    if(d.pre || d.blk || spell) put1(".", .27);
    [...d.pre].forEach(c => put1(c, DADV));
    if(spell){
      let s = ""; while(s.length < spell - d.pre.length) s += d.blk;
      [...s.slice(0, spell - d.pre.length)].forEach(c => put1(c, DADV));
      put1("…", .95); return cx - x;
    }
    const b0 = cx;
    [...d.blk].forEach(c => put1(c, DADV));
    if(d.blk){
      if((rep || S.set.rep) === "bar") E("line", { x1:(b0 + h * .04).toFixed(1), x2:(cx - h * .04).toFixed(1), y1:(y - h * .6).toFixed(1), y2:(y - h * .6).toFixed(1), stroke:fill, "stroke-width":Math.max(1.3, h * .065).toFixed(2), "stroke-linecap":"round" }, g);
      else {
        const dot = i => E("circle", { cx:(b0 + (i + .5) * DADV * h).toFixed(1), cy:(y - h * .62).toFixed(1), r:Math.max(1.5, h * .072).toFixed(2), fill }, g);
        dot(0); if(d.blk.length > 1) dot(d.blk.length - 1);
      }
    }
    if(d.more) put1("…", .95);
    return cx - x;
  }
  function mDraw(g, toks, x, y, h, fill, anchor){
    const W = mW(toks, h);
    let cx = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x;
    toks.forEach(tk => {
      const w = tokW(tk) * h;
      if(typeof tk === "string"){ const lead = tk.length - tk.trimStart().length; txtRun(g, tk.trim(), cx + strW(tk.slice(0, lead)) * h, y, h, fill); }
      else if(tk.t != null) txtRun(g, tk.t, cx, y, h, tk.c || fill);
      else if(tk.up != null){ txtRun.up = true; txtRun(g, tk.up, cx, y, h, tk.c || fill); txtRun.up = false; }
      else if(tk.frt){
        const fh = h * .72, mid = cx + w / 2, c = tk.c || fill;
        mDraw(g, tk.frt[0], mid, y - h * .5, fh, c, "middle");
        mDraw(g, tk.frt[1], mid, y + h * .52, fh, c, "middle");
        E("line", { x1:(cx + h * .1).toFixed(1), x2:(cx + w - h * .1).toFixed(1), y1:(y + h * .02).toFixed(1), y2:(y + h * .02).toFixed(1), stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linecap":"round" }, g);
      }
      else if(tk.fr){
        const fh = h * .72, m = cx + w / 2, c = tk.c || fill;
        txtRun(g, tk.fr[0], m, y - h * .43, fh, c, "middle");
        txtRun(g, tk.fr[1], m, y + h * .47, fh, c, "middle");
        E("line", { x1:(cx + h * .1).toFixed(1), x2:(cx + w - h * .1).toFixed(1), y1:(y + h * .02).toFixed(1), y2:(y + h * .02).toFixed(1), stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linecap":"round" }, g);
      } else if(tk.rad != null){
        const c = tk.c || fill, top = y - h * .64, rx = cx + h * .56;
        E("path", { d:`M${(cx + h * .02).toFixed(1)},${(y + h * .02).toFixed(1)} l${(h * .12).toFixed(1)},${(-h * .07).toFixed(1)} l${(h * .16).toFixed(1)},${(h * .5).toFixed(1)} L${(rx - h * .03).toFixed(1)},${top.toFixed(1)} H${(cx + w - h * .02).toFixed(1)}`,
          fill:"none", stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round" }, g);
        txtRun(g, tk.rad, rx, y + h * .04, h, c);
        if(tk.idx) txtRun(g, tk.idx, cx + h * .12, y - h * .34, h * .44, c, "middle");
      } else if(tk.radt){
        /* a square root over a list of tokens: the tick, then a bar over all of it (taller over a fraction) */
        const c = tk.c || fill, tall = tk.radt.some(t => t && (t.fr || t.frt)), top = y - h * (tall ? 1.08 : .66), bot = y + h * (tall ? .98 : .5), rx = cx + h * .58;
        E("path", { d:`M${(cx + h * .02).toFixed(1)},${(y + h * .02).toFixed(1)} l${(h * .12).toFixed(1)},${(-h * .07).toFixed(1)} L${(cx + h * .3).toFixed(1)},${bot.toFixed(1)} L${(rx - h * .03).toFixed(1)},${top.toFixed(1)} H${(cx + w - h * .02).toFixed(1)}`,
          fill:"none", stroke:c, "stroke-width":Math.max(1.3, h * .06).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round" }, g);
        mDraw(g, tk.radt, rx + h * .04, y, h, c, "start");
      } else if(tk.dec) decDraw(g, tk.dec, cx, y, h, tk.c || fill, tk.spell, tk.rep);
      else if(tk.sup != null) txtRun(g, tk.sup, cx + h * .07, y - h * .31, h * .58, tk.c || fill);
      else if(tk.w != null){ const e = E("text", { x:cx.toFixed(1), y:y.toFixed(1), "font-size":(h * .86).toFixed(1), fill:tk.c || fill, "dominant-baseline":"central", class:"ui", "font-weight":800 }, g); const m = /^( *)(.*?)( *)$/.exec(tk.w); if(m[1]) e.setAttribute("x", (cx + h * m[1].length * .26).toFixed(1)); e.textContent = m[2].replace(/ /g, "\u00a0"); }
      cx += w;
    });
    return W;
  }
  const ui = (p, t, x, y, h, fill, op, anchor, wt, halo) => { const e = E("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":h.toFixed(1), fill, "text-anchor":anchor || "middle", "dominant-baseline":"central", class:"ui", opacity:op, "font-weight":wt || null, stroke:halo ? "#fff" : null, "stroke-width":halo ? Math.max(3, h * .3).toFixed(1) : null, "paint-order":halo ? "stroke" : null, "stroke-linejoin":halo ? "round" : null }, p); e.textContent = t; return e; };
  function wordW(t){
    if(!t) return 0;
    try {
      const c = wordW.c || (wordW.c = document.createElement("canvas").getContext("2d"));
      if(c && c.measureText){
        const f = (getComputedStyle(document.documentElement).getPropertyValue("--uiFont") || "").trim() || "sans-serif";
        c.font = "850 100px " + f;
        const w = c.measureText(t).width;
        if(w > 0) return w / 100 * .86;
      }
    } catch(e){}
    return uiW(t, .86);
  }
  const uiW = (t, h) => [...String(t)].reduce((w, c) => w + (c === " " ? .28 : /[A-Z]/.test(c) ? .66 : /[mw]/.test(c) ? .82 : /[ijlt.,:;!'|]/.test(c) ? .3 : /[0-9]/.test(c) ? .56 : .54), 0) * h;

  function arrowHead(g, x, y, ang, s, fill, op){
    const a1 = ang + 2.6, a2 = ang - 2.6;
    E("path", { d:`M${x.toFixed(1)},${y.toFixed(1)}L${(x + Math.cos(a1) * s).toFixed(1)},${(y + Math.sin(a1) * s).toFixed(1)}L${(x + Math.cos(a2) * s).toFixed(1)},${(y + Math.sin(a2) * s).toFixed(1)}Z`, fill, opacity:op }, g);
  }
  function drawSprite(g, o){
    const op = clamp(o.o == null ? 1 : o.o, 0, 1);
    if(op < .005) return;
    const opS = op.toFixed(3);
    switch(o.k){
      case "m": {
        /* fx: turned round a vertical line through x (an inequality sign turning round: < becomes >) */
        const fx = o.fx == null ? 1 : o.fx, tr = Math.abs(fx - 1) > 1e-3 ? `translate(${o.x.toFixed(1)},0) scale(${(Math.sign(fx) * Math.max(.02, Math.abs(fx))).toFixed(3)},1) translate(${(-o.x).toFixed(1)},0)` : null;
        const gg = E("g", { opacity:opS, transform:tr }, g);
        if(o.hl > .01 || o.box){
          const W = mW(o.toks, o.h), x = o.anchor === "middle" ? o.x - W / 2 : o.anchor === "end" ? o.x - W : o.x, ph = o.h * (o.tall || (o.toks.some(t => t && (t.fr || t.frt)) ? 2.45 : 1.55));
          E("rect", { x:(x - o.h * .42).toFixed(1), y:(o.y - ph / 2).toFixed(1), width:(W + o.h * .84).toFixed(1), height:ph.toFixed(1), rx:(ph * .28).toFixed(1),
            fill:o.bf || GREENF, stroke:o.bs || GREEN, "stroke-width":2.2, opacity:o.box ? 1 : clamp(o.hl, 0, 1).toFixed(3) }, gg);
        }
        if(o.halo){ const hg = E("g", { stroke:"#fff", "stroke-width":(o.h * .28).toFixed(1), "stroke-linejoin":"round", "paint-order":"stroke" }, gg); mDraw(hg, o.toks, o.x, o.y, o.h, o.col || INK, o.anchor); hg.querySelectorAll("text").forEach(t => { t.setAttribute("stroke", "#fff"); t.setAttribute("paint-order", "stroke"); }); }
        else mDraw(gg, o.toks, o.x, o.y, o.h, o.col || INK, o.anchor);
        if(o.strike > .01){ const W = mW(o.toks, o.h), x = o.anchor === "middle" ? o.x - W / 2 : o.anchor === "end" ? o.x - W : o.x; E("line", { x1:(x - 3).toFixed(1), x2:(x + (W + 6) * clamp(o.strike, 0, 1)).toFixed(1), y1:o.y.toFixed(1), y2:o.y.toFixed(1), stroke:MISC, "stroke-width":2.4, "stroke-linecap":"round" }, gg); }
        break;
      }
      case "u": ui(g, o.t, o.x, o.y, o.h, o.col || MUTED, opS, o.anchor, o.wt || 800, o.halo); break;
      case "line": {
        const dr = clamp(o.dr == null ? 1 : o.dr, 0, 1); if(dr < .005) break;
        const x1 = lerp(o.x0, o.x1, dr), y1 = lerp(o.y0, o.y1, dr);
        E("line", { x1:o.x0.toFixed(1), y1:o.y0.toFixed(1), x2:x1.toFixed(1), y2:y1.toFixed(1), stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-dasharray":o.dash || null, "stroke-linecap":"round", opacity:opS }, g);
        if(o.head && dr > .95) arrowHead(g, x1, y1, Math.atan2(o.y1 - o.y0, o.x1 - o.x0), o.head, o.col || INK, opS);
        break;
      }
      case "rect": E("rect", { x:o.x.toFixed(1), y:o.y.toFixed(1), width:Math.max(0, o.w).toFixed(1), height:Math.max(0, o.hh).toFixed(1), rx:(o.rx || 0).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "circ": E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:Math.max(0, o.r).toFixed(1), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "poly": E("polygon", { points:o.pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill:o.fill || "none", stroke:o.stroke || "none", "stroke-width":(o.sw || 0).toFixed(2), "stroke-linejoin":"round", "stroke-dasharray":o.dash || null, opacity:opS }, g); break;
      case "cross": { const s = o.r; E("path", { d:`M${(o.x - s).toFixed(1)},${(o.y - s).toFixed(1)}L${(o.x + s).toFixed(1)},${(o.y + s).toFixed(1)}M${(o.x + s).toFixed(1)},${(o.y - s).toFixed(1)}L${(o.x - s).toFixed(1)},${(o.y + s).toFixed(1)}`, stroke:o.col || MISC, "stroke-width":(o.sw || 3).toFixed(2), "stroke-linecap":"round", fill:"none", opacity:opS }, g); break; }
      case "badge": { const gg = E("g", { opacity:opS }, g); E("circle", { cx:o.x.toFixed(1), cy:o.y.toFixed(1), r:o.r.toFixed(1), fill:o.fill || "#fff", stroke:o.col, "stroke-width":1.8 }, gg); ui(gg, o.t, o.x, o.y + o.r * .04, o.r * 1.1, o.col, 1, "middle", 950); break; }
      case "brace": {
        /* a bracket under (or over) a length, with its label */
        const y = o.y, d = o.up ? -1 : 1, hk = o.hk || 7;
        E("path", { d:`M${o.x0.toFixed(1)},${(y - d * hk).toFixed(1)}V${y.toFixed(1)}H${o.x1.toFixed(1)}V${(y - d * hk).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round", opacity:opS }, g);
        break;
      }
      case "axis": {
        /* a number line: 0, 1, 2 … n under a length scale u */
        const gg = E("g", { opacity:opS }, g), n = Math.round(o.n);
        E("line", { x1:(o.x - 6).toFixed(1), x2:(o.x + (n + .35) * o.u).toFixed(1), y1:o.y.toFixed(1), y2:o.y.toFixed(1), stroke:LINE, "stroke-width":2.2, "stroke-linecap":"round" }, gg);
        arrowHead(gg, o.x + (n + .35) * o.u + 4, o.y, 0, 8, LINE, 1);
        const every = [1, 2, 5, 10, 20, 50].find(e => e * o.u >= o.lf * 1.9) || 100;
        for(let i = 0; i <= n; i++){ const x = o.x + i * o.u; E("line", { x1:x.toFixed(1), x2:x.toFixed(1), y1:(o.y - (i % every ? 4 : 6)).toFixed(1), y2:(o.y + (i % every ? 4 : 6)).toFixed(1), stroke:LINE, "stroke-width":1.6 }, gg);
          if(o.lab && i % every === 0) txtRun(gg, String(i), x, o.y + o.lf * 1.15, o.lf, MUTED, "middle"); }
        break;
      }
      case "vbrace": {
        /* a bracket beside a height (opening to the right) */
        const x = o.x, hk = o.hk || 7;
        E("path", { d:`M${(x + hk).toFixed(1)},${o.y0.toFixed(1)}H${x.toFixed(1)}V${o.y1.toFixed(1)}H${(x + hk).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 2).toFixed(2), "stroke-linejoin":"round", "stroke-linecap":"round", opacity:opS }, g);
        break;
      }
      case "pill": {
        /* a move written under a side: −4, ×12, expand */
        const gg = E("g", { opacity:opS }, g), W = mW(o.toks, o.h) + o.h * 1.05, ph = o.h * 1.62;
        E("rect", { x:(o.x - W / 2).toFixed(1), y:(o.y - ph / 2).toFixed(1), width:W.toFixed(1), height:ph.toFixed(1), rx:(ph / 2).toFixed(1),
          fill:o.fill || PURF, stroke:o.stroke || PURS, "stroke-width":Math.max(1.2, o.h * .09).toFixed(2), "stroke-dasharray":o.dash ? `${(o.h * .3).toFixed(1)} ${(o.h * .22).toFixed(1)}` : null }, gg);
        mDraw(gg, o.toks, o.x, o.y + o.h * .02, o.h, o.col || PUR, "middle");
        break;
      }
      case "hop": {
        /* a jump along the line: a curve from x0 to x1, its top ht above (up −1) or below (up 1) the line y */
        const dr = clamp(o.dr == null ? 1 : o.dr, 0, 1); if(dr < .01) break;
        const n = 26, mx = (o.x0 + o.x1) / 2, cy = o.y + o.up * 2 * o.ht, pts = [];
        for(let i = 0; i <= n * dr; i++){ const t = i / n; pts.push([(1 - t) * (1 - t) * o.x0 + 2 * (1 - t) * t * mx + t * t * o.x1, (1 - t) * (1 - t) * o.y + 2 * (1 - t) * t * cy + t * t * o.y]); }
        if(pts.length < 2) break;
        E("polyline", { points:pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill:"none", stroke:o.col || PUR, "stroke-width":(o.sw || 2.4).toFixed(2), "stroke-linecap":"round", "stroke-linejoin":"round",
          "stroke-dasharray":o.dash ? "7 5" : null, opacity:opS }, g);
        if(dr > .96){ const a = pts[pts.length - 2], b = pts[pts.length - 1]; arrowHead(g, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), Math.max(7, (o.sw || 2.4) * 3.4), o.col || PUR, opS); }
        break;
      }
      case "turnA": {
        /* a curved arrow over a sign: "turn it round" */
        const dr = clamp(o.dr == null ? 1 : o.dr, 0, 1); if(dr < .02) break;
        const n = 24, pts = [];
        for(let i = 0; i <= n * dr; i++){ const t = Math.PI * (1 - i / n); pts.push([o.x + Math.cos(t) * o.r, o.y - Math.sin(t) * o.r * .62]); }
        if(pts.length < 2) break;
        E("polyline", { points:pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill:"none", stroke:o.col || PUR, "stroke-width":(o.sw || 2.4).toFixed(2), "stroke-linecap":"round", opacity:opS }, g);
        if(dr > .95){ const a = pts[pts.length - 2], b = pts[pts.length - 1]; arrowHead(g, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), Math.max(7, (o.sw || 2.4) * 3.2), o.col || PUR, opS); }
        break;
      }
      case "arc": { const gg = E("path", { d:`M${(o.x + o.r).toFixed(1)},${o.y.toFixed(1)}A${o.r.toFixed(1)},${o.r.toFixed(1)} 0 0 0 ${o.x.toFixed(1)},${(o.y - o.r).toFixed(1)}`, fill:"none", stroke:o.col || INK, "stroke-width":(o.sw || 1.6).toFixed(2), opacity:opS }, g); break; }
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
    sp.forEach(o => { if(FLYHIDE && FLYHIDE.has(o.id)) return; drawSprite(E("g", { "data-s":o.id }, root), o); });
  }
  /* a scene builder: fresh sprites fade in over [dl, de] of the step */
  function scener(prev){
    const m = new Map();
    const add = (o, dl, de) => { if((!prev || !prev.has(o.id)) && dl != null){ o.dl = dl; o.de = de == null ? Math.min(1, dl + .4) : de; } put(m, o); return o; };
    return { m, add };
  }
  /* the right-hand (or lower) column of statements: one slot each, in order */
  function chipCol(R0, keys, fs){
    const n = Math.max(1, keys.length), w = R0.cx1 - R0.cx0;
    const rowH = Math.min(fs * 2.35, (R0.cy1 - R0.cy0) / n);
    return { x:R0.cx0, w, rowH, y:i => R0.cy0 + rowH * (i + .5), h:Math.min(fs * 1.05, rowH * .52) };
  }
  function chipTok(C, toks, max){ const h0 = C.h; const need = mW(toks, 1); return Math.max(9, Math.min(h0, (C.w - 12) / Math.max(1e-6, need), max || 99)); }


  /* =====================================================================
     THE SCENES
     The board shows the working as a window: the line being worked on is big, the lines
     before it rise and shrink above it, and each move sits as a pill under both sides.
     On tab 1 the first moves are also drawn on the Stage 4 double number line, which then fades.
     ===================================================================== */
  const BLU = "#1d4ed8", GRN = "#15803d", PUR = "#7c3aed", PURF = "#f5f3ff", PURS = "#c4b5fd";
  const AMB = "#92400e", AMBF = "#fef3c7", AMBS = "#f59e0b", RED = "#dc2626", REDF = "#fee2e2";
  const SLOT_SC = [1, .64, .5, .42, .36], SLOT_O = [1, .62, .4, .24, 0];
  let LM = [], FLYHIDE = null;
  const moveK = mv => isRewrite(mv) ? [{ w:moveT(mv) }] : [moveT(mv)];
  const hasFr = toks => toks.some(t => t && (t.fr || t.frt));
  function lineMetrics(){
    if(S.q.tab === 5){ LM = []; return; }
    LM = LINES().map(e => {
      const tl = sideK(e.L), tr = sideK(e.R);
      return { e, tl, tr, wl:mW(tl, 1), wr:mW(tr, 1), tall:hasFr(tl) || hasFr(tr) ? 2.5 : 1.42, cL:sideChunks(e.L), cR:sideChunks(e.R) };
    });
  }
  /* where each term of a side sits (fractions of the side's width, in units of h) */
  function chunkCentres(ch){
    let x = 0; const out = [];
    ch.forEach(c => { const ow = c.op ? tokW(c.op) : 0, w = mW(c.toks, 1); out.push(x + ow + w / 2); x += ow + w; });
    return out;
  }
  function geom(){
    const wrap = $("boardWrap");
    const W = Math.max(240, wrap.clientWidth), H = Math.max(200, wrap.clientHeight);
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"];
    const key = [qKey, W, H, fz, ST.map(s => s.id).join(","), BR].join("|");
    if(key !== tlKey || !G){
      tlKey = key;
      G = { W, H, fz, fs:clamp(Math.min(W / (W < 560 ? 22 : 34), H / 17) * fz, 12, 30), pad:Math.max(10, Math.min(W, H) * .03) };
      G.res = chooserRoom(W);
      lineMetrics();
      TL = ST.map(() => []);
      buildTL();
    }
  }
  /* the boxes the board is cut into */
  function boxes(ph){
    const W = G.W, H = G.H, p = G.pad;
    const full = { x0:p, x1:W - p, y0:p, y1:H - p - G.res };
    if(ph === "br"){ const dh = clamp(H * .45, 150, 330); return { dnl:{ x0:p, x1:W - p, y0:p, y1:p + dh }, win:{ x0:p, x1:W - p, y0:p + dh + G.fs * .4, y1:H - p - G.res } }; }
    if(ph === "t3"){ const th = clamp(H * (formula() ? .42 : .4), 120, 290); return { top:{ x0:p, x1:W - p, y0:p, y1:p + th }, win:{ x0:p, x1:W - p, y0:p + th + G.fs * .3, y1:H - p - G.res } }; }
    if(ph === "end") return { win:{ x0:p, x1:W - p, y0:p, y1:H - p } };
    if(ph === "iq" || ph === "iqend"){
      /* an inequality: the working above, the line of numbers that make it true below (the graph, at the end, larger) */
      const th = ph === "iq" ? clamp(G.fs * 4.3, 76, 122) : clamp(H * .4, 96, 230), yb = H - p - (ph === "iq" ? G.res : 0);
      return { win:{ x0:p, x1:W - p, y0:p, y1:yb - th - G.fs * .25 }, tl:{ x0:p, x1:W - p, y0:yb - th, y1:yb } };
    }
    if(ph === "t3end"){ const th = clamp(H * .46, 130, 320); return { top:{ x0:p, x1:W - p, y0:p, y1:p + th }, win:{ x0:p, x1:W - p, y0:p + th + G.fs * .3, y1:H - p } }; }
    return { win:full };
  }
  /* the size of the big line, and the x of the = signs, for a window (the same for every line of the question) */
  function winMetrics(box){
    let wl = 0, wr = 0, tall = 1.42;
    LM.forEach(m => { wl = Math.max(wl, m.wl); wr = Math.max(wr, m.wr); tall = Math.max(tall, m.tall); });
    const units = wl + wr + 1.5, bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    const h = Math.max(11, Math.min(G.fs * 2.15, (bw - G.fs) / units, bh / (tall * 1.64 + 2.45)));
    const start = (box.x0 + box.x1) / 2 - units * h / 2;
    return { h, ex:start + (wl + .75) * h };
  }
  /* the working window: lines 0..c, the last one big; o.pill = a move about to be made under line c */
  function addWin(add0, box, c, o){
    o = o || {};
    const add = (sp, dl, de) => { sp.out = .32; return add0(sp, dl, de); };
    const L = LINES(), M = MOVES(), wm = winMetrics(box), hC = wm.h * (o.scale || 1), ex = wm.ex;
    const pr = h => h * .46 * 1.62 + h * .42;
    /* lay out from the current line up */
    const ys = [], hs = [];
    let y = 0;
    hs[c] = hC; ys[c] = 0;
    for(let j = c - 1; j >= Math.max(0, c - 4); j--){
      const s = c - j, h = hC * SLOT_SC[s];
      y -= LM[j + 1].tall * hs[j + 1] / 2 + pr(hs[j + 1]) + LM[j].tall * h / 2;
      ys[j] = y; hs[j] = h;
    }
    const lo = Math.max(0, c - 4);
    const top = ys[lo] - LM[lo].tall * hs[lo] / 2, bot = LM[c].tall * hC / 2 + pr(hC);
    /* centre the stack in the box, keeping room under the big line for the next move's pills */
    const bh = box.y1 - box.y0;
    let off = box.y0 + (bh - (bot - top)) / 2 - top;
    if(off + top < box.y0 - 1) off = box.y1 - bot;
    for(let j = lo; j <= c; j++){
      const s = c - j, h = hs[j], yy = ys[j] + off, m = LM[j];
      let op = SLOT_O[s];
      if(yy - m.tall * h / 2 < box.y0 - h * .2) op = 0;
      if(op <= 0) continue;
      const col = o.mono ? INK : null;
      const fr = j === c ? { y:yy + h * .55 } : null;
      add({ id:"L" + j, k:"m", toks:m.tl, x:ex - .75 * h, y:yy, h, anchor:"end", col:col || BLU, o:op, from:fr }, o.dl, o.de);
      const fl = o.flip && o.flip.j === j ? o.flip : null;
      if(fl){
        /* the sign as it was: kept (wrong), then turning round */
        add({ id:"Ef" + j, k:"m", toks:[RELS[LINES()[j - 1].rel]], x:ex, y:yy, h, anchor:"middle", col:fl.state === "wrong" ? RED : PUR, o:op, fx:fl.state === "turn" ? -1 : 1, from:fr }, o.dl, o.de);
        if(fl.state === "turn") add({ id:"Ta" + j, k:"turnA", x:ex, y:yy - h * .5, r:h * .6, col:PUR, sw:Math.max(2, h * .07), from:{ dr:0 } }, .05, .75);
      } else add({ id:"E" + j, k:"m", toks:[relS(LINES()[j])], x:ex, y:yy, h, anchor:"middle", col:MUTED, o:op, from:fr }, o.dl, o.de);
      add({ id:"R" + j, k:"m", toks:m.tr, x:ex + .75 * h, y:yy, h, anchor:"start", col:col || GRN, o:op, from:fr }, o.dl, o.de);
      if(j === 0 && c === 0 && o.caps){
        const cy = yy + m.tall * h / 2 + h * .5, ch = clamp(h * .34, 9, 14);
        add({ id:"capL", k:"u", t:"LEFT SIDE", x:ex - .75 * h - m.wl * h / 2, y:cy, h:ch, col:BLU, wt:900, o:.85 }, .35, .8);
        add({ id:"capR", k:"u", t:"RIGHT SIDE", x:ex + .75 * h + m.wr * h / 2, y:cy, h:ch, col:GRN, wt:900, o:.85 }, .35, .8);
      }
      /* the pills of the move from line j (under line j) */
      const pj = j < c ? j : (o.pill === c ? c : -1);
      if(pj >= 0 && M[pj]){
        const hb = pj < c ? hs[pj + 1] : hC, ph = clamp(hb * .44, 9, 26), py = yy + m.tall * h / 2 + pr(hb) / 2;
        const po = pj < c ? SLOT_O[c - (pj + 1)] : 1;
        if(po > 0) addPills(add, pj, ex, h, py, ph, po, o);
      }
      if(o.ans && j === c){
        const x0 = ex - .75 * h - m.wl * h - h * .45, x1 = ex + .75 * h + m.wr * h + h * .45, hh = m.tall * h + h * .32;
        const bad = isAlways() && !S.R.set.all;
        add({ id:"ansBox", k:"rect", x:x0, y:yy - hh / 2, w:x1 - x0, hh, rx:hh * .22, fill:bad ? REDF : GREENF, stroke:bad ? RED : GREEN, sw:2.2, z:-1 }, .1, .6);
        if(isAlways()) add({ id:"ansNote", k:"u", t:S.R.set.all ? "true for every number" : "never true", x:(x0 + x1) / 2, y:yy + hh / 2 + h * .45, h:clamp(h * .4, 11, 20), col:bad ? RED : GREEN, wt:900 }, .3, .8);
      }
      if(o.ring === j && j === c) addRings(add, j, ex, h, yy, o, box);
    }
    return { ex, hC, off };
  }
  /* pills under both sides (every term for ×LCD; under the = for a swap; only a side that changed for a rewrite) */
  function addPills(add, j, ex, h, py, ph, po, o){
    const mv = MOVES()[j], m = LM[j], toks = moveK(mv), c = changedSides(LINES()[j], LINES()[j + 1], mv);
    const P = (id, x) => add({ id, k:"pill", x, y:py, h:ph, toks, dash:isRewrite(mv), fill:isRewrite(mv) ? "#fff" : PURF, o:po, from:{ y:py + ph * .8 } }, o.dl != null ? o.dl : .05, o.dl != null ? o.de : .55);
    if(mv.k === "lcd"){
      chunkCentres(m.cL).forEach((cx, i) => P(`pL${j}_${i}`, ex - .75 * h - m.wl * h + cx * h));
      chunkCentres(m.cR).forEach((cx, i) => P(`pR${j}_${i}`, ex + .75 * h + cx * h));
      return;
    }
    if(c.E) P("pE" + j, ex);
    if(c.L) P("pL" + j, ex - .75 * h - m.wl * h / 2);
    if(c.R) P("pR" + j, ex + .75 * h + m.wr * h / 2);
  }
  /* rings round every bottom, and the LCD written under the line */
  function addRings(add, j, ex, h, yy, o, box){
    const m = LM[j], mv = MOVES()[j], ds = [];
    const ring = (ch, x0, side) => chunkCentres(ch).forEach((cx, i) => {
      const t = ch[i].toks[0];
      if(!t || !t.frt) return;
      const bot = mW(t.frt[1], 1) * .72;
      add({ id:`rg${side}${i}`, k:"circ", x:x0 + cx * h, y:yy + h * .52, r:Math.max(h * .42, bot * h / 2 + h * .2), stroke:AMBS, sw:2.4, fill:"rgba(245,158,11,.1)", z:-1 }, .05, .45);
      ds.push(mW(t.frt[1], 1));
    });
    ring(m.cL, ex - .75 * h - m.wl * h, "L"); ring(m.cR, ex + .75 * h, "R");
    const den = [...new Set(denomsOf(LINES()[j]))], lcd = mv.v.n;
    const toks = [den.join(", "), { w:"  →  lowest common denominator  " }, String(lcd)];
    const th = Math.min(clamp(h * .5, 11, 24), (box.x1 - box.x0 - G.fs * 1.6) / mW(toks, 1)), y = yy + m.tall * h / 2 + h * .95, tw = mW(toks, th) + th;
    add({ id:"lcdT", k:"m", toks, x:clamp(ex, box.x0 + tw / 2, box.x1 - tw / 2), y, h:th, anchor:"middle", col:AMB, box:1, bf:AMBF, bs:AMBS }, .4, .85);
  }

  /* ---------------- the double number line (tab 1, the first moves) ---------------- */
  function addDnl(add0, box, c, hop){
    /* points 0..c are on the line; hop = the move after point c, drawn but its point not yet there */
    if(!DN) return;
    const add = (sp, dl, de) => { sp.out = .3; return add0(sp, dl, de); };
    const L = LINES(), M = MOVES(), W = box.x1 - box.x0;
    const tg = clamp(G.fs * .5, 9, 13), tgw = wordW("RIGHT SIDE") * tg / .86 * 1.02;
    const ax0 = box.x0 + tgw + G.fs * .7, ax1 = box.x1 - G.fs * .6, ay = (box.y0 + box.y1) / 2;
    const X = u => ax0 + (ax1 - ax0) * u;
    const maxLab = Math.max(1, ...DN.us.map((u, j) => Math.max(LM[j].wl, LM[j].wr)));
    const uq = [...new Set(DN.pt)].map(j => DN.us[j]);
    const sep = uq.length > 1 ? Math.min(...uq.flatMap((u, a) => uq.map((v, b) => b > a ? Math.abs(u - v) : 9))) : 1;
    const lh = clamp(Math.min(G.fs * 1.15, (box.y1 - box.y0) / 8.2, sep * (ax1 - ax0) * .8 / maxLab), 10, 28);
    const tk = lh * .55;
    add({ id:"dAx", k:"line", x0:ax0 - lh * .3, x1:ax1 + lh * .3, y0:ay, y1:ay, col:LINE, sw:2.4 });
    add({ id:"dTagU", k:"u", t:"LEFT SIDE", x:ax0 - G.fs * .5, y:ay - tg * .95, h:tg, col:BLU, wt:900, anchor:"end", o:.85 }, .3, .7);
    add({ id:"dTagD", k:"u", t:"RIGHT SIDE", x:ax0 - G.fs * .5, y:ay + tg * .95, h:tg, col:GRN, wt:900, anchor:"end", o:.85 }, .3, .7);
    const upto = hop != null ? hop : c;
    let zero = false;
    for(let j = 0; j < upto + (hop != null ? 1 : 0) && j < M.length; j++) if(M[j].k === "div" || M[j].k === "mul") zero = true;
    if(zero && DN.zero != null){
      const zx = X(DN.zero);
      add({ id:"dZ", k:"line", x0:zx, x1:zx, y0:ay - tk, y1:ay + tk, col:LINE, sw:2 }, .05, .4);
      add({ id:"dZu", k:"m", toks:["0"], x:zx, y:ay - tk - lh * .72, h:lh, anchor:"middle", col:MUTED }, .05, .4);
      add({ id:"dZd", k:"m", toks:["0"], x:zx, y:ay + tk + lh * .72, h:lh, anchor:"middle", col:MUTED }, .05, .4);
    }
    for(let j = 0; j <= c; j++){
      const x = X(DN.us[j]), renamed = j < c && DN.pt[j + 1] === DN.pt[j];
      const op = renamed ? 0 : j === c && hop == null ? 1 : .42;
      if(DN.pt[j] === j) add({ id:"dT" + j, k:"line", x0:x, x1:x, y0:ay - tk * 1.25, y1:ay + tk * 1.25, col:INK, sw:3 }, .1, .5);
      if(op <= 0) continue;
      const inX = toks => { const w = mW(toks, lh) / 2 + 2; return clamp(x, box.x0 + w, box.x1 - w); };
      add({ id:"dU" + j, k:"m", toks:LM[j].tl, x:inX(LM[j].tl), y:ay - tk - lh * .72, h:lh, anchor:"middle", col:BLU, o:op, halo:1 }, .15, .6);
      add({ id:"dD" + j, k:"m", toks:LM[j].tr, x:inX(LM[j].tr), y:ay + tk + lh * .72, h:lh, anchor:"middle", col:GRN, o:op, halo:1 }, .15, .6);
    }
    /* the jumps: the same move on both lines */
    const last = hop != null ? hop : c - 1;
    for(let j = 0; j <= last; j++){
      const mv = M[j], xa = X(DN.us[j]), xb = X(DN.us[j + 1]), dx = Math.abs(xb - xa);
      const ht = clamp(dx * .2, lh * .55, lh * 1.5), op = j === last ? 1 : .45, dash = mv.k === "add" && mv.x;
      const yU = ay - tk - lh * 1.5, yD = ay + tk + lh * 1.5, ph = clamp(lh * .7, 9, 20);
      if(isRewrite(mv)){
        /* the point stays put: only its name changes */
        const w = mW(moveK(mv), ph) / 2 + ph;
        if(j === last) add({ id:"hpU" + j, k:"pill", x:clamp(xa, box.x0 + w, box.x1 - w), y:yU - lh * .55, h:ph, toks:moveK(mv), dash:true, fill:"#fff" }, .1, .5);
        continue;
      }
      add({ id:"hU" + j, k:"hop", x0:xa, x1:xb, y:yU, up:-1, ht, dash, o:op, from:{ dr:0 } }, .08, .7);
      add({ id:"hD" + j, k:"hop", x0:xa, x1:xb, y:yD, up:1, ht, dash, o:op, from:{ dr:0 } }, .08, .7);
      add({ id:"hpU" + j, k:"pill", x:(xa + xb) / 2, y:yU - ht - ph * .2, h:ph, toks:moveK(mv), o:op }, .45, .85);
      add({ id:"hpD" + j, k:"pill", x:(xa + xb) / 2, y:yD + ht + ph * .2, h:ph, toks:moveK(mv), o:op }, .45, .85);
      if((mv.k === "div" || mv.k === "mul") && DN.zero != null){
        const a = mv.v.n, far = mv.k === "div" ? xa : xb, zx = X(DN.zero);
        for(let i = 1; i < a; i++){ const px = zx + (far - zx) * i / a; add({ id:`dP${j}_${i}`, k:"line", x0:px, x1:px, y0:ay - tk * .7, y1:ay + tk * .7, col:PUR, sw:2, o:op }, .2 + .4 * i / a, .7); }
      }
    }
  }

  /* ---------------- tab 3: the bar model, the formula ---------------- */
  function addLet(add, box, big){
    const q = S.q, v = xv();
    const toks = [{ w:"Let " }, v, { w:" = " + q.st.let }];
    const room = box.x1 - box.x0 - G.fs;
    const h = big ? Math.min(G.fs * 1.6, room / mW(toks, 1)) : Math.min(G.fs * .95, room / mW(toks, 1));
    add({ id:"letT", k:"m", toks, x:big ? (box.x0 + box.x1) / 2 - mW(toks, h) / 2 : box.x0 + 2, y:big ? (box.y0 + box.y1) / 2 : box.y0 + h * .7, h, anchor:"start", col:INK });
  }
  function barWidths(segs, total, Wb, hmin){
    /* widths to scale, but every box wide enough for its label */
    const need = segs.map(s => s.min);
    let k = Wb / Math.max(1e-9, total);
    for(let it = 0; it < 30; it++){
      const ws = segs.map((s, i) => Math.max(s.val * k, need[i]));
      const sum = ws.reduce((a, b) => a + b, 0);
      if(Math.abs(sum - Wb) < .5) return ws;
      k *= Wb / sum;
    }
    const ws = segs.map((s, i) => Math.max(s.val * k, need[i])), sum = ws.reduce((a, b) => a + b, 0);
    return ws.map(w => w * Wb / sum);
  }
  function segLab(s, vals){
    const x0 = qv(X0()), v = xv();
    if(s.k === "x") return vals ? [String(x0)] : [v];
    if(s.k === "n") return [String(s.v)];
    return vals ? [String(s.s * x0)] : [s.s + v];
  }
  function addBars(add, box, o){
    o = o || {};
    const q = S.q, B = q.st.bars, x0 = qv(X0()), unit = B.unit === "$" ? "$" : "", post = B.unit && B.unit !== "$" ? " " + B.unit : "";
    const totK = v => [unit + v].concat(post ? [{ up:post }] : []);
    const fs = G.fs, top = box.y0 + fs * 1.95, w0 = box.x0 + (B.rows ? fs * 1.6 : fs * .4), w1 = box.x1 - fs * .4, Wb = w1 - w0;
    const lab = clamp(fs * .62, 9, 15);
    const rows = B.rows ? B.rows : [{ segs:B.parts.flatMap(p => p.segs.map((s, i) => Object.assign({ part:p.lab, first:i === 0, n:p.segs.length }, s))), parts:B.parts }];
    const nR = rows.length, avail = box.y1 - top - (B.rows ? fs * 1.2 : fs * 1.7) - (o.line ? fs * 1.6 : 0);
    const bh = clamp(avail / (nR * 1.55), 20, 58), th = clamp(bh * .5, 11, 26);
    rows.forEach((r, ri) => {
      const segs = (B.rows ? r.segs : r.segs).map(s => { const toks = segLab(s, o.vals); return { s, toks, val:s.k === "x" ? x0 : s.k === "n" ? s.v : s.s * x0, min:mW(toks, th) + th * 1.1 }; });
      const total = segs.reduce((a, b) => a + b.val, 0);
      const ws = barWidths(segs, total, Wb, th);
      const y = top + ri * bh * 1.55 + (B.rows ? fs * .3 : fs * .25);
      let x = w0;
      if(B.rows) add({ id:`brL${ri}`, k:"u", t:r.lab, x:box.x0 + fs * .6, y:y + bh / 2, h:clamp(bh * .5, 11, 22), col:INK, wt:950 }, .1, .5);
      segs.forEach((g, i) => {
        const isX = g.s.k !== "n", w = ws[i];
        add({ id:`bs${ri}_${i}`, k:"rect", x:x + 1, y, w:w - 2, hh:bh, rx:Math.min(8, bh * .18), fill:isX ? "#dbeafe" : AMBF, stroke:isX ? BLUE : AMBS, sw:1.8 }, .05 + .5 * i / segs.length, .4 + .5 * i / segs.length);
        add({ id:`bt${ri}_${i}`, k:"m", toks:g.toks, x:x + w / 2, y:y + bh / 2, h:th, anchor:"middle", col:isX ? BLU : AMB }, .15 + .5 * i / segs.length, .5 + .5 * i / segs.length);
        if(!B.rows && g.s.first){
          const pw = ws.slice(i, i + g.s.n).reduce((a, b) => a + b, 0);
          if(g.s.part) add({ id:`bp${ri}_${i}`, k:"u", t:g.s.part, x:x + pw / 2, y:y - lab * .95, h:lab, col:MUTED, wt:850 }, .3, .8);
          if(i > 0 && (g.s.part || g.s.n > 1)) add({ id:`bd${ri}_${i}`, k:"line", x0:x, x1:x, y0:y - lab * .4, y1:y + bh + 3, col:LINE, sw:2.4 }, .2, .6);
        }
        x += w;
      });
      if(B.take && !B.rows){
        const tv = B.take, tw = Math.max(tv / total * Wb, mW([String(tv)], th) + th * 2);
        add({ id:"bTake", k:"rect", x:w1 - tw, y:y - 3, w:tw, hh:bh + 6, rx:6, fill:"rgba(220,38,38,.12)", stroke:RED, sw:2, dash:"6 4" }, .5, .9);
        add({ id:"bTakeT", k:"m", toks:[{ w:"take " }, String(tv)], x:w1 - tw / 2, y:y - lab * .95, h:lab * 1.05, anchor:"middle", col:RED }, .55, .95);
        add({ id:"bTot", k:"brace", x0:w0, x1:w1 - tw, y:y + bh + fs * .45, col:INK, sw:2 }, .6, .95);
        add({ id:"bTotT", k:"m", toks:totK(B.total), x:(w0 + w1 - tw) / 2, y:y + bh + fs * 1.05, h:th, anchor:"middle", col:INK }, .65, 1);
      } else if(!B.rows){
        add({ id:"bTot", k:"brace", x0:w0, x1:w1, y:y + bh + fs * .45, col:INK, sw:2 }, .6, .95);
        add({ id:"bTotT", k:"m", toks:totK(B.total), x:(w0 + w1) / 2, y:y + bh + fs * 1.05, h:th, anchor:"middle", col:INK }, .65, 1);
      }
    });
    if(B.rows){
      const yb = top + (nR - 1) * bh * 1.55 + bh + fs * .5;
      add({ id:"bSame", k:"line", x0:w1, x1:w1, y0:top - fs * .1, y1:yb, col:PUR, sw:2.2, dash:"6 5" }, .6, .95);
      add({ id:"bSameT", k:"u", t:"the same cost", x:w1, y:yb + lab * .7, h:lab, col:PUR, wt:900, anchor:"end" }, .65, 1);
    }
    if(o.line) addTopLine(add, box, o.line, o.lineCol, o.lineId);
  }
  /* one line of maths (or words) along the foot of the top box */
  function addTopLine(add, box, toks, col, id){
    const room = box.x1 - box.x0 - G.fs, h = Math.min(G.fs * 1.15, room / Math.max(1, mW(toks, 1)));
    add({ id:id || "topLine", k:"m", toks, x:(box.x0 + box.x1) / 2, y:box.y1 - h * .8, h, anchor:"middle", col:col || INK }, .2, .7);
  }
  const fTok = ps => ps.flatMap((p, i) => { const t = typeof p === "string" ? p : p.fr ? { fr:p.fr } : { frt:[[p.frt[0]], [p.frt[1]]] }; return i ? [" ", t] : [t]; });
  function addFormula(add, box, o){
    o = o || {};
    const q = S.q, f = q.fo, fs = G.fs;
    const tL = fTok(f.f.L), tR = fTok(f.f.R), W = box.x1 - box.x0, cx = (box.x0 + box.x1) / 2;
    const sL = fTok(f.sub.L), sR = fTok(f.sub.R);
    const tf = hasFr(tR) ? 2.4 : 1.35, ts = hasFr(sR) ? 2.4 : 1.35, gap = fs * .3;
    const wf = mW(tL, 1) + mW(tR, 1) + 1.5, wsb = mW(sL, 1) + mW(sR, 1) + 1.5;
    let h1 = Math.min(fs * 1.9, (W - fs) / wf), h3 = Math.min(fs * 1.5, (W - fs) / wsb), ch = clamp(fs * .82, 11, 20);
    const chips = o.chips !== false, sub = !!o.sub, lineH = o.line ? fs * 1.9 : 0;
    const need = h1 * tf + (chips ? ch * 1.9 + gap : 0) + (sub ? h3 * ts + gap : 0) + lineH, bh = box.y1 - box.y0;
    if(need > bh){ const k = bh / need; h1 *= k; h3 *= k; ch = Math.max(9, ch * k); }
    let y = box.y0;
    const y1 = y + h1 * tf / 2; y += h1 * tf;
    const ex = cx - wf * h1 / 2 + (mW(tL, 1) + .75) * h1;
    add({ id:"fL", k:"m", toks:tL, x:ex - .75 * h1, y:y1, h:h1, anchor:"end", col:INK });
    add({ id:"fE", k:"m", toks:["="], x:ex, y:y1, h:h1, anchor:"middle", col:MUTED });
    add({ id:"fR", k:"m", toks:tR, x:ex + .75 * h1, y:y1, h:h1, anchor:"start", col:INK });
    if(chips){
      const row2 = y + gap + ch * .95; y = row2 + ch * .95;
      const gv = f.given.split(", ");
      const items = gv.map(g => ({ toks:[g], col:AMB, fill:AMBF, stroke:AMBS })).concat([{ toks:[{ w:"find " }, f.letter], col:BLU, fill:"#dbeafe", stroke:BLUE }]);
      const ws = items.map(it => mW(it.toks, ch) + ch * 1.05 + ch * .6), tot = ws.reduce((a, b) => a + b, 0);
      let x = cx - tot / 2;
      items.forEach((it, i) => { add({ id:"fg" + i, k:"pill", x:x + ws[i] / 2, y:row2, h:ch, toks:it.toks, col:it.col, fill:it.fill, stroke:it.stroke }, .2 + .1 * i, .6 + .1 * i); x += ws[i]; });
    }
    if(sub){
      const y3 = y + gap + h3 * ts / 2;
      const ex3 = cx - wsb * h3 / 2 + (mW(sL, 1) + .75) * h3;
      add({ id:"sL", k:"m", toks:sL, x:ex3 - .75 * h3, y:y3, h:h3, anchor:"end", col:BLU }, .1, .6);
      add({ id:"sE", k:"m", toks:["="], x:ex3, y:y3, h:h3, anchor:"middle", col:MUTED }, .1, .6);
      add({ id:"sR", k:"m", toks:sR, x:ex3 + .75 * h3, y:y3, h:h3, anchor:"start", col:GRN }, .1, .6);
    }
    if(o.line) addTopLine(add, box, o.line, o.lineCol, o.lineId);
  }

  /* ---------------- still true? ---------------- */
  function addCheck(add){
    const L0 = LINES()[0], n = MOVES().length, fs = G.fs, W = G.W, H = G.H, p = G.pad, v = xv();
    const cx = W / 2;
    const rows = [];
    if(isAlways()){
      CHK().forEach((c, i) => rows.push({ id:"ck" + i, toks:[v + " = " + numT(c.x) + ":   ", ...absSigned(c.l), c.ok ? "  =  " : "  ≠  ", ...absSigned(c.r)], col:c.ok ? GRN : RED, ok:c.ok }));
    } else {
      const x0 = X0(), vl = valAt(L0.L, x0), vr = valAt(L0.R, x0);
      rows.push({ id:"ckS", toks:[...subSideK(L0.L, x0), "  =  ", ...subSideK(L0.R, x0)], col:INK });
      rows.push({ id:"ckV", toks:[...absSigned(vl), "  =  ", ...absSigned(vr)], col:GRN, ok:true });
      const xw = qa(x0, ONE), wl = valAt(L0.L, xw), wr = valAt(L0.R, xw);
      rows.push({ id:"ckW", toks:[v + " = " + numT(xw) + ":   ", ...absSigned(wl), "  ≠  ", ...absSigned(wr)], col:RED, ok:false, small:true });
    }
    const truth = S.q.tab < 3;
    const avail = H - p * 2 - (truth ? fs * 4.2 : 0);
    const L0w = mW(LM[0].tl, 1) + mW(LM[0].tr, 1) + 1.5;
    const h0 = Math.min(fs * 1.5, (W - 2 * p - fs) / L0w), title = [{ w:isAlways() ? "Try some numbers in the first equation" : "Put " }, ...(isAlways() ? [] : [v + " = " + numT(X0()), { w:" into the first equation" }])];
    const th = Math.min(fs * .95, (W - 2 * p) / Math.max(1, mW(title, 1)));
    let y = p + th * .8;
    add({ id:"ckT", k:"m", toks:title, x:cx, y, h:th, anchor:"middle", col:MUTED }, .25, .5);
    y += th * .8 + LM[0].tall * h0 * .5 + fs * .3;
    /* the first equation comes back from the top of the working */
    const ex0 = cx - L0w * h0 / 2 + (mW(LM[0].tl, 1) + .75) * h0;
    add({ id:"L0", k:"m", toks:LM[0].tl, x:ex0 - .75 * h0, y, h:h0, anchor:"end", col:BLU });
    add({ id:"E0", k:"m", toks:["="], x:ex0, y, h:h0, anchor:"middle", col:MUTED });
    add({ id:"R0", k:"m", toks:LM[0].tr, x:ex0 + .75 * h0, y, h:h0, anchor:"start", col:GRN });
    y += LM[0].tall * h0 * .5;
    const per = (avail - (y - p)) / rows.length;
    rows.forEach((r, i) => {
      const room = W - 2 * p - fs * 3.2;
      const h = Math.min(fs * (r.small ? 1.1 : 1.45), per / 2.4, room / Math.max(1, mW(r.toks, 1)));
      const yy = y + per * (i + .5);
      add({ id:r.id, k:"m", toks:r.toks, x:cx, y:yy, h, anchor:"middle", col:r.col }, .3 + .18 * i, .6 + .18 * i);
      if(r.ok != null){ const bx = cx + mW(r.toks, h) / 2 + h * 1.05; add({ id:r.id + "b", k:"badge", x:bx, y:yy, r:h * .55, t:r.ok ? "✓" : "✗", col:r.ok ? GRN : RED, fill:r.ok ? GREENF : REDF }, .45 + .18 * i, .75 + .18 * i); }
    });
    if(truth) addTruth(add, { x0:p + fs, x1:W - p - fs, y:H - p - fs * 2.2 });
  }
  const absSigned = r => [numT(r)];
  /* the truth line: which numbers make the first equation true */
  function addTruth(add, t){
    const L0 = LINES()[0], x0 = X0(), c = x0 ? Math.round(qv(x0)) : 0, fs = G.fs;
    const n = (t.x1 - t.x0) > 560 ? 6 : 4, lo = c - n, hi = c + n, u = (t.x1 - t.x0) / (hi - lo + 1);
    const X = k => t.x0 + (k - lo + .5) * u, lf = clamp(fs * .62, 9, 16);
    add({ id:"tlA", k:"line", x0:t.x0, x1:t.x1, y0:t.y, y1:t.y, col:LINE, sw:2 }, .35, .7);
    add({ id:"tlT", k:"u", t:"which numbers make it true?", x:t.x0, y:t.y - fs * 1.15, h:lf * .95, col:MUTED, wt:850, anchor:"start" }, .4, .75);
    for(let k = lo; k <= hi; k++){
      const xk = Q(k), ok = trueAt(L0, xk), x = X(k);
      add({ id:"tlK" + k, k:"line", x0:x, x1:x, y0:t.y - 4, y1:t.y + 4, col:LINE, sw:1.5 }, .4, .7);
      add({ id:"tlN" + k, k:"m", toks:[k < 0 ? "−" + Math.abs(k) : String(k)], x, y:t.y + lf * 1.3, h:lf, anchor:"middle", col:MUTED }, .4, .75);
      add({ id:"tlD" + k, k:"circ", x, y:t.y, r:Math.max(4, u * .16), fill:ok ? "#22c55e" : "#fff", stroke:ok ? GREEN : "#fca5a5", sw:2 }, .45 + .3 * (k - lo) / (hi - lo + 1), .7 + .3 * (k - lo) / (hi - lo + 1));
    }
    if(x0 && x0.d !== 1){ const x = t.x0 + (qv(x0) - lo + .5) * u; add({ id:"tlF", k:"circ", x, y:t.y, r:Math.max(4.5, u * .18), fill:"#22c55e", stroke:GREEN, sw:2 }, .8, 1); add({ id:"tlFt", k:"m", toks:[numT(x0)], x, y:t.y - lf * 1.6, h:lf, anchor:"middle", col:GREEN }, .8, 1); }
  }
  /* ---------------- the tempting mistake ---------------- */
  function addMis(add){
    const M = misOf(); if(!M) return;
    if(M.kind === "sign"){ addMis4(add, M); return; }
    const fs = G.fs, W = G.W, H = G.H, p = G.pad, v = xv(), x0 = X0();
    const wl = sideK(M.wrong.L), wr = sideK(M.wrong.R), m0 = LM[0];
    const units = Math.max(m0.wl, mW(wl, 1)) + Math.max(m0.wr, mW(wr, 1)) + 1.5;
    const h = Math.min(fs * 1.7, (W - 2 * p - fs) / units), cx = W / 2;
    const ex = cx - units * h / 2 + (Math.max(m0.wl, mW(wl, 1)) + .75) * h;
    const tall = Math.max(m0.tall, hasFr(wl) || hasFr(wr) ? 2.5 : 1.42);
    const y0 = p + tall * h * .5 + fs * .4, yP = y0 + tall * h * .5 + h * .7, y1 = yP + h * .7 + tall * h * .5;
    add({ id:"L0", k:"m", toks:m0.tl, x:ex - .75 * h, y:y0, h, anchor:"end", col:BLU });
    add({ id:"E0", k:"m", toks:["="], x:ex, y:y0, h, anchor:"middle", col:MUTED });
    add({ id:"R0", k:"m", toks:m0.tr, x:ex + .75 * h, y:y0, h, anchor:"start", col:GRN });
    const ph = clamp(h * .44, 9, 24), toks = moveK(M.mv);
    const pill = (id, x) => add({ id, k:"pill", x, y:yP, h:ph, toks, col:RED, fill:"#fff1f2", stroke:"#fca5a5", dash:isRewrite(M.mv) }, .05, .4);
    if(M.kind === "one") pill("mP", M.wrong.sd === "L" ? ex - .75 * h - m0.wl * h / 2 : ex + .75 * h + m0.wr * h / 2);
    else if(M.kind === "exp") pill("mP", ex - .75 * h - m0.wl * h / 2);
    else {
      const fr = (ch, x00, s) => chunkCentres(ch).forEach((c, i) => { if(ch[i].toks[0] && (ch[i].toks[0].frt || ch[i].toks[0].fr)) pill(`mP${s}${i}`, x00 + c * h); });
      fr(m0.cL, ex - .75 * h - m0.wl * h, "L"); fr(m0.cR, ex + .75 * h, "R");
    }
    add({ id:"mL", k:"m", toks:wl, x:ex - .75 * h, y:y1, h, anchor:"end", col:RED }, .3, .7);
    add({ id:"mE", k:"m", toks:["="], x:ex, y:y1, h, anchor:"middle", col:RED }, .3, .7);
    add({ id:"mR", k:"m", toks:wr, x:ex + .75 * h, y:y1, h, anchor:"start", col:RED }, .3, .7);
    add({ id:"mX", k:"cross", x:ex + .75 * h + mW(wr, h) + h * .9, y:y1, r:h * .32, col:RED, sw:3.4 }, .55, .8);
    const ck = [{ w:"At " }, v + " = " + numT(x0), { w:" it says  " }, numT(valAt(M.wrong.L, x0)), " = ", numT(valAt(M.wrong.R, x0)), { w:"  — not true any more" }];
    const ch = Math.min(fs * 1.05, (W - 2 * p - fs) / mW(ck, 1));
    add({ id:"mC", k:"m", toks:ck, x:cx, y:Math.min(H - p - ch, y1 + tall * h * .5 + fs * 1.4), h:ch, anchor:"middle", col:RED, box:1, bf:"#fff1f2", bs:"#fca5a5" }, .6, .95);
  }
  /* ---------------- many paths, one answer ---------------- */
  function addPaths(add){
    const O = otherPath(); if(!O) return;
    const fs = G.fs, W = G.W, H = G.H, p = G.pad, gap = fs * 1.2;
    const cols = [{ P:O.A, t:O.mine ? "Your moves" : "One way", x0:p, x1:W / 2 - gap / 2 }, { P:O.B, t:O.mine ? "The planned moves" : "Another way", x0:W / 2 + gap / 2, x1:W - p }];
    const metrics = P => P.lines.map(e => { const tl = sideK(e.L), tr = sideK(e.R); return { e, tl, tr, wl:mW(tl, 1), wr:mW(tr, 1), tall:hasFr(tl) || hasFr(tr) ? 2.4 : 1.4 }; });
    const ms = cols.map(c => metrics(c.P));
    const hT = clamp(fs * .85, 11, 20);
    let h = 99;
    cols.forEach((c, ci) => {
      const m = ms[ci], units = Math.max(...m.map(r => r.wl)) + Math.max(...m.map(r => r.wr)) + 1.5;
      const vert = m.reduce((a, r) => a + r.tall, 0) + (m.length - 1) * .95;
      h = Math.min(h, (c.x1 - c.x0 - fs * .5) / units, (H - 2 * p - hT * 2.4) / vert);
    });
    h = clamp(h, 9, fs * 1.4);
    cols.forEach((c, ci) => {
      const m = ms[ci], P = c.P, wl = Math.max(...m.map(r => r.wl)), wr = Math.max(...m.map(r => r.wr));
      const cx = (c.x0 + c.x1) / 2, ex = cx - (wl + wr + 1.5) * h / 2 + (wl + .75) * h;
      add({ id:"ptH" + ci, k:"m", toks:[{ w:c.t + " · " + P.moves.length + (P.moves.length === 1 ? " move" : " moves") }], x:cx, y:p + hT * .7, h:hT, anchor:"middle", col:ci ? PUR : BLU }, .05 + .2 * ci, .4 + .2 * ci);
      let y = p + hT * 2;
      m.forEach((r, j) => {
        y += r.tall * h / 2;
        const last = j === m.length - 1, d0 = .1 + .2 * ci + .5 * j / m.length, d1 = Math.min(1, d0 + .3);
        add({ id:`pt${ci}L${j}`, k:"m", toks:r.tl, x:ex - .75 * h, y, h, anchor:"end", col:BLU }, d0, d1);
        add({ id:`pt${ci}E${j}`, k:"m", toks:[relS(r.e)], x:ex, y, h, anchor:"middle", col:j && r.e.rel && P.lines[j - 1].rel !== r.e.rel ? PUR : MUTED }, d0, d1);
        add({ id:`pt${ci}R${j}`, k:"m", toks:r.tr, x:ex + .75 * h, y, h, anchor:"start", col:GRN }, d0, d1);
        if(last){ const x0 = ex - .75 * h - r.wl * h - h * .4, x1 = ex + .75 * h + r.wr * h + h * .4, hh = r.tall * h + h * .3; add({ id:`pt${ci}B`, k:"rect", x:x0, y:y - hh / 2, w:x1 - x0, hh, rx:hh * .25, fill:GREENF, stroke:GREEN, sw:2, z:-1 }, d0, d1); }
        y += r.tall * h / 2;
        if(!last){
          const mv = P.moves[j], ph = clamp(h * .46, 8, 18), py = y + h * .48;
          const sides = changedSides(P.lines[j], P.lines[j + 1], mv);
          const pp = (id, x) => add({ id, k:"pill", x, y:py, h:ph, toks:moveK(mv), dash:isRewrite(mv), fill:isRewrite(mv) ? "#fff" : PURF }, d0, d1);
          if(sides.E) pp(`pt${ci}pE${j}`, ex);
          if(sides.L) pp(`pt${ci}pL${j}`, ex - .75 * h - r.wl * h / 2);
          if(sides.R) pp(`pt${ci}pR${j}`, ex + .75 * h + r.wr * h / 2);
          y += h * .95;
        }
      });
    });
    add({ id:"ptMid", k:"line", x0:W / 2, x1:W / 2, y0:p, y1:H - p, col:"#e2e8f0", sw:2 }, .1, .4);
  }

  /* ---------------- inequalities (tab 4) ---------------- */
  /* the numbers that make it true: a dot at each whole number, green when it works (and, at the end, the graph) */
  function addTL(add, box, o){
    const st = S.R.set; if(!st || !st.x || !truthOn()) return;
    const fs = G.fs, W = box.x1 - box.x0, b = qv(st.x), c = Math.round(b);
    const n = W > 640 ? 7 : W > 430 ? 5 : 4, lo = c - n, hi = c + n, pad = fs * .6;
    const u = (W - 2 * pad) / (hi - lo + 1), X = k => box.x0 + pad + (k - lo + .5) * u;
    const graph = o.mode === "graph", test = o.mode === "test", v = xv(), big = graph && box.y1 - box.y0 > 130;
    const lf = clamp(Math.min(fs * (big ? .8 : .7), u * .44), 9, big ? 19 : 15), dr = clamp(u * (big ? .2 : .16), 4, big ? 12 : 9), capH = clamp(fs * .6, 10, 14);
    const ay = big ? box.y0 + (box.y1 - box.y0) * .6 : box.y1 - lf * 1.75 - dr * .6, x0 = X(lo) - u * .5, x1 = X(hi) + u * .5;
    add({ id:"tlA", k:"line", x0, x1, y0:ay, y1:ay, col:LINE, sw:2 }, test ? .05 : null, test ? .3 : null);
    add({ id:"tlC", k:"u", t:graph ? "the answer on a number line" : "which numbers make it true?", x:box.x0 + 2, y:box.y0 + capH * .8, h:capH, col:MUTED, wt:850, anchor:"start" }, .1, .4);
    const every = u >= lf * 1.9 ? 1 : 2;
    for(let k = lo; k <= hi; k++){
      const x = X(k), ok = trueAt(o.eq, Q(k)), t = (k - lo) / (hi - lo + 1);
      add({ id:"tlK" + k, k:"line", x0:x, x1:x, y0:ay - 4, y1:ay + 4, col:LINE, sw:1.4 }, test ? .05 : null, test ? .3 : null);
      if((k - lo) % every === 0) add({ id:"tlN" + k, k:"m", toks:[k < 0 ? "−" + Math.abs(k) : String(k)], x, y:ay + dr + lf * .85, h:lf, anchor:"middle", col:MUTED }, test ? .05 : null, test ? .3 : null);
      const dl = test ? .22 + .62 * t : null, de = test ? dl + .12 : null, fade = graph ? .28 : 1;
      add({ id:"tG" + k, k:"circ", x, y:ay, r:dr, fill:"#22c55e", stroke:GREEN, sw:1.6, o:ok ? fade : 0, z:1 }, dl, de);
      add({ id:"tW" + k, k:"circ", x, y:ay, r:dr, fill:"#fff", stroke:"#fca5a5", sw:1.6, o:ok ? 0 : fade, z:1 }, dl, de);
      if(o.mode === "wrong" && o.ref && ok !== trueAt(o.ref, Q(k))) add({ id:"tM" + k, k:"circ", x, y:ay, r:dr * 1.75, stroke:RED, sw:2.2, z:2 }, .1, .5);
      if(o.ring === k) add({ id:"tR" + k, k:"circ", x, y:ay, r:dr * 1.8, stroke:RED, sw:2.6, z:2 }, .4, .8);
    }
    const capR = (id, t, col) => add({ id, k:"u", t, x:box.x1 - 2, y:box.y0 + capH * .8, h:capH, col, wt:900, anchor:"end" }, .15, .5);
    if(o.mode === "wrong") capR("tlSw", "sign kept: some numbers changed!", RED);
    else if(o.mode === "turn") capR("tlSt", "sign turned round: the same numbers again", PUR);
    else if(o.mode === "dots" && o.c > 0) capR("tlS" + o.c, `line ${o.c + 1}: the same numbers`, GREEN);
    if(graph){
      const lt = st.rel === "lt" || st.rel === "le", xb = box.x0 + pad + (b - lo + .5) * u, sw = clamp(dr * 1.05, 4, 9);
      add({ id:"tRay", k:"line", x0:xb, x1:lt ? x0 - 2 : x1 + 2, y0:ay, y1:ay, col:GREEN, sw, head:sw * 2.6, z:2, from:{ dr:0 } }, .25, .8);
      add({ id:"tB", k:"circ", x:xb, y:ay, r:dr * 1.35, fill:strictR(st.rel) ? "#fff" : GREEN, stroke:GREEN, sw:3, z:3 }, .1, .35);
      const lab = [v, " " + RELS[st.rel] + " ", ...(st.x.n < 0 ? ["−"] : []), ...absNumK(st.x)];
      const lh = clamp(lf * (big ? 1.6 : 1.25), 11, big ? 34 : 20);
      add({ id:"tBl", k:"m", toks:lab, x:clamp(xb, box.x0 + mW(lab, lh) / 2 + 4, box.x1 - mW(lab, lh) / 2 - 4), y:ay - dr * 1.35 - lh * (hasFr(lab) ? 1.15 : .8), h:lh, anchor:"middle", col:GREEN, halo:1, z:3 }, .45, .9);
    }
  }
  /* why the sign turns round: × (−1) is a half-turn of the number line about 0 */
  function addWhy(add, ph){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, mv = MOVES().find(isFlip) || { k:"mul", v:Q(-1) };
    const k = isInt(mv.v) ? Math.abs(mv.v.n) : 2, a = Math.max(1, Math.min(k, 4)), b = a + 3;
    const m = b + 1, u = (W - 2 * p - fs * 2) / (2 * m + 1), X = t => W / 2 + t * u, ay = H * .62;
    const lf = clamp(Math.min(fs * .62, u * .5), 8, 16), dr = clamp(u * .2, 5, 10), th = Math.min(fs * 1.5, (W - 2 * p) / 9);
    add({ id:"wyA", k:"line", x0:X(-m - .5), x1:X(m + .5), y0:ay, y1:ay, col:LINE, sw:2.2 });
    for(let t = -m; t <= m; t++){
      add({ id:"wyK" + t, k:"line", x0:X(t), x1:X(t), y0:ay - 4, y1:ay + 4, col:LINE, sw:1.4 });
      if(u >= lf * 1.9 || t % 2 === 0) add({ id:"wyN" + t, k:"m", toks:[t < 0 ? "−" + Math.abs(t) : String(t)], x:X(t), y:ay + lf * 1.3, h:lf, anchor:"middle", col:t === 0 ? INK : MUTED });
    }
    /* the arcs and the line through 0 stay under the caption */
    const room = ay - (p + th * 2.25 + fs * 1.1) - lf, htb = Math.max(lf * 1.5, Math.min(b * u * .62, room)), hta = htb * a / b;
    add({ id:"wyZ", k:"line", x0:X(0), x1:X(0), y0:ay - Math.max(htb + lf * .6, 20), y1:ay + 8, col:"#cbd5e1", sw:1.6, dash:"5 5" }, .1, .5);
    const dot = (id, t, col, op, dl) => add({ id, k:"circ", x:X(t), y:ay, r:dr, fill:col, stroke:"#fff", sw:2, o:op, z:2 }, dl, dl == null ? null : dl + .2);
    const lab = (id, t, txt, col, op, dl) => add({ id, k:"m", toks:[txt], x:X(t), y:ay - dr - lf * 1.1, h:lf * 1.1, anchor:"middle", col, o:op, halo:1, z:2 }, dl, dl == null ? null : dl + .2);
    const s1 = [String(a), "  <  ", String(b)], s2 = ["−" + a, "  >  ", "−" + b];
    dot("wyDa", a, BLU, ph ? .3 : 1); dot("wyDb", b, GRN, ph ? .3 : 1);
    lab("wyLa", a, String(a), BLU, ph ? .3 : 1); lab("wyLb", b, String(b), GRN, ph ? .3 : 1);
    add({ id:"wyS1", k:"m", toks:s1, x:W / 2, y:p + th * .9, h:th, anchor:"middle", col:INK }, .05, .4);
    if(ph >= 1){
      add({ id:"wyHa", k:"hop", x0:X(a), x1:X(-a), y:ay, up:-1, ht:hta, col:PUR, dash:true, from:{ dr:0 } }, .05, .7);
      add({ id:"wyHb", k:"hop", x0:X(b), x1:X(-b), y:ay, up:-1, ht:htb, col:PUR, dash:true, from:{ dr:0 } }, .05, .7);
      dot("wyDa2", -a, BLU, 1, .6); dot("wyDb2", -b, GRN, 1, .6);
      lab("wyLa2", -a, "−" + a, BLU, 1, .6); lab("wyLb2", -b, "−" + b, GRN, 1, .6);
      const cap = [{ w:"× (−1): a half-turn about 0" }];
      add({ id:"wyC", k:"m", toks:cap, x:W / 2, y:p + th * 2.25, h:Math.min(fs * .9, (W - 2 * p) / mW(cap, 1)), anchor:"middle", col:PUR }, .1, .5);
    }
    if(ph >= 2){
      add({ id:"wyS2", k:"m", toks:s2, x:W / 2, y:ay + lf * 3.4 + th * .6, h:th, anchor:"middle", col:PUR, box:1, bf:"#f5f3ff", bs:"#c4b5fd" }, .05, .5);
      const cap2 = [{ w:"the order turned round, so the sign turns round" }];
      add({ id:"wyC2", k:"m", toks:cap2, x:W / 2, y:Math.min(H - p - fs * .6, ay + lf * 3.4 + th * 1.75), h:Math.min(fs * .78, (W - 2 * p) / mW(cap2, 1)), anchor:"middle", col:MUTED }, .3, .7);
    }
  }
  /* still true? put the boundary, a number in the run and one outside into the first inequality */
  function addCheck4(add){
    const L0 = LINES()[0], fs = G.fs, W = G.W, H = G.H, p = G.pad, v = xv(), st = S.R.set, T = testNums(), cx = W / 2;
    const row = (id, t, col, extra, ok) => { const xq = typeof t === "number" ? Q(t) : t, l = valAt(L0.L, xq), r = valAt(L0.R, xq), good = trueAt(L0, xq);
      return { id, toks:[v + " = " + numT(xq) + ":   ", numT(l), extra ? "  =  " : "  " + RELS[L0.rel] + "  ", numT(r), ...(extra ? [{ w:"   " + extra }] : [])], col, ok:ok === false ? null : good }; };
    const rows = [row("ckB", st.x, AMB, strictR(st.rel) ? "the boundary: not included" : "the boundary: included", false), row("ckI", T.inn, GRN), row("ckO", T.out, RED)];
    const L0w = mW(LM[0].tl, 1) + mW(LM[0].tr, 1) + 1.5, h0 = Math.min(fs * 1.5, (W - 2 * p - fs) / L0w);
    const title = [{ w:"Put numbers into the first inequality" }], th = Math.min(fs * .95, (W - 2 * p) / mW(title, 1));
    const tlb = { x0:p, x1:W - p, y0:H - p - Math.min(122, fs * 4.3), y1:H - p };
    let y = p + th * .8;
    add({ id:"ckT", k:"m", toks:title, x:cx, y, h:th, anchor:"middle", col:MUTED }, .25, .5);
    y += th * .8 + LM[0].tall * h0 * .5 + fs * .3;
    const ex0 = cx - L0w * h0 / 2 + (mW(LM[0].tl, 1) + .75) * h0;
    add({ id:"L0", k:"m", toks:LM[0].tl, x:ex0 - .75 * h0, y, h:h0, anchor:"end", col:BLU });
    add({ id:"E0", k:"m", toks:[relS(L0)], x:ex0, y, h:h0, anchor:"middle", col:MUTED });
    add({ id:"R0", k:"m", toks:LM[0].tr, x:ex0 + .75 * h0, y, h:h0, anchor:"start", col:GRN });
    y += LM[0].tall * h0 * .5;
    const per = (tlb.y0 - fs * .4 - y) / rows.length;
    rows.forEach((r, i) => {
      const h = Math.min(fs * 1.3, per / 2.3, (W - 2 * p - fs * 3.2) / Math.max(1, mW(r.toks, 1))), yy = y + per * (i + .5);
      add({ id:r.id, k:"m", toks:r.toks, x:cx, y:yy, h, anchor:"middle", col:r.col }, .3 + .16 * i, .6 + .16 * i);
      if(r.ok != null){ const bx = cx + mW(r.toks, h) / 2 + h * 1.05; add({ id:r.id + "b", k:"badge", x:bx, y:yy, r:h * .55, t:r.ok ? "✓" : "✗", col:r.ok ? GRN : RED, fill:r.ok ? GREENF : REDF }, .45 + .16 * i, .75 + .16 * i); }
    });
    addTL(add, tlb, { eq:L0, mode:"dots", c:0 });
  }
  /* the tempting mistake: the sign kept */
  function addMis4(add, M){
    const fs = G.fs, W = G.W, H = G.H, p = G.pad, v = xv(), L = S.R.plan.lines, Lj = L[M.j];
    const tj = [sideK(Lj.L), sideK(Lj.R)], tw = [sideK(M.wrong.L), sideK(M.wrong.R)];
    const units = Math.max(mW(tj[0], 1), mW(tw[0], 1)) + Math.max(mW(tj[1], 1), mW(tw[1], 1)) + 1.5;
    const tlb = { x0:p, x1:W - p, y0:H - p - Math.min(122, fs * 4.3), y1:H - p };
    const h = Math.min(fs * 1.6, (W - 2 * p - fs * 2) / units), cx = W / 2, wl = Math.max(mW(tj[0], 1), mW(tw[0], 1));
    const ex = cx - units * h / 2 + (wl + .75) * h, tall = hasFr(tj[0]) || hasFr(tj[1]) ? 2.5 : 1.42;
    const y0 = p + tall * h * .5 + fs * .3, yP = y0 + tall * h * .5 + h * .7, y1 = yP + h * .75 + h * .71;
    add({ id:"mjL", k:"m", toks:tj[0], x:ex - .75 * h, y:y0, h, anchor:"end", col:BLU });
    add({ id:"mjE", k:"m", toks:[relS(Lj)], x:ex, y:y0, h, anchor:"middle", col:MUTED });
    add({ id:"mjR", k:"m", toks:tj[1], x:ex + .75 * h, y:y0, h, anchor:"start", col:GRN });
    const ph = clamp(h * .44, 9, 24), toks = moveK(M.mv);
    add({ id:"mPl", k:"pill", x:ex - .75 * h - mW(tj[0], h) / 2, y:yP, h:ph, toks }, .05, .4);
    add({ id:"mPr", k:"pill", x:ex + .75 * h + mW(tj[1], h) / 2, y:yP, h:ph, toks }, .05, .4);
    add({ id:"mL", k:"m", toks:tw[0], x:ex - .75 * h, y:y1, h, anchor:"end", col:RED }, .3, .7);
    add({ id:"mE", k:"m", toks:[relS(M.wrong)], x:ex, y:y1, h, anchor:"middle", col:RED }, .3, .7);
    add({ id:"mR", k:"m", toks:tw[1], x:ex + .75 * h, y:y1, h, anchor:"start", col:RED }, .3, .7);
    add({ id:"mX", k:"cross", x:ex + .75 * h + mW(tw[1], h) + h * .9, y:y1, r:h * .32, col:RED, sw:3.4 }, .55, .8);
    const L0 = L[0], tq = Q(M.t), ck = [{ w:"Try " }, v + " = " + numT(tq), { w:": it fits that, but the first line says  " }, numT(valAt(L0.L, tq)), " " + RELS[L0.rel] + " ", numT(valAt(L0.R, tq)), { w:"  — not true" }];
    const ch = Math.min(fs * 1.0, (W - 2 * p - fs) / mW(ck, 1));
    add({ id:"mC", k:"m", toks:ck, x:cx, y:Math.min(tlb.y0 - ch * 1.4, y1 + h * .75 + fs * 1.3), h:ch, anchor:"middle", col:RED, box:1, bf:"#fff1f2", bs:"#fca5a5" }, .6, .95);
    addTL(add, tlb, { eq:L0, mode:"dots", c:0, ring:M.t });
  }

  /* ---------------- the keyframes of every step ---------------- */
  function sc(f){ const s = scener(null); f(s.add); return s.m; }
  function phaseAt(k){
    if(S.q.tab === 3) return "t3";
    if(S.q.tab === 4) return "iq";
    if(BR >= 0 && IDX.fade != null && k < IDX.fade) return "br";
    return "full";
  }
  function workScene(c, ph, o){
    return sc(add => {
      const B = boxes(ph);
      if(ph === "br") addDnl(add, B.dnl, o && o.hop != null ? o.hop : c, o && o.hop != null ? o.hop : null);
      if(ph === "t3" || ph === "t3end"){
        if(story()) addBars(add, B.top, Object.assign({}, o && o.top));
        else addFormula(add, B.top, Object.assign({ sub:true }, o && o.top));
        if(story()) addLet(add, B.top, false);
      }
      addWin(add, B.win, c, o);
      if(B.tl) addTL(add, B.tl, (o && o.tl) || { eq:LINES()[c], mode:"dots", c });
    });
  }
  function buildTL(){
    if(S.q.tab === 5) return buildTL5();
    const n = MOVES().length;
    ST.forEach((st, k) => {
      const id = st.id; let m;
      const ph = phaseAt(k);
      if(id === "card") return;
      if(id === "test"){ TL[k] = [{ p:1, sc:workScene(0, "iq", { caps:true, tl:{ eq:LINES()[0], mode:"test", c:0 } }) }]; return; }
      if(id === "why"){ TL[k] = [{ p:.3, sc:sc(a => addWhy(a, 0)) }, { p:.8, sc:sc(a => addWhy(a, 1)) }, { p:1, sc:sc(a => addWhy(a, 2)) }]; return; }
      if((m = /^m(\d+)$/.exec(id)) && S.q.tab === 4 && isFlip(MOVES()[+m[1]])){
        /* the sign turns round: kept, the numbers change; turned, the same numbers again */
        const i = +m[1], L = LINES(), wrong = { L:L[i + 1].L, R:L[i + 1].R, rel:L[i].rel };
        const kept = workScene(i + 1, "iq", { flip:{ j:i + 1, state:"wrong" }, tl:{ eq:wrong, ref:L[i + 1], mode:"wrong", c:i + 1 } });
        const turned = workScene(i + 1, "iq", { flip:{ j:i + 1, state:"turn" }, tl:{ eq:L[i + 1], mode:"turn", c:i + 1 } });
        TL[k] = [{ p:.24, sc:workScene(i, "iq", { pill:i }) }, { p:.46, sc:kept }, { p:.6, sc:kept }, { p:.82, sc:turned }, { p:.91, sc:turned }, { p:1, sc:workScene(i + 1, "iq", {}) }];
        return;
      }
      if(id === "see") TL[k] = [{ p:1, sc:workScene(0, ph, { caps:true }) }];
      else if(id === "dnl") TL[k] = [{ p:1, sc:workScene(0, "br", { caps:false }) }];
      else if(id === "fade") TL[k] = [{ p:1, sc:workScene(BR, "full", { dl:.22, de:1 }) }];
      else if((m = /^lcd(\d+)$/.exec(id))){ const i = +m[1]; TL[k] = [{ p:1, sc:workScene(i, ph, { ring:i }) }]; }
      else if((m = /^m(\d+)$/.exec(id))){
        const i = +m[1], hop = ph === "br" ? i : null;
        TL[k] = [{ p:.42, sc:workScene(i, ph, { pill:i, hop }) }, { p:1, sc:workScene(i + 1, ph, {}) }];
      }
      else if(id === "let") TL[k] = [{ p:1, sc:sc(add => addLet(add, { x0:G.pad, x1:G.W - G.pad, y0:G.pad, y1:G.H - G.pad }, true)) }];
      else if(id === "bar") TL[k] = [{ p:1, sc:sc(add => { const B = boxes("t3"); addBars(add, B.top, {}); addLet(add, B.top, false); }) }];
      else if(id === "eq") TL[k] = [{ p:1, sc:workScene(0, "t3", { caps:true }) }];
      else if(id === "frm") TL[k] = [{ p:1, sc:sc(add => addFormula(add, boxes("t3").top, { sub:false })) }];
      else if(id === "sub") TL[k] = [{ p:1, sc:needTidy() ? sc(add => addFormula(add, boxes("t3").top, { sub:true })) : workScene(0, "t3", { caps:true }) }];
      else if(id === "tidy") TL[k] = [{ p:1, sc:workScene(0, "t3", { caps:true }) }];
      else if(id === "check"){
        if(S.q.tab === 3){
          const line = story() ? [S.q.st.check(qv(X0())), "  ✓"] : [S.q.fo.check(qv(X0()) === Math.round(qv(X0())) ? qv(X0()) : X0()), "  ✓"];
          TL[k] = [{ p:1, sc:workScene(n, "t3end", { top:{ vals:true, chips:false, sub:false, line, lineCol:GREEN, lineId:"chk" } }) }];
        } else if(S.q.tab === 4) TL[k] = [{ p:1, sc:sc(addCheck4) }];
        else TL[k] = [{ p:1, sc:sc(addCheck) }];
      }
      else if(id === "mis") TL[k] = [{ p:1, sc:sc(addMis) }];
      else if(id === "paths") TL[k] = [{ p:1, sc:sc(addPaths) }];
      else if(id === "ans"){
        if(S.q.tab === 3){
          const words = story() ? S.q.st.ans(qv(X0())) : null;
          const line = story() ? [{ w:words }] : formula() ? ansToks() : null;
          TL[k] = [{ p:1, sc:workScene(n, "t3end", { ans:true, top:{ vals:true, chips:false, sub:false, line, lineCol:GREEN, lineId:"ansL" } }) }];
        } else if(S.q.tab === 4) TL[k] = [{ p:1, sc:workScene(n, "iqend", { ans:true, tl:{ eq:LINES()[n], mode:"graph", c:n } }) }];
        else TL[k] = [{ p:1, sc:workScene(n, "end", { ans:true }) }];
      }
    });
  }
  function ansToks(){
    const f = S.q.fo, x0 = X0();
    if(f.pct) return [f.letter + " = " + numT(x0), { w:`: a rate of ${+(qv(x0) * 100).toFixed(4)}% a year` }];
    return [f.letter + " = " + numT(x0), ...(f.unit ? [{ up:" " + f.unit }] : []), { w:":  " + f.what }];
  }


  /* ---------------- tab 5 on the board: the numbers twin beside the letters, the build, the checks ---------------- */
  const SUBJC = "#c2410c", BUILDC = "#ea580c", BUILDF = "#fff7ed", BUILDS = "#fdba74";
  LCOL = SUBJC;
  /* the lines of both columns, as tokens, with one height per line (so the two columns stay level) */
  function lit5Metrics(){
    const L = LINES(), TW = twinOn() ? S.R.plan.twin : null, o = LO();
    const tk = e => { const tl = lK(e.L, o), tr = lK(e.R, o); return { tl, tr, wl:mW(tl, 1), wr:mW(tr, 1), tall:Math.max(lTall(e.L), lTall(e.R)) }; };
    const lit = L.map(tk), tw = TW ? TW.map(tk) : null;
    const T = lit.map((m, j) => Math.max(m.tall, tw ? tw[j].tall : 0));
    const pills = (twin) => MOVES().map((mv, i) => { const c = changedSides5(L[i], L[i + 1], mv); return { toks:lmoveK(twin ? twinMove(mv) : mv, twin), L:c.L, R:c.R, E:c.E, dash:lisRewrite(mv) }; });
    return { lit, tw, T, pl:pills(false), pt:TW ? pills(true) : null };
  }
  let M5 = null;
  function boxes5(){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, hd = clamp(fs * (twinOn() ? 2.3 : 1.3), 22, 58), bot = H - p;
    if(!twinOn()) return { lit:{ x0:p, x1:W - p, y0:p + hd, y1:bot }, hd };
    if(W >= 620){
      const un = ms => ms.reduce((a, m) => Math.max(a, m.wl), 0) + ms.reduce((a, m) => Math.max(a, m.wr), 0) + 2.4;
      const fr = M5 ? clamp(un(M5.tw) / (un(M5.tw) + un(M5.lit)), .3, .5) : .42;
      const gap = fs * 1.3, wT = (W - 2 * p - gap) * fr;
      return { tw:{ x0:p, x1:p + wT, y0:p + hd, y1:bot }, lit:{ x0:p + wT + gap, x1:W - p, y0:p + hd, y1:bot }, div:p + wT + gap / 2, hd };
    }
    const mid = p + (bot - p) * .44;
    return { tw:{ x0:p, x1:W - p, y0:p + hd, y1:mid }, lit:{ x0:p, x1:W - p, y0:mid + hd, y1:bot }, hd };
  }
  /* the size of the big line: the same in both columns */
  function win5Size(B){
    const one = (ms, box) => {
      let wl = 0, wr = 0, tall = 1.42;
      ms.forEach((m, j) => { wl = Math.max(wl, m.wl); wr = Math.max(wr, m.wr); tall = Math.max(tall, M5.T[j]); });
      const units = wl + wr + 2.4, bw = box.x1 - box.x0, bh = box.y1 - box.y0;
      return { h:Math.max(10, Math.min(G.fs * 2.05, (bw - G.fs * .4) / units, bh / (tall * 1.64 + 2.45))), wl, wr, units };
    };
    const a = one(M5.lit, B.lit), b = M5.tw ? one(M5.tw, B.tw) : null;
    const h = b ? Math.min(a.h, b.h) : a.h;
    const ex = (m, box) => (box.x0 + box.x1) / 2 - m.units * h / 2 + (m.wl + .75) * h;
    return { h, exL:ex(a, B.lit), exT:b ? ex(b, B.tw) : 0 };
  }
  function addWin5(add0, box, c, o, col, ms, pills, ex, hC, pre){
    const add = (sp, dl, de) => { sp.out = .32; return add0(sp, dl, de); };
    const T = M5.T, pr = h => h * .46 * 1.62 + h * .42;
    const ys = [], hs = [];
    let y = 0; hs[c] = hC; ys[c] = 0;
    for(let j = c - 1; j >= Math.max(0, c - 4); j--){
      const s = c - j, h = hC * SLOT_SC[s];
      y -= T[j + 1] * hs[j + 1] / 2 + pr(hs[j + 1]) + T[j] * h / 2;
      ys[j] = y; hs[j] = h;
    }
    const lo = Math.max(0, c - 4), top = ys[lo] - T[lo] * hs[lo] / 2, bot = T[c] * hC / 2 + pr(hC), bh = box.y1 - box.y0;
    let off = box.y0 + (bh - (bot - top)) / 2 - top;
    if(off + top < box.y0 - 1) off = box.y1 - bot;
    for(let j = lo; j <= c; j++){
      const s = c - j, h = hs[j], yy = ys[j] + off, m = ms[j];
      let op = SLOT_O[s];
      if(yy - T[j] * h / 2 < box.y0 - h * .2) op = 0;
      if(op <= 0) continue;
      const fr = j === c ? { y:yy + h * .55 } : null;
      add({ id:pre + "L" + j, k:"m", toks:m.tl, x:ex - .75 * h, y:yy, h, anchor:"end", col:col[0], o:op, from:fr }, o.dl, o.de);
      add({ id:pre + "E" + j, k:"m", toks:["="], x:ex, y:yy, h, anchor:"middle", col:MUTED, o:op, from:fr }, o.dl, o.de);
      add({ id:pre + "R" + j, k:"m", toks:m.tr, x:ex + .75 * h, y:yy, h, anchor:"start", col:col[1], o:op, from:fr }, o.dl, o.de);
      const pj = j < c ? j : (o.pill === c ? c : -1);
      if(pj >= 0 && pills[pj]){
        const P = pills[pj], hb = pj < c ? hs[pj + 1] : hC, ph = clamp(hb * .44, 9, 26), py = yy + T[j] * h / 2 + pr(hb) / 2, po = pj < c ? SLOT_O[c - (pj + 1)] : 1;
        if(po > 0){
          const put1 = (id, x) => add({ id, k:"pill", x, y:py, h:ph, toks:P.toks, dash:P.dash, fill:P.dash ? "#fff" : PURF, o:po, from:{ y:py + ph * .8 } }, o.dl != null ? o.dl : .05, o.dl != null ? o.de : .55);
          const wP = mW(P.toks, ph) + ph * 1.3, xL = Math.min(ex - .75 * h - m.wl * h / 2, ex - wP / 2 - ph * .25), xR = Math.max(ex + .75 * h + m.wr * h / 2, ex + wP / 2 + ph * .25);
          if(P.E) put1(pre + "pE" + pj, ex);
          if(P.L) put1(pre + "pL" + pj, xL);
          if(P.R) put1(pre + "pR" + pj, xR);
        }
      }
      if(o.ans && j === c){
        const x0 = Math.max(box.x0, ex - .75 * h - m.wl * h - h * .45), x1 = Math.min(box.x1, ex + .75 * h + m.wr * h + h * .45), hh = T[j] * h * .86 + h * .34;
        add({ id:pre + "ansBox", k:"rect", x:x0, y:yy - hh / 2, w:x1 - x0, hh, rx:hh * .22, fill:GREENF, stroke:GREEN, sw:2.2, z:-1 }, .1, .6);
      }
    }
  }
  /* both columns at line c, with their headings */
  function win5Scene(c, o){
    o = o || {};
    return sc(add => {
      const B = boxes5(), Z = win5Size(B), fs = G.fs, ch = clamp(fs * .62, 10, 15);
      if(B.tw){
        const t0 = B.tw.y0 - B.hd;
        add({ id:"hT", k:"u", t:"WITH NUMBERS", x:(B.tw.x0 + B.tw.x1) / 2, y:t0 + ch * .9, h:ch, col:MUTED, wt:900 }, .05, .4);
        const toks = [];
        litLetters().forEach((l, i) => { if(i) toks.push(", "); toks.push(l, " = ", ...lnumK(S.q.env[l].q, S.q.env[l].pk, LO())); });
        const eh = Math.min(fs * .82, (B.tw.x1 - B.tw.x0 - 8) / Math.max(1, mW(toks, 1)));
        add({ id:"hTv", k:"m", toks, x:(B.tw.x0 + B.tw.x1) / 2, y:t0 + ch * 1.9 + eh * .55, h:eh, anchor:"middle", col:INK }, .1, .5);
        add({ id:"hL", k:"u", t:"WITH LETTERS", x:(B.lit.x0 + B.lit.x1) / 2, y:B.lit.y0 - B.hd + ch * .9, h:ch, col:MUTED, wt:900 }, .05, .4);
        if(B.div != null) add({ id:"hDiv", k:"line", x0:B.div, x1:B.div, y0:G.pad, y1:G.H - G.pad, col:"#e2e8f0", sw:1.6, dash:"6 6" }, .05, .4);
        addWin5(add, B.tw, c, o, [BLU, GRN], M5.tw, M5.pt, Z.exT, Z.h, "t");
      }
      addWin5(add, B.lit, c, o, [BLU, GRN], M5.lit, M5.pl, Z.exL, Z.h, "l");
    });
  }
  /* the build: start with the subject and follow the formula; then the undo, last thing first */
  function addBuild(add){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, C = LCH, o = LO(), L0 = LINES()[0];
    /* the formula at the top */
    const ft = [...lK(L0.L, o), " = ", ...lK(L0.R, o)], fh = Math.min(fs * 1.9, (W - 2 * p) / Math.max(1, mW(ft, 1)));
    const fy = p + fh * Math.max(lTall(L0.L), lTall(L0.R)) * .5 + fh * .2;
    add({ id:"bF", k:"m", toks:ft, x:W / 2, y:fy, h:fh, anchor:"middle", col:INK }, .02, .3);
    const st = C.stages.map(x => lK(x.e, o)), ops = C.stages.slice(1).map(x => lbuildK(x.mv)), und = C.stages.slice(1).map(x => lmoveK(x.mv));
    const end = [" = ", ...lK(C.other, o)];
    const tallS = Math.max(...C.stages.map(x => lTall(x.e)));
    const room = { y0:fy + fh * 1.2, y1:H - p };
    /* across: boxes and arrows in one row */
    const pad = .9, aw = ops.map((t, i) => Math.max(3.2, Math.max(mW(t, 1), mW(und[i], 1)) * .8 + 1.6));
    const units = st.reduce((a, t) => a + mW(t, 1) + pad, 0) + aw.reduce((a, b) => a + b, 0) + mW(end, 1);
    let h = Math.min(fs * 1.45, (W - 2 * p) / units, (room.y1 - room.y0) / (tallS + 5.2));
    const nS = st.length, hDown = Math.min(fs * 1.7, (W - 2 * p) * .55 / Math.max(...st.map(t => mW(t, 1) + pad)), (room.y1 - room.y0) / nS / (tallS + 1.6));
    const across = h >= fs * .72 && !(hDown > h * 1.25);
    if(across){
      const rowY = room.y0 + (room.y1 - room.y0) * .4, x0 = W / 2 - units * h / 2;
      let x = x0;
      st.forEach((t, i) => {
        const w = (mW(t, 1) + pad) * h, hh = h * (tallS + .5), dl = .12 + i * .16;
        add({ id:"bB" + i, k:"rect", x, y:rowY - hh / 2, w, hh, rx:h * .3, fill:i ? BUILDF : "#fff", stroke:i ? BUILDS : SUBJC, sw:2 }, dl, dl + .14);
        add({ id:"bS" + i, k:"m", toks:t, x:x + w / 2, y:rowY, h, anchor:"middle", col:INK }, dl, dl + .14);
        x += w;
        if(i < ops.length){
          const a = aw[i] * h, ay = rowY, ph = clamp(h * .62, 9, 22), dla = dl + .08;
          add({ id:"bA" + i, k:"line", x0:x + h * .2, x1:x + a - h * .2, y0:ay, y1:ay, col:BUILDC, sw:2.6, head:9, from:{ dr:0 } }, dla, dla + .14);
          add({ id:"bO" + i, k:"pill", x:x + a / 2, y:ay - h * (tallS * .5 + .2) - ph * .5, h:ph, toks:ops[i], fill:BUILDF, stroke:BUILDS, col:BUILDC }, dla, dla + .14);
          /* the undo, under it: last thing first */
          if(buildUndo()){ const uy = rowY + h * (tallS * .5 + 1.45), n = ops.length - i, du = .6 + (ops.length - 1 - i) * .1;
          add({ id:"bU" + i, k:"line", x0:x + a - h * .2, x1:x + h * .2, y0:uy, y1:uy, col:PUR, sw:2.4, head:8, dash:"6 5", from:{ dr:0 } }, du, du + .12);
          add({ id:"bUp" + i, k:"pill", x:x + a / 2, y:uy + ph * 1.05, h:ph, toks:und[i], col:PUR }, du, du + .12);
          add({ id:"bUn" + i, k:"badge", x:x + a / 2, y:uy - ph * .95, r:ph * .5, t:String(n), col:PUR, fill:"#fff" }, du, du + .12); }
          x += a;
        }
      });
      add({ id:"bE", k:"m", toks:end, x, y:rowY, h, anchor:"start", col:INK }, .12 + ops.length * .16 + .1, .12 + ops.length * .16 + .25);
      add({ id:"bCap", k:"u", t:"build it: what the formula does to " + S.q.s, x:x0, y:rowY - h * (tallS * .5 + 1.5) - fs * .4, h:clamp(fs * .6, 10, 14), col:BUILDC, anchor:"start", wt:900 }, .1, .3);
      if(buildUndo()) add({ id:"bCapU", k:"u", t:"undo it: last thing first", x:x0, y:rowY + h * (tallS * .5 + 1.45) + clamp(h * .62, 9, 22) * 2.4, h:clamp(fs * .6, 10, 14), col:PUR, anchor:"start", wt:900 }, .6, .8);
      return;
    }
    /* down: one stage under another (a narrow board) */
    const n = st.length, rowH = (room.y1 - room.y0) / n;
    h = Math.min(fs * 1.7, (W - 2 * p) * .55 / Math.max(...st.map(t => mW(t, 1) + pad)), rowH / (tallS + 1.6));
    const cx = W * .42;
    st.forEach((t, i) => {
      const y = room.y0 + rowH * (i + .5), w = (mW(t, 1) + pad) * h, hh = h * (tallS + .5), dl = .12 + i * .16;
      add({ id:"bB" + i, k:"rect", x:cx - w / 2, y:y - hh / 2, w, hh, rx:h * .3, fill:i ? BUILDF : "#fff", stroke:i ? BUILDS : SUBJC, sw:2 }, dl, dl + .14);
      add({ id:"bS" + i, k:"m", toks:t, x:cx, y, h, anchor:"middle", col:INK }, dl, dl + .14);
      if(i === n - 1) add({ id:"bE", k:"m", toks:end, x:cx + w / 2 + h * .15, y, h, anchor:"start", col:INK }, dl + .1, dl + .24);
      if(i < ops.length){
        const y0 = y + hh / 2 + 3, y1 = room.y0 + rowH * (i + 1.5) - hh / 2 - 3, ph = clamp(h * .62, 9, 20);
        add({ id:"bA" + i, k:"line", x0:cx, x1:cx, y0, y1, col:BUILDC, sw:2.4, head:8, from:{ dr:0 } }, dl + .08, dl + .2);
        add({ id:"bO" + i, k:"pill", x:cx + ph * 2.4 + mW(ops[i], ph) / 2, y:(y0 + y1) / 2, h:ph, toks:ops[i], fill:BUILDF, stroke:BUILDS, col:BUILDC }, dl + .08, dl + .2);
        const du = .6 + (ops.length - 1 - i) * .1, ux = cx - (mW(t, h) + pad * h) / 2 - ph * 2.2;
        if(!buildUndo()) return;
        add({ id:"bU" + i, k:"line", x0:ux, x1:ux, y0:y1, y1:y0 + ph * .2, col:PUR, sw:2.2, head:8, dash:"6 5", from:{ dr:0 } }, du, du + .12);
        const px = Math.max(p + mW(und[i], ph) / 2 + ph * .6, ux - ph * .6 - mW(und[i], ph) / 2 - ph * .5);
        add({ id:"bUp" + i, k:"pill", x:px, y:(y0 + y1) / 2 + ph * .3, h:ph, toks:und[i], col:PUR }, du, du + .12);
        add({ id:"bUn" + i, k:"badge", x:ux, y:y0 - ph * .55, r:ph * .45, t:String(ops.length - i), col:PUR, fill:"#fff" }, du, du + .12);
      }
    });
  }
  /* still true? the numbers into the new formula, and back into the first one */
  function addCheck5(add){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, q = S.q, s = q.s, o = LO(), env = q.env, a = litAns(), v = litVal();
    const l1 = [{ t:s, c:SUBJC }, " = ", ...lK(a, o)];
    const l2 = [{ t:s, c:SUBJC }, " = ", ...lK(a, LO({ env })), " = ", ...lnumK(v.q, v.pk, o)];
    const all = LO({ env, s:"\u0000" }), l3 = [...lK(q.eq.L, all), " = ", ...lK(q.eq.R, all)];
    const t1 = lTall(a), mx = Math.max(mW(l1, 1), mW(l2, 1)) + 2;
    const h = Math.min(fs * 2, (W - 2 * p) / mx, (H - 2 * p) / (t1 * 2 + 5));
    const cap = clamp(fs * .64, 10, 15), cx = W / 2;
    const y1 = H * .2 + h * t1 * .4, y2 = y1 + h * (t1 + .9), y3 = y2 + h * (t1 * .5 + 1.6) + cap;
    add({ id:"cT", k:"u", t:"PUT THE NUMBERS INTO THE NEW FORMULA", x:cx, y:Math.max(p + cap, y1 - h * t1 * .5 - cap * 1.6), h:cap, col:MUTED, wt:900 }, .02, .3);
    add({ id:"cL1", k:"m", toks:l1, x:cx, y:y1, h, anchor:"middle", col:INK }, .05, .35);
    add({ id:"cL2", k:"m", toks:l2, x:cx, y:y2, h, anchor:"middle", col:GREEN }, .3, .6);
    add({ id:"cOk", k:"badge", x:cx + mW(l2, h) / 2 + h * .8, y:y2, r:h * .38, t:"✓", col:GREEN, fill:GREENF }, .55, .7);
    const h3 = Math.min(h * .72, (W - 2 * p) / Math.max(1, mW(l3, 1) + 3));
    add({ id:"cT3", k:"u", t:"AND BACK IN THE FIRST FORMULA", x:cx, y:y3 - h3 * .9 - cap, h:cap, col:MUTED, wt:900 }, .62, .8);
    add({ id:"cL3", k:"m", toks:l3, x:cx, y:y3 + h3 * .2, h:h3, anchor:"middle", col:INK }, .65, .85);
    add({ id:"cOk3", k:"badge", x:cx + mW(l3, h3) / 2 + h3 * .8, y:y3 + h3 * .2, r:h3 * .38, t:"✓", col:GREEN, fill:GREENF }, .82, .95);
  }
  /* the tempting mistake */
  function addMis5(add){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, q = S.q, s = q.s, o = LO(), M = S.R.mis, v = litVal();
    const lw = [{ t:s, c:SUBJC }, " = ", ...lK(M.end.R, o)];
    const ln2 = [{ t:s, c:SUBJC }, " = ", ...lK(M.end.R, LO({ env:q.env })), " " + fx2(M.wv)];
    const lr = [{ w:"but with numbers " }, { t:s, c:SUBJC }, " = ", ...lnumK(v.q, v.pk, o)];
    const t1 = lTall(M.end.R), h = Math.min(fs * 1.9, (W - 2 * p) / (Math.max(mW(lw, 1), mW(ln2, 1)) + 3), (H - 2 * p) / (t1 * 2 + 5));
    const cx = W / 2, y1 = H * .24, y2 = y1 + h * (t1 + 1), y3 = y2 + h * (t1 * .5 + 1.6), cap = clamp(fs * .64, 10, 15);
    add({ id:"mT", k:"u", t:"THE TEMPTING MISTAKE", x:cx, y:Math.max(p + cap, y1 - h * t1 * .5 - cap * 1.6), h:cap, col:RED, wt:900 }, .02, .3);
    add({ id:"mW", k:"m", toks:lw, x:cx, y:y1, h, anchor:"middle", col:RED }, .05, .35);
    add({ id:"mX", k:"cross", x:cx + mW(lw, h) / 2 + h * .8, y:y1, r:h * .3, col:RED, sw:3.4 }, .35, .5);
    add({ id:"mN", k:"m", toks:ln2, x:cx, y:y2, h:h * .82, anchor:"middle", col:RED }, .4, .7);
    add({ id:"mR", k:"m", toks:lr, x:cx, y:y3, h:h * .82, anchor:"middle", col:GREEN, box:1, bf:GREENF, bs:"#86efac" }, .65, .95);
  }
  /* formula first or numbers first? three more sets of numbers in a table */
  function addFirst(add){
    const W = G.W, H = G.H, p = G.pad, fs = G.fs, q = S.q, s = q.s, o = LO(), rows = S.R.rows, a = litAns();
    const top = [{ t:s, c:SUBJC }, " = ", ...lK(a, o)], th = Math.min(fs * 1.6, (W - 2 * p) / (mW(top, 1) + 2));
    const ty = p + th * lTall(a) * .5 + th * .3;
    add({ id:"fF", k:"m", toks:top, x:W / 2, y:ty, h:th, anchor:"middle", col:INK, box:1, bf:GREENF, bs:"#86efac" }, .02, .3);
    const cols = litLetters().concat([s]), n = cols.length;
    const cell = (env, l) => lnumK(env[l].q, env[l].pk, o);
    const wcol = cols.map(l => Math.max(1.4, ...rows.map(r => mW(cell(r, l), 1))) + 1.1);
    const cap0 = clamp(fs * .66, 10, 15), units = wcol.reduce((x, y) => x + y, 0), y0 = ty + th * lTall(a) * .5 + th * .5 + cap0 * .5, room = H - p - y0 - cap0 * 3.4;
    const h = Math.max(8, Math.min(fs * 1.25, (W - 2 * p) * .92 / units, room / 7.6)), rh = h * 1.9, tw = units * h, x0 = W / 2 - tw / 2;
    let x = x0;
    cols.forEach((l, j) => {
      const w = wcol[j] * h, cxj = x + w / 2;
      add({ id:"fH" + j, k:"m", toks:[l === s ? { t:l, c:SUBJC } : l], x:cxj, y:y0 + rh * .5, h, anchor:"middle", col:MUTED }, .1, .3);
      rows.forEach((r, i) => {
        const dl = l === s ? .45 + i * .14 : .2 + i * .06;
        add({ id:`fC${i}_${j}`, k:"m", toks:cell(r, l), x:cxj, y:y0 + rh * (i + 1.5), h, anchor:"middle", col:l === s ? GREEN : INK }, dl, dl + .12);
      });
      if(j) add({ id:"fV" + j, k:"line", x0:x, x1:x, y0:y0 + rh * .1, y1:y0 + rh * 3.95, col:"#e2e8f0", sw:1.4 }, .1, .3);
      x += w;
    });
    add({ id:"fHl", k:"line", x0:x0, x1:x0 + tw, y0:y0 + rh, y1:y0 + rh, col:LINE, sw:1.6 }, .1, .3);
    const nm = MOVES().filter(mv => mv.k !== "lswap").length, cap = cap0, yc = y0 + rh * 4 + cap * 1.3;
    add({ id:"fN", k:"u", t:`Numbers first: three equations to solve, ${nm} ${nm === 1 ? "move" : "moves"} each`, x:W / 2, y:yc, h:cap, col:MUTED, wt:850 }, .55, .75);
    add({ id:"fG", k:"u", t:"Formula first: change the subject once, then put the numbers in", x:W / 2, y:yc + cap * 1.6, h:cap, col:GREEN, wt:900 }, .7, .9);
  }
  function buildTL5(){
    const n = MOVES().length;
    M5 = lit5Metrics();
    ST.forEach((st, k) => {
      const id = st.id; let m;
      if(id === "card") return;
      if(id === "build") TL[k] = [{ p:1, sc:sc(addBuild) }];
      else if(id === "start") TL[k] = [{ p:1, sc:win5Scene(0, {}) }];
      else if((m = /^m(\d+)$/.exec(id))){ const i = +m[1]; TL[k] = [{ p:.42, sc:win5Scene(i, { pill:i }) }, { p:1, sc:win5Scene(i + 1, {}) }]; }
      else if(id === "check") TL[k] = [{ p:1, sc:sc(addCheck5) }];
      else if(id === "mis") TL[k] = [{ p:1, sc:sc(addMis5) }];
      else if(id === "first") TL[k] = [{ p:1, sc:sc(addFirst) }];
      else if(id === "ans") TL[k] = [{ p:1, sc:win5Scene(n, { ans:true }) }];
    });
  }

/* =====================================================================
   READING WHAT IS TYPED — exact fractions, never decimals
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* a number: −7, 7/2, −3.5, 3 1/2, x = 5, 5% (when a percentage is asked for) */
function readNum(raw, o){
  o = o || {};
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").replace(/^\$\s*/, "").replace(/\s*(cm|m\/s²|m\/s|m|s|°c|°f|years?|weeks?|days?|dollars?)$/, "").trim();
  let pct = false;
  if(/%$/.test(s)){ pct = true; s = s.slice(0, -1).trim(); }
  let m, v = null, frac = false, simp = true, dec = false;
  if((m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s))){ const d = +m[4]; if(!d) return { err:"zero" }; v = Q((+m[2] * d + +m[3]) * (m[1] ? -1 : 1), d); frac = true; simp = gcd(+m[3], d) === 1; }
  else if((m = /^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/.exec(s))){ const n = +m[2], d = +m[3]; if(!d) return { err:"zero" }; v = Q(n * (m[1] ? -1 : 1), d); frac = true; simp = gcd(n, d) === 1 && d > 0; if(d < 0) return { err:"negbot", v }; }
  else if(/^-?\d+(\.\d+)?$/.test(s)){ v = s[0] === "-" ? qng(decQ(s.slice(1))) : decQ(s); dec = s.includes("."); }
  else if(/^-?\.\d+$/.test(s)){ v = decQ(s.replace(".", "0.")); dec = true; }
  else return { err:"read" };
  if(pct && !o.pct) return { err:"pct" };
  if(pct) v = qdv(v, Q(100));
  return { v, frac, simp, dec, pct };
}
const NUM_MSG = { read:"Type a number, like 7, −3 or a fraction like 7/2.", zero:"The bottom of a fraction can't be 0.", pct:"Type it as a number, without %.",
  negbot:"Put the − on the top of the fraction, not the bottom.", empty:"Type your answer first." };

/* a side of an equation: its value as a × letter + b, and how it is written */
function readLin(src, v){
  const s = String(src).replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").toLowerCase();
  if(!s) return { err:"empty" };
  let i = 0, br = false, fr = false;
  const peek = () => s[i];
  const add = (a, b) => ({ a:qa(a.a, b.a), b:qa(a.b, b.b) });
  const neg = a => ({ a:qng(a.a), b:qng(a.b) });
  const mul = (f, g) => { if(!qz(f.a) && !qz(g.a)) throw "nl"; return { a:qa(qm(f.a, g.b), qm(g.a, f.b)), b:qm(f.b, g.b) }; };
  function expr(){
    const tops = [term()];
    while(peek() === "+" || peek() === "-"){ const sg = s[i++]; const u = term(); tops.push(sg === "-" ? neg(u) : u); }
    const out = tops.reduce(add, { a:ZERO, b:ZERO });
    out.tops = tops; return out;
  }
  function term(){
    let f = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; f = mul(f, unary()); }
      else if(c === "/"){ i++; fr = true; const g = unary(); if(!qz(g.a)) throw "nl"; if(qz(g.b)) throw "zero"; f = { a:qdv(f.a, g.b), b:qdv(f.b, g.b) }; }
      else if(c === "(" || (c && /[a-z]/.test(c)) || (c && /\d/.test(c) && /[a-z)]/.test(s[i - 1] || ""))){ f = mul(f, atom()); }
      else break;
    }
    return f;
  }
  function unary(){ if(peek() === "-"){ i++; return neg(unary()); } if(peek() === "+"){ i++; return unary(); } return atom(); }
  function atom(){
    const c = peek();
    if(c === "("){ i++; br = true; const e = expr(); if(peek() !== ")") throw "close"; i++; return { a:e.a, b:e.b }; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(m){ i += m[0].length; return { a:ZERO, b:decQ(m[0]) }; }
    if(c === v){ i++; return { a:ONE, b:ZERO }; }
    if(c && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  try {
    const e = expr();
    if(i < s.length) throw s[i] === ")" ? "open" : "read";
    const nx = e.tops.filter(t => !qz(t.a)).length, nn = e.tops.filter(t => qz(t.a) && !qz(t.b)).length;
    return { a:e.a, b:e.b, br, fr, nx, nn, n:e.tops.length };
  } catch(err){ return { err:typeof err === "string" ? err : "read" }; }
}
const LIN_MSG = { nl:"Only one letter at a time: x × x isn't used here.", zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.",
  letter:"Use the letter in the question.", end:"Something is missing at the end.", read:"Type it like 3x + 4 = 19, using the letter in the question.", empty:"Type the whole line, with = in it." };
function readEq(raw, v){
  const s = String(raw == null ? "" : raw).trim();
  if(!s) return { err:"empty" };
  const parts = s.split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { err:"eq" };
  const L = readLin(parts[0], v), R = readLin(parts[1], v);
  if(L.err) return { err:L.err }; if(R.err) return { err:R.err };
  return { L, R };
}
LIN_MSG.eq = "Type one = sign, with something on each side.";
const linEq = (p, ts) => { const l = lin(ts); return qeq(p.a, l.a) && qeq(p.b, l.b); };
/* plain text typed into a line, shown back as maths so the student sees what was read */
function prettyLine(raw, v){
  return esc(String(raw)).replace(/\*/g, " × ").replace(/[-−]/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/÷/g, " ÷ ")
    .replace(/[a-z]/gi, ch => `<i class="lv">${ch}</i>`).replace(/\s+/g, " ").replace(/\(\s*−\s*/g, "(−").trim();
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const fmt = q => { FMT.v = q.v || "x"; FMT.dec = !!q.dec; };
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const BIG = h => `<div class="bigEq">${h}</div>`;
/* the working as the tool writes it: = under =, each move a pill under both sides */
function workGrid(lines, moves, o){
  o = o || {};
  const rows = [], nc = o.num ? `<div class="cN"></div>` : "";
  lines.forEach((e, i) => {
    if(i > 0){
      const mv = moves[i - 1], blank = o.blank === i - 1;
      const c = mv ? changedSides(lines[i - 1], e, mv) : { L:true, R:true };
      const pill = blank ? `<span class="pl blank">?</span>` : mv ? pillH(mv) : "";
      rows.push(`${nc}<div class="cL mvR">${c.L || blank ? pill : ""}</div><div class="cE mvR">${c.E && !blank ? pill : ""}</div><div class="cR mvR">${c.R || blank ? pill : ""}</div>`);
    }
    const tag = o.num ? `<div class="cN">${o.label ? o.label(i) : i + 1}</div>` : "";
    const cls = o.hl === i ? " hl" : o.bad === i ? " bad" : "", turn = i > 0 && e.rel && lines[i - 1].rel && e.rel !== lines[i - 1].rel ? " flipR" : "";
    rows.push(`${tag}<div class="cL${cls}">${sideH(e.L)}</div><div class="cE${cls}${turn}">${relH(e)}</div><div class="cR${cls}">${sideH(e.R)}</div>`);
  });
  return `<div class="wgrid${o.num ? " num" : ""}${o.small ? " small" : ""}">${rows.join("")}</div>`;
}
/* the working that solves it, for the feedback */
function solHTML(q, o){
  fmt(q);
  const P = pathOf(q.eq, null);
  return `<div class="sol">${workGrid(P.lines, P.moves, Object.assign({ small:true }, o || {}))}</div>`;
}

/* =====================================================================
   FORMULAS (Change the subject): the working = under =, and a formula typed
   ===================================================================== */
const LOs = s => ({ s, sc:SUBJC, dec:FMT.dec });
const lhE = (e, s) => lH(e, LOs(s));
const litEq = (e, s) => `${lhE(e.L, s)}<span class="op">=</span>${lhE(e.R, s)}`;
function litGrid(lines, moves, s, o){
  o = o || {};
  const rows = [], nc = o.num ? `<div class="cN"></div>` : "";
  lines.forEach((e, i) => {
    if(i > 0){
      const mv = moves[i - 1], c = changedSides5(lines[i - 1], e, mv), blank = o.blank === i - 1;
      const pill = blank ? `<span class="pl blank">?</span>` : `<span class="pl${lisRewrite(mv) ? " rw" : ""}">${lmoveH(mv, o.twin)}</span>`;
      rows.push(`${nc}<div class="cL mvR">${c.L || blank ? pill : ""}</div><div class="cE mvR">${c.E && !blank ? pill : ""}</div><div class="cR mvR">${c.R || blank ? pill : ""}</div>`);
    }
    const tag = o.num ? `<div class="cN">${i + 1}</div>` : "";
    const cls = o.hl === i ? " hl" : o.bad === i ? " bad" : "";
    rows.push(`${tag}<div class="cL${cls}">${lhE(e.L, s)}</div><div class="cE${cls}">=</div><div class="cR${cls}">${lhE(e.R, s)}</div>`);
  });
  return `<div class="wgrid${o.num ? " num" : ""}${o.small ? " small" : ""}">${rows.join("")}</div>`;
}
/* a formula typed for the subject: "(v − u)/t", or "a = (v − u)/t" either way round */
function readLitAns(raw, s){
  const t = String(raw == null ? "" : raw).trim();
  if(!t) return { err:"Type the formula for " + s + "." };
  if(/±|\+-|\+\/-/.test(t)) return { pm:true };
  const r = parseLit(t.includes("=") ? t : s + " = " + t);
  if(r.err) return { err:r.err };
  const e = r.eq;
  if(e.L.t === "v" && e.L.s === s && t.includes("=")) return { E:e.R };
  if(e.R.t === "v" && e.R.s === s) return { E:e.L };
  if(!t.includes("=")) return { E:e.R };
  return { err:`Write it as ${s} = …, with ${s} on its own.` };
}

/* =====================================================================
   THE QUESTIONS
   Equations come from the tool's own makeQ (so the board can always draw
   them) with a filter for the level; a few are built here (fraction
   answers, three fractions). Every item is one question and one answer.
   ===================================================================== */
const PEOPLE = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(PEOPLE); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set(), USED_SID = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const ANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const nMoves = q => pathOf(q.eq, null).moves.length;
const realMoves = q => pathOf(q.eq, null).moves.filter(m => !isRewrite(m)).length;
const intCoefs = e => e.L.concat(e.R).every(function ok(t){ if(t.t === "f") return false; if(t.t === "b") return isInt(t.k) && t.in.every(ok); return isInt(t.c); });
/* Sweet keeps it gentle: each side starts with a positive term, and no number in the working is over 60 */
const maxNum = q => { let m = 0; pathOf(q.eq, null).lines.forEach(e => e.L.concat(e.R).forEach(function w(t){ const c = t.t === "b" || t.t === "f" ? t.k : t.c; m = Math.max(m, Math.abs(qv(c))); (t.in || t.top || []).forEach(w); })); return m; };
const tame = q => !negT(q.eq.L[0]) && !negT(q.eq.R[0]) && maxNum(q) <= 60;
/* a question from the tool's maker, kept to the ones the item wants */
function toolQ(lv, tab, kind, ok){
  const k0 = Array.isArray(kind) ? null : kind;
  return fresh(() => {
    const kk = k0 || pick(kind);
    const q = makeQ(genSet({ ans:ANS[lv] }), tab, kk);
    if(q.kind !== kk) return null;
    if(!okQ(q).ok) return null;
    const R = derive(q);
    if(!R.x0 && kk !== "always") return null;
    if(lv === "sweet" && !tame(q)) return null;
    if(lv === "mild" && maxNum(q) > 99) return null;
    if(ok && !ok(q, R)) return null;
    return q;
  }, q => "t" + tab + qText(q));
}
/* a question built here (the tool's maker doesn't make these) */
function custQ(tab, kind, eq){ const q = { tab, kind, eq, v:"x" }; return okQ(q).ok ? q : null; }
const qFracTwo = () => fresh(() => { const a = rnd(2, 9); let p = 0; while(p === 0 || p % a === 0) p = (Math.random() < .5 ? -1 : 1) * rnd(1, 3 * a); const b = (Math.random() < .5 ? -1 : 1) * rnd(1, 15), c = qa(qm(Q(a), Q(p, a)), Q(b)); return custQ(1, "two", { L:[X(a), N(b)], R:[N(c)] }); }, q => "c" + qText(q));
const qFracBoth = () => fresh(() => { let a = rnd(2, 9), c = rnd(2, 9); while(Math.abs(a - c) < 2) c = rnd(2, 9); const k = a - c; let p = 0; while(p === 0 || p % k === 0) p = rnd(-12, 12); const b = (Math.random() < .5 ? -1 : 1) * rnd(1, 12), d = p + b; if(d === 0) return null; return custQ(1, "both", { L:[X(a), N(b)], R:[X(c), N(d)] }); }, q => "c" + qText(q));
const qFracBrk = () => fresh(() => { const a = rnd(2, 6); let b = 0; while(b === 0) b = (Math.random() < .5 ? -1 : 1) * rnd(1, 8); let c = 0; while(c === 0 || c % a === 0) c = rnd(-30, 40); return custQ(1, "brk", { L:[B(a, [X(1), N(b)])], R:[N(c)] }); }, q => "c" + qText(q));
const qThree = () => fresh(() => { const ds = shuffle([2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), L0 = ds.reduce(lcm, 1); if(L0 > 30) return null; const m = rnd(1, 3), x = L0 * m * (Math.random() < .25 ? -1 : 1); const c = ds.reduce((s, d) => s + x / d, 0); return custQ(2, "three", { L:ds.map(d => F(1, [X(1)], d)), R:[N(c)] }); }, q => "c" + qText(q));

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => {
    if(f.slips) f.slips = f.slips.filter(x => x.v && !qeq(x.v, f.ans));
    f.base = base; base += 1;
  });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
/* the model for a question, and where it stops before the answer is checked */
function withModel(it, mq, stop){
  if(!mq || !okQ(mq).ok) return it;
  return Object.assign(it, { mq, stop:stop || "last" });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const xL = q => LV(q.v || "x");
const xIs = (q, v) => M(`${xL(q)} = ${numH(v)}`);

/* ---------------- slips: the usual wrong turns, each with its own message ---------------- */
function wrongLines(Lj, mv){
  const out = [], x = xL({ v:FMT.v });
  const one = applyMove(Lj, mv);
  const push = (eq, msg, kind) => { if(eqT(eq) !== eqT(one) && solveSet(eq).x !== undefined) out.push({ eq, msg, kind }); };
  if(mv.k === "add"){
    const cs = one.L.length < Lj.L.length ? "L" : one.R.length < Lj.R.length ? "R" : null;
    if(cs){
      const opp = applyMove(Lj, { k:"add", x:mv.x, v:qng(mv.v) });
      push(cs === "L" ? { L:one.L, R:opp.R } : { L:opp.L, R:one.R }, `${moveSay(mv)}: the <b>same</b> move on both sides. On one side ${MX(moveH({ k:"add", x:mv.x, v:qng(mv.v) }))} was done instead.`, "sign");
      push(cs === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one. A move done to one side only doesn't keep it true.`, "one");
    }
  }
  if(mv.k === "div"){
    const xs = isNumS(Lj.R) && Lj.L.length === 1 && Lj.L[0].t === "x" ? "L" : isNumS(Lj.L) && Lj.R.length === 1 && Lj.R[0].t === "x" ? "R" : null;
    if(xs){
      const c = (xs === "L" ? Lj.R : Lj.L)[0].c, a = (xs === "L" ? Lj.L : Lj.R)[0].c;
      push(xs === "L" ? { L:[X(1)], R:[N(qs(c, a))] } : { L:[N(qs(c, a))], R:[X(1)] }, `${MX(absXH(a))} means ${MX(numH(a) + " × " + x)}: undo it by dividing both sides by ${MX(numH(a))}, not by taking ${MX(numH(a))} away.`, "op");
    }
    const xsd = lin(Lj.L).a.n !== 0 ? "L" : "R";
    push(xsd === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one.`, "one");
  }
  if(mv.k === "mul"){
    const xsd = lin(Lj.L).a.n !== 0 ? "L" : "R";
    push(xsd === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one.`, "one");
    const dv = applyMove(Lj, { k:"div", v:mv.v });
    push(dv, `${x} is divided by ${MX(numH(mv.v))}: undo it by <b>multiplying</b> by ${MX(numH(mv.v))}.`, "op");
  }
  if(mv.k === "exp"){
    const firstOnly = ts => tidyS(ts.flatMap(t => t.t === "b" ? [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT)) : [cloneT(t)]));
    push({ L:firstOnly(Lj.L), R:firstOnly(Lj.R) }, `Multiply <b>each</b> term in the bracket by the number in front: only the first term was multiplied.`, "exp");
  }
  if(mv.k === "lcd"){
    const fr = ts => tidyS(ts.flatMap(t => t.t === "f" || ((t.t === "x" || t.t === "n") && t.c.d > 1) ? mulTerm(t, mv.v) : [cloneT(t)]));
    push({ L:fr(Lj.L), R:fr(Lj.R) }, `Multiply <b>every</b> term by ${MX(numH(mv.v))}, the whole numbers too, or it isn't the same equation.`, "lcd");
  }
  if(mv.k === "col"){
    const bad = ts => { const xs = ts.filter(t => t.t === "x"); if(xs.length < 2 || !xs.some(t => qv(t.c) < 0)) return null; const out = []; let done = false; ts.forEach(t => { if(t.t === "x"){ if(!done){ out.push(X(xs.reduce((s, u) => qa(s, qab(u.c)), ZERO))); done = true; } } else out.push(cloneT(t)); }); return collectS(out); };
    const bl = bad(Lj.L), br = bad(Lj.R);
    if(bl || br) push({ L:bl || one.L, R:br || one.R }, `Collect with the signs: a taken-away ${x}-term is taken away.`, "col");
  }
  return out.filter(w => solveSet(w.eq).x && !trueAt(w.eq, solveSet(Lj).x || ZERO));
}
function slipsOf(q){
  fmt(q);
  const P = pathOf(q.eq, null), out = [];
  P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => { const s = solveSet(w.eq); if(s.x) out.push({ v:s.x, msg:w.msg }); }));
  return out;
}

/* ================= SOLVE ================= */
function solveWhy(q, extra){
  fmt(q);
  const x0 = solveSet(q.eq).x;
  return `Do the same to both sides each time:${solHTML(q)}${extra || `Check: put ${xIs(q, x0)} into the first equation and both sides come to ${MX(numH(valAt(q.eq.L, x0)))}.`}`;
}
function gSolve(lv, q, cat){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const it = item({ cat:cat || (q.tab === 2 ? "kt-frac" : "kt-solve"), q:`Solve.`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(x0, { slips:slipsOf(q) })], why:why(solveWhy(q)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}

/* ================= WHAT WAS DONE? (a move between two lines) ================= */
function moveWrongs(Lj, mv){
  const c = [], a = mv.v ? qab(mv.v) : ONE, x = Lj.L.concat(Lj.R);
  if(mv.k === "add"){
    c.push({ k:"add", x:mv.x, v:qng(mv.v) });
    if(isInt(a) && a.n > 1) c.push({ k:"div", v:a }, { k:"mul", v:a });
    c.push({ k:"add", x:!mv.x, v:mv.v }, { k:"add", x:mv.x, v:qm(mv.v, Q(2)) });
  }
  if(mv.k === "div" || mv.k === "mul" || mv.k === "lcd"){
    c.push({ k:mv.k === "div" ? "mul" : "div", v:a }, { k:"add", v:qng(a) }, { k:"add", v:a });
    x.forEach(t => { if(t.t === "n" && isInt(t.c) && Math.abs(t.c.n) > 1 && !qeq(qab(t.c), a)) c.push({ k:mv.k === "lcd" ? "mul" : mv.k, v:qab(t.c) }); });
  }
  if(mv.k === "exp" || mv.k === "col") c.push({ k:mv.k === "exp" ? "col" : "exp" }, { k:"swap" });
  const target = eqT(applyMove(Lj, mv));
  const seen = [];
  return c.filter(m => { if(sameMove(m, mv) || seen.some(s => sameMove(s, m))) return false; if(m.k !== "exp" && m.k !== "col" && m.k !== "swap" && eqT(applyMove(Lj, m)) === target) return false; seen.push(m); return true; });
}
const moveWords = mv => mv.k === "lcd" ? `Multiply every term by ${numT(mv.v)}` : moveSay(mv);
function gMove(lv, q, j, typed){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  if(j == null) j = P.moves.findIndex(m => !isRewrite(m));
  const mv = P.moves[j]; if(!mv) return null;
  const Lj = P.lines[j], Lk = P.lines[j + 1], x = xL(q);
  const say = `${moveWords(mv)}: ${MX(eqH(Lj))} becomes ${MX(eqH(Lk))}.`;
  const base = { cat:"kt-move", working:workGrid([Lj, Lk], [mv], { blank:0 }), why:why(say + (isRewrite(mv) ? " It is written another way: nothing changes but how it looks." : " The same move on both sides keeps it true.")) };
  let it;
  if(!typed || isRewrite(mv)){
    const wr = moveWrongs(Lj, mv).map(moveWords);
    it = item(Object.assign(base, { q:`What was done to both sides?`, mc:mcOf(moveWords(mv), shuffle(wr)) }));
  } else {
    it = item(Object.assign(base, { q:`What was done to both sides? Type the move.`, lines:[`<span class="whenL">The move:</span>@F0@`],
      fields:[{ t:"mv", from:Lj, to:Lk, mv, letter:q.v || "x" }] }));
  }
  return withModel(it, q, { before:j });
}

/* ================= THE NEXT LINE ================= */
/* a side as boxes: the signs between terms printed, a box for each number */
function frameSide(ts, fields){
  let h = "";
  ts.forEach((t, i) => {
    const neg = negT(t), op = i ? `<span class="op">${neg ? "−" : "+"}</span>` : "";
    const box = v => { fields.push(num(v, { frame:true })); return `@F${fields.length - 1}@`; };
    if(t.t === "n") h += op + box(i ? qab(t.c) : t.c);
    else if(t.t === "x"){
      const a = qab(t.c);
      if(qeq(a, ONE)) h += (i ? op : neg ? "−" : "") + LV(FMT.v);
      else h += op + box(i ? a : t.c) + LV(FMT.v);
    }
    else if(t.t === "b") h += op + box(i ? qab(t.k) : t.k) + `(${sideH(t.in)})`;
  });
  return h;
}
function frameOK(e){ return e.L.concat(e.R).every(t => (t.t === "n" || t.t === "x") ? isInt(t.c) : t.t === "b" && isInt(t.k) && t.in.every(u => isInt(u.c))); }
function gNext(lv, q, j, typed){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  if(j == null) j = 0;
  const mv = P.moves[j]; if(!mv) return null;
  const Lj = P.lines[j], Lk = P.lines[j + 1];
  if(!typed && !frameOK(Lk)) typed = true;
  const c = changedSides(Lj, Lk, mv), pill = pillH(mv);
  const mvRow = `<div class="cL mvR">${c.L ? pill : ""}</div><div class="cE mvR">${c.E ? pill : ""}</div><div class="cR mvR">${c.R ? pill : ""}</div>`;
  const ask = mv.k === "exp" ? "Expand the brackets. Write the new line." : mv.k === "col" ? "Collect like terms. Write the new line." : mv.k === "lcd" ? `Multiply every term by ${MX(numH(mv.v))}. Write the new line.` : `${moveSay(mv)}. Write the new line.`;
  const fields = [];
  let ansRow;
  if(typed){ fields.push({ t:"eq", to:Lk, mv, from:Lj, letter:q.v || "x" }); ansRow = `<div class="cAll">@F0@</div>`; }
  else ansRow = `<div class="cL">${frameSide(Lk.L, fields)}</div><div class="cE">=</div><div class="cR">${frameSide(Lk.R, fields)}</div>`;
  const grid = `<div class="wgrid ans">${`<div class="cL">${sideH(Lj.L)}</div><div class="cE">=</div><div class="cR">${sideH(Lj.R)}</div>`}${mvRow}${ansRow}</div>`;
  const it = item({ cat:"kt-next", q:ask, lines:[grid], fields, typedLine:typed,
    why:why(`${moveWords(mv)}: ${MX(eqH(Lj))} becomes ${MX(eqH(Lk))}.` + (mv.k === "lcd" ? ` Each bottom divides into ${numH(mv.v)}, so the fractions are gone.` : "")) });
  return withModel(it, q, { before:j });
}

/* ================= STILL TRUE? (put a number in) ================= */
function gCheck(lv, q){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const cands = [x0, x0, qa(x0, ONE), qs(x0, ONE), qa(x0, Q(2))].concat(slipsOf(q).map(s => s.v)).filter(v => isInt(v) && Math.abs(v.n) <= 20);
  const ints = cands.filter(v => isInt(valAt(q.eq.L, v)) && isInt(valAt(q.eq.R, v)));
  const right = Math.random() < .5;
  const v = right && ints.some(c => qeq(c, x0)) ? x0 : pick(ints.filter(c => !qeq(c, x0))) || x0;
  const l = valAt(q.eq.L, v), r = valAt(q.eq.R, v), yes = qeq(l, r), x = xL(q);
  const lx = lin(q.eq.L).a.n !== 0, rx = lin(q.eq.R).a.n !== 0;
  return item({ cat:"kt-check", q:`Is ${xIs(q, v)} the answer? Put ${xIs(q, v)} into both sides.`, working:BIG(eqH(q.eq)),
    lines:[`<span class="whenL">Left side</span>@F0@`, `<span class="whenL">Right side</span>@F1@`, `<span class="whenL">So is ${xIs(q, v)} the answer?</span>@F2@`],
    fields:[num(l, { side:true }), num(r, { side:true }), { t:"yn", ans:yes ? "yes" : "no" }],
    why:why(`${lx ? MX(subSideH(q.eq.L, v) + " = " + numH(l)) : MX(numH(l))} and ${rx ? MX(subSideH(q.eq.R, v) + " = " + numH(r)) : MX(numH(r))}. ` +
      (yes ? `Both sides are ${MX(numH(l))}, so it is true: ${xIs(q, v)} is the answer.` : `${MX(numH(l))} ≠ ${MX(numH(r))}, so it isn't true: ${xIs(q, v)} isn't the answer (the answer is ${xIs(q, x0)}).`)) });
}

/* ================= HOW MANY ANSWERS? ================= */
const ALW = [["Exactly one number", "one"], ["Every number", "all"], ["No number", "none"]];
function gAlways(lv, q){
  if(!q) return null;
  fmt(q);
  const st = solveSet(q.eq), key = st.all ? "all" : st.none ? "none" : "one";
  const P = pathOf(q.eq, null), end = P.lines[P.lines.length - 1];
  const tail = st.all ? `It ends with ${MX(eqH(end))}: true, with no ${xL(q)} left, so <b>every</b> number makes it true.` : st.none ? `It ends with ${MX(eqH(end))}: false, with no ${xL(q)} left, so <b>no</b> number makes it true.` : `It ends with ${MX(eqH(end))}: exactly one number.`;
  const it = item({ cat:"kt-always", q:`How many numbers make this true?`, working:BIG(eqH(q.eq)), mc:mcFixed(ALW.map(([h, k]) => [h, k === key])), mcRow:true,
    why:why(`Solve it and see what is left:${solHTML(q)}${tail}`) });
  return withModel(it, q, "ans");
}
/* k so that it is true for every number */
function gK(lv){
  const a = rnd(2, 7); let b = 0; while(b === 0) b = (Math.random() < .5 ? -1 : 1) * rnd(1, 9);
  const k = a * b, p = Math.random() < .5 ? rnd(1, 4) : 0;
  const eq = { L:p ? [B(a, [X(1), N(b)]), X(p)] : [B(a, [X(1), N(b)])], R:[X(a + p), N(9999)] };
  FMT.v = "x"; FMT.dec = false;
  const h = eqH(eq).replace("9999", `<i class="lv">k</i>`);
  return item({ cat:"kt-always", q:`What must ${LV("k")} be for this to be true for <b>every</b> number ${LV("x")}?`, working:BIG(h), lines:[`${M(LV("k"))}${EQ}@F0@`],
    fields:[num(Q(k), { slips:[{ v:Q(b), msg:`Expand: ${MX(`${a}(${LV("x")} ${b < 0 ? "−" : "+"} ${Math.abs(b)})`)} gives ${MX(`${a}${LV("x")} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`)}: the number is multiplied too.` }] })],
    why:why(`Expand the left side: ${MX(sideH(collectS(expandS(eq.L))))}. The ${LV("x")}-terms already match, so the numbers must match too: ${MX(LV("k") + " = " + k)}. Then both sides are the same for every ${LV("x")}.`) });
}

/* ================= SPOT THE MISTAKE ================= */
function mistakeOf(q, prefer){
  fmt(q);
  const P = pathOf(q.eq, null), x0 = solveSet(q.eq).x, c = [];
  P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => c.push({ j, w })));
  const ok = c.filter(o => { const W = pathOf(o.w.eq, null); return W.ok && solveSet(o.w.eq).x && W.moves.length <= 6 && !(prefer && !prefer.includes(o.w.kind)); });
  if(!ok.length) return null;
  const o = pick(ok), W = pathOf(o.w.eq, null);
  return { j:o.j, w:o.w, lines:P.lines.slice(0, o.j + 1).concat(W.lines), moves:P.moves.slice(0, o.j + 1).concat(W.moves), bad:o.j + 1, x0, wx:solveSet(o.w.eq).x };
}
function gMistake(lv, q, prefer){
  if(!q) return null;
  const m = mistakeOf(q, prefer); if(!m) return null;
  fmt(q);
  const n = m.lines.length, name = who();
  const lines = []; for(let i = 1; i < n; i++) lines.push(i);
  let opts = lines.map(i => [`Line ${i + 1}`, i === m.bad]);
  if(opts.length > 4){ const lo = clamp(m.bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  const it = item({ cat:"kt-mistake", q:`${name} solved ${M(eqH(q.eq))} and got ${xIs(q, m.wx)}. Which line has the mistake?`,
    working:workGrid(m.lines, m.moves, { num:true }), mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${m.bad + 1}: ${m.w.msg} The working should go:${solHTML(q)}`) });
  return withModel(it, q, { before:m.j });
}

/* ================= MANY PATHS, ONE ANSWER ================= */
function gPaths(lv, q){
  if(!q) return null;
  fmt(q);
  const R = derive(q); if(!R.alt) return null;
  fmt(q);
  const A = R.plan, B0 = R.alt.path, [na, nb] = [who(), who()];
  const bad = Math.random() < .4 ? (Math.random() < .5 ? "A" : "B") : null;
  const spoil = (P0, at) => {
    const ws = wrongLines(P0.lines[at], P0.moves[at]).filter(w => w.kind === "one" || w.kind === "sign" || w.kind === "exp" || w.kind === "lcd");
    if(!ws.length) return null;
    const w = pick(ws), W = pathOf(w.eq, null); if(!W.ok || !solveSet(w.eq).x) return null;
    return { lines:P0.lines.slice(0, at + 1).concat(W.lines), moves:P0.moves.slice(0, at + 1).concat(W.moves), msg:w.msg, x:solveSet(w.eq).x };
  };
  let PA = A, PB = B0, sp = null;
  if(bad === "A"){ sp = spoil(A, 0); if(sp) PA = sp; }
  if(bad === "B"){ sp = spoil(B0, R.alt.at); if(sp) PB = sp; }
  const real = sp ? bad : null;
  const col = (nm, P) => `<div class="pathCol"><div class="pathWho">${nm}</div>${workGrid(P.lines, P.moves, { small:true })}</div>`;
  const right = real === "A" ? `Only ${nb}` : real === "B" ? `Only ${na}` : `Both of them`;
  const opts = [[`Both of them`, !real], [`Only ${na}`, real === "B"], [`Only ${nb}`, real === "A"], [`Neither of them`, false]];
  const firstA = moveWords(PA.moves[0]), firstB = moveWords(PB.moves[R.alt.at] || PB.moves[0]);
  const it = item({ cat:"kt-paths", q:`${na} and ${nb} both solved ${M(eqH(q.eq))}. Who is right?`, working:`<div class="paths">${col(na, PA)}${col(nb, PB)}</div>`,
    mc:mcFixed(opts), mcRow:true,
    why:why(real ? `${right}. ${sp.msg} So that working ends on the wrong answer.` : `Both. ${na} started with “${firstA}” and ${nb} with “${firstB}”: different moves, but every move was done to both sides, so every line stayed true. Many paths, one answer: ${xIs(q, R.x0)}.`) });
  return it;
}

/* ================= WORK BACKWARDS: the missing number ================= */
function gBack(lv, q){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const spots = [];
  ["L", "R"].forEach(sd => q.eq[sd].forEach((t, i) => {
    if(t.t === "n" && isInt(t.c) && Math.abs(t.c.n) > 0) spots.push({ sd, i, ans:qab(t.c) });
    if(t.t === "b"){ if(!qz(qa(x0, t.in.find(u => u.t === "n") ? t.in.find(u => u.t === "n").c : ZERO))) spots.push({ sd, i, br:true, ans:qab(t.k) }); }
  }));
  if(!spots.length) return null;
  const sp = pick(spots), e = cloneE(q.eq), t = e[sp.sd][sp.i];
  if(sp.br) t.k = Q(qv(t.k) < 0 ? -9999 : 9999); else t.c = Q(qv(t.c) < 0 ? -9999 : 9999);
  const h = eqH(e).replace("9999", "@F0@");
  if(!h.includes("@F0@")) return null;
  return item({ cat:"kt-back", q:`${xIs(q, x0)} is the answer. What number goes in the box?`, lines:[`<div class="bigEq">${h}</div>`],
    fields:[num(sp.ans, { int:true })],
    why:why(`Put ${xIs(q, x0)} in: with ${MX(numH(sp.ans))} in the box it reads ${MX(eqH(q.eq))}, and both sides come to ${MX(numH(valAt(q.eq.L, x0)))}.`) });
}

/* ================= THE LOWEST COMMON DENOMINATOR ================= */
function gLcd(lv, q){
  if(!q) return null;
  fmt(q);
  const L0 = lcdOf(q.eq), ds = [...new Set(denomsOf(q.eq))].sort((a, b) => a - b);
  const prod = ds.reduce((a, b) => a * b, 1);
  const it = item({ cat:"kt-lcd", q:`Clear the fractions: what is the smallest number to multiply <b>every</b> term by?`, working:BIG(eqH(q.eq)), lines:[`<span class="whenL">Multiply every term by</span>@F0@`],
    fields:[num(Q(L0), { int:true, lcd:L0, slips:ds.length > 1 ? [{ v:Q(ds.reduce((a, b) => a + b, 0)), msg:`Don't add the bottoms: find the smallest number that ${listAnd(ds.map(String))} all divide into.` }] : [] })],
    why:why(`The bottoms are ${listAnd(ds.map(String))}. The smallest number they all divide into is ${L0}${ds.length > 1 && prod !== L0 ? ` (${prod} works too, but the numbers get bigger)` : ""}. × ${L0} every term and the fractions are gone.`) });
  return withModel(it, q, { beforeLcd:true });
}

/* ================= WORDS: the equation and the answer ================= */
function storyQ(sid){
  for(let t = 0; t < 60; t++){
    const st = STORIES[sid](), q = { tab:3, kind:"words", sid, st, eq:st.eq, v:"x" };
    if(okQ(q).ok && !USED.has("s" + qText(q))){ USED.add("s" + qText(q)); return q; }
  }
  return null;
}
function storyWrongs(q){
  const e = q.eq, L = e.L, R = e.R, c = t => t.c, nR = R[0] && R[0].t === "n" ? R[0].c : ZERO;
  const W = {
    think:() => { const a = c(L[0]), b = qab(c(L[1])); return [{ L:[X(a), N(b)], R:[N(nR)] }, { L:[B(a, [X(1), N(qng(b))])], R:[N(nR)] }, { L:[X(1), N(qng(b))], R:[N(nR)] }]; },
    thinkB:() => { const a = L[0].k, b = L[0].in[1].c; return [{ L:[X(a), N(b)], R:[N(nR)] }, { L:[B(a, [X(1), N(qng(b))])], R:[N(nR)] }, { L:[X(1), N(b)], R:[N(nR)] }]; },
    consec:() => [{ L:[X(3)], R:[N(nR)] }, { L:[X(1), X(2), X(3)], R:[N(nR)] }, { L:[X(1), B(1, [X(1), N(2)]), B(1, [X(1), N(4)])], R:[N(nR)] }],
    ages:() => { const k = c(L[1]); return [{ L:[X(k)], R:[N(nR)] }, { L:[X(1), N(k)], R:[N(nR)] }, { L:[X(1), B(1, [X(1), N(k)])], R:[N(nR)] }]; },
    share:() => { const d = L[1].in[1].c; return [{ L:[X(1), N(d)], R:[N(nR)] }, { L:[X(2)], R:[N(qa(nR, d))] }, { L:[X(1), B(1, [X(1), N(qng(d))])], R:[N(nR)] }]; },
    perim:() => { const d = L[1].in[1].c; return [{ L:[X(1), B(1, [X(1), N(d)])], R:[N(nR)] }, { L:[X(3), N(d)], R:[N(nR)] }, { L:[X(4), N(d)], R:[N(nR)] }]; },
    fee:() => { const f = c(L[0]), w = c(L[1]); return [{ L:[X(qa(f, w))], R:[N(nR)] }, { L:[X(f), N(w)], R:[N(nR)] }, { L:[N(f), X(1)], R:[N(nR)] }]; },
    tickets:() => { const na = L[0].k, d = L[0].in[1].c, nc = c(L[1]); return [{ L:[X(na), N(d), X(nc)], R:[N(nR)] }, { L:[B(qa(na, nc), [X(1), N(d)])], R:[N(nR)] }, { L:[B(na, [X(1), N(qng(d))]), X(nc)], R:[N(nR)] }]; },
    plans:() => { const a = c(L[0]), p = c(L[1]), b = c(R[0]), qq = c(R[1]); return [{ L:[N(a), X(qq)], R:[N(b), X(p)] }, { L:[X(a), N(p)], R:[X(b), N(qq)] }, { L:[N(a), X(p)], R:[X(qq)] }]; }
  };
  const right = solveSet(e), seen = new Set([eqT(e)]);
  return (W[q.sid] ? W[q.sid]() : []).filter(w => { const k = eqT(w); if(seen.has(k)) return false; seen.add(k); const s = solveSet(w); return !(s.x && right.x && qeq(s.x, right.x)); });
}
const storyAsk = q => `<p class="story">${q.st.text}</p>`;
function gStoryEq(lv, sid){
  const q = storyQ(sid); if(!q) return null;
  fmt(q);
  const wr = storyWrongs(q).map(w => M(eqH(w)));
  const it = item({ cat:"kt-write", q:`${storyAsk(q)}Let ${xL(q)} be ${q.st.let}. Which equation matches the story?`, mc:mcOf(M(eqH(q.eq)), wr), mcMath:true,
    why:why(`Let ${xL(q)} be ${q.st.let}. The story says ${M(eqH(q.eq))}. Check with the answer, ${xIs(q, solveSet(q.eq).x)}: ${itH(q.st.check(qv(solveSet(q.eq).x)))}.`) });
  return withModel(it, q, "bar");
}
function gStory(lv, sid){
  const q = storyQ(sid); if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const it = item({ cat:"kt-story", q:`${storyAsk(q)}Let ${xL(q)} be ${q.st.let}. Write an equation and solve it: what is ${xL(q)}?`, lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(x0, { slips:slipsOf(q) })],
    why:why(`The equation is ${M(eqH(q.eq))}.${solHTML(q)}${q.st.ans(qv(x0))} Check: ${itH(q.st.check(qv(x0)))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "eqline");
}
function formulaQ(fid){
  for(let t = 0; t < 60; t++){
    const fo = FORMULAS[fid](), q = { tab:3, kind:"formula", fid, fo, eq:fo.eq, v:fo.letter, dec:!!fo.dec };
    if(okQ(q).ok && !USED.has("f" + qText(q))){ USED.add("f" + qText(q)); return q; }
  }
  return null;
}
function gFormula(lv, fid){
  const q = formulaQ(fid); if(!q) return null;
  fmt(q);
  const fo = q.fo, x0 = solveSet(q.eq).x, L = LV(fo.letter);
  const ans = fo.pct ? qm(x0, Q(100)) : x0;
  const it = item({ cat:"kt-formula", q:`<div class="bigEq">${fpH(fo.f.L)}<span class="op">=</span>${fpH(fo.f.R)}</div>${itH(fo.given.replace(/-(?=\d)/g, "−"))}. Find ${L}, ${fo.what.replace(/\bx\b/g, LV("x"))}${fo.pct ? ", as a percentage" : ""}.`,
    lines:[`${M(L)}${EQ}@F0@${fo.pct ? `<span class="unitW">%</span>` : fo.unit ? `<span class="unitW">${fo.unit}</span>` : ""}`],
    fields:[num(ans, { pct:!!fo.pct, dec:!!fo.dec, slips:fo.pct ? [] : slipsOf(q) })],
    why:why(`Substitute: ${MX(fpH(fo.sub.L))} = ${MX(fpH(fo.sub.R))}. Then solve:${solHTML(q)}${fo.pct ? `${M(L + " = " + numH(x0))}, which is ${+(qv(x0) * 100).toFixed(4)}%.` : ""} Check: ${itH(fo.check(qv(x0) === Math.round(qv(x0)) ? qv(x0) : x0))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "eqline");
}

/* ================= THE TEN QUESTIONS FOR A PAGE AND LEVEL ================= */
const T1 = (lv, kind, ok) => toolQ(lv, 1, kind, ok);
const T2 = (lv, kind, ok) => toolQ(lv, 2, kind, ok);
const short = max => (q, R) => R.plan.moves.length <= max;
const firstReal = q => pathOf(q.eq, null).moves.findIndex(m => !isRewrite(m));
const moveAt = k => q => pathOf(q.eq, null).moves.findIndex(m => m.k === k);
const PLANS = {
  moves:{
    sweet:[lv => gMove(lv, T1(lv, "two"), 0), lv => gSolve(lv, T1(lv, "two")), lv => gNext(lv, T1(lv, "two"), 0), lv => gSolve(lv, T1(lv, "neg")), lv => gCheck(lv, T1(lv, ["two", "both"])),
      lv => { const q = T1(lv, "brk", short(3)); return gMove(lv, q, q && firstReal(q)); }, lv => gSolve(lv, T1(lv, "brk", short(3))), lv => gNext(lv, T1(lv, "both"), 0), lv => gSolve(lv, T1(lv, "both")), lv => gMistake(lv, T1(lv, ["two", "brk"]), ["one", "sign", "op"])],
    mild:[lv => gMove(lv, T1(lv, "both"), 0, true), lv => gSolve(lv, T1(lv, "brk")), lv => { const q = T1(lv, "bbrk", q0 => moveAt("exp")(q0) >= 0 && frameOK(pathOf(q0.eq, null).lines[moveAt("exp")(q0) + 1])); return gNext(lv, q, q && moveAt("exp")(q)); }, lv => gSolve(lv, T1(lv, "both")), lv => gAlways(lv, T1(lv, Math.random() < .7 ? "always" : "both")),
      lv => gSolve(lv, T1(lv, "bbrk")), lv => gCheck(lv, T1(lv, ["brk", "both"])), lv => gMistake(lv, T1(lv, ["brk", "bbrk"]), ["exp", "sign", "one"]), lv => gSolve(lv, T1(lv, "neg")), lv => gBack(lv, T1(lv, ["two", "brk", "both"]))],
    medium:[lv => gSolve(lv, T1(lv, "both")), lv => gNext(lv, T1(lv, "both"), 0, true), lv => gSolve(lv, T1(lv, "bbrk")), lv => { const q = T1(lv, "bbrk"); return gMove(lv, q, q && firstReal(q), true); }, lv => gAlways(lv, T1(lv, Math.random() < .7 ? "always" : "bbrk")),
      lv => gMistake(lv, T1(lv, ["bbrk", "both"])), lv => gPaths(lv, T1(lv, ["brk", "both"], (q, R) => !!R.alt)), lv => gSolve(lv, T1(lv, "neg")), lv => gBack(lv, T1(lv, ["both", "bbrk"])), lv => gSolve(lv, T1(lv, "brk"))],
    spicy:[lv => gSolve(lv, qFracTwo()), lv => gSolve(lv, T1(lv, "bbrk")), lv => gSolve(lv, qFracBoth()), lv => { const q = T1(lv, "bbrk", q0 => moveAt("exp")(q0) >= 0); return gNext(lv, q, q && moveAt("exp")(q), true); }, lv => gMistake(lv, T1(lv, "bbrk")),
      lv => gPaths(lv, T1(lv, ["bbrk", "both"], (q, R) => !!R.alt)), lv => gK(lv), lv => gAlways(lv, T1(lv, Math.random() < .75 ? "always" : "bbrk")), lv => gBack(lv, T1(lv, "bbrk")), lv => gSolve(lv, qFracBrk())]
  },
  fractions:{
    sweet:[lv => gLcd(lv, T2(lv, "over")), lv => gNext(lv, T2(lv, "over"), 0), lv => gSolve(lv, T2(lv, "over")), lv => gLcd(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "one"), 0),
      lv => gSolve(lv, T2(lv, "one")), lv => gCheck(lv, T2(lv, "one")), lv => gSolve(lv, T2(lv, "over")), lv => gMistake(lv, T2(lv, "one", q => q.eq.L.length + q.eq.R.length > 2), ["lcd", "one", "sign"]), lv => gSolve(lv, T2(lv, "one"))],
    mild:[lv => gLcd(lv, T2(lv, "cross")), lv => gSolve(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "cross"), 0), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "one"), ["lcd", "sign", "one"]),
      lv => gSolve(lv, T2(lv, "over")), lv => gCheck(lv, T2(lv, "cross")), lv => gMove(lv, T2(lv, "one"), 0, true), lv => gSolve(lv, T2(lv, "two")), lv => gPaths(lv, T2(lv, "one", (q, R) => !!R.alt))],
    medium:[lv => gLcd(lv, T2(lv, "two")), lv => gNext(lv, T2(lv, "two"), 0), lv => gSolve(lv, T2(lv, "two")), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "two"), ["lcd", "exp", "sign"]),
      lv => gPaths(lv, T2(lv, ["one", "over"], (q, R) => !!R.alt)), lv => gBack(lv, T2(lv, "one", q => q.eq.L.concat(q.eq.R).some(t => t.t === "n"))), lv => gSolve(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "cross"), 0, true), lv => gSolve(lv, T2(lv, "two"))],
    spicy:[lv => gSolve(lv, T2(lv, "two", q => q.eq.L.some(t => t.t === "f" && qv(t.k) < 0))), lv => gNext(lv, T2(lv, "two"), 0, true), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "two")), lv => gPaths(lv, T2(lv, ["two", "one"], (q, R) => !!R.alt)),
      lv => gLcd(lv, qThree()), lv => gSolve(lv, qThree()), lv => gBack(lv, T2(lv, ["one", "two"], q => q.eq.L.concat(q.eq.R).some(t => t.t === "n"))), lv => gSolve(lv, T2(lv, "two")), lv => gCheck(lv, T2(lv, ["two", "cross"]))]
  },
  words:{
    sweet:[lv => gStoryEq(lv, "think"), lv => gStory(lv, "think"), lv => gStoryEq(lv, "consec"), lv => gStory(lv, "consec"), lv => gFormula(lv, "vuat"),
      lv => gFormula(lv, "line"), lv => gStoryEq(lv, "ages"), lv => gStory(lv, "ages"), lv => gFormula(lv, "perim2"), lv => gStory(lv, "fee")],
    mild:[lv => gStoryEq(lv, "share"), lv => gStory(lv, "share"), lv => gStoryEq(lv, "thinkB"), lv => gStory(lv, "thinkB"), lv => gFormula(lv, "perim"),
      lv => gFormula(lv, "trap"), lv => gStory(lv, "perim"), lv => gStoryEq(lv, "fee"), lv => gFormula(lv, "vuat"), lv => gStory(lv, "ages")],
    medium:[lv => gStoryEq(lv, "tickets"), lv => gStory(lv, "tickets"), lv => gStoryEq(lv, "perim"), lv => gStory(lv, "perim"), lv => gFormula(lv, "temp"),
      lv => gFormula(lv, "dist"), lv => gStory(lv, "plans"), lv => gStoryEq(lv, "plans"), lv => gFormula(lv, "trap"), lv => gStory(lv, "thinkB")],
    spicy:[lv => gStory(lv, "plans"), lv => gStory(lv, "tickets"), lv => gStoryEq(lv, "plans"), lv => gFormula(lv, "interest"), lv => gFormula(lv, "tempF"),
      lv => gFormula(lv, "temp"), lv => gStory(lv, "perim"), lv => gStoryEq(lv, "tickets"), lv => gStory(lv, "share"), lv => gFormula(lv, "dist")]
  }
};
/* Mixed: two from each of the five pages */
const MIXP = { sweet:{ moves:[1, 8], fractions:[0, 5], words:[1, 4], ineq:[1, 5], subject:[2, 1] }, mild:{ moves:[0, 7], fractions:[3, 4], words:[1, 6], ineq:[0, 3], subject:[1, 5] },
  medium:{ moves:[4, 6], fractions:[2, 4], words:[1, 4], ineq:[1, 2], subject:[0, 4] }, spicy:{ moves:[3, 5], fractions:[0, 6], words:[0, 3], ineq:[1, 3], subject:[1, 2] } };
const MIX_ORDER = ["moves", "fractions", "words", "ineq", "subject"];
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  const plan = CFG.scope === "mix" ? MIX_ORDER.flatMap(sc => MIXP[lv][sc].map(i => PLANS[sc][lv][i])) : PLANS[CFG.scope][lv];
  const out = [];
  plan.forEach(g => {
    let it = null;
    for(let t = 0; t < 12 && !it; t++){ try { it = g(lv); } catch(e){ it = null; if(window.__KITQ_DEBUG__) console.error(e); } }
    if(!it){ for(let t = 0; t < 12 && !it; t++){ try { it = CFG.scope === "ineq" ? gIqSolve(lv, T4(lv, "two")) : CFG.scope === "subject" ? gCsSolve(lv, T5(["one", "two"])) : gSolve(lv, CFG.scope === "fractions" ? T2(lv, "one") : CFG.scope === "words" ? storyQ(pick(STORY_KEYS)) : T1(lv, "two")); } catch(e){ it = null; } } }
    if(it) out.push(it);
  });
  return out;
}

/* =====================================================================
   INEQUALITIES (the tool's tab 4): the same moves, a run of answers.
   × or ÷ by a negative turns the sign round. The model's truth line waits
   until the question is checked (it would show the answer).
   ===================================================================== */
const T4 = (lv, kind, ok, ans) => fresh(() => {
  const kk = Array.isArray(kind) ? pick(kind) : kind;
  const q = makeQ(genSet({ ans:ans || ANS[lv] }), 4, kk);
  if(q.kind !== kk || !okQ(q).ok) return null;
  const R = derive(q); if(!R.x0) return null;
  if(lv === "sweet" && !tame(q)) return null;
  if(lv === "mild" && maxNum(q) > 99) return null;
  if(ok && !ok(q, R)) return null;
  return q;
}, q => "i" + qText(q));
const flipAt = q => pathOf(q.eq, null).moves.findIndex(isFlip);
const hasFlip = q => flipAt(q) >= 0;
const noFlip = q => !hasFlip(q);
const hasSwap = q => pathOf(q.eq, null).moves.some(m => m.k === "swap");
const intAns = (q, R) => isInt(R.x0);
const ineqAns = q => { fmt(q); const st = solveSet(q.eq); return { x:st.x, rel:st.rel }; };
const relT = r => RELS[r];
const relSay = { lt:"less than", le:"less than or equal to", gt:"more than", ge:"more than or equal to" };
const isLT = r => r === "lt" || r === "le";
const strict = r => r === "lt" || r === "gt";
const ansIq = (q, a) => M(`${xL(q)} ${RELH[a.rel]} ${numH(a.x)}`);
const runSay = (q, a) => `${ansIq(q, a)}: every number ${isLT(a.rel) ? "below" : "above"} ${MX(numH(a.x))}${strict(a.rel) ? ` (not ${MX(numH(a.x))} itself)` : `, and ${MX(numH(a.x))} itself`}.`;
/* the model for an inequality: the truth line and the test step's numbers wait until it is checked */
function iqModel(it, q, stop){
  withModel(it, q, stop);
  if(it.mq) it.mask = { tip:{ test:"Try numbers in it: some make it true and some don't. Not one answer this time: a whole run of numbers works. Solving finds where the run starts." } };
  return it;
}
function iqWhy(q, extra){
  fmt(q);
  const a = ineqAns(q), fl = hasFlip(q);
  const sw = hasSwap(q) ? ` Swapping the sides turns the sign round too: ${MX(numH(a.x) + " " + RELH[FLIPR[a.rel]] + " " + xL(q))} is the same as ${ansIq(q, a)}.` : "";
  return `Do the same to both sides each time${fl ? `, and turn the sign round when you multiply or divide by a negative` : ""}:${solHTML(q)}${runSay(q, a)}${sw}${extra ? " " + extra : ""}`;
}
/* the answer: x, a sign (four buttons) and a number */
const sgnF = (ans, flip, swap) => ({ t:"sgn", ans, flip:!!flip, swap:!!swap });
function gIqSolve(lv, q){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q);
  const it = item({ cat:"iq-solve", q:`Solve.`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}@F0@@F1@`],
    fields:[sgnF(a.rel, hasFlip(q), hasSwap(q)), num(a.x, { slips:slipsOf(q) })], why:why(iqWhy(q)) });
  return iqModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* does the sign turn round? the line before, the move, and the sign to fill in */
function gIqFlip(lv, q, wantFlip){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  let j = P.moves.findIndex(m => (m.k === "mul" || m.k === "div") && isFlip(m) === wantFlip);
  if(j < 0) j = P.moves.findIndex(m => m.k === "mul" || m.k === "div");
  if(j < 0) return null;
  const mv = P.moves[j], Lj = P.lines[j], Lk = P.lines[j + 1], fl = isFlip(mv), pill = pillH(mv);
  const grid = `<div class="wgrid ans"><div class="cL">${sideH(Lj.L)}</div><div class="cE">${relH(Lj)}</div><div class="cR">${sideH(Lj.R)}</div>`
    + `<div class="cL mvR">${pill}</div><div class="cE mvR"></div><div class="cR mvR">${pill}</div>`
    + `<div class="cL">${sideH(Lk.L)}</div><div class="cE">@F0@</div><div class="cR">${sideH(Lk.R)}</div></div>`;
  const it = item({ cat:"iq-flip", q:`${moveSay(mv)}. Which sign goes in the box?`, lines:[grid], fields:[sgnF(Lk.rel, fl)],
    why:why(fl ? `${moveSay(mv)}: ${mv.k === "div" ? "dividing" : "multiplying"} by a negative turns the sign round, so ${MX(relH(Lj))} becomes ${MX(relH(Lk))}: ${MX(eqH(Lk))}.`
      : `${moveSay(mv)}: ${MX(numH(mv.v))} is positive, so the sign stays the same: ${MX(eqH(Lk))}. Only × or ÷ by a negative turns it round.`) });
  return iqModel(it, q, { before:j });
}
/* put a number in: is it in the answer? */
function gIqTest(lv, q, boundary){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = a.x;
  const near = [-3, -2, -1, 1, 2, 3].map(d => qa(b, Q(d))).filter(isInt);
  let v = boundary && isInt(b) ? b : pick(near.length ? near : [qa(b, ONE)]);
  if(!isInt(v)) v = Q(Math.round(qv(v)));
  const l = valAt(q.eq.L, v), r = valAt(q.eq.R, v), yes = relHolds(l, q.eq.rel, r), x = xL(q);
  const lx = lin(q.eq.L).a.n !== 0, rx = lin(q.eq.R).a.n !== 0;
  const say = s => lin(s).a.n !== 0 ? MX(subSideH(s, v) + " = " + numH(valAt(s, v))) : MX(numH(valAt(s, v)));
  return item({ cat:"iq-test", q:`Does ${xIs(q, v)} make it true? Put ${xIs(q, v)} into both sides.`, working:BIG(eqH(q.eq)),
    lines:[`<span class="whenL">Left side</span>@F0@`, `<span class="whenL">Right side</span>@F1@`, `<span class="whenL">So is it true?</span>@F2@`],
    fields:[num(l, { side:true }), num(r, { side:true }), { t:"yn", ans:yes ? "yes" : "no" }],
    why:why(`${say(q.eq.L)} and ${say(q.eq.R)}. ${MX(numH(l) + " " + relH(q.eq) + " " + numH(r))} is ${yes ? "true" : "false"}, so ${xIs(q, v)} ${yes ? "is" : "isn't"} in the answer.${qeq(v, b) ? (strict(a.rel) ? ` The two sides are equal: < and > don't include it.` : ` The two sides are equal: ≤ and ≥ include it.`) : ""} The answer is ${runSay(q, a)}`) });
}
/* which of these numbers makes it true (or doesn't) */
function gIqWhich(lv, q, not){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = Math.round(qv(a.x)), x = xL(q);
  const ins = [], outs = [];
  for(let d = -6; d <= 6; d++){ const v = Q(b + d); (trueAt(q.eq, v) ? ins : outs).push(v); }
  if(!ins.length || outs.length < 3) return null;
  const right = not ? pick(outs) : pick(ins), wrongs = shuffle((not ? ins : outs).slice()).slice(0, 3);
  if(wrongs.length < 3) return null;
  const h = v => M(`${xL(q)} = ${numH(v)}`);
  const it = item({ cat:"iq-which", q:not ? `Which of these does <b>not</b> make it true?` : `Which of these makes it true?`, working:BIG(eqH(q.eq)),
    mc:mcOf(h(right), wrongs.map(h)), mcRow:true, mcMath:true,
    why:why(`Solve it first: the answer is ${runSay(q, a)} ${xIs(q, right)} ${not ? "is outside it" : "is in it"}: put it in and ${MX(numH(valAt(q.eq.L, right)) + " " + relH(q.eq) + " " + numH(valAt(q.eq.R, right)))} is ${trueAt(q.eq, right) ? "true" : "false"}.`) });
  return iqModel(it, q, "ans");
}
/* the largest (or smallest) whole number that makes it true */
function gIqWhole(lv, q){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = a.x, lt = isLT(a.rel);
  let w;
  if(lt) w = isInt(b) ? (strict(a.rel) ? b.n - 1 : b.n) : Math.floor(qv(b));
  else w = isInt(b) ? (strict(a.rel) ? b.n + 1 : b.n) : Math.ceil(qv(b));
  const slips = [];
  if(isInt(b) && strict(a.rel)) slips.push({ v:b, msg:`${ansIq(q, a)}: ${MX(numH(b))} itself doesn't make it true (< and > don't include the boundary).` });
  const it = item({ cat:"iq-whole", q:`What is the <b>${lt ? "largest" : "smallest"}</b> whole number that makes it true?`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(Q(w), { int:true, slips })],
    why:why(`Solve it: ${runSay(q, a)} The ${lt ? "largest" : "smallest"} whole number in that run is ${MX(String(w).replace("-", "−"))}.${solHTML(q)}`) });
  return iqModel(it, q, "ans");
}
/* a number line: read it (multiple choice) or draw it (the circle, open or closed, and the arrow) */
function nlRange(b){ const lo = b - rnd(3, 7); return { lo, hi:lo + 10 }; }
function nlPic(b, rel, lo, hi){
  const W = 440, H = 70, n = hi - lo, X = k => 22 + (k - lo) * (W - 44) / n, y = 30, xb = X(b), lt = isLT(rel);
  let s = `<svg class="nlPic" viewBox="0 0 ${W} ${H}" role="img" aria-label="A number line"><line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
  for(let k = lo; k <= hi; k++) s += `<line x1="${X(k)}" y1="${y - 6}" x2="${X(k)}" y2="${y + 6}" stroke="#334155" stroke-width="1.6"/><text x="${X(k)}" y="${y + 28}" text-anchor="middle" font-size="17" fill="#475569" style="font-family:var(--mathFont)">${k < 0 ? "−" + -k : k}</text>`;
  const x1 = lt ? 10 : W - 10;
  s += `<line x1="${xb}" y1="${y}" x2="${x1 + (lt ? 8 : -8)}" y2="${y}" stroke="#16a34a" stroke-width="5"/><path d="M${x1} ${y}l${lt ? 12 : -12} -8v16z" fill="#16a34a"/>`;
  s += `<circle cx="${xb}" cy="${y}" r="8" fill="${strict(rel) ? "#fff" : "#16a34a"}" stroke="#16a34a" stroke-width="3"/></svg>`;
  return s;
}
function gIqRead(lv){
  const b = rnd(-5, 8), rel = pick(["lt", "le", "gt", "ge"]), { lo, hi } = nlRange(b);
  FMT.v = "x"; FMT.dec = false;
  const h = r => M(`${LV("x")} ${RELH[r]} ${String(b).replace("-", "−")}`);
  const it = item({ cat:"iq-graph", q:`Which inequality does this number line show?`, working:`<div class="nlBox">${nlPic(b, rel, lo, hi)}</div>`,
    mc:mcOf(h(rel), ["lt", "le", "gt", "ge"].filter(r => r !== rel).map(h)), mcRow:true, mcMath:true,
    why:why(`The circle is at ${MX(String(b).replace("-", "−"))}. It is ${strict(rel) ? "open, so " + MX(String(b).replace("-", "−")) + " itself isn't included: < or >" : "filled in, so " + MX(String(b).replace("-", "−")) + " itself is included: ≤ or ≥"}. The arrow goes ${isLT(rel) ? "left, to the smaller numbers" : "right, to the bigger numbers"}: ${h(rel)}.`) });
  return it;
}
function gIqDraw(lv, q, given){
  let a, head, tail = "";
  if(given){
    a = { x:Q(rnd(-4, 8)), rel:pick(["lt", "le", "gt", "ge"]) }; FMT.v = "x"; FMT.dec = false;
    head = `Show ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)} on the number line.`;
  } else {
    if(!q) return null;
    fmt(q); a = ineqAns(q);
    if(!isInt(a.x)) return null;
    head = `Solve it, then show the answer on the number line.`;
    tail = solHTML(q);
  }
  const b = a.x.n, { lo, hi } = nlRange(b);
  const it = item({ cat:"iq-graph", q:head, working:given ? "" : BIG(eqH(q.eq)), lines:[`<div class="nlField">@F0@</div>`],
    fields:[{ t:"nl", k:b, c:strict(a.rel) ? "open" : "closed", d:isLT(a.rel) ? "L" : "R", lo, hi, rel:a.rel }],
    why:why(`${given ? "" : "The answer is " + runSay({ v:"x" }, a) + tail}A circle at ${MX(numH(a.x))}, ${strict(a.rel) ? "open (" + MX(numH(a.x)) + " isn't included)" : "filled in (" + MX(numH(a.x)) + " is included)"}, and the arrow ${isLT(a.rel) ? "to the left" : "to the right"}:<div class="nlBox">${nlPic(b, a.rel, lo, hi)}</div>`) });
  return given ? it : iqModel(it, q, "ans");
}
/* the sign kept after × or ÷ by a negative: which line is wrong? */
function iqKept(q){
  fmt(q);
  const P = pathOf(q.eq, null), j = P.moves.findIndex(isFlip);
  if(j < 0) return null;
  const right = P.lines[j + 1], wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P.lines[j].rel }, W = pathOf(wrong, null);
  if(!W.ok) return null;
  return { j, lines:P.lines.slice(0, j + 1).concat(W.lines), moves:P.moves.slice(0, j + 1).concat(W.moves), bad:j + 1, wa:solveSet(wrong) };
}
function gIqMistake(lv, q){
  if(!q) return null;
  const m = iqKept(q); if(!m) return null;
  fmt(q);
  const n = m.lines.length, name = who(), a = ineqAns(q);
  let opts = []; for(let i = 1; i < n; i++) opts.push([`Line ${i + 1}`, i === m.bad]);
  if(opts.length > 4){ const lo = clamp(m.bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  if(opts.length < 4) opts.push([`No line: it is right`, false]);
  const mv = m.moves[m.j];
  const it = item({ cat:"iq-mistake", q:`${name} solved ${M(eqH(q.eq))} and got ${ansIq(q, m.wa)}. Which line has the mistake?`,
    working:workGrid(m.lines, m.moves, { num:true }), mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${m.bad + 1}: ${moveSay(mv)}, ${mv.k === "div" ? "dividing" : "multiplying"} by a negative, but the sign was kept. It turns round. The working should go:${solHTML(q)}${runSay(q, a)}`) });
  return iqModel(it, q, { before:m.j });
}
/* two ways: one turns the sign round, one never needs to */
function gIqPaths(lv, q){
  if(!q) return null;
  fmt(q);
  const R = derive(q); if(!R.alt || hasFlip(q) === R.alt.path.moves.some(isFlip)) return null;
  fmt(q);
  const [na, nb] = [who(), who()], a = ineqAns(q);
  let PA = R.plan, PB = R.alt.path, real = null;
  if(Math.random() < .45){
    const side = PA.moves.some(isFlip) ? "A" : "B", P0 = side === "A" ? PA : PB, j = P0.moves.findIndex(isFlip);
    const right = P0.lines[j + 1], wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P0.lines[j].rel }, W = pathOf(wrong, null);
    if(W.ok){ const sp = { lines:P0.lines.slice(0, j + 1).concat(W.lines), moves:P0.moves.slice(0, j + 1).concat(W.moves) }; if(side === "A") PA = sp; else PB = sp; real = side; }
  }
  const col = (nm, P) => `<div class="pathCol"><div class="pathWho">${nm}</div>${workGrid(P.lines, P.moves, { small:true })}</div>`;
  const opts = [[`Both of them`, !real], [`Only ${na}`, real === "B"], [`Only ${nb}`, real === "A"], [`Neither of them`, false]];
  const it = item({ cat:"iq-paths", q:`${na} and ${nb} both solved ${M(eqH(q.eq))}. Who is right?`, working:`<div class="paths">${col(na, PA)}${col(nb, PB)}</div>`, mc:mcFixed(opts), mcRow:true,
    why:why(real ? `Only ${real === "A" ? nb : na}. ${real === "A" ? na : nb} divided (or multiplied) by a negative and kept the sign: it turns round. Both ways should give ${ansIq(q, a)}.`
      : `Both. One way divides by a negative and turns the sign round; the other moves the ${xL(q)}-term so it stays positive and never needs to. The same run of numbers: ${ansIq(q, a)}.`) });
  return it;
}
/* the ten questions for a level (Inequalities) */
PLANS.ineq = {
  sweet:[lv => gIqRead(lv), lv => gIqSolve(lv, T4(lv, "two", noFlip)), lv => gIqTest(lv, T4(lv, "two", noFlip)), lv => gIqDraw(lv, null, true), lv => gIqSolve(lv, T4(lv, "both", noFlip)),
    lv => gIqFlip(lv, T4(lv, "neg", hasFlip), true), lv => gIqSolve(lv, T4(lv, "neg", hasFlip)), lv => gIqWhich(lv, T4(lv, "two", noFlip)), lv => gIqDraw(lv, T4(lv, "two", (q, R) => noFlip(q) && intAns(q, R))), lv => gIqWhole(lv, T4(lv, "two", noFlip))],
  mild:[lv => gIqFlip(lv, T4(lv, "neg", hasFlip), true), lv => gIqSolve(lv, T4(lv, "brk")), lv => gIqWhich(lv, T4(lv, "neg"), true), lv => gIqDraw(lv, T4(lv, "neg", intAns)), lv => gIqSolve(lv, T4(lv, "neg", hasFlip)),
    lv => gIqFlip(lv, T4(lv, ["two", "brk"], q => noFlip(q) && pathOf(q.eq, null).moves.some(m => m.k === "div" || m.k === "mul")), false), lv => gIqTest(lv, T4(lv, "neg", intAns), true), lv => gIqMistake(lv, T4(lv, "neg", hasFlip)), lv => gIqSolve(lv, T4(lv, "both")), lv => gIqWhole(lv, T4(lv, "neg", hasFlip))],
  medium:[lv => gIqSolve(lv, T4(lv, "both")), lv => gIqSolve(lv, T4(lv, "brk", hasFlip)), lv => gIqMistake(lv, T4(lv, ["neg", "brk", "both"], q => hasFlip(q) && nMoves(q) >= 3)), lv => gIqDraw(lv, T4(lv, ["both", "brk"], intAns)), lv => gIqPaths(lv, T4(lv, "both", (q, R) => !!R.alt)),
    lv => gIqWhole(lv, T4(lv, ["both", "brk"])), lv => gIqSolve(lv, T4(lv, "frac")), lv => gIqWhich(lv, T4(lv, "both"), true), lv => gIqFlip(lv, T4(lv, "brk", hasFlip), true), lv => gIqTest(lv, T4(lv, "frac", intAns))],
  spicy:[lv => gIqSolve(lv, T4(lv, "frac")), lv => gIqSolve(lv, T4(lv, "both", hasFlip)), lv => gIqMistake(lv, T4(lv, ["both", "brk"], q => hasFlip(q) && nMoves(q) >= 3)), lv => gIqPaths(lv, T4(lv, "both", (q, R) => !!R.alt)), lv => gIqWhole(lv, T4(lv, "frac")),
    lv => gIqDraw(lv, T4(lv, "frac", intAns)), lv => gIqSolve(lv, T4(lv, "brk")), lv => gIqWhich(lv, T4(lv, "frac")), lv => gIqSolve(lv, T4(lv, "two", (q, R) => !isInt(R.x0), "frac")), lv => gIqTest(lv, T4(lv, "both", intAns))]
};

/* =====================================================================
   CHANGE THE SUBJECT (the tool's tab 5): the same moves, with letters.
   The formulas come from the tool's own LITS (each with a set of numbers
   that keeps it true). A typed formula is marked by its value at several
   sets of numbers, so any correct way of writing it is accepted.
   ===================================================================== */
const fmt5 = q => { FMT.v = q.s; FMT.dec = !!q.dec; };
const sbjH = s => `<i class="lv sbj">${s}</i>`;
const ctxH5 = (c, s) => String(c || "").replace(/\{([A-Za-z])\}/g, (m, l) => l === s ? sbjH(l) : LV(l));
const ctxP = q => q.ctx ? `<p class="ctxLine">${cap(ctxH5(q.ctx, q.s))}.</p>` : "";
const fH = (e, s) => M(litEq(e, s));
const pqH = v => lnumH(v.q, v.pk, LOs(""));
/* the numbers, every letter but the subject: "v = 23, u = 5 and a = 6" */
function envSay(q, env){
  const ls = lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== q.s).sort();
  return listAnd(ls.map(l => M(`${LV(l)} = ${pqH(env[l])}`)));
}
const T5 = (kind, ok) => fresh(() => {
  const k = Array.isArray(kind) ? pick(kind) : kind, q = makeLit(k);
  if(!q || !q.env || q.env[q.s].pk) return null;
  fmt5(q);
  if(ok && !ok(q)) return null;
  return q;
}, q => "l" + q.id + "|" + q.s);
const plan5 = q => { fmt5(q); return litDerive(q).plan; };
const ans5 = P => P.lines[P.lines.length - 1].R;
/* the sets of numbers a typed formula is marked at: the question's own, more from its maker, and a few made up */
function envsOf(q, P){
  const out = [fl(q.env)], rows = litRows(q, 4) || [];
  rows.forEach(r => out.push(fl(r)));
  const ls = lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== q.s), A = ans5(P);
  for(let k = 0; k < 3; k++){
    const env = {}; ls.forEach(l => { env[l] = pqF(q.env[l]) * (.85 + Math.random() * .3); });
    env[q.s] = lfloat(A, env);
    if(isFinite(env[q.s])) out.push(env);
  }
  return out;
}
const near = (a, b) => isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6 * (1 + Math.abs(a) + Math.abs(b));
/* the tempting slips, each with its own message */
function litSlips(q, P){
  const s = q.s, out = [];
  litMisAll(q, P).forEach(t => {
    if(t.kind === "one") out.push({ e:t.end.R, msg:`Only one term was divided by ${MX(lH(t.mv.e, LOs("")))}. Divide the <b>whole</b> side: put brackets round it.` });
    else if(t.kind === "sign") out.push({ e:t.end.R, msg:`${MX(lH(t.mv.e, LOs("")))} moved across without being taken away. Do the same to both sides: take it away from the other side too.` });
  });
  return out;
}
/* a formula typed */
function litF(q, P){ return { t:"lit", s:q.s, pos:!!q.pos, ans:ans5(P), letters:lletters(q.eq.L, lletters(q.eq.R)), envs:envsOf(q, P), slips:litSlips(q, P) }; }
function csWhy(q, P, extra){
  fmt5(q);
  const s = q.s;
  return `Undo what was done to ${sbjH(s)}, last thing first, doing the same to both sides:<div class="sol">${litGrid(P.lines, P.moves, s, { small:true })}</div>${M(sbjH(s) + " = " + lH(ans5(P), LOs(s)))}.${extra ? " " + extra : ""}`;
}

/* ---- make it the subject (type the formula) ---- */
function gCsSolve(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s;
  const it = item({ cat:"cs-solve", q:`${ctxP(q)}Make ${sbjH(s)} the subject.`, working:BIG(litEq(q.eq, s)), lines:[`${M(sbjH(s))}${EQ}@F0@`],
    fields:[litF(q, P)], why:why(csWhy(q, P)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- with numbers, then with letters (the twin) ---- */
function gCsTwin(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, R = litDerive(q), tw = R.plan.twin;
  if(!tw) return null;
  const v = q.env[s];
  const it = item({ cat:"cs-twin", q:`${ctxP(q)}The same formula twice: once with numbers in, once with letters. Find ${sbjH(s)} in both.`,
    lines:[`<span class="whenL">With numbers</span>${fH(tw[0], s)}<span class="whenL">so</span>${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">With letters</span>${fH(q.eq, s)}<span class="whenL">so</span>${M(sbjH(s))}${EQ}@F1@`],
    fields:[num(v.q), litF(q, P)],
    why:why(`The same moves both times. With numbers each side can be worked out:<div class="sol">${litGrid(tw, P.moves, s, { small:true, twin:true })}</div>With letters they can't, so they stay as they are:<div class="sol">${litGrid(P.lines, P.moves, s, { small:true })}</div>${M(sbjH(s) + " = " + pqH(v))} and ${M(sbjH(s) + " = " + lH(ans5(P), LOs(s)))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- the first move (multiple choice); the build's undo arrows wait until it is checked ---- */
const invMove = mv => mv.k === "lsub" ? { k:"lsub", e:mv.e, g:-mv.g } : mv.k === "lmul" ? { k:"ldiv", e:mv.e } : mv.k === "ldiv" ? { k:"lmul", e:mv.e } : mv.k === "lsq" ? { k:"lrt" } : mv.k === "lrt" ? { k:"lsq" } : null;
function gCsMove(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, mv = P.moves[0];
  if(!mv || lisRewrite(mv)) return null;
  fmt5(q);
  const say = m => lmoveSay(m), right = say(mv), wr = [];
  P.moves.slice(1).forEach(m => { if(!lisRewrite(m)) wr.push(say(m)); });
  const inv = invMove(mv); if(inv) wr.push(say(inv));
  /* another letter in the formula, taken away or divided by */
  const side = lhas(P.lines[0].L, s) ? "L" : "R", S0 = P.lines[0][side];
  lletters(S0).filter(l => l !== s).forEach(l => wr.push(say({ k:"ldiv", e:Lv(l) }), say({ k:"lsub", e:Lv(l), g:1 })));
  wr.push(say({ k:mv.k === "lsq" ? "lrt" : "lsq" }));
  if(mv.e) wr.push(say({ k:"lsub", e:mv.e, g:1 }), say({ k:"ldiv", e:mv.e }), say({ k:"lmul", e:mv.e }));
  if(mv.k === "lrt" || mv.k === "lsq") wr.push(say({ k:"ldiv", e:Ln(2) }), say({ k:"lmul", e:Ln(2) }));
  const C = litChain(P, s), ops = C ? C.stages.slice(1).map(st => MX(lbuildH(st.mv))) : [];
  const build = C ? `Start with ${sbjH(s)} and follow the formula: ${ops.join(", then ")}. ` : "";
  const it = item({ cat:"cs-move", q:`${ctxP(q)}To make ${sbjH(s)} the subject, what is the <b>first</b> move?`, working:BIG(litEq(q.eq, s)), mc:mcOf(right, shuffle(wr)),
    why:why(`${build}Undo the last thing done to ${sbjH(s)} first: ${right.charAt(0).toLowerCase() + right.slice(1)}.${csWhy(q, P).replace(/^Undo what was done[^:]*:/, "")}`) });
  it.hideUndo = true;
  it.mask = { tip:{ build:`Start with ${sbjH(s)} and follow the formula, one thing at a time. To get ${sbjH(s)} on its own, undo them in reverse order. What was done to ${sbjH(s)} last?` } };
  return withModel(it, q, { before:0 });
}
/* ---- the next line (multiple choice) ---- */
function gCsNext(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s;
  const j = P.moves.findIndex(m => !lisRewrite(m)); if(j < 0) return null;
  const mv = P.moves[j], Lj = P.lines[j], Lk = P.lines[j + 1];
  const sd = lhas(Lk.L, s) ? "L" : "R", od = sd === "L" ? "R" : "L";
  const cands = [];
  litMisAll(q, P).filter(t => t.j === j).forEach(t => cands.push(t.line));
  const one = Object.assign({}, Lk); one[od] = Lj[od]; cands.push(one);                       /* the move done to one side only */
  const inv = invMove(mv);
  if(inv){ const w = Object.assign({}, Lk); w[od] = lapply(Lj, inv, s)[od]; cands.push(w); }    /* the opposite move on the other side */
  const h = e => M(litEq(e, s)), right = h(Lk);
  const it = item({ cat:"cs-next", q:`${lmoveSay(mv)}. Which line comes next?`, working:BIG(litEq(Lj, s)), mc:mcOf(right, shuffle(cands.map(h))), mcMath:true,
    why:why(`${lmoveSay(mv)}, to the <b>whole</b> of each side: ${MX(litEq(Lj, s))} becomes ${MX(litEq(Lk, s))}.`) });
  if(it.steps[0].opts.length < 3) return null;
  return withModel(it, q, { before:j });
}
/* ---- formula first: change the subject, then put the numbers in ---- */
function gCsUse(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, v = q.env[s], A = ans5(P);
  const sub = MX(sbjH(s) + " = " + lH(A, LOs(s)) + " = " + lH(A, LO({ env:q.env, s })) + " = " + pqH(v));
  const it = item({ cat:"cs-use", q:`${ctxP(q)}Make ${sbjH(s)} the subject of ${fH(q.eq, s)}. Then use your formula to find ${sbjH(s)} when ${envSay(q, q.env)}.`,
    lines:[`${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">So, with those numbers,</span>${M(sbjH(s))}${EQ}@F1@`],
    fields:[litF(q, P), num(v.q)], why:why(csWhy(q, P, `Put the numbers in: ${sub}.`)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- check someone's formula with numbers ---- */
function gCsCheck(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, A = ans5(P), name = who();
  const mis = litMisAll(q, P).map(t => ({ E:t.end.R, v:lval(t.end.R, q.env) })).filter(m => m.v && !m.v.pk && readable(m.v) && m.v.q.d <= 6);
  const right = !mis.length || Math.random() < .4, pickd = right ? { E:A, v:q.env[s] } : pick(mis);
  const E = pickd.E, gv = pickd.v;
  const it = item({ cat:"cs-check", q:`${name} made ${sbjH(s)} the subject of ${fH(q.eq, s)} and got ${M(sbjH(s) + " = " + lH(E, LOs(s)))}. Check it with numbers that make the first formula true: ${envSay(q, q.env)} and ${M(sbjH(s) + " = " + pqH(q.env[s]))}.`,
    lines:[`<span class="whenL">${name}'s formula gives</span>${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">So is ${name}'s formula right?</span>@F1@`],
    fields:[num(gv.q), { t:"yn", ans:right ? "yes" : "no" }],
    why:why(`Put the numbers into ${name}'s formula: ${MX(sbjH(s) + " = " + lH(E, LO({ env:q.env, s })) + " = " + pqH(gv))}. ` +
      (right ? `That is ${M(sbjH(s) + " = " + pqH(q.env[s]))}, as it should be: the formula keeps it true.` : `But ${sbjH(s)} should be ${MX(pqH(q.env[s]))}, so the formula is wrong. It should be ${M(sbjH(s) + " = " + lH(A, LOs(s)))}.`)) });
  return withModel(it, q, "ans");
}
/* ---- spot the mistake: which line? ---- */
function gCsMistake(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, L = P.lines, Mv = P.moves;
  const tries = litMisAll(q, P).filter(t => t.kind === "one" || t.kind === "sign");
  if(!tries.length) return null;
  const t = pick(tries), j = t.j, lines = L.slice(0, j + 1).concat([t.line]), moves = Mv.slice(0, j + 1);
  let c = t.line;
  for(let k = j + 1; k < Mv.length; k++){ c = lapply(c, Mv[k], s); lines.push(c); moves.push(Mv[k]); }
  const end = lines[lines.length - 1]; if(!(end.L.t === "v" && end.L.s === s)) return null;
  const bad = j + 1, n = lines.length, name = who();
  let opts = []; for(let i = 1; i < n; i++) opts.push([`Line ${i + 1}`, i === bad]);
  if(opts.length > 4){ const lo = clamp(bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  const say = t.kind === "one" ? `only one term was divided by ${MX(lH(t.mv.e, LOs("")))}: the whole side must be divided` : `${MX(lH(t.mv.e, LOs("")))} moved across without being taken away`;
  const it = item({ cat:"cs-mistake", q:`${name} made ${sbjH(s)} the subject of ${fH(q.eq, s)} and got ${M(sbjH(s) + " = " + lH(end.R, LOs(s)))}. Which line has the mistake?`,
    working:`<div class="wgridWrap">${litGrid(lines, moves, s, { num:true })}</div>`, mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${bad + 1}: ${say}. Check with numbers: ${envSay(q, q.env)} give ${MX(sbjH(s) + " = " + fx2s(lfloat(end.R, fl(q.env))))}, but ${sbjH(s)} should be ${MX(pqH(q.env[s]))}.${csWhy(q, P).replace(/^Undo what was done[^:]*:/, " The working should go:")}`) });
  return withModel(it, q, { before:j });
}
const fx2s = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)).replace("-", "−") : "≈ " + (+v.toFixed(2)).toString().replace("-", "−");
/* the ten questions for a level (Change the subject) */
PLANS.subject = {
  sweet:[lv => gCsMove(lv, T5("one")), lv => gCsTwin(lv, T5("one")), lv => gCsSolve(lv, T5("one")), lv => gCsMove(lv, T5("two")), lv => gCsNext(lv, T5("two")),
    lv => gCsTwin(lv, T5("two")), lv => gCsSolve(lv, T5("two")), lv => gCsUse(lv, T5("one")), lv => gCsSolve(lv, T5(["one", "two"])), lv => gCsCheck(lv, T5(["one", "two"]))],
  mild:[lv => gCsMove(lv, T5("frac")), lv => gCsSolve(lv, T5("frac")), lv => gCsNext(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5("two")), lv => gCsUse(lv, T5("frac")),
    lv => gCsMistake(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5("frac")), lv => gCsTwin(lv, T5("frac")), lv => gCsCheck(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5(["one", "two"]))],
  medium:[lv => gCsSolve(lv, T5("pow")), lv => gCsMove(lv, T5("pow")), lv => gCsSolve(lv, T5("frac")), lv => gCsMistake(lv, T5(["pow", "two", "frac"])), lv => gCsUse(lv, T5("pow")),
    lv => gCsSolve(lv, T5("twice")), lv => gCsCheck(lv, T5(["frac", "two", "pow"])), lv => gCsNext(lv, T5("pow")), lv => gCsSolve(lv, T5("two")), lv => gCsMistake(lv, T5(["frac", "two"]))],
  spicy:[lv => gCsSolve(lv, T5("pow")), lv => gCsSolve(lv, T5("twice")), lv => gCsMistake(lv, T5(["pow", "frac", "two"])), lv => gCsUse(lv, T5("pow")), lv => gCsSolve(lv, T5("frac")),
    lv => gCsCheck(lv, T5(["pow", "frac"])), lv => gCsNext(lv, T5("twice")), lv => gCsSolve(lv, T5(["twice", "pow"])), lv => gCsMistake(lv, T5(["two", "frac", "pow"])), lv => gCsUse(lv, T5(["twice", "frac"]))]
};

/* =====================================================================
   THE MODEL ON THE BOARD: load, step
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
/* a line that shows the answer: x = 5, 5 = x, or a statement with no x left */
const showsAns = e => (isX1(e.L) && isNumS(e.R)) || (isNumS(e.L) && isX1(e.R)) || (lin(e.L).a.n === 0 && lin(e.R).a.n === 0);
/* a formula: the subject on its own on one side, nowhere on the other */
const showsSubj = (e, s) => lsolved(e, s) || (e.R.t === "v" && e.R.s === s && !lhas(e.L, s));
function revealMove(){
  const L = LINES(), lit = S.q && S.q.tab === 5;
  for(let j = 1; j < L.length; j++) if(lit ? showsSubj(L[j], S.q.s) : showsAns(L[j])) return j - 1;
  return L.length - 2;
}
const beforeMove = j => { const a = IDX["lcd" + j], b = IDX["m" + j]; return (a != null ? a : b != null ? b : lastStep() + 1) - 1; };
function stopIndex(st){
  if(st === "ans") return beforeMove(revealMove());
  if(st === "first"){
    const j = revealMove(), k = MOVES().findIndex(m => !isRewrite(m));
    if(k < 0 || k >= j) return beforeMove(j);
    return Math.min(IDX["m" + k], beforeMove(j));
  }
  if(st === "eqline"){ const id = ["eq", "tidy", "sub", "see", "dnl"].find(s => IDX[s] != null); return Math.min(IDX[id], beforeMove(revealMove())); }
  if(st && st.before != null) return beforeMove(st.before);
  if(st && st.beforeLcd){ const id = ST.find(s => /^lcd/.test(s.id)); return id ? IDX[id.id] - 1 : 1; }
  if(typeof st === "string" && IDX[st] != null) return IDX[st];
  return 1;
}
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStep();
  return clamp(stopIndex(MQ.stop), 1, lastStep());
}
const VIEW = mq => mq.tab === 5 ? (mq.env && S.set.twin ? "Numbers and letters" : "Change the subject") : mq.tab === 4 ? "The inequality" : mq.tab === 3 ? (mq.kind === "words" ? "The bar model" : "The formula") : S.set.dnl && BR >= 0 ? "The double number line" : mq.tab === 2 ? "Clear the fractions" : "The working";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  if(!it || !it.mq){ S.q = null; S.R = null; S.P = null; ST = []; IDX = {}; return; }
  S.set.tab = it.mq.tab;
  S.set.dnl = it.mq.tab === 1 && QZ.levelKey === "sweet";
  S.set.twin = window.innerWidth >= 600;          /* numbers beside letters needs the width: on a phone the letters alone */
  S.q = it.mq; S.R = derive(it.mq); S.ch = {}; S.P = S.R.plan; qKey++;
  buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = VIEW(it.mq);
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
  paintModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; paintModel(); return; }
  S.tw = { dir, dur:st && st.dur || 1700 };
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
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});


/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:f.frame || f.side ? "Fill in every box." : NUM_MSG.empty };
  const r = readNum(raw, { pct:f.pct });
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(f.pct && !r.pct && qeq(qm(r.v, Q(100)), f.ans) && !qeq(r.v, f.ans)) return { nudge:`That's the rate as a decimal: write it as a percentage (× 100).` };
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  if(f.lcd && isInt(r.v) && r.v.n > f.lcd && r.v.n % f.lcd === 0) return { nudge:`${r.v.n} clears the fractions too, but there is a smaller number they all divide into.` };
  if(f.int && !isInt(r.v)) return { ok:false };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg };
  if(!f.frame && !f.side && qeq(r.v, qng(f.ans)) && !qz(f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a move typed: −4, +3x, ×6, ÷2 */
function markMove(f, raw){
  if(empty(raw)) return { invalid:"Type the move, like −4, +3x, ×6 or ÷2." };
  FMT.v = f.letter;
  const r = parseMove(raw, f.letter);
  if(r.err) return { invalid:r.err };
  const got = applyMove(f.from, r.mv);
  if(linEqE(got, f.to) && !isRewrite(r.mv)) return { ok:true };
  const op = r.mv.k === "add" && f.mv.k === "add" && qeq(r.mv.v, qng(f.mv.v)) && !!r.mv.x === !!f.mv.x;
  return { ok:false, why:op ? "That's the opposite move: look at what changed from the first line to the second." : "" };
}
const linEqE = (a, b) => { const p = lin(a.L), q = lin(b.L), r = lin(a.R), s = lin(b.R); return qeq(p.a, q.a) && qeq(p.b, q.b) && qeq(r.a, s.a) && qeq(r.b, s.b); };
/* a whole line typed */
function markEq(f, raw){
  if(empty(raw)) return { invalid:"Type the new line, with = in it." };
  const r = readEq(raw, f.letter);
  if(r.err) return { invalid:LIN_MSG[r.err] || LIN_MSG.read };
  const okL = linEq(r.L, f.to.L), okR = linEq(r.R, f.to.R);
  if(okL && okR){
    if(f.mv.k === "exp" && (r.L.br || r.R.br)) return { nudge:"That's equal, but the brackets are still there: multiply each term in the bracket by the number in front." };
    if(f.mv.k === "lcd" && (r.L.fr || r.R.fr)) return { nudge:`That's equal, but there are still fractions: multiply every term by ${numT(f.mv.v)} and work each one out.` };
    if(f.mv.k === "col" && [r.L, r.R].some(x => x.nx > 1 || x.nn > 1)) return { nudge:"That's equal, but collect the like terms: one x-term and one number on each side." };
    if(f.mv.k !== "exp" && f.mv.k !== "lcd" && (r.L.n > f.to.L.length + 0 || r.R.n > f.to.R.length + 0) && (r.L.nx > 1 || r.L.nn > 1 || r.R.nx > 1 || r.R.nn > 1)) return { nudge:"That's right, now tidy each side: work out what can be worked out." };
    return { ok:true };
  }
  if(linEq(r.L, f.to.R) && linEq(r.R, f.to.L)) return { nudge:"Right, but keep the left side on the left, so the working lines up = under =." };
  const want = solveSet(f.to), got = { L:[X(r.L.a), N(r.L.b)], R:[X(r.R.a), N(r.R.b)] }, gs = solveSet(got);
  if(want.x && gs.x && qeq(want.x, gs.x)) return { nudge:"That's still true, but it isn't the line this move gives. Do just this one move to both sides." };
  if(okL && !okR) return { ok:false, why:"The left side is right. Do the same move to the right side." };
  if(okR && !okL) return { ok:false, why:"The right side is right. Do the same move to the left side." };
  return { ok:false };
}
/* an inequality's sign: < ≤ > ≥ */
function markSgn(f, raw){
  if(raw == null) return { invalid:"Choose the sign: <, ≤, > or ≥." };
  if(raw === f.ans) return { ok:true };
  if(f.flip && raw === FLIPR[f.ans]) return { ok:false, why:"Multiplying or dividing both sides by a negative turns the sign round." };
  if(!f.flip && f.swap && raw === FLIPR[f.ans]) return { ok:false, why:"The answer starts with x: swapping the sides turns the sign round too (5 < x is the same as x > 5)." };
  if(!f.flip && raw === FLIPR[f.ans]) return { ok:false, why:"The sign only turns round when you multiply or divide by a negative." };
  if(strictR(raw) !== strictR(f.ans)) return { ok:false, why:strictR(f.ans) ? "< and > don't include the number itself; ≤ and ≥ do. Look at the sign you started with." : "≤ and ≥ include the number itself; < and > don't. Look at the sign you started with." };
  return { ok:false };
}
/* a graph drawn on a number line: where the circle is, open or closed, and which way the arrow goes */
function markNl(f, raw){
  const v = raw || {};
  if(v.k == null) return { invalid:"Click the number line where the circle goes." };
  if(!v.c) return { invalid:"Choose an open or a closed circle." };
  if(!v.d) return { invalid:"Choose which way the arrow goes." };
  const okK = v.k === f.k, okC = v.c === f.c, okD = v.d === f.d;
  if(okK && okC && okD) return { ok:true };
  const n = f.k < 0 ? "−" + -f.k : String(f.k);
  const why = !okK ? `The circle goes at ${MX(n)}, where the run of numbers starts.` : !okC ? (f.c === "open" ? `${MX(n)} itself isn't included (< or >), so the circle is open.` : `${MX(n)} itself is included (≤ or ≥), so the circle is filled in.`)
    : (f.d === "L" ? "The numbers that work are smaller, so the arrow goes left." : "The numbers that work are bigger, so the arrow goes right.");
  return { ok:false, why };
}
/* a formula typed: right when it gives the subject's value at every set of numbers */
function markLit(f, raw){
  if(empty(raw)) return { invalid:`Type the formula for ${f.s}.` };
  const r = readLitAns(raw, f.s);
  if(r.pm) return { nudge:f.pos ? `${f.s} is a length or a speed, so it is positive: give just the positive square root (no ±).` : `Give just the positive square root here (no ±).` };
  if(r.err) return { invalid:r.err };
  const E = r.E;
  const bad = lletters(E).filter(l => !f.letters.includes(l));
  if(bad.length) return { invalid:`${bad.join(", ")} isn't in the formula: use its letters.` };
  if(lhas(E, f.s)) return { ok:false, why:`${f.s} is still on the right. The subject is on its own on one side and nowhere on the other.` };
  const all = g => f.envs.every(env => { const a = lfloat(E, env), b = g(env); return near(a, b); });
  if(all(env => env[f.s])) return { ok:true };
  const sl = f.slips.find(x => all(env => lfloat(x.e, env)));
  if(sl) return { ok:false, why:sl.msg };
  if(all(env => env[f.s] * env[f.s])) return { ok:false, why:`That is ${f.s}², not ${f.s}: take the square root of both sides.` };
  if(all(env => Math.sqrt(env[f.s]))) return { ok:false, why:`That is √${f.s}: square both sides to undo the square root.` };
  if(all(env => 1 / env[f.s])) return { ok:false, why:`That's upside down: the top and the bottom are the wrong way round.` };
  if(all(env => -env[f.s])) return { ok:false, why:"Check the signs." };
  return { ok:false };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "mv") return markMove(f, raw);
  if(f.t === "eq") return markEq(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "sgn") return markSgn(f, raw);
  if(f.t === "nl") return markNl(f, raw);
  if(f.t === "lit") return markLit(f, raw);
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const QZ = { levelKey:null, items:[], i:0 };
const cur = () => QZ.items[QZ.i];
const lv = () => LEVELS[QZ.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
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
  if(f.t === "num") return `<input class="cell ans${f.frame ? " fr" : ""}${m}" data-v="${f.base}" inputmode="${f.int ? "numeric" : "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="${f.frame ? "A number in the new line" : f.side ? "The value of this side" : "Your answer"}">`;
  if(f.t === "mv") return `<input class="cell mvIn${m}" data-v="${f.base}" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="like −4" value="${val(f.base)}"${ro} aria-label="The move, like −4, +3x, ×6 or ÷2">`;
  if(f.t === "eq") return `<span class="eqWrap"><input class="cell eqIn${m}" data-v="${f.base}" data-eq="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="the new line, like 3x = 15" value="${val(f.base)}"${ro} aria-label="The new line of working"><span class="pv" data-pv="${f.base}"></span></span>`;
  if(f.t === "lit") return `<span class="eqWrap litWrap"><input class="cell litIn${m}" data-v="${f.base}" data-lit="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="like (v − u)/a" value="${val(f.base)}"${ro} aria-label="The formula for ${f.s}"><span class="pv" data-pv="${f.base}"></span></span>`;
  if(f.t === "sgn"){
    const v = s.vals[f.base];
    return `<span class="relPick" role="group" aria-label="The sign">` + ["lt", "le", "gt", "ge"].map(k => {
      const st = s.marks && v === k ? (s.marks[i] ? " right" : " wrong") : locked && f.ans === k ? " right" : "";
      return `<button class="sgB${v === k ? " on" : ""}${st}" type="button" data-sg="${f.base}" data-k="${k}"${locked ? " disabled" : ""} aria-label="${{ lt:"less than", le:"less than or equal to", gt:"more than", ge:"more than or equal to" }[k]}">${RELH[k]}</button>`;
    }).join("") + `</span>`;
  }
  if(f.t === "nl") return `<span class="nlEd${m}" data-nl="${f.base}">${nlEdInner(f, s.vals[f.base] || {}, locked, s.marks ? s.marks[i] : null)}</span>`;
  if(f.t === "yn"){
    const b = (k, w) => `<button class="ynB${s.vals[f.base] === k ? " on" : ""}${s.marks && s.vals[f.base] === k ? (s.marks[i] ? " right" : " wrong") : ""}${locked && f.ans === k ? " right" : ""}" type="button" data-yn="${f.base}" data-k="${k}"${locked ? " disabled" : ""}>${w}</button>`;
    return `<span class="yn">${b("yes", "Yes")}${b("no", "No")}</span>`;
  }
  return "";
}
/* the number line to draw on: click a number for the circle; the two choices below set the circle and the arrow */
const NLW = 430, NLH = 82;
const nlX = (f, k) => 26 + (k - f.lo) * (NLW - 52) / (f.hi - f.lo);
function nlEdSVG(f, v, locked, mark){
  const y = 34, col = mark === true ? "#16a34a" : mark === false ? "#dc2626" : "#2563eb";
  let h = `<svg class="nlSvg" viewBox="0 0 ${NLW} ${NLH}" role="slider" tabindex="${locked ? -1 : 0}" aria-label="The number line: click a number, or use the arrow keys" aria-valuemin="${f.lo}" aria-valuemax="${f.hi}"${v.k != null ? ` aria-valuenow="${v.k}"` : ""}>`;
  h += `<line x1="6" y1="${y}" x2="${NLW - 6}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
  for(let k = f.lo; k <= f.hi; k++){
    const x = nlX(f, k);
    h += `<rect class="nlHit" x="${x - 18}" y="4" width="36" height="${NLH - 6}" fill="transparent" data-k="${k}"/>`;
    h += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" stroke="#334155" stroke-width="1.6" pointer-events="none"/><text x="${x}" y="${y + 31}" text-anchor="middle" font-size="19" fill="#475569" pointer-events="none" style="font-family:var(--mathFont)">${k < 0 ? "−" + -k : k}</text>`;
  }
  if(v.k != null){
    const xb = nlX(f, v.k);
    if(v.d){ const x1 = v.d === "L" ? 8 : NLW - 8; h += `<line x1="${xb}" y1="${y}" x2="${x1 + (v.d === "L" ? 9 : -9)}" y2="${y}" stroke="${col}" stroke-width="5" pointer-events="none"/><path d="M${x1} ${y}l${v.d === "L" ? 13 : -13} -8.5v17z" fill="${col}" pointer-events="none"/>`; }
    h += `<circle cx="${xb}" cy="${y}" r="9" fill="${v.c === "closed" ? col : "#fff"}" stroke="${col}" stroke-width="3" stroke-dasharray="${v.c ? "" : "3 3"}" pointer-events="none"/>`;
  }
  return h + `</svg>`;
}
function nlEdInner(f, v, locked, mark){
  const b = (attr, k, w) => `<button class="nlB${v[attr] === k ? " on" : ""}" type="button" data-nl${attr}="${k}"${locked ? " disabled" : ""}>${w}</button>`;
  return nlEdSVG(f, v, locked, mark) + `<span class="nlBtns"><span class="nlG">${b("c", "open", "○ Open circle")}${b("c", "closed", "● Closed circle")}</span><span class="nlG">${b("d", "L", "← Arrow left")}${b("d", "R", "Arrow right →")}</span></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => /^<div class="(wgrid|bigEq|nlField)/.test(L) ? fill(L, s) : `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(!locked){
    if(s.fields.some(f => f.t === "eq")){
      h += `<div class="keys">` + [["x", FMT_LETTER(it)], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "], ["=", " = "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${k === "x" ? `<i>${FMT_LETTER(it)}</i>` : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type the whole line, like <span class="nw">3x + 4 = 19</span>. A fraction: <span class="nw">(x + 2)/3</span>.</div>`;
    } else if(s.fields.some(f => f.t === "lit")){
      const f = s.fields.find(x => x.t === "lit"), ls = f.letters.slice().sort((a, b) => (a === f.s) - (b === f.s) || a.localeCompare(b));
      h += `<div class="keys">` + ls.filter(l => l !== f.s).map(l => [l, l]).concat([["π", "π"], ["²", "²"], ["√", "√("], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "]])
        .map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${/^[a-zA-Z]$/.test(k) ? `<i>${k}</i>` : k === "√" ? RTH("&ensp;") : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type what ${f.s} equals, like <span class="nw">(v − u)/a</span>. Squared: <span class="nw">r²</span> or r^2. A square root: the ${RTH("&ensp;")} key, or sqrt( ), with what goes under it in brackets.</div>`;
    } else if(s.fields.some(f => f.t === "mv")) h += `<div class="typeHint">Type the move done to both sides: <span class="nw">−4</span>, <span class="nw">+3x</span>, <span class="nw">×6</span> (or *6), <span class="nw">÷2</span> (or /2).</div>`;
    else if(s.fields.some(f => f.t === "num" && !f.int && !f.frame && !f.side)) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
  }
  return h;
}
const FMT_LETTER = it => (it.steps[0].fields.find(f => f.letter) || {}).letter || "x";
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${QZ.i + 1} / ${QZ.items.length}`;
  $("progressFill").style.width = (QZ.items.filter(x => x.settled).length / QZ.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  $("prevBtn").disabled = QZ.i === 0;
  $("nextBtn").innerHTML = QZ.i === QZ.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 55%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .bigEq, .working, .qBody > .wgrid").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") || el.classList.contains("wgrid") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".wgrid, .paths")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const f = s.fields[+inp.dataset.v]; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readEq(raw, f.letter); el.innerHTML = r.err ? `<span class="pvE">${prettyLine(raw, f.letter)}</span>` : `reads as <span class="nw">${prettyLine(raw, f.letter)}</span>`; };
  const pvL = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const f = s.fields[+inp.dataset.v]; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; }
    const r = readLitAns(raw, f.s); fmt5({ s:f.s }); el.innerHTML = r.E ? `reads as <span class="nw">${sbjH(f.s)} = ${lH(r.E, LOs(f.s))}</span>` : r.pm ? `<span class="pvE">±</span>` : `<span class="pvE">${esc(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); if(inp.dataset.eq) pv(inp); if(inp.dataset.lit) pvL(inp); });
    if(inp.dataset.eq) pv(inp);
    if(inp.dataset.lit) pvL(inp);
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-ins]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const inp = lastInput && !lastInput.readOnly ? lastInput : card.querySelector("input[data-eq]:not([readonly]), input[data-lit]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.sg] = b.dataset.k;
    b.parentNode.querySelectorAll(".sgB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
  card.querySelectorAll("[data-nl]").forEach(w => {
    const j = +w.dataset.nl, f = s.fields[j];
    const redraw = () => { const v = s.vals[j] || {}; w.classList.remove("right", "wrong"); w.innerHTML = nlEdInner(f, v, false, null); };
    const set = (k, x) => { const v = Object.assign({}, s.vals[j] || {}); v[k] = x; s.vals[j] = v; redraw(); };
    w.addEventListener("click", e => {
      if(s.last || s.skipped) return;
      const hit = e.target.closest("[data-k]"), bc = e.target.closest("[data-nlc]"), bd = e.target.closest("[data-nld]");
      if(bc) return set("c", bc.dataset.nlc);
      if(bd) return set("d", bd.dataset.nld);
      if(hit){ set("k", +hit.dataset.k); const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); }
    });
    w.addEventListener("keydown", e => {
      if(s.last || s.skipped || !e.target.closest("svg")) return;
      const v = s.vals[j] || {}, k0 = v.k != null ? v.k : Math.round((f.lo + f.hi) / 2);
      let k = null;
      if(e.key === "ArrowLeft" || e.key === "ArrowDown") k = Math.max(f.lo, v.k != null ? k0 - 1 : k0);
      else if(e.key === "ArrowRight" || e.key === "ArrowUp") k = Math.min(f.hi, v.k != null ? k0 + 1 : k0);
      else if(e.key === "o" || e.key === "O") return set("c", "open");
      else if(e.key === "c" || e.key === "C") return set("c", "closed");
      else if(e.key === "Enter"){ e.preventDefault(); check(); return; }
      if(k == null) return;
      e.preventDefault(); set("k", k); const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true });
    });
  });
  card.querySelectorAll("[data-yn]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.yn] = b.dataset.k;
    b.parentNode.querySelectorAll(".ynB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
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
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = S.step;
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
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
  if(QZ.i < QZ.items.length - 1){ QZ.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 240, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "kt-solve":"Solving equations", "kt-frac":"Solving with fractions", "kt-move":"What was done to both sides", "kt-next":"Writing the next line",
  "kt-lcd":"The lowest common denominator", "kt-check":"Still true? (substituting)", "kt-always":"How many answers", "kt-mistake":"Spot the mistake", "kt-paths":"Many paths, one answer",
  "kt-back":"Working backwards", "kt-write":"Writing the equation from words", "kt-story":"Word problems", "kt-formula":"Formulas",
  "iq-solve":"Solving inequalities", "iq-flip":"Turning the sign round", "iq-test":"Testing a number", "iq-which":"Which numbers work", "iq-graph":"Number lines",
  "iq-whole":"The largest or smallest whole number", "iq-mistake":"Spot the mistake (inequalities)", "iq-paths":"Two ways (inequalities)",
  "cs-move":"The first move", "cs-twin":"With numbers, with letters", "cs-solve":"Changing the subject", "cs-next":"The next line (formulas)", "cs-use":"Formula first, then numbers",
  "cs-check":"Checking a formula with numbers", "cs-mistake":"Spot the mistake (formulas)" };
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? QZ.items.filter(x => x.settled) : QZ.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : QZ.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(QZ.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = QZ.items.filter(it => it.mq);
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
  if(!isPartial()) QZ.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + QZ.levelKey, "scope:" + CFG.scope, modelTag()]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra",
    level:L0.name, levelKey:QZ.levelKey,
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
const LEVELS = {
  sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const CT = `<span class="lvTag">Core</span>`, PT = `<span class="lvTag path">Path</span>`;
const DESC = {
  moves:{ sweet:`${CT} What was done to both sides, the next line in boxes, two-step equations, brackets and x on both sides, put a number in to check, spot the mistake. Whole-number answers. The model beside, starting on the double number line.`,
    mild:`${CT} Type the move, the next line after expanding, brackets with x on both sides, how many answers (one, every number or none), check a number, spot the mistake, the missing number. The model beside.`,
    medium:`${CT} Negative answers, type the next line in full, the move for brackets on both sides, how many answers, spot the mistake, two different ways to the same answer, the missing number. The model on request.`,
    spicy:`${PT} Fraction answers, long working, type the next line, spot the mistake, who is right, k so it is true for every number. No model.` },
  fractions:{ sweet:`${CT} x over a number and one fraction: the lowest common denominator, the line after multiplying every term, solve, check a number, spot the mistake. The model beside.`,
    mild:`${CT} A fraction each side, one fraction with a number term, type the move, spot the mistake, two different ways. The model beside.`,
    medium:`${PT} Two fractions: the LCD, the line after × the LCD (brackets kept), solve, spot the mistake, the missing number, type the next line. The model on request.`,
    spicy:`${PT} Two fractions with a minus, three fractions, type the next line, spot the mistake, who is right, the missing number. No model.` },
  words:{ sweet:`${CT} Which equation matches the story, solve a story (think of a number, numbers in a row, ages, a gym fee), substitute into a formula and solve. The model beside.`,
    mild:`${CT} Sharing, brackets in the story, perimeters, P = 2(l + w), the area of a trapezium. The model beside.`,
    medium:`${CT} Tickets, two hire plans that cost the same, F = 1.8C + 32 in decimals, s = ½(u + v)t. The model on request.`,
    spicy:`${CT} Two plans, tickets, the interest rate in I = PRN as a percentage, C = 5(F − 32)/9. No model.` },
  ineq:{ sweet:`${PT} Read a number line, solve and graph (no sign to turn), test a number, show it on a number line, the largest whole number, and a first look at dividing by a negative. The model beside.`,
    mild:`${PT} Dividing by a negative turns the sign round: does it turn or not, solve, which number doesn't work, draw it on a number line, test the boundary, spot the kept sign. The model beside.`,
    medium:`${PT} x on both sides, negative brackets, fractions, spot the mistake, two ways (one turns the sign, one doesn't), the smallest whole number. The model on request.`,
    spicy:`${PT} Fractions, x on both sides with a negative, fraction answers, spot the mistake, who is right, draw it. No model.` },
  subject:{ sweet:`${PT} One or two moves (C = 2πr, v = u + at): the first move, the same formula with numbers and with letters, type the new formula, use it, check one with numbers. The model beside.`,
    mild:`${PT} Fractions (s = d/t, I = V/R, the mean): the first move, the next line, type the formula, use it, spot the mistake, check one with numbers. The model beside.`,
    medium:`${PT} Squares and square roots (A = πr², E = ½mv², Pythagoras), the subject twice (factorise), spot the mistake, formula first. The model on request.`,
    spicy:`${PT} Square roots, the subject in two places, spot the mistake, check a formula, formula first. No model.` },
  mix:{ sweet:`Two questions from each page: choosing the moves, clearing fractions, words and formulas, inequalities and changing the subject. The model beside.`,
    mild:`The same mix, a step harder. The model beside.`,
    medium:`Negative answers, two fractions, harder stories, turning the sign round, squares and square roots. The model on request.`,
    spicy:`The hardest of all five. No model.` }
};
const SUB = { moves:"Ten questions on solving equations: the same move on both sides keeps it true.", fractions:"Ten questions on equations with fractions: multiply every term by the lowest common denominator.",
  words:"Ten questions on equations from words and formulas.", ineq:"Ten questions on inequalities: the same moves keep it true, and multiplying or dividing by a negative turns the sign round.",
  subject:"Ten questions on changing the subject of a formula: undo what was done to the letter, last thing first.",
  mix:"Ten questions on solving equations and inequalities: moves, fractions, words and formulas, inequalities, changing the subject." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. ${CFG.scope === "subject" ? `Type a formula like <b>(v − u)/a</b>.` : `Type a fraction like <b>7/2</b>.`}`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  QZ.levelKey = k; QZ.items = buildPaper(k); QZ.i = 0; MQ = null;
  if(k === "spicy") QZ.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(QZ.i > 0){ QZ.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(QZ.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
    progress: () => ({ attempted:QZ.items.filter(x => x.settled).length, correct:QZ.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__KITQ__ = { S, QZ, CFG, fmt, FMT, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markEq, markMove, readNum, readLin, readEq,
  derive, makeQ, okQ, qText, pathOf, solveSet, valAt, eqT, eqH, modelNext, modelBack, limitStep, HIDE, paintModel, modelTag, slipsOf, wrongLines,
  lT, lH, parseLit, readLitAns, markLit, markSgn, markNl, makeLit, litDerive, litMisAll, FLIPR, nlPic,
  get ST(){ return ST; }, get IDX(){ return IDX; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
