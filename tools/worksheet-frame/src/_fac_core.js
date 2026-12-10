  /* =====================================================================
     FACTORISING — WORKSHEET CREATOR: the question bank (2026-12-10)
     MA5-ALG-P-01 (common-factor, binomial-monic) and MA5-ALG-P-02
     (special-products); the common factor is also Stage 4, MA4-ALG-C-01
     (factorise). Built beside the teaching tool
     (interactive-tools/stage-5/algebra/factorising/) and its four Student Quizzes.

     The tool's idea runs through the paper: factorising is expanding run
     backwards. The expression is the AREA; the factors are the SIDES. A
     common factor runs down the side and what is left of each term runs
     across the top; a quadratic's x² piece and number piece sit in opposite
     corners, and the two middle pieces are the pair that multiplies to the
     corner (× the x² number) and adds to the middle. A factorisation is the
     same area whatever the pronumeral is, so section H checks it with numbers.

     A spec is { kind:"cf"|"quad"|"x"|"none", P (the area), ans (the factorised
     form, parsed), qH … } (the quizzes' specs). workOf() writes the working a
     student writes (split · group · answer). Every key chain is wrapped in
     <span class="eqn">: the automated check evaluates every side at several values.
     ===================================================================== */
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const R = rnd;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const MINUS = "−", TIMES = "×";
  const minus = n => n < 0 ? MINUS + Math.abs(n) : String(n);
  const sgnd = n => n < 0 ? MINUS + Math.abs(n) : "+" + n;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  const LV = l => `<i>${l}</i>`;

/* ---------- copied from the Student Quizzes: tools/factorising-quiz/quiz-src.js (keep them in step) ---------- */

const SUP = { 2:"²", 3:"³", 4:"⁴" };
function keyOf(m){ return Object.keys(m).filter(l => m[l]).sort().map(l => l + (m[l] > 1 ? "^" + m[l] : "")).join(""); }
function keyMono(key){ const m = {}; (key.match(/[a-z](\^\d+)?/g) || []).forEach(t => { m[t[0]] = (m[t[0]] || 0) + (t.length > 1 ? +t.slice(2) : 1); }); return m; }
function keyMul(a, b){ const m = keyMono(a), n = keyMono(b); for(const l in n) m[l] = (m[l] || 0) + n[l]; return keyOf(m); }
const keyDeg = key => Object.values(keyMono(key)).reduce((s, v) => s + v, 0);
function pClean(P){ const o = {}; for(const k in P) if(P[k]) o[k] = P[k]; return o; }
function pAdd(A, B, s){ const o = Object.assign({}, A); for(const k in B) o[k] = (o[k] || 0) + (s == null ? 1 : s) * B[k]; return pClean(o); }
function pMul(A, B){ const o = {}; for(const a in A) for(const b in B){ const k = keyMul(a, b); o[k] = (o[k] || 0) + A[a] * B[b]; } return pClean(o); }
function pEq(A, B){ const a = pClean(A), b = pClean(B), ks = new Set([...Object.keys(a), ...Object.keys(b)]); for(const k of ks) if((a[k] || 0) !== (b[k] || 0)) return false; return true; }
const pNeg = A => pAdd({}, A, -1);
function pAt(A, vals){ let s = 0; for(const k in A){ const m = keyMono(k); let t = A[k]; for(const l in m) t *= Math.pow(vals[l], m[l]); s += t; } return s; }
function keyCmp(a, b){
  const d = keyDeg(b) - keyDeg(a); if(d) return d;
  const ma = keyMono(a), mb = keyMono(b), ls = [...new Set([...Object.keys(ma), ...Object.keys(mb)])].sort();
  for(const l of ls){ const x = (mb[l] || 0) - (ma[l] || 0); if(x) return x; }
  return 0;
}
const pKeys = P => Object.keys(pClean(P)).sort(keyCmp);
function monoH(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => LV(t[0]) + (t.length > 1 ? '<sup class="pw">' + t.slice(2) + "</sup>" : "")).join(""); }
function monoS(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => t[0] + (t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : "")).join(""); }
const kCls = key => { const d = keyDeg(key); return d >= 2 ? "k2" : d === 1 ? "k1" : "k0"; };
function bodyH(c, key){ const a = Math.abs(c); return (a === 1 && key ? "" : String(a)) + monoH(key); }
function bodyS(c, key){ const a = Math.abs(c); return (a === 1 && key ? "" : String(a)) + monoS(key); }
function termH(c, key, first, colour){
  const sg = first ? (c < 0 ? "−" : "") : `<span class="op">${c < 0 ? "−" : "+"}</span>`;
  const b = bodyH(c, key);
  return first ? `<span class="tm${colour ? " " + kCls(key) : ""}">${sg}${b}</span>` : `${sg}<span class="tm${colour ? " " + kCls(key) : ""}">${b}</span>`;
}
function termS(c, key, first){ return (first ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + bodyS(c, key); }
function pH(P, colour, keys){ const ks = keys || pKeys(P); return ks.length ? ks.map((k, i) => termH(P[k], k, i === 0, colour)).join("") : "0"; }
function pS(P, keys){ const ks = keys || pKeys(P); return ks.length ? ks.map((k, i) => termS(P[k], k, i === 0)).join("") : "0"; }
const tmP = (c, key) => ({ [key]:c });
const lettersOfP = P => [...new Set(Object.keys(P).join("").replace(/[^a-z]/g, "").split(""))].filter(Boolean).sort();
/* the content of a polynomial: the HCF of its terms (positive), as a term {c, k} */
function contentOf(P){
  const ks = pKeys(P); if(!ks.length) return { c:0, k:"" };
  let g = 0; ks.forEach(k => { g = gcd(g, P[k]); });
  const ms = ks.map(keyMono), m = {};
  Object.keys(ms[0]).forEach(l => { const e = Math.min(...ms.map(x => x[l] || 0)); if(e) m[l] = e; });
  return { c:g, k:keyOf(m) };
}
function pDivT(P, t){ const o = {}; for(const k in P){ const m = keyMono(k), n = keyMono(t.k); for(const l in n) m[l] -= n[l]; o[keyOf(m)] = P[k] / t.c; } return pClean(o); }

/* =====================================================================
   EXPRESSIONS WITH THEIR STRUCTURE: 3(2x + 5), (x + 3)(x − 2), (x − 4)², x(x + 2) + 3(x + 2)
   part = { s:±1, m:{c, k} (what is in front, c > 0), brs:[ [{c,k}, …], … ], sq }
   ===================================================================== */
function parseEx(src){
  let s = String(src == null ? "" : src).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "")
    .replace(/[\u{1D44E}-\u{1D467}ℎ]/gu, ch => ch === "ℎ" ? "h" : String.fromCharCode(97 + ch.codePointAt(0) - 0x1D44E))
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/\[/g, "(").replace(/\]/g, ")");
  if(!s) return { err:"empty" };
  if(/[^0-9a-z()+\-^]/.test(s)) return { err:"chars" };
  if(/[a-z]\d/.test(s)) return { err:"x2" };
  let i = 0;
  const peek = () => s[i];
  function num(){ const st = i; while(i < s.length && /[0-9]/.test(s[i])) i++; return st === i ? null : Number(s.slice(st, i)); }
  function term(){
    const st = i, n = num(); const m = {};
    while(i < s.length && /[a-z]/.test(s[i])){
      const l = s[i++]; let p = 1;
      if(peek() === "^"){ i++; const e = num(); if(e == null) return { err:"pow" }; p = e; }
      m[l] = (m[l] || 0) + p;
    }
    if(i === st) return null;
    if(peek() === "^") return { err:"pow" };
    return { c:n == null ? 1 : n, k:keyOf(m) };
  }
  function brk(){
    if(peek() !== "(") return null;
    i++;
    const ts = []; let first = true;
    while(i < s.length && peek() !== ")"){
      let sg = 1;
      if(peek() === "+" || peek() === "-"){ sg = peek() === "-" ? -1 : 1; i++; }
      else if(!first) return { err:"gap" };
      const t = term(); if(!t) return { err:"inner" }; if(t.err) return t;
      ts.push({ c:sg * t.c, k:t.k }); first = false;
    }
    if(peek() !== ")") return { err:"open" };
    i++;
    if(!ts.length) return { err:"inner" };
    return { F:ts };
  }
  const parts = [];
  while(i < s.length){
    let sg = 1;
    if(peek() === "+" || peek() === "-"){ sg = peek() === "-" ? -1 : 1; i++; }
    else if(parts.length) return { err:"gap" };
    const t = term(); if(t && t.err) return t;
    const brs = []; let sq = false;
    for(;;){
      const b = brk(); if(!b) break; if(b.err) return b;
      if(peek() === "^"){ i++; const e = num(); if(e == null || e < 2 || e > 4) return { err:"pow" }; for(let r = 0; r < e; r++) brs.push(r ? b.F.map(x => ({ c:x.c, k:x.k })) : b.F); sq = e === 2; }
      else brs.push(b.F);
      const t2 = term(); if(t2){ if(t2.err) return t2; return { err:"order" }; }
    }
    if(!t && !brs.length) return { err:"gap" };
    parts.push({ s:sg, m:t || { c:1, k:"" }, brs, sq });
  }
  if(!parts.length) return { err:"empty" };
  return { parts };
}
const bracketPoly = F => F.reduce((P, t) => pAdd(P, tmP(t.c, t.k)), {});
function partPoly(pt){ let P = tmP(pt.s * pt.m.c, pt.m.k); pt.brs.forEach(F => { P = pMul(P, bracketPoly(F)); }); return P; }
const exPoly = ex => ex.parts.reduce((P, pt) => pAdd(P, partPoly(pt)), {});
function bracketH(F){ return "(" + F.map((t, j) => termH(t.c, t.k, j === 0)).join("") + ")"; }
function bracketS(F){ return "(" + F.map((t, j) => termS(t.c, t.k, j === 0)).join("") + ")"; }
const sameF = (A, B) => A.length === B.length && A.every((t, j) => t.c === B[j].c && t.k === B[j].k);
/* brackets written as powers where they repeat: (x + 3)(x + 3) → (x + 3)² */
function brsGrouped(brs){
  const out = [];
  brs.forEach(F => { const g = out.find(o => sameF(o.F, F)); if(g) g.n++; else out.push({ F, n:1 }); });
  return out;
}
function partH(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : `<span class="op">${pt.s < 0 ? "−" : "+"}</span>`;
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyH(pt.m.c, pt.m.k);
  const brs = brsGrouped(pt.brs).map(g => bracketH(g.F) + (g.n > 1 ? `<sup class="pw">${g.n}</sup>` : "")).join("");
  return `${lead}<span class="nw">${mul}${brs}</span>`;
}
function partS(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : (pt.s < 0 ? " − " : " + ");
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyS(pt.m.c, pt.m.k);
  const brs = brsGrouped(pt.brs).map(g => bracketS(g.F) + (g.n > 1 ? (SUP[g.n] || "^" + g.n) : "")).join("");
  return lead + mul + brs;
}
const exH = ex => ex.parts.map(partH).join("");
const exS = ex => ex.parts.map(partS).join("");
const E_ = s => { const ex = parseEx(s); if(ex.err) throw new Error("bad expression " + s + " " + ex.err); return ex; };

