/* =====================================================================
   ZERO PRODUCT: QUADRATIC EQUATIONS — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/zero-product-quiz/parts/*.js + the teaching tool's maths, steps,
   plane, area model and working (tools/tool-shell/src/zero-product.html), joined
   by tools/zero-product-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   Four pages, one engine (window.ZPQ.scope): Zero Product and Monic (MA5-EQU-P-01)
   · Non-monic · Choose a Method (MA5-EQU-P-02) · Mixed (4 + 3 + 3). Each runs
   Sweet to Spicy.

   The card on the left is ONE question and ONE answer. The panel on the right is
   THE MODEL: the tool's own board for that question, with three views — The area
   model, The graph and The working — and Show me ▸ / ◀. Before checking it stops
   short of the answer (the graph, which would show where it meets the x-axis, is
   locked); after checking it unlocks, and a wrong first answer plays it to the end.
   Sweet and Mild: beside the question. Medium: on request (recorded). Spicy: none.

   Answers: every answer of an equation in one box ("−5 or 2", "3/2 or −4", "±3",
   "(−3 ± √17)/4", "No answer"), one number, two numbers (any order), a factorised
   expression typed ("(x + 2)(x − 5)"), an equation with given answers, a choice,
   yes/no. Only the FIRST check scores; an empty or unreadable check, or a nudge (the
   wrong form: a decimal where exact was asked, equal but not factorised), is free;
   Next on an unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"zero-product-mixed-student-quiz", title:"Zero Product: Mixed", short:"Mixed", mastery:"zero-product-mixed" }, window.ZPQ || {});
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
const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* the model's state: the shape the teaching tool's board expects. "Numbers first" and "try some values" are off in the
   quiz (the model starts at the area model and its factors); the quick test b² − 4ac is on (it decides the method). */
