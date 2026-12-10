  /* =====================================================================
     INDEX LAWS — WORKSHEET CREATOR: the question bank (2026-12-10)
     MA5-IND-C-01 (and MA5-IND-P-01 for negative indices). Built beside the teaching tool
     (interactive-tools/stage-5/number/index-laws/) and its five Student Quizzes.

     THIS FILE IS ASSEMBLED. In order:
       1. small helpers (word, cap, listAnd, minus);
       2. the teaching tool's MATHS section, verbatim (tools/tool-shell/src/index-laws.html);
       3. fH, idxOf, arith and allNumbers from the tool's steps section, verbatim;
       4. the Student Quizzes' algebra, worked solution and slips (tools/index-laws-quiz/quiz-src.js,
          from ALGEBRA FOR THE QUIZ to the end of slipsOf), verbatim;
       5. the worksheet's own: levels, questions, the tile figures.
     Keep 2-4 in step with their sources. Every key equation is wrapped in <span class="eqn">: the
     automated check reads each side back as arithmetic and evaluates it at two sets of values.
     ===================================================================== */
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const minus = n => n < 0 ? "−" + Math.abs(n) : String(n);
  /* =====================================================================
     MATHS ("maths" section: the quiz and worksheet can cut from here)
     A term is { co, nb, b }: co a whole number in front, nb = { base:index } for
     numbers written as powers (2³), b = { letter:index } (an index may be 0 or negative).
     A question is a list of items joined by × or ÷: an item is a term, or a fraction
     { n, d }, to a power p (a power that isn't 1 is written with brackets).
     A factor is a key: a prime ("2", "3"…), a base number, or a letter. Each one is a tile.
     ===================================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const isLet = k => /^[a-z]$/.test(k);
  const isNum = k => /^\d+$/.test(k);
  const keyRank = k => isLet(k) ? 1000 + k.charCodeAt(0) : Number(k);
  const byKey = (a, b) => keyRank(a) - keyRank(b);
  function primes(n){ n = Math.abs(n); const out = []; for(let p = 2; p * p <= n; p++) while(n % p === 0){ out.push(p); n /= p; } if(n > 1) out.push(n); return out; }
  const Tm = (co, nb, b) => ({ co:co == null ? 1 : co, nb:Object.assign({}, nb || {}), b:Object.assign({}, b || {}) });
  const tL = t => Object.keys(t.b).sort(byKey);
  const tN = t => Object.keys(t.nb).sort(byKey);
  const IT = (t, p, op) => ({ t, p:p == null ? 1 : p, op:op || null });
  const IF = (n, d, p, op) => ({ f:{ n, d }, p:p == null ? 1 : p, op:op || null });
  const isBr = it => !!it.f || it.p !== 1;
  const isOneT = t => t.co === 1 && !tN(t).some(k => t.nb[k]) && !tL(t).some(k => t.b[k]);
  /* the factors a term gives with positive indices: the primes of the number in front, each base and letter as many times as its index */
  function posKeys(t){
    const out = [];
    primes(t.co).forEach(p => out.push(String(p)));
    tN(t).forEach(p => { for(let i = 0; i < t.nb[p]; i++) out.push(p); });
    tL(t).forEach(l => { for(let i = 0; i < t.b[l]; i++) out.push(l); });
    return out;
  }
  const negParts = t => tL(t).filter(l => t.b[l] < 0).map(l => ({ key:l, n:-t.b[l] }));
  const zeroLetters = t => tL(t).filter(l => t.b[l] === 0);
  /* every factor in the question, counted: + on top, − underneath */
  function netOf(q){
    const cnt = {}, nbs = new Set();
    const add = (t, s) => {
      primes(t.co).forEach(p => { cnt[p] = (cnt[p] || 0) + s; });
      tN(t).forEach(p => { cnt[p] = (cnt[p] || 0) + s * t.nb[p]; nbs.add(p); });
      tL(t).forEach(l => { cnt[l] = (cnt[l] || 0) + s * t.b[l]; });
    };
    if(q.kind === "primes"){ add(Tm(q.N), 1); primes(q.N).forEach(p => nbs.add(String(p))); return { cnt, nbs }; }
    q.items.forEach(it => { const s = (it.op === "÷" ? -1 : 1) * it.p; if(it.f){ add(it.f.n, s); add(it.f.d, -s); } else add(it.t, s); });
    return { cnt, nbs };
  }
  /* the answer with positive indices: what's left on top over what's left underneath */
  function ansOf(cnt, nbs){
    const top = Tm(1), bot = Tm(1);
    Object.keys(cnt).sort(byKey).forEach(k => {
      const v = cnt[k]; if(!v) return;
      const side = v > 0 ? top : bot, a = Math.abs(v);
      if(isLet(k)) side.b[k] = a; else if(nbs.has(k)) side.nb[k] = a; else side.co *= Math.pow(+k, a);
    });
    return { top, bot };
  }
  /* the answer with negative indices: every pronumeral on top (a number underneath stays a number) */
  function negOf(cnt){
    const top = Tm(1), bot = Tm(1);
    Object.keys(cnt).sort(byKey).forEach(k => { const v = cnt[k]; if(!v) return; if(isLet(k)) top.b[k] = v; else if(v > 0) top.co *= Math.pow(+k, v); else bot.co *= Math.pow(+k, -v); });
    return { top, bot, neg:true };
  }
  function lettersOf(q){
    if(q.kind === "primes") return [];
    const s = new Set();
    q.items.forEach(it => (it.f ? [it.f.n, it.f.d] : [it.t]).forEach(t => tL(t).forEach(l => s.add(l))));
    return [...s].sort();
  }

  /* ---------------- exact values (BigInt rationals) for Test it with numbers ---------------- */
  const BI = v => BigInt(v);
  const bAbs = v => v < 0n ? -v : v;
  function bgcd(a, b){ a = bAbs(a); b = bAbs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function rat(p, q){ if(q === 0n) return null; if(q < 0n){ p = -p; q = -q; } const g = bgcd(p, q) || 1n; return { p:p / g, q:q / g }; }
  const rMul = (a, b) => a && b ? rat(a.p * b.p, a.q * b.q) : null;
  const rDiv = (a, b) => a && b && b.p !== 0n ? rat(a.p * b.q, a.q * b.p) : null;
  const rEq = (a, b) => !!a && !!b && a.p === b.p && a.q === b.q;
  /* b to the power e: 0 to a power that isn't positive has no value */
  function bPow(b, e){ if(e > 0) return rat(b ** BI(e), 1n); if(b === 0n) return null; return e === 0 ? rat(1n, 1n) : rat(1n, b ** BI(-e)); }
  function tVal(t, V){ let r = rat(BI(t.co), 1n); for(const p of tN(t)) r = rMul(r, bPow(BI(p), t.nb[p])); for(const l of tL(t)) r = rMul(r, bPow(BI(V[l]), t.b[l])); return r; }
  function rPow(r, p){ if(!r) return null; if(p > 0) return rat(r.p ** BI(p), r.q ** BI(p)); if(r.p === 0n) return null; return p === 0 ? rat(1n, 1n) : rat(r.q ** BI(-p), r.p ** BI(-p)); }
  const itVal = (it, V) => rPow(it.f ? rDiv(tVal(it.f.n, V), tVal(it.f.d, V)) : tVal(it.t, V), it.p);
  function qVal(q, V){
    if(q.kind === "primes") return rat(BI(q.N), 1n);
    let r = rat(1n, 1n);
    for(const it of q.items){ const v = itVal(it, V); if(!v) return null; r = it.op === "÷" ? rDiv(r, v) : rMul(r, v); if(!r) return null; }
    return r;
  }
  function aVal(A, V){ const r = rDiv(tVal(A.top, V), tVal(A.bot, V)); return r && A.sign === -1 ? rat(-r.p, r.q) : r; }

  /* ---------------- writing it: plain text, HTML, and segments for the board ---------------- */
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supS = n => n === 1 ? "" : (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map(d => SUPD[+d]).join("");
  const supT = n => n < 0 ? "−" + (-n) : String(n);
  function numParts(t){
    const ns = tN(t).filter(p => t.nb[p] !== undefined), out = [];
    if(t.co !== 1 || (!ns.length && !tL(t).length)) out.push({ c:t.co });
    ns.forEach(p => out.push({ p, e:t.nb[p] }));
    return out;
  }
  function tStr(t){
    const np = numParts(t), ls = tL(t);
    const nbJoin = np.filter(x => x.p).length > 1 ? " × " : "";
    return np.map(x => x.p ? x.p + supS(x.e) : String(x.c)).join(nbJoin) + ls.map(l => l + supS(t.b[l])).join("");
  }
  const itStr = it => it.f ? `(${tStr(it.f.n)}/${tStr(it.f.d)})` + supS(it.p) : isBr(it) ? `(${tStr(it.t)})${supS(it.p)}` : tStr(it.t);
  function qText(q){
    if(q.kind === "primes") return String(q.N);
    if(q.frac && q.items.length === 2) return `${itStr(q.items[0])}/${itStr(q.items[1])}`;
    return q.items.map((it, i) => (i ? ` ${it.op} ` : "") + itStr(it)).join("");
  }
  const LV = l => `<i class="lv">${l}</i>`;
  const supH = n => n === 1 ? "" : `<span class="sp">${supT(n)}</span>`;
  function tH(t){
    const np = numParts(t), ls = tL(t);
    const nbJoin = np.filter(x => x.p).length > 1 ? `<span class="op">×</span>` : "";
    return np.map(x => x.p ? x.p + supH(x.e) : String(x.c)).join(nbJoin) + ls.map(l => LV(l) + supH(t.b[l])).join("");
  }
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const brH = (inner, p) => `<span class="br">(</span>${inner}<span class="br">)</span>${p === 1 ? "" : supH(p)}`;
  function itH(it){
    if(it.f) return brH(hf(tH(it.f.n), tH(it.f.d)), it.p);
    return isBr(it) ? `(${tH(it.t)})${supH(it.p)}` : tH(it.t);
  }
  function qH(q){
    if(q.kind === "primes") return String(q.N);
    if(q.frac && q.items.length === 2) return hf(itH(q.items[0]), itH(q.items[1]));
    return q.items.map((it, i) => (i ? `<span class="op">${it.op}</span>` : "") + itH(it)).join("");
  }
  /* an answer (or a mistake): { top, bot, neg?, sign? } */
  function aStr(A){
    const sg = A.sign === -1 ? "−" : "";
    if(A.neg && A.bot.co !== 1) return sg + `(${A.top.co}/${A.bot.co})` + tL(A.top).map(l => l + supS(A.top.b[l])).join("");
    if(isOneT(A.bot)) return sg + tStr(A.top);
    return sg + `${tStr(A.top)}/${tStr(A.bot)}`;
  }
  function aH(A){
    const sg = A.sign === -1 ? "−" : "";
    if(A.neg && A.bot.co !== 1) return sg + hf(String(A.top.co), String(A.bot.co), "sm") + tL(A.top).map(l => LV(l) + supH(A.top.b[l])).join("");
    if(isOneT(A.bot)) return sg + tH(A.top);
    return sg + hf(tH(A.top), tH(A.bot));
  }
  /* segments for an SVG text: { t, it (italic), sup, k (the factor a glyph shows: "#" the number in front, a base, a letter) } */
  function tSeg(t){
    const out = [], np = numParts(t), ls = tL(t);
    const many = np.filter(x => x.p).length > 1;
    np.forEach((x, i) => {
      if(i && many) out.push({ t:" × ", op:1 });
      if(x.p){ out.push({ t:x.p, k:x.p }); if(x.e !== 1) out.push({ t:supT(x.e), sup:1, k:x.p }); }
      else out.push({ t:String(x.c), k:"#" });
    });
    ls.forEach(l => { out.push({ t:l, it:1, k:l }); if(t.b[l] !== 1) out.push({ t:supT(t.b[l]), sup:1, k:l }); });
    return out;
  }
  function itSeg(it){
    if(isBr(it) && !it.f) return [{ t:"(", br:1 }].concat(tSeg(it.t), [{ t:")", br:1 }], it.p !== 1 ? [{ t:supT(it.p), sup:1, pw:1 }] : []);
    return tSeg(it.t);
  }
  const pw = (seg) => seg;
  /* width of a segment list in ems (math font, bold) */
  function segW(segs){
    return segs.reduce((w, s) => {
      if(s.sup) return w + .36 * s.t.length + .13;
      if(s.br) return w + .4;
      if(s.op){ const sp = (s.t.match(/ /g) || []).length; return w + .34 * sp + .6 * (s.t.length - sp); }
      if(s.it) return w + .52 * s.t.length;
      if(s.tx) return w + .5 * s.t.length;
      return w + (s.t === "−" ? .62 : .54 * s.t.length);
    }, 0);
  }

  /* =====================================================================
     QUESTIONS
       tab 1 Multiply: items joined by ×            (kind primes: { N })
       tab 2 Divide:   n ÷ d (frac: written as a fraction); use0: one term with a zero index
       tab 3 Powers:   (term)^p, (n/d)^p; all: (term)^p × term ÷ term
       tab 4 Below the line: negative indices
     ===================================================================== */
  const ONEL = ["x", "a", "m", "n", "p", "t", "k", "y"];
  const TWOL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const KINDS = {
    1:[["mix", "A mix of everything"], ["num", "Numbers first (2³ × 2⁴)"], ["one", "One pronumeral"], ["coef", "Numbers in front"], ["two", "Two pronumerals"], ["primes", "Prime factors in index form"]],
    2:[["mix", "A mix of everything"], ["num", "Numbers first (3⁵ ÷ 3²)"], ["one", "One pronumeral"], ["coef", "Numbers in front"], ["two", "Two pronumerals"], ["zero", "It comes to the zero index"], ["use0", "Simplify with the zero index"]],
    3:[["mix", "A mix of everything"], ["num", "Numbers first ((2³)²)"], ["pow", "A power of a power"], ["prod", "A power of a product"], ["quot", "A power of a fraction"], ["zero", "The power 0"], ["all", "Put it all together"]],
    4:[["mix", "A mix of everything"], ["show", "Where negative indices come from"], ["rewrite", "Write with positive indices"], ["toneg", "Write with negative indices"], ["prod", "Multiply"], ["quot", "Divide"], ["flip", "A fraction to a negative power"]]
  };
  const KINDS4 = { 1:["mix", "num", "primes"], 2:["mix", "num", "zero"], 3:["mix", "num"] };
  const SHORT = { num:"Numbers first", one:"One pronumeral", coef:"Numbers in front", two:"Two pronumerals", primes:"Prime factors", zero:"The zero index", use0:"The zero index",
    pow:"A power of a power", prod:"A power of a product", quot:"A power of a fraction", all:"All together", show:"Negative indices", rewrite:"Positive indices",
    toneg:"Negative indices", flip:"A negative power", own:"Your own" };
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function wpick(ws){ let r = Math.random() * ws.reduce((s, w) => s + w[1], 0); for(const w of ws){ r -= w[1]; if(r < 0) return w[0]; } return ws[0][0]; }
  const NB = [2, 3, 5];
  const PRIMEN = (() => { const out = []; for(let n = 12; n <= 500; n++){ const ps = primes(n), ds = new Set(ps); if(ps.length < 3 || ps.length > 7 || ds.size < 2 || ds.size > 3 || ds.size === ps.length || ps[ps.length - 1] > 7) continue; out.push(n); } return out; })();

  function g1(set, kind){
    const E = Math.min(set.maxE, 6), oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? wpick([["num", .6], ["primes", .4]]) : wpick([["num", .12], ["one", .3], ["coef", .3], ["two", .28]]);
    if(kind === "primes") return { tab:1, kind, N:pick(PRIMEN), items:[] };
    const n = Math.random() < .22 ? 3 : 2;
    if(kind === "num"){ const p = String(pick(NB)); return { tab:1, kind, items:Array.from({ length:n }, (_, i) => IT(Tm(1, { [p]:rnd(1, Math.min(E, 5)) }), 1, i ? "×" : null)) }; }
    if(kind === "one"){ const l = oneL(); return { tab:1, kind, items:Array.from({ length:n }, (_, i) => IT(Tm(1, null, { [l]:rnd(1, E) }), 1, i ? "×" : null)) }; }
    if(kind === "coef"){ const l = oneL(); return { tab:1, kind, items:[0, 1].map(i => IT(Tm(pick([2, 3, 4, 5, 6, 7]), null, { [l]:rnd(1, Math.max(1, E - 1)) }), 1, i ? "×" : null)) }; }
    const [a, b] = twoL();
    const mk = () => { const e = {}; const ea = rnd(0, Math.min(E, 4)), eb = rnd(0, 3); if(ea) e[a] = ea; if(eb) e[b] = eb; return Tm(pick([1, 2, 3, 4, 5]), null, e); };
    return { tab:1, kind, items:[0, 1].map(i => IT(mk(), 1, i ? "×" : null)) };
  }
  function g2(set, kind){
    const E = Math.min(set.maxE, 7), oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? wpick([["num", .6], ["zero", .4]]) : wpick([["num", .1], ["one", .22], ["coef", .24], ["two", .24], ["zero", .12], ["use0", .08]]);
    const fr = Math.random() < .35;
    const Q = (n, d) => ({ tab:2, kind, frac:fr, items:[IT(n), IT(d, 1, "÷")] });
    if(kind === "num"){ const p = String(pick(NB)), a = rnd(2, Math.min(E, 6)), b = rnd(1, a - 1); return Q(Tm(1, { [p]:a }), Tm(1, { [p]:b })); }
    if(kind === "one"){ const l = oneL(), a = rnd(2, E), b = rnd(1, a - 1); return Q(Tm(1, null, { [l]:a }), Tm(1, null, { [l]:b })); }
    if(kind === "coef"){ const l = oneL(), g = pick([2, 3, 4, 5, 6]), u = pick([1, 2, 3, 4, 5]), a = rnd(2, E), b = rnd(1, a - 1); return Q(Tm(g * u, null, { [l]:a }), Tm(g, null, { [l]:b })); }
    if(kind === "zero"){
      if(set.s4){ const p = String(pick(NB)), a = rnd(2, 5); return Q(Tm(1, { [p]:a }), Tm(1, { [p]:a })); }
      const l = oneL(), a = rnd(2, Math.min(E, 6));
      if(Math.random() < .5) return Q(Tm(1, null, { [l]:a }), Tm(1, null, { [l]:a }));
      const g = pick([2, 3, 4, 5]), u = pick([2, 3, 4]); return Q(Tm(g * u, null, { [l]:a }), Tm(g, null, { [l]:a }));
    }
    if(kind === "use0"){ const [a, b] = twoL(); const e = Math.random() < .45 ? { [a]:0 } : { [a]:0, [b]:rnd(1, 4) }; return { tab:2, kind, items:[IT(Tm(rnd(2, 9), null, e))] }; }
    const [a, b] = twoL(), g = pick([1, 2, 3, 4, 5]), u = pick([1, 2, 3, 4]);
    const ta = rnd(1, Math.min(E, 5)), tb = rnd(1, 4), da = rnd(1, ta), db = rnd(0, tb);
    const dE = { [a]:da }; if(db) dE[b] = db;
    return Q(Tm(g * u, null, { [a]:ta, [b]:tb }), Tm(g, null, dE));
  }
  function g3(set, kind){
    const oneL = set.oneL, twoL = set.twoL;
    if(kind === "mix") kind = set.s4 ? "num" : wpick([["num", .08], ["pow", .26], ["prod", .3], ["quot", .14], ["zero", .06], ["all", .16]]);
    if(kind === "num"){ const p = String(pick(NB)); return { tab:3, kind, items:[IT(Tm(1, { [p]:rnd(2, 3) }), rnd(2, 3))] }; }
    if(kind === "pow"){ const l = oneL(); return { tab:3, kind, items:[IT(Tm(1, null, { [l]:rnd(2, Math.min(set.maxE, 5)) }), rnd(2, 4))] }; }
    if(kind === "prod"){ const two = Math.random() < .55, ls = two ? twoL() : [oneL()], e = {}; ls.forEach(l => { e[l] = rnd(1, 3); }); return { tab:3, kind, items:[IT(Tm(pick(two ? [1, 2, 3] : [2, 3, 4, 5]), null, e), rnd(2, 3))] }; }
    if(kind === "quot"){ const [a, b] = twoL(); return { tab:3, kind, items:[IF(Tm(pick([1, 1, 2, 3]), null, { [a]:rnd(1, 3) }), Tm(1, null, { [b]:rnd(1, 2) }), rnd(2, 3))] }; }
    if(kind === "zero"){ const [a, b] = twoL(), e = { [a]:rnd(1, 3) }; if(Math.random() < .5) e[b] = rnd(1, 2); return { tab:3, kind, items:[IT(Tm(rnd(2, 9), null, e), 0)] }; }
    /* all together: (c lⁱ)ⁿ × d lʲ ÷ e lᵏ */
    const l = oneL(), i = rnd(1, 2), c = i === 1 ? pick([2, 2, 3]) : pick([1, 2, 3]), n = rnd(2, 3), d = pick([1, 2, 3]), j = rnd(1, 3);
    const topCo = Math.pow(c, n) * d, divs = [];
    for(let k = 2; k <= Math.min(12, topCo); k++) if(topCo % k === 0) divs.push(k);
    const e = divs.length ? pick(divs) : 1, kk = rnd(1, i * n + j);
    return { tab:3, kind, items:[IT(Tm(c, null, { [l]:i }), n), IT(Tm(d, null, { [l]:j }), 1, "×"), IT(Tm(e, null, { [l]:kk }), 1, "÷")] };
  }
  function g4(set, kind){
    const E = Math.min(set.maxE, 5);
    if(kind === "mix") kind = wpick([["show", .14], ["rewrite", .22], ["toneg", .14], ["prod", .18], ["quot", .16], ["flip", .16]]);
    const l = set.oneL(), [a, b] = set.twoL(), fr = Math.random() < .35;
    if(kind === "show"){ const p = rnd(1, E - 1), r = rnd(p + 1, E); return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:p })), IT(Tm(1, null, { [l]:r }), 1, "÷")] }; }
    if(kind === "rewrite"){
      const s = rnd(1, 4);
      if(s === 1) return { tab:4, kind, items:[IT(Tm(pick([1, 2, 3, 5]), null, { [l]:-rnd(1, 4) }))] };
      if(s === 2) return { tab:4, kind, items:[IT(Tm(pick([1, 2, 3, 4, 5]), null, { [a]:-rnd(1, 3), [b]:rnd(1, 3) }))] };
      if(s === 3) return { tab:4, kind, items:[IT(Tm(pick([2, 3, 4, 5]), null, { [a]:-rnd(1, 2), [b]:-rnd(1, 3) }))] };
      return { tab:4, kind, frac:true, items:[IT(Tm(pick([1, 2, 3, 5]))), IT(Tm(1, null, { [l]:-rnd(1, 4) }), 1, "÷")] };
    }
    if(kind === "toneg"){
      const s = rnd(1, 3);
      if(s === 1) return { tab:4, kind, frac:true, items:[IT(Tm(pick([1, 2, 3, 5, 7]))), IT(Tm(1, null, { [l]:rnd(1, 4) }), 1, "÷")] };
      if(s === 2) return { tab:4, kind, frac:true, items:[IT(Tm(1, null, { [a]:rnd(1, 3) })), IT(Tm(1, null, { [b]:rnd(1, 3) }), 1, "÷")] };
      return { tab:4, kind, frac:true, items:[IT(Tm(pick([2, 3, 4, 5]))), IT(Tm(1, null, { [a]:rnd(1, 2), [b]:rnd(1, 2) }), 1, "÷")] };
    }
    if(kind === "prod"){
      const s = rnd(1, 3);
      if(s === 1) return { tab:4, kind, items:[IT(Tm(1, null, { [l]:-rnd(1, 4) })), IT(Tm(1, null, { [l]:rnd(1, 5) }), 1, "×")] };
      if(s === 2) return { tab:4, kind, items:[IT(Tm(pick([2, 3, 4]), null, { [l]:-rnd(1, 4) })), IT(Tm(pick([2, 3, 5]), null, { [l]:rnd(1, 5) }), 1, "×")] };
      return { tab:4, kind, items:[IT(Tm(1, null, { [l]:-rnd(1, 3) })), IT(Tm(1, null, { [l]:-rnd(1, 3) }), 1, "×")] };
    }
    if(kind === "quot"){
      if(Math.random() < .55) return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:rnd(1, 4) })), IT(Tm(1, null, { [l]:-rnd(1, 4) }), 1, "÷")] };
      return { tab:4, kind, frac:fr, items:[IT(Tm(1, null, { [l]:-rnd(1, 3) })), IT(Tm(1, null, { [l]:rnd(1, 4) }), 1, "÷")] };
    }
    return { tab:4, kind:"flip", items:[IF(Tm(pick([1, 1, 2, 3]), null, { [a]:rnd(1, 2) }), Tm(1, null, { [b]:rnd(1, 2) }), -rnd(1, 3))] };
  }

  /* ---------------- everything that follows from a question ---------------- */
  const tilesFor = (keys, idp) => keys.map((k, i) => ({ id:idp + i, key:k }));
  /* runs of the same factor in a sorted row; the numbers in front are one run (they get multiplied),
     a base or a pronumeral is counted */
  function runsOf(tiles, nbs){
    const out = [];
    tiles.forEach((t, i) => {
      const base = isLet(t.key) || nbs.has(t.key), r = out[out.length - 1];
      if(r && (r.key === t.key || (r.num && !base))) r.i1 = i;
      else out.push({ key:t.key, i0:i, i1:i, base, num:!base });
    });
    return out;
  }
  /* the question's own items, after a fraction is turned over (tab 4: a fraction to a negative power) */
  function lawOf(q){
    const k = q.kind;
    if(q.tab === 1) return k === "primes" ? null : "prod";
    if(q.tab === 2) return k === "use0" ? null : k === "zero" ? "zero" : "quot";
    if(q.tab === 3) return k === "num" || k === "pow" ? "pow" : k === "prod" ? "prodpow" : k === "quot" ? "quotpow" : null;
    return k === "show" || k === "rewrite" ? "neg" : k === "flip" ? "negfrac" : null;
  }
  const pairUp = (T, B) => {
    const used = new Set(), pairs = [];
    T.forEach((k, i) => { const j = B.findIndex((kb, jj) => kb === k && !used.has(jj)); if(j >= 0){ used.add(j); pairs.push([i, j]); } });
    const pt = new Set(pairs.map(p => p[0]));
    return { pairs, tl:T.map((k, i) => i).filter(i => !pt.has(i)), bl:B.map((k, j) => j).filter(j => !used.has(j)) };
  };
  function monoOfKeys(keys, nbs){ const c = {}; keys.forEach(k => { c[k] = (c[k] || 0) + 1; }); return ansOf(c, nbs || new Set()).top; }

  function derive(q){
    const R = { q }, N = netOf(q);
    R.cnt = N.cnt; R.nbs = N.nbs;
    R.ans = ansOf(N.cnt, N.nbs);
    if(q.tab === 4 && q.kind === "toneg") R.ansN = negOf(N.cnt);
    R.lets = lettersOf(q);
    R.law = lawOf(q);
    R.pairs = 0;
    const k = q.kind;
    if(k === "primes"){
      R.flat = tilesFor(primes(q.N).map(String), "f"); R.sorted = R.flat.slice(); R.runs = runsOf(R.sorted, R.nbs);
      R.story = "row";
    } else if(q.tab === 1){
      R.groups = q.items.map((it, i) => tilesFor(posKeys(it.t), "g" + i + "_"));
      R.flat = R.groups.flat();
      R.sorted = R.flat.map((t, i) => [t, i]).sort((x, y) => byKey(x[0].key, y[0].key) || x[1] - y[1]).map(x => x[0]);
      R.runs = runsOf(R.sorted, R.nbs);
      R.story = "row";
    } else if(q.tab === 2 && k === "use0"){
      const t = q.items[0].t;
      R.tiles = tilesFor(posKeys(t), "u"); R.zeros = zeroLetters(t);
      R.story = "use0";
    } else if((q.tab === 3 && k !== "all") || (q.tab === 4 && k === "flip")){
      const it = q.items[0];
      if(it.p === 0){ R.story = "zeropow"; }
      else {
        R.story = "array";
        R.turned = q.tab === 4;
        const f = it.f ? (R.turned ? { n:it.f.d, d:it.f.n } : it.f) : null, n = Math.abs(it.p);
        R.base = f ? null : it.t; R.bf = f; R.n = n;
        R.g = f ? IF(f.n, f.d, n) : IT(it.t, n);
        const keysT = posKeys(f ? f.n : it.t), keysB = f ? posKeys(f.d) : [];
        R.rowsT = Array.from({ length:n }, (_, i) => tilesFor(keysT, "rt" + i + "_"));
        R.rowsB = Array.from({ length:n }, (_, i) => tilesFor(keysB, "rb" + i + "_"));
        const blocks = keys => { const out = []; keys.forEach((key, j) => { const b = out[out.length - 1]; const num = isNum(key) && !R.nbs.has(key);
          if(b && (b.key === key || (b.num && num))) b.j1 = j; else out.push({ key, j0:j, j1:j, num }); }); return out; };
        R.blkT = blocks(keysT); R.blkB = blocks(keysB);
      }
    } else if(q.tab === 4 && k === "toneg"){
      R.story = "toneg";
      R.topT = tilesFor(posKeys(q.items[0].t), "nt");
      const d = q.items[1].t;
      R.botGroups = tL(d).map(l => ({ key:l, n:d.b[l], tiles:tilesFor(Array(d.b[l]).fill(l), "nb" + l + "_") }));
      R.botNum = primes(d.co).map(String);
    } else {
      /* the fraction story: every item on top or underneath, negative indices waiting to cross */
      R.story = "frac";
      const preT = [], preB = [];
      const addTerm = (t, side, src, idp) => {
        const keys = posKeys(t);
        (side ? preB : preT).push({ type:"t", src, tiles:tilesFor(keys, idp) });
        negParts(t).forEach(np => (side ? preB : preT).push({ type:"n", src, key:np.key, n:np.n, id:"ng" + idp, ids:Array.from({ length:np.n }, (_, i) => "x" + idp + np.key + i) }));
      };
      q.items.forEach((it, i) => {
        const side = it.op === "÷" ? 1 : 0;
        if(isBr(it) && !it.f) for(let c = 0; c < it.p; c++) addTerm(it.t, side, "cp" + c, "c" + c + "_");
        else addTerm(it.t, side, "it" + i, "i" + i + "_");
      });
      R.preT = preT; R.preB = preB;
      R.cross = preT.concat(preB).some(e => e.type === "n");
      R.top = []; R.bot = []; R.gT = []; R.gB = [];
      preT.forEach(e => { if(e.type === "t" && e.tiles.length){ R.top.push(...e.tiles); R.gT.push(e.tiles.length); } });
      preB.forEach(e => { if(e.type === "t" && e.tiles.length){ R.bot.push(...e.tiles); R.gB.push(e.tiles.length); } });
      /* crossed factors join the far side, in a group of their own */
      preB.forEach(e => { if(e.type === "n"){ const ts = e.ids.map(id => ({ id, key:e.key, crossed:true })); R.top.push(...ts); R.gT.push(ts.length); } });
      preT.forEach(e => { if(e.type === "n"){ const ts = e.ids.map(id => ({ id, key:e.key, crossed:true })); R.bot.push(...ts); R.gB.push(ts.length); } });
      R.P = pairUp(R.top.map(t => t.key), R.bot.map(t => t.key));
      R.pairs = R.P.pairs.length;
      R.tl = R.P.tl.map(i => R.top[i]); R.bl = R.P.bl.map(j => R.bot[j]);
      R.hcf = monoOfKeys(R.P.pairs.map(p => R.top[p[0]].key));
      /* a pronumeral that pairs away completely: the law says index 0 (or below 0) */
      const inQ = new Set(R.top.concat(R.bot).map(t => t.key).filter(isLet));
      R.zeroLets = [...inQ].filter(l => !R.cnt[l]).sort();
      R.negLets = [...inQ].filter(l => R.cnt[l] < 0).sort();
      /* dividing that leaves a pronumeral with index 0 shows the zero index */
      if(q.tab === 2 && R.zeroLets.length) R.law = "zero";
    }
    R.mis = misOf(q, R);
    return R;
  }

  /* ---------------- the tempting mistake ----------------
     never one that lands on the right answer (checked by value at two sets of numbers) */
  const VCHK = [{ a:2, b:3, x:2, y:3, m:2, n:3, p:2, q:3, s:2, t:3, k:2 }, { a:3, b:5, x:5, y:2, m:5, n:2, p:5, q:2, s:5, t:2, k:5 }];
  function letterIn(q, many){
    const c = {}; q.items.forEach(it => { if(it.t) tL(it.t).forEach(l => { if(it.t.b[l]) c[l] = (c[l] || 0) + 1; }); });
    return Object.keys(c).sort().find(l => c[l] >= many);
  }
  function misOf(q, R){
    const A = R.ans, k = q.kind;
    let m = null;
    const withB = (key, v) => { const top = Tm(A.top.co, A.top.nb, A.top.b), bot = Tm(A.bot.co, A.bot.nb, A.bot.b); delete top.b[key]; delete bot.b[key]; delete top.nb[key]; delete bot.nb[key];
      if(v > 0){ if(isLet(key)) top.b[key] = v; else top.nb[key] = v; } else if(v < 0){ if(isLet(key)) bot.b[key] = -v; else bot.nb[key] = -v; } return { top, bot }; };
    const nbOnly = q.kind !== "primes" && q.items.length > 1 && q.items.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && new Set(q.items.map(it => tN(it.t)[0])).size === 1;
    if(q.tab === 1 && k !== "primes"){
      if(nbOnly){
        const p = tN(q.items[0].t)[0], tot = q.items.reduce((s, it) => s + it.t.nb[p], 0);
        m = { top:Tm(1, { [String(Math.pow(+p, q.items.length))]:tot }), bot:Tm(1), kind:"mulbase", p };
      } else if(q.items.filter(it => it.t.co > 1).length >= 2){
        m = { top:Tm(q.items.reduce((s, it) => s + it.t.co, 0), null, A.top.b), bot:Tm(1), kind:"addco" };
      } else {
        const l = letterIn(q, 2);
        if(l){ const prod = q.items.reduce((s, it) => s * (it.t.b[l] || 1), 1); m = Object.assign(withB(l, prod), { kind:"mulidx", l }); }
      }
    } else if(q.tab === 2){
      if(k === "use0"){ const t = q.items[0].t; m = tL(t).filter(l => t.b[l]).length ? { top:Tm(0), bot:Tm(1), kind:"zero0" } : { top:Tm(1), bot:Tm(1), kind:"all1" }; }
      else if(k === "zero") m = { top:Tm(0), bot:Tm(1), kind:"zero0" };
      else {
        const n = q.items[0].t, d = q.items[1].t;
        const key = tL(n).concat(tN(n)).find(x => { const a = (n.b[x] || n.nb[x] || 0), b = (d.b[x] || d.nb[x] || 0); return b >= 2 && a % b === 0 && a / b !== a - b; });
        if(nbOnly){ const p = tN(n)[0]; m = { top:Tm(1, { "1":n.nb[p] - d.nb[p] }), bot:Tm(1), kind:"divbase", p }; }
        else if((k === "coef" || k === "two" || k === "own") && n.co > d.co && d.co > 1 && n.co % d.co === 0) m = { top:Tm(n.co - d.co, null, A.top.b), bot:A.bot, kind:"subco" };
        else if(key){ const a = n.b[key] || n.nb[key], b = d.b[key] || d.nb[key]; m = Object.assign(withB(key, a / b), { kind:"dividx", key, a, b }); }
      }
    } else if(q.tab === 3){
      const it = q.items[0];
      if(k === "zero") m = { top:Tm(it.t.co), bot:Tm(1), kind:"co0" };
      else if(k === "quot") m = { top:Tm(Math.pow(it.f.n.co, it.p), null, Object.fromEntries(tL(it.f.n).map(l => [l, it.f.n.b[l] * it.p]))), bot:it.f.d, kind:"toponly" };
      else if(k === "prod" && it.t.co > 1) m = { top:Tm(it.t.co, it.t.nb, Object.fromEntries(tL(it.t).map(l => [l, it.t.b[l] * it.p]))), bot:Tm(1), kind:"coef" };
      else if(k === "pow" || k === "num" || k === "prod"){
        const t = it.t, nb = {}, b = {};
        tN(t).forEach(p => { nb[p] = t.nb[p] + it.p; }); tL(t).forEach(l => { b[l] = t.b[l] + it.p; });
        m = { top:Tm(Math.pow(t.co, it.p), nb, b), bot:Tm(1), kind:"addidx" };
      }
    } else if(q.tab === 4){
      if(k === "show") m = { top:A.bot, bot:Tm(1), kind:"side" };
      else if(k === "rewrite" || k === "toneg"){
        const top = Tm(1), bot = Tm(1);
        Object.keys(R.cnt).forEach(x => { const v = R.cnt[x]; if(!v) return; if(isLet(x)) top.b[x] = Math.abs(v); else if(v > 0) top.co *= Math.pow(+x, v); else bot.co *= Math.pow(+x, -v); });
        m = { top, bot, sign:-1, kind:"minus" };
      }
      else if(k === "flip") m = { top:R.ans.bot, bot:R.ans.top, sign:-1, kind:"minusflip" };
      else if(k === "prod"){ const l = letterIn(q, 2); if(l){ const prod = q.items.reduce((s, it) => s * it.t.b[l], 1); m = Object.assign(withB(l, prod), { kind:"mulidx", l }); } }
      else if(k === "quot"){
        const n = q.items[0].t, d = q.items[1].t, l = tL(n)[0];
        if(l && d.b[l] < 0){ const v = n.b[l] + d.b[l]; m = Object.assign(withB(l, v), { kind:"minusminus", l, a:n.b[l], b:d.b[l] }); }
      }
    }
    if(!m) return null;
    const ok = VCHK.some(V => { const a = aVal(A, V), b = aVal(m, V); return a && b && !rEq(a, b); });
    return ok ? m : null;
  }

  /* ---------------- is it a good question for the board? ---------------- */
  function okQ(q, own){
    const R = derive(q), L = own ? 1.34 : 1, k = q.kind;
    const has = t => !isOneT(t) || zeroLetters(t).length;
    if(q.kind !== "primes" && q.items.some((it, j) => !(j === 0 && q.frac) && (it.t ? !has(it.t) : !has(it.f.n) && !has(it.f.d)))) return { R, why:"one" };
    if(R.story === "row"){
      if(R.flat.length > 15 * L) return { R, why:"big" };
      if(k === "primes") return { R, ok:true };
      if(R.flat.length < 3) return { R, why:"small" };
      if(!own){
        if((k === "num" || k === "one") && !q.items.some(it => (it.t.b[tL(it.t)[0]] || it.t.nb[tN(it.t)[0]]) > 1)) return { R, why:"small" };
        if(k === "two"){ const ls = new Set(); q.items.forEach(it => tL(it.t).forEach(l => ls.add(l))); if(ls.size < 2 || !letterIn(q, 2)) return { R, why:"shape" }; }
        if(R.runs.filter(r => !r.num).every(r => r.i0 === r.i1)) return { R, why:"small" };
      }
      return { R, ok:true };
    }
    if(R.story === "use0") return R.zeros.length ? { R, ok:true } : { R, why:"shape" };
    if(R.story === "zeropow") return { R, ok:true };
    if(R.story === "array"){
      const rowLen = Math.max(R.rowsT[0].length, R.rowsB[0] ? R.rowsB[0].length : 0), rowsN = R.n * (R.bf ? 2 : 1);
      if(rowLen > (own ? 8 : 6) || rowsN > (own ? 6 : 6) || R.n > (own ? 5 : 4) || rowLen * rowsN > (own ? 36 : 24)) return { R, why:"big" };
      if(!rowLen) return { R, why:"one" };
      return { R, ok:true };
    }
    if(R.story === "toneg"){ if(R.topT.length + R.botGroups.length > 8 * L) return { R, why:"big" }; return { R, ok:true }; }
    if(R.top.length > 13 * L || R.bot.length > 13 * L) return { R, why:"big" };
    if(q.tab === 2 && !R.pairs) return { R, why:"none" };
    if(q.tab === 3 && !R.pairs) return { R, why:"none" };
    if(!own){
      if(q.tab === 2 && k !== "zero" && isOneT(R.ans.top) && isOneT(R.ans.bot)) return { R, why:"one" };
      if(q.tab === 2 && k !== "zero" && k !== "two" && !isOneT(R.ans.bot)) return { R, why:"shape" };
      if(q.tab === 3 && (!isOneT(R.ans.bot) || R.ans.top.co > 40)) return { R, why:"shape" };
      if(q.tab === 4 && k === "rewrite" && R.top.length + R.bot.length > 9) return { R, why:"big" };
    }
    return { R, ok:true };
  }
  function makeQ(set, tab, kind){
    const g = { 1:g1, 2:g2, 3:g3, 4:g4 }[tab];
    for(let n = 0; n < 600; n++){ const q = g(set, kind); if(q && okQ(q).ok) return q; }
    return DEFAULTQ[tab]();
  }
  const DEFAULTQ = {
    1:() => ({ tab:1, kind:"coef", items:[IT(Tm(3, null, { a:2 })), IT(Tm(4, null, { a:3 }), 1, "×")] }),
    2:() => ({ tab:2, kind:"one", items:[IT(Tm(1, null, { x:6 })), IT(Tm(1, null, { x:2 }), 1, "÷")] }),
    3:() => ({ tab:3, kind:"prod", items:[IT(Tm(2, null, { x:3 }), 2)] }),
    4:() => ({ tab:4, kind:"show", items:[IT(Tm(1, null, { x:2 })), IT(Tm(1, null, { x:5 }), 1, "÷")] })
  };
  const DEFAULTQ4 = {
    1:() => ({ tab:1, kind:"num", items:[IT(Tm(1, { 2:3 })), IT(Tm(1, { 2:4 }), 1, "×")] }),
    2:() => ({ tab:2, kind:"num", items:[IT(Tm(1, { 3:5 })), IT(Tm(1, { 3:2 }), 1, "÷")] }),
    3:() => ({ tab:3, kind:"num", items:[IT(Tm(1, { 2:3 }), 2)] })
  };

  /* =====================================================================
     YOUR OWN: 3a²b × 4ab³ · x⁶ ÷ x² · 12a⁵/4a² · (2x³)² · (a/b)³ · 3x⁻²y · (2x/y)⁻² · 5a⁰b²
     ===================================================================== */
  function parseOwn(src){
    let s = String(src || "").replace(/[−–—]/g, "-").replace(/[×*·]/g, "*").replace(/[÷:]/g, "÷").replace(/\s+/g, "").toLowerCase();
    s = s.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + (m[0] === "⁻" ? "-" : "") + [...m.replace("⁻", "")].map(ch => SUPD.indexOf(ch)).join(""));
    if(!s) return { err:"Type something to simplify, like 3a²b × 4ab³ or (2x³)²." };
    if(s.includes("+")) return { err:"Adding terms isn't an index law: use × or ÷ between the terms." };
    if(/[^0-9a-z()^/*÷\-]/.test(s)) return { err:"Use numbers, letters, ^ for an index, ×, ÷ or /, and brackets for a power." };
    let i = 0;
    const peek = () => s[i];
    function int(){ let sg = 1; if(peek() === "-"){ sg = -1; i++; } const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : sg * Number(s.slice(st, i)); }
    function term(){
      let co = 1, any = false; const nb = {}, b = {};
      if(/[0-9]/.test(peek() || "")){
        const c = int(); any = true;
        if(peek() === "^"){ i++; const e = int(); if(e == null) return { err:"Put a number after ^ for the index." }; if(c < 2 || c > 12) return { err:"A number written as a power needs a base from 2 to 12." }; nb[String(c)] = e; }
        else co = c;
      }
      while(i < s.length && /[a-z]/.test(peek())){
        const l = s[i]; i++; let e = 1;
        if(peek() === "^"){ i++; e = int(); if(e == null) return { err:"Put a number after ^ for the index." }; }
        b[l] = (b[l] || 0) + e; any = true;
      }
      if(!any) return null;
      return { t:Tm(co, nb, b) };
    }
    function item(){
      if(peek() === "("){
        i++;
        const a = term(); if(!a) return { err:"Something is missing inside the bracket." }; if(a.err) return a;
        let f = null;
        if(peek() === "/"){ i++; const d = term(); if(!d) return { err:"Put something under the fraction line." }; if(d.err) return d; f = { n:a.t, d:d.t }; }
        if(peek() !== ")") return { err:"A bracket is open: close it with )." };
        i++;
        let p = 1;
        if(peek() === "^"){ i++; p = int(); if(p == null) return { err:"Put a number after ^ for the power." }; }
        return f ? { it:IF(f.n, f.d, p) } : { it:IT(a.t, p) };
      }
      const a = term(); if(!a) return null; if(a.err) return a;
      return { it:IT(a.t) };
    }
    const items = []; let slash = false;
    const first = item(); if(!first) return { err:"Start with a term, like 3a² or (2x)³." }; if(first.err) return first;
    items.push(first.it);
    while(i < s.length){
      const o = peek(); i++;
      const op = o === "*" ? "×" : o === "÷" || o === "/" ? "÷" : null;
      if(!op) return { err:"Put × or ÷ between the terms." };
      if(o === "/") slash = true;
      const nx = item(); if(!nx) return { err:"Something is missing after " + (op === "×" ? "×" : "÷") + "." }; if(nx.err) return nx;
      nx.it.op = op; items.push(nx.it);
    }
    if(items.length > 3) return { err:"Three terms at most, so it fits on the board." };
    const terms = items.flatMap(it => it.f ? [it.f.n, it.f.d] : [it.t]);
    if(terms.some(t => t.co === 0)) return { err:"No zeros, please." };
    const lone = items.length === 1 && !isBr(items[0]) && !tL(items[0].t).length && !tN(items[0].t).length;
    if(lone){ const N = items[0].t.co; if(N < 4) return { err:"Type a bigger number to break into prime factors." }; if(N > 2000) return { err:"Keep it to 2000 or less, so the factors fit on the board." }; if(primes(N).length < 2) return { err:N + " is prime: it is its own prime factor. Try another." }; return { q:{ tab:1, kind:"primes", N, items:[] } }; }
    if(terms.some(t => t.co > 60)) return { err:"Keep the numbers to 60, so the factors fit on the board." };
    if(terms.some(t => tL(t).some(l => Math.abs(t.b[l]) > 8) || tN(t).some(p => Math.abs(t.nb[p]) > 8))) return { err:"Keep the indices between −8 and 8." };
    const ls = new Set(terms.flatMap(tL));
    if(ls.size > 2) return { err:"Two pronumerals at most." };
    if(items.some(it => Math.abs(it.p) > 5)) return { err:"Keep the power outside a bracket to 5 or less." };
    const neg = terms.some(t => tL(t).some(l => t.b[l] < 0) || tN(t).some(p => t.nb[p] < 0)) || items.some(it => it.p < 0);
    if(terms.some(t => tN(t).some(p => t.nb[p] < 0))) return { err:"Negative indices on numbers are the next tool (the Powers Ladder): use a pronumeral here." };
    const br = items.some(isBr);
    const q = { tab:1, kind:"own", items, frac:slash && items.length === 2 };
    if(neg){
      q.tab = 4;
      if(items.length === 1 && items[0].f && items[0].p < 0) q.kind = "flip";
      else if(br) return { err:"A bracket with a negative index inside is a step too far for one board: try (a/b)⁻² or 3x⁻²y." };
      else if(items.length === 1) q.kind = "rewrite";
      else if(items.length === 2 && items[1].op === "÷" && !tL(items[0].t).length && !tN(items[0].t).length && items[1].t.co === 1 && !posKeys(items[1].t).length) q.kind = "rewrite";
      else q.kind = items.some(it => it.op === "÷") ? "quot" : "prod";
      return { q };
    }
    if(br){
      q.tab = 3;
      if(items.length > 1) q.kind = "all";
      else { const it = items[0]; q.kind = it.p === 0 ? "zero" : it.f ? "quot" : tN(it.t).length && !tL(it.t).length ? "num" : (it.t.co === 1 && tL(it.t).length === 1) ? "pow" : "prod"; }
      if(q.kind === "all" && items.some((it, j) => j && isBr(it))) return { err:"One power at the start, then × or ÷ terms: (2a²)³ × 3a ÷ 6a⁴." };
      if(q.kind === "all" && !isBr(items[0])) return { err:"Put the bracket first: (2a²)³ × 3a ÷ 6a⁴." };
      return { q };
    }
    if(items.some(it => it.op === "÷")){
      if(items.length !== 2) return { err:"Divide one term by another: 12a⁵ ÷ 4a²." };
      q.tab = 2; q.kind = "own";
      return { q };
    }
    if(items.length === 1){
      const t = items[0].t;
      if(zeroLetters(t).length){ q.tab = 2; q.kind = "use0"; return { q }; }
      if(!tL(t).length && !tN(t).length && t.co > 3){ return { q:{ tab:1, kind:"primes", N:t.co, items:[] } }; }
      return { err:"That's one term already: multiply it by something, or type a number to break into primes." };
    }
    return { q };
  }
  function ownWhy(q, why){
    if(why === "none") return "No factor on top is also underneath, so nothing divides out: try another.";
    if(why === "big") return "That's too many factors to fit on the board: try smaller numbers or indices.";
    if(why === "one") return "Every term needs something in it: try another.";
    if(why === "small") return "That's too small to show much: try bigger indices.";
    return "Try another.";
  }

  /* ---- from the tool's steps ---- */
  const fH = k => isLet(k) ? LV(k) : k;
  const idxOf = (t, key) => isLet(key) ? (t.b[key] || 0) : (t.nb[key] || 0);
  function arith(q, R){
    if(q.kind === "primes") return [];
    const keys = Object.keys(R.cnt).filter(k => isLet(k) || R.nbs.has(k)).sort(byKey), out = [];
    keys.forEach(key => {
      if(R.story === "array" || R.story === "zeropow"){
        const it = R.story === "array" ? R.g : q.items[0], f = it.f;
        const parts = f ? [[f.n, 1], [f.d, -1]] : [[it.t, 1]];
        parts.forEach(([t, sd]) => { const e = idxOf(t, key); if(e) out.push({ key, str:`${supT(e)} × ${it.p < 0 ? "(" + supT(it.p) + ")" : it.p} = ${supT(e * it.p)}`, side:sd }); });
        return;
      }
      const cs = [];
      q.items.forEach(it => {
        const s = it.op === "÷" ? -1 : 1;
        const add = (t, sd) => { const e = idxOf(t, key) * it.p; if(e || zeroLetters(t).includes(key)) cs.push({ v:e, s:s * sd }); };
        if(it.f){ add(it.f.n, 1); add(it.f.d, -1); } else add(it.t, 1);
      });
      if(cs.length < 2) return;
      let str = "", tot = 0;
      cs.forEach((c, i) => {
        tot += c.v * c.s;
        if(i === 0){ str += c.s < 0 ? "−" + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v) : supT(c.v); return; }
        if(c.s < 0) str += " − " + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v);
        else str += " + " + (c.v < 0 ? "(" + supT(c.v) + ")" : c.v);
      });
      out.push({ key, str:`${str} = ${supT(tot)}` });
    });
    return out;
  }
  const allNumbers = q => q.kind === "primes" || !lettersOf(q).length;

