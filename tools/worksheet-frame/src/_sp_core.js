  /* =====================================================================
     SPECIAL PRODUCTS — WORKSHEET CREATOR: the question bank (2026-12-10)
     MA5-ALG-P-02 (special-products: expand, factorise and simplify algebraic
     expressions including special products). Built beside the teaching tool
     (interactive-tools/stage-5/algebra/special-products/) and its three
     Student Quizzes (online-quizzes/stage-5/algebra/special-products/).

     The tool's idea runs through the paper: each special product IS an area.
       (a + b)²       a square cut into a², two ab rectangles and b²
       (a − b)²       a² with two ab strips taken away and the corner b² given back
       (a + b)(a − b) a rectangle cut at a and turned: a² with b² missing
     Expanding reads the pieces; factorising finds the sides; 103² and 47 × 53
     are the same pictures with numbers. The paper fades the picture: printed
     and labelled (Sweet), printed (Mild), labelled by the student (Medium),
     then the general proof with a and b (Spicy).

     The block marked "copied from the teaching tool" is the tool's own maths
     (tools/tool-shell/src/special-products.html: TERMS, THE THREE SPECIAL
     PRODUCTS and WHAT IS IT?), kept verbatim. Change the tool's rules → re-copy.

     A spec is SPx(id, A, B): { id:"pp"|"pm"|"dos", A, B (terms { c, v }),
     P (the expansion), fac (the bracket form, a string), exp (the expansion in
     pattern order) }. Every key reason is wrapped in <span class="eqn">: the
     automated check evaluates every side of it at several values.
     ===================================================================== */
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  const MINUS = "−";

  /* ---------- copied from the teaching tool (keep them in step) ---------- */
  function nfmt(n){
    const neg = n < 0, a = Math.abs(n);
    let s = String(a);
    if(a >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (neg ? "−" : "") + s;
  }
  const SUP = { 1:"", 2:"²", 3:"³", 4:"⁴", 5:"⁵", 6:"⁶", 7:"⁷", 8:"⁸", 9:"⁹" };

  /* =====================================================================
     TERMS. A monomial is { c, v }: c the signed coefficient, v the letters
     and their powers ({ x:2, y:1 }). A polynomial is a list of monomials.
     ===================================================================== */
  const Mo = (c, v) => ({ c, v: Object.assign({}, v || {}) });
  const mLets = m => Object.keys(m.v).filter(k => m.v[k]).sort();
  const mKey = m => mLets(m).map(k => k + m.v[k]).join("");
  const mDeg = m => mLets(m).reduce((s, k) => s + m.v[k], 0);
  function mMul(a, b){ const v = Object.assign({}, a.v); for(const k in b.v) v[k] = (v[k] || 0) + b.v[k]; return Mo(a.c * b.c, v); }
  const mNeg = m => Mo(-m.c, m.v);
  const mAt = (m, V) => mLets(m).reduce((s, k) => s * Math.pow(V[k], m.v[k]), m.c);
  const isNum = m => mLets(m).length === 0;
  /* the body of a term, without its sign: 4x², xy, 3 */
  function mBody(m){
    const a = Math.abs(m.c), ls = mLets(m);
    return (a === 1 && ls.length ? "" : nfmt(a)) + ls.map(k => k + SUP[m.v[k]]).join("");
  }
  const mStr = m => (m.c < 0 ? "−" : "") + mBody(m);
  /* a term as a factor in a product: negatives in brackets */
  const mFac = m => m.c < 0 ? `(${mStr(m)})` : mStr(m);
  /* the square of a term written as a square: x², (2x)², 3², (−x)² */
  const bare = m => m.c > 0 && ((isNum(m)) || (m.c === 1 && mLets(m).length === 1 && m.v[mLets(m)[0]] === 1));
  const sqW = m => bare(m) ? mStr(m) + "²" : `(${mStr(m)})²`;
  /* the square root of a term, if it is a perfect square (positive) */
  function mSqrt(m){
    if(m.c <= 0) return null;
    const r = Math.round(Math.sqrt(m.c)); if(r * r !== m.c) return null;
    const v = {}; for(const k of mLets(m)){ if(m.v[k] % 2) return null; v[k] = m.v[k] / 2; }
    return Mo(r, v);
  }
  /* polynomials */
  function pCollect(P){
    const map = new Map();
    P.forEach(m => { const k = mKey(m); if(map.has(k)) map.get(k).c += m.c; else map.set(k, Mo(m.c, m.v)); });
    const out = [...map.values()].filter(m => m.c !== 0);
    const fl = [...new Set(out.flatMap(mLets))].sort()[0];
    out.sort((a, b) => mDeg(b) - mDeg(a) || ((b.v[fl] || 0) - (a.v[fl] || 0)) || mKey(a).localeCompare(mKey(b)));
    return out;
  }
  const pMul = (P, Q) => pCollect(P.flatMap(a => Q.map(b => mMul(a, b))));
  const pAdd = (P, Q) => pCollect(P.concat(Q));
  const pNeg = P => P.map(mNeg);
  const pAt = (P, V) => P.reduce((s, m) => s + mAt(m, V), 0);
  function pStr(P){
    if(!P.length) return "0";
    return P.map((m, i) => i === 0 ? mStr(m) : (m.c < 0 ? " − " : " + ") + mBody(m)).join("");
  }
  const pEq = (P, Q) => { const a = pCollect(P), b = pCollect(Q); return a.length === b.length && a.every((m, i) => mKey(m) === mKey(b[i]) && m.c === b[i].c); };
  /* a sum of written parts: ["(2x)²", "−2 × 2x × 3", "3²"] → "(2x)² − 2 × 2x × 3 + 3²" */
  const joinS = parts => parts.map((p, i) => i === 0 ? p : p.startsWith("−") ? " − " + p.slice(1) : " + " + p).join("");

  /* =====================================================================
     THE THREE SPECIAL PRODUCTS. id: "pp" (a + b)², "pm" (a − b)², "dos" (a + b)(a − b).
     A and B are the a and b of the pattern (always written with A first).
     ===================================================================== */
  const ID_NAME = { pp:"(a + b)²", pm:"(a − b)²", dos:"(a + b)(a − b)" };
  const ID_RULE = { pp:"a² + 2ab + b²", pm:"a² − 2ab + b²", dos:"a² − b²" };
  const ID_WORD = { pp:"a perfect square", pm:"a perfect square", dos:"a difference of two squares" };
  function expandId(id, A, B){
    if(id === "pp") return pCollect([mMul(A, A), mMul(Mo(2, {}), mMul(A, B)), mMul(B, B)]);
    if(id === "pm") return pCollect([mMul(A, A), mNeg(mMul(Mo(2, {}), mMul(A, B))), mMul(B, B)]);
    return pCollect([mMul(A, A), mNeg(mMul(B, B))]);
  }
  /* the question side, written: (2x + 3)², (5 − x)², (3x + 5)(3x − 5) */
  function factorStr(id, A, B, flip){
    const s = mStr(A), t = mStr(B);
    if(id === "pp") return `(${s} + ${t})²`;
    if(id === "pm") return `(${s} − ${t})²`;
    return flip ? `(${s} − ${t})(${s} + ${t})` : `(${s} + ${t})(${s} − ${t})`;
  }
  /* substitution into the pattern: (2x)² + 2 × 2x × 3 + 3² */
  function subStr(id, A, B){
    if(id === "pp") return joinS([sqW(A), `2 × ${mFac(A)} × ${mFac(B)}`, sqW(B)]);
    if(id === "pm") return joinS([sqW(A), `−2 × ${mFac(A)} × ${mFac(B)}`, sqW(B)]);
    return joinS([sqW(A), "−" + sqW(B)]);
  }

  /* the expanded pattern in pattern order: 25 − 10x + x² when a = 5 and b = x */
  function patText(id, A, B){
    const A2 = mMul(A, A), AB2 = mMul(Mo(2, {}), mMul(A, B)), B2 = mMul(B, B);
    if(id === "pp") return joinS([mStr(A2), mStr(AB2), mStr(B2)]);
    if(id === "pm") return joinS([mStr(A2), "−" + mStr(AB2), mStr(B2)]);
    return joinS([mStr(A2), "−" + mStr(B2)]);
  }

  /* =====================================================================
     WHAT IS IT? A polynomial checked against the three patterns, after any
     common factor. Used by Spot the pattern and by Your own.
     → { id, A, B, cf } when it is one, else { id:null, miss, ... }
     ===================================================================== */
  function classify(P0){
    let P = pCollect(P0), cf = 1;
    const g = P.reduce((s, m) => gcd(s, m.c), 0);
    if(g > 1){ cf = g; P = P.map(m => Mo(m.c / g, m.v)); }
    const out = { cf, inner:P };
    if(P.length === 2){
      let [t1, t2] = P;
      if(t1.c < 0 && t2.c > 0) [t1, t2] = [t2, t1];
      if(t1.c > 0 && t2.c < 0){
        const a = mSqrt(t1), b = mSqrt(mNeg(t2));
        if(a && b) return Object.assign(out, { id:"dos", A:a, B:b });
        return Object.assign(out, { id:null, miss:"notsq", ns:{ a:!!a, b:!!b } });
      }
      if(t1.c > 0 && t2.c > 0 && mSqrt(t1) && mSqrt(t2)) return Object.assign(out, { id:null, miss:"sum", A:mSqrt(t1), B:mSqrt(t2) });
      return Object.assign(out, { id:null, miss:"other" });
    }
    if(P.length === 3){
      const [t1, t2, t3] = P;
      const a = mSqrt(t1), b = t3.c > 0 ? mSqrt(t3) : null;
      if(a && t3.c < 0 && mSqrt(mNeg(t3))) return Object.assign(out, { id:null, miss:"neg", A:a, B:mSqrt(mNeg(t3)) });
      if(a && b){
        const ab2 = mMul(Mo(2, {}), mMul(a, b));
        if(mKey(ab2) === mKey(t2)){
          if(t2.c === ab2.c) return Object.assign(out, { id:"pp", A:a, B:b });
          if(t2.c === -ab2.c) return Object.assign(out, { id:"pm", A:a, B:b });
          /* the right kind of middle, the wrong size: a square with the corner short or over */
          const h2 = Math.abs(t2.c) / (2 * a.c);
          if(Number.isInteger(h2) && isNum(b) && h2 <= 10) return Object.assign(out, { id:null, miss:"mid", A:a, B:b, h:h2, sg:t2.c > 0 ? 1 : -1, k:b.c * b.c - h2 * h2, cst:b.c * b.c });
          return Object.assign(out, { id:null, miss:"midx", A:a, B:b });
        }
      }
      /* a square, the right kind of middle, and a number that isn't a square: still close to a square */
      if(a && !isNum(a) && isNum(t3) && t3.c > 0 && mKey(t2) === mKey(a)){
        const h2 = Math.abs(t2.c) / (2 * a.c);
        if(Number.isInteger(h2) && h2 <= 10 && t3.c <= 100) return Object.assign(out, { id:null, miss:"mid", A:a, B:null, h:h2, sg:t2.c > 0 ? 1 : -1, k:t3.c - h2 * h2, cst:t3.c, ns:{ a:true, b:false } });
      }
      return Object.assign(out, { id:null, miss:"other" });
    }
    return Object.assign(out, { id:null, miss:"other" });
  }
  function spotFromP(P){
    const c = classify(P);
    const q = { tab:4, mode:"spot", P:pCollect(P), text:pStr(pCollect(P)), cf:c.cf > 1 ? c.cf : 0, inner:c.inner };
    if(c.id){ Object.assign(q, { id:c.id, A:c.A, B:c.B, verdict:c.id }); q.ans = (q.cf || "") + factorStr(c.id, c.A, c.B); }
    else { Object.assign(q, { id:c.miss === "mid" ? (c.sg > 0 ? "pp" : "pm") : null, verdict:"none", miss:c.miss, A:c.A || null, B:c.B || null, h:c.h, sg:c.sg, k:c.k, cst:c.cst, ns:c.ns }); q.ans = null; }
    q.lets = [...new Set(q.P.flatMap(mLets))].sort();
    return q;
  }
  /* ---------- end of the copy from the teaching tool ---------- */

  /* =====================================================================
     WRITING MATHS. A maths string in, HTML out: letters italic, ² raised,
     numbers from 10 000 with a narrow no-break space.
     ===================================================================== */
  const SUPN = { "²":2, "³":3, "⁴":4, "⁵":5, "⁶":6, "⁷":7, "⁸":8, "⁹":9 };
  const MH = s => esc(s).replace(/(\d) (?=\d{3}(?!\d))/g, "$1 ").replace(/&[a-z]+;|[a-z]/g, ch => ch.length > 1 ? ch : `<i>${ch}</i>`)
    .replace(/[²³⁴⁵⁶⁷⁸⁹]/g, ch => `<sup class="pw">${SUPN[ch]}</sup>`);
  const M = s => `<span class="nw">${MH(s)}</span>`;
  const LVi = l => `<i>${l}</i>`;
  const EQN = (h, at) => `<span class="eqn"${at ? ` data-at='${JSON.stringify(at)}'` : ""}>${h}</span>`;
  const tmH = (m, cls) => `<span class="tm ${cls}">${MH(mBody(m))}</span>`;
  const opH = s => `<span class="op">${s}</span>`;
  const PATTERN = { pp:"(a + b)²", pm:"(a − b)²", dos:"(a + b)(a − b)" };
  const RULE = { pp:"a² + 2ab + b²", pm:"a² − 2ab + b²", dos:"a² − b²" };
  const WHAT = { pp:"a perfect square", pm:"a perfect square", dos:"a difference of two squares" };
  const T = (c, l) => l ? Mo(c, { [l]:1 }) : Mo(c, {});

  /* =====================================================================
     A SPECIAL PRODUCT, both ways
     ===================================================================== */
  function SPx(id, A, B, flip){
    const P = expandId(id, A, B);
    return { id, A, B, flip:!!flip, P, fac:factorStr(id, A, B, flip), exp:patText(id, A, B), std:pStr(P), sub:subStr(id, A, B),
      key:id + ":" + mStr(A) + ":" + mStr(B), lets:[...new Set([A, B].flatMap(mLets))].sort() };
  }
  /* how a factorising question is written: standard order, or the number first (49 − x²) when a is the number */
  const qOf = sp => isNum(sp.A) ? sp.exp : sp.std;
  const pieces = sp => ({ A2:mMul(sp.A, sp.A), B2:mMul(sp.B, sp.B), AB:mMul(sp.A, sp.B), AB2:mMul(Mo(2, {}), mMul(sp.A, sp.B)) });
  /* the expansion with each piece in the picture's colour: a² purple, 2ab blue, b² amber */
  function roleH(sp){
    const p = pieces(sp);
    if(sp.id === "dos") return `${tmH(p.A2, "k2")}${opH(MINUS)}${tmH(p.B2, "k0")}`;
    return `${tmH(p.A2, "k2")}${opH(sp.id === "pp" ? "+" : MINUS)}${tmH(p.AB2, "k1")}${opH("+")}${tmH(p.B2, "k0")}`;
  }
  const abH = sp => `${LVi("a")} = ${M(mStr(sp.A))}, ${LVi("b")} = ${M(mStr(sp.B))}`;
  /* expanding: (2x + 3)² = (2x)² + 2 × 2x × 3 + 3² = 4x² + 12x + 9 */
  const expChain = sp => EQN(`${MH(sp.fac)} = ${MH(sp.sub)} = ${roleH(sp)}`);
  /* factorising: the two squares, the middle checked, the sides read */
  function facChain(sp, lead){
    const p = pieces(sp), A = sp.A, B = sp.B;
    /* x² is plainly a square: say so rather than write x² = x² */
    const sqOf = (m2, m) => bare(m) && !isNum(m) ? `${M(mStr(m2))} is a square` : EQN(`${MH(mStr(m2))} = ${MH(sqW(m))}`);
    const sq = `${sqOf(p.A2, A)} and ${sqOf(p.B2, B)}`;
    const end = EQN(`${MH(lead || qOf(sp))} = ${MH(factorStr(sp.id, A, B))}`);
    if(sp.id === "dos") return `${sq}: one square takes away the other and there is no middle term, so ${end}.`;
    const g = sp.id === "pp" ? "" : MINUS;
    return `${sq}; the middle term is ${EQN(`${g}2 × ${MH(mFac(A))} × ${MH(mFac(B))} = ${g}${MH(mStr(p.AB2))}`)} ✓, so ${end}.`;
  }

  /* =====================================================================
     THE NUMBERS: 103², 98², 47 × 53, 61² − 39²
     ===================================================================== */
  function NUMx(id, a, b, o){
    o = o || {};
    const sp = { id, a, b, num:true, numF:!!o.numF, flip:!!o.flip, A:T(a), B:T(b) };
    sp.val = sp.numF ? a * a - b * b : id === "pp" ? (a + b) * (a + b) : id === "pm" ? (a - b) * (a - b) : (a - b) * (a + b);
    sp.text = sp.numF ? `${nfmt(a)}² − ${nfmt(b)}²` : id === "pp" ? `${nfmt(a + b)}²` : id === "pm" ? `${nfmt(a - b)}²` : sp.flip ? `${nfmt(a + b)} × ${nfmt(a - b)}` : `${nfmt(a - b)} × ${nfmt(a + b)}`;
    sp.split = sp.numF ? `(${a} + ${b})(${a} − ${b})` : id === "pp" ? `(${a} + ${b})²` : id === "pm" ? `(${a} − ${b})²` : sp.flip ? `(${a} + ${b})(${a} − ${b})` : `(${a} − ${b})(${a} + ${b})`;
    sp.key = "n:" + sp.text;
    return sp;
  }
  function numChain(sp){
    const a = sp.a, b = sp.b, A = nfmt(a), B = nfmt(b);
    if(sp.numF) return EQN(`${MH(sp.text)} = ${MH(sp.split)} = ${MH(`${nfmt(a + b)} × ${nfmt(a - b)}`)} = ${MH(nfmt(sp.val))}`);
    if(sp.id === "dos") return EQN(`${MH(sp.text)} = ${MH(sp.split)} = ${MH(`${A}² − ${B}²`)} = ${MH(`${nfmt(a * a)} − ${nfmt(b * b)}`)} = ${MH(nfmt(sp.val))}`);
    const g = sp.id === "pp" ? "+" : "−";
    return EQN(`${MH(sp.text)} = ${MH(sp.split)} = ${MH(`${A}² ${g} 2 × ${A} × ${B} + ${B}²`)} = ${MH(`${nfmt(a * a)} ${g} ${nfmt(2 * a * b)} + ${nfmt(b * b)}`)} = ${MH(nfmt(sp.val))}`);
  }
  const N_ = {
    pp:[ () => NUMx("pp", pick([20, 30, 100]), rnd(1, 3)), () => pick([() => NUMx("pp", 100, rnd(4, 9)), () => NUMx("pp", 50, rnd(1, 4)), () => NUMx("pp", 30, rnd(1, 4)), () => NUMx("pp", 20, rnd(4, 9))])(),
      () => pick([() => NUMx("pp", 100, rnd(4, 12)), () => NUMx("pp", 50, rnd(2, 6)), () => NUMx("pp", 70, rnd(1, 4)), () => NUMx("pp", 40, rnd(1, 5))])(),
      () => pick([() => NUMx("pp", 200, rnd(1, 9)), () => NUMx("pp", 1000, rnd(1, 9)), () => NUMx("pp", 300, rnd(1, 4))])() ],
    pm:[ () => NUMx("pm", pick([20, 30, 100]), rnd(1, 2)), () => pick([() => NUMx("pm", 100, rnd(1, 4)), () => NUMx("pm", 50, rnd(1, 3)), () => NUMx("pm", 20, rnd(1, 3))])(),
      () => pick([() => NUMx("pm", 100, rnd(2, 8)), () => NUMx("pm", 50, rnd(1, 4)), () => NUMx("pm", 40, rnd(1, 3)), () => NUMx("pm", 60, rnd(1, 3))])(),
      () => pick([() => NUMx("pm", 200, rnd(1, 5)), () => NUMx("pm", 1000, rnd(1, 9)), () => NUMx("pm", 500, rnd(1, 4))])() ],
    dos:[ () => NUMx("dos", pick([20, 30, 50]), rnd(1, 3), { flip:Math.random() < .5 }), () => NUMx("dos", pick([20, 30, 40, 50, 100]), rnd(1, 4), { flip:Math.random() < .5 }),
      () => Math.random() < .5 ? NUMx("dos", pick([30, 40, 50, 60, 70, 80, 100]), rnd(2, 6), { flip:Math.random() < .5 })
        : (() => { const pr = pick([[61, 39], [57, 43], [55, 45], [83, 17], [75, 25], [104, 96], [102, 98], [51, 49], [65, 35], [72, 28]]); return NUMx("dos", pr[0], pr[1], { numF:true }); })(),
      () => Math.random() < .5 ? NUMx("dos", pick([100, 200, 1000]), rnd(2, 9), { flip:Math.random() < .5 })
        : (() => { const a = pick([2026, 1999, 2025, 501, 1003, 997]), d = pick([1, 2, 3, 4]); return NUMx("dos", a, a - 2 * d, { numF:true }); })() ]
  };

  /* =====================================================================
     THE LEVELS: which a and b
       Sweet  x ± a number                          (x + 3)², (x − 4)², (x + 5)(x − 5)
       Mild   a number in front, the number first   (2x + 3)², (7 − x)², (3x + 4)(3x − 4)
       Medium two pronumerals, bigger numbers       (3x − 2y)², (5a + 2b)(5a − 2b), (7x + 4)²
       Spicy  powers and products of pronumerals    (x² + 3)², (xy − 4)², (4p − 7q)², x⁴ − 9y²
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const ONE = ["m", "p", "t", "n", "w", "k"];
  const PAIRS = [["x", "y"], ["m", "n"], ["p", "q"], ["s", "t"]];
  const coK = (lo, hi, blo, bhi) => { let k, b, g = 0; do { k = rnd(lo, hi); b = rnd(blo, bhi); } while(gcd(k, b) !== 1 && g++ < 60); return [k, b]; };
  const letterFor = (lv, o) => o.letters === "x" || lv === "sweet" || Math.random() < .6 ? "x" : pick(ONE);
  const pairOf = o => o.letters === "x" ? ["x", "y"] : pick(PAIRS);
  /* o.noFirst: a always the pronumeral (pictures and some sections); o.fac: a factorising question */
  function pairFor(lv, id, o, f){
    f = f || {};
    const L = letterFor(lv, o);
    if(lv === "sweet") return { A:T(1, L), B:T(rnd(2, id === "dos" ? 10 : 9)) };
    if(lv === "mild"){
      const r = Math.random();
      if(r < .55){ const [k, b] = coK(2, 5, f.fac ? 2 : 1, 7); return { A:T(k, L), B:T(b) }; }
      if(r < .75 && !f.noFirst && id !== "pp") return { A:T(rnd(3, 9)), B:T(1, L) };
      return { A:T(1, L), B:T(rnd(10, 12)) };
    }
    if(lv === "medium"){
      if(Math.random() < .5){ const [u, w] = pairOf(o); let k, l; do { [k, l] = coK(1, 5, 1, 5); } while(k === l); return { A:T(k, u), B:T(l, w) }; }
      const [k, b] = coK(2, 9, 2, 11); return { A:T(k, L), B:T(b) };
    }
    /* spicy: a pronumeral squared, a product of two, or big coefficients on two */
    const r = Math.random(), [u, w] = pairOf(o);
    /* b is never a square here: x⁴ − 16 would factorise again */
    if(r < .3){ let k, b; do { k = pick([1, 1, 2, 3]); b = pick([2, 3, 5, 6, 7]); } while(gcd(k, b) !== 1); return { A:Mo(k, { [L]:2 }), B:T(b) }; }
    if(r < .5) return { A:Mo(1, { [u]:1, [w]:1 }), B:T(rnd(2, 9)) };
    if(r < .8){ let k, l; do { [k, l] = coK(2, 9, 1, 9); } while(k === l); return { A:T(k, u), B:T(l, w) }; }
    let k, l; do { k = pick([1, 2, 3]); l = pick([1, 2, 3, 5]); } while(gcd(k, l) !== 1); return { A:Mo(k, { [u]:2 }), B:T(l, w) };
  }
  function fresh(gen, used, ok){
    for(let t = 0; t < 300; t++){ const sp = gen(); if(!sp) continue; if(used.has(sp.key)) continue; if(ok && !ok(sp)) continue; used.add(sp.key); return sp; }
    return gen();
  }
  const spFor = (lv, id, o, used, f) => fresh(() => { const p = pairFor(lv, id, o, f); return SPx(id, p.A, p.B, id === "dos" && Math.random() < .5); }, used);
  /* the patterns ticked, dealt in turn from a shuffled deck, section by section */
  let DECK = {};
  function kindAt(sec, i, o, allowed){
    const ks = allowed ? o.kinds.filter(k => allowed.includes(k)) : o.kinds;
    const list = ks.length ? ks : (allowed || o.kinds);
    if(!DECK[sec] || i === 0 || DECK[sec].src !== list.join()){ DECK[sec] = shuffle(list); DECK[sec].src = list.join(); }
    return DECK[sec][i % DECK[sec].length];
  }

  /* any list dealt in turn from a shuffled deck, so two questions in a section don't repeat a kind */
  let DECK2 = {};
  function deckAt(key, i, list){
    if(!DECK2[key] || i === 0 || DECK2[key].src !== list.join()){ DECK2[key] = shuffle(list); DECK2[key].src = list.join(); }
    return DECK2[key][i % DECK2[key].length];
  }

  /* =====================================================================
     THE PICTURES, in millimetres (the tool's pieces, the tool's colours)
     ===================================================================== */
  let UID = 0;
  const n2 = v => String(Math.round(v * 100) / 100);
  const FONT = "Cambria Math,'STIX Two Math','Latin Modern Math',Cambria,Georgia,serif";
  const PAL = { a2:["#ede9fe", "#7c3aed", "#6d28d9"], ab:["#dbeafe", "#2563eb", "#1d4ed8"], b2:["#fef3c7", "#d97706", "#92400e"],
    ans:["#dcfce7", "#16a34a", "#15803d"], take:["#fce7f3", "#db2777", "#be185d"] };
  const fillOf = (o, k) => o.bw ? (k === "ans" ? "#f3f4f6" : "#ffffff") : PAL[k][0];
  const strokeOf = (o, k) => o.bw ? "#111827" : PAL[k][1];
  const inkOf = (o, k) => o.bw ? "#111827" : PAL[k][2];
  /* the width of a label (mm), roughly: maths fonts run about half an em a character */
  const tw = (s, sz) => [...String(s)].reduce((w, ch) => w + (SUPN[ch] ? .4 : ch === " " ? .28 : /[−+×=]/.test(ch) ? .78 : .56), 0) * sz + .6;
  /* maths as SVG text: letters italic, ² raised */
  function svgM(s, x, y, o){
    o = o || {};
    const sz = o.size || 3.8, segs = [];
    for(const ch of String(s)){
      const k = SUPN[ch] ? "s" : /[a-z]/.test(ch) ? "i" : "n", t = SUPN[ch] ? String(SUPN[ch]) : ch;
      const last = segs[segs.length - 1];
      if(last && last.k === k) last.t += t; else segs.push({ k, t });
    }
    let up = false, h = "";
    segs.forEach(g => {
      const dy = g.k === "s" ? (up ? 0 : -sz * .42) : (up ? sz * .42 : 0);
      up = g.k === "s";
      h += `<tspan${dy ? ` dy="${n2(dy)}"` : ""}${g.k === "s" ? ` font-size="${n2(sz * .66)}"` : ""}${g.k === "i" ? ' font-style="italic"' : ""}>${esc(g.t).replace(/ /g, " ")}</tspan>`;
    });
    return `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(sz)}" text-anchor="${o.anchor || "middle"}" dominant-baseline="central" fill="${o.col || "#111827"}" font-family="${FONT}" font-weight="${o.w || 600}"${o.rot ? ` transform="rotate(${o.rot} ${n2(x)} ${n2(y)})"` : ""}>${h}</text>`;
  }
  /* a side marked with its length: a thin line with end ticks, the length beside it (or a line to write it on) */
  function hdim(x1, x2, y, lab, o){
    const t = .9;
    let s = `<path d="M${n2(x1)} ${n2(y)}H${n2(x2)}M${n2(x1)} ${n2(y - t)}V${n2(y + t)}M${n2(x2)} ${n2(y - t)}V${n2(y + t)}" stroke="#64748b" stroke-width=".3" fill="none"/>`;
    if(lab == null) s += `<path d="M${n2((x1 + x2) / 2 - 5)} ${n2(y - 1.6)}H${n2((x1 + x2) / 2 + 5)}" stroke="#111827" stroke-width=".35"/>`;
    else s += svgM(lab, (x1 + x2) / 2, y - 2.5, { size:o.lsz || 3.7, col:o.lcol });
    return s;
  }
  function vdim(y1, y2, x, lab, o){
    const t = .9;
    let s = `<path d="M${n2(x)} ${n2(y1)}V${n2(y2)}M${n2(x - t)} ${n2(y1)}H${n2(x + t)}M${n2(x - t)} ${n2(y2)}H${n2(x + t)}" stroke="#64748b" stroke-width=".3" fill="none"/>`;
    if(lab == null) s += `<path d="M${n2(x - 11.5)} ${n2((y1 + y2) / 2 + 1.6)}H${n2(x - 1.6)}" stroke="#111827" stroke-width=".35"/>`;
    else s += svgM(lab, x - 1.6, (y1 + y2) / 2, { size:o.lsz || 3.7, anchor:"end", col:o.lcol });
    return s;
  }
  const hatch = (id, col, cross) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="2.2" height="2.2" patternTransform="rotate(45)"><path d="M0 0V2.2" stroke="${col}" stroke-width=".45"/>${cross ? `<path d="M0 0H2.2" stroke="${col}" stroke-width=".45"/>` : ""}</pattern>`;
  const R = (x, y, w, h, fill, stroke, sw, extra) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw || .4}"${extra || ""}/>`;
  const svgWrap = (W, H, s, cls) => `<svg class="${cls || "apic"}" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${s}</svg>`;
  /* labels: o.a, o.b are the two lengths (null = a line to write on); cells: the four pieces (null = blank) */
  function ppSVG(o){
    const LA = o.LA || 26, LB = o.LB || 12, S = LA + LB, sz = o.size || 3.9, lsz = o.lsz || 3.7;
    const lw = Math.max(o.a == null ? 12 : tw(o.a, lsz), o.b == null ? 12 : tw(o.b, lsz));
    const X0 = lw + 5, Y0 = 7, W = X0 + S + 1.5, H = Y0 + S + (o.note ? 5.5 : 1.2);
    const c = o.cells || {}, lc = o.lcol;
    let s = R(X0, Y0, LA, LA, fillOf(o, "a2"), strokeOf(o, "a2")) + R(X0 + LA, Y0, LB, LA, fillOf(o, "ab"), strokeOf(o, "ab"))
      + R(X0, Y0 + LA, LA, LB, fillOf(o, "ab"), strokeOf(o, "ab")) + R(X0 + LA, Y0 + LA, LB, LB, fillOf(o, "b2"), strokeOf(o, "b2"))
      + R(X0, Y0, S, S, "none", "#111827", .6);
    s += hdim(X0, X0 + LA, Y0 - 2.4, o.a, { lsz, lcol:lc }) + hdim(X0 + LA, X0 + S, Y0 - 2.4, o.b, { lsz, lcol:lc });
    s += vdim(Y0, Y0 + LA, X0 - 2.4, o.a, { lsz, lcol:lc }) + vdim(Y0 + LA, Y0 + S, X0 - 2.4, o.b, { lsz, lcol:lc });
    const cell = (t, x, y, k, z) => t ? svgM(t, x, y, { size:z || sz, col:inkOf(o, k) }) : "";
    const fit = (t, w) => Math.min(sz, (w - 1.4) / Math.max(1, tw(t || "", 1)));
    s += cell(c.aa, X0 + LA / 2, Y0 + LA / 2, "a2") + cell(c.ab, X0 + LA + LB / 2, Y0 + LA / 2, "ab", fit(c.ab, LB))
      + cell(c.ba, X0 + LA / 2, Y0 + LA + LB / 2, "ab") + cell(c.bb, X0 + LA + LB / 2, Y0 + LA + LB / 2, "b2", fit(c.bb, LB));
    if(o.note) s += `<text x="${n2(X0 + S / 2)}" y="${n2(Y0 + S + 3.4)}" font-size="2.6" text-anchor="middle" fill="#64748b" font-family="Inter,system-ui,sans-serif" font-weight="800">${esc(o.note)}</text>`;
    return svgWrap(W, H, s);
  }
  /* (a − b)²: the whole square a, the two strips taken away, the corner given back; the square left is green */
  function pmSVG(o){
    const LA = o.LA || 38, LB = o.LB || 12, G = LA - LB, sz = o.size || 3.9, lsz = o.lsz || 3.7, lc = o.lcol;
    const lw = Math.max(o.amb == null ? 12 : tw(o.amb, lsz), o.b == null ? 12 : tw(o.b, lsz));
    const X0 = lw + 5, Y0 = 12.5, W = X0 + LA + 1.5, H = Y0 + LA + (o.note ? 5.5 : 1.2);
    const h1 = "pm" + (++UID), h2 = "pm" + (++UID), c = o.cells || {};
    let s = `<defs>${hatch(h1, strokeOf(o, "take"))}${hatch(h2, strokeOf(o, "b2"), true)}</defs>`;
    s += R(X0, Y0, G, G, fillOf(o, "ans"), strokeOf(o, "ans"), .5);
    s += R(X0 + G, Y0, LB, LA, `url(#${h1})`, strokeOf(o, "take")) + R(X0, Y0 + G, LA, LB, `url(#${h1})`, strokeOf(o, "take"));
    s += R(X0 + G, Y0 + G, LB, LB, o.bw ? "#fff" : fillOf(o, "b2"), strokeOf(o, "b2")) + R(X0 + G, Y0 + G, LB, LB, `url(#${h2})`, strokeOf(o, "b2"));
    s += R(X0, Y0, LA, LA, "none", "#111827", .6);
    s += hdim(X0, X0 + LA, Y0 - 7.4, o.a, { lsz, lcol:lc }) + hdim(X0, X0 + G, Y0 - 2.4, o.amb, { lsz, lcol:lc }) + hdim(X0 + G, X0 + LA, Y0 - 2.4, o.b, { lsz, lcol:lc });
    s += vdim(Y0, Y0 + G, X0 - 2.4, o.amb, { lsz, lcol:lc }) + vdim(Y0 + G, Y0 + LA, X0 - 2.4, o.b, { lsz, lcol:lc });
    const lab = (t, x, y, k, z, rot) => t ? `<g>${svgM(t, x, y, { size:z || sz, col:inkOf(o, k), rot })}</g>` : "";
    const halo = (t, x, y, z) => t ? `<rect x="${n2(x - tw(t, z) / 2 - .8)}" y="${n2(y - z * .62)}" width="${n2(tw(t, z) + 1.6)}" height="${n2(z * 1.24)}" rx=".8" fill="#fff" opacity=".9"/>` : "";
    const zs = Math.min(sz, (LB - 1.6) / Math.max(1, tw(c.s1 || "", 1)));
    s += lab(c.ans, X0 + G / 2, Y0 + G / 2, "ans");
    s += halo(c.s1, X0 + G + LB / 2, Y0 + LA / 2.6, zs) + lab(c.s1, X0 + G + LB / 2, Y0 + LA / 2.6, "take", zs);
    s += halo(c.s2, X0 + LA / 2.6, Y0 + G + LB / 2, sz) + lab(c.s2, X0 + LA / 2.6, Y0 + G + LB / 2, "take");
    const zc = Math.min(sz, (LB - 1.6) / Math.max(1, tw(c.cor || "", 1)));
    s += halo(c.cor, X0 + G + LB / 2, Y0 + G + LB / 2, zc) + lab(c.cor, X0 + G + LB / 2, Y0 + G + LB / 2, "b2", zc);
    if(o.note) s += `<text x="${n2(X0 + LA / 2)}" y="${n2(Y0 + LA + 3.4)}" font-size="2.6" text-anchor="middle" fill="#64748b" font-family="Inter,system-ui,sans-serif" font-weight="800">${esc(o.note)}</text>`;
    return svgWrap(W, H, s);
  }
  /* (a + b)(a − b): the rectangle, cut at a; the strip turned and slid under: a square with a square missing */
  function dosSVG(o){
    const LA = o.LA || 26, LB = o.LB || 10, G = LA - LB, sz = o.size || 3.7, lsz = o.lsz || 3.5, lc = o.lcol;
    const lw = Math.max(o.amb == null ? 12 : tw(o.amb, lsz), 4);
    const X0 = lw + 5, Y0 = 7, gap = 15;
    const X1 = X0 + LA + LB + gap + Math.max(o.a == null ? 12 : tw(o.a, lsz), 3) + 4.6;
    const c = o.cells || {}, W = X1 + LA + 1.5, H = Y0 + LA + (c.L ? 6.5 : 1.2);
    const h1 = "dq" + (++UID);
    let s = `<defs>${hatch(h1, strokeOf(o, "take"))}</defs>`;
    /* the rectangle (a + b) by (a − b), the strip b wide on the right */
    s += R(X0, Y0, LA, G, fillOf(o, "a2"), strokeOf(o, "a2")) + R(X0 + LA, Y0, LB, G, o.bw ? "#fff" : fillOf(o, "take"), strokeOf(o, "take"))
      + R(X0 + LA, Y0, LB, G, `url(#${h1})`, strokeOf(o, "take")) + R(X0, Y0, LA + LB, G, "none", "#111827", .6);
    s += `<path d="M${n2(X0 + LA)} ${n2(Y0 - 1)}V${n2(Y0 + G + 1)}" stroke="#111827" stroke-width=".45" stroke-dasharray="1.2 .9"/>`;
    s += hdim(X0, X0 + LA, Y0 - 2.4, o.a, { lsz, lcol:lc }) + hdim(X0 + LA, X0 + LA + LB, Y0 - 2.4, o.b, { lsz, lcol:lc });
    s += vdim(Y0, Y0 + G, X0 - 2.4, o.amb, { lsz, lcol:lc });
    /* the arrow: cut and turn */
    const ax = X0 + LA + LB + 2.5, ay = Y0 + G / 2;
    s += `<path d="M${n2(ax)} ${n2(ay)}H${n2(ax + gap - 5)}" stroke="#475569" stroke-width=".5" marker-end="url(#${h1}a)"/>`
      + `<defs><marker id="${h1}a" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#475569"/></marker></defs>`
      + `<text x="${n2(ax + (gap - 5) / 2)}" y="${n2(ay - 2.4)}" font-size="2.5" text-anchor="middle" fill="#475569" font-family="Inter,system-ui,sans-serif" font-weight="800">cut, turn</text>`;
    /* the L: the first piece on top, the strip turned under it, the corner missing */
    s += R(X1, Y0, LA, G, fillOf(o, "a2"), strokeOf(o, "a2")) + R(X1, Y0 + G, G, LB, o.bw ? "#fff" : fillOf(o, "take"), strokeOf(o, "take"))
      + R(X1, Y0 + G, G, LB, `url(#${h1})`, strokeOf(o, "take"));
    s += `<path d="M${n2(X1)} ${n2(Y0)}H${n2(X1 + LA)}V${n2(Y0 + G)}H${n2(X1 + G)}V${n2(Y0 + LA)}H${n2(X1)}Z" fill="none" stroke="#111827" stroke-width=".6"/>`;
    s += R(X1 + G, Y0 + G, LB, LB, "none", "#94a3b8", .4, ' stroke-dasharray="1 .8"');
    s += hdim(X1, X1 + LA, Y0 - 2.4, o.a, { lsz, lcol:lc }) + vdim(Y0, Y0 + LA, X1 - 2.4, o.a, { lsz, lcol:lc });
    s += svgM(o.bs == null ? "" : o.bs, X1 + G + LB / 2, Y0 + G + LB / 2, { size:Math.min(lsz, (LB - 1) / Math.max(1, tw(o.bs || "", 1))), col:"#64748b" });
    if(c.rect) s += svgM(c.rect, X0 + (LA + LB) / 2, Y0 + G + 4.2, { size:sz * .92, col:inkOf(o, "a2") });
    if(c.L) s += svgM(c.L, X1 + LA / 2, Y0 + LA + 4.2, { size:sz * .92, col:inkOf(o, "a2") });
    return svgWrap(W, H, s);
  }
  /* a photo in a frame: the frame is the outer square take away the inner one */
  function frameSVG(o){
    const S = 40, Wf = 7, lsz = 3.6, I = S - 2 * Wf;
    const X0 = Math.max(tw(o.w, lsz), 4) + 4.2, Y0 = 7, W = X0 + S + 1.5, H = Y0 + S + (o.note ? 5.5 : 1.2);
    let s = R(X0, Y0, S, S, o.bw ? "#e5e7eb" : PAL.ab[0], strokeOf(o, "ab"), .5) + R(X0 + Wf, Y0 + Wf, I, I, "#ffffff", "#111827", .5);
    s += hdim(X0, X0 + S, Y0 - 2.4, o.out, { lsz }) + hdim(X0 + Wf + 1.5, X0 + Wf + I - 1.5, Y0 + Wf + 7.2, o.x, { lsz });
    s += vdim(Y0, Y0 + Wf, X0 - 2.4, o.w, { lsz });
    s += `<text x="${n2(X0 + S / 2)}" y="${n2(Y0 + S / 2 + 2)}" font-size="3" text-anchor="middle" fill="#64748b" font-family="Inter,system-ui,sans-serif" font-weight="800">photo</text>`;
    if(o.cell) s += svgM(o.cell, X0 + S / 2, Y0 + S - Wf / 2, { size:3.4, col:inkOf(o, "ab") });
    if(o.note) s += `<text x="${n2(X0 + S / 2)}" y="${n2(Y0 + S + 3.4)}" font-size="2.6" text-anchor="middle" fill="#64748b" font-family="Inter,system-ui,sans-serif" font-weight="800">${esc(o.note)}</text>`;
    return svgWrap(W, H, s);
  }
  /* the picture of a spec, labelled (o.lab: "print" | "blank" | "key"), the pieces named in the key */
  function picOf(sp, o){
    const p = sp.num ? null : pieces(sp), key = o.key, lab = o.lab || "print";
    const L = s => lab === "blank" && !key ? null : s;
    const lcol = lab === "blank" && key ? (o.bw ? "#111827" : "#15803d") : null;
    const a = sp.num ? nfmt(sp.a) : mStr(sp.A), b = sp.num ? nfmt(sp.b) : mStr(sp.B);
    const nm = m => sp.num ? nfmt(m.c) : mStr(m);
    const note = sp.num ? "not to scale" : o.note;
    if(sp.id === "pp"){
      const cells = key ? { aa:nm(mMul(sp.A, sp.A)), ab:nm(mMul(sp.A, sp.B)), ba:nm(mMul(sp.A, sp.B)), bb:nm(mMul(sp.B, sp.B)) } : {};
      return ppSVG({ a:L(a), b:L(b), cells, bw:o.bw, note, lcol, LA:o.LA, LB:o.LB });
    }
    if(sp.id === "pm"){
      const amb = sp.num ? nfmt(sp.a - sp.b) : `${a} − ${b}`;
      const cells = { ans:sp.num ? `${nfmt(sp.a - sp.b)}²` : `(${a} − ${b})²` };
      if(key) Object.assign(cells, { s1:nm(mMul(sp.A, sp.B)), s2:nm(mMul(sp.A, sp.B)), cor:nm(mMul(sp.B, sp.B)) });
      return pmSVG({ a:L(a), amb:L(amb), b:L(b), cells, bw:o.bw, note, lcol });
    }
    const amb = sp.num ? nfmt(sp.a - sp.b) : `${a} − ${b}`;
    const cells = key ? { rect:sp.num ? `${nfmt(sp.a + sp.b)} × ${nfmt(sp.a - sp.b)}` : `(${a} + ${b})(${a} − ${b})`, L:sp.num ? `${nfmt(sp.a * sp.a)} − ${nfmt(sp.b * sp.b)}` : `${nm(mMul(sp.A, sp.A))} − ${nm(mMul(sp.B, sp.B))}` } : {};
    return dosSVG({ a:L(a), b:L(b), amb:L(amb), bs:lab === "blank" && !key ? "" : b, cells, bw:o.bw, lcol });
  }

  /* =====================================================================
     THE QUESTIONS, section by section
     ===================================================================== */
  const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
  let lastNames = [];
  function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }

  /* A: the area model (the picture fades: labelled, then the student labels it, then the proof with a and b) */
  function qArea(lv, i, o, used){
    const id = kindAt("A", i, o);
    if(lv === "spicy" && !used.has("prove:" + id)){ used.add("prove:" + id); return { kind:"area", sp:SPx(id, Mo(1, { a:1 }), Mo(1, { b:1 })), prove:true, lab:"print" }; }
    const sp = fresh(() => {
      let A, B;
      if(lv === "sweet") { A = T(1, letterFor(lv, o)); B = T(rnd(2, 9)); }
      else if(lv === "mild"){ const [k, b] = coK(2, 4, 1, 6); A = T(k, letterFor(lv, o)); B = T(b); }
      else if(lv === "medium" && Math.random() < .5){ const [k, b] = coK(2, 5, 2, 7); A = T(k, letterFor(lv, o)); B = T(b); }
      else { const [u, w] = pairOf(o); let k, l; do { [k, l] = coK(1, 4, 1, 4); } while(k === l); A = T(k, u); B = T(l, w); }
      return SPx(id, A, B, false);
    }, used);
    return { kind:"area", sp, lab:lv === "medium" && o.pictures !== "all" ? "blank" : "print" };
  }
  /* B: expand */
  function qExpand(lv, i, o, used){ const id = kindAt("B", i, o); return { kind:"exp", sp:spFor(lv, id, o, used) }; }
  /* C: in your head */
  function qNum(lv, i, o, used){
    const id = kindAt("C", i, o), L = LVI[lv];
    const sp = fresh(() => N_[id][L](), used, s => s.val > 0);
    return { kind:"num", sp };
  }
  /* D: factorise */
  function qFactor(lv, i, o, used){ const id = kindAt("D", i, o); return { kind:"fac", sp:spFor(lv, id, o, used, { fac:true }) }; }

  /* E: which is it? Four expressions: special products and near misses */
  function nearMiss(kind, A, B){
    const A2 = mMul(A, A), B2 = mMul(B, B), AB = mMul(A, B), AB2 = mMul(Mo(2, {}), AB);
    if(kind === "sum") return [A2, B2];
    if(kind === "neg") return [A2, pick([AB2, mNeg(AB2)]), mNeg(B2)];
    if(kind === "half") return [A2, pick([AB, mNeg(AB)]), B2];
    if(kind === "notsq"){ let c; do { c = rnd(2, 50); } while(Number.isInteger(Math.sqrt(c))); return [A2, Mo(-c, {})]; }
    /* mid: the right kind of middle term, the wrong number */
    const b = isNum(B) ? B.c : 3; let h; do { h = rnd(Math.max(1, b - 3), b + 3); } while(h === b);
    return isNum(B) ? [A2, Mo((Math.random() < .5 ? 1 : -1) * 2 * h * A.c, A.v), B2] : [A2, mMul(Mo((Math.random() < .5 ? 1 : -1) * (2 * h), {}), mMul(Mo(1, A.v), Mo(1, B.v))), B2];
  }
  function missWhy(c, P){
    const t = pCollect(P);
    if(c.miss === "sum") return `${M(pStr(t))} is a <b>sum</b> of two squares. ${M("(a + b)(a − b) = a² − b²")} takes one square away from the other, so it doesn't fit.`;
    if(c.miss === "neg") return `The last term is negative. In ${M("(a ± b)²")} the corner ${M("b²")} is always added, and a difference of two squares has no middle term.`;
    if(c.miss === "notsq"){ const m = t.find(x => x.c < 0) || t[t.length - 1]; return `${M(mBody(m))} is not a square ${isNum(m) ? "number" : "term"}, so it isn't ${M("a² − b²")} with a whole number for ${LVi("b")}.`; }
    if(c.miss === "mid" || c.miss === "midx"){
      const A = c.A, B = c.B, need = A && B ? mStr(mMul(Mo(2, {}), mMul(A, B))) : null;
      return need ? `For a perfect square the middle term would have to be ${M(`2 × ${mFac(A)} × ${mFac(B)} = ${need}`)} (or ${M(MINUS + need)}); here it is ${M(mStr(t[1]))}.`
        : `The last term isn't a square number, so it can't be ${M("b²")}.`;
    }
    return `It doesn't match ${M(PATTERN.pp)}, ${M(PATTERN.pm)} or ${M(PATTERN.dos)}.`;
  }
  function qSpot(lv, i, o, used){
    const L = LVI[lv], ks = o.kinds, list = [];
    const misses = L === 0 ? ["mid"] : L === 1 ? ["mid", "sum"] : ["mid", "sum", "neg", "notsq", "half"];
    const nMiss = L === 0 ? 1 : L === 1 ? pick([1, 2]) : 2;
    const order = shuffle([...Array(4 - nMiss).fill("hit"), ...Array(nMiss).fill("miss")]);
    let cfDone = L < 3;
    order.forEach((what, j) => {
      for(let t = 0; t < 80; t++){
        const id = ks[(j + i) % ks.length];
        const p = pairFor(lv === "spicy" ? "medium" : lv, id, o, { noFirst:true, fac:true });
        let P = what === "hit" ? expandId(id, p.A, p.B) : nearMiss(pick(misses), p.A, p.B), cf = 1;
        if(what === "hit" && !cfDone && Math.random() < .5){ cf = pick([2, 3, 5]); P = P.map(m => Mo(m.c * cf, m.v)); cfDone = true; }
        P = pCollect(P);
        const c = classify(P), s = pStr(P);
        const nums = s.replace(/[^\d ]/g, " ").trim().split(/\s+/).sort().join();
        if(used.has("w:" + s) || list.some(e => e.s === s || e.nums === nums)) continue;
        if(what === "hit" ? !(c.id === id && c.cf === cf) : (c.id || c.cf > 1)) continue;
        if(P.some(m => Math.abs(m.c) > 400)) continue;
        used.add("w:" + s); list.push({ P, s, c, id:c.id, nums }); break;
      }
    });
    return { kind:"spot", list };
  }

  /* F: fill the working — the answer is printed; the boxes are the steps before it */
  const tk = (t, g) => ({ t, g:!!g });
  function qWork(lv, i, o, used){
    const L = LVI[lv], nGap = [1, 2, 2, 3][L];
    const flav = deckAt("Ff", i, ["exp", "fac", "num"]);
    const id = kindAt("F", i, o);
    let sp, lines;
    if(flav === "num"){
      sp = fresh(() => N_[id][Math.min(L, 2)](), used, s => s.val > 0);
      const a = nfmt(sp.a), b = nfmt(sp.b), A2 = nfmt(sp.a * sp.a), B2 = nfmt(sp.b * sp.b), AB2 = nfmt(2 * sp.a * sp.b);
      if(sp.numF) lines = [[tk(sp.text, 0)], [tk("= ("), tk(a), tk(" + "), tk(b, 1), tk(")("), tk(a, 1), tk(" − "), tk(b), tk(")")], [tk("= "), tk(nfmt(sp.a + sp.b), 1), tk(" × "), tk(nfmt(sp.a - sp.b), 1)], [tk("= " + nfmt(sp.val))]];
      else if(id === "dos") lines = [[tk(sp.text, 0)], [tk("= " + sp.split.replace(/\d+/g, m => nfmt(+m)))], [tk("= "), tk(a, 1), tk("² − "), tk(b, 1), tk("²")], [tk("= "), tk(A2, 1), tk(" − "), tk(B2, 1)], [tk("= " + nfmt(sp.val))]];
      else { const g = id === "pp" ? " + " : " − ";
        lines = [[tk(sp.text, 0)], [tk("= ("), tk(a, 1), tk(g), tk(b, 1), tk(")²")], [tk(`= ${a}²${g}2 × ${a} × ${b} + ${b}²`)], [tk("= "), tk(A2, 1), tk(g), tk(AB2, 1), tk(" + "), tk(B2, 1)], [tk("= " + nfmt(sp.val))]]; }
    } else if(flav === "exp"){
      sp = spFor(lv === "spicy" ? "medium" : lv, id, o, used, { noFirst:true });
      const p = pieces(sp), a = mStr(sp.A), b = mStr(sp.B);
      const sqa = bare(sp.A) ? [tk(a, 1), tk("²")] : [tk("("), tk(a, 1), tk(")²")], sqb = bare(sp.B) ? [tk(b, 1), tk("²")] : [tk("("), tk(b, 1), tk(")²")];
      if(id === "dos") lines = [[tk(sp.fac, 0)], [tk("= "), ...sqa, tk(" − "), ...sqb], [tk("= " + sp.exp)]];
      else { const g = id === "pp" ? " + " : " − ";
        lines = [[tk(sp.fac, 0)], [tk("= "), ...sqa, tk(g + "2 × "), tk(mFac(sp.A), 1), tk(" × "), tk(mFac(sp.B), 1), tk(" + "), ...sqb], [tk("= " + sp.exp)]]; }
    } else {
      sp = spFor(lv === "spicy" ? "medium" : lv, id, o, used, { noFirst:true, fac:true });
      const p = pieces(sp), a = mStr(sp.A), b = mStr(sp.B);
      const ra = [tk("("), tk(a, 1), tk(")²")], rb = [tk("("), tk(b, 1), tk(")²")];
      if(id === "dos") lines = [[tk(qOf(sp), 0)], [tk("= "), ...ra, tk(" − "), ...rb], [tk("= " + factorStr("dos", sp.A, sp.B))]];
      else { const g = id === "pp" ? "" : MINUS;
        lines = [[tk(qOf(sp), 0)], [tk(`${mStr(p.A2)} = `), ...ra, tk(`, ${mStr(p.B2)} = `), ...rb], [tk(`${g}2 × `), tk(mFac(sp.A), 1), tk(" × "), tk(mFac(sp.B), 1), tk(` = ${g}${mStr(p.AB2)} ✓`)], [tk("= " + factorStr(sp.id, sp.A, sp.B))]]; }
    }
    /* choose the gaps: spread over the lines, never the first or the last line */
    const cands = [];
    lines.forEach((ln, r) => ln.forEach((t, c) => { if(t.g && r > 0 && r < lines.length - 1) cands.push({ r, c }); }));
    const chosen = shuffle(cands).slice(0, Math.min(nGap, cands.length));
    lines.forEach((ln, r) => ln.forEach((t, c) => { t.gap = chosen.some(x => x.r === r && x.c === c); }));
    return { kind:"work", flav, sp, lines };
  }

  /* G: true for every value — and why one value proves nothing */
  function qValue(lv, i, o, used){
    const id = kindAt("G", i, o), L = LVI[lv];
    const sp = fresh(() => { let A, B; if(L <= 1){ A = Mo(1, { x:1 }); B = T(rnd(2, 6)); } else { const [k, b] = coK(2, 4, 1, 5); A = T(k, "x"); B = T(b); } return SPx(id, A, B, false); }, used);
    const p = pieces(sp);
    /* the slip that agrees at x = 0 */
    const W = id === "dos" ? pCollect([p.A2, p.AB2, mNeg(p.B2)]) : pCollect([p.A2, p.B2]);
    const tests = [0, 1, 2, 10];
    return { kind:"value", sp, W, ws:pStr(W), tests, name:who() };
  }

  /* H: work backwards — what goes on each line? */
  function qBack(lv, i, o, used){
    const L = LVI[lv];
    const ALL = { c:["pp"], cN:["pm"], b:["pp", "pm"], d:["dos"], k:["pp", "pm"], dk:["dos"], back:["pp", "pm"], kk:["pp", "pm"], cts:["pp", "pm"] };
    const byL = [["c", "cN", "d"], ["b", "cN", "k", "dk"], ["back", "k", "dk", "kk"], ["back", "kk", "cts", "dk"]][L];
    let pool = byL.filter(k => ALL[k].some(id => o.kinds.includes(id)));
    if(!pool.length) pool = Object.keys(ALL).filter(k => ALL[k].some(id => o.kinds.includes(id)));
    const kind = deckAt("H", i, pool);
    const sgn = () => { const ok = ["pp", "pm"].filter(id => o.kinds.includes(id)); return ok.length ? pick(ok) : "pp"; };
    let q;
    for(let t = 0; t < 60; t++){
      if(kind === "c" || kind === "cN"){ const b = rnd(L ? 3 : 2, L ? 11 : 8), id = kind === "c" ? "pp" : "pm", sp = SPx(id, Mo(1, { x:1 }), T(b)), g = id === "pp" ? "+" : MINUS;
        q = { sp, line:[`x² ${g} ${2 * b}x + `, { v:b * b }, ` = (x ${g} `, { v:b }, ")²"] }; }
      else if(kind === "b"){ const b = rnd(3, 10), id = sgn(), sp = SPx(id, Mo(1, { x:1 }), T(b)), g = id === "pp" ? "+" : MINUS;
        q = { sp, line:[`x² ${g} `, { v:2 * b }, `x + ${b * b} = (x ${g} `, { v:b }, ")²"] }; }
      else if(kind === "d"){ const b = rnd(L ? 4 : 2, L ? 12 : 9), sp = SPx("dos", Mo(1, { x:1 }), T(b));
        q = { sp, line:["x² − ", { v:b * b }, ` = (x + ${b})(x − `, { v:b }, ")"] }; }
      else if(kind === "k"){ const [k, b] = coK(2, 5, 1, 7), id = sgn(), sp = SPx(id, T(k, "x"), T(b)), g = id === "pp" ? "+" : MINUS;
        q = { sp, line:[`${k * k}x² ${g} `, { v:2 * k * b }, `x + ${b * b} = (${k}x ${g} `, { v:b }, ")²"] }; }
      else if(kind === "dk"){ const [k, b] = coK(2, 6, 1, 9), sp = SPx("dos", T(k, "x"), T(b));
        q = { sp, line:[{ v:k * k }, `x² − ${b * b} = (${k}x + ${b})(`, { v:k }, `x − ${b})`] }; }
      else if(kind === "back"){ const [k, b] = coK(2, 6, 1, 9), id = sgn(), sp = SPx(id, T(k, "x"), T(b)), g = id === "pp" ? "+" : MINUS;
        q = { sp, line:Math.random() < .5 ? ["(", { v:k }, `x ${g} `, { v:b }, `)² = ${k * k}x² ${g} ${2 * k * b}x + `, { v:b * b }]
          : ["(", { v:k }, `x ${g} `, { v:b }, `)² = ${k * k}x² ${g} `, { v:2 * k * b }, `x + ${b * b}`] }; }
      else if(kind === "kk"){ const b = rnd(3, 12), k2 = L >= 3 && Math.random() < .5 ? pick([2, 3]) : 1, sp = SPx("pp", T(k2, "x"), T(b));
        q = { sp, kk:{ c:b * b, k2, v:2 * k2 * b } }; }
      else { const h = rnd(2, 7), c = rnd(1, h * h - 1), sp = SPx("pp", Mo(1, { x:1 }), T(h));
        q = { sp, cts:{ h, c, d:h * h - c }, line:[`x² + ${2 * h}x + ${c} = (x + `, { v:h }, ")² − ", { v:h * h - c }] }; }
      const key = "h:" + kind + ":" + q.sp.key;
      if(!used.has(key)){ used.add(key); break; }
    }
    return Object.assign({ kind:"back", sub:kind }, q);
  }

  /* I: spot the mistake */
  function qMistake(lv, i, o, used, depth){
    const L = LVI[lv], id = kindAt("I", i, o);
    const verbs = L === 0 ? ["exp", "exp", "fac"] : ["exp", "fac"];
    const v = deckAt("Iv", i, verbs);
    const sp = spFor(L >= 2 ? "mild" : lv, id, o, used, { noFirst:true, fac:v === "fac" });
    const p = pieces(sp), A = sp.A, B = sp.B, name = who();
    const sq2 = mMul(Mo(2, {}), p.AB);
    let kinds;
    if(v === "exp") kinds = id === "pp" ? ["noab", "half", ...(A.c > 1 ? ["sqx"] : [])] : id === "pm" ? ["nostrip", "negb2", "noab", ...(A.c > 1 ? ["sqx"] : [])] : ["plus", "mid", ...(A.c > 1 ? ["sqx"] : [])];
    else kinds = id === "dos" ? ["psq", "roots", ...(L >= 1 ? ["notfully"] : [])] : ["roots", "sign", ...(L >= 1 ? ["dosW"] : [])];
    const kind = kinds.includes(deckAt("I" + v, i, kinds)) ? deckAt("I" + v, i, kinds) : pick(kinds);
    let wrong, why, subj = v === "exp" ? sp.fac : qOf(sp);
    if(kind === "noab"){ wrong = `${mStr(p.A2)} + ${mStr(p.B2)}`; why = id === "pp" ? `Only the two squares: the two rectangles, ${M(`2 × ${mFac(A)} × ${mFac(B)} = ${mStr(sq2)}`)}, are missing.` : `The two strips, ${M(`2 × ${mFac(A)} × ${mFac(B)} = ${mStr(sq2)}`)}, were never taken away.`; }
    else if(kind === "half"){ wrong = pStr(pCollect([p.A2, p.AB, p.B2])); why = `There are TWO rectangles, ${M(`${mStr(p.AB)}`)} and ${M(`${mStr(p.AB)}`)}, so the middle term is ${M(`2 × ${mFac(A)} × ${mFac(B)} = ${mStr(sq2)}`)}.`; }
    else if(kind === "nostrip"){ wrong = `${mStr(p.A2)} − ${mStr(p.B2)}`; why = `Only the corner was taken away. The two strips, ${M(`2 × ${mFac(A)} × ${mFac(B)} = ${mStr(sq2)}`)}, have to go, and the corner is given back.`; }
    else if(kind === "negb2"){ wrong = pStr(pCollect([p.A2, mNeg(sq2), mNeg(p.B2)])); why = `The last term of a square is never negative: ${M(`(${MINUS}${mStr(B)})² = ${mStr(p.B2)}`)}. The corner is taken away twice by the strips, so it is given back.`; }
    else if(kind === "sqx"){ const s2 = Mo(A.c, p.A2.v); wrong = id === "dos" ? `${mStr(s2)} − ${mStr(p.B2)}` : pStr(pCollect([s2, id === "pp" ? sq2 : mNeg(sq2), p.B2])); why = `${M(sqW(A))} is ${M(`${mStr(A)} × ${mStr(A)} = ${mStr(p.A2)}`)}, not ${M(mStr(s2))}: the number in front is squared too.`; }
    else if(kind === "plus"){ wrong = `${mStr(p.A2)} + ${mStr(p.B2)}`; why = `${M(`${mStr(B)} × (${MINUS}${mStr(B)}) = ${MINUS}${mStr(p.B2)}`)}: the corner is taken away, not added.`; }
    else if(kind === "mid"){ wrong = pStr(pCollect([p.A2, sq2, mNeg(p.B2)])); why = `The two middle terms, ${M(`+${mStr(p.AB)}`)} and ${M(`${MINUS}${mStr(p.AB)}`)}, cancel: a difference of two squares has no middle term.`; }
    else if(kind === "roots"){
      const wa = A.c > 1 ? p.A2 : A, wb = isNum(B) && B.c > 1 ? p.B2 : (B.c > 1 ? p.B2 : B);
      if(wa === A && wb === B) return depth > 4 ? qMistake("mild", i, o, used, depth + 1) : qMistake(lv, i + 1, o, used, (depth || 0) + 1);
      wrong = factorStr(id, wa, wb);
      why = `${LVi("a")} and ${LVi("b")} are the square roots: ${M(`${mStr(p.A2)} = ${sqW(A)}`)} and ${M(`${mStr(p.B2)} = ${sqW(B)}`)}.`;
    }
    else if(kind === "psq"){ wrong = `(${mStr(A)} − ${mStr(B)})²`; why = `${M(wrong)} has a middle term when it is expanded, and ${M(subj)} has none. A difference of two squares is ${M("(a + b)(a − b)")}.`; }
    else if(kind === "sign"){ wrong = factorStr(id === "pp" ? "pm" : "pp", A, B); why = `The middle term is ${id === "pp" ? "+" : MINUS}${M(mStr(sq2))}, so it is ${M(PATTERN[id])}: the signs in the bracket follow the middle term.`; }
    else if(kind === "dosW"){ wrong = factorStr("dos", A, B); why = `${M(wrong)} gives ${M(`${mStr(p.A2)} − ${mStr(p.B2)}`)}: no middle term, and the corner taken away. With a middle term and ${M("+" + mStr(p.B2))} it is a perfect square.`; }
    else {
      /* not fully: 3x² − 27 = (3x + 9)(x − 3) */
      const k = pick([2, 3, 5]), bb = isNum(B) ? B.c : 3, X = mStr(A);
      const big = SPx("dos", A, T(bb)), P = pCollect(big.P.map(m => Mo(m.c * k, m.v)));
      return { kind:"mis", verb:"fac", name, subj:pStr(P), wrong:`(${mStr(Mo(k * A.c, A.v))} + ${k * bb})(${X} − ${bb})`, equal:true,
        why:`It is equal, but not FULLY factorised: ${M(`${mStr(Mo(k * A.c, A.v))} + ${k * bb}`)} still has ${k} in both terms. Take out the common factor ${k} first.`,
        sp:big, cf:k, ans:`${k}(${X} + ${bb})(${X} − ${bb})` };
    }
    return { kind:"mis", verb:v, name, subj, wrong, why, sp, ans:v === "exp" ? sp.exp : factorStr(id, A, B) };
  }

  /* J: the identities with numbers — no need to find a and b */
  function qApply(lv, i, o, used){
    const L = LVI[lv];
    const NEED = { dos1:"dos", dos2:"dos", pp1:"pp", pm1:"pm", sum:"pp", diff:"pm" };
    const byL = [["dos1", "pp1"], ["dos1", "pp1", "pm1"], ["dos2", "pm1", "pp1", "sum"], ["sum", "diff", "dos2"]][L];
    let pool = byL.filter(k => o.kinds.includes(NEED[k]));
    if(!pool.length) pool = Object.keys(NEED).filter(k => o.kinds.includes(NEED[k]));
    let kind, a, b;
    for(let t = 0; t < 60; t++){
      kind = t < 30 ? deckAt("J", i, pool) : pick(pool);
      a = rnd(L >= 2 ? 4 : 3, L >= 2 ? 15 : 10); b = rnd(1, a - 1);
      if(!used.has("j:" + kind + a + b)){ used.add("j:" + kind + a + b); break; }
    }
    const at = { a, b };
    let giv, ask, ans, why;
    if(kind === "dos1"){ giv = [`a + b = ${a + b}`, `a − b = ${a - b}`]; ask = "a² − b²"; ans = a * a - b * b; why = EQN(MH(`a² − b² = (a + b)(a − b) = ${a + b} × ${a - b} = ${ans}`), at); }
    else if(kind === "dos2"){ giv = [`a² − b² = ${a * a - b * b}`, `a + b = ${a + b}`]; ask = "a − b"; ans = a - b; why = `${EQN(MH(`a² − b² = (a + b)(a − b)`), at)}, so ${EQN(MH(`${a * a - b * b} = ${a + b} × (a − b)`), at)} and ${EQN(MH(`a − b = ${a * a - b * b} ÷ ${a + b} = ${ans}`), at)}.`; }
    else if(kind === "pp1"){ giv = [`a² + b² = ${a * a + b * b}`, `ab = ${a * b}`]; ask = "(a + b)²"; ans = (a + b) * (a + b); why = EQN(MH(`(a + b)² = a² + b² + 2ab = ${a * a + b * b} + 2 × ${a * b} = ${ans}`), at); }
    else if(kind === "pm1"){ giv = [`a² + b² = ${a * a + b * b}`, `ab = ${a * b}`]; ask = "(a − b)²"; ans = (a - b) * (a - b); why = EQN(MH(`(a − b)² = a² + b² − 2ab = ${a * a + b * b} − 2 × ${a * b} = ${ans}`), at); }
    else if(kind === "sum"){ giv = [`a + b = ${a + b}`, `ab = ${a * b}`]; ask = "a² + b²"; ans = a * a + b * b; why = `${EQN(MH(`(a + b)² = a² + 2ab + b²`), at)}, so ${EQN(MH(`${(a + b) * (a + b)} = a² + b² + 2 × ${a * b}`), at)} and ${EQN(MH(`a² + b² = ${(a + b) * (a + b)} − ${2 * a * b} = ${ans}`), at)}.`; }
    else { giv = [`a − b = ${a - b}`, `ab = ${a * b}`]; ask = "a² + b²"; ans = a * a + b * b; why = `${EQN(MH(`(a − b)² = a² − 2ab + b²`), at)}, so ${EQN(MH(`${(a - b) * (a - b)} = a² + b² − 2 × ${a * b}`), at)} and ${EQN(MH(`a² + b² = ${(a - b) * (a - b)} + ${2 * a * b} = ${ans}`), at)}.`; }
    return { kind:"apply", sub:kind, giv, ask, ans, why, at };
  }

  /* K: a common factor first, then the pattern */
  function qCF(lv, i, o, used){
    const L = LVI[lv];
    const NEED = { pp:"pp", pm:"pm", dos:"dos", dosK:"dos", dosR:"dos", x:"dos", neg:"dos", pmK:"pm", ppK:"pp" };
    const byL = [["pp", "dos", "pm"], ["pp", "pm", "dos", "dosR"], ["dosK", "dosR", "x", "pmK", "ppK"], ["x", "dosK", "neg", "pmK", "ppK"]][L];
    let pool = byL.filter(k => o.kinds.includes(NEED[k]));
    if(!pool.length) pool = Object.keys(NEED).filter(k => o.kinds.includes(NEED[k]));
    let kind, sp, cfM, key;
    for(let t = 0; t < 80; t++){
      kind = t < 40 ? deckAt("K", i, pool) : pick(pool);
      if(kind === "pp" || kind === "pm"){ cfM = Mo(rnd(2, L ? 5 : 3), {}); sp = SPx(kind, Mo(1, { x:1 }), T(rnd(1, L ? 6 : 4))); }
      else if(kind === "dos"){ cfM = Mo(rnd(2, L ? 5 : 3), {}); sp = SPx("dos", Mo(1, { x:1 }), T(rnd(2, L ? 7 : 5))); }
      else if(kind === "dosK"){ const [k, b] = coK(2, 3, 1, 5); cfM = Mo(pick([2, 3, 5]), {}); sp = SPx("dos", T(k, "x"), T(b)); }
      else if(kind === "dosR"){ cfM = Mo(pick([2, 3, 5]), {}); sp = SPx("dos", T(rnd(2, 6)), Mo(1, { x:1 })); }
      else if(kind === "x"){ cfM = Mo(L >= 3 ? pick([2, 3, 5]) : 1, { x:1 }); sp = SPx("dos", Mo(1, { x:1 }), T(rnd(2, 7))); }
      else if(kind === "neg"){ cfM = Mo(-pick([1, 2, 3]), {}); sp = SPx("dos", Mo(1, { x:1 }), T(rnd(2, 6))); }
      else { const [k, b] = coK(2, 3, 1, 4); cfM = Mo(pick([2, 3]), {}); sp = SPx(kind === "pmK" ? "pm" : "pp", T(k, "x"), T(b)); }
      key = "k:" + mStr(cfM) + sp.key;
      if(!used.has(key) && (t > 50 || !used.has("kc:" + mStr(cfM)))){ used.add(key); used.add("kc:" + mStr(cfM)); break; }
    }
    const P = pCollect(sp.P.map(m => mMul(cfM, m)));
    /* 50 − 2x²: the number first, as it is usually written */
    const q = kind === "dosR" ? `${nfmt(cfM.c * sp.A.c * sp.A.c)} − ${cfM.c}x²` : pStr(P);
    const lead = cfM.c === -1 && isNum(cfM) ? MINUS : mStr(cfM);
    return { kind:"cf", sub:kind, sp, cfM, P, q, lead, ans:`${lead}${factorStr(sp.id, sp.A, sp.B)}` };
  }

  /* L: in context — the area of a garden, a sheet of paper, a tile, a frame */
  function qContext(lv, i, o, used){
    const L = LVI[lv], id = kindAt("L", i, o);
    let b, sp, place;
    if(id === "pp"){ b = rnd(2, 6); sp = SPx("pp", Mo(1, { x:1 }), T(b)); place = { what:"lawn", u:"m", v:pick([8, 10, 12]) }; }
    else if(id === "pm"){ b = rnd(2, 5); sp = SPx("pm", Mo(1, { x:1 }), T(b)); place = { what:"sheet of card", u:"cm", v:pick([15, 20, 25]) }; }
    else if(L >= 3){ b = rnd(1, 4); sp = SPx("dos", Mo(1, { x:1 }), T(b)); place = { what:"frame", u:"cm", v:pick([20, 30, 40]) }; }
    else { b = rnd(2, 6); sp = SPx("dos", Mo(1, { x:1 }), T(b)); place = { what:"tile", u:"cm", v:pick([10, 12, 13, 15]) }; }
    return { kind:"ctx", sp, b, place, id, frame:place.what === "frame" };
  }

  /* M: harder: powers, two brackets, two pronumerals */
  function qExtra(lv, i, o, used){
    const kinds = ["sqPow", "two", "diff", "quart", "shift", "dos4", "twoF", "powF", "plus"];
    let q;
    for(let t = 0; t < 60; t++){
      const kind = kinds[(i + rnd(0, kinds.length - 1)) % kinds.length];
      if(kind === "sqPow"){ const id = pick(["pp", "pm"]), sp = SPx(id, Mo(pick([1, 1, 2, 3]), { x:2 }), T(rnd(2, 7))); q = { mode:"exp", qs:sp.fac, P:sp.P, why:expChain(sp), ans:sp.exp }; }
      else if(kind === "two"){ let k, l; do { [k, l] = coK(2, 5, 1, 5); } while(k === l); const [u, w] = pairOf(o), id = pick(["pp", "pm"]), sp = SPx(id, T(k, u), T(l, w)); q = { mode:"exp", qs:sp.fac, P:sp.P, why:expChain(sp), ans:sp.exp }; }
      else if(kind === "twoF"){ let k, l; do { [k, l] = coK(2, 5, 1, 5); } while(k === l); const [u, w] = pairOf(o), id = pick(["pp", "pm", "dos"]), sp = SPx(id, T(k, u), T(l, w)); q = { mode:"fac", qs:qOf(sp), P:sp.P, why:facChain(sp), ans:factorStr(id, sp.A, sp.B) }; }
      else if(kind === "powF"){ const id = pick(["pp", "pm"]), sp = SPx(id, Mo(1, { x:2 }), T(pick([2, 3, 5, 6, 7]))); q = { mode:"fac", qs:qOf(sp), P:sp.P, why:facChain(sp), ans:factorStr(id, sp.A, sp.B) }; }
      else if(kind === "diff" || kind === "plus"){
        const b = rnd(1, 6), k = rnd(1, 3), A = k === 1 ? Mo(1, { x:1 }) : T(k, "x"), s1 = SPx("pp", A, T(b)), s2 = SPx("pm", A, T(b)), op = kind === "plus" ? 1 : -1;
        const P = pCollect(s1.P.concat(op > 0 ? s2.P : pNeg(s2.P))), qs = `${s1.fac} ${op > 0 ? "+" : "−"} ${s2.fac}`;
        q = { mode:"exp", qs, P, ans:pStr(P), why:`${expChain(s1)} and ${expChain(s2)}, so ${EQN(`${MH(qs)} = ${MH(`(${s1.exp}) ${op > 0 ? "+" : "−"} (${s2.exp})`)} = ${MH(pStr(P))}`)}.` + (op < 0 ? ` (Or as ${M("a² − b²")}: ${EQN(MH(`(${s1.fac.replace("²", "")} + ${s2.fac.replace("²", "")})(${s1.fac.replace("²", "")} − ${s2.fac.replace("²", "")}) = ${pStr(P)}`))}.)` : "") };
      }
      else if(kind === "dos4"){ const b = rnd(2, 5), s1 = SPx("dos", Mo(1, { x:1 }), T(b)), P = pMul(s1.P, [Mo(1, { x:2 }), Mo(b * b, {})]), qs = `${s1.fac}(x² + ${b * b})`;
        q = { mode:"exp", qs, P, ans:pStr(P), why:`${EQN(`${MH(s1.fac)} = ${MH(s1.exp)}`)}, then ${EQN(MH(`(x² − ${b * b})(x² + ${b * b}) = (x²)² − ${b * b}² = ${pStr(P)}`))}.` }; }
      else if(kind === "quart"){ const b = rnd(1, 3), P = [Mo(1, { x:4 }), Mo(-(b ** 4), {})], qs = pStr(P), ans = `(x² + ${b * b})(x + ${b})(x − ${b})`;
        q = { mode:"fac", qs, P, ans, why:`${EQN(MH(`${qs} = (x²)² − ${b * b}² = (x² + ${b * b})(x² − ${b * b})`))}, and ${M(`x² − ${b * b}`)} is a difference of two squares again: ${EQN(MH(`${qs} = ${ans}`))}.` }; }
      else { /* shift: (x + 1)² − 9 */
        const h = rnd(1, 5) * (Math.random() < .5 ? 1 : -1), b = rnd(2, 6), inner = `x ${h < 0 ? "−" : "+"} ${Math.abs(h)}`, qs = `(${inner})² − ${b * b}`;
        const P = pCollect([Mo(1, { x:2 }), Mo(2 * h, { x:1 }), Mo(h * h - b * b, {})]), r1 = h + b, r2 = h - b;
        const br = r => r === 0 ? "x" : `(x ${r < 0 ? "−" : "+"} ${Math.abs(r)})`;
        const ans = r2 === 0 ? `x${br(r1)}` : r1 === 0 ? `x${br(r2)}` : `${br(r1)}${br(r2)}`;
        q = { mode:"fac", qs, P, ans, why:`It is ${M("a² − b²")} with ${M(`a = ${inner}`)} and ${M(`b = ${b}`)}: ${EQN(MH(`${qs} = (${inner} + ${b})(${inner} − ${b}) = ${ans}`))}.` };
      }
      if(!used.has("m:" + q.qs)){ used.add("m:" + q.qs); break; }
    }
    return Object.assign({ kind:"extra" }, q);
  }

  /* N: fluency */
  function qFlu(lv, i, o, used){
    const id = kindAt("N", i, o), mode = i % 2 ? "fac" : "exp";
    const sp = spFor(lv, id, o, used, { fac:mode === "fac" });
    return { kind:"flu", sp, mode };
  }
