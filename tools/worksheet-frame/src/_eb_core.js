  /* =====================================================================
     EXPANDING BRACKETS — WORKSHEET CREATOR: the question bank (2026-12-08)
     MA5-ALG-C-01, idea `distributive`: expand algebraic expressions, including binomial
     products, by the distributive law or an area model. Also listed under Stage 4
     MA4-ALG-C-01 (one bracket). Built beside the teaching tool
     (interactive-tools/stage-5/algebra/expanding-brackets/) and its four Student Quizzes.

     The tool's idea runs through the paper: a product is an area. The term in front of a
     bracket (or the first bracket) runs down the side, the bracket across the top, and every
     piece of the grid is height × width, signs and all. The expansion is the pieces added up;
     like pieces are collected. The answer is the same AREA whatever the pronumeral is, so
     section F checks it with numbers.

     An expression has its structure: { parts:[{ s, m:{c,k}, brs:[[{c,k}…]…], sq }] } (the
     quizzes' parseEx). exPoly() expands it; workLines() writes the working a student writes
     (split · every product · expanded · collected). Every key chain is wrapped in
     <span class="eqn">: the automated check evaluates every side at several values.
     ===================================================================== */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rnd = R;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const MINUS = "−", TIMES = "×";
  const minus = n => n < 0 ? MINUS + Math.abs(n) : String(n);
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }
  const LV = l => `<i>${l}</i>`;
/* =====================================================================
   ALGEBRA (copied from the Student Quizzes, tools/expanding-brackets-quiz/quiz-src.js: keep them in step): any number of letters, any powers
   A monomial is a key like "", "x", "x^2", "ab", "a^2b"; a polynomial is { key: coefficient }.
   ===================================================================== */
const SUP = { 2:"²", 3:"³", 4:"⁴" };
function keyOf(m){ return Object.keys(m).filter(l => m[l]).sort().map(l => l + (m[l] > 1 ? "^" + m[l] : "")).join(""); }
function monoOf(key){ const m = {}; (key.match(/[a-z](\^\d+)?/g) || []).forEach(t => { m[t[0]] = (m[t[0]] || 0) + (t.length > 1 ? +t.slice(2) : 1); }); return m; }
function keyMul(a, b){ const m = monoOf(a), n = monoOf(b); for(const l in n) m[l] = (m[l] || 0) + n[l]; return keyOf(m); }
const degOf = key => Object.values(monoOf(key)).reduce((s, v) => s + v, 0);
function pClean(P){ const o = {}; for(const k in P) if(P[k]) o[k] = P[k]; return o; }
function pAdd(A, B, s){ const o = Object.assign({}, A); for(const k in B) o[k] = (o[k] || 0) + (s == null ? 1 : s) * B[k]; return pClean(o); }
function pMul(A, B){ const o = {}; for(const a in A) for(const b in B){ const k = keyMul(a, b); o[k] = (o[k] || 0) + A[a] * B[b]; } return pClean(o); }
function pEq(A, B){ const a = pClean(A), b = pClean(B), ks = new Set([...Object.keys(a), ...Object.keys(b)]); for(const k of ks) if((a[k] || 0) !== (b[k] || 0)) return false; return true; }
const pNeg = A => pAdd({}, A, -1);
function pAt(A, vals){ let s = 0; for(const k in A){ const m = monoOf(k); let t = A[k]; for(const l in m) t *= Math.pow(vals[l], m[l]); s += t; } return s; }
/* the order an answer is written in: highest power first, then the letters in alphabetical order */
function keyCmp(a, b){
  const d = degOf(b) - degOf(a); if(d) return d;
  const ma = monoOf(a), mb = monoOf(b), ls = [...new Set([...Object.keys(ma), ...Object.keys(mb)])].sort();
  for(const l of ls){ const x = (mb[l] || 0) - (ma[l] || 0); if(x) return x; }
  return 0;
}
const pKeys = P => Object.keys(pClean(P)).sort(keyCmp);
/* HTML: letters italic, powers raised */
function monoH(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => LV(t[0]) + (t.length > 1 ? (SUP[t.slice(2)] || "<sup>" + t.slice(2) + "</sup>") : "")).join(""); }
function monoS(key){ return (key.match(/[a-z](\^\d+)?/g) || []).map(t => t[0] + (t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : "")).join(""); }
const kCls = key => { const d = degOf(key); return d >= 2 ? "k2" : d === 1 ? "k1" : "k0"; };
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
/* a term inside a product: negatives in brackets */
const fxTH = (c, key) => c < 0 ? `(−${bodyH(c, key)})` : bodyH(c, key);
const tmP = (c, key) => ({ [key]:c });

/* =====================================================================
   EXPRESSIONS WITH THEIR STRUCTURE: 3(x − 4), (x + 3)(x − 2), 5 − 2(x + 1), (x − 4)²
   part = { s:±1, m:{c, k} (what is in front, c > 0), brs:[ [{c,k}, …], … ], sq }
   ===================================================================== */