/* =====================================================================
   FULLY FACTORISED? A product, every bracket with nothing in common, and
   no bracket that still factorises (a quadratic, or a quadratic in x²)
   ===================================================================== */
/* a bracket's quadratic shape: A u² + B u v + C v², or A u² + B u + C, with u (and v) letters or u = x² */
function quadShape(P){
  const ks = pKeys(P); if(ks.length < 2) return null;
  const ms = ks.map(keyMono), deg = ks.map(keyDeg), L = lettersOfP(P);
  if(L.length === 1){
    const l = L[0], ds = ms.map(m => m[l] || 0), top = Math.max(...ds);
    if(top === 2 || (top === 4 && ds.every(d => d % 2 === 0))){
      const h = top / 2, C3 = [0, 0, 0];
      for(let j = 0; j < ks.length; j++){ if(ds[j] % h) return null; C3[ds[j] / h] += P[ks[j]]; }
      return { A:C3[2], B:C3[1], C:C3[0], l, h };
    }
    return null;
  }
  if(L.length === 2 && deg.every(d => d === 2)){
    const [u, v] = L, C3 = [0, 0, 0];
    for(let j = 0; j < ks.length; j++){ const e = ms[j][u] || 0; C3[e] += P[ks[j]]; }
    return { A:C3[2], B:C3[1], C:C3[0], l:u, v };
  }
  return null;
}
function splits(A, B, C){
  if(A < 0){ A = -A; B = -B; C = -C; }
  const D = B * B - 4 * A * C; if(D < 0) return false;
  const r = Math.round(Math.sqrt(D)); return r * r === D;
}
/* why an answer that is equal to the area is still not right, or null */
function notFully(ex){
  const isProd = ex.parts.length === 1;
  if(!isProd) return { kind:"sum", msg:"That's equal to it, but it's still a sum. Factorising writes it as ONE product, like 3(2x + 5) or (x + 2)(x + 3)." };
  const pt = ex.parts[0];
  /* single-term brackets are just numbers in front */
  const brs = pt.brs.filter(F => F.length > 1);
  if(!brs.length) return { kind:"none", msg:"That's equal to it, but nothing has been factorised: write it as a product with brackets." };
  for(const F of brs){
    const Pb = bracketPoly(F), ct = contentOf(Pb);
    if(ct.c > 1 || ct.k){
      const t = ct.k ? bodyH(ct.c, ct.k) : String(ct.c);
      return { kind:"cf", msg:`That's equal to it, but not FULLY factorised: ${bracketH(F)} still has ${t} in every term. Take it out to the front too.` };
    }
    const sh = quadShape(Pb);
    if(sh && sh.A && sh.C && splits(sh.A, sh.B, sh.C)){
      return { kind:"more", msg:`That's equal to it, but not FULLY factorised: ${bracketH(F)} factorises again.` };
    }
  }
  return null;
}


/* =====================================================================
   WHAT IS BEING FACTORISED: a spec = the area, its answer, and how the
   tool can draw it
   cf:   { kind:"cf", h:{c,k}, inner:[{c,k}…] }            h(inner)
   quad: { kind:"quad", l, k, f1:{a,b}, f2:{a,b} }          k(a1 l + b1)(a2 l + b2)
   x:    anything else (grouping, two letters, powers): { kind:"x", q, ans }
   Every spec carries P (the area as a polynomial), ans (the answer as a parsed product) and qH (the question as HTML).
   ===================================================================== */
const fxN = n => n < 0 ? "(" + minus(n) + ")" : String(n);
const tS = t => termS(t.c, t.k, true);
const innerS = ts => ts.map((t, j) => termS(t.c, t.k, j === 0)).join("");
const brS = (f, l) => { const a = f.a === 1 ? "" : f.a === -1 ? "−" : String(f.a); return `(${a}${l} ${f.b < 0 ? "−" : "+"} ${Math.abs(f.b)})`; };
function cfSpec(h, inner){
  const P = pMul(tmP(h.c, h.k), inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}));
  const lead = !h.k && Math.abs(h.c) === 1 ? (h.c < 0 ? "−" : "") : tS(h);
  const ans = E_(`${lead}(${innerS(inner)})`);
  const L = lettersOfP(P);
  return { kind:"cf", h, inner, P, ans, l:L[0] || "x", L, qH:pH(P, true), key:"cf:" + pS(P) };
}
function quadSpec(l, k, f1, f2){
  const P = pMul(tmP(k, ""), pMul({ [l]:f1.a, "":f1.b }, { [l]:f2.a, "":f2.b }));
  /* the answer as it is written: k in front, the brackets smaller number first (a perfect square as a square) */
  const same = f1.a === f2.a && f1.b === f2.b;
  const lead = k === 1 ? "" : k === -1 ? "−" : String(k);
  const ord = (f1.a < f2.a || (f1.a === f2.a && f1.b <= f2.b)) ? [f1, f2] : [f2, f1];
  const ansStr0 = same ? `${lead}${brS(f1, l)}^2` : `${lead}${brS(ord[0], l)}${brS(ord[1], l)}`;
  const A = P[l + "^2"] || 0, B = P[l] || 0, C = P[""] || 0;
  return { kind:"quad", l, k, f1, f2, P, A, B, C, ans:E_(ansStr0), qH:pH(P, true), key:"q:" + pS(P), monic:A === 1 };
}
/* anything else: the question as written (it may have brackets in it) and its answer */
function xSpec(qStr, ansStr0, o){
  const qx = E_(qStr), ans = E_(ansStr0), P = exPoly(qx);
  if(!pEq(P, exPoly(ans))) throw new Error("xSpec: " + qStr + " ≠ " + ansStr0);
  const L = lettersOfP(P);
  return Object.assign({ kind:"x", qx, P, ans, l:L[0] || "x", L, qH:qx.parts.length > 1 && qx.parts.some(pt => pt.brs.length) ? exH(qx) : pH(P, true), key:"x:" + pS(P) }, o || {});
}
/* a quadratic in one letter that does NOT factorise (whole numbers) */
function noneSpec(l, A, B, C){
  const P = pClean({ [l + "^2"]:A, [l]:B, "":C });
  return { kind:"none", l, A, B, C, P, ans:null, qH:pH(P, true), key:"n:" + pS(P), monic:A === 1 };
}
let USED = new Set();
function fresh(gen, ok){
  for(let t = 0; t < 500; t++){
    const sp = gen(); if(!sp) continue;
    if(USED.has(sp.key)) continue;
    if(ok && !ok(sp)) continue;
    USED.add(sp.key); return sp;
  }
  throw new Error("no question for " + gen);
}
const LETTERS = ["x", "x", "x", "a", "m", "n", "p", "t", "k", "y"];
let LET = "x";
const newLet = lv => { LET = lv === "sweet" ? "x" : pick(LETTERS); return LET; };
const X = () => LET;
const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(NAMES); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
const sgnR = () => Math.random() < .5 ? -1 : 1;
const coprime = (a, b) => gcd(a, b) === 1;
/* an inner bracket that has nothing left in common and doesn't factorise again */
function innerOk(inner){
  const P = inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}), ct = contentOf(P);
  if(pKeys(P).length !== inner.length) return false;
  if(ct.c !== 1 || ct.k) return false;
  const sh = quadShape(P);
  return !(sh && sh.A && sh.C && splits(sh.A, sh.B, sh.C));
}

