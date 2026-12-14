  /* =====================================================================
     TWO LINES, ONE POINT: SIMULTANEOUS EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/two-lines-quiz/build.py: these helpers, then the teaching
     tool's MATHS, TWO LETTERS and STEPS sections verbatim (exact fractions, the moves,
     the two-letter equations, substitution, the stories, the receipts, the
     question maker), then ws_paper.js (the paper's own makers, the working
     = under =, the plane, the table and the bar model in mm). Change the tool's
     maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, set:{ ans:"pos", chk:true, why:true, paths:false, graph:true } };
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
     THE WORKSHEET'S OWN BANK (tools/two-lines-quiz/ws_paper.js; put after
     the tool's maths, two letters and steps by tools/two-lines-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const WANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"frac" };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 500; t++){ const x = make(); if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 80; t++){ const x = make(); if(x != null) return x; }
    return null;
  };
  const wKey = q => (q.tab || 0) + ":" + eq2T(q.e1) + "|" + eq2T(q.e2);
  const wBig = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).map(t => Math.abs(qv(t.c))));
  const wCoef = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => t.v !== "n").map(t => Math.abs(qv(t.c))));
  const wTame = lv => q => q.none || q.all || (lv === "sweet" ? wCoef(q) <= 5 && wBig(q) <= 30 : lv === "mild" ? wCoef(q) <= 6 && wBig(q) <= 45 : wBig(q) <= 70);
  const wNeg = q => q.X && (qv(q.X) < 0 || qv(q.Y) < 0);
  const wFrac = q => q.X && (q.X.d > 1 || q.Y.d > 1);
  /* a pair from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ans, ok){
    return wFresh(used, () => {
      S.set.ans = ans;
      const q = makeQ1(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || !okQ2(q) || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; return q;
    }, wKey);
  }
  const mkIdx = (lv, i) => i;

  /* ---------------------------------------------------------- the makers */
  function wPairs(level, i, o, used){
    const ok = (q, lo, hi) => { const X = qv(q.X); return q.X.d === 1 && X >= lo && X <= hi && [q.e1, q.e2].every(e => [0, 1, 2, 3, 4, 5].every(x => Math.abs(yAt(e, x)) <= 40)); };
    if(LVI[level] <= 1){ const q = wq(used, 1, level === "sweet" ? ["sum", "twox"] : ["sum", "twox", "yform"], "pos", q => ok(q, 1, 4)); return q && { q, xs:[0, 1, 2, 3, 4, 5] }; }
    const q = wq(used, 2, "y", "neg", q => q.X.d === 1 && [-1, 0, 1, 2].includes(qv(q.X)));
    return q && { q, xs:[-2, -1, 0, 1, 2, 3] };
  }
  function wGraph(level, i, o, used){
    const kinds = level === "sweet" ? ["y"] : level === "mild" ? ["y", "one", "s"] : ["y", "one", "s"];
    const q = wq(used, 2, kinds, level === "sweet" || level === "mild" ? "pos" : "neg", q => Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 7 && wTame(level)(q));
    return q && { q };
  }
  function wEst(level, i, o, used){ const q = wq(used, 2, "est", "neg"); return q && { q }; }
  const SUBK = { sweet:["yy", "into"], mild:["into", "brk", "yy"], medium:["brk", "subj", "into"], spicy:["yy", "into", "subj", "brk"] };
  function wSub(level, i, o, used){
    const want = level === "medium" ? (i % 2 ? wNeg : null) : level === "spicy" ? (i % 2 ? null : wFrac) : null;
    const kd = SUBK[level][i % SUBK[level].length];
    const q = wq(used, 3, kd, WANS[level], q => wTame(level)(q) && (!want || want(q))) || wq(used, 3, kd, WANS[level], wTame(level)) || wq(used, 3, SUBK[level], WANS[level], wTame(level));
    return q && { q };
  }
  function wRec(level, i, o, used){ const q = wq(used, 4, "rec", "pos", q => q.rec.b1 - q.rec.b2 <= (level === "sweet" ? 2 : 3)); return q && { q }; }
  const ELK = { sweet:["sub", "add"], mild:["scale1", "add", "sub"], medium:["scale2", "scale1", "sub"], spicy:["scale2", "scale1"] };
  function wElim(level, i, o, used){
    const gentle = q => level !== "sweet" || [q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => qv(t.c) < 0).length <= 1;
    const want = level === "medium" ? (i % 2 ? wNeg : null) : level === "spicy" ? (i % 2 ? null : wFrac) : null;
    const kd = ELK[level][i % ELK[level].length], base = q => wTame(level)(q) && gentle(q) && !!elimPlan(q);
    const q = wq(used, 4, kd, WANS[level], q => base(q) && (!want || want(q))) || wq(used, 4, kd, WANS[level], base);
    return q && { q };
  }
  function wMany(level, i, o, used){
    const k = ["none", "all", "one"][(i + MSEED) % 3];
    if(k === "one"){ const q = wq(used, 2, ["y", "one"], "pos"); return q && { q, k }; }
    const q = LVI[level] <= 1 ? wq(used, 2, k, "pos") : wq(used, 4, "special", "pos", q => k === "none" ? q.none : q.all);
    return q && { q, k };
  }
  const STK = { sweet:["sumdiff", "coins", "ages"], mild:["plans", "rect", "coins", "ages"], medium:["tickets", "plans", "rect"], spicy:["tickets", "plans", "rect", "coins"] };
  function wStory(level, i, o, used){ const q = wq(used, 5, STK[level][i % STK[level].length], "pos", q => level !== "sweet" || wBig(q) <= 60); return q && { q }; }
  function wMis(level, i, o, used){
    const type = ["br", "side", "neg"][i % 3];
    if(type === "br"){
      const q = wq(used, 3, ["into", "brk"], level === "sweet" || level === "mild" ? "pos" : "neg", q => { const s = wSubst(q); return s && s.br && qv(s.br.k) > 1 && s.br.in.length === 2 && s.br.in.every(u => !qz(u.c)); });
      return q && { q, type };
    }
    if(type === "side"){ const q = wq(used, 4, "scale1", "pos", q => { const p = elimPlan(q); return p && (p.m1 > 1) !== (p.m2 > 1) && wTame(level)(q); }); return q && { q, type }; }
    const q = wq(used, 4, "sub", "pos", q => { const C = wComb(q); return C && C.op === "−" && qv(abc(C.second)[C.keep === "x" ? "a" : "b"]) < 0; });
    return q && { q, type };
  }
  function wK(level, i, o, used){
    const t = i % 3;
    if(t === 0){ const m = pick([-3, -2, 2, 3, 4]), k1 = rnd(-6, 8), k2 = k1 + pick([-5, -3, 2, 4, 6]); return { k:"par", m, k1, k2, ans:Q(m) }; }
    if(t === 1){ for(let g = 0; g < 50; g++){ const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3]), c = rnd(-8, 12), s = pick([2, 3, 4]); if(gcd(a, Math.abs(b)) !== 1 || !c) continue; return { k:"same", a, b, c, s, ans:Q(c * s) }; } return null; }
    const q = wq(used, 2, "one", level === "sweet" || level === "mild" ? "pos" : "neg"); if(!q) return null;
    const ye = q.e1.f === "y" ? q.e1 : q.e2, se = ye === q.e1 ? q.e2 : q.e1, r = abc(ye);
    return { k:"pt", q, ye, se, m:qdv(qng(r.a), r.b), ans:qdv(r.c, r.b) };
  }
  function wFlu(level, i, o, used){
    const tab = i % 2 ? 3 : 4, kinds = tab === 3 ? SUBK[level] : ELK[level];
    const q = wq(used, tab, kinds, WANS[level], wTame(level)); return q && { q };
  }

  /* ---------------------------------------------------------- the substitution and combination, as the tool does them */
  function wSubst(q){
    const sp = subPlan(q); if(!sp || sp.k === "same" || sp.k === "subj") return null;
    const into = sp.from === 1 ? q.e2 : q.e1, fromE = sp.from === 1 ? q.e1 : q.e2;
    const eq = subInto(into, sp.l, { terms:toOne(fromE.R) }), br = eq.L.concat(eq.R).find(t => t.t === "b");
    return { eq, br, l:sp.l, ov:other(sp.l), fromI:sp.from, intoI:sp.from === 1 ? 2 : 1 };
  }
  function wComb(q){
    const pl = elimPlan(q); if(!pl || pl.m1 !== 1 || pl.m2 !== 1) return null;
    const keep = other(pl.l), op = pl.op;
    let first = q.e1, second = q.e2, fi = 1, si = 2;
    const R0 = combE(q.e1, q.e2, op); if(op === "−" && qv(keep === "x" ? R0.a : R0.b) < 0){ first = q.e2; second = q.e1; fi = 2; si = 1; }
    return { pl, keep, op, first, second, fi, si, R:combE(first, second, op) };
  }

  /* ---------------------------------------------------------- drawing: the working (the tool's rows), the pair, a grid */
  const tgC = t => t === "①" ? "t1" : t === "②" ? "t2" : t ? "t3" : "";
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "sys": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d(`cx ${cls}`, r.x) + d(`cy ${cls}`, r.y) + d(`cE ${cls}`, "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "one": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "rule": return d("ruleOp", r.op) + d("rule", "") + d("cM", r.mk || "");
      case "chk": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d("chk", r.h, ' style="grid-column:2 / -1"');
    }
    return "";
  }
  /* the tool's own working for a question (first page; the story and the tables left out) */
  function kWork(q, o){
    o = o || {};
    const rows = q._R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && r.t !== "ans" && ((r.pg || 0) === (o.pg || 0)) && !(r.t === "note" && /meth/.test(r.cls || "")) && (!o.from || r.s >= o.from));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }
  const PAIR = (e1, e2, o) => { o = o || {}; const row = (e, i) => `<span class="tg t${i}">${TAG[i]}</span><span class="L e${i}">${side2H(e.L)}</span><span class="E">=</span><span class="R e${i}">${side2H(e.R)}</span>`;
    return `<div class="pairW${o.sm ? " sm" : ""}">${row(e1, 1)}${row(e2, 2)}</div>`; };
  const XY = (X, Y) => `<span class="nw">${LV("x")} = ${numH(X)}, &nbsp;${LV("y")} = ${numH(Y)}</span>`;
  /* a grid in mm: the view, the lines (drawn, or not), the point */
  function gView(q, o){
    o = o || {};
    const P = q.X ? [qv(q.X), qv(q.Y)] : [0, 0];
    let x0 = Math.min(0, P[0]) - 2, x1 = Math.max(0, P[0]) + 2, y0 = Math.min(0, P[1]) - 2, y1 = Math.max(0, P[1]) + 2;
    /* the table points the student will plot, as long as the grid stays a sensible size */
    if(o.pts !== false) [q.e1, q.e2].forEach(e => { const d = drawPts(e); d.xs.forEach((x, j) => { const y = d.ys[j];
      if(Math.abs(x) > 9 || Math.abs(y) > 9) return;
      const nx0 = Math.min(x0, x - 1), nx1 = Math.max(x1, x + 1), ny0 = Math.min(y0, y - 1), ny1 = Math.max(y1, y + 1);
      if(nx1 - nx0 <= 14 && ny1 - ny0 <= 14){ x0 = nx0; x1 = nx1; y0 = ny0; y1 = ny1; } }); });
    x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
    /* square: grow the narrow way */
    const n = Math.max(o.min || 8, x1 - x0, y1 - y0);
    while(x1 - x0 < n){ if(x0 > -10 && (x1 - x0) % 2 === 0) x0--; else x1++; }
    while(y1 - y0 < n){ if(y0 > -10 && (y1 - y0) % 2 === 0) y0--; else y1++; }
    return { x0, x1, y0, y1 };
  }
  function gridSVG(V, lines, o){
    o = o || {};
    const nx = V.x1 - V.x0, ny = V.y1 - V.y0, s = Math.min((o.w || 70) / nx, (o.h || 70) / ny), W = nx * s + 8, H = ny * s + 7.5;
    const X = x => 6 + (x - V.x0) * s, Y = y => 1 + (V.y1 - y) * s, id = "gc" + (PICN++), out = [];
    const fs = Math.max(2.3, Math.min(3.2, s * .62)), lab = s >= 4.2 ? 1 : 2, minor = o.minor;
    if(minor){ for(let v = Math.ceil(V.x0 / minor) * minor; v <= V.x1 + 1e-9; v += minor) out.push(`<line x1="${X(v)}" y1="${Y(V.y0)}" x2="${X(v)}" y2="${Y(V.y1)}" stroke="#e2e8f0" stroke-width=".2"/>`);
      for(let v = Math.ceil(V.y0 / minor) * minor; v <= V.y1 + 1e-9; v += minor) out.push(`<line x1="${X(V.x0)}" y1="${Y(v)}" x2="${X(V.x1)}" y2="${Y(v)}" stroke="#e2e8f0" stroke-width=".2"/>`); }
    for(let x = V.x0; x <= V.x1; x++) out.push(`<line x1="${X(x)}" y1="${Y(V.y0)}" x2="${X(x)}" y2="${Y(V.y1)}" stroke="${x === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${x === 0 ? .45 : .22}"/>`);
    for(let y = V.y0; y <= V.y1; y++) out.push(`<line x1="${X(V.x0)}" y1="${Y(y)}" x2="${X(V.x1)}" y2="${Y(y)}" stroke="${y === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${y === 0 ? .45 : .22}"/>`);
    const halo = ' paint-order="stroke" stroke="#fff" stroke-width=".9" stroke-linejoin="round"';
    const edgeX = V.y0 > 0 || V.y1 < 0, edgeY = V.x0 > 0 || V.x1 < 0;
    const ax = Math.min(Math.max(0, V.y0), V.y1), ay = Math.min(Math.max(0, V.x0), V.x1), tight = s < 7;
    const nm = v => v < 0 ? "−" + -v : String(v);
    for(let x = V.x0; x <= V.x1; x++){ if(!x && !edgeX) continue; if(x % lab) continue; if(!edgeX && !edgeY && tight && x === -1) continue;
      out.push(`<text x="${X(x)}" y="${edgeX ? Y(V.y0) + fs + .8 : Y(ax) + fs + .6}" font-size="${fs}" text-anchor="middle" class="svT" fill="#475569"${halo}>${nm(x)}</text>`); }
    for(let y = V.y0; y <= V.y1; y++){ if(!y && !edgeY) continue; if(y % lab) continue; if(!edgeX && !edgeY && tight && y === -1) continue;
      out.push(`<text x="${edgeY ? X(V.x0) - 1 : X(ay) - 1}" y="${Y(y) + fs * .35}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>${nm(y)}</text>`); }
    if(!edgeX && !edgeY) out.push(`<text x="${X(ay) - 1}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>0</text>`);
    if(!edgeX) out.push(`<text x="${X(V.x1) - .5}" y="${Y(ax) - 1}" font-size="${fs * 1.15}" text-anchor="end" class="svT" font-style="italic"${halo}>x</text>`);
    if(!edgeY) out.push(`<text x="${X(ay) + 1}" y="${Y(V.y1) + fs * 1.1}" font-size="${fs * 1.15}" class="svT" font-style="italic"${halo}>y</text>`);
    out.push(`<clipPath id="${id}"><rect x="${X(V.x0)}" y="${Y(V.y1)}" width="${nx * s}" height="${ny * s}"/></clipPath><g clip-path="url(#${id})">`);
    const tags = [];
    (lines || []).forEach(ln => {
      const r = abcF(ln.e); let p1, p2;
      if(Math.abs(r.b) > 1e-12){ p1 = [V.x0 - 1, (r.c - r.a * (V.x0 - 1)) / r.b]; p2 = [V.x1 + 1, (r.c - r.a * (V.x1 + 1)) / r.b]; } else { const x = r.c / r.a; p1 = [x, V.y0 - 1]; p2 = [x, V.y1 + 1]; }
      const col = ln.col === "e1" ? "#1d4ed8" : "#15803d";
      out.push(`<line x1="${X(p1[0])}" y1="${Y(p1[1])}" x2="${X(p2[0])}" y2="${Y(p2[1])}" stroke="${col}" stroke-width="${ln.wide ? 1.3 : .7}"${ln.dash ? ' stroke-dasharray="1.6 1.2"' : ""}${ln.wide ? ' opacity=".5"' : ""} class="${ln.col === "e1" ? "ln1" : "ln2"}"/>`);
      for(let t = .88; t >= .12; t -= .04){
        const x = lerp(p1[0], p2[0], t), y = lerp(p1[1], p2[1], t), px = X(x), py = Y(y);
        if(px < X(V.x0) + 3 || px > X(V.x1) - 3 || py < Y(V.y1) + 6 || py > Y(V.y0) - 2) continue;
        const av = o.pt || o.avoid; if(av && Math.hypot(px - X(av[0]), py - Y(av[1])) < 9) continue;
        if(tags.some(g => Math.hypot(g[0] - px, g[1] - py) < 7)) continue;
        tags.push([px, py, ln]); break;
      }
    });
    out.push(`</g>`);
    tags.forEach(([px, py, ln]) => { const col = ln.col === "e1" ? "#1d4ed8" : "#15803d"; out.push(`<circle cx="${px}" cy="${py - 3.2}" r="2.2" fill="#fff" stroke="${col}" stroke-width=".35"/><text x="${px}" y="${py - 2.1}" font-size="2.9" text-anchor="middle" fill="${col}" class="svL">${ln.tag}</text>`); });
    (o.dots || []).forEach(d => out.push(`<circle cx="${X(d[0])}" cy="${Y(d[1])}" r=".85" fill="${d[2] || "#1d4ed8"}"/>`));
    if(o.pt){ out.push(`<circle cx="${X(o.pt[0])}" cy="${Y(o.pt[1])}" r="1.5" fill="none" stroke="#7c3aed" stroke-width=".5"/><circle cx="${X(o.pt[0])}" cy="${Y(o.pt[1])}" r=".6" fill="#7c3aed"/>`);
      if(o.ptLab){ const right = X(o.pt[0]) < X(V.x1) - 14, up = Y(o.pt[1]) > Y(V.y1) + 5;
        out.push(`<text x="${X(o.pt[0]) + (right ? 2.2 : -2.2)}" y="${Y(o.pt[1]) + (up ? -1.6 : 4)}" font-size="3" class="svT" fill="#5b21b6" font-weight="700" text-anchor="${right ? "start" : "end"}"${halo}>${o.ptLab}</text>`); } }
    return `<svg class="pic grid" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm">${out.join("")}</svg>`;
  }
  /* the receipts as bars, in mm */
  function barsSVG(r, w){
    const n1 = r.a + Math.max(r.b1, r.b2), unit = Math.min(8, (w - 18) / n1), h = 6, out = [];
    const row = (y, b, c, tg, col) => {
      out.push(`<text x="0" y="${y - 1.2}" font-size="2.8" class="svL" fill="${col}">Receipt ${tg}</text>`);
      for(let i = 0; i < r.a; i++) out.push(`<rect class="bA" x="${i * unit}" y="${y}" width="${unit - .6}" height="${h}" rx=".8" fill="#fde68a" stroke="#b45309" stroke-width=".3"/>`);
      for(let i = 0; i < b; i++) out.push(`<rect class="bB" x="${(r.a + i) * unit}" y="${y}" width="${unit - .6}" height="${h}" rx=".8" fill="#99f6e4" stroke="#0f766e" stroke-width=".3"/>`);
      out.push(`<text x="${(r.a + b) * unit + 2}" y="${y + h / 2 + 1.3}" font-size="3.6" class="svT" fill="${col}" font-weight="700">$${c}</text>`);
    };
    row(4.5, r.b1, r.c1, TAG[1], "#1d4ed8"); row(17.5, r.b2, r.c2, TAG[2], "#15803d");
    const ly = 27.5;
    out.push(`<rect class="bA" x="0" y="${ly - 2.6}" width="3.4" height="3.4" rx=".6" fill="#fde68a" stroke="#b45309" stroke-width=".3"/><text x="4.6" y="${ly}" font-size="2.9" class="svL" fill="#334155">= one ${r.it[0]}</text>`);
    out.push(`<rect class="bB" x="${w * .42}" y="${ly - 2.6}" width="3.4" height="3.4" rx=".6" fill="#99f6e4" stroke="#0f766e" stroke-width=".3"/><text x="${w * .42 + 4.6}" y="${ly}" font-size="2.9" class="svL" fill="#334155">= one ${r.it[2]}</text>`);
    const W = Math.max(n1 * unit + 16, w * .42 + 34);
    return `<svg class="pic bars" viewBox="0 0 ${W.toFixed(1)} 30" width="${W.toFixed(1)}mm" height="30mm">${out.join("")}</svg>`;
  }
