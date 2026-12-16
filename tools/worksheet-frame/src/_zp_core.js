  /* =====================================================================
     ZERO PRODUCT: QUADRATIC EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/zero-product-quiz/build.py: these helpers, then the teaching
     tool's MATHS, SIDES AS GRAPHS, ZERO PRODUCT and STEPS sections verbatim (exact
     fractions, the factorising, the question makers, the formula, the steps and
     the working rows), then ws_paper.js (the paper's own makers, the area model
     and the graphs in mm). Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, door:"best", set:{ tab:1, nums:false, tryv:false, chk:true, disc:true, many:false } };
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
     THE WORKSHEET'S OWN BANK (tools/zero-product-quiz/ws_paper.js; put after
     the tool's maths and steps by tools/zero-product-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
    return null;
  };
  const wKey = q => q.tab + ":" + qSig(q);
  /* a question from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ok, door){
    return wFresh(used, () => {
      S.door = door || "best"; VX = "x"; S.set.tryv = false; S.set.nums = false; S.set.chk = true; S.set.disc = tab === 4; S.set.many = false;
      const q = makeQ(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; q._door = S.door; S.door = "best"; VX = "x";
      return q;
    }, wKey);
  }
  const posR = q => q.roots.every(r => qv(r) > 0);
  const smallR = (q, m) => q.roots.every(r => Math.abs(qv(r)) <= (m || 9));
  const plainQ = q => !q.ctx && !q.red && q.p.k === 0;
  const mN = v => v < 0 ? "−" + Math.abs(v) : String(v);
  const pN = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
  const orJ = a => a.join(` <span class="orW">or</span> `);
  const f2 = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(2); };
  const P1Of = q => ({ a:q.p.a, b:q.p.b, c:q.p.c });

  /* ---------------------------------------------------------- the makers */
  /* A: the area model's grid */
  function wGrid(level, i, o, used){
    const L = LVI[level];
    const q = L <= 1 ? wq(used, 2, "two", q => q.std.c !== 0 && (L ? true : q.std.c > 0 && posR(q)) && Math.abs(q.std.c) <= 40)
      : wq(used, 3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && !q.fac.one && Math.abs(q.std.a * q.std.c) <= (L === 2 ? 36 : 72) && (L === 3 ? q.std.b < 0 || q.std.c < 0 : true));
    return q && { q };
  }
  /* B: a product is 0 */
  function wProd(level, i, o, used){
    const L = LVI[level];
    const kinds = L === 0 ? ["two", "two", "x"] : L === 1 ? ["two", "x", "sq"] : L === 2 ? ["kx", "lin", "two"] : ["lin", "lin", "kx"];
    const q = wq(used, 1, kinds, q => !q.k && smallR(q, 8) && (L ? true : q.roots.every(r => qv(r) >= 0)));
    return q && { q };
  }
  /* C: factorise, then solve */
  function wFac(level, i, o, used){
    const L = LVI[level];
    /* Spicy: every other one takes out a common factor first (factorise fully) */
    if(L === 3 && (i + MSEED) % 2 === 1){ const q = wq(used, 3, "div", q => smallR(q) && q.roots.some(r => qv(r) < 0)); if(q) return { q }; }
    const kinds = L === 0 ? ["two"] : L === 1 ? ["two", "sq", "cf"] : L === 2 ? ((i + MSEED) % 2 ? ["dots", "cf"] : ["two", "sq"]) : ["two", "dots", "sq"];
    const q = wq(used, 2, kinds, q => !q.ctx && smallR(q) && (L ? true : posR(q)) && (L < 2 || q.roots.some(r => qv(r) < 0)));
    return q && { q };
  }
  /* D: make one side 0 first */
  function wZero(level, i, o, used){
    const L = LVI[level];
    if(L >= 2 && (i + MSEED) % 2 === 0){ const q = wq(used, 1, "trap", q => smallR(q) && Math.abs(q.k) <= 24); return q && { q }; }
    const q = wq(used, 2, L === 0 ? ["moved"] : ["moved", "moved", "cf"], q => !pZero(q.R) && smallR(q) && (L ? true : posR(q) || q.roots.some(r => qv(r) === 0)));
    return q && { q };
  }
  /* E: non-monic */
  const NMK = { sweet:["div", "cfx"], mild:["nm", "nm", "div"], medium:["neg", "nm", "moved"], spicy:["moved", "nm", "neg"] };
  function wNm(level, i, o, used){
    const K = NMK[level], k = K[(i + MSEED) % K.length];
    const q = wq(used, 3, k, q => smallR(q, 8) && (k !== "nm" || (q.div === 1 && q.std.a > 1)));
    return q && { q, kind:k };
  }
  /* F: the quick test and the method */
  function wTest(level, i, o, used){
    const L = LVI[level], k = ["fac", "surd", "none", "one", "fac", "surd"][(i + MSEED) % 6];
    const q = wq(used, 4, k, q => plainQ(q) && q.std.a > 0 && (L ? true : q.std.a === 1) && Math.abs(q.D) <= 150, "best");
    return q && { q };
  }
  /* G: the formula, or completing the square */
  function wForm(level, i, o, used){
    const L = LVI[level];
    if(L === 0){ const q = wq(used, 4, "fac", q => plainQ(q) && q.std.a === 1, "Q"); return q && { q, door:"Q" }; }
    if(L === 1){ const cs = (i + MSEED) % 3 === 2; const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a === 1 && (!cs || q.std.b % 2 === 0), cs ? "C" : "Q"); return q && { q, door:cs ? "C" : "Q" }; }
    if(L === 2){ const cs = (i + MSEED) % 2 === 1; const q = wq(used, 4, "surd", q => plainQ(q) && (cs ? q.std.a === 1 && q.std.b % 2 === 0 : q.std.a > 1), cs ? "C" : "Q"); return q && { q, door:cs ? "C" : "Q" }; }
    const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a > 1, "Q"); return q && { q, door:"Q", dec:true };
  }
  /* H: word problems */
  function wWord(level, i, o, used){
    const L = LVI[level];
    if(L <= 1){ const sid = ["rect", "cons"][(i + MSEED) % 2]; const q = wq(used, 2, "word", q => q.ctx && q.ctx.s === sid); return q && { q }; }
    const fid = ["ball", "path", "rect"][(i + MSEED) % 3];
    const q = fid === "rect" ? wq(used, 2, "word", q => q.ctx && q.ctx.s === "rect") : wq(used, 4, "form", q => q.ctx && q.ctx.s === fid);
    return q && { q };
  }
  /* I: spot the mistake */
  function wMis(level, i, o, used){
    const TS = LVI[level] <= 1 ? ["div", "sign", "trap"] : ["trap", "nodiv", "half", "div", "sign"], type = TS[(i + MSEED) % TS.length];
    if(type === "div"){ const q = wq(used, 2, "cf", q => !pZero(q.R) && !q.L.b); return q && { q, type }; }
    if(type === "sign"){ const q = wq(used, 1, "two", q => !q.k && q.roots.some(r => qv(r) < 0) && q.roots.some(r => qv(r) > 0)); return q && { q, type }; }
    if(type === "trap"){ const q = wq(used, 1, "trap", q => smallR(q) && Math.abs(q.k) <= 20); return q && { q, type }; }
    if(type === "nodiv"){ const q = wq(used, 1, "lin", q => !q.k && smallR(q, 8)); return q && { q, type }; }
    const q = wq(used, 4, "surd", q => plainQ(q) && q.std.a > 0 && Math.abs(q.std.b) <= 9, "Q"); return q && { q, type };
  }
  /* J: work backwards */
  function wBack(level, i, o, used){
    const L = LVI[level], t = L <= 1 ? "ans" : ["ans", "one", "frac"][(i + MSEED) % 3];
    return wFresh(used, () => {
      if(t === "one"){ const h = pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]); return { t, h, b:2 * h, key:"one" + h }; }
      let f1, f2;
      if(t === "frac" && L === 3){ const a = pick([2, 3, 5]); let b; do { b = rnd(-7, 7); } while(!b || b % a === 0); f1 = { a, b }; f2 = { a:1, b:rnd(-6, 6) || 2 }; }
      else if(t === "frac"){ f1 = f2 = { a:1, b:pick([-6, -5, -4, -3, 3, 4, 5]) }; }
      else { const r1 = L === 0 ? rnd(1, 8) : rnd(-7, 8) || 3; let r2, g = 0; do { r2 = L === 0 ? rnd(1, 9) : rnd(-7, 8); } while((!r2 || r2 === r1) && g++ < 50); if(!r2 || r2 === r1) return null; f1 = { a:1, b:-r1 }; f2 = { a:1, b:-r2 }; }
      return { t, f1, f2, P:fMul(f1, f2), key:JSON.stringify([f1, f2]) };
    }, x => x.key);
  }
  /* K: reducible to a quadratic */
  function wRed(level, i, o, used){ const q = wq(used, 4, "red"); return q && { q }; }
  /* L: fluency */
  function wFlu(level, i, o, used){
    const L = LVI[level], k = i % 3;
    const q = k === 0 ? wq(used, 1, L ? ["two", "x", "lin"] : ["two", "x"], q => !q.k && smallR(q)) : k === 1 ? wq(used, 2, ["two", "moved", "dots", "cf"], q => smallR(q) && (L ? true : posR(q)))
      : L >= 2 ? wq(used, 3, ["nm", "div", "neg"], q => smallR(q, 8)) : wq(used, 2, "two", q => smallR(q));
    return q && { q };
  }

  /* ---------------------------------------------------------- the answers */
  function ansW(q){
    if(q.tab !== 4) return { xs:q.roots.map(qv), H:q.roots.map(r => numH(r)), exact:true };
    if(q.red) return { xs:q.xs4.slice(), H:q.xs4.map(v => numH(Q(v))), exact:true };
    if(!q.nSol) return { xs:[], H:[], none:true, exact:true };
    const fa = formulaAns(q.std);
    if(fa.exact) return { xs:fa.xs.map(qv), H:fa.xs.map(r => numH(r)), exact:true };
    return { xs:fa.xs.slice().sort((u, v) => u - v), H:[fa.h], pm:true, exact:false };
  }
  const ansHW = (q, v) => { const A = ansW(q); return A.none ? "no answer" : A.pm ? `${LV(v || "x")} = ${A.H[0]}` : orJ(A.H.map(h => `${LV(v || "x")} = ${h}`)); };

  /* ---------------------------------------------------------- the working, as the tool sets it out (= under =) */
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "one": return d("c1", "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, r.E || "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "chk": return d("c1", "") + d(`chk ${cls}`, r.h, ' style="grid-column:2 / -1"');
      case "or": {
        const side = o => o ? `<div class="orC">${o.eq ? `${o.eq[0]}<span class="op">=</span>${o.eq[1]}` : pillW(o.pl)}</div>` : "<div></div>";
        if(r.one) return `<div class="orRow one">${side(r.L)}</div>`;
        return `<div class="orRow">${side(r.L)}${r.R && r.first ? `<div class="orM">or</div>` : "<div></div>"}${side(r.R)}</div>`;
      }
    }
    return "";
  }
  /* the tool's working for the key (the notes that list every factor pair, and the ones that say what is tempting, are left out) */
  function kWork(q, o){
    o = o || {};
    const rows = q._R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /pairs|alt|spec|door|disc/.test(r.cls || "")) && !(r.cls === "mis") && (o.chk !== false || r.t !== "chk"));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }

  /* ---------------------------------------------------------- the area model's grid, in mm */
  /* P = ax² + bx + c with fac (the tool's split): the grid [[ax², mx], [nx, c]], the sides top (a'x + m') and left (gx + r) */
  function gridW(P, fac, o){
    o = o || {};
    const key = !!o.key, showMid = key || o.mid, showSides = key;
    const top = fac.top, left = fac.left, m = fac.m, n = fac.n;
    const W1 = 22, W2 = 15, H1 = 15, H2 = 10, L = 17, T = 8;
    const W = L + W1 + W2 + 2, H = T + H1 + H2 + 2, out = [];
    const cell = (x, y, w, h, fill, stroke, txt, col, dash) => {
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".4"${dash ? ' stroke-dasharray="1.2 .9"' : ""}/>`);
      if(txt) out.push(`<text x="${x + w / 2}" y="${y + h / 2 + 1.4}" font-size="3.9" text-anchor="middle" class="svT" fill="${col}">${txt}</text>`);
    };
    const term = (c, pw) => { const a = Math.abs(c), s = c < 0 ? "−" : ""; return pw === 2 ? `${s}${a === 1 ? "" : a}<tspan font-style="italic">x</tspan><tspan baseline-shift="super" font-size="2.6">2</tspan>` : pw === 1 ? `${s}${a === 1 ? "" : a}<tspan font-style="italic">x</tspan>` : `${s}${a}`; };
    cell(L, T, W1, H1, "#ede9fe", "#7c3aed", term(P.a, 2), "#5b21b6");
    cell(L + W1, T, W2, H1, showMid ? "#f8fafc" : "#fff", "#334155", showMid ? term(m, 1) : "", "#0f172a", !showMid);
    cell(L, T + H1, W1, H2, showMid ? "#f8fafc" : "#fff", "#334155", showMid ? term(n, 1) : "", "#0f172a", !showMid);
    cell(L + W1, T + H1, W2, H2, "#fef3c7", "#d97706", term(P.c, 0), "#92400e");
    /* the sides: boxes to fill (filled in the key) */
    const fT2 = f => { const a = f.a === 1 ? "" : f.a; return f.b ? `${a}<tspan font-style="italic">x</tspan>` : `${a}<tspan font-style="italic">x</tspan>`; };
    const sideTxt = (v, isX, f) => isX ? fT2(f) : (v < 0 ? "−" : "+") + Math.abs(v);
    const sb = (x, y, w, h, txt, col) => { out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".8" fill="#fff" stroke="${key ? "#86efac" : "#111827"}" stroke-width=".35"/>`); if(txt) out.push(`<text x="${x + w / 2}" y="${y + h / 2 + 1.3}" font-size="3.5" text-anchor="middle" class="svT k" fill="${col}">${txt}</text>`); };
    const bw = 11, bh = 5.6;
    sb(L + W1 / 2 - bw / 2, 1, bw, bh, showSides ? sideTxt(0, true, top) : "", "#15803d");
    sb(L + W1 + W2 / 2 - bw / 2, 1, bw, bh, showSides && top.b ? sideTxt(top.b, false) : "", "#15803d");
    sb(1, T + H1 / 2 - bh / 2, 14, bh, showSides ? sideTxt(0, true, left) : "", "#15803d");
    sb(1, T + H1 + H2 / 2 - bh / 2, 14, bh, showSides && left.b ? sideTxt(left.b, false) : "", "#15803d");
    return `<svg class="pic gridA" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${out.join("")}</svg>`;
  }
