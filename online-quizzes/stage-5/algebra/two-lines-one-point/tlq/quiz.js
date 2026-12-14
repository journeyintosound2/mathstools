/* =====================================================================
   TWO LINES, ONE POINT: SIMULTANEOUS EQUATIONS — STUDENT QUIZZES (2026-12-14)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/two-lines-quiz/parts/*.js + the teaching tool's maths, two-
   letter layer, steps, plane and working (tools/tool-shell/src/two-lines-
   one-point.html), joined by tools/two-lines-quiz/build.py. Fix the engine
   in the tool, then re-run build.py so the quiz draws exactly what the class saw.

   Five pages, one engine (window.TLQ.scope): Graphically · Substitution ·
   Elimination · Word problems · Mixed (2 + 3 + 3 + 2). Stage 5 Path,
   MA5-EQU-P-02 (graphing also MA5-LIN-C-01). Each runs Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the tool's own board for that question, with two
   views — The graph (the plane, the receipts as bars) and The working
   (= under =, each move under both sides) — and Show me ▸ / ◀. Before
   checking it stops short of the answer; for an algebra question the graph
   stays shut until then, because the crossing would give the answer away.
   After checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded).
   Spicy: no model at all.

   Answers: a pair (x = □, y = □; exact, fractions allowed), one number,
   multiple choice, yes/no, a point clicked on a small plane, an equation in
   x and y typed (marked as the same line: any equivalent form, with a nudge
   when a letter should be the subject). Only the FIRST check scores; an
   empty or unreadable check, or a nudge, is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"two-lines-mixed-student-quiz", title:"Two Lines, One Point: Mixed", short:"Mixed", mastery:"two-lines-mixed" }, window.TLQ || {});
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
  set:{ tab:3, kinds:{ 1:"sum", 2:"mix", 3:"mix", 4:"rec", 5:"mix" }, ans:"pos", chk:true, graph:true, paths:false, why:true } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, TWO LETTERS, STEPS, PLANE AND WORKING (copied by build.py)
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
     TWO LETTERS ("maths" section, Two Lines, One Point, 2026-12-14)
     A side in x and y is a list of terms { v:"x"|"y"|"n", c } (c exact), or, in the working only, a bracket
     { v:"b", k, in:[terms] }. An equation is { L, R, f } with f the form it is written in: "y" (y = mx + k),
     "x" (x = my + k) or "s" (ax + by = c). abc(e) = { a, b, c } with a·x + b·y = c.
     meet(e1, e2) = { x, y } (one point), { none:true } (parallel) or { all:true } (the same line).
     The one-letter working (substitution, the line after an elimination) uses the Keep It True engine above:
     its letter is FMT.v.
     ===================================================================== */
  const T2 = (v, c) => ({ v, c:toQ(c) });
  const nz2 = ts => { const o = ts.filter(t => t.v === "b" || !qz(t.c)); return o.length ? o : [T2("n", 0)]; };
  function lin2(ts){
    let x = ZERO, y = ZERO, n = ZERO;
    ts.forEach(t => {
      if(t.v === "b"){ const r = lin2(t.in); x = qa(x, qm(r.x, t.k)); y = qa(y, qm(r.y, t.k)); n = qa(n, qm(r.n, t.k)); }
      else if(t.v === "x") x = qa(x, t.c); else if(t.v === "y") y = qa(y, t.c); else n = qa(n, t.c);
    });
    return { x, y, n };
  }
  function abc(e){ const l = lin2(e.L), r = lin2(e.R); return { a:qs(l.x, r.x), b:qs(l.y, r.y), c:qs(r.n, l.n) }; }
  const valS2 = (ts, X, Y) => { const s = lin2(ts); return qa(qa(qm(s.x, X), qm(s.y, Y)), s.n); };
  const at2 = (e, X, Y) => qeq(valS2(e.L, X, Y), valS2(e.R, X, Y));
  const abcF = e => { const r = abc(e); return { a:qv(r.a), b:qv(r.b), c:qv(r.c) }; };
  function meet(e1, e2){
    const A = abc(e1), B2 = abc(e2), det = qs(qm(A.a, B2.b), qm(B2.a, A.b));
    if(qz(det)){
      const same = qz(qs(qm(A.a, B2.c), qm(B2.a, A.c))) && qz(qs(qm(A.b, B2.c), qm(B2.b, A.c)));
      return same ? { all:true } : { none:true };
    }
    return { x:qdv(qs(qm(A.c, B2.b), qm(B2.c, A.b)), det), y:qdv(qs(qm(A.a, B2.c), qm(B2.a, A.c)), det) };
  }
  /* the three forms */
  const yF = (m, k, nf) => ({ L:[T2("y", 1)], R:nz2(nf ? [T2("n", k), T2("x", m)] : [T2("x", m), T2("n", k)]), f:"y" });
  const xF = (m, k, nf) => ({ L:[T2("x", 1)], R:nz2(nf ? [T2("n", k), T2("y", m)] : [T2("y", m), T2("n", k)]), f:"x" });
  const sF = (a, b, c) => ({ L:nz2([T2("x", a), T2("y", b)]), R:[T2("n", c)], f:"s" });
  const cloneT2 = t => t.v === "b" ? { v:"b", k:t.k, in:t.in.map(cloneT2) } : { v:t.v, c:t.c };
  const cloneE2 = e => { const o = { L:e.L.map(cloneT2), R:e.R.map(cloneT2), f:e.f }; if(e.yx) o.yx = true; return o; };
  /* a line's y at x (null when it is upright) and its x at y */
  const yAt = (e, x) => { const r = abcF(e); return Math.abs(r.b) < 1e-12 ? null : (r.c - r.a * x) / r.b; };
  const xAtY = (e, y) => { const r = abcF(e); return Math.abs(r.a) < 1e-12 ? null : (r.c - r.b * y) / r.a; };

  /* ---------------- writing it down (HTML) ---------------- */
  const neg2 = t => qv(t.v === "b" ? t.k : t.c) < 0;
  function absT2H(t){
    if(t.v === "n") return absNumH(t.c);
    if(t.v === "b"){ const k = qab(t.k); return `${qeq(k, ONE) ? "" : absNumH(k)}(${side2H(t.in)})`; }
    const a = qab(t.c), l = LV(t.v);
    if(a.d === 1) return (a.n === 1 ? "" : a.n) + l;
    return FR((a.n === 1 ? "" : a.n) + l, String(a.d));
  }
  const term2H = (t, first) => first ? (neg2(t) ? "−" : "") + absT2H(t) : `<span class="op">${neg2(t) ? "−" : "+"}</span>${absT2H(t)}`;
  const side2H = ts => ts.map((t, i) => term2H(t, !i)).join("");
  const eq2H = e => `${side2H(e.L)}<span class="op">=</span>${side2H(e.R)}`;
  /* plain text */
  function absT2T(t){
    if(t.v === "n") return numT(qab(t.c));
    if(t.v === "b"){ const k = qab(t.k); return `${qeq(k, ONE) ? "" : numT(k)}(${side2T(t.in)})`; }
    const a = qab(t.c); return (a.d === 1 ? (a.n === 1 ? "" : a.n) : `${a.n === 1 ? "" : a.n}`) + t.v + (a.d > 1 ? `/${a.d}` : "");
  }
  const side2T = ts => ts.map((t, i) => i ? (neg2(t) ? " − " : " + ") + absT2T(t) : (neg2(t) ? "−" : "") + absT2T(t)).join("");
  const eq2T = e => `${side2T(e.L)} = ${side2T(e.R)}`;
  /* board tokens (letters are drawn italic) */
  function absT2K(t){
    if(t.v === "n") return absNumK(t.c);
    const a = qab(t.c);
    if(a.d === 1) return [(a.n === 1 ? "" : a.n) + t.v];
    return [{ frt:[[(a.n === 1 ? "" : a.n) + t.v], [String(a.d)]] }];
  }
  const side2K = ts => ts.flatMap((t, i) => { const o = i ? (neg2(t) ? " − " : " + ") : (neg2(t) ? "−" : ""); return o ? [o, ...absT2K(t)] : absT2K(t); });
  const eq2K = e => [...side2K(e.L), " = ", ...side2K(e.R)];
  /* a point, written (3, 7) */
  const ptT = (X, Y) => `(${numT(X)}, ${numT(Y)})`;
  const ptH = (X, Y) => `(${numH(X)},&nbsp;${numH(Y)})`;
  const numK = v => v.n < 0 ? ["−", ...absNumK(v)] : absNumK(v);
  const ptK = (X, Y) => ["(", ...numK(X), ", ", ...numK(Y), ")"];
  /* a number put in for a letter: 3, (−2), (1/2) */
  const inH = v => v.d === 1 && v.n >= 0 ? String(v.n) : `(${numH(v)})`;
  /* a side with numbers in: 3(2) + 2(5), or 2 + 5 */
  function subS2H(ts, X, Y){
    return ts.map((t, i) => {
      const sg = i ? `<span class="op">${neg2(t) ? "−" : "+"}</span>` : (neg2(t) ? "−" : "");
      if(t.v === "n") return sg + absNumH(t.c);
      const v = t.v === "x" ? X : Y, a = qab(t.c);
      const vh = a.n === 1 && a.d === 1 ? inH(v) : `(${numH(v)})`;
      if(a.d === 1) return sg + (a.n === 1 ? vh : `${a.n}${vh}`);
      return sg + FR(`${a.n === 1 ? "" : a.n}${vh}`, String(a.d));
    }).join("");
  }

  /* ---------------- the one-letter working ---------------- */
  /* an equation in two letters, with one letter put in (a number, or an expression in the other letter): a
     Keep It True equation in the other letter (its letter is FMT.v while it is written) */
  function subInto(e, letter, put){
    const conv = ts => ts.flatMap(t => {
      if(t.v === "n") return [N(t.c)];
      if(t.v === "b") return [];
      if(t.v === letter){
        if(put.num){
          const v = put.num;
          if(qeq(t.c, ONE) && v.n >= 0) return [N(v)];
          if(qeq(t.c, Q(-1)) && v.n >= 0) return [N(qng(v))];
          return [B(t.c, [N(v)])];
        }
        return [B(t.c, put.terms.map(cloneT))];
      }
      return [X(t.c)];
    });
    return { L:conv(e.L), R:conv(e.R) };
  }
  /* a two-letter expression (one letter only) as Keep It True terms in that letter */
  const toOne = ts => ts.map(t => t.v === "n" ? N(t.c) : X(t.c));
  const other = l => l === "x" ? "y" : "x";
  /* the letter on its own in an equation, if one is: y = …, x = … */
  const ownLetter = e => e.L.length === 1 && e.L[0].v !== "n" && e.L[0].v !== "b" && qeq(e.L[0].c, ONE) && !e.R.some(t => t.v === e.L[0].v) ? e.L[0].v : null;

  /* ---------------- moves on a two-letter equation (changing the subject) ---------------- */
  function add2(e, term){
    const f = ts => { const o = ts.map(cloneT2); const i = o.findIndex(t => t.v === term.v); if(i >= 0) o[i] = { v:term.v, c:qa(o[i].c, term.c) }; else o.push(cloneT2(term)); return nz2(o); };
    return { L:f(e.L), R:f(e.R), f:e.f };
  }
  const div2 = (e, v) => { const f = ts => nz2(ts.map(t => ({ v:t.v, c:qdv(t.c, v) }))); return { L:f(e.L), R:f(e.R), f:e.f }; };
  /* make `letter` the subject of a standard-form equation whose `letter` has 1 or −1 in front:
     the lines and the moves (a pill under both sides) */
  function subjectPath(e, letter){
    const lines = [cloneE2(e)], moves = [];
    let cur = lines[0];
    const ol = other(letter);
    const oT = cur.L.find(t => t.v === ol);
    if(oT){ const mv = { v:ol, c:qng(oT.c) }; cur = add2(cur, mv); moves.push({ k:"add", t:mv }); lines.push(cur); }
    const nT = cur.L.find(t => t.v === "n");
    if(nT){ const mv = { v:"n", c:qng(nT.c) }; cur = add2(cur, mv); moves.push({ k:"add", t:mv }); lines.push(cur); }
    const lt = cur.L.find(t => t.v === letter);
    if(lt && !qeq(lt.c, ONE)){ cur = div2(cur, lt.c); moves.push({ k:"div", v:lt.c }); lines.push(cur); }
    /* write it y = 7 − 2x: the number first when the letter's term is negative and the number positive */
    const R = cur.R, n = R.find(t => t.v === "n"), o = R.find(t => t.v === ol);
    const tidy = { L:cur.L, R:nz2(n && o && neg2(o) && !neg2(n) ? [n, o] : [o, n].filter(Boolean)), f:letter };
    lines[lines.length - 1] = tidy;
    return { lines, moves, e:tidy };
  }
  const move2T = mv => mv.k === "div" ? "÷" + (qv(mv.v) < 0 ? `(${numT(mv.v)})` : numT(mv.v)) : (neg2(mv.t) ? "−" : "+") + absT2T({ v:mv.t.v, c:qab(mv.t.c) });

  /* ---------------- picking numbers ---------------- */
  const RNG = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const PICK = a => a[Math.floor(Math.random() * a.length)];
  const nzR = (a, b) => { let v; do v = RNG(a, b); while(v === 0); return v; };
  /* the answer (X, Y), by the setting: whole numbers above 0, some negative, or some fractions */
  function solXY(o){
    o = o || {};
    const mode = o.mode || S.set.ans;
    const hi = o.hi || 8;
    if(mode === "pos") return [RNG(1, hi), RNG(1, hi)];
    const neg = () => Math.random() < .5 ? -RNG(1, o.lo || 5) : RNG(1, hi);
    let X = neg(), Y = neg();
    if(X > 0 && Y > 0 && Math.random() < .6) (Math.random() < .5 ? (X = -RNG(1, o.lo || 5)) : (Y = -RNG(1, o.lo || 5)));
    return [X, Y];
  }
  /* a line y = mx + k through (X, Y) */
  function yThrough(X, Y, ms, kmax){
    for(let t = 0; t < 60; t++){ const m = PICK(ms), k = Y - m * X; if(Math.abs(k) <= (kmax || 9)) return { m, k }; }
    return null;
  }
  /* ax + by = c through (X, Y): small whole a, b */
  function sThrough(X, Y, o){
    o = o || {};
    for(let t = 0; t < 200; t++){
      let a = o.a != null ? o.a : nzR(-(o.am || 5), o.am || 5), b = o.b != null ? o.b : nzR(-(o.bm || 5), o.bm || 5);
      if(o.apos && a < 0) a = -a;
      if(gcd(a, b) !== 1 && !o.keep) continue;
      const c = a * X + b * Y;
      if(Math.abs(c) > (o.cmax || 40)) continue;
      if(o.cnz && c === 0) continue;
      return { a, b, c };
    }
    return null;
  }
  /* an equation through (X, Y) with whole intercepts (to draw from the axes) */
  function sIntercepts(X, Y, avoid){
    const out = [];
    for(let p = -9; p <= 9; p++) for(let q = -9; q <= 9; q++){
      if(!p || !q || q * X + p * Y !== p * q) continue;
      let a = q, b = p, c = p * q; const g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1; a /= g; b /= g; c /= g;
      if(a < 0){ a = -a; b = -b; c = -c; }
      if(Math.abs(a) > 6 || Math.abs(b) > 6) continue;
      if(avoid && avoid(a, b, c)) continue;
      out.push({ a, b, c, p, q });
    }
    return out.length ? PICK(out) : null;
  }
  const W1 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const nmWord = n => W1[n] || String(n);

  /* ---------------- the stories (tab 5) and the receipts (tab 4) ---------------- */
  /* each maker returns { kind, e1, e2, X, Y, let:[x means, y means], s1, s2 (the two sentences that give ① and ②),
     story (the words), ask, ans (the answer in words), check:[two sentences], ax:{ x, y } (axis names), method } */
  const STORIES = {
    tickets(){
      for(let t = 0; t < 100; t++){
        const A = PICK([12, 14, 15, 16, 18, 20, 22, 25]), C = PICK([6, 7, 8, 9, 10, 11, 12]), X = RNG(4, 20), Y = RNG(4, 24);
        if(C >= A - 2) continue;
        const n = X + Y, T = A * X + C * Y;
        if(n > 40 || T > 700) continue;
        return { kind:"tickets", X, Y, e1:sF(1, 1, n), e2:sF(A, C, T), let:["the number of adult tickets", "the number of child tickets"],
          s1:`${n} tickets were sold`, s2:`for $${T} altogether`,
          storyParts:[`Adult tickets to a show cost $${A} and child tickets cost $${C}. `, `${n} tickets were sold`, ` `, `for $${T} altogether`, `. How many of each were sold?`],
          ans:`${X} adult tickets and ${Y} child tickets`, check:[`${X} + ${Y} = ${n} tickets ✓`, `${X} × $${A} + ${Y} × $${C} = $${A * X} + $${C * Y} = $${T} ✓`],
          ax:{ x:"adult tickets", y:"child tickets" }, method:"elim" };
      }
    },
    sumdiff(){
      for(let t = 0; t < 100; t++){
        const X = RNG(8, 40), Y = RNG(2, X - 2), S2 = X + Y, D = X - Y;
        if(D < 2) continue;
        return { kind:"sumdiff", X, Y, e1:sF(1, 1, S2), e2:sF(1, -1, D), let:["the larger number", "the smaller number"],
          storyParts:["Two numbers ", `add to ${S2}`, ". ", `Their difference is ${D}`, ". What are the numbers?"],
          s1:`add to ${S2}`, s2:`Their difference is ${D}`,
          ans:`The numbers are ${X} and ${Y}`, check:[`${X} + ${Y} = ${S2} ✓`, `${X} − ${Y} = ${D} ✓`], ax:{ x:"larger number", y:"smaller number" }, method:"elim" };
      }
    },
    coins(){
      for(let t = 0; t < 100; t++){
        const X = RNG(3, 15), Y = RNG(3, 15), n = X + Y, V = X + 2 * Y;
        return { kind:"coins", X, Y, e1:sF(1, 1, n), e2:sF(1, 2, V), let:["the number of $1 coins", "the number of $2 coins"],
          storyParts:["A money box has only $1 and $2 coins. ", `There are ${n} coins`, " and ", `they are worth $${V}`, ". How many of each coin are there?"],
          s1:`There are ${n} coins`, s2:`they are worth $${V}`,
          ans:`${X} one-dollar coins and ${Y} two-dollar coins`, check:[`${X} + ${Y} = ${n} coins ✓`, `${X} × $1 + ${Y} × $2 = $${X} + $${2 * Y} = $${V} ✓`], ax:{ x:"$1 coins", y:"$2 coins" }, method:"elim" };
      }
    },
    ages(){
      const P = PICK([["Mia", "Sam"], ["Leila", "Tom"], ["Ana", "Ben"], ["Priya", "Jack"], ["Zara", "Noah"]]);
      for(let t = 0; t < 100; t++){
        const k = RNG(2, 9), Y = RNG(6, 30), X = Y + k, S2 = X + Y;
        return { kind:"ages", X, Y, e1:xF(1, k), e2:sF(1, 1, S2), let:[`${P[0]}'s age`, `${P[1]}'s age`],
          storyParts:[`${P[0]} `, `is ${k} years older than ${P[1]}`, ". ", `Their ages add to ${S2}`, `. How old is each of them?`],
          s1:`is ${k} years older than ${P[1]}`, s2:`Their ages add to ${S2}`,
          ans:`${P[0]} is ${X} and ${P[1]} is ${Y}`, check:[`${X} is ${k} more than ${Y} ✓`, `${X} + ${Y} = ${S2} ✓`], ax:{ x:`${P[0]}'s age`, y:`${P[1]}'s age` }, method:"sub" };
      }
    },
    plans(){
      for(let t = 0; t < 200; t++){
        const a = RNG(2, 9), b = RNG(a + 1, 14), X = RNG(3, 12), K = PICK([0, RNG(5, 20)]), J = K + (b - a) * X;
        if(J > 90 || J === K) continue;
        const Y = a * X + J;
        if(Y > 200) continue;
        const g = PICK([["Gym A", "Gym B", "a week", "weeks"], ["Phone plan A", "Phone plan B", "a month", "months"], ["Bike hire A", "Bike hire B", "an hour", "hours"]]);
        const s1 = `${g[0]} costs $${J} to join and $${a} ${g[2]}`, s2 = K ? `${g[1]} costs $${K} to join and $${b} ${g[2]}` : `${g[1]} has no joining fee but costs $${b} ${g[2]}`;
        return { kind:"plans", X, Y, e1:yF(a, J), e2:yF(b, K), let:[`the number of ${g[3]}`, "the cost in dollars"],
          storyParts:["", s1, ". ", s2, `. After how many ${g[3]} do they cost the same, and what is that cost?`], s1, s2,
          ans:`They cost the same after ${X} ${g[3]}: $${Y} each`, check:[`${g[0]}: $${J} + ${X} × $${a} = $${Y} ✓`, `${g[1]}: ${K ? `$${K} + ` : ""}${X} × $${b} = $${Y} ✓`], ax:{ x:g[3], y:"cost ($)" }, method:"sub" };
      }
    },
    rect(){
      for(let t = 0; t < 100; t++){
        const Y = RNG(3, 20), k = RNG(2, 12), X = Y + k, P = 2 * X + 2 * Y;
        return { kind:"rect", X, Y, e1:xF(1, k), e2:sF(2, 2, P), let:["the length in cm", "the width in cm"],
          storyParts:["A rectangle's ", `length is ${k} cm more than its width`, ". ", `Its perimeter is ${P} cm`, ". Find its length and width."],
          s1:`length is ${k} cm more than its width`, s2:`Its perimeter is ${P} cm`,
          ans:`The length is ${X} cm and the width is ${Y} cm`, check:[`${X} is ${k} more than ${Y} ✓`, `2 × ${X} + 2 × ${Y} = ${2 * X} + ${2 * Y} = ${P} cm ✓`], ax:{ x:"length (cm)", y:"width (cm)" }, method:"sub" };
      }
    }
  };
  function cap2(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  /* the receipts: two pies and three drinks, two pies and one drink */
  const SHOP = [["pie", "pies", "drink", "drinks"], ["burger", "burgers", "juice", "juices"], ["sandwich", "sandwiches", "coffee", "coffees"], ["muffin", "muffins", "tea", "teas"], ["taco", "tacos", "smoothie", "smoothies"]];
  function receipts(){
    for(let t = 0; t < 200; t++){
      const a = RNG(1, 3), b1 = RNG(2, 4), b2 = RNG(1, b1 - 1), X = RNG(3, 9), Y = RNG(2, 6);
      if(X === Y) continue;
      const c1 = a * X + b1 * Y, c2 = a * X + b2 * Y, it = PICK(SHOP);
      return { X, Y, a, b1, b2, c1, c2, it, e1:sF(a, b1, c1), e2:sF(a, b2, c2) };
    }
  }

  /* ---------------- the kinds of question, by tab ---------------- */
  const KINDS = {
    1:[["sum", "x + y = 10 first"], ["twox", "2x + y = 12 first"], ["yform", "y = 2x + 1 first"], ["mix", "A mix"]],
    2:[["y", "Both y = mx + c"], ["s", "Both ax + by = c (from the axes)"], ["one", "One of each"], ["mix", "A mix"], ["none", "Parallel lines"], ["all", "The same line"], ["est", "A crossing between grid points"], ["every", "Every kind"]],
    3:[["yy", "y = … and y = …"], ["into", "y = … into the other"], ["brk", "x = … into the other (brackets)"], ["subj", "Change the subject first"], ["mix", "A mix"]],
    4:[["rec", "Receipts first (bar models)"], ["sub", "Take one from the other"], ["add", "Add them"], ["scale1", "Multiply one first"], ["scale2", "Multiply both first"], ["mix", "A mix"], ["special", "Parallel or the same line"]],
    5:[["tickets", "Tickets"], ["sumdiff", "Two numbers"], ["coins", "Coins"], ["ages", "Ages"], ["plans", "Two plans that cost the same"], ["rect", "A rectangle"], ["mix", "A mix"]]
  };
  const DEFKIND = { 1:"sum", 2:"mix", 3:"mix", 4:"rec", 5:"mix" };

  function makeQ(tab, kind){
    for(let t = 0; t < 400; t++){ const q = makeQ1(tab, kind); if(q && okQ2(q)) return q; }
    return null;
  }
  function makeQ1(tab, kind){
    if(tab === 1){
      const k = kind === "mix" ? PICK(["sum", "twox", "yform"]) : kind;
      const X = RNG(1, 5), d = RNG(1, 4);
      let e1;
      if(k === "sum"){ const Y0 = X + d; e1 = sF(1, 1, X + Y0); }
      else if(k === "twox"){ const Y0 = X + d; e1 = sF(2, 1, 2 * X + Y0); }
      else { const m = PICK([2, 3]), Y0 = X + d, k0 = Y0 - m * X; if(k0 < -3) return null; e1 = yF(m, k0); }
      const Y = X + d, e2 = yF(1, d);
      const xs = [0, 1, 2, 3, 4, 5, 6];
      if(xs.some(x => { const y = yAt(e1, x); return y == null || y < (k === "yform" ? -3 : 0) || y > 20; })) return null;
      return { tab, kind:k, e1, e2, X:Q(X), Y:Q(Y), xs };
    }
    if(tab === 2){
      const k = kind === "mix" ? PICK(["y", "s", "one"]) : kind === "every" ? PICK(["y", "s", "one", "one", "none", "all", "est"]) : kind;
      const mode = S.set.ans === "pos" ? "pos" : "neg";
      if(k === "est"){
        for(let t = 0; t < 100; t++){
          const m1 = nzR(-2, 3), m2 = nzR(-3, 2), k1 = RNG(-3, 6), k2 = RNG(-3, 7);
          if(m1 === m2) continue;
          const X = Q(k2 - k1, m1 - m2); if(X.d === 1 || ![2, 3, 4, 5].includes(X.d)) continue;
          const Y = qa(qm(Q(m1), X), Q(k1));
          if(Math.abs(qv(X)) > 6 || Math.abs(qv(Y)) > 8) continue;
          return { tab, kind:k, e1:yF(m1, k1), e2:yF(m2, k2), X, Y };
        }
        return null;
      }
      const [X, Y] = solXY({ mode, hi:6, lo:4 });
      if(k === "y" || k === "none"){
        const a = yThrough(X, Y, [-3, -2, -1, 1, 2, 3], 7), b = yThrough(X, Y, [-3, -2, -1, 1, 2, 3], 7);
        if(!a || !b || a.m === b.m) return null;
        if(k === "none"){ const k2 = a.k + PICK([-5, -4, -3, 3, 4, 5]); if(Math.abs(k2) > 8) return null; return { tab, kind:k, e1:yF(a.m, a.k), e2:yF(a.m, k2), none:true }; }
        return { tab, kind:k, e1:yF(a.m, a.k), e2:yF(b.m, b.k), X:Q(X), Y:Q(Y) };
      }
      if(k === "s"){
        const a = sIntercepts(X, Y), b = sIntercepts(X, Y, (p, q2, r) => a && p * a.b === q2 * a.a);
        if(!a || !b) return null;
        return { tab, kind:k, e1:sF(a.a, a.b, a.c), e2:sF(b.a, b.b, b.c), X:Q(X), Y:Q(Y) };
      }
      if(k === "one"){
        const a = yThrough(X, Y, [-2, -1, 1, 2, 3], 7), b = sIntercepts(X, Y, (p, q2) => a && q2 * a.m === -p * 1 && false);
        if(!a || !b) return null;
        if(b.b !== 0 && -b.a / b.b === a.m) return null;
        return Math.random() < .5 ? { tab, kind:k, e1:yF(a.m, a.k), e2:sF(b.a, b.b, b.c), X:Q(X), Y:Q(Y) } : { tab, kind:k, e1:sF(b.a, b.b, b.c), e2:yF(a.m, a.k), X:Q(X), Y:Q(Y) };
      }
      if(k === "all"){
        const a = yThrough(X, Y, [-2, -1, 1, 2, 3], 6); if(!a) return null;
        const s = PICK([2, 3]);   /* ② is ① written another way, times s */
        return { tab, kind:k, e1:yF(a.m, a.k), e2:sF(-a.m * s, s, a.k * s), all:true };
      }
      return null;
    }
    if(tab === 3){
      const k = kind === "mix" ? PICK(["yy", "into", "brk", "subj"]) : kind;
      const frac = S.set.ans === "frac" && Math.random() < .6;
      let [X, Y] = solXY({ hi:8, lo:5 });
      if(k === "yy" && frac){ /* a fraction answer: two lines whose gradients differ by 2 or 3 */
        const m1 = PICK([-3, -2, -1, 1, 2, 3, 4]), dm = PICK([2, 3, -2, -3]), m2 = m1 - dm;
        if(m2 === 0 || Math.abs(m2) > 5) return null;
        const k1 = nzR(-6, 7), off = PICK([1, -1, 2, -2]); if(off % dm === 0) return null;
        const k2 = k1 + off, Xf = Q(k2 - k1, m1 - m2), Yf = qa(qm(Q(m1), Xf), Q(k1));
        if(Xf.d === 1 || Math.abs(qv(Yf)) > 12 || Yf.d > 3) return null;
        return { tab, kind:k, e1:yF(m1, k1), e2:yF(m2, k2), X:Xf, Y:Yf };
      }
      if(k === "yy"){
        const a = yThrough(X, Y, [-3, -2, -1, 1, 2, 3, 4], 12), b = yThrough(X, Y, [-3, -2, -1, 1, 2, 3, 4], 12);
        if(!a || !b || a.m === b.m) return null;
        return { tab, kind:k, e1:yF(a.m, a.k, a.m < 0 && a.k > 0 && Math.random() < .5), e2:yF(b.m, b.k, b.m < 0 && b.k > 0 && Math.random() < .5), X:Q(X), Y:Q(Y) };
      }
      if(k === "into"){
        const a = yThrough(X, Y, [-3, -2, -1, 1, 2, 3], 10), b = sThrough(X, Y, { am:5, bm:4, cmax:40, apos:true });
        if(!a || !b || Math.abs(b.b) === 1 || Math.abs(b.a) === 1) return null;
        if(b.a + b.b * a.m === 0) return null;
        if(frac){ /* a fraction answer: x = c/(a + bm) */
          const den = b.a + b.b * a.m, num = b.c - b.b * a.k + PICK([1, -1]);
          const Xf = Q(num, den); if(Xf.d === 1 || Xf.d > 4) return null;
          const Yf = qa(qm(Q(a.m), Xf), Q(a.k));
          return { tab, kind:k, e1:yF(a.m, a.k), e2:sF(b.a, b.b, num + b.b * a.k), X:Xf, Y:Yf };
        }
        return { tab, kind:k, e1:yF(a.m, a.k), e2:sF(b.a, b.b, b.c), X:Q(X), Y:Q(Y) };
      }
      if(k === "brk"){
        const m = PICK([2, 3, 4, -2, -3]), kk = X - m * Y; if(Math.abs(kk) > 12 || kk === 0) return null;
        const b = sThrough(X, Y, { am:5, bm:5, cmax:45, apos:true }); if(!b || b.a === 1 || b.a * m + b.b === 0) return null;
        return { tab, kind:k, e1:xF(m, kk), e2:sF(b.a, b.b, b.c), X:Q(X), Y:Q(Y) };
      }
      if(k === "subj"){
        const a2 = nzR(-4, 5), c2 = a2 * X + Y;          /* ② a2·x + y = c2: make y the subject */
        if(Math.abs(c2) > 20) return null;
        const b = sThrough(X, Y, { am:5, bm:5, cmax:40, apos:true }); if(!b || Math.abs(b.b) === 1 || b.a - b.b * a2 === 0) return null;
        const e2 = Math.random() < .5 ? sF(a2, 1, c2) : { L:[T2("y", 1), T2("x", a2)], R:[T2("n", c2)], f:"s", yx:true };
        return { tab, kind:k, e1:sF(b.a, b.b, b.c), e2, X:Q(X), Y:Q(Y) };
      }
      return null;
    }
    if(tab === 4){
      const k = kind === "mix" ? PICK(["sub", "add", "scale1", "scale2"]) : kind === "special" ? PICK(["none", "all"]) : kind;
      if(k === "rec"){ const r = receipts(); return { tab, kind:k, e1:r.e1, e2:r.e2, X:Q(r.X), Y:Q(r.Y), rec:r }; }
      let [X, Y] = solXY({ hi:8, lo:5 });
      const fr = S.set.ans === "frac" && Math.random() < .35;
      const mk = (a1, b1, a2, b2) => {
        if(a1 * b2 - a2 * b1 === 0) return null;
        if(fr){
          const c1 = a1 * X + b1 * Y, c2 = a2 * X + b2 * Y + PICK([1, -1]);
          const e1 = sF(a1, b1, c1), e2 = sF(a2, b2, c2), mt = meet(e1, e2);
          if(!mt.x || (mt.x.d === 1 && mt.y.d === 1) || mt.x.d > 6 || mt.y.d > 6) return null;
          return { tab, kind:k, e1, e2, X:mt.x, Y:mt.y };
        }
        const c1 = a1 * X + b1 * Y, c2 = a2 * X + b2 * Y;
        if(Math.abs(c1) > 60 || Math.abs(c2) > 60) return null;
        return { tab, kind:k, e1:sF(a1, b1, c1), e2:sF(a2, b2, c2), X:Q(X), Y:Q(Y) };
      };
      if(k === "sub"){ const a = RNG(1, 5), b1 = nzR(-5, 6), b2 = nzR(-5, 6); if(b1 === b2 || Math.abs(b1 - b2) < 1) return null; return Math.random() < .5 ? mk(a, b1, a, b2) : mk(b1, a, b2, a); }
      if(k === "add"){ const a = RNG(1, 5), b1 = nzR(-5, 6), b2 = nzR(-5, 6); if(b1 === -b2) return null; return Math.random() < .5 ? mk(b1, a, b2, -a) : mk(a, b1, -a, b2); }
      if(k === "scale1"){ const s = PICK([2, 3, 4]), a = RNG(1, 3), b1 = nzR(-4, 5), b2 = nzR(-4, 5); if(b1 === b2 * s || b1 === -b2 * s) return null; return Math.random() < .5 ? mk(a * s, b1, a, b2) : mk(b1, a * s, b2, a); }
      if(k === "scale2"){
        const p = PICK([[2, 3], [3, 2], [3, 4], [2, 5], [4, 3], [3, 5], [5, 2]]), b1 = nzR(-5, 5), b2 = nzR(-5, 5);
        if(Math.abs(b1) === Math.abs(b2)) return null;
        const q = mk(p[0], b1, p[1], b2); if(!q) return null;
        const A = abc(q.e1), B2 = abc(q.e2);
        if(gcd(Math.abs(A.b.n), Math.abs(B2.b.n)) > 1 && (Math.abs(A.b.n) % Math.abs(B2.b.n) === 0 || Math.abs(B2.b.n) % Math.abs(A.b.n) === 0)) return null;
        return q;
      }
      if(k === "none" || k === "all"){
        const a = RNG(1, 4), b = nzR(-4, 5), c = RNG(-12, 20), s = PICK([2, 3]);
        if(gcd(a, Math.abs(b)) !== 1) return null;
        const c2 = k === "all" ? c * s : c * s + PICK([-6, -4, -3, 3, 4, 5, 6]);
        return { tab, kind:k, e1:sF(a, b, c), e2:sF(a * s, b * s, c2), none:k === "none", all:k === "all" };
      }
      return null;
    }
    if(tab === 5){
      const k = kind === "mix" ? PICK(Object.keys(STORIES)) : kind;
      const st = STORIES[k](); if(!st) return null;
      return { tab, kind:k, e1:st.e1, e2:st.e2, X:Q(st.X), Y:Q(st.Y), st };
    }
    return null;
  }
  /* readable numbers: the answer really is where both lines meet */
  function okQ2(q){
    const m = meet(q.e1, q.e2);
    if(q.none) return !!m.none;
    if(q.all) return !!m.all;
    if(!m.x) return false;
    if(!qeq(m.x, q.X) || !qeq(m.y, q.Y)) return false;
    if(!at2(q.e1, q.X, q.Y) || !at2(q.e2, q.X, q.Y)) return false;
    return true;
  }


  /* =====================================================================
     THE STEPS (a quiz can cut from here)
     derive(q) -> { ST, WR }: ST[k] = { t, tip, m, dur, items (Map of plane sprites), view }; WR = the rows of the
     working, each with s = the step it appears at. Step 0 is the question card.
     Plane sprites (world coordinates; blended step to step):
       line { a, b, c, col, dr (0..1 drawn), lab (tokens) }   dot { x, y, r, col, lab }   pt { x, y, lab }
       mark { x, y, ok }   probe { x, e1, e2 }   drop { x, y }   pencil { t, e1, e2, s0, s1 }   bars { ph, rec }
     ===================================================================== */
  function mkB(){
    const st = [], rows = [], items = new Map(); let view = null, touched = new Set(), pg = 0;
    function snap(){
      const s = st[st.length - 1]; s.items = new Map();
      items.forEach((v, k) => { const o = Object.assign({}, v); if(!touched.has(k)){ delete o.dl; delete o.de; delete o.from; delete o.out; } s.items.set(k, o); });
      s.view = Object.assign({}, view);
    }
    const B = {
      st, rows, alt:false,
      set(it){ if(B.alt) return it; items.set(it.id, it); touched.add(it.id); return it; },
      get(id){ return items.get(id); },
      del(id){ if(!B.alt) items.delete(id); },
      view(v){ view = v; },
      step(o){ if(B.alt) return; if(st.length) snap(); st.push(Object.assign({ dur:1500, m:"", pg }, o)); touched = new Set(); },
      page(n){ pg = n; },
      row(r){ r.s = B.alt ? B.altS : st.length - 1; r.pg = pg; if(B.alt){ r.alt = true; if(!r.dl) r.dl = Math.min(.72, (B.altN = (B.altN || 0) + 1) * .035); } rows.push(r); return r; },
      done(){ snap(); return { ST:st, WR:rows, R:B.res || null }; }
    };
    return B;
  }
  const lineIt = (id, e, col, o) => Object.assign({ id, k:"line", ...abcF(e), col, dr:1, lab:e.tag ? [e.tag + " ", ...eq2K(e)] : eq2K(e) }, o || {});
  const TAG = ["", "①", "②", "③", "④"];
  const withTag = (e, i) => Object.assign(cloneE2(e), { tag:TAG[i] });
  /* the window on the plane: every point given, the origin, a margin; at least 8 squares each way */
  function fitView(pts, o){
    o = o || {};
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    pts.forEach(([x, y]) => { if(!isFinite(x) || !isFinite(y)) return; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    /* a margin round the lines, and room beyond 0 so the axis letters and the 0 have space */
    const px = Math.max(1, Math.ceil((x1 - x0) * .08)), py = Math.max(1, Math.ceil((y1 - y0) * .08));
    x0 = Math.floor(x0) - px; x1 = Math.ceil(x1) + px; y0 = Math.floor(y0) - py; y1 = Math.ceil(y1) + py;
    const mn = o.min || 8;
    while(x1 - x0 < mn){ if(x0 > -2) x0--; else x1++; if(x1 - x0 < mn) x1++; }
    while(y1 - y0 < mn){ if(y0 > -2) y0--; else y1++; if(y1 - y0 < mn) y1++; }
    return { x0, x1, y0, y1 };
  }
  /* where a line crosses the axes (when it does, inside a limit) */
  const ints = e => { const r = abcF(e), o = []; if(Math.abs(r.b) > 1e-9) o.push([0, r.c / r.b]); if(Math.abs(r.a) > 1e-9) o.push([r.c / r.a, 0]); return o; };

  /* ---------------- rows of the working ---------------- */
  /* one-letter lines (Keep It True terms), with the letter FMT.v; a bracket marked hl is drawn in the move's colour */
  function sideHL(ts){
    return ts.map((t, i) => {
      const s = i ? `<span class="op">${negT(t) ? "−" : "+"}</span>` : (negT(t) ? "−" : "");
      return s + (t.hl ? `<span class="sbx">${absTermH(t)}</span>` : absTermH(t));
    }).join("");
  }
  /* a two-letter equation as a row: term by term (ax + by = c) or left = right */
  function eqRow(B, e, cls, o){
    o = o || {};
    if(e.f === "s" && !e.yx && e.L.length <= 2 && e.L.every(t => t.v === "x" || t.v === "y") && e.R.length === 1 && e.R[0].v === "n"){
      const xt = e.L.find(t => t.v === "x"), yt = e.L.find(t => t.v === "y"), xi = e.L.indexOf(xt);
      return B.row({ t:"sys", tag:o.tag != null ? o.tag : e.tag || "", x:xt ? term2H(xt, true) : "", y:yt ? term2H(yt, !xt) : "", R:side2H(e.R), cls, mk:o.mk || "", e });
    }
    return B.row({ t:"one", tag:o.tag != null ? o.tag : e.tag || "", L:side2H(e.L), R:side2H(e.R), cls, mk:o.mk || "", e });
  }
  const noteRow = (B, h, cls) => B.row({ t:"note", h, cls:cls || "" });
  /* the numbers into an equation: 3(2) + 2(5) = 16, and what each side comes to */
  function chkH(e, X, Y){
    const l = valS2(e.L, X, Y), r = valS2(e.R, X, Y), ok = qeq(l, r);
    const one = ts => ts.length === 1 && ts[0].v === "n";
    const Ls = subS2H(e.L, X, Y), Rs = subS2H(e.R, X, Y), op = h => `<span class="op">${h}</span>`;
    const mk = ok ? ' <b class="okM">✓</b>' : ' <b class="noM">✗</b>';
    let h;
    if(one(e.R)) h = ok ? `${Ls}${op("=")}${numH(r)}` : `${Ls}${op("=")}${numH(l)}${op("≠")}${numH(r)}`;
    else if(one(e.L)) h = ok ? `${numH(l)}${op("=")}${Rs}` : `${Rs}${op("=")}${numH(r)}${op("≠")}${numH(l)}`;
    else if(e.L.length === 1 && e.L[0].v !== "n") h = ok ? `${Ls}${op("=")}${Rs}${op("=")}${numH(r)}` : `${Rs}${op("=")}${numH(r)}${op("≠")}${Ls}`;
    else h = `${Ls}${op("=")}${numH(l)}, &nbsp;${Rs}${op("=")}${numH(r)}`;
    return { h:h + mk, ok, l, r };
  }
  const subS2H2 = subS2H;

  /* solve a one-letter equation (Keep It True working), a step a move; the letter is v. Returns the answer. */
  function solveOne(B, eq, v, o){
    o = o || {};
    FMT.v = v;
    const P = pathOf(eq);
    const last = P.lines[P.lines.length - 1];
    const ss = solveSet(last), xval = ss.x;
    P.moves.forEach((mv, i) => {
      const a = P.lines[i], b = P.lines[i + 1];
      if(o.oneStep){ /* all the lines at once (finding the second letter) */ }
      else {
        const say = moveSay(mv);
        B.step({ t:say, tip:(o.tip && o.tip(mv, b, i)) || (isRewrite(mv) ? `${say}: the same equation, written another way.` : `${say}: the same to both sides, so it stays true.`), m:`${sideH(b.L)} = ${sideH(b.R)}`, dur:1300, kind:"move" });
        if(o.onStep) o.onStep(i, b, P);
      }
      FMT.v = v;
      const ch = [sideT(a.L) !== sideT(b.L), sideT(a.R) !== sideT(b.R)];
      B.row({ t:"pill", L:!isRewrite(mv) || ch[0] ? moveH(mv) : "", R:!isRewrite(mv) || ch[1] ? moveH(mv) : "", rw:isRewrite(mv), dl:o.oneStep ? i * .18 : 0 });
      B.row({ t:"one", L:sideH(b.L), R:sideH(b.R), cls:i === P.moves.length - 1 ? "res" : "", dl:o.oneStep ? i * .18 + .09 : 0 });
    });
    return xval;
  }

  /* ---------------- the methods: substitution and elimination ---------------- */
  /* which letter can be put in: an equation with a letter on its own (y = …, x = …) */
  function subPlan(q){
    const o1 = ownLetter(q.e1), o2 = ownLetter(q.e2);
    if(o1 && o2 && o1 === o2) return { k:"same", l:o1 };
    if(o1) return { k:"into", from:1, l:o1 };
    if(o2) return { k:"into", from:2, l:o2 };
    /* change the subject of an equation with 1 in front of a letter (y first) */
    for(const l of ["y", "x"]) for(const i of [2, 1]){
      const e = i === 1 ? q.e1 : q.e2, t = e.L.find(u => u.v === l);
      if(e.f === "s" && t && qeq(t.c, ONE) && e.L.length <= 2 && e.R.length === 1) return { k:"subj", from:i, l };
    }
    return null;
  }
  /* the other equation to find the second letter with: the one with that letter on its own, else the simpler */
  function backEq(q, want, avoid){
    const es = [[1, q.e1], [2, q.e2]].filter(p => p[0] !== avoid || true);
    const own = es.find(p => ownLetter(p[1]) === want);
    if(own) return own;
    const one = es.find(p => { const t = p[1].L.find(u => u.v === want); return t && Math.abs(qv(t.c)) === 1; });
    if(one) return one;
    return es[0];
  }
  function findOther(B, q, have, val, o){
    o = o || {};
    const want = other(have), [bi, be] = o.useEq || backEq(q, want);
    noteRow(B, `Put ${LV(have)} = ${numH(val)} into ${TAG[bi]} to find ${LV(want)}`, "put");
    FMT.v = want;
    const eq1 = subInto(be, have, { num:val });
    const P = pathOf(eq1);
    B.row({ t:"one", L:sideH(eq1.L), R:sideH(eq1.R), dl:0 });
    P.moves.forEach((mv, i) => {
      const a = P.lines[i], b = P.lines[i + 1];
      const ch = [sideT(a.L) !== sideT(b.L), sideT(a.R) !== sideT(b.R)];
      B.row({ t:"pill", L:!isRewrite(mv) || ch[0] ? moveH(mv) : "", R:!isRewrite(mv) || ch[1] ? moveH(mv) : "", rw:isRewrite(mv), dl:(i + 1) * .16 });
      B.row({ t:"one", L:sideH(b.L), R:sideH(b.R), cls:i === P.moves.length - 1 ? "res" : "", dl:(i + 1) * .16 + .08 });
    });
    const s = solveSet(P.lines[P.lines.length - 1]);
    return { v:s.x, eqi:bi };
  }
  /* substitution: the steps and the rows. Returns { x, y } (or { none } / { all }). */
  function bySub(B, q, o){
    o = o || {};
    const sp = subPlan(q);
    if(!sp) return null;
    let e1 = q.e1, e2 = q.e2, intoI, fromE, l = sp.l;
    if(sp.k === "subj"){
      const ei = sp.from, e = ei === 1 ? q.e1 : q.e2, P = subjectPath(e, l);
      B.step({ t:`Make ${LV(l)} the subject of ${TAG[ei]}`, tip:`${TAG[ei]} has one ${LV(l)} in it, so get ${LV(l)} on its own: then it can be put in place of ${LV(l)} in the other equation.`, m:eq2H(P.e), dur:1500, kind:"subj" });
      P.moves.forEach((mv, i) => {
        B.row({ t:"pill", L:itH(move2T(mv)), R:itH(move2T(mv)), dl:i * .3 });
        const ln = P.lines[i + 1];
        B.row({ t:"one", tag:i === P.moves.length - 1 ? TAG[ei] : "", L:side2H(ln.L), R:side2H(ln.R), dl:i * .3 + .15, cls:i === P.moves.length - 1 ? "e" + ei : "" });
      });
      if(ei === 1) e1 = P.e; else e2 = P.e;
      intoI = ei === 1 ? 2 : 1; fromE = ei === 1 ? e1 : e2;
      if(o.onSubj) o.onSubj(ei, P.e);
    } else if(sp.k === "into"){ intoI = sp.from === 1 ? 2 : 1; fromE = sp.from === 1 ? q.e1 : q.e2; }
    const ov = other(l);
    let eq1, title, tip, note;
    if(sp.k === "same"){
      const r1 = toOne(e1.R), r2 = toOne(e2.R);
      eq1 = { L:r1, R:r2 };
      title = `${LV(l)} is the same in both`;
      tip = `Both equations say what ${LV(l)} is. Where the lines meet, ${LV(l)} is the same in both, so the two right sides are equal.`;
      note = `${TAG[1]} and ${TAG[2]} both say what ${LV(l)} is, so`;
    } else {
      const into = intoI === 1 ? e1 : e2;
      const put = { terms:toOne(fromE.R) };
      eq1 = subInto(into, l, put);
      eq1.L.concat(eq1.R).forEach(t => { if(t.t === "b") t.hl = true; });
      const fi = intoI === 1 ? 2 : 1;
      title = `Put ${TAG[fi]} into ${TAG[intoI]}`;
      tip = `${TAG[fi]} says ${LV(l)} = ${side2H(fromE.R)}. Put that in place of ${LV(l)} in ${TAG[intoI]} (in brackets): now there is only one letter, ${LV(ov)}.`;
      note = `Put ${LV(l)} = ${side2H(fromE.R)} into ${TAG[intoI]}`;
    }
    FMT.v = ov;
    B.step({ t:title, tip, m:`${sideH(eq1.L)} = ${sideH(eq1.R)}`, dur:1700, kind:"subst" });
    noteRow(B, note, "put");
    B.row({ t:"one", L:sideHL(eq1.L), R:sideHL(eq1.R), cls:"key" });
    if(o.onSubst) o.onSubst(eq1, ov);
    const s1 = solveSet(eq1);
    if(s1.none || s1.all){
      B.step({ t:s1.none ? "Never true" : "Always true", tip:s1.none ? "Every letter has gone and what is left is false: no pair works for both. The lines are parallel." : "Every letter has gone and what is left is always true: every point on the line works for both.", dur:1400, kind:"special" });
      FMT.v = ov; const P = pathOf(eq1);
      P.lines.slice(1).forEach((b, i) => B.row({ t:"one", L:sideH(b.L), R:sideH(b.R), dl:i * .2 }));
      return s1.none ? { none:true } : { all:true };
    }
    const v1 = solveOne(B, eq1, ov, { onStep:o.onMove, tip:o.moveTip });
    if(o.onFirst) o.onFirst(ov, v1);
    /* the second letter */
    const useEq = sp.k === "same" ? [1, e1] : [intoI === 1 ? 2 : 1, fromE];
    B.step({ t:`Find ${LV(l)}`, tip:`Put ${LV(ov)} = ${numH(v1)} into ${TAG[useEq[0]]}${ownLetter(useEq[1]) === l ? `: it says what ${LV(l)} is` : ""}.`, m:`${LV(l)} = …`, dur:1700, kind:"find" });
    const r2 = findOther(B, q, ov, v1, { useEq });
    const ci = sp.k === "same" ? 2 : intoI;
    return ov === "x" ? { x:v1, y:r2.v, last:l, checkI:ci } : { x:r2.v, y:v1, last:l, checkI:ci };
  }
  /* elimination: which letter, and what to multiply each equation by */
  function elimPlan(q){
    const A = abc(q.e1), C = abc(q.e2), opts = [];
    [["x", A.a, C.a], ["y", A.b, C.b]].forEach(([l, p1, p2]) => {
      if(qz(p1) || qz(p2) || !isInt(p1) || !isInt(p2)) return;
      const a1 = p1.n, a2 = p2.n;
      if(a1 === a2) opts.push({ l, m1:1, m2:1, op:"−", cost:0 });
      else if(a1 === -a2) opts.push({ l, m1:1, m2:1, op:"+", cost:0 });
      else if(a1 % a2 === 0) opts.push({ l, m1:1, m2:Math.abs(a1 / a2), op:Math.sign(a1) === Math.sign(a2) ? "−" : "+", cost:1 + Math.abs(a1 / a2) / 10 });
      else if(a2 % a1 === 0) opts.push({ l, m1:Math.abs(a2 / a1), m2:1, op:Math.sign(a1) === Math.sign(a2) ? "−" : "+", cost:1 + Math.abs(a2 / a1) / 10 });
      else { const L = lcm(Math.abs(a1), Math.abs(a2)); opts.push({ l, m1:L / Math.abs(a1), m2:L / Math.abs(a2), op:Math.sign(a1) === Math.sign(a2) ? "−" : "+", cost:2 + L / 20 }); }
    });
    opts.sort((a, b) => a.cost - b.cost || (a.l === "x" ? -1 : 1));
    return opts[0] || null;
  }
  const scaleE = (e, m) => m === 1 ? e : { L:e.L.map(t => ({ v:t.v, c:qm(t.c, Q(m)) })), R:e.R.map(t => ({ v:t.v, c:qm(t.c, Q(m)) })), f:e.f };
  const combE = (e, f, op) => { /* e op f, both standard form */
    const s = op === "−" ? -1 : 1, A = abc(e), C = abc(f);
    return { a:qa(A.a, qm(Q(s), C.a)), b:qa(A.b, qm(Q(s), C.b)), c:qa(A.c, qm(Q(s), C.c)) };
  };
  /* ax + by = c with whole numbers */
  function stdOf(e){
    const r = abc(e); let d = lcm(lcm(r.a.d, r.b.d), r.c.d);
    let a = qv(r.a) * d, b = qv(r.b) * d, c = qv(r.c) * d;
    const g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1; a /= g; b /= g; c /= g;
    if(a < 0 || (a === 0 && b < 0)){ a = -a; b = -b; c = -c; }
    return sF(Math.round(a), Math.round(b), Math.round(c));
  }
  const isStd = e => e.f === "s" && !e.yx && e.R.length === 1 && e.R[0].v === "n" && e.L.every(t => t.v === "x" || t.v === "y");
  function byElim(B, q, o){
    o = o || {};
    if(!isStd(q.e1) || !isStd(q.e2)){
      const q2 = Object.assign({}, q, { e1:isStd(q.e1) ? q.e1 : Object.assign(stdOf(q.e1), { tag:"①" }), e2:isStd(q.e2) ? q.e2 : Object.assign(stdOf(q.e2), { tag:"②" }) });
      [[1, q.e1, q2.e1], [2, q.e2, q2.e2]].forEach(([i, e, s]) => { if(e !== s){ noteRow(B, `Write ${TAG[i]} as ${LV("a")}${LV("x")} + ${LV("b")}${LV("y")} = ${LV("c")}`, "put"); eqRow(B, s, "e" + i, { tag:TAG[i] }); } });
      q = q2;
    }
    const pl = elimPlan(q); if(!pl) return null;
    let E1 = q.e1, E2 = q.e2, n1 = 1, n2 = 2;
    const keep = other(pl.l);
    if(pl.m1 > 1 || pl.m2 > 1){
      const who = pl.m1 > 1 && pl.m2 > 1 ? "both" : pl.m1 > 1 ? "1" : "2";
      const coef = e => { const t = e.L.find(u => u.v === pl.l); return t ? Math.abs(qv(t.c)) : 0; };
      const target = coef(q.e1) * pl.m1;
      B.step({ t:who === "both" ? `Make the ${LV(pl.l)}’s match` : `Make the ${LV(pl.l)}’s match`, tip:who === "both" ? `Multiply ${TAG[1]} by ${pl.m1} and ${TAG[2]} by ${pl.m2}: then both have ${target}${LV(pl.l)}. Multiplying every term keeps each equation true: the same line.` : `Multiply ${TAG[who === "1" ? 1 : 2]} by ${who === "1" ? pl.m1 : pl.m2}: then both have ${target}${LV(pl.l)}. Every term is multiplied, so it is the same line.`, m:"", dur:1600, kind:"scale" });
      if(pl.m1 > 1){ E1 = Object.assign(scaleE(q.e1, pl.m1), { tag:"③" }); eqRow(B, E1, "sc", { tag:"③", mk:`<span class="pl">${TAG[1]} × ${pl.m1}</span>` }); n1 = 3; }
      if(pl.m2 > 1){ E2 = Object.assign(scaleE(q.e2, pl.m2), { tag:pl.m1 > 1 ? "④" : "③" }); eqRow(B, E2, "sc", { tag:E2.tag, mk:`<span class="pl">${TAG[2]} × ${pl.m2}</span>` }); n2 = pl.m1 > 1 ? 4 : 3; }
      if(o.onScale) o.onScale(pl);
    }
    /* take away or add: keep the remaining letter's number positive when taking away */
    let op = pl.op, first = E1, second = E2, fi = n1, si = n2;
    const R0 = combE(E1, E2, op);
    const kc = keep === "x" ? R0.a : R0.b;
    if(op === "−" && qv(kc) < 0){ first = E2; second = E1; fi = n2; si = n1; }
    const R = combE(first, second, op);
    const label = `${TAG[fi]} ${op} ${TAG[si]}`;
    const word = op === "−" ? `Take ${TAG[si]} from ${TAG[fi]}` : `Add ${TAG[fi]} and ${TAG[si]}`;
    B.step({ t:word, tip:op === "−" ? `Both have the same ${LV(pl.l)}-term, so taking one equation from the other takes ${LV(pl.l)} away. What is left is still true, because equal things were taken from equal things.` : `The ${LV(pl.l)}-terms are opposites, so adding the equations makes ${LV(pl.l)} disappear. Equal things added to equal things: still true.`, m:"", dur:1900, kind:"comb" });
    if(!(pl.m1 > 1 || pl.m2 > 1)){ /* show the two being combined, lined up */ }
    B.row({ t:"rule", op, mk:`<span class="pl">${label}</span>` });
    const keepT = { v:keep, c:keep === "x" ? R.a : R.b };
    const res = { L:nz2([keepT]), R:[T2("n", R.c)], f:"s" };
    const zeroOther = keep === "x" ? R.b : R.a;
    if(qz(keepT.c)){
      B.row({ t:"sys", tag:"", x:pl.l === "x" ? `<span class="gone">0</span>` : "", y:pl.l === "y" ? `<span class="gone">0</span>` : "", R:numH(R.c), cls:"res" });
      const none = !qz(R.c);
      B.step({ t:none ? "Never true" : "Always true", tip:none ? `Both letters have gone and 0 = ${numH(R.c)} is false: no pair works for both. The lines are parallel.` : "Both letters have gone and 0 = 0 is always true: every point on the line works. The two equations are the same line.", dur:1500, kind:"special" });
      noteRow(B, none ? `0 = ${numH(R.c)} is never true: <b>no solution</b> (parallel lines)` : "0 = 0 is always true: <b>infinitely many solutions</b> (the same line)", "spec");
      if(o.onComb) o.onComb(R, pl, keep);
      return none ? { none:true } : { all:true };
    }
    B.row({ t:"sys", tag:"", x:keep === "x" ? term2H(keepT, true) : "", y:keep === "y" ? term2H(keepT, true) : "", R:numH(R.c), cls:"res" });
    if(o.onComb) o.onComb(R, pl, keep, first, second, op);
    FMT.v = keep;
    const one = { L:[X(keepT.c)], R:[N(R.c)] };
    let v1;
    if(solved(one)) v1 = R.c;
    else v1 = solveOne(B, one, keep, { onStep:o.onMove });
    if(o.onFirst) o.onFirst(keep, v1);
    const want = pl.l, useEq = backEq(q, want);
    B.step({ t:`Find ${LV(want)}`, tip:`Put ${LV(keep)} = ${numH(v1)} into ${TAG[useEq[0]]} and solve for ${LV(want)}.`, m:"", dur:1700, kind:"find" });
    const r2 = findOther(B, q, keep, v1, { useEq });
    return keep === "x" ? { x:v1, y:r2.v, last:want, checkI:useEq[0] === 1 ? 2 : 1 } : { x:r2.v, y:v1, last:want, checkI:useEq[0] === 1 ? 2 : 1 };
  }
  /* the other method, written out small after "Many paths, one answer" */
  function altRows(B, q, method){
    B.alt = true; B.altS = B.st.length - 1; B.altN = 0;
    eqRow(B, withTag(q.e1, 1), "e1"); eqRow(B, withTag(q.e2, 2), "e2");
    const r = method === "elim" ? byElim(B, q) : bySub(B, q);
    B.alt = false;
    return r;
  }

  /* ---------------- the plane in each step ---------------- */
  const SOLVIEW = (q, extra) => {
    const pts = [[qv(q.X), qv(q.Y)]].concat(extra || []);
    [q.e1, q.e2].forEach(e => ints(e).forEach(p => { if(Math.abs(p[0]) <= 12 && Math.abs(p[1]) <= 12) pts.push(p); }));
    return fitView(pts);
  };
  function twoLines(B, q, o){
    o = o || {};
    const e1 = withTag(q.e1, 1), e2 = withTag(q.e2, 2);
    B.set(lineIt("l1", e1, "e1", { from:{ dr:0 }, de:.55 }));
    B.set(lineIt("l2", e2, "e2", { from:{ dr:0 }, dl:.3, de:.85 }));
    if(q.X && !o.noQ) B.set({ id:"pt", k:"pt", x:qv(q.X), y:qv(q.Y), lab:["(?, ?)"], q:1, dl:.75, from:{ r:0 } });
  }
  const showPt = (B, q, dl) => B.set({ id:"pt", k:"pt", x:qv(q.X), y:qv(q.Y), lab:ptK(q.X, q.Y), q:0, dl:dl || 0, from:{ r:0 } });

  /* ---------------- derive: every tab ---------------- */
  function derive(q){
    const B = mkB();
    const e1 = withTag(q.e1, 1), e2 = withTag(q.e2, 2);
    const vtab = q.tab;
    if(vtab === 1) return deriveT1(B, q, e1, e2);
    if(vtab === 2) return deriveT2(B, q, e1, e2);
    if(vtab === 5) return deriveT5(B, q, e1, e2);
    /* tabs 3 and 4 */
    B.view(q.none || q.all ? fitView([].concat(ints(q.e1), ints(q.e2)).filter(p => Math.abs(p[0]) < 14 && Math.abs(p[1]) < 14)) : SOLVIEW(q));
    B.step({ t:"The question", tip:"", m:"", dur:900, kind:"card" });
    if(q.rec) recSteps(B, q, e1, e2);
    else {
      B.step({ t:"Two equations, two lines", tip:"Each equation is a line of points that make it true. The pair that makes BOTH true is where the lines cross: algebra finds it exactly.", m:"", dur:1900, kind:"lines" });
      eqRow(B, e1, "e1"); eqRow(B, e2, "e2");
      twoLines(B, q, { noQ:q.none || q.all });
    }
    const hooks = {
      onSubst(eq1, ov){
        if(q.none || q.all) return;
        /* the probe: an upright line that shows the two lines' heights, closing at the answer */
        const V = SOLVIEW(q), h = ov === "y", X0 = qv(q.X), Y0 = qv(q.Y), A1 = abcF(q.e1), A2 = abcF(q.e2);
        const inV = (u, w) => h ? (u >= V.y0 + .5 && u <= V.y1 - .5 && w >= V.x0 + .3 && w <= V.x1 - .3) : (u >= V.x0 + .5 && u <= V.x1 - .5 && w >= V.y0 + .3 && w <= V.y1 - .3);
        const other2 = (L, u) => h ? (Math.abs(L.a) < 1e-12 ? null : (L.c - L.b * u) / L.a) : (Math.abs(L.b) < 1e-12 ? null : (L.c - L.a * u) / L.b);
        let at = (h ? Y0 : X0) - 3;
        for(const d of [-3, -2.5, -2, 3, 2.5, 2, -1.5, 1.5, -1, 1]){ const u = (h ? Y0 : X0) + d, w1 = other2(A1, u), w2 = other2(A2, u); if(Math.abs(u) > .3 && w1 != null && w2 != null && inV(u, w1) && inV(u, w2)){ at = u; break; } }
        B.set({ id:"probe", k:"probe", h:h ? 1 : 0, x:at, e1:abcF(q.e1), e2:abcF(q.e2), dl:.3, from:{ o:0 } });
      },
      onFirst(lt, v){
        const p = B.get("probe");
        if(p) B.set(Object.assign({}, p, { x:qv(v), dl:.25, de:.9 }));
      },
      onComb(R, pl, keep, first, second, op){
        if(!R || (qz(keep === "x" ? R.a : R.b) && !qz(R.c))){ return; }
        const A1 = abcF(first || q.e1);
        const kt = { v:keep, c:keep === "x" ? R.a : R.b };
        B.set({ id:"lc", k:"line", a:qv(R.a), b:qv(R.b), c:qv(R.c), col:"mv", dr:1, lab:[...side2K([kt]), " = ", ...numK(R.c)],
          from:{ a:A1.a, b:A1.b, c:A1.c, dr:1, o:0 }, dl:.3, de:1 });
      }
    };
    const methodTab = q.tab === 3 ? "sub" : "elim";
    let r;
    if(q.rec){ hooks.onComb = hooks.onComb; r = byElim(B, q, hooks); }
    else r = methodTab === "sub" ? bySub(B, q, hooks) : byElim(B, q, hooks);
    if(!r) return null;
    B.res = r;
    if(r.none || r.all){
      B.set(lineIt("l2", e2, "e2", { dr:1 }));
      return B.done();
    }
    /* the point, the check and the answer (the probe and the combined line go at the next step) */
    const tidy = () => { B.del("probe"); B.del("lc"); };
    if(S.set.chk){
      const ci = r.checkI || (r.last ? 0 : 2);
      const ce = ci === 1 ? e1 : ci === 2 ? e2 : null;
      const chkE = ce || e2;
      const tg = chkE === e1 ? "①" : "②";
      B.step({ t:"Still true?", tip:`Put both numbers into ${tg}, the equation not used to find ${LV(r.last || "y")}: it must be true there too.`, m:"", dur:1300, kind:"check" });
      tidy();
      const c = chkH(chkE, q.X, q.Y);
      B.row({ t:"chk", tag:tg, h:c.h });
    }
    B.step({ t:"The point where they cross", tip:`${LV("x")} = ${numH(q.X)} and ${LV("y")} = ${numH(q.Y)} make both equations true: the point ${ptH(q.X, q.Y)} is on both lines, where they cross.`, m:`${LV("x")} = ${numH(q.X)}, ${LV("y")} = ${numH(q.Y)}`, dur:1600, kind:"point" });
    tidy();
    B.row({ t:"ans", h:`${LV("x")} = ${numH(q.X)}, &nbsp;${LV("y")} = ${numH(q.Y)}<span class="ansP">the point ${ptH(q.X, q.Y)}</span>` });
    showPt(B, q, .1);
    B.set({ id:"drop", k:"drop", x:qv(q.X), y:qv(q.Y), dl:.4, from:{ o:0 } });
    if(S.set.why && methodTab === "elim"){
      B.step({ t:"Why elimination works", tip:"Add or take any multiple of one equation from the other and you get another line through the same point. Elimination picks the one that is flat or upright.", m:"", dur:3600, kind:"why" });
      B.set({ id:"pencil", k:"pencil", t:1, e1:abcF(q.e1), e2:abcF(q.e2), from:{ t:0 } });
    }
    if(S.set.paths && !q.rec){
      const otherM = methodTab === "sub" ? "elim" : "sub";
      const can = otherM === "sub" ? !!subPlan(q) : !!elimPlan(q);
      if(can){
        B.page(1);
        B.step({ t:"Many paths, one answer", tip:otherM === "elim" ? "The same two equations by elimination: a different path, the same point." : "The same two equations by substitution: a different path, the same point.", m:"", dur:1800, kind:"paths" });
        B.del("pencil");
        noteRow(B, otherM === "elim" ? "Another way: elimination" : "Another way: substitution", "altH");
        altRows(B, q, otherM);
      }
    }
    return B.done();
  }

  /* tab 1: many answers */
  function deriveT1(B, q, e1, e2){
    const xs = q.xs, X = qv(q.X), Y = qv(q.Y);
    const y1 = x => yAt(q.e1, x), y2 = x => yAt(q.e2, x);
    const pts = xs.map(x => [x, y1(x)]).concat(xs.map(x => [x, y2(x)]));
    const tryX = xs.find(x => x !== X && x >= 1 && x !== X + 1) ?? xs[1];
    const off = [tryX + 1, y1(tryX + 1) + PICK([2, 3])];
    B.view(fitView(pts.concat([off]), { min:10 }));
    B.step({ t:"The question", tip:"", m:"", dur:900, kind:"card" });
    /* the table: x, then y for ① and y for ② */
    const tb = { t:"htab", cols:xs.map(x => ({ x })), rows:[] };
    B.step({ t:"Try a pair", tip:`Choose ${LV("x")} = ${tryX}. Then ${LV("y")} must be ${y1(tryX)} to make ${TAG[1]} true: ${chkPlain(q.e1, tryX, y1(tryX))}. So ${ptH(Q(tryX), Q(y1(tryX)))} is an answer.`, m:ptH(Q(tryX), Q(y1(tryX))), dur:1500, kind:"try" });
    eqRow(B, e1, "e1");
    B.row(tb);
    tb.s = B.st.length - 1;
    tb.rows.push({ lab:LV("x"), cells:xs.map(x => ({ h:String(x), s:x === tryX ? tb.s : tb.s + 2 })) });
    tb.rows.push({ lab:`${LV("y")} <small>${TAG[1]}</small>`, col:"e1", cells:xs.map(x => ({ h:numH(Q(y1(x))), s:x === tryX ? tb.s : tb.s + 2 })) });
    B.set({ id:"d1_" + tryX, k:"dot", x:tryX, y:y1(tryX), col:"e1", r:1, lab:ptK(Q(tryX), Q(y1(tryX))), from:{ r:0 } });
    B.step({ t:"A pair that doesn't work", tip:`Try ${ptH(Q(off[0]), Q(off[1]))}: ${chkPlain(q.e1, off[0], off[1])}. Not true, so ${ptH(Q(off[0]), Q(off[1]))} is not an answer.`, m:"", dur:1400, kind:"miss" });
    B.set({ id:"miss", k:"mark", x:off[0], y:off[1], ok:0, lab:ptK(Q(off[0]), Q(off[1])), from:{ r:0 } });
    B.row({ t:"chk", tag:"", h:`${ptH(Q(off[0]), Q(off[1]))}: ${chkH(q.e1, Q(off[0]), Q(off[1])).h}` });
    B.step({ t:"More pairs", tip:`Every ${LV("x")} has a ${LV("y")} that makes ${TAG[1]} true. Put them in a table and plot them.`, m:"", dur:2200, kind:"more" });
    B.set(Object.assign({}, B.get("miss"), { o:.35 }));
    xs.forEach((x, i) => { if(x !== tryX) B.set({ id:"d1_" + x, k:"dot", x, y:y1(x), col:"e1", r:1, dl:.1 + i * .1, de:.3 + i * .1, from:{ r:0 } }); else B.set(Object.assign({}, B.get("d1_" + x), { lab:null })); });
    B.step({ t:"They line up", tip:`The points make a straight line. Every point ON the line makes ${TAG[1]} true, and no point off it does: the line is all of ${TAG[1]}'s answers.`, m:"", dur:1700, kind:"line" });
    B.set(lineIt("l1", e1, "e1", { from:{ dr:0 } }));
    /* between the dots: a half and a negative */
    const hx = xs[Math.min(3, xs.length - 1)] - .5, nx = -1;
    FMT.dec = true;
    const hy = y1(hx), ny = y1(nx);
    B.step({ t:"Not just whole numbers", tip:`Points between the dots work too: ${ptH(Q(hx * 2, 2), Q(Math.round(hy * 2), 2))}, and points past the table: ${ptH(Q(nx), Q(ny))}. The pairs that make ${TAG[1]} true never run out.`, m:"", dur:1500, kind:"between" });
    B.set({ id:"dh", k:"dot", x:hx, y:hy, col:"e1", r:.8, lab:ptK(Q(hx * 2, 2), Q(Math.round(hy * 2), 2)), from:{ r:0 } });
    B.set({ id:"dn", k:"dot", x:nx, y:ny, col:"e1", r:.8, lab:ptK(Q(nx), Q(ny)), dl:.35, from:{ r:0 } });
    B.row({ t:"chk", tag:"", h:`${ptH(Q(hx * 2, 2), Q(Math.round(hy * 2), 2))}: ${chkH(q.e1, Q(hx * 2, 2), Q(Math.round(hy * 2), 2)).h}` });
    B.row({ t:"chk", tag:"", h:`${ptH(Q(nx), Q(ny))}: ${chkH(q.e1, Q(nx), Q(ny)).h}` });
    FMT.dec = false;
    B.step({ t:"A second fact", tip:`Now the pair must also make ${TAG[2]} true. Its own table, its own points, its own line.`, m:eq2H(e2), dur:2300, kind:"second" });
    B.set(Object.assign({}, B.get("dh"), { o:0 })); B.set(Object.assign({}, B.get("dn"), { o:0 }));
    eqRow(B, e2, "e2");
    tb.rows.push({ lab:`${LV("y")} <small>${TAG[2]}</small>`, col:"e2", cells:xs.map(x => ({ h:numH(Q(y2(x))), s:B.st.length - 1 })) });
    xs.forEach((x, i) => B.set({ id:"d2_" + x, k:"dot", x, y:y2(x), col:"e2", r:1, dl:.05 + i * .07, de:.2 + i * .07, from:{ r:0 } }));
    B.set(lineIt("l2", e2, "e2", { from:{ dr:0 }, dl:.6 }));
    B.step({ t:"Which pair works for both?", tip:`Look down the table: only ${LV("x")} = ${X} gives the same ${LV("y")} in both rows. ${ptH(q.X, q.Y)} makes both true, and it is where the two lines cross.`, m:ptH(q.X, q.Y), dur:1600, kind:"both" });
    tb.hl = { x:X, s:B.st.length - 1 };
    showPt(B, q, .25);
    if(S.set.chk){
      B.step({ t:"Still true?", tip:`Put ${ptH(q.X, q.Y)} into both: both true. Two straight lines that are not parallel cross only once, so this is the only pair.`, m:"", dur:1300, kind:"check" });
      B.row({ t:"chk", tag:"①", h:chkH(e1, q.X, q.Y).h });
      B.row({ t:"chk", tag:"②", h:chkH(e2, q.X, q.Y).h });
    }
    B.row({ t:"ans", h:`${LV("x")} = ${numH(q.X)}, &nbsp;${LV("y")} = ${numH(q.Y)}<span class="ansP">the point ${ptH(q.X, q.Y)}</span>` });
    B.set({ id:"drop", k:"drop", x:X, y:Y, dl:.3, from:{ o:0 } });
    return B.done();
  }
  /* the words of a check, plain: 2 + 8 = 10 */
  function chkPlain(e, X, Y){
    X = qOf(X); Y = qOf(Y);
    const l = valS2(e.L, X, Y), r = valS2(e.R, X, Y), ok = qeq(l, r);
    if(e.R.length === 1 && e.R[0].v === "n") return `${side2H(e.L)} = ${subS2H(e.L, X, Y)} = ${numH(l)}${ok ? " ✓" : `, not ${numH(r)}`}`;
    if(e.L.length === 1 && e.L[0].v !== "n"){ const lv = e.L[0].v; return `${side2H(e.R)} = ${subS2H(e.R, X, Y)} = ${numH(r)}${ok ? ` = ${LV(lv)} ✓` : `, not ${numH(l)}`}`; }
    return `${subS2H(e.L, X, Y)} = ${numH(l)} and ${subS2H(e.R, X, Y)} = ${numH(r)}${ok ? " ✓" : " ✗"}`;
  }

  /* tab 2: graphically */
  function drawPts(e){
    const r = abcF(e);
    if(e.f === "y"){ const m = -r.a / r.b, k = r.c / r.b; return { xs:[0, 1, 2], ys:[k, k + m, k + 2 * m], how:"table" }; }
    return { xs:[0, r.c / r.a], ys:[r.c / r.b, 0], how:"axes" };
  }
  function deriveT2(B, q, e1, e2){
    const d1 = drawPts(q.e1), d2 = drawPts(q.e2);
    const pts = [];
    [d1, d2].forEach(d => d.xs.forEach((x, i) => pts.push([x, d.ys[i]])));
    if(q.X) pts.push([qv(q.X), qv(q.Y)]);
    const V0 = fitView(pts, { min:9 });
    B.view(V0);
    B.step({ t:"The question", tip:"", m:"", dur:900, kind:"card" });
    const drawOne = (e, d, i) => {
      const col = "e" + i, tg = TAG[i];
      B.step({ t:`Draw ${tg}`, tip:d.how === "table" ? `${tg} is ${LV("y")} = …: make a table. ${LV("x")} = 0, 1, 2 give three points; a ruler through them gives the line.` : `${tg} is in the form ${LV("a")}${LV("x")} + ${LV("b")}${LV("y")} = ${LV("c")}: find where it crosses the axes. Put ${LV("x")} = 0 to find ${LV("y")}, and ${LV("y")} = 0 to find ${LV("x")}.`, m:eq2H(e), dur:2400, kind:"draw" });
      eqRow(B, e, col);
      const tb = { t:"htab", small:true, cols:d.xs.map(x => ({ x })), rows:[], col };
      B.row(tb); tb.s = B.st.length - 1;
      tb.rows.push({ lab:LV("x"), cells:d.xs.map((x, j) => ({ h:numH(qOf(x)), s:tb.s, dl:j * .12 })) });
      tb.rows.push({ lab:LV("y"), col, cells:d.ys.map((y, j) => ({ h:numH(qOf(y)), s:tb.s, dl:j * .12 + .06 })) });
      d.xs.forEach((x, j) => B.set({ id:`p${i}_${j}`, k:"dot", x, y:d.ys[j], col, r:.85, dl:.15 + j * .12, de:.35 + j * .12, from:{ r:0 } }));
      B.set(lineIt("l" + i, e, col, { from:{ dr:0 }, dl:.55, de:1 }));
    };
    drawOne(e1, d1, 1);
    drawOne(e2, d2, 2);
    const fadeDots = () => { [d1, d2].forEach((d, ii) => d.xs.forEach((x, j) => { const it = B.get(`p${ii + 1}_${j}`); if(it) B.set(Object.assign({}, it, { o:.5 })); })); };
    if(q.none){
      const r = abcF(q.e1), m = -r.a / r.b;
      B.step({ t:"They never cross", tip:`Both lines have gradient ${fmtNum(m)}: the same steepness, but different ${LV("y")}-intercepts. Parallel lines never meet, so no pair makes both true: <b>no solution</b>.`, m:"No solution", dur:1600, kind:"none" });
      fadeDots();
      noteRow(B, `Same gradient (${fmtNum(m)}), different ${LV("y")}-intercepts: parallel. <b>No solution.</b>`, "spec");
      B.set({ id:"grad", k:"grad", e1:abcF(q.e1), e2:abcF(q.e2), from:{ o:0 } });
      return B.done();
    }
    if(q.all){
      B.step({ t:"The same line", tip:`${TAG[2]} lies exactly on ${TAG[1]}: it is ${TAG[1]} written another way. Every point on the line makes both true: <b>infinitely many solutions</b>.`, m:"Infinitely many", dur:1600, kind:"all" });
      fadeDots();
      const k = Math.round(qv(abc(q.e2).b) / qv(abc(q.e1).b) * 100) / 100;
      noteRow(B, `${TAG[2]} is ${TAG[1]} rearranged and multiplied by ${fmtNum(Math.abs(k))}: the same line. <b>Infinitely many solutions.</b>`, "spec");
      return B.done();
    }
    if(q.kind === "est"){
      const X = qv(q.X), Y = qv(q.Y);
      const dS = (v, n) => { const r = Math.round(v * n) / n; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
      const estT = n => `(${dS(X, n)}, ${dS(Y, n)})`;
      B.step({ t:"Where do they cross?", tip:`Zoom in: the crossing is not on a grid point. From the graph it is about ${estT(10)}: an estimate.`, m:`about ${estT(10)}`, dur:2200, kind:"zoom" });
      fadeDots();
      B.view({ x0:Math.floor(X) - 1, x1:Math.floor(X) + 2, y0:Math.floor(Y) - 1, y1:Math.floor(Y) + 2, fine:true });
      B.set({ id:"pt", k:"pt", x:X, y:Y, lab:["about " + estT(10)], q:0, dl:.6, from:{ r:0 } });
      noteRow(B, `From the graph: about ${estT(10)}`, "put");
      B.step({ t:"Exactly, with algebra", tip:`The graph can only estimate. Both say what ${LV("y")} is, so make them equal and solve: the exact answer is ${ptH(q.X, q.Y)}.`, m:ptH(q.X, q.Y), dur:2000, kind:"exact" });
      B.view(V0);
      const ex = { L:toOne(q.e1.R), R:toOne(q.e2.R) };
      FMT.v = "x";
      noteRow(B, `Exactly: ${LV("y")} is the same in both`, "put");
      B.row({ t:"one", L:sideH(ex.L), R:sideH(ex.R), dl:.05 });
      const P = pathOf(ex);
      P.moves.forEach((mv, i) => { const b = P.lines[i + 1]; B.row({ t:"one", L:sideH(b.L), R:sideH(b.R), dl:.1 + i * .12, cls:i === P.moves.length - 1 ? "res" : "" }); });
      B.row({ t:"one", L:LV("y"), R:numH(q.Y), dl:.6, cls:"res" });
      B.set({ id:"pt", k:"pt", x:X, y:Y, lab:ptK(q.X, q.Y), q:0, dl:.5 });
      B.row({ t:"ans", h:`${LV("x")} = ${numH(q.X)}, &nbsp;${LV("y")} = ${numH(q.Y)}<span class="ansP">about ${estT(100)}</span>` });
      return B.done();
    }
    B.step({ t:"Read where they cross", tip:`The lines cross at ${ptH(q.X, q.Y)}: read down to the ${LV("x")}-axis and across to the ${LV("y")}-axis. That point is on both lines, so it makes both equations true.`, m:ptH(q.X, q.Y), dur:1600, kind:"read" });
    fadeDots();
    showPt(B, q, .15);
    B.set({ id:"drop", k:"drop", x:qv(q.X), y:qv(q.Y), dl:.35, from:{ o:0 } });
    B.row({ t:"ans", h:`${LV("x")} = ${numH(q.X)}, &nbsp;${LV("y")} = ${numH(q.Y)}<span class="ansP">the point ${ptH(q.X, q.Y)}</span>` });
    if(S.set.chk){
      B.step({ t:"Still true?", tip:"A point read from a graph could be a little out. Put it into both equations to be sure.", m:"", dur:1300, kind:"check" });
      B.row({ t:"chk", tag:"①", h:chkH(e1, q.X, q.Y).h });
      B.row({ t:"chk", tag:"②", h:chkH(e2, q.X, q.Y).h });
    }
    return B.done();
  }
  const qOf = v => { for(const d of [1, 2, 3, 4, 5, 10, 100]){ const n = Math.round(v * d); if(Math.abs(n / d - v) < 1e-9) return Q(n, d); } return Q(Math.round(v * 100), 100); };
  const fmtNum = v => numH(qOf(v));

  /* tab 4: the receipts first */
  function recSteps(B, q, e1, e2){
    const r = q.rec, it = r.it;
    const nm = (n, s) => `${n} ${n === 1 ? it[s] : it[s + 1]}`;
    B.set({ id:"bars", k:"bars", rec:r, ph:1, o:1, from:{ o:0 } });
    B.step({ t:"The receipts as bars", tip:`Each ${it[0]} is the same price, and so is each ${it[2]}. Draw each receipt as a bar.`, m:"", dur:1700, kind:"bars" });
    B.set({ id:"bars", k:"bars", rec:r, ph:1, o:1, from:{ o:0, ph:0 } });
    noteRow(B, `Receipt ①: ${nm(r.a, 0)} and ${nm(r.b1, 2)}: $${r.c1}`, "e1");
    noteRow(B, `Receipt ②: ${nm(r.a, 0)} and ${nm(r.b2, 2)}: $${r.c2}`, "e2");
    const dd = r.b1 - r.b2, ext = dd === 1 ? `the extra ${it[2]}` : `the extra ${nm(dd, 2)}`;
    B.step({ t:"Line them up", tip:`Both receipts have ${nm(r.a, 0)}. The difference is ${ext}: $${r.c1} − $${r.c2} = $${r.c1 - r.c2}.`, m:`${dd === 1 ? "one " + it[2] : nm(dd, 2)} = $${r.c1 - r.c2}`, dur:1800, kind:"diff" });
    B.set({ id:"bars", k:"bars", rec:r, ph:2, o:1 });
    noteRow(B, `${cap2(ext)} ${dd === 1 ? "costs" : "cost"} $${r.c1} − $${r.c2} = $${r.c1 - r.c2}`);
    B.step({ t:`One ${it[2]}`, tip:dd === 1 ? `So one ${it[2]} costs $${r.Y}.` : `${nm(dd, 2)} cost $${r.c1 - r.c2}, so one ${it[2]} costs $${r.c1 - r.c2} ÷ ${dd} = $${r.Y}.`, m:`one ${it[2]} = $${r.Y}`, dur:1500, kind:"one" });
    B.set({ id:"bars", k:"bars", rec:r, ph:3, o:1 });
    if(r.b1 - r.b2 > 1) noteRow(B, `One ${it[2]}: $${r.c1 - r.c2} ÷ ${r.b1 - r.b2} = $${r.Y}`);
    else noteRow(B, `One ${it[2]}: $${r.Y}`);
    B.step({ t:`The ${it[1]}`, tip:`Receipt ②: ${nm(r.a, 0)} + $${r.Y * r.b2} = $${r.c2}, so ${nm(r.a, 0)} cost $${r.c2 - r.Y * r.b2}${r.a > 1 ? ` and one ${it[0]} costs $${r.X}` : ""}.`, m:`one ${it[0]} = $${r.X}`, dur:1600, kind:"two" });
    B.set({ id:"bars", k:"bars", rec:r, ph:4, o:1 });
    noteRow(B, `${cap2(nm(r.a, 0))}: $${r.c2} − $${r.Y * r.b2} = $${r.c2 - r.Y * r.b2}${r.a > 1 ? `, so one ${it[0]} is $${r.X}` : ""}`);
    B.page(1);
    B.step({ t:"The same with letters", tip:`Let ${LV("x")} be the price of a ${it[0]} and ${LV("y")} the price of a ${it[2]}. The receipts are two equations, and the bars' working is elimination: take one from the other.`, m:"", dur:1900, kind:"letters" });
    B.set({ id:"bars", k:"bars", rec:r, ph:4, o:0 });
    noteRow(B, `Let ${LV("x")} = the price of a ${it[0]}, &nbsp;${LV("y")} = the price of a ${it[2]}`, "let");
    eqRow(B, e1, "e1"); eqRow(B, e2, "e2");
    twoLines(B, q);
  }

  /* tab 5: word problems */
  function deriveT5(B, q, e1, e2){
    const st = q.st;
    const X = qv(q.X), Y = qv(q.Y);
    const pts = [[X, Y]].concat(ints(q.e1), ints(q.e2)).filter(p => p[0] >= -1e-9 && p[1] >= -1e-9);
    let x1 = Math.max(...pts.map(p => p[0])) * 1.25, y1 = Math.max(...pts.map(p => p[1])) * 1.2;
    x1 = Math.max(x1, X * 1.6, 5); y1 = Math.max(y1, Y * 1.6, 5);
    B.view({ x0:0, x1:Math.min(x1, X * 2.2 + 4), y0:0, y1:Math.min(y1, Y * 2.2 + 4), free:true, ax:st.ax });
    B.step({ t:"The question", tip:"", m:"", dur:900, kind:"card" });
    B.row({ t:"story", parts:st.storyParts });
    B.step({ t:"Let x and y be …", tip:`Two things are unknown, so two letters: let ${LV("x")} be ${st.let[0]} and ${LV("y")} be ${st.let[1]}.`, m:"", dur:1400, kind:"let" });
    noteRow(B, `Let ${LV("x")} = ${st.let[0]}, &nbsp;${LV("y")} = ${st.let[1]}`, "let");
    B.step({ t:"The first fact", tip:`“${st.s1}” gives ${TAG[1]}. It is a line: every pair that fits this fact.`, m:eq2H(e1), dur:1700, kind:"fact1", hi:1 });
    eqRow(B, e1, "e1");
    B.set(lineIt("l1", e1, "e1", { from:{ dr:0 } }));
    B.step({ t:"The second fact", tip:`“${st.s2}” gives ${TAG[2]}: another line. The answer fits both facts: where the lines cross.`, m:eq2H(e2), dur:1700, kind:"fact2", hi:3 });
    eqRow(B, e2, "e2");
    B.set(lineIt("l2", e2, "e2", { from:{ dr:0 } }));
    B.set({ id:"pt", k:"pt", x:X, y:Y, lab:["(?, ?)"], q:1, dl:.7, from:{ r:0 } });
    const sp = subPlan(q), pl = elimPlan(q);
    const method = st.method === "sub" && sp ? "sub" : pl ? "elim" : "sub";
    const why = method === "sub" ? (sp.k === "same" ? `Both equations say what ${LV(sp.l)} is: make them equal (substitution).` : `${TAG[sp.from]} says what ${LV(sp.l)} is: put it into the other one (substitution).`) :
      pl.m1 === 1 && pl.m2 === 1 ? `Both have the same number of ${LV(pl.l)}’s${pl.op === "+" ? " with opposite signs: add them" : ": take one from the other"} (elimination).` : `Multiply so the ${LV(pl.l)}’s match, then eliminate (elimination).`;
    B.step({ t:"Choose a method", tip:why, m:method === "sub" ? "Substitution" : "Elimination", dur:1200, kind:"method" });
    noteRow(B, method === "sub" ? "Substitution" : "Elimination", "meth");
    const r = method === "sub" ? bySub(B, q, {}) : byElim(B, q, {});
    if(!r) return null;
    B.res = r;
    B.step({ t:"Answer in words", tip:`${st.ans}. The point ${ptH(q.X, q.Y)} is where the two lines cross.`, m:st.ans, dur:1500, kind:"point" });
    B.row({ t:"ans", h:`${st.ans}<span class="ansP">${LV("x")} = ${numH(q.X)}, ${LV("y")} = ${numH(q.Y)}</span>` });
    showPt(B, q, .1);
    B.set({ id:"drop", k:"drop", x:X, y:Y, dl:.35, from:{ o:0 } });
    if(S.set.chk){
      B.step({ t:"Still true? In the story", tip:"Check the answer against the words, not just the equations: a slip in writing an equation would not show up otherwise.", m:"", dur:1400, kind:"check" });
      st.check.forEach(c => B.row({ t:"chk", tag:"", h:c.replace(/✓/, '<b class="okM">✓</b>') }));
    }
    return B.done();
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
     A line's a, b, c are blended too: from one line to a combination of two lines through the same point, every
     line in between goes through that point (the pencil of lines).
     ===================================================================== */
  let G = null;
  const COL = { e1:"#1d4ed8", e2:"#15803d", mv:"#7c3aed", mis:"#dc2626" };
  const COLF = { e1:"#dbeafe", e2:"#dcfce7", mv:"#ede9fe", mis:"#fee2e2" };
  const INK = "#0f172a", MUTED = "#64748b", SOFT = "#94a3b8", GRID = "#e2e8f0", GRIDM = "#f1f5f9", AXIS = "#334155", PT = "#7c3aed";
  const NUMK = ["x", "y", "a", "b", "c", "dr", "r", "o", "t", "ph"];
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
    const padL = fs * (V.free ? 4.4 : 2.3), padB = fs * (V.free ? 3.4 : 1.9), padT = fs * .9, padR = fs * 1.1;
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
    const bars = sp.find(s => s.k === "bars");
    const planeO = bars ? 1 - (bars.o == null ? 1 : bars.o) : 1;
    const F = frameOf(V); G.F = F;
    const gP = E("g", { opacity:planeO.toFixed(3) }, svg);
    if(planeO > .01){
      drawGrid(gP, F);
      const gL = E("g", {}, gP), gD = E("g", {}, gP), gT = E("g", {}, gP);
      E("clipPath", { id:"pclip" }, gP).appendChild(E("rect", { x:F.L, y:F.T, width:F.R - F.L, height:F.Bt - F.T }));
      gL.setAttribute("clip-path", "url(#pclip)");
      /* the pencil and the probe sit under the lines */
      sp.filter(s => s.k === "pencil").forEach(s => drawPencil(gL, F, s));
      sp.filter(s => s.k === "grad").forEach(s => drawGrad(gL, gT, F, s));
      const lines = sp.filter(s => s.k === "line");
      lines.forEach(s => drawLine(gL, F, s));
      sp.filter(s => s.k === "drop").forEach(s => drawDrop(gL, gT, F, s));
      sp.filter(s => s.k === "probe").forEach(s => drawProbe(gL, gT, F, s));
      sp.filter(s => s.k === "dot").forEach(s => drawDot(gD, F, s));
      sp.filter(s => s.k === "mark").forEach(s => drawMark(gD, gT, F, s));
      const pt = sp.find(s => s.k === "pt");
      if(pt) drawPt(gD, gT, F, pt, lines);
      sp.filter(s => s.k === "dot" && s.lab).forEach(s => dotLab(gT, F, s, lines));
      lines.forEach(s => lineLab(gT, F, s, lines));
      if(S.test) drawTest(gT, F);
    }
    if(bars && bars.o > .01) drawBars(svg, bars);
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
  function drawLine(g, F, s){
    const cl = clipLine(F, s.a, s.b, s.c, 0);
    if(!cl || s.o < .01) return;
    const [A, B2] = cl, dr = clamp(s.dr == null ? 1 : s.dr, 0, 1);
    const x2 = lerp(A[0], B2[0], dr), y2 = lerp(A[1], B2[1], dr);
    const w = G.fs * (s.col === "mv" ? .24 : .27);
    E("line", { x1:F.X(A[0]).toFixed(1), y1:F.Y(A[1]).toFixed(1), x2:F.X(x2).toFixed(1), y2:F.Y(y2).toFixed(1), stroke:COL[s.col] || INK, "stroke-width":w.toFixed(2), "stroke-linecap":"round",
      "stroke-dasharray":s.col === "mv" ? `${(w * 3).toFixed(1)} ${(w * 2.2).toFixed(1)}` : null, opacity:(s.o == null ? 1 : s.o).toFixed(3) }, g);
  }
  /* where a line's label goes: near an end, off the line, clear of other labels */
  function lineLab(g, F, s, lines){
    if(!s.lab || s.o < .3 || (s.dr != null && s.dr < .8)) return;
    const cl = clipLine(F, s.a, s.b, s.c, 0); if(!cl) return;
    const [A, B2] = cl, h = G.fs * 1.02, w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const ax = F.X(A[0]), ay = F.Y(A[1]), bx = F.X(B2[0]), by = F.Y(B2[1]);
    const len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy, ny = ux;
    const ts = s.col === "e2" ? [.2, .32, .1, .45, .6, .75, .88] : s.col === "mv" ? [.5, .65, .35, .8, .2] : [.86, .74, .94, .6, .48, .3, .15];
    for(const t of ts) for(const side of [1, -1]){
      const px = lerp(ax, bx, t), py = lerp(ay, by, t);
      const off = (Math.abs(nx) * w + Math.abs(ny) * hh) / 2 + G.fs * .35;
      const cx = px + nx * side * off, cy = py + ny * side * off;
      const r = { x:cx - w / 2, y:cy - hh / 2, w, h:hh };
      if(!inFrame(F, r) || hit(r, 3) || crossesLines(F, r, lines.filter(l => l !== s))) continue;
      BOXES.push(labBox(g, s.lab, cx, cy, h, COL[s.col] || INK, Math.min(1, s.o * (s.labO == null ? 1 : s.labO)), "middle"));
      return;
    }
  }
  /* does a box sit on any of these lines? */
  function crossesLines(F, r, lines){
    return lines.some(l => {
      if(l.o < .3) return false;
      const cl = clipLine(F, l.a, l.b, l.c, 0); if(!cl) return false;
      const ax = F.X(cl[0][0]), ay = F.Y(cl[0][1]), bx = F.X(cl[1][0]), by = F.Y(cl[1][1]);
      for(let i = 0; i <= 40; i++){ const x = lerp(ax, bx, i / 40), y = lerp(ay, by, i / 40); if(x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2) return true; }
      return false;
    });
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
  function dotLab(g, F, s, lines){
    if(s.o < .3) return;
    const h = G.fs * .9, w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const p = placeNear(F, F.X(s.x), F.Y(s.y), w, hh, lines);
    if(!p) return;
    BOXES.push(labBox(g, s.lab, p.cx, p.cy, h, COL[s.col] || INK, s.o, "middle"));
  }
  function drawMark(g, gt, F, s){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), k = G.fs * .38 * (s.r == null ? 1 : s.r);
    const gg = E("g", { opacity:s.o.toFixed(3) }, g);
    E("path", { d:`M${x - k},${y - k}L${x + k},${y + k}M${x + k},${y - k}L${x - k},${y + k}`, stroke:COL.mis, "stroke-width":(G.fs * .22).toFixed(2), "stroke-linecap":"round" }, gg);
    BOXES.push({ x:x - k, y:y - k, w:2 * k, h:2 * k });
    if(s.lab && s.o > .5){ const h = G.fs * .9, w = mW(s.lab, h) + h * .7, hh = h * 1.5; const p = placeNear(F, x, y, w, hh, []); if(p) BOXES.push(labBox(gt, s.lab, p.cx, p.cy, h, COL.mis, s.o, "middle")); }
  }
  /* the answer: a ring, and its coordinates (or "(?, ?)" until it is found) */
  function drawPt(g, gt, F, s, lines){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), rr = G.fs * .52 * (s.r == null ? 1 : s.r);
    if(x < F.L - 4 || x > F.R + 4 || y < F.T - 4 || y > F.Bt + 4) return;
    E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(rr * 1.9).toFixed(1), fill:"rgba(124,58,237,.12)", stroke:PT, "stroke-width":(G.fs * .11).toFixed(2), opacity:s.o.toFixed(3) }, g);
    if(!s.q) E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(rr * .85).toFixed(1), fill:PT, stroke:"#fff", "stroke-width":(G.fs * .1).toFixed(2), opacity:s.o.toFixed(3) }, g);
    BOXES.push({ x:x - rr * 1.9, y:y - rr * 1.9, w:rr * 3.8, h:rr * 3.8 });
    if(!s.lab) return;
    const h = G.fs * 1.08, w = mW(s.lab, h) + h * .7, hh = h * 1.5;
    const p = placeNear(F, x, y, w, hh, lines, [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1.6], [0, 1.6]], rr * 2.1);
    if(!p) return;
    const lo = s.labO == null ? 1 : s.labO;
    if(s.labA && lo < 1) labBox(gt, s.labA, p.cx, p.cy, h, PT, s.o * (1 - lo), "middle", "#faf5ff");
    BOXES.push(labBox(gt, s.lab, p.cx, p.cy, h, PT, s.o * (s.labA ? lo : 1), "middle", "#faf5ff"));
  }
  /* dashed lines down and across to the axes, with the two numbers on the axes */
  function drawDrop(g, gt, F, s){
    if(s.o < .01) return;
    const x = F.X(s.x), y = F.Y(s.y), ax = F.x0 <= 0 && F.x1 >= 0 ? F.X(0) : F.L, ay = F.y0 <= 0 && F.y1 >= 0 ? F.Y(0) : F.Bt;
    const gg = E("g", { opacity:s.o.toFixed(3) }, g);
    const st = { stroke:PT, "stroke-width":(G.fs * .11).toFixed(2), "stroke-dasharray":`${(G.fs * .35).toFixed(1)} ${(G.fs * .3).toFixed(1)}` };
    E("line", Object.assign({ x1:x, y1:y, x2:x, y2:ay }, st), gg);
    E("line", Object.assign({ x1:x, y1:y, x2:ax, y2:y }, st), gg);
  }
  /* the probe: an upright line at x (or across at y) meeting both lines, the gap between them */
  function drawProbe(g, gt, F, s){
    if(s.o < .01) return;
    const gg = E("g", { opacity:s.o.toFixed(3) }, g), h = G.fs * .86;
    const L1 = s.e1, L2 = s.e2, up = !s.h;
    const at = s.x;
    const v1 = up ? (Math.abs(L1.b) > 1e-12 ? (L1.c - L1.a * at) / L1.b : null) : (Math.abs(L1.a) > 1e-12 ? (L1.c - L1.b * at) / L1.a : null);
    const v2 = up ? (Math.abs(L2.b) > 1e-12 ? (L2.c - L2.a * at) / L2.b : null) : (Math.abs(L2.a) > 1e-12 ? (L2.c - L2.b * at) / L2.a : null);
    if(v1 == null || v2 == null) return;
    const P = (u, v) => up ? [F.X(u), F.Y(v)] : [F.X(v), F.Y(u)];
    if(up) E("line", { x1:F.X(at).toFixed(1), x2:F.X(at).toFixed(1), y1:F.T, y2:F.Bt, stroke:PT, "stroke-width":(G.fs * .1).toFixed(2), "stroke-opacity":.55 }, gg);
    else E("line", { y1:F.Y(at).toFixed(1), y2:F.Y(at).toFixed(1), x1:F.L, x2:F.R, stroke:PT, "stroke-width":(G.fs * .1).toFixed(2), "stroke-opacity":.55 }, gg);
    const p1 = P(at, v1), p2 = P(at, v2);
    E("line", { x1:p1[0].toFixed(1), y1:p1[1].toFixed(1), x2:p2[0].toFixed(1), y2:p2[1].toFixed(1), stroke:PT, "stroke-width":(G.fs * .34).toFixed(2), "stroke-opacity":.3, "stroke-linecap":"round" }, gg);
    [[p1, "e1", v1], [p2, "e2", v2]].forEach(([p, c]) => E("circle", { cx:p[0].toFixed(1), cy:p[1].toFixed(1), r:(G.fs * .34).toFixed(1), fill:COL[c], stroke:"#fff", "stroke-width":(G.fs * .1).toFixed(2) }, gg));
    /* the two values beside the dots */
    const L = up ? "y" : "x", same = Math.abs(v1 - v2) < 1e-6;
    const lb = (p, c, v, side) => { const toks = [L, " = ", fmtV(Math.round(v * 100) / 100)], w = mW(toks, h) + h * .7, hh = h * 1.5; const cx = p[0] + (up ? side * (w / 2 + G.fs * .6) : 0), cy = p[1] + (up ? 0 : side * (hh / 2 + G.fs * .5)); const r = { x:cx - w / 2, y:cy - hh / 2, w, h:hh }; if(inFrame(F, r) && !hit(r, 1)) BOXES.push(labBox(gt, toks, cx, cy, h, COL[c], s.o, "middle")); };
    if(same) lb(p1, "mv", v1, 1);
    else { const hiFirst = up ? p1[1] < p2[1] : p1[0] > p2[0]; lb(p1, "e1", v1, hiFirst ? 1 : 1); lb(p2, "e2", v2, -1); }
    const tk = [up ? "x" : "y", " = ", fmtV(Math.round(at * 100) / 100)], tw = mW(tk, h) + h * .7;
    const cands = up ? [[F.X(at), F.Bt - h * 1.3], [F.X(at), F.T + h * 1.1], [F.X(at), (F.T + F.Bt) / 2]] : [[F.L + tw / 2 + 4, F.Y(at) - h * 1.1], [F.R - tw / 2 - 4, F.Y(at) - h * 1.1], [F.L + tw / 2 + 4, F.Y(at) + h * 1.1]];
    /* the place that covers the least: a free one if there is one */
    const ovA = r => BOXES.reduce((a, b) => a + Math.max(0, Math.min(r.x + r.w, b.x + b.w) - Math.max(r.x, b.x)) * Math.max(0, Math.min(r.y + r.h, b.y + b.h) - Math.max(r.y, b.y)), 0);
    let best = null, bestA = Infinity;
    for(const [tx, ty] of cands){ const r = { x:tx - tw / 2, y:ty - h * .75, w:tw, h:h * 1.5 }; if(!inFrame(F, r)) continue; const A = ovA(r); if(A < bestA){ best = [tx, ty]; bestA = A; } if(A === 0) break; }
    if(best) BOXES.push(labBox(gt, tk, best[0], best[1], h, PT, s.o, "middle", "#faf5ff"));
  }
  /* every combination of the two equations: lines through the same point */
  function drawPencil(g, F, s){
    if(s.o < .01) return;
    const n = 13, shown = Math.round(clamp(s.t, 0, 1) * n);
    for(let i = 0; i < shown; i++){
      const k = -3 + i * .5;
      const a = s.e1.a + k * s.e2.a, b = s.e1.b + k * s.e2.b, c = s.e1.c + k * s.e2.c;
      const cl = clipLine(F, a, b, c, 0); if(!cl) continue;
      const flat = Math.abs(a) < 1e-9 || Math.abs(b) < 1e-9;
      E("line", { x1:F.X(cl[0][0]).toFixed(1), y1:F.Y(cl[0][1]).toFixed(1), x2:F.X(cl[1][0]).toFixed(1), y2:F.Y(cl[1][1]).toFixed(1), stroke:PT,
        "stroke-width":(G.fs * (flat ? .22 : .1)).toFixed(2), "stroke-opacity":(flat ? .9 : .35) * s.o, "stroke-dasharray":flat ? null : `${(G.fs * .4).toFixed(1)} ${(G.fs * .3).toFixed(1)}` }, g);
    }
  }
  /* parallel lines: the same steps (run 1, rise m) on both */
  function drawGrad(g, gt, F, s){
    if(s.o < .01) return;
    [[s.e1, "e1"], [s.e2, "e2"]].forEach(([L, c]) => {
      if(Math.abs(L.b) < 1e-9) return;
      const m = -L.a / L.b, mid = Math.round((F.x0 + F.x1) / 2 - 1), lwx = (strW(fmtV(m)) * .8 + 1) * G.fs / F.sx;
      const okX = x => { const ya = (L.c - L.a * x) / L.b, yb = ya + m; return x >= F.x0 + .3 && x + 1 + lwx <= F.x1 && Math.min(ya, yb) >= F.y0 + .3 && Math.max(ya, yb) <= F.y1 - .5; };
      const x0 = [0, 1, -1, 2, -2, 3, -3, 4, -4].map(d => mid + d).find(okX);
      if(x0 == null) return;
      const y0 = (L.c - L.a * x0) / L.b;
      const pts = [[x0, y0], [x0 + 1, y0], [x0 + 1, y0 + m]].map(p => [F.X(p[0]), F.Y(p[1])]);
      E("path", { d:`M${pts[0][0]},${pts[0][1]}L${pts[1][0]},${pts[1][1]}L${pts[2][0]},${pts[2][1]}`, fill:"none", stroke:COL[c], "stroke-width":(G.fs * .14).toFixed(2), "stroke-dasharray":"4 3", opacity:s.o.toFixed(3) }, g);
      const ly = (pts[1][1] + pts[2][1]) / 2, lw = strW(fmtV(m)) * G.fs * .8;
      ui(gt, fmtV(m), pts[1][0] + G.fs * .7, ly, G.fs * .8, COL[c], s.o, "start", 900);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      BOXES.push({ x:Math.min(...xs) - 2, y:Math.min(...ys) - 2, w:Math.max(...xs) - Math.min(...xs) + 4, h:Math.max(...ys) - Math.min(...ys) + 4 });
      BOXES.push({ x:pts[1][0] + G.fs * .6, y:ly - G.fs * .5, w:lw + G.fs * .3, h:G.fs });
    });
  }

  /* the receipts as bars: a box for each item, the totals, the extra part, then the prices */
  function drawBars(svg, s){
    const r = s.rec, it = r.it, fs = G.fs, o = s.o == null ? 1 : s.o, ph = s.ph == null ? 1 : s.ph;
    const g = E("g", { opacity:o.toFixed(3) }, svg);
    const n1 = r.a + r.b1, maxN = n1;
    const padX = fs * 1.4, totW = fs * 6.2;
    const bw = Math.min(fs * 4.4, (G.W - padX * 2 - totW) / maxN), bh = Math.min(fs * 3.2, G.H / 6.5);
    const x0 = padX + Math.max(0, (G.W - padX * 2 - totW - bw * maxN) / 2), y1 = G.H * .36, y2 = y1 + bh * 2.3;
    ui(g, "Receipt ①", x0, y1 - bh * .95, fs * .78, COL.e1, 1, "start", 900);
    ui(g, "Receipt ②", x0, y2 - bh * .95, fs * .78, COL.e2, 1, "start", 900);
    const item = (x, y, kind, priceO, price) => {
      const X1 = kind === "x";
      E("rect", { x:(x + 2).toFixed(1), y:(y - bh / 2).toFixed(1), width:(bw - 4).toFixed(1), height:bh.toFixed(1), rx:(fs * .4).toFixed(1), fill:X1 ? "#fde68a" : "#99f6e4", stroke:X1 ? "#d97706" : "#0d9488", "stroke-width":1.6 }, g);
      ui(g, X1 ? it[0] : it[2], x + bw / 2, y - bh * .16, Math.min(fs * .78, bw / Math.max(3, (X1 ? it[0] : it[2]).length) * 1.6), X1 ? "#92400e" : "#134e4a", 1, "middle", 850);
      if(priceO > .01) ui(g, "$" + price, x + bw / 2, y + bh * .24, fs * .95, X1 ? "#92400e" : "#134e4a", priceO, "middle", 950);
    };
    const yO = clamp(ph - 2, 0, 1), xO = clamp(ph - 3, 0, 1);
    for(let i = 0; i < r.a; i++){ item(x0 + i * bw, y1, "x", xO, r.X); item(x0 + i * bw, y2, "x", xO, r.X); }
    for(let i = 0; i < r.b1; i++) item(x0 + (r.a + i) * bw, y1, "y", yO, r.Y);
    for(let i = 0; i < r.b2; i++) item(x0 + (r.a + i) * bw, y2, "y", yO, r.Y);
    const tx = x0 + maxN * bw + fs * 1.2;
    ui(g, "$" + r.c1, tx, y1, fs * 1.3, COL.e1, 1, "start", 950);
    ui(g, "$" + r.c2, tx, y2, fs * 1.3, COL.e2, 1, "start", 950);
    /* the extra part of receipt ①: a bracket over it, and its cost */
    const dO = clamp(ph - 1, 0, 1);
    if(dO > .01){
      const xa = x0 + (r.a + r.b2) * bw + 2, xb = x0 + n1 * bw - 2, yb = y1 + bh * .62;
      const gg = E("g", { opacity:dO.toFixed(3) }, g);
      E("rect", { x:(xa - 3).toFixed(1), y:(y1 - bh / 2 - 4).toFixed(1), width:(xb - xa + 6).toFixed(1), height:(bh + 8).toFixed(1), rx:fs * .5, fill:"none", stroke:PT, "stroke-width":2.2, "stroke-dasharray":"6 4" }, gg);
      E("path", { d:`M${xa},${yb}v${fs * .35}H${xb}v${-fs * .35}M${(xa + xb) / 2},${yb + fs * .35}v${fs * .3}`, fill:"none", stroke:PT, "stroke-width":2 }, gg);
      ui(gg, `$${r.c1} − $${r.c2} = $${r.c1 - r.c2}`, (xa + xb) / 2, yb + fs * 1.3, fs * .9, PT, 1, "middle", 950);
      /* the matching parts, lined up */
      E("line", { x1:x0 + (r.a + r.b2) * bw, x2:x0 + (r.a + r.b2) * bw, y1:y1 - bh * .7, y2:y2 + bh * .7, stroke:PT, "stroke-width":1.6, "stroke-dasharray":"3 4", "stroke-opacity":.7 }, gg);
    }
  }

  /* test a point: a pin, and the card that says which equations it fits */
  function drawTest(g, F){
    const p = S.test, x = F.X(p.x), y = F.Y(p.y);
    if(x < F.L || x > F.R || y < F.T || y > F.Bt) return;
    const k = G.fs * .45;
    E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(k * 1.2).toFixed(1), fill:"#fff", stroke:INK, "stroke-width":(G.fs * .14).toFixed(2) }, g);
    E("circle", { cx:x.toFixed(1), cy:y.toFixed(1), r:(k * .45).toFixed(1), fill:INK }, g);
  }


  /* =====================================================================
     THE WORKING (the rows and the panel's font size: a quiz can cut to here)
     ===================================================================== */
  let ST = [], WR = [], qKey = 0;
  S.tab = S.set.tab;
  const TABS = [1, 2, 3, 4, 5];
  const tagC = t => t === "①" ? "t1" : t === "②" ? "t2" : t ? "t3" : "";
  const pillH = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function rowHTML(r){
    const a = r.alt ? " alt" : "", s = r.s, cls = r.cls || "";
    const d = (c, inner, x) => `<div class="${c}${a}" data-s="${s}" data-pg="${r.pg || 0}"${r.dl ? ` data-dl="${r.dl}"` : ""}${x || ""}>${inner}</div>`;
    switch(r.t){
      case "sys": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d(`cx eqc ${cls}`, r.x) + d(`cy eqc ${cls}`, r.y) + d(`cE eqc ${cls}`, "=") + d(`cR eqc ${cls}`, r.R) + d("cM", r.mk || "");
      case "one": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d(`cL eqc ${cls}`, r.L) + d(`cE eqc ${cls}`, "=") + d(`cR eqc ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillH(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillH(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "rule": return d("ruleOp", r.op) + d("rule", "") + d("cM", r.mk || "");
      case "chk": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d("chk", r.h, ' style="grid-column:2 / -1"');
      case "ans": return d("cS", `<div class="ans">${r.h}</div>`);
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
   READING WHAT IS TYPED — exact fractions, never decimals
   ===================================================================== */
/* "3.25" as an exact fraction */
function decQ(s){ const dp = (s.split(".")[1] || "").length; return Q(Math.round(parseFloat(s) * Math.pow(10, dp)), Math.pow(10, dp)); }
/* a number: −7, 7/2, −3.5, 3 1/2, x = 5, $12 */
function readNum(raw){
  let s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/^[a-z]\s*=\s*/, "").replace(/^\$\s*/, "").replace(/\s*(cm|m|weeks?|months?|hours?|years?|dollars?|coins?|tickets?)$/, "").trim();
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

/* an expression in x and y: its value as x·□ + y·□ + □, and how it is written */
function readExp2(src){
  const s = String(src).replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").toLowerCase();
  if(!s) return { err:"empty" };
  let i = 0, br = false, fr = false;
  const peek = () => s[i];
  const Z = { x:ZERO, y:ZERO, n:ZERO };
  const add = (a, b) => ({ x:qa(a.x, b.x), y:qa(a.y, b.y), n:qa(a.n, b.n) });
  const neg = a => ({ x:qng(a.x), y:qng(a.y), n:qng(a.n) });
  const isNum = a => qz(a.x) && qz(a.y);
  const sc = (a, k) => ({ x:qm(a.x, k), y:qm(a.y, k), n:qm(a.n, k) });
  const mul = (f, g) => { if(isNum(f)) return sc(g, f.n); if(isNum(g)) return sc(f, g.n); throw "nl"; };
  function expr(){
    const tops = [term()];
    while(peek() === "+" || peek() === "-"){ const sg = s[i++]; const u = term(); tops.push(sg === "-" ? neg(u) : u); }
    const out = tops.reduce(add, Z); out.tops = tops; return out;
  }
  function term(){
    let f = unary();
    for(;;){
      const c = peek();
      if(c === "*"){ i++; f = mul(f, unary()); }
      else if(c === "/"){ i++; fr = true; const g = unary(); if(!isNum(g)) throw "nl"; if(qz(g.n)) throw "zero"; f = sc(f, qdv(ONE, g.n)); }
      else if(c === "(" || c === "x" || c === "y" || (c && /\d/.test(c) && /[xy)]/.test(s[i - 1] || ""))) f = mul(f, atom());
      else break;
    }
    return f;
  }
  function unary(){ if(peek() === "-"){ i++; return neg(unary()); } if(peek() === "+"){ i++; return unary(); } return atom(); }
  function atom(){
    const c = peek();
    if(c === "("){ i++; br = true; const e = expr(); if(peek() !== ")") throw "close"; i++; return { x:e.x, y:e.y, n:e.n }; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(m){ i += m[0].length; return { x:ZERO, y:ZERO, n:decQ(m[0]) }; }
    if(c === "x"){ i++; return { x:ONE, y:ZERO, n:ZERO }; }
    if(c === "y"){ i++; return { x:ZERO, y:ONE, n:ZERO }; }
    if(c && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  try {
    const e = expr();
    if(i < s.length) throw s[i] === ")" ? "open" : "read";
    const kinds = new Set(e.tops.map(t => !qz(t.x) && qz(t.y) ? "x" : !qz(t.y) && qz(t.x) ? "y" : qz(t.x) && qz(t.y) ? "n" : "xy"));
    return { x:e.x, y:e.y, n:e.n, br, fr, n_t:e.tops.length, collected:kinds.size === e.tops.length, onlyY:e.tops.length === 1 && qeq(e.y, ONE) && qz(e.x) && qz(e.n) };
  } catch(err){ return { err:typeof err === "string" ? err : "read" }; }
}
const EQ2_MSG = { nl:"x × y isn't used here: only numbers times a letter.", zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.",
  letter:"Use only the letters x and y.", end:"Something is missing at the end.", read:"Type it like 2x + 3y = 12 or y = 4 − 2x.", empty:"Type the equation, with = in it.", eq:"Type one = sign, with something on each side." };
function readEq2(raw){
  const s = String(raw == null ? "" : raw).trim();
  if(!s) return { err:"empty" };
  const parts = s.split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { err:"eq" };
  const L = readExp2(parts[0]), R = readExp2(parts[1]);
  if(L.err) return { err:L.err }; if(R.err) return { err:R.err };
  return { L, R, a:qs(L.x, R.x), b:qs(L.y, R.y), c:qs(R.n, L.n) };
}
/* the same line: a, b, c in proportion (and not 0 = 0) */
function sameLine(p, e){
  const r = abc(e);
  if(qz(p.a) && qz(p.b)) return false;
  return qz(qs(qm(p.a, r.b), qm(p.b, r.a))) && qz(qs(qm(p.a, r.c), qm(p.c, r.a))) && qz(qs(qm(p.b, r.c), qm(p.c, r.b)));
}
/* plain text typed, shown back as maths so the student sees what was read */
function prettyLine(raw){
  return esc(String(raw)).replace(/\*/g, " × ").replace(/[-−]/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/÷/g, " ÷ ")
    .replace(/[a-z]/gi, ch => `<i class="lv">${ch}</i>`).replace(/\s+/g, " ").replace(/\(\s*−\s*/g, "(−").trim();
}

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
const e2H = e => `${side2H(e.L)}<span class="op">=</span>${side2H(e.R)}`;
const e2T = e => eq2T(e);
/* two equations, one under the other, = under =, tagged ① ② in their colours */
function pairH(e1, e2, o){
  o = o || {};
  const row = (e, i) => `<span class="tg t${i}">${TAG[i]}</span><span class="L e${i}">${side2H(e.L)}</span><span class="E">=</span><span class="R e${i}">${side2H(e.R)}</span>`;
  return `<div class="pairEq${o.small ? " small" : ""}">${row(e1, 1)}${row(e2, 2)}</div>`;
}
const xyH = (X, Y) => M(`${LV("x")} = ${numH(X)}, &nbsp;${LV("y")} = ${numH(Y)}`);
/* the working that solves it, for the feedback: the tool's own rows, all at once */
function solH(mq){
  const R = derive(mq); if(!R) return "";
  const rows = R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && !(r.t === "note" && /meth|let/.test(r.cls || "")) && (r.pg || 0) === 0);
  const save = { s:S.step };
  const h = rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("");
  S.step = save.s;
  return `<div class="wg solWg">${h}</div>`;
}

/* =====================================================================
   THE QUESTIONS
   Equation pairs come from the tool's own maker (makeQ1 + okQ2), so the
   board can always draw them, with a filter for the level; a few are built
   here (find k, the same line, no solution by substitution). Every item is
   one question and one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const ANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"frac" };
function fresh(make, keyOf){
  for(let t = 0; t < 500; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 80; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const pairKey = q => (q.tab || 0) + ":" + eq2T(q.e1) + "|" + eq2T(q.e2);
/* the largest number written in a pair of equations */
const bigOf = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).map(t => Math.abs(qv(t.c))));
const coefMax = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => t.v !== "n").map(t => Math.abs(qv(t.c))));
/* a question from the tool's maker: tab, kind, answers (pos | neg | frac), and a filter */
function toolQ(tab, kind, ans, ok){
  return fresh(() => {
    S.set.ans = ans;
    const k = Array.isArray(kind) ? pick(kind) : kind;
    const q = makeQ1(tab, k);
    if(!q || !okQ2(q)) return null;
    if(ok && !ok(q)) return null;
    const R = derive(q);
    if(!R) return null;
    q._R = R;
    return q;
  }, pairKey);
}
/* Sweet and Mild keep the numbers friendly */
const tameQ = lv => q => lv === "sweet" ? coefMax(q) <= 5 && bigOf(q) <= 30 : lv === "mild" ? coefMax(q) <= 6 && bigOf(q) <= 45 : bigOf(q) <= 70;
const negAns = q => q.X && (qv(q.X) < 0 || qv(q.Y) < 0);
const fracAns = q => q.X && (q.X.d > 1 || q.Y.d > 1);

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { if(f.slips) f.slips = f.slips.filter(x => x.v && !qeq(x.v, f.ans)); f.base = base; base += 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null }, o, { steps:[s] });
  if(o.whyIt) s.why = () => o.whyIt(it);
  return it;
}
const why = h => () => h;
/* the model for a question, where it stops before the answer is checked, and which view it opens on */
function withModel(it, mq, stop, view, o){
  if(!mq) return it;
  if(!mq._R) mq._R = derive(mq);
  if(!mq._R) return it;
  o = o || {};
  const lock = o.lock != null ? o.lock : (mq.tab === 3 || (mq.tab === 4 && !mq.rec) || mq.tab === 5);
  return Object.assign(it, { mq, R:mq._R, stop:stop || "last", view:view || (lock ? "work" : "graph"), lockGraph:lock, example:!!o.example });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
const PT_LINE = (lx, ly) => `<span class="ptIn">${lx || LV("x")} = @F0@</span><span class="ptIn">${ly || LV("y")} = @F1@</span>`;
/* a pair to find: x = □, y = □, with the usual slips named */
function ptItem(o){
  return item(Object.assign({ lines:[PT_LINE(o.lx, o.ly)], fields:[num(o.X), num(o.Y)], pair:{ X:o.X, Y:o.Y, e1:o.e1, e2:o.e2, lx:o.lx, ly:o.ly } }, o));
}
/* the working that solves it, all at once, for the feedback */
function solOf(it){ if(!it.SR) it.SR = it.R || (it.sq ? derive(it.sq) : null); return it.SR ? solH(it.SR) : ""; }
function solH(R){
  const rows = R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && (r.pg || 0) === 0 && !(r.t === "note" && /meth/.test(r.cls || "")));
  return `<div class="wg solWg">${rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("")}</div>`;
}
const ansXY = (X, Y) => `${LV("x")} = ${numH(X)} and ${LV("y")} = ${numH(Y)}: the point ${ptH(X, Y)}.`;

/* ---------------- GRAPHICALLY (tabs 1 and 2) ---------------- */
const tryXOf = q => { const X = qv(q.X); return q.xs.find(x => x !== X && x >= 1 && x !== X + 1) ?? q.xs[1]; };
const P = (x, y) => ptH(Q(x), Q(y));
function t1Q(lv){ return toolQ(1, lv === "sweet" ? pick(["sum", "twox"]) : pick(["sum", "twox", "yform"]), "pos"); }
/* which pair makes ① true */
function gPairs(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), y1 = x => yAt(e, x);
  const xs = q.xs.filter(x => x !== tx && x !== tx + 1);
  const x0 = pick(xs), y0 = y1(x0);
  const on = (x, y) => Math.abs(y1(x) - y) < 1e-9;
  const wr = [[x0, y0 + 1], [x0 + 1, y0], [y0, x0], [x0, y0 - 1], [x0 + 2, y0 + 1]].filter(p => !on(p[0], p[1])).map(p => M(P(p[0], p[1])));
  const it = item({ cat:"sl-pairs", q:`Which pair makes this equation true?`, working:M(e2H(e)), mc:mcOf(M(P(x0, y0)), wr), mcRow:true, mcMath:true,
    why:why(`Put ${LV("x")} = ${x0} in: ${LV("y")} must be ${y0} to make it true, so ${P(x0, y0)} works. ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "miss", "graph");
}
/* complete a pair: when x = 4, y = ? */
function gTable(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), x0 = pick(q.xs.filter(x => x !== tx && x !== tx + 1 && x > 0)), y0 = yAt(e, x0);
  const it = item({ cat:"sl-pairs", q:`When ${LV("x")} = ${x0}, what must ${LV("y")} be to make this true?`, working:M(e2H(e)),
    lines:[`${LV("y")} = @F0@`], fields:[num(Q(y0), { int:true })],
    why:why(`Put ${LV("x")} = ${x0} in and find the ${LV("y")} that makes it true: ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "try", "graph");
}
/* is this point on the line? */
function gOnLine(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), x0 = pick(q.xs.filter(x => x !== tx && x !== tx + 1)), on = Math.random() < .5;
  const y0 = yAt(e, x0) + (on ? 0 : pick([-2, -1, 1, 2]));
  const it = item({ cat:"sl-pairs", q:`Is the point ${M(P(x0, y0))} on the line of this equation?`, working:M(e2H(e)), lines:[`@F0@`], fields:[yn(on ? "yes" : "no")],
    why:why(`A point is on the line when it makes the equation true. ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "miss", "graph");
}
/* the pair that makes both true, from a table */
function tableH(q){
  const r = (lab, f, cls) => `<tr class="${cls || ""}"><th>${lab}</th>${q.xs.map(x => `<td>${f(x)}</td>`).join("")}</tr>`;
  return `<table class="tvals">${r(LV("x"), x => x)}${r(`${LV("y")} <small>${TAG[1]}</small>`, x => numH(Q(yAt(q.e1, x))), "e1")}${r(`${LV("y")} <small>${TAG[2]}</small>`, x => numH(Q(yAt(q.e2, x))), "e2")}</table>`;
}
function gBothTable(lv){
  const q = t1Q(lv); if(!q) return null;
  const it = ptItem({ cat:"sl-graph", q:`The table gives pairs that make each equation true. Which pair makes <b>both</b> true?`, working:pairH(q.e1, q.e2) + tableH(q),
    X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, why:why(`Only ${LV("x")} = ${numH(q.X)} gives the same ${LV("y")} in both rows: ${ansXY(q.X, q.Y)}`) });
  return withModel(it, q, "line", "graph");
}
/* the plane in the card: where do they cross? */
function t2Q(lv, kinds){ return toolQ(2, kinds || ["y", "s", "one"], lv === "sweet" || lv === "mild" ? "pos" : "neg", q => !q.X || (Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 7)); }
/* the card's plane: the tool's view, with room round the crossing so it never sits on the edge */
function planeOf(q, o){
  const V = Object.assign({}, q._R.ST[0].view);
  if(q.X && !(o && o.view)){ const X = qv(q.X), Y = qv(q.Y); V.x0 = Math.min(V.x0, X - 2); V.x1 = Math.max(V.x1, X + 2); V.y0 = Math.min(V.y0, Y - 2); V.y1 = Math.max(V.y1, Y + 2); }
  return Object.assign({ lines:[{ e:q.e1, col:"e1", tag:1 }, { e:q.e2, col:"e2", tag:2 }], view:V }, o || {});
}
function gRead(lv){
  const q = t2Q(lv); if(!q) return null;
  const it = item({ cat:"sl-graph", q:`The graphs of ${TAG[1]} and ${TAG[2]} are drawn. <b>Click the point</b> that makes both equations true.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", ans:{ x:qv(q.X), y:qv(q.Y) }, test:(x, y) => Math.abs(x - qv(q.X)) < 1e-6 && Math.abs(y - qv(q.Y)) < 1e-6,
      hint:(x, y) => at2(q.e1, Q(x), Q(y)) ? `That point is on ${TAG[1]} but not on ${TAG[2]}.` : at2(q.e2, Q(x), Q(y)) ? `That point is on ${TAG[2]} but not on ${TAG[1]}.` : "" }],
    why:why(`The lines cross at ${ptH(q.X, q.Y)}: it is on both lines, so it makes both equations true.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gClickOn1(lv){
  const q = t2Q(lv, ["y", "one"]); if(!q) return null;
  const it = item({ cat:"sl-pairs", q:`Click a point that makes ${TAG[1]} true but <b>not</b> ${TAG[2]}.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", any:true, test:(x, y) => at2(q.e1, Q(x), Q(y)) && !at2(q.e2, Q(x), Q(y)),
      hint:(x, y) => at2(q.e1, Q(x), Q(y)) && at2(q.e2, Q(x), Q(y)) ? `That point is on both lines: it makes both true.` : !at2(q.e1, Q(x), Q(y)) ? `That point isn't on ${TAG[1]}: put it in and ${TAG[1]} isn't true.` : "" }],
    why:why(`Any point on line ${TAG[1]} except where it crosses ${TAG[2]}: on the line means the pair makes ${TAG[1]} true.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
/* where a line crosses an axis (the model draws ① from the axes; you do ②) */
function gIntercepts(lv){
  const q = toolQ(2, "s", lv === "medium" || lv === "spicy" ? "neg" : "pos", q => { const r = abc(q.e2); return !qz(r.a) && !qz(r.b) && isInt(qdv(r.c, r.a)) && isInt(qdv(r.c, r.b)) && !qz(r.c); });
  if(!q) return null;
  const r = abc(q.e2), onX = Math.random() < .5, ans = onX ? qdv(r.c, r.a) : qdv(r.c, r.b);
  const ax = onX ? "x" : "y", zero = onX ? "y" : "x";
  const it = item({ cat:"sl-intercepts", q:`Where does ${TAG[2]} cross the ${LV(ax)}-axis?`, working:pairH(q.e1, q.e2), hintText:`The model draws ${TAG[1]} from where it crosses the axes. Do the same for ${TAG[2]}.`,
    lines:[`${LV(ax)} = @F0@`], fields:[num(ans, { slips:[{ v:onX ? qdv(r.c, r.b) : qdv(r.c, r.a), msg:`That's where it crosses the other axis. On the ${LV(ax)}-axis, ${LV(zero)} = 0.` }] })],
    why:why(`On the ${LV(ax)}-axis ${LV(zero)} = 0: put ${LV(zero)} = 0 into ${TAG[2]} and solve. ${LV(ax)} = ${numH(ans)}.`) });
  return withModel(it, q, "nth:draw:1", "graph", { lock:false, demo:true });
}
const HOW = { one:"One pair: one solution", none:"No pairs: no solution", all:"Infinitely many pairs" };
function gHowManyPic(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? t2Q(lv) : toolQ(2, k, "pos");
  if(!q) return null;
  const right = k === "one" ? HOW.one : k === "none" ? HOW.none : HOW.all;
  const it = item({ cat:"sl-howmany", q:`How many pairs ${M(`(${LV("x")}, ${LV("y")})`)} make both equations true?`, working:pairH(q.e1, q.e2, { small:true }), plane:planeOf(q),
    mc:mcFixed([[HOW.one, k === "one"], [HOW.none, k === "none"], [HOW.all, k === "all"]]),
    why:why(k === "one" ? `The lines cross once, at ${ptH(q.X, q.Y)}: one solution.` : k === "none" ? `The lines are parallel (the same steepness), so they never cross: no pair makes both true.` : `The two equations draw the same line, so every point on it makes both true: infinitely many.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gHowManyEq(lv){
  const k = pick(["none", "all", "one", lv === "spicy" ? "all" : "none"]);
  let q;
  if(k === "one") q = t2Q(lv, ["y", "one"]);
  else if(lv === "spicy"){
    q = fresh(() => { const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3, 4]), c = rnd(-9, 12), s = pick([2, 3]); if(gcd(a, Math.abs(b)) !== 1 || !c) return null;
      const c2 = k === "all" ? c * s : c * s + pick([-5, -3, 2, 4, 7]); const qq = { tab:2, kind:k, e1:sF(a, b, c), e2:sF(a * s, b * s, c2), none:k === "none", all:k === "all" }; if(!okQ2(qq)) return null; qq._R = derive(qq); return qq._R ? qq : null; }, pairKey);
  } else q = toolQ(2, k, "pos");
  if(!q) return null;
  const right = k === "one" ? "One: the lines have different gradients, so they cross once" : k === "none" ? "None: the lines are parallel (the same gradient, different intercepts)" : "Infinitely many: the two equations are the same line";
  const it = item({ cat:"sl-howmany", q:`Without solving: how many pairs ${M(`(${LV("x")}, ${LV("y")})`)} make both true?`, working:pairH(q.e1, q.e2),
    mc:mcOf(right, ["One: the lines have different gradients, so they cross once", "None: the lines are parallel (the same gradient, different intercepts)", "Infinitely many: the two equations are the same line", "Two: there are two equations"]),
    why:why(k === "one" ? `Different gradients: the lines cross once.` : k === "none" ? `Write each as ${LV("y")} = …: the same gradient but different ${LV("y")}-intercepts, so the lines are parallel and never meet.` : `${TAG[2]} is ${TAG[1]} multiplied through (or rearranged): the same line, so every point on it works.`) });
  return withModel(it, q, "nth:draw:1", "graph");
}
/* estimate where they cross */
function estQ(){ return toolQ(2, "est", "neg"); }
function gEstimate(lv){
  const q = estQ(); if(!q) return null;
  const X = qv(q.X), Y = qv(q.Y);
  const V = { x0:Math.floor(X) - 1, x1:Math.floor(X) + 2, y0:Math.floor(Y) - 1, y1:Math.floor(Y) + 2, fine:true };
  const tol = .3;
  const it = item({ cat:"sl-estimate", q:`The lines cross between grid points. <b>Estimate</b> the point, to one decimal place.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q, { view:V, minor:.2 }), lines:[PT_LINE()], fields:[num(q.X, { tol, est:true }), num(q.Y, { tol, est:true })],
    why:why(`The crossing is about ${M(`(${(Math.round(X * 10) / 10)}, ${(Math.round(Y * 10) / 10)})`.replace(/-/g, "−"))}. Exactly, it is ${ptH(q.X, q.Y)}.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gEstExact(lv){
  const q = estQ(); if(!q) return null;
  const it = ptItem({ cat:"sl-estimate", q:`The graph shows where the lines cross, roughly. Find the point <b>exactly</b> (fractions, not decimals).`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    why:() => `Both say what ${LV("y")} is: make them equal and solve. ${ansXY(q.X, q.Y)}` });
  return it;
}
/* find the missing number */
function gKParallel(lv){
  if(Math.random() < .5){
    const m = pick([-3, -2, 2, 3, 4]), k1 = rnd(-6, 8), k2 = k1 + pick([-5, -3, 2, 4, 6]);
    const e1 = yF(m, k1), e2 = { L:[T2("y", 1)], R:nz2([{ v:"k", c:ONE }, T2("n", k2)]) };
    return item({ cat:"sl-k", q:`These two equations have <b>no solution</b>. What is ${LV("k")}?`, working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${side2H(e1.L)}</span><span class="E">=</span><span class="R e1">${side2H(e1.R)}</span><span class="tg t2">②</span><span class="L e2">${LV("y")}</span><span class="E">=</span><span class="R e2">${LV("k")}${LV("x")}<span class="op">${k2 < 0 ? "−" : "+"}</span>${Math.abs(k2)}</span></div>`,
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(m), { slips:[{ v:Q(k1), msg:`No solution means parallel lines: the same gradient, not the same intercept.` }, { v:Q(-m), msg:"Parallel lines have the same gradient, not the opposite one." }] })],
      why:why(`No solution means the lines are parallel: the same gradient. ${TAG[1]} has gradient ${m}, so ${LV("k")} = ${m}.`) });
  }
  const a = rnd(1, 4), b = pick([1, 2, 3, 5]), s = pick([2, 3]), c1 = rnd(-6, 9), c2 = c1 * s + pick([-4, -1, 3, 5]);
  if(gcd(a, b) !== 1) return null;
  return item({ cat:"sl-k", q:`These two equations have <b>no solution</b>. What is ${LV("k")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${a === 1 ? "" : a}${LV("x")}<span class="op">+</span>${LV("k")}${LV("y")}</span><span class="E">=</span><span class="R e1">${numH(Q(c1))}</span><span class="tg t2">②</span><span class="L e2">${side2H(sF(a * s, b * s, 0).L)}</span><span class="E">=</span><span class="R e2">${numH(Q(c2))}</span></div>`,
    lines:[`${LV("k")} = @F0@`], fields:[num(Q(b), { slips:[{ v:Q(b * s), msg:`That makes ${TAG[1]} × 1 match, but ${TAG[2]} is ${TAG[1]} × ${s}: divide.` }] })],
    why:why(`Parallel lines: ${TAG[2]}'s ${LV("x")}- and ${LV("y")}-terms are ${TAG[1]}'s times ${s}. ${a * s} = ${a} × ${s}, so ${b * s} = ${LV("k")} × ${s}: ${LV("k")} = ${b}. (The numbers on the right don't match, so they never meet.)`) });
}
function gCSame(lv){
  const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3]), c = rnd(-8, 12), s = pick([2, 3, 4]);
  if(gcd(a, Math.abs(b)) !== 1 || !c) return null;
  const e1 = sF(a, b, c);
  return item({ cat:"sl-k", q:`These two equations have <b>infinitely many</b> solutions. What is ${LV("c")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${side2H(e1.L)}</span><span class="E">=</span><span class="R e1">${numH(Q(c))}</span><span class="tg t2">②</span><span class="L e2">${side2H(sF(a * s, b * s, 0).L)}</span><span class="E">=</span><span class="R e2">${LV("c")}</span></div>`,
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(c * s), { slips:[{ v:Q(c), msg:`Every term of ${TAG[2]} is ${s} times ${TAG[1]}'s: the right side too.` }] })],
    why:why(`Infinitely many means the same line: ${TAG[2]} is ${TAG[1]} × ${s}, every term. So ${LV("c")} = ${numH(Q(c))} × ${s} = ${c * s}.`) });
}
function gMissing(lv){
  const q = t2Q(lv === "spicy" ? "medium" : lv, ["one"]); if(!q) return null;
  const ye = q.e1.f === "y" ? q.e1 : q.e2, se = ye === q.e1 ? q.e2 : q.e1;
  const r = abc(ye), m = qdv(qng(r.a), r.b), b = qdv(r.c, r.b);
  return item({ cat:"sl-k", q:`These lines cross at ${M(ptH(q.X, q.Y))}. What is ${LV("b")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${LV("y")}</span><span class="E">=</span><span class="R e1">${qeq(m, ONE) ? "" : qeq(m, Q(-1)) ? "−" : numH(m)}${LV("x")}<span class="op">+</span>${LV("b")}</span><span class="tg t2">②</span><span class="L e2">${side2H(se.L)}</span><span class="E">=</span><span class="R e2">${side2H(se.R)}</span></div>`,
    lines:[`${LV("b")} = @F0@`], fields:[num(b)],
    why:why(`The point is on ${TAG[1]}: put ${LV("x")} = ${numH(q.X)}, ${LV("y")} = ${numH(q.Y)} in. ${numH(q.Y)} = ${numH(m)} × ${inH(q.X)} + ${LV("b")}, so ${LV("b")} = ${numH(b)}.`) });
}

/* ---------------- SUBSTITUTION (tab 3) ---------------- */
/* the equation in one letter after putting one equation into the other (as the tool does it) */
function substOf(q){
  const sp = subPlan(q); if(!sp) return null;
  let e1 = q.e1, e2 = q.e2, intoI, fromE, fromI;
  const l = sp.l, ov = other(l);
  if(sp.k === "subj"){ const P = subjectPath(sp.from === 1 ? q.e1 : q.e2, l); if(sp.from === 1) e1 = P.e; else e2 = P.e; fromI = sp.from; intoI = sp.from === 1 ? 2 : 1; fromE = P.e; }
  else if(sp.k === "into"){ fromI = sp.from; intoI = sp.from === 1 ? 2 : 1; fromE = sp.from === 1 ? q.e1 : q.e2; }
  if(sp.k === "same") return { eq:{ L:toOne(e1.R), R:toOne(e2.R) }, ov, l, k:"same" };
  const into = intoI === 1 ? e1 : e2;
  return { eq:subInto(into, l, { terms:toOne(fromE.R) }), ov, l, k:sp.k, intoI, fromI, fromE, into, subj:sp.k === "subj" };
}
const oneH = (eq, v) => { FMT.v = v; return M(`${sideH(eq.L)}<span class="op">=</span>${sideH(eq.R)}`); };
const mapB = (ts, f) => ts.flatMap(t => t.t === "b" ? f(t) : [cloneT(t)]);
const bNoBr = t => [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT));          /* the bracket left out: only the first term multiplied */
const bSign = t => t.in.map(u => ({ t:u.t, c:u.t === "n" ? qng(qm(u.c, t.k)) : qm(u.c, t.k) }));          /* every term multiplied, the number's sign slipped */
const bOK = t => t.in.map(u => ({ t:u.t, c:qm(u.c, t.k) }));
const hasBr = eq => eq.L.concat(eq.R).some(t => t.t === "b");
const brOf = eq => eq.L.concat(eq.R).find(t => t.t === "b");
const sideMapE = (eq, f) => ({ L:mapB(eq.L, f), R:mapB(eq.R, f) });
const oneVal = eq => solveSet(eq).x;

function subQ(lv, kinds, ok){
  const want = lv === "medium" ? q => negAns(q) || Math.random() < .3 : lv === "spicy" ? q => fracAns(q) || Math.random() < .35 : null;
  return toolQ(3, kinds, ANS[lv], q => tameQ(lv)(q) && !!substOf(q) && (!want || want(q)) && (!ok || ok(q)));
}
/* which equation in one letter comes next? */
function sWhichEq(lv, kind){
  const q = subQ(lv, kind, q => { const s = substOf(q); return s && !s.subj && (s.k === "same" ? s.eq.L.length === 2 && s.eq.R.length === 2 : hasBr(s.eq)); });
  if(!q) return null;
  const s = substOf(q), v = s.ov, right = oneH(s.eq, v);
  let wr = [];
  if(s.k === "same"){
    const r1 = s.eq.L, r2 = s.eq.R, dropX = r2.filter(t => t.t !== "x"), dropN = r1.filter(t => t.t !== "n");
    const flip = r2.map(t => t.t === "x" ? { t:"x", c:qng(t.c) } : cloneT(t));
    wr = [dropX.length ? { L:r1, R:dropX } : null, dropN.length ? { L:dropN, R:r2 } : null, { L:r1, R:flip }].filter(Boolean).map(e => oneH(e, v));
  } else {
    wr = [sideMapE(s.eq, bNoBr), sideMapE(s.eq, bSign), { L:toOne(s.fromE.R), R:s.into.R.map(t => t.v === "n" ? N(t.c) : X(t.c)) }].map(e => oneH(e, v));
  }
  const opts = mcOf(right, wr);
  if(opts.length < 3) return null;
  const how = s.k === "same" ? `Both equations say what ${LV(s.l)} is, so the two right sides are equal.` : `${TAG[s.fromI]} says what ${LV(s.l)} is. Put all of it, in brackets, in place of ${LV(s.l)} in ${TAG[s.intoI]}.`;
  const it = item({ cat:"sl-sub", q:s.k === "same" ? `Both equations say what ${LV(s.l)} is. Which equation in ${LV(v)} comes next?` : `Put ${TAG[s.fromI]} into ${TAG[s.intoI]}. Which equation in ${LV(v)} do you get?`,
    working:pairH(q.e1, q.e2), mc:opts, mcMath:true, why:why(`${how} ${right}`) });
  return withModel(it, q, "lines", "work");
}
/* solve the pair by substitution */
function sSolve(lv, kinds, o){
  o = o || {};
  const q = subQ(lv, kinds, o.ok); if(!q) return null;
  const it = ptItem({ cat:"sl-solve", q:o.ask || `Solve by substitution.`, working:pairH(q.e1, q.e2), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    whyIt:it => `${ansXY(q.X, q.Y)}${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
/* one letter is found: find the other */
function sOther(lv, kinds){
  const q = subQ(lv, kinds, q => !qeq(q.X, q.Y)); if(!q) return null;
  const s = substOf(q), first = s.ov, want = s.l, fv = first === "x" ? q.X : q.Y, wv = want === "x" ? q.X : q.Y;
  const useI = s.k === "same" ? 1 : s.fromI;
  const it = item({ cat:"sl-other", q:`Solving gave ${M(`${LV(first)} = ${numH(fv)}`)}. Find ${LV(want)}.`, working:pairH(q.e1, q.e2),
    lines:[`${LV(want)} = @F0@`], fields:[num(wv, { slips:[{ v:fv, msg:`That's ${LV(first)}. Put ${LV(first)} = ${numH(fv)} into one of the equations and find ${LV(want)}.` }] })],
    why:why(`Put ${LV(first)} = ${numH(fv)} into ${TAG[useI]}: ${chkH(useI === 1 ? q.e1 : q.e2, q.X, q.Y).h.replace(/ <b class="okM">✓<\/b>/, "")}, so ${LV(want)} = ${numH(wv)}.`) });
  return withModel(it, q, "before:find", "work");
}
/* still true? */
function sCheck(lv, kinds){
  const q = subQ(lv, kinds || ["yy", "into"]); if(!q) return null;
  const right = Math.random() < .45;
  let X0 = q.X, Y0 = q.Y;
  if(!right){
    const ye = [q.e1, q.e2].find(e => e.f === "y");
    if(ye){ X0 = qa(q.X, Q(pick([-2, -1, 1, 2]))); Y0 = qOf(yAt(ye, qv(X0))); } else { X0 = q.Y; Y0 = q.X; if(qeq(X0, Y0)) Y0 = qa(Y0, ONE); }
  }
  const c1 = chkH(q.e1, X0, Y0), c2 = chkH(q.e2, X0, Y0), ok = c1.ok && c2.ok;
  return item({ cat:"sl-check", q:`Is ${M(`${LV("x")} = ${numH(X0)}, ${LV("y")} = ${numH(Y0)}`)} the solution of both?`, working:pairH(q.e1, q.e2),
    lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put the numbers into both: ${TAG[1]} ${c1.h}; ${TAG[2]} ${c2.h}. ${ok ? "Both true: it is the solution." : (c1.ok || c2.ok) ? `It makes only one of them true: that point is on one line but not where they cross.` : "Neither is true."}`) });
}
/* which first step? */
function sWhichLetter(lv){
  const q = subQ(lv, ["into", "brk", "subj"]); if(!q) return null;
  const sp = subPlan(q), l = sp.l, ov = other(l);
  const put = (f, i, ll) => `Put ${TAG[f]} into ${TAG[i]}, in place of ${LV(ll)}`;
  const right = sp.k === "subj" ? `Make ${LV(l)} the subject of ${TAG[sp.from]} first` : put(sp.from, sp.from === 1 ? 2 : 1, l);
  const wr = sp.k === "subj" ? [`Put ${TAG[sp.from]} into ${TAG[sp.from === 1 ? 2 : 1]}, in place of ${LV(l)}`, `Make ${LV(ov)} the subject of ${TAG[sp.from === 1 ? 2 : 1]} first`, "Add the two equations"]
    : [put(sp.from, sp.from === 1 ? 2 : 1, ov), put(sp.from === 1 ? 2 : 1, sp.from, l), "Add the two equations"];
  const it = item({ cat:"sl-sub", q:`To solve by substitution, what is the best first step?`, working:pairH(q.e1, q.e2), mc:mcOf(right, wr),
    why:why(sp.k === "subj" ? `Neither equation has a letter on its own yet. ${TAG[sp.from]} has 1${LV(l)}, so it is quick to make ${LV(l)} the subject; then put it into the other.` : `${TAG[sp.from]} says what ${LV(l)} is (${LV(l)} on its own), so put it into the other equation in place of ${LV(l)}.`) });
  return withModel(it, q, "lines", "work");
}
/* spot the mistake: the bracket */
function sMistake(lv){
  const neg = lv === "medium" || lv === "spicy";
  const q = subQ(lv === "spicy" ? "medium" : lv, ["into", "brk"], q => { const s = substOf(q); if(!s || !hasBr(s.eq)) return false; const b = brOf(s.eq); return b.in.length === 2 && b.in.some(u => u.t === "n") && (neg ? qv(b.k) < 0 : qv(b.k) > 1) && b.in.every(u => !qz(u.c)); });
  if(!q) return null;
  const s = substOf(q), v = s.ov, b = brOf(s.eq), bad = sideMapE(s.eq, neg ? bSign : bNoBr);
  FMT.v = v;
  const P = pathOf(bad), last = P.lines[P.lines.length - 1];
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe"]);
  const lines = [bad, P.lines.length > 2 ? P.lines[1] : null, last].filter(Boolean);
  const work = `<div class="stWork"><div class="who">${who} put ${TAG[s.fromI]} into ${TAG[s.intoI]}:</div>${lines.map(e => `<div class="wkL">${oneH(e, v)}</div>`).join("")}</div>`;
  const k = b.k, inn = b.in, i2 = inn.find(u => u.t === "n");
  FMT.v = v;
  const right = neg ? `The sign is wrong: ${numH(k)} × ${inH(i2.c)} = ${numH(qm(k, i2.c))}` : `The bracket was left out: ${numH(k)} must multiply ${sideH([inn[1]])} too, not just ${sideH([inn[0]])}`;
  const it = item({ cat:"sl-mistake", q:`${who}'s answer doesn't make both equations true. What went wrong?`, working:pairH(q.e1, q.e2, { small:true }) + work,
    mc:mcOf(right, [`The ${LV(v)}-terms were collected wrongly`, `${LV(s.l)} should have been put into the other equation`, "Nothing: the working is right"]),
    why:why(`${right}. The right line is ${oneH(s.eq, v)}.`) });
  return withModel(it, q, "lines", "work");
}
/* make y the subject (typed) */
function sSubject(lv){
  const q = subQ(lv === "spicy" ? "medium" : lv, ["subj"]); if(!q) return null;
  const sp = subPlan(q), e = sp.from === 1 ? q.e1 : q.e2, P = subjectPath(e, sp.l);
  const ex = subQ(lv === "spicy" ? "medium" : lv, ["subj"]);
  const it = item({ cat:"sl-subject", q:`Make ${LV(sp.l)} the subject of this equation.`, working:M(e2H(e)),
    lines:[`@F0@`], fields:[{ t:"eq2", target:P.e, form:sp.l }],
    why:why(`Get ${LV(sp.l)} on its own: ${P.moves.map(m => itH(move2T(m))).join(", then ")} on both sides. ${M(e2H(P.e))}`) });
  return ex ? withModel(it, ex, "subj", "work", { example:true, lock:true }) : it;
}
/* no solution or infinitely many, by substitution */
function sNone(lv){
  const k = pick(["none", "all"]);
  const q = fresh(() => {
    const m = pick([-3, -2, 2, 3]), b = rnd(-5, 7), s = pick([2, 3]), d = k === "none" ? pick([-6, -4, -3, 3, 5, 7]) : 0;
    const qq = { tab:3, kind:"into", e1:yF(m, b), e2:sF(-m * s, s, s * b + d), none:k === "none", all:k === "all" };
    if(!okQ2(qq)) return null; qq._R = derive(qq); return qq._R ? qq : null;
  }, pairKey);
  if(!q) return null;
  const it = item({ cat:"sl-howmany", q:`Solve by substitution. What happens?`, working:pairH(q.e1, q.e2),
    mc:mcOf(k === "none" ? "Every x cancels and what is left is false: no solution" : "Every x cancels and what is left is always true: infinitely many solutions",
      [k === "none" ? "Every x cancels and what is left is always true: infinitely many solutions" : "Every x cancels and what is left is false: no solution", `One solution: ${LV("x")} = 0`, "One solution, but it is a fraction"]),
    why:why(`Put ${TAG[1]} into ${TAG[2]}: the ${LV("x")}-terms cancel. ${k === "none" ? "What is left is a false statement, so no pair works: the lines are parallel." : "What is left is always true: the two equations are the same line."}`) });
  return withModel(it, q, "lines", "work");
}
/* find the missing number from where they cross */
function sK(lv){
  return fresh(() => {
    const X0 = pick([-3, -2, 2, 3, 4]), m = pick([-2, -1, 1, 2, 3]), b = rnd(-5, 6), c = rnd(-6, 6), Y0 = m * X0 + b;
    if((Y0 - c) % X0) return null;
    const kk = (Y0 - c) / X0; if(kk === m || !kk || Math.abs(kk) > 9) return null;
    const ys = yF(m, b);
    return item({ cat:"sl-k", q:`These lines cross where ${M(`${LV("x")} = ${X0 < 0 ? "−" + -X0 : X0}`)}. What is ${LV("k")}?`,
      working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${LV("y")}</span><span class="E">=</span><span class="R e1">${side2H(ys.R)}</span><span class="tg t2">②</span><span class="L e2">${LV("y")}</span><span class="E">=</span><span class="R e2">${LV("k")}${LV("x")}${c ? `<span class="op">${c < 0 ? "−" : "+"}</span>${Math.abs(c)}` : ""}</span></div>`,
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(kk), { slips:[{ v:Q(Y0), msg:`That's the ${LV("y")}-value where they cross. Put it into ${TAG[2]} to find ${LV("k")}.` }] })],
      why:why(`At ${LV("x")} = ${X0}, ${TAG[1]} gives ${LV("y")} = ${Y0}. The point is on ${TAG[2]} too: ${Y0} = ${LV("k")} × ${inH(Q(X0))} ${c < 0 ? "−" : "+"} ${Math.abs(c)}, so ${LV("k")} = ${kk}.`) });
  }, x => "k" + x.q);
}