const S = { step:1, pr:1, tw:null, q:null, test:null, speed:1, door:"best", settle:0,
  set:{ tab:1, kinds:{ 1:"mix", 2:"mix", 3:"mix", 4:"mix" }, nums:false, tryv:false, chk:true, disc:true, many:false, area:true, graph:true } };
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S MATHS, STEPS, PLANE, AREA MODEL AND WORKING (copied by build.py)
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
  const mH = v => v < 0 ? "−" + Math.abs(v) : String(v);   /* a plain number with a real minus sign */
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
  const ipow = (v, n) => n === 2 ? v * v : n === 3 ? v * v * v : n === 4 ? v * v * v * v : 1;
  const fnV = (f, x) => (f.N ? qv(f.A) * ipow(x - qv(f.H), f.N) : 0) + qv(f.M) * x + qv(f.C);
  function fnQ(f, x){
    let s = qa(qm(f.M, x), f.C);
    if(f.N){ const d = qs(x, f.H); let p = ONE; for(let i = 0; i < f.N; i++) p = qm(p, d); s = qa(s, qm(f.A, p)); }
    return s;
  }
  /* the numbers a curve sprite carries (blended step to step) */
  const fnS = f => ({ fa:qv(f.A), fh:qv(f.H), fn:f.N, fm:qv(f.M), fc:qv(f.C) });
  const spV = (s, x) => (s.fn ? s.fa * ipow(x - s.fh, s.fn) : 0) + (s.fq ? s.fq * x * x : 0) + s.fm * x + s.fc;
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


  /* =====================================================================
     ZERO PRODUCT: QUADRATIC EQUATIONS ("maths" section, 2026-12-16)
     A factor is { a, b } = ax + b. A polynomial side is { a, b, c } = ax² + bx + c (whole numbers).
     Tab 1: a product of two factors = k.  Tabs 2 and 3: L = R, quadratics (made = 0, then factorised).
     Tab 4: ax² + bx + c = k through four doors (factorise, complete the square, the formula, a graph).
     ===================================================================== */
  let VX = "x";
  const RNG = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const PICK = a => a[Math.floor(Math.random() * a.length)];
  const P0 = { a:0, b:0, c:0 };
  const pAdd = (P, R, s) => ({ a:P.a + s * R.a, b:P.b + s * R.b, c:P.c + s * R.c });
  const pMul = (P, k) => ({ a:P.a * k, b:P.b * k, c:P.c * k });
  const pDiv = (P, k) => ({ a:P.a / k, b:P.b / k, c:P.c / k });
  const pZero = P => !P.a && !P.b && !P.c;
  const fMul = (f, g) => ({ a:f.a * g.a, b:f.a * g.b + f.b * g.a, c:f.b * g.b });
  const pVal = (P, x) => P.a * x * x + P.b * x + P.c;
  const fRoot = f => Q(-f.b, f.a);
  /* ax² + bx + c (any of them 0) */
  function polyH(P){
    const t = [];
    const tm = (c, l, first) => { if(!c) return; const s = c < 0 ? (first ? "−" : `<span class="op">−</span>`) : (first ? "" : `<span class="op">+</span>`), a = Math.abs(c); t.push(s + (l ? (a === 1 ? "" : a) + l : a)); };
    tm(P.a, `${LV(VX)}<sup>2</sup>`, true); tm(P.b, LV(VX), !t.length); tm(P.c, "", !t.length);
    return t.length ? t.join("") : "0";
  }
  function polyT(P){
    const t = [];
    const tm = (c, l) => { if(!c) return; const a = Math.abs(c); t.push((t.length ? (c < 0 ? " − " : " + ") : (c < 0 ? "−" : "")) + (l ? (a === 1 ? "" : a) + l : a)); };
    tm(P.a, VX + "²"); tm(P.b, VX); tm(P.c, "");
    return t.length ? t.join("") : "0";
  }
  /* a factor ax + b */
  function fH(f){
    const xs = (f.a === 1 ? "" : f.a === -1 ? "−" : f.a) + LV(VX);
    return f.b ? `${xs}<span class="op">${f.b < 0 ? "−" : "+"}</span>${Math.abs(f.b)}` : xs;
  }
  const fT = f => `${f.a === 1 ? "" : f.a === -1 ? "−" : f.a}${VX}${f.b ? (f.b < 0 ? " − " : " + ") + Math.abs(f.b) : ""}`;
  const sameF = (f, g) => f.a === g.a && f.b === g.b;
  /* the product of two factors: x(x − 4), 2x(x + 3), (x − 2)(x + 5), (x − 3)² */
  function prodH(f1, f2){
    if(sameF(f1, f2)) return f1.b ? `(${fH(f1)})<sup>2</sup>` : `${fH(f1)}<sup>2</sup>`;
    const [p, q2] = !f1.b ? [f1, f2] : !f2.b ? [f2, f1] : [f1, f2];
    return (p.b ? `(${fH(p)})` : fH(p)) + `(${fH(q2)})`;
  }
  const prodT = (f1, f2) => { if(sameF(f1, f2)) return f1.b ? `(${fT(f1)})²` : `${fT(f1)}²`; const [p, q2] = !f1.b ? [f1, f2] : !f2.b ? [f2, f1] : [f1, f2]; return (p.b ? `(${fT(p)})` : fT(p)) + `(${fT(q2)})`; };
  const eqLRH = (L, R) => `${L}<span class="op">=</span>${R}`;
  const gcdA = (a, b) => gcd(Math.abs(a), Math.abs(b));
  const isSqZ = t => t === 0 || isSq(t);

  /* ---------------- factorising (the area model's split) ----------------
     ax² + bx + c with m + n = b and mn = ac: the grid [[ax², mx], [nx, c]] has sides
     top (a'x + m') and left (gx + r), g = gcd(a, m), a' = a/g, m' = m/g, r = ng/a. */
  function splitOf(a, b, c){
    const ac = a * c, out = [];
    if(ac === 0) return c === 0 ? [[b, 0]] : null;
    for(let m = -Math.abs(ac); m <= Math.abs(ac); m++){ if(!m || ac % m) continue; const n = ac / m; if(m + n === b) out.push([m, n]); }
    if(!out.length) return null;
    out.sort((u, v) => (v[0] - u[0]));
    return out;
  }
  function factorOf(P){
    const { a, b, c } = P;
    if(a <= 0) return null;
    const sp = splitOf(a, b, c); if(!sp) return null;
    const [m, n] = sp[0];
    if(c === 0){ const g = gcdA(a, b) || a; return { m:b, n:0, top:{ a:a / g, b:b / g }, left:{ a:g, b:0 }, one:true }; }
    const g = gcdA(a, m), a1 = a / g, m1 = m / g, r = n * g / a;
    if(!Number.isInteger(r)) return null;
    return { m, n, top:{ a:a1, b:m1 }, left:{ a:g, b:r }, one:false };
  }
  /* the factor pairs of N (whole numbers, both signs), each with its sum */
  function pairsOf(N){
    const o = [], A = Math.abs(N);
    for(let d = 1; d * d <= A; d++) if(A % d === 0){
      const e = A / d;
      if(N > 0){ o.push([d, e]); o.push([-d, -e]); } else { o.push([d, -e]); o.push([-d, e]); }
    }
    return o;
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "A mix"], ["two", "Two factors"], ["x", "x times a factor"], ["kx", "A number times x times a factor"], ["lin", "A number in front of x"], ["sq", "The same factor twice: one answer"], ["trap", "= a number that isn't 0"]],
    2:[["mix", "A mix"], ["two", "Already = 0"], ["moved", "Make one side 0 first"], ["dots", "A square minus a square"], ["cf", "No number term"], ["sq", "A perfect square: one answer"], ["word", "Word problems"]],
    3:[["mix", "A mix"], ["nm", "A number in front of x²"], ["div", "A number divides every term"], ["cfx", "A number term or an x term missing"], ["neg", "A negative x²"], ["moved", "Make one side 0 first"]],
    4:[["mix", "A mix"], ["fac", "It factorises"], ["surd", "Answers with surds"], ["one", "One answer"], ["none", "No answer"], ["form", "From a formula or a story"], ["red", "Reducible to a quadratic"]]
  };
  const DEFKIND = { 1:"mix", 2:"mix", 3:"mix", 4:"mix" };
  const rr = (lo, hi, no) => { let v; do { v = RNG(lo, hi); } while(v === 0 || (no && no.includes(v))); return v; };
  /* tab 1 */
  function zpQ(kind){
    let f1, f2, k = 0;
    if(kind === "two"){ const r1 = rr(-7, 8), r2 = rr(-7, 8, [r1]); f1 = { a:1, b:-r1 }; f2 = { a:1, b:-r2 }; }
    else if(kind === "x"){ f1 = { a:1, b:0 }; f2 = { a:1, b:-rr(-9, 9) }; }
    else if(kind === "kx"){ f1 = { a:RNG(2, 5), b:0 }; f2 = { a:1, b:rr(-8, 8) }; }
    else if(kind === "lin"){ const a = PICK([2, 3, 4, 5]); let b; do { b = rr(-9, 9); } while(b % a === 0 || gcdA(a, b) !== 1); f1 = { a, b }; f2 = { a:1, b:rr(-6, 6) }; }
    else if(kind === "sq"){ f1 = f2 = { a:1, b:-rr(-6, 7) }; }
    else if(kind === "trap"){
      for(let t = 0; t < 80 && !f1; t++){
        const r1 = rr(-7, 7), r2 = rr(-7, 7, [r1]), s = r1 + r2;
        const a = rr(-6, 6, [r1, r2]), b2 = s - a;
        if(b2 === 0 || b2 === r1 || b2 === r2) continue;
        const kk = a * b2 - r1 * r2;
        if(!kk || Math.abs(kk) > 30 || Math.abs(kk) === 1) continue;
        /* the tempting mistake (a bracket = k) must give a WRONG answer: x = a + k or b2 + k is never a root */
        if([a + kk, b2 + kk].some(v => v === r1 || v === r2)) continue;
        f1 = { a:1, b:-a }; f2 = { a:1, b:-b2 }; k = kk;
      }
      if(!f1) return null;
    }
    if(!f1) return null;
    const q = { tab:1, kind, f1, f2, k };
    return fillZ(q);
  }
  /* the answers and the standard form of a tab 1 question */
  function fillZ(q){
    const L = fMul(q.f1, q.f2);
    q.std = pAdd(L, { a:0, b:0, c:q.k }, -1);
    if(q.k){ q.fac = factorOf(q.std); if(!q.fac) return null; q.g1 = q.fac.top; q.g2 = q.fac.left; }
    else { q.g1 = q.f1; q.g2 = q.f2; }
    const rs = [fRoot(q.g1), fRoot(q.g2)];
    q.roots = qeq(rs[0], rs[1]) ? [rs[0]] : (qv(rs[0]) <= qv(rs[1]) ? rs : [rs[1], rs[0]]);
    if(q.roots.some(r => Math.abs(qv(r)) > 10)) return null;
    return q;
  }
  /* tabs 2 and 3: L = R */
  const STORIES = [
    { id:"rect", make(){ const w = RNG(3, 9), d = RNG(2, 6); return { d, w, area:w * (w + d) }; },
      text:o => `A rectangle is ${o.d} m longer than it is wide. Its area is ${o.area} m². How wide is it?`,
      let:o => `Let the width be ${LV("x")} m. The length is ${LV("x")} + ${o.d} m.`,
      L:o => fMul({ a:1, b:0 }, { a:1, b:o.d }), R:o => ({ a:0, b:0, c:o.area }),
      fit:(o, x) => x > 0, why:"a width can't be negative", ans:(o, x) => `The width is ${x} m (and the length ${x + o.d} m).`, chk:(o, x) => `${x} × ${x + o.d} = ${o.area} m²` },
    { id:"cons", make(){ const n = RNG(4, 12); return { n, pr:n * (n + 1) }; },
      text:o => `Two numbers in a row multiply to ${o.pr}. What could they be?`,
      let:o => `Let the smaller number be ${LV("x")}. The next one is ${LV("x")} + 1.`,
      L:o => fMul({ a:1, b:0 }, { a:1, b:1 }), R:o => ({ a:0, b:0, c:o.pr }),
      fit:() => true, ans:(o, x) => `${x < 0 ? "−" + Math.abs(x) : x} and ${x + 1 < 0 ? "−" + Math.abs(x + 1) : x + 1}`, chk:(o, x) => `${x < 0 ? "(" + "−" + Math.abs(x) + ")" : x} × ${x + 1 < 0 ? "(−" + Math.abs(x + 1) + ")" : x + 1} = ${o.pr}` }
  ];
  function eqQ(tab, kind){
    let L, R, ctx = null;
    const two = (lo, hi) => { const r1 = rr(lo, hi), r2 = rr(lo, hi, [r1]); return [r1, r2]; };
    if(tab === 2){
      if(kind === "two"){ const [r1, r2] = two(-7, 8); L = fMul({ a:1, b:-r1 }, { a:1, b:-r2 }); R = P0; }
      else if(kind === "moved"){ const [r1, r2] = two(-6, 7), S0 = fMul({ a:1, b:-r1 }, { a:1, b:-r2 }), w = PICK([0, 1, 2]);
        if(w === 0){ L = { a:1, b:0, c:0 }; R = { a:0, b:-S0.b, c:-S0.c }; }
        else if(w === 1){ L = { a:1, b:S0.b, c:0 }; R = { a:0, b:0, c:-S0.c }; }
        else { const e = rr(-6, 6); L = { a:1, b:S0.b, c:S0.c + e }; R = { a:0, b:0, c:e }; } }
      else if(kind === "dots"){ const r = RNG(1, 9); L = Math.random() < .7 ? { a:1, b:0, c:-r * r } : { a:1, b:0, c:0 }; R = L.c ? P0 : { a:0, b:0, c:r * r }; }
      else if(kind === "cf"){ const r = rr(-9, 9); if(Math.random() < .5){ L = { a:1, b:-r, c:0 }; R = P0; } else { L = { a:1, b:0, c:0 }; R = { a:0, b:r, c:0 }; } }
      else if(kind === "sq"){ const r = rr(-6, 7); L = fMul({ a:1, b:-r }, { a:1, b:-r }); R = P0; }
      else if(kind === "word"){ const s = PICK(STORIES), o = s.make(); ctx = { s:s.id, o }; L = s.L(o); R = s.R(o); }
    } else {
      const frac = () => { const a = PICK([2, 3, 5]); let b; do { b = rr(-7, 7); } while(b % a === 0); return { a, b }; };
      if(kind === "nm"){ const f = frac(), g = Math.random() < .3 ? frac() : { a:1, b:rr(-6, 6) }; L = fMul(f, g); R = P0; }
      else if(kind === "div"){ const d = PICK([2, 3, 4, 5]), [r1, r2] = two(-6, 6); L = pMul(fMul({ a:1, b:-r1 }, { a:1, b:-r2 }), d); R = P0; }
      else if(kind === "cfx"){ const d = PICK([2, 3, 5]); if(Math.random() < .5){ const r = rr(-6, 6); L = { a:d, b:-d * r, c:0 }; } else { const r = RNG(1, 6); L = { a:d, b:0, c:-d * r * r }; } R = P0; }
      else if(kind === "neg"){ const [r1, r2] = two(-6, 7); L = pMul(fMul({ a:1, b:-r1 }, { a:1, b:-r2 }), -1); R = P0; }
      else if(kind === "moved"){ const f = frac(), g = { a:1, b:rr(-5, 5) }, S0 = fMul(f, g);
        if(Math.random() < .5){ L = { a:S0.a, b:0, c:0 }; R = { a:0, b:-S0.b, c:-S0.c }; } else { L = { a:S0.a, b:S0.b, c:0 }; R = { a:0, b:0, c:-S0.c }; } }
    }
    if(!L) return null;
    return fillE({ tab, kind, L, R, ctx });
  }
  /* the path to = 0, a common number divided out, and the factors */
  function fillE(q){
    let P = pAdd(q.L, q.R, -1);
    if(!P.a) return null;
    q.std0 = P;
    const g = gcdA(gcdA(P.a, P.b), P.c) || 1;
    const d = (P.a < 0 ? -1 : 1) * (q.tab === 3 ? g : 1);
    q.div = d;
    P = pDiv(P, d);
    q.std = P;
    if(q.tab === 2 && P.a !== 1) return null;
    if(q.tab === 3 && (q.kind === "nm" || q.kind === "moved") && P.a === 1) return null;
    q.fac = factorOf(P); if(!q.fac) return null;
    q.g1 = q.fac.top; q.g2 = q.fac.left;
    const rs = [fRoot(q.g1), fRoot(q.g2)];
    q.roots = qeq(rs[0], rs[1]) ? [rs[0]] : (qv(rs[0]) <= qv(rs[1]) ? rs : [rs[1], rs[0]]);
    if(q.roots.some(r => Math.abs(qv(r)) > 10)) return null;
    if([q.L, q.R].some(p => Math.abs(p.a) > 12 || Math.abs(p.b) > 40 || Math.abs(p.c) > 130)) return null;
    if(q.ctx){ const s = STORIES.find(z => z.id === q.ctx.s); q.keep = q.roots.filter(r => isInt(r) && s.fit(q.ctx.o, qv(r))); if(!q.keep.length) return null; }
    return q;
  }
  /* tab 4: ax² + bx + c = k */
  const FORMS = [
    { id:"ball", make(){ const t1 = RNG(1, 2), t2 = RNG(3, 4); const a = 5, h = a * t1 * t2, v = a * (t1 + t2); return { v, h, t1, t2 }; },
      text:o => `A ball is thrown up. Its height after <i class="lv">t</i> seconds is <i class="lv">h</i> = ${o.v}<i class="lv">t</i> − 5<i class="lv">t</i>² metres. When is it ${o.h} m high?`,
      P:o => ({ a:-5, b:o.v, c:0 }), k:o => o.h, ans:"Two answers, and both fit: once on the way up, once on the way down." },
    { id:"path", make(){ const w = RNG(1, 3); const L0 = RNG(6, 10), W0 = RNG(4, 6); const A = (L0 + 2 * w) * (W0 + 2 * w) - L0 * W0; return { L0, W0, w, A }; },
      text:o => `A ${o.L0} m by ${o.W0} m lawn has a path of the same width all round it. The path's area is ${o.A} m². How wide is the path?`,
      P:o => ({ a:4, b:2 * (o.L0 + o.W0), c:0 }), k:o => o.A, ans:"Only the positive answer fits: a width can't be negative." }
  ];
  function m4Q(kind){
    let a = 1, b, c, k = 0, ctx = null, red = false;
    if(kind === "fac"){ const f = Math.random() < .5 ? { a:PICK([2, 3]), b:rr(-7, 7) } : { a:1, b:rr(-7, 7) }, g = { a:1, b:rr(-6, 6) }; if(f.a > 1 && f.b % f.a === 0) return null; const P = fMul(f, g); a = P.a; b = P.b; c = P.c; }
    else if(kind === "surd"){ if(Math.random() < .6){ const p = rr(-4, 4), q2 = PICK([2, 3, 5, 6, 7, 10, 11, 13]); b = -2 * p; c = p * p - q2; } else { a = PICK([1, 2, 3]); b = rr(-7, 7); c = rr(-6, 5); } }
    else if(kind === "one"){ const f = Math.random() < .7 ? { a:1, b:rr(-6, 6) } : { a:2, b:PICK([-5, -3, -1, 1, 3, 5]) }; const P = fMul(f, f); a = P.a; b = P.b; c = P.c; }
    else if(kind === "none"){ a = PICK([1, 1, 2]); b = rr(-6, 6); c = RNG(1, 9); }
    else if(kind === "form"){ const F = PICK(FORMS), o = F.make(); ctx = { s:F.id, o }; const P = F.P(o); a = P.a; b = P.b; c = P.c; k = F.k(o); }
    else if(kind === "red"){ const r1 = RNG(1, 2), r2 = RNG(r1 + 1, 3); a = 1; b = -(r1 * r1 + r2 * r2); c = r1 * r1 * r2 * r2; red = true; }
    if(b == null) return null;
    const qq = fillM({ tab:4, kind, p:{ a, b, c, k }, ctx, red });
    if(qq && ctx && ctx.s === "ball") qq.vx = "t";
    return qq;
  }
  function fillM(q){
    const p = q.p;
    let P = { a:p.a, b:p.b, c:p.c - p.k };
    if(!P.a) return null;
    q.std0 = P;
    const g = gcdA(gcdA(P.a, P.b), P.c);
    q.div = (P.a < 0 ? -1 : 1) * (q.ctx && g > 1 ? g : 1);
    P = pDiv(P, q.div);
    q.std = P;
    q.D = P.b * P.b - 4 * P.a * P.c;
    q.nSol = q.D > 0 ? 2 : q.D === 0 ? 1 : 0;
    q.sq = q.D >= 0 && isSqZ(q.D);
    q.fac = q.sq && Number.isInteger(P.a) ? factorOf(P) : null;
    if(q.kind === "fac" && (!q.fac || q.nSol !== 2)) return null;
    if(q.kind === "surd" && (q.sq || q.nSol !== 2)) return null;
    if(q.kind === "none" && q.nSol) return null;
    if(q.red){ q.u = { a:1, b:p.b, c:p.c }; const r = [(-P.b - Math.sqrt(q.D)) / 2, (-P.b + Math.sqrt(q.D)) / 2].map(Math.sqrt); q.xs4 = [-r[1], -r[0], r[0], r[1]]; q.xs = []; q.fac = null; return q; }
    const xs = q.nSol ? [(-P.b - Math.sqrt(Math.max(0, q.D))) / (2 * P.a), (-P.b + Math.sqrt(Math.max(0, q.D))) / (2 * P.a)] : [];
    q.xs = q.nSol === 1 ? [xs[0]] : xs;
    if(q.xs.some(x => Math.abs(x) > 10)) return null;
    if(Math.abs(P.b) > 30 || Math.abs(P.c) > 60) return null;
    return q;
  }
  function makeQ(tab, kind){
    if(kind === "mix"){
      const ks = KINDS[tab].map(k => k[0]).filter(k => k !== "mix");
      kind = PICK(tab === 1 ? ["two", "two", "x", "kx", "lin", "sq", "trap"] : tab === 2 ? ["two", "two", "moved", "dots", "cf", "sq", "word"] : tab === 4 ? ["fac", "fac", "surd", "surd", "one", "none", "form"] : ks);
    }
    for(let t = 0; t < 80; t++){
      const q = tab === 1 ? zpQ(kind) : tab === 4 ? m4Q(kind) : eqQ(tab, kind);
      if(q) return q;
    }
    return null;
  }
  const qSig = q => q.tab === 1 ? JSON.stringify([q.f1, q.f2, q.k]) : q.tab === 4 ? JSON.stringify(q.p) : JSON.stringify([q.L, q.R]);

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
  /* Zero Product: whatever is set before B.step(...) is that step's picture; rows added after it belong to it. */
  function mkB(){
    const st = [], rows = [], items = new Map(); let view = null, touched = new Set(), ar = null;
    function snap(s){
      s.items = new Map();
      items.forEach((v, k) => { const o = Object.assign({}, v); if(!touched.has(k)){ delete o.dl; delete o.de; delete o.from; delete o.out; } s.items.set(k, o); });
      s.view = Object.assign({}, view);
      s.ar = ar ? JSON.parse(JSON.stringify(ar)) : null;
    }
    const B = {
      st, rows,
      set(it){ items.set(it.id, it); touched.add(it.id); return it; },
      get(id){ return items.get(id); },
      del(id){ items.delete(id); },
      view(v){ view = v; },
      area(o){ ar = o == null ? null : Object.assign({}, ar || {}, o); },
      getArea(){ return ar; },
      step(o){ const s = Object.assign({ dur:1500, m:"" }, o); st.push(s); snap(s); touched = new Set(); },
      row(r){ r.s = st.length - 1; rows.push(r); return r; },
      done(){ return { ST:st, WR:rows }; }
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

  /* =====================================================================
     THE STEPS FOR ZERO PRODUCT (2026-12-16)
     Each step also carries ar = the area model's state (blended step to step):
       { mode:"rect", key, f1, f2, xv, vO }   the rectangle with sides f1 (across) and f2 (up) at x = xv, values shown vO
       { mode:"grid", key, P, fac, corner, split, sides }   the area model of P, its middle split and its sides
     ===================================================================== */
  const fnPoly = P => P.a ? fnQuad(P) : fn(0, 0, 0, P.b, P.c);
  const kv = toks => toks.map(t => typeof t === "string" ? t.replace(/x/g, VX) : t);
  const polyKT = P => (P.a ? qdK(P) : [polyT(P)]).map(t => typeof t === "string" ? t.replace(/x/g, VX) : t);
  const yLab = P => ["y = ", ...polyKT(P)];
  const cvP = (id, P, col, lab, o) => cvIt(id, fnPoly(P), col, lab || yLab(P), o);
  const pvQ = (P, x) => qa(qa(qm(Q(P.a), qm(x, x)), qm(Q(P.b), x)), Q(P.c));
  const fvQ = (f, x) => qa(qm(Q(f.a), x), Q(f.b));
  const par = x => (x.n < 0 || x.d > 1) ? `(${numH(x)})` : numH(x);
  /* ax + b with a number for x */
  const fSubH = (f, x) => (f.a === 1 ? par(x) : f.a === -1 ? `−${par(x)}` : `${f.a} × ${par(x)}`) + (f.b ? `<span class="op">${f.b < 0 ? "−" : "+"}</span>${Math.abs(f.b)}` : "");
  /* ax² + bx + c with a number for x */
  function polySubH(P, x){
    const t = [], xx = par(x);
    if(P.a) t.push(`${P.a === 1 ? "" : P.a === -1 ? "−" : mH(P.a) + " × "}${xx}<sup>2</sup>`);
    if(P.b){ const a = Math.abs(P.b), s = t.length ? `<span class="op">${P.b < 0 ? "−" : "+"}</span>` : (P.b < 0 ? "−" : ""); t.push(`${s}${a === 1 ? "" : a + " × "}${xx}`); }
    if(P.c){ const s = t.length ? `<span class="op">${P.c < 0 ? "−" : "+"}</span>` : (P.c < 0 ? "−" : ""); t.push(`${s}${Math.abs(P.c)}`); }
    return t.length ? t.join("") : "0";
  }
  const XL = () => LV(VX);
  const okM = ' <span class="ok">✓</span>', noM = ' <span class="no">✗</span>';
  const orRow = (B, L, R, sR) => B.row({ t:"or", L, R, sR });
  const arRect = (f1, f2, xv, vO) => ({ mode:"rect", key:"r" + fT(f1) + "|" + fT(f2), f1, f2, xv, vO });
  const arGrid = (P, fac, o) => Object.assign({ mode:"grid", key:"g" + polyT(P), P, fac, corner:1, split:0, sides:0 }, o || {});
  /* the lines of "factor = 0" for one branch: [{ eq:[L, R] } | { pl:"+ 2" }] */
  function branchLines(f){
    const L = [], x = XL();
    if(!f.b && f.a === 1){ L.push({ eq:[x, "0"] }); return L; }
    L.push({ eq:[fH(f), "0"] });
    if(f.b){ L.push({ pl:`${f.b < 0 ? "+" : "−"} ${Math.abs(f.b)}` }); if(f.a !== 1) L.push({ eq:[`${f.a === -1 ? "−" : f.a}${x}`, numH(Q(-f.b))] }); }
    if(f.a !== 1){ L.push({ pl:`÷ ${f.a < 0 ? "(" + "−" + Math.abs(f.a) + ")" : f.a}` }); }
    L.push({ eq:[x, numH(Q(-f.b, f.a))] });
    return L;
  }
  /* two values of x to try: not answers, the sides easy to see */
  function tryXs(rs){
    const v = rs.map(qv), hi = Math.max(...v), lo = Math.min(...v);
    const a = Math.round(hi) + 2, b = [0, 1, -1, 2, -2].find(z => !v.some(r => Math.abs(r - z) < 1e-9) && z !== a);
    return [a, b == null ? Math.round(lo) - 2 : b];
  }
  /* the view round everything the plane will show */
  function viewOf(Ps, xs, ey){
    const ys = (ey || []).slice();
    const X = [...xs]; const lo = Math.min(...X), hi = Math.max(...X);
    Ps.forEach(P => { if(P.a){ const h = -P.b / (2 * P.a); if(h >= lo - 2 && h <= hi + 2){ X.push(h); ys.push(pVal(P, h)); } } X.forEach(x => ys.push(pVal(P, x))); });
    return fitFree(X, ys.filter(v => Math.abs(v) < 90), { px:1.5, minX:8, minY:10 });
  }

  /* ---------------- shared: factorise with the area model ---------------- */
  function factorSteps(B, P, fac, o){
    o = o || {};
    const { a, b, c } = P, x = XL();
    B.area(arGrid(P, fac, { corner:1, split:0, sides:0 }));
    if(fac.one){
      B.step({ t:"The area model", tip:`There is no number term, so ${x} is in every term: ${polyH(P)} is the area of a rectangle with ${fac.left.a === 1 ? x : fac.left.a + x} down the side.`, m:polyH(P), dur:1500, kind:"grid" });
      noteRow(B, `${x} is a factor of every term.`, "let");
    } else {
      B.step({ t:"The area model", tip:`${polyH(P)} as an area: ${a === 1 ? "" : a === -1 ? "−" : mH(a)}${x}² goes in one corner and ${mH(c)} in the other. The two middle pieces must add to ${polyH({ a:0, b, c:0 })}.`, m:polyH(P), dur:1500, kind:"grid" });
      const N = a * c, hit = [fac.m, fac.n];
      /* the pairs worth trying: same sign as b when they multiply to a positive; else the bigger one has b's sign */
      let prs = pairsOf(N).filter(([u, v]) => N > 0 ? Math.sign(u) === Math.sign(b || 1) : (b ? Math.sign(Math.abs(u) > Math.abs(v) ? u : v) === Math.sign(b) || Math.abs(u) === Math.abs(v) : u > 0));
      prs.sort((p1, p2) => Math.min(Math.abs(p1[0]), Math.abs(p1[1])) - Math.min(Math.abs(p2[0]), Math.abs(p2[1])));
      const hi = prs.findIndex(([u, v]) => (u === hit[0] && v === hit[1]) || (u === hit[1] && v === hit[0]));
      if(prs.length > 7) prs = prs.slice(0, Math.max(7, hi + 1)).slice(-7);
      const chips = prs.map(([u, v]) => { const ok = (u === hit[0] && v === hit[1]) || (u === hit[1] && v === hit[0]); return `<span class="fp${ok ? " on" : ""}">${u < 0 ? "−" + Math.abs(u) : u} × ${v < 0 ? "−" + Math.abs(v) : v}<small>${u + v < 0 ? "−" + Math.abs(u + v) : u + v}</small></span>`; }).join("");
      B.area({ split:1 });
      const m = fac.m, n = fac.n;
      B.step({ t:"Two numbers", tip:(a === 1 ? `Two numbers that multiply to ${mH(c)} and add to ${mH(b)}: ` : `${a} × ${c < 0 ? "(" + mH(c) + ")" : c} = ${mH(N)}. Two numbers that multiply to ${mH(N)} and add to ${mH(b)}: `) + `<b>${mH(m)} and ${mH(n)}</b>. They split the middle into ${polyH({ a:0, b:m, c:0 })} and ${polyH({ a:0, b:n, c:0 })}.`, m:`${mH(m)} and ${mH(n)}`, dur:1700, kind:"split" });
      noteRow(B, `${a === 1 ? "" : `${a} × ${c < 0 ? "(" + mH(c) + ")" : c} = ${mH(N)}. `}Multiply to ${mH(N)}, add to ${mH(b)}:<span class="fps">${chips}</span>`, "meth pairs");
      if(m + n === 0) noteRow(B, `The middle pieces ${polyH({ a:0, b:m, c:0 })} and ${polyH({ a:0, b:n, c:0 })} add to 0: that is why there is no ${x} term.`, "spec");
    }
    B.area({ sides:1 });
    const same = sameF(fac.top, fac.left);
    B.step({ t:"Read the sides", tip:fac.one ? `Take ${fH(fac.left)} out of every term: what is left is ${fH(fac.top)}. The sides are ${fH(fac.left)} and ${fH(fac.top)}.` : a === 1 ? `The sides are ${fH(fac.top)} and ${fH(fac.left)}${same ? ": a square" : ""}. So ${polyH(P)} = ${prodH(fac.top, fac.left)}.` : `Each row shares a factor, and so does each column: the sides are ${fH(fac.top)} and ${fH(fac.left)}. So ${polyH(P)} = ${prodH(fac.top, fac.left)}.`, m:prodH(fac.top, fac.left), dur:1600, kind:"sides" });
    oneRow(B, prodH(fac.top, fac.left), "0");
  }

  /* ---------------- shared: a product is 0, so a factor is 0 ---------------- */
  function zpTail(B, q, g1, g2, o){
    o = o || {};
    const x = XL(), one = sameF(g1, g2), rs = q.roots, tx = tryXs(rs);
    if(o.say){
      B.area(arRect(g1, g2, tx[0], 0));
      B.step({ t:"A product is 0", tip:`${prodH(g1, g2)} is the area of a rectangle with sides ${fH(g1)} and ${fH(g2)}. The area is 0 only if a side is 0: <b>a product is 0 only if a factor is 0</b>.`, m:`${prodH(g1, g2)} = 0`, dur:1700, kind:"zp" });
      noteRow(B, "A product is 0 only if a factor is 0.", "meth");
    }
    const L1 = branchLines(g1), L2 = one ? [] : branchLines(g2);
    const r1 = fRoot(g1), r2 = fRoot(g2);
    B.area(arRect(g1, g2, qv(r1), 1));
    B.set({ id:"pb", k:"pb", x:qv(r1), from:{ o:0 } });
    B.step({ t:one ? `${fH(g1)} = 0` : `If ${fH(g1)} = 0`, tip:one ? `Both sides are ${fH(g1)}: the square shrinks to a point when ${fH(g1)} = 0, at ${x} = ${numH(r1)}. That is the only way to get 0.` : `When ${fH(g1)} = 0 the rectangle has no width: its area is 0 whatever the other side is. ${fH(g1)} = 0 at ${x} = ${numH(r1)}.`, m:`${x} = ${numH(r1)}`, dur:1800, kind:"b1" });
    const sB1 = B.st.length - 1;
    let sB2 = null;
    if(!one){
      B.area({ xv:qv(r2) });
      B.set({ id:"pb", k:"pb", x:qv(r2) });
      B.step({ t:`Or ${fH(g2)} = 0`, tip:`Or the other side is 0: when ${fH(g2)} = 0 the rectangle has no height, so the area is 0 again. ${fH(g2)} = 0 at ${x} = ${numH(r2)}.`, m:`${x} = ${numH(r2)}`, dur:1800, kind:"b2" });
      sB2 = B.st.length - 1;
    }
    const n = Math.max(L1.length, L2.length);
    for(let i = 0; i < n; i++) B.rows.push({ t:"or", s:sB1, sR:sB2, L:L1[i] || null, R:L2[i] || null, first:i === 0, one });
    B.del("pb");
    rs.forEach((r, i) => {
      B.set({ id:"pt" + i, k:"pt", x:qv(r), y:o.k || 0, lab:[`${VX} = ${numT(r)}`], q:0, dl:.15 + i * .15, from:{ r:0 } });
      B.set({ id:"tr" + i, k:"tr", x:qv(r), dot:1, dl:.3 + i * .15, from:{ o:0 } });
    });
    const ansH = rs.map(r => `${x} = ${numH(r)}`).join(" <span class=\"orW\">or</span> ");
    B.step({ t:one ? "One answer" : "The answers", tip:one ? `One answer: ${x} = ${numH(rs[0])}. The parabola just touches the ${x}-axis there.` : `Two answers: ${ansH}. They are where the graph meets the ${x}-axis: where the height (the area) is 0.`, m:ansH, dur:1500, kind:"ans" });
    B.row({ t:"ans", h:ansH });
  }
  /* Still true? in the first equation */
  function checkStep(B, q, rs, sub){
    if(!S.set.chk) return;
    B.step({ t:"Still true?", tip:`Put each answer into the first equation.`, m:"", dur:1200, kind:"check" });
    rs.forEach(r => B.row({ t:"chk", tag:"", h:`${XL()} = ${numH(r)}: ${sub(r)}${okM}` }));
  }
  const eqHFirst = q => q.tab === 1 ? eqLRH(prodH(q.f1, q.f2), numH(Q(q.k))) : q.tab === 4 ? eqLRH(polyH({ a:q.p.a, b:q.p.b, c:q.p.c }), numH(Q(q.p.k))) : eqLRH(polyH(q.L), polyH(q.R));

  /* ---------------- tab 1: zero product ---------------- */
  function deriveT1(q){
    const B = mkB(); VX = "x";
    const { f1, f2, k } = q, x = XL(), Lp = fMul(f1, f2), tx = tryXs(k ? [fRoot(f1), fRoot(f2), ...q.roots] : q.roots);
    B.view(viewOf(k ? [Lp, q.std] : [Lp], [...q.roots.map(qv), ...tx, -2, 2]));
    B.set(cvP("L", Lp, "e1", ["y = " + prodT(f1, f2)]));
    B.set(cvP("R", { a:0, b:0, c:k }, "e2"));
    B.area(arRect(f1, f2, tx[0], 0));
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    oneRow(B, prodH(f1, f2), numH(Q(k)));
    if(S.set.nums){
      B.step({ t:"Numbers first", tip:k ? `? × ? = ${mH(k)} has as many answers as you like, and neither number has to be ${mH(k)}. Only 0 is special: <b>a product is 0 only if one of the factors is 0</b>.` : `? × ? = 12 has as many answers as you like: 3 × 4, 2 × 6, 1.5 × 8, (−3) × (−4) … But ? × ? = 0 needs a 0: 0 × 7, 5 × 0, 0 × 0. <b>A product is 0 only if one of the factors is 0.</b>`, m:k ? `? × ? = ${mH(k)}` : "? × ? = 0", dur:1800, kind:"nums" });
      const pr = k ? pairsOf(k).slice(0, 4).map(([u, v]) => `${u < 0 ? "(−" + Math.abs(u) + ")" : u} × ${v < 0 ? "(−" + Math.abs(v) + ")" : v}`).concat([`${k < 0 ? "−" : ""}0.5 × ${Math.abs(2 * k)}`]).join(", ") : "3 × 4, 2 × 6, 1.5 × 8, (−3) × (−4), …";
      noteRow(B, k ? `? × ? = ${mH(k)}: ${pr}, … many answers.` : `? × ? = 12: ${pr} many answers.`, "spec");
      if(!k) noteRow(B, "? × ? = 0: 0 × 7, 5 × 0, 0 × 0 … <b>one of them must be 0</b>.", "spec");
    }
    if(S.set.tryv){
      tx.forEach((xv, i) => {
        const X = Q(xv), a1 = fvQ(f1, X), a2 = fvQ(f2, X), ar = qm(a1, a2);
        B.area(arRect(f1, f2, xv, 1));
        B.set({ id:"pb", k:"pb", x:xv, from:i ? undefined : { o:0 } });
        B.step({ t:`Try ${x} = ${mH(xv)}`, tip:`At ${x} = ${mH(xv)} the sides are ${numH(a1)} and ${numH(a2)}, so the area is ${numH(ar)}${qv(ar) < 0 ? " (a negative side makes a negative area)" : ""}: not ${mH(k)}. On the graph the height at ${x} = ${mH(xv)} is ${numH(ar)}.`, m:`${numH(a1)} × ${numH(a2)} = ${numH(ar)}`, dur:1600, kind:"try" });
        B.row({ t:"chk", tag:"", h:`${x} = ${mH(xv)}: ${par(a1)} × ${par(a2)} = ${numH(ar)}${qeq(ar, Q(k)) ? okM : noM}` });
      });
    }
    if(k){
      /* the trap: only 0 works */
      const bad = Q(k - f1.b, f1.a), a1 = fvQ(f1, bad), a2 = fvQ(f2, bad), ar = qm(a1, a2);
      B.area({ xv:qv(bad), vO:1 });
      B.set({ id:"pb", k:"pb", x:qv(bad), from:{ o:0 } });
      B.step({ t:"The tempting mistake", tip:`It is tempting to say ${fH(f1)} = ${mH(k)}, so ${x} = ${numH(bad)}. But then the other side is ${numH(a2)}, and ${numH(a1)} × ${numH(a2)} = ${numH(ar)}, not ${mH(k)}. <b>Only 0 works like that</b>: 0 times anything is 0, but ${mH(k)} can be made in many ways.`, m:`${numH(ar)} ≠ ${mH(k)}`, dur:2000, kind:"mis" });
      B.row({ t:"one", L:fH(f1), R:numH(Q(k)), cls:"mis", mk:noM });
      B.row({ t:"chk", tag:"", h:`${x} = ${numH(bad)}: ${par(a1)} × ${par(a2)} = ${numH(ar)}, not ${mH(k)}${noM}`, cls:"mis" });
      B.del("pb");
      B.set(cvP("L", Lp, "e1", yLab(Lp)));
      B.step({ t:"Expand it", tip:`So make the right side 0 first. Expand the brackets: the same rule written another way, so the graph doesn't change.`, m:`${polyH(Lp)} = ${mH(k)}`, dur:1400, kind:"move" });
      pillRow(B, "expand", { rw:1 });
      oneRow(B, polyH(Lp), numH(Q(k)));
      B.set(cvP("L", q.std, "e1")); B.set(cvP("R", P0, "e2"));
      B.area(null);
      B.step({ t:`${k > 0 ? "Take" : "Add"} ${Math.abs(k)} ${k > 0 ? "from" : "to"} both sides`, tip:`${k > 0 ? "−" : "+"} ${Math.abs(k)} on both sides: both graphs move ${k > 0 ? "down" : "up"} ${Math.abs(k)}, so the right side is the ${x}-axis. The meeting points slide straight onto it.`, m:`${polyH(q.std)} = 0`, dur:1600, kind:"move" });
      pillRow(B, `${k > 0 ? "−" : "+"} ${Math.abs(k)}`);
      oneRow(B, polyH(q.std), "0");
      factorSteps(B, q.std, q.fac);
      zpTail(B, q, q.g1, q.g2, { say:true });
    } else zpTail(B, q, f1, f2, { say:!S.set.nums });
    checkStep(B, q, q.roots, r => `${par(fvQ(f1, r))} × ${par(fvQ(f2, r))} = ${numH(qm(fvQ(f1, r), fvQ(f2, r)))}`);
    return B.done();
  }

  /* ---------------- tabs 2 and 3: factorise first ---------------- */
  function deriveT23(q){
    const B = mkB(); VX = "x";
    const x = XL(), st = q.ctx ? STORIES.find(z => z.id === q.ctx.s) : null;
    const tx = tryXs(q.roots);
    B.view(viewOf([q.L, q.R, q.std0, q.std], [...q.roots.map(qv), ...tx, -2, 2]));
    B.set(cvP("L", q.L, "e1")); B.set(cvP("R", q.R, "e2"));
    if(st) B.rows.push({ t:"story", parts:[st.text(q.ctx.o)] });
    const stF = st ? [{ a:1, b:0 }, { a:1, b:q.ctx.s === "rect" ? q.ctx.o.d : 1 }] : null;
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    if(st){
      B.area(arRect(stF[0], stF[1], qv(q.keep[0]), 0));
      B.step({ t:"Let …", tip:st.let(q.ctx.o) + ` Write the story as an equation.`, m:eqLRH(polyH(q.L), polyH(q.R)), dur:1600, kind:"let" });
      noteRow(B, st.let(q.ctx.o), "let");
      if(q.ctx.s === "rect") oneRow(B, `${x}(${x}<span class="op">+</span>${q.ctx.o.d})`, polyH(q.R));
      else oneRow(B, `${x}(${x}<span class="op">+</span>1)`, polyH(q.R));
      pillRow(B, "expand", { rw:1 });
    }
    oneRow(B, polyH(q.L), polyH(q.R));
    let cur = { L:q.L, R:q.R };
    /* x² = ax: the tempting ÷ x */
    if(q.kind === "cf" && !q.R.c && q.R.b && !q.L.b && !q.L.c){
      B.step({ t:"Don't divide by x", tip:`It is tempting to divide both sides by ${x} and get ${x} = ${mH(q.R.b)}. But the graphs meet twice, and ${x} could be 0: you can't divide by 0, so dividing by ${x} <b>loses the answer ${x} = 0</b>. Make one side 0 and factorise instead.`, m:`÷ ${x} loses ${x} = 0`, dur:2000, kind:"mis" });
      B.row({ t:"one", L:x, R:mH(q.R.b), cls:"mis", mk:noM });
      noteRow(B, `Never divide by something that could be 0.`, "spec");
    }
    if(!pZero(q.R)){
      const R = q.R, mv = [R.a ? `${R.a > 0 ? "−" : "+"} ${Math.abs(R.a) === 1 ? "" : Math.abs(R.a)}${x}²` : "", R.b ? `${R.b > 0 ? "−" : "+"} ${Math.abs(R.b) === 1 ? "" : Math.abs(R.b)}${x}` : "", R.c ? `${R.c > 0 ? "−" : "+"} ${Math.abs(R.c)}` : ""].filter(Boolean).join(" ");
      B.set(cvP("L", q.std0, "e1")); B.set(cvP("R", P0, "e2"));
      B.step({ t:"Make one side 0", tip:`${mv} on both sides, so the right side is 0. Both graphs change by the same, and they meet at the same ${x}s: now on the ${x}-axis.`, m:`${polyH(q.std0)} = 0`, dur:1700, kind:"move" });
      pillRow(B, mv);
      oneRow(B, polyH(q.std0), "0");
      cur = { L:q.std0, R:P0 };
    }
    if(q.div !== 1){
      const d = q.div, dH = d < 0 ? `(−${Math.abs(d)})` : String(d);
      B.set(cvP("L", q.std, "e1"));
      B.step({ t:d === -1 ? "Multiply both sides by −1" : `Divide both sides by ${dH}`, tip:d === -1 ? `× (−1) on both sides: every sign changes, and 0 × (−1) is still 0. The parabola turns over, and it meets the ${x}-axis at the same places.` : `Every term divides by ${dH}, and 0 ÷ ${dH} is still 0. The parabola squashes towards the ${x}-axis but meets it at the same places.`, m:`${polyH(q.std)} = 0`, dur:1600, kind:"move" });
      pillRow(B, d === -1 ? "× (−1)" : `÷ ${dH}`);
      oneRow(B, polyH(q.std), "0");
    }
    factorSteps(B, q.std, q.fac);
    zpTail(B, q, q.g1, q.g2, { say:true });
    if(st){
      const bad = q.roots.filter(r => !q.keep.some(z => qeq(z, r)));
      B.area(arRect(stF[0], stF[1], qv(q.keep[q.keep.length - 1]), 1));
      B.step({ t:"Does it fit the story?", tip:bad.length ? `${bad.map(r => `${x} = ${numH(r)}`).join(", ")} doesn't fit: ${st.why}. ${st.ans(q.ctx.o, qv(q.keep[0]))}` : `Both answers fit: ${q.keep.map(r => st.ans(q.ctx.o, qv(r))).join(", or ")}.`, m:"", dur:1500, kind:"fit" });
      bad.forEach(r => noteRow(B, `${x} = ${numH(r)} doesn't fit: ${st.why}.`, "spec"));
      noteRow(B, q.keep.map(r => st.ans(q.ctx.o, qv(r))).join(", or "), "let");
      if(S.set.chk){ B.step({ t:"Still true?", tip:`Check in the story.`, m:"", dur:1200, kind:"check" }); q.keep.forEach(r => B.row({ t:"chk", tag:"", h:`${st.chk(q.ctx.o, qv(r))}${okM}` })); }
    } else checkStep(B, q, q.roots, r => `${polySubH(q.L, r)} = ${numH(pvQ(q.L, r))}` + (pZero(q.R) ? "" : `, and ${polySubH(q.R, r)} = ${numH(pvQ(q.R, r))}`));
    return B.done();
  }

  /* ---------------- tab 4: choose a method ---------------- */
  const DOORS = { F:"Factorise", C:"Complete the square", Q:"The formula", G:"Graph it" };
  function bestDoor(q){ if(q.fac) return "F"; if(!q.nSol) return "G"; if(q.std.a === 1 && q.std.b % 2 === 0) return "C"; return "Q"; }
  const doorOf = q => { const d = S.door && S.door !== "best" ? S.door : bestDoor(q); return d === "F" && !q.fac ? bestDoor(q) : d; };
  /* √r for a rational r ≥ 0, simplified */
  function sqrtQH(r){
    if(r.d === 1) return rootH(r.n, 2);
    if(isSq(r.d)) return isSq(r.n) ? numH(Q(Math.sqrt(r.n), Math.sqrt(r.d))) : FR(rootH(r.n, 2), String(Math.sqrt(r.d)));
    const t = surd(r.n * r.d); const top = t.m === 1 ? String(t.k) : (t.k === 1 ? "" : t.k) + RAD(t.m);
    return FR(top, String(r.d));
  }
  /* x = (−b ± √D)/2a, simplified */
  function formulaAns(P){
    const { a, b } = P, D = P.b * P.b - 4 * P.a * P.c;
    if(D < 0) return null;
    if(isSqZ(D)){ const r = Math.sqrt(D); const xs = [Q(-b - r, 2 * a), Q(-b + r, 2 * a)]; return { exact:true, xs:qeq(xs[0], xs[1]) ? [xs[0]] : xs.sort((u, v) => qv(u) - qv(v)) }; }
    const { k, m } = surd(D); let p = -b, kk = k, den = 2 * a;
    const g = gcd(gcd(Math.abs(p), kk), Math.abs(den)) || 1; p /= g; kk /= g; den /= g;
    if(den < 0){ den = -den; p = -p; }
    const rt = (kk === 1 ? "" : kk) + RAD(m), top = p ? `${p < 0 ? "−" + Math.abs(p) : p}<span class="op">±</span>${rt}` : `±${rt}`;
    return { exact:false, h:den === 1 ? top : FR(top, String(den)), xs:[(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] };
  }
  function deriveT4(q){
    const B = mkB();
    VX = q.vx || "x";
    const x = XL(), p = q.p, P1 = { a:p.a, b:p.b, c:p.c }, door = doorOf(q);
    const rsQ = q.nSol ? (formulaAns(q.std) || {}).xs : [];
    const exact = q.D >= 0 && isSqZ(q.D);
    const xsN = q.xs;
    if(q.ctx) B.rows.push({ t:"story", parts:[FORMS.find(z => z.id === q.ctx.s).text(q.ctx.o)] });
    if(q.red){
      const vs = q.xs4.map(Math.abs), M = Math.max(...vs) + 1.2, ys = [q.u.c, pVal({ a:1, b:q.u.b, c:q.u.c }, -q.u.b / 2)];
      B.view(fitFree([-M, M], ys, { px:.3, minX:6, minY:10 }));
      B.set({ id:"L", k:"cv", fa:1, fh:0, fn:4, fq:q.u.b, fm:0, fc:q.u.c, col:"e1", dr:1, lab:["y = x", { sup:"4" }, ` − ${Math.abs(q.u.b)}x`, { sup:"2" }, ` + ${q.u.c}`] });
      B.set(cvP("R", P0, "e2"));
    } else {
      const ey = [];
      if(q.nSol){ const h0 = -q.std.b / (2 * q.std.a); ey.push(pVal({ a:1, b:q.std.b / q.std.a, c:0 }, h0), -q.std.c / q.std.a); }
      B.view(viewOf([P1, q.std0, q.std], [...xsN, -2, 2], ey));
      B.set(cvP("L", P1, "e1")); B.set(cvP("R", { a:0, b:0, c:p.k }, "e2"));
    }
    B.step({ t:"The question", tip:"", dur:900, kind:"card" });
    if(q.red){
      B.step({ t:"Let u = x²", tip:`x⁴ is (x²)². Let ${LV("u")} = ${x}²: the equation becomes a quadratic in ${LV("u")}.`, m:`${LV("u")}² ${q.u.b < 0 ? "−" : "+"} ${Math.abs(q.u.b)}${LV("u")} + ${q.u.c} = 0`, dur:1600, kind:"let" });
      oneRow(B, `${x}<sup>4</sup><span class="op">−</span>${Math.abs(q.u.b)}${x}<sup>2</sup><span class="op">+</span>${q.u.c}`, "0");
      noteRow(B, `Let ${LV("u")} = ${x}²`, "let");
      const f = factorOf({ a:1, b:q.u.b, c:q.u.c }), u1 = -f.top.b, u2 = -f.left.b;
      oneRow(B, `${LV("u")}<sup>2</sup><span class="op">−</span>${Math.abs(q.u.b)}${LV("u")}<span class="op">+</span>${q.u.c}`, "0");
      B.step({ t:"Factorise in u", tip:`Two numbers that multiply to ${mH(q.u.c)} and add to ${mH(q.u.b)}: ${mH(-u1)} and ${mH(-u2)}.`, m:`(${LV("u")} − ${u1})(${LV("u")} − ${u2}) = 0`, dur:1600, kind:"split" });
      oneRow(B, `(${LV("u")}<span class="op">−</span>${u1})(${LV("u")}<span class="op">−</span>${u2})`, "0");
      B.step({ t:"So u = …", tip:`A product is 0 only if a factor is 0: ${LV("u")} = ${u1} or ${LV("u")} = ${u2}.`, m:`${LV("u")} = ${u1} or ${u2}`, dur:1500, kind:"b1" });
      B.rows.push({ t:"or", s:B.st.length - 1, sR:B.st.length - 1, L:{ eq:[LV("u"), String(u1)] }, R:{ eq:[LV("u"), String(u2)] }, first:true });
      B.rows.push({ t:"or", s:B.st.length - 1, sR:B.st.length - 1, L:{ eq:[`${x}<sup>2</sup>`, String(u1)] }, R:{ eq:[`${x}<sup>2</sup>`, String(u2)] }, first:false });
      const ans = [-Math.sqrt(u2), -Math.sqrt(u1), Math.sqrt(u1), Math.sqrt(u2)];
      ans.forEach((v, i) => { B.set({ id:"pt" + i, k:"pt", x:v, y:0, lab:[`x = ${v < 0 ? "−" + Math.abs(v) : v}`], q:0, dl:.1 + i * .12, from:{ r:0 } }); B.set({ id:"tr" + i, k:"tr", x:v, dot:1, dl:.25 + i * .12, from:{ o:0 } }); });
      B.step({ t:"Back to x", tip:`${x}² = ${u1} gives ${x} = ±${Math.sqrt(u1)}, and ${x}² = ${u2} gives ${x} = ±${Math.sqrt(u2)}: <b>four answers</b>.`, m:ans.map(v => `${x} = ${v < 0 ? "−" + Math.abs(v) : v}`).join(", "), dur:1600, kind:"ans" });
      B.row({ t:"ans", h:ans.map(v => `${x} = ${v < 0 ? "−" + Math.abs(v) : v}`).join(" <span class=\"orW\">or</span> ") });
      if(S.set.chk){ B.step({ t:"Still true?", tip:`Put each answer into the first equation.`, m:"", dur:1200, kind:"check" });
        ans.forEach(v => { const r = Q(v); B.row({ t:"chk", tag:"", h:`${x} = ${numH(r)}: ${par(r)}<sup>4</sup><span class="op">−</span>${Math.abs(q.u.b)} × ${par(r)}<sup>2</sup><span class="op">+</span>${q.u.c} = 0${okM}` }); }); }
      return B.done();
    }
    if(q.ctx){
      const F = FORMS.find(z => z.id === q.ctx.s);
      B.step({ t:"The equation", tip:q.ctx.s === "ball" ? `Put ${LV("h")} = ${p.k} into the formula.` : `Let the path be ${x} m wide. The whole area is (${q.ctx.o.L0} + 2${x})(${q.ctx.o.W0} + 2${x}); take away the lawn, ${q.ctx.o.L0 * q.ctx.o.W0} m².`, m:eqLRH(polyH(P1), String(p.k)), dur:1600, kind:"let" });
      noteRow(B, q.ctx.s === "ball" ? `${LV("h")} = ${p.k}` : `(${q.ctx.o.L0}<span class="op">+</span>2${x})(${q.ctx.o.W0}<span class="op">+</span>2${x})<span class="op">−</span>${q.ctx.o.L0 * q.ctx.o.W0}<span class="op">=</span>${p.k}`, "let");
    }
    oneRow(B, polyH(P1), numH(Q(p.k)));
    if(p.k){
      B.set(cvP("L", q.std0, "e1")); B.set(cvP("R", P0, "e2"));
      B.step({ t:"Make one side 0", tip:`${p.k > 0 ? "−" : "+"} ${Math.abs(p.k)} on both sides: both graphs move, and now the answers are where the parabola meets the ${x}-axis.`, m:`${polyH(q.std0)} = 0`, dur:1600, kind:"move" });
      pillRow(B, `${p.k > 0 ? "−" : "+"} ${Math.abs(p.k)}`); oneRow(B, polyH(q.std0), "0");
    }
    if(q.div !== 1){
      const d = q.div, dH = d < 0 ? `(−${Math.abs(d)})` : String(d);
      B.set(cvP("L", q.std, "e1"));
      B.step({ t:`Divide both sides by ${dH}`, tip:`Every term divides by ${dH}, and 0 ÷ ${dH} is 0: smaller numbers, the same answers.`, m:`${polyH(q.std)} = 0`, dur:1500, kind:"move" });
      pillRow(B, `÷ ${dH}`); oneRow(B, polyH(q.std), "0");
    }
    const P = q.std;
    if(S.set.disc){
      B.step({ t:"The quick test", tip:`${LV("a")} = ${mH(P.a)}, ${LV("b")} = ${mH(P.b)}, ${LV("c")} = ${mH(P.c)}. ${LV("b")}² − 4${LV("a")}${LV("c")} = ${mH(q.D)}: ${q.D < 0 ? "negative, so <b>no answer</b>" : q.D === 0 ? "0, so <b>one answer</b>" : isSq(q.D) ? `a square number (${Math.sqrt(q.D)}²), so it <b>factorises</b>: two answers` : "positive but not a square, so <b>two answers with surds</b>"}.`, m:`b² − 4ac = ${mH(q.D)}`, dur:1800, kind:"disc" });
      noteRow(B, `${LV("a")} = ${mH(P.a)}, ${LV("b")} = ${mH(P.b)}, ${LV("c")} = ${mH(P.c)}: ${LV("b")}<sup>2</sup><span class="op">−</span>4${LV("a")}${LV("c")} = ${P.b < 0 ? "(" + mH(P.b) + ")" : P.b}<sup>2</sup><span class="op">−</span>4 × ${P.a < 0 ? "(" + mH(P.a) + ")" : P.a} × ${P.c < 0 ? "(" + mH(P.c) + ")" : P.c} = ${mH(q.D)}`, "spec");
    }
    const why = { F:"it factorises with whole numbers", C:`${LV("x")}² on its own and an even ${LV("x")} term make the square easy to complete`, Q:"the formula works for every quadratic", G:"a graph shows how many answers at once" }[door];
    B.step({ t:`Method: ${DOORS[door].toLowerCase()}`, tip:`${DOORS[door]}: ${door === bestDoor(q) ? "a good choice here, because " + why : why}. (Choose another method above the board.)`, m:DOORS[door], dur:1300, kind:"door" });
    noteRow(B, `Method: ${DOORS[door]}`, "meth door");
    const ansStep = (xs, y0) => {
      xs.forEach((xv, i) => {
        B.set({ id:"pt" + i, k:"pt", x:xv, y:y0 || 0, lab:[`${VX} ${exact ? "=" : "≈"} ${exact ? numT(qOf(xv)) : dec2(xv)}`], q:0, dl:.15 + i * .15, from:{ r:0 } });
        B.set({ id:"tr" + i, k:"tr", x:xv, dot:1, dl:.3 + i * .15, from:{ o:0 } });
      });
    };
    let ansH;
    if(door === "F"){
      factorSteps(B, P, q.fac);
      const qq = { roots:q.fac ? [fRoot(q.fac.top), fRoot(q.fac.left)].sort((u, v) => qv(u) - qv(v)).filter((r, i, A) => !i || !qeq(r, A[0])) : [] };
      zpTail(B, qq, q.fac.top, q.fac.left, { say:true });
      ansH = qq.roots.map(r => `${x} = ${numH(r)}`).join(" or ");
    } else if(door === "Q"){
      const ff = formulaAns(P), bH = P.b < 0 ? `(${mH(P.b)})` : String(P.b), aH = P.a < 0 ? `(${mH(P.a)})` : String(P.a), cH = P.c < 0 ? `(${mH(P.c)})` : String(P.c);
      B.step({ t:"The formula", tip:`The quadratic formula works for every quadratic that is = 0: it comes from completing the square on ${LV("a")}${x}² + ${LV("b")}${x} + ${LV("c")} = 0.`, m:"", dur:1500, kind:"form" });
      oneRow(B, x, FR(`−${LV("b")}<span class="op">±</span>${RAD(`${LV("b")}<sup>2</sup><span class="op">−</span>4${LV("a")}${LV("c")}`)}`, `2${LV("a")}`));
      B.step({ t:"Put the numbers in", tip:`${LV("a")} = ${mH(P.a)}, ${LV("b")} = ${mH(P.b)}, ${LV("c")} = ${mH(P.c)}. Brackets round negatives.`, m:"", dur:1600, kind:"sub" });
      oneRow(B, x, FR(`−${bH}<span class="op">±</span>${RAD(`${bH}<sup>2</sup><span class="op">−</span>4 × ${aH} × ${cH}`)}`, `2 × ${aH}`));
      if(q.D < 0){
        B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } });
        B.step({ t:"A negative under the root", tip:`${LV("b")}² − 4${LV("a")}${LV("c")} = ${mH(q.D)}. No number squared is negative, so there is <b>no answer</b>. The parabola never meets the ${x}-axis.`, m:"No answer", dur:1600, kind:"none" });
        oneRow(B, x, FR(`${mH(-P.b)}<span class="op">±</span>${RAD(mH(q.D))}`, String(2 * P.a)));
        noteRow(B, "No answer: no number squared is negative.", "spec");
        ansH = "no answer";
      } else {
        oneRow(B, x, FR(`${mH(-P.b)}<span class="op">±</span>${RAD(mH(q.D))}`, String(2 * P.a)));
        if(ff.exact){
          const r = Math.sqrt(q.D);
          ansStep(ff.xs.map(qv));
          B.step({ t:"Work it out", tip:`√${q.D} = ${r}. ${q.D ? "+ gives one answer, − the other." : "± 0 gives just one answer."}`, m:ff.xs.map(v => `${x} = ${numH(v)}`).join(" or "), dur:1600, kind:"ans" });
          if(q.D) B.rows.push({ t:"or", s:B.st.length - 1, sR:B.st.length - 1, L:{ eq:[x, FR(`${mH(-P.b)}<span class="op">+</span>${r}`, String(2 * P.a))] }, R:{ eq:[x, FR(`${mH(-P.b)}<span class="op">−</span>${r}`, String(2 * P.a))] }, first:true });
          ansH = ff.xs.map(v => `${x} = ${numH(v)}`).join(" <span class=\"orW\">or</span> ");
        } else {
          ansStep(ff.xs);
          B.step({ t:"Simplify", tip:`√${q.D} = ${rootH(q.D, 2)}: two answers with surds, about ${x} = ${dec2(ff.xs[0])} and ${x} = ${dec2(ff.xs[1])}.`, m:`${x} = …`, dur:1600, kind:"ans" });
          oneRow(B, x, ff.h);
          ansH = `${x} = ${ff.h} <span class="w">(${x} ≈ ${dec2(ff.xs[0])} or ${dec2(ff.xs[1])})</span>`;
        }
        B.row({ t:"ans", h:ansH });
      }
    } else if(door === "C"){
      /* x² + bx + c = 0 (÷ a first) */
      let A = Q(P.a), Bq = Q(P.b), Cq = Q(P.c);
      if(P.a !== 1){
        Bq = qdv(Bq, A); Cq = qdv(Cq, A);
        const M = fn(1, qdv(qng(Bq), Q(2)), 2, 0, qs(Cq, qm(qdv(Bq, Q(2)), qdv(Bq, Q(2)))));
        B.set(cvIt("L", M, "e1", ["y = ", ...kv(qdK({ a:1, b:Bq, c:Cq }))]));
        B.step({ t:`Divide both sides by ${P.a}`, tip:`Completing the square starts with ${x}² on its own: ÷ ${P.a} on both sides (0 ÷ ${P.a} is 0).`, m:"", dur:1500, kind:"move" });
        pillRow(B, `÷ ${P.a}`);
        oneRow(B, `${x}<sup>2</sup><span class="op">${Bq.n < 0 ? "−" : "+"}</span>${absNumH(Bq)}${x}<span class="op">${Cq.n < 0 ? "−" : "+"}</span>${absNumH(Cq)}`, "0");
      }
      const h = qdv(Bq, Q(2)), h2 = qm(h, h), rhs = qa(qng(Cq), h2);
      const lin = qz(Bq) ? "" : `<span class="op">${Bq.n < 0 ? "−" : "+"}</span>${qeq(qab(Bq), ONE) ? "" : absNumH(Bq)}${x}`;
      if(!qz(Cq)){
        B.set(cvIt("L", fn(1, qng(h), 2, 0, qng(h2)), "e1", ["y = ", ...kv(qdK({ a:1, b:Bq, c:0 }))]));
        B.set(cvIt("R", flat(qng(Cq)), "e2", ["y = " + numT(qng(Cq))]));
        B.step({ t:`${Cq.n > 0 ? "Take" : "Add"} ${numH(qab(Cq))} ${Cq.n > 0 ? "from" : "to"} both sides`, tip:`Leave the ${x}² and ${x} terms on the left.`, m:"", dur:1300, kind:"move" });
        pillRow(B, `${Cq.n > 0 ? "−" : "+"} ${absNumH(Cq)}`);
        oneRow(B, `${x}<sup>2</sup>${lin}`, numH(qng(Cq)));
      }
      B.set(cvIt("L", fn(1, qng(h), 2, 0, 0), "e1", ["y = (" + VX + (h.n < 0 ? " − " : " + ") + numT(qab(h)) + ")", { sup:"2" }]));
      B.set(cvIt("R", flat(rhs), "e2", ["y = " + numT(rhs)]));
      B.set({ id:"vx", k:"vx", x:qv(qng(h)), y:0, lab:["(" + numT(qng(h)) + ", 0)"], from:{ o:0 } });
      B.step({ t:"Complete the square", tip:`Half of ${numH(Bq)} is ${numH(h)}, and (${numH(h)})² = ${numH(h2)}. Add ${numH(h2)} to both sides: the left side is now a perfect square, (${x} ${h.n < 0 ? "−" : "+"} ${absNumH(h)})². Its turning point is marked.`, m:"", dur:1800, kind:"cs" });
      pillRow(B, `+ ${absNumH(h2)}`);
      oneRow(B, `(${x}<span class="op">${h.n < 0 ? "−" : "+"}</span>${absNumH(h)})<sup>2</sup>`, numH(rhs));
      const xh = `${x}<span class="op">${h.n < 0 ? "−" : "+"}</span>${absNumH(h)}`;
      if(rhs.n < 0){
        B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } });
        B.step({ t:"A square can't be negative", tip:`(${xh})² = ${numH(rhs)}: no number squared is negative, so there is <b>no answer</b>.`, m:"No answer", dur:1500, kind:"none" });
        noteRow(B, "No answer: a square can't be negative.", "spec");
        ansH = "no answer";
      } else {
        B.step({ t:"Square root of both sides", tip:qz(rhs) ? `The square root of 0 is 0: one answer.` : `Square root both sides: ± because two numbers square to ${numH(rhs)}.`, m:"", dur:1600, kind:"root" });
        pillRow(B, "square root", { rw:1 });
        oneRow(B, xh, qz(rhs) ? "0" : `±${sqrtQH(rhs)}`);
        const m2 = qng(h);
        ansStep(xsN, qv(rhs));
        B.step({ t:`${h.n > 0 ? "Take" : "Add"} ${absNumH(h)} ${h.n > 0 ? "from" : "to"} both sides`, tip:`${x} on its own.`, m:"", dur:1400, kind:"ans" });
        pillRow(B, `${h.n > 0 ? "−" : "+"} ${absNumH(h)}`);
        const rH = qz(rhs) ? numH(m2) : (qz(m2) ? "±" : `${numH(m2)}<span class="op">±</span>`) + sqrtQH(rhs);
        oneRow(B, x, rH);
        ansH = exact ? (formulaAns(P).xs.map(v => `${x} = ${numH(v)}`).join(" <span class=\"orW\">or</span> ")) : `${x} = ${rH} <span class="w">(${x} ≈ ${dec2(xsN[0])} or ${dec2(xsN[1])})</span>`;
        B.row({ t:"ans", h:ansH });
      }
    } else {
      B.step({ t:"Draw the graph", tip:`The answers are where y = ${polyH(P)} meets the ${x}-axis (the right side, 0).`, m:"", dur:1500, kind:"graph" });
      noteRow(B, `Where does y = ${polyH(P)} meet the ${x}-axis?`, "let");
      if(!q.nSol){ B.set({ id:"tr", k:"tr", none:1, from:{ o:0 } }); B.step({ t:"It never meets", tip:`The parabola never reaches the ${x}-axis: <b>no answer</b>.`, m:"No answer", dur:1500, kind:"none" }); noteRow(B, "It never meets the axis: no answer.", "spec"); ansH = "no answer"; }
      else { ansStep(xsN); B.step({ t:q.nSol === 1 ? "It touches once" : "Where it meets", tip:exact ? `It meets at ${xsN.map(v => `${x} = ${numT(qOf(v))}`).join(" and ")}.` : `It meets at about ${xsN.map(v => `${x} = ${dec2(v)}`).join(" and ")}: <b>a graph can only estimate</b>. The formula or completing the square gives the exact answers.`, m:"", dur:1600, kind:"ans" });
        ansH = xsN.map(v => exact ? `${x} = ${numH(qOf(v))}` : `${x} ≈ ${dec2(v)}`).join(" <span class=\"orW\">or</span> ");
        B.row({ t:"ans", h:ansH }); }
    }
    /* many paths, one answer */
    if(S.set.many){
      const other = door === "Q" ? (q.fac ? "F" : "C") : "Q";
      let h;
      if(other === "Q"){ const ff = formulaAns(P); h = ff ? `${x} = ${FR(`${mH(-P.b)}<span class="op">±</span>${RAD(mH(q.D))}`, String(2 * P.a))}${ff.exact ? " = " + ff.xs.map(v => numH(v)).join(" or ") : " = " + ff.h}` : `${LV("b")}² − 4${LV("a")}${LV("c")} = ${mH(q.D)} is negative: no answer`; }
      else if(other === "F") h = `${prodH(q.fac.top, q.fac.left)} = 0, so ${[fRoot(q.fac.top), fRoot(q.fac.left)].map(r => `${x} = ${numH(r)}`).join(" or ")}`;
      else { const H = qdv(Q(-P.b), Q(2 * P.a)), rr2 = qdv(Q(q.D), Q(4 * P.a * P.a)), sqH = qz(H) ? `${x}<sup>2</sup>` : `(${x}<span class="op">${H.n > 0 ? "−" : "+"}</span>${absNumH(H)})<sup>2</sup>`;
        h = rr2.n < 0 ? `${sqH} = ${numH(rr2)}, and a square can't be negative: no answer` : qz(rr2) ? `${sqH} = 0, so ${x} = ${numH(H)}` : `${sqH} = ${numH(rr2)}, so ${x} = ${qz(H) ? "" : numH(H)} ± ${sqrtQH(rr2)}`; }
      B.step({ t:"Many paths, one answer", tip:q.nSol ? `${DOORS[other]} gives the same answers.` : `${DOORS[other]} says the same: no answer.`, m:"", dur:1400, kind:"many" });
      noteRow(B, `${DOORS[other]}: ${h}`, "alt");
    }
    if(q.ctx){
      const F = FORMS.find(z => z.id === q.ctx.s);
      B.step({ t:"Does it fit?", tip:F.ans, m:"", dur:1400, kind:"fit" });
      noteRow(B, F.ans, "spec");
    }
    if(S.set.chk && q.nSol){
      B.step({ t:"Still true?", tip:exact ? `Put each answer into the first equation.` : `Surds are hard to put back in by hand: use the decimals, and expect a tiny rounding error.`, m:"", dur:1200, kind:"check" });
      if(exact) formulaAns(q.std).xs.forEach(r => B.row({ t:"chk", tag:"", h:`${x} = ${numH(r)}: ${polySubH(P1, r)} = ${numH(pvQ(P1, r))}${okM}` }));
      else { FMT.dec = true; xsN.forEach(v => { const val = pVal(P1, Math.round(v * 100) / 100); B.row({ t:"chk", tag:"", h:`${x} ≈ ${dec2(v)}: ${polySubH(P1, Q(Math.round(v * 100), 100))} ≈ ${dec2(val)}, close to ${numH(Q(p.k))}${okM}` }); }); FMT.dec = false; }
    }
    return B.done();
  }
  function derive(q){
    if(!q) return null;
    if(q.tab === 1) return deriveT1(q);
    if(q.tab === 4) return deriveT4(q);
    return deriveT23(q);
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
  const NUMK = ["x", "y", "a", "b", "c", "dr", "r", "o", "t", "ph", "fa", "fh", "fm", "fc", "fq", "x0", "x1"];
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
    txtRun(g, (S.q && S.q.vx) || "x", F.R - fs * .5, Math.max(ay - fs * .85, F.T + fs * .45), fs * 1.05, AXIS, "end");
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
     THE AREA MODEL (Zero Product, 2026-12-16)
     The left side as the area of a rectangle. Two looks, blended step to step:
       rect: the sides at one value of x, drawn to scale (a negative side runs the other way, a negative area is pink and hatched)
       grid: the area model of ax² + bx + c (not to scale): the corners, the middle split, the sides
     ===================================================================== */
  const AC = { f1:"#0f766e", f2:"#c2410c", pos:"#dbeafe", posS:"#3b82f6", neg:"#fce7f3", negS:"#db2777",
    x2:"#ede9fe", x2S:"#7c3aed", xt:"#e0f2fe", xtS:"#0284c7", nm:"#fef3c7", nmS:"#d97706" };
  let AG = null;
  const fvN = (f, x) => f.a * x + f.b;
  const fmtA = v => { if(Math.abs(v) < 5e-7) return "0"; const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  /* a term as board tokens: 2x², −3x, 5 */
  function termK(c, deg, first){
    const s = c < 0 ? (first ? "−" : " − ") : (first ? "" : " + "), a = Math.abs(c);
    if(!deg) return [s + a];
    const co = a === 1 ? "" : String(a);
    return deg === 2 ? [s + co + VX, { sup:"2" }] : [s + co + VX];
  }
  const fK = f => [fT(f)];
  const hasArea = () => ST.some(s => s.ar);
  /* how far a rectangle reaches each way, over every step that draws it (so its scale stays put) */
  let extKey = "", EXT = null;
  function extentsOf(key){
    const kk = qKey + "|" + key + "|" + (S.test ? S.test.x : "");
    if(kk === extKey) return EXT;
    let L = 0, R = 0, U = 0, D = 0, f1 = null, f2 = null;
    const take = (a, x) => { const w = fvN(a.f1, x), h = fvN(a.f2, x); R = Math.max(R, w); L = Math.max(L, -w); U = Math.max(U, h); D = Math.max(D, -h); };
    ST.forEach(s => { if(s.ar && s.ar.mode === "rect" && s.ar.key === key){ f1 = s.ar.f1; f2 = s.ar.f2; take(s.ar, s.ar.xv); } });
    if(S.test && f1) take({ f1, f2 }, S.test.x);
    if(L + R < 1){ R = Math.max(R, 1 - L); }
    if(U + D < 1){ U = Math.max(U, 1 - D); }
    extKey = kk; EXT = { L, R, U, D };
    return EXT;
  }
  function hatch(defs, id, col){
    const p = E("pattern", { id, width:8, height:8, patternUnits:"userSpaceOnUse", patternTransform:"rotate(45)" }, defs);
    E("rect", { width:8, height:8, fill:col === AC.negS ? AC.neg : "#fff" }, p);
    E("line", { x1:0, y1:0, x2:0, y2:8, stroke:col, "stroke-width":2.2, "stroke-opacity":.45 }, p);
  }
  /* ---------------- the rectangle at one x ---------------- */
  function drawRect(g, st, op){
    const { W, H, fs } = AG, f1 = st.f1, f2 = st.f2;
    const xv = S.test && S.step > 0 ? S.test.x : st.xv, vO = S.test && S.step > 0 ? 1 : (st.vO == null ? 1 : st.vO);
    const e = extentsOf(st.key);
    const v1 = fvN(f1, xv), v2 = fvN(f2, xv), ar = v1 * v2;
    const lab1 = fK(f1), lab2 = fK(f2);
    /* room on the left for the second side's label (it sits left of the corner when the first side is positive) */
    const mL = Math.min(W * .34, mW(lab2.concat([" = −00"]), fs * 1.05) + fs * 1.4), mR = fs * 1.4;
    const mT = fs * 3.0, mB = fs * 3.4;
    const aw = W - mL - mR, ah = H - mT - mB;
    const s = Math.max(1, Math.min(aw / (e.L + e.R), ah / (e.U + e.D)));
    const ox = mL + (aw - (e.L + e.R) * s) / 2 + e.L * s, oy = mT + (ah - (e.U + e.D) * s) / 2 + e.U * s;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    const x0 = Math.min(ox, ox + v1 * s), x1 = Math.max(ox, ox + v1 * s), y0 = Math.min(oy, oy - v2 * s), y1 = Math.max(oy, oy - v2 * s);
    const neg = ar < -1e-9;
    if(x1 - x0 > .5 && y1 - y0 > .5) E("rect", { x:x0.toFixed(1), y:y0.toFixed(1), width:(x1 - x0).toFixed(1), height:(y1 - y0).toFixed(1), fill:neg ? "url(#zpHn)" : AC.pos, stroke:neg ? AC.negS : AC.posS, "stroke-width":1.4, "stroke-opacity":.6 }, gg);
    /* the two sides from the corner: thick, in their own colours */
    const tw = Math.max(3, fs * .3);
    E("line", { x1:ox.toFixed(1), y1:oy.toFixed(1), x2:(ox + v1 * s).toFixed(1), y2:oy.toFixed(1), stroke:AC.f1, "stroke-width":tw, "stroke-linecap":"round" }, gg);
    E("line", { x1:ox.toFixed(1), y1:oy.toFixed(1), x2:ox.toFixed(1), y2:(oy - v2 * s).toFixed(1), stroke:AC.f2, "stroke-width":tw, "stroke-linecap":"round" }, gg);
    E("circle", { cx:ox.toFixed(1), cy:oy.toFixed(1), r:(tw * .8).toFixed(1), fill:"#0f172a" }, gg);
    const h = fs * 1.05;
    const L1 = vO > .02 ? lab1.concat([" = " + fmtA(v1)]) : lab1, L2 = vO > .02 ? lab2.concat([" = " + fmtA(v2)]) : lab2;
    const aT = vO > .02 ? [`${v1 < 0 ? "(" + fmtA(v1) + ")" : fmtA(v1)} × ${v2 < 0 ? "(" + fmtA(v2) + ")" : fmtA(v2)} = ${fmtA(ar)}`] : ["area ?"];
    const ha = fs * 1.15, col = Math.abs(ar) < 1e-6 && vO > .5 ? "#7c3aed" : neg ? AC.negS : "#1e3a8a";
    /* labels placed one at a time: the first spot that overlaps nothing already placed (else the least overlap) */
    const placed = [], body = { x:x0, y:y0, w:x1 - x0, h:y1 - y0 };
    const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 3) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 3);
    function put(toks, hh, cands, colr, bg, avoidBody){
      const w = mW(toks, hh) + hh * .7, hb = hh * 1.45;
      let best = null, bs = Infinity;
      for(const [x, y, an] of cands){
        let bx = an === "end" ? x - w : an === "start" ? x : x - w / 2, by = y - hb / 2;
        const off = (bx < 3 ? 3 - bx : 0) + (bx + w > W - 3 ? bx + w - W + 3 : 0) + (by < 3 ? 3 - by : 0) + (by + hb > H - 3 ? by + hb - H + 3 : 0);
        bx = clamp(bx, 3, W - w - 3); by = clamp(by, 3, H - hb - 3);
        const r = { x:bx, y:by, w, h:hb };
        let sc = off * 40 + placed.reduce((a, p) => a + ov(r, p), 0) * 10;
        if(avoidBody && body.w > 2 && body.h > 2) sc += ov(r, body) * .5;
        if(sc < bs){ bs = sc; best = r; }
        if(sc === 0) break;
      }
      placed.push(best);
      labBoxA(gg, toks, best.x, best.y + best.h / 2, hh, colr, "start", bg);
      return best;
    }
    const sx = ox + v1 * s / 2, sy = oy - v2 * s / 2, below = v2 >= 0 ? 1 : -1, lft = v1 >= 0 ? 1 : -1;
    const b1 = put(L1, h, [[sx, oy + below * h * 1.25, "middle"], [sx, oy - below * h * 1.25, "middle"], [sx, oy + below * h * 2.8, "middle"], [ox + v1 * s + lft * h * .5, oy, lft > 0 ? "start" : "end"]], AC.f1);
    const top = oy - v2 * s;
    const flatH = Math.abs(v2 * s) < 2;
    put(L2, h, (flatH ? [[ox - h * .45, oy - h * 1.35, "end"], [ox - h * .45, oy, "end"], [ox, oy - below * h * 1.35, "start"]] : []).concat([[ox - lft * h * .45, sy, lft > 0 ? "end" : "start"], [ox + lft * h * .45, sy, lft > 0 ? "start" : "end"], [ox, top - below * h * 1.25, "middle"], [ox - lft * h * .45, top, lft > 0 ? "end" : "start"], [ox, oy - below * h * 2.6, "middle"], [ox, oy + below * h * 2.9, "middle"], [ox - lft * h * .45, sy - h * 1.7, lft > 0 ? "end" : "start"], [ox + lft * h * .45, sy + h * 1.7, lft > 0 ? "start" : "end"], [ox - lft * h * .45, oy - below * h * 3.2, lft > 0 ? "end" : "start"]]), AC.f2, null, true);
    const wa = mW(aT, ha) + ha * .7, hb = ha * 1.45, ym = (y0 + y1) / 2, gap = fs * .7;
    const inside = x1 - x0 > wa + fs && y1 - y0 > ha * 1.9 && !placed.some(p => ov({ x:(x0 + x1) / 2 - wa / 2, y:ym - hb / 2, w:wa, h:hb }, p) > 0);
    if(inside) labBoxA(gg, aT, (x0 + x1) / 2, ym, ha, col, "middle", "rgba(255,255,255,.9)");
    else put(aT, ha, [[x1 + gap, ym, "start"], [x0 - gap, ym, "end"], [(x0 + x1) / 2, Math.max(oy, y1) + hb * 2.1, "middle"], [(x0 + x1) / 2, Math.min(oy, y0) - hb * 2.1, "middle"], [(x0 + x1) / 2, Math.max(oy, y1) + hb * 3.3, "middle"], [x1 + gap, ym + hb * 1.4, "start"], [x0 - gap, ym - hb * 1.4, "end"], [x1 + gap, ym - hb * 1.4, "start"], [x0 - gap, ym + hb * 1.4, "end"], [W / 2, H - hb, "middle"], [W / 2, hb * 1.4, "middle"]], col, "#fff", true);
    return b1;
  }
  function labBoxA(g, toks, x, y, h, col, anchor, bg){
    const w = mW(toks, h) + h * .7, hh = h * 1.45;
    let x0 = anchor === "end" ? x - w : anchor === "start" ? x : x - w / 2;
    x0 = clamp(x0, 3, AG.W - w - 3); y = clamp(y, hh / 2 + 3, AG.H - hh / 2 - 3);
    const gg = E("g", {}, g);
    E("rect", { x:x0.toFixed(1), y:(y - hh / 2).toFixed(1), width:w.toFixed(1), height:hh.toFixed(1), rx:(h * .4).toFixed(1), fill:bg || "#fff", stroke:col, "stroke-opacity":.35, "stroke-width":1.2, "data-lb":1 }, gg);
    mDraw(gg, toks, x0 + h * .35, y + h * .04, h, col);
    return { x:x0, y:y - hh / 2, w, h:hh };
  }
  /* ---------------- the area model of ax² + bx + c ---------------- */
  function drawGridA(g, st, op){
    const { W, H, fs } = AG, P = st.P, f = st.fac, one = f.one;
    const corner = st.corner == null ? 1 : st.corner, split = st.split || 0, sides = st.sides || 0;
    const cells = one ? [[[P.a, 2], [f.m, 1]]] : [[[P.a, 2], [f.m, 1]], [[f.n, 1], [P.c, 0]]];
    const tops = [{ a:f.top.a, b:0 }, { a:0, b:f.top.b }], lefts = one ? [{ a:f.left.a, b:0 }] : [{ a:f.left.a, b:0 }, { a:0, b:f.left.b }];
    const sideK = v => v.a ? (v.a === 1 ? [VX] : v.a === -1 ? ["−" + VX] : [v.a + VX]) : [v.b < 0 ? "−" + Math.abs(v.b) : String(v.b)];
    const mL = fs * 4.2, mT = fs * 2.6, mB = fs * 4.4, mR = fs * 1.2;
    const aw = W - mL - mR, ah = H - mT - mB;
    const nr = cells.length, wr = [.6, .4], hr = nr === 1 ? [1] : [.6, .4];
    let gw = Math.min(aw, ah * (nr === 1 ? 2.4 : 1.25)), gh = Math.min(ah, gw / (nr === 1 ? 2.4 : 1.25));
    gw = Math.min(gw, gh * (nr === 1 ? 2.6 : 1.4));
    const gx = mL + (aw - gw) / 2, gy = mT + (ah - gh) / 2;
    const cx = [gx, gx + gw * wr[0], gx + gw], cy = nr === 1 ? [gy, gy + gh] : [gy, gy + gh * hr[0], gy + gh];
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    const cellCol = (c, deg) => c < 0 ? ["url(#zpHn)", AC.negS] : deg === 2 ? [AC.x2, AC.x2S] : deg === 1 ? [AC.xt, AC.xtS] : [AC.nm, AC.nmS];
    for(let i = 0; i < nr; i++) for(let j = 0; j < 2; j++){
      const [c, deg] = cells[i][j], mid = (i + j === 1);
      const o = mid ? 1 : corner, x = cx[j], y = cy[i], w = cx[j + 1] - x, h = cy[i + 1] - y;
      const [fill, stroke] = cellCol(c, deg);
      const known = !mid || split > .5 || one;
      E("rect", { x:x.toFixed(1), y:y.toFixed(1), width:w.toFixed(1), height:h.toFixed(1), fill:known ? fill : "#f8fafc", stroke:known ? stroke : "#cbd5e1", "stroke-width":1.6, "stroke-dasharray":known ? null : "5 4", opacity:o.toFixed(3) }, gg);
      const hh = Math.min(fs * 1.35, h * .34, w * .28);
      if(mid && !one){
        if(split < 1) mDraw(E("g", { opacity:(1 - split).toFixed(3) }, gg), ["?"], x + w / 2, y + h / 2, hh * 1.1, "#94a3b8", "middle");
        if(split > 0) mDraw(E("g", { opacity:split.toFixed(3) }, gg), termK(c, deg, true), x + w / 2, y + h / 2, hh, stroke, "middle");
      } else mDraw(E("g", { opacity:o.toFixed(3) }, gg), termK(c, deg, true), x + w / 2, y + h / 2, hh, stroke, "middle");
    }
    /* the sides: ? until they are read */
    const sh = Math.min(fs * 1.2, (cx[2] - cx[1]) * .3);
    tops.forEach((v, j) => {
      const x = (cx[j] + cx[j + 1]) / 2, y = gy - sh * .95;
      if(sides < 1) mDraw(E("g", { opacity:(1 - sides).toFixed(3) }, gg), ["?"], x, y, sh, "#94a3b8", "middle");
      if(sides > 0) mDraw(E("g", { opacity:sides.toFixed(3) }, gg), sideK(v), x, y, sh, AC.f1, "middle");
    });
    lefts.forEach((v, i) => {
      const x = gx - sh * .5, y = (cy[i] + cy[i + 1]) / 2;
      if(sides < 1) mDraw(E("g", { opacity:(1 - sides).toFixed(3) }, gg), ["?"], x, y, sh, "#94a3b8", "end");
      if(sides > 0) mDraw(E("g", { opacity:sides.toFixed(3) }, gg), sideK(v), x, y, sh, AC.f2, "end");
    });
    if(sides > 0){
      E("line", { x1:cx[0].toFixed(1), x2:cx[2].toFixed(1), y1:(gy - sh * .2).toFixed(1), y2:(gy - sh * .2).toFixed(1), stroke:AC.f1, "stroke-width":Math.max(2.5, fs * .2), "stroke-linecap":"round", opacity:sides.toFixed(3) }, gg);
      E("line", { x1:(gx - sh * .2).toFixed(1), x2:(gx - sh * .2).toFixed(1), y1:cy[0].toFixed(1), y2:cy[nr].toFixed(1), stroke:AC.f2, "stroke-width":Math.max(2.5, fs * .2), "stroke-linecap":"round", opacity:sides.toFixed(3) }, gg);
    }
    /* the caption under it */
    const ch = Math.min(fs * 1.08, gw / 14), cY = gy + gh + ch * 1.7;
    const mid = one ? [] : termK(f.m, 1, true).concat(termK(f.n, 1, false));
    const bK = P.b ? termK(P.b, 1, true) : ["0"];
    const cap0 = one ? [{ w:"every term has " }, VX] : [{ w:"the middle two add to " }].concat(bK);
    const cap1 = one ? [{ w:"every term has " }, VX] : mid.concat([" = "], bK);
    const cap2 = [polyT(P) + " = "].concat([prodT(f.top, f.left)]);
    const capO = [Math.max(0, 1 - split - sides), Math.max(0, split - sides), sides];
    if(one){ capO[0] = 1 - sides; capO[1] = 0; }
    [cap0, cap1, cap2].forEach((c, i) => { if(capO[i] > .01) mDraw(E("g", { opacity:capO[i].toFixed(3) }, gg), c, W / 2, cY, ch, i === 2 ? "#0f172a" : "#475569", "middle"); });
  }
  /* before the area model comes in: a rectangle to find the sides of */
  function drawPlaceA(g, op){
    const { W, H, fs } = AG;
    const gg = E("g", { opacity:op.toFixed(3) }, g);
    const w = Math.min(W * .55, H * .9), h = w * .62, x = (W - w) / 2, y = (H - h) / 2 + fs * .4;
    E("rect", { x:x.toFixed(1), y:y.toFixed(1), width:w.toFixed(1), height:h.toFixed(1), rx:8, fill:"#f8fafc", stroke:"#cbd5e1", "stroke-width":1.6, "stroke-dasharray":"6 5" }, gg);
    mDraw(gg, ["?"], x + w / 2, y - fs * 1.1, fs * 1.2, "#94a3b8", "middle");
    mDraw(gg, ["?"], x - fs * .7, y + h / 2, fs * 1.2, "#94a3b8", "end");
    ui(gg, "When it is = 0, find the sides", W / 2, y + h / 2, Math.min(fs * .9, w / 18), "#64748b", 1, "middle", 800);
  }
  function drawArea(){
    const svg = $("area");
    if(!svg || svg.closest(".off")) return;
    const r = svg.getBoundingClientRect();
    if(r.width < 20) return;
    const fz = { s:1, m:1.12, l:1.26 }[$("app").dataset.fsz || "s"] || 1;
    AG = { W:Math.max(200, r.width), H:Math.max(150, r.height) };
    AG.fs = clamp(Math.min(AG.W * .9, AG.H) / 24, 11, 18) * fz;
    svg.setAttribute("viewBox", `0 0 ${AG.W.toFixed(1)} ${AG.H.toFixed(1)}`);
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    const defs = E("defs", {}, svg); hatch(defs, "zpHn", AC.negS);
    E("rect", { x:0, y:0, width:AG.W, height:AG.H, fill:"#fff" }, svg);
    ui(svg, "AREA MODEL", 10, AG.fs * .85, AG.fs * .62, "#94a3b8", 1, "start", 900);
    const k = S.step, st = ST[k]; if(!st) return;
    const b = st.ar, a = k ? ST[k - 1].ar : b, t = k ? ease(S.pr) : 1;
    const one = (s, o) => { if(o < .01) return; if(!s) drawPlaceA(svg, o); else if(s.mode === "rect") drawRect(svg, s, o); else drawGridA(svg, s, o); };
    if(a && b && a.key === b.key){
      const m = Object.assign({}, b);
      ["xv", "vO", "corner", "split", "sides"].forEach(z => { if(a[z] != null && b[z] != null) m[z] = lerp(a[z], b[z], t); });
      one(m, 1);
    } else if(!a && !b) one(null, 1);
    else { one(a, 1 - t); one(b, t); }
  }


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
      case "chk": return d(`c1 ${tagC(r.tag)}`, r.tag || "") + d(`chk ${cls}`, r.h, ' style="grid-column:2 / -1"');
      case "or": {
        const side = (o, st) => o ? `<div class="orC${o.eq ? " eqc" : ""}" data-s="${st}" data-pg="${r.pg || 0}">${o.eq ? `${o.eq[0]}<span class="op">=</span>${o.eq[1]}` : pillH(o.pl)}</div>` : "<div></div>";
        if(r.one) return `<div class="orRow one">${side(r.L, s)}</div>`;
        return `<div class="orRow">${side(r.L, s)}${r.R && r.first ? `<div class="orM" data-s="${r.sR}" data-pg="${r.pg || 0}">or</div>` : "<div></div>"}${side(r.R, r.sR == null ? s : r.sR)}</div>`;
      }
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
  s = s.replace(/\b[a-z]\s*[=≈]\s*/g, "").replace(/≈/g, "");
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
const SET_MSG = { empty:"Type the answer (or answers), or choose No answer.", read:"Type it like −5 or 2, ±4, 3/2 or 2 ± √5. Separate answers with “or”.",
  zero:"You can't divide by 0.", close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.",
  negroot:"A square root of a negative number isn't a real number." };