function parseEx(src){
  let s = String(src == null ? "" : src).toLowerCase().replace(/[−–—]/g, "-").replace(/[×*·]/g, "").replace(/\s+/g, "")
    .replace(/²/g, "^2").replace(/³/g, "^3");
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
      if(peek() === "^"){ i++; const e = num(); if(e !== 2) return { err:"pow" }; brs.push(b.F, b.F.map(x => ({ c:x.c, k:x.k }))); sq = true; }
      else brs.push(b.F);
      const t2 = term(); if(t2){ return { err:"order" }; }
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
const letters = ex => [...new Set(ex.parts.flatMap(pt => [pt.m.k].concat(pt.brs.flat().map(t => t.k))).join("").replace(/[^a-z]/g, "").split(""))].filter(Boolean).sort();
function bracketH(F, colour){ return "(" + F.map((t, j) => termH(t.c, t.k, j === 0)).join("") + ")"; }
function bracketS(F){ return "(" + F.map((t, j) => termS(t.c, t.k, j === 0)).join("") + ")"; }
function partH(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : `<span class="op">${pt.s < 0 ? "−" : "+"}</span>`;
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyH(pt.m.c, pt.m.k);
  const brs = pt.sq ? bracketH(pt.brs[0]) + "²" : pt.brs.map(F => bracketH(F)).join("");
  return `${lead}<span class="nw">${mul}${brs}</span>`;
}
function partS(pt, k){
  const lead = k === 0 ? (pt.s < 0 ? "−" : "") : (pt.s < 0 ? " − " : " + ");
  const mul = pt.brs.length && pt.m.c === 1 && !pt.m.k ? "" : bodyS(pt.m.c, pt.m.k);
  const brs = pt.sq ? bracketS(pt.brs[0]) + "²" : pt.brs.map(bracketS).join("");
  return lead + mul + brs;
}
const exH = ex => ex.parts.map(partH).join("");
const exS = ex => ex.parts.map(partS).join("");
/* =====================================================================
   THE WORKED SOLUTION, line by line, as tokens (a token can become a box)
   ===================================================================== */
/* every product of one part: [{ fs:[factors as {c,k}], c, k }] */
function partProducts(pt){
  const factors = [];
  if(!(pt.brs.length && pt.m.c === 1 && !pt.m.k && pt.s > 0)) factors.push([{ c:pt.s * pt.m.c, k:pt.m.k }]);
  else if(pt.s < 0) factors.push([{ c:-1, k:"" }]);
  pt.brs.forEach(F => factors.push(F));
  if(pt.s < 0 && factors.length === 1 && !pt.brs.length) return [{ fs:[], c:-pt.m.c, k:pt.m.k, lone:true }];
  if(!pt.brs.length) return [{ fs:[], c:pt.s * pt.m.c, k:pt.m.k, lone:true }];
  let out = [{ fs:[], c:1, k:"" }];
  factors.forEach(F => { const nx = []; out.forEach(o => F.forEach(t => nx.push({ fs:o.fs.concat([t]), c:o.c * t.c, k:keyMul(o.k, t.k) }))); out = nx; });
  return out;
}
const exProducts = ex => ex.parts.flatMap(partProducts);
/* the worked lines: [{ kind, toks:[{h} | {box:{c,k}, mag:bool, h}] }] */
function workLines(ex){
  const L = [], P = exPoly(ex), parts = ex.parts;
  const single2 = parts.length === 1 && parts[0].brs.length === 2 && parts[0].m.c === 1 && !parts[0].m.k && parts[0].s > 0;
  if(parts.length === 1 && parts[0].sq){
    const F = parts[0].brs[0];
    L.push({ kind:"sq", toks:[{ h:bracketH(F) + bracketH(F) }] });
  }
  if(single2){
    const [F, G2] = parts[0].brs, toks = [];
    F.forEach((t, j) => {
      if(j > 0) toks.push({ h:`<span class="op">${t.c < 0 ? "−" : "+"}</span>` });
      const mag = j > 0 || t.c > 0, val = { c:j > 0 ? Math.abs(t.c) : t.c, k:t.k };
      toks.push({ h:j === 0 ? (t.c < 0 ? "−" : "") + bodyH(t.c, t.k) : bodyH(t.c, t.k), box:val, mag:j > 0, cand:!!(j > 0 || !t.k) && Math.abs(t.c) > 1 || (j > 0 && !t.k) });
      toks.push({ h:bracketH(G2) });
    });
    L.push({ kind:"split", toks });
  }
  const prods = exProducts(ex);
  if(prods.some(p => !p.lone)){
    const toks = [];
    prods.forEach((p, j) => {
      if(j > 0) toks.push({ h:`<span class="op">+</span>` });
      if(p.lone){ toks.push({ h:j === 0 ? termH(p.c, p.k, true) : `(${termH(p.c, p.k, true)})` }); return; }
      p.fs.forEach((f, a) => {
        if(a > 0) toks.push({ h:`<span class="op tx">×</span>` });
        toks.push({ h:fxTH(f.c, f.k), box:{ c:f.c, k:f.k }, mag:false, cand:!f.k || degOf(f.k) === 0 || Math.abs(f.c) > 1 });
      });
    });
    L.push({ kind:"prod", toks });
  }
  /* the expanded line (before collecting): only when there is something to collect */
  const ks = pKeys(P), terms = prods.map(p => ({ c:p.c, k:p.k }));
  const collect = terms.length !== ks.length;
  if(collect){
    const toks = [];
    terms.forEach((t, j) => {
      if(j > 0) toks.push({ h:`<span class="op">${t.c < 0 ? "−" : "+"}</span>` });
      const val = { c:j > 0 ? Math.abs(t.c) : t.c, k:t.k };
      toks.push({ h:j === 0 ? termH(t.c, t.k, true, true) : `<span class="tm ${kCls(t.k)}">${bodyH(t.c, t.k)}</span>`, box:val, mag:j > 0, cand:true });
    });
    L.push({ kind:"exp", toks });
  }
  L.push({ kind:"ans", toks:[{ h:pH(P, true) }] });
  return L;
}
const lineH = ln => ln.toks.map(t => t.h).join("");
function solHTML(ex){ return `<span class="sol">${exH(ex)} = ${workLines(ex).map(lineH).join(" = ")}</span>`; }

/* =====================================================================
   THE USUAL MISTAKES — each a different expansion, with its own message
   ===================================================================== */
function slipsOf(ex){
  const out = [], P = exPoly(ex);
  const add = (Q, msg) => { if(Q && !pEq(Q, P) && !out.some(o => pEq(o.Q, Q))) out.push({ Q, msg }); };
  const with_ = (k, f) => ({ parts:ex.parts.map((pt, j) => j === k ? f(pt) : pt) });
  ex.parts.forEach((pt, k) => {
    if(pt.brs.length === 1 && pt.brs[0].length >= 2 && !(pt.m.c === 1 && !pt.m.k && pt.s > 0)){
      const F = pt.brs[0], M = pt.s * pt.m.c, mk = pt.m.k;
      /* only the first term multiplied */
      let Q = {}; ex.parts.forEach((p2, j) => { Q = pAdd(Q, j === k ? pAdd(tmP(M * F[0].c, keyMul(mk, F[0].k)), F.slice(1).reduce((A, t) => pAdd(A, tmP(pt.s * t.c, t.k)), {})) : partPoly(p2)); });
      add(Q, `Every term in the bracket is multiplied by ${bodyH(pt.m.c, mk) || (pt.s < 0 ? "−1" : "1")}${pt.s < 0 ? ", sign and all" : ""}, not just the first one: the area model has a piece for each term.`);
      /* a product's sign */
      if(F.slice(1).some(t => t.c < 0) || M < 0){
        Q = {}; ex.parts.forEach((p2, j) => { if(j !== k){ Q = pAdd(Q, partPoly(p2)); return; } F.forEach((t, a) => { const c = M * t.c; Q = pAdd(Q, tmP(a > 0 && (t.c < 0 || M < 0) ? -c : c, keyMul(mk, t.k))); }); });
        add(Q, M < 0 && F.some(t => t.c < 0) ? `A negative times a negative is positive: ${fxTH(M, mk)} × ${fxTH(F.find(t => t.c < 0).c, F.find(t => t.c < 0).k)} = ${termH(M * F.find(t => t.c < 0).c, keyMul(mk, F.find(t => t.c < 0).k), true)}.`
          : `Check the signs: the sign in front of a term goes with it into the product.`);
      }
      /* a subtracted bracket: only its first term taken away */
      if(k > 0 && pt.s < 0){
        Q = {}; ex.parts.forEach((p2, j) => { if(j !== k){ Q = pAdd(Q, partPoly(p2)); return; } F.forEach((t, a) => { Q = pAdd(Q, tmP((a === 0 ? -1 : 1) * pt.m.c * t.c, keyMul(mk, t.k))); }); });
        add(Q, `The − in front of ${bodyH(pt.m.c, mk) || ""}(…) multiplies every term in the bracket: it is ${fxTH(-pt.m.c, mk)} × each term.`);
      }
      /* order of operations: 5 − 2(x + 1) done as 3(x + 1) */
      if(k > 0 && !mk && ex.parts[k - 1].brs.length === 0 && ex.parts[k - 1].m.k === "" && k === 1){
        const a = ex.parts[0].s * ex.parts[0].m.c, b = pt.s * pt.m.c;
        Q = pMul(tmP(a + b, ""), bracketPoly(F)); ex.parts.slice(2).forEach(p2 => { Q = pAdd(Q, partPoly(p2)); });
        add(Q, `Multiply before you add or subtract: ${minus(a)} ${pt.s < 0 ? "−" : "+"} ${pt.m.c}(…) is not ${minus(a + b)}(…). Expand ${bodyH(pt.m.c, mk)}(…) first.`);
      }
    }
    if(pt.brs.length === 2){
      const [F, G2] = pt.brs;
      if(pt.sq){
        let Q = {}; F.forEach(t => { Q = pAdd(Q, tmP(t.c * t.c, keyMul(t.k, t.k))); });
        add(Q, `Squaring a bracket isn't squaring each term: ${bracketH(F)}² = ${bracketH(F)}${bracketH(F)}, four pieces, and the two middle ones are the same.`);
        if(F.length === 2) add(pAdd(tmP(F[0].c * F[0].c, keyMul(F[0].k, F[0].k)), tmP(-F[1].c * F[1].c, keyMul(F[1].k, F[1].k))),
          `That is ${bracketH(F)}${bracketH([F[0], { c:-F[1].c, k:F[1].k }])}. Squaring means the bracket times itself: ${bracketH(F)}${bracketH(F)}.`);
        if(F.length === 2) add(pAdd(P, tmP(-F[0].c * F[1].c, keyMul(F[0].k, F[1].k))), `The middle piece appears twice: ${bracketH(F)}${bracketH(F)} has two pieces of ${termH(F[0].c * F[1].c, keyMul(F[0].k, F[1].k), true)}.`);
      }
      if(F.length === 2 && G2.length === 2){
        const Q = pAdd(tmP(F[0].c * G2[0].c, keyMul(F[0].k, G2[0].k)), tmP(F[1].c * G2[1].c, keyMul(F[1].k, G2[1].k)));
        let QQ = Q; ex.parts.forEach((p2, j) => { if(j !== k) QQ = pAdd(QQ, partPoly(p2)); });
        add(QQ, `That's only the two corners (first × first and last × last). The area model has four pieces: every term in one bracket times every term in the other.`);
      }
      /* one product's sign flipped */
      const prods = partProducts(pt).filter(p => p.fs.some(f => f.c < 0));
      prods.forEach(p => { let Q = pAdd(P, tmP(-2 * p.c, p.k)); add(Q, `Check the sign of ${p.fs.map(f => fxTH(f.c, f.k)).join(" × ")}: ${p.fs.filter(f => f.c < 0).length === 2 ? "a negative times a negative is positive" : "a positive times a negative is negative"}.`); });
    }
  });
  /* x × x written as 2x */
  ex.parts.forEach(pt => partProducts(pt).forEach(p => {
    const m = monoOf(p.k), sq = Object.keys(m).find(l => m[l] === 2 && p.fs.filter(f => monoOf(f.k)[l] === 1).length === 2);
    if(sq){ const k2 = keyOf(Object.assign({}, m, { [sq]:1 })); add(pAdd(pAdd(P, tmP(-p.c, p.k)), tmP(2 * p.c, k2)), `${LV(sq)} × ${LV(sq)} is ${LV(sq)}², a square: not 2${LV(sq)}, which is ${LV(sq)} + ${LV(sq)}.`); }
  }));
  return out;
}


  /* =====================================================================
     THE EXPRESSIONS: the quizzes' templates, by kind and level
     ===================================================================== */
  const LETTERS = ["x", "x", "a", "m", "n", "p", "t", "k", "y", "w"];
  let LET = "x";
  const X = () => LET;
  function setLet(L, o){ LET = L === "sweet" || o.letters === "x" ? "x" : pick(LETTERS); return LET; }
  const T1 = {
    ax_b:   () => `${R(2, 9)}(${X()} + ${R(1, 9)})`,
    ab_x:   () => `${R(2, 6)}(${R(2, 9)} + ${X()})`,
    x_xb:   () => `${X()}(${X()} + ${R(1, 9)})`,
    a_bxc:  () => `${R(2, 5)}(${R(2, 4)}${X()} + ${R(1, 7)})`,
    ax_mb:  () => `${R(2, 9)}(${X()} - ${R(1, 9)})`,
    a_bmx:  () => `${R(2, 6)}(${R(2, 9)} - ${X()})`,
    x_xmb:  () => `${X()}(${X()} - ${R(1, 9)})`,
    ax_bxc: () => `${R(2, 4)}${X()}(${R(2, 4)}${X()} ${pick(["+", "-"])} ${R(1, 7)})`,
    nax_b:  () => `-${R(2, 9)}(${X()} + ${R(1, 9)})`,
    nax_mb: () => `-${R(2, 9)}(${X()} - ${R(1, 9)})`,
    nx_xmb: () => `-${X()}(${X()} - ${R(1, 9)})`,
    n_xmb:  () => `-(${X()} - ${R(2, 9)})`,
    n_bmx:  () => `-${R(2, 6)}(${R(2, 9)} - ${R(2, 3)}${X()})`,
    nax_bxc:() => `-${R(2, 4)}${X()}(${R(2, 3)}${X()} - ${R(2, 7)})`
  };
  const T2 = {
    p_c:    () => `${R(2, 6)}(${X()} + ${R(1, 6)}) + ${R(2, 9)}`,
    c_p:    () => `${R(3, 9)} + ${R(2, 5)}(${X()} + ${R(1, 6)})`,
    x_p:    () => `${X()} + ${R(2, 5)}(${X()} + ${R(1, 6)})`,
    p_p:    () => `${R(2, 5)}(${X()} + ${R(1, 6)}) + ${R(2, 5)}(${X()} + ${R(1, 6)})`,
    p_cx:   () => `${R(2, 5)}(${X()} + ${R(1, 6)}) + ${R(2, 4)}${X()}`,
    pc_p:   () => `${R(2, 3)}(${R(2, 3)}${X()} + ${R(1, 5)}) + ${R(2, 4)}(${X()} + ${R(1, 5)})`,
    xx_bx:  () => `${X()}(${X()} + ${R(1, 6)}) + ${R(2, 5)}${X()}`,
    pm_c:   () => `${R(2, 6)}(${X()} - ${R(1, 6)}) + ${R(2, 9)}`,
    p_pm:   () => `${R(2, 5)}(${X()} + ${R(1, 6)}) + ${R(2, 5)}(${X()} - ${R(1, 6)})`,
    pm_pm:  () => `${R(2, 5)}(${X()} - ${R(1, 6)}) + ${R(2, 5)}(${X()} - ${R(1, 6)})`,
    xxm_bx: () => `${X()}(${X()} - ${R(1, 6)}) + ${R(2, 5)}${X()}`,
    p_mc:   () => `${R(2, 6)}(${X()} + ${R(3, 8)}) - ${R(1, 9)}`,
    xx_p:   () => `${X()}(${X()} + ${R(1, 5)}) + ${R(2, 4)}(${X()} + ${R(1, 5)})`,
    p_sp:   () => `${R(3, 6)}(${X()} + ${R(1, 6)}) - ${R(2, 5)}(${X()} - ${R(1, 6)})`,
    c_sp:   () => `${R(5, 12)} - ${R(2, 4)}(${X()} + ${R(1, 4)})`,
    xx_sp:  () => `${X()}(${X()} + ${R(1, 5)}) - ${R(2, 5)}(${X()} - ${R(1, 5)})`,
    p_s1:   () => `${R(2, 5)}(${X()} - ${R(1, 5)}) - (${X()} + ${R(1, 6)})`,
    pc_sp:  () => `${R(2, 3)}(${R(2, 3)}${X()} - ${R(1, 5)}) - ${R(2, 4)}(${X()} - ${R(1, 5)})`,
    xx_sxx: () => `${X()}(${X()} - ${R(1, 5)}) - ${X()}(${X()} + ${R(1, 5)})`,
    pm_sbx: () => `${R(2, 4)}(${X()} - ${R(1, 5)}) - ${R(2, 3)}(${R(2, 6)} - ${X()})`,
    cx_sx:  () => `${X()}(${R(2, 3)}${X()} - ${R(1, 5)}) - ${R(2, 3)}${X()}(${X()} - ${R(1, 4)})`
  };
  const T3 = {
    pp:   () => `(${X()} + ${R(1, 8)})(${X()} + ${R(1, 8)})`,
    pp2:  () => `(${R(1, 7)} + ${X()})(${X()} + ${R(1, 7)})`,
    pm:   () => `(${X()} + ${R(1, 8)})(${X()} - ${R(1, 8)})`,
    mp:   () => `(${X()} - ${R(1, 8)})(${X()} + ${R(1, 8)})`,
    mm:   () => `(${X()} - ${R(1, 8)})(${X()} - ${R(1, 8)})`,
    cpm:  () => `(${R(2, 3)}${X()} + ${R(1, 5)})(${X()} - ${R(1, 6)})`,
    cmp:  () => `(${R(2, 4)}${X()} - ${R(1, 5)})(${X()} + ${R(1, 6)})`,
    dos:  () => { const a = R(2, 9); return `(${X()} + ${a})(${X()} - ${a})`; },
    cc:   () => `(${R(2, 3)}${X()} + ${R(1, 4)})(${R(2, 3)}${X()} - ${R(1, 4)})`,
    rev:  () => `(${R(3, 8)} - ${X()})(${X()} + ${R(1, 6)})`,
    cmm:  () => `(${R(2, 3)}${X()} - ${R(1, 5)})(${R(2, 3)}${X()} - ${R(1, 5)})`
  };
  const okDistinct = ex => { const pt = ex.parts[0]; return !pt.brs[1] || pt.brs[0].map(t => t.c).join() !== pt.brs[1].map(t => t.c).join(); };
  const okFull = ex => pKeys(exPoly(ex)).length >= (ex.parts[0].brs.length === 2 ? 3 : 2);
  const okColl = ex => { const pr = exProducts(ex), P = exPoly(ex); return pr.length > pKeys(P).length && pKeys(P).length >= 1 && pKeys(P).every(k => Math.abs(P[k]) <= 60); };
  const LADDER = {
    one:  { sweet:["ax_b", "x_xb", "a_bxc", "ab_x"], mild:["ax_mb", "a_bmx", "x_xmb", "ax_bxc"], medium:["nax_b", "nax_mb", "nx_xmb", "n_xmb", "n_bmx"], spicy:["nax_bxc", "n_bmx", "nx_xmb", "nax_mb"] },
    simp: { sweet:["p_c", "x_p", "p_p", "p_cx", "pc_p", "xx_bx"], mild:["pm_c", "p_pm", "pm_pm", "xxm_bx", "p_mc", "xx_p", "c_p"], medium:["p_sp", "c_sp", "xx_sp", "p_s1", "pc_sp"], spicy:["xx_sxx", "pm_sbx", "cx_sx", "pc_sp", "xx_sp"] },
    two:  { sweet:["pp", "pp2", "pp"], mild:["pm", "mp", "mm"], medium:["cpm", "cmp", "dos", "cc", "rev"], spicy:["cmm", "cc", "rev", "cpm", "dos"] }
  };
  const TPL = { one:T1, simp:T2, two:T3 };
  const okFor = (kind, tk) => kind === "simp" ? okColl : kind === "two" ? (tk === "dos" ? okDistinct : ex => okDistinct(ex) && okFull(ex)) : ex => pKeys(exPoly(ex)).length >= 1;
  /* an expression from a template: fresh numbers until it is new and fits */
  function exFrom(gen, ok, used){
    for(let t = 0; t < 400; t++){
      const s = gen(), ex = parseEx(s);
      if(ex.err) throw new Error("bad template " + s + " " + ex.err);
      const key = exS(ex);
      if(used.has(key)) continue;
      if(ok && !ok(ex)) continue;
      if(!pKeys(exPoly(ex)).length) continue;
      used.add(key); return ex;
    }
    return null;
  }
  /* the next template of a kind at a level: dealt from a shuffled deck so a section varies */
  function deal(used, name, list){
    used.decks = used.decks || {};
    if(!used.decks[name] || !used.decks[name].length) used.decks[name] = shuffle(list);
    return used.decks[name].pop();
  }
  function exOf(kind, L, o, used, tk){
    setLet(L, o);
    tk = tk || deal(used, kind + L, LADDER[kind][L]);
    return exFrom(TPL[kind][tk], okFor(kind, tk), used) || exFrom(TPL[kind][LADDER[kind][L][0]], okFor(kind, LADDER[kind][L][0]), used);
  }
  /* the kinds a mixed section deals: the ticked ones, in turn */
  const KINDS = ["one", "simp", "two"];
  const kindAt = (o, i) => { const k = o.kinds.length ? o.kinds : KINDS; return k[i % k.length]; };
  /* the extras */
  function exTwoLetters(kind, used){
    const [u, w] = pick([["a", "b"], ["x", "y"], ["p", "q"], ["m", "n"]]);
    const gens = {
      one:   () => `${R(2, 5)}${u}(${R(2, 4)}${w} - ${R(2, 7)})`,
      oneN:  () => `-${R(2, 5)}${u}(${w} + ${R(2, 3)}${u})`,
      simp:  () => `${u}(${u} + ${R(2, 3)}${w}) - ${R(2, 3)}${w}(${u} - ${w})`,
      simp2: () => `${R(2, 4)}${u}(${u} - ${w}) + ${R(2, 3)}${w}(${u} + ${w})`,
      two:   () => `(${u} + ${w})(${u} + ${R(2, 6)})`,
      two2:  () => `(${R(2, 3)}${u} + ${w})(${u} - ${R(2, 3)}${w})`
    };
    return exFrom(gens[kind], null, used);
  }
  function exThree(kind, used){
    const gens = {
      one:  () => `${R(2, 5)}(${X()}^2 - ${R(2, 6)}${X()} + ${R(1, 9)})`,
      oneN: () => `-${X()}(${X()}^2 - ${R(2, 6)}${X()} + ${R(2, 9)})`,
      simp: () => `${R(2, 3)}(${X()}^2 - ${R(2, 5)}${X()} + ${R(1, 4)}) - ${R(2, 5)}(${X()} - ${R(2, 6)})`,
      two:  () => `(${X()} + ${R(2, 4)})(${X()}^2 + ${X()} - ${R(1, 5)})`
    };
    return exFrom(gens[kind], null, used);
  }
  function exSquare(L, used){
    const g = { sweet:() => `(${X()} + ${R(2, 9)})^2`, mild:() => `(${X()} - ${R(2, 9)})^2`, medium:() => `(${R(2, 3)}${X()} + ${R(1, 5)})^2`, spicy:() => `(${R(2, 4)}${X()} - ${R(1, 5)})^2` }[L];
    return exFrom(g, null, used);
  }

  /* =====================================================================
     MATHS ON THE PAPER
     ===================================================================== */
  const EQ = `<span class="eqS">=</span>`;
  const box = (a, key, cls) => key ? `<span class="bx k${cls ? " " + cls : ""}">${a}</span>` : `<span class="bx${cls ? " " + cls : ""}"></span>`;
  const termK = (c, k) => termH(c, k, true, true);
  /* the whole working, as one chain the check can evaluate */
  const chainOf = ex => `<span class="eqn">${exH(ex)} = ${workLines(ex).map(lineH).join(" = ").replace(/<span class="op/g, '<wbr><span class="op')}</span>`;
  const ansOf = ex => pH(exPoly(ex), true);
  /* the brackets of an expression, each as a grid: the side runs down, the bracket across */
  function gridsOf(ex){
    const out = [];
    ex.parts.forEach((pt, k) => {
      if(!pt.brs.length) return;
      const M = { c:pt.s * pt.m.c, k:pt.m.k };
      if(pt.brs.length === 1) out.push({ part:pt, k, F:[M], G:pt.brs[0] });
      else {
        const lead = !(M.c === 1 && !M.k);
        const F = lead ? pt.brs[0].map(t => ({ c:t.c * M.c, k:keyMul(M.k, t.k) })) : pt.brs[0];
        out.push({ part:pt, k, F, G:pt.brs[1], folded:lead });
      }
    });
    return out;
  }
  /* SVG text: a signed term, letters italic, powers raised */
  function svgTerm(c, k, first){
    const a = Math.abs(c), sg = c < 0 ? MINUS : (first === false ? "+" : "");
    const num = a === 1 && k ? "" : String(a);
    const lets = (k.match(/[a-z](\^\d+)?/g) || []).map(t => `<tspan font-style="italic">${t[0]}</tspan>${t.length > 1 ? (SUP[t.slice(2)] || "^" + t.slice(2)) : ""}`).join("");
    return sg + num + lets;
  }
  let svgN = 0;
  const n2 = v => (+v).toFixed(2);
  /* an area model in mm. side: "both" (both sides printed), "rows" (the side printed, the top to write), "none" (both to write).
     key: every side and every piece filled, the pieces shaded the way the tool shades them (negative pieces hatched). */
  function gridSVG(g, o){
    const id = ++svgN, bw = o.bw, key = o.key, side = key ? "both" : (o.side || "both");
    const cw = t => degOf(t.k) >= 2 ? 25 : degOf(t.k) === 1 ? 22 : 16, rh = t => degOf(t.k) >= 2 ? 14.5 : degOf(t.k) === 1 ? 13 : 10.5;
    const HW = 14, HH = 8.5, W0 = HW + g.G.reduce((s, t) => s + cw(t), 0) + 1, H0 = HH + g.F.reduce((s, t) => s + rh(t), 0) + 1;
    const sc = Math.min(1, (o.maxW || 200) / W0), W = W0 * sc, H = H0 * sc, fs = 4.1;
    const FILL = bw ? { k2:"#e5e7eb", k1:"#f3f4f6", k0:"#f9fafb" } : { k2:"#ede9fe", k1:"#dbeafe", k0:"#fef3c7" };
    const INK = bw ? { k2:"#111827", k1:"#111827", k0:"#111827", neg:"#111827" } : { k2:"#6d28d9", k1:"#1d4ed8", k0:"#92400e", neg:"#be185d" };
    let s = `<defs><pattern id="EH${id}" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="${bw ? "#fff" : "#fdf2f8"}"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="${bw ? "#9ca3af" : "#f9a8d4"}" stroke-width=".5"/></pattern></defs>`;
    s += `<g transform="scale(${n2(sc)})">`;
    const txt = (x, y, h, col, size) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${size || fs}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Cambria Math, 'STIX Two Math', Georgia, serif" font-weight="600">${h}</text>`;
    const blank = (x, y, w, h) => `<rect x="${n2(x + 1.2)}" y="${n2(y + 1)}" width="${n2(w - 2.4)}" height="${n2(h - 2)}" rx=".8" fill="#fff" stroke="#64748b" stroke-width=".3" stroke-dasharray="1 .8"/>`;
    s += txt(HW / 2, HH / 2, TIMES, "#94a3b8", 3.6);
    /* the top: the bracket */
    let x = HW;
    g.G.forEach((t, j) => {
      const w = cw(t);
      if(side === "both") s += txt(x + w / 2, HH / 2, svgTerm(t.c, t.k, true), key ? (t.c < 0 ? INK.neg : "#111827") : "#111827");
      else s += blank(x, 0, w, HH);
      x += w;
    });
    /* the side */
    let y = HH;
    g.F.forEach((r, i) => {
      const h = rh(r);
      if(side !== "none") s += txt(HW / 2, y + h / 2, svgTerm(r.c, r.k, true), "#111827");
      else s += blank(0, y, HW, h);
      x = HW;
      g.G.forEach(t => {
        const w = cw(t), c = r.c * t.c, k = keyMul(r.k, t.k), cl = kCls(k);
        const fill = key ? (c < 0 ? `url(#EH${id})` : FILL[cl]) : "#fff";
        s += `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${fill}" stroke="#111827" stroke-width=".35"/>`;
        if(key) s += txt(x + w / 2, y + h / 2, svgTerm(c, k, true), c < 0 ? INK.neg : INK[cl], fs * .95);
        x += w;
      });
      y += h;
    });
    s += `<rect x="${HW}" y="${HH}" width="${n2(W0 - HW - 1)}" height="${n2(H0 - HH - 1)}" fill="none" stroke="#111827" stroke-width=".55"/>`;
    s += "</g>";
    return `<svg class="agrid" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm">${s}</svg>`;
  }
  /* which sides are printed: faded by level, unless the teacher wants them all labelled */
  const sideFor = (L, o) => o.sides === "full" ? "both" : LVI[L] <= 1 ? "both" : LVI[L] === 2 ? "rows" : "none";

  /* a rectangle in mm for the worded questions: w × h, labels on the top and left; cut: an inner rectangle taken away;
     path: a border of width p around the inside */
  /* HTML letters to SVG: <i>x</i> becomes an italic tspan */
  const svgL = h => String(h).replace(/<i>([^<]*)<\/i>/g, '<tspan font-style="italic">$1</tspan>');
  /* a number put in for the pronumeral, the way a student writes it: 3(7 + 5), 2 × 5, (−2)² */
  function substS(str, l, v){
    const V = v < 0 ? `(${minus(v)})` : String(v);
    return str.replace(new RegExp(`(\\d)?${l}(²|³)?(\\()?`, "g"), (m, d, pw, br) => (d ? d + " × " : "") + V + (pw || "") + (br ? " × (" : ""));
  }
  function rectSVG(r, o){
    const id = ++svgN, bw = o.bw, W = r.W || 52, H = r.H || 30, P = Math.max(10, String(r.left).replace(/<[^>]+>/g, "").length * 2.05 + 3);
    const fill = bw ? "#f3f4f6" : (r.fill || "#dcfce7"), stroke = "#111827";
    let s = `<rect x="${P}" y="7" width="${W}" height="${H}" fill="${fill}" stroke="${stroke}" stroke-width=".45"/>`;
    const lab = (x, y, h, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="3.9" fill="#111827" text-anchor="${anchor || "middle"}" dominant-baseline="central" font-family="Cambria Math, 'STIX Two Math', Georgia, serif" font-weight="600">${h}</text>`;
    s += lab(P + W / 2, 3.2, svgL(r.top)) + lab(P - 1.6, 7 + H / 2, svgL(r.left), "end");
    if(r.cut){
      const cw = W * r.cut.fw, ch = H * r.cut.fh, cx = P + W - cw, cy = 7;
      s += `<defs><pattern id="CH${id}" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="#94a3b8" stroke-width=".45"/></pattern></defs>`;
      s += `<rect x="${n2(cx)}" y="${n2(cy)}" width="${n2(cw)}" height="${n2(ch)}" fill="url(#CH${id})" stroke="${stroke}" stroke-width=".4" stroke-dasharray="1.2 .8"/>`;
      s += lab(cx + cw / 2, cy + ch + 3.6, svgL(r.cut.bottom), "middle") + lab(cx - 1.4, cy + ch / 2, svgL(r.cut.left), "end");
    }
    if(r.path){
      const p = 4;
      s += `<rect x="${P + p}" y="${7 + p}" width="${W - 2 * p}" height="${H - 2 * p}" fill="${bw ? "#fff" : "#bae6fd"}" stroke="${stroke}" stroke-width=".35"/>`;
      s += lab(P + W / 2, 7 + H / 2, svgL(r.path.inner), "middle");
    }
    const VW = P + W + 3, VH = 7 + H + (r.cut && r.cut.fh > .8 ? 6 : 2);
    return `<svg class="rect" viewBox="0 0 ${VW} ${VH}" width="${VW}mm" height="${VH}mm">${s}</svg>`;
  }

  /* =====================================================================
     THE QUESTIONS — each returns { kind, … } for the cards in the page
     ===================================================================== */
  const blanksFor = L => [1, 2, 2, 3][LVI[L]];
  /* B, C, D, K, L: an expression to expand */
  function qExp(kind){ return (L, i, o, used) => { const ex = exOf(kind === "mix" ? kindAt(o, i) : kind, L, o, used); return ex && { kind:"ex", ex, level:L }; }; }
  /* A: fill the area model, then write the expansion */
  function qGrid(L, i, o, used){ const ex = exOf(kindAt(o, i), L, o, used); return ex && { kind:"grid", ex, level:L }; }
  /* E: the missing values in a worked solution — never in the answer line */
  function qWork(L, i, o, used){
    const ex = exOf(kindAt(o, i), L, o, used); if(!ex) return null;
    const lines = workLines(ex), body = lines.filter(ln => ln.kind !== "ans" && ln.kind !== "sq");
    const cands = [];
    body.forEach(ln => ln.toks.forEach((t, b) => { if(t.box && t.cand) cands.push({ ln, b }); }));
    const chosen = [];
    /* never two boxes side by side, and never both factors of one product (then the product has more than one answer) */
    const seg = (ln, b) => ln.toks.slice(0, b).filter(t => /class="op"/.test(t.h)).length;
    shuffle(cands).forEach(c => { if(chosen.length >= blanksFor(L)) return;
      if(chosen.some(d => d.ln === c.ln && (Math.abs(d.b - c.b) < 2 || (c.ln.kind === "prod" && seg(d.ln, d.b) === seg(c.ln, c.b))))) return; chosen.push(c); });
    if(!chosen.length) return null;
    return { kind:"work", ex, level:L, lines, chosen };
  }
  /* F: true for every value. Sweet to Medium: expand, then fill a table for three values.
     Spicy: someone checked a wrong expansion with the one value where it happens to work */
  function qValue(L, i, o, used){
    const lv = LVI[L];
    if(lv === 3){
      for(let t = 0; t < 60; t++){
        const kind = kindAt(o, i), ex = exOf(kind, pick(["mild", "medium"]), o, used); if(!ex) continue;
        const P = exPoly(ex), l = letters(ex)[0];
        const sl = slipsOf(ex).filter(s0 => !/a square/.test(s0.msg)).filter(s0 => {
          const D = pAdd(P, s0.Q, -1);
          return [-3, -2, -1, 0, 1, 2, 3].some(v => pAt(D, { [l]:v }) === 0) && [-3, -2, -1, 0, 1, 2, 3].some(v => pAt(D, { [l]:v }) !== 0);
        });
        if(!sl.length) continue;
        const slip = pick(sl), D = pAdd(P, slip.Q, -1), v0 = [0, 1, 2, -1, 3, -2, -3].find(v => pAt(D, { [l]:v }) === 0);
        const tests = [-3, -2, -1, 0, 1, 2, 3, 4].filter(v => v !== v0 && pAt(D, { [l]:v }) !== 0).slice(0, 2);
        return { kind:"value", ex, level:L, l, slip, v0, tests, who:person(used) };
      }
      return null;
    }
    const ex = exOf(kindAt(o, i), L, o, used); if(!ex) return null;
    const l = letters(ex)[0];
    const vals = lv === 0 ? shuffle([10, 2, 5, 3]).slice(0, 2).concat([0]) : lv === 1 ? [10, 0].concat([pick([2, 3, 4])]) : [10, pick([-1, -2]), pick([-3, 5])];
    return { kind:"value", ex, level:L, l, vals:vals.sort((a, b) => b - a) };
  }
  /* G: the missing number in a bracket */
  const BK = {
    one:  () => { const a = R(2, 9), b = R(2, 9); return { s:`${a}(${X()} + ${b})`, k:0, b:0, j:1, why:v => `The number piece is ${a} × □ = ${a * b}, so □ = ${a * b} ÷ ${a} = ${v}.` }; },
    mul:  () => { const a = pick([2, 3, 4, 5, 6, -2, -3, -4]), b = R(2, 8); return { s:`${a}(${X()} - ${b})`, k:0, b:-1, j:0, why:v => `□ × ${LV(LET)} = ${termH(a, LET, true)}, so □ = ${minus(v)}. Check: ${minus(v)} × (−${b}) = ${minus(-a * b)}.` }; },
    negIn:() => { const a = R(2, 6), b = R(2, 8); return { s:`-${a}(${X()} - ${b})`, k:0, b:0, j:1, why:v => `The number piece is (−${a}) × (−□) = ${a * b}, so □ = ${a * b} ÷ ${a} = ${v}.` }; },
    simp: () => { const a = R(3, 6), b = R(2, 6), c = R(2, a - 1), d = R(1, 5); return { s:`${a}(${X()} + ${b}) - ${c}(${X()} - ${d})`, k:0, b:0, j:1, why:v => `The numbers: ${a} × □ + (−${c}) × (−${d}) = ${a * b + c * d}, so ${a} × □ = ${a * b}, and □ = ${v}.` }; },
    simpM:() => { const a = R(3, 6), b = R(2, 6), c = R(2, 4), d = R(1, 5); return { s:`${a}(${X()} + ${b}) + ${c}(${X()} - ${d})`, k:0, b:-1, j:0, why:v => `The ${LV(LET)}-pieces: □${LV(LET)} + ${c}${LV(LET)} = ${a + c}${LV(LET)}, so □ = ${v}. Check the numbers: ${v} × ${b} − ${c * d} = ${a * b - c * d}.` }; },
    two:  () => { const a = R(2, 8), b = R(1, 7); return { s:`(${X()} + ${a})(${X()} + ${b})`, k:0, b:0, j:1, why:v => `The corner is □ × ${b} = ${a * b}, so □ = ${v}. Check the middle: ${v}${LV(LET)} + ${b}${LV(LET)} = ${a + b}${LV(LET)}.` }; },
    twoM: () => { let a, b; do { a = R(2, 8); b = R(2, 8); } while(a === b); return { s:`(${X()} - ${a})(${X()} + ${b})`, k:0, b:0, j:1, why:v => `The corner is (−□) × ${b} = −${a * b}, so □ = ${v}. Check the middle: −${v}${LV(LET)} + ${b}${LV(LET)} = ${termH(b - a, LET, true)}.` }; },
    twoC: () => { const a = R(2, 4), b = R(1, 5), c = R(2, 6); return { s:`(${a}${X()} + ${b})(${X()} - ${c})`, k:0, b:0, j:0, why:v => `The square piece is □${LV(LET)} × ${LV(LET)} = ${a}${LV(LET)}², so □ = ${v}. Check the corner: ${b} × (−${c}) = −${b * c}.` }; }
  };
  const BKL = { one:{ sweet:["one"], mild:["one", "mul"], medium:["mul", "negIn"], spicy:["negIn", "mul"] },
    simp:{ sweet:["simp"], mild:["simp", "simpM"], medium:["simpM", "simp"], spicy:["simpM", "simp"] },
    two:{ sweet:["two"], mild:["two", "twoM"], medium:["twoM", "twoC"], spicy:["twoC", "twoM"] } };
  function qBack(L, i, o, used){
    const kind = kindAt(o, i);
    for(let t = 0; t < 200; t++){
      setLet(L, o);
      const g = BK[deal(used, "bk" + kind + L, BKL[kind][L])](), ex = parseEx(g.s);
      const key = exS(ex); if(used.has(key)) continue; used.add(key);
      const pt = ex.parts[g.k], tm = g.b < 0 ? { c:pt.s * pt.m.c, k:pt.m.k } : pt.brs[g.b][g.j];
      const mag = g.b >= 0 && g.j > 0, ans = g.b < 0 && g.k > 0 ? pt.m.c : mag ? Math.abs(tm.c) : tm.c;
      const qh = key2 => ex.parts.map((p2, k) => {
        const front = g.k === k && g.b < 0;
        const lead = k === 0 ? (p2.s < 0 && !front ? MINUS : "") : `<span class="op">${p2.s < 0 ? MINUS : "+"}</span>`;
        const mul = front ? box(minus(ans), key2) : (p2.brs.length && p2.m.c === 1 && !p2.m.k ? "" : bodyH(p2.m.c, p2.m.k));
        const brs = p2.brs.map((F, b) => "(" + F.map((t2, j) => {
          if(g.k === k && g.b === b && g.j === j) return (j > 0 ? `<span class="op">${t2.c < 0 ? MINUS : "+"}</span>` : (t2.c < 0 ? MINUS : "")) + box(minus(ans), key2) + monoH(t2.k);
          return termH(t2.c, t2.k, j === 0);
        }).join("") + ")").join("");
        return `${lead}<span class="nw">${mul}${brs}</span>`;
      }).join("");
      return { kind:"back", ex, level:L, qh, ans, why:g.why(minus(ans)) };
    }
    return null;
  }
  /* H: spot the mistake. The slip that fits the kind */
  const SLIP_RE = { one:[/not just the first/i, /negative|sign/i], simp:[/The − in front/i, /before you add/i, /not just the first/i], two:[/corners/i, /negative|sign/i, /a square/i] };
  function qMistake(L, i, o, used){
    const kind = kindAt(o, i);
    for(let t = 0; t < 40; t++){
      const ex = kind === "simp" && LVI[L] >= 1 && t % 3 === 0 ? exOf("simp", L, o, used, LVI[L] === 1 ? "c_p" : "c_sp") : exOf(kind, L, o, used); if(!ex) continue;
      const sl = slipsOf(ex); if(!sl.length) continue;
      const res = SLIP_RE[kind], pref = sl.filter(s0 => res[i % res.length].test(s0.msg));
      const slip = (pref.length ? pref : sl)[0];
      return { kind:"mis", ex, level:L, slip, who:person(used) };
    }
    return null;
  }
  /* I: worded questions — write the brackets, expand, put a number in */
  const CTX = {
    one:{ sweet:["tickets", "strip"], mild:["sale", "strip"], medium:["sale", "tickets"], spicy:["shrink", "sale"] },
    simp:{ sweet:["family"], mild:["family", "cutout"], medium:["cutout"], spicy:["cutout", "twoRooms"] },
    two:{ sweet:["garden"], mild:["lawn", "garden"], medium:["deck", "lawn"], spicy:["path", "deck"] }
  };
  function qContext(L, i, o, used){
    const kind = kindAt(o, i), name = deal(used, "ctx" + kind + L, CTX[kind][L]), n = person(used), X0 = LV("x");
    let ex, text, fig = null, unit = "", v = 0, what = "";
    const P_ = s => { const e = parseEx(s); used.add(exS(e)); return e; };
    if(name === "tickets"){ const k = R(3, 6), b = R(2, 9); ex = P_(`${k}(x + ${b})`); v = pick([12, 15, 20, 25]); unit = "$";
      text = `${n} buys ${word(k)} tickets to a show. Each ticket costs $${X0} plus a $${b} booking fee.`; what = "the total cost"; }
    else if(name === "sale"){ const k = R(3, 6), b = R(2, 6); ex = P_(`${k}(x - ${b})`); v = pick([18, 24, 30, 35]); unit = "$";
      text = `A shop takes $${b} off the price of every T-shirt. ${n} buys ${word(k)} T-shirts that normally cost $${X0} each.`; what = `what ${n} pays`; }
    else if(name === "strip"){ const k = R(2, 5), b = R(2, 7); ex = P_(`${k}(x + ${b})`); v = pick([4, 5, 6, 8]); unit = "m²";
      text = `A garden bed is ${k} m wide and (${X0} + ${b}) m long.`; what = "its area"; fig = { W:58, H:20, top:`(${X0} + ${b}) m`, left:`${k} m` }; }
    else if(name === "shrink"){ const k = R(3, 6), b = R(4, 9); ex = P_(`-${k}(x + ${b})`); v = pick([20, 25, 30]); unit = "$";
      text = `Each week ${n} spends $${X0} on food and $${b} on a bus pass, all from savings. A fall in savings is negative.`; what = `the change in ${n}'s savings over ${word(k)} weeks`; }
    else if(name === "family"){ const a = R(2, 3), b = R(4, 9), c = R(2, 4), d = R(1, 5); ex = P_(`${a}(x + ${b}) + ${c}(x + ${d})`); v = pick([10, 12, 15]); unit = "$";
      text = `At the pool, ${word(a)} adults pay $${X0} + $${b} each and ${word(c)} children pay $${X0} + $${d} each.`; what = "the total cost"; }
    else if(name === "cutout"){ const a = R(5, 7), b = R(3, 8), c = R(2, a - 2), d = R(1, 3); ex = P_(`${a}(x + ${b}) - ${c}(x - ${d})`); v = pick([6, 8, 10]); unit = "m²";
      text = `A rectangle ${a} m by (${X0} + ${b}) m has a rectangle ${c} m by (${X0} ${MINUS} ${d}) m cut out of its corner.`; what = "the area that is left";
      fig = { W:58, H:30, top:`(${X0} + ${b}) m`, left:`${a} m`, cut:{ fw:.48, fh:c / a, bottom:`(${X0} ${MINUS} ${d}) m`, left:`${c} m` } }; }
    else if(name === "twoRooms"){ const a = R(3, 5), b = R(2, 6), c = R(2, 4), d = R(1, 5); ex = P_(`x(x + ${a}) + ${c}(x - ${d})`); v = pick([5, 6, 8]); unit = "m²";
      text = `A flat has a living room ${X0} m by (${X0} + ${a}) m and a study ${c} m by (${X0} ${MINUS} ${d}) m.`; what = "the total floor area"; void b; }
    else if(name === "garden"){ const a = R(2, 8), b = R(1, 7); ex = P_(`(x + ${a})(x + ${b})`); v = pick([5, 6, 10]); unit = "m²";
      text = `A rectangular garden is (${X0} + ${a}) m long and (${X0} + ${b}) m wide.`; what = "its area"; fig = { W:56, H:32, top:`(${X0} + ${a}) m`, left:`(${X0} + ${b}) m` }; }
    else if(name === "lawn"){ const a = R(2, 6), b = R(1, 4); ex = P_(`(x + ${a})(x - ${b})`); v = pick([6, 8, 10]); unit = "m²";
      text = `A square lawn is ${X0} m on each side. It is made ${a} m longer and ${b} m narrower.`; what = "the new area"; fig = { W:52, H:34, top:`(${X0} + ${a}) m`, left:`(${X0} ${MINUS} ${b}) m` }; }
    else if(name === "deck"){ const a = R(2, 3), b = R(1, 5), c = R(1, 6); ex = P_(`(${a}x + ${b})(x + ${c})`); v = pick([2, 3, 4]); unit = "m²";
      text = `A rectangular deck is (${a}${X0} + ${b}) m long and (${X0} + ${c}) m wide.`; what = "its area"; fig = { W:60, H:30, top:`(${a}${X0} + ${b}) m`, left:`(${X0} + ${c}) m`, fill:"#fde68a" }; }
    else { const p = R(1, 2); ex = P_(`(x + ${2 * p})^2 - x^2`); v = pick([4, 5, 6]); unit = "m²";
      text = `A square pool is ${X0} m on each side. A path ${p} m wide goes all the way round it.`; what = "the area of the path"; fig = { W:44, H:44, top:`(${X0} + ${2 * p}) m`, left:`(${X0} + ${2 * p}) m`, path:{ inner:`pool, ${X0} m` }, fill:"#e5e7eb" }; }
    const P = exPoly(ex), val = pAt(P, { x:v });
    return { kind:"ctx", ex, level:L, text, fig, unit, v, val, what, name };
  }
  /* J: squares of binomials */
  function qSquare(L, i, o, used){ setLet(L, o); const ex = exSquare(L, used); return ex && { kind:"sq", ex, level:L, test:LVI[L] >= 1 && i % 2 === 0 }; }
  /* K: two pronumerals and three-term brackets */
  function qExtra(L, i, o, used){
    const kind = kindAt(o, i), lv = LVI[L];
    setLet(L, o);
    const ex = i % 2 === 0 ? exTwoLetters({ one:lv < 2 ? "one" : "oneN", simp:lv < 2 ? "simp2" : "simp", two:lv < 2 ? "two" : "two2" }[kind], used)
      : exThree({ one:lv < 2 ? "one" : "oneN", simp:"simp", two:"two" }[kind], used);
    return ex && { kind:"ex", ex, level:L, extra:true };
  }
