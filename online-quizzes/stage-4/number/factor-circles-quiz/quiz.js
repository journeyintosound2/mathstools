/* =====================================================================
   PRODUCTS AND FACTORS — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   Replaces the "Escape the Factor Circle Room" quiz. Same tool name and mastery
   topic, so old results stay with it.
   Factor circles: dots in circles inside circles, one level per prime factor.
   Count the groups from the outside in and multiply — never count dot by dot.
   The level is how much of the model the student keeps:
     Sweet   to 32. Read the circles with the groups named step by step; factor
             pairs with the array drawn; a factor tree grown for you (primes "?").
     Mild    to 60. The same models; list every factor; spot a mistake.
     Medium  to 100. The circles picture alone; no trees, no arrays.
     Spicy   to 200. No pictures: products of primes, HCF and LCM.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const X = "×";
const eq = s => `<span class="eq">${s}</span>`;
const MAX = { sweet:32, mild:60, medium:100, spicy:200 };
function primeFactors(n){ const f = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ f.push(d); m /= d; } if(m > 1) f.push(m); return f; }
const isPrime = n => n > 1 && primeFactors(n).length === 1;
function factors(n){ const s = []; for(let i = 1; i * i <= n; i++) if(n % i === 0){ s.push(i); if(i * i !== n) s.push(n / i); } return s.sort((a, b) => a - b); }
function pairs(n){ const p = []; for(let i = 1; i * i <= n; i++) if(n % i === 0) p.push([i, n / i]); return p; }
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const SUP = { 2:"²", 3:"³", 4:"⁴", 5:"⁵", 6:"⁶", 7:"⁷" };
const COL = { 2:"#f08c2e", 3:"#43a047", 5:"#3b82f6", 7:"#7c3aed", 11:"#0d9488", 13:"#dc2626" };
const colOf = p => COL[p] || "#64748b";
function productText(f, index){
  const s = f.slice().sort((a, b) => a - b);
  if(!index) return s.join(` ${X} `);
  const c = []; s.forEach(p => { const x = c.find(y => y[0] === p); if(x) x[1]++; else c.push([p, 1]); });
  return c.map(([p, k]) => p + (k > 1 ? (SUP[k] || "^" + k) : "")).join(` ${X} `);
}
/* reads "2 × 2 × 3", "2^2*3", "2²x3", "3 · 2 · 2" in any order */
const SUPN = { "²":2, "³":3, "⁴":4, "⁵":5, "⁶":6, "⁷":7 };
function readProduct(raw){
  let s = String(raw).replace(/[²³⁴⁵⁶⁷]/g, m => "^" + SUPN[m]);
  s = s.replace(/[×xX*·]/g, "*").replace(/\s+/g, "");
  if(!s) return null;
  const out = [];
  for(const tok of s.split("*")){
    const m = tok.match(/^(\d+)(?:\^(\d+))?$/); if(!m) return null;
    const b = +m[1], k = m[2] ? +m[2] : 1; if(k > 12) return null;
    for(let i = 0; i < k; i++) out.push(b);
  }
  return out.length ? out : null;
}
function readList(raw){
  const parts = String(raw).replace(/and/gi, ",").split(/[\s,;]+/).filter(Boolean);
  if(!parts.length || parts.some(p => !/^\d+$/.test(p))) return null;
  return parts.map(Number);
}

/* ---------------------------------------------------------- choosing numbers (the worksheet generator's rules) */
function pickNum(level, used, test, lo){
  const hi = MAX[level];
  for(let t = 0; t < 2000; t++){ const n = R(lo || 2, hi); if(!test(n)) continue; if(used.has("n" + n) && t < 1500) continue; used.add("n" + n); return n; }
  return 12;
}
const drawable = n => n <= 100 && Math.max(...primeFactors(n)) <= 13;
function circleNum(level, used){
  const lo = { sweet:6, mild:12, medium:24, spicy:36 }[level], cap = Math.min(MAX[level], level === "sweet" ? 32 : 72);
  const minF = { sweet:2, mild:3, medium:3, spicy:3 }[level];
  return pickNum(level, used, n => n <= cap && primeFactors(n).length >= minF && primeFactors(n).length <= 4 && drawable(n), lo);
}