/* =====================================================================
   ALGEBRA FOR THE QUIZ (copied from tools/index-laws-quiz/quiz-src.js): an answer is { top, bot, sign } of terms; two
   answers are equal when they give the same number at three sets of values
   ===================================================================== */
const ansA = R => R.story === "toneg" ? R.ansN : R.ans;
const Aof = (top, bot, sign) => ({ top, bot:bot || Tm(1), sign:sign || 1 });
const cloneT = t => Tm(t.co, t.nb, t.b);
const VALS = (() => {
  const P = [[2, 3, 5, 7, 11, 13], [3, 7, 2, 11, 5, 17], [5, 2, 11, 3, 13, 7]];
  return P.map(p => { const V = {}; "abcdefghijklmnopqrstuvwxyz".split("").forEach((l, i) => { V[l] = p[i % p.length] + Math.floor(i / p.length) * 19; }); return V; });
})();
function aEq(A, B){
  for(const V of VALS){ const a = aVal(A, V), b = aVal(B, V); if(!a || !b || !rEq(a, b)) return false; }
  return true;
}
/* the net index of each pronumeral (top minus bottom), and the number part */
function netIdx(A){ const o = {}; [[A.top, 1], [A.bot, -1]].forEach(([t, s]) => tL(t).forEach(l => { o[l] = (o[l] || 0) + s * t.b[l]; })); return o; }
function numVal(A){ const V = {}; "abcdefghijklmnopqrstuvwxyz".split("").forEach(l => { V[l] = 1; }); const r = aVal(A, V); return r; }
const sameLetters = (A, B) => { const a = netIdx(A), b = netIdx(B), ks = new Set(Object.keys(a).concat(Object.keys(b))); return [...ks].every(k => (a[k] || 0) === (b[k] || 0)); };
const sameNumber = (A, B) => { const a = numVal(A), b = numVal(B); return !!a && !!b && rEq(a, b); };

