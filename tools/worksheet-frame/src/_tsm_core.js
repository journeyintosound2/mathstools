  /* =====================================================================
     WHERE THE TWO SIDES MEET: SOLVING EQUATIONS WITH GRAPHS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/two-sides-quiz/build.py: these helpers, then the teaching
     tool's MATHS, SIDES AS GRAPHS and STEPS sections verbatim (exact fractions,
     the moves, each side as a graph, the exact roots, the question makers, the
     steps and the working rows), then ws_paper.js (the paper's own makers, the
     working = under =, the graphs, the number lines and the tables in mm).
     Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, set:{ tab:1, ans:"pos", chk:true, tryv:true, moves:true, cases:false, disc:false } };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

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
     THE WORKSHEET'S OWN BANK (tools/two-sides-quiz/ws_paper.js; put after
     the tool's maths, sides as graphs and steps by tools/two-sides-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
    return null;
  };
  const wKey = q => (q.tab || 0) + ":" + (q.tab === 2 || q.tab === 4 ? JSON.stringify(q.p) : eqT(q.eq));
  const intQ = v => v.d === 1;
  const wSet = () => { S.set.tryv = false; S.set.cases = false; S.set.moves = true; S.set.chk = true; S.set.disc = false; };
  /* a question from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ans, ok){
    return wFresh(used, () => {
      S.set.ans = ans; wSet();
      const q = makeQ(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; return q;
    }, wKey);
  }
  /* a(x − h)ⁿ + c = k with a(x − h)ⁿ = a·t */
  function wpow(n, a, h, c, t){
    const p = { n, a, h, c, k:a * t + c }, sol = powSol(p);
    if(sol.xs.some(x => Math.abs(x) > 12)) return null;
    const q = { tab:2, kind:"own", p, sol }; wSet(); q._R = derive(q);
    return q._R ? q : null;
  }
  const nz = a => a.filter(v => v !== 0);
  const SQP = [4, 9, 16, 25, 36, 49, 64, 81, 100], SQS = [2, 3, 5, 6, 7, 10, 11, 13, 15, 17], SQM = [8, 12, 18, 20, 24, 27, 28, 32, 45, 50];
  const CUP = [8, 27, 64, 125, -8, -27, -64, -125, 1000], CUN = [2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 50, -2, -5, -10, -20];
  const ANSL = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
  const smallL = q => !q.X || (Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 9);
  const valsOK = (q, xs) => xs.every(x => [q.eq.L, q.eq.R].every(ts => Math.abs(qv(valAt(ts, Q(x)))) <= 40));
  const roots4 = q => { const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); return q.nSol === 2 ? [H - r, H + r] : q.nSol === 1 ? [H] : []; };

  /* ---------------------------------------------------------- the makers */
  const RK = { sweet:["num", "both"], mild:["both", "brk"], medium:["both", "neg", "brk"], spicy:["neg", "brk", "both"] };
  function wRule(level, i, o, used){
    for(let g = 0; g < 30; g++){
      const q = wq(used, 1, RK[level], ANSL[level], q => q.X && intQ(q.X) && smallL(q)); if(!q) return null;
      const X0 = qv(q.X), s0 = LVI[level] === 0 ? Math.max(0, X0 - rnd(1, 3)) : X0 - rnd(1, 3), xs = [0, 1, 2, 3, 4].map(k => s0 + k);
      if(valsOK(q, xs)) return { q, xs };
    }
    return null;
  }
  function wRead(level, i, o, used){
    const kinds = level === "sweet" ? ["num"] : level === "mild" ? ["num", "both"] : ["both", "neg", "brk"];
    const q = wq(used, 1, kinds, ANSL[level], q => q.X && intQ(q.X) && intQ(q.Y) && smallL(q) && Math.abs(qv(lin(q.eq.L).a)) <= 3 && Math.abs(qv(lin(q.eq.R).a)) <= 3 && Math.abs(qv(lin(q.eq.L).b)) <= 9 && Math.abs(qv(lin(q.eq.R).b)) <= 9);
    return q && { q };
  }
  function wMany(level, i, o, used){
    const k = ["none", "all", "one"][(i + MSEED) % 3];
    const q = k === "one" ? wq(used, 1, ["both", "brk"], "pos", q => smallL(q) && intQ(q.X)) : wq(used, 1, k, "pos");
    return q && { q, k };
  }
  function wIneq(level, i, o, used){
    const graph = LVI[level] <= 1;
    const kinds = graph ? ["num", "both"] : level === "medium" ? ["both", "num"] : ["flip"];
    const q = wq(used, 3, kinds, graph ? "pos" : "neg", q => q.X && intQ(q.X) && smallL(q) && (!graph || (intQ(q.Y) && Math.abs(qv(lin(q.eq.L).a)) <= 3 && Math.abs(qv(lin(q.eq.R).a)) <= 3 && Math.abs(qv(lin(q.eq.L).b)) <= 9 && Math.abs(qv(lin(q.eq.R).b)) <= 9)) && (kinds[0] !== "flip" || pathOf(q.eq).moves.some(isFlip)));
    return q && { q, graph };
  }
  const SQF = { sweet:[["sq", "p"]], mild:[["asq", "p"], ["sqc", "p"], ["sq", "s"]], medium:[["hsq", "p"], ["sqc", "m"], ["hsq", "s"], ["asq", "s"]], spicy:[["ahsq", "p"], ["asqc", "s"], ["hsq", "m"], ["sqc", "n"]] };
  function sqOf(form, rt){
    const t = rt === "p" ? pick(SQP) : rt === "s" ? pick(SQS) : rt === "m" ? pick(SQM) : -pick([1, 2, 3, 4, 6, 9]);
    const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1, h = /h/.test(form) ? pick(nz([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) : 0;
    const c = /c$/.test(form) || form === "ahsq" ? pick(nz([-9, -7, -5, -3, 2, 3, 4, 5, 6, 8, 11])) : 0;
    if(a * t + c > 200 || a * t + c < -60) return null;
    return wpow(2, a, h, c, t);
  }
  function wSq(level, i, o, used){
    const L = SQF[level], [form, rt] = L[(i + MSEED) % L.length];
    const q = wFresh(used, () => sqOf(form, rt), wKey);
    return q && { q, dec:rt === "s" || rt === "m" };
  }
  const CUF = { sweet:[["cube", "p"]], mild:[["acube", "p"], ["cube", "n"]], medium:[["acubec", "p"], ["cube", "n"], ["acube", "n"]], spicy:[["acubec", "n"], ["hcube", "p"], ["hcube", "n"]] };
  function cuOf(form, rt){
    const t = rt === "p" ? pick(CUP) : pick(CUN);
    const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1, h = /h/.test(form) ? pick(nz([-4, -3, -2, -1, 1, 2, 3, 4])) : 0;
    const c = /c$/.test(form) ? pick(nz([-9, -6, -4, -3, 2, 3, 5, 7, 10])) : 0;
    if(Math.abs(a * t + c) > 600) return null;
    return wpow(3, a, h, c, t);
  }
  function wCube(level, i, o, used){
    const L = CUF[level], [form, rt] = L[(i + MSEED) % L.length];
    const q = wFresh(used, () => cuOf(form, rt), wKey);
    return q && { q, dec:rt === "n" };
  }
  function wPara(level, i, o, used){
    const w = ["two", "one", "none"][(i + MSEED) % 3];
    if(LVI[level] <= 1){
      const q = wq(used, 4, w === "two" ? ["two", "moved"] : [w], "neg", q => roots4(q).every(x => Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(x) <= 6) && Math.abs(qv(q.H)) <= 4);
      return q && { q, graph:true };
    }
    if(level === "medium"){ const q = wq(used, 4, w === "two" ? ["two", "surd"] : [w], "neg"); return q && { q, cs:true }; }
    const q = wq(used, 4, ["surd", "two", "nonmonic", "moved"], "neg"); return q && { q };
  }
  function wEst(level, i, o, used){ const q = wq(used, 4, "surd", "neg", q => Math.abs(qv(q.H)) <= 3); return q && { q }; }
  function wMis(level, i, o, used){
    const TS = LVI[level] <= 1 ? ["pm", "cpm"] : ["sum", "flip", "pm", "cpm"], type = TS[(i + MSEED) % TS.length];
    if(type === "pm"){ const q = wFresh(used, () => Math.random() < .5 ? sqOf("sq", "p") : sqOf("hsq", "p"), wKey); return q && { q, type }; }
    if(type === "cpm"){ const q = wFresh(used, () => { const t = pick([8, 27, 64, 125, -8, -27, -64, -125]); return wpow(3, 1, 0, 0, t); }, wKey); return q && { q, type }; }
    if(type === "sum"){ const [r, c] = pick([[4, 9], [3, 16], [8, 36], [6, 64], [12, 25]]); const q = wFresh(used, () => wpow(2, 1, 0, c, r * r), wKey); return q && { q, type }; }
    const q = wq(used, 3, ["flip"], "neg", q => q.X && intQ(q.X) && pathOf(q.eq).moves.some(isFlip)); return q && { q, type };
  }
  function wFlu(level, i, o, used){
    const k = i % 3;
    if(k === 0) return wSq(level, i, o, used);
    if(k === 1) return wCube(level, i, o, used);
    const q = wq(used, 1, RK[level], ANSL[level], q => q.X && smallL(q)); return q && { q };
  }

  /* ---------------------------------------------------------- the answers */
  function powAnsW(p){
    const sol = powSol(p), t = sol.t, tI = isInt(t) ? qv(t) : null, h = toQ(p.h);
    let exact = [], pm = null;
    if(p.n === 3){ exact = [tI != null && isCube(tI) ? numH(Q(Math.round(sol.xs[0]))) : cubeAt(h, tI)]; }
    else if(sol.n === 2){ if(isSq(tI)) exact = sol.xs.map(x => numH(Q(Math.round(x)))); else { pm = (qz(h) ? "±" : numH(h) + `<span class="op">±</span>`) + rootH(tI, 2); exact = [-1, 1].map(s => (qz(h) ? (s < 0 ? "−" : "") : numH(h) + `<span class="op">${s < 0 ? "−" : "+"}</span>`) + rootH(tI, 2)); } }
    else if(sol.n === 1) exact = [numH(h)];
    const whole = sol.xs.every(x => Math.abs(x - Math.round(x)) < 1e-9);
    return { xs:sol.xs, n:sol.n, exact, pm, whole, t, tI };
  }
  const f2 = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(2); };
  const f1 = v => { const r = Math.round(v * 10) / 10; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(1); };
  const orJ = a => a.join(` <span class="orW">or</span> `);

  /* ---------------------------------------------------------- the working, as the tool sets it out (= under =) */
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "one": return d("c1", "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, r.E || "=") + d(`cR ${cls}`, r.R) + d("cM", "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "chk": return d("c1", "") + d("chk", r.h, ' style="grid-column:2 / -1"');
    }
    return "";
  }
  /* the algebra half of the tool's working: from "Solve it, keeping it true" on */
  function kWork(q, o){
    o = o || {};
    const W = q._R.WR, i = W.findIndex(r => r.t === "note" && /meth/.test(r.cls || ""));
    const rows = (i >= 0 ? W.slice(i + 1) : W).filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /disc/.test(r.cls || "")) && (o.chk !== false || r.t !== "chk"));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }

  /* ---------------------------------------------------------- the graphs, in mm */
  const NSTEP = [1, 2, 5, 10, 20, 25, 50, 100, 200];
  const sprL = q => q.tab === 2 ? fnS(fnPow(q.p)) : q.tab === 4 ? fnS(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c })) : fnS(fnLin(q.eq.L));
  const sprR = q => q.tab === 2 || q.tab === 4 ? fnS(flat(toQ(q.p.k))) : fnS(fnLin(q.eq.R));
  const labL = q => q.tab === 2 ? pwH(q.p) : q.tab === 4 ? qdH(q.p) : sideH(q.eq.L);
  const labR = q => q.tab === 2 || q.tab === 4 ? numH(toQ(q.p.k)) : sideH(q.eq.R);
  /* lines: a square grid round the meeting point; curves: the turning point and the answers, y stepped */
  function gViewW(q, o){
    o = o || {};
    if(q.tab === 1 || q.tab === 3){
      const P = q.X ? [qv(q.X), qv(q.Y)] : [0, 0];
      let x0 = Math.min(0, P[0]) - 3, x1 = Math.max(0, P[0]) + 3, y0 = Math.min(0, P[1]) - 3, y1 = Math.max(0, P[1]) + 3;
      x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
      const n = Math.max(o.min || 10, x1 - x0, y1 - y0);
      while(x1 - x0 < n){ if(x0 > -10 && (x1 - x0) % 2 === 0) x0--; else x1++; }
      while(y1 - y0 < n){ if(y0 > -10 && (y1 - y0) % 2 === 0) y0--; else y1++; }
      return { x0, x1, y0, y1, sq:true };
    }
    const xs = q.tab === 4 ? roots4(q).concat([qv(q.H) - 2.5, qv(q.H) + 2.5]) : q.sol.xs.concat([qv(toQ(q.p.h)) - 2.5, qv(toQ(q.p.h)) + 2.5]);
    let x0 = Math.floor(Math.min(0, ...xs) - 1), x1 = Math.ceil(Math.max(0, ...xs) + 1);
    if(o.zoom){ const r = roots4(q); x0 = Math.floor(Math.min(...r) - .6); x1 = Math.ceil(Math.max(...r) + .6); }
    const k = qv(toQ(q.p.k)), vy = q.tab === 4 ? qv(fnQ(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c }), q.H)) : qv(toQ(q.p.c)), a = q.p.a;
    let y0, y1;
    if(q.tab === 2 && q.p.n === 3){ const L = sprL(q); const ys = [0, k]; for(let i = 0; i <= 30; i++) ys.push(spV(L, x0 + (x1 - x0) * i / 30)); y0 = Math.min(...ys); y1 = Math.max(...ys); }
    else { const sp = Math.max(Math.abs(k - vy), 3); if(a > 0){ y0 = Math.min(0, k, vy) - 1; y1 = Math.max(0, k, vy) + sp * .9 + 1; } else { y1 = Math.max(0, k, vy) + 1; y0 = Math.min(0, k, vy) - sp * .9 - 1; } }
    if(o.zoom){ y0 = Math.min(k, 0) - 2; y1 = Math.max(k, 0) + 2; }
    const ys = NSTEP.find(s => (y1 - y0) / s <= 12) || 500;
    return { x0, x1, y0:Math.floor(y0 / ys) * ys, y1:Math.ceil(y1 / ys) * ys, ys, minor:o.minor };
  }
  function gridC(V, curves, o){
    o = o || {};
    const nx = V.x1 - V.x0, ys = V.ys || 1, ny = (V.y1 - V.y0) / ys;
    let sx = (o.w || 66) / nx, sy = (o.h || 60) / ny;
    if(V.sq){ const s = Math.min(sx, sy); sx = sy = s; }
    const W = nx * sx + 9, H = ny * sy + 8, X = x => 7 + (x - V.x0) * sx, Y = y => 1 + (V.y1 - y) / ys * sy, id = "gc" + (PICN++), out = [];
    const fs = Math.max(2.2, Math.min(2.9, Math.min(sx, sy) * .56)), labx = sx >= 5.5 ? 1 : 2, laby = sy >= 5.5 ? 1 : 2;
    if(V.minor){ for(let v = Math.ceil(V.x0 / V.minor) * V.minor; v <= V.x1 + 1e-9; v += V.minor) out.push(`<line x1="${X(v)}" y1="${Y(V.y0)}" x2="${X(v)}" y2="${Y(V.y1)}" stroke="#e2e8f0" stroke-width=".18"/>`); }
    for(let x = V.x0; x <= V.x1; x++) out.push(`<line x1="${X(x)}" y1="${Y(V.y0)}" x2="${X(x)}" y2="${Y(V.y1)}" stroke="${x === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${x === 0 ? .45 : .22}"/>`);
    for(let y = V.y0; y <= V.y1 + 1e-9; y += ys) out.push(`<line x1="${X(V.x0)}" y1="${Y(y)}" x2="${X(V.x1)}" y2="${Y(y)}" stroke="${Math.abs(y) < 1e-9 ? "#111827" : "#cbd5e1"}" stroke-width="${Math.abs(y) < 1e-9 ? .45 : .22}"/>`);
    const halo = ' paint-order="stroke" stroke="#fff" stroke-width=".9" stroke-linejoin="round"';
    const ax = Math.min(Math.max(0, V.y0), V.y1), ay = Math.min(Math.max(0, V.x0), V.x1);
    const nm = v => v < 0 ? "−" + -v : String(v);
    for(let x = V.x0 + 1; x < V.x1; x++){ if(!x || x === -1 || x % labx) continue; out.push(`<text x="${X(x)}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="middle" class="svT" fill="#475569"${halo}>${nm(x)}</text>`); }
    for(let y = V.y0 + ys; y < V.y1; y += ys){ if(Math.abs(y) < 1e-9 || Math.abs(y + ys) < 1e-9 || Math.round(y / ys) % laby) continue; out.push(`<text x="${X(ay) - 1}" y="${Y(y) + fs * .35}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>${nm(y)}</text>`); }
    out.push(`<text x="${X(ay) - 1}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>0</text>`);
    out.push(`<text x="${X(V.x1) - .5}" y="${Y(ax) - 1}" font-size="${fs * 1.15}" text-anchor="end" class="svT" font-style="italic"${halo}>x</text>`);
    out.push(`<text x="${X(ay) + 1}" y="${Y(V.y1) + fs * 1.1}" font-size="${fs * 1.15}" class="svT" font-style="italic"${halo}>y</text>`);
    out.push(`<clipPath id="${id}"><rect x="${X(V.x0)}" y="${Y(V.y1)}" width="${nx * sx}" height="${ny * sy}"/></clipPath><g clip-path="url(#${id})">`);
    (curves || []).forEach(c => {
      const n = c.s.fn ? 160 : 60, span = V.y1 - V.y0, pts = [];
      for(let i = 0; i <= n; i++){ const x = V.x0 + nx * i / n, y = spV(c.s, x); pts.push(y > V.y1 + span || y < V.y0 - span ? null : X(x).toFixed(2) + "," + Y(y).toFixed(2)); }
      let d = "", pen = false; pts.forEach(p => { if(!p){ pen = false; return; } d += (pen ? "L" : "M") + p; pen = true; });
      out.push(`<path d="${d}" fill="none" stroke="${c.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="${c.wide ? 1.3 : .7}"${c.dash ? ' stroke-dasharray="1.6 1.2"' : ""}${c.wide ? ' opacity=".5"' : ""} class="${c.col === "e1" ? "ln1" : "ln2"}" stroke-linecap="round"/>`);
    });
    out.push(`</g>`);
    (o.pts || []).forEach(p => out.push(`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="1.4" fill="none" stroke="#7c3aed" stroke-width=".5"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r=".55" fill="#7c3aed"/>`));
    return `<svg class="pic grid" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm">${out.join("")}</svg>`;
  }
  const legW = curves => `<div class="legW">${curves.map(c => `<span class="lg ${c.col}"><i class="sw${c.dash ? " d" : ""}"></i><span class="nw">${LV("y")} = ${c.lab}</span></span>`).join("")}</div>`;
  const bothC = q => [{ s:sprL(q), col:"e1", lab:labL(q) }, { s:sprR(q), col:"e2", lab:labR(q), dash:!!q.all }];
  const meetW = q => q.tab === 2 ? q.sol.xs.map(x => [x, qv(toQ(q.p.k))]) : q.tab === 4 ? roots4(q).map(x => [x, qv(toQ(q.p.k))]) : q.X ? [[qv(q.X), qv(q.Y)]] : [];
  /* a number line to draw an inequality on (the key draws it) */
  function nlW(x, rel, key, w){
    w = w || 64; const H = 11, L = 4, R = w - 4, lo = x - 5, hi = x + 5, X = v => L + (v - lo) / (hi - lo) * (R - L), y = 4.5, out = [];
    out.push(`<line x1="${L - 2}" y1="${y}" x2="${R + 2}" y2="${y}" stroke="#111827" stroke-width=".35"/><path d="M${R + 3},${y} l-1.8,-1.1 v2.2z" fill="#111827"/><path d="M${L - 3},${y} l1.8,-1.1 v2.2z" fill="#111827"/>`);
    for(let v = lo; v <= hi; v++) out.push(`<line x1="${X(v)}" y1="${y - 1.3}" x2="${X(v)}" y2="${y + 1.3}" stroke="#111827" stroke-width=".3"/><text x="${X(v)}" y="${y + 5}" font-size="2.6" text-anchor="middle" class="svT" fill="#334155">${v < 0 ? "−" + -v : v}</text>`);
    if(key){
      const dir = rel === "lt" || rel === "le" ? -1 : 1, closed = rel === "le" || rel === "ge", ex = dir < 0 ? L - .5 : R + .5;
      out.push(`<line x1="${X(x)}" y1="${y}" x2="${ex}" y2="${y}" stroke="#7c3aed" stroke-width="1.1" stroke-linecap="round" class="nlR"/><path d="M${ex + dir * 1.6},${y} l${-dir * 2.4},-1.5 v3z" fill="#7c3aed" class="nlA"/>`);
      out.push(`<circle cx="${X(x)}" cy="${y}" r="1.4" fill="${closed ? "#7c3aed" : "#fff"}" stroke="#7c3aed" stroke-width=".55" class="nlC${closed ? " cl" : ""}"/>`);
    }
    return `<svg class="pic nl" viewBox="0 0 ${w} ${H}" width="${w}mm" height="${H}mm">${out.join("")}</svg>`;
  }