/* what was typed, set out as maths (roots drawn, never typed) */
function prettySet(raw){
  let s = esc(String(raw)).replace(/sqrt/gi, "√").replace(/cbrt/gi, "∛").replace(/\+\s*\/?\s*-/g, "±");
  const R = [];
  const put = (sym, body) => { R.push([sym, body]); return "\u0001" + (R.length - 1) + "\u0002"; };
  for(let g = 0; g < 8 && /[√∛]/.test(s); g++) s = s.replace(/([√∛])\s*\(([^()]*)\)/g, (_, sym, b) => put(sym, b.trim())).replace(/([√∛])\s*(\d+(?:\.\d+)?|\u0001\d+\u0002)/g, (_, sym, b) => put(sym, b));
  s = s.replace(/[√∛]/g, sym => put(sym, "&#8202;&nbsp;"));
  s = s.replace(new RegExp("(^|[^a-z])" + VX + "\\s*=", "gi"), (m, a) => `${a}\u0003 =`).replace(/\bor\b/gi, "\u0004").replace(/\band\b/gi, "\u0005")
    .replace(/\s*-\s*/g, " − ").replace(/\s*\+\s*/g, " + ").replace(/\s*±\s*/g, " ± ").replace(/\s+/g, " ").trim().replace(/^([−±]) /, "$1").replace(/([(,±=]|\u0004|\u0005) ([−±]) /g, "$1 $2");
  const back = t => t.replace(/\u0001(\d+)\u0002/g, (_, i) => RAD(back(R[+i][1]), R[+i][0] === "∛" ? 3 : 0));
  return back(s).replace(/\u0003/g, '<i class="lv">' + VX + '</i>').replace(/\u0004/g, '<span class="orW">or</span>').replace(/\u0005/g, '<span class="orW">and</span>');
}


/* =====================================================================
   READING AN EXPRESSION: "(x + 2)(x − 5)", "2x(x − 3)", "(x − 4)²", "x² + 3x − 10"
   Returns { c:[c0, c1, c2, …] (the polynomial), fact (it is a product of factors of degree ≤ 1 and at
   least one bracket), fully (no linear factor has a common number left in it), frac (a fraction or a
   decimal inside a factor) } or { err }.
   ===================================================================== */
function readPoly(raw, v){
  v = v || VX || "x";
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/[×·*]/g, "*").replace(/\s+/g, "");
  if(!s) return { err:"empty" };
  s = s.replace(/\^\(?2\)?/g, "²").replace(/\^\(?3\)?/g, "³").replace(/\^\(?4\)?/g, "⁴");
  let i = 0;
  const peek = () => s[i];
  const startsF = c => c != null && (/[0-9.(]/.test(c) || c === v);
  function expr(){
    const terms = [{ sg:1, t:term() }];
    for(;;){ const c = peek(); if(c === "+"){ i++; terms.push({ sg:1, t:term() }); } else if(c === "-"){ i++; terms.push({ sg:-1, t:term() }); } else break; }
    return terms.length === 1 && terms[0].sg === 1 ? terms[0].t : { k:"add", a:terms };
  }
  function term(){
    const f = [unary()];
    for(;;){ const c = peek(); if(c === "*"){ i++; f.push(unary()); } else if(startsF(c)) f.push(unary()); else break; }
    return f.length === 1 ? f[0] : { k:"mul", f };
  }
  function unary(){
    const c = peek();
    if(c === "-"){ i++; return { k:"neg", a:unary() }; }
    if(c === "+"){ i++; return unary(); }
    return power();
  }
  function power(){
    let b = atom();
    const c = peek();
    if(c === "²"){ i++; b = { k:"pow", b, e:2 }; } else if(c === "³"){ i++; b = { k:"pow", b, e:3 }; } else if(c === "⁴"){ i++; b = { k:"pow", b, e:4 }; }
    return b;
  }
  function atom(){
    const c = peek();
    if(c === "("){ i++; const e = expr(); if(peek() !== ")") throw "close"; i++; return { k:"br", a:e }; }
    if(c === v){ i++; return { k:"var" }; }
    const m = /^\d+\/\d+|^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i));
    if(m){ i += m[0].length; const t = m[0]; if(t.includes("/")){ const [a, b] = t.split("/").map(Number); if(!b) throw "zero"; return { k:"num", v:a / b, frac:true }; } return { k:"num", v:parseFloat(t), frac:t.includes(".") }; }
    if(c != null && /[a-z]/.test(c)) throw "letter";
    throw c == null ? "end" : "read";
  }
  let ast;
  try { ast = expr(); if(i < s.length) throw s[i] === ")" ? "open" : "read"; }
  catch(e){ return { err:typeof e === "string" ? e : "read" }; }
  const padd = (A, B, sg) => { const o = []; for(let j = 0; j < Math.max(A.length, B.length); j++) o[j] = (A[j] || 0) + sg * (B[j] || 0); return o; };
  const pmul = (A, B) => { const o = []; A.forEach((a, j) => B.forEach((b, k) => { o[j + k] = (o[j + k] || 0) + a * b; })); return o; };
  const ev = n => n.k === "num" ? [n.v] : n.k === "var" ? [0, 1] : n.k === "br" ? ev(n.a) : n.k === "neg" ? ev(n.a).map(x => -x)
    : n.k === "add" ? n.a.reduce((A, t) => padd(A, ev(t.t), t.sg), [0]) : n.k === "mul" ? n.f.reduce((A, f) => pmul(A, ev(f)), [1])
    : n.k === "pow" ? Array.from({ length:n.e }).reduce(A => pmul(A, ev(n.b)), [1]) : [0];
  const c = ev(ast).map(x => Math.abs(x) < 1e-12 ? 0 : x);
  while(c.length > 1 && !c[c.length - 1]) c.pop();
  /* the form: a product of factors, each of degree ≤ 1 */
  const deg = n => { const p = ev(n); let d = p.length - 1; while(d > 0 && !p[d]) d--; return d; };
  const fs = [];
  let hasBr = false;
  (function flat(n){
    if(n.k === "neg") return flat(n.a);
    if(n.k === "mul") return n.f.forEach(flat);
    if(n.k === "pow"){ for(let j = 0; j < n.e; j++) flat(n.b); return; }
    if(n.k === "br"){ hasBr = true; if(n.a.k === "br" || n.a.k === "mul" || n.a.k === "pow" || n.a.k === "neg") return flat(n.a); }
    fs.push(n);
  })(ast);
  const top = ast.k === "neg" ? ast.a : ast;
  const isProd = top.k === "mul" || top.k === "pow" || (top.k === "br");
  const lin = fs.filter(f => deg(f) >= 1);
  const fact = isProd && hasBr && lin.length >= 1 && lin.every(f => deg(f) === 1) && fs.every(f => deg(f) <= 1);
  const hasFrac = n => n.k === "num" ? !!n.frac : n.k === "var" ? false : n.k === "br" || n.k === "neg" ? hasFrac(n.a) : n.k === "add" ? n.a.some(t => hasFrac(t.t)) : n.k === "mul" ? n.f.some(hasFrac) : n.k === "pow" ? hasFrac(n.b) : false;
  const frac = lin.some(hasFrac);
  const fully = lin.every(f => { const p = ev(f); if(p.some(x => !Number.isInteger(x))) return true; return gcd(Math.abs(p[0] || 0), Math.abs(p[1] || 0)) <= 1; });
  return { c, fact, fully, frac, lin:lin.length };
}
const POLY_MSG = { empty:"Type your answer first.", read:"Type it like (x + 2)(x − 5) or 2x(x − 3). Use ² (or ^2) for squared.",
  close:"A bracket isn't closed.", open:"A bracket is closed that wasn't opened.", end:"Something is missing at the end.", zero:"You can't divide by 0.",
  letter:"Use the letter in the question." };