/* ---------------- reading what is typed: 3a^2b, 2^7, x^-2, 2^3 × 3^2 ---------------- */
const PARSE_MSG = { chars:"Use numbers, letters, ^ for an index, and × if you need it.", x2:"Type an index with ^, like x^2 (or x²), not x2.",
  pow:"Put a whole number after ^ for the index.", empty:"Type your answer first.", order:"Put the number in front: 3x, not x3.",
  plus:"This answer is one term: there is no + or −.", base:"A number written as a power needs a base of 2 or more, like 2^7." };
function readTerm(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  s = s.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + (m[0] === "⁻" ? "-" : "") + [...m.replace("⁻", "")].map(ch => SUPD.indexOf(ch)).join(""));
  s = s.replace(/\^\((-?\d+)\)/g, "^$1");
  if(!s) return { err:"empty" };
  let sign = 1;
  if(s[0] === "-"){ sign = -1; s = s.slice(1); }
  if(/^\(.*\)$/.test(s)) s = s.slice(1, -1);
  if(/[+]/.test(s) || /[^\^]-/.test(s)) return { err:"plus" };
  if(/[^0-9a-z^×*·\-.]/.test(s)) return { err:"chars" };
  const t = Tm(1); let i = 0, rep = false, nums = 0, zero = false, neg = false, any = false, letterSeen = false, one = false;
  while(i < s.length){
    if("×*·.".includes(s[i])){ i++; continue; }
    if(/[0-9]/.test(s[i])){
      if(letterSeen) return { err:"order" };
      const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++;
      const n = Number(s.slice(st, i));
      if(s[i] === "^"){
        i++; const s2 = i; if(s[i] === "-") i++; while(i < s.length && /[0-9]/.test(s[i])) i++;
        if(i === s2 || s.slice(s2, i) === "-") return { err:"pow" };
        const e = Number(s.slice(s2, i));
        if(n < 2) return { err:"base" };
        const k = String(n);
        if(t.nb[k] != null) rep = true;
        t.nb[k] = (t.nb[k] || 0) + e; if(e < 0) neg = true; if(e === 0) zero = true; if(e === 1) one = true;
      } else { t.co *= n; nums++; }
      any = true; continue;
    }
    if(/[a-z]/.test(s[i])){
      const l = s[i++]; let e = 1;
      if(s[i] === "^"){ i++; const s2 = i; if(s[i] === "-") i++; while(i < s.length && /[0-9]/.test(s[i])) i++;
        if(i === s2 || s.slice(s2, i) === "-") return { err:"pow" }; e = Number(s.slice(s2, i)); }
      else if(/[0-9]/.test(s[i] || "")) return { err:"x2" };
      if(t.b[l] != null) rep = true;
      t.b[l] = (t.b[l] || 0) + e; if(e < 0) neg = true; if(e === 0) zero = true;
      letterSeen = true; any = true; continue;
    }
    if(s[i] === "^") return { err:"pow" };
    return { err:"chars" };
  }
  if(!any) return { err:"empty" };
  return { t, sign, rep, mulnum:nums > 1, zero, neg, one };
}
const empty = s => String(s == null ? "" : s).trim() === "";
/* a typed answer: a top box over a bottom box (an empty bottom is 1); a / in the top box splits it */
function readAns(rawT, rawB){
  let T = rawT == null ? "" : String(rawT), B = rawB == null ? "" : String(rawB);
  if(T.includes("/") && empty(B)){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"top" };
  const a = readTerm(T); if(a.err) return { err:a.err };
  let b = { t:Tm(1), sign:1 };
  if(!empty(B)){ b = readTerm(B); if(b.err) return { err:b.err }; }
  if(b.t.co === 0) return { err:"zero" };
  return { A:Aof(a.t, b.t, a.sign * b.sign), flags:{ rep:a.rep || b.rep, mulnum:a.mulnum || b.mulnum, zero:a.zero || b.zero, neg:a.neg || b.neg, frac:!empty(B) && !isOneT(b.t), botNum:!empty(B) && !tL(b.t).length && !tN(b.t).length } };
}
/* is it in simplest index form? (nothing top and bottom both, numbers in lowest terms) */
function shareFactor(A){
  const lt = tL(A.top), lb = tL(A.bot);
  if(lt.some(l => lb.includes(l)) || tN(A.top).some(k => tN(A.bot).includes(k))) return true;
  return gcd(A.top.co, A.bot.co) > 1;
}
const isPrime = n => n > 1 && primes(n).length === 1;