/* ---------------------------------------------------------- questions */
const base = (level, o) => Object.assign({ level }, o);
function qRead(level, used){
  const v = circleNum(level, used), order = primeFactors(v);
  return base(level, { kind:"read", v, order, q:"How many dots are there? Count the groups from the outside in — don't count the dots one by one.",
    step:{ t:"num", cat:"fc-read", fields:[{ lab:"Dots:", ans:v }],
      why:() => `${order.map((p, i) => i === 0 ? `${p} big circles` : i === order.length - 1 ? `${p} dots in each` : `${p} circles in each`).join(", ")}: ${eq(order.join(` ${X} `) + " = " + v)}.` } });
}
function qPairs(level, used){
  const v = pickNum(level, used, n => factors(n).length >= 6, 12), ps = pairs(v).slice(1);
  return base(level, { kind:"pairs", v, ps, q:`Finish each factor pair of ${eq(v)}.`,
    step:{ t:"num", cat:"fc-pairs", fields:ps.map(p => ({ lab:eq(`${p[0]} ${X}`), ans:p[1], unit:eq(`= ${v}`) })),
      why:() => `${ps.map(p => eq(`${p[0]} ${X} ${p[1]} = ${v}`)).join(", ")}. With 1 ${X} ${v}, the factors are ${eq(factors(v).join(", "))}.` } });
}
function qList(level, used){
  const v = pickNum(level, used, n => factors(n).length >= (level === "mild" ? 6 : 8), 18), f = factors(v);
  return base(level, { kind:"list", v, q:`List <b>all</b> the factors of ${eq(v)}, separated by commas.`,
    step:{ t:"num", cat:"fc-pairs", fields:[{ lab:"Factors:", ans:0, kind:"text", wide:true, right:f.join(", "), check:raw => {
      const l = readList(raw); if(!l) return { invalid:"Type whole numbers separated by commas, like 1, 2, 3." };
      const s = [...new Set(l)].sort((a, b) => a - b); return s.join() === f.join();
    } }], why:() => `Work through the pairs in order: ${pairs(v).map(p => eq(`${p[0]} ${X} ${p[1]}`)).join(", ")}. The factors are ${eq(f.join(", "))}.` } });
}
function qCount(level, used){
  const v = pickNum(level, used, n => factors(n).length >= 6 && n >= 30, 30), f = factors(v);
  return base(level, { kind:"count", v, q:`How many factors does ${eq(v)} have?`,
    step:{ t:"num", cat:"fc-pairs", fields:[{ lab:"Factors:", ans:f.length }], why:() => `The pairs ${pairs(v).map(p => eq(`${p[0]} ${X} ${p[1]}`)).join(", ")} give ${eq(f.join(", "))}: ${f.length} factors.` } });
}
function qProduct(level, used){
  const lo = { sweet:12, mild:24, medium:36, spicy:60 }[level], minF = level === "sweet" ? 2 : 3;
  const v = pickNum(level, used, n => primeFactors(n).length >= minF && (level !== "sweet" || primeFactors(n).length <= 3), lo), f = primeFactors(v);
  const idx = level !== "sweet" && new Set(f).size < f.length;
  return base(level, { kind:"product", v, q:`Write ${eq(v)} as a product of primes${idx ? " (you can use index form, like 2² " + X + " 3)" : ""}.`,
    step:{ t:"num", cat:"fc-product", fields:[{ lab:eq(v + " ="), ans:0, kind:"text", wide:true, right:f.join(" × "), keys:[X, "²", "³"], check:raw => {
      const p = readProduct(raw); if(!p) return { invalid:`Type the primes with ${X} between them, like 2 ${X} 2 ${X} 3.` };
      const prod = p.reduce((a, b) => a * b, 1);
      if(prod === v && p.some(x => !isPrime(x))) return { nudge:`That multiplies to ${v}, but ${p.find(x => !isPrime(x))} is not prime. Keep splitting.` };
      if(prod === v && p.includes(1)) return { nudge:"Leave out 1 — it is not a prime." };
      return prod === v;
    }, nudge:null }], why:() => `${eq(v + " = " + f.join(` ${X} `))}${idx ? ` = ${eq(productText(f, true))}` : ""}. Every branch of the tree ends on a prime.` } });
}
function qPrime(level, used, i){
  const wantP = Math.random() < .45;
  const v = pickNum(level, used, n => wantP ? isPrime(n) : (!isPrime(n) && n % 2 === 1 && n % 5 !== 0), { sweet:9, mild:15, medium:21, spicy:33 }[level]);
  const pr = isPrime(v), ps = pairs(v).filter(p => p[0] > 1), pp = ps[ps.length - 1];
  return base(level, { kind:"prime", v, q:`Is ${eq(v)} prime or composite?`,
    step:{ t:"mc", two:true, cat:"fc-prime", opts:[{ h:"Prime", ok:pr }, { h:"Composite", ok:!pr }],
      why:() => pr ? `${eq(v)} has exactly two factors, 1 and ${v}: it is prime.` : `${eq(`${pp[0]} ${X} ${pp[1]} = ${v}`)}, so ${v} has more than two factors: it is composite.` } });
}
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];
const MKH = { ends:"Left out 1 and the number itself", pair:"Missed a factor pair", multiple:"Listed a multiple, not a factor", tree:"Stopped at a number that isn't prime", one:"Called 1 a prime" };
function qMistake(level, used){
  const kinds = ["ends", "pair", "multiple", "tree", "one"];
  if(!used.mk || !used.mk.length) used.mk = shuffle(kinds);
  const mk = used.mk.pop(), name = pick(NAMES);
  let said, why;
  if(mk === "ends"){ const n = pickNum(level, used, n => factors(n).length >= 6, 12), f = factors(n); said = `The factors of ${n} are ${f.slice(1, -1).join(", ")}.`; why = `1 and ${n} are factors too: 1 ${X} ${n} = ${n}. The factors are ${f.join(", ")}.`; }
  else if(mk === "pair"){ const n = pickNum(level, used, n => factors(n).length >= 8, 18), ps = pairs(n), miss = ps[R(1, ps.length - 1)]; said = `The factors of ${n} are ${factors(n).filter(x => x !== miss[0] && x !== miss[1]).join(", ")}.`; why = `The pair ${miss[0]} ${X} ${miss[1]} = ${n} was missed. The factors are ${factors(n).join(", ")}.`; }
  else if(mk === "multiple"){ const n = pickNum(level, used, n => factors(n).length >= 4 && n <= 40, 6), f = factors(n); said = `The factors of ${n} are ${f.concat([n * 2]).join(", ")}.`; why = `${n * 2} is a multiple of ${n}, not a factor: a factor divides ${n} exactly, so it can't be bigger than ${n}.`; }
  else if(mk === "tree"){ const n = pickNum(level, used, n => primeFactors(n).length >= 3, 24), f = primeFactors(n), comp = f[0] * f[1]; said = `${n} as a product of primes is ${[comp].concat(f.slice(2)).join(` ${X} `)}.`; why = `${comp} is not prime: ${comp} = ${f[0]} ${X} ${f[1]}. So ${n} = ${productText(f, true)}.`; }
  else { const n = pickNum(level, used, n => primeFactors(n).length >= 2, 12), f = primeFactors(n); said = `${n} as a product of primes is 1 ${X} ${f.join(` ${X} `)}.`; why = `1 is not a prime number — a prime has exactly two factors. ${n} = ${productText(f, true)}.`; }
  const others = shuffle(Object.keys(MKH).filter(k => k !== mk)).slice(0, 2);
  const opts = shuffle([{ h:MKH[mk], ok:true }].concat(others.map(k => ({ h:MKH[k], ok:false })))).concat([{ h:"Nothing — that is right", ok:false }]);
  return base(level, { kind:"mk", q:`${name} says:`, working:said, ask:"What went wrong?", step:{ t:"mc", cat:"fc-mistake", opts, why:() => why } });
}
function qWho(level, used){
  const hi = Math.min(MAX[level], 100);
  for(let t = 0; t < 400; t++){
    const x = R(4, hi); if(used.has("w" + x)) continue;
    const k = R(2, level === "sweet" ? 3 : 5), A = x * k; if(A > (level === "sweet" ? 60 : 200)) continue;
    const clues = [`I am a factor of ${A}.`]; let cand = factors(A);
    const fx = factors(x).filter(d => d > 1 && d < x);
    if(fx.length){ const B = pick(fx); clues.push(`I am a multiple of ${B}.`); cand = cand.filter(c => c % B === 0); }
    else { clues.push("I am a prime number."); cand = cand.filter(isPrime); }
    const extra = [], below = cand.filter(c => c < x), above = cand.filter(c => c > x);
    if(below.length) extra.push({ c:`I am bigger than ${Math.max(...below)}.`, f:c => c > Math.max(...below) });
    if(above.length) extra.push({ c:`I am smaller than ${Math.min(...above)}.`, f:c => c < Math.min(...above) });
    extra.push({ c:x % 2 ? "I am odd." : "I am even.", f:c => c % 2 === x % 2 });
    extra.push({ c:`I have exactly ${factors(x).length} factors.`, f:c => factors(c).length === factors(x).length });
    for(const e of shuffle(extra)){ if(cand.length <= 1) break; const nc = cand.filter(e.f); if(nc.length < cand.length && nc.includes(x)){ cand = nc; clues.push(e.c); } }
    if(cand.length === 1 && clues.length <= 4){ used.add("w" + x);
      return base(level, { kind:"who", q:"Who am I?", working:clues.map(c => `<div>${c}</div>`).join(""), step:{ t:"num", cat:"fc-who", fields:[{ lab:"I am", ans:x }],
        why:() => `The factors of ${A} that fit every clue: only ${eq(x)}.` } }); }
  }
  return qPrime(level, used);
}
function qHcf(level, used){
  const hi = Math.min(MAX[level], 120);
  let a = 12, b = 18;
  for(let t = 0; t < 600; t++){ const x = R(12, hi), y = R(12, hi); if(x === y || x % y === 0 || y % x === 0) continue; if(gcd(x, y) < 3 || used.has("h" + x + "," + y)) continue; used.add("h" + x + "," + y); a = x; b = y; break; }
  const g = gcd(a, b), l = a * b / g;
  return base(level, { kind:"hcf", q:`Use products of primes to find the HCF and LCM of ${eq(a)} and ${eq(b)}.`, working:`${a} = ${productText(primeFactors(a), true)} &nbsp; &nbsp; ${b} = ${productText(primeFactors(b), true)}`,
    step:{ t:"num", cat:"fc-hcf", fields:[{ lab:"HCF:", ans:g }, { lab:"LCM:", ans:l }],
      why:() => `The HCF takes the primes they share: ${eq(productText(primeFactors(g), true) + " = " + g)}. The LCM takes every prime as many times as either needs: ${eq(productText(primeFactors(l), true) + " = " + l)}.` } });
}

