/* =====================================================================
   WHERE THE TWO SIDES MEET: SOLVING EQUATIONS WITH GRAPHS — STUDENT QUIZZES (2026-12-15)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/two-sides-quiz/parts/*.js + the teaching tool's maths, sides
   as graphs, steps, plane and working (tools/tool-shell/src/where-the-two-
   sides-meet.html), joined by tools/two-sides-quiz/build.py. Fix the engine in
   the tool, then re-run build.py so the quiz draws exactly what the class saw.

   Three pages, one engine (window.TSQ.scope): Solve by Graphing · Squares and
   Cubes · Mixed (5 + 5). Stage 5 Path, MA5-EQU-P-01 (cubic, monic quadratic,
   inequalities); the lines also MA5-EQU-C-01, the parabolas MA5-EQU-P-02 and
   MA5-NLI-C-01. Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the right
   is THE MODEL: the tool's own board for that question (or, where the board
   would give the answer away, a worked example with other numbers), with two
   views — The graph and The working — and Show me ▸ / ◀. Before checking it
   stops short of the answer; after checking it unlocks, and a wrong first
   answer plays it to the end. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: no model at all.

   Answers: one number (exact, fractions allowed), every answer of an equation
   in one box ("3 or −3", "±3", "2 ± √5", "∛10", "No solution"), an inequality
   (a sign and a number), a choice (some as number lines), yes/no, a point
   clicked on the graph. Only the FIRST check scores; an empty or unreadable
   check, or a nudge (the wrong form: a decimal where exact was asked, not
   rounded to 2 places), is free; Next on an unanswered question counts as
   wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"two-sides-mixed-student-quiz", title:"Where the Two Sides Meet: Mixed", short:"Mixed", mastery:"two-sides-mixed" }, window.TSQ || {});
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
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";

/* the model's state: the shape the teaching tool's board expects */
const S = { step:1, pr:1, tw:null, q:null, test:null, speed:1,
  set:{ tab:1, kinds:{ 1:"mix", 2:"mix", 3:"mix", 4:"mix" }, ans:"pos", chk:true, tryv:true, moves:true, cases:true, disc:false } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, SIDES AS GRAPHS, STEPS, PLANE AND WORKING (copied by build.py)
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

  /* =====================================================================
     SIDES AS GRAPHS ("maths" section, Where the Two Sides Meet, 2026-12-14)
     Each side of an equation is a rule: for every x it gives a number. Its graph is y = that rule, and the
     answers are the x where the two graphs meet.
     A rule is { A, H, N, M, C } (exact): A·(x − H)^N + M·x + C, N = 0 (none), 2 or 3.
     Lines (tabs 1 and 3) are Keep It True equations { L, R, rel? }: their rules come from lin().
     Powers (tab 2) are a(x − h)ⁿ + c = k: { n, a, h, c, k }. Quadratics (tab 4) are ax² + bx + c = k: { a, b, c, k }.
     ===================================================================== */
  const fn = (A, H, N, M, C) => ({ A:toQ(A), H:toQ(H), N, M:toQ(M), C:toQ(C) });
  const fnLin = ts => { const r = lin(ts); return fn(0, 0, 0, r.a, r.b); };
  const ipow = (v, n) => n === 2 ? v * v : n === 3 ? v * v * v : 1;
  const fnV = (f, x) => (f.N ? qv(f.A) * ipow(x - qv(f.H), f.N) : 0) + qv(f.M) * x + qv(f.C);
  function fnQ(f, x){
    let s = qa(qm(f.M, x), f.C);
    if(f.N){ const d = qs(x, f.H); let p = ONE; for(let i = 0; i < f.N; i++) p = qm(p, d); s = qa(s, qm(f.A, p)); }
    return s;
  }
  /* the numbers a curve sprite carries (blended step to step) */
  const fnS = f => ({ fa:qv(f.A), fh:qv(f.H), fn:f.N, fm:qv(f.M), fc:qv(f.C) });
  const spV = (s, x) => (s.fn ? s.fa * ipow(x - s.fh, s.fn) : 0) + s.fm * x + s.fc;
  /* a power side and a quadratic as rules */
  const fnPow = p => fn(p.a, p.h, p.n, 0, p.c);
  const fnQuad = p => { const a = toQ(p.a), b = toQ(p.b), c = toQ(p.c), H = qdv(qng(b), qm(Q(2), a)); return fn(a, H, 2, 0, qs(c, qm(a, qm(H, H)))); };
  const flat = k => fn(0, 0, 0, 0, k);

  /* ---------------- exact roots ---------------- */
  /* √t = k√m for a whole t ≥ 0 */
  function surd(t){ let k = 1, m = t; for(let f = 2; f * f <= m; f++) while(m % (f * f) === 0){ m /= f * f; k *= f; } return { k, m }; }
  /* ∛t = k∛m for a whole t (k carries the sign) */
  function cubeR(t){ const s = t < 0 ? -1 : 1; let m = Math.abs(t), k = 1; for(let f = 2; f * f * f <= m; f++) while(m % (f * f * f) === 0){ m /= f * f * f; k *= f; } return { k:s * k, m }; }
  const isSq = t => t >= 0 && Number.isInteger(t) && surd(t).m === 1;
  const isCube = t => Number.isInteger(t) && cubeR(t).m === 1;
  const RAD = (x, idx) => `<span class="rad">${idx ? `<span class="rix">${idx}</span>` : ""}<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const dec2 = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  /* √t (n = 2) or ∛t (n = 3), simplified: HTML and board tokens; t whole */
  function rootH(t, n){
    if(n === 2){ const { k, m } = surd(t); return m === 1 ? String(k) : (k === 1 ? "" : k) + RAD(m); }
    const { k, m } = cubeR(t); if(m === 1) return (k < 0 ? "−" : "") + Math.abs(k);
    return (k < 0 ? "−" : "") + (Math.abs(k) === 1 ? "" : Math.abs(k)) + RAD(m, 3);
  }
  function rootK(t, n){
    if(n === 2){ const { k, m } = surd(t); return m === 1 ? [String(k)] : [k === 1 ? "" : String(k), { rad:String(m) }].filter(x => x !== ""); }
    const { k, m } = cubeR(t); if(m === 1) return [(k < 0 ? "−" : "") + Math.abs(k)];
    return [(k < 0 ? "−" : "") + (Math.abs(k) === 1 ? "" : Math.abs(k)), { rad:String(m), idx:"3" }].filter(x => x !== "");
  }
  const rootV = (t, n) => n === 2 ? Math.sqrt(t) : Math.cbrt(t);

  /* ---------------- writing a power side and a quadratic ---------------- */
  const sgnT = (v, first) => first ? (v.n < 0 ? "−" : "") : (v.n < 0 ? " − " : " + ");
  const SUP = { 2:"²", 3:"³" };
  /* a(x − h)ⁿ + c: HTML */
  function pwH(p){
    const a = toQ(p.a), h = toQ(p.h), c = toQ(p.c);
    const aH = qeq(a, ONE) ? "" : qeq(a, Q(-1)) ? "−" : numH(a);
    const core = qz(h) ? LV("x") : `(${LV("x")}<span class="op">${h.n > 0 ? "−" : "+"}</span>${absNumH(h)})`;
    return `${aH}${core}<sup>${p.n}</sup>` + (qz(c) ? "" : `<span class="op">${c.n < 0 ? "−" : "+"}</span>${absNumH(c)}`);
  }
  /* the same as board tokens */
  function pwK(p){
    const a = toQ(p.a), h = toQ(p.h), c = toQ(p.c);
    const aT = qeq(a, ONE) ? "" : qeq(a, Q(-1)) ? "−" : numT(a);
    const core = qz(h) ? "x" : `(x ${h.n > 0 ? "−" : "+"} ${numT(qab(h))})`;
    const t = [aT + core, { sup:String(p.n) }];
    if(!qz(c)) t.push(` ${c.n < 0 ? "−" : "+"} ${numT(qab(c))}`);
    return t;
  }
  /* ax² + bx + c: HTML and tokens */
  function qdH(p){
    const a = toQ(p.a), b = toQ(p.b), c = toQ(p.c); let h = "";
    h += (qeq(a, ONE) ? "" : qeq(a, Q(-1)) ? "−" : numH(a)) + `${LV("x")}<sup>2</sup>`;
    if(!qz(b)) h += `<span class="op">${b.n < 0 ? "−" : "+"}</span>${qeq(qab(b), ONE) ? "" : absNumH(b)}${LV("x")}`;
    if(!qz(c)) h += `<span class="op">${c.n < 0 ? "−" : "+"}</span>${absNumH(c)}`;
    return h;
  }
  function qdK(p){
    const a = toQ(p.a), b = toQ(p.b), c = toQ(p.c);
    const t = [(qeq(a, ONE) ? "" : qeq(a, Q(-1)) ? "−" : numT(a)) + "x", { sup:"2" }];
    let s = "";
    if(!qz(b)) s += ` ${b.n < 0 ? "−" : "+"} ${qeq(qab(b), ONE) ? "" : numT(qab(b))}x`;
    if(!qz(c)) s += ` ${c.n < 0 ? "−" : "+"} ${numT(qab(c))}`;
    if(s) t.push(s);
    return t;
  }
  /* "x − h" (one side, a line) */
  const xhH = h => qz(toQ(h)) ? LV("x") : `${LV("x")}<span class="op">${toQ(h).n > 0 ? "−" : "+"}</span>${absNumH(toQ(h))}`;
  const xhK = h => qz(toQ(h)) ? ["x"] : [`x ${toQ(h).n > 0 ? "−" : "+"} ${numT(qab(toQ(h)))}`];
  /* a line's tokens: y = (a Keep It True side) */
  const yK = ts => ["y = ", ...sideK(ts)];

  /* ---------------- the answers ---------------- */
  /* a(x − h)ⁿ + c = k: t = (k − c)/a; the answers as numbers, with exact forms */
  function powSol(p){
    const t = qdv(qs(toQ(p.k), toQ(p.c)), toQ(p.a)), h = toQ(p.h);
    if(p.n === 3){ const v = qv(h) + Math.cbrt(qv(t)); return { t, xs:[v], n:1 }; }
    if(t.n < 0) return { t, xs:[], n:0 };
    if(t.n === 0) return { t, xs:[qv(h)], n:1 };
    const r = Math.sqrt(qv(t)); return { t, xs:[qv(h) - r, qv(h) + r], n:2 };
  }

  /* ---------------- making questions ---------------- */
  const RNG = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const PICK = a => a[Math.floor(Math.random() * a.length)];
  const RELK = ["lt", "le", "gt", "ge"];
  const KINDS = {
    1:[["mix", "A mix"], ["both", "x on both sides"], ["num", "One side a number"], ["brk", "Brackets"], ["neg", "A negative x-term"], ["none", "Parallel: no answer"], ["all", "The same line: every number"]],
    2:[["mix", "A mix"], ["sq", "x² = k"], ["asq", "ax² = k"], ["sqc", "x² + c = k"], ["hsq", "(x − h)² = k"], ["cube", "x³ = k"], ["acube", "ax³ + c = k"], ["none", "Two, one or none"]],
    3:[["mix", "A mix"], ["num", "One side a number"], ["both", "x on both sides"], ["flip", "× or ÷ by a negative"]],
    4:[["mix", "A mix"], ["two", "Two whole answers"], ["surd", "Two answers with surds"], ["one", "One answer"], ["none", "No answer"], ["nonmonic", "ax² + bx + c = 0"], ["moved", "Not = 0 yet"]]
  };
  const DEFKIND = { 1:"mix", 2:"mix", 3:"mix", 4:"mix" };
  /* the answer x for tabs 1 and 3, by the Answers setting */
  function pickX(){
    const s = S.set.ans;
    if(s === "frac" && Math.random() < .45){ const d = PICK([2, 3, 4]); let n; do { n = RNG(-9, 13); } while(n % d === 0); return Q(n, d); }
    if(s !== "pos" && Math.random() < .42) return Q(RNG(-6, -1));
    return Q(RNG(1, 7));
  }
  function linQ(tab, kind){
    const X0 = pickX(), rel = tab === 3 ? PICK(RELK) : null;
    const a = RNG(2, 5), c = RNG(1, a - 1);
    const at = (m, x0) => qm(Q(m), x0);
    let L, R;
    if(kind === "none"){ const b = RNG(-6, 8), d = b + PICK([-6, -5, -4, -3, 3, 4, 5, 6]); L = [X(a), N(b)]; R = [X(a), N(d)]; }
    else if(kind === "all"){ const k = RNG(2, 4), m = PICK([-3, -2, -1, 1, 2, 3, 4]); L = [B(k, [X(1), N(m)])]; R = [X(k), N(k * m)]; }
    else if(kind === "num"){ const b = RNG(-8, 9); L = [X(a), N(b)]; R = [N(qa(at(a, X0), Q(b)))]; }
    else if(kind === "both"){ const b = RNG(-6, 9); L = [X(a), N(b)]; const d = qa(qs(at(a, X0), at(c, X0)), Q(b)); R = [X(c), N(d)]; }
    else if(kind === "brk"){ const k = RNG(2, 4), m = PICK([-3, -2, -1, 1, 2, 3, 4]); const lv = qm(Q(k), qa(X0, Q(m))); if(Math.random() < .5){ L = [B(k, [X(1), N(m)])]; R = [X(1), N(qs(lv, X0))]; } else { L = [B(k, [X(1), N(m)])]; R = [N(lv)]; } }
    else if(kind === "neg"){ const b = RNG(6, 14); const lv = qs(Q(b), at(a, X0)); if(Math.random() < .5){ L = [N(b), X(-a)]; R = [X(c), N(qs(lv, at(c, X0)))]; } else { L = [N(b), X(-a)]; R = [N(lv)]; } }
    else if(kind === "flip"){ const b = RNG(4, 12); if(Math.random() < .6){ L = [N(b), X(-a)]; R = [N(qs(Q(b), at(a, X0)))]; } else { L = [X(-a)]; R = [N(at(-a, X0))]; } }
    if(!L) return null;
    const eq = { L:tidyS(L), R:tidyS(R) };
    if(rel) eq.rel = rel;
    const ss = solveSet(eq);
    const q = { tab, kind, eq };
    if(kind === "none" || kind === "all"){ if(!(ss.none || ss.all)) return null; q.none = !!ss.none; q.all = !!ss.all; return q; }
    if(!ss.x || !qeq(ss.x, X0)) return null;
    q.X = X0; q.Y = valAt(eq.L, X0);
    if(Math.abs(qv(q.Y)) > 30 || [...eq.L, ...eq.R].some(t => t.t === "n" && Math.abs(qv(t.c)) > 30)) return null;
    return q;
  }
  function powQ(kind){
    const exact = S.set.ans === "frac";
    let p;
    if(kind === "sq"){ const t = exact && Math.random() < .5 ? PICK([2, 3, 5, 6, 7, 8, 10, 12, 18, 20]) : PICK([1, 4, 9, 16, 25, 36, 49]); p = { n:2, a:1, h:0, c:0, k:t }; }
    else if(kind === "asq"){ const a = PICK([2, 3, 4, 5]), t = exact && Math.random() < .5 ? PICK([2, 3, 5, 6, 7]) : PICK([1, 4, 9, 16, 25]); p = { n:2, a, h:0, c:0, k:a * t }; }
    else if(kind === "sqc"){ const a = PICK([1, 1, 2]), t = exact && Math.random() < .5 ? PICK([2, 3, 5, 7]) : PICK([4, 9, 16, 25]), c = PICK([-9, -5, -3, 2, 3, 5, 7, 11]); p = { n:2, a, h:0, c, k:a * t + c }; }
    else if(kind === "hsq"){ const h = PICK([-4, -3, -2, -1, 1, 2, 3, 4, 5]), t = exact && Math.random() < .4 ? PICK([2, 3, 5, 7]) : PICK([1, 4, 9, 16, 25]); p = { n:2, a:1, h, c:0, k:t }; }
    else if(kind === "cube"){ const t = exact && Math.random() < .5 ? PICK([2, 5, 10, 20, -4, -12, 30]) : PICK([8, 27, 64, 125, -8, -27, -64, -1, 1]); p = { n:3, a:1, h:0, c:0, k:t }; }
    else if(kind === "acube"){ const a = PICK([2, 3, 4, 5]), t = exact && Math.random() < .4 ? PICK([2, 5, 10, -3, -6]) : PICK([8, 27, -8, -27, 1, -1, 64]); const c = Math.random() < .5 ? 0 : PICK([-6, -4, 3, 5, 10]); p = { n:3, a, h:0, c, k:a * t + c }; }
    else if(kind === "none"){ const w = PICK(["none", "one", "two"]), c = PICK([2, 3, 5, 7]); p = w === "none" ? { n:2, a:1, h:0, c, k:c - PICK([3, 4, 6, 9]) } : w === "one" ? { n:2, a:1, h:0, c, k:c } : { n:2, a:1, h:0, c, k:c + PICK([4, 9, 16]) }; }
    if(!p) return null;
    const q = { tab:2, kind, p };
    const sol = powSol(p);
    if(sol.xs.some(x => Math.abs(x) > 12)) return null;
    q.sol = sol;
    return q;
  }
  function quadQ(kind){
    let a = 1, b, c, k = 0, r1, r2;
    if(kind === "two"){ do { r1 = RNG(-5, 6); r2 = RNG(-5, 7); } while(r1 === r2 || (r1 + r2) % 2 !== 0); b = -(r1 + r2); c = r1 * r2; }
    else if(kind === "surd"){ const p = PICK([-3, -2, -1, 1, 2, 3, 4]), q2 = PICK([2, 3, 5, 6, 7, 8, 10, 11]); b = -2 * p; c = p * p - q2; }
    else if(kind === "one"){ const r = PICK([-4, -3, -2, -1, 1, 2, 3, 4, 5]); b = -2 * r; c = r * r; }
    else if(kind === "none"){ const p = PICK([-3, -2, -1, 1, 2, 3, 4]), q2 = PICK([1, 2, 3, 5]); b = -2 * p; c = p * p + q2; }
    else if(kind === "nonmonic"){ a = PICK([2, 3]); do { r1 = RNG(-4, 5); r2 = RNG(-4, 5); } while(r1 === r2 || (r1 + r2) % 2 !== 0); b = -a * (r1 + r2); c = a * r1 * r2; }
    else if(kind === "moved"){ do { r1 = RNG(-4, 6); r2 = RNG(-4, 6); } while(r1 === r2 || (r1 + r2) % 2 !== 0); b = -(r1 + r2); k = PICK([-6, -4, -3, 2, 3, 5, 8]); c = r1 * r2 + k; }
    if(b == null) return null;
    const p = { a, b, c, k };
    const f = fnQuad({ a, b, c:c - k });
    const qq = qng(qdv(f.C, f.A));   /* (x − H)² = qq after ÷ a */
    const q = { tab:4, kind, p, H:f.H, qq };
    q.nSol = qq.n > 0 ? 2 : qq.n === 0 ? 1 : 0;
    if(Math.abs(qv(f.H)) + Math.sqrt(Math.max(0, qv(qq))) > 9) return null;
    return q;
  }
  function makeQ(tab, kind){
    if(kind === "mix") kind = PICK(KINDS[tab].map(k => k[0]).filter(k => k !== "mix" && !(tab === 1 && (k === "none" || k === "all") && Math.random() < .6)));
    for(let t = 0; t < 60; t++){
      const q = tab === 2 ? powQ(kind) : tab === 4 ? quadQ(kind) : linQ(tab, kind);
      if(q) return q;
    }
    return null;
  }
  const qText = q => q.tab === 2 ? JSON.stringify(q.p) : q.tab === 4 ? JSON.stringify(q.p) : eqT(q.eq);

  /* =====================================================================
     THE STEPS (a quiz can cut from here)
     derive(q) -> { ST, WR }: ST[k] = { t, tip, m, dur, items (Map of plane sprites), view }; WR = the rows of the
     working, each with s = the step it appears at. Step 0 is the question card.
     Plane sprites (world coordinates; blended step to step):
       cv { fa, fh, fn, fm, fc, col, dr, lab }  a curve y = fa(x − fh)^fn + fm·x + fc (col e1 the left side, e2 the right)
       pt { x, y, lab }  where they meet        vd { x, y }  a drop to the x-axis        gd { x, lab }  the line x = …
       tr { x, ray, closed, all, none }  the answers on the x-axis      zone { x0, x1 }  where the inequality is true
       pb { x }  a probe: the two sides' values at x                     vx { x, y, lab }  the lowest point
       dot { x, y, col }
     ===================================================================== */
  function mkB(){
    const st = [], rows = [], items = new Map(); let view = null, touched = new Set();
    function snap(){
      const s = st[st.length - 1]; s.items = new Map();
      items.forEach((v, k) => { const o = Object.assign({}, v); if(!touched.has(k)){ delete o.dl; delete o.de; delete o.from; delete o.out; } s.items.set(k, o); });
      s.view = Object.assign({}, view);
    }
    const B = {
      st, rows,
      set(it){ items.set(it.id, it); touched.add(it.id); return it; },
      get(id){ return items.get(id); },
      del(id){ items.delete(id); },
      view(v){ view = v; },
      step(o){ if(st.length) snap(); st.push(Object.assign({ dur:1500, m:"" }, o)); touched = new Set(); },
      row(r){ r.s = st.length - 1; rows.push(r); return r; },
      done(){ snap(); return { ST:st, WR:rows }; }
    };
    return B;
  }
  const cvIt = (id, f, col, lab, o) => Object.assign({ id, k:"cv", ...fnS(f), col, dr:1, lab }, o || {});
  /* a free view (x and y have their own scales) round the points that matter */
  function fitFree(xs, ys, o){
    o = o || {};
    let x0 = Math.min(0, ...xs), x1 = Math.max(0, ...xs), y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys);
    x0 = Math.floor(x0 - (o.px || 2)); x1 = Math.ceil(x1 + (o.px || 2));
    while(x1 - x0 < (o.minX || 8)){ x0--; if(x1 - x0 < (o.minX || 8)) x1++; }
    const mY = o.minY || 8;
    if(y1 - y0 < mY){ const ex = (mY - (y1 - y0)) / 2; y0 -= ex; y1 += ex; }
    const py = (y1 - y0) * .12;
    y0 = y0 - py; y1 = y1 + py;
    return { x0, x1, y0:Math.floor(y0), y1:Math.ceil(y1), free:true };
  }
  const ptK = (x, y) => ["(" + x + ", " + y + ")"];
  const vS = v => { if(typeof v !== "number") return numT(v); return dec2(v); };
  const near = v => Math.abs(v - Math.round(v)) < 1e-9;
  /* the rows of the working */
  const oneRow = (B, L, R, o) => B.row(Object.assign({ t:"one", L, R }, o || {}));
  const pillRow = (B, h, o) => B.row(Object.assign({ t:"pill", L:h, R:h }, o || {}));
  const noteRow = (B, h, cls) => B.row({ t:"note", h, cls:cls || "" });
  const LVx = LV("x");
  const RELW = { lt:"less than", le:"less than or equal to", gt:"more than", ge:"more than or equal to" };

  /* ---------------- tabs 1 and 3: lines ---------------- */
  function deriveLin(q){
    const B = mkB(), eq = q.eq, isIq = !!eq.rel, P = pathOf(eq);
    FMT.v = "x";
    const fL = fnLin(eq.L), fR = fnLin(eq.R);
    const X0 = q.X ? qv(q.X) : null;
    const tryX = X0 == null ? [0, 3] : [Math.floor(X0) - 2, Math.ceil(X0) + 2 + (near(X0) ? 0 : 0)];
    /* the view: the answer, the values tried, and where the two graphs meet after every move */
    const xs = [...tryX, X0 == null ? 0 : X0], ys = [];
    P.lines.forEach(e => { const a = fnLin(e.L), b = fnLin(e.R); xs.forEach(x => { ys.push(fnV(a, x), fnV(b, x)); }); });
    const V = fitFree(xs, ys.filter(v => Math.abs(v) < 60), { minX:9 });
    B.view(V);
    const lab = (ts, R) => ["y = ", ...sideK(ts)];
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    B.step({ t:"The left side", tip:`The left side, ${sideH(eq.L)}, is a rule: put in any ${LVx} and it gives a number. Its graph is ${LV("y")} = ${sideH(eq.L)}, in blue.`, m:`${LV("y")} = ${sideH(eq.L)}`, dur:1800, kind:"left" });
    B.set(cvIt("L", fL, "e1", lab(eq.L), { from:{ dr:0 }, de:1 }));
    B.row({ t:"one", L:sideH(eq.L), R:sideH(eq.R), E:relH(eq), cls:"" });
    const same = q.all;
    B.step({ t:"The right side", tip:same ? `The right side, ${sideH(eq.R)}, in green: it lies exactly on the blue line.` : `The right side, ${sideH(eq.R)}, is a rule too. Its graph is ${LV("y")} = ${sideH(eq.R)}, in green.`, m:`${LV("y")} = ${sideH(eq.R)}`, dur:1800, kind:"right" });
    B.set(cvIt("R", fR, "e2", lab(eq.R), { from:{ dr:0 }, de:1, dash:same ? 1 : 0 }));
    const tb = { t:"htab", small:true, cols:[], rows:[{ lab:LVx, cells:[] }, { lab:"left", col:"e1", cells:[] }, { lab:"right", col:"e2", cells:[] }] };
    const addCol = (x, hl) => {
      const xq = qOf(x), s = B.st.length - 1;
      tb.cols.push({ x });
      tb.rows[0].cells.push({ h:numH(xq), s });
      tb.rows[1].cells.push({ h:numH(valAt(eq.L, xq)), s, dl:.15 });
      tb.rows[2].cells.push({ h:numH(valAt(eq.R, xq)), s, dl:.25 });
      if(hl) tb.hl = { x, s };
    };
    const cmp = x => { const xq = qOf(x), a = valAt(eq.L, xq), b = valAt(eq.R, xq); return { a, b, d:qs(a, b) }; };
    const gapW = d => qz(d) ? "the same" : `${d.n < 0 ? "smaller" : "bigger"} by ${numH(qab(d))}`;
    if(S.set.tryv){
      tryX.forEach((x, i) => {
        const c = cmp(x);
        let tip;
        if(isIq) tip = `At ${LVx} = ${numH(qOf(x))}: ${numH(c.a)} ${RELH[eq.rel]} ${numH(c.b)}? ${relHolds(c.a, eq.rel, c.b) ? "Yes: true." : "No: false."} The probe shows the two heights.`;
        else if(q.none) tip = i ? `At ${LVx} = ${numH(qOf(x))} the gap is the same again: ${numH(qab(c.d))}. It never closes.` : `At ${LVx} = ${numH(qOf(x))} the left side is ${numH(c.a)} and the right side is ${numH(c.b)}: the left side is ${gapW(c.d)}.`;
        else if(q.all) tip = `At ${LVx} = ${numH(qOf(x))} both sides are ${numH(c.a)}.${i ? " Every x gives the same on both sides." : ""}`;
        else tip = i ? `At ${LVx} = ${numH(qOf(x))} the left side is ${gapW(c.d)}: it was ${cmp(tryX[0]).d.n < 0 ? "smaller" : "bigger"} before, so the two sides are equal somewhere in between.` : `At ${LVx} = ${numH(qOf(x))} the left side is ${numH(c.a)} and the right side is ${numH(c.b)}: not equal. The left side is ${gapW(c.d)}.`;
        B.step({ t:`Try ${LVx} = ${numH(qOf(x))}`, tip, m:`${numH(c.a)} and ${numH(c.b)}`, dur:1500, kind:"try" });
        B.set({ id:"pb", k:"pb", x, from:i ? undefined : { o:0 } });
        if(!i) B.row(tb);
        addCol(x);
      });
    }
    /* where they meet */
    if(q.none){
      const gM = fL.M;
      B.step({ t:"They never meet", tip:`The two graphs are parallel: ${qz(gM) ? "both are flat" : `both go ${gM.n > 0 ? "up" : "down"} by ${numH(qab(gM))} for each step right`}. The gap never changes, so no ${LVx} makes the two sides equal: <b>no solution</b>.`, m:"No solution", dur:1600, kind:"none" });
      B.del("pb");
      B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } });
      noteRow(B, `Parallel graphs never meet: <b>no solution</b>.`, "spec");
    } else if(q.all){
      B.step({ t:"They meet everywhere", tip:`One graph lies on the other: the two sides are the same rule written two ways. Every ${LVx} makes them equal: <b>every number is a solution</b>. The whole ${LVx}-axis lights up.`, m:"Every number", dur:1600, kind:"all" });
      B.del("pb");
      B.set({ id:"tr", k:"tr", all:1, from:{ o:0 } });
      noteRow(B, `The same graph: <b>every number</b> makes it true.`, "spec");
    } else {
      const Y = qv(q.Y), xq = q.X;
      B.step({ t:isIq ? "Where they meet" : "Where they meet", tip:isIq ? `The graphs meet at ${LVx} = ${numH(xq)}: there the two sides are equal. That is the boundary: on one side of it the inequality is true, on the other it is false.` : `At ${LVx} = ${numH(xq)} both sides are ${numH(q.Y)}: the graphs meet. That ${LVx} is the answer, the only number that makes the two sides equal. The ${LVx}-axis shows it.`, m:isIq ? `boundary ${LVx} = ${numH(xq)}` : `${LVx} = ${numH(xq)}`, dur:1700, kind:"meet" });
      B.set({ id:"pb", k:"pb", x:X0, o:0 });
      B.set({ id:"pt", k:"pt", x:X0, y:Y, lab:ptK(numT(xq), numT(q.Y)), q:0, dl:.25, from:{ r:0 } });
      B.set({ id:"vd", k:"vd", x:X0, y:Y, dl:.45, from:{ o:0 } });
      B.set({ id:"tr", k:"tr", x:X0, dot:1, open:isIq && (eq.rel === "lt" || eq.rel === "gt") ? 1 : 0, lab:[`x = ${numT(xq)}`], dl:.6, from:{ o:0 } });
      if(!isIq){
        if(S.set.tryv) addCol(X0, true);
        B.row({ t:"ans", h:`${LVx} = ${numH(xq)}<span class="ansP">the two sides meet at (${numH(xq)}, ${numH(q.Y)})</span>` });
      }
      if(isIq){
        const ss = solveSet(eq), dir = ss.rel === "lt" || ss.rel === "le" ? -1 : 1, closed = ss.rel === "le" || ss.rel === "ge";
        const below = eq.rel === "lt" || eq.rel === "le";
        B.step({ t:below ? "Where is blue below green?" : "Where is blue above green?", tip:`${sideH(eq.L)} ${RELH[eq.rel]} ${sideH(eq.R)} asks where the left side is ${RELW[eq.rel]} the right side: where the blue graph is ${below ? "below" : "above"} the green one${closed ? ", or meets it" : ""}. That is every ${LVx} ${dir < 0 ? "to the left" : "to the right"} of ${numH(xq)}: infinitely many answers. ${closed ? `${numH(xq)} itself is included (a closed circle).` : `${numH(xq)} itself makes them equal, so it is not included (an open circle).`}`, m:`${LVx} ${RELH[ss.rel]} ${numH(xq)}`, dur:1900, kind:"zone" });
        B.set({ id:"zone", k:"zone", x0:dir < 0 ? -1e3 : X0, x1:dir < 0 ? X0 : 1e3, from:{ o:0 } });
        B.set({ id:"tr", k:"tr", x:X0, ray:dir, open:closed ? 0 : 1, lab:[`x ${RELS[ss.rel]} ${numT(xq)}`], from:{ o:1 } });
        B.row({ t:"ans", h:`${LVx} ${RELH[ss.rel]} ${numH(xq)}<span class="ansP">blue ${below ? "below" : "above"} green${closed ? " or meeting it" : ""}</span>` });
      }
    }
    /* keep it true: every move changes both graphs, and they still meet at the same x */
    if(S.set.moves && P.moves.length){
      const g = X0 == null ? null : X0;
      P.moves.forEach((mv, i) => {
        const a = P.lines[i], b = P.lines[i + 1], rw = isRewrite(mv);
        const say = moveSay(mv), flip = isIq && isFlip(mv);
        let tip;
        if(rw && mv.k === "swap") tip = `Swap the sides: the left side is now ${sideH(b.L)}. The two graphs swap colours${g != null ? `, and they still meet at ${LVx} = ${numH(q.X)}` : ""}.${isIq ? " The sign is written the other way round, but it says the same thing." : ""}`;
        else if(rw) tip = `${say}: the same rule written another way, so the graph does not move.`;
        else if(flip) tip = `${say}: every height is multiplied by a negative, so both graphs turn upside down. What was below is now above, so <b>the sign turns round</b>. The answers do not change.`;
        else if(q.none) tip = `${say}: both graphs change, and they are still parallel.`;
        else if(q.all) tip = `${say}: both graphs change, and they are still one graph.`;
        else tip = `${say}: the same to both sides, so both graphs change, but they still meet at ${LVx} = ${numH(q.X)}${isIq ? " and the answers stay the same" : ""}. A safe move keeps the answer.`;
        B.step({ t:i === 0 ? `Keep it true: ${say.charAt(0).toLowerCase() + say.slice(1)}` : say, tip, m:eqH(b), dur:1700, kind:"move" });
        if(i === 0){
          noteRow(B, q.none || q.all ? "Keep it true:" : isIq ? "The same answers, keeping it true:" : "The same answer, keeping it true:", "meth");
          B.row({ t:"one", L:sideH(a.L), R:sideH(a.R), E:relH(a), cls:"" });
          if(g != null) B.set({ id:"gd", k:"gd", x:g, from:{ o:0 } });
        }
        const ch = [sideT(a.L) !== sideT(b.L), sideT(a.R) !== sideT(b.R)];
        B.row({ t:"pill", L:!rw || ch[0] ? moveH(mv) : "", R:!rw || ch[1] ? moveH(mv) : "", rw });
        B.row({ t:"one", L:sideH(b.L), R:sideH(b.R), E:relH(b), cls:i === P.moves.length - 1 ? "res" : "" });
        B.set(cvIt("L", fnLin(b.L), "e1", lab(b.L)));
        B.set(cvIt("R", fnLin(b.R), "e2", lab(b.R), { dash:q.all ? 1 : 0 }));
        if(g != null){ const y = qv(valAt(b.L, q.X)); B.set({ id:"pt", k:"pt", x:g, y, lab:ptK(numT(q.X), numT(valAt(b.L, q.X))), q:0 }); B.set({ id:"vd", k:"vd", x:g, y }); }
      });
      const last = P.lines[P.lines.length - 1];
      if(q.none) noteRow(B, `${eqH(last)} is never true: <b>no solution</b>.`, "spec");
      if(q.all) noteRow(B, `${eqH(last)} is always true: <b>every number</b>.`, "spec");
    }
    /* still true? */
    if(S.set.chk && q.X){
      B.step({ t:"Still true?", tip:isIq ? `Test numbers in the first inequality: the boundary, one inside the answers and one outside.` : `Put ${LVx} = ${numH(q.X)} into the first equation: both sides should give ${numH(q.Y)}.`, m:"", dur:1300, kind:"check" });
      if(!isIq){
        B.row({ t:"chk", tag:"", h:`left: ${subSideH(eq.L, q.X)} = ${numH(valAt(eq.L, q.X))}` });
        B.row({ t:"chk", tag:"", h:`right: ${subSideH(eq.R, q.X)} = ${numH(valAt(eq.R, q.X))} <span class="ok">✓ the same</span>` });
      } else {
        const ss = solveSet(eq), dir = ss.rel === "lt" || ss.rel === "le" ? -1 : 1;
        const xin = qa(q.X, Q(dir * 2)), xout = qa(q.X, Q(-dir * 2));
        [[xin, "inside"], [q.X, "the boundary"], [xout, "outside"]].forEach(([xv, w]) => {
          const a = valAt(eq.L, xv), b = valAt(eq.R, xv), ok = relHolds(a, eq.rel, b);
          B.row({ t:"chk", tag:"", h:`${LVx} = ${numH(xv)} (${w}): ${numH(a)} ${RELH[eq.rel]} ${numH(b)}? <span class="${ok ? "ok" : "no"}">${ok ? "✓ true" : "✗ false"}</span>` });
          B.set({ id:"tk" + w.length, k:"dot", x:qv(xv), y:0, col:ok ? "mv" : "mis", r:.8, from:{ r:0 } });
        });
      }
    }
    return B.done();
  }

  /* ---------------- tab 2: squares and cubes ---------------- */
  /* h + the cube root of t, with the sign of a negative root as the operation: 2 − ∛10, not 2 + −∛10 */
  const cubeAt = (h, tI) => qz(h) ? rootH(tI, 3) : numH(h) + `<span class="op">${tI < 0 ? "−" : "+"}</span>` + rootH(Math.abs(tI), 3);
  function derivePow(q){
    const B = mkB(), p = q.p, n = p.n, sol = powSol(p), h = Q(p.h), t = sol.t;
    const fL = fnPow(p), fR = flat(p.k);
    const tI = isInt(t) ? qv(t) : null;
    const exact = tI != null && (n === 2 ? tI < 0 || isSq(tI) : isCube(tI));
    /* the answers, exactly and as decimals */
    const rts = n === 3 ? [{ v:sol.xs[0] }] : sol.xs.map(v => ({ v }));
    const xsH = []; const xsT = [];
    if(sol.n){
      if(n === 2 && sol.n === 2){
        const rH = rootH(tI, 2), whole = isSq(tI), hz = qz(h);
        [-1, 1].forEach((s, i) => {
          if(whole){ const v = qv(h) + s * Math.sqrt(tI); xsH.push(numH(Q(v))); xsT.push(numT(Q(v))); }
          else { xsH.push((hz ? (s < 0 ? "−" : "") : numH(h) + `<span class="op">${s < 0 ? "−" : "+"}</span>`) + rH); xsT.push(dec2(qv(h) + s * Math.sqrt(tI))); }
        });
      } else if(n === 2){ xsH.push(numH(h)); xsT.push(numT(h)); }
      else {
        const whole = isCube(tI), v = sol.xs[0];
        if(whole){ xsH.push(numH(Q(Math.round(v)))); xsT.push(numT(Q(Math.round(v)))); }
        else { xsH.push(cubeAt(h, tI)); xsT.push(dec2(v)); }
      }
    }
    const kV = qv(Q(p.k)), cV = qv(Q(p.c));
    const xsV = [...sol.xs, qv(h)], ysV = [kV, cV, 0, qv(t), kV - cV];
    if(qv(t) >= 0){ const r = rootV(qv(t), n); ysV.push(r, -r, qv(h) + r, qv(h) - r); }
    if(n === 3){ const r = rootV(qv(t), 3); ysV.push(r, qv(h) + r); }
    if(S.set.cases){ const lo = n === 2 ? cV : 0, sp = Math.max(4, Math.abs(kV - lo) || 4); ysV.push(...(n === 2 ? [lo + sp * .7, lo - sp * .45] : [sp * .8, -sp * .8])); }
    const V = fitFree(xsV, ysV, { px:2.5, minX:8, minY:10 });
    B.view(V);
    const K = qz(h) && qeq(Q(p.a), ONE) && qz(Q(p.c));
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    B.step({ t:"The left side", tip:n === 2 ? `The left side is ${pwH(p)}. Its graph is a parabola: a square is never negative, and ${LVx} and −${LVx} give the same square, so it is the same on both sides of its middle.` : `The left side is ${pwH(p)}. Its graph rises all the way: a bigger ${LVx} always gives a bigger cube, and negative numbers have negative cubes.`, m:`${LV("y")} = ${pwH(p)}`, dur:2000, kind:"left" });
    B.set(cvIt("L", fL, "e1", ["y = ", ...pwK(p)], { from:{ dr:0 }, de:1 }));
    oneRow(B, pwH(p), numH(Q(p.k)));
    B.step({ t:"The right side", tip:`The right side is the number ${numH(Q(p.k))}: the same for every ${LVx}, so its graph is flat.`, m:`${LV("y")} = ${numH(Q(p.k))}`, dur:1500, kind:"right" });
    B.set(cvIt("R", fR, "e2", [`y = ${numT(Q(p.k))}`], { from:{ dr:0 }, de:1 }));
    /* how many answers: move the right side up and down */
    if(S.set.cases){
      const lo = n === 2 ? cV : 0, span = Math.max(4, Math.abs(kV - lo) || 4);
      const hs = n === 2 ? [[lo + span * .7, 2], [lo, 1], [lo - span * .45, 0]] : [[span * .8, 1], [0, 1], [-span * .8, 1]];
      B.step({ t:"How many answers?", tip:n === 2 ? `Move the flat line up and down. Above the lowest point it meets the parabola twice; at the lowest point, once; below it, never. So ${pwH(p)} = a number has two answers, one, or none.` : `Move the flat line up and down: it always meets the cube's graph exactly once, at any height. So ${pwH(p)} = a number always has exactly one answer, for any number.`, m:n === 2 ? "2, 1 or 0" : "always 1", dur:1900, kind:"cases" });
      hs.forEach(([y, c], i) => {
        B.set({ id:"gh" + i, k:"cv", ...fnS(flat(Q(Math.round(y * 10), 10))), col:"gh", dr:1, lab:[`${c} ${c === 1 ? "answer" : "answers"}`], dl:i * .15, from:{ o:0 } });
        const xs2 = n === 2 ? (y > lo + 1e-9 ? [qv(h) - Math.sqrt((y - cV) / p.a), qv(h) + Math.sqrt((y - cV) / p.a)] : Math.abs(y - lo) < 1e-9 ? [qv(h)] : []) : [qv(h) + Math.cbrt((y - cV) / p.a)];
        xs2.forEach((x, j) => B.set({ id:`gd${i}_${j}`, k:"dot", x, y, col:"gh", r:.7, dl:.2 + i * .15, from:{ r:0 } }));
      });
    }
    const unGhost = () => [0, 1, 2].forEach(i => { B.del("gh" + i); [0, 1].forEach(j => B.del(`gd${i}_${j}`)); });
    /* where they meet */
    const ySol = kV;
    if(!sol.n){
      B.step({ t:"They never meet", tip:`The flat line is below the lowest point of the parabola: they never meet. ${pwH(p)} can never be ${numH(Q(p.k))}: <b>no answer</b>.`, m:"No answer", dur:1500, kind:"none" });
      unGhost();
      B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } });
      noteRow(B, `The graphs never meet: <b>no answer</b>.`, "spec");
    } else {
      B.step({ t:sol.n === 2 ? "They meet twice" : "They meet once", tip:sol.n === 2 ? `The graphs meet twice: two answers, ${LVx} = ${xsT[0]} and ${LVx} = ${xsT[1]}${exact ? "" : " (about)"}.` + (qz(h) ? ` They are opposites: a number and its negative have the same square.` : ` They are the same distance either side of ${numH(h)}.`) : n === 3 ? `The graphs meet once: one answer, ${LVx} = ${xsT[0]}${exact ? "" : " (about)"}.` : `The flat line just touches the lowest point: one answer, ${LVx} = ${xsT[0]}.`, m:xsT.map(s => `${LVx} = ${s}`).join(" or "), dur:1800, kind:"meet" });
      unGhost();
      noteRow(B, `From the graph: ${sol.n === 2 ? "two answers" : "one answer"}, ${xsT.map(t => `${LVx} ${exact ? "=" : "≈"} ${t}`).join(" and ")}.`, "spec");
      sol.xs.forEach((x, i) => {
        B.set({ id:"pt" + i, k:"pt", x, y:ySol, lab:ptK(exact ? numT(qOf(x)) : dec2(x), numT(Q(p.k))), q:0, dl:.2 + i * .15, from:{ r:0 } });
        B.set({ id:"vd" + i, k:"vd", x, y:ySol, dl:.35 + i * .15, from:{ o:0 } });
        B.set({ id:"tr" + i, k:"tr", x, dot:1, lab:[`x = ${exact ? numT(qOf(x)) : "≈ " + dec2(x)}`], dl:.5 + i * .15, from:{ o:0 } });
      });
    }
    /* solve it, keeping it true */
    const rowsEq = (L, R, cls) => oneRow(B, L, R, { cls:cls || "" });
    const setMeet = (yf) => sol.xs.forEach((x, i) => { const y = yf(x, i); B.set({ id:"pt" + i, k:"pt", x, y, lab:ptK(exact ? numT(qOf(x)) : dec2(x), Math.abs(y - Math.round(y)) < 1e-9 ? numT(Q(Math.round(y))) : dec2(y)), q:0 }); B.set({ id:"vd" + i, k:"vd", x, y }); });
    let cur = { a:Q(p.a), c:Q(p.c), k:Q(p.k) };
    const curP = () => ({ n, a:cur.a, h, c:cur.c });
    B.step({ t:"Solve it", tip:`Now solve it exactly, with moves that keep it true. Each one changes both graphs, but they still meet at the same ${LVx}${sol.n === 2 ? "s" : ""}.`, m:`${pwH(p)} = ${numH(Q(p.k))}`, dur:1200, kind:"solve" });
    noteRow(B, "Solve it, keeping it true:", "meth");
    rowsEq(pwH(p), numH(Q(p.k)));
    sol.xs.forEach((x, i) => B.set({ id:"gd" + i, k:"gd", x, from:{ o:0 } }));
    if(!qz(cur.c)){
      const c = cur.c, mv = c.n > 0 ? `−${numT(c)}` : `+${numT(qab(c))}`;
      cur = { a:cur.a, c:ZERO, k:qs(cur.k, c) };
      B.step({ t:`${c.n > 0 ? "Take" : "Add"} ${numH(qab(c))} ${c.n > 0 ? "from" : "to"} both sides`, tip:`${mv.replace(/^([−+])/, "$1 ")} on both sides: both graphs move ${c.n > 0 ? "down" : "up"} ${numH(qab(c))}, and the meeting points slide straight ${c.n > 0 ? "down" : "up"}.`, m:`${pwH(curP())} = ${numH(cur.k)}`, dur:1600, kind:"move" });
      pillRow(B, itH(mv)); rowsEq(pwH(curP()), numH(cur.k));
      B.set(cvIt("L", fnPow(curP()), "e1", ["y = ", ...pwK(curP())])); B.set(cvIt("R", flat(cur.k), "e2", [`y = ${numT(cur.k)}`]));
      setMeet(() => qv(cur.k));
    }
    if(!qeq(cur.a, ONE)){
      const a = cur.a;
      cur = { a:ONE, c:ZERO, k:qdv(cur.k, a) };
      B.step({ t:`Divide both sides by ${numH(a)}`, tip:`÷ ${numH(a)} on both sides: every height is divided by ${numH(a)}, so both graphs squash towards the ${LVx}-axis. The meeting points slide straight down to it, at the same ${LVx}.`, m:`${pwH(curP())} = ${numH(cur.k)}`, dur:1600, kind:"move" });
      pillRow(B, itH(`÷${a.n < 0 ? "(" + numT(a) + ")" : numT(a)}`)); rowsEq(pwH(curP()), numH(cur.k));
      B.set(cvIt("L", fnPow(curP()), "e1", ["y = ", ...pwK(curP())])); B.set(cvIt("R", flat(cur.k), "e2", [`y = ${numT(cur.k)}`]));
      setMeet(() => qv(cur.k));
    }
    if(n === 2 && !sol.n){
      B.step({ t:"A square can't be negative", tip:`${pwH(curP())} = ${numH(cur.k)}: no number squared is negative, so there is <b>no answer</b>. The graphs never meet.`, m:"No answer", dur:1400, kind:"none" });
      noteRow(B, `A square is never negative: <b>no answer</b>.`, "spec");
      return B.done();
    }
    /* the root of both sides */
    const tt = cur.k, tv = qv(tt), xh = xhH(h);
    if(n === 2){
      const one = tv === 0;
      B.step({ t:"Square root of both sides", tip:one ? `The square root of 0 is 0: one answer.` : `Square root both sides: ${xh} could be ${rootH(tI, 2)} or −${rootH(tI, 2)}, because both square to ${numH(tt)}. <b>The square root of both sides gives ±.</b> Now the left side is a line, and there are two flat lines on the right: they meet at the same two ${LVx}s.`, m:one ? `${xh} = 0` : `${xh} = ±${rootH(tI, 2)}`, dur:1900, kind:"root" });
      pillRow(B, RAD("&#8202;&nbsp;"));
      rowsEq(xh, one ? "0" : `±${rootH(tI, 2)}`, qz(h) ? "res" : "");
      /* the parabola bends into the line y = x − h and the flat line splits in two: at the answers both still
         agree all the way (there (x − h)² = t and x − h = ±√t), so the meeting points slide straight */
      B.set(cvIt("L", fnLin([X(1), N(qng(h))]), "e1", ["y = ", ...xhK(h)], { fa:0, fn:2, fh:qv(h) }));
      const r = one ? 0 : Math.sqrt(tv);
      B.set(cvIt("R", flat(qOf(r)), "e2", ["y = ", ...(one ? ["0"] : rootK(tI, 2))], { fc:r }));
      if(!one) B.set(cvIt("R2", flat(qOf(-r)), "e2", ["y = −", ...rootK(tI, 2)], { fc:-r, from:{ fc:tv, o:1 } }));
      setMeet(x => x - qv(h));
    } else {
      B.step({ t:"Cube root of both sides", tip:`Cube root both sides: there is only one number whose cube is ${numH(tt)}, so <b>one answer</b> and no ±. ${tv < 0 ? "A negative number has a negative cube root." : ""}`, m:`${xh} = ${rootH(tI, 3)}`, dur:1800, kind:"root" });
      pillRow(B, RAD("&#8202;&nbsp;", 3));
      rowsEq(xh, rootH(tI, 3), qz(h) ? "res" : "");
      const r = Math.cbrt(tv);
      B.set(cvIt("L", fnLin([X(1), N(qng(h))]), "e1", ["y = ", ...xhK(h)], { fa:0, fn:3, fh:qv(h) }));
      B.set(cvIt("R", flat(qOf(r)), "e2", ["y = ", ...rootK(tI, 3)], { fc:r }));
      setMeet(x => x - qv(h));
    }
    if(!qz(h)){
      const mv = h.n > 0 ? `+${numT(h)}` : `−${numT(qab(h))}`;
      B.step({ t:`${h.n > 0 ? "Add" : "Take"} ${numH(qab(h))} ${h.n > 0 ? "to" : "from"} both sides`, tip:`${mv.replace(/^([−+])/, "$1 ")} on both sides: the line becomes ${LV("y")} = ${LVx}, and the flat lines move by ${numH(qab(h))}. They still meet at the same ${LVx}${sol.n === 2 ? "s" : ""}.`, m:`${LVx} = ${xsH.length === 2 ? numH(h) + " ± " + (isSq(tI) ? String(Math.sqrt(tI)) : rootH(tI, 2)) : xsH[0]}`, dur:1600, kind:"move" });
      pillRow(B, itH(mv));
      rowsEq(LVx, n === 2 ? (sol.n === 2 ? `${numH(h)}<span class="op">±</span>${rootH(tI, 2)}` : numH(h)) : cubeAt(h, tI), "res");
      B.set(cvIt("L", fnLin([X(1)]), "e1", ["y = x"]));
      if(n === 2 && sol.n === 2){ const r = Math.sqrt(tv); B.set(cvIt("R", flat(qOf(qv(h) + r)), "e2", [`y = ${dec2(qv(h) + r)}`], { fc:qv(h) + r })); B.set(cvIt("R2", flat(qOf(qv(h) - r)), "e2", [`y = ${dec2(qv(h) - r)}`], { fc:qv(h) - r })); }
      else { const v = sol.xs[0]; B.set(cvIt("R", flat(qOf(v)), "e2", [`y = ${dec2(v)}`], { fc:v })); }
      setMeet(x => x);
    }
    const ansH = xsH.map((s, i) => `${LVx} = ${s}${exact ? "" : ` <span class="apx">≈ ${xsT[i]}</span>`}`).join(" &nbsp;or&nbsp; ");
    B.row({ t:"ans", h:ansH + `<span class="ansP">${sol.n === 2 ? "two answers" : "one answer"}</span>` });
    if(S.set.chk && exact){
      B.step({ t:"Still true?", tip:`Put each answer into the first equation.`, m:"", dur:1200, kind:"check" });
      sol.xs.forEach(x => {
        const xq = qOf(x), v = fnQ(fL, xq);
        B.row({ t:"chk", tag:"", h:`${LVx} = ${numH(xq)}: ${powSubH(p, xq)} = ${numH(v)} <span class="ok">✓</span>` });
      });
    }
    return B.done();
  }

  /* ---------------- tab 4: how many solutions? ---------------- */
  function deriveQuad(q){
    const B = mkB(), p = q.p, a = Q(p.a), k = Q(p.k);
    let f = fnQuad({ a:p.a, b:p.b, c:p.c });
    const H = f.H, qq = q.qq, qqv = qv(qq), nS = q.nSol;
    const tI = isInt(qq) ? qqv : null;
    const exact = nS === 0 || (tI != null && isSq(tI));
    const xs = nS === 2 ? [qv(H) - Math.sqrt(qqv), qv(H) + Math.sqrt(qqv)] : nS === 1 ? [qv(H)] : [];
    const xsT = xs.map(x => exact ? numT(qOf(x)) : dec2(x));
    const vy = qv(fnQ(f, H)), kV = qv(k);
    const csY = S.set.cases ? (() => { const sp = Math.max(3, Math.abs(kV - vy) || 3), up = a.n > 0 ? 1 : -1; return [vy + up * sp * .6, vy - up * sp * .5]; })() : [];
    const V = fitFree([...xs, qv(H), qv(H) - 3, qv(H) + 3], [...csY, kV, vy, 0, qqv, -qqv, -qv(a) * qqv, Math.sqrt(Math.max(0, qqv)), -Math.sqrt(Math.max(0, qqv)), qv(H) + Math.sqrt(Math.max(0, qqv)), qv(H) - Math.sqrt(Math.max(0, qqv))], { px:1.5, minX:8, minY:10 });
    B.view(V);
    const P0 = { a:p.a, b:p.b, c:p.c };
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    B.step({ t:"The left side", tip:`The left side, ${qdH(P0)}, is a quadratic: its graph is a parabola${a.n < 0 ? " (upside down: the number in front of " + LVx + "² is negative)" : ""}.`, m:`${LV("y")} = ${qdH(P0)}`, dur:2000, kind:"left" });
    B.set(cvIt("L", f, "e1", ["y = ", ...qdK(P0)], { from:{ dr:0 }, de:1 }));
    oneRow(B, qdH(P0), numH(k));
    B.step({ t:"The right side", tip:qz(k) ? `The right side is 0: its graph is ${LV("y")} = 0, the ${LVx}-axis itself. So the answers are where the parabola meets the ${LVx}-axis.` : `The right side is the number ${numH(k)}: a flat line.`, m:`${LV("y")} = ${numH(k)}`, dur:1500, kind:"right" });
    B.set(cvIt("R", flat(k), "e2", [`y = ${numT(k)}`], { from:{ dr:0 }, de:1 }));
    const kq = qs(k, ZERO);
    B.step({ t:"How many times do they meet?", tip:nS === 2 ? (exact ? `They meet twice: <b>two solutions</b>. The graph shows ${LVx} = ${xsT[0]} and ${LVx} = ${xsT[1]}.` : `They meet twice: <b>two solutions</b>. From the graph, about ${LVx} = ${dec2(xs[0])} and ${LVx} = ${dec2(xs[1])}: a graph can only estimate.`) : nS === 1 ? `The parabola just touches the line at its turning point: <b>one solution</b>, ${LVx} = ${xsT[0]}.` : `The parabola never reaches the line: <b>no solution</b>.`, m:nS === 2 ? "two solutions" : nS === 1 ? "one solution" : "no solution", dur:1800, kind:"count" });
    xs.forEach((x, i) => {
      B.set({ id:"pt" + i, k:"pt", x, y:kV, lab:[exact ? `x = ${xsT[i]}` : `x ≈ ${xsT[i]}`], q:0, dl:.2 + i * .15, from:{ r:0 } });
      B.set({ id:"tr" + i, k:"tr", x, dot:1, dl:.4 + i * .15, from:{ o:0 } });
    });
    if(!nS) B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } });
    noteRow(B, nS === 2 ? `From the graph: <b>two solutions</b>, ${exact ? `${LVx} = ${xsT[0]} and ${LVx} = ${xsT[1]}` : `about ${LVx} = ${dec2(xs[0])} and ${LVx} = ${dec2(xs[1])}`}.` : nS === 1 ? `From the graph: <b>one solution</b>, ${LVx} = ${xsT[0]}.` : `From the graph: they never meet, <b>no solution</b>.`, "spec");
    /* how many: slide the right side */
    if(S.set.cases){
      const lo = qv(fnQ(f, H)), span = Math.max(3, Math.abs(kV - lo) || 3), up = a.n > 0 ? 1 : -1;
      B.step({ t:"What decides how many?", tip:`Move the flat line. Past the parabola's turning point it meets it twice; at the turning point, once; on the other side, never. So the turning point decides.`, m:"2, 1 or 0", dur:1900, kind:"cases" });
      [[lo + up * span * .6, 2], [lo, 1], [lo - up * span * .5, 0]].forEach(([y, c], i) => {
        B.set({ id:"gh" + i, k:"cv", ...fnS(flat(qOf(Math.round(y * 10) / 10))), col:"gh", dr:1, lab:[`${c} ${c === 1 ? "solution" : "solutions"}`], dl:i * .15, from:{ o:0 } });
      });
    }
    /* solve: make one side 0, ÷ a, complete the square, then the square root */
    let cur = { a, b:Q(p.b), c:Q(p.c), k };
    const eqRowQ = (L, R, cls) => oneRow(B, L, R, { cls:cls || "" });
    const meetAt = yf => xs.forEach((x, i) => { const y = yf(x); B.set({ id:"pt" + i, k:"pt", x, y, lab:[exact ? `x = ${xsT[i]}` : `x ≈ ${xsT[i]}`], q:0 }); B.set({ id:"vd" + i, k:"vd", x, y }); });
    B.step({ t:nS ? "Solve it" : "Show it", tip:nS ? `Now find the answers exactly, with moves that keep it true. Each move changes both graphs, but where they meet stays at the same ${LVx}.` : `Now show there is no solution, with moves that keep it true.`, m:`${qdH(cur)} = ${numH(k)}`, dur:1200, kind:"solve" });
    [0, 1, 2].forEach(i => B.del("gh" + i));
    noteRow(B, nS ? "Solve it, keeping it true:" : "Show it, keeping it true:", "meth");
    eqRowQ(qdH(cur), numH(k));
    xs.forEach((x, i) => B.set({ id:"gd" + i, k:"gd", x, from:{ o:0 } }));
    meetAt(() => kV);
    if(!qz(k)){
      const mv = k.n > 0 ? `−${numT(k)}` : `+${numT(qab(k))}`;
      cur = { a:cur.a, b:cur.b, c:qs(cur.c, k), k:ZERO };
      B.step({ t:"Make one side 0", tip:`${mv.replace(/^([−+])/, "$1 ")} on both sides: both graphs move ${k.n > 0 ? "down" : "up"} ${numH(qab(k))}, so the right side is the ${LVx}-axis. The meeting points slide straight onto it.`, m:`${qdH(cur)} = 0`, dur:1600, kind:"move" });
      pillRow(B, itH(mv)); eqRowQ(qdH(cur), "0");
      B.set(cvIt("L", fnQuad(cur), "e1", ["y = ", ...qdK(cur)])); B.set(cvIt("R", flat(ZERO), "e2", ["y = 0"]));
      meetAt(() => 0);
    }
    if(!qeq(cur.a, ONE)){
      const av = cur.a;
      cur = { a:ONE, b:qdv(cur.b, av), c:qdv(cur.c, av), k:ZERO };
      B.step({ t:`Divide both sides by ${numH(av)}`, tip:`÷ ${numH(av)} on both sides: the parabola squashes towards the ${LVx}-axis (0 ÷ ${numH(av)} is still 0), and it meets the ${LVx}-axis at the same places.`, m:`${qdH(cur)} = 0`, dur:1600, kind:"move" });
      pillRow(B, itH(`÷${av.n < 0 ? "(" + numT(av) + ")" : numT(av)}`)); eqRowQ(qdH(cur), "0");
      B.set(cvIt("L", fnQuad(cur), "e1", ["y = ", ...qdK(cur)]));
      meetAt(() => 0);
    }
    /* complete the square: (x − H)² − qq = 0 */
    const cs = { n:2, a:1, h:H, c:qng(qq) }, csL = qz(H) ? `${LVx}<sup>2</sup>` : `(${xhH(H)})<sup>2</sup>`;
    B.step({ t:qz(H) ? "The turning point" : "Complete the square", tip:(qz(H) ? `${qdH(cur)}: its turning point is (0, ${numH(qng(qq))}). ` : `${qdH(cur)} is ${pwH(cs)}: the same rule, written to show the turning point, (${numH(H)}, ${numH(qng(qq))}). `) + `${nS === 2 ? `It is ${numH(qq)} below the ${LVx}-axis, so the parabola crosses it twice.` : nS === 1 ? `It is on the ${LVx}-axis: one solution.` : `It is ${numH(qab(qq))} above the ${LVx}-axis, so the parabola never reaches it.`}`, m:`${pwH(cs)} = 0`, dur:1800, kind:"cs" });
    if(!qz(H)){ B.row({ t:"pill", L:"complete the square", R:"", rw:true }); eqRowQ(pwH(cs), "0"); }
    B.set(cvIt("L", fnPow(cs), "e1", ["y = ", ...pwK(cs)]));
    B.set({ id:"vx", k:"vx", x:qv(H), y:-qqv, lab:ptK(numT(H), numT(qng(qq))), from:{ o:0 } });
    /* + qq */
    if(!qz(qq)){
      const mv = qq.n > 0 ? `+${numT(qq)}` : `−${numT(qab(qq))}`;
      B.step({ t:`${qq.n > 0 ? "Add" : "Take"} ${numH(qab(qq))} ${qq.n > 0 ? "to" : "from"} both sides`, tip:`${mv.replace(/^([−+])/, "$1 ")} on both sides: ${csL} = ${numH(qq)}. The parabola's turning point moves onto the ${LVx}-axis and the flat line to ${numH(qq)}. ${nS ? `The number on the right decides: above 0, two solutions; 0, one; below 0, none.` : `A square can't be negative, so there is <b>no solution</b>.`}`, m:`${pwH({ n:2, a:1, h:H, c:0 })} = ${numH(qq)}`, dur:1700, kind:"move" });
      pillRow(B, itH(mv)); eqRowQ(pwH({ n:2, a:1, h:H, c:0 }), numH(qq));
      B.set(cvIt("L", fnPow({ n:2, a:1, h:H, c:0 }), "e1", ["y = ", ...pwK({ n:2, a:1, h:H, c:0 })])); B.set(cvIt("R", flat(qq), "e2", [`y = ${numT(qq)}`]));
      B.set({ id:"vx", k:"vx", x:qv(H), y:0, lab:ptK(numT(H), "0") });
      meetAt(() => qqv);
    }
    if(!nS){
      noteRow(B, `A square is never negative: <b>no solution</b>.`, "spec");
    } else {
      const r = Math.sqrt(qqv), xh = xhH(H);
      B.step({ t:"Square root of both sides", tip:nS === 1 ? `(${xh})² = 0, so ${xh} = 0: one solution.` : `Square root both sides: ${xh} = ±${rootH(tI, 2)}. Now the left side is a line, and the two flat lines on the right meet it at the same two ${LVx}s.`, m:nS === 1 ? `${xh} = 0` : `${xh} = ±${rootH(tI, 2)}`, dur:1800, kind:"root" });
      pillRow(B, RAD("&#8202;&nbsp;"));
      eqRowQ(xh, nS === 1 ? "0" : `±${rootH(tI, 2)}`, qz(H) ? "res" : "");
      B.set(cvIt("L", fnLin([X(1), N(qng(H))]), "e1", ["y = ", ...xhK(H)], { fa:0, fn:2, fh:qv(H) }));
      B.set(cvIt("R", flat(qOf(r)), "e2", nS === 1 ? ["y = 0"] : ["y = ", ...rootK(tI, 2)], { fc:r }));
      if(nS === 2) B.set(cvIt("R2", flat(qOf(-r)), "e2", ["y = −", ...rootK(tI, 2)], { fc:-r, from:{ fc:qqv, o:1 } }));
      B.del("vx");
      meetAt(x => x - qv(H));
      if(!qz(H)){
        const mv = H.n > 0 ? `+${numT(H)}` : `−${numT(qab(H))}`;
        B.step({ t:`${H.n > 0 ? "Add" : "Take"} ${numH(qab(H))} ${H.n > 0 ? "to" : "from"} both sides`, tip:`${mv.replace(/^([−+])/, "$1 ")} on both sides: ${LVx} on its own. They still meet at the same ${LVx}${nS === 2 ? "s" : ""}.`, m:`${LVx} = ${nS === 2 ? `${numH(H)} ± ${isSq(tI) ? Math.sqrt(tI) : rootH(tI, 2)}` : numH(H)}`, dur:1500, kind:"move" });
        pillRow(B, itH(mv));
        eqRowQ(LVx, nS === 2 ? (isSq(tI) ? `${numH(H)}<span class="op">±</span>${Math.sqrt(tI)}` : `${numH(H)}<span class="op">±</span>${rootH(tI, 2)}`) : numH(H), "res");
        B.set(cvIt("L", fnLin([X(1)]), "e1", ["y = x"]));
        if(nS === 2){ B.set(cvIt("R", flat(qOf(qv(H) + r)), "e2", [`y = ${dec2(qv(H) + r)}`], { fc:qv(H) + r })); B.set(cvIt("R2", flat(qOf(qv(H) - r)), "e2", [`y = ${dec2(qv(H) - r)}`], { fc:qv(H) - r })); }
        else B.set(cvIt("R", flat(H), "e2", [`y = ${numT(H)}`]));
        meetAt(x => x);
      }
      const xsH = nS === 2 ? (isSq(tI) ? xs.map(x => numH(qOf(x))) : [-1, 1].map(s => (qz(H) ? (s < 0 ? "−" : "") : numH(H) + `<span class="op">${s < 0 ? "−" : "+"}</span>`) + rootH(tI, 2))) : [numH(H)];
      B.row({ t:"ans", h:xsH.map((s, i) => `${LVx} = ${s}${exact ? "" : ` <span class="apx">≈ ${xsT[i]}</span>`}`).join(" &nbsp;or&nbsp; ") + `<span class="ansP">${nS === 2 ? "two solutions" : "one solution"}</span>` });
    }
    /* the quick test: b² − 4ac */
    if(S.set.disc){
      const A0 = Q(p.a), B0 = Q(p.b), C0 = qs(Q(p.c), k), D = qs(qm(B0, B0), qm(Q(4), qm(A0, C0)));
      B.step({ t:"The quick test", tip:`Without solving: b² − 4ac (from ${LVx}² term ${LV("a")}, ${LVx} term ${LV("b")}, number ${LV("c")}, with 0 on the right) has the same sign as the number on the right of ${csL} = …. Above 0: two solutions; 0: one; below 0: none.`, m:`b² − 4ac = ${numH(D)}`, dur:1600, kind:"disc" });
      noteRow(B, `The quick test: ${LV("b")}² − 4${LV("a")}${LV("c")} = ${B0.n < 0 ? `(${numH(B0)})` : numH(B0)}² − 4 × ${A0.n < 0 ? `(${numH(A0)})` : numH(A0)} × ${C0.n < 0 ? `(${numH(C0)})` : numH(C0)} = ${numH(D)}: ${D.n > 0 ? "above 0, <b>two solutions</b>" : D.n === 0 ? "0, <b>one solution</b>" : "below 0, <b>no solution</b>"}.`, "disc");
    }
    if(S.set.chk && nS && exact){
      B.step({ t:"Still true?", tip:`Put each answer into the first equation.`, m:"", dur:1200, kind:"check" });
      xs.forEach(x => {
        const xq = qOf(x), v = fnQ(fnQuad({ a:p.a, b:p.b, c:p.c }), xq);
        B.row({ t:"chk", tag:"", h:`${LVx} = ${numH(xq)}: ${quadSubH(p, xq)} = ${numH(v)} <span class="ok">✓</span>` });
      });
    }
    return B.done();
  }
  /* a(x − h)ⁿ + c with a number in place of x */
  function powSubH(p, xq){
    const a = Q(p.a), h = Q(p.h), c = Q(p.c), n = p.n;
    const xs = xq.n < 0 ? `(${numH(xq)})` : numH(xq);
    const core = qz(h) ? `${xs}<sup>${n}</sup>` : `(${numH(xq)}<span class="op">${h.n > 0 ? "−" : "+"}</span>${absNumH(h)})<sup>${n}</sup>`;
    return (qeq(a, ONE) ? "" : numH(a) + " × ") + core + (qz(c) ? "" : `<span class="op">${c.n < 0 ? "−" : "+"}</span>${absNumH(c)}`);
  }
  function quadSubH(p, xq){
    const a = Q(p.a), bb = Q(p.b), cc = Q(p.c), xx = xq.n < 0 || xq.d > 1 ? `(${numH(xq)})` : numH(xq);
    return `${qeq(a, ONE) ? "" : qeq(a, Q(-1)) ? "−" : numH(a) + " × "}${xx}<sup>2</sup>` + (qz(bb) ? "" : `<span class="op">${bb.n < 0 ? "−" : "+"}</span>${qeq(qab(bb), ONE) ? "" : absNumH(bb) + " × "}${xx}`) + (qz(cc) ? "" : `<span class="op">${cc.n < 0 ? "−" : "+"}</span>${absNumH(cc)}`);
  }
  const qOf = v => { for(const d of [1, 2, 3, 4, 5, 10, 100]){ const n = Math.round(v * d); if(Math.abs(n / d - v) < 1e-9) return Q(n, d); } return Q(Math.round(v * 1000), 1000); };
  function derive(q){
    if(!q) return null;
    if(q.tab === 2) return derivePow(q);
    if(q.tab === 4) return deriveQuad(q);
    return deriveLin(q);
  }

  /* =====================================================================
     MATHS ON THE BOARD: a small typesetter (from Keep It True)
     A token list: "text" (letters drawn italic), { fr:[n, d] }, { frt:[[top], [bottom]] }, { sp:k }, { sup:"2" }, { c, t }.
     ===================================================================== */
  function E(tag, at, p){ const e = document.createElementNS(NS, tag); for(const k in at) if(at[k] != null) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e; }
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
      if(rep === "bar") E("line", { x1:(b0 + h * .04).toFixed(1), x2:(cx - h * .04).toFixed(1), y1:(y - h * .6).toFixed(1), y2:(y - h * .6).toFixed(1), stroke:fill, "stroke-width":Math.max(1.3, h * .065).toFixed(2), "stroke-linecap":"round" }, g);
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


  /* =====================================================================
     THE PLANE ("drawing" section)
     A frame blends the sprites of step k − 1 with step k by the step's progress, so Back plays each move in reverse.
     A curve's numbers are blended too. A move does the same to both sides, so at an answer the two blended curves
     agree all the way through the move: the meeting points slide straight up or down.
     ===================================================================== */
  let G = null;
  const COL = { e1:"#1d4ed8", e2:"#15803d", mv:"#7c3aed", mis:"#dc2626", gh:"#64748b" };
  const COLF = { e1:"#dbeafe", e2:"#dcfce7", mv:"#ede9fe", mis:"#fee2e2", gh:"#f1f5f9" };
  const INK = "#0f172a", MUTED = "#64748b", SOFT = "#94a3b8", GRID = "#e2e8f0", GRIDM = "#f1f5f9", AXIS = "#334155", PT = "#7c3aed";
  const NUMK = ["x", "y", "a", "b", "c", "dr", "r", "o", "t", "ph", "fa", "fh", "fm", "fc", "x0", "x1"];
  const DEF = { o:1, r:1, dr:1, t:1, ph:1 };
  function blendIt(A, B2, t){
    const out = [];
    const ids = new Set([...A.keys(), ...B2.keys()]);
    ids.forEach(id => {
      const a = A.get(id), b = B2.get(id);
      if(a && b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const o = Object.assign({}, b);
        NUMK.forEach(k => { const va = a[k] == null ? DEF[k] : a[k], vb = b[k] == null ? DEF[k] : b[k]; if(va != null && vb != null) o[k] = lerp(va, vb, lt); });
        if(a.lab && b.lab && JSON.stringify(a.lab) !== JSON.stringify(b.lab)){ o.labO = lt; o.labA = a.lab; }
        out.push(o);
      } else if(b){
        const lt = ease(seg(t, b.dl || 0, b.de == null ? 1 : b.de));
        const f = b.from || {}, o = Object.assign({}, b);
        Object.keys(f).forEach(k => { if(k !== "o" && NUMK.includes(k)) o[k] = lerp(f[k], b[k] == null ? DEF[k] : b[k], lt); });
        o.o = lerp(f.o == null ? (f.dr != null || f.r != null || f.t != null || f.ph != null ? (b.o == null ? 1 : b.o) : 0) : f.o, b.o == null ? 1 : b.o, lt);
        if(f.dr != null || f.r != null || f.t != null) o.o *= Math.min(1, lt * 3);
        out.push(o);
      } else {
        const lt = ease(seg(t, 0, a.out || .55));
        const o = Object.assign({}, a); o.o = (a.o == null ? 1 : a.o) * (1 - lt); out.push(o);
      }
    });
    return out;
  }
  const EMPTY = new Map();
  /* the view: blended like a sprite (only when it changes) */
  function viewAt(){
    const k = S.step, st = ST[k], prev = ST[Math.max(0, k - 1)];
    if(!st) return null;
    const A = prev.view, Bv = st.view;
    if(k === 0 || !A) return Bv;
    const changed = ["x0", "x1", "y0", "y1"].some(z => Math.abs(A[z] - Bv[z]) > 1e-9) || !!A.free !== !!Bv.free;
    if(!changed) return Bv;
    const t = ease(seg(S.pr, 0, .75));
    const o = Object.assign({}, Bv); ["x0", "x1", "y0", "y1"].forEach(z => { o[z] = lerp(A[z], Bv[z], t); });
    o.fineO = lerp(A.fine ? 1 : 0, Bv.fine ? 1 : 0, t);
    return o;
  }
  function spritesAt(){
    const k = S.step, st = ST[k];
    if(!st) return [];
    if(k === 0) return blendIt(st.items, st.items, 1);
    return blendIt(ST[k - 1].items || EMPTY, st.items, S.pr);
  }

  /* the frame on the screen for a view: equal squares unless the view is free (a word problem) */
  function frameOf(V){
    const fs = G.fs;
    const padL = fs * (V.ax ? 4.4 : 2.6), padB = fs * (V.ax ? 3.4 : 1.9), padT = fs * .9, padR = fs * 1.1;
    const pw = Math.max(40, G.W - padL - padR), ph = Math.max(40, G.H - padT - padB);
    let { x0, x1, y0, y1 } = V;
    if(!V.free){
      const u = Math.min(pw / (x1 - x0), ph / (y1 - y0));
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = pw / u / 2, hh = ph / u / 2;
      x0 = cx - hw; x1 = cx + hw; y0 = cy - hh; y1 = cy + hh;
    }
    const sx = pw / (x1 - x0), sy = ph / (y1 - y0);
    return { x0, x1, y0, y1, L:padL, T:padT, R:padL + pw, Bt:padT + ph, sx, sy, X:x => padL + (x - x0) * sx, Y:y => padT + (y1 - y) * sy,
      ix:px => x0 + (px - padL) / sx, iy:py => y1 - (py - padT) / sy, free:!!V.free, ax:V.ax, fineO:V.fineO == null ? (V.fine ? 1 : 0) : V.fineO };
  }
  const STEPS = [.1, .2, .25, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500];
  const niceStep = (perUnit, minPx, noQ) => STEPS.find(s => (!noQ || s !== .25) && s * perUnit >= minPx) || 1000;
  /* a line ax + by = c cut to the frame: two ends, left to right (bottom to top when upright) */
  function clipLine(F, a, b, c, pad){
    pad = pad || 0;
    const X0 = F.x0 - pad, X1 = F.x1 + pad, Y0 = F.y0 - pad, Y1 = F.y1 + pad, P = [];
    if(Math.abs(b) > 1e-12){ [X0, X1].forEach(x => { const y = (c - a * x) / b; if(y >= Y0 - 1e-9 && y <= Y1 + 1e-9) P.push([x, y]); }); }
    if(Math.abs(a) > 1e-12){ [Y0, Y1].forEach(y => { const x = (c - b * y) / a; if(x >= X0 - 1e-9 && x <= X1 + 1e-9) P.push([x, y]); }); }
    if(P.length < 2) return null;
    P.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const A = P[0], Bp = P[P.length - 1];
    if(Math.hypot(A[0] - Bp[0], A[1] - Bp[1]) < 1e-9) return null;
    return [A, Bp];
  }
  const fmtV = v => { const r = Math.round(v * 1000) / 1000; return (r < 0 ? "−" : "") + String(Math.abs(r)); };

  /* label boxes already placed this frame (so labels do not sit on each other) */
  let BOXES = [];
  const hit = (r, pad) => BOXES.some(b => r.x < b.x + b.w + pad && r.x + r.w > b.x - pad && r.y < b.y + b.h + pad && r.y + r.h > b.y - pad);
  const inFrame = (F, r) => r.x >= F.L + 2 && r.x + r.w <= F.R - 2 && r.y >= F.T + 2 && r.y + r.h <= F.Bt - 2;
  /* a label: a white rounded box with maths in it */
  function labBox(g, toks, x, y, h, col, o, anchor, bg){
    const w = mW(toks, h) + h * .7, hh = h * 1.5;
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    const gg = E("g", { opacity:o == null ? 1 : o.toFixed(3), "data-lab":1 }, g);
    E("rect", { x:x0.toFixed(1), y:(y - hh / 2).toFixed(1), width:w.toFixed(1), height:hh.toFixed(1), rx:(h * .42).toFixed(1), fill:bg || "#fff", stroke:col, "stroke-opacity":.32, "stroke-width":1.2 }, gg);
    mDraw(gg, toks, x0 + h * .35, y + h * .04, h, col);
    return { x:x0, y:y - hh / 2, w, h:hh };
  }

  function drawGrid(g, F){
    const fs = G.fs;
    E("rect", { x:F.L, y:F.T, width:(F.R - F.L).toFixed(1), height:(F.Bt - F.T).toFixed(1), fill:"#fff" }, g);
    /* minor lines when zoomed in (tenths) */
    if(F.fineO > .01){
      const gm = E("g", { opacity:F.fineO.toFixed(3) }, g);
      for(let x = Math.ceil(F.x0 * 10) / 10; x <= F.x1; x = Math.round((x + .1) * 10) / 10) E("line", { x1:F.X(x).toFixed(1), x2:F.X(x).toFixed(1), y1:F.T, y2:F.Bt, stroke:GRIDM, "stroke-width":1 }, gm);
      for(let y = Math.ceil(F.y0 * 10) / 10; y <= F.y1; y = Math.round((y + .1) * 10) / 10) E("line", { y1:F.Y(y).toFixed(1), y2:F.Y(y).toFixed(1), x1:F.L, x2:F.R, stroke:GRIDM, "stroke-width":1 }, gm);
    }
    const whole = F.fineO > .5 ? 0 : 1;
    const gx = Math.max(whole, niceStep(F.sx, 14)), gy = F.free ? Math.max(whole, niceStep(F.sy, 14)) : gx;
    for(let x = Math.ceil(F.x0 / gx) * gx; x <= F.x1 + 1e-9; x += gx) E("line", { x1:F.X(x).toFixed(1), x2:F.X(x).toFixed(1), y1:F.T, y2:F.Bt, stroke:GRID, "stroke-width":1 }, g);
    for(let y = Math.ceil(F.y0 / gy) * gy; y <= F.y1 + 1e-9; y += gy) E("line", { y1:F.Y(y).toFixed(1), y2:F.Y(y).toFixed(1), x1:F.L, x2:F.R, stroke:GRID, "stroke-width":1 }, g);
    /* the axes (at the edge when 0 is off screen) */
    const ax = F.x0 <= 0 && F.x1 >= 0 ? F.X(0) : F.L, ay = F.y0 <= 0 && F.y1 >= 0 ? F.Y(0) : F.Bt;
    const aw = Math.max(1.6, fs * .12);
    E("line", { x1:F.L, x2:F.R, y1:ay.toFixed(1), y2:ay.toFixed(1), stroke:AXIS, "stroke-width":aw }, g);
    E("line", { x1:ax.toFixed(1), x2:ax.toFixed(1), y1:F.T, y2:F.Bt, stroke:AXIS, "stroke-width":aw }, g);
    const ah = fs * .55;
    E("path", { d:`M${F.R},${ay} l${-ah},${-ah * .55} v${ah * 1.1}z`, fill:AXIS }, g);
    E("path", { d:`M${ax},${F.T} l${-ah * .55},${ah} h${ah * 1.1}z`, fill:AXIS }, g);
    /* numbers on the axes */
    const lx = Math.max(whole, niceStep(F.sx, fs * (F.free || !whole ? 2.7 : 1.9), !whole)), ly = Math.max(whole, niceStep(F.sy, fs * 1.5, !whole));
    const lab = (t, x, y, anc) => {
      const e = ui(g, t, x, y, fs * .78, MUTED, 1, anc, 750), w = strW(t) * fs * .78 + fs * .2;
      BOXES.push({ x:anc === "end" ? x - w : x - w / 2, y:y - fs * .5, w, h:fs });
      return e;
    };
    for(let x = Math.ceil(F.x0 / lx) * lx; x <= F.x1 + 1e-9; x += lx){
      if(Math.abs(x) < 1e-9 && ax > F.L + 1) continue;
      const px = F.X(x); if(px < F.L + fs * .6 || px > F.R - fs * 1.2) continue;
      lab(fmtV(x), px, Math.min(ay + fs * .85, F.Bt + fs * .85), "middle");
    }
    for(let y = Math.ceil(F.y0 / ly) * ly; y <= F.y1 + 1e-9; y += ly){
      if(Math.abs(y) < 1e-9 && ay < F.Bt - 1) continue;
      const py = F.Y(y); if(py < F.T + fs * 1.1 || py > F.Bt - fs * .5) continue;
      lab(fmtV(y), Math.max(ax - fs * .4, F.L - fs * .4), py, "end");
    }
    if(F.x0 <= 0 && F.x1 >= 0 && F.y0 <= 0 && F.y1 >= 0) lab("0", ax - fs * .4, ay + fs * .75, "end");
    /* the axes' letters (and names in a word problem) */
    txtRun(g, "x", F.R - fs * .5, Math.max(ay - fs * .85, F.T + fs * .45), fs * 1.05, AXIS, "end");
    txtRun(g, "y", Math.min(ax + fs * .55, F.R + fs * .2), F.T + fs * .55, fs * 1.05, AXIS, "start");
    BOXES.push({ x:F.R - fs * 1.3, y:ay - fs * 1.45, w:fs * 1, h:fs * 1.2 }, { x:ax + fs * .35, y:F.T, w:fs * 1, h:fs * 1.2 });
    if(F.free && F.ax){
      ui(g, `x: ${F.ax.x}`, (F.L + F.R) / 2, F.Bt + fs * 2.3, fs * .82, INK, 1, "middle", 850);
      const t = ui(g, `y: ${F.ax.y}`, F.L - fs * 3.6, (F.T + F.Bt) / 2, fs * .82, INK, 1, "middle", 850);
      t.setAttribute("transform", `rotate(-90 ${(F.L - fs * 3.6).toFixed(1)} ${((F.T + F.Bt) / 2).toFixed(1)})`);
    }
  }
  function drawDot(g, F, s){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), rr = G.fs * .36 * (s.r == null ? 1 : s.r);
    if(x < F.L - 2 || x > F.R + 2 || y < F.T - 2 || y > F.Bt + 2) return;
    E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:Math.max(0, rr).toFixed(1), fill:COL[s.col] || INK, stroke:"#fff", "stroke-width":(G.fs * .12).toFixed(2), opacity:s.o.toFixed(3) }, g);
    BOXES.push({ x:x - rr, y:y - rr, w:2 * rr, h:2 * rr });
  }
  function placeNear(F, x, y, w, hh, lines, prefer, gap){
    const d = gap || G.fs * .55;
    const cands = prefer || [[1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1.4], [0, 1.4]];
    for(const pass of [0, 1]) for(const [sx, sy] of cands){
      const cx = x + sx * (w / 2 + d), cy = y + sy * (hh / 2 + d * .6);
      const r = { x:cx - w / 2, y:cy - hh / 2, w, h:hh };
      if(!inFrame(F, r) || hit(r, 2)) continue;
      if(!pass && crossesLines(F, r, lines)) continue;
      return { cx, cy, r };
    }
    return null;
  }
  function drawPt(g, gt, F, s, lines){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), rr = G.fs * .52 * (s.r == null ? 1 : s.r);
    if(x < F.L - 4 || x > F.R + 4 || y < F.T - 4 || y > F.Bt + 4) return;
    E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(rr * 1.9).toFixed(1), fill:"rgba(124,58,237,.12)", stroke:PT, "stroke-width":(G.fs * .11).toFixed(2), opacity:s.o.toFixed(3) }, g);
    if(!s.q) E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(rr * .85).toFixed(1), fill:PT, stroke:"#fff", "stroke-width":(G.fs * .1).toFixed(2), opacity:s.o.toFixed(3) }, g);
    BOXES.push({ x:x - rr * 1.9, y:y - rr * 1.9, w:rr * 3.8, h:rr * 3.8 });
    if(!s.lab) return;
    const h = G.fs * 1.08, w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const p = placeNear(F, x, y, w, hh, lines, [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1.6], [0, 1.6], [1.25, 0], [-1.25, 0], [1, -2.4], [-1, -2.4], [1, 2.4], [-1, 2.4]], rr * 2.1);
    if(!p) return;
    const lo = s.labO == null ? 1 : s.labO;
    if(s.labA && lo < 1) labBox(gt, s.labA, p.cx, p.cy, h, PT, s.o * (1 - lo), "middle", "#faf5ff");
    BOXES.push(labBox(gt, s.lab, p.cx, p.cy, h, PT, s.o * (s.labA ? lo : 1), "middle", "#faf5ff"));
  }


  /* ---------------- curves: y = fa(x − fh)^fn + fm·x + fc ---------------- */
  /* screen points along a curve, in runs (broken where it leaves a band round the frame) */
  function cvRuns(F, s){
    if(s._runs && s._F === F) return s._runs;
    const n = s.fa && s.fn ? 260 : 40, runs = []; let run = [];
    const hgt = F.y1 - F.y0, yLo = F.y0 - hgt * 1.5, yHi = F.y1 + hgt * 1.5;
    const xe = F.x0 + (F.x1 - F.x0) * clamp(s.dr == null ? 1 : s.dr, 0, 1);
    if(xe <= F.x0 + 1e-9) return (s._runs = []);
    for(let i = 0; i <= n; i++){
      const x = F.x0 + (xe - F.x0) * i / n, y = spV(s, x);
      if(!isFinite(y) || y < yLo || y > yHi){ if(run.length > 1) runs.push(run); run = []; continue; }
      run.push([F.X(x), F.Y(y)]);
    }
    if(run.length > 1) runs.push(run);
    s._runs = runs; s._F = F;
    return runs;
  }
  function drawCv(g, F, s){
    if(s.o < .01) return;
    const runs = cvRuns(F, s); if(!runs.length) return;
    const gh = s.col === "gh", w = G.fs * (gh ? .13 : .27);
    const d = runs.map(r => "M" + r.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L")).join("");
    E("path", { d, fill:"none", stroke:COL[s.col] || INK, "stroke-width":w.toFixed(2), "stroke-linecap":"round", "stroke-linejoin":"round",
      "stroke-dasharray":gh || s.dash ? `${(w * (gh ? 4 : 3)).toFixed(1)} ${(w * (gh ? 3 : 2.4)).toFixed(1)}` : null, opacity:(s.o * (gh ? .9 : 1)).toFixed(3) }, g);
  }
  /* does a box sit on any of these curves? */
  function crossesCurves(F, r, cvs){
    return cvs.some(c => {
      if(c.o < .3) return false;
      return cvRuns(F, c).some(run => run.some((p, i) => {
        if(i && Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]) > 6){
          const q = run[i - 1], k = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 5);
          for(let j = 1; j < k; j++){ const x = lerp(q[0], p[0], j / k), y = lerp(q[1], p[1], j / k); if(x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2) return true; }
        }
        return p[0] > r.x - 2 && p[0] < r.x + r.w + 2 && p[1] > r.y - 2 && p[1] < r.y + r.h + 2;
      }));
    });
  }
  /* a curve's label: near its right end (the right side's near its left end), off the curve, clear of the rest */
  function cvLab(g, F, s, cvs){
    if(!s.lab || s.o < .3 || (s.dr != null && s.dr < .8)) return;
    const runs = cvRuns(F, s); if(!runs.length) return;
    const pts = runs.flat().filter(p => p[0] >= F.L && p[0] <= F.R && p[1] >= F.T && p[1] <= F.Bt);
    if(pts.length < 2) return;
    const h = G.fs * (s.col === "gh" ? .82 : 1.0), w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const ts = s.col === "e2" ? [.12, .25, .05, .4, .55, .7, .85, .95] : s.col === "gh" ? [.97, .9, .8, .05] : [.88, .76, .95, .62, .5, .35, .2, .08];
    const others = cvs.filter(c => c !== s);
    for(const pass of [0, 1]) for(const t of ts){
      const i = Math.min(pts.length - 2, Math.max(0, Math.round(t * (pts.length - 1))));
      const a = pts[i], b = pts[i + 1] || pts[i - 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      for(const side of [-1, 1]){
        const off = (Math.abs(nx) * w + Math.abs(ny) * hh) / 2 + G.fs * .4;
        const cx = a[0] + nx * side * off, cy = a[1] + ny * side * off;
        const r = { x:cx - w / 2, y:cy - hh / 2, w, h:hh };
        if(!inFrame(F, r) || hit(r, 3)) continue;
        if(!pass && crossesCurves(F, r, [s, ...others])) continue;
        const lo = s.labO == null ? 1 : s.labO, op = Math.min(1, s.o);
        if(s.labA && lo < 1) labBox(g, s.labA, cx, cy, h, COL[s.col] || INK, op * (1 - lo), "middle");
        BOXES.push(labBox(g, s.lab, cx, cy, h, COL[s.col] || INK, op * (s.labA ? lo : 1), "middle", s.col === "gh" ? "#f8fafc" : null));
        return;
      }
    }
  }
  /* the line x = … (where an answer stays through every move) */
  function drawGd(g, gt, F, s){
    if(s.o < .01) return;
    const x = F.X(s.x); if(x < F.L || x > F.R) return;
    const w = G.fs * .1;
    E("line", { x1:x.toFixed(1), x2:x.toFixed(1), y1:F.T, y2:F.Bt, stroke:PT, "stroke-width":w.toFixed(2), "stroke-opacity":(.55 * s.o).toFixed(3), "stroke-dasharray":`${(G.fs * .45).toFixed(1)} ${(G.fs * .35).toFixed(1)}` }, g);
    if(!s.lab) return;
    const h = G.fs * .86, tw = mW(s.lab, h) + h * .7, r = { x:x - tw / 2, y:F.T + 3, w:tw, h:h * 1.5 };
    if(!hit(r, 2)) BOXES.push(labBox(gt, s.lab, x, F.T + 3 + h * .75, h, PT, s.o * .95, "middle", "#faf5ff"));
  }
  /* a dashed drop from a meeting point to the x-axis */
  function drawVd(g, F, s){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), ay = F.y0 <= 0 && F.y1 >= 0 ? F.Y(0) : F.Bt;
    if(x < F.L || x > F.R) return;
    E("line", { x1:x, y1:clamp(y, F.T, F.Bt), x2:x, y2:ay, stroke:PT, "stroke-width":(G.fs * .11).toFixed(2), "stroke-dasharray":`${(G.fs * .35).toFixed(1)} ${(G.fs * .3).toFixed(1)}`, opacity:s.o.toFixed(3) }, g);
  }
  /* where the inequality is true: a soft band */
  function drawZone(g, F, s){
    if(s.o < .01) return;
    const a = clamp(F.X(Math.max(s.x0, F.x0 - 1)), F.L, F.R), b = clamp(F.X(Math.min(s.x1, F.x1 + 1)), F.L, F.R);
    if(b - a < 1) return;
    E("rect", { x:a.toFixed(1), y:F.T, width:(b - a).toFixed(1), height:(F.Bt - F.T).toFixed(1), fill:"rgba(124,58,237,.08)", opacity:s.o.toFixed(3) }, g);
  }
  /* the answers on the x-axis: dots, a ray, all of it, or none */
  function drawTr(g, gt, F, s, cvs){
    if(s.o < .01) return;
    const ay = F.y0 <= 0 && F.y1 >= 0 ? F.Y(0) : F.Bt, w = G.fs * .42, gg = E("g", { opacity:s.o.toFixed(3) }, g);
    if(s.all){ E("line", { x1:F.L, x2:F.R, y1:ay, y2:ay, stroke:PT, "stroke-width":w.toFixed(2), "stroke-linecap":"round", "stroke-opacity":.85 }, gg); BOXES.push({ x:F.L, y:ay - w, w:F.R - F.L, h:2 * w }); return; }
    if(s.none){
      const h = G.fs * .86, toks = [{ w:"no solution" }], tw = mW(toks, h) + h * .9;
      BOXES.push(labBox(gt, toks, F.R - tw / 2 - G.fs * .4, ay - h * 1.5, h, PT, s.o, "middle", "#faf5ff"));
      return;
    }
    const x = F.X(s.x); if(x < F.L - 2 || x > F.R + 2) return;
    if(s.ray){
      const end = s.ray < 0 ? F.L : F.R, ah = G.fs * .6;
      E("line", { x1:x.toFixed(1), x2:(end - s.ray * ah * .6).toFixed(1), y1:ay, y2:ay, stroke:PT, "stroke-width":w.toFixed(2), "stroke-opacity":.85 }, gg);
      E("path", { d:`M${end},${ay} l${(-s.ray * ah).toFixed(1)},${(-ah * .62).toFixed(1)} v${(ah * 1.24).toFixed(1)}z`, fill:PT }, gg);
      BOXES.push({ x:Math.min(x, end), y:ay - w, w:Math.abs(end - x), h:2 * w });
    }
    const r = G.fs * .42, op = s.open == null ? 0 : s.open;
    E("circle", { cx:x.toFixed(1), cy:ay.toFixed(1), r:r.toFixed(1), fill:op > .5 ? "#fff" : PT, stroke:PT, "stroke-width":(G.fs * .16).toFixed(2) }, gg);
    BOXES.push({ x:x - r, y:ay - r, w:2 * r, h:2 * r });
    if(!s.lab) return;
    const h = G.fs * .9, tw = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const pref = s.ray ? [[s.ray, 1.3], [s.ray, -1.3], [-s.ray, 1.3]] : [[0, 1.7], [0, -1.7], [1, 1.3], [-1, 1.3]];
    for(const [dx, dy] of pref){
      const cx = x + dx * (tw / 2 + G.fs * .5), cy = ay + dy * hh * .75;
      const rr = { x:cx - tw / 2, y:cy - hh / 2, w:tw, h:hh };
      if(!inFrame(F, rr) || hit(rr, 2) || crossesCurves(F, rr, cvs)) continue;
      BOXES.push(labBox(gt, s.lab, cx, cy, h, PT, s.o, "middle", "#faf5ff")); return;
    }
  }
  /* the turning point */
  function drawVx(g, gt, F, s, cvs){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), k = G.fs * .42;
    if(x < F.L || x > F.R || y < F.T || y > F.Bt) return;
    E("path", { d:`M${x},${y - k}L${x + k},${y}L${x},${y + k}L${x - k},${y}z`, fill:"#fff", stroke:COL.e1, "stroke-width":(G.fs * .14).toFixed(2), opacity:s.o.toFixed(3) }, g);
    BOXES.push({ x:x - k, y:y - k, w:2 * k, h:2 * k });
    if(!s.lab) return;
    const h = G.fs * .86, w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const p = placeNear(F, x, y, w, hh, cvs, [[1, 1], [-1, 1], [0, 1.6], [1, -1], [-1, -1]]);
    if(p) BOXES.push(labBox(gt, s.lab, p.cx, p.cy, h, COL.e1, s.o, "middle"));
  }
  /* a probe at x: the value of each side, and the gap between them */
  function drawPb(g, gt, F, at, o, cvs, test){
    if(o < .01) return;
    const xs = F.X(at); if(xs < F.L || xs > F.R) return;
    const gg = E("g", { opacity:o.toFixed(3) }, g), h = G.fs * .84;
    E("line", { x1:xs.toFixed(1), x2:xs.toFixed(1), y1:F.T, y2:F.Bt, stroke:test ? INK : PT, "stroke-width":(G.fs * .1).toFixed(2), "stroke-opacity":.5 }, gg);
    const main = cvs.filter(c => (c.col === "e1" || c.col === "e2") && c.o > .5);
    const L = main.find(c => c.col === "e1"), Rs = main.filter(c => c.col === "e2");
    if(!L || !Rs.length) return;
    const vL = spV(L, at), pL = [xs, F.Y(vL)];
    const R = Rs.reduce((a, b) => Math.abs(spV(b, at) - vL) < Math.abs(spV(a, at) - vL) ? b : a);
    const vR = spV(R, at), pR = [xs, F.Y(vR)];
    if(Math.abs(vL - vR) > 1e-9) E("line", { x1:xs.toFixed(1), y1:clamp(pL[1], F.T, F.Bt).toFixed(1), x2:xs.toFixed(1), y2:clamp(pR[1], F.T, F.Bt).toFixed(1), stroke:PT, "stroke-width":(G.fs * .36).toFixed(2), "stroke-opacity":.28, "stroke-linecap":"round" }, gg);
    const lb = (p, col, v, side) => {
      if(p[1] < F.T || p[1] > F.Bt) return;
      E("circle", { cx:p[0].toFixed(1), cy:p[1].toFixed(1), r:(G.fs * .34).toFixed(1), fill:COL[col], stroke:"#fff", "stroke-width":(G.fs * .1).toFixed(2) }, gg);
      const toks = [fmtV(Math.round(v * 100) / 100)], w = mW(toks, h) + h * .7, hh = h * 1.5;
      for(const sd of [side, -side]){
        const cx = p[0] + sd * (w / 2 + G.fs * .55), r = { x:cx - w / 2, y:p[1] - hh / 2, w, h:hh };
        if(!inFrame(F, r) || hit(r, 1)) continue;
        BOXES.push(labBox(gt, toks, cx, p[1], h, COL[col], o, "middle")); return;
      }
    };
    const same = Math.abs(vL - vR) < 1e-6;
    if(same) lb(pL, "mv", vL, 1);
    else { lb(pL, "e1", vL, -1); lb(pR, "e2", vR, 1); }
    const tk = ["x = " + fmtV(Math.round(at * 100) / 100)], tw = mW(tk, h) + h * .7;
    const ay = F.y0 <= 0 && F.y1 >= 0 ? F.Y(0) : F.Bt;
    for(const ty of [ay + h * 1.45, ay - h * 1.45, F.Bt - h, F.T + h]){
      const r = { x:xs - tw / 2, y:ty - h * .75, w:tw, h:h * 1.5 };
      if(!inFrame(F, r) || hit(r, 1)) continue;
      BOXES.push(labBox(gt, tk, xs, ty, h, test ? INK : PT, o, "middle", test ? "#fff" : "#faf5ff")); break;
    }
  }

  function drawPlane(){
    const svg = $("board");
    const r = svg.getBoundingClientRect();
    const fz = { s:1, m:1.12, l:1.26 }[$("app").dataset.fsz || "s"] || 1;
    G = { W:Math.max(220, r.width), H:Math.max(180, r.height) };
    G.fs = clamp(Math.min(G.W * .9, G.H) / 30, 11, 17.5) * fz;
    svg.setAttribute("viewBox", `0 0 ${G.W.toFixed(1)} ${G.H.toFixed(1)}`);
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    BOXES = [];
    const V = viewAt(); if(!V) return;
    const sp = spritesAt();
    const F = frameOf(V); G.F = F;
    drawGrid(svg, F);
    const gU = E("g", {}, svg), gL = E("g", {}, svg), gD = E("g", {}, svg), gT = E("g", {}, svg);
    E("clipPath", { id:"pclip" }, svg).appendChild(E("rect", { x:F.L, y:F.T, width:F.R - F.L, height:F.Bt - F.T }));
    gU.setAttribute("clip-path", "url(#pclip)"); gL.setAttribute("clip-path", "url(#pclip)");
    const cvs = sp.filter(s => s.k === "cv");
    sp.filter(s => s.k === "zone").forEach(s => drawZone(gU, F, s));
    sp.filter(s => s.k === "gd").forEach(s => drawGd(gU, gT, F, s));
    cvs.filter(s => s.col === "gh").forEach(s => drawCv(gL, F, s));
    cvs.filter(s => s.col !== "gh").forEach(s => drawCv(gL, F, s));
    sp.filter(s => s.k === "vd").forEach(s => drawVd(gL, F, s));
    sp.filter(s => s.k === "pb").forEach(s => drawPb(gL, gT, F, s.x, s.o == null ? 1 : s.o, cvs));
    if(S.test) drawPb(gL, gT, F, S.test.x, 1, cvs, true);
    sp.filter(s => s.k === "dot").forEach(s => drawDot(gD, F, s));
    sp.filter(s => s.k === "tr").forEach(s => drawTr(gD, gT, F, s, cvs));
    sp.filter(s => s.k === "pt").forEach(s => drawPt(gD, gT, F, s, cvs));
    sp.filter(s => s.k === "vx").forEach(s => drawVx(gD, gT, F, s, cvs));
    cvs.filter(s => s.col !== "gh").forEach(s => cvLab(gT, F, s, cvs));
    cvs.filter(s => s.col === "gh").forEach(s => cvLab(gT, F, s, cvs));
  }
  function crossesLines(F, r, cvs){ return crossesCurves(F, r, cvs || []); }


  /* =====================================================================
     THE WORKING (the rows and the panel's font size: a quiz can cut to here)
     ===================================================================== */
  let ST = [], WR = [], qKey = 0;
  S.tab = S.set.tab;
  const TABS = [1, 2, 3, 4];
  const tagC = t => t === "①" ? "t1" : t === "②" ? "t2" : t ? "t3" : "";
  const pillH = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function rowHTML(r){
    const a = r.alt ? " alt" : "", s = r.s, cls = r.cls || "";
    const d = (c, inner, x) => `<div class="${c}${a}" data-s="${s}" data-pg="${r.pg || 0}"${r.dl ? ` data-dl="${r.dl}"` : ""}${x || ""}>${inner}</div>`;
    switch(r.t){
      case "sys": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d(`cx eqc ${cls}`, r.x) + d(`cy eqc ${cls}`, r.y) + d(`cE eqc ${cls}`, "=") + d(`cR eqc ${cls}`, r.R) + d("cM", r.mk || "");
      case "one": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d(`cL eqc ${cls}`, r.L) + d(`cE eqc ${cls}`, r.E || "=") + d(`cR eqc ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillH(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillH(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "ans": return d("cS", `<div class="ans">${r.h}</div>`);
      case "rule": return d("ruleOp", r.op) + d("rule", "") + d("cM", r.mk || "");
      case "chk": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d("chk", r.h, ' style="grid-column:2 / -1"');
      case "story": return "";
      case "htab": {
        let h = `<table class="ht${r.small ? " sm" : ""}"><tbody>`;
        r.rows.forEach(row => {
          h += `<tr class="${row.col || ""}"><td class="lab">${row.lab}</td>`;
          row.cells.forEach((c, j) => { const x = r.cols[j].x; h += `<td data-s="${c.s}"${c.dl ? ` data-dl="${c.dl}"` : ""}${r.hl && r.hl.x === x ? ` data-hl="${r.hl.s}"` : ""}>${c.h}</td>`; });
          h += "</tr>";
        });
        return d("tbW", h + "</tbody></table>");
      }
    }
    return "";
  }
  let workQ = -1, fitKey = "";
  function renderWork(){
    const W = $("workIn");
    const SW = $("workStory");
    if(workQ !== qKey){
      W.innerHTML = WR.map(rowHTML).join(""); workQ = qKey; fitKey = ""; W._pg = -1;
      W.querySelectorAll("[data-s]").forEach(e => { e._s = +e.dataset.s; e._dl = +(e.dataset.dl || 0); e._hl = e.dataset.hl != null ? +e.dataset.hl : null; e._pg = e.dataset.pg != null ? +e.dataset.pg : 0; });
      const sr = WR.find(r => r.t === "story");
      SW.hidden = !sr;
      SW.innerHTML = sr ? sr.parts.map((p, i) => i % 2 ? `<span class="f f${(i + 1) / 2}" data-hi="${i}">${p}</span>` : p).join("") : "";
    }
    const k = S.step, pr = S.pr, page = (ST[k] && ST[k].pg) || 0;
    if(W._pg !== page){
      W._pg = page;
      W.querySelectorAll("[data-s]").forEach(e => { if(e.closest("td") || e.tagName === "TD") return; e.classList.toggle("offpg", e._pg !== page); });
      fitKey = "";
      if(!reduceMotion){ W.classList.remove("pgIn"); void W.offsetWidth; W.classList.add("pgIn"); }
    }
    fitWork();
    let last = null;
    W.querySelectorAll("[data-s]").forEach(e => {
      const s = e._s;
      let o;
      if(s < k) o = 1;
      else if(s > k) o = 0;
      else o = k === 0 ? 1 : clamp((pr - e._dl - .08) / .3, 0, 1);
      const fut = o <= .001;
      if(e._fut !== fut){ e.classList.toggle("fut", fut); e._fut = fut; }
      e.style.opacity = fut ? "" : o < 1 ? o.toFixed(3) : "";
      const cur = s === k && k > 0 && e.classList.contains("eqc") && !e.classList.contains("alt");
      if(e._cur !== cur){ e.classList.toggle("cur", cur); e._cur = cur; }
      if(e._hl != null){ const h = e._hl < k || (e._hl === k && pr > .3); if(e._hh !== h){ e.classList.toggle("hl", h); e._hh = h; } }
      if(!fut && e._pg === page) last = e;
    });
    /* the story's facts: lit when they are used */
    const hi = (ST[k] && ST[k].hi) || 0;
    SW.querySelectorAll(".f").forEach(f => {
      const i = +f.dataset.hi, used = ST.some((st, j) => j <= k && st.hi === i);
      f.classList.toggle("now", hi === i); f.classList.toggle("used", used && hi !== i);
    });
    /* keep the newest line in view */
    const sc = $("workScroll");
    if(last && sc.scrollHeight > sc.clientHeight + 2 && getComputedStyle(sc).overflowY !== "visible"){
      const lr = last.getBoundingClientRect(), sr = sc.getBoundingClientRect();
      if(lr.bottom > sr.bottom - 6 || lr.top < sr.top) sc.scrollTop += lr.bottom - sr.bottom + 18;
    }
  }
  /* the font size of the working: as big as fits (every row, so it never changes in a question) */
  function fitWork(){
    const pane = $("workPane"), sc = $("workScroll"), W = $("workIn");
    const lens = pane.classList.contains("lensOn"), stacked = window.innerWidth <= 980 && !lens;
    const key = qKey + "|" + W._pg + "|" + sc.clientWidth + "x" + sc.clientHeight + "|" + lens + "|" + ($("app").dataset.fsz || "s");
    if(key === fitKey) return;
    fitKey = key;
    const fz = { s:1, m:1.1, l:1.2 }[$("app").dataset.fsz || "s"] || 1;
    const HI = (lens ? 40 : stacked ? 23 : 26) * fz, LO = 15;
    W.querySelectorAll(".fut").forEach(e => e.classList.remove("fut"));
    W.querySelectorAll("[data-s]").forEach(e => { e._fut = null; });
    const avail = () => sc.clientHeight - ($("workStory").hidden ? 0 : $("workStory").offsetHeight + 8);
    const search = ok => { let lo = LO, hi = HI; if(ok(hi)) return hi; for(let i = 0; i < 9; i++){ const m = (lo + hi) / 2; if(ok(m)) lo = m; else hi = m; } return lo; };
    const set = px => W.style.setProperty("--wf", px + "px");
    const wFit = search(px => { set(px); return W.scrollWidth <= sc.clientWidth + 1; });
    const hFit = stacked ? wFit : search(px => { set(px); return W.scrollWidth <= sc.clientWidth + 1 && W.scrollHeight <= avail() + 1; });
    /* all of it if that is still easy to read; else readable, and the panel scrolls to the newest line */
    const f = hFit >= 19 * fz || lens ? hFit : Math.min(wFit, 20 * fz);
    set(Math.max(LO, Math.floor(f * 10) / 10));
  }


/* =====================================================================
   READING WHAT IS TYPED — exact numbers, and every answer of an equation
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* one number: −7, 7/2, −3.5, 3 1/2, x = 5 */
function readNum(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").trim();
  let m, v = null, frac = false, simp = true, dec = false;
  if((m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s))){ const d = +m[4]; if(!d) return { err:"zero" }; v = Q((+m[2] * d + +m[3]) * (m[1] ? -1 : 1), d); frac = true; simp = gcd(+m[3], d) === 1; }
  else if((m = /^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/.exec(s))){ const n = +m[2], d = +m[3]; if(!d) return { err:"zero" }; v = Q(n * (m[1] ? -1 : 1), d); frac = true; simp = gcd(n, d) === 1 && d > 0; if(d < 0) return { err:"negbot", v }; }
  else if(/^-?\d+(\.\d+)?$/.test(s)){ v = s[0] === "-" ? qng(decQ(s.slice(1))) : decQ(s); dec = s.includes("."); }
  else if(/^-?\.\d+$/.test(s)){ v = s[0] === "-" ? qng(decQ("0" + s.slice(1))) : decQ("0" + s); dec = true; }
  else return { err:"read" };
  return { v, frac, simp, dec };
}
const NUM_MSG = { read:"Type a number, like 7, −3 or a fraction like 7/2.", zero:"The bottom of a fraction can't be 0.",
  negbot:"Put the − on the top of the fraction, not the bottom.", empty:"Type your answer first." };

/* every answer of an equation, in one box: "3 or −3", "±3", "−3, 3", "2 ± √5", "∛10", "4 − 2√3", "2.65", "no solution".
   Returns { vals:[numbers], none, all, dec (a decimal point was typed), dp (most decimal places), rad (a root was typed) }. */
function readSet(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/sqrt/g, "√").replace(/cbrt/g, "∛")
    .replace(/[×·*]/g, "").replace(/\s+/g, " ").trim();
  if(!s) return { err:"empty" };
  if(/^(there (is|are) )?(no( real)? (solutions?|answers?)|none|nothing|no x|impossible)\.?$/.test(s)) return { vals:[], none:true };
  if(/^(every|all|any)( real)?( numbers?| values?| x)?\.?$|^infinitely many/.test(s)) return { vals:[], all:true };
  s = s.replace(/\bx\s*=\s*/g, "").replace(/\bx\s*≈\s*/g, "").replace(/≈/g, "");
  const parts = s.split(/\s*(?:,|;|\bor\b|\band\b|&)\s*/).filter(p => p.trim() !== "");
  if(!parts.length) return { err:"read" };
  let dec = false, dp = 0, rad = false;
  const vals = [];
  for(const part of parts){
    const p = part.replace(/\s+/g, "");
    let i = 0;
    const peek = () => p[i];
    const comb = (A, B, f) => { const o = []; A.forEach(a => B.forEach(b => o.push(f(a, b)))); return o; };
    function expr(){
      let v = term();
      for(;;){
        const c = peek();
        if(c === "+"){ i++; v = comb(v, term(), (a, b) => a + b); }
        else if(c === "-"){ i++; v = comb(v, term(), (a, b) => a - b); }
        else if(c === "±"){ i++; const w = term(); v = comb(v, w, (a, b) => a + b).concat(comb(v, w, (a, b) => a - b)); }
        else break;
      }
      return v;
    }
    function term(){
      const c = peek();
      if(c === "-"){ i++; return term().map(v => -v); }
      if(c === "+"){ i++; return term(); }
      if(c === "±"){ i++; const v = term(); return v.concat(v.map(x => -x)); }
      let v = factor();
      while(peek() === "/"){ i++; const d = factor(); v = comb(v, d, (a, b) => { if(Math.abs(b) < 1e-12) throw "zero"; return a / b; }); }
      return v;
    }
    function factor(){
      const c = peek();
      if(c === "(" ){ i++; const v = expr(); if(peek() !== ")") throw "close"; i++; return v; }
      if(c === "√" || c === "∛"){ i++; rad = true; const n = c === "√" ? 2 : 3; let u; if(peek() === "-"){ i++; u = factor().map(x => -x); } else u = factor(); return u.map(x => { if(n === 2 && x < -1e-12) throw "negroot"; return n === 2 ? Math.sqrt(Math.max(0, x)) : Math.cbrt(x); }); }
      const m = /^\d+(?:\.\d+)?|^\.\d+/.exec(p.slice(i));
      if(m){
        i += m[0].length;
        if(m[0].includes(".")){ dec = true; dp = Math.max(dp, m[0].split(".")[1].length); }
        let v = [parseFloat(m[0])];
        if(peek() === "√" || peek() === "∛" || peek() === "("){ const r = factor(); v = comb(v, r, (a, b) => a * b); }
        return v;
      }
      throw c == null ? "end" : "read";
    }
    try {
      const v = expr();
      if(i < p.length) throw p[i] === ")" ? "open" : "read";
      vals.push(...v);
    } catch(e){ return { err:typeof e === "string" ? e : "read" }; }
  }
  /* the same answer twice counts once */
  const uniq = [];
  vals.forEach(v => { if(!uniq.some(u => Math.abs(u - v) < 1e-9)) uniq.push(v); });
  return { vals:uniq, dec, dp, rad };
}
const SET_MSG = { empty:"Type the answer (or answers), or choose No solution.", read:"Type it like 3 or −3, ±4, 2 ± √5 or ∛10. Separate answers with “or”.",
  zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.",
  negroot:"A square root of a negative number isn't a real number." };

/* what was typed, set out as maths (roots drawn, never typed) */
function prettySet(raw){
  let s = esc(String(raw)).replace(/sqrt/gi, "√").replace(/cbrt/gi, "∛").replace(/\+\s*\/?\s*-/g, "±");
  const R = [];
  const put = (sym, body) => { R.push([sym, body]); return "\u0001" + (R.length - 1) + "\u0002"; };
  for(let g = 0; g < 8 && /[√∛]/.test(s); g++) s = s.replace(/([√∛])\s*\(([^()]*)\)/g, (_, sym, b) => put(sym, b.trim())).replace(/([√∛])\s*(\d+(?:\.\d+)?|\u0001\d+\u0002)/g, (_, sym, b) => put(sym, b));
  s = s.replace(/[√∛]/g, sym => put(sym, "&#8202;&nbsp;"));
  s = s.replace(/(^|[^a-z])x\s*=/gi, (m, a) => `${a}\u0003 =`).replace(/\bor\b/gi, "\u0004").replace(/\band\b/gi, "\u0005")
    .replace(/\s*-\s*/g, " − ").replace(/\s*\+\s*/g, " + ").replace(/\s*±\s*/g, " ± ").replace(/\s+/g, " ").trim().replace(/^([−±]) /, "$1").replace(/([(,±=]|\u0004|\u0005) ([−±]) /g, "$1 $2");
  const back = t => t.replace(/\u0001(\d+)\u0002/g, (_, i) => RAD(back(R[+i][1]), R[+i][0] === "∛" ? 3 : 0));
  return back(s).replace(/\u0003/g, '<i class="lv">x</i>').replace(/\u0004/g, '<span class="orW">or</span>').replace(/\u0005/g, '<span class="orW">and</span>');
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
/* an equation with its left side blue and its right side green, as on the board */
const eqC = (L, rel, R) => `<span class="eqC"><span class="sL">${L}</span><span class="op">${rel || "="}</span><span class="sR">${R}</span></span>`;
const linC = eq => eqC(sideH(eq.L), relH(eq), sideH(eq.R));
const powC = p => eqC(pwH(p), "=", numH(toQ(p.k)));
const quadC = p => eqC(qdH(p), "=", numH(toQ(p.k)));
const eqOf = q => q.tab === 2 ? powC(q.p) : q.tab === 4 ? quadC(q.p) : linC(q.eq);
/* the answers of a power equation a(x − h)ⁿ + c = k, exactly (HTML) and as numbers */
function powAns(p){
  const sol = powSol(p), t = sol.t, tI = isInt(t) ? qv(t) : null, h = toQ(p.h);
  const H = [];
  if(p.n === 3){
    if(tI != null){ const r = rootH(tI, 3); H.push(qz(h) ? r : isCube(tI) ? numH(Q(Math.round(sol.xs[0]))) : cubeAt(h, tI)); }
    else H.push(dec2(sol.xs[0]));
  } else if(sol.n === 2){
    if(tI != null && isSq(tI)) sol.xs.forEach(x => H.push(numH(Q(Math.round(x)))));
    else if(tI != null){ const r = rootH(tI, 2); H.push(qz(h) ? `−${r}` : `${numH(h)}<span class="op">−</span>${r}`, qz(h) ? r : `${numH(h)}<span class="op">+</span>${r}`); }
    else sol.xs.forEach(x => H.push(dec2(x)));
  } else if(sol.n === 1) H.push(numH(h));
  const whole = sol.xs.every(x => Math.abs(x - Math.round(x)) < 1e-9);
  const pm = p.n === 2 && sol.n === 2 && tI != null && !isSq(tI) ? (qz(h) ? `±${rootH(tI, 2)}` : `${numH(h)}<span class="op">±</span>${rootH(tI, 2)}`) : null;
  return { xs:sol.xs, n:sol.n, t, tI, H, pm, whole, h };
}
const ansList = (H, w) => H.length ? H.map(s => `${LV("x")} = ${s}`).join(` <span class="orW">${w || "or"}</span> `) : "no solution";
const decList = xs => xs.map(x => `${LV("x")} ≈ ${dec2(x)}`).join(` <span class="orW">or</span> `);
/* the working that solves it, for the feedback: the tool's own rows, all at once */
function solH(R){
  if(!R || (typeof QZ !== "undefined" && QZ.levelKey !== "spicy")) return "";     /* with a model, the board shows the working */
  const rows = R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /spec|disc/.test(r.cls || "")));
  const i = rows.findIndex(r => r.t === "note" && /meth/.test(r.cls || ""));
  const use = i >= 0 ? rows.slice(i + 1) : rows;
  return `<div class="wg solWg">${use.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("")}</div>`;
}

/* =====================================================================
   THE QUESTIONS
   Every equation comes from the tool's own makers (makeQ for lines and
   quadratics, the power maker below), so the board can always draw it, with
   a filter for the level. Every item is one question and one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
  return null;
}
const qKeyOf = q => q.tab + ":" + (q.tab === 2 || q.tab === 4 ? JSON.stringify(q.p) : eqT(q.eq));
const intQ = v => v.d === 1;
/* a question from the tool's maker: tab, kind(s), answers (pos | neg | frac), and a filter */
function toolQ(tab, kind, ans, ok){
  return fresh(() => {
    S.set.ans = ans;
    const q = makeQ(tab, Array.isArray(kind) ? pick(kind) : kind);
    if(!q || (ok && !ok(q))) return null;
    const R = derive(q); if(!R) return null;
    q._R = R; return q;
  }, qKeyOf);
}
/* a power equation a(x − h)ⁿ + c = k with a(x − h)ⁿ = a·t: built here so the level controls the numbers exactly */
function powQ1(n, a, h, c, t, kind){
  const p = { n, a, h, c, k:a * t + c };
  const sol = powSol(p);
  if(sol.xs.some(x => Math.abs(x) > 12)) return null;
  const q = { tab:2, kind:kind || "own", p, sol };
  q._R = derive(q);
  return q._R ? q : null;
}

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null }, o, { steps:[s] });
  return it;
}
const why = h => () => h;
/* the model: the question's own board (stop = where it stops before checking), or a worked example on other numbers
   (o.example = the example's question; after checking, the model becomes this question's own board) */
function withModel(it, mq, stop, view, o){
  o = o || {};
  const own = mq;
  const shown = o.example || own;
  if(!shown) return it;
  if(!shown._R) shown._R = derive(shown);
  if(!shown._R) return it;
  if(own && !own._R) own._R = derive(own);
  const st0 = o.start ? shown._R.ST.findIndex(x => x.kind === o.start) : -1;
  return Object.assign(it, { mq:shown, R:shown._R, own, stop:o.example ? "last" : (stop || "answer"), view:view || "graph", lockGraph:!!o.lock,
    example:!!o.example, real:o.example ? own : null, realStop:stop || "last", mStep0:st0 > 0 ? st0 : 1, mStep:st0 > 0 ? st0 : 1 });
}
/* a worked example: the same maker, other numbers (never the same equation) */
function exampleOf(make, q){
  for(let t = 0; t < 60; t++){ const e = make(); if(e && qKeyOf(e) !== qKeyOf(q)) return e; }
  return null;
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
/* every answer, in one box: mode exact | dec2 | est (tol) */
const setF = (xs, o) => Object.assign({ t:"set", ans:xs, mode:"exact", slips:[] }, o || {});
/* an inequality: a sign and a number */
const iqF = (rel, x, o) => Object.assign({ t:"iq", rel, x }, o || {});
const X_IS = `${LV("x")} = @F0@`;
const XS_ARE = `@F0@`;

/* ---- the card's plane: the two sides' graphs ---- */
const sprL = q => q.tab === 2 ? fnS(fnPow(q.p)) : q.tab === 4 ? fnS(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c })) : fnS(fnLin(q.eq.L));
const sprR = q => q.tab === 2 ? fnS(flat(toQ(q.p.k))) : q.tab === 4 ? fnS(flat(toQ(q.p.k))) : fnS(fnLin(q.eq.R));
const labL = q => q.tab === 2 ? pwH(q.p) : q.tab === 4 ? qdH(q.p) : sideH(q.eq.L);
const labR = q => q.tab === 2 || q.tab === 4 ? numH(toQ(q.p.k)) : sideH(q.eq.R);
function planeOf(q, o){
  o = o || {};
  const L = sprL(q), R = sprR(q);
  let xs = [0];
  if(q.tab === 2) xs = xs.concat(q.sol.xs.map(x => x - 1.5), q.sol.xs.map(x => x + 1.5), [qv(toQ(q.p.h)) - 3, qv(toQ(q.p.h)) + 3]);
  else if(q.tab === 4){ const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); xs = xs.concat([H - r - 1.5, H + r + 1.5, H - 2.5, H + 2.5]); }
  else if(q.X) xs = xs.concat([qv(q.X) - 3, qv(q.X) + 3]);
  else xs = xs.concat([-3, 5]);
  let x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  while(x1 - x0 < (o.minX || 8)){ x0--; if(x1 - x0 < (o.minX || 8)) x1++; }
  const ys = [0];
  for(let i = 0; i <= 40; i++){ const x = x0 + (x1 - x0) * i / 40; ys.push(spV(L, x), spV(R, x)); }
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if(q.tab === 2 || q.tab === 4){
    const k = qv(toQ(q.p.k)), vy = q.tab === 4 ? qv(fnQ(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c }), q.H)) : qv(toQ(q.p.c)), up = (q.tab === 4 ? q.p.a : q.p.a) > 0 ? 1 : -1;
    const span = Math.max(Math.abs(k - vy), 4) * 1.6;
    if(q.p.n === 3){ lo = Math.max(lo, Math.min(k, 0) - span); hi = Math.min(hi, Math.max(k, 0) + span); }
    else if(up > 0){ lo = Math.min(0, k, vy) - 2; hi = Math.min(hi, Math.max(k, vy, 0) + span * .7 + 2); }
    else { hi = Math.max(0, k, vy) + 2; lo = Math.max(lo, Math.min(k, vy, 0) - span * .7 - 2); }
  }
  const pad = Math.max(1, (hi - lo) * .08);
  return Object.assign({ curves:[{ s:L, col:"e1", lab:labL(q) }, { s:R, col:"e2", lab:labR(q), dash:q.all ? 1 : 0 }],
    view:{ x0, x1, y0:Math.floor(lo - pad), y1:Math.ceil(hi + pad) } }, o);
}

/* where the two sides meet: green rings on the card's graph once the question is settled */
function meetPts(q){
  if(!q) return null;
  if(q.tab === 2) return q.sol.xs.map(x => ({ x, y:qv(toQ(q.p.k)) }));
  if(q.tab === 4) return roots4(q).map(x => ({ x, y:qv(toQ(q.p.k)) }));
  if(q.X) return [{ x:qv(q.X), y:qv(q.Y) }];
  return null;
}

/* =====================================================================
   SOLVE BY GRAPHING
   ===================================================================== */
const LANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
const smallLin = q => !q.X || (Math.abs(qv(q.X)) <= 7 && Math.abs(qv(q.Y)) <= 16);
const linT = (lv, kinds, ok, tab) => toolQ(tab || 1, kinds, LANS[lv], q => smallLin(q) && (!q.X || intQ(q.X)) && (!ok || ok(q)));
const LKIND = { sweet:["num", "both"], mild:["both", "brk", "neg", "num"], medium:["both", "brk", "neg"], spicy:["both", "brk", "neg"] };
const tryXs = q => { const X0 = qv(q.X); return [Math.floor(X0) - 2, Math.ceil(X0) + 2]; };
const sideAt = (ts, x) => valAt(ts, qOf(x));
const subLine = (q, x) => `${LV("x")} = ${numH(qOf(x))}: left ${subSideH(q.eq.L, qOf(x))} = ${numH(sideAt(q.eq.L, x))}, right ${subSideH(q.eq.R, qOf(x))} = ${numH(sideAt(q.eq.R, x))}`;

/* each side is a rule: its value at an x */
function gValues(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), avoid = new Set([X0, ...tryXs(q)]);
  const cands = [0, 1, 2, 3, 4, 5, 6].concat(LVI[lv] >= 2 ? [-1, -2, -3] : []).filter(x => !avoid.has(x));
  const a = pick(cands), vL = sideAt(q.eq.L, a), vR = sideAt(q.eq.R, a);
  const it = item({ cat:"ts-values", q:`Each side of this equation is a rule: put in an ${LV("x")} and it gives a number. What does each side give when ${LV("x")} = ${a < 0 ? "−" + -a : a}?`,
    working:M(linC(q.eq)), lines:[`<span class="sideLab sL">left side</span> @F0@<span class="sideGap"></span><span class="sideLab sR">right side</span> @F1@`],
    fields:[num(vL, { slips:[{ v:vR, msg:"That's the right side's value." }] }), num(vR, { slips:[{ v:vL, msg:"That's the left side's value." }] })],
    why:why(`Put ${LV("x")} = ${numH(qOf(a))} into each side. Left: ${subSideH(q.eq.L, qOf(a))} = ${numH(vL)}. Right: ${subSideH(q.eq.R, qOf(a))} = ${numH(vR)}. ${qeq(vL, vR) ? "Equal!" : "Not equal, so " + LV("x") + " = " + numH(qOf(a)) + " is not the answer."}`) });
  return withModel(it, q, "answer", "graph");
}
/* is x = a a solution? */
function gIsSol(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), yes = Math.random() < .5, a = yes ? X0 : X0 + pick([-2, -1, 1, 2]);
  const vL = sideAt(q.eq.L, a), vR = sideAt(q.eq.R, a);
  const it = item({ cat:"ts-values", q:`Is ${M(`${LV("x")} = ${numH(qOf(a))}`)} a solution of this equation?`, working:M(linC(q.eq)), lines:[`@F0@`], fields:[yn(yes ? "yes" : "no")],
    why:why(`A solution makes the two sides equal. At ${LV("x")} = ${numH(qOf(a))} the left side is ${numH(vL)} and the right side is ${numH(vR)}: ${yes ? "equal, so yes. The graphs meet there." : "not equal, so no."}`) });
  return withModel(it, q, "answer", "graph");
}
/* the graphs are drawn: solve */
function gReadX(lv, kinds){
  const q = linT(lv, kinds || LKIND[lv], q => intQ(q.Y)); if(!q) return null;
  const it = item({ cat:"ts-read", q:`The graphs of ${M(`${LV("y")} = ${sideH(q.eq.L)}`)} (blue) and ${M(`${LV("y")} = ${sideH(q.eq.R)}`)} (green) are drawn. Use them to solve the equation.`,
    working:M(linC(q.eq)), plane:planeOf(q), lines:[X_IS],
    fields:[num(q.X, { slips:[{ v:q.Y, msg:`That's how high the graphs are where they meet. The answer is the ${LV("x")}-value there.` }] })],
    why:why(`The graphs meet at ${M(`(${numH(q.X)}, ${numH(q.Y)})`)}: at ${LV("x")} = ${numH(q.X)} both sides are ${numH(q.Y)}. So ${LV("x")} = ${numH(q.X)}.`) });
  return withModel(it, q, "answer", "graph");
}
/* click where the two sides are equal */
function gClickMeet(lv){
  const q = linT(lv, LKIND[lv], q => intQ(q.Y) && planeGeom(planeOf(q)).ys <= 2 && qv(q.Y) % planeGeom(planeOf(q)).ys === 0); if(!q) return null;
  const X0 = qv(q.X), Y0 = qv(q.Y);
  const onL = (x, y) => Math.abs(spV(sprL(q), x) - y) < 1e-6, onR = (x, y) => Math.abs(spV(sprR(q), x) - y) < 1e-6;
  const it = item({ cat:"ts-read", q:`<b>Click the point</b> where the two sides of this equation are equal.`, working:M(linC(q.eq)),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", ans:[{ x:X0, y:Y0 }], test:(x, y) => Math.abs(x - X0) < 1e-6 && Math.abs(y - Y0) < 1e-6,
      hint:(x, y) => onL(x, y) ? `That point is on the blue graph (the left side), but the green graph isn't there.` : onR(x, y) ? `That point is on the green graph (the right side), but the blue graph isn't there.` : `Both sides are equal where the blue and green graphs meet.` }],
    why:why(`The graphs meet at (${numH(q.X)}, ${numH(q.Y)}): at ${LV("x")} = ${numH(q.X)} both sides are ${numH(q.Y)}. The solution is ${LV("x")} = ${numH(q.X)}.`) });
  return withModel(it, q, "answer", "graph");
}
/* a table of values: which x makes them equal? */
function tableH(eq, xs){
  const r = (lab, f, cls) => `<tr class="${cls || ""}"><th>${lab}</th>${xs.map(x => `<td>${f(x)}</td>`).join("")}</tr>`;
  return `<table class="tvals">${r(LV("x"), x => numH(qOf(x)))}${r(`left <small>${sideH(eq.L)}</small>`, x => numH(sideAt(eq.L, x)), "e1")}${r(`right <small>${sideH(eq.R)}</small>`, x => numH(sideAt(eq.R, x)), "e2")}</table>`;
}
function gTable(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), s0 = X0 - rnd(1, 3), xs = [0, 1, 2, 3, 4].map(i => s0 + i);
  const it = item({ cat:"ts-values", q:`The table shows what each side gives. Which ${LV("x")} solves the equation?`, working:M(linC(q.eq)) + tableH(q.eq, xs), lines:[X_IS],
    fields:[num(q.X, { slips:[{ v:q.Y, msg:`That's what each side gives. The answer is the ${LV("x")} that makes them equal.` }] })],
    why:why(`At ${LV("x")} = ${numH(q.X)} both sides give ${numH(q.Y)}: the only column where they match.`) });
  return withModel(it, q, "answer", "graph");
}
/* the answer is between two whole numbers */
function gBetween(lv){
  const q = toolQ(1, LKIND[lv], "frac", q => q.X && !intQ(q.X) && Math.abs(qv(q.X)) <= 6 && (LVI[lv] >= 2 || qv(q.X) > 0)); if(!q) return null;
  const X0 = qv(q.X), f = Math.floor(X0), xs = [f - 1, f, f + 1, f + 2];
  const btw = (a) => `Between ${numH(Q(a))} and ${numH(Q(a + 1))}`;
  const it = item({ cat:"ts-values", q:`No whole number in the table makes the two sides equal. Where is the answer?`, working:M(linC(q.eq)) + tableH(q.eq, xs),
    mc:mcOf(btw(f), [btw(f - 1), btw(f + 1), "There is no answer"]), mcGrid:true,
    why:why(`At ${LV("x")} = ${f} the left side is ${qv(sideAt(q.eq.L, f)) < qv(sideAt(q.eq.R, f)) ? "smaller" : "bigger"}; at ${LV("x")} = ${f + 1} it is ${qv(sideAt(q.eq.L, f + 1)) < qv(sideAt(q.eq.R, f + 1)) ? "smaller" : "bigger"}. It changes over in between, so the graphs meet between ${f} and ${f + 1}. (Exactly: ${LV("x")} = ${numH(q.X)}.)`) });
  return withModel(it, q, "answer", "graph");
}
/* how many solutions, from the picture */
const HOWL = { one:"One solution", none:"No solution", all:"Every number is a solution" };
function gHowManyLin(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? linT(lv, ["both", "brk"]) : toolQ(1, k, "pos");
  if(!q) return null;
  const it = item({ cat:"ts-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(linC(q.eq)), plane:planeOf(q),
    mc:mcFixed([[HOWL.one, k === "one"], [HOWL.none, k === "none"], [HOWL.all, k === "all"]]), mcRow:true,
    why:why(k === "one" ? `The graphs cross once, at ${LV("x")} = ${numH(q.X)}: one solution.` : k === "none" ? `The graphs are parallel: they never meet, so no ${LV("x")} makes the two sides equal.` : `The two graphs are the same line: every ${LV("x")} makes the two sides equal.`) });
  return withModel(it, q, "answer", "graph");
}
/* how many solutions, from the equation alone */
function gHowManyLinEq(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? linT(lv, ["both"]) : toolQ(1, k, "pos");
  if(!q) return null;
  const R1 = "One: the two sides have different x-terms, so their graphs cross once", R0 = "None: the same x-term but different numbers, so the graphs are parallel", RA = "Every number: the two sides are the same rule, so the graphs are one line";
  const it = item({ cat:"ts-howmany", q:`Without solving: how many solutions does this equation have?`, working:M(linC(q.eq)),
    mc:mcOf(k === "one" ? R1 : k === "none" ? R0 : RA, [R1, R0, RA, "Two: one for each side of the equation"]),
    why:why(k === "one" ? `Different x-terms: the graphs have different steepness, so they cross once.` : k === "none" ? `Expand and tidy each side: the x-terms match but the numbers don't. Parallel graphs never meet.` : `Expand and tidy each side: they are the same. Every ${LV("x")} works.`) });
  const ex = exampleOf(() => toolQ(1, pick(["none", "all", "both"]), "pos"), q);
  return withModel(it, q, "last", "graph", { example:ex });
}
/* inequalities from the graphs */
const ineqAns = q => { const ss = solveSet(q.eq); return { rel:ss.rel, x:ss.x }; };
function ineqT(lv, kinds, ok){ return toolQ(3, kinds, LANS[lv], q => q.X && intQ(q.X) && intQ(q.Y) && smallLin(q) && (!ok || ok(q))); }
function iqSlips(q){
  const a = ineqAns(q), below = q.eq.rel === "lt" || q.eq.rel === "le";
  return { flip:`Look again at which way: the answers are where the blue graph is ${below ? "below" : "above"} the green one${q.eq.rel === "le" || q.eq.rel === "ge" ? " (or meets it)" : ""}.`,
    incl:a.rel === "le" || a.rel === "ge" ? `At ${LV("x")} = ${numH(a.x)} the two sides are equal, and the question allows equal (${RELS[q.eq.rel]}), so ${numH(a.x)} is included: use ${RELS[a.rel]}.` : `At ${LV("x")} = ${numH(a.x)} the two sides are equal, but the question asks for ${RELW[q.eq.rel]}, so ${numH(a.x)} is not included: use ${RELS[a.rel]}.` };
}
function gIneqRead(lv, kinds){
  const q = ineqT(lv, kinds || ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), below = q.eq.rel === "lt" || q.eq.rel === "le";
  const it = item({ cat:"ts-ineq", q:`The graphs of both sides are drawn. Use them to solve the inequality.`, working:M(linC(q.eq)), plane:planeOf(q), lines:[`@F0@`],
    fields:[iqF(a.rel, a.x, { slips:iqSlips(q) })],
    why:why(`The graphs meet at ${LV("x")} = ${numH(a.x)}. The blue graph is ${below ? "below" : "above"} the green one ${a.rel === "lt" || a.rel === "le" ? "to the left" : "to the right"} of that${a.rel === "le" || a.rel === "ge" ? ", and they are equal at it" : ""}: ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}. Infinitely many answers.`) });
  return withModel(it, q, "answer", "graph");
}
/* is a number a solution of the inequality? (the boundary is the trap) */
function gIneqTrue(lv){
  const q = ineqT(lv, ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), X0 = qv(a.x), w = pick(["edge", "edge", "in", "out"]);
  const dir = a.rel === "lt" || a.rel === "le" ? -1 : 1;
  const c = w === "edge" ? X0 : w === "in" ? X0 + dir * rnd(1, 3) : X0 - dir * rnd(1, 3);
  const vL = sideAt(q.eq.L, c), vR = sideAt(q.eq.R, c), ok = relHolds(vL, q.eq.rel, vR);
  const it = item({ cat:"ts-ineq", q:`Is ${M(`${LV("x")} = ${numH(qOf(c))}`)} a solution of this inequality?`, working:M(linC(q.eq)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`At ${LV("x")} = ${numH(qOf(c))}: ${numH(vL)} ${RELH[q.eq.rel]} ${numH(vR)}? ${ok ? "Yes, true." : "No, false."}${w === "edge" ? ` That is the boundary: there the two sides are equal, so it ${q.eq.rel === "le" || q.eq.rel === "ge" ? "counts (the sign allows equal)" : "doesn't count (the sign doesn't allow equal)"}.` : ""}`) });
  return withModel(it, q, "answer", "graph");
}
/* which number line shows the solutions? */
function nlSVG(x, rel, w){
  w = w || 230; const H = 46, L = 14, R = w - 14, lo = x - 4, hi = x + 4, X = v => L + (v - lo) / (hi - lo) * (R - L), y = 20;
  const dir = rel === "lt" || rel === "le" ? -1 : 1, closed = rel === "le" || rel === "ge";
  let s = `<line x1="${L - 6}" y1="${y}" x2="${R + 6}" y2="${y}" stroke="#334155" stroke-width="1.6"/>`;
  for(let v = lo; v <= hi; v++) s += `<line x1="${X(v)}" y1="${y - 5}" x2="${X(v)}" y2="${y + 5}" stroke="#334155" stroke-width="1.3"/><text x="${X(v)}" y="${y + 19}" text-anchor="middle" font-size="12" class="nlT">${v < 0 ? "−" + -v : v}</text>`;
  const ex = dir < 0 ? L - 4 : R + 4;
  s += `<line x1="${X(x)}" y1="${y}" x2="${ex}" y2="${y}" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/><path d="M${ex + dir * 6},${y} l${-dir * 9},-6 v12z" fill="#7c3aed"/>`;
  s += `<circle cx="${X(x)}" cy="${y}" r="6.2" fill="${closed ? "#7c3aed" : "#fff"}" stroke="#7c3aed" stroke-width="2.6"/>`;
  return `<svg class="nlSvg" viewBox="0 0 ${w} ${H}" width="${w}" role="img" aria-label="${closed ? "closed" : "open"} circle at ${x}, arrow to the ${dir < 0 ? "left" : "right"}">${s}</svg>`;
}
function gIneqLine(lv, kinds){
  const q = ineqT(lv, kinds || ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), X0 = qv(a.x);
  const flipD = { lt:"gt", le:"ge", gt:"lt", ge:"le" }, flipI = { lt:"le", le:"lt", gt:"ge", ge:"gt" };
  const opts = [[a.rel, true], [flipD[a.rel], false], [flipI[a.rel], false], [flipI[flipD[a.rel]], false]].map(([r, ok]) => ({ h:nlSVG(X0, r), ok }));
  const it = item({ cat:"ts-ineq", q:`Which number line shows every solution of this inequality?`, working:M(linC(q.eq)), mc:shuffle(opts), mcGrid:true, mcPic:true,
    why:why(`The solutions are ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}: ${a.rel === "le" || a.rel === "ge" ? "a closed circle (it is included)" : "an open circle (it is not included)"} at ${numH(a.x)}, and an arrow to the ${a.rel === "lt" || a.rel === "le" ? "left" : "right"}, because there are infinitely many.`) });
  return withModel(it, q, "answer", "graph");
}
/* solve it: × or ÷ by a negative turns the sign round */
function gIneqSolve(lv){
  const q = ineqT(lv, ["flip"], q => { const P = pathOf(q.eq); return P.moves.some(isFlip); }); if(!q) return null;
  const a = ineqAns(q);
  const unflip = { lt:"gt", le:"ge", gt:"lt", ge:"le" }[a.rel];
  const it = item({ cat:"ts-ineq", q:`Solve the inequality.`, working:M(linC(q.eq)), lines:[`@F0@`],
    fields:[iqF(a.rel, a.x, { slips:Object.assign(iqSlips(q), { flip:`The number is right, but the sign: when you multiply or divide both sides by a negative, every height turns over, so <b>the sign turns round</b>.` }), unflip })],
    why:why(`Keep it true: ${pathOf(q.eq).moves.filter(m => !isRewrite(m)).map(moveSay).join(", then ")}. Dividing (or multiplying) by a negative turns the sign round: ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}.`) });
  return withModel(it, q, "answer", "work");
}
/* a move keeps the answer */
function gKeepMeet(lv){
  const okM = m => !isRewrite(m) && m.k === "add" && (LVI[lv] >= 2 || !m.x);
  const q = linT(lv, ["both", "num"], q => pathOf(q.eq).moves.some(okM)); if(!q) return null;
  const mv = pathOf(q.eq).moves.find(okM), say = moveSay(mv);
  const R = "At the same x as before: both graphs change in the same way";
  const it = item({ cat:"ts-moves", q:`To solve this equation, someone does this: <b>${say}</b>. Both graphs change. Where do the graphs meet now?`, working:M(linC(q.eq)),
    mc:mcOf(R, [`Further ${qv(mv.v) > 0 ? "right" : "left"}: the move shifts the meeting point`, `Further ${qv(mv.v) > 0 ? "left" : "right"}: the move shifts the meeting point`, "They don't meet any more: the graphs have moved"]),
    why:why(`${say}: every height on both graphs changes in exactly the same way, so the point where they meet only slides straight ${mv.x ? "up or down" : (qv(mv.v) > 0 ? "up" : "down")}. Its ${LV("x")} doesn't change: a move that keeps the equation true keeps the answer.`) });
  return withModel(it, q, "before:move", "graph");
}
/* the missing number: parallel or the same line */
function gKLin(lv){
  if(Math.random() < .55){
    const a = rnd(2, 6), b = rnd(-6, 9), d = b + pick([-5, -3, 2, 4, 7]);
    const it = item({ cat:"ts-howmany", q:`For which value of ${LV("k")} does this equation have <b>no solution</b>?`,
      working:M(eqC(sideH([X(a), N(b)]), "=", `${LV("k")}${LV("x")}<span class="op">${d < 0 ? "−" : "+"}</span>${Math.abs(d)}`)),
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(a), { slips:[{ v:Q(d), msg:"No solution means parallel graphs: the same x-term." }] })],
      why:why(`No solution means the graphs are parallel: the same x-term, and the numbers ${b} and ${d} are different. So ${LV("k")} = ${a}.`) });
    return it;
  }
  const k = rnd(2, 4), m = pick([-3, -2, -1, 1, 2, 3, 5]);
  const it = item({ cat:"ts-howmany", q:`For which value of ${LV("c")} is <b>every number</b> a solution?`,
    working:M(eqC(sideH([B(k, [X(1), N(m)])]), "=", `${k}${LV("x")}<span class="op">+</span>${LV("c")}`)),
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(k * m), { slips:[{ v:Q(m), msg:`Expand the bracket: ${k} times every term.` }] })],
    why:why(`Every number works when the two sides are the same rule. ${sideH([B(k, [X(1), N(m)])])} = ${sideH([X(k), N(k * m)])}, so ${LV("c")} = ${k * m}.`) });
  return it;
}
/* quadratics: how many times do the graphs meet? */
const HOWQ = { 2:"Two solutions", 1:"One solution", 0:"No solution" };
function quadT(kinds, ok){ return toolQ(4, kinds, "neg", q => (!ok || ok(q))); }
function gQuadCount(lv){
  const want = pick([2, 1, 0]);
  const q = quadT(want === 2 ? ["two", "moved"] : want === 1 ? ["one"] : ["none"]); if(!q) return null;
  const it = item({ cat:"ts-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(quadC(q.p)), plane:planeOf(q),
    mc:mcFixed([[HOWQ[2], q.nSol === 2], [HOWQ[1], q.nSol === 1], [HOWQ[0], q.nSol === 0]]), mcRow:true,
    why:why(q.nSol === 2 ? `The parabola crosses the flat line twice: two solutions.` : q.nSol === 1 ? `The flat line just touches the parabola at its turning point: one solution.` : `The parabola never reaches the flat line: no solution.`) });
  return withModel(it, q, "before:count", "graph");
}
const roots4 = q => { const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); return q.nSol === 2 ? [H - r, H + r] : q.nSol === 1 ? [H] : []; };
function gQuadRead(lv, kinds){
  const q = quadT(kinds || ["two", "moved"], q => roots4(q).every(x => Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(x) <= 6)); if(!q) return null;
  const xs = roots4(q);
  const it = item({ cat:"ts-read", q:`The graphs of both sides are drawn. Use them to solve the equation.`, working:M(quadC(q.p)), plane:planeOf(q), lines:[XS_ARE],
    fields:[setF(xs, { oneMsg:`The graphs meet ${q.nSol === 2 ? "twice: there are two solutions" : "once"}.` })],
    why:why(`The graphs meet at ${xs.map(x => `${LV("x")} = ${numH(Q(Math.round(x)))}`).join(" and ")}: ${q.nSol === 2 ? "two solutions" : "one solution"}.`) });
  return withModel(it, q, "before:count", "graph");
}
function gQuadEst(lv){
  const q = quadT(["surd"], q => Math.abs(qv(q.H)) <= 3); if(!q) return null;
  const xs = roots4(q), H = q.H, tI = qv(q.qq);
  const it = item({ cat:"ts-estimate", q:`The graphs meet between grid lines. <b>Estimate</b> each solution, to 1 decimal place.`, working:M(quadC(q.p)), plane:planeOf(q, { minor:.5 }), lines:[XS_ARE],
    fields:[setF(xs, { mode:"est", tol:.2, oneMsg:"The graphs meet twice: give both." })],
    why:why(`About ${decList(xs.map(x => Math.round(x * 10) / 10))}. Exactly, completing the square: ${M(`${LV("x")} = ${numH(H)}<span class="op">±</span>${rootH(tI, 2)}`)}.`) });
  return withModel(it, q, "before:count", "graph");
}
/* how many, from the completed square */
function gCsCount(lv){
  const q = quadT(pick([["two", "surd"], ["one"], ["none"]])); if(!q) return null;
  const cs = { n:2, a:1, h:q.H, c:qng(q.qq) };
  const Rt = "Two: the turning point is below the x-axis, so the parabola crosses it twice", R1 = "One: the turning point is on the x-axis", R0 = "None: the turning point is above the x-axis (a square is never negative)";
  const it = item({ cat:"ts-howmany", q:`Without drawing: how many solutions does this equation have?`, working:M(eqC(pwH(cs), "=", "0")),
    mc:mcOf(q.nSol === 2 ? Rt : q.nSol === 1 ? R1 : R0, [Rt, R1, R0]),
    why:why(`Move the number across: ${M(`${qz(q.H) ? LV("x") + "<sup>2</sup>" : "(" + xhH(q.H) + ")<sup>2</sup>"} = ${numH(q.qq)}`)}. ${q.nSol === 2 ? "A positive number has two square roots: two solutions." : q.nSol === 1 ? "Only 0 squares to 0: one solution." : "No square is negative: no solution."} The turning point is (${numH(q.H)}, ${numH(qng(q.qq))}).`) });
  const ex = exampleOf(() => quadT(pick([["two"], ["one"], ["none"]])), q);
  return withModel(it, q, "last", "graph", { example:ex });
}

