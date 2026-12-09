  /* =====================================================================
     SIMPLIFYING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR: the question bank (2026-12-09)
     MA5-ALG-P-01 (Path), idea `fractions-pronumerals`: simplify algebraic fractions, including those
     involving indices; simplify expressions that involve the four operations with algebraic fractions,
     including pronumerals and indices in the denominator. Built beside the teaching tool
     (interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/) and its four Student Quizzes.

     The tool's idea runs through the paper: every number and pronumeral is a product of factors (a
     letter is a factor that can't be broken down). A factor on top and the same factor underneath
     make a pair, and each pair is 1; what is left stays on its own side, so the index law is seen.
     Multiplying is one fraction (dividing: the second turned over first); adding renames over the
     lowest common denominator, built from each bottom's factors.

     THIS FILE IS ASSEMBLED. In order:
       1. the teaching tool's MATHS section, verbatim (tools/tool-shell/src/simplifying-algebraic-fractions.html);
       2. listAnd, ordKeys, lettersOf, lettersTxt, negIdxH from the tool's steps section;
       3. the Student Quizzes' algebra, worked solution (workLinesT, lineHT, solH) and slips (slipsOfQ),
          verbatim (tools/simplifying-algebraic-fractions-quiz/quiz-src.js, from ALGEBRA FOR THE QUIZ to the end of slipsOfQ);
       4. the worksheet's own: levels, generators, the sections' questions, the tile figures.
     Keep 1–3 in step with their sources. Every key chain is wrapped in <span class="eqn">: the
     automated check reads each side back as algebra and evaluates it at several values.
     ===================================================================== */
  /* =====================================================================
     MATHS ("maths" section: the quiz and worksheet can cut from here)
     A monomial is { c, e }: c a signed whole number, e = { letter: index }.
     A fraction is { n:[monomials] (a sum: one term, or two after adding), d:monomial }.
     A factor is a key: "-1", a prime ("2", "3", "5", ...) or a letter. Each one is a tile.
     A letter is treated like a prime we don't know: it can't be broken down.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const Mo = (c, e) => { const o = {}; for(const k in (e || {})) if(e[k]) o[k] = e[k]; return { c, e:o }; };
  const letOf = m => Object.keys(m.e).sort();
  const isLet = k => /^[a-z]$/.test(k);
  const isOne = m => m.c === 1 && !letOf(m).length;
  function primes(n){ n = Math.abs(n); const out = []; for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const keyRank = k => k === "-1" ? -1 : isLet(k) ? 1000 + k.charCodeAt(0) : Number(k);
  const byKey = (a, b) => keyRank(a) - keyRank(b);
  /* the factors of a monomial, in order: −1, the primes, then each letter as many times as its index */
  function factorsOf(m){
    const out = [];
    if(m.c < 0) out.push("-1");
    primes(m.c).forEach(p => out.push(String(p)));
    letOf(m).forEach(l => { for(let i = 0; i < m.e[l]; i++) out.push(l); });
    return out;
  }
  function monoOf(keys){
    let c = 1; const e = {};
    keys.forEach(k => { if(k === "-1") c = -c; else if(isLet(k)) e[k] = (e[k] || 0) + 1; else c *= Number(k); });
    return Mo(c, e);
  }
  const mMul = (a, b) => { const e = Object.assign({}, a.e); for(const k in b.e) e[k] = (e[k] || 0) + b.e[k]; return Mo(a.c * b.c, e); };
  const mNeg = m => Mo(-m.c, m.e);
  const like = (a, b) => { const la = letOf(a), lb = letOf(b); return la.length === lb.length && la.every((l, i) => l === lb[i] && a.e[l] === b.e[l]); };
  const mEq = (a, b) => a.c === b.c && like(a, b);
  /* a + b: one term if they are like terms, two if not, none if they make 0 */
  function addM(a, b){
    if(like(a, b)){ const c = a.c + b.c; return c ? [Mo(c, a.e)] : []; }
    return [a, b];
  }
  /* the highest common factor of two monomials (positive) */
  function hcfM(a, b){
    const e = {}; letOf(a).forEach(l => { if(b.e[l]) e[l] = Math.min(a.e[l], b.e[l]); });
    return Mo(gcd(a.c, b.c), e);
  }
  /* pair the k-th of each key on top with the k-th of the same key underneath */
  function pairUp(T, B){
    const used = new Set(), pairs = [];
    T.forEach((k, i) => { const j = B.findIndex((kb, jj) => kb === k && !used.has(jj)); if(j >= 0){ used.add(j); pairs.push([i, j]); } });
    const pt = new Set(pairs.map(p => p[0]));
    return { pairs, tl:T.map((k, i) => i).filter(i => !pt.has(i)), bl:B.map((k, j) => j).filter(j => !used.has(j)) };
  }
  /* a single-term fraction in simplest form: every pair is 1; a −1 left underneath moves to the top */
  function simplest(n, d){
    const T = factorsOf(n), B = factorsOf(d), P = pairUp(T, B);
    let sn = monoOf(P.tl.map(i => T[i])), sd = monoOf(P.bl.map(j => B[j]));
    if(sd.c < 0){ sn = mNeg(sn); sd = mNeg(sd); }
    return { f:{ n:[sn], d:sd }, P, T, B };
  }
  const FR = (n, d) => ({ n:Array.isArray(n) ? n : [n], d:d || Mo(1) });
  const flipF = f => FR(f.d, f.n[0]);

  /* ---------------- exact values (BigInt rationals) for Test it with numbers ---------------- */
  const BI = v => BigInt(v);
  const bAbs = v => v < 0n ? -v : v;
  function bgcd(a, b){ a = bAbs(a); b = bAbs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function rat(p, q){ if(q === 0n) return null; if(q < 0n){ p = -p; q = -q; } const g = bgcd(p, q) || 1n; return { p:p / g, q:q / g }; }
  function monoVal(m, V){ let v = BI(m.c); letOf(m).forEach(l => { v *= BI(V[l]) ** BI(m.e[l]); }); return v; }
  function fracVal(f, V){ return rat(f.n.reduce((s, m) => s + monoVal(m, V), 0n), monoVal(f.d, V)); }
  const rAdd = (a, b, sg) => a && b ? rat(a.p * b.q + (sg || 1n) * b.p * a.q, a.q * b.q) : null;
  const rMul = (a, b) => a && b ? rat(a.p * b.p, a.q * b.q) : null;
  const rDiv = (a, b) => a && b && b.p !== 0n ? rat(a.p * b.q, a.q * b.p) : null;
  const rEq = (a, b) => !!a && !!b && a.p === b.p && a.q === b.q;
  function qVal(q, V){
    if(q.tab === 1) return fracVal(q.f, V);
    const a = fracVal(q.f1, V), b = fracVal(q.f2, V);
    if(q.tab === 2) return q.op === "÷" ? rDiv(a, b) : rMul(a, b);
    return rAdd(a, b, q.op === "−" ? -1n : 1n);
  }
  /* why the question has no value here (a bottom is 0, or dividing by a fraction that is 0) */
  function noValWhy(q, V){
    const z = f => monoVal(f.d, V) === 0n;
    if(q.tab === 1) return z(q.f) ? "bottom" : "";
    if(z(q.f1) || z(q.f2)) return "bottom";
    if(q.tab === 2 && q.op === "÷" && monoVal(q.f2.n[0], V) === 0n) return "divzero";
    return "";
  }

  /* ---------------- writing it: plain text, HTML, and segments for the board ---------------- */
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supS = n => n === 1 ? "" : String(n).split("").map(d => SUPD[+d]).join("");
  function mStr(m){ const ls = letOf(m), a = Math.abs(m.c); return (m.c < 0 ? "−" : "") + (a === 1 && ls.length ? "" : a) + ls.map(l => l + supS(m.e[l])).join(""); }
  function polyStr(ms){ return ms.length ? ms.map((m, i) => i === 0 ? mStr(m) : (m.c < 0 ? " − " : " + ") + mStr(Mo(Math.abs(m.c), m.e))).join("") : "0"; }
  function fracStr(f){
    if(isOne(f.d)) return polyStr(f.n);
    return (f.n.length > 1 ? "(" + polyStr(f.n) + ")" : polyStr(f.n)) + "/" + mStr(f.d);
  }
  function qText(q){
    if(q.tab === 1) return fracStr(q.f);
    return `${fracStr(q.f1)} ${q.op} ${fracStr(q.f2)}`;
  }
  const LV = l => `<i class="lv">${l}</i>`;
  const supH = n => n === 1 ? "" : `<span class="sp">${n}</span>`;
  function mH(m, noSign){ const ls = letOf(m), a = Math.abs(m.c); return (m.c < 0 && !noSign ? "−" : "") + (a === 1 && ls.length ? "" : a) + ls.map(l => LV(l) + supH(m.e[l])).join(""); }
  function polyH(ms){ return ms.length ? ms.map((m, i) => i === 0 ? mH(m) : `<span class="op">${m.c < 0 ? "−" : "+"}</span>` + mH(m, true)).join("") : "0"; }
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  function fracH(f, cls){ return isOne(f.d) ? polyH(f.n) : hf(polyH(f.n), mH(f.d), cls); }
  function qH(q){
    if(q.tab === 1) return fracH(q.f);
    return `${fracH(q.f1)}<span class="op">${q.op}</span>${fracH(q.f2)}`;
  }
  /* a factor as text: −1, 2, x */
  const fS = k => k === "-1" ? "(−1)" : k;
  const fH = k => k === "-1" ? "(−1)" : isLet(k) ? LV(k) : k;
  const prodS = keys => keys.length ? keys.map(fS).join(" × ") : "1";
  /* segments for an SVG text: { t, it (italic), sup, k (which factor it shows) } */
  function mSeg(m, noSign){
    const out = [], ls = letOf(m), a = Math.abs(m.c);
    if(m.c < 0 && !noSign) out.push({ t:"−", k:"-1" });
    if(!(a === 1 && ls.length)) out.push({ t:String(a), k:"#" });
    ls.forEach(l => { out.push({ t:l, it:1, k:l }); if(m.e[l] > 1) out.push({ t:String(m.e[l]), sup:1, k:l }); });
    return out;
  }
  function polySeg(ms){
    if(!ms.length) return [{ t:"0" }];
    const out = [];
    ms.forEach((m, i) => { if(i) out.push({ t:m.c < 0 ? " − " : " + ", op:1 }); mSeg(m, i > 0).forEach(s => out.push(s)); });
    return out;
  }
  /* width of a segment list in ems (math font, bold) */
  function segW(segs){
    return segs.reduce((w, s) => w + (s.sup ? .36 * s.t.length + .13 : s.op ? .34 * (s.t.match(/ /g) || []).length + .62 : s.it ? .52 : s.t === "−" ? .62 : .54 * s.t.length), 0);
  }

  /* =====================================================================
     QUESTIONS
       tab 1: { tab:1, kind, f }            simplify
       tab 2: { tab:2, kind, op:"×"|"÷", f1, f2 }   multiply or divide, then simplify
       tab 3: { tab:3, kind, op:"+"|"−", f1, f2 }   add or take away, then simplify
     ===================================================================== */
  const ONEL = ["x", "a", "m", "n", "p", "t", "k", "y"];
  const TWOL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "Numbers first (like 12/18)"], ["one", "One pronumeral"], ["two", "Two pronumerals"]],
    2:[["mix", "A mix of everything"], ["mul", "Multiply"], ["div", "Divide"]],
    3:[["mix", "A mix of everything"], ["same", "The same bottom"], ["nums", "Different numbers underneath"], ["pows", "Different powers underneath"], ["lets", "Different pronumerals underneath"]]
  };
  const SHORT = { num:"Numbers first", one:"One pronumeral", two:"Two pronumerals", mul:"Multiply", div:"Divide", same:"The same bottom",
    nums:"Different numbers underneath", pows:"Different powers underneath", lets:"Different pronumerals underneath", own:"Your own" };
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function wpick(ws){ let r = Math.random() * ws.reduce((s, w) => s + w[1], 0); for(const w of ws){ r -= w[1]; if(r < 0) return w[0]; } return ws[0][0]; }
  const oneL = set => set.letters === "xy" ? "x" : pick(ONEL);
  const twoL = set => set.letters === "xy" ? ["x", "y"] : pick(TWOL);
  /* a whole number, a common part times coprime parts: c1 = g·u, c2 = g·v */
  function coefPair(gs, us, cap){
    for(let n = 0; n < 60; n++){
      const g = pick(gs), u = pick(us), v = pick(us);
      if(gcd(u, v) !== 1 || g * u > cap || g * v > cap) continue;
      return [g * u, g * v];
    }
    return [2, 3];
  }
  const sgn = (set, p) => set.neg && Math.random() < (p || .3) ? -1 : 1;

  function gen1(set, kind){
    if(kind === "mix") kind = wpick([["num", .08], ["one", .46], ["two", .46]]);
    const E = set.maxE;
    if(kind === "num"){
      const [a, b] = coefPair([2, 3, 4, 5, 6, 7, 8, 9, 12], [1, 2, 3, 4, 5, 7], 96);
      return { tab:1, kind, f:FR(Mo(sgn(set) * a), Mo(b)) };
    }
    if(kind === "one"){
      const l = oneL(set);
      const [a, b] = coefPair([1, 2, 2, 3, 3, 4, 5, 6], [1, 1, 2, 3, 4, 5, 7], 60);
      let e1 = rnd(1, E), e2 = rnd(1, E);
      if(e1 === e2 && Math.random() < .75) e2 = e1 === 1 ? 2 : e1 - 1;
      return { tab:1, kind, f:FR(Mo(sgn(set) * a, { [l]:e1 }), Mo(sgn(set, .15) * b, { [l]:e2 })) };
    }
    const [l1, l2] = twoL(set);
    const [a, b] = coefPair([1, 2, 3, 3, 4, 5, 6], [1, 1, 2, 3, 4, 5, 7], 60);
    const e = () => rnd(0, Math.min(E, 4));
    const t = { [l1]:e(), [l2]:e() }, d = { [l1]:e(), [l2]:e() };
    return { tab:1, kind, f:FR(Mo(sgn(set) * a, t), Mo(sgn(set, .15) * b, d)) };
  }
  function gen2(set, kind){
    if(kind === "mix") kind = Math.random() < .5 ? "mul" : "div";
    const two = Math.random() < .6, ls = two ? twoL(set) : [oneL(set)];
    const E = Math.min(set.maxE, 4), cs = [1, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12];
    const mono = (allowNum) => {
      const e = {}; ls.forEach(l => { e[l] = rnd(allowNum ? 0 : 0, E - 1); });
      return Mo(pick(cs), e);
    };
    const f1 = FR(Mo(sgn(set, .25) * pick(cs), mono().e), mono()), f2 = FR(Mo(sgn(set, .25) * pick(cs), mono().e), mono());
    return { tab:2, kind, op:kind === "div" ? "÷" : "×", f1, f2 };
  }
  function gen3(set, kind){
    if(kind === "mix") kind = wpick([["same", .14], ["nums", .3], ["pows", .26], ["lets", .3]]);
    const op = Math.random() < .55 ? "+" : "−";
    const n = () => Mo(rnd(1, 7));
    if(kind === "same"){
      const l = oneL(set), d = Mo(rnd(2, 9), { [l]:rnd(1, 2) });
      return { tab:3, kind, op, f1:FR(n(), d), f2:FR(n(), d) };
    }
    if(kind === "nums"){
      const l = oneL(set); let c1 = rnd(2, 6), c2 = rnd(2, 8);
      return { tab:3, kind, op, f1:FR(n(), Mo(c1, { [l]:1 })), f2:FR(n(), Mo(c2, { [l]:pick([1, 1, 1, 2]) })) };
    }
    if(kind === "pows"){
      const l = oneL(set), e1 = rnd(1, 3); let e2 = rnd(1, 3); if(e2 === e1) e2 = e1 === 3 ? 2 : e1 + 1;
      return { tab:3, kind, op, f1:FR(n(), Mo(pick([1, 1, 2, 3, 4]), { [l]:e1 })), f2:FR(n(), Mo(pick([1, 1, 2, 3, 5, 6]), { [l]:e2 })) };
    }
    const [a, b] = twoL(set);
    const shapes = [[{ [a]:1 }, { [b]:1 }], [{ [a]:2 }, { [a]:1, [b]:1 }], [{ [a]:1, [b]:1 }, { [b]:2 }], [{ [a]:1 }, { [a]:1, [b]:1 }], [{ [a]:2, [b]:1 }, { [a]:1, [b]:2 }]];
    const [e1, e2] = pick(shapes);
    const top = (lt) => Math.random() < .3 ? Mo(rnd(1, 3), { [lt]:1 }) : n();
    return { tab:3, kind, op, f1:FR(top(b), Mo(pick([1, 2, 3, 4, 5, 6]), e1)), f2:FR(top(a), Mo(pick([1, 2, 3, 4, 6]), e2)) };
  }

  /* ---------------- everything that follows from a question ---------------- */
  const tilesOf = (m, src, idp) => factorsOf(m).map((k, i) => ({ id:idp + i, key:k, src, i }));
  function derive(q){
    const R = { q };
    if(q.tab === 1 || q.tab === 2){
      let tops, bots;
      if(q.tab === 1){ tops = tilesOf(q.f.n[0], "n", "n"); bots = tilesOf(q.f.d, "d", "d"); }
      else {
        const g = q.op === "÷" ? flipF(q.f2) : q.f2;
        R.g2 = g;
        /* the tiles keep their own ids through the flip: a factor of the second top goes underneath */
        const t2 = tilesOf(q.f2.n[0], "n2", "p"), b2 = tilesOf(q.f2.d, "d2", "q");
        tops = tilesOf(q.f1.n[0], "n1", "a").concat(q.op === "÷" ? b2 : t2);
        bots = tilesOf(q.f1.d, "d1", "b").concat(q.op === "÷" ? t2 : b2);
        R.N = mMul(q.f1.n[0], g.n[0]); R.D = mMul(q.f1.d, g.d);
      }
      const P = pairUp(tops.map(t => t.key), bots.map(t => t.key));
      R.top = tops; R.bot = bots; R.P = P;
      const N = q.tab === 1 ? q.f.n[0] : R.N, D = q.tab === 1 ? q.f.d : R.D;
      R.ans = simplest(N, D).f;
      R.hcf = monoOf(P.pairs.map(p => tops[p[0]].key));
      R.tl = P.tl.map(i => tops[i]); R.bl = P.bl.map(j => bots[j]);
    } else {
      const D1 = factorsOf(q.f1.d), D2 = factorsOf(q.f2.d);
      const keys = [...new Set(D1.concat(D2))].sort(byKey), slots = [];
      keys.forEach(k => {
        const c1 = D1.filter(x => x === k).length, c2 = D2.filter(x => x === k).length;
        for(let j = 0; j < Math.max(c1, c2); j++) slots.push({ key:k, j, in1:j < c1, in2:j < c2,
          i1:j < c1 ? D1.indexOf(k) + j : -1, i2:j < c2 ? D2.indexOf(k) + j : -1 });
      });
      slots.forEach((s, i) => { s.id = "c" + i; });
      R.D1 = D1; R.D2 = D2; R.slots = slots;
      R.L = monoOf(slots.map(s => s.key));
      R.k1 = monoOf(slots.filter(s => !s.in1).map(s => s.key));
      R.k2 = monoOf(slots.filter(s => !s.in2).map(s => s.key));
      R.N1 = mMul(q.f1.n[0], R.k1); R.N2 = mMul(q.f2.n[0], R.k2);
      R.same = mEq(q.f1.d, q.f2.d);
      R.sum = addM(R.N1, q.op === "−" ? mNeg(R.N2) : R.N2);
      R.zero = R.sum.length === 0;
      if(R.sum.length === 1){
        const s = simplest(R.sum[0], R.L);
        R.ans = s.f;
        R.top = tilesOf(R.sum[0], "s", "s"); R.bot = tilesOf(R.L, "L", "L");
        R.P = pairUp(R.top.map(t => t.key), R.bot.map(t => t.key));
        R.hcf = monoOf(R.P.pairs.map(p => R.top[p[0]].key));
        R.tl = R.P.tl.map(i => R.top[i]); R.bl = R.P.bl.map(j => R.bot[j]);
      } else if(R.sum.length === 2){
        R.ans = FR(R.sum, R.L);
        const h = hcfM(R.sum[0], R.sum[1]);
        R.needsFactor = pairUp(factorsOf(h), factorsOf(R.L)).pairs.length > 0;
        R.trays = R.sum.map((m, t) => tilesOf(t ? Mo(Math.abs(m.c), m.e) : m, "t" + t, "t" + t + "_"));
        R.bot = tilesOf(R.L, "L", "L");
      }
      R.renamed = !R.same;
    }
    R.pairs = R.P ? R.P.pairs.length : 0;
    R.mis = R.zero || R.needsFactor ? null : mistakeOf(q, R);
    return R;
  }

  /* ---------------- the tempting mistake ----------------
     never one that lands on the right answer (checked by value at two sets of numbers) */
  const VCHK = [{ a:2, b:3, x:2, y:3, m:2, n:3, p:2, q:3, s:2, t:3, k:2 }, { a:3, b:5, x:5, y:2, m:5, n:2, p:5, q:2, s:5, t:2, k:5 }];
  function simpMis(N, D){
    /* (1) the top cancels away completely: the answer is 1 over something, so "it's 2x" */
    const s = simplest(N, D), a = s.f;
    if(isOne(Mo(Math.abs(a.n[0].c), a.n[0].e)) && !isOne(a.d)) return { kind:"top", f:FR(a.n[0].c < 0 ? mNeg(a.d) : a.d) };
    /* (2) a leftover written on the wrong side: every index difference put on top */
    const ls = [...new Set(letOf(N).concat(letOf(D)))];
    if(ls.some(l => (N.e[l] || 0) < (D.e[l] || 0))){
      const e = {}; ls.forEach(l => { e[l] = Math.abs((N.e[l] || 0) - (D.e[l] || 0)); });
      const sn = Mo(a.n[0].c, e);
      return { kind:"side", f:FR(sn, Mo(a.d.c)), l:ls.find(l => (N.e[l] || 0) < (D.e[l] || 0)) };
    }
    /* (3) dividing the indices instead of taking away the pairs: x⁶ ÷ x² = x³ */
    const dl = ls.find(l => N.e[l] && D.e[l] >= 2 && N.e[l] % D.e[l] === 0 && N.e[l] / D.e[l] !== N.e[l] - D.e[l]);
    if(dl){ const e = Object.assign({}, a.n[0].e); e[dl] = N.e[dl] / D.e[dl]; return { kind:"divide", f:FR(Mo(a.n[0].c, e), a.d), l:dl }; }
    return null;
  }
  function mistakeOf(q, R){
    let mis = null;
    if(q.tab === 1) mis = simpMis(q.f.n[0], q.f.d);
    else if(q.tab === 2){
      if(q.op === "÷") mis = { kind:"noflip", f:simplest(mMul(q.f1.n[0], q.f2.n[0]), mMul(q.f1.d, q.f2.d)).f };
      else mis = simpMis(R.N, R.D);
    } else {
      const sg = q.op === "−" ? mNeg(q.f2.n[0]) : q.f2.n[0];
      if(!R.same){
        const top = addM(q.f1.n[0], sg);
        if(top.length) mis = { kind:"bottoms", f:top.length === 1 ? simplest(top[0], R.L).f : FR(top, R.L) };
      } else {
        const top = addM(q.f1.n[0], sg);
        if(top.length === 1) mis = { kind:"both", f:simplest(top[0], mMul(Mo(2), q.f1.d)).f };
      }
    }
    if(!mis) return null;
    const ok = VCHK.some(V => { const a = fracVal(R.ans, V), b = fracVal(mis.f, V); return a && b && !rEq(a, b); });
    return ok ? mis : null;
  }

  /* ---------------- is it a good question for the board? ---------------- */
  const tc = m => factorsOf(m).length;
  function okQ(q, own){
    const R = derive(q);
    const hasLet = f => letOf(f.d).length || f.n.some(m => letOf(m).length);
    if(q.tab === 1){
      const f = q.f, nT = tc(f.n[0]), nB = tc(f.d);
      if(!R.pairs) return { R, why:"none" };
      if(nT > (own ? 14 : 11) || nB > (own ? 14 : 11)) return { R, why:"big" };
      if(!own){
        if(q.kind !== "num" && !hasLet(f)) return { R, why:"nolet" };
        if(isOne(f.d) || Math.abs(f.d.c) === 1 && !letOf(f.d).length) return { R, why:"whole" };
        if(q.kind === "two"){ const ls = new Set(letOf(f.n[0]).concat(letOf(f.d))); if(ls.size < 2 || !letOf(f.d).length || !letOf(f.n[0]).length) return { R, why:"shape" }; }
        if(q.kind !== "num" && !letOf(f.d).length) return { R, why:"noden" };
        if(nT + nB < 4) return { R, why:"small" };
      }
      return { R, ok:true };
    }
    if(q.tab === 2){
      if(!R.pairs) return { R, why:"none" };
      if(R.top.length > (own ? 16 : 12) || R.bot.length > (own ? 16 : 12)) return { R, why:"big" };
      if(!own){
        if(pairUp(factorsOf(q.f1.n[0]), factorsOf(q.f1.d)).pairs.length || pairUp(factorsOf(q.f2.n[0]), factorsOf(q.f2.d)).pairs.length) return { R, why:"notsimp" };
        if(!letOf(q.f1.d).length && !letOf(q.f2.d).length) return { R, why:"noden" };
        if(R.pairs < 2) return { R, why:"few" };
        if(isOne(R.ans.d) && isOne(Mo(Math.abs(R.ans.n[0].c), R.ans.n[0].e))) return { R, why:"one" };
        if(isOne(q.f1.d) || isOne(q.f2.d)) return { R, why:"whole" };
        if(!R.P.pairs.some(p => isLet(R.top[p[0]].key))) return { R, why:"nolet" };
        if(Math.abs(R.ans.n[0].c) > 40 || R.ans.d.c > 40) return { R, why:"big" };
        if(!letOf(R.ans.n[0]).length && !letOf(R.ans.d).length) return { R, why:"nolet" };
      }
      return { R, ok:true };
    }
    if(R.zero) return { R, why:"zero" };
    if(R.needsFactor) return { R, why:"factor" };
    if(R.slots.length > (own ? 9 : 7) || R.D1.length > (own ? 7 : 6) || R.D2.length > (own ? 7 : 6)) return { R, why:"big" };
    if(tc(R.N1) > 8 || tc(R.N2) > 8 || R.sum.some(m => tc(m) > 9)) return { R, why:"big" };
    if(!own){
      const simp = f => !pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length;
      if(!simp(q.f1) || !simp(q.f2)) return { R, why:"notsimp" };
      if(!letOf(q.f1.d).length || !letOf(q.f2.d).length) return { R, why:"noden" };
      if(q.kind === "same" && !R.same) return { R, why:"shape" };
      if(q.kind !== "same" && R.same) return { R, why:"shape" };
      if(R.sum.length === 1 && Math.abs(R.sum[0].c) > 40) return { R, why:"big" };
    }
    return { R, ok:true };
  }
  function makeQ(set, tab, kind){
    const g = { 1:gen1, 2:gen2, 3:gen3 }[tab];
    let last = null;
    for(let n = 0; n < 800; n++){
      const q = g(set, kind);
      if(!q) continue;
      const c = okQ(q);
      if(c.ok && (!last || qText(q) !== last)) return q;
    }
    return DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => ({ tab:1, kind:"two", f:FR(Mo(12, { a:2, b:1 }), Mo(18, { a:1, b:3 })) }),
    2:() => ({ tab:2, kind:"mul", op:"×", f1:FR(Mo(1, { a:2 }), Mo(3, { b:1 })), f2:FR(Mo(6, { b:2 }), Mo(1, { a:5 })) }),
    3:() => ({ tab:3, kind:"nums", op:"+", f1:FR(Mo(3), Mo(2, { x:1 })), f2:FR(Mo(5), Mo(3, { x:1 })) })
  };

  /* =====================================================================
     YOUR OWN: 12a²b/18ab³ · a²/3b × 6b²/a⁵ · 4x/y² ÷ 2x³/y · 3/2x + 5/3x
     ===================================================================== */
  function parseOwn(src){
    let s = String(src || "").replace(/[−–—]/g, "-").replace(/[×*·]/g, "*").replace(/[÷:]/g, "÷").replace(/\s+/g, "").toLowerCase();
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(ch => SUPD.indexOf(ch)).join(""));
    if(!s) return { err:"Type a fraction, like 12a²b/18ab³, or two with ×, ÷, + or − between them." };
    if(/[^0-9a-z()^/*÷+\-]/.test(s)) return { err:"Use numbers, letters, ^ for an index, / for the fraction line, and ×, ÷, + or −." };
    let i = 0;
    const peek = () => s[i];
    function num(){ const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : Number(s.slice(st, i)); }
    function mono(){
      let par = false;
      if(peek() === "("){ par = true; i++; }
      let sg = 1;
      if(peek() === "-"){ sg = -1; i++; }
      const c = num(); const e = {}; let any = c != null;
      while(i < s.length && /[a-z]/.test(peek())){
        const l = s[i]; i++; let p = 1;
        if(peek() === "^"){ i++; p = num(); if(p == null) return { err:"Put a number after ^ for the index." }; }
        e[l] = (e[l] || 0) + p; any = true;
      }
      if(par){ if(peek() !== ")") return { err:"A bracket is open: close it with )." }; i++; }
      if(!any) return null;
      return Mo(sg * (c == null ? 1 : c), e);
    }
    function frac(first){
      const n = mono(); if(!n) return { err:"Something is missing: each fraction needs a top." }; if(n.err) return n;
      if(peek() === "/"){ i++; const d = mono(); if(!d) return { err:"Put something under the fraction line." }; if(d.err) return d; return { f:FR(n, d) }; }
      return { f:FR(n) };
    }
    const a = frac(true); if(a.err) return a;
    let op = null, b = null;
    if(i < s.length){
      const o = peek(); i++;
      op = o === "*" ? "×" : o === "÷" ? "÷" : o === "+" ? "+" : o === "-" ? "−" : null;
      if(!op) return { err:"Put ×, ÷, + or − between two fractions." };
      b = frac(); if(b.err) return b;
      if(i < s.length) return { err:"Two fractions at most, so it fits on the board." };
    }
    const fs = [a.f].concat(b ? [b.f] : []);
    const all = fs.flatMap(f => f.n.concat([f.d]));
    if(all.some(m => m.c === 0)) return { err:"No zeros, please: 0 on the bottom has no value, and 0 on top is just 0." };
    if(all.some(m => Math.abs(m.c) > 99)) return { err:"Keep the numbers to 99, so the factors fit on the board." };
    if(all.some(m => letOf(m).some(l => m.e[l] > 8))) return { err:"Keep the indices to 8, so the factors fit on the board." };
    const ls = new Set(all.flatMap(letOf));
    if(ls.size > 2) return { err:"Two pronumerals at most." };
    if(!op){
      if(isOne(a.f.d)) return { err:"Write it as a fraction, with / for the fraction line: 12a²b/18ab³." };
      return { q:{ tab:1, kind:"own", f:a.f } };
    }
    if(op === "×" || op === "÷") return { q:{ tab:2, kind:"own", op, f1:a.f, f2:b.f } };
    return { q:{ tab:3, kind:"own", op, f1:a.f, f2:b.f } };
  }
  /* why Your own was turned down, in words */
  function ownWhy(q, why){
    if(why === "none") return q.tab === 1 ? "Nothing to simplify: no factor is on both the top and the bottom. It's already simplest." : "No factor on a top is also on a bottom, so nothing divides out: try another.";
    if(why === "big") return "That's too many factors to fit on the board: try smaller numbers or indices.";
    if(why === "zero") return q.tab === 3 ? "That comes to 0: try another." : "That divides by 0: try another.";
    if(why === "factor") return "After adding, that one needs the top factorised (taking out a common factor, the next topic): try another.";
    return "Try another.";
  }

  /* ---- from the tool's steps section ---- */
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const ordKeys = keys => keys.slice().sort(byKey);
  function lettersOf(q){ const fs = q.tab === 1 ? [q.f] : [q.f1, q.f2]; return [...new Set(fs.flatMap(f => f.n.concat([f.d]).flatMap(letOf)))].sort(); }
  const lettersTxt = q => listAnd(lettersOf(q).map(LV));
  /* the answer with negative indices, when it has a pronumeral underneath: 2a/3b² = ⅔ab⁻² */
  function negIdxH(f){
    if(f.n.length !== 1 || !letOf(f.d).length) return "";
    const n = f.n[0], d = f.d, cn = n.c, cd = d.c;
    const coef = cd === 1 ? (Math.abs(cn) === 1 ? (cn < 0 ? "−" : "") : String(cn)) : (cn < 0 ? "−" : "") + hf(String(Math.abs(cn)), String(cd), "sm");
    const ls = [...new Set(letOf(n).concat(letOf(d)))].sort();
    return coef + ls.map(l => LV(l) + (n.e[l] ? supH(n.e[l]) : `<span class="sp">−${d.e[l]}</span>`)).join("");
  }

/* =====================================================================
   ALGEBRA FOR THE QUIZ: sums of monomials, compared exactly
   ===================================================================== */
const mKey = m => letOf(m).map(l => l + m.e[l]).join("");
function pNorm(ms){ const map = new Map(); ms.forEach(m => { const k = mKey(m), o = map.get(k); if(o) o.c += m.c; else map.set(k, Mo(m.c, m.e)); }); return [...map.values()].filter(m => m.c !== 0); }
function pMulP(A, B){ const out = []; A.forEach(a => B.forEach(b => out.push(mMul(a, b)))); return pNorm(out); }
function pEqP(A, B){ const a = pNorm(A), b = pNorm(B); return a.length === b.length && a.every(m => b.some(n => mEq(m, n))); }
/* two fractions are equal when they cross-multiply to the same thing */
const fEq = (f, g) => pEqP(pMulP(f.n, [g.d]), pMulP(g.n, [f.d]));
const fNeg = f => FR(f.n.map(mNeg), f.d);
const fFlip = f => f.n.length === 1 ? FR(f.d, f.n[0]) : null;
function mDiv(a, b){ /* a over b as a fraction in simplest form */ return simplest(a, b).f; }
function fMul(f, g){ return simplest(mMul(f.n[0], g.n[0]), mMul(f.d, g.d)).f; }
function lcmM(ms){
  const cnt = {};
  ms.forEach(m => { const ks = factorsOf(Mo(Math.abs(m.c), m.e)), here = {}; ks.forEach(k => { here[k] = (here[k] || 0) + 1; }); for(const k in here) cnt[k] = Math.max(cnt[k] || 0, here[k]); });
  const keys = []; Object.keys(cnt).sort(byKey).forEach(k => { for(let i = 0; i < cnt[k]; i++) keys.push(k); });
  return monoOf(keys);
}
/* the sum of fractions over their lowest common denominator, in simplest form */
function fSum(fs, signs){
  const L = lcmM(fs.map(f => f.d));
  let top = [];
  fs.forEach((f, i) => { const k = simplest(L, f.d).f.n[0]; top = top.concat(f.n.map(m => { const t = mMul(m, k); return signs && signs[i] < 0 ? mNeg(t) : t; })); });
  top = pNorm(top);
  if(top.length === 1) return simplest(top[0], L).f;
  return FR(top, L);
}
/* simplest form: no factor on top (of every term) also underneath, a positive bottom, like terms collected */
function isSimplest(f){
  if(f.d.c < 0) return false;
  const n = pNorm(f.n); if(n.length !== f.n.length) return false;
  if(n.length === 1) return !pairUp(factorsOf(Mo(Math.abs(n[0].c), n[0].e)), factorsOf(f.d)).pairs.length;
  const h = n.slice(1).reduce((a, m) => hcfM(a, m), n[0]);
  return !pairUp(factorsOf(h), factorsOf(f.d)).pairs.length;
}

/* ---------------- reading what is typed: 2a, −3x^2y, 9x − 2, b², (x + 1) ---------------- */
const PARSE_MSG = { chars:"Use numbers, letters, ^ for an index, + and −.", x2:"Type an index with ^, like x^2 (or x²), not x2.",
  pow:"Put a number after ^ for the index.", gap:"Something is missing: check the + and − signs.", empty:"Type your answer first.", order:"Put the number in front: 3x, not x3." };
function readPoly(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(ch => SUPD.indexOf(ch)).join(""));
  if(!s) return { err:"empty" };
  if(/^\(.*\)$/.test(s) && !/\).*\(/.test(s.slice(1, -1))) s = s.slice(1, -1);
  if(/[^0-9a-z^+\-]/.test(s)) return { err:"chars" };
  let i = 0, rep = false; const ms = [];
  while(i < s.length){
    let sg = 1;
    if(s[i] === "+" || s[i] === "-"){ sg = s[i] === "-" ? -1 : 1; i++; } else if(ms.length) return { err:"gap" };
    const st = i; let c = null;
    while(i < s.length && /[0-9]/.test(s[i])) i++;
    if(i > st) c = Number(s.slice(st, i));
    const e = {};
    while(i < s.length && /[a-z]/.test(s[i])){
      const l = s[i++]; let p = 1;
      if(s[i] === "^"){ i++; const s2 = i; while(i < s.length && /[0-9]/.test(s[i])) i++; if(i === s2) return { err:"pow" }; p = Number(s.slice(s2, i)); }
      else if(/[0-9]/.test(s[i] || "")) return { err:"x2" };
      if(e[l]) rep = true;
      e[l] = (e[l] || 0) + p;
    }
    if(s[i] === "^") return { err:"pow" };
    if(i === st) return { err:"gap" };
    ms.push(Mo(sg * (c == null ? 1 : c), e));
  }
  if(!ms.length) return { err:"empty" };
  return { ms, rep };
}
const empty = s => String(s == null ? "" : s).trim() === "";

/* =====================================================================
   THE WORKED SOLUTION, line by line, as tokens (a token can become a box)
   A line is { lead, parts:[ {h} | {fr:[rowTokens, rowTokens]} ] }; a token is { h, box:Mo? }.
   ===================================================================== */
const TMS = `<span class="tms">×</span>`;
const tk = (h, box) => ({ h, box:box || null });
const keyMo = k => k === "-1" ? Mo(-1) : isLet(k) ? Mo(1, { [k]:1 }) : Mo(Number(k));
function rowTok(keys, ids){ if(!keys.length) return [tk("1")]; const out = []; keys.forEach((k, i) => { if(i) out.push(tk(TMS)); out.push(Object.assign(tk(fH(k), k === "-1" ? null : keyMo(k)), { id:ids ? ids[i] : null })); }); return out; }
const opT = o => tk(`<span class="op">${o}</span>`);
function simpLinesT(R, top, bot){
  /* the factors (pairs struck once settled), then what's left ÷ the HCF */
  const pid = new Set(R.P.pairs.flatMap(p => [R.top[p[0]].id, R.bot[p[1]].id]));
  const L = [];
  L.push({ kind:"factors", parts:[{ fr:[rowTok(top.map(t => t.key), top.map(t => t.id)), rowTok(bot.map(t => t.key), bot.map(t => t.id))] }], pid });
  if(R.pairs){
    const lt = R.tl.map(t => t.key), lb = R.bl.map(t => t.key);
    const parts = [lb.length ? { fr:[rowTok(lt), rowTok(lb)] } : { h:rowTok(lt) }];
    parts.push({ hcf:true, h:[tk(`<span class="mk cG">÷ `), tk(mH(R.hcf), R.hcf.c > 0 ? R.hcf : null), tk(`</span>`)] });
    L.push({ kind:"left", parts });
  }
  return L;
}
/* every line of the worked solution for a question (the answer line last, never a box) */
function workLinesT(q, R){
  const L = [];
  if(q.tab === 2){
    const g = R.g2;
    if(q.op === "÷") L.push({ kind:"flip", parts:[{ h:[tk(fracH(q.f1)), opT("×")] }, { fr:[[tk(mH(g.n[0]), g.n[0])], [tk(mH(g.d), g.d)]] }] });
    L.push({ kind:"one", parts:[{ fr:[[tk(mH(q.f1.n[0]), q.f1.n[0]), tk(TMS), tk(mH(g.n[0]), g.n[0])], [tk(mH(q.f1.d), q.f1.d), tk(TMS), tk(mH(g.d), g.d)]] }] });
  }
  if(q.tab === 1 || q.tab === 2) simpLinesT(R, R.top, R.bot).forEach(x => L.push(x));
  if(q.tab === 3){
    if(!R.same){
      const ren = (f, k, c) => isOne(k) ? [{ h:[tk(fracH(f))] }] : [{ fr:[[tk(mH(f.n[0])), tk(TMS), tk(`<span class="${c}">${mH(k)}</span>`, k)], [tk(mH(f.d)), tk(TMS), tk(`<span class="${c}">${mH(k)}</span>`)]] }];
      L.push({ kind:"ren", parts:ren(q.f1, R.k1, "c1").concat([{ h:[opT(q.op)] }], ren(q.f2, R.k2, "c2")) });
      L.push({ kind:"renamed", parts:[{ fr:[[tk(mH(R.N1), R.N1)], [tk(mH(R.L), R.L)]] }, { h:[opT(q.op)] }, { fr:[[tk(mH(R.N2), R.N2)], [tk(mH(R.L), R.L)]] }] });
    }
    const sg2 = q.op === "−" ? mNeg(R.N2) : R.N2;
    L.push({ kind:"add", parts:[{ fr:[[tk(polyH([R.N1, sg2]))], [tk(mH(R.L))]] }] });
    if(R.sum.length === 1){
      L.push({ kind:"sum", parts:[{ fr:[[tk(mH(R.sum[0]), R.sum[0])], [tk(mH(R.L), R.L)]] }] });
      if(R.pairs) simpLinesT(R, R.top, R.bot).forEach(x => L.push(x));
    }
  }
  L.push({ kind:"ans", parts:[{ h:[tk(fracH(R.ans))] }] });
  return L;
}
/* a line as HTML; chosen boxes become @F#@ in order */
function lineHT(ln, boxes, fields, struck){
  const row = toks => toks.map(t => {
    if(t.box && boxes && boxes.has(t)){ fields.push({ t:"mono", ans:t.box, wrongs:[] }); return `@F${fields.length - 1}@`; }
    const cut = struck && t.id && ln.pid && ln.pid.has(t.id);
    return cut ? `<span class="fx cut">${t.h}</span>` : t.h;
  }).join("");
  return ln.parts.map(p => p.fr ? hf(row(p.fr[0]), row(p.fr[1])) : row(p.h)).join("");
}
function solH(q, R){
  const L = workLinesT(q, R);
  /* drop a line that only repeats the one before (the sum line when there was nothing to add up) */
  const out = [`<span class="nw">${qH(q)}</span>`]; let prev = "";
  L.forEach(ln => { const h = lineHT(ln, null, [], true); if(h !== prev) out.push(`<span class="nw">${h}</span>`); prev = h; });
  return `<span class="sol">${out.join(`<span class="eqS">=</span>`)}</span>`;
}

/* =====================================================================
   THE USUAL MISTAKES — each a different value, with its own message
   ===================================================================== */
function simpSlips(N, D, ans){
  const out = [];
  const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
  const a = ans.n[0], ls = [...new Set(letOf(N).concat(letOf(D)))].sort();
  /* the top cancels completely: "it's 2x" */
  if(isOne(Mo(Math.abs(a.c), a.e)) && !isOne(ans.d)) add(FR(a.c < 0 ? mNeg(ans.d) : ans.d), `The top didn't disappear: every factor on top was in a pair, and each pair is 1. So 1 is left on top.`);
  /* leftovers put on the wrong side: every index difference on top */
  if(ls.some(l => (N.e[l] || 0) < (D.e[l] || 0))){
    const e = {}; ls.forEach(l => { e[l] = Math.abs((N.e[l] || 0) - (D.e[l] || 0)); });
    const l0 = ls.find(l => (N.e[l] || 0) < (D.e[l] || 0));
    add(FR(Mo(a.c, e), Mo(ans.d.c)), `The ${LV(l0)}s left over stay underneath: there were more of them on the bottom, so that's where the leftovers are.`);
  }
  /* indices divided, not the pairs taken away */
  ls.forEach(l => { const t = N.e[l], b = D.e[l]; if(t && b >= 2 && t % b === 0 && t / b !== t - b){ const e = Object.assign({}, a.e); e[l] = t / b; add(FR(Mo(a.c, e), ans.d), `${LV(l)}${supH(t)} over ${LV(l)}${supH(b)} isn't ${LV(l)}${supH(t / b)}: the indices aren't divided. ${cap(word(b))} pairs come out, and ${t} − ${b} = ${t - b} factors of ${LV(l)} are left.`); } });
  /* indices added */
  ls.forEach(l => { const t = N.e[l], b = D.e[l]; if(t && b){ const e = Object.assign({}, a.e); const dd = Object.assign({}, ans.d.e); delete dd[l]; e[l] = t + b; add(FR(Mo(a.c, e), Mo(ans.d.c, dd)), `Dividing doesn't add the indices: each ${LV(l)} on top pairs with one underneath, and a pair is 1.`); } });
  /* the numbers the wrong way up (12/18 written as 3/2) */
  if(Math.abs(a.c) !== Math.abs(ans.d.c)) add(FR(Mo(Math.sign(a.c) * ans.d.c, a.e), Mo(Math.abs(a.c), ans.d.e)), `Check the numbers: what's left of ${minus(N.c)} stays on top, and what's left of ${D.c} stays underneath.`);
  /* the numbers left out */
  if(Math.abs(a.c) !== 1 || ans.d.c !== 1) add(FR(Mo(Math.sign(a.c), a.e), Mo(1, ans.d.e)), `The pronumerals are right, but the numbers are factors too: ${minus(N.c)} over ${D.c} simplifies as well.`);
  return out;
}
function slipsOfQ(q, R){
  const ans = R.ans;
  if(q.tab === 1) return simpSlips(q.f.n[0], q.f.d, ans);
  if(q.tab === 2){
    const out = [];
    const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
    if(q.op === "÷"){
      add(fMul(q.f1, q.f2), `Dividing by a fraction means multiplying by it turned over: ÷ ${fracH(q.f2)} is × ${fracH(R.g2)}.`);
      const f1r = fFlip(q.f1); if(f1r) add(fMul(f1r, R.g2), `Only the fraction you divide by is turned over (the second one), not the first.`);
      if(f1r) add(fMul(f1r, q.f2), `Turn over the second fraction (the one you divide by), not the first.`);
    }
    simpSlips(R.N, R.D, ans).forEach(o => add(o.f, o.msg));
    return out;
  }
  const out = [];
  const add = (f, msg) => { if(f && f.n.length && f.n.every(m => m.c) && f.d.c && !fEq(f, ans) && !out.some(o => fEq(o.f, f))) out.push({ f, msg }); };
  const s2 = q.op === "−" ? -1 : 1;
  /* tops not renamed */
  if(!R.same){ const top = addM(q.f1.n[0], s2 < 0 ? mNeg(q.f2.n[0]) : q.f2.n[0]); if(top.length) add(top.length === 1 ? simplest(top[0], R.L).f : FR(top, R.L), `Renaming changes the bottom AND the top: each fraction is multiplied by what its bottom is missing, on the top as well, so its value doesn't change.`); }
  /* tops and bottoms both added */
  const db = addM(q.f1.d, s2 < 0 ? mNeg(q.f2.d) : q.f2.d), nt = addM(q.f1.n[0], s2 < 0 ? mNeg(q.f2.n[0]) : q.f2.n[0]);
  if(db.length === 1 && nt.length && db[0].c !== 0) add(nt.length === 1 ? simplest(nt[0], db[0]).f : FR(nt, db[0]), `The bottoms aren't ${q.op === "+" ? "added" : "subtracted"}: the fractions need the same bottom first, and then only the tops are ${q.op === "+" ? "added" : "subtracted"}.`);
  /* the second top added instead of taken away (or the other way) */
  const wrongS = fSum([FR(R.N1, R.L), FR(R.N2, R.L)], [1, -s2]);
  add(wrongS, q.op === "−" ? `The second top is taken away: ${mH(R.N1)} − ${mH(R.N2)}, not +.` : `The tops are added: ${mH(R.N1)} + ${mH(R.N2)}.`);
  /* a renamed top multiplied by the number only */
  [[q.f1, R.k1, 1], [q.f2, R.k2, 2]].forEach(([f, k, i]) => {
    if(isOne(k) || !letOf(k).length) return;
    const kn = Mo(k.c), n1 = i === 1 ? mMul(q.f1.n[0], kn) : R.N1, n2 = i === 2 ? mMul(q.f2.n[0], kn) : R.N2;
    add(fSum([FR(n1, R.L), FR(n2, R.L)], [1, s2]), `${fracH(f)} needs ${mH(k)} on the bottom, so its top is multiplied by ${mH(k)} too: the pronumeral as well as the number.`);
  });
  if(R.sum.length === 1) simpSlips(R.sum[0], R.L, ans).forEach(o => add(o.f, o.msg));
  return out;
}

  /* =====================================================================
     THE WORKSHEET'S OWN: words, levels, the question generators, the questions, the figures
     ===================================================================== */
  const MINUS = "−";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const minus = n => n < 0 ? MINUS + Math.abs(n) : String(n);
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const EQ = `<span class="eqS">=</span>`;
  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }

  /* the levels (the quizzes' SETS): Sweet one pronumeral and everything positive, Mild two pronumerals,
     Medium negatives and indices to 5, Spicy indices to 8. "Only x and y" keeps every question in x (and y). */
  const SETS = { sweet:{ neg:false, maxE:4, letters:"xy" }, mild:{ neg:false, maxE:4, letters:"mix" }, medium:{ neg:true, maxE:5, letters:"mix" }, spicy:{ neg:true, maxE:8, letters:"mix" } };
  const OPS = ["simp", "md", "as"];
  let OPTS = { letters:"mix", kinds:OPS.slice() };
  const setOf = lv => Object.assign({}, SETS[lv], OPTS.letters === "xy" ? { letters:"xy" } : {});
  /* the operations a mixed section deals: the ticked ones, in turn (only: the ones this section can ask) */
  function opAt(o, i, only){
    let k = o.kinds && o.kinds.length ? o.kinds : OPS;
    if(only){ const k2 = k.filter(x => only.includes(x)); k = k2.length ? k2 : only; }
    return k[i % k.length];
  }

  /* a question from one of the tool's generators: it fits the tool's board (okQ), passes the test, and is new on this paper */
  function findQ(gen, ok, used){
    for(let pass = 0; pass < 2; pass++){
      for(let t = 0; t < 900; t++){
        const q = gen(); if(!q) continue;
        const c = okQ(q); if(!c.ok) continue;
        const key = qText(q); if(pass === 0 && used && used.has(key)) continue;
        if(ok && !ok(q, c.R)) continue;
        if(used) used.add(key);
        return q;
      }
    }
    throw new Error("no question");
  }
  const allE = q => (q.tab === 1 ? [q.f] : [q.f1, q.f2]).flatMap(f => f.n.concat([f.d])).flatMap(m => Object.values(m.e));
  const hasNeg = q => (q.tab === 1 ? [q.f] : [q.f1, q.f2]).some(f => f.n.concat([f.d]).some(m => m.c < 0));
  const F1 = { /* simplify: what's left, and where */
    top:(q, R) => !R.bl.length && R.tl.some(t => isLet(t.key)),
    bot:(q, R) => R.tl.length > 0 && !R.tl.some(t => isLet(t.key)) && R.bl.some(t => isLet(t.key)),
    one:(q, R) => !R.tl.length && R.bl.length > 0,
    both:(q, R) => R.tl.some(t => isLet(t.key)) && R.bl.some(t => isLet(t.key)),
    pos:q => !hasNeg(q),
    negTop:q => q.f.n[0].c < 0 && q.f.d.c > 0,
    negBoth:q => q.f.n[0].c < 0 && q.f.d.c < 0,
    big:q => Math.max(...allE(q)) >= 5
  };
  const all = (...fs) => (q, R) => fs.every(f => !f || f(q, R));
  const pos = q => !hasNeg(q), neg = q => hasNeg(q);
  const S1 = (lv, kind, ok, used) => findQ(() => gen1(setOf(lv), kind), ok, used);
  const S3 = (lv, kind, ok, used) => findQ(() => gen3(setOf(lv), kind), ok, used);

  /* multiplying and dividing: each fraction already simplest, the pairs across the two (a top in one, a bottom in the other) */
  const TWO_L = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]];
  const oneLet = lv => setOf(lv).letters === "xy" || lv === "sweet" ? "x" : pick(["x", "a", "m", "p", "t", "n"]);
  const twoLet = lv => setOf(lv).letters === "xy" ? ["x", "y"] : pick(TWO_L);
  function genMD(lv, op, nLet){
    const E = lv === "spicy" ? 5 : lv === "medium" ? 4 : 3, e = () => rnd(1, E);
    const g1 = pick([1, 2, 3, 4, 5, 6]), g2 = pick([1, 2, 3, 4, 5]);
    const A = g1 * pick([1, 1, 2, 3, 5]), D = g1 * pick([1, 2, 3, 4, 5, 7]), C = g2 * pick([1, 1, 2, 3, 5, 7]), B = g2 * pick([1, 2, 3, 4, 5]);
    if(gcd(A, B) !== 1 || gcd(C, D) !== 1 || A * C > 60 || B * D > 60) return null;
    const sA = SETS[lv].neg && Math.random() < .35 ? -1 : 1, sC = SETS[lv].neg && Math.random() < .25 ? -1 : 1;
    let f1, g;
    if(nLet === 1){
      const l = oneLet(lv);
      if(Math.random() < .5){ f1 = FR(Mo(sA * A, { [l]:e() }), Mo(B)); g = FR(Mo(sC * C), Mo(D, { [l]:e() })); }
      else { f1 = FR(Mo(sA * A), Mo(B, { [l]:e() })); g = FR(Mo(sC * C, { [l]:e() }), Mo(D)); }
    } else {
      const [u, w] = twoLet(lv);
      f1 = FR(Mo(sA * A, { [u]:e() }), Mo(B, { [w]:e() })); g = FR(Mo(sC * C, { [w]:e() }), Mo(D, { [u]:e() }));
      if(Math.random() < .3){ f1 = FR(Mo(sA * A, { [u]:e(), [w]:rnd(1, 2) }), Mo(B)); g = FR(Mo(sC * C), Mo(D, { [u]:e(), [w]:rnd(1, 3) })); }
    }
    return { tab:2, kind:op === "÷" ? "div" : "mul", op, f1, f2:op === "÷" ? FR(g.d, g.n[0]) : g };
  }
  const M2 = (lv, op, nLet, ok, used) => findQ(() => genMD(lv, op, nLet), ok, used);
  /* simplifying with big indices: two pronumerals, indices up to 6 or 7 */
  function genBig(lv){
    const [u, w] = twoLet(lv), [a, b] = coefPair([1, 2, 3, 4], [1, 2, 3, 5], 40);
    const E = lv === "spicy" ? 7 : 6, ex = () => rnd(0, E);
    const s1 = SETS[lv].neg && Math.random() < .3 ? -1 : 1;
    return { tab:1, kind:"two", f:FR(Mo(s1 * a, { [u]:ex(), [w]:ex() }), Mo(b, { [u]:ex(), [w]:ex() })) };
  }
  const BIG = (lv, ok, used) => findQ(() => genBig(lv), (q, R) => F1.big(q) && lettersOf(q).length === 2 && letOf(q.f.d).length && letOf(q.f.n[0]).length && (!ok || ok(q, R)), used);
  /* the hardest adds (Spicy): two pronumerals and powers underneath */
  function genHard(lv){
    const [a, b] = twoLet(lv);
    const c1 = pick([4, 6, 8, 9, 10, 12]), c2 = pick([4, 6, 8, 9, 10, 12, 15]);
    return { tab:3, kind:"hard", op:pick(["+", "−"]), f1:FR(Mo(rnd(1, 7)), Mo(c1, { [a]:rnd(1, 2), [b]:1 })), f2:FR(Mo(rnd(1, 7)), Mo(c2, { [a]:1, [b]:rnd(2, 3) })) };
  }
  const HARD = (lv, ok, used) => findQ(() => genHard(lv), ok, used);

  /* ---------------------------------------------------------- one question of an operation at a level
     o.noNum: no numbers-only fraction (12/18); o.notSame: adding with different bottoms */
  function qOf(op, lv, i, used, o){
    o = o || {};
    const r = i % 4;
    if(op === "simp"){
      if(lv === "sweet") return !o.noNum && r === 0 ? S1(lv, "num", F1.pos, used) : S1(lv, "one", all(F1.pos, [F1.top, F1.bot, F1.one, F1.top][r]), used);
      if(lv === "mild") return S1(lv, "two", all(F1.pos, [F1.both, F1.top, F1.one, F1.bot][r]), used);
      if(lv === "medium") return [() => S1(lv, "two", F1.negTop, used), () => S1(lv, "one", F1.negBoth, used), () => S1(lv, "two", F1.both, used), () => BIG(lv, null, used)][r]();
      return [() => BIG(lv, F1.both, used), () => S1(lv, "two", all(F1.negTop, F1.both), used), () => BIG(lv, null, used), () => S1(lv, "one", all(F1.big, F1.bot), used)][r]();
    }
    if(op === "md"){
      const x = i % 2 ? "÷" : "×";
      if(lv === "sweet") return M2(lv, x, 1, pos, used);
      if(lv === "mild") return M2(lv, x, r === 3 ? 1 : 2, pos, used);
      if(lv === "medium") return M2(lv, x, 2, r < 2 ? neg : null, used);
      return M2(lv, x, 2, r === 0 ? neg : null, used);
    }
    const plus = q => q.op === "+", sub = q => q.op === "−", one = (q, R) => R.sum.length === 1, two = (q, R) => R.sum.length === 2;
    if(lv === "sweet") return [() => S3(lv, "nums", all(plus, one), used), () => o.notSame ? S3(lv, "nums", all(sub, one), used) : S3(lv, "same", null, used),
      () => S3(lv, "nums", all(sub, one), used), () => S3(lv, "nums", one, used)][r]();
    if(lv === "mild") return [() => S3(lv, "pows", plus, used), () => S3(lv, "nums", sub, used), () => S3(lv, "pows", sub, used),
      () => S3(lv, "nums", (q, R) => Object.values(R.L.e).some(v => v > 1), used)][r]();
    if(lv === "medium") return [() => S3(lv, "lets", plus, used), () => S3(lv, "lets", sub, used), () => S3(lv, "pows", two, used), () => S3(lv, "lets", null, used)][r]();
    return [() => HARD(lv, null, used), () => HARD(lv, sub, used), () => S3(lv, "lets", null, used), () => HARD(lv, plus, used)][r]();
  }

  /* ---------------------------------------------------------- the sections' questions */
  /* A: the factor tiles (simplify, or multiply and divide as one fraction) */
  function qTiles(lv, i, o, used){
    const op = opAt(o, i, ["simp", "md"]), q = qOf(op, lv, i, used);
    return { kind:"tiles", op, q, R:derive(q) };
  }
  /* B, D, F: the expression, with its scaffold (the card decides how much) */
  const qEx = op => (lv, i, o, used) => { const q = qOf(op, lv, i, used); return { kind:"ex", op, q, R:derive(q) }; };
  /* M: fluency */
  function qFlu(lv, i, o, used){ const op = opAt(o, i), q = qOf(op, lv, Math.floor(i / Math.max(1, o.kinds.length)), used, { noNum:i > 0 }); return { kind:"flu", op, q, R:derive(q) }; }

  /* C: the index law, seen as pairs. A box for each missing index (Spicy: in the question). */
  function qIdx(lv, i, o, used){
    const L = LVI[lv];
    for(let t = 0; t < 300; t++){
      let f, boxQ = null;
      if(L <= 1){
        const l = oneLet(lv);
        let a = rnd(4, 9), b = rnd(2, a - 2);
        if(a / b === a - b) continue;
        if(L === 1) [a, b] = [b, a];
        let cn = 1, cd = 1;
        if(i % 2 === 1){ const k = pick([2, 3, 4, 5]); if(L === 0){ cd = pick([2, 3, 4, 5]); cn = cd * k; } else { [cn, cd] = coefPair([2, 3, 4], [1, 2, 3, 5], 30); } }
        f = FR(Mo(cn, { [l]:a }), Mo(cd, { [l]:b }));
      } else {
        const [u, w] = twoLet(lv), E = L === 3 ? 9 : 7;
        const p = rnd(3, E), s = rnd(1, p - 2), r = rnd(1, 3), q2 = rnd(r + 2, E);
        let cn = 1, cd = 1;
        if(i % 2 === 1) [cn, cd] = coefPair([2, 3, 4, 5], [1, 2, 3, 5], 40);
        f = FR(Mo(cn, { [u]:p, [w]:r }), Mo(cd, { [u]:s, [w]:q2 }));
        if(L === 3) boxQ = i % 2 ? { side:"n", l:u } : { side:"d", l:u };
      }
      const ans = simplest(f.n[0], f.d).f;
      const key = fracStr(f) + "|idx"; if(used.has(key)) continue;
      /* every boxed index is at least 2 */
      if(!boxQ && letOf(ans.n[0]).concat(letOf(ans.d)).some(l => (ans.n[0].e[l] || ans.d.e[l]) < 2)) continue;
      used.add(key);
      return { kind:"idx", f, ans, boxQ };
    }
    return { kind:"idx", f:FR(Mo(1, { x:7 }), Mo(1, { x:3 })), ans:FR(Mo(1, { x:4 })), boxQ:null };
  }

  /* E: the lowest common denominator, then renaming */
  function qLcd(lv, i, o, used){ const q = qOf("as", lv, i, used, { notSame:true }); return { kind:"lcd", q, R:derive(q) }; }

  /* G: fill the working — missing values in a worked solution (one a line, never the answer line) */
  function qWork(lv, i, o, used){
    const op = opAt(o, i), q = qOf(op, lv, Math.floor(i / Math.max(1, o.kinds.length)) + i, used, { noNum:true, notSame:true });
    const R = derive(q), L = workLinesT(q, R), n = [1, 2, 2, 3][LVI[lv]];
    const lastH = lineHT(L[L.length - 1], null, [], false);
    const keep = L.filter((ln, a) => a === 0 || lineHT(ln, null, [], false) !== lineHT(L[a - 1], null, [], false));
    const body = keep.filter(ln => ln.kind !== "ans" && lineHT(ln, null, [], false) !== lastH);
    const cands = [];
    body.forEach(ln => { ln.parts.filter(p => !p.hcf).flatMap(p => p.fr ? p.fr[0].concat(p.fr[1]) : p.h).forEach(t => { if(t.box && !(Math.abs(t.box.c) === 1 && !letOf(t.box).length)) cands.push({ ln, t }); }); });
    const chosen = new Set(), lines = new Set();
    shuffle(cands).forEach(c => { if(chosen.size >= n || lines.has(c.ln)) return; chosen.add(c.t); lines.add(c.ln); });
    return { kind:"work", op, q, R, lines:keep, chosen };
  }

  /* H: true for every value (Spicy: a wrong answer someone checked with the one value where it works) */
  const VALS = [2, 3, -1, 4, -2, 5];
  function combos(ls, vals){ let out = [{}]; ls.forEach(l => { const nx = []; out.forEach(V => vals.forEach(v => nx.push(Object.assign({}, V, { [l]:v })))); out = nx; }); return out; }
  const small = r => !!r && bAbs(r.p) < 5000n && r.q <= 144n;
  function zeroLetters(q){
    const fs = q.tab === 1 ? [q.f] : [q.f1, q.f2];
    const ls = new Set(fs.flatMap(f => letOf(f.d)));
    if(q.tab === 2 && q.op === "÷") letOf(q.f2.n[0]).forEach(l => ls.add(l));
    return [...ls].sort();
  }
  function qValue(lv, i, o, used){
    const op = opAt(o, i);
    if(LVI[lv] === 3){
      for(let t = 0; t < 40; t++){
        const q = qOf(op, lv, i + t, used, { noNum:true }), R = derive(q), ls = lettersOf(q), cs = combos(ls, [1, -1, 2, 3, -2]);
        for(const s of slipsOfQ(q, R)){
          const agree = V => { const a = qVal(q, V), b = fracVal(s.f, V); return !noValWhy(q, V) && a && b && a.p !== 0n && rEq(a, b) && small(a); };
          const V0 = cs.find(agree);
          if(!V0) continue;
          const tests = shuffle(cs.filter(V => { const a = qVal(q, V), b = fracVal(s.f, V); return !noValWhy(q, V) && a && b && !rEq(a, b) && small(a) && small(b); })).slice(0, 2);
          if(tests.length < 2) continue;
          return { kind:"value", op, q, R, slip:s, V0, tests, who:person(used) };
        }
      }
    }
    for(let t = 0; t < 60; t++){
      const q = qOf(op, lv, i + t, used, { noNum:true }), R = derive(q), ls = lettersOf(q);
      const sets = shuffle(combos(ls, VALS)).filter(V => !noValWhy(q, V) && small(qVal(q, V)) && (ls.length < 2 || V[ls[0]] !== V[ls[1]])).slice(0, 3);
      if(sets.length < 3) continue;
      return { kind:"value", op, q, R, sets, zero:zeroLetters(q) };
    }
    throw new Error("no value question");
  }

  /* I: work backwards — the missing top or bottom (simplify), the missing fraction (× ÷ + −) */
  function qBack(lv, i, o, used){
    const op = opAt(o, i), L = LVI[lv];
    let q;
    if(op === "simp") q = L === 0 ? S1(lv, "one", all(F1.top, F1.pos), used) : L === 1 ? S1(lv, "two", all(F1.both, F1.pos), used) : L === 2 ? S1(lv, "two", F1.both, used) : BIG(lv, F1.both, used);
    else if(op === "md") q = M2(lv, L === 0 ? "×" : i % 2 ? "÷" : "×", L === 0 ? 1 : 2, pos, used);
    else q = L === 0 ? S3(lv, "nums", (qq, R) => qq.op === "+" && R.sum.length === 1, used) : L === 1 ? S3(lv, "pows", null, used) : L === 2 ? S3(lv, "lets", null, used) : HARD(lv, null, used);
    return { kind:"back", op, q, R:derive(q), miss:Math.floor(i / Math.max(1, o.kinds.length)) % 2 ? "bot" : "top" };
  }

  /* J: worded questions — write the expression, simplify it, then put numbers in */
  const CTX = { simp:["length", "tank", "speed"], md:["area", "cut"], as:["walk", "taps", "flour"] };
  function qContext(lv, i, o, used){
    const op = opAt(o, i), ks = CTX[op], kind = ks[Math.floor(i / Math.max(1, o.kinds.length)) % ks.length], L = LVI[lv];
    for(let t = 0; t < 80; t++){
      let q;
      if(kind === "length" || kind === "tank") q = S1(lv, kind === "tank" || L === 0 ? "one" : "two", (qq, R) => F1.top(qq, R) && pos(qq) && qq.f.n[0].c > qq.f.d.c, used);
      else if(kind === "speed") q = S1(lv, L === 0 ? "one" : "two", (qq, R) => (L === 0 ? F1.top : F1.both)(qq, R) && pos(qq), used);
      else if(kind === "area") q = M2(lv, "×", L === 0 ? 1 : 2, pos, used);
      else if(kind === "cut") q = M2(lv, "÷", L === 0 ? 1 : 2, pos, used);
      else if(kind === "walk") q = S3(lv, L >= 2 ? "pows" : "nums", qq => qq.op === "+", used);
      else if(kind === "taps") q = S3(lv, "nums", (qq, R) => qq.op === "+" && R.sum.length === 1 && qq.f1.n[0].c === 1 && qq.f2.n[0].c === 1, used);
      else q = S3(lv, L >= 2 ? "lets" : "nums", qq => qq.op === "−", used);
      const R = derive(q), ls = lettersOf(q);
      /* the numbers to put in: positive, the answer positive, whole if it can be */
      const cs = combos(ls, [2, 3, 4, 5, 6, 10]).filter(V => !noValWhy(q, V) && small(qVal(q, V)) && qVal(q, V).p > 0n && ls.every(l => (q.tab === 1 ? [q.f] : [q.f1, q.f2]).every(f => monoVal(f.d, V) > 0n && f.n.every(m => monoVal(m, V) > 0n))));
      if(!cs.length) continue;
      const whole = cs.filter(V => qVal(q, V).q === 1n && (ls.length < 2 || V[ls[0]] !== V[ls[1]]));
      const V = pick(whole.length ? whole : cs);
      return { kind:"ctx", op, ctx:kind, q, R, V, who:person(used) };
    }
    throw new Error("no context");
  }

  /* K: spot the mistake — a worked answer with one classic slip (each slip has its own message) */
  const RE = { side:/stay underneath/, top:/didn't disappear/, divide:/aren't divided/, add:/doesn't add/, noflip:/turned over:/, first:/Only the fraction|not the first/,
    bottoms:/AND the top/, both:/aren't (added|subtracted)/, sign:/is taken away|are added:/, nums:/numbers are factors|Check the numbers/, onlyNum:/pronumeral as well/ };
  const MIS = {
    simp:[[RE.top, RE.side], [RE.side, RE.top, RE.add], [RE.top, RE.side, RE.nums], [RE.divide, RE.add, RE.side]],
    md:[[RE.side, RE.top, RE.nums], [RE.noflip, RE.side], [RE.side, RE.noflip, RE.top], [RE.noflip, RE.first, RE.side]],
    as:[[RE.both, RE.bottoms], [RE.bottoms, RE.both], [RE.sign, RE.onlyNum, RE.bottoms], [RE.sign, RE.onlyNum, RE.bottoms]]
  };
  function qMis(lv, i, o, used){
    const op = opAt(o, i), L = LVI[lv], j = Math.floor(i / Math.max(1, o.kinds.length));
    /* a factor divided out of a sum (Medium and Spicy, adding) */
    if(op === "as" && L >= 2 && j % 2 === 1){
      const q = S3(lv, "lets", (qq, R) => R.sum.length === 2 && R.sum.some(m => letOf(m).some(l => letOf(R.L).includes(l))) && letOf(R.L).some(l => R.sum.some(m => m.e[l]) && !R.sum.every(m => m.e[l])), used);
      const R = derive(q), l = letOf(R.L).find(l2 => R.sum.some(m => m.e[l2]) && !R.sum.every(m => m.e[l2]));
      const top = R.sum.map(m => m.e[l] ? Mo(m.c, Object.assign({}, m.e, { [l]:m.e[l] - 1 })) : m), e = Object.assign({}, R.L.e, { [l]:R.L.e[l] - 1 });
      const fake = FR(top, Mo(R.L.c, e));
      return { kind:"mis", op, q, R, who:person(used), steps:[R.ans, fake],
        slip:{ f:fake, msg:`${LV(l)} isn't a factor of the whole top: it is in one term but not the other, so it can't be divided out. ${fracH(R.ans)} was already in simplest form.` } };
    }
    for(let t = 0; t < 60; t++){
      let q;
      if(op === "as" && L === 0) q = S3(lv, "same", qq => qq.op === "+", used);
      else if(op === "simp" && L === 3 && t < 30) q = S1(lv, "one", (qq, R) => RE.divide.test(slipsOfQ(qq, R).map(s => s.msg).join(" ")), used);
      else q = qOf(op, lv, i + t, used, { noNum:true, notSame:L >= 1 });
      const R = derive(q), sl = slipsOfQ(q, R);
      if(!sl.length) continue;
      const pref = MIS[op][L];
      let slip = null;
      for(const re of pref){ slip = sl.find(s => re.test(s.msg)); if(slip) break; }
      if(!slip && t < 40) continue;
      slip = slip || sl[0];
      return { kind:"mis", op, q, R, slip, steps:[slip.f], who:person(used) };
    }
    throw new Error("no mistake");
  }

  /* L: extra — the answer with negative indices; three fractions at once */
  function qExtra(lv, i, o, used){
    const L = LVI[lv];
    const negI = L <= 1 || (L === 2 && i % 2 === 0) || (L === 3 && i % 3 === 2);
    if(negI){
      const q = L === 0 ? S1(lv, "one", all(F1.pos, (qq, R) => R.bl.some(t => isLet(t.key)) && !R.tl.some(t => isLet(t.key))), used)
        : L === 1 ? S1(lv, "one", all(F1.pos, F1.bot, (qq, R) => R.ans.d.c > 1 || Math.abs(R.ans.n[0].c) > 1), used)
        : S1(lv, "two", all(F1.both, (qq, R) => Math.abs(R.ans.n[0].c) > 1 || R.ans.d.c > 1), used);
      return { kind:"neg", q, R:derive(q) };
    }
    const tab = L === 2 ? 2 : (i % 2 ? 3 : 2);
    return threeQ(lv, tab, used);
  }
  function threeQ(lv, tab, used){
    const [u, w] = twoLet(lv);
    const M = () => Mo(pick([1, 1, 2, 3, 4, 6]), { [u]:rnd(0, 3), [w]:rnd(0, 2) });
    for(let t = 0; t < 5000; t++){
      if(tab === 2){
        const f1 = FR(M(), M()), f2 = FR(M(), M()), f3 = FR(M(), M());
        if([f1, f2, f3].some(f => isOne(f.d) || pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length)) continue;
        const op2 = pick(["×", "÷"]), g3 = op2 === "÷" ? FR(f3.d, f3.n[0]) : f3;
        const N = mMul(mMul(f1.n[0], f2.n[0]), g3.n[0]), D = mMul(mMul(f1.d, f2.d), g3.d), ans = simplest(N, D).f;
        const key = fracStr(f1) + fracStr(f2) + op2 + fracStr(f3);
        if(used.has(key) || factorsOf(N).length > 13 || factorsOf(D).length > 13 || Math.abs(ans.n[0].c) > 30 || ans.d.c > 30 || (isOne(ans.d) && isOne(Mo(Math.abs(ans.n[0].c), ans.n[0].e)))) continue;
        used.add(key);
        return { kind:"three", tab, fs:[f1, f2, f3], ops:["×", op2], g3, N, D, ans };
      }
      const l = oneLet(lv === "sweet" ? "mild" : lv);
      const ds = [Mo(pick([1, 2, 3]), { [l]:1 }), Mo(pick([2, 3, 4, 6]), { [l]:pick([1, 2]) }), Mo(pick([2, 3, 4, 6]), { [l]:pick([1, 2]) })];
      const fs = ds.map(d => FR(Mo(rnd(1, 5)), d)), sg = [1, pick([1, -1]), pick([1, -1])];
      if(fs.some(f => pairUp(factorsOf(f.n[0]), factorsOf(f.d)).pairs.length) || new Set(ds.map(mStr)).size < 3) continue;
      const ans = fSum(fs, sg), key = fs.map(fracStr).join(sg.join(""));
      if(used.has(key) || !ans.n.length || ans.n.some(m => m.c === 0) || ans.n.length > 2 || Math.abs(ans.n[0].c) > 60 || !isSimplest(ans)) continue;
      used.add(key);
      return { kind:"three", tab, fs, ops:sg.slice(1).map(s => s < 0 ? "−" : "+"), sg, L:lcmM(ds), ans };
    }
    throw new Error("no three");
  }

  /* ---------------------------------------------------------- HTML pieces the cards share */
  /* an exact value (BigInt rational) as a number or a fraction */
  function ratH(r){
    if(!r) return "no value";
    const n = r.p < 0n ? -r.p : r.p, s = r.p < 0n ? MINUS : "";
    return r.q === 1n ? s + n : s + hf(String(n), String(r.q));
  }
  /* the worked solution, every line an equal: wrapped as an .eqn so the automated check evaluates every side */
  function chainH(q, R){ return `<span class="eqn">${solH(q, R).replace(/^<span class="sol">/, "<span class=\"sol\">")}</span>`; }
  /* a monomial with some of its indices boxed (boxes: a set of letters; key fills them) */
  function mHB(m, boxes, key){
    const ls = letOf(m), a = Math.abs(m.c);
    return (m.c < 0 ? MINUS : "") + (a === 1 && ls.length ? "" : a) + ls.map(l => LV(l) + (boxes && boxes.has(l) ? `<span class="pwB${key ? " k" : ""}">${key ? m.e[l] : ""}</span>` : supH(m.e[l]))).join("");
  }
  const fracHB = (f, bn, bd, key) => isOne(f.d) && !(bd && bd.size) ? mHB(f.n[0], bn, key) : hf(mHB(f.n[0], bn, key), mHB(f.d, bd, key));

  /* ---------------------------------------------------------- the factor tiles, in mm (the tool's colours; ink in black and white) */
  const n2 = v => String(Math.round(v * 100) / 100);
  const TPAL = { num:{ f:"#fde68a", s:"#d97706", t:"#92400e" }, neg:{ f:"#fce7f3", s:"#db2777", t:"#9d174d" },
    l0:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" }, l1:{ f:"#99f6e4", s:"#0d9488", t:"#134e4a" }, l2:{ f:"#bfdbfe", s:"#2563eb", t:"#1e3a8a" } };
  const tpal = (k, lets, bw) => bw ? { f:"#fff", s:"#111827", t:"#111827" } : k === "-1" ? TPAL.neg : isLet(k) ? (TPAL["l" + Math.min(2, Math.max(0, lets.indexOf(k)))] || TPAL.l2) : TPAL.num;
  const MFONT = `font-family="Cambria Math, 'STIX Two Math', 'Times New Roman', Georgia, serif"`;
  function tileSVG(x, y, s, k, lets, bw){
    if(k == null) return `<rect x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${n2(s)}" height="${n2(s)}" rx="${n2(s * .2)}" fill="#fff" stroke="#64748b" stroke-width=".3" stroke-dasharray="1 .8"/>`;
    const p = tpal(k, lets, bw), lab = k === "-1" ? "−1" : k, fz = s * (lab.length > 2 ? .4 : lab.length > 1 ? .5 : .6);
    return `<rect x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${n2(s)}" height="${n2(s)}" rx="${n2(s * .2)}" fill="${p.f}" stroke="${p.s}" stroke-width="${bw ? .3 : .35}"/>`
      + `<text x="${n2(x)}" y="${n2(y + s * .03)}" font-size="${n2(fz)}" fill="${p.t}" text-anchor="middle" dominant-baseline="central" ${MFONT} font-weight="600"${isLet(k) ? ' font-style="italic"' : ""}>${lab}</text>`;
  }
  /* a monomial as SVG text: letters italic, indices as superscript digits */
  const svgMono = m => mStr(m).replace(/([a-z])/g, '<tspan font-style="italic">$1</tspan>');
  /* A: the tops' factors over the bottoms' factors (× ÷: the two fractions as one, a × between them).
     show: "both" | "top" (the bottom row to fill) | "none" (both to fill). The key joins each pair and strikes it. */
  function pairSVG(q, R, o){
    const T = R.top.map(t => t.key), B = R.bot.map(t => t.key), lets = lettersOf(q);
    const sp = q.tab === 2 ? [factorsOf(q.f1.n[0]).length, factorsOf(q.f1.d).length] : [0, 0];
    const G = .22, GX = 1.05;
    const rowU = (n, s0) => n + Math.max(0, n - 1) * G + (s0 > 0 && s0 < n ? GX : 0);
    const U = Math.max(rowU(T.length, sp[0]), rowU(B.length, sp[1]), 1);
    const s = Math.min(o.s || 8, Math.max(4.4, ((o.maxW || 90) - 3) / (U + .5)));
    const W = (U + .5) * s + 2, yT = s / 2 + 1, yB = yT + s * 1.9, H = yB + s / 2 + 1, yBar = (yT + yB) / 2;
    const xs = (n, s0) => { const w = rowU(n, s0) * s, out = []; let x = W / 2 - w / 2 + s / 2; for(let i = 0; i < n; i++){ out.push(x); x += s * (1 + G); if(s0 > 0 && i === s0 - 1 && s0 < n) x += GX * s; } return out; };
    const xT = xs(T.length, sp[0]), xB = xs(B.length, sp[1]);
    const showT = o.key || o.show !== "none", showB = o.key || o.show === "both";
    let h = "";
    const bw2 = Math.max(rowU(T.length, sp[0]), rowU(B.length, sp[1])) * s + s * .5;
    h += `<line x1="${n2(W / 2 - bw2 / 2)}" y1="${n2(yBar)}" x2="${n2(W / 2 + bw2 / 2)}" y2="${n2(yBar)}" stroke="#111827" stroke-width=".55" stroke-linecap="round"/>`;
    const times = (xa, y) => `<text x="${n2(xa)}" y="${n2(y)}" font-size="${n2(s * .62)}" fill="#64748b" text-anchor="middle" dominant-baseline="central" ${MFONT}>×</text>`;
    if(sp[0] > 0 && sp[0] < T.length) h += times((xT[sp[0] - 1] + xT[sp[0]]) / 2, yT);
    if(sp[1] > 0 && sp[1] < B.length) h += times((xB[sp[1] - 1] + xB[sp[1]]) / 2, yB);
    if(o.key) R.P.pairs.forEach(([i, j]) => { h += `<line x1="${n2(xT[i])}" y1="${n2(yT + s / 2)}" x2="${n2(xB[j])}" y2="${n2(yB - s / 2)}" stroke="${o.bw ? "#111827" : "#16a34a"}" stroke-width=".5" stroke-linecap="round"/>`; });
    T.forEach((k, i) => { h += tileSVG(xT[i], yT, s, showT ? k : null, lets, o.bw); });
    B.forEach((k, j) => { h += tileSVG(xB[j], yB, s, showB ? k : null, lets, o.bw); });
    if(o.key){
      const cut = (x, y) => `<line x1="${n2(x - s * .4)}" y1="${n2(y + s * .4)}" x2="${n2(x + s * .4)}" y2="${n2(y - s * .4)}" stroke="${o.bw ? "#111827" : "#16a34a"}" stroke-width=".6" stroke-linecap="round"/>`;
      R.P.pairs.forEach(([i, j]) => { h += cut(xT[i], yT) + cut(xB[j], yB); });
    }
    return `<svg class="tiles" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${h}</svg>`;
  }
  /* E: the common denominator built from the bottoms, the tool's tray: a column for each factor it needs.
     Each bottom's tiles stand in the columns of their factors; the LCD row (to fill) has a tile in every column. */
  function lcdSVG(q, R, o){
    const lets = lettersOf(q), S = R.slots, n = S.length;
    const LW = 14, s = Math.min(7.4, Math.max(4.6, ((o.maxW || 90) - LW - 3) / (n + (n - 1) * .25))), G = s * .25;
    const W = LW + n * s + (n - 1) * G + 2, rowY = r => 1 + s / 2 + r * (s + 2.4) + (r === 2 ? 1.6 : 0), H = rowY(2) + s / 2 + 1;
    const x = j => LW + s / 2 + j * (s + G);
    let h = "";
    const lab = (r, t) => `<text x="${n2(LW - 2)}" y="${n2(rowY(r))}" font-size="4" fill="#111827" text-anchor="end" dominant-baseline="central" ${MFONT} font-weight="600">${t}</text>`;
    h += lab(0, svgMono(q.f1.d)) + lab(1, svgMono(q.f2.d));
    h += `<text x="${n2(LW - 2)}" y="${n2(rowY(2))}" font-size="3.1" fill="#334155" text-anchor="end" dominant-baseline="central" font-family="Inter, Arial, sans-serif" font-weight="800">LCD</text>`;
    const yl = (rowY(1) + rowY(2)) / 2;
    h += `<line x1="${n2(LW - 1)}" y1="${n2(yl)}" x2="${n2(W - 1)}" y2="${n2(yl)}" stroke="#94a3b8" stroke-width=".3" stroke-dasharray="1.2 .9"/>`;
    S.forEach((sl, j) => {
      if(sl.in1) h += tileSVG(x(j), rowY(0), s, sl.key, lets, o.bw);
      if(sl.in2) h += tileSVG(x(j), rowY(1), s, sl.key, lets, o.bw);
      h += tileSVG(x(j), rowY(2), s, o.key ? sl.key : null, lets, o.bw);
    });
    return `<svg class="tiles" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${h}</svg>`;
  }