/* what was typed, set out as maths */
function prettyPoly(raw, v){
  v = v || VX || "x";
  let s = esc(String(raw)).replace(/[−–—]/g, "-").replace(/\^\(?([234])\)?/g, (m, d) => "²³⁴"[d - 2]).replace(/\s+/g, "");
  s = s.replace(/[*×·]/g, "×").replace(/-/g, " − ").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/^ − /, "−").replace(/\( − /g, "(−").replace(/= − /g, "= −");
  s = s.replace(new RegExp(v, "g"), `<i class="lv">${v}</i>`).replace(/²/g, "<sup>2</sup>").replace(/³/g, "<sup>3</sup>").replace(/⁴/g, "<sup>4</sup>");
  return s.trim();
}

/* =====================================================================
   THE QUESTIONS
   Every equation comes from the tool's own makers (makeQ), so the board can
   always draw it, with a filter for the level. Every item is one question and
   one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
  return null;
}
const qKeyOf = q => q.tab + ":" + qSig(q);
/* a question from the tool's maker: tab, kind(s), a filter, and the method (tab 4) the model should use */
function toolQ(tab, kind, ok, door){
  return fresh(() => {
    S.door = door || "best"; VX = "x";
    const q = makeQ(tab, Array.isArray(kind) ? pick(kind) : kind);
    if(!q || (ok && !ok(q))) return null;
    const R = derive(q); if(!R) return null;
    q._R = R; q._door = S.door;
    return q;
  }, qKeyOf);
}
const doneQ = () => { S.door = "best"; VX = "x"; S.set.tryv = false; };
/* tab 1 at Sweet and Mild: the model tries some values of x first (most x give an area that isn't 0) */
const tryOn = lv => { S.set.tryv = LVI[lv] <= 1; };

