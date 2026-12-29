  /* ================= relate/words.js: words that say what happens to a number, and the expression for them (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A sentence is read into a tree; the tree is written as an expression, worked out, or drawn.
       trees      a leaf { v:5 | "n", w:[words] } · a node { o:"+" | "−" | "×" | "÷", a, b, w:[words] }, in the order the maths is written: “5 less than n” is − with a = n and b = 5. w is where it was said
       reading    readW("5 less than n") → { T:[trees that mean different things], K:[words] } or { err }. Two trees: the sentence can be read in two ways
       writing    exW(tree) the short way, for AX: "3(n + 5)" · fuW(tree) in full: "3 × (n + 5)" · tkW2(tree, { full, L }) for the board: each part keeps the name of its word · evW(tree, L) what it is worth
       saying     PH: the ways to say one step · sayW(kind, c, b, l) every clear way to say an + b, a(n + b), n/a + b …, for a letter l
       pictures   a state is a plain object, drawn on its way from A to B:
         wdS   a sentence, the expression under it with a thread from each word to its part, and strips under that: { m:"wd", s:"5 less than n", i:0 (which reading), L:{ n:20 }, nm:1 numbers in place of the letter, x:0 | 1 the expression is there, full:1, rows:[{ e:"n" }, { e:"n − 5", v:1, cut }], M, sl:{ lo, hi } }
         odS   the same two steps in two orders: { m:"od", c:3, b:2, s:"+" | "−", dv, L, nm, up:[0..2, 0..2] how far each chain has come, rw, ex, df, sl }
         scS   sentences on cards: { m:"sc", S:[…], V:[expressions] or null, L, out:[…], hi }
         ptS   an expression as a pattern, a column for each n: { m:"pt", E:["3n + 2"], N:4, up:4, df, far:10, T:1 } */
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], PARTN = { half:2, third:3, quarter:4, fifth:5, sixth:6, eighth:8, tenth:10 }, MULN = { double:2, twice:2, triple:3 };
  const leafW = (v, i) => ({ v, w:[i] }), nodeW = (o, a, b, ...w) => ({ o, a, b, w }), isLf = e => e.v != null;
  const evW = (e, L) => isLf(e) ? typeof e.v === "number" ? e.v : L[e.v] : ((a, b) => e.o === "+" ? a + b : e.o === "−" ? a - b : e.o === "×" ? a * b : a / b)(evW(e.a, L), evW(e.b, L));
  const numW = e => isLf(e) && typeof e.v === "number", sumW = e => !isLf(e) && /[+−]/.test(e.o), letsW = (e, S1) => { S1 = S1 || []; if(isLf(e)){ if(typeof e.v !== "number" && !S1.includes(e.v)) S1.push(e.v); } else { letsW(e.a, S1); letsW(e.b, S1); } return S1; };
  const opsW = e => isLf(e) ? 0 : 1 + opsW(e.a) + opsW(e.b), hasD = e => !isLf(e) && (e.o === "÷" || hasD(e.a) || hasD(e.b));

  /* ---------------- reading a sentence ---------------- */
  function readW(src){
    const K = String(src).trim().replace(/[.!?]+$/, "").replace(/’/g, "'").split(/\s+|(?=,)/).filter(Boolean), W = K.map(k => k.toLowerCase()), N = W.length, wd = i => W[i];
    if(!N) return { err:"Type a sentence first." };
    const bad = K.find(k => /[^\w.,'%$-]/.test(k)); if(bad) return { err:`Use words here, not “${esc(bad)}”. For example, 5 less than n.` };
    const val = i => { const w = wd(i); if(/^\d+(\.\d+)?$/.test(w)) return +w; const n = NUMW.indexOf(w); return n > 0 ? n : /^[a-z]$/.test(w) && !(w === "a" && /^(half|third|quarter|fifth|sixth|eighth|tenth|number)$/.test(wd(i + 1) || "")) ? w : null; };
    const at = (i, ...w) => w.every((z, j) => wd(i + j) === z), memo = new Map();
    /* the ways to read words i to j as a number. weak: it has a “more than” or a “less than” that isn’t inside anything */
    function ex(i, j){
      if(i >= j) return []; const key = i + "/" + j; if(memo.has(key)) return memo.get(key); const O = []; memo.set(key, O); const put = (t, weak) => O.push({ t, weak:!!weak });
      if(j - i === 1){ const v = val(i); if(v != null) put(leafW(v, i)); return O; }
      if(at(i, "the") || at(i, "a") && !/^(sum|product)$/.test(wd(i + 1)) && PARTN[wd(i + 1)]) ex(i + 1, j).forEach(z => put(z.t, z.weak));
      if(MULN[wd(i)]) ex(at(i + 1, "of") ? i + 2 : i + 1, j).forEach(z => put(nodeW("×", { v:MULN[wd(i)], w:[i] }, z.t, i), 0));
      { const k = at(i, "one") && PARTN[wd(i + 1)] ? i + 1 : i, p = PARTN[wd(k)]; if(p && (at(k + 1, "of") || p === 2 && k === i)) ex(at(k + 1, "of") ? k + 2 : k + 1, j).forEach(z => put(nodeW("÷", z.t, { v:p, w:[k] }, k), 0)); }
      if((at(i, "sum") || at(i, "product")) && at(i + 1, "of")) for(let k = i + 3; k < j - 1; k++) if(wd(k) === "and") ex(i + 2, k).forEach(a => ex(k + 1, j).forEach(b => put(nodeW(at(i, "sum") ? "+" : "×", a.t, b.t, i), 0)));
      const inf = (k, n, f, lw, rw) => { const A = ex(i, k), B = A.length ? ex(k + n, j) : []; A.forEach(a => { if(a.weak && !lw) return; B.forEach(b => put(f(a.t, b.t, k), rw || b.weak)); }); };
      for(let k = i + 1; k < j - 1; k++){
        const w = wd(k), w2 = wd(k + 1);
        if(w === "plus") inf(k, 1, (a, b, q) => nodeW("+", a, b, q)); if(w === "minus") inf(k, 1, (a, b, q) => nodeW("−", a, b, q)); if(w === "times") inf(k, 1, (a, b, q) => nodeW("×", a, b, q));
        if(w === "take" && w2 === "away") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if((w === "lots" || w === "groups") && w2 === "of") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1));
        if(w === "multiplied" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1)); if(w === "divided" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("÷", a, b, q, q + 1));
        if(w === "increased" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("+", a, b, q, q + 1)); if((w === "decreased" || w === "reduced") && w2 === "by") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if(w === "more" && w2 === "than") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1), 0, 1); if((w === "less" || w === "fewer") && w2 === "than") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1), 0, 1);
        if(w === "added" && w2 === "to") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1)); if(w === "subtracted" && w2 === "from") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1));
      }
      return O;
    }
    const T = z => z.map(y => y.t), pairs = (i, j, sep, f) => { const O = []; for(let k = i + 1; k < j - 1; k++) if(wd(k) === sep) T(ex(i, k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(f(a, b)))); return O; };
    /* an instruction: add 5 to n */
    function imp(i, j){
      if(at(i, "add")) return pairs(i + 1, j, "to", (a, b) => nodeW("+", b, a, i)); if(at(i, "subtract")) return pairs(i + 1, j, "from", (a, b) => nodeW("−", b, a, i));
      if(at(i, "take", "away")) return pairs(i + 2, j, "from", (a, b) => nodeW("−", b, a, i, i + 1));
      if(at(i, "take")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(wd(k) === "from"){ const aw = wd(k - 1) === "away"; T(ex(i + 1, aw ? k - 1 : k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(nodeW("−", b, a, i, ...(aw ? [k - 1] : []))))); } return O; }
      if(at(i, "multiply")) return pairs(i + 1, j, "by", (a, b) => nodeW("×", a, b, i)); if(at(i, "divide")) return pairs(i + 1, j, "by", (a, b) => nodeW("÷", a, b, i));
      if(at(i, "increase")) return pairs(i + 1, j, "by", (a, b) => nodeW("+", a, b, i)); if(at(i, "decrease") || at(i, "reduce")) return pairs(i + 1, j, "by", (a, b) => nodeW("−", a, b, i));
      if(at(i, "share")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(/^(between|among)$/.test(wd(k))){ const e = /^(people|friends|students)$/.test(wd(j - 1)) ? j - 1 : j, q = wd(k - 1) === "equally" ? k - 1 : k; T(ex(i + 1, q)).forEach(a => T(ex(k + 1, e)).forEach(b => O.push(nodeW("÷", a, b, i)))); } return O; }
      if(at(i, "halve")) return T(ex(i + 1, j)).map(a => nodeW("÷", a, { v:2, w:[i] }, i)); return [];
    }
    /* what happens next: then add 2 */
    function nxt(i, j, P){
      const X = (a, f) => T(ex(a, j)).flatMap(b => P.map(p => f(p, b))), it = wd(i + 1) === "it" ? 1 : 0;
      if(at(i, "add") || at(i, "plus")) return X(i + 1, (p, b) => nodeW("+", p, b, i)); if(at(i, "subtract") || at(i, "minus")) return X(i + 1, (p, b) => nodeW("−", p, b, i));
      if(at(i, "take", "away")) return X(i + 2, (p, b) => nodeW("−", p, b, i, i + 1)); if(at(i, "take") && wd(j - 1) === "away"){ return T(ex(i + 1, j - 1)).flatMap(b => P.map(p => nodeW("−", p, b, i, j - 1))); }
      if(at(i, "multiply") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("×", p, b, i)); if(at(i, "times")) return X(i + 1, (p, b) => nodeW("×", p, b, i));
      if(at(i, "divide") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("÷", p, b, i)); if(at(i, "divided", "by")) return X(i + 2, (p, b) => nodeW("÷", p, b, i, i + 1));
      if((at(i, "double") || at(i, "triple") || at(i, "halve")) && (j === i + 1 || j === i + 2 && it)) return P.map(p => nodeW(at(i, "halve") ? "÷" : "×", p, { v:at(i, "triple") ? 3 : 2, w:[i] }, i)); return [];
    }
    /* cut at commas and at “then” */
    const S1 = []; let s0 = 0, i = 0; while(i <= N){ if(i === N || wd(i) === "," || wd(i) === "then" || wd(i) === "and" && wd(i + 1) === "then"){ if(i > s0) S1.push([s0, i]); while(i < N && (wd(i) === "," || wd(i) === "then" || wd(i) === "and")) i++; s0 = i; if(i >= N) break; continue; } i++; }
    if(!S1.length) return { err:"Type a sentence first." };
    let P = T(ex(...S1[0])).concat(imp(...S1[0])); for(const [a, b] of S1.slice(1)){ if(!P.length) break; P = nxt(a, b, P); }
    if(!P.length) return { err:null };
    const L1 = {}, L2 = {}, U = []; P.forEach(t => letsW(t).forEach((l, q) => { L1[l] = 7.31 + q * 3.17; L2[l] = 2.93 + q * 1.71; })); const sg = t => [evW(t, L1), evW(t, L2)].map(v => isFinite(v) ? v.toFixed(6) : "x").join(); const seen = new Set(); P.sort((a, b) => opsW(a) - opsW(b)).forEach(t => { const k = sg(t); if(!seen.has(k)){ seen.add(k); U.push(t); } });
    return { T:U, K };
  }

  /* ---------------- writing it ---------------- */
  const lfW = (e, L) => typeof e.v === "number" ? vs(e.v) : L ? vs(L[e.v]) : e.v;
  /* the number in front, then the letter */
  const cxW = e => numW(e.b) && !numW(e.a) ? [e.b, e.a] : [e.a, e.b];
  function exW(e){
    if(isLf(e)) return lfW(e); if(e.o === "+") return `${exW(e.a)} + ${exW(e.b)}`; if(e.o === "−") return `${exW(e.a)} − ${sumW(e.b) ? `(${exW(e.b)})` : exW(e.b)}`;
    if(e.o === "÷"){ const a = exW(e.a), b = exW(e.b); return sumW(e.a) || !isLf(e.b) || a.length > 1 && !/^\d+$/.test(a) ? `{${a}}/{${b}}` : `${a}/${b}`; }
    const [c, x] = cxW(e); if(numW(c) && numW(x)) return `${exW(c)} × ${exW(x)}`; if(sumW(x)) return `${sumW(c) ? `(${exW(c)})` : exW(c)}(${exW(x)})`; if(sumW(c)) return `${exW(x)}(${exW(c)})`; if(isLf(c) && isLf(x)) return c.v === x.v ? `${c.v}^2` : exW(c) + exW(x); return `${exW(c)} × ${exW(x)}`;
  }
  const brW = (e, p) => !isLf(e) && (p === "×" ? sumW(e) || e.o === "÷" : p === "÷1" ? sumW(e) : p === "÷2" ? !isLf(e) : p === "−2" ? sumW(e) : false);
  function fuW(e, L){ if(isLf(e)) return lfW(e, L); const f = (z, p) => brW(z, p) ? `(${fuW(z, L)})` : fuW(z, L); return e.o === "+" || e.o === "−" ? `${fuW(e.a, L)} ${e.o} ${f(e.b, e.o === "−" ? "−2" : "")}` : e.o === "×" ? `${f(e.a, "×")} × ${f(e.b, "×")}` : `${f(e.a, "÷1")} ÷ ${f(e.b, "÷2")}`; }
  /* for the board: every part has the place of its word in its name. full: every sign is written, in the order it was said */
  function tkW2(e, o){
    o = o || {}; const lf = z => `${lfW(z, o.L)}:v${z.w[0]}`, op = z => `o${z.w[0]}`, br = (z, go) => go ? `(:l${op(z)} ${f(z)} ):r${op(z)}` : f(z);
    function f(z){
      if(isLf(z)) return lf(z); if(z.o === "+" || z.o === "−") return `${f(z.a)} ${z.o}:${op(z)} ${br(z.b, z.o === "−" && sumW(z.b))}`;
      if(z.o === "÷") return o.full ? `${br(z.a, brW(z.a, "÷1"))} ÷:${op(z)} ${br(z.b, brW(z.b, "÷2"))}` : `[${f(z.a)}|${f(z.b)}]:${op(z)}`;
      if(o.full) return `${br(z.a, brW(z.a, "×"))} ×:${op(z)} ${br(z.b, brW(z.b, "×"))}`; const [c, x] = cxW(z), s = isLf(c) && isLf(x) && !(numW(c) && numW(x)) || sumW(x) || sumW(c); return sumW(c) ? `${f(x)} ${br(c, 1)}` : s ? `${f(c)} ${br(x, sumW(x))}` : `${f(c)} ×:${op(z)} ${f(x)}`;
    }
    return f(e);
  }

  /* ---------------- the ways to say one step. {c} a number, {n} the letter ---------------- */
  const PH = {
    "+":["{c} more than {n}", "add {c} to {n}", "{n} plus {c}", "the sum of {n} and {c}", "{n} increased by {c}"],
    "−":["{c} less than {n}", "{n} take away {c}", "take {c} away from {n}", "subtract {c} from {n}", "{n} minus {c}", "{n} decreased by {c}"],
    "r−":["{n} less than {c}", "{c} take away {n}", "take {n} away from {c}", "subtract {n} from {c}", "{c} minus {n}"],
    "×":["{c} times {n}", "multiply {n} by {c}", "{c} groups of {n}", "the product of {c} and {n}"],
    "÷":["{n} divided by {c}", "divide {n} by {c}"],
    "r÷":["{c} divided by {n}", "divide {c} by {n}"] }, PARTW2 = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth" };
  const fillW = (s, c, l) => s.replace(/\{c\}/g, vs(c)).replace(/\{n\}/g, l), ptW = c => PARTW2[c] ? c === 2 ? "half of {n}" : `a ${PARTW2[c]} of {n}` : null;
  const phW = (o, c) => [...(o === "×" && c === 2 ? ["double {n}", "twice {n}"] : o === "×" && c === 3 ? ["triple {n}"] : o === "÷" && PARTW2[c] ? [ptW(c)] : []), ...PH[o]];
  /* every clear way to say it. kind: "ab" an + b · "a(b" a(n + b) · "d+b" n/a + b · "(d" (n + b)/a · "r" b − an. b < 0 takes away */
  function sayW(kind, a, b, l){
    const B = Math.abs(b), pl = b > 0, x = s => fillW(s, a, l), t1 = x(`multiply {n} by {c}`), dv = x("divide {n} by {c}"), an = a === 2 ? `double ${l}` : `${a} times ${l}`, pn = PARTW2[a] ? x(ptW(a)) : null, ad = pl ? `add ${B}` : `take away ${B}`, st = pl ? `add ${B} to ${l}` : `take ${B} away from ${l}`;
    if(kind === "ab") return !b ? phW("×", a).map(x) : a === 1 ? phW(pl ? "+" : "−", B).map(s => fillW(s, B, l)) : [`${t1}, then ${ad}`, `${B} ${pl ? "more" : "less"} than ${an}`, `${an}, ${pl ? "plus" : "minus"} ${B}`, ...(a === 2 ? [`double ${l}, then ${ad}`] : [])];
    if(kind === "a(b") return [`${st}, then multiply by ${a}`, ...(a === 2 ? [`${st}, then double it`] : []), ...(pl ? [`${a === 2 ? "double" : `${a} times`} the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, times ${a}`];
    if(kind === "d+b") return [`${dv}, then ${ad}`, ...(pn ? [`${B} ${pl ? "more" : "less"} than ${pn}`, `${pn}, ${pl ? "plus" : "minus"} ${B}`] : [])];
    if(kind === "(d") return [`${st}, then divide by ${a}`, ...(a === 2 ? [`${st}, then halve it`] : []), ...(pl && pn ? [`${PARTW2[a] === "half" ? "half" : "a " + PARTW2[a]} of the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, divided by ${a}`];
    return [`take ${an} away from ${B}`, `subtract ${an} from ${B}`, `${B} minus ${an}`].slice(0, 2);   /* "r": b − an */
  }
  /* a sentence at the start of a line, and in a sentence with its letter as a letter */
  const upW = s => /^[a-z] /.test(s) && !/^a (half|third|quarter|fifth|sixth|eighth|tenth)/.test(s) ? s : up1(s), htW = s => String(s).split(/(\b[a-z]\b)/).map((z, i, A) => i % 2 && !(z === "a" && /^ (half|third|quarter|fifth|sixth|eighth|tenth|number|sentence|letter)/.test(A[i + 1] || "")) ? AX(z) : z).join("");
  /*PICS*/

  /* =================== the pictures =================== */
  const ROLE = { x:["#5b21b6", "#7c3aed", "p"], n:["#1e3a8a", "#2563eb", "b"], o:["#9a3412", "#c2410c", "o"] };
  /* what each word does: the letter, a number, or a step */
  function rolW(e, R){ R = R || {}; if(isLf(e)){ e.w.forEach(i => { R[i] = typeof e.v === "number" ? "n" : "x"; }); return R; } e.w.forEach(i => { if(!R[i]) R[i] = "o"; }); rolW(e.a, R); rolW(e.b, R); return R; }
  const RDc = new Map(), rdW = s => { let r = RDc.get(s); if(!r){ r = readW(s); RDc.set(s, r); } return r; };
  /* an expression whose parts glide from A to B, coloured like the words they came from. pur: names that stand for the letter */
  function exK(sp, key, x, y, A, B, t, fs, op, pur){
    const a = layT(A, fs), z = layT(B, fs), ids = new Set([...Object.keys(a.O), ...Object.keys(z.O)]), ax = x - a.W / 2, zx = x - z.W / 2, e = A === B ? 1 : ease(seg(t, .08, .9)), P = {};
    const mk = (s, id) => /^[()]$/.test(s) ? s : /^\^/.test(s) ? s.slice(1) : `[${pur.has(id) ? "p" : /^[+\u2212−×÷]$/.test(s) ? "o" : "b"}]${/^[a-zA-Z]$/.test(s) ? `~${s}~` : s}[/]`;
    ids.forEach(id => { const p = a.O[id], q = z.O[id], w = q || p; let c, o = op; if(p && q){ const far = Math.abs(p.x + ax - q.x - zx) > fs * .9; c = { x:lerp(ax + p.x, zx + q.x, e), y:lerp(p.y, q.y, e) - (far && !q.bar && !p.bar ? Math.sin(Math.PI * e) * fs * .7 * (q.x + zx < p.x + ax ? 1 : -.8) : 0), fs:lerp(p.fs, q.fs, e) }; } else if(p){ c = { x:ax + p.x, y:p.y, fs:p.fs }; o = op * (1 - seg(t, 0, .35)); } else { c = { x:zx + q.x, y:q.y, fs:q.fs }; o = op * seg(t, .5, .95); }
      P[id] = [c.x, y + c.y - (w.bar ? 0 : c.fs * .74), !w.bar && c.y > fs * .3 ? c.fs : 0]; if(o < .01) return;
      if(q && q.bar || !q && p.bar){ const W = p && p.bar && q ? lerp(p.w, q.w, e) : w.w * (p && q ? lerp(.3, 1, e) : 1); if(p && !p.bar) sp.push(txS(key + id + "s", c.x, y + p.y, mk(p.s, id), { fs:p.fs, fix:true, own:true, o:o * (1 - seg(t, .1, .5)) })); sp.push(lnS(key + id, [c.x - W / 2, y + (q ? q.y : p.y)], [c.x + W / 2, y + (q ? q.y : p.y)], ROLE.o[1], { sw:Math.max(1.8, fs * .075), o:o * (p && !p.bar ? seg(t, .3, .8) : 1), z:2 })); return; }
      const sA = p && !p.bar ? mk(p.s, id) : null, sB = q ? mk(q.s, id) : null; if(sA && sB && sA !== sB){ const m = seg(t, .3, .7); if(m < 1) sp.push(txS(key + id + "a", c.x, y + c.y, sA, { fs:c.fs, fix:true, own:true, o:o * (1 - m) })); if(m > 0) sp.push(txS(key + id, c.x, y + c.y, sB, { fs:c.fs, fix:true, own:true, o:o * m })); } else sp.push(txS(key + id, c.x, y + c.y, sB || sA, { fs:c.fs, fix:true, own:true, o })); });
    return P;
  }
  /* the words of a sentence on as many lines as they need: [{ x, y, w }], the middle of each word */
  function linW(T, fs, W){ const sp1 = fs * .3, w = T.map(s => Math.max(txW(s, fs, "ui"), /^[a-z]$/.test(s) ? txW(`~${s}~`, fs) + fs * .2 : 0)), R = [[]]; let x = 0; T.forEach((s, i) => { const g = R[R.length - 1].length && s !== "," ? sp1 : 0; if(s !== "," && x + g + w[i] + (T[i + 1] === "," ? w[i + 1] : 0) > W && R[R.length - 1].length){ R.push([]); x = 0; } R[R.length - 1].push(i); x += (R[R.length - 1].length > 1 && s !== "," ? sp1 : 0) + w[i]; });
    const O = []; let mx = 0; R.forEach((r, k) => { const tot = r.reduce((a, i, j) => a + w[i] + (j && T[i] !== "," ? sp1 : 0), 0); let c = -tot / 2; mx = Math.max(mx, tot); r.forEach((i, j) => { if(j && T[i] !== ",") c += sp1; O[i] = { x:c + w[i] / 2, l:k, w:w[i] }; c += w[i]; }); }); return { O, n:R.length, W:mx }; }
  /* the same number of lines, as even as they can be */
  const balW = (T, fs, W) => { let r = linW(T, fs, W); if(r.n < 2) return r; for(let k = .96; k > .45; k -= .04){ const q = linW(T, fs, W * k); if(q.n > r.n || q.W > W) break; r = q; } return r; };
  /* sentence, threads, expression, strips */
  function wdS(sp, b, A, B, t, o){
    const op = !o || o.o == null ? 1 : o.o, R = rdW(B.s), tr = R.T[B.i || 0], EX = Z => tkW2(tr, { full:Z.full, L:Z.nm ? Z.L : null }), eA = EX(A.x ? A : B), eB = EX(B.x ? B : A), hF = /\[/.test(eA + eB), ro = rolW(tr),
      /* on a low board everything here gets smaller together, and the line to slide along keeps its size */
      u = Math.min(G.u, (b.h - G.u * 3.6 * lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t)) / (hF ? 19 : 14.6)), L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], pur = new Set(Object.keys(ro).filter(i => ro[i] === "x").map(i => "v" + i)), cx = b.x + b.w / 2;
    const txt = Z => R.K.map((k, i) => ro[i] === "x" ? Z.nm ? vs(Z.L[l0], 2) : l0 : k); let fs = Math.min(u * 1.5, b.w / 15), T1 = txt(B), W1 = b.w - u * 2.4, two = f => Math.max(linW(txt(A), f, W1).n, linW(T1, f, W1).n) > 1; if(two(fs)){ let f = fs; while(f > u * 1.16 && two(f)) f *= .97; if(!two(f)) fs = f; } let la = balW(txt(A), fs, W1), lb = balW(T1, fs, W1); while(Math.max(la.n, lb.n) > 2 && fs > u * 1.12){ fs *= .95; la = balW(txt(A), fs, b.w - u * 2.4); lb = balW(T1, fs, b.w - u * 2.4); }
    const nl = Math.max(la.n, lb.n), lh = fs * 1.5, hB = nl * lh + u * .7, y0 = b.y + u * .25, W = lerp(la.W, lb.W, t) + u * 1.8, xo = lerp(A.x ? 1 : 0, B.x ? 1 : 0, t);
    sp.push(rawS("bub", `<path d="M${f1(cx - W / 2 + 10)} ${f1(y0)}H${f1(cx + W / 2 - 10)}q10 0 10 10V${f1(y0 + hB - 10)}q0 10-10 10H${f1(cx - W / 2 + 34)}l-9 8 1-8H${f1(cx - W / 2 + 10)}q-10 0-10-10V${f1(y0 + 10)}q0-10 10-10z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>`, { z:0, o:op }));
    const wy = p => y0 + u * .35 + (p.l + (nl - lerp(la.n, lb.n, t)) / 2) * lh + fs * 1.02, wp = []; let und = "";
    R.K.forEach((k, i) => { const p = la.O[i], q = lb.O[i], x = cx + lerp(p.x, q.x, t), y = lerp(wy(p), wy(q), t), r = ROLE[ro[i]], w = lerp(p.w, q.w, t), a = txt(A)[i], c = T1[i], mk = s => /^[a-z]$/.test(s) && ro[i] === "x" ? `~${s}~` : s, S0 = { fs, cls:ro[i] === "x" && !/\d/.test(c) ? "mt" : "ui", c:r ? r[0] : COL.ink, fix:true, own:true, halo:nl > 1, z:3 }; wp[i] = [x, y];
      if(a !== c && t < 1){ const m = seg(t, .3, .7); if(m < 1) sp.push(txS("wa" + i, x, y, mk(a), Object.assign({}, S0, { cls:/^[a-z]$/.test(a) ? "mt" : "ui", o:op * (1 - m) }))); if(m > 0) sp.push(txS("w" + i, x, y, mk(c), Object.assign({}, S0, { o:op * m }))); } else sp.push(txS("w" + i, x, y, mk(c), Object.assign({}, S0, { o:op })));
      if(r) und += `<line x1="${f1(x - w / 2)}" y1="${f1(y + fs * .26)}" x2="${f1(x + w / 2)}" y2="${f1(y + fs * .26)}" stroke="${r[1]}" stroke-width="2.6" stroke-linecap="round"/>`; });
    sp.push(rawS("und", und, { z:2, o:op }));
    const tg = hF && b.h < u * 23 ? lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t) : 0, gap = u * (b.h < u * 24 ? 1.7 : 2.4) * (1 - .4 * tg), fE = (1 - .18 * tg) * Math.min(u * 2.15, b.w * .92 / Math.max(layT(eA, 1).W, layT(eB, 1).W)), yE = y0 + hB + gap + fE * (hF ? 1.62 : .95);
    if(xo > .01){ const P = exK(sp, "ek", cx, yE, eA, eB, A.x && B.x ? t : 1, fE, op * xo, pur); let g = ""; Object.keys(P).forEach(id => { const i = +id.slice(1); if(!/^[vo]\d/.test(id) || !wp[i]) return; const r = ROLE[ro[i]] || ROLE.o, imp = id[0] === "o" && ro[i] !== "o"; if(imp) return; const [x1, y1] = wp[i], [xq, y2, dn] = P[id], sd = x1 > xq ? 1 : -1, x2 = dn ? xq + sd * dn * .95 : xq, ya = y1 + fs * .36, yb = dn ? y2 : y2 - u * .2; if(yb - ya < 4) return; if(dn){ const xe = xq + sd * dn * .42, ye = y2 + dn * .45; g += `<path d="M${f1(x1)} ${f1(ya)}C${f1(x1)} ${f1(ya + (ye - ya) * .5)} ${f1(x2)} ${f1(ya + (ye - ya) * .45)} ${f1(x2)} ${f1(ye - dn * .5)}Q${f1(x2)} ${f1(ye)} ${f1(xe)} ${f1(ye)}" fill="none" stroke="${r[1]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; return; } g += `<path d="M${f1(x1)} ${f1(ya)}C${f1(x1)} ${f1(ya + (yb - ya) * .55)} ${f1(x2)} ${f1(yb - (yb - ya) * .55)} ${f1(x2)} ${f1(yb)}" fill="none" stroke="${r[1]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }); sp.push(rawS("thr", g, { z:0, o:op * seg(xo, .4, 1) })); }
    const yb = yE + (hF ? fE * 1.15 : fE * .4), bb = { x:b.x, y:yb, w:b.w, h:b.y + b.h - yb }; if(B.rows) brS(sp, bb, A.rows ? A : B, B, t, { o:op * (A.rows ? 1 : t), u });
  }
  /* strips under each other, to scale from the same end. rows:[{ e, v the value beside it, cut into this many parts }], nm: numbers in place of the letter, sl:{ lo, hi } the line to slide along */
  function brS(sp, b, A, B, t, o){
    const u = o && o.u || G.u, op = o && o.o != null ? o.o : 1, L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], N = B.rows.length, same = A.rows.length === N && A.rows.every((r, i) => r.e === B.rows[i].e), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, same ? t : 1), kr = Math.max(G.u * .72, 9.5), hL = (kr * 2.75 + G.u * 1.6) * so, vR = Math.max(...B.rows.map(r => r.v ? txW("= 10.5", u * 1.05) + u : 0), u * .4), x0 = b.x + u * .8, M = lerp(same ? A.M : B.M, B.M, t), F = Object.assign(nlF(x0, b.x + b.w - vR, 0, 0, M), { s:(b.x + b.w - vR - x0) / M });
    const lb = r => r.lb || r.e, fr = r => /[/{]/.test(lb(r)), lf = r => /^([a-z]|[\d.]+)$/.test(lb(r)), br = r => { const z = pcsA(r.e, L); return z.X.length && z.P.length === 1 ? 1 : 0; }, hl = B.rows.map(r => u * ((lf(r) ? .5 : fr(r) ? 2.75 : 1.85) + br(r) * .95)), upA = A.up == null ? N : A.up, upB = B.up == null ? N : B.up, uN = lerp(upA, upB, t), sum = hl.reduce((a, c) => a + c, 0), sq = clamp((b.h - hL - u * (.4 + 1.1 * N)) / sum, .84, 1); hl.forEach((h, i) => { hl[i] = h * sq; }); const hB = clamp((b.h - hL - sum * sq - u * .4) / N, u * .95, u * 2.3), tot = sum * sq + hB * N + hL; let y = b.y + Math.max(u * .2, (b.h - tot) / 2);
    B.rows.forEach((r, i) => { const rA = same ? A.rows[i] : r, ys = y + hl[i], a1 = clamp(uN - i, 0, 1); if(a1 < .01){ y = ys + hB; return; } const ln = lerp(rA.nl ? 0 : 1, r.nl ? 0 : 1, t); if(!lf(r) && ln > .01) axS(sp, "bl" + i, x0, ys - u * ((fr(r) ? 1.15 : .5) + br(r) * 1.15), B.nm ? putA(lb(r), L) : lb(r), u * 1.15, { a:"start", o:op * a1 * ln });
      const Z = stripS(sp, "s", F, ys, hB, r.e, L, { k:"bs" + i, o:op * a1, num:B.nm }), c = typeof r.cut === "string" ? L[r.cut] : r.cut; if(c){ const w = Z.v * F.s, pw = w / c, k = lerp(rA.cut ? 1 : 0, 1, t) * a1; let g = `<rect x="${f1(x0 + 1)}" y="${f1(ys + 1)}" width="${f1(Math.max(1, pw - 2))}" height="${f1(hB - 2)}" rx="3" fill="#86efac" opacity=".6"/>`; for(let q = 1; q < c - 1e-6; q++){ const xq = f1(x0 + q * pw), mid = Math.abs(q * pw - Z.full * F.s / 2) < u * .7 && Z.P.length === 1 && !Z.X.length, L3 = mid ? [[ys - u * .25, ys + hB * .14], [ys + hB * .86, ys + hB + u * .25]] : [[ys - u * .25, ys + hB + u * .25]]; L3.forEach(z => { g += `<line x1="${xq}" y1="${f1(z[0])}" x2="${xq}" y2="${f1(z[1])}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 3"/>`; }); } sp.push(rawS("bc" + i, g, { z:1, o:op * k })); }
      if(r.v){ const x = F.X(Math.max(Z.full, 0)) + u * .5; sp.push(txS("bv" + i, x, ys + hB / 2 + u * .38, `${isInt(r6(Z.v * 100)) ? "=" : "≈"} ${vs(Z.v, 2)}`, { fs:u * 1.08, a:"start", c:COL.ink, fix:true, own:true, o:op * a1 * (rA.v ? 1 : seg(t, .5, 1)) })); } y = ys + hB; });
    if(so > .02){ const S = B.sl || A.sl, FL = Object.assign(nlF(F.X(S.lo), F.X(S.hi), y + kr * 2.75, S.lo, S.hi), {}), kn = lineS(sp, "bsl", FL, { L:{ [l0]:L[l0] }, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F:FL, kn, lo:S.lo, hi:S.hi, st:S.st || 1 }; }
  }

  /* ---------------- two orders ---------------- */
  /* what a chain says at each place: p = { c, b, s, dv }, i = 0 the ± first, 1 the × or ÷ first */
  const odE = (p, i, l) => { const e1 = p.dv ? `${l}/${p.c}` : `${p.c}${l}`, s1 = `${l} ${p.s} ${p.b}`; return i ? [l, e1, `${e1} ${p.s} ${p.b}`] : [l, s1, p.dv ? `{${s1}}/{${p.c}}` : `${p.c}(${s1})`]; }, odO = (p, i) => { const a = `${p.s} ${p.b}`, m = `${p.dv ? "÷" : "×"} ${p.c}`; return i ? [m, a] : [a, m]; };
  function odS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, p = B.p, L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], n = L[l0], hi = B.sl ? B.sl.hi : A.sl ? A.sl.hi : B.hi || B.L[l0], so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), kr = Math.max(u * .72, 9.5), hL = (kr * 2.75 + u * 1.8) * so, side = b.w > 430, gp = u * 1.4, pw = side ? (b.w - gp) / 2 : b.w, ph = side ? b.h - hL : (b.h - hL - u * .5) / 2, mx = Math.max(hi, B.hi || 0) + (p.s === "+" ? p.b : 0);
    const nm = B.nm ? 1 : 0, rw = lerp(A.rw || 0, B.rw || 0, t), ex = [0, 1].map(i => lerp((A.ex || [0, 0])[i], (B.ex || [0, 0])[i], t)), df = lerp(A.df || 0, B.df || 0, t), up = [0, 1].map(i => lerp(A.up[i], B.up[i], t));
    [0, 1].forEach(i => { const X = b.x + (side ? i * (pw + gp) : 0), Y = b.y + (side ? 0 : i * (ph + u * .5)), E = odE(p, i, l0), O = odO(p, i), hot = B.hot == null || B.hot === i ? 1 : .35, on = op * hot; if(side && i) sp.push(rawS("mid", `<line x1="${f1(X - gp / 2)}" y1="${f1(Y + u * .4)}" x2="${f1(X - gp / 2)}" y2="${f1(Y + ph - u * .4)}" stroke="#cbd5e1" stroke-width="1.6"/>`, { z:0, o:op }));
      /* the chain: where it is after each step */
      const txO = Z => E.map((e, k) => k === 2 && (Z.hd || [])[i] ? "?" : Z.nm ? vs(vA(e, L), 2) : null), aw = f => O.map(z => txW(z, f * .82) + f * 1.1), layO = Z => { const T = txO(Z), wd = f => E.map((e, k) => (T[k] ? txW(T[k], f) : axW(e, f)) + f * .9), tot = f => wd(f).concat(aw(f)).reduce((a, c) => a + c, 0), f = Math.min(u * 1.3, u * 1.3 * (pw - 4) / tot(u * 1.3)); return { T, f, w:wd(f), h:f * (p.dv && !Z.nm && !i ? 2.7 : p.dv && !Z.nm ? 2.5 : 1.85) }; }, zA = layO(A.m === "od" && A.p && A.p.c === p.c && A.p.b === p.b && A.p.s === p.s && A.p.dv === p.dv ? A : B), zB = layO(B), f = lerp(zA.f, zB.f, t), w = zB.w.map((v, k) => lerp(zA.w[k], v, t)), a = aw(f), W = w.concat(a).reduce((s, c) => s + c, 0), h = lerp(zA.h, zB.h, t), mx2 = seg(t, .3, .7), yc = Y + u * .3 + h / 2 + (p.dv ? 0 : 0); let x = X + (pw - W) / 2, g = "";
      E.forEach((e, k) => { const k1 = k === 0 ? 1 : clamp(up[i] - k + 1, 0, 1), last = k === 2; if(k){ const q = O[k - 1], ax = a[k - 1]; if(k1 > .01){ g += `<g opacity="${k1.toFixed(2)}"><line x1="${f1(x + 2)}" y1="${f1(yc)}" x2="${f1(x + ax - 6)}" y2="${f1(yc)}" stroke="${ROLE.o[1]}" stroke-width="2.4"/><path d="M${f1(x + ax - 9)} ${f1(yc - 4.5)}L${f1(x + ax - 2)} ${f1(yc)}L${f1(x + ax - 9)} ${f1(yc + 4.5)}z" fill="${ROLE.o[1]}"/></g>`; sp.push(txS(`oo${i}${k}`, x + ax / 2 - 2, yc - f * .32, q, { fs:f * .82, c:ROLE.o[0], fix:true, own:true, halo:false, z:3, o:on * k1 })); } x += ax; }
        if(k1 > .01){ const o2 = on * seg(k1, .4, 1), hO = z => !z.T[k] && /[/{]/.test(e) ? z.h : z.f * 1.75, hh = lerp(hO(zA), hO(zB), t), one = (z, id, oo) => { if(oo < .01) return; if(z.T[k]) sp.push(txS(`on${id}${i}${k}`, x + w[k] / 2, yc + f * .35, z.T[k], { fs:f, c:z.T[k] === "?" ? COL.red : k ? COL.ink : ROLE.x[0], fix:true, own:true, halo:false, z:4, o:oo })); else axS(sp, `oe${id}${i}${k}`, x + w[k] / 2, yc + f * .33, e, f, { o:oo, halo:false, z:4 }); }; g += `<rect x="${f1(x + 1)}" y="${f1(yc - hh / 2)}" width="${f1(w[k] - 2)}" height="${f1(hh)}" rx="${f1(f * .4)}" fill="${last ? "#fff7ed" : "#fff"}" stroke="${last ? "#c2410c" : "#94a3b8"}" stroke-width="${last ? 2.4 : 1.8}" opacity="${seg(k1, .4, 1).toFixed(2)}"/>`; if(zA.T[k] === zB.T[k]) one(zB, "", o2); else { one(zA, "a", o2 * (1 - mx2)); one(zB, "", o2 * mx2); } } x += w[k]; });
      sp.push(rawS("oc" + i, g, { z:1, o:on }));
      /* the rows */
      const eh = u * (p.dv ? 2.5 : 1.7), yr = Y + u * .5 + h + u * .5, rh = Math.max(u * 2, Y + ph - yr - eh - u * .2), sc = (pw - u * 1.4) / mx, nr = p.dv ? 2 : p.c, bh = Math.min(rh / nr, u * 2.1) * .84, st = bh / .84, y1 = yr + Math.max(0, (rh - nr * st) / 2), x0 = X + u * .5; let r = "";
      const box = (xa, wa, ya, c, ds) => wa < .5 ? "" : `<rect x="${f1(xa + .8)}" y="${f1(ya)}" width="${f1(Math.max(.4, wa - 1.6))}" height="${f1(bh)}" rx="${f1(Math.min(4, wa * .2))}" fill="${ds ? "none" : c[0]}" stroke="${ds ? "#94a3b8" : c[1]}" stroke-width="${ds ? 1.6 : 2}"${ds ? ` stroke-dasharray="4 4"` : ""}/>`, lab = (k, xa, wa, ya, s, c) => { const ff = Math.max(Math.min(9, bh * .8), Math.min(bh * .66, u * 1.1)); if(wa > txW(s, ff) + 2) sp.push(txS(k, xa + wa / 2, ya + bh / 2 + ff * .34, s, { fs:ff, c, fix:true, own:true, halo:false, z:3, o:on * rw })); }, hat = (xa, wa, ya) => { let s = `<rect x="${f1(xa)}" y="${f1(ya)}" width="${f1(wa)}" height="${f1(bh)}" fill="#fff" opacity=".84"/>`; for(let q = 3; q < wa; q += 8) s += `<line x1="${f1(xa + q)}" y1="${f1(ya + bh)}" x2="${f1(xa + Math.min(wa, q + bh * .6))}" y2="${f1(ya + bh - Math.min(bh, (Math.min(wa, q + bh * .6) - q) / .6))}" stroke="#fca5a5" stroke-width="1.3"/>`; return s + `<rect x="${f1(xa + .8)}" y="${f1(ya)}" width="${f1(Math.max(.4, wa - 1.6))}" height="${f1(bh)}" rx="4" fill="none" stroke="${COL.red}" stroke-width="1.8" stroke-dasharray="5 3"/>`; };
      const nx = n * sc, bx = p.b * sc, nl = nm ? `[p]${vs(n, 1)}[/]` : `[p]~${l0}~[/]`, xc = LTC.x, bc = LTC.n, pl = p.s === "+";
      if(!p.dv) for(let q = 0; q < p.c; q++){ const y = y1 + q * st, has = !i || q === 0, extra = !i && q > 0; r += box(x0, nx, y, xc); lab(`rn${i}${q}`, x0, pl || !has ? nx : Math.max(0, nx - bx), y, nl, xc[2]);
        if(pl){ if(has){ r += box(x0 + nx, bx, y, bc); if(extra && df > .02) r += `<rect x="${f1(x0 + nx - 1)}" y="${f1(y - 1.5)}" width="${f1(bx + 2)}" height="${f1(bh + 3)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.4" opacity="${df.toFixed(2)}"/>`; lab(`rb${i}${q}`, x0 + nx, bx, y, String(p.b), bc[2]); } else r += `<g opacity="${(.35 + .65 * df).toFixed(2)}">${box(x0 + nx, bx, y, bc, 1)}</g>`; }
        else if(has){ r += hat(x0 + nx - bx, bx, y); if(extra && df > .02) r += `<rect x="${f1(x0 + nx - bx - 1)}" y="${f1(y - 1.5)}" width="${f1(bx + 2)}" height="${f1(bh + 3)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.4" opacity="${df.toFixed(2)}"/>`; lab(`rb${i}${q}`, x0 + nx - bx, bx, y, `−${p.b}`, COL.red); } }
      else { const ya = y1, yb = y1 + st, cut = (x1, w1, y) => { let s = `<rect x="${f1(x1 + 1)}" y="${f1(y + 1)}" width="${f1(Math.max(1, w1 / p.c - 2))}" height="${f1(bh - 2)}" rx="3" fill="#86efac" opacity=".6"/>`; for(let q = 1; q < p.c; q++){ const xq = q * w1 / p.c, ln = (!i && !pl ? nx - bx : nx) / 2; (Math.abs(xq - ln) < u * .7 ? [[y - 3, y + bh * .13], [y + bh * .87, y + bh + 3]] : [[y - 3, y + bh + 3]]).forEach(z => { s += `<line x1="${f1(x1 + xq)}" y1="${f1(z[0])}" x2="${f1(x1 + xq)}" y2="${f1(z[1])}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 3"/>`; }); } return s; };
        r += box(x0, nx, ya, xc); lab(`rn${i}0`, x0, !i && !pl ? Math.max(0, nx - bx) : nx, ya, nl, xc[2]); if(!i){ if(pl){ r += box(x0 + nx, bx, ya, bc); lab(`rb${i}0`, x0 + nx, bx, ya, String(p.b), bc[2]); } else { r += hat(x0 + nx - bx, bx, ya); lab(`rb${i}0`, x0 + nx - bx, bx, ya, `−${p.b}`, COL.red); } const w1 = nx + (pl ? bx : -bx); r += cut(x0, w1, ya) + box(x0, w1 / p.c, yb, ["#bbf7d0", "#15803d"]); }
        else { r += cut(x0, nx, ya) + box(x0, nx / p.c, yb, ["#bbf7d0", "#15803d"]); if(pl){ r += box(x0 + nx / p.c, bx, yb, bc); lab(`rb${i}1`, x0 + nx / p.c, bx, yb, String(p.b), bc[2]); } else { r += hat(x0 + nx / p.c - bx, bx, yb); lab(`rb${i}1`, x0 + nx / p.c - bx, bx, yb, `−${p.b}`, COL.red); } } }
      sp.push(rawS("or" + i, r, { z:1, o:on * rw }));
      if(ex[i] > .01){ const f2 = Math.min(u * 1.35, pw * .9 / axW(E[2] + " = 100", 1)), v = vA(E[2], L), vl = lerp(A.nm || A.val ? 1 : 0, nm || B.val ? 1 : 0, t), s2 = `${isInt(r6(v * 100)) ? "=" : "≈"} ${vs(v, 2)}`, w2 = axW(E[2], f2) + (txW(s2, f2) + f2 * .3) * vl, y2 = Y + ph - eh * .28 - (p.dv ? u * .25 : 0), q = axS(sp, "ox" + i, X + (pw - w2) / 2, y2, E[2], f2, { a:"start", o:on * ex[i] }); if(vl > .01) sp.push(txS("ov" + i, q.x1 + f2 * .3, y2, s2, { fs:f2, a:"start", c:COL.ans, fix:true, own:true, o:on * ex[i] * vl })); } });
    if(so > .02){ const S = B.sl || A.sl, w = Math.min(b.w - u * 3, u * 30), FL = nlF(b.x + (b.w - w) / 2, b.x + (b.w + w) / 2, b.y + b.h - u * 1.7, S.lo, S.hi), kn = lineS(sp, "osl", FL, { L:{ [l0]:n }, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F:FL, kn, lo:S.lo, hi:S.hi, st:S.st || 1 }; }
  }

  /* ---------------- sentences on cards ---------------- */
  function scS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, N = B.S.length, cols = b.w < 260 ? 1 : 2, R = Math.ceil(N / cols), g = u * .8, cw = Math.min((b.w - g * (cols - 1)) / cols, u * 17), ch = Math.min((b.h - g * (R - 1)) / R, u * 8.6), x0 = b.x + (b.w - cw * cols - g * (cols - 1)) / 2, y0 = b.y + Math.max(0, (b.h - ch * R - g * (R - 1)) / 2), vo = lerp(A.V ? 1 : 0, B.V ? 1 : 0, t), V = B.V || A.V, L = B.V ? B.L : A.L, eo = lerp(A.X ? 1 : 0, B.X ? 1 : 0, t), XE = B.X || A.X, cap = Math.max(V ? 1 : 0, XE ? 1 : 0);
    let fs = Math.min(u * 1.12, cw / 9.5); const W = cw - u * 1.6, words = s => upW(s).split(/\s+|(?=,)/), lay = f => B.S.map(s => balW(words(s), f, W)), room = ch - u * (cap ? 3.5 : 2) ; let Q = lay(fs); for(let i = 0; i < 9 && Math.max(...Q.map(q => q.n)) * fs * 1.32 > room; i++){ fs *= .94; Q = lay(fs); }
    B.S.forEach((s, i) => { const x = x0 + (i % cols) * (cw + g), y = y0 + Math.floor(i / cols) * (ch + g), out = lerp((A.out || []).includes(i) ? 1 : 0, (B.out || []).includes(i) ? 1 : 0, t), hi = lerp(A.hi === i ? 1 : 0, B.hi === i ? 1 : 0, t), on = op * (1 - .62 * out), T = words(s), q = Q[i], hT = q.n * fs * 1.32, yt = y + u * 1.25 + (room - hT) / 2 + fs * .98, lr = s.match(/\b[a-z]\b/g) || [];
      sp.push(rawS("sc" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(u * .6)}" fill="${hi > .5 ? "#fff7ed" : "#fff"}" stroke="${hi > .5 ? "#ea580c" : "#94a3b8"}" stroke-width="${hi > .5 ? 3.2 : 2}"/><rect x="${f1(x + u * .4)}" y="${f1(y + u * .35)}" width="${f1(u * 1.45)}" height="${f1(u * 1.3)}" rx="${f1(u * .35)}" fill="#ede9fe"/>`, { z:1, o:on }), txS("sl" + i, x + u * 1.12, y + u * 1.32, "ABCD"[i], { fs:u * .95, cls:"ui", c:"#5b21b6", fix:true, own:true, halo:false, z:3, o:on }));
      T.forEach((w, j) => { const p = q.O[j], L1 = /^[a-z]$/.test(w) && w !== "a" || w === "a" && !/^(half|third|quarter|fifth|sixth|eighth|tenth)$/.test(T[j + 1] || ""); sp.push(txS(`st${i}_${j}`, x + cw / 2 + p.x, yt + p.l * fs * 1.32, L1 && w.length === 1 && /[a-z]/.test(w) ? `~${w}~` : w, { fs, cls:L1 && /^[a-z]$/.test(w) ? "mt" : "ui", c:L1 && /^[a-z]$/.test(w) ? ROLE.x[0] : COL.ink, fix:true, own:true, halo:false, z:3, o:on })); });
      if(V && vo > .01 && V[i] != null){ const v = vA(V[i], L); sp.push(txS("sv" + i, x + cw / 2, y + ch - u * .75, `${isInt(r6(v * 100)) ? "" : "≈ "}${vs(v, 2)}`, { fs:u * 1.35, c:COL.ans, fix:true, own:true, halo:false, z:3, o:on * vo * (XE ? 1 - eo : 1) })); }
      if(XE && eo > .01) axS(sp, "sx" + i, x + cw / 2, y + ch - u * (hasF2(XE[i]) ? 1.15 : .75), XE[i], u * 1.25, { o:on * eo, halo:false }); });
  }
  const hasF2 = e => /[/{]/.test(e);

  /* ---------------- a pattern: a column for each n ---------------- */
  /* a and b for an + b, or p = 2 for n² */
  const coP = (e, l) => { const f = n => vA(e, { [l]:n }), b0 = f(0), a = f(1) - b0, q = /\^2/.test(e); return { a:q ? 0 : r6(a), b:r6(b0), q, f }; };
  function ptS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, l = B.l || "n", P = B.E.length, gp = u * 1.3, side = P === 1 || b.w > 300, pw = (b.w - gp * (P - 1)) / P, N = B.N, far = B.far || A.far, fo = lerp(A.far ? 1 : 0, B.far ? 1 : 0, t), up = lerp(A.up == null ? A.N : A.up, B.up == null ? N : B.up, t), df = lerp(A.df ? 1 : 0, B.df ? 1 : 0, t), C = B.E.map(e => coP(e, l)), tops = Z => Math.max(...B.E.map((e, i) => Math.max(...Array.from({ length:N }, (_, k) => k + 1).concat(Z.far ? [Z.far] : []).map(n => C[i].a < 0 ? C[i].b : C[i].f(n))))), neg = Math.max(0, ...C.map(c => c.a >= 0 ? -c.b : 0));
    const hT = u * 2, hN = u * 1.5, hD = u * 1.75 * (B.df || A.df ? Math.max(df, B.df && A.df ? 1 : df) : 0), H = b.h - hT - hN - hD - u * 1.5, sc = lerp(H / (tops(A) + neg), H / (tops(B) + neg), t), yb = b.y + hT + u * 1.2 + H - neg * sc;
    B.E.forEach((e, i) => { const X = b.x + i * (pw + gp), c = C[i], slots = N + (far ? 1.7 * fo : 0), lm = u * (P === 1 ? 2.2 : .2), cw = Math.min((pw - lm) / slots, u * 4), W = cw * slots, x1 = X + lm + Math.max(0, (pw - lm - W) / 2), bw = cw * .74, hot = B.hot == null || B.hot === i ? 1 : .4, on = op * hot; let g = `<line x1="${f1(x1 - 3)}" y1="${f1(yb)}" x2="${f1(x1 + W + 3)}" y2="${f1(yb)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`;
      axS(sp, "pe" + i, P === 1 ? b.x + b.w / 2 : X + pw / 2, b.y + u * 1.5, e, u * (P === 1 ? 1.7 : 1.35), { o:on });
      const nY = yb + neg * sc + u * 1.3, col = (n, x, a, key) => { if(a < .01) return; const v = c.f(n), R = [], h1 = Math.max(1, sc); let y = yb; const rct = (y0, h, f, s, ds, z) => `<rect x="${f1(x + .8)}" y="${f1(y0)}" width="${f1(bw - 1.6)}" height="${f1(Math.max(.6, h - 1.2))}" rx="${f1(Math.min(3, h * .2))}" fill="${f}" stroke="${s}" stroke-width="${h < 5 ? 1 : 1.8}"${ds ? ` stroke-dasharray="4 3"` : ""}/>`; let s = "";
          if(c.q){ for(let k = 0; k < n; k++){ y -= n * sc; s += rct(y, n * sc, LTC.x[0], LTC.x[1]); } }
          else if(c.a < 0){ s += rct(yb - c.b * sc, c.b * sc, LTC.n[0], LTC.n[1]); let q = yb - c.b * sc; for(let k = 0; k < n; k++){ s += rct(q, -c.a * sc, "#fff5f5", "#dc2626", 1); q += -c.a * sc; } y = yb - v * sc; }
          else { if(c.b > 0){ y -= c.b * sc; s += rct(y, c.b * sc, LTC.n[0], LTC.n[1]); } if(c.b < 0){ s += ""; y -= c.b * sc; } const y9 = y; for(let k = 0; k < n; k++){ y -= c.a * sc; s += rct(y, c.a * sc, LTC.x[0], LTC.x[1]); } if(c.b < 0){ s += `<rect x="${f1(x + .8)}" y="${f1(yb)}" width="${f1(bw - 1.6)}" height="${f1(-c.b * sc)}" fill="#fff5f5" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3"/>`; }
            if(df > .02 && n > 1 && n <= N) s += `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(bw + 2)}" height="${f1(c.a * sc + 1)}" rx="4" fill="none" stroke="#ea580c" stroke-width="3" opacity="${df.toFixed(2)}"/>`; }
          if(c.a < 0 && df > .02 && n > 1 && n <= N) s += `<rect x="${f1(x - 1)}" y="${f1(yb - v * sc + c.a * sc)}" width="${f1(bw + 2)}" height="${f1(-c.a * sc)}" rx="4" fill="none" stroke="#ea580c" stroke-width="3" opacity="${df.toFixed(2)}"/>`;
          sp.push(rawS("pc" + key, s, { z:1, o:on * a })); const bl = (k, y0, h, t, col) => { const ff = Math.min(h * .74, u * .92, bw * .5); if(ff >= 8.8) sp.push(txS(`pb${key}${k}`, x + bw / 2, y0 + h / 2 + ff * .35, t, { fs:ff, c:col, fix:true, own:true, halo:false, z:3, o:on * a * (P === 1 ? 1 : 0) })); };
          if(P === 1){ if(c.q){ for(let k = 0; k < n; k++) bl(k, yb - (k + 1) * n * sc, n * sc, String(n), LTC.x[2]); } else if(c.a < 0){ sp.push(txS("pbt" + key, x + bw / 2, yb - c.b * sc - u * .35, vs(c.b), { fs:Math.min(u * .92, bw * .5), c:LTC.n[1], fix:true, own:true, halo:false, z:3, o:on * a })); for(let k = 0; k < n; k++) bl(k, yb - c.b * sc - c.a * sc * k, -c.a * sc, `−${vs(-c.a)}`, "#b91c1c"); } else { if(c.b > 0) bl("b", yb - c.b * sc, c.b * sc, vs(c.b), LTC.n[2]); if(c.b < 0) bl("b", yb, -c.b * sc, `−${vs(-c.b)}`, "#b91c1c"); if(c.a > 1) for(let k = 0; k < n; k++){ const y0 = yb - (c.b + (k + 1) * c.a) * sc; bl(k, y0, Math.min(c.a * sc, Math.max(1, yb - y0)), vs(c.a), LTC.x[2]); } } } const inB = c.a < 0 && v * sc > u * 1.5, fv = Math.min(u * 1.12, cw * (n > N ? 1.6 : 1) / Math.max(1, String(v).length) * 1.45); const hid = (B.hid || []).includes(n); sp.push(txS("pv" + key, x + bw / 2, c.a < 0 ? inB ? yb - v * sc + fv * 1.05 : yb - v * sc - u * .3 : Math.min(y, yb) - u * .45, hid ? "?" : vs(v, 2), { fs:fv, c:hid ? COL.red : COL.ans, fix:true, own:true, z:4, o:on * a })); };
      for(let n = 1; n <= N; n++){ const x = x1 + (n - 1) * cw + (cw - bw) / 2, a = clamp(up - n + 1, 0, 1); sp.push(txS(`pn${i}_${n}`, x + bw / 2, nY, String(n), { fs:Math.min(u * 1.05, cw * .64), c:B.at === n ? "#c2410c" : COL.muted, fix:true, own:true, halo:false, z:2, o:on })); col(n, x, a, `${i}_${n}`);
        if(df > .02 && n < N && !c.q){ const xa = x + bw / 2, xb = xa + cw, ya = nY + u * .35; sp.push(rawS(`pd${i}_${n}`, `<path d="M${f1(xa + 3)} ${f1(ya)}Q${f1((xa + xb) / 2)} ${f1(ya + u * .9)} ${f1(xb - 3)} ${f1(ya)}" fill="none" stroke="#ea580c" stroke-width="1.8"/>`, { z:1, o:on * df }), txS(`pt${i}_${n}`, (xa + xb) / 2, ya + u * 1.35, `${c.a < 0 ? "−" : "+"}${vs(Math.abs(c.a))}`, { fs:Math.min(u * .95, cw * .5), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * df })); }
        if(df > .02 && n < N && c.q){ const xa = x + bw / 2, xb = xa + cw, ya = nY + u * .35; sp.push(rawS(`pd${i}_${n}`, `<path d="M${f1(xa + 3)} ${f1(ya)}Q${f1((xa + xb) / 2)} ${f1(ya + u * .9)} ${f1(xb - 3)} ${f1(ya)}" fill="none" stroke="#ea580c" stroke-width="1.8"/>`, { z:1, o:on * df }), txS(`pt${i}_${n}`, (xa + xb) / 2, ya + u * 1.35, `+${vs(c.f(n + 1) - c.f(n))}`, { fs:Math.min(u * .95, cw * .5), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * df })); } }
      if(far && fo > .02){ const x = x1 + (N + .7) * cw + (cw - bw) / 2; sp.push(txS("pf" + i, x1 + (N + .35) * cw, nY, "…", { fs:u * 1.1, c:COL.muted, fix:true, own:true, halo:false, z:2, o:on * fo }), txS("pfn" + i, x + bw / 2, nY, String(far), { fs:Math.min(u * 1.05, cw * .64), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * fo })); col(far, x, fo, `f${i}`); }
      if(P === 1) sp.push(txS("pnl", x1 - u * .5, nY, `[p]~${l}~[/] =`, { fs:u, a:"end", c:COL.muted, fix:true, own:true, halo:false, z:2, o:on }));
      sp.push(rawS("pa" + i, g, { z:2, o:on })); });
  }

  /* ---------------- so many of one for each of another ---------------- */
  /* { m:"tt", c:6, L:{ t:2 }, q:1 the number of students isn’t said yet, x:1 the equation } */
  const manS = (x, y, h, c) => `<ellipse cx="${f1(x)}" cy="${f1(y - h * .74)}" rx="${f1(h * .19)}" ry="${f1(h * .189)}" fill="${c[1]}"/><path d="M${f1(x - h * .25)} ${f1(y)}v${f1(-h * .3)}q0-${f1(h * .2)} ${f1(h * .25)}-${f1(h * .2)}t${f1(h * .25)} ${f1(h * .2)}v${f1(h * .3)}z" fill="${c[1]}"/>`;
  function ttS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, c = B.c, T = lerp(A.L.t, B.L.t, t), mx = Math.max(A.L.t, B.L.t), hE = u * 5.6, rh = Math.min((b.h - hE) / Math.max(2, mx), u * 4.6), h = Math.min(rh * .78, b.w / (c + 3.2) * .95), stp = h * .98, W = h * 1.5 + c * stp, x0 = b.x + (b.w - W) / 2, y0 = b.y + Math.max(0, (b.h - hE - rh * mx) / 2);
    for(let i = 0; i < mx; i++){ const on = clamp(T - i, 0, 1), y = y0 + rh * i + rh * .86; if(on < .01) continue; let g = `<rect x="${f1(x0 - h * .15)}" y="${f1(y - h * 1.02)}" width="${f1(h * .95)}" height="${f1(h * 1.12)}" rx="8" fill="${LTC.x[0]}"/><rect x="${f1(x0 + h * 1.1)}" y="${f1(y - h * 1.02)}" width="${f1(c * stp + h * .2)}" height="${f1(h * 1.12)}" rx="8" fill="${LTC.y[0]}"/>${manS(x0 + h * .32, y, h * .95, LTC.x)}`; for(let k = 0; k < c; k++) g += manS(x0 + h * 1.2 + (k + .5) * stp, y, h * .8, LTC.y); sp.push(rawS("tt" + i, g, { z:1, o:op * on })); }
    const y1 = y0 + rh * mx + u * 1.7, xo = lerp(A.x ? 1 : 0, B.x ? 1 : 0, t), q = B.q ? "?" : vs(c * B.L.t), f = u * 1.25; sp.push(txS("ttl", b.x + b.w * .3, y1, `teachers: [p]~t~[/] = ${vs(B.L.t)}`, { fs:f, fix:true, own:true, o:op }), txS("tts" + (B.q ? "q" : ""), b.x + b.w * .7, y1, `students: [t]~s~[/] = ${q}`, { fs:f, fix:true, own:true, o:op }));
    if(xo > .01) axS(sp, "ttx", b.x + b.w / 2, y1 + u * 2.9, `s = ${c}t`, u * 2.1, { o:op * xo });
  }