/* ---------------- ELIMINATION (tab 4) ---------------- */
function elimQ(lv, kinds, ok){
  const want = lv === "medium" ? q => negAns(q) || Math.random() < .3 : lv === "spicy" ? q => fracAns(q) || Math.random() < .3 : null;
  const gentle = q => lv !== "sweet" || [q.e1, q.e2].flatMap(e => e.L).filter(t => t.v !== "n" && qv(t.c) < 0).length <= 1;
  return toolQ(4, kinds, ANS[lv], q => (q.none || q.all || tameQ(lv)(q)) && gentle(q) && (q.none || q.all || !!elimPlan(q)) && (!want || q.none || q.all || want(q)) && (!ok || ok(q)));
}
/* the receipts: a bar model, then letters */
function receiptsH(r){
  const it = r.it, nm = (n, s) => `${n} ${n === 1 ? it[s] : it[s + 1]}`;
  const one = (i, b, c) => `<div class="rcpt r${i}"><div class="rcH">Receipt ${TAG[i]}</div><div class="rcL"><span>${nm(r.a, 0)}</span></div><div class="rcL"><span>${nm(b, 2)}</span></div><div class="rcT"><span>Total</span><b>$${c}</b></div></div>`;
  return `<div class="rcpts">${one(1, r.b1, r.c1)}${one(2, r.b2, r.c2)}</div>`;
}
function eReceipt(lv, which){
  const q = toolQ(4, "rec", "pos", q => q.rec.b1 - q.rec.b2 <= (lv === "sweet" ? 2 : 3)); if(!q) return null;
  const r = q.rec, it0 = r.it, askY = which === "Y" || (which == null && Math.random() < .5), dd = r.b1 - r.b2;
  const ans = askY ? Q(r.Y) : Q(r.X);
  const it = item({ cat:"sl-receipts", q:`Every ${it0[0]} costs the same, and so does every ${it0[2]}. How much is one ${askY ? it0[2] : it0[0]}?`, working:receiptsH(r),
    lines:[`<span class="wordLab">one ${askY ? it0[2] : it0[0]}</span> = $@F0@`], fields:[num(ans, { slips:askY ? [{ v:Q(r.c1 - r.c2), msg:`$${r.c1 - r.c2} is the cost of the extra ${nm2(dd, it0)}. Share it between them.` }] : [{ v:Q(r.Y), msg:`That's one ${it0[2]}. Now find one ${it0[0]}.` }] })],
    why:why(`Both receipts have the same ${it0[1]}, so the difference, $${r.c1} − $${r.c2} = $${r.c1 - r.c2}, is the extra ${nm2(dd, it0)}: one ${it0[2]} is $${r.Y}.${askY ? "" : ` Then receipt ${TAG[2]}: ${r.a === 1 ? `the ${it0[0]}` : `${r.a} ${it0[1]}`} cost $${r.c2} − $${r.Y * r.b2} = $${r.c2 - r.Y * r.b2}, so one ${it0[0]} is $${r.X}.`}`) });
  const stop = askY ? (lv === "sweet" && dd > 1 ? "diff" : "bars") : (lv === "sweet" ? "one" : "diff");
  return withModel(it, q, stop, "graph", { lock:false });
}
const nm2 = (n, it) => n === 1 ? it[2] : `${n} ${it[3]}`;
/* add or take away? */
function eAddTake(lv, kind){
  const q = elimQ(lv, kind || ["sub", "add"], q => { const p = elimPlan(q); return p && p.m1 === 1 && p.m2 === 1; }); if(!q) return null;
  const pl = elimPlan(q), take = pl.op === "−";
  const T = "Take one from the other", A = "Add them";
  const it = item({ cat:"sl-elim", q:`Which gets rid of a letter in <b>one</b> step?`, working:pairH(q.e1, q.e2),
    mc:mcFixed([[T, take], [A, !take], ["Multiply one of them by 2 first", false], ["Neither: no letter can go", false]]),
    why:why(take ? `Both have the same ${LV(pl.l)}-term, so taking one equation from the other leaves no ${LV(pl.l)}.` : `The ${LV(pl.l)}-terms are opposites (one +, one −), so adding the equations leaves no ${LV(pl.l)}.`) });
  return withModel(it, q, "lines", "work");
}
/* the result of ① − ② (or ① + ②) */
function combOf(q){
  const pl = elimPlan(q); if(!pl || pl.m1 !== 1 || pl.m2 !== 1) return null;
  const keep = other(pl.l), op = pl.op;
  let first = q.e1, second = q.e2, fi = 1, si = 2;
  const R0 = combE(q.e1, q.e2, op), kc = keep === "x" ? R0.a : R0.b;
  if(op === "−" && qv(kc) < 0){ first = q.e2; second = q.e1; fi = 2; si = 1; }
  return { pl, keep, op, first, second, fi, si, R:combE(first, second, op), W:combE(first, second, op === "−" ? "+" : "−") };
}
const resH = (a, b, c) => M(e2H({ L:nz2([T2("x", a), T2("y", b)]), R:[T2("n", c)] }));
function eResult(lv, kind){
  const q = elimQ(lv, kind || ["sub", "add"], q => !!combOf(q)); if(!q) return null;
  const C = combOf(q), R = C.R, W = C.W, label = `${TAG[C.fi]} ${C.op} ${TAG[C.si]}`;
  const right = resH(R.a, R.b, R.c);
  const wr = [resH(W.a, W.b, W.c), resH(R.a, R.b, W.c), resH(C.keep === "x" ? W.a : R.a, C.keep === "y" ? W.b : R.b, R.c)];
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-elim", q:`What do you get from ${M(label)}?`, working:pairH(q.e1, q.e2), mc:opts, mcMath:true,
    why:why(`${C.op === "−" ? "Take" : "Add"} each column: the ${LV(C.pl.l)}-terms ${C.op === "−" ? "match, so they take away to 0" : "are opposites, so they add to 0"}, and ${C.op === "−" ? "take away" : "add"} the ${LV(C.keep)}-terms and the numbers too: ${right}.`) });
  return withModel(it, q, "lines", "work");
}
/* solve by elimination */
function eSolve(lv, kinds){
  const q = elimQ(lv, kinds); if(!q) return null;
  const it = ptItem({ cat:"sl-solve", q:`Solve by elimination.`, working:pairH(q.e1, q.e2), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    whyIt:it => `${ansXY(q.X, q.Y)}${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
/* multiply first: by what? */
function scaleOne(q){ const pl = elimPlan(q); return pl && ((pl.m1 > 1) !== (pl.m2 > 1)) ? pl : null; }
function eScaleBy(lv){
  const q = elimQ(lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
  const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2;
  const it = item({ cat:"sl-scale", q:`To make the ${LV(pl.l)}-terms match, what do you multiply ${TAG[i]} by?`, working:pairH(q.e1, q.e2),
    lines:[`${TAG[i]} × @F0@`], fields:[num(Q(m), { int:true })],
    why:why(`${TAG[i === 1 ? 2 : 1]} has ${Math.abs(qv((i === 1 ? abc(q.e2) : abc(q.e1))[pl.l === "x" ? "a" : "b"]))}${LV(pl.l)}; multiply every term of ${TAG[i]} by ${m} and its ${LV(pl.l)}-term matches.`) });
  return withModel(it, q, "lines", "work");
}
function eScaledEq(lv){
  const q = elimQ(lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
  const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2, e = i === 1 ? q.e1 : q.e2, r = abc(e);
  const MQ2 = Q(m), x = qm(r.a, MQ2), y = qm(r.b, MQ2), c = qm(r.c, MQ2);
  const right = resH(x, y, c), lt = pl.l;
  const wr = [resH(x, y, r.c), lt === "x" ? resH(x, r.b, c) : resH(r.a, y, c), lt === "x" ? resH(x, r.b, r.c) : resH(r.a, y, r.c)];
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-scale", q:`What is ${M(`${TAG[i]} × ${m}`)}?`, working:pairH(q.e1, q.e2), mc:opts, mcMath:true,
    why:why(`Multiply <b>every</b> term by ${m}, on both sides, so the equation stays true: ${right}.`) });
  return withModel(it, q, "lines", "work");
}
/* spot the mistake */
function eMistake(lv, type){
  type = type || (lv === "mild" ? pick(["onlyLeft", "sameSign"]) : pick(["onlyLeft", "subSign", "sameSign"]));
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Grace"]);
  let q, work, right, whyT;
  if(type === "onlyLeft"){
    q = elimQ(lv === "spicy" ? "medium" : lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
    const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2, r = abc(i === 1 ? q.e1 : q.e2);
    work = `<div class="stWork"><div class="who">${who} wrote:</div><div class="wkL">${M(`${TAG[i]} × ${m}:&ensp;`)}${resH(qm(r.a, Q(m)), qm(r.b, Q(m)), r.c)}</div></div>`;
    right = `Only the left side was multiplied: ${numH(r.c)} must be × ${m} too`;
    whyT = `Multiplying keeps an equation true only if <b>both</b> sides are multiplied: ${resH(qm(r.a, Q(m)), qm(r.b, Q(m)), qm(r.c, Q(m)))}.`;
  } else if(type === "subSign"){
    q = elimQ(lv === "spicy" ? "medium" : lv, "sub", q => { const C = combOf(q); if(!C || C.op !== "−") return false; const kt = C.keep === "x" ? "a" : "b"; return qv(abc(C.second)[kt]) < 0; }); if(!q) return null;
    const C = combOf(q), kt = C.keep === "x" ? "a" : "b", A = abc(C.first), Bq = abc(C.second);
    const badK = qs(A[kt], qab(Bq[kt]));                     /* took away 2y instead of −2y */
    const bad = C.keep === "x" ? resH(badK, ZERO, C.R.c) : resH(ZERO, badK, C.R.c);
    work = `<div class="stWork"><div class="who">${who} worked out ${M(`${TAG[C.fi]} − ${TAG[C.si]}`)}:</div><div class="wkL">${bad}</div></div>`;
    right = `Taking away ${numH(Bq[kt])}${LV(C.keep)} is the same as adding ${numH(qab(Bq[kt]))}${LV(C.keep)}`;
    whyT = `${numH(A[kt])}${LV(C.keep)} − (${numH(Bq[kt])}${LV(C.keep)}) = ${numH(C.R[kt === "a" ? "a" : "b"])}${LV(C.keep)}, not ${numH(badK)}${LV(C.keep)}. The right line is ${resH(C.R.a, C.R.b, C.R.c)}.`;
  } else {
    q = elimQ(lv === "spicy" ? "medium" : lv, "sub", q => { const C = combOf(q); return C && C.op === "−"; }); if(!q) return null;
    const C = combOf(q);
    work = `<div class="stWork"><div class="who">${who} worked out ${M(`${TAG[1]} + ${TAG[2]}`)}:</div><div class="wkL">${resH(combE(q.e1, q.e2, "+").a, combE(q.e1, q.e2, "+").b, combE(q.e1, q.e2, "+").c)}</div><div class="who">and is stuck: there are still two letters.</div></div>`;
    right = `The ${LV(C.pl.l)}-terms are the same, so take one from the other instead of adding`;
    whyT = `Adding only gets rid of a letter when its terms are opposites. Here the ${LV(C.pl.l)}-terms match, so take one equation from the other: ${resH(C.R.a, C.R.b, C.R.c)}.`;
  }
  const others = ["Only the left side was multiplied: the right side must be multiplied too", "Taking away a negative is the same as adding", "The letters should be added first, then the numbers", "Nothing: the working is right"];
  const wr = others.filter(o => o.split(":")[0] !== right.split(":")[0]).slice(0, 3);
  const it = item({ cat:"sl-mistake", q:`What went wrong?`, working:pairH(q.e1, q.e2, { small:true }) + work, mc:mcOf(right, wr), why:why(whyT) });
  return withModel(it, q, "lines", "work");
}
/* parallel or the same line */
function eSpecial(lv){
  const q = elimQ(lv, "special"); if(!q) return null;
  const k = q.none ? "none" : "all";
  const it = item({ cat:"sl-howmany", q:`Solve by elimination. What happens?`, working:pairH(q.e1, q.e2),
    mc:mcFixed([["Both letters go and 0 = a number that isn't 0: no solution", k === "none"], ["Both letters go and 0 = 0: infinitely many solutions", k === "all"], [`One solution: ${LV("x")} = 0, ${LV("y")} = 0`, false], ["One solution, with fractions", false]]),
    why:why(k === "none" ? `${TAG[2]}'s letter terms are ${TAG[1]}'s multiplied, but not its number: make them match and take away, and every letter goes, leaving 0 = a number that isn't 0. Never true: parallel lines.` : `${TAG[2]} is ${TAG[1]} multiplied through: make them match and take away, and everything goes: 0 = 0, always true. The same line.`) });
  return withModel(it, q, "lines", "work");
}
/* why it works */
function eWhy(lv){
  const q = elimQ("medium", ["sub", "add"]); if(!q) return null;
  const C = combOf(q) || { op:"−", fi:1, si:2 };
  return item({ cat:"sl-why", q:`Why does the answer to ${M(`${TAG[C.fi]} ${C.op} ${TAG[C.si]}`)} also solve the pair?`, working:pairH(q.e1, q.e2),
    mc:mcOf(`At the solution both are true, so equal things are ${C.op === "−" ? "taken from" : "added to"} equal things: the new line goes through the same point`,
      ["Taking away always makes the numbers smaller", `Because ${LV("x")} and ${LV("y")} are always equal`, "It only works when the answer is a whole number"]),
    why:why(`At the point that solves both, each side of ${TAG[1]} is equal and each side of ${TAG[2]} is equal. ${C.op === "−" ? "Taking equal things from equal things" : "Adding equal things to equal things"} keeps them equal, so the new equation is true at that same point: its line passes through where ${TAG[1]} and ${TAG[2]} cross.`) });
}

/* ---------------- WORD PROBLEMS (tab 5) ---------------- */
const storyH = st => `<div class="story">${st.storyParts.join("")}</div>`;
const letH = st => `<div class="letLine">Let ${LV("x")} = ${st.let[0]} and ${LV("y")} = ${st.let[1]}.</div>`;
function wordQ(lv, kinds, ok){ return toolQ(5, kinds, "pos", q => (lv !== "sweet" || bigOf(q) <= 60) && (!ok || ok(q))); }
const pairMini = (a, b) => `<span class="mcPair">${M(e2H(a))}<br>${M(e2H(b))}</span>`;
/* the wrong pairs a story tempts */
function wrongPairs(q){
  const st = q.st, A = abc(q.e1), C = abc(q.e2), n = v => qv(v);
  switch(st.kind){
    case "tickets": return [[sF(1, 1, n(C.c)), sF(n(C.a), n(C.b), n(A.c))], [sF(1, 1, n(A.c)), sF(n(C.b), n(C.a), n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "sumdiff": return [[sF(1, 1, n(C.c)), sF(1, -1, n(A.c))], [sF(1, 1, n(A.c)), sF(-1, 1, n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "coins": return [[sF(1, 1, n(C.c)), sF(1, 2, n(A.c))], [sF(1, 1, n(A.c)), sF(2, 1, n(C.c))], [sF(1, 1, n(A.c)), sF(1, 1, n(C.c))]];
    case "ages": { const kk = Math.abs(qv(q.X) - qv(q.Y)), S2 = n(C.c);
      return [[yF(1, kk), sF(1, 1, S2)], [xF(1, kk), sF(1, -1, S2)], [xF(kk, 0), sF(1, 1, S2)]]; }
    case "plans": { const a = qv(abc(q.e1).a) * -1, J = qv(abc(q.e1).c), b = qv(abc(q.e2).a) * -1, K = qv(abc(q.e2).c);
      return [[yF(J, a), yF(K, b)], [yF(a, J), yF(a, K)], [yF(a + J, 0), yF(b + K, 0)]]; }
    case "rect": { const kk = qv(q.X) - qv(q.Y), P2 = n(C.c);
      return [[xF(1, kk), sF(1, 1, P2)], [yF(1, kk), sF(2, 2, P2)], [xF(kk, 0), sF(2, 2, P2)]]; }
  }
  return [];
}
function wWhichPair(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, right = pairMini(q.e1, q.e2);
  const wr = wrongPairs(q).filter(p => !(sameLine(abc(p[0]), q.e1) && sameLine(abc(p[1]), q.e2))).map(p => pairMini(p[0], p[1]));
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-write", q:`Which pair of equations matches the story?`, story:storyH(st) + letH(st), mc:opts, mcMath:true, mcGrid:true,
    why:why(`“${st.s1}” gives ${M(e2H(q.e1))}, and “${st.s2}” gives ${M(e2H(q.e2))}.`) });
  return withModel(it, q, "let", "work");
}
const ptLabels = st => [cap(st.ax.x), cap(st.ax.y)].map(s => `<span class="ptW">${esc(s)}</span>`);
function wSolve(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, [lx, ly] = ptLabels(st);
  const it = ptItem({ cat:"sl-story", q:`Answer the question in the story.`, story:storyH(st) + (lv === "sweet" || lv === "mild" ? letH(st) : ""),
    lx, ly, X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q, words:true,
    whyIt:it => `${st.ans}.${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
function wCheckStory(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, right = Math.random() < .45, d = pick([1, 2]);
  const X0 = right ? q.X : qa(q.X, Q(d)), Y0 = right ? q.Y : qs(q.Y, Q(d));
  if(qv(Y0) <= 0) return null;
  const c1 = at2(q.e1, X0, Y0), c2 = at2(q.e2, X0, Y0);
  const who = pick(["Ava", "Ben", "Zoe", "Leo", "Priya", "Tane"]);
  const it = item({ cat:"sl-check", q:`${who} says ${M(`${LV("x")} = ${numH(X0)}`)} and ${M(`${LV("y")} = ${numH(Y0)}`)}. Does that fit <b>both</b> facts in the story?`, story:storyH(st) + letH(st),
    lines:[`@F0@`], fields:[yn(c1 && c2 ? "yes" : "no")],
    why:why(`Check each fact: ${TAG[1]} ${chkH(q.e1, X0, Y0).h}; ${TAG[2]} ${chkH(q.e2, X0, Y0).h}.${c1 && !c2 ? " It fits the first fact but not the second." : !c1 && c2 ? " It fits the second fact but not the first." : ""}`) });
  return withModel(it, q, "fact2", "work");
}
function plansNames(st){ return [st.s1.split(" costs")[0].split(" has")[0], st.s2.split(" costs")[0].split(" has")[0]]; }
function wMeaning(lv){
  const q = wordQ(lv, ["plans", "tickets"]); if(!q) return null;
  const st = q.st, X = qv(q.X), Y = qv(q.Y);
  let right, wr;
  if(st.kind === "plans"){
    const [A, B2] = plansNames(st), u = st.ax.x;
    right = `After ${X} ${u}, ${A} and ${B2} both cost $${Y}`;
    wr = [`${A} costs $${X} and ${B2} costs $${Y}`, `After ${Y} ${u}, they both cost $${X}`, `${B2} is cheaper for ${X} ${u}, then ${A}`];
  } else {
    right = `${X} adult tickets and ${Y} child tickets: both facts are true`;
    wr = [`${X} tickets cost $${Y} altogether`, `${Y} adult tickets and ${X} child tickets`, `An adult ticket costs $${X} and a child ticket $${Y}`];
  }
  return item({ cat:"sl-meaning", q:`The lines for this story cross at ${M(ptH(q.X, q.Y))}. What does that point mean?`, story:storyH(st) + letH(st), mc:mcOf(right, wr),
    why:why(`${LV("x")} is ${st.let[0]} and ${LV("y")} is ${st.let[1]}. The crossing point fits both facts: ${st.ans}.`) });
}
function wCheaper(lv){
  const q = wordQ(lv, ["plans"]); if(!q) return null;
  const st = q.st, X = qv(q.X), [A, B2] = plansNames(st), u = st.ax.x;
  const a = -qv(abc(q.e1).a), J = qv(abc(q.e1).c), b = -qv(abc(q.e2).a), K = qv(abc(q.e2).c);
  const after = Math.random() < .6, N = after ? X + rnd(2, 8) : rnd(1, X - 1);
  if(N <= 0) return null;
  const cA = J + a * N, cB = K + b * N, right = cA < cB ? A : B2;
  return item({ cat:"sl-meaning", q:`Which is cheaper for ${N} ${u}?`, story:storyH(st), mc:mcFixed([[A, right === A], [B2, right === B2], ["They cost the same", false]]),
    why:why(`${A}: $${J} + ${N} × $${a} = $${cA}. ${B2}: ${K ? `$${K} + ` : ""}${N} × $${b} = $${cB}. They cost the same at ${X} ${u}; ${after ? `after that, the one that costs less each ${u.replace(/s$/, "")} is cheaper` : "before that, the one with the smaller joining fee is cheaper"}: ${right}.`) });
}
/* write one fact as an equation (typed) */
function wWriteOne(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st, which = Math.random() < .5 ? 1 : 2, e = which === 1 ? q.e1 : q.e2, oe = which === 1 ? q.e2 : q.e1;
  const ex = wordQ(lv, [st.kind]);
  const it = item({ cat:"sl-write", q:`Write an equation for the ${which === 1 ? "first" : "second"} fact: <b>“${which === 1 ? st.s1 : st.s2}”</b>.`, story:storyH(st) + letH(st),
    lines:[`@F0@`], fields:[{ t:"eq2", target:e, other:oe }],
    why:why(`“${which === 1 ? st.s1 : st.s2}”: ${M(e2H(e))}.`) });
  return ex ? withModel(it, ex, "fact2", "work", { example:true, lock:true }) : it;
}
function wMistake(lv){
  const q = wordQ(lv, ["tickets", "coins", "ages"]); if(!q) return null;
  const st = q.st, who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe"]), A = abc(q.e1), C = abc(q.e2);
  let bad, right, whyT;
  if(st.kind === "tickets"){ bad = [q.e1, sF(1, 1, qv(C.c))]; right = "The second fact is about money: each number of tickets must be multiplied by its price"; whyT = `“${st.s2}” is a total in dollars: ${M(e2H(q.e2))}.`; }
  else if(st.kind === "coins"){ bad = [q.e1, sF(1, 1, qv(C.c))]; right = "The second fact is about value: the $2 coins are worth 2 each, so 2y"; whyT = `“${st.s2}”: ${M(e2H(q.e2))}.`; }
  else { const kk = qv(q.X) - qv(q.Y); bad = [yF(1, kk), q.e2]; right = `The first equation is the wrong way round: ${st.let[0].replace(/'s age/, "")} is the older one, so ${LV("x")} = ${LV("y")} + ${kk}`; whyT = `“${st.s1}”: ${M(e2H(q.e1))}.`; }
  const work = `<div class="stWork"><div class="who">${who} wrote:</div><div class="wkL">${M(e2H(bad[0]))}</div><div class="wkL">${M(e2H(bad[1]))}</div></div>`;
  return item({ cat:"sl-mistake", q:`What is wrong with ${who}'s equations?`, story:storyH(st) + letH(st), working:work,
    mc:mcOf(right, ["The letters should be a and b, not x and y", "The two equations should be added first", "Nothing: they match the story", st.kind === "tickets" ? "The first equation should be x − y" : "The first fact should use the prices"]),
    why:why(whyT) });
}
/* write both facts (typed) */
function wWriteBoth(lv, kinds){
  const q = wordQ(lv, kinds); if(!q) return null;
  const st = q.st;
  return item({ cat:"sl-write", q:`Write the two equations for this story.`, story:storyH(st) + letH(st),
    lines:[`<span class="eqLab">${TAG[1]}</span>@F0@`, `<span class="eqLab">${TAG[2]}</span>@F1@`], fields:[{ t:"eq2", either:[q.e1, q.e2] }, { t:"eq2", either:[q.e1, q.e2] }], both:true,
    why:why(`“${st.s1}” gives ${M(e2H(q.e1))}; “${st.s2}” gives ${M(e2H(q.e2))}.`) });
}

/* =====================================================================
   THE PAPERS: ten questions a level, a ladder of what is asked
   ===================================================================== */
const PLANS = {
  graph:{
    sweet:[gPairs, gOnLine, gTable, gRead, gBothTable, gPairs, gRead, gTable, gOnLine, gRead],
    mild:[gIntercepts, gRead, gHowManyPic, gClickOn1, gIntercepts, gHowManyPic, gBothTable, gRead, gClickOn1, gHowManyPic],
    medium:[gIntercepts, gHowManyEq, gEstimate, gRead, gHowManyEq, gEstimate, gIntercepts, gHowManyPic, gClickOn1, gRead],
    spicy:[gEstExact, gKParallel, gCSame, gMissing, gHowManyEq, gEstExact, gKParallel, gMissing, gCSame, gHowManyEq]
  },
  sub:{
    sweet:[lv => sWhichEq(lv, "yy"), lv => sSolve(lv, "yy"), lv => sWhichEq(lv, "into"), lv => sOther(lv, "into"), lv => sSolve(lv, "into"), lv => sCheck(lv), lv => sSolve(lv, "yy"), lv => sOther(lv, "yy"), lv => sSolve(lv, "into"), lv => sWhichEq(lv, ["into", "yy"])],
    mild:[lv => sWhichEq(lv, "brk"), lv => sSolve(lv, "brk"), sWhichLetter, sMistake, lv => sSolve(lv, "into"), lv => sOther(lv, "brk"), lv => sSolve(lv, "yy"), lv => sWhichEq(lv, "into"), lv => sSolve(lv, "brk"), lv => sCheck(lv, ["brk", "into"])],
    medium:[sSubject, lv => sSolve(lv, "subj"), sMistake, lv => sSolve(lv, "into"), sWhichLetter, lv => sSolve(lv, "brk"), sSubject, lv => sSolve(lv, "yy"), lv => sOther(lv, ["subj", "brk"]), lv => sSolve(lv, "subj")],
    spicy:[lv => sSolve(lv, "yy", { ok:fracAns }), sNone, sK, lv => sSolve(lv, "into", { ok:fracAns }), sMistake, sSubject, lv => sSolve(lv, "subj"), sNone, lv => sSolve(lv, "brk"), sK]
  },
  elim:{
    sweet:[lv => eReceipt(lv, "Y"), lv => eAddTake(lv, "sub"), lv => eResult(lv, "sub"), lv => eSolve(lv, "sub"), lv => eReceipt(lv, "X"), lv => eAddTake(lv, "add"), lv => eSolve(lv, "add"), lv => eResult(lv, "add"), lv => eSolve(lv, "sub"), lv => eReceipt(lv)],
    mild:[eScaleBy, eScaledEq, lv => eSolve(lv, "scale1"), lv => eMistake(lv, "onlyLeft"), lv => eReceipt(lv, "X"), lv => eSolve(lv, "add"), eScaleBy, lv => eSolve(lv, "scale1"), lv => eResult(lv, ["sub", "add"]), lv => eMistake(lv, "sameSign")],
    medium:[lv => eSolve(lv, "scale2"), eSpecial, lv => eMistake(lv, "subSign"), lv => eSolve(lv, "sub"), eScaledEq, lv => eSolve(lv, "scale1"), eSpecial, lv => eSolve(lv, "add"), lv => eResult(lv, ["sub", "add"]), lv => eSolve(lv, "scale2")],
    spicy:[lv => eSolve(lv, "scale2"), eWhy, gKParallel, lv => eSolve(lv, "scale1"), eMistake, eSpecial, lv => eSolve(lv, "add"), gCSame, lv => eSolve(lv, ["sub", "scale2"]), lv => eResult(lv, ["sub", "add"])]
  },
  words:{
    sweet:[lv => wWhichPair(lv, "sumdiff"), lv => wSolve(lv, "sumdiff"), lv => wWhichPair(lv, "coins"), lv => wSolve(lv, "coins"), lv => wCheckStory(lv, "coins"), lv => wSolve(lv, "ages"), lv => wWhichPair(lv, "ages"), lv => wSolve(lv, "sumdiff"), lv => wCheckStory(lv, "ages"), lv => wSolve(lv, "coins")],
    mild:[lv => wWhichPair(lv, "plans"), lv => wSolve(lv, "plans"), wMeaning, lv => wWhichPair(lv, "rect"), lv => wSolve(lv, "rect"), lv => wCheckStory(lv, "plans"), lv => wSolve(lv, "ages"), lv => wWhichPair(lv, "tickets"), lv => wSolve(lv, "coins"), wMeaning],
    medium:[lv => wWriteOne(lv, "tickets"), lv => wSolve(lv, "tickets"), wMistake, lv => wWriteOne(lv, "coins"), lv => wSolve(lv, "plans"), wMeaning, lv => wSolve(lv, "rect"), lv => wWriteOne(lv, "rect"), lv => wSolve(lv, "tickets"), wMistake],
    spicy:[wCheaper, lv => wSolve(lv, "tickets"), lv => wWriteBoth(lv, "coins"), wMeaning, lv => wSolve(lv, "plans"), lv => wWriteBoth(lv, "tickets"), lv => wSolve(lv, "rect"), wCheaper, wMistake, lv => wSolve(lv, "ages")]
  }
};
/* Mixed: two from Graphically, three each from Substitution and Elimination, two from Word problems (the solving ones first) */
const MIXP = { graph:[3, 4], sub:[1, 4, 2], elim:[3, 2, 6], words:[1, 4] };
const MIX_ORDER = ["graph", "sub", "elim", "words"];
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; FMT.v = "x";
  let fns;
  if(CFG.scope === "mix") fns = MIX_ORDER.flatMap(sc => MIXP[sc].map(i => PLANS[sc][lv][i]));
  else fns = PLANS[CFG.scope][lv].slice();
  const out = [];
  fns.forEach((fn, i) => {
    let it = makeOne(fn, lv);
    if(!it){ const all = CFG.scope === "mix" ? PLANS[MIX_ORDER[Math.min(3, Math.floor(i / 2.5))]][lv] : PLANS[CFG.scope][lv]; for(const g of shuffle(all)){ it = makeOne(g, lv); if(it) break; } }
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
/* the step that first shows a letter's value: the last move before "Find", else the step that made the one-letter line */
function revealIdx(){
  const f = idxK("find"); if(f < 0) return lastStep();
  for(let i = f - 1; i >= 1; i--){ const k = ST[i].kind; if(k === "move") return i; if(k === "subst" || k === "comb" || k === "special") return i; }
  return f;
}
function stopIndex(st){
  if(!st || st === "last") return lastStep();
  if(st === "reveal") return revealIdx() - 1;
  if(st === "method"){ const i = ST.findIndex((s, j) => j > 0 && ["method", "subj", "subst", "scale", "comb"].includes(s.kind)); const r = revealIdx() - 1; return i < 0 ? r : Math.min(i, r); }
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
const TAGLINE = it => it.example ? "A worked example (other numbers)" : it.mq.rec ? "The receipts" : "The model";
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
  $("vGraph").title = lockG ? "The graph shows where the lines cross, so it opens once you've checked" : "Show the graph";
  $("vGraph").querySelector(".t").textContent = MQ.mq.rec && S.step < idxK("letters") ? "The bars" : "The graph";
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
  S.step = 1; S.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:f.est ? "Type both numbers." : NUM_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(f.tol != null){
    if(Math.abs(qv(r.v) - qv(f.ans)) <= f.tol + 1e-9) return { ok:true };
    return { ok:false };
  }
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  if(f.int && !isInt(r.v)) return { ok:false };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg, v:r.v };
  return { ok:false, v:r.v };
}
/* a point clicked on the plane in the card */
function markCp(f, raw){
  if(!raw) return { invalid:"Click a point on the grid." };
  if(f.test(raw.x, raw.y)) return { ok:true };
  const h = f.hint ? f.hint(raw.x, raw.y) : "";
  return { ok:false, why:h };
}
/* an equation in x and y, typed: right when it is the same line (any form); a letter's subject form asked for is a nudge */
function markEq2(f, raw){
  if(empty(raw)) return { invalid:"Type the equation, with = in it." };
  const r = readEq2(raw);
  if(r.err) return { invalid:EQ2_MSG[r.err] || EQ2_MSG.read };
  if(qz(r.a) && qz(r.b)) return { invalid:"The equation needs an x or a y in it." };
  const targets = f.either || [f.target];
  const hit = targets.findIndex(e => sameLine(r, e));
  if(hit < 0){
    if(f.other && sameLine(r, f.other)) return { ok:false, why:"That's the other fact." };
    return { ok:false };
  }
  if(f.form){
    const s = f.form, o = other(s);
    const lone = side => side.n_t === 1 && qeq(side[s], ONE) && qz(side[o]) && qz(side.n);
    const L = r.L, R = r.R;
    const subjL = lone(L) && qz(R[s]), subjR = lone(R) && qz(L[s]);
    if(!subjL && !subjR) return { nudge:`That's equal, but ${s} isn't on its own yet: make ${s} the subject (${s} = …).` };
    const rest = subjL ? R : L;
    if(!rest.collected) return { nudge:"That's right, now tidy the other side: one term of each kind." };
  }
  return { ok:true, hit };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "cp") return markCp(f, raw);
  if(f.t === "eq2") return markEq2(f, raw);
  return { ok:false };
}
/* a pair: the usual slips named (swapped round, one letter right, on one line but not the other) */
function pairWhy(it, res, s){
  const p = it.pair; if(!p) return "";
  const vx = res[0].v, vy = res[1].v;
  const lx = p.lx || LV("x"), ly = p.ly || LV("y");
  if(vx && vy && qeq(vx, p.Y) && qeq(vy, p.X) && !qeq(p.X, p.Y)) return `The two numbers are the right ones but swapped round: ${lx} is ${numH(p.X)}.`;
  if(res[0].ok && !res[1].ok) return `${lx} is right. Put it into one of the equations to find ${ly}.`;
  if(res[1].ok && !res[0].ok) return `${ly} is right. Put it into one of the equations to find ${lx}.`;
  if(vx && vy && p.e1 && p.e2){
    const a = at2(p.e1, vx, vy), b = at2(p.e2, vx, vy);
    if(a && !b) return `That pair makes ${TAG[1]} true but not ${TAG[2]}: it is on line ${TAG[1]}, not where the lines cross.`;
    if(b && !a) return `That pair makes ${TAG[2]} true but not ${TAG[1]}: it is on line ${TAG[2]}, not where the lines cross.`;
  }
  return "";
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.both && res.every(r => r.ok) && res[0].hit === res[1].hit){ res[1] = { ok:false, why:"That's the same fact twice: write one equation for each fact." }; }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = pairWhy(it, res, s) || res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   A PLANE IN THE CARD: the two lines, to read, to click on, to estimate from
   ===================================================================== */
function planeGeom(pl){
  const V = pl.view, fine = !!V.fine;
  const x0 = fine ? V.x0 : Math.floor(V.x0), x1 = fine ? V.x1 : Math.ceil(V.x1), y0 = fine ? V.y0 : Math.floor(V.y0), y1 = fine ? V.y1 : Math.ceil(V.y1);
  const L = 34, R = 14, T = 12, Bm = 28, maxW = pl.maxW || 330, maxH = pl.maxH || 280;
  const u = Math.min((maxW - L - R) / (x1 - x0), (maxH - T - Bm) / (y1 - y0));
  const W = L + R + u * (x1 - x0), H = T + Bm + u * (y1 - y0);
  return { x0, x1, y0, y1, u, W, H, L, T, X:x => L + (x - x0) * u, Y:y => T + (y1 - y) * u, ix:px => x0 + (px - L) / u, iy:py => y1 - (py - T) / u, snap:pl.snap || 1 };
}
const fmtA = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r); };
function planeSVG(pl, o){
  o = o || {};
  const g = planeGeom(pl), out = [];
  const add = s => out.push(s);
  const lab = g.u >= 24 ? 1 : g.u >= 13 ? 2 : 5;
  add(`<rect x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}" fill="#fff"/>`);
  if(pl.minor){ for(let v = Math.ceil(g.x0 / pl.minor) * pl.minor; v <= g.x1 + 1e-9; v += pl.minor) add(`<line x1="${g.X(v)}" y1="${g.T}" x2="${g.X(v)}" y2="${g.Y(g.y0)}" stroke="#eef2f7" stroke-width="1"/>`);
    for(let v = Math.ceil(g.y0 / pl.minor) * pl.minor; v <= g.y1 + 1e-9; v += pl.minor) add(`<line x1="${g.L}" y1="${g.Y(v)}" x2="${g.X(g.x1)}" y2="${g.Y(v)}" stroke="#eef2f7" stroke-width="1"/>`); }
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) add(`<line x1="${g.X(x)}" y1="${g.T}" x2="${g.X(x)}" y2="${g.Y(g.y0)}" stroke="${x === 0 ? "#334155" : "#dbe3ee"}" stroke-width="${x === 0 ? 1.8 : 1}"/>`);
  for(let y = Math.ceil(g.y0); y <= g.y1; y++) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="${y === 0 ? "#334155" : "#dbe3ee"}" stroke-width="${y === 0 ? 1.8 : 1}"/>`);
  const fs = clamp(g.u * .5, 11, 14);
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x % lab === 0) add(`<text x="${g.X(x)}" y="${g.Y(g.y0) + fs + 6}" text-anchor="middle" font-size="${fs}" class="ax">${fmtA(x)}</text>`);
  for(let y = Math.ceil(g.y0); y <= g.y1; y++) if(y % lab === 0) add(`<text x="${g.L - 6}" y="${g.Y(y) + fs * .35}" text-anchor="end" font-size="${fs}" class="ax">${fmtA(y)}</text>`);
  add(`<text x="${g.X(g.x1) - 2}" y="${g.Y(g.y0) - 6}" text-anchor="end" font-size="${fs + 2}" class="axL">x</text><text x="${g.L + 6}" y="${g.T + fs + 2}" font-size="${fs + 2}" class="axL">y</text>`);
  add(`<clipPath id="cpc${o.id || 0}"><rect x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}"/></clipPath><g clip-path="url(#cpc${o.id || 0})">`);
  const tags = [], mt = pl.lines.length === 2 ? meet(pl.lines[0].e, pl.lines[1].e) : {}, cx = mt.x ? [g.X(qv(mt.x)), g.Y(qv(mt.y))] : null;
  pl.lines.forEach((ln, li) => {
    const r = abcF(ln.e); let p1, p2;
    if(Math.abs(r.b) > 1e-12){ p1 = [g.x0 - 1, (r.c - r.a * (g.x0 - 1)) / r.b]; p2 = [g.x1 + 1, (r.c - r.a * (g.x1 + 1)) / r.b]; }
    else { const x = r.c / r.a; p1 = [x, g.y0 - 1]; p2 = [x, g.y1 + 1]; }
    const same = mt.all && li === 1, wide = mt.all && li === 0;
    add(`<line x1="${g.X(p1[0])}" y1="${g.Y(p1[1])}" x2="${g.X(p2[0])}" y2="${g.Y(p2[1])}" stroke="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="${wide ? 7 : 3}" stroke-linecap="round"${same ? ' stroke-dasharray="9 7"' : ""} opacity="${wide ? .55 : 1}"/>`);
    /* a tag where the line is inside the frame, away from the crossing and the other tag */
    let best = null;
    const cand = []; for(let t = .9; t >= .1; t -= .04) cand.push(t);
    for(const t of cand){
      const x = lerp(p1[0], p2[0], t), y = lerp(p1[1], p2[1], t), px = g.X(x), py = g.Y(y);
      if(px < g.L + 16 || px > g.X(g.x1) - 16 || py < g.T + 34 || py > g.Y(g.y0) - 8) continue;
      if(cx && Math.hypot(px - cx[0], py - cx[1]) < 56) continue;
      if(tags.some(q => Math.hypot(q[0] - px, q[1] - py) < 34)) continue;
      best = [px, py]; break;
    }
    if(best){ tags.push(best); }
    ln._tag = best;
  });
  add(`</g>`);
  pl.lines.forEach(ln => { if(ln._tag) add(`<g class="ltag"><circle cx="${ln._tag[0]}" cy="${ln._tag[1] - 15}" r="10.5" fill="#fff" stroke="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="1.6"/><text x="${ln._tag[0]}" y="${ln._tag[1] - 10.5}" text-anchor="middle" font-size="13" fill="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" font-weight="800">${ln.tag}</text></g>`); });
  /* the answer, once settled */
  if(o.ans && o.ans.x != null){ const ax = g.X(o.ans.x), ay = g.Y(o.ans.y); add(`<circle cx="${ax}" cy="${ay}" r="9" fill="none" stroke="#16a34a" stroke-width="3"/><circle cx="${ax}" cy="${ay}" r="3.5" fill="#16a34a"/>`); }
  /* the point picked */
  if(o.sel){ const sx = g.X(o.sel.x), sy = g.Y(o.sel.y), col = o.mark === true ? "#16a34a" : o.mark === false ? "#dc2626" : "#7c3aed";
    add(`<circle cx="${sx}" cy="${sy}" r="8" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.6"/><circle cx="${sx}" cy="${sy}" r="3.2" fill="${col}"/>`);
    const tx = sx + (sx > g.W - 90 ? -12 : 12), anc = sx > g.W - 90 ? "end" : "start";
    add(`<text x="${tx}" y="${sy - 10}" text-anchor="${anc}" font-size="14" class="selL" fill="${col}">(${fmtA(o.sel.x)}, ${fmtA(o.sel.y)})</text>`); }
  if(o.click) add(`<rect class="cpHit" x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}" fill="transparent"/>`);
  const aria = o.click ? ` role="application" tabindex="${o.locked ? -1 : 0}" aria-label="A grid: click a point, or use the arrow keys and Enter"` : ` role="img" aria-label="The graphs of the two equations"`;
  return `<svg class="cpSvg${o.click ? " click" : ""}" viewBox="0 0 ${g.W.toFixed(1)} ${g.H.toFixed(1)}" width="${g.W.toFixed(0)}" style="max-width:100%;height:auto"${aria}>${out.join("")}</svg>`;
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
  if(f.t === "eq2") return `<span class="eqWrap"><input class="cell eqIn${m}" data-v="${f.base}" data-eq="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="like ${f.form === "x" ? "x = 7 − 2y" : f.form ? "y = 7 − 3x" : "2x + 3y = 12"}" value="${val(f.base)}"${ro} aria-label="An equation in x and y"><span class="pv" data-pv="${f.base}"></span></span>`;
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
  const locked = s.last || s.skipped;
  if(!locked){
    if(s.fields.some(f => f.t === "eq2")){
      h += `<div class="keys">` + [["x", "x"], ["y", "y"], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "], ["=", " = "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${/^[xy]$/.test(k) ? `<i>${k}</i>` : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type it like <span class="nw">2x + 3y = 12</span> or <span class="nw">y = 7 − 3x</span>. A fraction: <span class="nw">(7 − 3x)/2</span>.</div>`;
    } else if(s.fields.some(f => f.t === "cp")) h += `<div class="typeHint">Click a point where the grid lines meet (or use the arrow keys, then Enter).</div>`;
    else if(s.fields.some(f => f.est)) h += `<div class="typeHint">To one decimal place, like <span class="nw">1.4</span> or <span class="nw">−2.6</span>.</div>`;
    else if(s.fields.some(f => f.t === "num" && !f.int)) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.plane || it.story || /tvals|stWork|rcpts/.test(it.working || "") ? " sm" : ""}">`;
  if(it.story) h += `<div class="storyBox">${it.story}</div>`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.plane){
    const right = cpF ? fieldHTML(s, cpF, s.fields.indexOf(cpF)) : `<div class="planeBox">${planeSVG(it.plane, { ans:(s.last || s.skipped) && it.pair ? { x:qv(it.pair.X), y:qv(it.pair.Y) } : null, id:"v" })}</div>`;
    h += `<div class="planeRow"><div class="working">${it.working || ""}</div><div class="planeSide">${right}</div></div>`;
  }
  else if(it.working) h += `<div class="working">${it.working}</div>`;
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
  $("qCard").querySelectorAll(".eqLine:not(.cpLine), .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".pairEq, .tvals, .stWork")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readEq2(raw); el.innerHTML = r.err ? `<span class="pvE">${prettyLine(raw)}</span>` : `reads as <span class="nw">${prettyLine(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); if(inp.dataset.eq) pv(inp); });
    if(inp.dataset.eq) pv(inp);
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
      const inp = lastInput && !lastInput.readOnly ? lastInput : card.querySelector("input[data-eq]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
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
  const keep = S.step;
  loadModel(it, true);
  if(it.example){ S.step = clamp(keep, 1, limitStep()); S.pr = 1; return; }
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
const CAT_NAMES = { "sl-pairs":"Pairs that make an equation true", "sl-graph":"Where the lines cross", "sl-intercepts":"Where a line crosses an axis",
  "sl-howmany":"One, none or infinitely many", "sl-estimate":"Estimating, then exact", "sl-sub":"Substituting", "sl-subject":"Making a letter the subject",
  "sl-elim":"Adding or taking away", "sl-scale":"Multiplying first", "sl-receipts":"Receipts (bar models)", "sl-solve":"Solving the pair",
  "sl-other":"Finding the other letter", "sl-check":"Still true? (checking)", "sl-mistake":"Spot the mistake", "sl-k":"The missing number",
  "sl-write":"Writing the equations", "sl-story":"Word problems", "sl-meaning":"What the answer means", "sl-why":"Why it works" };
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
  graph:{ sweet:`${PT2} Pairs that make one equation true, a point on the line or not, a table for each equation, and the pair that works for both: click where the lines cross. Whole numbers. The model beside.`,
    mild:`${PT2} Where a line crosses the axes (the model draws the first, you do the second), click a point on one line but not the other, one solution, none or infinitely many from the picture. The model beside.`,
    medium:`${PT2} Negative numbers, how many solutions from the equations alone (gradients and intercepts), estimate a crossing between grid points. The model on request.`,
    spicy:`${PT2} Estimate, then find the crossing exactly (fractions), the missing number for no solution or infinitely many, a line through a given point. No model.` },
  sub:{ sweet:`${PT2} Both say what y is: which equation comes next, solve, put one into the other (in brackets), find the other letter, check a pair in both. Whole numbers. The model beside.`,
    mild:`${PT2} x = … into the other (brackets), the best first step, spot the bracket left out, solve. The model beside.`,
    medium:`${PT2} Negative answers, make a letter the subject first (typed, with a worked example), the sign of a negative bracket, solve. The model on request.`,
    spicy:`${PT2} Fraction answers, every letter cancels (no solution or infinitely many), find k, make the subject, solve. No model.` },
  elim:{ sweet:`${PT2} Receipts as a bar model, add or take away, the result of ① − ②, solve. Whole numbers. The model beside.`,
    mild:`${PT2} Multiply first: by what, and the equation it gives; solve, spot the side not multiplied, receipts. The model beside.`,
    medium:`${PT2} Multiply both, negative answers, parallel or the same line, taking away a negative, solve. The model on request.`,
    spicy:`${PT2} Fraction answers, why it works, the missing number, spot the mistake. No model.` },
  words:{ sweet:`${PT2} Two numbers, coins and ages: which pair of equations matches the story, solve it, does a pair fit both facts? The model beside.`,
    mild:`${PT2} Two plans that cost the same, a rectangle, tickets: the equations, solve, what the crossing point means. The model beside.`,
    medium:`${PT2} Write each fact as an equation (typed, with a worked example), solve, spot the wrong equation, what the point means. The model on request.`,
    spicy:`${PT2} Which plan is cheaper (beyond the crossing), write both equations, solve, spot the mistake. No model.` },
  mix:{ sweet:`${PT2} Two questions on graphs, three on substitution, three on elimination and two word problems. The model beside.`,
    mild:`${PT2} The same mix, a step harder. The model beside.`,
    medium:`${PT2} Negative answers, multiplying first, parallel lines, writing the equations. The model on request.`,
    spicy:`${PT2} The hardest of all four. No model.` }
};
const SUB = { graph:"Ten questions on solving simultaneous equations with graphs: the point on both lines.", sub:"Ten questions on solving simultaneous equations by substitution: put one into the other.",
  elim:"Ten questions on solving simultaneous equations by elimination: add or take away so a letter goes.", words:"Ten questions on simultaneous equations from words: two facts, two equations, one answer.",
  mix:"Ten questions on simultaneous equations: graphs, substitution, elimination and word problems." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question, with the graph and the working: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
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
window.__TLQ__ = { S, QZ, CFG, FMT, LEVELS, ORDER, PLANS, MIXP, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markEq2, readNum, readEq2, readExp2, sameLine,
  derive, makeQ1, okQ2, meet, at2, abc, eq2T, subPlan, elimPlan, substOf, combOf, modelNext, modelBack, limitStep, stopIndex, loadModel, revealIdx, paintModel, modelTag, setView, planeGeom,
  get ST(){ return ST; }, get WR(){ return WR; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