/* ---- one question = one item ---- */
const SLOTS = { pr:2, abc:3 };
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += SLOTS[f.t] || 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null, vx:VX }, o, { steps:[s] });
  return it;
}
const why = h => () => h;
/* the model: the question's own board, stopped (before checking) at stop; the first view; graphOpen when the graph is in the card anyway */
function withModel(it, q, stop, o){
  o = o || {};
  if(!q) return it;
  if(!q._R){ S.door = q._door || "best"; q._R = derive(q); S.door = "best"; }
  if(!q._R) return it;
  const hasA = q._R.ST.some(s => s.ar);
  return Object.assign(it, { mq:q, _q:q, R:q._R, door:q._door || "best", stop:stop || "answer", view:o.view || (hasA ? "area" : "work"), hasArea:hasA,
    lockGraph:!o.graphOpen, mStep0:1, mStep:1, vx:q.vx || "x" });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
const setF = (xs, o) => Object.assign({ t:"set", ans:xs, mode:"exact", slips:[] }, o || {});
const prF = (u, v, o) => Object.assign({ t:"pr", ans:[u, v] }, o || {});
const fxF = (poly, o) => Object.assign({ t:"fx", poly }, o || {});
const eqfF = (poly, o) => Object.assign({ t:"eqf", poly }, o || {});
const abcF = (a, b, c, o) => Object.assign({ t:"abc", ans:[a, b, c] }, o || {});
const XS_ARE = `@F0@`;

/* ---- the maths in the card ---- */
const M = h => `<span class="nw">${h}</span>`;
const eqC = (L, R) => `<span class="eqC"><span class="sL">${L}</span><span class="op">=</span><span class="sR">${R}</span></span>`;
const P1Of = q => ({ a:q.p.a, b:q.p.b, c:q.p.c });
function eqOf(q){
  if(q.tab === 1) return eqC(prodH(q.f1, q.f2), numH(Q(q.k)));
  if(q.tab === 4){
    if(q.red) return eqC(`${LV("x")}<sup>4</sup><span class="op">${q.u.b < 0 ? "−" : "+"}</span>${Math.abs(q.u.b)}${LV("x")}<sup>2</sup><span class="op">+</span>${q.u.c}`, "0");
    return eqC(polyH(P1Of(q)), numH(Q(q.p.k)));
  }
  return eqC(polyH(q.L), polyH(q.R));
}
const mN = v => v < 0 ? "−" + Math.abs(v) : String(v);
const pN = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
/* the answers of a question: numbers (to mark) and HTML (to show) */
function ansOf(q){
  if(q.tab !== 4) return { xs:q.roots.map(qv), H:q.roots.map(r => numH(r)), exact:true };
  if(q.red) return { xs:q.xs4.slice(), H:q.xs4.map(v => numH(Q(v))), exact:true };
  if(!q.nSol) return { xs:[], H:[], none:true, exact:true };
  const fa = formulaAns(q.std);
  if(fa.exact) return { xs:fa.xs.map(qv), H:fa.xs.map(r => numH(r)), exact:true };
  return { xs:fa.xs.slice().sort((u, v) => u - v), H:[fa.h], pm:true, exact:false };
}
const ansList = (H, v) => H.length ? H.map(s => `${LV(v || "x")} = ${s}`).join(` <span class="orW">or</span> `) : "no answer";
const fix2 = v => (Math.round(v * 100) / 100 < 0 ? "−" : "") + Math.abs(Math.round(v * 100) / 100).toFixed(2);
/* the working that solves it, for the feedback at Spicy (no model): the tool's own rows */
function solH(R){
  if(!R || (typeof QZ !== "undefined" && QZ.levelKey !== "spicy")) return "";
  const rows = R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /spec|pairs|alt/.test(r.cls || "")));
  return `<div class="wg solWg">${rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0, sR:r.sR == null ? null : 0 }))).join("")}</div>`;
}
/* the slips: the answers a student gives when a sign is not changed, or a factor's number is not divided */
function zpSlips(g1, g2){
  const fs = sameF(g1, g2) ? [g1] : [g1, g2], out = [];
  const r = f => qv(fRoot(f));
  const sgn = f => f.b ? f.b / f.a : null, nod = f => f.a !== 1 && f.b ? -f.b : null;
  const msgS = f => `Look at the signs: ${fH(f)} = 0 when ${LV("x")} = ${numH(fRoot(f))}. The sign changes when the number moves across.`;
  const msgD = f => `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}: divide by ${f.a} too, so ${LV("x")} = ${numH(fRoot(f))}.`;
  const add = (vals, msg) => { if(vals.some(v => v == null)) return; out.push({ vals, msg }); };
  if(fs.length === 1){ const f = fs[0]; add([sgn(f)], msgS(f)); add([nod(f)], msgD(f)); return out; }
  const [a, b] = fs;
  add([sgn(a), sgn(b)], msgS(a.b ? a : b)); add([sgn(a), r(b)], msgS(a)); add([r(a), sgn(b)], msgS(b));
  add([nod(a), r(b)], msgD(a)); add([r(a), nod(b)], msgD(b)); add([nod(a), nod(b)], msgD(a.a !== 1 ? a : b));
  return out;
}
/* the field for "every answer" of a question, with the slips that question invites */
function zSet(q, o){
  o = o || {};
  const A = ansOf(q), g1 = q.g1, g2 = q.g2;
  const has0 = A.xs.some(x => Math.abs(x) < 1e-9);
  const sl = g1 && g2 ? zpSlips(g1, g2) : [];
  if(q.tab === 1 && q.k){ const a1 = (q.k - q.f1.b) / q.f1.a, a2 = (q.k - q.f2.b) / q.f2.a;
    sl.push({ vals:[a1, a2], msg:`Only 0 works like that: if ${fH(q.f1)} = ${mN(q.k)}, the other bracket would have to be 1 for the product to be ${mN(q.k)}. Make the right side 0 first, then factorise.` }); }
  const dots = q.tab === 2 && q.kind === "dots";
  return setF(A.xs, Object.assign({ slips:sl,
    oneMsg:has0 ? `${LV("x")} = 0 is an answer too: ${LV("x")} is a factor, and it can be 0. (Never divide by ${LV("x")}: it loses this answer.)`
      : dots ? `Two numbers square to ${q.std ? -q.std.c : ""}: a positive one and a negative one.` : "One of the answers is missing: a product is 0 if EITHER factor is 0.",
    extraMsg:`Both brackets are the same, so there is only one answer.`,
    noneMsg:"There is no answer: the parabola never meets the x-axis." }, o));
}
const zWhy = (q, extra) => () => { const A = ansOf(q); return `${A.none ? "No answer." : (A.pm ? M(`${LV(q.vx || "x")} = ${A.H[0]}`) + ` (about ${A.xs.map(fix2).join(" and ")})` : ansList(A.H, q.vx)) + "."} ${extra || ""} ${solH(q._R)}`; };

/* ---- a graph in the card (the left side, once it is = 0): read where it meets the x-axis ---- */
const STEPS_N = [1, 2, 5, 10, 20, 25, 50, 100, 200];
function planeOf(P, xs, o){
  o = o || {};
  const h = -P.b / (2 * P.a);
  let x0 = Math.floor(Math.min(0, h - 3, ...xs.map(x => x - 1.5))), x1 = Math.ceil(Math.max(0, h + 3, ...xs.map(x => x + 1.5)));
  while(x1 - x0 < 8){ x0--; if(x1 - x0 < 8) x1++; }
  const ys = [0, pVal(P, h)];
  for(let i = 0; i <= 40; i++) ys.push(pVal(P, x0 + (x1 - x0) * i / 40));
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const span = Math.max(Math.abs(pVal(P, h)) * 2.2, 6);
  if(P.a > 0) hi = Math.min(hi, Math.max(0, pVal(P, h)) + span); else lo = Math.max(lo, Math.min(0, pVal(P, h)) - span);
  const pad = Math.max(1, (hi - lo) * .08);
  return Object.assign({ curves:[{ s:fnS(fnPoly(P)), col:"e1", lab:polyH(P) }], view:{ x0, x1, y0:Math.floor(lo - pad), y1:Math.ceil(hi + pad) } }, o);
}

/* =====================================================================
   ZERO PRODUCT AND MONIC (tabs 1 and 2: MA5-EQU-P-01)
   ===================================================================== */