/* ---------------- common factor templates ---------------- */
const CF = {
  /* 12x + 18 = 6(2x + 3): a number */
  num:    () => { const h = rnd(2, 7), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:"" }, [{ c:a, k:X() }, { c:b, k:"" }]) : null; },
  /* 5x + 5 = 5(x + 1): one term IS the HCF */
  numOne: () => { const h = rnd(2, 9); return Math.random() < .5 ? cfSpec({ c:h, k:"" }, [{ c:rnd(2, 5), k:X() }, { c:1, k:"" }]) : cfSpec({ c:h, k:"" }, [{ c:1, k:X() }, { c:rnd(2, 6), k:"" }]); },
  /* x² + 5x = x(x + 5) */
  x:      () => cfSpec({ c:1, k:X() }, [{ c:1, k:X() }, { c:rnd(2, 9), k:"" }]),
  /* 6x² + 9x = 3x(2x + 3) */
  ax:     () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:X() }, [{ c:a, k:X() }, { c:b, k:"" }]) : null; },
  /* 4x² + x = x(4x + 1) */
  axOne:  () => cfSpec({ c:1, k:X() }, [{ c:rnd(2, 7), k:X() }, { c:1, k:"" }]),
  /* 12x − 18 = 6(2x − 3) */
  numN:   () => { const h = rnd(2, 7), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:"" }, [{ c:a, k:X() }, { c:-b, k:"" }]) : null; },
  /* 6x² − 9x = 3x(2x − 3), or 10 − 15x */
  axN:    () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:h, k:X() }, [{ c:a, k:X() }, { c:-b, k:"" }]) : null; },
  /* 4x² + 8x + 12 = 4(x² + 2x + 3) */
  three:  () => { const h = rnd(2, 5), inner = [{ c:1, k:X() + "^2" }, { c:sgnR() * rnd(1, 6), k:X() }, { c:sgnR() * rnd(1, 9), k:"" }]; return innerOk(inner) ? cfSpec({ c:h, k:"" }, inner) : null; },
  /* −6x − 9 = −3(2x + 3) */
  negH:   () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9); return coprime(a, b) ? cfSpec({ c:-h, k:Math.random() < .4 ? X() : "" }, [{ c:a, k:X() }, { c:sgnR() * b, k:"" }]) : null; },
  /* −x² + 5x = −x(x − 5) */
  negX:   () => cfSpec({ c:-1, k:X() }, [{ c:1, k:X() }, { c:-rnd(2, 9), k:"" }]),
  /* 12x³ + 8x² = 4x²(3x + 2) */
  idx:    () => { const h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 9), e = rnd(2, 3); return coprime(a, b) ? cfSpec({ c:h, k:X() + "^" + e }, [{ c:a, k:X() }, { c:sgnR() * b, k:"" }]) : null; },
  /* 6ab + 9a = 3a(2b + 3) */
  two:    () => { const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]), h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 7); return coprime(a, b) ? cfSpec({ c:h, k:u }, [{ c:a, k:w }, { c:sgnR() * b, k:"" }]) : null; },
  /* 4x³ − 8x² + 12x = 4x(x² − 2x + 3) */
  threeX: () => { const h = rnd(2, 5), inner = [{ c:1, k:X() + "^2" }, { c:sgnR() * rnd(1, 6), k:X() }, { c:sgnR() * rnd(1, 9), k:"" }]; return innerOk(inner) ? cfSpec({ c:sgnR() > 0 ? h : -h, k:X() }, inner) : null; },
  /* 12a²b − 18ab² = 6ab(2a − 3b) */
  twoIdx: () => { const [u, w] = pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]), h = rnd(2, 6), a = rnd(1, 5), b = rnd(1, 5); return coprime(a, b) && a !== b ? cfSpec({ c:h, k:u + w }, [{ c:a, k:u }, { c:-b, k:w }]) : null; }
};
const E1 = (k, ok) => fresh(CF[k], ok);