/* =====================================================================
   THE WORKED SOLUTION (for the feedback), and the index arithmetic
   ===================================================================== */
const leftRowH = keys => keys.length ? keys.map(fH).join(`<span class="tms">×</span>`) : "1";
function factorsH(q, R){
  if(R.story === "row") return R.flat.length <= 14 ? leftRowH(R.flat.map(t => t.key)) : "";
  if(R.story === "frac") return R.top.length + R.bot.length <= 16 ? hf(leftRowH(R.top.map(t => t.key)), leftRowH(R.bot.map(t => t.key))) : "";
  if(R.story === "array"){ const rows2 = R.rowsT.flat().map(t => t.key), rb = R.rowsB.flat().map(t => t.key); return rows2.length + rb.length <= 16 ? (rb.length ? hf(leftRowH(rows2), leftRowH(rb)) : leftRowH(rows2)) : ""; }
  if(R.story === "use0"){ const t = q.items[0].t; return primes(t.co).map(String).map(fH).concat(R.zeros.map(() => "1"), tL(t).filter(l => t.b[l] > 0).flatMap(l => Array(t.b[l]).fill(LV(l)))).join(`<span class="tms">×</span>`); }
  return "";
}
function solH(q, R){
  const A = ansA(R), out = [`<span class="nw">${qH(q)}</span>`];
  const f = factorsH(q, R); if(f) out.push(`<span class="nw">${f}</span>`);
  out.push(`<span class="nw">${aH(A)}</span>`);
  const ar = arith(q, R).map(a => `${isLet(a.key) ? LV(a.key) + ": " : ""}${a.str}`);
  return `<span class="sol">${out.join(`<span class="eqS">=</span>`)}</span>${ar.length ? ` <span class="arL">(${ar.join("; ")})</span>` : ""}`;
}