const posR = q => q.roots.every(r => qv(r) > 0);
const smallR = (q, m) => q.roots.every(r => Math.abs(qv(r)) <= (m || 9));
const SIGN = { sweet:posR, mild:q => true, medium:q => q.roots.some(r => qv(r) < 0), spicy:q => true };
/* a product of factors = 0: solve */
function zSolveProd(lv, kinds){
  tryOn(lv);
  const q = toolQ(1, kinds || ["two"], q => !q.k && (LVI[lv] ? true : posR(q) || q.roots.some(r => qv(r) === 0)) && smallR(q)); if(!q) return null;
  const sq = sameF(q.f1, q.f2);
  const it = item({ cat:"zp-product", q:`Solve. ${sq ? "" : "Give every answer."}`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, sq ? `Both brackets are ${fH(q.f1)}, so there is one answer.` : `A product is 0 only if a factor is 0: ${fH(q.f1)} = 0 or ${fH(q.f2)} = 0.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* is x = a an answer? (the slip: the number in the bracket, with its sign) */
function zIsSol(lv, trap){
  tryOn(lv);
  const q = trap ? toolQ(1, "trap", q => smallR(q)) : toolQ(1, ["two", "x"], q => !q.k && (LVI[lv] ? true : posR(q) || q.roots.some(r => qv(r) === 0)));
  if(!q) return null;
  let a, ok;
  if(trap){ const bad = (q.k - q.f1.b) / q.f1.a; a = Math.random() < .6 ? bad : qv(pick(q.roots)); ok = q.roots.some(r => Math.abs(qv(r) - a) < 1e-9); }
  else { const f = pick([q.f1, q.f2].filter(f => f.b)); const right = qv(fRoot(f)); ok = Math.random() < .5; a = ok ? right : -right; if(!ok && Math.abs(a - right) < 1e-9) ok = true; }
  const f1v = q.f1.a * a + q.f1.b, f2v = q.f2.a * a + q.f2.b;
  const it = item({ cat:"zp-product", q:`Is ${M(`${LV("x")} = ${mN(a)}`)} a solution of this equation?`, working:M(eqOf(q)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put ${LV("x")} = ${mN(a)} in: ${pN(f1v)} × ${pN(f2v)} = ${mN(f1v * f2v)}${ok ? `, which is ${mN(q.k)}. Yes.` : `, not ${mN(q.k)}. No.`}${trap && !ok ? ` (Making ${fH(q.f1)} = ${mN(q.k)} doesn't make the product ${mN(q.k)}: only 0 works like that.)` : !ok ? ` ${fH(pick([q.f1, q.f2].filter(f => f.b)))} = 0 needs the opposite sign.` : ""}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* two numbers that multiply to c and add to b (the middle of the area model) */
function zPair(lv){
  const q = toolQ(2, "two", q => q.std.c !== 0 && (LVI[lv] ? true : q.std.c > 0) && Math.abs(q.std.c) <= (LVI[lv] ? 48 : 30)); if(!q) return null;
  const P = q.std, [m, n] = q.fac.n != null ? [q.fac.m, q.fac.n] : [0, 0];
  const it = item({ cat:"zp-factor", q:`To factorise ${M(polyH(P))}: find two numbers that <b>multiply to ${mN(P.c)}</b> and <b>add to ${mN(P.b)}</b>.`,
    lines:[`@F0@`], fields:[prF(m, n, { c:P.c, b:P.b })],
    why:why(`${pN(m)} × ${pN(n)} = ${mN(P.c)} and ${pN(m)} + ${pN(n)} = ${mN(P.b)}. So ${polyH(P)} = ${prodH(q.g1, q.g2)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise (typed) */
function zFactor(lv){
  const q = toolQ(2, LVI[lv] >= 2 ? ["two", "two", "dots", "cf"] : ["two", "two", "sq"], q => q.std.c !== 0 && (LVI[lv] >= 2 ? q.roots.some(r => qv(r) < 0) : true)); if(!q) return null;
  const P = q.std;
  const it = item({ cat:"zp-factor", q:`Factorise.`, working:M(polyH(P)), lines:[`@F0@`], fields:[fxF([P.c, P.b, P.a])],
    why:why(`${P.c ? `Two numbers that multiply to ${mN(P.c)} and add to ${mN(P.b)}: ${mN(q.fac.m)} and ${mN(q.fac.n)}.` : `${LV("x")} is in every term.`} ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}. Expand it to check.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise first, then solve */
function zSolveTri(lv, kinds){
  const sign = SIGN[lv];
  const q = toolQ(2, kinds || ["two"], q => !q.ctx && sign(q) && smallR(q)); if(!q) return null;
  const R0 = q.R, moved = !pZero(R0);
  const it = item({ cat:moved ? "zp-zero" : "zp-solve", q:moved && LVI[lv] <= 1 ? "Solve. Make one side 0 first." : "Solve. Give every answer.",
    working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `${moved ? `Make one side 0: ${polyH(q.std0)} = 0. ` : ""}${M(`${prodH(q.g1, q.g2)} = 0`)}, so ${q.roots.length === 1 ? `${fH(q.g1)} = 0` : `${fH(q.g1)} = 0 or ${fH(q.g2)} = 0`}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* read the answers off the graph of the left side */
function zRead(lv){
  const q = toolQ(2, "two", q => posR(q) && smallR(q, 6) && Math.abs(q.std.c) <= 20); if(!q) return null;
  const P = q.std, xs = q.roots.map(qv);
  const it = item({ cat:"zp-solve", q:`The graph of ${M(`${LV("y")} = ${polyH(P)}`)} is drawn. Use it to solve the equation.`, working:M(eqOf(q)), plane:planeOf(P, xs),
    lines:[XS_ARE], fields:[zSet(q, { oneMsg:"The graph meets the x-axis twice: there are two answers." })],
    why:why(`The graph meets the ${LV("x")}-axis (where ${LV("y")} = 0) at ${ansList(q.roots.map(r => numH(r)))}. Check: ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}.`) });
  it.ringPts = xs.map(x => ({ x, y:0 }));
  doneQ();
  return withModel(it, q, "answer", { graphOpen:true, view:"graph" });
}
/* a product = a number that isn't 0 */
function zTrap(lv){
  const q = toolQ(1, "trap", q => smallR(q) && Math.abs(q.k) <= (LVI[lv] >= 3 ? 30 : 20)); if(!q) return null;
  const it = item({ cat:"zp-zero", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `The right side isn't 0, so expand and make one side 0 first: ${M(`${polyH(q.std)} = 0`)}, then ${M(`${prodH(q.g1, q.g2)} = 0`)}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* spot the mistake: ? × ? = 8 */
function zTrapMC(lv){
  const q = toolQ(1, "trap", q => smallR(q) && Math.abs(q.k) <= 20); if(!q) return null;
  const who = pick(["Kai", "Ava", "Leo", "Mia", "Zoe", "Sam"]);
  const a1 = (q.k - q.f1.b) / q.f1.a, a2 = (q.k - q.f2.b) / q.f2.a;
  const R = `Only 0 works like that: make the right side 0 first, then factorise`;
  const it = item({ cat:"zp-mistake", q:`${who} solved this equation by writing ${M(`${fH(q.f1)} = ${mN(q.k)}`)} or ${M(`${fH(q.f2)} = ${mN(q.k)}`)}, so ${M(`${LV("x")} = ${mN(a1)}`)} or ${M(`${LV("x")} = ${mN(a2)}`)}. What went wrong?`,
    working:M(eqOf(q)), mc:mcOf(R, [`Nothing: ${who}'s answers are right`, `${who} should have divided both sides by ${mN(q.k)} first`, `Only one bracket can equal ${mN(q.k)}, so there is one answer`]),
    why:why(`Try ${who}'s ${LV("x")} = ${mN(a1)}: ${pN(q.f1.a * a1 + q.f1.b)} × ${pN(q.f2.a * a1 + q.f2.b)} = ${mN((q.f1.a * a1 + q.f1.b) * (q.f2.a * a1 + q.f2.b))}, not ${mN(q.k)}. ${mN(q.k)} can be made in many ways, but 0 only by a 0. ${M(`${polyH(q.std)} = 0`)} gives ${ansList(q.roots.map(r => numH(r)))}.`) });
  doneQ();
  return it;
}
/* spot the mistake: ÷ x */
function zDivMC(lv){
  const b = pick([-7, -6, -5, -4, -3, 2, 3, 4, 5, 6, 7, 8]), k = Math.random() < .5 ? 1 : pick([2, 3]);
  const who = pick(["Mia", "Leo", "Ava", "Kai", "Noah", "Ella"]);
  const L = `${k === 1 ? "" : k}${LV("x")}<sup>2</sup>`, Rr = `${mN(k * b)}${LV("x")}`;
  const R = `${who} lost the answer ${LV("x")} = 0: never divide by something that could be 0`;
  const it = item({ cat:"zp-mistake", q:`${who} solved ${M(`${L} = ${Rr}`)} by dividing both sides by ${k === 1 ? LV("x") : k + LV("x")}, and got ${M(`${LV("x")} = ${mN(b)}`)}. What went wrong?`,
    mc:mcOf(R, [`Nothing: ${LV("x")} = ${mN(b)} is the only answer`, `${who} should take the square root of both sides`, `${who} should have divided by ${mN(k * b)} instead`]),
    why:why(`Make one side 0: ${M(`${polyH({ a:k, b:-k * b, c:0 })} = 0`)}, so ${M(`${k === 1 ? "" : k}${LV("x")}(${LV("x")}<span class="op">${b < 0 ? "+" : "−"}</span>${Math.abs(b)}) = 0`)}: ${LV("x")} = 0 or ${LV("x")} = ${mN(b)}. Dividing by ${LV("x")} loses ${LV("x")} = 0, because you can't divide by 0.`) });
  return it;
}
/* the first move */
function zFirstMove(lv){
  const q = toolQ(2, "moved", q => q.R.c && !q.R.a && !q.R.b && q.L.b && !q.L.c); if(!q) return null;
  const c = q.R.c;
  const R = `${c > 0 ? "Take" : "Add"} ${Math.abs(c)} ${c > 0 ? "from" : "to"} both sides, so one side is 0`;
  const it = item({ cat:"zp-zero", q:`What is the best first move to solve this equation?`, working:M(eqOf(q)),
    mc:mcOf(R, [`Factorise: ${M(`${LV("x")}(${fH({ a:1, b:q.L.b })}) = ${mN(c)}`)}, so ${LV("x")} = ${mN(c)} or ${M(`${fH({ a:1, b:q.L.b })} = ${mN(c)}`)}`, `Divide both sides by ${LV("x")}`, `Take the square root of both sides`]),
    why:why(`The zero product only works when one side is 0. ${M(`${polyH(q.std)} = 0`)}, then ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${ansList(q.roots.map(r => numH(r)))}.`) });
  doneQ();
  return withModel(it, q, "before:move");
}
/* word problems: does it fit? */
function zWord(lv, sid){
  const q = toolQ(2, "word", q => q.ctx && (!sid || q.ctx.s === sid)); if(!q) return null;
  const st = STORIES.find(z => z.id === q.ctx.s), o = q.ctx.o;
  let it;
  if(q.ctx.s === "rect"){
    const w = qv(q.keep[0]), bad = q.roots.map(qv).find(x => x < 0);
    it = item({ cat:"zp-word", story:st.text(o), q:`${st.let(o)} Write an equation, solve it, and give the width.`, lines:[`width = @F0@ m`],
      fields:[num(Q(w), { int:true, slips:bad != null ? [{ v:Q(bad), msg:`That's the other answer of the equation, but a width can't be negative.` }, { v:Q(-bad), msg:`Check: ${-bad} × ${-bad + o.d} isn't ${o.area}.` }] : [] })],
      why:why(`${M(`${LV("x")}(${LV("x")} + ${o.d}) = ${o.area}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${LV("x")} = ${w} or ${LV("x")} = ${mN(bad)}. A width can't be negative, so the width is ${w} m. Check: ${st.chk(o, w)} ✓`) });
  } else {
    const ks = q.keep.map(qv);
    it = item({ cat:"zp-word", story:st.text(o), q:`${st.let(o)} Solve, then give <b>every</b> value the smaller number could have.`, lines:[XS_ARE],
      fields:[setF(ks, { oneMsg:`Negative numbers can multiply to ${o.pr} too: there are two answers.` })],
      why:why(`${M(`${LV("x")}(${LV("x")} + 1) = ${o.pr}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.g1, q.g2)} = 0`)}. Both fit: ${ks.map(x => st.ans(o, x)).join(", or ")}.`) });
  }
  doneQ();
  return withModel(it, q, "answer");
}
/* an equation with given answers */
function zFromAns(lv, nm){
  let f1, f2;
  if(nm){ const a = pick([2, 3, 5]); let b; do { b = rnd(-7, 7); } while(!b || b % a === 0); f1 = { a, b }; f2 = { a:1, b:rnd(-6, 6) || 2 }; }
  else if(Math.random() < .2){ f1 = f2 = { a:1, b:pick([-6, -5, -4, -3, 3, 4, 5]) }; }
  else { const r1 = rnd(-7, 8) || 3; let r2; do { r2 = rnd(-7, 8); } while(!r2 || r2 === r1); f1 = { a:1, b:-r1 }; f2 = { a:1, b:-r2 }; }
  const P = fMul(f1, f2), rs = (sameF(f1, f2) ? [fRoot(f1)] : [fRoot(f1), fRoot(f2)]).sort((u, v) => qv(u) - qv(v));
  const one = rs.length === 1;
  const it = item({ cat:nm ? "nm-back" : "zp-back", q:`Write a quadratic equation whose ${one ? "only answer is" : "answers are"} ${rs.map(r => M(`${LV("x")} = ${numH(r)}`)).join(" and ")}.${nm ? " Use whole numbers." : ""}`,
    lines:[`@F0@`], fields:[eqfF([P.c, P.b, P.a], { roots:rs.map(qv) })],
    why:why(`Work backwards: ${rs.map(r => `${LV("x")} = ${numH(r)}`).join(" and ")} come from ${M(`${prodH(f1, f2)} = 0`)}${one ? " (the same bracket twice)" : ""}. Expanded: ${M(`${polyH(P)} = 0`)}. Any number times this works too.`) });
  return it;
}
/* the c for one answer */
function zOneC(lv){
  const h = pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]), b = 2 * h;
  const it = item({ cat:"zp-back", q:`For which value of ${LV("c")} does this equation have <b>exactly one</b> answer?`,
    working:M(eqC(`${LV("x")}<sup>2</sup><span class="op">${b < 0 ? "−" : "+"}</span>${Math.abs(b)}${LV("x")}<span class="op">+</span>${LV("c")}`, "0")),
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(h * h), { slips:[{ v:Q(Math.abs(h)), msg:`One answer means a perfect square: (${LV("x")} ${h < 0 ? "−" : "+"} ${Math.abs(h)})². What does that expand to?` }, { v:Q(b * b), msg:`Half of ${mN(b)}, then square it.` }] })],
    why:why(`One answer means both brackets are the same: ${M(`(${fH({ a:1, b:h })})<sup>2</sup> = ${polyH({ a:1, b, c:h * h })}`)}. So ${LV("c")} = ${h * h}. (Or: ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0.)`) });
  return it;
}

/* =====================================================================
   NON-MONIC (tab 3, and tab 1's factors with a number in front of x: MA5-EQU-P-02)
   ===================================================================== */
const fracR = q => q.roots.some(r => r.d !== 1);
/* a product = 0, with a number in front of x in a factor: the answer can be a fraction */
function nSolveProd(lv, kinds){
  tryOn(lv);
  const q = toolQ(1, kinds || ["lin"], q => !q.k && smallR(q, 8) && (LVI[lv] ? true : q.roots.every(r => qv(r) >= 0) || q.kind === "lin")); if(!q) return null;
  const f = [q.f1, q.f2].find(f => f.a !== 1 && f.b) || q.f1;
  const it = item({ cat:"nm-product", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, f.a !== 1 && f.b ? `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}, so ${LV("x")} = ${numH(fRoot(f))}: divide by ${f.a} as well.` : `A product is 0 only if a factor is 0.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* is x = a (a fraction) an answer? The slip: the number in the bracket, not divided */
function nIsSol(lv){
  tryOn(lv);
  const q = toolQ(1, "lin", q => !q.k && smallR(q, 8)); if(!q) return null;
  const f = [q.f1, q.f2].find(f => f.a !== 1) || q.f1, right = fRoot(f);
  const w = pick(["right", "nodiv", "sign"]);
  const a = w === "right" ? right : w === "nodiv" ? Q(-f.b) : qng(right);
  const ok = qeq(a, right) || q.roots.some(r => qeq(r, a));
  const v1 = qa(qm(Q(q.f1.a), a), Q(q.f1.b)), v2 = qa(qm(Q(q.f2.a), a), Q(q.f2.b));
  const it = item({ cat:"nm-product", q:`Is ${M(`${LV("x")} = ${numH(a)}`)} a solution of this equation?`, working:M(eqOf(q)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put ${LV("x")} = ${numH(a)} in: the brackets are ${par(v1)} and ${par(v2)}, and the product is ${numH(qm(v1, v2))}. ${ok ? "It's 0: yes." : `Not 0: no. ${fH(f)} = 0 when ${LV("x")} = ${numH(right)}.`}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the first move: divide every term, or × (−1) */
function nFirstMove(lv, type){
  if(type === "neg"){
    const q = toolQ(3, "neg", q => smallR(q, 8)); if(!q) return null;
    const R = `Multiply both sides by −1, so the ${LV("x")}<sup>2</sup> term is positive`;
    const it = item({ cat:"nm-first", q:`What is a good first move to solve this equation?`, working:M(eqOf(q)),
      mc:mcOf(R, [`Take ${LV("x")}<sup>2</sup> from both sides`, `Divide only the −${LV("x")}<sup>2</sup> by −1`, `Take the square root of both sides`]),
      why:why(`× (−1) on both sides: every sign changes, and 0 × (−1) is still 0. ${M(`${polyH(q.std)} = 0`)} is easier to factorise: ${M(`${prodH(q.g1, q.g2)} = 0`)}.`) });
    doneQ();
    return withModel(it, q, "before:move");
  }
  const q = toolQ(3, "div", q => smallR(q, 8)); if(!q) return null;
  const d = q.div, L = q.L;
  const R = `Divide every term by ${d}`;
  const it = item({ cat:"nm-first", q:`What is a good first move to solve this equation?`, working:M(eqOf(q)),
    mc:mcOf(R, [`Divide only the ${M(polyH({ a:L.a, b:0, c:0 }))} by ${d}`, `${L.c > 0 ? "Take" : "Add"} ${Math.abs(L.c)} ${L.c > 0 ? "from" : "to"} both sides`, `Take the square root of both sides`]),
    why:why(`Every term divides by ${d}, and 0 ÷ ${d} is still 0: ${M(`${polyH(q.std)} = 0`)}. Smaller numbers, the same answers. Dividing only one term would change the equation.`) });
  doneQ();
  return withModel(it, q, "before:move");
}
/* a × c, then two numbers */
function nAC(lv){
  const q = toolQ(3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && Math.abs(q.std.a * q.std.c) <= (LVI[lv] ? 60 : 36) && !q.fac.one); if(!q) return null;
  const P = q.std, N = P.a * P.c, m = q.fac.m, n = q.fac.n;
  const it = item({ cat:"nm-split", q:LVI[lv] ? `To factorise ${M(polyH(P))} with the area model: find two numbers that multiply to ${LV("a")} × ${LV("c")} and add to ${LV("b")}.`
      : `To factorise ${M(polyH(P))} with the area model: ${LV("a")} × ${LV("c")} = ${P.a} × ${pN(P.c)} = ${mN(N)}. Find two numbers that <b>multiply to ${mN(N)}</b> and <b>add to ${mN(P.b)}</b>.`,
    lines:[`@F0@`], fields:[prF(m, n, { c:N, b:P.b, ac:LVI[lv] ? [P.a, P.c] : null })],
    why:why(`${P.a} × ${pN(P.c)} = ${mN(N)}, and ${pN(m)} × ${pN(n)} = ${mN(N)}, ${pN(m)} + ${pN(n)} = ${mN(P.b)}. They split the middle: ${M(polyH({ a:P.a, b:m, c:0 }) + `<span class="op">${n < 0 ? "−" : "+"}</span>${Math.abs(n) === 1 ? "" : Math.abs(n)}${LV("x")}<span class="op">${P.c < 0 ? "−" : "+"}</span>${Math.abs(P.c)}`)}, and ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise a non-monic quadratic (typed) */
function nFactor(lv){
  const q = toolQ(3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && (LVI[lv] >= 2 ? q.std.b < 0 || q.std.c < 0 : true) && Math.abs(q.std.a * q.std.c) <= 72); if(!q) return null;
  const P = q.std;
  const it = item({ cat:"nm-factor", q:`Factorise.`, working:M(polyH(P)), lines:[`@F0@`], fields:[fxF([P.c, P.b, P.a])],
    why:why(`${LV("a")} × ${LV("c")} = ${mN(P.a * P.c)}: two numbers that multiply to ${mN(P.a * P.c)} and add to ${mN(P.b)} are ${mN(q.fac.m)} and ${mN(q.fac.n)}. Split the middle and read the sides: ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}. Expand it to check.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise fully: the common factor first */
function nCommon(lv){
  const q = toolQ(3, pick(["div", "div", "cfx"]), q => q.div > 1 && smallR(q, 8)); if(!q) return null;
  const L = q.L, d = q.div;
  const ans = `${d}${prodH(q.g1, q.g2)}`;
  const it = item({ cat:"nm-factor", q:`Factorise fully.`, working:M(polyH(L)), lines:[`@F0@`], fields:[fxF([L.c, L.b, L.a], { full:d })],
    why:why(`Every term divides by ${d}: ${M(`${polyH(L)} = ${d}(${polyH(q.std)})`)}. Then factorise the bracket: ${M(`${polyH(L)} = ${ans}`)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* solve: tab 3 */
function nSolve(lv, kinds){
  const q = toolQ(3, kinds || ["nm"], q => smallR(q, 8) && (LVI[lv] >= 2 || q.std.a !== 1 || q.kind !== "nm")); if(!q) return null;
  const moved = !pZero(q.R);
  const steps = [moved ? `make one side 0 (${M(`${polyH(q.std0)} = 0`)})` : "", q.div !== 1 ? (q.div === -1 ? "× (−1) on both sides" : `÷ ${q.div} on both sides`) : "", `factorise: ${M(`${prodH(q.g1, q.g2)} = 0`)}`].filter(Boolean);
  const it = item({ cat:moved ? "nm-zero" : "nm-solve", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `${cap(listAnd(steps))}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* spot the mistake */
function nMistake(lv){
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Ella"]);
  const type = pick(LVI[lv] >= 2 ? ["nodiv", "one", "zero"] : ["nodiv", "one"]);
  let lines = [], q = null, right = "", fix = "";
  const L = (a, b, bad) => `<div class="wkL${bad ? " bad" : ""}">${a}<span class="op">=</span>${b}</div>`;
  if(type === "nodiv"){
    q = toolQ(3, "nm", q => q.div === 1 && q.std.a > 1 && smallR(q, 8) && [q.g1, q.g2].some(f => f.a > 1 && f.b % f.a !== 0)); if(!q) return null;
    const f = [q.g1, q.g2].find(f => f.a > 1), g = f === q.g1 ? q.g2 : q.g1;
    lines = [L(polyH(q.std), "0"), L(prodH(q.g1, q.g2), "0"), L(LV("x"), `${mN(-f.b)} <span class="orW">or</span> ${LV("x")} = ${numH(fRoot(g))}`, true)];
    right = `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}: ${who} forgot to divide by ${f.a}`;
    fix = `${fH(f)} = 0 gives ${LV("x")} = ${numH(fRoot(f))}. The answers are ${ansList(q.roots.map(r => numH(r)))}.`;
  } else if(type === "one"){
    q = toolQ(3, "div", q => q.div > 1 && smallR(q, 8)); if(!q) return null;
    const d = q.div, Lq = q.L;
    lines = [L(polyH(Lq), "0"), L(polyH({ a:Lq.a / d, b:Lq.b, c:Lq.c }), "0", true)];
    right = `${who} divided only the first term by ${d}: every term has to be divided`;
    fix = `÷ ${d}: ${M(`${polyH(q.std)} = 0`)}, so ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${ansList(q.roots.map(r => numH(r)))}.`;
  } else {
    const d = pick([2, 3, 4, 5]), b = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6, 7]);
    lines = [L(`${d}${LV("x")}<sup>2</sup>`, `${mN(d * b)}${LV("x")}`), L(LV("x"), mN(b), true)];
    right = `${who} divided both sides by ${d}${LV("x")}, and lost the answer ${LV("x")} = 0`;
    fix = `Make one side 0: ${M(`${polyH({ a:d, b:-d * b, c:0 })} = 0`)}, so ${M(`${d}${LV("x")}(${fH({ a:1, b:-b })}) = 0`)}: ${LV("x")} = 0 or ${LV("x")} = ${mN(b)}.`;
  }
  const wrongs = { nodiv:`In a bracket like 2${LV("x")} + 1 = 0, ${who} forgot to divide by the number in front of ${LV("x")}`, one:`${who} should have divided every term, not just the first`, zero:`${who} lost the answer ${LV("x")} = 0 by dividing by ${LV("x")}` };
  const opts = Object.keys(wrongs).filter(k => k !== type).map(k => wrongs[k]).slice(0, 2).concat([`Nothing: ${who}'s working is right`]);
  const it = item({ cat:"nm-mistake", q:`Here is ${who}'s working. What went wrong?`, working:`<div class="stWork"><div class="who">${who}'s working:</div>${lines.join("")}</div>`,
    mc:mcOf(cap(right), opts), why:why(fix) });
  doneQ();
  return it;
}

/* =====================================================================
   CHOOSE A METHOD (tab 4: MA5-EQU-P-02)
   ===================================================================== */
const plainQ = q => !q.ctx && !q.red && q.p.k === 0;
/* b² − 4ac */
function cDisc(lv){
  const q = toolQ(4, pick(["fac", "surd", "none", "one"]), q => plainQ(q) && q.std.a > 0 && (LVI[lv] ? true : q.std.a === 1) && Math.abs(q.D) <= 120); if(!q) return null;
  const P = q.std, b = P.b, a = P.a, c = P.c;
  const it = item({ cat:"cm-test", q:`Work out ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} for this equation.`, working:M(eqOf(q)),
    lines:[`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = @F0@`],
    fields:[num(Q(q.D), { slips:[{ v:Q(b * b + 4 * a * c), msg:`Watch the sign: − 4 × ${pN(a)} × ${pN(c)} is ${mN(-4 * a * c)}.` }, { v:Q(-b * b - 4 * a * c), msg:`${pN(b)}<sup>2</sup> is positive: a square is never negative.` }, { v:Q(2 * b - 4 * a * c), msg:`${LV("b")}<sup>2</sup> is ${pN(b)} × ${pN(b)}, not 2 × ${pN(b)}.` }] })],
    why:why(`${LV("a")} = ${mN(a)}, ${LV("b")} = ${mN(b)}, ${LV("c")} = ${mN(c)}: ${pN(b)}<sup>2</sup> − 4 × ${pN(a)} × ${pN(c)} = ${b * b} ${-4 * a * c < 0 ? "−" : "+"} ${Math.abs(4 * a * c)} = ${mN(q.D)}. ${q.D < 0 ? "Negative: no answer." : q.D === 0 ? "0: one answer." : isSq(q.D) ? "A square number: it factorises." : "Positive, not a square: two answers with surds."}`) });
  doneQ();
  return withModel(it, q, "before:disc", { view:"work" });
}
/* how many answers? */
const HOW = { 2:"Two answers: b² − 4ac is positive", 1:"One answer: b² − 4ac is 0", 0:"No answer: b² − 4ac is negative" };
function cHowMany(lv){
  const want = pick([2, 2, 1, 0]);
  const q = toolQ(4, want === 2 ? ["fac", "surd"] : want === 1 ? "one" : "none", q => plainQ(q) && (LVI[lv] ? true : q.std.a === 1)); if(!q) return null;
  const it = item({ cat:"cm-test", q:`Without solving: how many answers does this equation have?`, working:M(eqOf(q)),
    mc:mcFixed([[HOW[2], q.nSol === 2], [HOW[1], q.nSol === 1], [HOW[0], q.nSol === 0]]),
    why:why(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${pN(q.std.b)}<sup>2</sup> − 4 × ${pN(q.std.a)} × ${pN(q.std.c)} = ${mN(q.D)}. ${q.nSol === 2 ? "Positive: the parabola crosses the x-axis twice." : q.nSol === 1 ? "0: the parabola just touches the x-axis." : "Negative: there is no square root, and the parabola never meets the x-axis."}`) });
  doneQ();
  return withModel(it, q, "before:disc", { view:"work" });
}
/* which method? */
const METH = { F:`Factorise: ${"b² − 4ac"} is a square number`, C:"Complete the square: a = 1 and b is even", Q:"The formula: it doesn't factorise with whole numbers", G:"Draw a graph: it gives the exact answers" };
function cMethod(lv){
  const want = pick(["F", "C", "Q"]);
  const q = toolQ(4, want === "F" ? "fac" : "surd", q => plainQ(q) && q.std.a > 0 && bestDoor(q) === want && (want !== "Q" || q.std.a > 1 || q.std.b % 2)); if(!q) return null;
  const it = item({ cat:"cm-method", q:`Which method is quickest for this equation?`, working:M(eqOf(q)),
    mc:mcFixed(["F", "C", "Q", "G"].map(k => [METH[k], k === want])), mcGrid:true,
    why:why(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}${isSq(q.D) ? `, a square number (${Math.sqrt(q.D)}²), so it factorises` : ": not a square, so it won't factorise with whole numbers"}. ${want === "C" ? `${LV("a")} = 1 and ${LV("b")} = ${mN(q.std.b)} is even, so completing the square is quick.` : want === "Q" ? "The formula works for every quadratic." : ""} (A graph can only estimate.)`) });
  doneQ();
  return withModel(it, q, "before:door", { view:"work" });
}
/* a, b and c, once one side is 0 */
function cABC(lv){
  const q = toolQ(4, ["fac", "surd"], q => plainQ(q) && q.std.a > 0 && q.std.b && q.std.c); if(!q) return null;
  const P = q.std, t = pick([0, 1, 2]);
  const Lp = t === 0 ? { a:P.a, b:P.b, c:0 } : t === 1 ? { a:P.a, b:0, c:0 } : { a:P.a, b:0, c:P.c }, Rp = pAdd(Lp, P, -1);
  const it = item({ cat:"cm-test", q:`Write the equation as ${LV("a")}${LV("x")}<sup>2</sup> + ${LV("b")}${LV("x")} + ${LV("c")} = 0. What are ${LV("a")}, ${LV("b")} and ${LV("c")}?`,
    working:M(eqC(polyH(Lp), polyH(Rp))), lines:[`@F0@`], fields:[abcF(P.a, P.b, P.c)],
    why:why(`Make one side 0: ${M(`${polyH(P)} = 0`)}. So ${LV("a")} = ${mN(P.a)}, ${LV("b")} = ${mN(P.b)}, ${LV("c")} = ${mN(P.c)}. (Moving a term across changes its sign.)`) });
  doneQ();
  return it;
}
/* solve: a chosen method (F, C, Q, or best) and a form (exact or dec2) */
const ASKM = { F:"Solve by factorising.", C:"Solve by completing the square.", Q:"Solve with the quadratic formula.", best:"Solve. Choose a method." };
function cSolve(lv, kinds, door, mode, ok){
  const q = toolQ(4, kinds, q => !q.red && (!ok || ok(q)), door); if(!q) return null;
  const A = ansOf(q);
  const ask = ASKM[door || "best"] + (A.none ? "" : mode === "dec2" ? " Give each answer to 2 decimal places." : A.exact ? " Give every answer." : " Give exact answers.");
  const f = zSet(q, { mode:mode || "exact", noneMsg:`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}: there is no answer.` });
  if(q.fac) f.slips = zpSlips(q.fac.top, q.fac.left);
  if(q.nSol === 2 && !q.sq){ const P = q.std; f.slips = (f.slips || []).concat([
    { vals:[(P.b - Math.sqrt(q.D)) / (2 * P.a), (P.b + Math.sqrt(q.D)) / (2 * P.a)], msg:`The formula starts with −${LV("b")}: the opposite of ${mN(P.b)} is ${mN(-P.b)}.` },
    { vals:[-P.b - Math.sqrt(q.D) / (2 * P.a), -P.b + Math.sqrt(q.D) / (2 * P.a)], msg:`Divide the whole top by 2${LV("a")}, not just the square root.` }]); }
  if(q.nSol === 1) f.extraMsg = `${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0, so there is only one answer.`;
  const it = item({ cat:A.none ? "cm-none" : door === "Q" ? "cm-formula" : door === "C" ? "cm-square" : door === "F" ? "cm-factor" : "cm-choose", q:ask, working:M(eqOf(q)), lines:[XS_ARE], fields:[f],
    why:zWhy(q, `${q.D < 0 ? "" : `${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}.`}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the formula with whole-number answers (Sweet): it works even when it factorises */
const cFormWhole = lv => cSolve(lv, "fac", "Q", "exact", q => q.std.a === 1 && plainQ(q));
/* a formula or a story */
function cForm(lv, fid){
  const q = toolQ(4, "form", q => q.ctx && (!fid || q.ctx.s === fid)); if(!q) return null;
  const F = FORMS.find(z => z.id === q.ctx.s), o = q.ctx.o, A = ansOf(q);
  let it;
  if(q.ctx.s === "ball"){
    it = item({ cat:"cm-form", story:F.text(o), q:`Solve. Give every time that fits.`, lines:[XS_ARE], vx:"t",
      fields:[setF(A.xs, { oneMsg:`The ball is ${o.h} m high twice: once on the way up and once on the way down.` })],
      why:why(`${M(`${polyH(P1Of(q))} = ${o.h}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.fac.top, q.fac.left)} = 0`)}: ${LV("t")} = ${o.t1} or ${LV("t")} = ${o.t2}. Both fit: up, then down.`) });
  } else {
    const w = A.xs.find(x => x > 0), bad = A.xs.find(x => x < 0);
    it = item({ cat:"cm-form", story:F.text(o), q:`Let the path be ${LV("x")} m wide. Write an equation, solve it, and give the width.`, lines:[`width = @F0@ m`],
      fields:[num(qOf(w), { slips:bad != null ? [{ v:qOf(bad), msg:"That's the other answer of the equation, but a width can't be negative." }] : [] })],
      why:why(`The whole area take away the lawn: ${M(`(${o.L0} + 2${LV("x")})(${o.W0} + 2${LV("x")}) − ${o.L0 * o.W0} = ${o.A}`)}, so ${M(`${polyH(P1Of(q))} = ${o.A}`)}, then ${M(`${polyH(q.std)} = 0`)}. The answers are ${numH(qOf(w))} and ${numH(qOf(bad))}; a width can't be negative, so the path is ${numH(qOf(w))} m wide.`) });
  }
  doneQ();
  return withModel(it, q, "answer");
}
/* reducible to a quadratic */
function cRed(lv){
  const q = toolQ(4, "red"); if(!q) return null;
  const u1 = Math.round(q.xs4[2] * q.xs4[2]), u2 = Math.round(q.xs4[3] * q.xs4[3]), r1 = Math.round(q.xs4[2]), r2 = Math.round(q.xs4[3]);
  const it = item({ cat:"cm-reduce", q:`Solve. Give every answer.${LVI[lv] <= 2 ? ` (Let ${LV("u")} = ${LV("x")}<sup>2</sup>.)` : ""}`, working:M(eqOf(q)), lines:[XS_ARE],
    fields:[setF(q.xs4, { slips:[{ vals:[r1, r2], msg:`Each ${LV("x")}<sup>2</sup> = ${LV("u")} has two answers: ${LV("x")} = ±${RAD(LV("u"))}.` }, { vals:[u1, u2], msg:`Those are the values of ${LV("u")} = ${LV("x")}<sup>2</sup>. Now solve ${LV("x")}<sup>2</sup> = ${u1} and ${LV("x")}<sup>2</sup> = ${u2}.` }],
      oneMsg:`There are four answers: ${LV("x")}<sup>2</sup> = ${u1} and ${LV("x")}<sup>2</sup> = ${u2} each give two.` })],
    why:why(`Let ${LV("u")} = ${LV("x")}<sup>2</sup>: ${M(`${LV("u")}<sup>2</sup> − ${-q.u.b}${LV("u")} + ${q.u.c} = 0`)}, ${M(`(${LV("u")} − ${u1})(${LV("u")} − ${u2}) = 0`)}, so ${LV("u")} = ${u1} or ${u2}. Then ${LV("x")} = ±${r1} or ±${r2}: four answers. ${solH(q._R)}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the k for exactly one answer */
function cK(lv){
  if(Math.random() < .5){
    const h = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = 2 * h;
    return item({ cat:"cm-test", q:`For which value of ${LV("k")} does this equation have <b>exactly one</b> answer?`, working:M(eqC(`${LV("x")}<sup>2</sup><span class="op">${b < 0 ? "−" : "+"}</span>${Math.abs(b)}${LV("x")}<span class="op">+</span>${LV("k")}`, "0")),
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(h * h), { slips:[{ v:Q(b * b), msg:`One answer: ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0, so ${b * b} − 4${LV("k")} = 0. Divide by 4.` }, { v:Q(Math.abs(h)), msg:`Square it: (${LV("x")} ${h < 0 ? "−" : "+"} ${Math.abs(h)})<sup>2</sup> expands to …` }] })],
      why:why(`One answer when ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0: ${b * b} − 4${LV("k")} = 0, so ${LV("k")} = ${h * h}. Then the left side is ${M(`(${fH({ a:1, b:h })})<sup>2</sup>`)}.`) });
  }
  const r = pick([2, 3, 4, 5, 6]), a = pick([1, 1, 4, 9]), sa = Math.sqrt(a), c = r * r;
  return item({ cat:"cm-test", q:`This equation has <b>exactly one</b> answer, and ${LV("k")} is positive. What is ${LV("k")}?`,
    working:M(eqC(`${a === 1 ? "" : a}${LV("x")}<sup>2</sup><span class="op">+</span>${LV("k")}${LV("x")}<span class="op">+</span>${c}`, "0")),
    lines:[`${LV("k")} = @F0@`], fields:[num(Q(2 * sa * r), { slips:[{ v:Q(4 * a * c), msg:`${LV("b")}<sup>2</sup> = 4${LV("a")}${LV("c")} = ${4 * a * c}: now take the square root.` }, { v:Q(sa * r), msg:`(${sa === 1 ? "" : sa}${LV("x")} + ${r})<sup>2</sup> has a middle term of 2 × ${sa === 1 ? "" : sa + " × "}${r}.` }] })],
    why:why(`One answer: ${LV("k")}<sup>2</sup> − 4 × ${a} × ${c} = 0, so ${LV("k")}<sup>2</sup> = ${4 * a * c} and ${LV("k")} = ${2 * sa * r} (positive). The left side is ${M(`(${sa === 1 ? "" : sa}${LV("x")} + ${r})<sup>2</sup>`)}.`) });
}
/* spot the mistake in the formula */
function cMistakeF(lv){
  const q = toolQ(4, "surd", q => plainQ(q) && q.std.a > 0 && q.std.b !== 0 && Math.abs(q.std.b) <= 9); if(!q) return null;
  const P = q.std, a = P.a, b = P.b, D = q.D, who = pick(["Ava", "Leo", "Mia", "Kai", "Zoe", "Sam", "Noah"]);
  const types = a > 1 ? ["sign", "half", "twoa"] : ["sign", "half"], type = pick(types);
  const top = (bb) => `${mN(bb)}<span class="op">±</span>${RAD(String(D))}`;
  const line = type === "sign" ? FR(top(b), String(2 * a)) : type === "half" ? `${mN(-b)}<span class="op">±</span>${FR(RAD(String(D)), String(2 * a))}` : FR(top(-b), "2");
  const T = { sign:`It should start with −${LV("b")} = ${mN(-b)}: the opposite of ${LV("b")}`, half:`The whole top should be divided by 2${LV("a")}, not just the square root`,
    twoa:`The bottom should be 2${LV("a")} = ${2 * a}, not 2` };
  const wr = Object.keys(T).filter(k => k !== type && (k !== "twoa" || a > 1)).map(k => T[k]);
  const it = item({ cat:"cm-mistake", q:`${who} used the quadratic formula on this equation and wrote the line below. What went wrong?`,
    working:M(eqOf(q)) + `<div class="stWork"><div class="who">${who}'s working:</div><div class="wkL bad">${LV("x")}<span class="op">=</span>${line}</div></div>`,
    mc:mcOf(T[type], wr.concat([`Nothing: ${who}'s line is right`])),
    why:why(`${LV("a")} = ${mN(a)}, ${LV("b")} = ${mN(b)}, ${LV("c")} = ${mN(P.c)}, ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${D}: ${M(`${LV("x")} = ${FR(top(-b), String(2 * a))}`)}${formulaAns(P).h !== FR(top(-b), String(2 * a)) ? `, which simplifies to ${M(`${LV("x")} = ${formulaAns(P).h}`)}` : ""}.`) });
  doneQ();
  return it;
}

/* =====================================================================
   THE PAPERS: ten questions a level. The ladder is the model fading (beside at
   Sweet and Mild, on request at Medium, none at Spicy) AND what the student brings:
   Sweet reads the zero product from factors, Mild factorises and makes one side 0,
   Medium meets "= a number", negatives and stories, Spicy works backwards.
   ===================================================================== */
const PLANS = {
  zp:{
    sweet:[lv => zSolveProd(lv, ["two"]), zIsSol, lv => zSolveProd(lv, ["x"]), zPair, lv => zSolveProd(lv, ["two"]),
      zRead, zPair, lv => zSolveTri(lv, ["two"]), lv => zSolveProd(lv, ["sq"]), lv => zSolveTri(lv, ["two"])],
    mild:[lv => zSolveTri(lv, ["two"]), zFactor, zFirstMove, lv => zSolveTri(lv, ["moved"]), lv => zSolveTri(lv, ["dots"]),
      lv => zSolveTri(lv, ["cf"]), zDivMC, zFactor, lv => zSolveTri(lv, ["sq"]), zTrapMC],
    medium:[zTrap, lv => zSolveTri(lv, ["moved"]), zFactor, lv => zWord(lv, "rect"), lv => zSolveTri(lv, ["cf", "dots"]),
      lv => zIsSol(lv, true), lv => zWord(lv, "cons"), lv => zSolveTri(lv, ["moved", "two"]), zTrap, zTrapMC],
    spicy:[zTrap, lv => zFromAns(lv), zWord, zOneC, lv => zSolveTri(lv, ["moved"]),
      zTrap, lv => zFromAns(lv), zWord, lv => zSolveTri(lv, ["cf", "dots", "sq"]), lv => zSolveProd(lv, ["kx"])]
  },
  nm:{
    sweet:[lv => nSolveProd(lv, ["kx"]), lv => nSolveProd(lv, ["lin"]), nIsSol, lv => nSolveProd(lv, ["lin"]), lv => nFirstMove(lv, "div"),
      lv => nSolve(lv, ["div"]), nAC, lv => nSolveProd(lv, ["kx", "lin"]), lv => nSolve(lv, ["cfx"]), lv => nSolveProd(lv, ["lin"])],
    mild:[nAC, nFactor, lv => nSolve(lv, ["nm"]), lv => nFirstMove(lv, "neg"), lv => nSolve(lv, ["div"]),
      lv => nSolve(lv, ["neg"]), nFactor, lv => nSolve(lv, ["cfx"]), nMistake, lv => nSolve(lv, ["nm"])],
    medium:[lv => nSolve(lv, ["nm"]), nCommon, lv => nSolve(lv, ["moved"]), nMistake, nFactor,
      lv => nSolve(lv, ["neg"]), lv => nSolve(lv, ["moved"]), nIsSol, nCommon, lv => nSolve(lv, ["nm", "div", "cfx", "neg", "moved"])],
    spicy:[lv => nSolve(lv, ["moved"]), lv => zFromAns(lv, true), lv => nSolve(lv, ["nm"]), nCommon, nMistake,
      lv => nSolve(lv, ["neg", "moved"]), lv => zFromAns(lv, true), lv => nSolve(lv, ["moved"]), nFactor, lv => nSolve(lv, ["nm", "div", "cfx", "neg", "moved"])]
  },
  cm:{
    sweet:[cDisc, cHowMany, lv => cSolve(lv, "fac", "F", "exact", q => q.std.a === 1 && plainQ(q)), cMethod, cFormWhole,
      cHowMany, lv => cSolve(lv, "fac", "F", "exact", q => plainQ(q)), cDisc, cMethod, lv => cSolve(lv, "one", "best", "exact", plainQ)],
    mild:[cABC, lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a === 1), lv => cSolve(lv, "surd", "C", "exact", q => plainQ(q) && q.std.a === 1 && q.std.b % 2 === 0), cHowMany, lv => cSolve(lv, "none", "Q", "exact", plainQ),
      lv => cSolve(lv, "surd", "Q", "dec2", plainQ), cMethod, lv => cSolve(lv, "fac", "F", "exact", q => plainQ(q) && q.std.a > 1), lv => cSolve(lv, "one", "best", "exact", plainQ), cDisc],
    medium:[lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a > 1), lv => cForm(lv, "ball"), lv => cSolve(lv, "surd", "Q", "dec2", plainQ), cRed, cMethod,
      lv => cSolve(lv, "surd", "C", "exact", q => plainQ(q) && q.std.a === 1 && q.std.b % 2 === 0), cABC, lv => cSolve(lv, "none", "best", "exact", plainQ), lv => cForm(lv, "path"), lv => cSolve(lv, ["fac", "surd", "surd"], "best", "exact", plainQ)],
    spicy:[cK, cMistakeF, cRed, cForm, lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a > 1),
      lv => cSolve(lv, "surd", "Q", "dec2", q => plainQ(q) && q.std.a > 1), cK, lv => cSolve(lv, ["fac", "surd", "none", "one"], "best", "exact", plainQ), cMistakeF, cRed]
  }
};
/* Mixed: four from Zero Product and Monic, three from Non-monic, three from Choose a Method, in turn */
const MIXS = ["zp", "nm", "cm", "zp", "nm", "cm", "zp", "nm", "cm", "zp"];
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; doneQ();
  let fns, pool;
  if(CFG.scope === "mix"){ fns = MIXS.map((p, i) => PLANS[p][lv][i]); pool = PLANS.zp[lv].concat(PLANS.nm[lv], PLANS.cm[lv]); }
  else { fns = PLANS[CFG.scope][lv].slice(); pool = fns; }
  const out = [];
  fns.forEach(fn => {
    let it = makeOne(fn, lv);
    if(!it) for(const g of shuffle(pool)){ it = makeOne(g, lv); if(it) break; }
    if(it) out.push(it);
  });
  FMT.dec = false; doneQ();
  return out.slice(0, QUIZ_N);
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, two views
   ===================================================================== */
const onRequest = () => QZ.levelKey === "medium";            /* Spicy has no model at all */
const gated = it => !!(it && it.mq && onRequest() && !it.settled && !it.modelOpen);
const lastStep = () => ST.length - 1;
const idxK = (k, from) => { for(let i = from || 1; i < ST.length; i++) if(ST[i].kind === k) return i; return -1; };
/* "answer": the step before the board shows an answer: a factor = 0, the answers, no answer, the square root, does it fit */
const ANSK = ["b1", "ans", "none", "root", "fit"];
function stopIndex(st){
  if(!st || st === "last") return lastStep();
  if(st === "answer"){ for(let i = 1; i < ST.length; i++) if(ANSK.includes(ST[i].kind)) return i - 1; return lastStep(); }
  if(st.startsWith("before:")){ for(const k of st.slice(7).split("|")){ const i = idxK(k); if(i >= 0) return i - 1; } return stopIndex("answer"); }
  if(st.startsWith("nth:")){ const [, k, n] = st.split(":"); let c = 0; for(let i = 1; i < ST.length; i++) if(ST[i].kind === k && ++c === +n) return i; return lastStep(); }
  const i = idxK(st); return i < 0 ? 1 : i;
}
function limitStep(){
  if(!MQ || !MQ.mq) return 1;
  if(MQ.settled) return lastStep();
  return clamp(stopIndex(MQ.stop), 0, lastStep());
}
/* the first step the model shows: 1 (step 0 is the tool's question card), or 0 when the model must stop before step 1 */
const loStep = () => Math.min(1, limitStep());
const graphLocked = it => !!(it && it.lockGraph && !it.settled);
function curView(it){
  if(!it) return "work";
  let v = it.view || "work";
  if(v === "graph" && graphLocked(it)) v = it.hasArea ? "area" : "work";
  if(v === "area" && !it.hasArea) v = "work";
  return v;
}
const TAGLINE = it => "The model";
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.test = null;
  if(!it || !it.mq){ S.q = null; ST = []; WR = []; qKey++; return; }
  if(!it.R) it.R = derive(it.mq);
  S.q = it.mq; ST = it.R.ST; WR = it.R.WR; qKey++; S.set.tab = S.tab = it.mq.tab; S.door = it.door || "best"; VX = it.vx || "x";
  hintKey = "";
  S.step = clamp(it.mStep || 1, loStep(), limitStep()); S.pr = 1;
  $("viewTag").textContent = TAGLINE(it);
}
let hintKey = "";
function fitHint(){
  const h = $("bHint"), key = qKey + "|" + (MQ && MQ.settled) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx0 = 0;
  ST.forEach((s, i) => { if((!i && loStep()) || i > limitStep()) return; h.innerHTML = `<span><b>${i}. ${s.t}</b> ${s.tip}${i >= limitStep() && limitStep() < lastStep() ? " " + LOCK : ""}</span>`; mx0 = Math.max(mx0, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = Math.min(mx0, 120) + "px";
}
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function renderHint(){
  const h = $("bHint");
  if(!S.q || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const k = S.step, st = ST[k], lim = limitStep();
  const lock = k >= lim && lim < lastStep() && !S.tw ? " " + LOCK : "";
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
  $("mBack").disabled = k <= loStep() && !S.tw;
  const locked = k >= lim && lim < n && !S.tw;
  $("mNext").disabled = (k >= lim) && !S.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
  const v = curView(MQ), lockG = graphLocked(MQ);
  $("vArea").hidden = !MQ.hasArea;
  [["vArea", "area"], ["vGraph", "graph"], ["vWork", "work"]].forEach(([id, k]) => { $(id).classList.toggle("on", v === k); $(id).setAttribute("aria-pressed", String(v === k)); });
  $("vGraph").classList.toggle("locked", lockG);
  $("vGraph").title = lockG ? "The graph would show where it meets the x-axis (the answers), so it opens once you've checked" : "Show the graph";
}
function renderBoard(){
  const v = curView(MQ);
  $("board").style.display = v === "graph" ? "" : "none";
  $("area").style.display = v === "area" ? "" : "none";
  $("workPane").hidden = v !== "work";
  if(v === "graph") drawPlane(); else if(v === "area") drawArea(); else renderWork();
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
  if(g){ $("board").textContent = ""; $("area").style.display = "none"; $("workPane").hidden = true; renderHint(); panelHead(); return; }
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
  if(S.step <= loStep()) return;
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
$("vArea").addEventListener("click", () => setView("area"));
$("vWork").addEventListener("click", () => setView("work"));
/* Medium: the model on request, and the request is recorded */
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  S.step = clamp(it.mStep0 || 1, loStep(), limitStep()); S.pr = reduceMotion ? 1 : 0;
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
/* every answer of an equation, typed in one box */
const NONE_V = "__none__";
const r2 = v => Math.round(v * 100) / 100;
const sameNums = (A, B, eq) => A.length === B.length && A.every(a => B.some(b => eq(a, b))) && B.every(b => A.some(a => eq(a, b)));
function markSet(f, raw){
  if(empty(raw)) return { invalid:SET_MSG.empty };
  const r = raw === NONE_V ? { vals:[], none:true } : readSet(raw);
  if(r.err) return { invalid:SET_MSG[r.err] || SET_MSG.read };
  const A = f.ans, T = r.vals;
  if(r.all) return { ok:false, why:A.length ? `Not every number works: try one, like ${LV("x")} = 0, in the equation.` : "" };
  if(!A.length) return r.none ? { ok:true } : { ok:false, why:f.noneMsg || "There is no answer." };
  if(r.none) return { ok:false, why:`There ${A.length === 1 ? "is an answer" : "are answers"}: put one into the equation to see.` };
  const close = (t, a, d) => Math.abs(t - a) < d;
  /* the form: exact, or 2 decimal places (free nudges) */
  if(f.mode === "exact" && r.dec && !A.every(a => Math.abs(a - Math.round(a)) < 1e-9) && sameNums(T, A, (t, a) => close(t, a, .051)))
    return { nudge:`Those are decimals. Give the exact answers: a fraction like 3/2, or a surd like 2 ± ${RAD("7")} (use the keys).` };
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
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "set") return markSet(f, raw);
  if(f.t === "pr") return markPr(f, s);
  if(f.t === "fx") return markFx(f, raw);
  if(f.t === "eqf") return markEqf(f, raw);
  if(f.t === "abc") return markAbc(f, s);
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

/* two numbers, in either order */
function markPr(f, s){
  const raw = [s.vals[f.base], s.vals[f.base + 1]];
  if(raw.some(empty)) return { invalid:"Type both numbers." };
  const r = raw.map(readNum);
  const bad = r.find(x => x.err); if(bad) return { invalid:NUM_MSG[bad.err] || NUM_MSG.read };
  const [u, v] = r.map(x => qv(x.v)), [a, b] = f.ans;
  if((Math.abs(u - a) < 1e-9 && Math.abs(v - b) < 1e-9) || (Math.abs(u - b) < 1e-9 && Math.abs(v - a) < 1e-9)) return { ok:true };
  const pr = u * v, sm = u + v;
  if(Math.abs(pr - f.c) < 1e-9) return { ok:false, why:`Those multiply to ${mN(f.c)}, but they add to ${mN(sm)}, not ${mN(f.b)}.` };
  if(Math.abs(sm - f.b) < 1e-9) return { ok:false, why:`Those add to ${mN(f.b)}, but they multiply to ${mN(pr)}, not ${mN(f.c)}.` };
  if(Math.abs(pr + f.c) < 1e-9 || Math.abs(sm + f.b) < 1e-9) return { ok:false, why:"Check the signs: two negatives multiply to a positive." };
  return { ok:false, why:`${pN(u)} × ${pN(v)} = ${mN(pr)} and ${pN(u)} + ${pN(v)} = ${mN(sm)}.` };
}
/* a polynomial as maths, from its coefficients [c0, c1, c2] */
function arrH(c){
  const P = { a:c[2] || 0, b:c[1] || 0, c:c[0] || 0 };
  if([P.a, P.b, P.c].every(Number.isInteger) && c.length <= 3) return polyH(P);
  return c.map((v, i) => [v, i]).filter(([v]) => v).reverse().map(([v, i], j) => (j ? (v < 0 ? " − " : " + ") : (v < 0 ? "−" : "")) + (i && Math.abs(v) === 1 ? "" : String(Math.round(Math.abs(v) * 1000) / 1000)) + (i ? LV(VX) + (i > 1 ? `<sup>${i}</sup>` : "") : "")).join("") || "0";
}
const sameC = (A, B) => { const n = Math.max(A.length, B.length); for(let i = 0; i < n; i++) if(Math.abs((A[i] || 0) - (B[i] || 0)) > 1e-9) return false; return true; };
/* a factorised expression: equal to the target AND a product of brackets */
function markFx(f, raw){
  if(empty(raw)) return { invalid:POLY_MSG.empty };
  const r = readPoly(raw);
  if(r.err) return { invalid:POLY_MSG[r.err] || POLY_MSG.read };
  if(sameC(r.c, f.poly)){
    if(!r.fact) return { nudge:/\(/.test(raw) ? "That's equal, but not fully factorised: a bracket can still be factorised." : "That's equal, but it isn't factorised: write it as a product of brackets." };
    if(r.frac) return { nudge:"That's equal, but write the brackets with whole numbers." };
    if(!r.fully) return { nudge:"That's equal, but not fully factorised: a bracket still has a common factor. Take it out in front." };
    return { ok:true };
  }
  const neg = sameC(r.c.map(x => -x), f.poly);
  if(neg) return { ok:false, why:"That's the negative of it: check the signs." };
  if(r.c.length === 3 && Math.abs(r.c[2] - f.poly[2]) < 1e-9 && Math.abs(r.c[0] - f.poly[0]) < 1e-9) return { ok:false, why:`Expand yours: ${M(arrH(r.c))}. The ${LV(VX)}<sup>2</sup> and the number are right, but the middle should be ${M(arrH([0, f.poly[1]]))}: check the signs.` };
  return { ok:false, why:`Expand yours: ${M(arrH(r.c))}. It should come to ${M(arrH(f.poly))}.` };
}
/* an equation with given answers: L = R with L − R a (non-zero) multiple of the target */
function markEqf(f, raw){
  if(empty(raw)) return { invalid:"Type an equation, like (x − 3)(x + 5) = 0." };
  if(/\bor\b|,/.test(raw)) return { invalid:"Write one equation, like (x − 3)(x + 5) = 0, not the answers." };
  const parts = String(raw).split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { invalid:"Write it as an equation, with one = sign: like (x − 3)(x + 5) = 0." };
  const L = readPoly(parts[0]), R = readPoly(parts[1]);
  const e = L.err || R.err; if(e) return { invalid:POLY_MSG[e] || POLY_MSG.read };
  const n = Math.max(L.c.length, R.c.length), P = [];
  for(let i = 0; i < n; i++) P[i] = (L.c[i] || 0) - (R.c[i] || 0);
  while(P.length > 1 && Math.abs(P[P.length - 1]) < 1e-12) P.pop();
  if(P.length !== 3) return { ok:false, why:P.length > 3 ? "That has more answers than asked for: a quadratic has an x² and nothing higher." : "That isn't a quadratic: it needs an x² term." };
  const k = P[2] / f.poly[2];
  if(sameC(P, f.poly.map(x => x * k))) return { ok:true };
  const roots = f.roots || [];
  const val = x => P[0] + P[1] * x + P[2] * x * x;
  const bad = roots.filter(x => Math.abs(val(x)) > 1e-9);
  if(bad.length && roots.every(x => Math.abs(val(-x)) < 1e-9)) return { ok:false, why:`Check the signs: ${LV(VX)} = ${mN(bad[0])} makes ${fH({ a:1, b:-bad[0] })} = 0, not ${fH({ a:1, b:bad[0] })}.` };
  return { ok:false, why:bad.length ? `Put ${LV(VX)} = ${mN(Math.round(bad[0] * 1000) / 1000)} into yours: it doesn't make the equation true.` : "That has another answer as well: check it is a quadratic with exactly these answers." };
}
/* a, b and c (or all three with the other sign) */
function markAbc(f, s){
  const raw = [0, 1, 2].map(j => s.vals[f.base + j]);
  if(raw.some(empty)) return { invalid:"Type all three numbers." };
  const r = raw.map(readNum); const bad = r.find(x => x.err); if(bad) return { invalid:NUM_MSG[bad.err] || NUM_MSG.read };
  const v = r.map(x => qv(x.v)), A = f.ans;
  if(v.every((x, j) => Math.abs(x - A[j]) < 1e-9) || v.every((x, j) => Math.abs(x + A[j]) < 1e-9)) return { ok:true };
  const wrong = v.map((x, j) => Math.abs(x - A[j]) > 1e-9);
  if(wrong.filter(Boolean).length === 1 && Math.abs(v[wrong.indexOf(true)] + A[wrong.indexOf(true)]) < 1e-9) return { ok:false, why:`Check the sign of ${LV("abc"[wrong.indexOf(true)])}: a term that moves across the = changes its sign.` };
  return { ok:false };
}

/* =====================================================================
   A PLANE IN THE CARD: the graphs of the two sides, to read and to click on
   ===================================================================== */
function planeGeom(pl){
  const V = pl.view, x0 = V.x0, x1 = V.x1, y0 = V.y0, y1 = V.y1;
  const L = 38, R = 14, T = 12, Bm = 28, maxW = pl.maxW || 470, maxH = pl.maxH || 228;
  const ux = (maxW - L - R) / (x1 - x0), uy = (maxH - T - Bm) / (y1 - y0);
  const W = L + R + ux * (x1 - x0), H = T + Bm + uy * (y1 - y0);
  const xs = ux >= 24 ? 1 : ux >= 12 ? 2 : 5, ys = STEPS_N.find(st => st * uy >= 19) || 500;
  return { x0, x1, y0, y1, ux, uy, W, H, L, T, xs, ys, X:x => L + (x - x0) * ux, Y:y => T + (y1 - y) * uy, ix:px => x0 + (px - L) / ux, iy:py => y1 - (py - T) / uy };
}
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
  const aria = o.click ? ` role="application" tabindex="${o.locked ? -1 : 0}" aria-label="A grid: click a point, or use the arrow keys and Enter"` : ` role="img" aria-label="The graph of the left side"`;
  const leg = pl.curves.length < 2 ? "" : `<div class="cpLeg">${pl.curves.map(c => `<span class="lg ${c.col}"><i class="sw"></i><span class="nw">${LV("y")} = ${c.lab}</span></span>`).join("")}</div>`;
  void aria;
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
    return `<span class="setWrap${m}"><input class="cell setIn${m}" data-v="${f.base}" data-set="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${none ? "No answer" : f.mode === "dec2" ? "like 1.27 or −3.27" : "like −5 or 2"}" value="${none ? "" : val(f.base)}"${ro || (none ? " readonly" : "")} aria-label="Every answer, in one box"><button type="button" class="noneB${none ? " on" : ""}" data-none="${f.base}"${locked ? " disabled" : ""} aria-pressed="${none}">No answer</button></span>`;
  }
  if(f.t === "pr"){
    const a = j => `<input class="cell ans prIn${m}" data-v="${f.base + j}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base + j)}"${ro} aria-label="${j ? "The second number" : "The first number"}">`;
    return `<span class="prWrap">${a(0)}<span class="orW">and</span>${a(1)}</span>`;
  }
  if(f.t === "abc"){
    const a = j => `<span class="abcI"><i class="lv">${"abc"[j]}</i> = <input class="cell ans abcIn${m}" data-v="${f.base + j}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base + j)}"${ro} aria-label="${"abc"[j]}"></span>`;
    return `<span class="abcWrap">${a(0)}${a(1)}${a(2)}</span>`;
  }
  if(f.t === "fx" || f.t === "eqf")
    return `<input class="cell fxIn${m}${f.t === "eqf" ? " eqf" : ""}" data-v="${f.base}" data-fx="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${f.t === "eqf" ? "like (x − 3)(x + 5) = 0" : "like (x + 2)(x − 5)"}" value="${val(f.base)}"${ro} aria-label="${f.t === "eqf" ? "Your equation" : "Your factorised expression"}">`;
  if(f.t === "yn"){
    const b = (k, w) => `<button class="ynB${s.vals[f.base] === k ? " on" : ""}${s.marks && s.vals[f.base] === k ? (s.marks[i] ? " right" : " wrong") : ""}${locked && f.ans === k ? " right" : ""}" type="button" data-yn="${f.base}" data-k="${k}"${locked ? " disabled" : ""}>${w}</button>`;
    return `<span class="yn">${b("yes", "Yes")}${b("no", "No")}</span>`;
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
  let h = it.lines.map(L => `<div class="eqLine">${fillF(L, s)}</div>`).join("");
  s.fields.filter(f => f.t === "set" || f.t === "fx" || f.t === "eqf").forEach(f => { h += `<div class="pvRow" data-pv="${f.base}"></div>`; });
  const locked = s.last || s.skipped;
  if(!locked){
    const sf = s.fields.find(f => f.t === "set"), xf = s.fields.find(f => f.t === "fx" || f.t === "eqf");
    if(sf){
      h += `<div class="keys">` + [["±", "±"], ["√", "√"], ["/", "/"], ["or", " or "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}" aria-label="${k === "√" ? "square root" : k === "/" ? "fraction" : k}">${k === "√" ? RAD("&#8202;&nbsp;") : k}</button>`).join("") + `</div>`;
      h += sf.mode === "dec2" ? `<div class="typeHint">Every answer in one box, to 2 decimal places, like <span class="nw">1.27 or −3.27</span>.</div>`
        : `<div class="typeHint">Every answer in one box, like <span class="nw">−5 or 2</span>, <span class="nw">3/2 or −4</span>, <span class="nw">±3</span> or <span class="nw">(−3 ± ${RAD("17")})/4</span>.</div>`;
    }
    else if(xf){
      const ks = [["x²", VX + "²"], ["(", "("], [")", ")"]].concat(xf.t === "eqf" ? [["=", " = "]] : []);
      h += `<div class="keys">` + ks.map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}" aria-label="${k === "x²" ? VX + " squared" : k}">${k === "x²" ? `<i class="lv">${VX}</i><sup>2</sup>` : k}</button>`).join("") + `</div>`;
      h += xf.t === "eqf" ? `<div class="typeHint">One equation, like <span class="nw">(${LV(VX)} − 3)(${LV(VX)} + 5) = 0</span> or <span class="nw">${LV(VX)}<sup>2</sup> + 2${LV(VX)} − 15 = 0</span>.</div>`
        : `<div class="typeHint">A product of brackets, like <span class="nw">(${LV(VX)} + 2)(${LV(VX)} − 5)</span> or <span class="nw">2${LV(VX)}(${LV(VX)} − 3)</span>. Type ^2 or use the key for squared.</div>`;
    }
    else if(s.fields.some(f => f.t === "pr")) h += `<div class="typeHint">Two numbers, in either order: like <span class="nw">−3</span> and <span class="nw">5</span>.</div>`;
    else if(s.fields.some(f => f.t === "abc")) h += `<div class="typeHint">Three numbers, like <span class="nw">2</span>, <span class="nw">−3</span> and <span class="nw">1</span>.</div>`;
    else if(s.fields.some(f => f.t === "num")) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  VX = it.vx || "x";
  loadModel(it);
  VX = it.vx || "x";
  $("qCounter").textContent = `Question ${QZ.i + 1} / ${QZ.items.length}`;
  $("progressFill").style.width = (QZ.items.filter(x => x.settled).length / QZ.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.plane || it.story || /stWork/.test(it.working || "") ? " sm" : ""}">`;
  if(it.story) h += `<div class="storyBox">${it.story}</div>`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.plane){
    const right = `<div class="planeBox">${planeSVG(it.plane, { ans:(s.last || s.skipped) ? it.ringPts : null, id:"v" })}</div>`;
    h += `<div class="planeRow"><div class="working">${it.working || ""}</div><div class="planeSide">${right}</div></div>`;
  }
  else if(it.working) h += `<div class="working">${it.working}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = clamp(it.mStep0 || 1, loStep(), limitStep()); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
  $("qCard").querySelectorAll(".eqLine, .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".eqC, .stWork")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; }
    if(inp.dataset.fx){ const bad = raw.split("=").some(p => p.trim() && readPoly(p).err); el.innerHTML = bad ? `<span class="pvE">${prettyPoly(raw)}</span>` : `reads as <span class="nw">${prettyPoly(raw)}</span>`; return; }
    const r = readSet(raw); el.innerHTML = r.err ? `<span class="pvE">${prettySet(raw)}</span>` : `reads as <span class="nw">${prettySet(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      const j = +inp.dataset.v;
      s.vals[j] = inp.value;
      inp.classList.remove("right", "wrong"); if(inp.dataset.set || inp.dataset.fx) pv(inp);
    });
    if(inp.dataset.set || inp.dataset.fx) pv(inp);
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
      const inp = lastInput && !lastInput.readOnly && (lastInput.dataset.set || lastInput.dataset.fx) ? lastInput : card.querySelector("input[data-set]:not([readonly]), input[data-fx]:not([readonly])"); if(!inp) return;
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
  let keep = S.step;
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
const CAT_NAMES = { "zp-product":"A product is 0", "zp-factor":"Factorising (monic)", "zp-solve":"Factorise, then solve", "zp-zero":"Make one side 0 first",
  "zp-mistake":"Spot the mistake", "zp-word":"Word problems: does it fit?", "zp-back":"Working backwards",
  "nm-product":"A product is 0 (a number in front of x)", "nm-first":"The first move", "nm-split":"a × c and the two numbers", "nm-factor":"Factorising (non-monic)",
  "nm-solve":"Solving non-monic quadratics", "nm-zero":"Make one side 0, then solve", "nm-mistake":"Spot the mistake (non-monic)", "nm-back":"Working backwards (non-monic)",
  "cm-test":"The quick test b² − 4ac", "cm-method":"Choosing a method", "cm-factor":"Solving by factorising", "cm-formula":"The quadratic formula", "cm-square":"Completing the square",
  "cm-none":"No answer", "cm-choose":"Solving with a method of your choice", "cm-form":"Formulas and stories", "cm-reduce":"Reducible to a quadratic", "cm-mistake":"Spot the mistake in the formula" };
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
  zp:{ sweet:`${PT2} A product is 0 only if a factor is 0: solve (x − 2)(x − 5) = 0, x(x − 4) = 0 and (x − 3)² = 0, is this an answer, read the answers off the graph, two numbers that multiply and add. The model beside.`,
    mild:`${PT2} Factorise x² + bx + c, then solve; make one side 0 first; x² − 9 = 0 and x² = 5x; the first move; spot the mistake (÷ x, and "= 8"). The model beside.`,
    medium:`${PT2} = a number that isn't 0, negative answers, word problems (does the answer fit?), factorising with negatives. The model on request.`,
    spicy:`${PT2} Write an equation from its answers, the c for one answer, harder equations and stories. No model.` },
  nm:{ sweet:`${PT2} A number in front of x: (2x − 3)(x + 4) = 0 has a fraction answer, 3x(x − 5) = 0, divide every term first, a × c and the two numbers. The model beside.`,
    mild:`${PT2} Factorise ax² + bx + c, solve, × (−1) when x² is negative, x² terms only, spot the mistake. The model beside.`,
    medium:`${PT2} Make one side 0 first, factorise fully (the common factor too), negatives, fraction answers. The model on request.`,
    spicy:`${PT2} Write an equation from its answers (fractions), harder rearranging, factorise fully. No model.` },
  cm:{ sweet:`${PT2} The quick test b² − 4ac, how many answers, which method is quickest, solve by factorising and with the formula. The model beside.`,
    mild:`${PT2} a, b and c, the formula with exact surds and to 2 decimal places, completing the square, one answer and no answer. The model beside.`,
    medium:`${PT2} a ≠ 1 with the formula, a ball thrown up and a path round a lawn, equations reducible to quadratics, your choice of method. The model on request.`,
    spicy:`${PT2} The k for one answer, spot the mistake in the formula, harder formulas, stories and quartics. No model.` },
  mix:{ sweet:`${PT2} Four on the zero product, three non-monic, three choosing a method. The model beside.`,
    mild:`${PT2} The same mix, a step harder: factorising, × (−1), the formula and surds. The model beside.`,
    medium:`${PT2} = a number, stories, factorise fully, a ≠ 1 with the formula. The model on request.`,
    spicy:`${PT2} The hardest of all three. No model.` }
};
const SUB = { zp:"Ten questions on the zero product and monic quadratics: a product is 0 only if a factor is 0.", nm:"Ten questions on non-monic quadratics: a number in front of x², and fraction answers.",
  cm:"Ten questions on choosing a method: factorise, complete the square, the formula, and the quick test b² − 4ac.", mix:"Ten questions mixing all three: the zero product, non-monic, and choosing a method." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: the area model, the graph and the working. Press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.`;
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
window.__ZPQ__ = { S, QZ, CFG, FMT, LEVELS, ORDER, PLANS, MIXS, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markSet, markPr, markFx, markEqf, markAbc, readNum, readSet, readPoly, prettySet, prettyPoly,
  derive, makeQ, ansOf, formulaAns, factorOf, modelNext, modelBack, limitStep, loStep, stopIndex, loadModel, paintModel, modelTag, setView, planeGeom, NONE_V, curView,
  get VX(){ return VX; },
  get ST(){ return ST; }, get WR(){ return WR; }, get MQ(){ return MQ; }, get G(){ return G; } };

})();