/* ---------------- quadratic templates ---------------- */
const QT = {
  /* x² + 5x + 6: both positive, c ≤ 24 */
  pp:   () => { const a = rnd(1, 6), b = rnd(a, 8); return a * b <= 24 && a !== b ? quadSpec(X(), 1, { a:1, b:a }, { a:1, b:b }) : null; },
  /* x² + 8x + 7: a pair with 1 */
  p1:   () => quadSpec(X(), 1, { a:1, b:1 }, { a:1, b:rnd(3, 9) }),
  /* x² − 7x + 12 */
  mm:   () => { const a = rnd(1, 6), b = rnd(a + 1, 9); return a * b <= 30 ? quadSpec(X(), 1, { a:1, b:-a }, { a:1, b:-b }) : null; },
  /* x² + x − 12, x² − 2x − 15 */
  pm:   () => { const a = rnd(1, 7), b = rnd(1, 9); return a !== b && a * b <= 30 ? quadSpec(X(), 1, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* x² + 6x + 9 = (x + 3)², and x² − 10x + 25 */
  sq:   () => { const a = rnd(2, 6) * (Math.random() < .5 ? -1 : 1); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:a }); },
  sqP:  () => { const a = rnd(2, 6); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:a }); },
  /* x² − 49 */
  dos:  () => { const a = rnd(2, 9); return quadSpec(X(), 1, { a:1, b:a }, { a:1, b:-a }); },
  /* 81 − a²: written number first */
  dosR: () => { const a = rnd(3, 10), l = X(); return xSpec(`${a * a}-${l}^2`, `(${a}-${l})(${a}+${l})`, { l, quadLike:true }); },
  /* bigger numbers: x² + 2x − 48 */
  big:  () => { const a = rnd(4, 12), b = rnd(4, 12) * sgnR(); return a !== Math.abs(b) && Math.abs(a * b) >= 30 && Math.abs(a * b) <= 96 ? quadSpec(X(), 1, { a:1, b:a * sgnR() }, { a:1, b:b }) : null; },
  /* 2x² + 10x + 12 = 2(x + 2)(x + 3) */
  kmon: () => { const k = rnd(2, 4), a = rnd(1, 5), b = rnd(1, 6) * sgnR(); return a !== Math.abs(b) && k * Math.abs(a * b) <= 36 ? quadSpec(X(), k, { a:1, b:a * (Math.random() < .3 ? -1 : 1) }, { a:1, b:b }) : null; },
  /* 3x² − 3x − 36 = 3(x − 4)(x + 3) */
  kmonN:() => { const k = rnd(2, 5), a = rnd(1, 6), b = rnd(1, 6); return a !== b ? quadSpec(X(), k, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* −x² + x + 12 = −(x − 4)(x + 3) */
  negA: () => { const a = rnd(1, 6), b = rnd(1, 6); return a !== b ? quadSpec(X(), -1, { a:1, b:a }, { a:1, b:-b }) : null; },
  /* non-monic, a prime (2, 3, 5), all positive: (2x + 1)(x + 3) */
  nmP:  () => { const p = pick([2, 2, 3, 3, 5]), m = rnd(1, 6), n = rnd(1, 6); return coprime(p, m) && (p * n + m) <= 16 && !(m === n) ? quadSpec(X(), 1, { a:p, b:m }, { a:1, b:n }) : null; },
  /* a prime with negatives: (2x − 3)(x + 2) */
  nmPN: () => { const p = pick([2, 2, 3, 3, 5]), m = rnd(1, 6) * sgnR(), n = rnd(1, 6) * sgnR(); return coprime(p, m) && (m < 0 || n < 0) && p * n + m !== 0 && Math.abs(p * n + m) <= 15 && Math.abs(m * n) <= 24 ? quadSpec(X(), 1, { a:p, b:m }, { a:1, b:n }) : null; },
  /* composite a: (2x + 1)(3x + 2), (2x − 3)(2x + 1) */
  nmC:  () => { const a1 = pick([2, 3]), a2 = pick([2, 3, 4]), m = rnd(1, 5) * sgnR(), n = rnd(1, 5) * sgnR(); const B = a1 * n + m * a2;
          return coprime(a1, m) && coprime(a2, n) && a1 * a2 >= 4 && B !== 0 && Math.abs(B) <= 20 && !(a1 === a2 && m === n) ? quadSpec(X(), 1, { a:a1, b:m }, { a:a2, b:n }) : null; },
  /* 6x² + 15x + 9 = 3(2x + 3)(x + 1) */
  nmK:  () => { const k = pick([2, 3]), p = pick([2, 3]), m = rnd(1, 5) * (Math.random() < .35 ? -1 : 1), n = rnd(1, 4) * (Math.random() < .35 ? -1 : 1);
          return coprime(p, m) && p * n + m !== 0 && k * Math.abs(p * n + m) <= 24 && k * Math.abs(m * n) <= 30 ? quadSpec(X(), k, { a:p, b:m }, { a:1, b:n }) : null; },
  /* 4x² − 9 = (2x − 3)(2x + 3) */
  nmDos:() => { const a = pick([2, 3, 4, 5]), b = rnd(1, 7); return coprime(a, b) ? quadSpec(X(), 1, { a, b }, { a, b:-b }) : null; },
  /* 4x² + 12x + 9 = (2x + 3)² */
  nmSq: () => { const a = pick([2, 3]), b = rnd(1, 5) * sgnR(); return coprime(a, b) ? quadSpec(X(), 1, { a, b }, { a, b }) : null; },
  /* −2x² + 7x − 3 = −(2x − 1)(x − 3) */
  nmNeg:() => { const p = pick([2, 3]), m = rnd(1, 5) * sgnR(), n = rnd(1, 5) * sgnR(); return coprime(p, m) && p * n + m !== 0 ? quadSpec(X(), -1, { a:p, b:m }, { a:1, b:n }) : null; }
};
const EQ_ = (k, ok) => fresh(QT[k], ok);
const okC = lim => sp => Math.abs(sp.C) <= lim;

/* ---------------- the extras: two pronumerals, grouping, powers ---------------- */
const asIn = P => pS(P).replace(/−/g, "-").replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/\s+/g, "");
/* the question is the answer expanded */
const xFrom = (ansStr0, o) => { const P = exPoly(E_(ansStr0)); return xSpec(asIn(P), ansStr0, o); };
function exGroup(kind){
  const LP = () => pick([["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]]);
  const sg = n => n < 0 ? "-" + Math.abs(n) : "+" + n;
  const gens = {
    /* x(x + 2) + 3(x + 2) = (x + 2)(x + 3) */
    bin:   () => { const a = rnd(1, 7), b = rnd(2, 8), l = X(); return a === b ? null : xSpec(`${l}(${l}+${a})+${b}(${l}+${a})`, `(${l}+${a})(${l}+${b})`, { l, bin:true }); },
    /* 2a(a − 5) − 3(a − 5) = (a − 5)(2a − 3) */
    binN:  () => { const a = rnd(2, 7), b = rnd(2, 3), c = rnd(1, 6), l = X(); return coprime(b, c) ? xSpec(`${b}${l}(${l}-${a})-${c}(${l}-${a})`, `(${l}-${a})(${b}${l}-${c})`, { l, bin:true }) : null; },
    /* (x + 1)² + 2(x + 1) = (x + 1)(x + 3) */
    binSq: () => { const a = rnd(1, 5), b = rnd(2, 6), l = X(); return xSpec(`(${l}+${a})^2+${b}(${l}+${a})`, `(${l}+${a})(${l}+${a + b})`, { l, bin:true }); },
    /* ax + ay + 3x + 3y = (a + 3)(x + y) */
    pairs: () => { const c = rnd(2, 7), [s, t] = pick([["x", "y"], ["m", "n"]]), u = pick(["a", "b", "p"]); return xFrom(`(${u}+${c})(${s}+${t})`, { l:u, grp:true }); },
    /* xy − 2x + 5y − 10 = (x + 5)(y − 2) */
    pairsN:() => { const [u, w] = LP(), a = rnd(2, 7), b = rnd(2, 7); return xFrom(`(${u}+${b})(${w}-${a})`, { l:u, grp:true }); },
    /* x² + 5xy + 6y² = (x + 2y)(x + 3y) */
    two:   () => { const [u, w] = LP(), a = rnd(1, 5), b = rnd(1, 6) * sgnR(); return a === Math.abs(b) ? null : xFrom(`(${u}+${a}${w})(${u}${sg(b)}${w})`.replace(/([+-])1([a-z])\)$/, "$1$2)").replace(/\+1([a-z])\)/, "+$1)"), { l:u, two:true }); },
    /* 2x² + 7xy + 3y² = (2x + y)(x + 3y) */
    two2:  () => { const [u, w] = LP(), p = pick([2, 3]), m = rnd(1, 4), n = rnd(1, 4) * sgnR(); return coprime(p, m) && p * n + m !== 0 ? xFrom(`(${p}${u}+${m === 1 ? "" : m}${w})(${u}${n < 0 ? "-" : "+"}${Math.abs(n) === 1 ? "" : Math.abs(n)}${w})`, { l:u, two:true }) : null; },
    /* a² − 25b² = (a − 5b)(a + 5b) */
    dos2:  () => { const [u, w] = LP(), a = rnd(2, 7); return xFrom(`(${u}-${a}${w})(${u}+${a}${w})`, { l:u, two:true }); },
    /* 9a² − 16b² = (3a − 4b)(3a + 4b) */
    dos3:  () => { const [u, w] = LP(), a = rnd(2, 5), b = rnd(2, 7); return coprime(a, b) ? xFrom(`(${a}${u}-${b}${w})(${a}${u}+${b}${w})`, { l:u, two:true }) : null; },
    /* 2x² − 18 = 2(x − 3)(x + 3) */
    dosK:  () => { const k = rnd(2, 5), a = rnd(2, 6), l = X(); return xFrom(`${k}(${l}-${a})(${l}+${a})`, { l }); },
    /* 8x² − 18 = 2(2x − 3)(2x + 3) */
    dosK2: () => { const k = pick([2, 3, 5]), a = pick([2, 3]), b = rnd(1, 5), l = X(); return coprime(a, b) ? xFrom(`${k}(${a}${l}-${b})(${a}${l}+${b})`, { l }) : null; },
    /* x⁴ − 5x² + 4 = (x − 1)(x + 1)(x − 2)(x + 2) */
    quart: () => { const a = rnd(1, 3), b = rnd(a + 1, 4), l = X(); return xFrom(`(${l}-${a})(${l}+${a})(${l}-${b})(${l}+${b})`, { l, pow:true }); },
    /* x⁴ − 16 = (x² + 4)(x − 2)(x + 2) */
    quartD:() => { const a = rnd(1, 3), l = X(); return xFrom(`(${l}^2+${a * a})(${l}-${a})(${l}+${a})`, { l, pow:true }); },
    /* 6x³ + 7x² + 2x = x(2x + 1)(3x + 2) */
    cubic: () => { const sp = QT.nmC(); if(!sp) return null; const l = sp.l; return xFrom(`${l}${brS(sp.f1, l)}${brS(sp.f2, l)}`.replace(/−/g, "-").replace(/\s+/g, ""), { l, pow:true }); }
  };
  return fresh(gens[kind]);
}

const opT = s => ({ h:`<span class="op">${s}</span>` });
const tmT = (c, k, first) => first ? { h:termH(c, k, true), box:{ c, k } } : { h:bodyH(c, k), box:{ c:Math.abs(c), k }, mag:true };
const lineH = toks => toks.map(t => t.h).join("");
/* a bracket a l + b as tokens; the numbers can be boxes */
function brT(a, b, l, boxable){
  const out = [{ h:"(" }];
  out.push(Object.assign({ h:bodyH(a, l).replace(/^/, a < 0 ? "−" : "") }, boxable && Math.abs(a) > 1 ? { box:{ c:a, k:"" }, coef:l } : {}));
  if(b){ out.push(opT(b < 0 ? "−" : "+")); out.push(Object.assign({ h:String(Math.abs(b)) }, boxable ? { box:{ c:Math.abs(b), k:"" }, mag:true } : {})); }
  out.push({ h:")" });
  return out;
}
/* the lines that lead to the answer (the answer line itself is last, never a box) */
function workOf(sp){
  const L = [];
  if(sp.kind === "cf"){
    const toks = [];
    sp.inner.forEach((t, j) => {
      if(j > 0) toks.push(opT(t.c < 0 ? "−" : "+"));
      const hh = termH(sp.h.c, sp.h.k, true).replace(/^<span class="tm">/, '<span class="tm hcf">');
      toks.push({ h:sp.h.c < 0 && j > 0 ? `(${hh})` : hh, box:{ c:sp.h.c, k:sp.h.k }, hcf:true, prod:j, paren:sp.h.c < 0 && j > 0 });
      toks.push({ h:`<span class="op tx">×</span>` });
      toks.push(Object.assign(j === 0 ? tmT(t.c, t.k, true) : tmT(t.c, t.k, false), { prod:j }));
    });
    L.push({ kind:"split", toks });
    L.push({ kind:"ans", toks:[{ h:exH(sp.ans) }] });
    return L;
  }
  if(sp.kind !== "quad") return [{ kind:"ans", toks:[{ h:exH(sp.ans) }] }];
  const l = sp.l, k = sp.k, f1 = sp.f1, f2 = sp.f2;
  /* split the middle: a1 b2 l + b1 a2 l; group: a1 l(a2 l + b2) + b1(a2 l + b2) */
  const m1 = f1.a * f2.b, m2 = f1.b * f2.a, A = f1.a * f2.a, C = f1.b * f2.b;
  const wrapK = toks => k === 1 ? toks : [{ h:k === -1 ? "−" : String(k), box:Math.abs(k) > 1 ? { c:k, k:"" } : null, kf:true }, { h:"[" }].concat(toks, [{ h:"]" }]);
  if(Math.abs(k) !== 1 || k === -1){
    const inner = pClean({ [l + "^2"]:A, [l]:m1 + m2, "":C });
    L.push({ kind:"take", toks:[{ h:k === -1 ? "−" : String(k), box:Math.abs(k) > 1 ? { c:k, k:"" } : null }, { h:"(" + pH(inner, true) + ")" }] });
  }
  const sTok = [tmT(A, l + "^2", true)];
  if(m1){ sTok.push(opT(m1 < 0 ? "−" : "+")); sTok.push(Object.assign(tmT(m1, l, false), { split:1 })); }
  if(m2){ sTok.push(opT(m2 < 0 ? "−" : "+")); sTok.push(Object.assign(tmT(m2, l, false), { split:2 })); }
  if(C){ sTok.push(opT(C < 0 ? "−" : "+")); sTok.push({ h:String(Math.abs(C)) }); }
  if(m1 && m2) L.push({ kind:"split", toks:wrapK(sTok.map(t => Object.assign({}, t, { h:t.h }))) });
  /* group */
  const g1 = { h:bodyH(f1.a, l).replace(/^/, f1.a < 0 ? "−" : ""), box:Math.abs(f1.a) > 1 ? { c:f1.a, k:l } : null, gf:1 };
  const gTok = [g1].concat(brT(f2.a, f2.b, l, true));
  gTok.push(opT(f1.b < 0 ? "−" : "+"));
  gTok.push({ h:String(Math.abs(f1.b)), box:{ c:Math.abs(f1.b), k:"" }, mag:true, gf:2 });
  gTok.push(...brT(f2.a, f2.b, l, false));
  if(m1 && m2 && C) L.push({ kind:"group", toks:wrapK(gTok) });
  L.push({ kind:"ans", toks:[{ h:exH(sp.ans) }] });
  return L;
}
/* the worked solution as one line of HTML (the why after a check) */
function solHTML(sp){
  if(sp.kind === "none") return `No two whole numbers multiply to ${minus(sp.A * sp.C)}${sp.A !== 1 ? ` (${sp.A} × ${fxN(sp.C)})` : ""} and add to ${minus(sp.B)}, so ${pH(sp.P, true)} doesn't factorise (with whole numbers).`;
  const L = workOf(sp);
  let pre = "";
  if(sp.kind === "quad" && sp.A * sp.C !== 0){
    const m1 = sp.f1.a * sp.f2.b, m2 = sp.f1.b * sp.f2.a, a = sp.f1.a * sp.f2.a, c = sp.f1.b * sp.f2.b;
    const same = (m1 === a && m2 === c) || (m1 === c && m2 === a);
    if(m1 && m2) pre = a === 1 ? `${minus(m1)} × ${fxN(m2)} = ${minus(c)} and ${minus(m1)} + ${fxN(m2)} = ${minus(m1 + m2)}. ` : `${minus(m1)} × ${fxN(m2)} = ${minus(a * c)}${same ? "" : ` (that's ${a} × ${fxN(c)})`} and ${minus(m1)} + ${fxN(m2)} = ${minus(m1 + m2)}. `;
    else if(!m1 || !m2) pre = "";
  }
  if(sp.kind === "quad" && (sp.B === 0)) pre = `A difference of two squares: ${pH(sp.P, true)} = ${Math.abs(sp.k) !== 1 ? sp.k + "(" : ""}${sp.f1.a === 1 ? LV(sp.l) : "(" + bodyH(Math.abs(sp.f1.a), sp.l) + ")"}<sup class="pw">2</sup> − ${Math.abs(sp.f1.b)}<sup class="pw">2</sup>${Math.abs(sp.k) !== 1 ? ")" : ""}. `;
  return pre + `<span class="sol">${sp.qx ? exH(sp.qx) : pH(sp.P, true)} = ${L.map(x => lineH(x.toks)).join(" = ")}</span>`;
}

function factorList(t){
  const out = []; let c = Math.abs(t.c);
  if(t.c < 0) out.push("(−1)");
  for(let p = 2; p * p <= c; p++) while(c % p === 0){ out.push(String(p)); c /= p; }
  if(c > 1) out.push(String(c));
  const m = keyMono(t.k); Object.keys(m).sort().forEach(l => { for(let i = 0; i < m[l]; i++) out.push(LV(l)); });
  return out.join(" × ");
}

function substProd(sp, v){
  const pt = sp.ans.parts[0], val = F => F.reduce((s, t) => s + t.c * Math.pow(v, keyDeg(t.k)), 0);
  const front = pt.s * pt.m.c * Math.pow(v, keyDeg(pt.m.k));
  const bits = pt.brs.map(val).map(n => n < 0 ? `(${minus(n)})` : String(n));
  if(pt.m.k || pt.m.c !== 1 || pt.s < 0) bits.unshift(front < 0 ? `(${minus(front)})` : String(front));
  return bits.join(" × ");
}

function substArea(sp, v){
  return pKeys(sp.P).map((k, i) => {
    const c = sp.P[k], d = keyDeg(k), vv = v < 0 ? `(${minus(v)})` : String(v);
    const body = d === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? "" : Math.abs(c) + " × ") + vv + (d > 1 ? `<sup class="pw">${d}</sup>` : "");
    return (i === 0 ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + body;
  }).join("");
}

function wrongProducts(sp){
  /* a wrong product is a different area, except "not fully factorised", which is the same area */
  const out = [], l = sp.l, add = (s, kind) => { try { const ex = E_(s); if(!out.some(o => exS(o.ex) === exS(ex)) && exS(ex) !== exS(sp.ans) && (kind === "notfully") === pEq(exPoly(ex), sp.P)) out.push({ ex, kind }); } catch(e){} };
  if(sp.kind === "cf"){
    const h = sp.h, g = Math.abs(h.c);
    /* a smaller common factor: equal, not fully */
    const pf = []; for(let p = 2; p <= g; p++) if(g % p === 0) pf.push(p);
    pf.filter(p => p !== g).forEach(p => add(`${h.c < 0 ? "-" : ""}${p}(${innerS(sp.inner.map(t => ({ c:t.c * g / p, k:keyMul(t.k, h.k) })))})`, "notfully"));
    if(h.k) add(`${h.c < 0 ? "-" : ""}${g === 1 ? "" : g}(${innerS(sp.inner.map(t => ({ c:t.c, k:keyMul(t.k, h.k) })))})`, "notfully");
    if(h.k && g > 1) add(`${h.c < 0 ? "-" : ""}${monoS(h.k)}(${innerS(sp.inner.map(t => ({ c:t.c * g, k:t.k })))})`, "notfully");
    /* only the first term divided */
    add(`${termS(h.c, h.k, true)}(${innerS(sp.inner.map((t, j) => j === 0 ? t : { c:t.c * h.c, k:keyMul(t.k, h.k) }))})`, "one");
    /* a sign changed */
    add(`${termS(h.c, h.k, true)}(${innerS(sp.inner.map((t, j) => j === sp.inner.length - 1 ? { c:-t.c, k:t.k } : t))})`, "sign");
    return out;
  }
  if(sp.kind !== "quad") return out;
  const f1 = sp.f1, f2 = sp.f2, k = sp.k === 1 ? "" : sp.k === -1 ? "-" : String(sp.k);
  const br = (a, b) => `(${a === 1 ? "" : a}${l}${b < 0 ? "-" : "+"}${Math.abs(b)})`;
  /* signs the wrong way round */
  add(k + br(f1.a, -f1.b) + br(f2.a, -f2.b), "signs");
  /* numbers swapped between the brackets */
  if(f1.a !== f2.a) add(k + br(f1.a, f2.b) + br(f2.a, f1.b), "swap");
  /* another pair of the same product */
  const c = f1.b * f2.b;
  for(let p = 1; p <= Math.abs(c); p++) if(c % p === 0){
    const q = c / p;
    [[p, q], [-p, -q]].forEach(([u, w]) => { if(f1.a === 1 && f2.a === 1 && u + w !== f1.b + f2.b) add(k + br(1, u) + br(1, w), "sum"); });
  }
  /* the common factor left out */
  if(Math.abs(sp.k) > 1) add(br(f1.a, f1.b) + br(f2.a, f2.b), "forgot");
  if(sp.k > 1){ if(f2.a === 1) add(br(f1.a, f1.b) + br(sp.k, sp.k * f2.b), "notfully"); else if(f1.a === 1) add(br(sp.k, sp.k * f1.b) + br(f2.a, f2.b), "notfully"); else add(br(sp.k * f1.a, sp.k * f1.b) + br(f2.a, f2.b), "notfully"); }
  /* a perfect square for two squares, and the other way */
  if(sp.B === 0) add(k + br(f1.a, -Math.abs(f1.b)) + "^2", "square");
  return out;
}

function slipWords(sp, w){
  const l = sp.l, Q = exPoly(w.ex);
  switch(w.kind){
    case "notfully": { const nf = notFully(w.ex); return `It isn't fully factorised: ${nf ? nf.msg.replace(/^That's equal to it, but not FULLY factorised: /, "") : "a bracket still has a common factor."}`; }
    case "one": return `Only the first term was divided by ${bodyH(sp.h.c, sp.h.k) || minus(sp.h.c)}: every term must be divided.`;
    case "sign": return `A sign is wrong: expand it and it's ${pH(Q, true)}.`;
    case "signs": return `The signs are the wrong way round: expand it and the middle term is ${termH(Q[l] || 0, l, true)}, not ${termH(sp.B, l, true)}.`;
    case "swap": return `The right numbers are in the wrong brackets: expand it and the middle term is ${termH(Q[l] || 0, l, true)}, not ${termH(sp.B, l, true)}.`;
    case "sum": { const k = sp.k || 1; return `The two numbers in the brackets multiply to ${minus(sp.C / k)}, but they add to ${minus((Q[l] || 0) / k)}, not ${minus(sp.B / k)}.`; }
    case "forgot": return `The ${Math.abs(sp.k)} taken out first has been left off: expand it and it's ${pH(Q, true)}, only part of the area.`;
    case "square": return `A difference of two squares isn't a square: ${exH(w.ex)} = ${pH(Q, true)}.`;
  }
  return `Expand it: it's ${pH(Q, true)}.`;
}

function sideOf(sp, which){
  if(sp.kind === "cf") return { given:{ [sp.h.k]:sp.h.c }, other:sp.inner.reduce((A, t) => pAdd(A, tmP(t.c, t.k)), {}) };
  const g = which === 2 ? sp.f2 : sp.f1, h = which === 2 ? sp.f1 : sp.f2;
  return { given:pClean({ [sp.l]:g.a, "":g.b }), other:pMul(tmP(sp.k, ""), pClean({ [sp.l]:h.a, "":h.b })), g, h };
}

const fxH = t => t.c < 0 ? `(${termH(t.c, t.k, true)})` : termH(t.c, t.k, true);

function noneQ(nm){
  for(let t = 0; t < 400; t++){
    const l = X(), A = nm ? pick([2, 3, 4, 5, 6]) : 1, B = rnd(1, 12) * sgnR(), C = rnd(2, nm ? 9 : 24) * (Math.random() < .35 ? -1 : 1);
    if(splits(A, B, C) || gcd(gcd(A, B), C) > 1) continue;
    /* near misses only: a pair of A × C adds to within 1 of B */
    const P = A * C; let near = false;
    for(let p = 1; p <= Math.abs(P); p++) if(P % p === 0){ const q = P / p; if([p + q, -p - q].some(s => Math.abs(s - B) === 1)) near = true; }
    if(!near) continue;
    const sp = noneSpec(l, A, B, C);
    if(USED.has(sp.key)) continue; USED.add(sp.key); return sp;
  }
  return noneSpec("x", 1, 4, 6);
}

/* ---------- end of the copy ---------- */


  /* =====================================================================
     THE WORKSHEET'S OWN PART: which areas, by kind and level
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const KINDS = ["cf", "mon", "nm"];
  /* the kinds a mixed section deals: the ticked ones (of those it can ask), in turn */
  function kindAt(o, i, can){ const k = (can || KINDS).filter(x => o.kinds.includes(x)); const ks = k.length ? k : (can || KINDS); return ks[i % ks.length]; }
  function setLet(L, o){ LET = L === "sweet" || o.letters === "x" ? "x" : pick(LETTERS); return LET; }
  /* the next template: dealt from a shuffled deck so a section varies */
  function deal(used, name, list){
    used.decks = used.decks || {};
    if(!used.decks[name] || !used.decks[name].length) used.decks[name] = shuffle(list);
    return used.decks[name].pop();
  }
  /* two more positive templates for the paper, which asks more Sweet questions than a quiz: x² + 13x + 36, 7x² + 9x + 2 */
  QT.ppW = () => { const a = rnd(1, 9), b = rnd(2, 10); return a < b && a * b <= 40 ? quadSpec(X(), 1, { a:1, b:a }, { a:1, b }) : null; };
  QT.nmPW = () => { const p = pick([2, 3, 5, 7]), m = rnd(1, 7), n = rnd(1, 6); return gcd(p, m) === 1 && m !== n && p * n + m <= 30 ? quadSpec(X(), 1, { a:p, b:m }, { a:1, b:n }) : null; };
  /* the ladders (the quizzes' templates). Sweet: everything positive. Mild: negatives inside. Medium: a negative or a number taken out first,
     bigger numbers. Spicy: the lot, and factorising fully */
  const LAD = {
    cf:  { sweet:["num", "numOne", "x", "num"], mild:["ax", "numN", "axOne", "axN", "three"], medium:["negH", "idx", "two", "negX", "threeX"], spicy:["twoIdx", "threeX", "idx", "negH", "two"] },
    mon: { sweet:["pp", "pp", "p1", "ppW"], mild:["pm", "mm", "pm", "mm"], medium:["big", "kmon", "pm", "mm"], spicy:["kmonN", "negA", "big", "kmon"] },
    nm:  { sweet:["nmP", "nmP", "nmPW"], mild:["nmPN"], medium:["nmC", "nmK", "nmC"], spicy:["nmNeg", "nmC", "nmK"] }
  };
  /* the highest common factor on its own */
  const HCF_L = { sweet:["num", "x", "num", "numOne"], mild:["ax", "axN", "three"], medium:["idx", "threeX", "two"], spicy:["twoIdx", "threeX", "idx"] };
  /* special products: perfect squares and the difference of two squares */
  const SPL = {
    mon: { sweet:["sqP", "dos"], mild:["sq", "dos", "sqP"], medium:["sq", "dosR", "dos2"], spicy:["dosK", "dos2", "quartD"] },
    nm:  { sweet:["nmSqP"], mild:["nmSq", "nmDos"], medium:["nmSq", "nmDos", "dos3"], spicy:["dosK2", "dos3", "nmSq"] }
  };
  /* does it factorise? quadratics with nothing taken out first */
  const DOES_L = { mon:{ sweet:["pp", "p1", "ppW"], mild:["pm", "mm"], medium:["big", "pm", "mm"], spicy:["big", "pm"] }, nm:{ sweet:["nmP", "nmPW"], mild:["nmPN"], medium:["nmC", "nmPN"], spicy:["nmC", "nmPN"] } };
  /* grouping, a bracket in common, two pronumerals, powers */
  const XL = { sweet:["bin"], mild:["binN", "pairs", "binSq"], medium:["pairsN", "two", "binSq"], spicy:["two2", "pairsN", "quart", "cubic", "quartD"] };
  /* a spec from a template key: a common factor, a quadratic, or one of the extras */
  function specOf(key, ok){
    if(key === "nmSqP") return EQ_("nmSq", sp => sp.B > 0 && sp.A === 4);
    if(QT[key]) return EQ_(key, ok);
    if(CF[key]) return E1(key, ok);
    return exGroup(key);
  }
  function specFor(kind, L, o, used, ok, ladder, keepLet){
    if(!keepLet) setLet(L, o);
    const list = (ladder || LAD[kind])[L];
    for(let t = 0; t < 12; t++){
      /* a long paper can use up a template's numbers in x: then another letter (Sweet too) */
      if(t === 8 && !keepLet) LET = pick(["a", "m", "n", "p", "t", "y"]);
      const key = deal(used, (ladder ? list.join("") : "") + kind + L, list);
      try { const sp = specOf(key, ok); if(sp && (!ok || ok(sp))) return sp; } catch(e){ /* no fresh one of that template: try the next */ }
    }
    return null;
  }
  /* a quadratic that does not factorise; at Sweet everything positive, so the signs give nothing away */
  function noneFor(nm, L){
    for(let t = 0; t < 30; t++){ const sp = noneQ(nm); if(LVI[L] > 0 || (sp.B > 0 && sp.C > 0)) return sp; }
    return noneQ(nm);
  }

  /* =====================================================================
     THE AREA MODEL: the tool's grid. A common factor runs down the side and
     what is left of each term across the top; a quadratic's first terms run
     down and across, the x² piece and the number piece in opposite corners.
     ===================================================================== */
  function gridOf(sp){
    if(sp.kind === "cf") return { F:[{ c:sp.h.c, k:sp.h.k }], G:sp.inner.slice(), cf:true };
    if(sp.kind === "quad" && sp.k === 1) return { F:[{ c:sp.f1.a, k:sp.l }, { c:sp.f1.b, k:"" }], G:[{ c:sp.f2.a, k:sp.l }, { c:sp.f2.b, k:"" }] };
    return null;
  }
  let svgN = 0;
  const n2 = v => (+v).toFixed(2);
  /* SVG text: a signed term, letters italic, powers raised */
  function svgTerm(c, k, first){
    const a = Math.abs(c), sg = c < 0 ? MINUS : (first === false ? "+" : "");
    const num = a === 1 && k ? "" : String(a);
    const lets = (k.match(/[a-z](\^\d+)?/g) || []).map(t => `<tspan font-style="italic">${t[0]}</tspan>${t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : ""}`).join("");
    return sg + num + lets;
  }
  const plainLen = (c, k) => (c < 0 ? 1 : 0) + (Math.abs(c) === 1 && k ? 0 : String(Math.abs(c)).length) + (k.match(/[a-z]/g) || []).length + (k.match(/\^/g) || []).length * .6;
  /* the grid in mm. cells: "all" (every piece printed), "ends" (the x² and number pieces only: the student splits the middle), "none".
     The sides are always the student's (dashed boxes); the key fills every side and every piece, shaded as the tool shades them
     (negative pieces hatched). */
  function gridSVG(g, o){
    const id = ++svgN, bw = o.bw, key = o.key, cells = key ? "all" : (g.cf ? "all" : o.cells || "all");
    const prod = (r, t) => ({ c:r.c * t.c, k:keyMul(r.k, t.k) });
    const cw = g.G.map(t => Math.max(keyDeg(t.k) >= 2 ? 24 : keyDeg(t.k) === 1 ? 21 : 16, ...g.F.map(r => { const p = prod(r, t); return plainLen(p.c, p.k) * 2.4 + 7; }), plainLen(t.c, t.k) * 2.4 + 6));
    const rh = r => keyDeg(r.k) >= 2 ? 14.5 : keyDeg(r.k) === 1 ? 13 : 10.5;
    const HW = Math.max(14, ...g.F.map(r => plainLen(r.c, r.k) * 2.4 + 6)), HH = 8.5;
    const W0 = HW + cw.reduce((s, w) => s + w, 0) + 1, H0 = HH + g.F.reduce((s, r) => s + rh(r), 0) + 1;
    const sc = Math.min(1, (o.maxW || 200) / W0), W = W0 * sc, H = H0 * sc, fs = 4.1;
    const FILL = bw ? { k2:"#e5e7eb", k1:"#f3f4f6", k0:"#f9fafb" } : { k2:"#ede9fe", k1:"#dbeafe", k0:"#fef3c7" };
    const INK = bw ? { k2:"#111827", k1:"#111827", k0:"#111827", neg:"#111827" } : { k2:"#6d28d9", k1:"#1d4ed8", k0:"#92400e", neg:"#be185d" };
    let s = `<defs><pattern id="FH${id}" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="${bw ? "#fff" : "#fdf2f8"}"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="${bw ? "#9ca3af" : "#f9a8d4"}" stroke-width=".5"/></pattern></defs>`;
    s += `<g transform="scale(${n2(sc)})">`;
    const txt = (x, y, h, col, size) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${size || fs}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Cambria Math, 'STIX Two Math', Georgia, serif" font-weight="600">${h}</text>`;
    const blank = (x, y, w, h) => `<rect x="${n2(x + 1.2)}" y="${n2(y + 1)}" width="${n2(w - 2.4)}" height="${n2(h - 2)}" rx=".8" fill="#fff" stroke="#64748b" stroke-width=".3" stroke-dasharray="1 .8"/>`;
    s += txt(HW / 2, HH / 2, TIMES, "#94a3b8", 3.6);
    /* the top: the sides across */
    let x = HW;
    g.G.forEach((t, j) => { const w = cw[j]; s += key ? txt(x + w / 2, HH / 2, svgTerm(t.c, t.k, true), t.c < 0 ? INK.neg : "#111827") : blank(x, 0, w, HH); x += w; });
    /* the side, and the pieces */
    let y = HH;
    g.F.forEach((r, i) => {
      const h = rh(r);
      s += key ? txt(HW / 2, y + h / 2, svgTerm(r.c, r.k, true), r.c < 0 ? INK.neg : "#111827") : blank(0, y, HW, h);
      x = HW;
      g.G.forEach((t, j) => {
        const w = cw[j], p = prod(r, t), cl = kCls(p.k);
        const shown = cells === "all" || (cells === "ends" && i === j);
        const fill = shown ? (p.c < 0 ? `url(#FH${id})` : FILL[cl]) : "#fff";
        s += `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${fill}" stroke="#111827" stroke-width=".35"/>`;
        if(shown) s += txt(x + w / 2, y + h / 2, svgTerm(p.c, p.k, true), p.c < 0 ? INK.neg : INK[cl], fs * .95);
        x += w;
      });
      y += h;
    });
    s += `<rect x="${n2(HW)}" y="${HH}" width="${n2(W0 - HW - 1)}" height="${n2(H0 - HH - 1)}" fill="none" stroke="#111827" stroke-width=".55"/>`;
    s += "</g>";
    return `<svg class="agrid" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${s}</svg>`;
  }
  /* which pieces are printed in section A: faded by level unless the teacher wants them all */
  const cellsFor = (sp, L, o) => sp.kind === "cf" || o.pieces === "all" ? "all" : ["all", "all", "ends", "none"][LVI[L]];

  /* =====================================================================
     MATHS ON THE PAPER
     ===================================================================== */
  const EQ = `<span class="eqS">=</span>`;
  const box = (a, key, cls) => key ? `<span class="bx k${cls ? " " + cls : ""}">${a}</span>` : `<span class="bx${cls ? " " + cls : ""}"></span>`;
  const ansH = sp => sp.kind === "none" ? `<span class="nofac">It doesn't factorise (with whole numbers).</span>` : exH(sp.ans);
  /* the question as it is written: with its brackets where it has them (x(x + 2) + 3(x + 2)), or 81 − a² as written; else in order, coloured */
  const qExH = sp => sp.qx && (sp.qx.parts.some(pt => pt.brs.length) || sp.quadLike) ? exH(sp.qx) : pH(sp.P, true);
  const sqBody = t => { const a = Math.abs(t.c); if(!t.k) return `${a}<sup class="pw">2</sup>`; return a === 1 && /^[a-z]$/.test(t.k) ? `${monoH(t.k)}<sup class="pw">2</sup>` : `(${bodyH(a, t.k)})<sup class="pw">2</sup>`; };
  const conj = (F, G) => F.length === 2 && G.length === 2 && F[0].c === G[0].c && F[0].k === G[0].k && F[1].k === G[1].k && F[1].c === -G[1].c;
  /* the steps between an extra (grouping, two pronumerals, powers) and its answer: take out the number, the squares, split and group */
  function extraWork(sp){
    const out = []; if(!sp.ans || sp.ans.parts.length !== 1) return out;
    const pt = sp.ans.parts[0], front = { c:pt.s * pt.m.c, k:pt.m.k }, hasFront = !(front.c === 1 && !front.k);
    const fH = front.c === -1 && !front.k ? MINUS : termH(front.c, front.k, true);
    const wrap = h => hasFront ? `${fH}[${h}]` : h;
    const brs = pt.brs, inner = brs.reduce((A, F) => pMul(A, bracketPoly(F)), { "":1 });
    if(hasFront && brs.length >= 1 && !sp.bin) out.push(`${fH}(${pH(inner, true)})`);
    /* the difference of two squares, and pairs of them in a quartic */
    const pairs = [], rest = brs.slice();
    for(let a = 0; a < rest.length; a++) for(let b = a + 1; b < rest.length; b++) if(conj(rest[a], rest[b])){ pairs.push([rest[a], rest[b]]); rest.splice(b, 1); rest.splice(a, 1); a = -1; break; }
    if(brs.length === 2 && pairs.length === 1){
      const [F] = pairs[0];
      out.push(wrap(`${sqBody(F[0])}<span class="op">−</span>${sqBody({ c:Math.abs(F[1].c), k:F[1].k })}`));
    } else if(brs.length >= 3 && pairs.length){
      out.push(wrap(rest.map(F => bracketH(F)).concat(pairs.map(([F, G]) => "(" + pH(pMul(bracketPoly(F), bracketPoly(G)), true) + ")")).join("")));
    } else if(brs.length === 2 && brs[0].length === 2 && brs[1].length === 2 && !sp.bin){
      /* split and group: F₀(G) + F₁(G) */
      const [F, G] = brs;
      out.push(wrap(`${termH(F[0].c, F[0].k, true)}${bracketH(G)}${termH(F[1].c, F[1].k, false)}${bracketH(G)}`));
    }
    return out;
  }
  /* the whole working as one chain the check can evaluate (the pair sentence before it, where there is one) */
  function chainOf(sp){
    if(sp.kind === "x"){
      const mids = extraWork(sp), lead = sp.bin ? `The bracket is in both terms: take it out. ` : "";
      return lead + `<span class="eqn">${qExH(sp)} = ${mids.concat([exH(sp.ans)]).join(" = ")}</span>`;
    }
    return solHTML(sp).replace('<span class="sol">', '<span class="eqn">');
  }
  /* the answer as a frame: the brackets printed, a box for each number (a circle for each sign at Mild) */
  function frameHTML(sp, L, key, o){
    o = o || {};
    const pos = LVI[L] === 0;
    const sgB = (c, show) => show ? `<span class="op">+</span>` : box(c < 0 ? MINUS : "+", key, "sg");
    if(sp.kind === "cf"){
      const allPos = pos && sp.inner.every(t => t.c > 0);
      return box(termH(sp.h.c, sp.h.k, true), key, "w") + `<span class="br">(</span>` + sp.inner.map((t, j) => j === 0 ? box(termH(t.c, t.k, true), key, "w") : sgB(t.c, allPos) + box(bodyH(t.c, t.k), key, "w")).join("") + `<span class="br">)</span>`;
    }
    const pt = sp.ans.parts[0], l = sp.l;
    const allPos = pos && pt.brs.every(F => F.every(t => t.c > 0));
    return pt.brs.map(F => {
      const a = F[0], b = F[1];
      const lead = sp.A === 1 ? LV(l) : o.coefs ? bodyH(a.c, a.k) : box(String(Math.abs(a.c)), key) + LV(l);
      return `<span class="br">(</span>${lead}${sgB(b.c, allPos)}${box(String(Math.abs(b.c)), key)}<span class="br">)</span>`;
    }).join("");
  }
  const pairsOf = sp => [sp.f1.a * sp.f2.b, sp.f1.b * sp.f2.a];
  /* two numbers that multiply to … and add to … (quadratics with nothing taken out first) */
  function pairLineHTML(sp, key){
    const [m1, m2] = pairsOf(sp);
    const prod = sp.A === 1 ? minus(sp.C) : `${sp.A} × ${fxN(sp.C)} = ${minus(sp.A * sp.C)}`;
    return `<div class="pairL ind"><span class="nw">Multiply to <b>${prod}</b>,</span> <span class="nw">add to <b>${minus(sp.B)}</b>:</span><span class="nw">${box(key ? minus(m1) : "", key)}<span class="andW">and</span>${box(key ? minus(m2) : "", key)}</span></div>`;
  }
  const frameOK = sp => sp.kind === "cf" || (sp.kind === "quad" && sp.k === 1);
  const pairOK = sp => sp.kind === "quad" && sp.k === 1 && sp.B !== 0 && sp.C !== 0;

  /* =====================================================================
     THE QUESTIONS — each returns { kind, … } for the cards in the page
     ===================================================================== */
  /* C, D, E: factorise */
  const qFac = kind => (L, i, o, used) => { const sp = specFor(kind, L, o, used); return sp && { kind:"fac", sp, level:L, fk:kind }; };
  /* A: the area model with its pieces: write the sides, then the factorised form */
  function qGrid(L, i, o, used){
    for(let t = 0; t < 6; t++){
      const kind = kindAt(o, i + t), sp = specFor(kind, L, o, used, s => !!gridOf(s));
      if(sp && gridOf(sp)) return { kind:"grid", sp, level:L, cells:cellsFor(sp, L, o) };
    }
    return null;
  }
  /* B: the highest common factor */
  function qHcf(L, i, o, used){ const sp = specFor("cf", L, o, used, null, HCF_L); return sp && { kind:"hcf", sp, level:L }; }
  /* F: special products */
  function qSpecial(L, i, o, used){
    const kind = kindAt(o, i, ["mon", "nm"]);
    setLet(L, o);
    for(let t = 0; t < 6; t++){
      const key = deal(used, "sp" + kind + L, SPL[kind][L]);
      try { const sp = specOf(key); if(sp) return { kind:"fac", sp, level:L, special:true, fk:kind }; } catch(e){}
    }
    return null;
  }
  /* G: the missing values in a worked solution — never in the answer line */
  const blanksFor = L => [1, 2, 2, 3][LVI[L]];
  function qWork(L, i, o, used){
    for(let t = 0; t < 10; t++){
      const kind = kindAt(o, i + t), sp = specFor(kind, L, o, used, s => s.kind === "cf" || (s.kind === "quad" && s.B !== 0));
      if(!sp) continue;
      const lines = workOf(sp), body = lines.filter(x => x.kind !== "ans");
      const cands = [];
      body.forEach(ln => ln.toks.forEach((tk, b) => { if(tk.box && !(tk.box.c === 1 && tk.box.k) && tk.box.c !== 0) cands.push({ ln, b }); }));
      const chosen = [];
      shuffle(cands).forEach(c => {
        if(chosen.length >= blanksFor(L)) return;
        if(chosen.filter(d => d.ln === c.ln).length >= 2) return;
        if(chosen.some(d => d.ln === c.ln && Math.abs(d.b - c.b) < 2)) return;
        if(c.ln.toks[c.b].split && chosen.some(d => d.ln === c.ln && d.ln.toks[d.b].split)) return;
        const pr = c.ln.toks[c.b].prod;
        if(pr != null && chosen.some(d => d.ln === c.ln && d.ln.toks[d.b].prod === pr)) return;
        chosen.push(c);
      });
      if(chosen.length) return { kind:"work", sp, level:L, lines, chosen };
    }
    return null;
  }
  /* H: true for every value. Sweet to Medium: factorise, then a table of values. Spicy: someone checked a wrong
     factorisation with the one value where it happens to work */
  function qValue(L, i, o, used){
    const lv = LVI[L];
    if(lv === 3){
      for(let t = 0; t < 40; t++){
        const kind = kindAt(o, i + t, ["mon", "nm", "cf"]), sp = specFor(kind, pick(["mild", "medium"]), o, used, s => s.kind === "quad" || (s.kind === "cf" && s.L.length === 1));
        if(!sp) continue;
        const l = sp.l, ws = wrongProducts(sp).filter(w => {
          const D = pAdd(sp.P, exPoly(w.ex), -1);
          return [-3, -2, -1, 0, 1, 2, 3].some(v => pAt(D, { [l]:v }) === 0) && [-3, -2, -1, 0, 1, 2, 3].some(v => pAt(D, { [l]:v }) !== 0);
        });
        if(!ws.length) continue;
        const w = pick(ws), D = pAdd(sp.P, exPoly(w.ex), -1), v0 = [0, 1, 2, -1, 3, -2, -3].find(v => pAt(D, { [l]:v }) === 0);
        const tests = [10, 2, -1, 3, -2, 1, 4].filter(v => v !== v0 && pAt(D, { [l]:v }) !== 0).slice(0, 2);
        return { kind:"value", sp, level:L, l, w, v0, tests, who:who() };
      }
    }
    const kind = kindAt(o, i), sp = specFor(kind, L, o, used, s => (s.L || [s.l]).length === 1);
    if(!sp) return null;
    const vals = lv === 0 ? [10].concat(shuffle([2, 3, 5]).slice(0, 1), [0]) : lv === 1 ? [10, 0, pick([2, 3, 4])] : [10, pick([-1, -2]), pick([-3, 5])];
    return { kind:"value", sp, level:L, l:sp.l, vals:vals.sort((a, b) => b - a) };
  }
  /* I: work backwards — what goes in the box? */
  function qBack(L, i, o, used){
    const lv = LVI[L], kind = kindAt(o, i);
    setLet(L, o);
    if(kind === "cf"){
      const sp = specFor("cf", L, o, used, s => s.h.c > 0 || lv >= 2); if(!sp) return null;
      return { kind:"back", sub:lv >= 1 && i % 2 ? "cfIn" : "cfFront", sp, level:L };
    }
    if(kind === "mon" && lv === 3 && i % 2 === 0){
      const c = pick([12, 18, 20, 24, 30, 36, -12, -18, -20, -24]), l = X();
      if(used.has("open" + c)) return qBack(L, i + 1, o, used);
      used.add("open" + c);
      return { kind:"back", sub:"open", c, l, level:L };
    }
    if(kind === "mon" && lv >= 1 && i % 2){
      const b = rnd(2, 8) * (lv >= 2 && Math.random() < .5 ? -1 : 1), sp = quadSpec(X(), 1, { a:1, b }, { a:1, b });
      if(USED.has(sp.key)) return qBack(L, i + 1, o, used);
      USED.add(sp.key);
      return { kind:"back", sub:"sq", sp, level:L };
    }
    const sp = specFor(kind, L, o, used, s => s.kind === "quad" && s.k === 1 && s.B !== 0); if(!sp) return null;
    return { kind:"back", sub:lv <= 1 ? "pair1" : kind === "nm" && lv === 3 ? "pairB" : "pair2", sp, level:L };
  }
  /* J: spot the mistake. The slip that fits the kind */
  const SLIPS = { cf:["one", "notfully", "sign"], mon:["sum", "signs", "forgot", "notfully"], nm:["swap", "signs", "notfully", "forgot"] };
  function qMistake(L, i, o, used){
    for(let t = 0; t < 30; t++){
      const kind = kindAt(o, i + t), sp = specFor(kind, L, o, used, s => s.kind === "cf" || s.kind === "quad");
      if(!sp) continue;
      const ws = wrongProducts(sp); if(!ws.length) continue;
      const pref = SLIPS[kind], want = pref[Math.floor(i / Math.max(1, o.kinds.length)) % pref.length];
      const w = ws.find(x => x.kind === want) || ws.find(x => pref.includes(x.kind)) || ws[0];
      return { kind:"mis", sp, w, level:L, who:who() };
    }
    return null;
  }
  /* K: in context — an area with one side given (Sweet, Mild) or none (Medium, Spicy) */
  const PLACES = [
    { what:"garden bed", u:"m", fill:"#bbf7d0" }, { what:"rug", u:"m", fill:"#fde68a" }, { what:"courtyard", u:"m", fill:"#e5e7eb" },
    { what:"poster", u:"cm", fill:"#bfdbfe" }, { what:"photo", u:"cm", fill:"#fbcfe8" }, { what:"vegetable patch", u:"m", fill:"#d9f99d" },
    { what:"swimming pool", u:"m", fill:"#bae6fd" }, { what:"tabletop", u:"cm", fill:"#fed7aa" }, { what:"stage", u:"m", fill:"#e9d5ff" }
  ];
  function qContext(L, i, o, used){
    for(let t = 0; t < 30; t++){
      const kind = kindAt(o, i + t), sp = specFor(kind, L, o, used, s => s.kind === "cf" ? s.L.length === 1 && s.h.c > 0 && keyDeg(s.h.k) <= 1 && s.inner.length === 2
        : s.kind === "quad" && s.k === 1 && s.f1.a > 0 && s.f2.a > 0);
      if(!sp) continue;
      const sd = sideOf(sp, rnd(1, 2)), l = sp.l;
      const ok = v => pAt(sd.given, { [l]:v }) > 0 && pAt(sd.other, { [l]:v }) > 0;
      const v = [10, 8, 6, 5, 12, 15].find(ok); if(v == null) continue;
      /* the smallest whole number the pronumeral can be: every side positive */
      let vmin = 1; while(!ok(vmin) && vmin < 40) vmin++;
      return { kind:"ctx", sp, level:L, place:deal(used, "place", PLACES), sd, v, vmin, given:LVI[L] <= 1, who:who() };
    }
    return null;
  }
  /* L: does it factorise? four quadratics, two that do */
  function qDoes(L, i, o, used){
    const kind = kindAt(o, i, ["mon", "nm"]), nm = kind === "nm";
    setLet(L, o);
    let yes = [];
    for(let t = 0; t < 3 && yes.length < 2; t++){
      if(t) LET = pick(["a", "m", "n", "p", "t", "y"]);
      yes = [0, 1].map(() => specFor(kind, L, o, used, s => s.kind === "quad" && s.k === 1, DOES_L[kind], true)).filter(Boolean);
    }
    const no = [noneFor(nm, L), noneFor(nm, L)];
    return { kind:"does", list:shuffle(yes.concat(no)), level:L };
  }
  /* M: grouping, a bracket in common, two pronumerals and powers */
  function qExtra(L, i, o, used){
    setLet(L, o);
    for(let t = 0; t < 6; t++){ const key = deal(used, "x" + L, XL[L]); try { const sp = exGroup(key); if(sp) return { kind:"fac", sp, level:L, extra:true, fk:"x" }; } catch(e){} }
    return null;
  }
  /* N: fluency */
  const qFlu = (L, i, o, used) => { const kind = kindAt(o, i), sp = specFor(kind, L, o, used); return sp && { kind:"flu", sp, level:L }; };