/* =====================================================================
   SQUARES AND CUBES
   ===================================================================== */
const SQ_PERF = [4, 9, 16, 25, 36, 49, 64, 81, 100], SQ_PERF_S = [4, 9, 16, 25, 36, 49];
const SQ_SURD = [2, 3, 5, 6, 7, 10, 11, 13, 15, 17, 19, 21], SQ_SIMP = [8, 12, 18, 20, 24, 27, 28, 32, 45, 48, 50];
const CU_PERF = [8, 27, 64, 125, 1000, -8, -27, -64, -125, -1, 1], CU_PERF_S = [8, 27, -8, -27, 1, -1];
const CU_NON = [2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 50, 100, -2, -5, -10, -20], CU_SIMP = [16, 24, 54, 40, -16, -24, 81];
const nz = a => a.filter(v => v !== 0);
const tOf = rt => rt === "perf" ? pick(SQ_PERF) : rt === "perfS" ? pick(SQ_PERF_S) : rt === "surd" ? pick(SQ_SURD) : rt === "simp" ? pick(SQ_SIMP) : rt === "zero" ? 0 : rt === "neg" ? -pick([1, 2, 3, 4, 5, 9]) : pick(SQ_PERF);
const ctOf = rt => rt === "perf" ? pick(CU_PERF) : rt === "perfS" ? pick(CU_PERF_S) : rt === "simp" ? pick(CU_SIMP) : pick(CU_NON);
/* x² forms: sq x² = t · asq ax² = at · sqc x² + c = k · asqc ax² + c = k · hsq (x − h)² = t · ahsq a(x − h)² + c = k */
function sqBuild(form, rt){
  const t = tOf(rt);
  const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1;
  const h = /h/.test(form) ? pick(nz([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) : 0;
  const c = /c$/.test(form) || form === "ahsq" ? pick(nz([-9, -7, -5, -3, -2, 2, 3, 4, 5, 6, 8, 11])) : 0;
  if(a * t + c > 200 || a * t + c < -60) return null;
  return powQ1(2, a, h, c, t, form);
}
function cuBuild(form, rt){
  const t = ctOf(rt);
  const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1;
  const h = /h/.test(form) ? pick(nz([-4, -3, -2, -1, 1, 2, 3, 4])) : 0;
  const c = /c$/.test(form) ? pick(nz([-9, -6, -4, -3, 2, 3, 5, 7, 10])) : 0;
  if(Math.abs(a * t + c) > 600) return null;
  return powQ1(3, a, h, c, t, form);
}
const sqQ = (form, rt) => fresh(() => sqBuild(form, rt), qKeyOf);
const cuQ = (form, rt) => fresh(() => cuBuild(form, rt), qKeyOf);
/* the model: the question's own board at Sweet (stopped before they meet), else a worked example on other numbers */
function powModel(it, lv, q, make){
  if(LVI[lv] === 0) return withModel(it, q, "answer", "graph");
  return withModel(it, q, "last", "work", { example:exampleOf(make, q), start:"solve" });
}
/* the slips a student makes, as the answers they give */
function sqSlips(p){
  const a = p.a, h = p.h, c = p.c, k = p.k, out = [];
  const pm = v => v >= 0 ? [Math.sqrt(v), -Math.sqrt(v)] : null;
  const X2 = `${LV("x")}<sup>2</sup>`;
  if(a !== 1 && c === 0 && h === 0){ const v = pm(k); if(v) out.push({ vals:v, msg:`Divide both sides by ${a} first: ${a}${X2} = ${k} means ${X2} = ${k} ÷ ${a}.` }); }
  if(c !== 0){
    const v1 = pm(a === 1 ? k : k / a); if(v1 && h === 0) out.push({ vals:v1, msg:`Undo the ${c > 0 ? "+ " + c : "− " + -c} first: ${c > 0 ? "take " + c + " from" : "add " + -c + " to"} both sides, then take the square root.` });
    const v2 = pm((k + c) / a); if(v2 && h === 0) out.push({ vals:v2, msg:`To undo ${c > 0 ? "+ " + c : "− " + -c}, ${c > 0 ? "take it away" : "add it"}: ${c > 0 ? "−" : "+"} on both sides, not ${c > 0 ? "+" : "−"}.` });
    const v3 = pm(k / a - c); if(v3 && a !== 1 && h === 0) out.push({ vals:v3, msg:`Undo the ${c > 0 ? "+" : "−"} ${Math.abs(c)} before dividing by ${a}: the last thing done to x² is undone first.` });
  }
  if(h !== 0){
    const t = (k - c) / a;
    if(t >= 0){ const r = Math.sqrt(t); out.push({ vals:[r, -r], msg:`That's what x ${h > 0 ? "−" : "+"} ${Math.abs(h)} equals. Now ${h > 0 ? "add " + h + " to" : "take " + -h + " from"} both sides.` }); out.push({ vals:[-h + r, -h - r], msg:`To undo x ${h > 0 ? "−" : "+"} ${Math.abs(h)}, ${h > 0 ? "add" : "take away"} ${Math.abs(h)}: the answers are ${numH(Q(h))} ± ${Number.isInteger(r) ? r : rootH(t, 2)}.` }); }
  }
  return out;
}
function setFor(q, mode, lv){
  const A = powAns(q.p), p = q.p, two = p.n === 2;
  const r = two && A.tI != null && A.tI >= 0 ? rootH(A.tI, 2) : "";
  return setF(A.xs, { mode, slips:two ? sqSlips(p) : [],
    oneMsg:two ? (qz(A.h) ? `${r} and −${r} both square to ${A.tI}: a square root gives ±, two answers.` : `${xhH(toQ(p.h))} could be ${r} or −${r}: both square to ${A.tI}. Two answers.`) : "",
    extraMsg:two ? "" : `A cube root has just one answer: only one number cubes to ${numH(A.t)}${qv(A.t) < 0 ? " (a negative cube root)" : ""}, so no ±.`,
    noneMsg:two ? `No number squared is negative, so this has no solution.` : `Every number has exactly one cube root, so there is one answer.`,
    p3:!two,
    negCube:!two && qv(A.t) < 0 });
}
const whyPow = (q, mode) => () => {
  const A = powAns(q.p);
  const d2 = mode === "dec2" ? A.xs.map(x => `${LV("x")} ≈ ${fix2(x)}`).join(` <span class="orW">or</span> `) : decList(A.xs);
  const ans = A.n === 0 ? "No solution: a square is never negative." : A.pm ? M(`${LV("x")} = ${A.pm}`) + ` (${d2})` : A.whole ? ansList(A.H) : ansList(A.H) + ` (${d2})`;
  return `${ans} ${solH(q._R)}`;
};
const ASK = { exact:"Solve. Give exact answers.", dec2:"Solve. Give each answer to 2 decimal places." };

/* read the answers off the graphs (Sweet) */
function sqRead(lv, n){
  const q = n === 3 ? cuQ("cube", "perfS") : sqQ("sq", "perfS"); if(!q) return null;
  const it = item({ cat:n === 3 ? "sq-cube" : "sq-square", q:`The graphs of ${M(`${LV("y")} = ${pwH(q.p)}`)} (blue) and ${M(`${LV("y")} = ${numH(Q(q.p.k))}`)} (green) are drawn. Use them to solve the equation.`,
    working:M(powC(q.p)), plane:planeOf(q), lines:[XS_ARE], fields:[setFor(q, "exact", lv)],
    why:() => `The graphs meet ${q.sol.n === 2 ? `twice, at ${ansList(powAns(q.p).H, "and")}: two answers, a number and its negative.` : `once, at ${ansList(powAns(q.p).H)}: one answer.`}` });
  return withModel(it, q, "answer", "graph");
}
/* solve a square or a cube */
function sqSolve(lv, form, rt, mode){
  const make = () => sqBuild(form, rt);
  const q = fresh(make, qKeyOf); if(!q) return null;
  const A = powAns(q.p);
  if(mode === "dec2" && A.whole) return null;
  const it = item({ cat:mode === "dec2" ? "sq-decimal" : "sq-square", q:A.n === 0 && LVI[lv] >= 1 ? ASK.exact.replace("Give exact answers.", "Give exact answers, or choose No solution.") : ASK[mode || "exact"], working:M(powC(q.p)),
    lines:[XS_ARE], fields:[setFor(q, mode || "exact", lv)], why:whyPow(q, mode) });
  return powModel(it, lv, q, make);
}
function cubeSolve(lv, form, rt, mode){
  const make = () => cuBuild(form, rt);
  const q = fresh(make, qKeyOf); if(!q) return null;
  const A = powAns(q.p);
  if(mode === "dec2" && A.whole) return null;
  const it = item({ cat:mode === "dec2" ? "sq-decimal" : "sq-cube", q:ASK[mode || "exact"], working:M(powC(q.p)), lines:[XS_ARE], fields:[setFor(q, mode || "exact", lv)], why:whyPow(q, mode) });
  return powModel(it, lv, q, make);
}
/* how many solutions: from the picture (Sweet), from the equation (Mild +) */
function sqHowManyPic(lv){
  const w = pick([2, 1, 0]), h = pick([0, 0, -2, -1, 1, 2, 3]), c = pick(nz([-6, -4, -3, -2, 1, 2, 3, 4]));
  const t = w === 2 ? pick([1, 4, 9]) : w === 1 ? 0 : -pick([2, 3, 4, 6]);
  const q = fresh(() => powQ1(2, 1, h, c, t, "pic"), qKeyOf); if(!q) return null;
  const it = item({ cat:"sq-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(powC(q.p)), plane:planeOf(q),
    mc:mcFixed([[HOWQ[2], q.sol.n === 2], [HOWQ[1], q.sol.n === 1], [HOWQ[0], q.sol.n === 0]]), mcRow:true,
    why:why(q.sol.n === 2 ? `The flat line is above the parabola's lowest point, so they meet twice.` : q.sol.n === 1 ? `The flat line just touches the parabola at its lowest point: one solution.` : `The flat line is below the parabola's lowest point: they never meet. No solution.`) });
  return withModel(it, q, "answer", "graph");
}
function sqHowManyEq(lv){
  const w = pick(["two", "one", "none", "cube"]);
  const q = w === "cube" ? cuQ(pick(["cube", "cubec"]).replace("cubec", "acubec"), "perf") : sqQ(pick(["sqc", "sq", "asqc"]), w === "two" ? pick(["perf", "surd"]) : w === "one" ? "zero" : "neg");
  if(!q || (w === "cube" && qv(q.sol.t) >= 0 && Math.random() < .7)) return null;
  const R2 = `Two: ${LV("x")}² equals a positive number, which has two square roots`, R1 = `One: ${LV("x")}² equals 0, and only 0 squares to 0`,
    R0 = `None: ${LV("x")}² would have to be negative, and no square is negative`, RC = "One: every number has exactly one cube root, even a negative number";
  const right = q.p.n === 3 ? RC : q.sol.n === 2 ? R2 : q.sol.n === 1 ? R1 : R0;
  const it = item({ cat:"sq-howmany", q:`Without solving: how many solutions does this equation have?`, working:M(powC(q.p)),
    mc:mcOf(right, q.p.n === 3 ? [RC, R0, "Two: a cube root gives ±, like a square root", R1] : [R2, R1, R0, "Two: there is always a positive and a negative answer"]),
    why:why(q.p.n === 3 ? `Get ${LV("x")}³ on its own: ${LV("x")}³ = ${numH(q.sol.t)}. ${qv(q.sol.t) < 0 ? "A negative number cubed is negative, so there is a negative answer. " : ""}Every number has exactly one cube root: one solution.` : `Get ${LV("x")}² on its own: ${LV("x")}² = ${numH(q.sol.t)}. ${q.sol.n === 2 ? "A positive number has two square roots: two solutions." : q.sol.n === 1 ? "Only 0 squares to 0: one solution." : "No square is negative: no solution."}`) });
  return withModel(it, q, "last", "graph", { example:exampleOf(() => w === "cube" ? cuBuild("acubec", "perf") : sqBuild("sqc", pick(["perf", "zero", "neg"])), q) });
}
/* the first move: undo the last thing done to x */
function sqFirstMove(lv){
  const useH = Math.random() < .4;
  const q = useH ? fresh(() => { const h = pick(nz([-4, -3, -2, 2, 3, 4])), c = pick(nz([-7, -5, -3, 2, 4, 6, 9])); return powQ1(2, 1, h, c, pick([4, 9, 16, 25]), "hc"); }, qKeyOf) : sqQ("asqc", "perf");
  if(!q) return null;
  const p = q.p, c = p.c, h = p.h, a = p.a;
  const right = c > 0 ? `Take ${c} from both sides` : `Add ${-c} to both sides`;
  const wr = useH ? [`${h > 0 ? "Add" : "Take"} ${Math.abs(h)} ${h > 0 ? "to" : "from"} both sides`, "Square-root both sides", `${c > 0 ? "Add" : "Take"} ${Math.abs(c)} ${c > 0 ? "to" : "from"} both sides`]
    : [`Divide both sides by ${a}`, "Square-root both sides", `Take ${a} from both sides`];
  const it = item({ cat:"sq-moves", q:`What is the <b>first</b> move to solve this equation?`, working:M(powC(q.p)), mc:mcOf(right, wr),
    why:why(`Undo the last thing done to ${LV("x")} first. ${useH ? `${LV("x")} → take away ${h > 0 ? h : ""}${h < 0 ? "add " + -h : ""} → square → ${c > 0 ? "+ " + c : "− " + -c}` : `${LV("x")} → square → × ${a} → ${c > 0 ? "+ " + c : "− " + -c}`}: the ${c > 0 ? "+ " + c : "− " + -c} was last, so it goes first. The square root only works once the square is on its own.`) });
  return withModel(it, q, "last", "work", { start:"solve", example:exampleOf(() => useH ? powQ1(2, 1, pick([-3, 2, 4]), pick([-5, 3, 7]), pick([4, 9, 16]), "hc") : sqBuild("asqc", "perf"), q) });
}
/* spot the mistake */
const MIS = {
  pm:"Only one answer: the negative square root is missing",
  cpm:"A ± on a cube root: a cube has only one root",
  sum:"Square-rooted each part separately: the number has to be taken away first",
  div:"Multiplied when it should divide, to get the square on its own",
  hsg:"Undid the bracket the wrong way: x − h needs + h, not − h"
};
function sqMistake(lv){
  const kinds = LVI[lv] <= 1 ? ["pm", "cpm", "pm"] : ["sum", "pm", "cpm", "div", "hsg"];
  const k = pick(kinds);
  let q, lines;
  const L = (a, b) => `<div class="wkL nw">${a}<span class="op">=</span>${b}</div>`;
  if(k === "pm"){ q = Math.random() < .5 ? sqQ("sq", "perf") : sqQ("hsq", "perfS"); if(!q) return null; const p = q.p, r = Math.sqrt(q.sol.t.n / q.sol.t.d);
    lines = [L(pwH(p), numH(Q(p.k)))].concat(p.h ? [L(xhH(Q(p.h)), String(r)), L(LV("x"), numH(Q(p.h + r)))] : [L(LV("x"), String(r))]); }
  else if(k === "cpm"){ q = fresh(() => { const c = cuBuild("cube", "perf"); return c && Math.abs(c.p.k) >= 8 ? c : null; }, qKeyOf); if(!q) return null; const p = q.p, r = Math.round(Math.cbrt(p.k));
    lines = [L(pwH(p), numH(Q(p.k))), L(LV("x"), `±${Math.abs(r)}`)]; }
  else if(k === "sum"){ const [r, c] = pick([[4, 9], [3, 16], [8, 36], [6, 64], [12, 25]]), rc = Math.sqrt(c); q = fresh(() => powQ1(2, 1, 0, c, r * r, "sum"), qKeyOf); if(!q) return null;
    const k0 = q.p.k, s = Math.sqrt(k0);
    if(!Number.isInteger(s)) return null;
    lines = [L(pwH(q.p), numH(Q(k0))), L(`${LV("x")}<span class="op">+</span>${rc}`, `±${s}`), L(LV("x"), `${s - rc} <span class="orW">or</span> ${numH(Q(-s - rc))}`)]; }
  else if(k === "div"){ q = sqQ("asq", "perfS"); if(!q) return null; const p = q.p;
    lines = [L(pwH(p), numH(Q(p.k))), L(`${LV("x")}<sup>2</sup>`, numH(Q(p.k * p.a))), L(LV("x"), `±${dec2(Math.sqrt(p.k * p.a))}`)]; }
  else { q = sqQ("hsq", "perfS"); if(!q) return null; const p = q.p, r = Math.sqrt(qv(q.sol.t));
    lines = [L(pwH(p), numH(Q(p.k))), L(xhH(Q(p.h)), `±${r}`), L(LV("x"), `${numH(Q(-p.h + r))} <span class="orW">or</span> ${numH(Q(-p.h - r))}`)]; }
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Ella"]);
  const it = item({ cat:"sq-mistake", q:`${who} solved this equation. What went wrong?`, working:`<div class="stWork"><div class="who">${who}'s working:</div>${lines.join("")}</div>`,
    mc:mcOf(MIS[k], Object.keys(MIS).filter(x => x !== k).map(x => MIS[x])),
    why:() => `${MIS[k]}. The right answer: ${powAns(q.p).pm ? M(`${LV("x")} = ${powAns(q.p).pm}`) : ansList(powAns(q.p).H)}. ${solH(q._R)}` });
  const EXM = { pm:() => sqBuild(pick(["sq", "hsq"]), "perfS"), cpm:() => cuBuild("cube", "perf"), sum:() => sqBuild("sqc", "perf"), div:() => sqBuild("asq", "perfS"), hsg:() => sqBuild("hsq", "perfS") };
  return withModel(it, q, "last", "work", { example:exampleOf(EXM[k], q), start:"solve" });
}
/* why a cube always has an answer */
function cubeWhy(lv){
  const t = pick([10, 20, 30, 50, 64, 27, 8]), cube = isCube(t);
  const RT = "A negative number cubed is negative, but every number squared is positive or 0";
  const it = item({ cat:"sq-howmany", q:`${M(`${LV("x")}<sup>3</sup> = −${t}`)} has a solution, but ${M(`${LV("x")}<sup>2</sup> = −${t}`)} has none. Why?`,
    mc:mcOf(RT, [`${t} is not a perfect ${cube ? "square" : "cube"}`, `${LV("x")}<sup>2</sup> = −${t} does have one: ${LV("x")} = −${RAD(String(t))}`, "A cube root gives ±, so one of the two answers must work"]),
    why:why(`(−${cube ? Math.round(Math.cbrt(t)) : RAD(String(t), 3)})<sup>3</sup> = −${t}, so ${LV("x")}³ = −${t} has exactly one answer. But a square is never negative (a negative times a negative is positive), so no ${LV("x")} squares to −${t}.`) });
  return it;
}
/* the number that gives exactly one, or none */
function sqKOne(lv){
  const v = pick(["one", "none", "zero"]);
  if(v === "one"){ const h = pick(nz([-4, -3, -2, 2, 3, 5])), c = pick(nz([-6, -3, 2, 4, 7])), p = { n:2, a:1, h, c, k:0 };
    return item({ cat:"sq-howmany", q:`This equation has <b>exactly one</b> solution. What is ${LV("k")}?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
      fields:[num(Q(c), { slips:[{ v:Q(0), msg:`${pwH({ n:2, a:1, h, c:0 })} = 0 has one solution, but the + ${c > 0 ? c : "(" + c + ")"} is still on the left.` }, { v:Q(-c), msg:"Check the sign: move the number across." }] })],
      why:why(`One solution when the flat line touches the parabola's lowest point, (${numH(Q(h))}, ${numH(Q(c))}): ${LV("k")} = ${c}. Then ${pwH({ n:2, a:1, h, c:0 })} = 0, and only 0 squares to 0.`) }); }
  if(v === "none"){ const c = pick([3, 5, 6, 8, 10, 12]), p = { n:2, a:1, h:0, c, k:0 };
    return item({ cat:"sq-howmany", q:`This equation has <b>no</b> solution. What is the largest whole number ${LV("k")} could be?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
      fields:[num(Q(c - 1), { slips:[{ v:Q(c), msg:`When ${LV("k")} = ${c}, ${LV("x")}² = 0: that has one solution (${LV("x")} = 0).` }] })],
      why:why(`${LV("x")}² = ${LV("k")} − ${c} has no solution when ${LV("k")} − ${c} is negative, so ${LV("k")} < ${c}: the largest whole number is ${c - 1}.`) }); }
  const a = pick([2, 3, 5]), h = pick(nz([-4, -2, 1, 3, 6])), p = { n:2, a, h, c:0, k:0 };
  return item({ cat:"sq-howmany", q:`This equation has <b>exactly one</b> solution. What is ${LV("k")}?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
    fields:[num(Q(0), { slips:[{ v:Q(h), msg:`That's the solution, ${LV("x")} = ${h}. The question asks for ${LV("k")}.` }] })],
    why:why(`A square is 0 only when the bracket is 0, and that happens once. Any other ${LV("k")} gives two solutions or none. So ${LV("k")} = 0 (and then ${LV("x")} = ${h}).`) });
}
/* complete the square (tab 4's solving) */
function sqComplete(lv, kinds){
  const make = () => { S.set.ans = "neg"; const q = makeQ(4, pick(kinds || ["two", "surd"])); if(!q) return null; q._R = derive(q); return q._R ? q : null; };
  const q = fresh(make, qKeyOf); if(!q) return null;
  const xs = roots4(q), tI = qv(q.qq), H = q.H, whole = isSq(tI);
  const xsH = whole ? xs.map(x => numH(Q(Math.round(x)))) : [];
  const it = item({ cat:"sq-complete", q:`Solve by completing the square. Give exact answers.`, working:M(quadC(q.p)), lines:[XS_ARE],
    fields:[setF(xs, { oneMsg:`${qz(H) ? LV("x") : "(" + xhH(H) + ")"}² = ${numH(q.qq)} has two square roots: ±.` })],
    why:() => `${whole ? ansList(xsH) : M(`${LV("x")} = ${numH(H)}<span class="op">±</span>${rootH(tI, 2)}`)}. ${solH(q._R)}` });
  return withModel(it, q, "last", "work", { example:exampleOf(make, q), start:"solve" });
}

/* =====================================================================
   THE PAPERS: ten questions a level, a ladder of what the student brings
   ===================================================================== */
const PLANS = {
  graph:{
    sweet:[gValues, gIsSol, gClickMeet, gReadX, gTable, gValues, gReadX, gIsSol, gClickMeet, gReadX],
    mild:[lv => gReadX(lv, ["both", "brk", "neg"]), gBetween, gHowManyLin, gIneqRead, gIneqTrue, gHowManyLin, gIneqLine, lv => gReadX(lv, ["brk", "neg"]), lv => gIneqRead(lv, ["both"]), gKeepMeet],
    medium:[gQuadCount, gQuadRead, lv => gIneqRead(lv, ["both", "num"]), gHowManyLinEq, gKeepMeet, gIneqLine, lv => gQuadRead(lv, ["two", "moved", "one"]), gBetween, gIneqSolve, gQuadCount],
    spicy:[gIneqSolve, gCsCount, gQuadEst, gKLin, gHowManyLinEq, gIneqSolve, lv => gQuadRead(lv, ["nonmonic"]), gCsCount, gKeepMeet, gQuadEst]
  },
  sq:{
    sweet:[lv => sqRead(lv, 2), lv => sqSolve(lv, "sq", "perfS"), lv => cubeSolve(lv, "cube", "perfS"), sqHowManyPic, lv => sqSolve(lv, "sq", "perf"),
      lv => cubeSolve(lv, "cube", "perfS"), lv => sqRead(lv, 3), lv => sqSolve(lv, "sq", "perf"), sqHowManyPic, lv => cubeSolve(lv, "cube", "perf")],
    mild:[lv => sqSolve(lv, "asq", "perfS"), sqFirstMove, lv => sqSolve(lv, "sqc", "perf"), lv => cubeSolve(lv, "acube", "perfS"), lv => sqSolve(lv, "sq", "surd"),
      sqHowManyEq, lv => sqSolve(lv, "sq", "surd", "dec2"), sqMistake, lv => cubeSolve(lv, "cube", "non"), lv => sqSolve(lv, "sqc", pick(["perf", "perf", "neg"]))],
    medium:[lv => sqSolve(lv, "hsq", "perf"), lv => sqSolve(lv, "asq", "surd", "dec2"), lv => cubeSolve(lv, "acubec", "perfS"), sqMistake, lv => sqSolve(lv, "sqc", "simp"),
      lv => cubeSolve(lv, "cube", "non", "dec2"), sqHowManyEq, lv => sqSolve(lv, "hsq", "surd"), lv => sqComplete(lv, ["two", "moved"]), cubeWhy],
    spicy:[lv => sqSolve(lv, "ahsq", "perfS"), lv => cubeSolve(lv, "acubec", pick(["non", "simp"])), lv => sqComplete(lv, ["surd"]), sqKOne, sqMistake,
      lv => sqSolve(lv, "sqc", "surd", "dec2"), cubeWhy, lv => sqComplete(lv, ["two", "surd", "moved"]), lv => cubeSolve(lv, "acubec", "non", "dec2"), lv => sqSolve(lv, "hsq", pick(["simp", "neg"]))]
  }
};
/* Mixed: five from each, alternating, the easier ones first */
const MIXP = { graph:[0, 2, 4, 6, 8], sq:[1, 3, 5, 7, 9] };
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; FMT.v = "x";
  let fns, pool;
  if(CFG.scope === "mix"){ fns = []; for(let i = 0; i < 5; i++){ fns.push(PLANS.graph[lv][MIXP.graph[i]]); fns.push(PLANS.sq[lv][MIXP.sq[i]]); } pool = PLANS.graph[lv].concat(PLANS.sq[lv]); }
  else { fns = PLANS[CFG.scope][lv].slice(); pool = fns; }
  const out = [];
  fns.forEach(fn => {
    let it = makeOne(fn, lv);
    if(!it) for(const g of shuffle(pool)){ it = makeOne(g, lv); if(it) break; }
    if(it) out.push(it);
  });
  FMT.dec = false; FMT.v = "x";
  return out.slice(0, QUIZ_N);
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, two views
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
const lastStep = () => ST.length - 1;
const idxK = (k, from) => { for(let i = from || 1; i < ST.length; i++) if(ST[i].kind === k) return i; return -1; };
/* "answer": the step before the board shows where the two sides meet (or that they never do) */
const ANSK = ["meet", "none", "all", "count"];
function stopIndex(st){
  if(!st || st === "last") return lastStep();
  if(st === "answer"){ for(let i = 1; i < ST.length; i++) if(ANSK.includes(ST[i].kind)) return i - 1; return lastStep(); }
  if(st.startsWith("before:")){ const i = idxK(st.slice(7)); return i < 0 ? lastStep() : i - 1; }
  if(st.startsWith("nth:")){ const [, k, n] = st.split(":"); let c = 0; for(let i = 1; i < ST.length; i++) if(ST[i].kind === k && ++c === +n) return i; return lastStep(); }
  const i = idxK(st); return i < 0 ? 1 : i;
}
/* a worked example on other numbers shows all of the steps it was chosen for, even before checking */
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled && !MQ.example) return lastStep();
  return clamp(stopIndex(MQ.stop), 1, lastStep());
}
const graphLocked = it => !!(it && it.lockGraph && !it.settled);
function curView(it){ return !it ? "work" : it.view === "graph" && graphLocked(it) ? "work" : it.view || "work"; }
const TAGLINE = it => it.example ? "Worked example" : "The model";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.test = null;
  if(!it || !it.mq){ S.q = null; ST = []; WR = []; qKey++; return; }
  if(!it.R) it.R = derive(it.mq);
  S.q = it.mq; ST = it.R.ST; WR = it.R.WR; qKey++; S.set.tab = it.mq.tab;
  hintKey = "";
  S.step = clamp(it.mStep || 1, 1, limitStep()); S.pr = 1;
  $("viewTag").textContent = TAGLINE(it);
  $("viewTag").classList.toggle("ex", !!it.example);
  $("viewTag").title = it.example ? "A worked example with other numbers. Check your answer to see your own question's model." : "";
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
  h.style.minHeight = Math.min(mx0, 120) + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const lock = k >= lim && lim < lastStep() && !S.tw ? " " + (MQ.example ? `<span class="lock">That's the example: now do yours.</span>` : LOCK) : "";
  const html = st ? `<span><b>${k}. ${st.t}</b> ${st.tip}${lock}</span>` : "";
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!S.q && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  $("viewSw").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStep(), k = S.step, st = ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? (MQ.example ? "End of example" : "Check first") : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
  const v = curView(MQ), lockG = graphLocked(MQ);
  $("vGraph").classList.toggle("on", v === "graph"); $("vWork").classList.toggle("on", v === "work");
  $("vGraph").classList.toggle("locked", lockG);
  $("vGraph").setAttribute("aria-pressed", String(v === "graph")); $("vWork").setAttribute("aria-pressed", String(v === "work"));
  $("vGraph").title = lockG ? "The graph would show the answer, so it opens once you've checked" : "Show the graph";
}
function renderBoard(){
  const v = curView(MQ);
  $("board").style.display = v === "graph" ? "" : "none";
  $("workPane").hidden = v !== "work";
  if(v === "graph") drawPlane(); else renderWork();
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
  if(g){ $("board").textContent = ""; $("workPane").hidden = true; renderHint(); panelHead(); return; }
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
let lockT = 0;
function setView(v){
  const it = MQ; if(!it || !it.mq) return;
  if(v === "graph" && graphLocked(it)){
    const n = $("lockNote"); n.hidden = false; n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake");
    clearTimeout(lockT); lockT = setTimeout(() => { n.hidden = true; }, 3200);
    return;
  }
  it.view = v; $("lockNote").hidden = true;
  paintModel();
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("vGraph").addEventListener("click", () => setView("graph"));
$("vWork").addEventListener("click", () => setView("work"));
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = clamp(it.mStep0 || 1, 1, limitStep()); S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:NUM_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg, v:r.v };
  return { ok:false, v:r.v };
}
/* a point clicked on the graph in the card */
function markCp(f, raw){
  if(!raw) return { invalid:"Click a point on the grid." };
  if(f.test(raw.x, raw.y)) return { ok:true };
  return { ok:false, why:f.hint ? f.hint(raw.x, raw.y) : "" };
}
/* every answer of an equation, typed in one box */
const NONE_V = "__none__";
const r2 = v => Math.round(v * 100) / 100;
const fix2 = v => (r2(v) < 0 ? "−" : "") + Math.abs(r2(v)).toFixed(2);
const sameNums = (A, B, eq) => A.length === B.length && A.every(a => B.some(b => eq(a, b))) && B.every(b => A.some(a => eq(a, b)));
function markSet(f, raw){
  if(empty(raw)) return { invalid:SET_MSG.empty };
  const r = raw === NONE_V ? { vals:[], none:true } : readSet(raw);
  if(r.err) return { invalid:SET_MSG[r.err] || SET_MSG.read };
  const A = f.ans, T = r.vals;
  if(r.all) return { ok:false, why:A.length ? `Not every number works: try one, like ${LV("x")} = 0, in the equation.` : "" };
  if(!A.length) return r.none ? { ok:true } : { ok:false, why:f.noneMsg || "There is no solution." };
  if(r.none) return { ok:false, why:f.p3 ? f.noneMsg : `There ${A.length === 1 ? "is a solution" : "are solutions"}: the two sides do meet.` };
  const close = (t, a, d) => Math.abs(t - a) < d;
  /* the form: exact, or 2 decimal places (free nudges) */
  if(f.mode === "exact" && r.dec && !A.every(a => Math.abs(a - Math.round(a)) < 1e-9) && sameNums(T, A, (t, a) => close(t, a, .051)))
    return { nudge:`Those are decimals. Give the exact answers: a surd like ${RAD("7")} or a cube root like ${RAD("10", 3)} (use the keys).` };
  if(f.mode === "dec2"){
    if(!r.dec && r.rad && sameNums(T, A, (t, a) => close(t, a, 1e-6))) return { nudge:"Those are exact. Now give each answer as a decimal, to 2 decimal places." };
    if(r.dec && r.dp !== 2 && !sameNums(T, A, (t, a) => Math.abs(t - r2(a)) < 1e-6) && sameNums(T, A, (t, a) => close(t, a, .051))) return { nudge:"Round each answer to 2 decimal places, like 2.65." };
  }
  const eq = f.mode === "est" ? (t, a) => Math.abs(t - a) <= (f.tol || .2) + 1e-9 : f.mode === "dec2" ? (t, a) => Math.abs(t - r2(a)) < 1e-6 || (Math.abs(a - Math.round(a)) < 1e-9 && Math.abs(t - a) < 1e-9) : (t, a) => Math.abs(t - a) < 1e-6;
  const got = A.map(a => T.some(t => eq(t, a))), extra = T.filter(t => !A.some(a => eq(t, a)));
  if(got.every(Boolean) && !extra.length) return { ok:true };
  const sl = (f.slips || []).find(s => sameNums(T, s.vals, (a, b) => Math.abs(a - b) < 1e-6));
  if(sl) return { ok:false, why:sl.msg };
  if(f.mode === "dec2" && sameNums(T, A, (t, a) => close(t, a, .0101))) return { ok:false, why:`Round, don't cut off: ${A.map(a => fix2(a)).join(" and ")}.` };
  if(!extra.length && got.some(Boolean)) return { ok:false, why:f.oneMsg || "One of the answers is missing." };
  if(got.every(Boolean) && extra.length) return { ok:false, why:A.length === 1 && extra.length === 1 && eq(-extra[0], A[0]) ? f.extraMsg : `One of those doesn't work: put it into the equation.` };
  if(f.negCube && T.length === 1 && eq(-T[0], A[0])) return { ok:false, why:"The cube is negative, so the answer is negative: a negative number cubed is negative." };
  return { ok:false };
}
/* an inequality: a sign and a number */
const DIRR = r => r === "lt" || r === "le" ? -1 : 1, INCL = r => r === "le" || r === "ge";
function markIq(f, raw){
  raw = raw || {};
  if(!raw.rel && empty(raw.txt)) return { invalid:"Choose a sign, then type the number." };
  if(!raw.rel) return { invalid:"Choose a sign: <, ≤, > or ≥." };
  if(empty(raw.txt)) return { invalid:"Type the number after the sign." };
  const r = readNum(raw.txt);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  const numOk = qeq(r.v, f.x);
  if(numOk && r.frac && !r.simp) return { nudge:"That's equal, but write the fraction in simplest form." };
  if(numOk && raw.rel === f.rel) return { ok:true };
  if(numOk && DIRR(raw.rel) !== DIRR(f.rel)) return { ok:false, why:f.slips.flip };
  if(numOk) return { ok:false, why:f.slips.incl };
  if(qeq(r.v, qng(f.x)) && !qz(f.x)) return { ok:false, why:"Check the sign of the number where the two sides meet." };
  return { ok:false };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "cp") return markCp(f, raw);
  if(f.t === "set") return markSet(f, raw);
  if(f.t === "iq") return markIq(f, raw);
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
   A PLANE IN THE CARD: the graphs of the two sides, to read and to click on
   ===================================================================== */
const STEPS_N = [1, 2, 5, 10, 20, 25, 50, 100, 200];
function planeGeom(pl){
  const V = pl.view, x0 = V.x0, x1 = V.x1, y0 = V.y0, y1 = V.y1;
  const L = 38, R = 14, T = 12, Bm = 28, maxW = pl.maxW || 470, maxH = pl.maxH || 228;
  const ux = (maxW - L - R) / (x1 - x0), uy = (maxH - T - Bm) / (y1 - y0);
  const W = L + R + ux * (x1 - x0), H = T + Bm + uy * (y1 - y0);
  const xs = ux >= 24 ? 1 : ux >= 12 ? 2 : 5, ys = STEPS_N.find(st => st * uy >= 19) || 500;
  return { x0, x1, y0, y1, ux, uy, W, H, L, T, xs, ys, X:x => L + (x - x0) * ux, Y:y => T + (y1 - y) * uy, ix:px => x0 + (px - L) / ux, iy:py => y1 - (py - T) / uy };
}
const fmtA = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r); };
const CCOL = { e1:"#1d4ed8", e2:"#15803d" };
function planeSVG(pl, o){
  o = o || {};
  const g = planeGeom(pl), out = [], add = s => out.push(s);
  const PW = (g.x1 - g.x0) * g.ux, PH = (g.y1 - g.y0) * g.uy;
  add(`<rect x="${g.L}" y="${g.T}" width="${PW}" height="${PH}" fill="#fff"/>`);
  if(pl.minor){ for(let v = Math.ceil(g.x0 / pl.minor) * pl.minor; v <= g.x1 + 1e-9; v += pl.minor) add(`<line x1="${g.X(v)}" y1="${g.T}" x2="${g.X(v)}" y2="${g.Y(g.y0)}" stroke="#eef2f7" stroke-width="1"/>`); }
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x) add(`<line x1="${g.X(x)}" y1="${g.T}" x2="${g.X(x)}" y2="${g.Y(g.y0)}" stroke="${x % g.xs === 0 ? "#d5deea" : "#eef2f7"}" stroke-width="1"/>`);
  if(g.ys === 2) for(let y = Math.ceil(g.y0); y <= g.y1; y++) if(y % 2) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="#eef2f7" stroke-width="1"/>`);
  for(let y = Math.ceil(g.y0 / g.ys) * g.ys; y <= g.y1; y += g.ys) if(y) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="#d5deea" stroke-width="1"/>`);
  if(g.x0 <= 0 && g.x1 >= 0) add(`<line x1="${g.X(0)}" y1="${g.T}" x2="${g.X(0)}" y2="${g.Y(g.y0)}" stroke="#334155" stroke-width="1.8"/>`);
  if(g.y0 <= 0 && g.y1 >= 0) add(`<line x1="${g.L}" y1="${g.Y(0)}" x2="${g.X(g.x1)}" y2="${g.Y(0)}" stroke="#334155" stroke-width="1.8"/>`);
  const fs = 12.5;
  const ay = g.y0 <= 0 && g.y1 >= 0 ? g.Y(0) : g.Y(g.y0);
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x % g.xs === 0 && x !== 0 && x > g.x0 && x < g.x1) add(`<text x="${g.X(x)}" y="${Math.min(ay + fs + 4, g.Y(g.y0) + fs + 6)}" text-anchor="middle" font-size="${fs}" class="ax">${fmtA(x)}</text>`);
  const axx = g.x0 <= 0 && g.x1 >= 0 ? g.X(0) : g.L;
  const zy = g.y0 <= 0 && g.y1 >= 0 ? g.Y(0) : null;
  for(let y = Math.ceil(g.y0 / g.ys) * g.ys; y <= g.y1; y += g.ys) if(y !== 0 && !(zy != null && y < 0 && g.Y(y) - zy < fs * 1.5)) add(`<text x="${Math.max(axx - 5, g.L - 4)}" y="${g.Y(y) + fs * .35}" text-anchor="end" font-size="${fs}" class="ax">${fmtA(y)}</text>`);
  if(g.x0 <= 0 && g.x1 >= 0 && g.y0 <= 0 && g.y1 >= 0) add(`<text x="${g.X(0) - 5}" y="${g.Y(0) + fs + 2}" text-anchor="end" font-size="${fs}" class="ax">0</text>`);
  add(`<text x="${g.X(g.x1) - 3}" y="${ay - 6}" text-anchor="end" font-size="${fs + 2}" class="axL">x</text><text x="${axx + 6}" y="${g.T + fs + 2}" font-size="${fs + 2}" class="axL">y</text>`);
  add(`<clipPath id="cpc${o.id || 0}"><rect x="${g.L}" y="${g.T}" width="${PW}" height="${PH}"/></clipPath><g clip-path="url(#cpc${o.id || 0})">`);
  const span = g.y1 - g.y0;
  pl.curves.forEach((c, ci) => {
    const n = c.s.fn ? 260 : 2, pts = [];
    for(let i = 0; i <= n; i++){ const x = g.x0 + (g.x1 - g.x0) * i / n, y = spV(c.s, x); pts.push(y > g.y1 + span || y < g.y0 - span ? null : [g.X(x), g.Y(y)]); }
    let d = "", pen = false;
    pts.forEach(p => { if(!p){ pen = false; return; } d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); pen = true; });
    const wide = pl.curves.length === 2 && pl.curves[1].dash && ci === 0;
    add(`<path d="${d}" fill="none" stroke="${CCOL[c.col]}" stroke-width="${wide ? 7 : 3}" stroke-linecap="round" stroke-linejoin="round"${c.dash ? ' stroke-dasharray="9 7"' : ""} opacity="${wide ? .5 : 1}"/>`);
  });
  add(`</g>`);
  /* the answers, once settled */
  (o.ans || []).forEach(a => { const ax = g.X(a.x), ayy = g.Y(a.y); add(`<circle cx="${ax}" cy="${ayy}" r="9" fill="none" stroke="#16a34a" stroke-width="3"/><circle cx="${ax}" cy="${ayy}" r="3.5" fill="#16a34a"/>`); });
  /* the point picked */
  if(o.sel){ const sx = g.X(o.sel.x), sy = g.Y(o.sel.y), col = o.mark === true ? "#16a34a" : o.mark === false ? "#dc2626" : "#7c3aed";
    add(`<circle cx="${sx}" cy="${sy}" r="8" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.6"/><circle cx="${sx}" cy="${sy}" r="3.2" fill="${col}"/>`);
    const tx = sx + (sx > g.W - 90 ? -12 : 12), anc = sx > g.W - 90 ? "end" : "start";
    add(`<text x="${tx}" y="${sy - 10}" text-anchor="${anc}" font-size="14" class="selL" fill="${col}">(${fmtA(o.sel.x)}, ${fmtA(o.sel.y)})</text>`); }
  if(o.click) add(`<rect class="cpHit" x="${g.L}" y="${g.T}" width="${PW}" height="${PH}" fill="transparent"/>`);
  const aria = o.click ? ` role="application" tabindex="${o.locked ? -1 : 0}" aria-label="A grid: click a point, or use the arrow keys and Enter"` : ` role="img" aria-label="The graphs of the two sides"`;
  const leg = `<div class="cpLeg">${pl.curves.map(c => `<span class="lg ${c.col}"><i class="sw"></i><span class="nw">${LV("y")} = ${c.lab}</span></span>`).join("")}</div>`;
  return `<div class="cpBox"><svg class="cpSvg${o.click ? " click" : ""}" viewBox="0 0 ${g.W.toFixed(1)} ${g.H.toFixed(1)}" width="${g.W.toFixed(0)}" style="max-width:100%;height:auto"${aria}>${out.join("")}</svg>${leg}</div>`;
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${it.hintText || (it.example ? "A worked example on other numbers is beside this: press Show me." : "Use the model if it helps: press Show me.")}</span>`, "hint");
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
  if(f.t === "num") return `<input class="cell ans${f.est ? " est" : ""}${m}" data-v="${f.base}" inputmode="${f.int ? "numeric" : "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "set"){
    const none = s.vals[f.base] === NONE_V;
    return `<span class="setWrap${m}"><input class="cell setIn${m}" data-v="${f.base}" data-set="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${none ? "No solution" : f.mode === "est" ? "like 1.4 or −2.6" : "like 3 or −3"}" value="${none ? "" : val(f.base)}"${ro || (none ? " readonly" : "")} aria-label="Every answer, in one box"><button type="button" class="noneB${none ? " on" : ""}" data-none="${f.base}"${locked ? " disabled" : ""} aria-pressed="${none}">No solution</button></span>`;
  }
  if(f.t === "iq"){
    const v = s.vals[f.base] || {}, R = [["lt", "&lt;"], ["le", "≤"], ["gt", "&gt;"], ["ge", "≥"]];
    const sg = R.map(([k, h]) => `<button type="button" class="iqB${v.rel === k ? " on" : ""}${locked && f.rel === k ? " right" : ""}" data-iq="${f.base}" data-r="${k}"${locked ? " disabled" : ""} aria-label="${RELW[k]}">${h}</button>`).join("");
    return `<span class="iqWrap${m}"><i class="lv">x</i><span class="iqS" role="group" aria-label="The sign">${sg}</span><input class="cell ans iqN${m}" data-v="${f.base}" data-iqn="1" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v.txt == null ? "" : esc(v.txt)}"${ro} aria-label="The number"></span>`;
  }
  if(f.t === "yn"){
    const b = (k, w) => `<button class="ynB${s.vals[f.base] === k ? " on" : ""}${s.marks && s.vals[f.base] === k ? (s.marks[i] ? " right" : " wrong") : ""}${locked && f.ans === k ? " right" : ""}" type="button" data-yn="${f.base}" data-k="${k}"${locked ? " disabled" : ""}>${w}</button>`;
    return `<span class="yn">${b("yes", "Yes")}${b("no", "No")}</span>`;
  }
  if(f.t === "cp"){
    const mk = s.marks ? s.marks[i] : null, showAns = locked && f.ans && !f.any;
    return `<span class="cpWrap${m}" data-cp="${f.base}">${planeSVG(f.plane, { click:!locked, locked, sel:s.vals[f.base], mark:mk, ans:showAns ? f.ans : null, id:"c" + f.base })}</span>`;
  }
  return "";
}
const fillF = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}${it.mcGrid ? " grid2" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  const cpF = s.fields.find(f => f.t === "cp");
  let h = it.lines.filter(L => !(cpF && L.trim() === `@F${cpF.base}@`)).map(L => `<div class="eqLine">${fillF(L, s)}</div>`).join("");
  s.fields.filter(f => f.t === "set").forEach(f => { h += `<div class="pvRow" data-pv="${f.base}"></div>`; });
  const locked = s.last || s.skipped;
  if(!locked){
    const sf = s.fields.find(f => f.t === "set");
    if(sf){
      h += `<div class="keys">` + [["±", "±"], ["√", "√"], ["∛", "∛"], ["or", " or "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}" aria-label="${k === "√" ? "square root" : k === "∛" ? "cube root" : k}">${k === "√" ? RAD("&#8202;&nbsp;") : k === "∛" ? RAD("&#8202;&nbsp;", 3) : k}</button>`).join("") + `</div>`;
      h += sf.mode === "est" ? `<div class="typeHint">Every answer, to 1 decimal place, like <span class="nw">1.4 or −2.6</span>.</div>`
        : sf.mode === "dec2" ? `<div class="typeHint">Every answer in one box, to 2 decimal places, like <span class="nw">2.65 or −2.65</span> (or <span class="nw">±2.65</span>).</div>`
        : `<div class="typeHint">Every answer in one box, like <span class="nw">3 or −3</span>, <span class="nw">±5</span>, <span class="nw">2 ± ${RAD("3")}</span> or <span class="nw">${RAD("10", 3)}</span>.</div>`;
    }
    else if(s.fields.some(f => f.t === "iq")) h += `<div class="typeHint">Choose the sign, then type the number: like <span class="nw">${LV("x")} &lt; 3</span>.</div>`;
    else if(s.fields.some(f => f.t === "cp")) h += `<div class="typeHint">Click a point where the grid lines meet (or use the arrow keys, then Enter).</div>`;
    else if(s.fields.some(f => f.t === "num")) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${QZ.i + 1} / ${QZ.items.length}`;
  $("progressFill").style.width = (QZ.items.filter(x => x.settled).length / QZ.items.length * 100) + "%";
  const s = it.steps[0];
  const cpF = s.t === "fields" ? s.fields.find(f => f.t === "cp") : null;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.plane || it.story || /tvals|stWork/.test(it.working || "") ? " sm" : ""}">`;
  if(it.story) h += `<div class="storyBox">${it.story}</div>`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.plane){
    const right = cpF ? fieldHTML(s, cpF, s.fields.indexOf(cpF)) : `<div class="planeBox">${planeSVG(it.plane, { ans:(s.last || s.skipped) ? meetPts(it.own) : null, id:"v" })}</div>`;
    h += `<div class="planeRow"><div class="working">${it.working || ""}</div><div class="planeSide">${right}</div></div>`;
  }
  else if(it.working) h += `<div class="working">${it.working}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = clamp(it.mStep0 || 1, 1, limitStep()); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPlane(it);
  $("prevBtn").disabled = QZ.i === 0;
  $("nextBtn").innerHTML = QZ.i === QZ.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* the graph in the card gives way, so the whole card fits the screen (desktop only) */
function fitPlane(it){
  if(!it.plane || window.innerWidth <= 980 || fitPlane.busy) return;
  const over = document.documentElement.scrollHeight - window.innerHeight;
  const cur0 = it.plane.maxH || 228;
  let want = cur0;
  if(over > 0) want = Math.max(128, cur0 - over - 4);
  else if(cur0 < 228 && over < -24) want = Math.min(228, cur0 - over - 8);
  if(Math.abs(want - cur0) < 3) return;
  it.plane.maxH = want;
  fitPlane.busy = true; try { paint(); } finally { fitPlane.busy = false; }
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 55%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine:not(.cpLine), .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".eqC, .tvals, .stWork")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readSet(raw); el.innerHTML = r.err ? `<span class="pvE">${prettySet(raw)}</span>` : `reads as <span class="nw">${prettySet(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      const j = +inp.dataset.v;
      if(inp.dataset.iqn) s.vals[j] = Object.assign({}, s.vals[j], { txt:inp.value }); else s.vals[j] = inp.value;
      inp.classList.remove("right", "wrong"); if(inp.dataset.set) pv(inp);
    });
    if(inp.dataset.set) pv(inp);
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
      const inp = lastInput && !lastInput.readOnly && lastInput.dataset.set ? lastInput : card.querySelector("input[data-set]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
  card.querySelectorAll("[data-none]").forEach(b => b.addEventListener("click", () => {
    const j = +b.dataset.none, on = s.vals[j] === NONE_V;
    s.vals[j] = on ? "" : NONE_V;
    paint(); const inp = $("qCard").querySelector("input[data-set]:not([readonly])"); if(inp) inp.focus({ preventScroll:true });
  }));
  card.querySelectorAll("[data-iq]").forEach(b => b.addEventListener("click", () => {
    const j = +b.dataset.iq; s.vals[j] = Object.assign({}, s.vals[j], { rel:b.dataset.r });
    b.parentNode.querySelectorAll(".iqB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
    const inp = b.closest(".iqWrap").querySelector("input"); if(inp && !inp.value) inp.focus({ preventScroll:true });
  }));
  card.querySelectorAll("[data-yn]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.yn] = b.dataset.k;
    b.parentNode.querySelectorAll(".ynB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
  card.querySelectorAll("[data-cp]").forEach(w => {
    const j = +w.dataset.cp, f = s.fields[j];
    const redraw = focus => { w.classList.remove("right", "wrong"); w.innerHTML = planeSVG(f.plane, { click:true, sel:s.vals[j], id:"c" + j }); bindCp(); if(focus){ const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); } };
    const set = (x, y, focus) => { const g = planeGeom(f.plane); x = clamp(x, Math.ceil(g.x0), Math.floor(g.x1)); y = clamp(y, Math.ceil(g.y0), Math.floor(g.y1)); s.vals[j] = { x, y }; redraw(focus); };
    function bindCp(){
      const sv = w.querySelector("svg"); if(!sv) return;
      sv.addEventListener("click", e => {
        if(s.last || s.skipped) return;
        const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const m = sv.getScreenCTM(); if(!m) return;
        const p = pt.matrixTransform(m.inverse()), g = planeGeom(f.plane);
        set(Math.round(g.ix(p.x)), Math.round(g.iy(p.y)), true);
      });
      sv.addEventListener("keydown", e => {
        if(s.last || s.skipped) return;
        const g = planeGeom(f.plane), v = s.vals[j] || { x:Math.round((g.x0 + g.x1) / 2), y:Math.round((g.y0 + g.y1) / 2) };
        const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key];
        if(d){ e.preventDefault(); set(s.vals[j] ? v.x + d[0] : v.x, s.vals[j] ? v.y + d[1] : v.y, true); return; }
        if(e.key === "Enter"){ e.preventDefault(); check(); }
      });
    }
    bindCp();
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
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  let keep = S.step;
  /* a worked example on other numbers becomes this question's own board */
  if(it.real){ it.mq = it.real; it.R = it.real._R || derive(it.real); it.real = null; it.example = false; it.stop = "last"; it.mStep = 1; keep = 1; }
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
const CAT_NAMES = { "ts-values":"Each side as a rule", "ts-read":"Reading where the graphs meet", "ts-howmany":"How many solutions (lines and parabolas)",
  "ts-ineq":"Inequalities", "ts-moves":"A move keeps the answer", "ts-estimate":"Estimating from a graph",
  "sq-square":"Squares: two answers", "sq-cube":"Cubes: one answer", "sq-howmany":"Two, one or none", "sq-decimal":"Decimal approximations",
  "sq-moves":"The first move", "sq-mistake":"Spot the mistake", "sq-complete":"Completing the square" };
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
const PT2 = `<span class="lvTag path">Path</span>`;
const DESC = {
  graph:{ sweet:`${PT2} Each side of an equation is a rule: what each side gives, is this a solution, click where the graphs meet, read the answer, a table of values. Whole numbers. The model beside.`,
    mild:`${PT2} Brackets and x on both sides, the answer between two whole numbers, one solution, none or every number, inequalities from the graphs (the sign and the boundary), number lines, a move keeps the answer. The model beside.`,
    medium:`${PT2} Parabolas: how many times they meet and where, negative answers, how many solutions from the equation alone, × or ÷ by a negative turns the sign round. The model on request.`,
    spicy:`${PT2} Solve inequalities, how many solutions from the completed square, estimate answers from a graph, the missing number for none or every number. No model.` },
  sq:{ sweet:`${PT2} x² = k has two answers (a number and its negative), x³ = k has one, even for a negative k. Read them from the graphs, then solve. Whole numbers. The model beside.`,
    mild:`${PT2} ax² = k, x² + c = k, ax³ = k, the first move, exact surds and 2 decimal places, how many solutions, spot the mistake. A worked example beside.`,
    medium:`${PT2} (x − h)² = k, surds to simplify, cube roots exact and as decimals, completing the square, why a cube always has an answer. The model on request.`,
    spicy:`${PT2} a(x − h)² + c = k, exact cube roots, completing the square with surds, the k for one solution or none, spot the mistake. No model.` },
  mix:{ sweet:`${PT2} Five questions on solving with graphs and five on squares and cubes. The model beside.`,
    mild:`${PT2} The same mix, a step harder: inequalities, surds and decimals. The model beside.`,
    medium:`${PT2} Parabolas, negative answers, (x − h)² = k and cube roots. The model on request.`,
    spicy:`${PT2} The hardest of both. No model.` }
};
const SUB = { graph:"Ten questions on solving equations with graphs: the answer is where the two sides meet.", sq:"Ten questions on squares and cubes: a square has two square roots, a cube has one cube root.",
  mix:"Ten questions on solving equations with graphs, squares and cubes." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question, with the graph and the working: press <b>Show me</b> to step through it (sometimes it is a worked example with other numbers). At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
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
window.__TSQ__ = { S, QZ, CFG, FMT, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markSet, markIq, readNum, readSet, prettySet,
  derive, makeQ, powQ1, powAns, powSol, roots4, meetPts, modelNext, modelBack, limitStep, stopIndex, loadModel, paintModel, modelTag, setView, planeGeom, NONE_V,
  get ST(){ return ST; }, get WR(){ return WR; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
