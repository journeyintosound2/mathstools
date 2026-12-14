  /* =====================================================================
     KEEP IT TRUE: SOLVING EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/keep-it-true-quiz/build.py: these helpers, then the
     teaching tool's MATHS section verbatim (exact fractions, the moves, the
     planner, the questions, stories and formulas), then ws_paper.js (the
     paper's own makers, the working = under =, the double number line and
     the bar model in mm). Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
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

  /* ---------------- new questions ---------------- */
  const KINDS = {
    1:[["two", "Two steps"], ["neg", "A negative x-term"], ["brk", "Brackets"], ["both", "x on both sides"], ["bbrk", "Brackets, x on both sides"], ["always", "Always or never true"], ["mix", "A mix"]],
    2:[["over", "x over a number"], ["one", "One fraction"], ["cross", "A fraction each side"], ["two", "Two fractions"], ["mix", "A mix"]],
    3:[["words", "Word problems"], ["formula", "Formulas"], ["mix", "A mix"]],
    4:[["two", "Two steps"], ["neg", "A negative x-term (turn the sign)"], ["brk", "Brackets"], ["both", "x on both sides"], ["frac", "A fraction"], ["mix", "A mix"]]
  };
  const SHORT = { two:"Two steps", neg:"Negative x-term", brk:"Brackets", both:"x on both sides", bbrk:"Brackets, both sides", always:"Always or never", over:"x over a number", one:"One fraction",
    cross:"A fraction each side", two2:"Two fractions", words:"Word problem", formula:"Formula", frac:"A fraction" };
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
    4:() => ({ tab:4, kind:"neg", eq:{ L:[N(15), X(-3)], R:[N(6)], rel:"ge" }, v:"x" })
  };



  /* =====================================================================
     THE WORKSHEET'S OWN BANK (tools/keep-it-true-quiz/ws_paper.js; put
     after the tool's maths by tools/keep-it-true-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const ANSW = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
  let OPTS = { space:"fade", work:["moves", "fractions", "words"] };
  const setF = q => { FMT.v = q.v || "x"; FMT.dec = !!q.dec; };
  const keyOf = q => { setF(q); return (q.sid || q.fid || "") + "|" + eqT(q.eq); };
  const maxNum = q => { let m = 0; pathOf(q.eq, null).lines.forEach(e => e.L.concat(e.R).forEach(function w(t){ const c = t.t === "b" || t.t === "f" ? t.k : t.c; m = Math.max(m, Math.abs(qv(c))); (t.in || t.top || []).forEach(w); })); return m; };
  const tame = q => !negT(q.eq.L[0]) && !negT(q.eq.R[0]) && maxNum(q) <= 60;
  function fresh(used, make, key){
    for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ const x = make(); if(x != null) return x; }
    return null;
  }
  /* a question from the tool's own maker, kept to what the level and the section want */
  function pq(level, tab, kinds, ok, used){
    return fresh(used, () => {
      const kk = Array.isArray(kinds) ? pick(kinds) : kinds;
      const q = makeQ({ ans:ANSW[level] }, tab, kk);
      if(q.kind !== kk || !okQ(q).ok) return null;
      const st = solveSet(q.eq);
      if(!st.x && kk !== "always") return null;
      if(level === "sweet" && !tame(q)) return null;
      if(level === "mild" && maxNum(q) > 99) return null;
      if(ok && !ok(q)) return null;
      return q;
    }, q => "q" + keyOf(q));
  }
  const cq = (tab, kind, eq) => { const q = { tab, kind, eq, v:"x" }; return okQ(q).ok ? q : null; };
  const sgn = () => Math.random() < .5 ? -1 : 1;
  const qFracTwo = used => fresh(used, () => { const a = rnd(2, 9); let p = 0; while(p === 0 || p % a === 0) p = sgn() * rnd(1, 3 * a); const b = sgn() * rnd(1, 15); return cq(1, "two", { L:[X(a), N(b)], R:[N(qa(Q(p), Q(b)))] }); }, q => "c" + keyOf(q));
  const qFracBoth = used => fresh(used, () => { let a = rnd(2, 9), c = rnd(2, 9); while(Math.abs(a - c) < 2) c = rnd(2, 9); const k = a - c; let p = 0; while(p === 0 || p % k === 0) p = rnd(-12, 12); const b = sgn() * rnd(1, 12), d = p + b; return d ? cq(1, "both", { L:[X(a), N(b)], R:[X(c), N(d)] }) : null; }, q => "c" + keyOf(q));
  const qThree = used => fresh(used, () => { const ds = shuffle([2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), L0 = ds.reduce(lcm, 1); if(L0 > 30) return null; const x = L0 * rnd(1, 3) * (Math.random() < .25 ? -1 : 1); return cq(2, "three", { L:ds.map(d => F(1, [X(1)], d)), R:[N(ds.reduce((s, d) => s + x / d, 0))] }); }, q => "c" + keyOf(q));
  function denomsOf(e){ const o = []; e.L.concat(e.R).forEach(t => { if(t.t === "f") o.push(t.d); else if((t.t === "x" || t.t === "n") && t.c.d > 1) o.push(t.c.d); }); return o; }
  /* a formula as HTML (strings and fractions): the tool's fpH */
  function fpH(ps){ return ps.map(p => typeof p === "string" ? itH(p) : p.fr ? FR(itH(p.fr[0]), itH(p.fr[1])) : FR(itH(p.frt[0]), itH(p.frt[1]))).join(" "); }
  const realIdx = q => pathOf(q.eq, null).moves.findIndex(m => !isRewrite(m));
  const moveIdx = (q, k) => pathOf(q.eq, null).moves.findIndex(m => m.k === k);
  const frameOK = e => e.L.concat(e.R).every(t => (t.t === "n" || t.t === "x") ? isInt(t.c) : t.t === "b" && isInt(t.k) && t.in.every(u => isInt(u.c)));

  /* ---------------- the usual mistakes, each a wrong line with its reason ---------------- */
  function wrongLines(Lj, mv){
    const out = [], x = LV(FMT.v), one = applyMove(Lj, mv);
    const push = (eq, msg, kind) => { if(eqT(eq) !== eqT(one)) out.push({ eq, msg, kind }); };
    if(mv.k === "add"){
      const cs = one.L.length < Lj.L.length ? "L" : one.R.length < Lj.R.length ? "R" : null;
      if(cs){
        const opp = applyMove(Lj, { k:"add", x:mv.x, v:qng(mv.v) });
        push(cs === "L" ? { L:one.L, R:opp.R } : { L:opp.L, R:one.R }, `${moveSay(mv)}: the same move on both sides. On one side ${moveT({ k:"add", x:mv.x, v:qng(mv.v) })} was done instead.`, "sign");
        push(cs === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: both sides, not just one.`, "one");
      }
    }
    if(mv.k === "div"){
      const xs = isNumS(Lj.R) && Lj.L.length === 1 && Lj.L[0].t === "x" ? "L" : isNumS(Lj.L) && Lj.R.length === 1 && Lj.R[0].t === "x" ? "R" : null;
      if(xs){
        const c = (xs === "L" ? Lj.R : Lj.L)[0].c, a = (xs === "L" ? Lj.L : Lj.R)[0].c;
        push(xs === "L" ? { L:[X(1)], R:[N(qs(c, a))] } : { L:[N(qs(c, a))], R:[X(1)] }, `${numH(a)}${x} means ${numH(a)} × ${x}: divide both sides by ${numH(a)}, don't take ${numH(a)} away.`, "op");
      }
    }
    if(mv.k === "exp"){
      const firstOnly = ts => tidyS(ts.flatMap(t => t.t === "b" ? [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT)) : [cloneT(t)]));
      push({ L:firstOnly(Lj.L), R:firstOnly(Lj.R) }, `Only the first term in the bracket was multiplied: multiply each term by the number in front.`, "exp");
    }
    if(mv.k === "lcd"){
      const fr = ts => tidyS(ts.flatMap(t => t.t === "f" || ((t.t === "x" || t.t === "n") && t.c.d > 1) ? mulTerm(t, mv.v) : [cloneT(t)]));
      push({ L:fr(Lj.L), R:fr(Lj.R) }, `Only the fractions were multiplied by ${numT(mv.v)}: every term must be, the whole numbers too.`, "lcd");
    }
    const x0 = solveSet(Lj).x;
    return out.filter(w => solveSet(w.eq).x && x0 && !trueAt(w.eq, x0));
  }
  function mistakeOf(q){
    setF(q);
    const P = pathOf(q.eq, null), c = [];
    P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => c.push({ j, w })));
    const ok = c.filter(o => { const W = pathOf(o.w.eq, null); return W.ok && W.moves.length <= 5 && solveSet(o.w.eq).x; });
    if(!ok.length) return null;
    const o = pick(ok), W = pathOf(o.w.eq, null);
    return { j:o.j, w:o.w, lines:P.lines.slice(0, o.j + 1).concat(W.lines), moves:P.moves.slice(0, o.j + 1).concat(W.moves), bad:o.j + 1, wx:solveSet(o.w.eq).x };
  }

  /* ---------------- the makers, one per section ---------------- */
  const KIND1 = { sweet:["two", "neg", "brk", "both"], mild:["brk", "both", "bbrk", "neg"], medium:["both", "bbrk", "brk"], spicy:["bbrk", "both"] };
  const KIND2 = { sweet:["over", "one"], mild:["one", "cross"], medium:["two", "cross", "one"], spicy:["two", "cross"] };
  function qDnl(level, i, o, used){
    const q = pq(level, 1, level === "sweet" ? "two" : ["two", "neg"], q0 => { const P = pathOf(q0.eq, null), m = P.moves[0]; return m && m.k === "add" && !m.x && P.lines[0].L.length + P.lines[0].R.length <= 3; }, used);
    return q && { q };
  }
  function qNext(level, i, o, used){
    let q, j;
    if(level === "sweet") q = pq(level, 1, pick(["two", "both"]), null, used), j = 0;
    else if(level === "mild" && i % 2 === 0){ q = pq(level, 1, "bbrk", q0 => moveIdx(q0, "exp") >= 0, used); j = q ? moveIdx(q, "exp") : 0; }
    else { q = pq(level, 1, pick(KIND1[level]), null, used); j = q ? Math.max(0, realIdx(q)) : 0; }
    return q && { q, j };
  }
  function qSolve(level, i, o, used){
    if(level === "spicy" && i % 3 === 0) { const q = i % 2 ? qFracBoth(used) : qFracTwo(used); if(q) return { q }; }
    const q = pq(level, 1, KIND1[level][i % KIND1[level].length], null, used);
    return q && { q };
  }
  function qFrac(level, i, o, used){
    if(level === "spicy" && i % 3 === 2){ const q = qThree(used); if(q) return { q }; }
    const q = pq(level, 2, KIND2[level][i % KIND2[level].length], null, used);
    return q && { q };
  }
  function qMany(level, i, o, used){
    const kind = i % 3 === 2 ? pick(KIND1[level === "sweet" ? "mild" : level].filter(k => k !== "neg")) : "always";
    const q = pq(level === "sweet" ? "mild" : level, 1, kind, null, used);
    return q && { q };
  }
  const SWEET_ST = ["think", "consec", "ages", "fee"], MILD_ST = ["share", "thinkB", "perim", "ages", "fee"], MED_ST = ["tickets", "perim", "plans", "thinkB"], SP_ST = ["plans", "tickets", "share", "perim"];
  function qStory(level, i, o, used){
    const list = [SWEET_ST, MILD_ST, MED_ST, SP_ST][LVI[level]];
    const fresh1 = list.filter(sid => !used.has("sid:" + sid)), pool = fresh1.length ? fresh1 : list;
    return fresh(used, () => { const sid = pick(pool), st = STORIES[sid](), q = { tab:3, kind:"words", sid, st, eq:st.eq, v:"x" }; if(!okQ(q).ok) return null; used.add("sid:" + sid); return { q }; }, x => "s" + keyOf(x.q));
  }
  const FSETS = [["vuat", "line", "perim2"], ["perim", "trap", "vuat", "perim2"], ["temp", "dist", "trap", "line"], ["interest", "tempF", "temp", "dist"]];
  function qForm(level, i, o, used){
    const list = FSETS[LVI[level]];
    const fresh1 = list.filter(f => !used.has("fid:" + f)), pool = fresh1.length ? fresh1 : list;
    return fresh(used, () => { const fid = pick(pool), fo = FORMULAS[fid](), q = { tab:3, kind:"formula", fid, fo, eq:fo.eq, v:fo.letter, dec:!!fo.dec }; if(!okQ(q).ok) return null; used.add("fid:" + fid); return { q }; }, x => "f" + keyOf(x.q));
  }
  const NAMES_P = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco"];
  function qMis(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean);
    const tab = tabs.length ? tabs[i % tabs.length] : 1;
    for(let t = 0; t < 30; t++){
      const q = tab === 1 ? pq(level, 1, pick(KIND1[level]), null, used) : pq(level, 2, pick(KIND2[level]), null, used);
      if(!q) continue;
      const m = mistakeOf(q); if(m) return { q, m, who:pick(NAMES_P) };
    }
    return null;
  }
  function qPaths(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean), tab = tabs.length ? tabs[i % tabs.length] : 1;
    const okA = q0 => { const R = derive(q0); return !!R.alt && R.alt.at === 0 && R.alt.path.moves.length <= 6 && R.plan.moves.length <= 6; };
    const q = tab === 1 ? pq(level, 1, ["brk", "both", "bbrk"], okA, used) : pq(level, 2, ["one", "over", "two"], okA, used);
    if(!q) return null;
    const R = derive(q);
    return { q, A:R.plan, B:R.alt.path, at:R.alt.at };
  }
  function qBack(level, i, o, used){
    if(level === "spicy" && i % 2 === 1){
      const a = rnd(2, 7); let b = 0; while(!b) b = sgn() * rnd(1, 9); const p = Math.random() < .5 ? rnd(1, 4) : 0;
      return { k:true, a, b, p, ans:a * b };
    }
    const q = pq(level, 1, ["two", "brk", "both"], null, used); if(!q) return null;
    setF(q);
    const x0 = solveSet(q.eq).x, spots = [];
    ["L", "R"].forEach(sd => q.eq[sd].forEach((t, j) => { if(t.t === "n" && !qz(t.c)) spots.push({ sd, j, ans:qab(t.c) }); if(t.t === "b"){ const n0 = t.in.find(u => u.t === "n"); if(!qz(qa(x0, n0 ? n0.c : ZERO))) spots.push({ sd, j, br:true, ans:qab(t.k) }); } }));
    if(!spots.length) return null;
    return { q, sp:pick(spots), x0 };
  }
  function qFlu(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean), tab = tabs.length ? tabs[i % tabs.length] : 1;
    const q = tab === 1 ? pq(level, 1, pick(KIND1[level]), null, used) : pq(level, 2, pick(KIND2[level]), null, used);
    return q && { q };
  }

  /* ---------------- maths on paper ---------------- */
  const EQ = `<span class="eqS">=</span>`;
  const ME = q => { setF(q); return `<span class="mq">${eqH(q.eq)}</span>`; };
  const xEq = (q, v) => `<span class="nw">${LV(q.v || "x")} = ${numH(v)}</span>`;
  function chg(a, b, mv){
    if(mv.k === "swap") return { L:false, R:false, E:true };
    if(!isRewrite(mv)) return { L:true, R:true };
    return { L:sideT(a.L) !== sideT(b.L), R:sideT(a.R) !== sideT(b.R) };
  }
  const pillP = mv => `<span class="pl${isRewrite(mv) ? " rw" : ""}">${isRewrite(mv) ? moveT(mv) : moveH(mv)}</span>`;
  /* the working: = under =, each move a pill under both sides */
  function kGrid(lines, moves, o){
    o = o || {};
    const rows = [], nc = o.num ? `<div class="kN"></div>` : "";
    lines.forEach((e, i) => {
      if(i){ const mv = moves[i - 1], c = chg(lines[i - 1], e, mv), p = pillP(mv); rows.push(`${nc}<div class="kL kM">${c.L ? p : ""}</div><div class="kE kM">${c.E ? p : ""}</div><div class="kR kM">${c.R ? p : ""}</div>`); }
      rows.push(`${o.num ? `<div class="kN">${i + 1}</div>` : ""}<div class="kL">${sideH(e.L)}</div><div class="kE">=</div><div class="kR">${sideH(e.R)}</div>`);
    });
    return `<div class="kg${o.num ? " num" : ""}${o.cls ? " " + o.cls : ""}">${rows.join("")}</div>`;
  }
  /* blank working for the student: = printed under =, a pill to write each move in (printed where given) */
  function blankGrid(n, pills){
    let h = "";
    for(let i = 0; i < n; i++){
      const p = pills && pills[i];
      h += `<div class="bM">${p ? pillP(p) : `<span class="pl bl"></span>`}</div><div></div><div class="bM">${p ? pillP(p) : `<span class="pl bl"></span>`}</div>`;
      h += `<div class="bL"></div><div class="bE">=</div><div class="bR"></div>`;
    }
    return `<div class="bg">${h}</div>`;
  }
  /* a side as boxes: the signs printed, a box for each number */
  function frameSideP(ts, key){
    return ts.map((t, i) => {
      const neg = negT(t), op = i ? `<span class="opS">${neg ? "−" : "+"}</span>` : "";
      const b = v => key ? `<span class="bx k">${numH(v)}</span>` : `<span class="bx"></span>`;
      if(t.t === "n") return op + b(i ? qab(t.c) : t.c);
      if(t.t === "x"){ const a = qab(t.c); if(qeq(a, ONE)) return (i ? op : neg ? "−" : "") + LV(FMT.v); return op + b(i ? a : t.c) + LV(FMT.v); }
      if(t.t === "b") return op + b(i ? qab(t.k) : t.k) + `(${sideH(t.in)})`;
      return op + absTermH(t);
    }).join("");
  }

  /* ---------------- the double number line (mm) ---------------- */
  const svgTxt = s => esc(String(s)).replace(/[A-Za-z]/g, m => `<tspan font-style="italic">${m}</tspan>`);
  function dnlSVG(q, key, wmm){
    setF(q);
    const P = pathOf(q.eq, null), L0 = P.lines[0], L1 = P.lines[1], mv = P.moves[0], x0 = solveSet(q.eq).x;
    const v0 = qv(valAt(L0.L, x0)), v1 = qv(valAt(L1.L, x0));
    const W = Math.max(70, Math.min(wmm || 90, 110)), H = 41, x0m = 20, x1m = W - 6;
    const lo = Math.min(v0, v1), hi = Math.max(v0, v1), U = v => x0m + 9 + (x1m - x0m - 18) * (hi === lo ? .5 : (v - lo) / (hi - lo));
    const a = U(v0), b = U(v1), yT = 16, yB = 26, mx = (a + b) / 2;
    const lab = (x, y, s, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="3.9" class="svT" fill="${col}">${svgTxt(s)}</text>`;
    const box = (x, y) => `<rect x="${x - 7.5}" y="${y}" width="15" height="5.6" rx="1.2" fill="#fff" stroke="#111827" stroke-width=".35"/>`;
    const hop = (y, yc) => `<path d="M${a} ${y} Q${mx} ${yc} ${b} ${y}" fill="none" stroke="#7c3aed" stroke-width=".45" marker-end="url(#ar${q._id})"/>`;
    const pill = y => { const t = moveT(mv), w = 3.4 + t.length * 2.1; return `<rect x="${mx - w / 2}" y="${y - 2.4}" width="${w}" height="4.2" rx="2.1" fill="#f5f3ff" stroke="#a78bfa" stroke-width=".3"/><text x="${mx}" y="${y + .95}" text-anchor="middle" font-size="2.9" class="svT" fill="#6d28d9" font-weight="700">${svgTxt(t)}</text>`; };
    const k1 = key ? [lab(b, yT - 1.8, sideT(L1.L), "#15803d"), lab(b, yB + 5, sideT(L1.R), "#15803d")] : [box(b, yT - 6.6), box(b, yB + 1)];
    return `<svg class="pic" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><defs><marker id="ar${q._id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L6 3L0 6z" fill="#7c3aed"/></marker></defs>`
      + `<text x="2" y="${yT + 1}" font-size="2.6" class="svL" fill="#1d4ed8">LEFT SIDE</text><text x="2" y="${yB + 1}" font-size="2.6" class="svL" fill="#15803d">RIGHT SIDE</text>`
      + `<line x1="${x0m}" y1="${yT}" x2="${x1m}" y2="${yT}" stroke="#1d4ed8" stroke-width=".5"/><line x1="${x0m}" y1="${yB}" x2="${x1m}" y2="${yB}" stroke="#15803d" stroke-width=".5"/>`
      + [a, b].map(x => `<line x1="${x}" y1="${yT - .9}" x2="${x}" y2="${yB + .9}" stroke="#334155" stroke-width=".4" stroke-dasharray="${x === a ? "0" : ".8 .6"}"/>`).join("")
      + lab(a, yT - 1.8, sideT(L0.L), "#1d4ed8") + lab(a, yB + 5, sideT(L0.R), "#15803d")
      + hop(yT - 7.4, yT - 15.5) + hop(yB + 8, yB + 16) + pill(yT - 11.6) + pill(yB + 12.3)
      + k1.join("") + `</svg>`;
  }
  /* ---------------- the bar model of a story (mm, not to scale) ---------------- */
  function barSVG(q, key, wmm){
    const B = q.st.bars, W = Math.max(60, Math.min(wmm || 90, 110));
    const segW = s => s.k === "x" ? 9 : s.k === "xs" ? 16 : Math.max(8, String(s.v).length * 2.4 + 4);
    const segLab = s => s.k === "x" ? "x" : s.k === "xs" ? s.s + "x" : (B.unit === "$" ? "$" : "") + s.v;
    const draw = (parts, y, h, ox) => {
      ox = ox || 3;
      const pw = p => Math.max(p.segs.reduce((u, s) => u + segW(s), 0), p.lab ? p.lab.length * 1.55 + 3 : 0);
      const tot = parts.reduce((t, p) => t + pw(p), 0), k = Math.min(1.7, (W - ox - 3) / tot);
      let x = 0, out = "";
      parts.forEach(p => {
        const x0 = x, natural = p.segs.reduce((u, s) => u + segW(s), 0), stretch = pw(p) / natural;
        p.segs.forEach(s => { const w = segW(s) * stretch * k; out += `<rect x="${ox + x}" y="${y}" width="${w}" height="${h}" fill="${s.k === "n" ? "#fef3c7" : "#dbeafe"}" stroke="#111827" stroke-width=".35"/><text x="${ox + x + w / 2}" y="${y + h / 2 + 1.3}" text-anchor="middle" font-size="3.4" class="svT">${svgTxt(segLab(s))}</text>`; x += w; });
        if(p.lab) out += `<text x="${ox + (x0 + x) / 2}" y="${y - 1.2}" text-anchor="middle" font-size="2.5" class="svL" fill="#475569">${esc(p.lab)}</text>`;
      });
      return { out, w:x };
    };
    if(B.rows){
      let out = "", y = 4;
      B.rows.forEach(r => { const d = draw([{ lab:"", segs:r.segs }], y, 7, 9); out += `<text x="2" y="${y + 5}" font-size="3" class="svL">${r.lab}</text>` + d.out; y += 11; });
      return `<svg class="pic" width="${W}mm" height="${y + 4}mm" viewBox="0 0 ${W} ${y + 4}">${out}<text x="${W / 2}" y="${y + 2}" text-anchor="middle" font-size="2.6" class="svL" fill="#475569">the same cost when the bars are the same length</text></svg>`;
    }
    const d = draw(B.parts, 5, 8), y2 = 16;
    let tot = "";
    const end = 3 + d.w, start = 3;
    if(B.take){
      const tw = Math.min(12, d.w * .25);
      tot = `<rect x="${end - tw}" y="5" width="${tw}" height="8" fill="url(#hat)" stroke="#dc2626" stroke-width=".35"/><text x="${end - tw / 2}" y="${y2 + 2.6}" text-anchor="middle" font-size="3" class="svT" fill="#dc2626">take ${B.take}</text>`
        + `<path d="M${start} ${y2} v1.6 H${end - tw} v-1.6" fill="none" stroke="#111827" stroke-width=".35"/><text x="${(start + end - tw) / 2}" y="${y2 + 5.2}" text-anchor="middle" font-size="3.4" class="svT">${B.total}</text>`;
    } else tot = `<path d="M${start} ${y2} v1.6 H${end} v-1.6" fill="none" stroke="#111827" stroke-width=".35"/><text x="${(start + end) / 2}" y="${y2 + 5.2}" text-anchor="middle" font-size="3.4" class="svT">${B.unit === "$" ? "$" : ""}${B.total}${B.unit && B.unit !== "$" ? " " + B.unit : ""}</text>`;
    return `<svg class="pic" width="${W}mm" height="25mm" viewBox="0 0 ${W} 25"><defs><pattern id="hat" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#fca5a5" stroke-width=".5"/></pattern></defs>${d.out}${tot}</svg>`;
  }
  let PICN = 0;