const LEVELS = {
  sweet:{ name:"Sweet", ico:"\u{1F36C}", d:"Numbers to 32. Read factor circles, finish factor pairs, write a product of primes. The models on the right name each group and grow the tree for you." },
  mild:{ name:"Mild", ico:"\u{1F343}", d:"Numbers to 60. List every factor and spot a mistake, still with the models." },
  medium:{ name:"Medium", ico:"\u{1F336}️", d:"Numbers to 100. The circles picture alone — no tree, no array." },
  spicy:{ name:"Spicy", ico:"\u{1F525}", d:"Numbers to 200. No pictures: products of primes in index form, HCF and LCM." }
};
const PAPERS = {
  sweet:  [qRead, qPairs, qRead, qPrime, qProduct, qRead, qPairs, qPrime, qProduct, qWho],
  mild:   [qRead, qProduct, qList, qPrime, qMistake, qRead, qProduct, qPairs, qWho, qPrime],
  medium: [qRead, qProduct, qCount, qPrime, qMistake, qList, qProduct, qWho, qMistake, qRead],
  spicy:  [qProduct, qHcf, qCount, qPrime, qMistake, qProduct, qHcf, qWho, qList, qMistake]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the models */
const modelled = it => it.kind === "read" ? (it.level !== "spicy") : (it.kind === "pairs" || it.kind === "product") && (it.level === "sweet" || it.level === "mild");
function stepsOf(it){
  if(it.kind === "read") return it.level === "medium" ? ["The circles"] : ["The circles"].concat(it.order.map((p, i) => i === 0 ? "The big circles" : i === it.order.length - 1 ? "The dots in each" : "Inside each"));
  if(it.kind === "pairs") return it.ps.map(p => `${p[0]} rows`);
  if(it.kind === "product"){ let d = 0; (function dep(n, k){ d = Math.max(d, k); (n.kids || []).forEach(c => dep(c, k + 1)); })(tree(it.v), 0); return d >= 2 ? ["The number", "Split it", "Keep splitting"] : ["The number", "Split it"]; }
  return ["—"];
}
/* the factor circles (the tool's layout, in px) */
function pack(p, Rr, depth){
  if(p === 1) return { r:Rr * .7, pts:[[0, 0]] };
  if(p === 2){ const r = Rr * .5; return { r, pts:depth % 2 === 0 ? [[-Rr + r, 0], [Rr - r, 0]] : [[0, -Rr + r], [0, Rr - r]] }; }
  if(p === 7){ const r = Rr / 3, pts = [[0, 0]]; for(let k = 0; k < 6; k++){ const a = -Math.PI / 2 + k * Math.PI / 3; pts.push([2 * r * Math.cos(a), 2 * r * Math.sin(a)]); } return { r, pts }; }
  const s = Math.sin(Math.PI / p), r = Rr * s / (1 + s), d = Rr - r, pts = [];
  for(let k = 0; k < p; k++){ const a = -Math.PI / 2 + k * 2 * Math.PI / p; pts.push([d * Math.cos(a), d * Math.sin(a)]); }
  return { r, pts };
}
function layout(order, cx, cy, Rr){
  const circles = [], dots = [];
  const rec = (depth, x, y, r) => {
    if(depth === order.length) return;
    const p = order[depth];
    circles.push({ x, y, r, p, depth });
    const pk = pack(p, r, depth), cr = pk.r * (p === 2 ? .93 : .9);
    pk.pts.forEach(([dx, dy]) => { if(depth === order.length - 1) dots.push({ x:x + dx, y:y + dy, r:cr * .62 }); else rec(depth + 1, x + dx, y + dy, cr); });
  };
  rec(0, cx, cy, Rr);
  return { circles, dots };
}
function tree(n){ if(isPrime(n)) return { v:n }; const ps = pairs(n).filter(p => p[0] > 1); const [a, b] = ps[ps.length - 1]; return { v:n, kids:[tree(a), tree(b)] }; }
function draw(ctx, it, k, t){
  const { w, h, el, txt, pill } = ctx, fs = Math.max(16, Math.min(26, w / 28)), settled = it.settled;
  if(it.kind === "read"){
    const L = it.order.length, Rr = Math.min(w * .42, (h - 90) * .5), cx = w / 2, cy = 30 + (h - 30) / 2 + 6;
    const Ly = layout(it.order, cx, cy, Rr);
    const hiD = settled ? -1 : k - 1;                 // which level is being named
    Ly.circles.forEach(c => {
      const on = c.depth === hiD;
      el("circle", { cx:c.x, cy:c.y, r:c.r, fill:colOf(c.p), "fill-opacity":on ? .34 : .16, stroke:colOf(c.p), "stroke-width":on ? 4 : Math.max(1.2, Math.min(3, c.r * .05)) });
    });
    Ly.dots.forEach(d => el("circle", { cx:d.x, cy:d.y, r:d.r, fill:hiD === L - 1 ? "#0f172a" : "#1f2937", opacity:hiD >= 0 && hiD < L - 1 ? .7 : 1 }));
    /* the product, built one factor per step: "2 × 2 × 3 = ?" */
    const shown = settled ? L : Math.max(0, k);
    if(shown > 0){
      const parts = it.order.slice(0, shown).map(String).concat(shown < L ? ["…"] : []);
      pill(cx, 30, parts.join(` ${X} `) + (shown >= L ? ` = ${settled ? it.v : "?"}` : ""), fs, { color:"#0f172a", stroke:"#cbd5e1" });
    }
    if(hiD >= 0 && hiD < L){
      const lab = hiD === 0 ? `${it.order[0]} big circles` : hiD === L - 1 ? `${it.order[hiD]} dots in each` : `${it.order[hiD]} in each`;
      pill(cx, h - 22, lab, fs * .85, { color:colOf(it.order[hiD]), stroke:colOf(it.order[hiD]), sw:2.2, op:Math.min(1, t * 1.6) });
    }
    return;
  }
  if(it.kind === "pairs"){
    const kk = settled ? it.ps.length - 1 : k, [a, b] = it.ps[kk];
    const gap = Math.min((w - 80) / b, (h - 110) / a, 46), rad = gap * .32, x0 = w / 2 - (b - 1) * gap / 2, y0 = 70 + (h - 110 - (a - 1) * gap) / 2;
    for(let r = 0; r < a; r++) for(let c = 0; c < b; c++){
      const show = settled || t >= 1 || r < Math.ceil(a * t);
      el("circle", { cx:x0 + c * gap, cy:y0 + r * gap, r:rad, fill:"#43a047", opacity:show ? 1 : 0 });
    }
    el("rect", { x:x0 - gap / 2, y:y0 - gap / 2, width:b * gap, height:a * gap, rx:10, fill:"none", stroke:"#94a3b8", "stroke-width":1.6, "stroke-dasharray":"6 5" });
    for(let r = 0; r < a; r++) txt(x0 - gap * .5 - 16, y0 + r * gap, String(r + 1), fs * .62, "#64748b");
    pill(w / 2, 32, `${it.v} dots in ${a} rows: ${a} ${X} ${settled ? b : "?"}`, fs * .9, { color:"#166534", stroke:"#43a047", sw:2 });
    return;
  }
  if(it.kind === "product"){
    const T = tree(it.v); let leaves = 0, depth = 0;
    (function pos(n, d){ n.d = d; depth = Math.max(depth, d); if(!n.kids){ n.x = leaves++; return; } n.kids.forEach(c => pos(c, d + 1)); n.x = (n.kids[0].x + n.kids[1].x) / 2; })(T, 0);
    const colW = Math.min(110, (w - 80) / Math.max(1, leaves - 1)), rowH = Math.min(96, (h - 90) / Math.max(1, depth));
    const x0 = w / 2 - (leaves - 1) * colW / 2, P = n => [x0 + n.x * colW, 46 + n.d * rowH];
    const vis = n => settled || n.d === 0 || (n.d === 1 && k >= 1) || (n.d >= 2 && k >= 2);
    const op = n => settled || n.d === 0 ? 1 : n.d === 1 ? (k > 1 ? 1 : k === 1 ? t : 0) : (k === 2 ? t : k > 2 ? 1 : 0);
    (function drawN(n){
      const [x, y] = P(n);
      if(n.kids) n.kids.forEach(c => { if(!vis(c)) return; const [x2, y2] = P(c); el("line", { x1:x, y1:y + fs * .7, x2, y2:y2 - fs * .8, stroke:"#64748b", "stroke-width":2.2, opacity:op(c) }); drawN(c); });
      const prime = !n.kids, o = op(n);
      if(prime && n.d > 0){
        el("circle", { cx:x, cy:y, r:fs * .95, fill:"#fff", stroke:colOf(n.v), "stroke-width":3, opacity:o });
        txt(x, y, settled ? String(n.v) : "?", fs, settled ? "#15803d" : colOf(n.v), null, { "font-weight":900, opacity:o });
      } else txt(x, y, String(n.v), fs * (n.d === 0 ? 1.25 : 1), "#0f172a", null, { "font-weight":800, opacity:o });
    })(T);
    return;
  }
}

QuizFrame({
  tool:"factor-circles-student-quiz", title:"Products and Factors", mastery:"factors-and-products", topic:"number",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy"],
  levelSub:"Ten questions on factors, primes and products of primes. In a factor-circles picture, count the groups <b>from the outside in</b> and multiply. On Sweet and Mild the pictures on the right are models — press <b>Show me</b>. They never give you the answer.",
  buildPaper,
  cats:{ "fc-read":"Read the circles", "fc-pairs":"Factors and factor pairs", "fc-product":"Product of primes", "fc-prime":"Prime or composite", "fc-mistake":"Spot the mistake", "fc-who":"Who am I?", "fc-hcf":"HCF and LCM" },
  board:{
    show:it => modelled(it),
    tag:it => it.kind === "read" ? "Factor circles" : it.kind === "pairs" ? "Arrays" : "Factor tree",
    steps:stepsOf, dur:() => 900, draw
  },
  hint:it => it.kind === "product" ? `Use ${X} between the primes. ² and ³ work for index form.` : null
});
})();
