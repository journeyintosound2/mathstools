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
      const turn = i && e.rel && lines[i - 1].rel && e.rel !== lines[i - 1].rel ? " turn" : "", bad = o.bad === i ? " bad" : "";
      rows.push(`${o.num ? `<div class="kN">${i + 1}</div>` : ""}<div class="kL${bad}">${sideH(e.L)}</div><div class="kE${turn}">${relH(e)}</div><div class="kR${bad}">${sideH(e.R)}</div>`);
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

  /* ---------------- inequalities (the tool's tab 4) ---------------- */
  const KIND4 = { sweet:["two", "both"], mild:["neg", "two", "brk"], medium:["both", "brk", "neg", "frac"], spicy:["frac", "both", "brk"] };
  const flips = q => pathOf(q.eq, null).moves.some(isFlip);
  const intX = q => isInt(solveSet(q.eq).x);
  const strictW = r => r === "lt" || r === "gt", leftW = r => r === "lt" || r === "le";
  function nlRangeW(b){ const lo = Math.floor(b) - rnd(3, 6); return { lo, hi:lo + 10 }; }
  function qIqLine(level, i, o, used){
    for(let t = 0; t < 40; t++){
      const b = level === "sweet" ? rnd(1, 9) : rnd(-6, 9), rel = pick(["lt", "le", "gt", "ge"]), k = "nl" + b + rel;
      if(used.has(k)) continue; used.add(k);
      return Object.assign({ b, rel, mode:i % 2 ? "draw" : "read" }, nlRangeW(b));
    }
    return null;
  }
  function qIqSolve(level, i, o, used){
    const want = level === "sweet" ? i % 3 === 2 : level === "mild" ? i % 2 === 0 : null;
    const q = pq(level, 4, level === "sweet" && want ? ["neg"] : KIND4[level], q0 => (want == null || flips(q0) === want) && (level === "spicy" || intX(q0)), used);
    return q && Object.assign({ q }, nlRangeW(qv(solveSet(q.eq).x)));
  }
  function qIqFlip(level, i, o, used){
    const want = i % 2 === 0;
    const q = pq(level, 4, KIND4[level].concat(["neg"]), q0 => pathOf(q0.eq, null).moves.some(m => (m.k === "mul" || m.k === "div") && isFlip(m) === want), used);
    if(!q) return null;
    const P = pathOf(q.eq, null), j = P.moves.findIndex(m => (m.k === "mul" || m.k === "div") && isFlip(m) === want);
    return { q, j };
  }
  function qIqMis(level, i, o, used){
    for(let t = 0; t < 20; t++){
      const q = pq(level, 4, level === "medium" || level === "spicy" ? ["both", "brk", "neg"] : ["neg", "both"], q0 => flips(q0) && pathOf(q0.eq, null).moves.length >= 2, used);
      if(!q) continue;
      setF(q);
      const P = pathOf(q.eq, null), j = P.moves.findIndex(isFlip), right = P.lines[j + 1];
      const wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P.lines[j].rel }, W = pathOf(wrong, null);
      if(!W.ok) continue;
      return { q, who:pick(NAMES_P), m:{ j, lines:P.lines.slice(0, j + 1).concat(W.lines), moves:P.moves.slice(0, j + 1).concat(W.moves), bad:j + 1, wa:solveSet(wrong) } };
    }
    return null;
  }
  /* a number line in mm: blank (ticks and numbers), or with a graph (the circle, open or closed, and the arrow) */
  function nlSVG(o){
    const W = o.w || 84, H = 12.5, n = o.hi - o.lo, X = k => 5 + (k - o.lo) * (W - 10) / n, y = 5;
    let s = `<svg class="pic nlP" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="1.2" y1="${y}" x2="${W - 1.2}" y2="${y}" stroke="#111827" stroke-width=".38"/>`
      + `<path d="M.6 ${y}l2.2 -1.3v2.6z M${W - .6} ${y}l-2.2 -1.3v2.6z" fill="#111827"/>`;
    for(let k = o.lo; k <= o.hi; k++) s += `<line x1="${X(k)}" y1="${y - 1.4}" x2="${X(k)}" y2="${y + 1.4}" stroke="#111827" stroke-width=".3"/><text x="${X(k)}" y="${y + 5.6}" text-anchor="middle" font-size="3.1" class="svT" fill="#334155">${k < 0 ? "−" + -k : k}</text>`;
    if(o.show){
      const xb = 5 + (o.b - o.lo) * (W - 10) / n, lt = leftW(o.rel), x1 = lt ? 3.2 : W - 3.2;
      s += `<line class="nlK" x1="${xb}" y1="${y}" x2="${x1 + (lt ? 1.6 : -1.6)}" y2="${y}" stroke="${o.col}" stroke-width="1.1"/><path class="nlKf" d="M${x1} ${y}l${lt ? 2.6 : -2.6} -1.7v3.4z" fill="${o.col}"/>`
        + `<circle class="nlK${strictW(o.rel) ? "" : " nlKf"}" cx="${xb}" cy="${y}" r="1.45" fill="${strictW(o.rel) ? "#fff" : o.col}" stroke="${o.col}" stroke-width=".5"/>`;
    }
    return s + `</svg>`;
  }

  /* ---------------- change the subject (the tool's tab 5) ---------------- */
  const KIND5 = { sweet:["one", "two"], mild:["two", "frac", "one"], medium:["frac", "pow", "two"], spicy:["pow", "twice", "frac"] };
  function q5(kinds, ok, used){
    return fresh(used, () => {
      const q = makeLit(pick(kinds)); if(!q || !q.env || q.env[q.s].pk) return null;
      if(ok && !ok(q)) return null;
      return q;
    }, q => "l" + q.id + "|" + q.s);
  }
  const plan5W = q => { FMT.v = q.s; FMT.dec = !!q.dec; return litDerive(q).plan; };
  function qCs(level, i, o, used){ const q = q5(KIND5[level], null, used); return q && { q }; }
  function qCt(level, i, o, used){ const q = q5(level === "sweet" ? ["one", "two"] : level === "mild" ? ["two", "frac"] : ["frac", "two", "pow"], q0 => q0.kind !== "twice", used); return q && { q }; }
  function qCu(level, i, o, used){
    const q = q5(KIND5[level], q0 => !!litRows(q0, 3), used); if(!q) return null;
    const rows = litRows(q, 3); return rows && { q, rows };
  }
  function qCm(level, i, o, used){
    for(let t = 0; t < 20; t++){
      const q = q5(level === "sweet" || level === "mild" ? ["two", "frac"] : ["two", "frac", "pow"], null, used); if(!q) continue;
      const P = plan5W(q), s = q.s, tries = litMisAll(q, P).filter(x => x.kind === "one" || x.kind === "sign");
      if(!tries.length || P.moves.length > 3) continue;
      const tr = pick(tries), j = tr.j, lines = P.lines.slice(0, j + 1).concat([tr.line]), moves = P.moves.slice(0, j + 1);
      let c = tr.line;
      for(let k = j + 1; k < P.moves.length; k++){ c = lapply(c, P.moves[k], s); lines.push(c); moves.push(P.moves[k]); }
      const end = lines[lines.length - 1]; if(!(end.L.t === "v" && end.L.s === s)) continue;
      return { q, who:pick(NAMES_P), m:{ lines, moves, bad:j + 1, kind:tr.kind, mv:tr.mv, end } };
    }
    return null;
  }