/* =====================================================================
   THE USUAL MISTAKES — each a different value, with its own message
   ===================================================================== */
function withIdx(A, key, v){
  const top = cloneT(A.top), bot = cloneT(A.bot);
  [top, bot].forEach(t => { delete t.b[key]; delete t.nb[key]; });
  if(v){ const side = v > 0 ? top : bot; if(isLet(key)) side.b[key] = Math.abs(v); else side.nb[key] = Math.abs(v); }
  return Aof(top, bot, A.sign);
}
function slipsOf(q, R){
  const A = ansA(R), out = [];
  const add = (B, msg, kind) => { if(B && !aEq(B, A) && !out.some(o => aEq(o.A, B)) && aVal(B, VALS[0])) out.push({ A:B, msg, kind }); };
  const its = q.items || [], k = q.kind;
  const cnt = R.cnt;
  if(q.kind === "primes"){
    const ps = Object.keys(cnt).sort(byKey);
    add(Aof(Tm(1, Object.fromEntries(ps.map(p => [p, 1])))), `Each prime is used as many times as it divides in: count how many of each, and write that as the index.`, "count");
    return out;
  }
  const terms = its.filter(it => it.t && !isBr(it)).map(it => it.t);
  if(q.tab === 1){
    const nbOnly = its.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && new Set(its.map(it => tN(it.t)[0])).size === 1;
    if(nbOnly){ const p = tN(its[0].t)[0], tot = its.reduce((s, it) => s + it.t.nb[p], 0);
      add(Aof(Tm(1, { [String(Math.pow(+p, its.length))]:tot })), `The base doesn't change: it's still a row of ${p}s, so the answer is still a power of ${p}.`, "mulbase");
      add(Aof(Tm(1, { [p]:its.reduce((s, it) => s * it.t.nb[p], 1) })), `Joining the rows adds the counts: the indices are added, not multiplied.`, "mulidx"); }
    const ls = [...new Set(terms.flatMap(tL))];
    ls.forEach(l => { const ws = terms.filter(t => t.b[l]); if(ws.length > 1) add(withIdx(A, l, ws.reduce((s, t) => s * t.b[l], 1)), `Joining the rows adds the counts: the indices are added, not multiplied.`, "mulidx"); });
    const cos = terms.filter(t => t.co > 1);
    if(cos.length > 1){ const top = cloneT(A.top); top.co = cos.reduce((s, t) => s + t.co, 0); add(Aof(top, A.bot), `The numbers in front are multiplied, not added: ${cos.map(t => t.co).join(" × ")} = ${cos.reduce((s, t) => s * t.co, 1)}.`, "addco"); }
    if(cos.length){ const top = cloneT(A.top); top.co = 1; add(Aof(top, A.bot), `The numbers in front are factors too: multiply them.`, "noco"); }
    return out;
  }
  if(q.tab === 2){
    if(k === "use0"){
      const t = its[0].t;
      add(Aof(Tm(0)), `${LV(R.zeros[0])}<span class="sp">0</span> is 1, not 0: the rest of the term stays.`, "zero0");
      add(Aof(Tm(1)), `Only ${LV(R.zeros[0])}<span class="sp">0</span> is 1: the ${listAnd([t.co > 1 ? String(t.co) : ""].concat(tL(t).filter(l => t.b[l]).map(l => LV(l) + supH(t.b[l]))).filter(Boolean))} ${tL(t).filter(l => t.b[l]).length + (t.co > 1) > 1 ? "stay" : "stays"}.`, "all1");
      const b = cloneT(A.top); R.zeros.forEach(l => { b.b[l] = 1; }); add(Aof(b), `${LV(R.zeros[0])}<span class="sp">0</span> isn't ${LV(R.zeros[0])}: it's no factors of ${LV(R.zeros[0])} at all, which is 1.`, "zeroAsOne");
      return out;
    }
    const n = its[0].t, d = its[1].t;
    if(R.zeroLets && R.zeroLets.length && isOneT(Tm(1, A.top.nb, A.top.b)) && isOneT(A.bot)) add(Aof(Tm(0)), `The ${listAnd(R.zeroLets.map(LV))} all pair off, and each pair is 1, so they leave 1, not 0.`, "zero0");
    tL(n).concat(tN(n)).forEach(key => {
      const a = idxOf(n, key), b = idxOf(d, key); if(!a || !b) return;
      if(b >= 2 && a % b === 0 && a / b !== a - b) add(withIdx(A, key, a / b), `The indices aren't divided: ${word(b)} pairs come out, and ${a} − ${b} = ${a - b} ${a - b === 1 ? "is" : "are"} left.`, "dividx");
      add(withIdx(A, key, a + b), `Dividing takes away: each ${fH(key)} underneath pairs with one on top, and a pair is 1. The indices are subtracted, not added.`, "addidx");
    });
    if(n.co > d.co && d.co > 1 && n.co % d.co === 0){ const top = cloneT(A.top); top.co = n.co - d.co; add(Aof(top, A.bot), `The numbers in front are divided, not subtracted: ${n.co} ÷ ${d.co} = ${n.co / d.co}.`, "subco"); }
    const nbOnly = its.every(it => it.t && it.t.co === 1 && !tL(it.t).length && tN(it.t).length === 1) && tN(n)[0] === tN(d)[0];
    if(nbOnly){ const p = tN(n)[0]; add(Aof(Tm(1, { "1":n.nb[p] - d.nb[p] })), `The base isn't divided: the pairs leave ${p}s, so it's still a power of ${p}.`, "divbase"); }
    if(!isOneT(A.bot) && tL(A.bot).length){ add(Aof(Tm(A.top.co, A.top.nb, Object.assign({}, A.top.b, A.bot.b)), Tm(A.bot.co)), `The leftovers stay where there were more of them: underneath.`, "side"); }
    return out;
  }
  if(q.tab === 3 && R.story === "zeropow"){
    const t = its[0].t;
    add(Aof(Tm(t.co)), `The power 0 belongs to the whole bracket: zero copies of all of it is 1.`, "co0");
    add(Aof(Tm(0)), `Zero copies isn't 0: nothing multiplied is 1.`, "zero0");
    return out;
  }
  if(R.story === "array"){
    const g = R.g, f = g.f, nn = R.n;
    const parts = f ? [[f.n, 0], [f.d, 1]] : [[g.t, 0]];
    /* indices added, not multiplied */
    const addI = parts.map(([t, sd]) => { const c = Tm(Math.pow(t.co, nn)); tN(t).forEach(p => { c.nb[p] = t.nb[p] + nn; }); tL(t).forEach(l => { c.b[l] = t.b[l] + nn; }); return c; });
    if(parts.some(([t]) => tL(t).some(l => t.b[l] * nn !== t.b[l] + nn) || tN(t).some(p => t.nb[p] * nn !== t.nb[p] + nn)))
      add(Aof(addI[0], addI[1]), `${cap(word(nn))} copies of the row make an array: the indices are multiplied, not added.`, "addidx");
    /* the index raised to the power: (x³)² = x⁹ */
    const expI = parts.map(([t]) => { const c = Tm(Math.pow(t.co, nn)); tN(t).forEach(p => { c.nb[p] = Math.pow(t.nb[p], nn); }); tL(t).forEach(l => { c.b[l] = Math.pow(t.b[l], nn); }); return c; });
    if(parts.some(([t]) => tL(t).some(l => t.b[l] > 1 && Math.pow(t.b[l], nn) !== t.b[l] * nn)))
      add(Aof(expI[0], expI[1]), `${nn} copies of a row of ${word(parts[0][0].b[tL(parts[0][0])[0]] || 2)} make ${nn} × ${parts[0][0].b[tL(parts[0][0])[0]] || 2}: multiply the indices, don't raise one to the other.`, "expidx");
    /* the number in front not powered, or multiplied by the power */
    parts.forEach(([t, sd]) => {
      if(t.co > 1){
        const c1 = sd ? cloneT(A.bot) : cloneT(A.top); c1.co = t.co;
        add(sd ? Aof(A.top, c1) : Aof(c1, A.bot), `The ${t.co} is in the bracket, so it is copied too: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}.`, "coef");
        const c2 = sd ? cloneT(A.bot) : cloneT(A.top); c2.co = t.co * nn;
        add(sd ? Aof(A.top, c2) : Aof(c2, A.bot), `The power counts copies: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}, not ${t.co} × ${nn}.`, "coefmul");
      }
    });
    if(f && !isOneT(f.d)) add(Aof(A.top, cloneT(f.d)), `Each copy is the whole fraction, so the bottom is copied too.`, "toponly");
    if(R.turned){ add(Aof(A.bot, A.top), `A negative power turns the fraction over first: the top goes underneath.`, "noturn"); add(Aof(A.top, A.bot, -1), `A negative index doesn't make it negative: it turns the fraction over.`, "minus"); }
    return out;
  }
  /* the fraction story: tabs 2 (own), 3 (all together) and 4 */
  if(q.tab === 4){
    if(k === "rewrite" || k === "toneg"){
      const top = Tm(1), bot = Tm(1);
      Object.keys(cnt).forEach(x => { const v = cnt[x]; if(!v) return; if(isLet(x)) top.b[x] = Math.abs(v); else if(v > 0) top.co *= Math.pow(+x, v); else bot.co *= Math.pow(+x, -v); });
      add(Aof(top, bot, -1), `A negative index doesn't make the answer negative: it moves the factors across the line.`, "minus");
      add(Aof(top, bot), `The negative index can't just be left off: ${k === "toneg" ? "a factor underneath has a negative index when it moves up" : "it means those factors are underneath"}.`, "side");
      if(k === "rewrite" && A.top.co > 1){ const b2 = cloneT(A.bot); b2.co *= A.top.co; const t2 = cloneT(A.top); t2.co = 1; add(Aof(t2, b2), `Only the pronumeral has the negative index: the ${A.top.co} stays on top.`, "coMoved"); }
    }
    if(k === "prod" || k === "quot" || k === "show" || k === "own"){
      const l = lettersOf(q)[0];
      if(l){
        const es = its.map(it => ({ e:idxOf(it.t, l), op:it.op }));
        if(k === "prod" && es.length === 2) add(withIdx(A, l, es[0].e * es[1].e), `Multiplying adds the indices: ${minus(es[0].e)} + ${es[1].e < 0 ? "(" + minus(es[1].e) + ")" : es[1].e} = ${es[0].e + es[1].e}.`, "mulidx");
        if(es.length === 2 && es[1].op === "÷" && es[1].e < 0) add(withIdx(A, l, es[0].e + es[1].e), `Taking away a negative adds: ${minus(es[0].e)} − (${minus(es[1].e)}) = ${es[0].e - es[1].e}.`, "minusminus");
        if(es.length === 2 && es[1].op === "÷" && es[1].e > 0 && es[0].e < es[1].e) add(withIdx(A, l, es[1].e - es[0].e), `The leftovers are underneath, where there were more of them.`, "side");
        const v = cnt[l]; if(v < 0) add(withIdx(Aof(A.top, A.bot, -1), l, -v), `A negative index doesn't make the answer negative: it moves the factors underneath.`, "minus");
      }
    }
    return out;
  }
  /* tab 3 all together: the slip is the same question with the bracket written out wrongly */
  if(its[0] && isBr(its[0]) && its[0].t){
    const t = its[0].t, nn = its[0].p, rest = its.slice(1);
    const redo = t2 => derive({ tab:3, kind:"own", items:[IT(t2)].concat(rest) }).ans;
    const tAdd = Tm(Math.pow(t.co, nn), null, Object.fromEntries(tL(t).map(l => [l, t.b[l] + nn])));
    if(tL(t).some(l => t.b[l] * nn !== t.b[l] + nn)) add(redo(tAdd), `${cap(word(nn))} copies of the bracket multiply its index: ${tL(t).map(l => `${t.b[l]} × ${nn} = ${t.b[l] * nn}`).join(", ")}, not ${tL(t).map(l => `${t.b[l]} + ${nn}`).join(", ")}.`, "addidx");
    if(t.co > 1){ const tCo = Tm(t.co, null, Object.fromEntries(tL(t).map(l => [l, t.b[l] * nn])));
      add(redo(tCo), `The ${t.co} in the bracket is copied too: ${Array(nn).fill(t.co).join(" × ")} = ${Math.pow(t.co, nn)}.`, "coef"); }
  }
  return out;
}


  /* =====================================================================
     THE WORKSHEET'S OWN: levels, questions, the tile figures, the cards' pieces
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const EQ = `<span class="eqS">=</span>`;
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas"];
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }
  const LAWS4 = ["mul", "div", "pow", "neg"];
  let OPTS = { letters:"mix", laws:["mul", "div", "pow"] };
  const SETW = { sweet:4, mild:5, medium:6, spicy:7 };
  const setOf = lv => ({ maxE:SETW[lv], s4:false,
    oneL:() => OPTS.letters === "xy" || lv === "sweet" ? "x" : pick(ONEL),
    twoL:() => OPTS.letters === "xy" || lv === "sweet" ? ["x", "y"] : pick(TWOL) });
  /* the law for question i of a section that deals the ticked laws in turn */
  function lawAt(o, i){ const ls = o.laws.length ? o.laws : ["mul"]; return ls[i % ls.length]; }
  function findQ(gen, ok, used, own){
    used.qs = used.qs || new Set();
    for(let t = 0; t < 900; t++){
      const q = gen(); if(!q) continue;
      const c = okQ(q, own); if(!c.ok) continue;
      const key = qText(q); if(used.qs.has(key)) continue;
      if(ok && !ok(q, c.R)) continue;
      used.qs.add(key); return q;
    }
    for(let t = 0; t < 900; t++){ const q = gen(); if(q && okQ(q, own).ok && (!ok || ok(q, derive(q)))) return q; }
    return DEFAULTQ[2]();
  }
  const GENS = { 1:g1, 2:g2, 3:g3, 4:g4 };
  const GQ = (tab, lv, kind, ok, used) => findQ(() => GENS[tab](setOf(lv), kind), ok, used);
  const termsQ = q => (q.items || []).filter(it => it.t).map(it => it.t);
  const hasCo = q => termsQ(q).some(t => t.co > 1) || (q.items || []).some(it => it.f && (it.f.n.co > 1 || it.f.d.co > 1));
  const nLets = q => lettersOf(q).length;
  const maxIdx = q => Math.max(0, ...termsQ(q).flatMap(t => Object.values(t.b).concat(Object.values(t.nb)).map(Math.abs)));
  const nz = (q, R) => !R.zeroLets || !R.zeroLets.length;
  const plainBot = (q, R) => isOneT(R.ans.bot);
  /* two-pronumeral division whose answer has pronumerals underneath (the tool keeps these for "Your own") */
  function genDivFrac(lv){
    const [a, b] = setOf(lv).twoL(), E = lv === "spicy" ? 7 : 5;
    const c1 = pick([2, 3, 4, 6, 8, 9, 10, 12, 15]), c2 = pick([2, 3, 4, 5, 6, 8, 9, 12]);
    const ea = rnd(1, E), fa = rnd(1, E), eb = rnd(0, 4), fb = rnd(0, 4);
    return { tab:2, kind:"own", frac:Math.random() < .5, items:[IT(Tm(c1, null, Object.fromEntries([[a, ea], [b, eb]].filter(x => x[1])))), IT(Tm(c2, null, Object.fromEntries([[a, fa], [b, fb]].filter(x => x[1]))), 1, "÷")] };
  }
  const DIVF = (lv, used) => findQ(() => genDivFrac(lv), (q, R) => !isOneT(R.ans.bot) && tL(R.ans.bot).length && tL(R.ans.top).length + (R.ans.top.co > 1) > 0 && R.ans.top.co <= 20 && R.ans.bot.co <= 20, used, true);
  function genNegTwo(lv){
    const [a, b] = setOf(lv).twoL(), r = () => { const v = rnd(-4, 5); return v || 1; };
    const op = Math.random() < .5 ? "×" : "÷";
    return { tab:4, kind:op === "÷" ? "quot" : "prod", frac:false, items:[IT(Tm(pick([1, 2, 3, 4, 6, 8, 10, 12]), null, { [a]:r(), [b]:r() })), IT(Tm(pick([1, 2, 3, 4]), null, { [a]:r(), [b]:r() }), 1, op)] };
  }
  const NEG2 = (lv, used) => findQ(() => genNegTwo(lv), (q, R) => termsQ(q).some(t => Object.values(t.b).some(v => v < 0)) && R.ans.top.co <= 40 && R.ans.bot.co <= 40 && (tL(R.ans.top).length || tL(R.ans.bot).length), used, true);
  /* a question for a law at a level; i walks through the kinds so a section isn't all one kind */
  function qOf(law, lv, i, used){
    const L = LVI[lv], co = q => hasCo(q), two = q => nLets(q) === 2, one = q => nLets(q) === 1, co1 = q => termsQ(q).every(t => t.co === 1);
    const pickK = ks => ks[i % ks.length];
    if(law === "mul"){
      const k = pickK([["num", "one", "one"], ["coef", "two", "one"], ["two", "coef", "two"], ["two", "coef", "two"]][L]);
      const ok = L === 3 ? (q => k === "two" ? maxIdx(q) >= 4 && co(q) : true) : L === 1 && k === "one" ? (q => q.items.length === 3) : null;
      return GQ(1, lv, k, ok, used);
    }
    if(law === "div"){
      const ks = [["num", "one", "one", "zero"], ["coef", "two", "use0", "coef"], ["two", "coef", "div", "use0"], ["div", "two", "div", "zero"]][L], k = pickK(ks);
      if(k === "div") return DIVF(lv, used);
      if(k === "zero") return GQ(2, lv, "zero", L === 0 ? (q => co1(q) && one(q)) : null, used);
      return GQ(2, lv, k, (q, R) => nz(q, R) && (L <= 1 ? plainBot(q, R) : true) && (L === 3 ? maxIdx(q) >= 5 : true), used);
    }
    if(law === "pow"){
      const k = pickK([["num", "pow", "prod"], ["prod", "quot", "prod"], ["prod", "quot", "all"], ["all", "quot", "all"]][L]);
      const ok = L === 0 && k === "prod" ? one : L === 1 && k === "prod" ? (q => co(q) || two(q)) : L === 3 && k === "quot" ? co : null;
      return GQ(3, lv, k, ok, used);
    }
    /* negative indices (Path) */
    const single = q => q.items.length === 1;
    if(L === 0){ const k = pickK(["rewrite", "toneg", "show", "prod"]); return GQ(4, lv, k, k === "rewrite" ? (q => single(q) && one(q)) : k === "toneg" ? (q => one(q) && co1(q)) : k === "prod" ? co1 : null, used); }
    if(L === 1){ const k = pickK(["rewrite", "toneg", "prod", "quot", "flip"]); return GQ(4, lv, k, k === "rewrite" ? two : null, used); }
    if(L === 2){ const k = pickK(["prod", "quot", "rewrite", "flip", "toneg"]); return GQ(4, lv, k, k === "rewrite" ? (q => !single(q) || two(q)) : k === "toneg" ? two : null, used); }
    const k = pickK(["two", "flip", "two", "toneg"]);
    if(k === "two") return NEG2(lv, used);
    return GQ(4, lv, k, k === "flip" ? (q => Math.abs(q.items[0].p) >= 2) : null, used);
  }

  /* ---------------------------------------------------------- HTML pieces */
  const plainLen = h => h.replace(/<[^>]+>/g, "").length;
  const box = (h, key, cls) => key ? `<span class="bx k${cls || ""}">${h}</span>` : `<span class="bx${cls || ""}"></span>`;
  const bxW = h => { const n = plainLen(h); return n <= 2 ? "" : n <= 5 ? " w" : " ww"; };
  const bxH = (h, key) => box(h, key, bxW(h));
  const pwB = (v, key) => `<span class="pwB${key ? " k" : ""}">${key ? supT(v) : ""}</span>`;
  /* the answer as boxes: a box for the number in front (when the question has one), a box for each index */
  function frameH(A, o, key){
    o = o || {};
    const part = t => {
      let h = ""; const ls = tL(t), ns = tN(t);
      if(o.co && t.co !== 1) h += bxH(String(t.co), key);
      else if(t.co !== 1 || (!ls.length && !ns.length)) h += String(t.co);
      ns.forEach((p, i) => { if(i && o.times) h += `<span class="tms">×</span>`; h += `<span class="nw">${p}${pwB(t.nb[p], key)}</span>`; });
      ls.forEach(l => { h += `<span class="nw">${LV(l)}${pwB(t.b[l], key)}</span>`; });
      return h || "1";
    };
    if(o.neg){
      const cop = A.bot.co !== 1 ? hf(String(A.top.co), String(A.bot.co), "sm") : A.top.co !== 1 ? String(A.top.co) : "";
      return `<span class="nw">${cop}${tL(A.top).map(l => `<span class="nw">${LV(l)}${pwB(A.top.b[l], key)}</span>`).join("")}</span>`;
    }
    return isOneT(A.bot) ? `<span class="nw">${part(A.top)}</span>` : `<span class="fr slot"><span class="fn">${part(A.top)}</span><span class="fd">${part(A.bot)}</span></span>`;
  }
  const frameOpts = q => ({ co:(hasCo(q) || ansA(derive(q)).top.co !== 1) && q.kind !== "primes" && !allNumbers(q), neg:q.tab === 4 && q.kind === "toneg", times:q.kind === "primes" });
  /* exact values: a number or a fraction */
  function ratH(r){
    if(!r) return "no value";
    const n = r.p < 0n ? -r.p : r.p, s = r.p < 0n ? "−" : "";
    return r.q === 1n ? s + n : s + hf(String(n), String(r.q));
  }
  /* the worked solution: every side an equal, wrapped as an .eqn so the automated check evaluates it */
  function chainEq(q, R){
    const A = ansA(R), out = [`<span class="nw">${qH(q)}</span>`];
    const f = factorsH(q, R); if(f) out.push(`<span class="nw">${f}</span>`);
    out.push(`<span class="nw">${aH(A)}</span>`);
    return `<span class="eqn sol">${out.join(EQ)}</span>`;
  }
  const arTxt = (q, R) => { const ar = arith(q, R); return ar.length ? "The indices: " + listAnd(ar.map(a => `${isLet(a.key) ? LV(a.key) + ": " : a.key + ": "}${a.str}`)) + "." : ""; };
  const SAY = { mul:"multiplied", div:"divided", pow:"simplified", neg:"simplified" };
  const lawOfQ = q => q.tab === 1 ? "mul" : q.tab === 2 ? "div" : q.tab === 3 ? "pow" : "neg";

  /* ---------------------------------------------------------- the factor tiles, in mm (the tool's colours; ink in black and white) */
  const n2 = v => String(Math.round(v * 100) / 100);
  const TPAL = { num:{ f:"#fde68a", s:"#d97706", t:"#92400e" },
    l0:{ f:"#ddd6fe", s:"#7c3aed", t:"#4c1d95" }, l1:{ f:"#99f6e4", s:"#0d9488", t:"#134e4a" }, l2:{ f:"#bfdbfe", s:"#2563eb", t:"#1e3a8a" } };
  const tpal = (k, lets, bw) => bw ? { f:"#fff", s:"#111827", t:"#111827" } : isLet(k) ? (TPAL["l" + Math.min(2, Math.max(0, lets.indexOf(k)))] || TPAL.l2) : TPAL.num;
  const MFONT = `font-family="Cambria Math, 'STIX Two Math', 'Times New Roman', Georgia, serif"`;
  function tileSVG(x, y, s, k, lets, bw, dashed){
    if(k == null || dashed) return `<rect x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${n2(s)}" height="${n2(s)}" rx="${n2(s * .2)}" fill="#fff" stroke="#64748b" stroke-width=".3" stroke-dasharray="1 .8"/>`;
    const p = tpal(k, lets, bw), fz = s * (k.length > 2 ? .4 : k.length > 1 ? .5 : .6);
    return `<rect x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${n2(s)}" height="${n2(s)}" rx="${n2(s * .2)}" fill="${p.f}" stroke="${p.s}" stroke-width="${bw ? .3 : .35}"/>`
      + `<text x="${n2(x)}" y="${n2(y + s * .03)}" font-size="${n2(fz)}" fill="${p.t}" text-anchor="middle" dominant-baseline="central" ${MFONT} font-weight="600"${isLet(k) ? ' font-style="italic"' : ""}>${k}</text>`;
  }
  /* the question's tiles: a row (×), a fraction (÷: tops over bottoms, the key joins and strikes each pair),
     or an array (a power: one row for each copy). show: "all" | "empty" (tiles to write in) */
  function tilesSVG(q, R, o){
    const lets = R.lets || lettersOf(q), dash = !o.key && o.show === "empty", G = .2, GX = 1.0;
    const rowsOf = () => {
      if(R.story === "row"){ const sizes = R.groups ? R.groups.map(g => g.length) : [R.flat.length]; return { top:[{ keys:R.flat.map(t => t.key), sizes }] }; }
      if(R.story === "array") return { top:R.rowsT.map(r => ({ keys:r.map(t => t.key), sizes:[r.length] })), bot:R.bf ? R.rowsB.map(r => ({ keys:r.map(t => t.key), sizes:[r.length] })) : null };
      if(R.story === "toneg") return { top:[{ keys:R.topT.map(t => t.key), sizes:[R.topT.length] }], bot:[{ keys:R.botGroups.flatMap(g => g.tiles.map(t => t.key)).concat(R.botNum), sizes:[R.botNum.length + R.botGroups.reduce((s, g) => s + g.n, 0)] }] };
      return { top:[{ keys:R.top.map(t => t.key), sizes:R.gT }], bot:[{ keys:R.bot.map(t => t.key), sizes:R.gB }] };
    };
    const rw = rowsOf();
    const rowU = r => { const n = r.keys.length; return Math.max(1, n + Math.max(0, n - 1) * G + Math.max(0, (r.sizes || []).filter(x => x).length - 1) * GX); };
    const allRows = rw.top.concat(rw.bot || []);
    const U = Math.max(...allRows.map(rowU), 1);
    const s = Math.min(o.s || 7.4, Math.max(4.2, ((o.maxW || 90) - 3) / (U + .5)));
    const W = (U + .5) * s + 2, gapR = s * 1.22, isFrac = !!rw.bot;
    let y = s / 2 + 1, h = "";
    const yT = [], yB = [];
    rw.top.forEach((r, i) => { yT.push(y); y += gapR; });
    let yBar = null;
    if(isFrac){ y += s * .34; yBar = y - gapR / 2 + s * .17 - s * .04; y += s * .3; rw.bot.forEach(() => { yB.push(y); y += gapR; }); }
    const H = y - gapR + s / 2 + 1;
    const xsOf = r => { const w = rowU(r) * s, out = []; let x = W / 2 - w / 2 + s / 2, k = 0; (r.sizes && r.sizes.length ? r.sizes : [r.keys.length]).forEach((n, gi) => { for(let j = 0; j < n; j++){ out.push(x); x += s * (1 + G); k++; } if(n) x += GX * s; }); return out; };
    const times = (xa, yy) => `<text x="${n2(xa)}" y="${n2(yy)}" font-size="${n2(s * .62)}" fill="#64748b" text-anchor="middle" dominant-baseline="central" ${MFONT}>×</text>`;
    const draw = (r, yy) => {
      const xs = xsOf(r); let k = 0;
      const sizes = (r.sizes && r.sizes.length ? r.sizes : [r.keys.length]).filter(n => n);
      sizes.forEach((n, gi) => { if(gi){ const xa = (xs[k - 1] + xs[k]) / 2; h += times(xa, yy); } k += n; });
      if(!r.keys.length) h += `<text x="${n2(W / 2)}" y="${n2(yy)}" font-size="${n2(s * .62)}" fill="#111827" text-anchor="middle" dominant-baseline="central" ${MFONT} font-weight="600">1</text>`;
      r.keys.forEach((key, j) => { h += tileSVG(xs[j], yy, s, key, lets, o.bw, dash); });
      return xs;
    };
    const xsT = rw.top.map((r, i) => draw(r, yT[i]));
    if(isFrac){
      const bw2 = U * s + s * .5;
      h += `<line x1="${n2(W / 2 - bw2 / 2)}" y1="${n2(yBar)}" x2="${n2(W / 2 + bw2 / 2)}" y2="${n2(yBar)}" stroke="#111827" stroke-width=".55" stroke-linecap="round"/>`;
      const xsB = rw.bot.map((r, i) => draw(r, yB[i]));
      if(o.key && R.story === "frac" && R.P){
        const col = o.bw ? "#111827" : "#16a34a";
        R.P.pairs.forEach(([i, j]) => {
          const xa = xsT[0][i], xb = xsB[0][j];
          h += `<line x1="${n2(xa)}" y1="${n2(yT[0] + s / 2)}" x2="${n2(xb)}" y2="${n2(yB[0] - s / 2)}" stroke="${col}" stroke-width=".5" stroke-linecap="round"/>`;
          [[xa, yT[0]], [xb, yB[0]]].forEach(([x, yy]) => { h += `<line x1="${n2(x - s * .4)}" y1="${n2(yy + s * .4)}" x2="${n2(x + s * .4)}" y2="${n2(yy - s * .4)}" stroke="${col}" stroke-width=".6" stroke-linecap="round"/>`; });
        });
      }
    }
    return `<svg class="tiles" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${h}</svg>`;
  }
  /* how many tiles across the widest row (sizes a card) */
  function tileUnits(R){
    if(R.story === "row") return R.flat.length + (R.groups ? R.groups.length - 1 : 0);
    if(R.story === "array") return Math.max(R.rowsT[0].length, R.rowsB[0] ? R.rowsB[0].length : 0);
    if(R.story === "toneg") return Math.max(R.topT.length, R.botNum.length + R.botGroups.reduce((s, g) => s + g.n, 0));
    return Math.max(R.top.length + R.gT.length - 1, R.bot.length + R.gB.length - 1);
  }

  /* ---------------------------------------------------------- the sections' questions */
  /* A: the factor tiles */
  function qTiles(lv, i, o, used){
    const law = lawAt(o, i), L = LVI[lv];
    let q;
    for(let t = 0; t < 40; t++){
      q = qOf(law, lv, i + t, used);
      const R = derive(q);
      if(R.story !== "zeropow" && R.story !== "use0" && tileUnits(R) <= (L >= 2 ? 13 : 11)) break;
    }
    return { kind:"tiles", law, q, R:derive(q) };
  }
  const qEx = law => (lv, i, o, used) => { const q = qOf(law, lv, i, used); return { kind:"ex", law, q, R:derive(q) }; };
  function qFlu(lv, i, o, used){ const law = lawAt(o, i), q = qOf(law, lv, Math.floor(i / Math.max(1, o.laws.length)), used); return { kind:"flu", law, q, R:derive(q) }; }
  /* B: write as a power, or as factors */
  function qWrite(lv, i, o, used){
    const L = LVI[lv], mode = i % 2 ? "fac" : "pow";
    used.w = used.w || new Set();
    for(let t = 0; t < 200; t++){
      let r;
      if(L === 0){ const l = setOf(lv).oneL(), n = rnd(3, 6); r = { mode, t:Tm(1, null, { [l]:n }) }; }
      else if(L === 1){ const [a, b] = setOf(lv).twoL(); r = { mode, t:Tm(pick([1, 2, 3, 5]), null, { [a]:rnd(2, 4), [b]:rnd(1, 3) }) }; }
      else if(L === 2){ const p = pick(["2", "3", "5"]), n = rnd(3, p === "2" ? 6 : 4); r = mode === "pow" ? { mode, t:Tm(1, { [p]:n }) } : { mode:"primes", N:pick(PRIMEN.filter(x => x <= 200)) }; }
      else { if(mode === "pow") r = { mode, t:Tm(1, { 2:rnd(2, 3), 3:2 }, { [setOf(lv).oneL()]:2 }) }; else r = { mode:"primes", N:pick(PRIMEN.filter(x => x >= 150)) }; }
      const k = JSON.stringify(r); if(used.w.has(k)) continue; used.w.add(k);
      return Object.assign({ kind:"write" }, r);
    }
  }
  const keysOfT = t => posKeys(t);
  const rowH = keys => keys.map(fH).join(`<span class="tms">×</span>`);
  /* F: the missing index (no tiles: they would show it) */
  function qIdx(lv, i, o, used){
    const law = lawAt(o, i), l = setOf(lv).oneL(), E = lv === "sweet" ? 6 : lv === "mild" ? 8 : 10;
    const P = e => `<span class="nw">${LV(l)}${supH(e)}</span>`, B = key => v => `<span class="nw">${LV(l)}${pwB(v, key)}</span>`;
    if(law === "mul"){ const a = rnd(2, E - 2), b = rnd(2, E - a), c = a + b;
      return { kind:"idx", law, ans:a, line:key => `${B(key)(a)}<span class="op">×</span>${P(b)}${EQ}${P(c)}`, why:`The indices add: □ + ${b} = ${c}, so □ = ${c} − ${b} = ${a}.` }; }
    if(law === "div"){ const a = rnd(5, E + 2), b = rnd(2, a - 2), c = a - b;
      if(Math.random() < .5) return { kind:"idx", law, ans:b, line:key => `${P(a)}<span class="op">÷</span>${B(key)(b)}${EQ}${P(c)}`, why:`${a} − □ = ${c}: ${word(b)} factors of ${LV(l)} pair off, so □ = ${b}.` };
      return { kind:"idx", law, ans:a, line:key => `${B(key)(a)}<span class="op">÷</span>${P(b)}${EQ}${P(c)}`, why:`□ − ${b} = ${c}, so □ = ${c} + ${b} = ${a}.` }; }
    if(law === "pow"){ const a = rnd(2, lv === "sweet" ? 4 : 5), n = rnd(2, lv === "sweet" ? 3 : 4), c = a * n;
      if(Math.random() < .5) return { kind:"idx", law, ans:a, line:key => `(${B(key)(a)})${supH(n)}${EQ}${P(c)}`, why:`${cap(word(n))} copies of a row of □ make ${c}: □ × ${n} = ${c}, so □ = ${a}.` };
      return { kind:"idx", law, ans:n, line:key => `<span class="nw">(${LV(l)}${supH(a)})${pwB(n, key)}</span>${EQ}${P(c)}`, why:`${a} × □ = ${c}, so □ = ${n} copies.` }; }
    const r = rnd(0, 2);
    if(r === 0){ const a = rnd(2, 6); return { kind:"idx", law, ans:a, line:key => `${P(-a)}${EQ}${hf("1", B(key)(a))}`, why:`${LV(l)}${supH(-a)} = ${hf("1", LV(l) + supH(a))}: the negative index puts the factors underneath.` }; }
    if(r === 1){ const a = rnd(2, 6); return { kind:"idx", law, ans:-a, line:key => `${hf("1", P(a))}${EQ}${B(key)(-a)}`, why:`Moving up across the line, the index changes sign: ${LV(l)}${supH(-a)}.` }; }
    const a = rnd(2, 6), c = rnd(1, 5), b = c - a;
    return { kind:"idx", law, ans:b, line:key => `${B(key)(b)}<span class="op">×</span>${P(a)}${EQ}${P(c)}`, why:`□ + ${a} = ${c}, so □ = ${c} − ${a} = ${minus(b)}.` };
  }
  /* G: fill the working (the index arithmetic, never the answer line) */
  function qWork(lv, i, o, used){
    const law = lawAt(o, i), nBox = lv === "sweet" ? 1 : lv === "spicy" ? 3 : 2;
    for(let t = 0; t < 60; t++){
      const q = qOf(law, lv, i + t, used), R = derive(q), A = ansA(R), ar = arith(q, R);
      if(!ar.length) continue;
      const keysAll = Object.keys(R.cnt).filter(k => (isLet(k) || R.nbs.has(k)) && R.cnt[k]).sort(byKey);
      const lone = keysAll.filter(k => !ar.some(a => a.key === k));
      if(lone.some(k => R.cnt[k] < 0) || (q.tab !== 4 && ar.some(a => Number(a.str.split(" = ")[1].replace("−", "-")) < 0))) continue;
      if(R.story === "array" && R.bf) continue;
      const cands = [];
      const parts = ar.map(a => ({ key:a.key, toks:a.str.split(" = ")[0].split(" ") }));
      parts.forEach((p, pi) => p.toks.forEach((tk, j) => { if(/\d/.test(tk)) cands.push([pi, j]); }));
      const chosen = new Set(), usedP = new Set(), sh = shuffle(cands);
      /* one box in each line of index arithmetic at most: two boxes in "□ − □ = 1" would have many answers */
      sh.forEach(([pi, j]) => { if(chosen.size < nBox && !usedP.has(pi)){ chosen.add(pi + ":" + j); usedP.add(pi); } });
      return { kind:"work", law, q, R, A, parts, chosen, keysAll };
    }
    return qEx(law)(lv, i, o, used);
  }
  /* H: check with numbers; Spicy (and Medium every other one): a wrong answer tested with numbers */
  function qValue(lv, i, o, used){
    const law = lawAt(o, i), L = LVI[lv];
    if(L >= 2 && i % 2 === 1 && law !== "neg"){
      for(let t = 0; t < 40; t++){
        const q = qOf(law, lv, i + t, used), R = derive(q);
        if(nLets(q) !== 1 || hasCo(q) || R.story === "zeropow") continue;
        const sl = slipsOf(q, R).filter(s => isOneT(s.A.bot));
        if(!sl.length) continue;
        const l = lettersOf(q)[0];
        return { kind:"valslip", law, q, R, slip:sl[0], who:person(used), l, xs:[1, 2, 3] };
      }
    }
    const b = pick(lv === "sweet" ? [2, 3] : [2, 3, 5]), lim = b === 2 ? 10 : b === 3 ? 6 : 4;
    if(law === "mul"){ const m = rnd(1, lim - 2), n = rnd(1, lim - 1 - m); return { kind:"val", law, b, m, n, op:"×", r:m + n }; }
    if(law === "div"){ const s = rnd(3, lim), n = rnd(1, s - 2); return { kind:"val", law, b, m:s, n, op:"÷", r:s - n }; }
    if(law === "pow"){ const m = rnd(1, 3), n = rnd(2, 3); if(m * n > lim) return { kind:"val", law, b, m:2, n:2, op:"^", r:4 }; return { kind:"val", law, b, m, n, op:"^", r:m * n }; }
    const e = rnd(1, b === 2 ? 4 : 2), p = rnd(2, 3);
    return { kind:"val", law, b, m:-e, n:e + p, op:"×", r:p };
  }
  /* I: work backwards */
  function qBack(lv, i, o, used){
    const law = lawAt(o, i), l = setOf(lv).oneL(), E = lv === "spicy" ? 6 : 4;
    if(law === "mul"){ const c1 = rnd(2, 6), c2 = rnd(2, 6), e1 = rnd(1, E), e2 = rnd(1, E), ans = Tm(c1, null, { [l]:e1 }), kn = Tm(c2, null, { [l]:e2 }), tot = Tm(c1 * c2, null, { [l]:e1 + e2 });
      return { kind:"back", law, ans, line:key => `${bxH(tH(ans), key)}<span class="op">×</span>${tH(kn)}${EQ}${tH(tot)}`, why:`□ = ${tH(tot)} ÷ ${tH(kn)} = ${tH(ans)}.`, chk:`${tH(ans)}<span class="op">×</span>${tH(kn)}${EQ}${tH(tot)}` }; }
    if(law === "div"){ const c1 = rnd(2, 6), c2 = rnd(2, 6), e1 = rnd(1, E), e2 = rnd(1, E), kn = Tm(c2, null, { [l]:e2 }), res = Tm(c1, null, { [l]:e1 }), ans = Tm(c1 * c2, null, { [l]:e1 + e2 });
      return { kind:"back", law, ans, line:key => `${bxH(tH(ans), key)}<span class="op">÷</span>${tH(kn)}${EQ}${tH(res)}`, why:`□ = ${tH(res)} × ${tH(kn)} = ${tH(ans)}.`, chk:`${tH(ans)}<span class="op">÷</span>${tH(kn)}${EQ}${tH(res)}` }; }
    if(law === "pow"){ const c = rnd(2, 5), e = rnd(1, E - 1), n = lv === "spicy" ? pick([2, 3]) : 2, ans = Tm(c, null, { [l]:e }), tot = Tm(Math.pow(c, n), null, { [l]:e * n });
      return { kind:"back", law, ans, line:key => `(${bxH(tH(ans), key)})${supH(n)}${EQ}${tH(tot)}`, why:`${cap(word(n))} copies of the box make ${tH(tot)}: ${Array(n).fill(c).join(" × ")} = ${Math.pow(c, n)} and ${e} × ${n} = ${e * n}, so □ = ${tH(ans)}.`, chk:`(${tH(ans)})${supH(n)}${EQ}${tH(tot)}` }; }
    const e1 = rnd(2, 5), e2 = -rnd(1, 4), c = rnd(1, 4), ans = Tm(c, null, { [l]:e1 - e2 }), kn = Tm(1, null, { [l]:e2 }), tot = Tm(c, null, { [l]:e1 });
    return { kind:"back", law, ans, line:key => `${bxH(tH(ans), key)}<span class="op">×</span>${tH(kn)}${EQ}${tH(tot)}`, why:`The indices add: □ + (${minus(e2)}) = ${e1}, so the index is ${e1 - e2}: □ = ${tH(ans)}.`, chk:`${tH(ans)}<span class="op">×</span>${tH(kn)}${EQ}${tH(tot)}` };
  }
  /* J: worded questions: write it, simplify it, put a number in */
  function qContext(lv, i, o, used){
    const law = lawAt(o, i), who = person(used), L = LVI[lv];
    if(law === "mul"){
      if(i % 2){ const m = rnd(4, 9), k = rnd(3, 6), q = { tab:1, kind:"num", items:[IT(Tm(1, { 2:m })), IT(Tm(1, { 2:k }), 1, "×")] };
        return { kind:"ctx", law, q, R:derive(q), t:`A memory card has 2${supH(m)} folders, and each folder holds 2${supH(k)} photos.`, a:"Write the number of photos as a product of the two powers.", b:"Write it as a single power of 2.", c:"How many photos is that?", num:true }; }
      const q = L === 0 ? GQ(1, lv, "one", q => q.items.length === 2, used) : GQ(1, lv, "coef", null, used), [a, b] = q.items.map(it => it.t), l = lettersOf(q)[0];
      return { kind:"ctx", law, q, R:derive(q), t:`A rectangle is ${tH(a)} cm long and ${tH(b)} cm wide.`, a:"Write its area as a product.", b:"Simplify it.", c:`Find the area when ${LV(l)} = 2.`, V:{ [l]:2 }, u:"cm²" };
    }
    if(law === "div"){
      if(i % 2){ const m = rnd(9, 13), k = rnd(3, 6), q = { tab:2, kind:"num", items:[IT(Tm(1, { 2:m })), IT(Tm(1, { 2:k }), 1, "÷")] };
        return { kind:"ctx", law, q, R:derive(q), t:`${who} shares 2${supH(m)} beads equally into 2${supH(k)} jars.`, a:"Write the number in each jar as a division of the two powers.", b:"Write it as a single power of 2.", c:"How many beads go in each jar?", num:true }; }
      const q = GQ(2, lv, "coef", (q, R) => nz(q, R), used), [a, b] = q.items.map(it => it.t), l = lettersOf(q)[0];
      return { kind:"ctx", law, q, R:derive(q), t:`A rectangle has an area of ${tH(a)} m² and a width of ${tH(b)} m.`, a:"Write its length as a division.", b:"Simplify it.", c:`Find the length when ${LV(l)} = 3.`, V:{ [l]:3 }, u:"m" };
    }
    if(law === "pow"){
      const cube = i % 2 === 1, c = L === 0 ? 1 : rnd(2, cube ? 4 : 6), e = rnd(1, cube ? 3 : 4), l = setOf(lv).oneL();
      const q = { tab:3, kind:c > 1 ? "prod" : "pow", items:[IT(Tm(c, null, { [l]:e }), cube ? 3 : 2)] };
      return { kind:"ctx", law, q, R:derive(q), t:cube ? `A cube has edges ${tH(q.items[0].t)} cm long.` : `A square has sides ${tH(q.items[0].t)} cm long.`, a:cube ? "Write its volume as a power of the edge." : "Write its area as a power of the side.", b:"Simplify it.", c:`Find it when ${LV(l)} = 2.`, V:{ [l]:2 }, u:cube ? "cm³" : "cm²" };
    }
    const q = { tab:4, kind:"rewrite", items:[IT(Tm(1, { 10:-rnd(2, 4) }))] };
    const e = -q.items[0].t.nb[10];
    return { kind:"ctx", law, q, R:derive(q), t:`A grain of sand is about 10${supH(-e)} m across.`, a:`Write 10${supH(-e)} as a fraction with a power of 10 underneath.`, b:"Write it as a decimal.", c:`How many grains, side by side, make 1 m?`, sand:e };
  }
  /* K: spot the mistake */
  function qMis(lv, i, o, used){
    const law = lawAt(o, i);
    for(let t = 0; t < 40; t++){
      const q = qOf(law, lv, i + t, used), R = derive(q), sl = slipsOf(q, R);
      if(!sl.length) continue;
      return { kind:"mis", law, q, R, slip:sl[(i + t) % sl.length], who:person(used) };
    }
    return qEx(law)(lv, i, o, used);
  }
  /* M: changing the base */
  function qBase(lv, i, o, used){
    const b = pick([2, 3]), k = b === 2 ? pick([2, 3]) : 2, nb = b ** k, m = rnd(2, 5), P = e => `<span class="nw">${b}${supH(e)}</span>`, B = (v, key) => `<span class="nw">${b}${pwB(v, key)}</span>`;
    const r = i % (o.laws.includes("neg") ? 4 : 3);
    if(r === 0) return { kind:"base", ans:m + k, line:key => `${P(m)}<span class="op">×</span>${nb}${EQ}${B(m + k, key)}`, why:`${nb} = ${b}${supH(k)}, so ${b}${supH(m)} × ${b}${supH(k)} = ${b}${supH(m + k)}.` };
    if(r === 1) return { kind:"base", ans:m + 1, line:key => `${P(m + k + 1)}<span class="op">÷</span>${nb}${EQ}${B(m + 1, key)}`, why:`${nb} = ${b}${supH(k)}, so ${b}${supH(m + k + 1)} ÷ ${b}${supH(k)} = ${b}${supH(m + 1)}.` };
    if(r === 2) return { kind:"base", ans:m * k, line:key => `<span class="nw">${nb}${supH(m)}</span>${EQ}${B(m * k, key)}`, why:`${nb} = ${b}${supH(k)}, so ${nb}${supH(m)} = (${b}${supH(k)})${supH(m)} = ${b}${supH(m * k)}.` };
    return { kind:"base", ans:-k, line:key => `${hf("1", String(nb))}${EQ}${B(-k, key)}`, why:`${nb} = ${b}${supH(k)}, so ${hf("1", String(nb), "sm")} = ${hf("1", b + supH(k), "sm")} = ${b}<span class="sp">−${k}</span>.` };
  }
