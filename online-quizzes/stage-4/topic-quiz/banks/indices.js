/* Indices — MA4-IND-C-01 — whole-topic quiz bank.
   Content statements: apply index notation to represent whole numbers as
   products of powers of prime numbers · examine cube roots and square roots ·
   use index notation to establish the index laws with positive-integer
   indices and the zero index.
   28 Dec 2026: every base is a number. The outcome says numerical bases;
   letters are MA5-IND-C-01 (Stage 5). HCF and LCM are not in the outcome's
   dot points, so e-hcf-lcm is only here for tasks that were set with it.
   The letter x is never a pronumeral here: in a typed answer an x between
   factors is read as a times sign (2 x 3^2). */
const C = window.MMTQCore;
const { ri, pick, shuffle, fmt, sup } = C;
const T = [];
const add = (level, id, label, gen, check) => T.push({ level, id, label, gen, check });
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const M = s => `<span class="m">${s}</span>`;
const pw = (b, e) => e === 1 ? `${b}` : `${b}${sup(e)}`;
const KEYS = ["^", "×"];
const PRIMES = [2, 3, 5, 7, 11, 13];
function factorise(n) { const f = {}; let d = 2; while (n > 1) { while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } d++; } return f; }
const fstr = f => Object.entries(f).map(([b, e]) => pw(b, e)).join(" × ");
const val = f => Object.entries(f).reduce((v, [b, e]) => v * Math.pow(+b, e), 1);

/* ================================ BASIC ================================ */
add("basic", "b-notation", "Write in index notation", () => {
  const b = ri(2, 12), e = ri(3, 7);
  return { prompt: `Write in index notation:<span class="big">${Array(e).fill(b).join(" × ")}</span>`, mode: "mono", kind: "power", factors: { [b]: e }, answerHTML: M(pw(b, e)), keys: KEYS, why: `${WORD[e][0].toUpperCase() + WORD[e].slice(1)} ${b}s are multiplied, so the base is ${b} and the index is ${e}.` };
}, q => { const n = /big">([\d ×]+)</.exec(q.prompt)[1].split(" × ").map(Number); return n.every(v => v === n[0]) && q.factors[n[0]] === n.length ? null : "notation"; });
add("basic", "b-words", "Base, index and exponent", () => {
  const b = ri(2, 12), e = pick([3, 4, 5, 6].filter(v => v !== b)), k = pick([0, 0, 1, 1, 2]);
  if (k === 0) return { prompt: `Which number is the <b>base</b> in ${M(pw(b, e))}?`, mode: "num", value: b, why: `The base is the number that is multiplied. ${pw(b, e)} is ${WORD[e]} ${b}s multiplied.` };
  if (k === 1) return { prompt: `Which number is the <b>${pick(["index", "exponent"])}</b> in ${M(pw(b, e))}?`, mode: "num", value: e, why: `The index (or exponent) counts how many are multiplied. ${pw(b, e)} is ${WORD[e]} ${b}s multiplied.` };
  const n = ri(4, 12), sq = Math.random() < 0.5, options = [`${n} squared`, `${n} cubed`, `${n} doubled`];
  return { prompt: `How do you say ${M(pw(n, sq ? 2 : 3))}?`, mode: "mc", options, correct: sq ? 0 : 1, why: sq ? `An index of 2 is “squared”: ${n} × ${n}, the tiles in a square.` : `An index of 3 is “cubed”: ${n} × ${n} × ${n}, the small cubes in a cube.` };
}, q => { const m = /(\d+)<sup>(\d+)/.exec(q.prompt); if (q.mode === "mc") return q.correct === +m[2] - 2 ? null : "words"; return (/base/.test(q.prompt) ? +m[1] : +m[2]) === q.value ? null : "words"; });
add("basic", "b-evaluate", "Evaluate a power", () => {
  let b, e; do { b = ri(2, 10); e = ri(2, 5); } while (Math.pow(b, e) > 10000 || (b === 10 && e > 4));
  return { prompt: `Evaluate ${M(pw(b, e))}.`, mode: "num", value: Math.pow(b, e), why: `${Array(e).fill(b).join(" × ")} = ${fmt(Math.pow(b, e))}` };
}, q => { const m = /(\d+)<sup>(\d+)/.exec(q.prompt); return Math.pow(+m[1], +m[2]) === q.value ? null : "power value"; });
add("basic", "b-roots", "Squares, square roots and cube roots", () => {
  const k = pick(["sq", "sq", "cube", "cube", "sqr"]);
  if (k === "sq") { const r = ri(2, 15); return { prompt: `Evaluate ${M(`√${r * r}`)}.`, mode: "num", value: r, why: `${r} × ${r} = ${r * r}, so √${r * r} = ${r}.` }; }
  if (k === "cube") { const r = ri(2, 10); return { prompt: `Evaluate ${M(`∛${fmt(r * r * r)}`)}.`, mode: "num", value: r, why: `${r} × ${r} × ${r} = ${r * r * r}, so ∛${r * r * r} = ${r}.` }; }
  const r = ri(11, 20); return { prompt: `Evaluate ${M(pw(r, 2))}.`, mode: "num", value: r * r, why: `${r} × ${r} = ${r * r}` };
}, q => { const m = /√(\d+)|∛([\d ]+)|(\d+)<sup>2/.exec(q.prompt); if (!m) return "parse"; if (m[1]) return Math.sqrt(+m[1]) === q.value ? null : "sqrt"; if (m[2]) return Math.round(Math.cbrt(+m[2].replace(/ /g, ""))) === q.value ? null : "cbrt"; return (+m[3]) ** 2 === q.value ? null : "sq"; });
add("basic", "b-prime-factors", "Prime factors", () => {
  let n, f; do { n = ri(12, 150); f = factorise(n); } while (Object.keys(f).length < 2 || Object.values(f).reduce((a, b) => a + b) < 3 || Object.keys(f).some(p => p > 13));
  return { prompt: `Write ${n} as a product of its prime factors.<span class="sub">Example: 12 = 2 × 2 × 3 (you can use index notation too).</span>`, mode: "mono", kind: "prime", factors: f, indexForm: false, keys: KEYS, answerHTML: M(fstr(f)), why: `Keep dividing by primes: ${n} = ${Object.entries(f).flatMap(([b, e]) => Array(e).fill(b)).join(" × ")}.` };
}, q => val(q.factors) === +/^Write (\d+)/.exec(q.prompt)[1] && Object.keys(q.factors).every(p => C.isPrime(+p)) ? null : "factors wrong");
add("basic", "b-multiply", "Index law: multiplying powers", () => {
  const b = ri(2, 9), m = ri(2, 8), n = ri(2, 8);
  return { prompt: `Simplify, leaving your answer in index form:<span class="big">${pw(b, m)} × ${pw(b, n)}</span>`, mode: "mono", kind: "power", factors: { [b]: m + n }, keys: KEYS, answerHTML: M(pw(b, m + n)), why: `${m} factors of ${b}, then ${n} more: add the indices. ${m} + ${n} = ${m + n}.` };
});
add("basic", "b-divide", "Index law: dividing powers", () => {
  const b = ri(2, 9), n = ri(2, 6), m = n + ri(1, 7);
  return { prompt: `Simplify, leaving your answer in index form:<span class="big">${pw(b, m)} ÷ ${pw(b, n)}</span>`, mode: "mono", kind: "power", factors: { [b]: m - n }, keys: KEYS, answerHTML: M(pw(b, m - n)), why: `${n} of the ${m} factors of ${b} ${n === 1 ? "is" : "are"} divided out: subtract the indices. ${m} − ${n} = ${m - n}.` };
});
add("basic", "b-zero", "The zero index", () => {
  const k = pick([0, 1, 2]);
  if (k === 0) { const b = ri(2, 99); return { prompt: `Evaluate ${M(pw(b, 0))}.`, mode: "num", value: 1, why: `Any number except 0, to the power of 0, is 1.` }; }
  if (k === 1) { const b = ri(2, 20), c = ri(2, 12); return { prompt: `Evaluate ${M(`${pw(b, 0)} + ${c}`)}.`, mode: "num", value: 1 + c, why: `${pw(b, 0)} = 1, so 1 + ${c} = ${1 + c}.` }; }
  const b = ri(2, 9), c = ri(2, 12); return { prompt: `Evaluate ${M(`${c} × ${pw(b, 0)}`)}.`, mode: "num", value: c, why: `${pw(b, 0)} = 1, so ${c} × 1 = ${c}.` };
});

/* =============================== EXPECTED ============================== */
add("expected", "e-prime-index", "Prime factorisation in index form", () => {
  let f, n;
  do {
    f = {}; const ps = shuffle(PRIMES.slice(0, 4)).slice(0, ri(2, 3));
    ps.forEach(p => f[p] = ri(1, p === 2 ? 5 : p === 3 ? 3 : 2));
    n = val(f);
  } while (n < 60 || n > 3000 || Object.values(f).every(e => e === 1));
  const sorted = Object.fromEntries(Object.entries(f).sort((a, b) => a[0] - b[0]));
  return { prompt: `Write ${fmt(n)} as a product of prime factors <b>in index notation</b>.`, mode: "mono", kind: "prime", factors: sorted, indexForm: true, keys: KEYS, answerHTML: M(`${fmt(n)} = ${fstr(sorted)}`), why: `A factor tree for ${fmt(n)} ends in the primes ${Object.entries(sorted).flatMap(([b, e]) => Array(e).fill(b)).join(", ")}. Group the repeats with indices.` };
}, q => val(q.factors) === +q.prompt.match(/Write ([\d ]+)/)[1].replace(/ /g, "") ? null : "value");
if (/[=,]e-hcf-lcm\b/.test(decodeURIComponent(location.search))) add("expected", "e-hcf-lcm", "HCF and LCM from prime factors", () => {
  let fa, fb, a, b;
  do {
    fa = {}; fb = {};
    [2, 3, 5, 7].forEach(p => { if (Math.random() < 0.7) fa[p] = ri(1, p === 2 ? 4 : 2); if (Math.random() < 0.7) fb[p] = ri(1, p === 2 ? 4 : 2); });
    a = val(fa); b = val(fb);
  } while (a === b || a < 12 || b < 12 || a > 600 || b > 600 || C.gcd(a, b) === 1 || C.gcd(a, b) === Math.min(a, b));
  const hcf = C.gcd(a, b), lcm = C.lcm(a, b);
  const askH = Math.random() < 0.5;
  return { prompt: `<span class="big" style="font-size:1.15em">${a} = ${fstr(fa)}<br>${b} = ${fstr(fb)}</span>Use the prime factors to find the <b>${askH ? "highest common factor (HCF)" : "lowest common multiple (LCM)"}</b> of ${a} and ${b}.`,
    mode: "num", value: askH ? hcf : lcm, why: askH ? `Take each prime they share, with the smaller index: HCF = ${hcf}.` : `Take every prime that appears, with the larger index: LCM = ${fmt(lcm)}.` };
}, q => { const [a, b] = [...q.prompt.matchAll(/(\d+) =/g)].map(m => +m[1]); return (q.why.startsWith("Take each") ? C.gcd(a, b) : C.lcm(a, b)) === q.value ? null : "hcf/lcm"; });
add("expected", "e-estimate-root", "Estimate a square or cube root", () => {
  const cube = Math.random() < 0.35;
  let n, lo;
  if (cube) { lo = ri(2, 9); n = ri(lo ** 3 + 1, (lo + 1) ** 3 - 1); }
  else { lo = ri(3, 14); n = ri(lo * lo + 1, (lo + 1) * (lo + 1) - 1); }
  const opts = shuffle([lo - 1, lo, lo + 1, lo + 2].filter(v => v >= 1).slice(0, 4));
  const options = opts.map(v => `between ${v} and ${v + 1}`);
  return { prompt: `${M(`${cube ? "∛" : "√"}${n}`)} lies between which two consecutive whole numbers?`, mode: "mc", options, correct: opts.indexOf(lo),
    why: cube ? `${lo}³ = ${lo ** 3} and ${lo + 1}³ = ${(lo + 1) ** 3}, and ${n} is between them.` : `${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) ** 2}, and ${n} is between them.` };
});
/* 29 Dec 2026: the dot points that had no questions */
const dc = v => String(+v.toFixed(4)), notSq = (a, b) => { let n; do { n = ri(a, b); } while (Number.isInteger(Math.sqrt(n))); return n; };
add("expected", "e-root-decimal", "A square root to one decimal place", () => {
  let n, lo, hi, L, H; do { n = notSq(11, 150); lo = Math.floor(Math.sqrt(n) * 10 + 1e-9) / 10; hi = +(lo + 0.1).toFixed(1); L = lo * lo; H = hi * hi; } while (Number.isInteger(lo) || Number.isInteger(hi) || Math.abs(n - L - (H - n)) < 0.25);
  const v = n - L < H - n ? lo : hi;
  return { prompt: `${M(`${lo}${sup(2)} = ${dc(L)}`)} and ${M(`${hi}${sup(2)} = ${dc(H)}`)}. What is ${M(`√${n}`)} to <b>one decimal place</b>?`, mode: "num", value: v, why: `${dc(L)} is ${dc(n - L)} away from ${n}, and ${dc(H)} is ${dc(H - n)} away. So ${v} is nearer.` };
}, q => q.value === +Math.sqrt(+/√(\d+)/.exec(q.prompt)[1]).toFixed(1) ? null : "one decimal place");
add("expected", "e-exact", "Exact or approximate roots", () => {
  if (Math.random() < 0.5) { const n = notSq(5, 90), v = Math.sqrt(n), opts = shuffle([`√${n} cm`, `${v.toFixed(2)} cm`, `${n % 2 ? dc(n / 2) : n / 2} cm`, `${n % 4 ? dc(n / 4) : n / 4} cm`]);
    return { prompt: `A square has an area of ${n} cm². Which one is the <b>exact</b> length of its side?`, mode: "mc", options: opts, correct: opts.indexOf(`√${n} cm`), why: `The side is the number that is squared to make ${n}, and that is √${n}. The decimal ${v.toFixed(2)} was rounded: its square is ${dc((+v.toFixed(2)) ** 2)}.` }; }
  const yes = Math.random() < 0.4, r = ri(4, 12), n = yes ? r * r : notSq(5, 150), s = yes ? String(r) : Math.sqrt(n).toFixed(2);
  return { prompt: `True or false? This is exact, not rounded.<span class="big">√${n} = ${s}</span>`, mode: "tf", truth: yes, why: yes ? `${r} × ${r} = ${n}, so nothing was rounded.` : `${s} × ${s} = ${dc((+s) ** 2)}, not ${n}. It was rounded, so write √${n} ≈ ${s}.` };
}, q => { const m = /√(\d+) = ([\d.]+)/.exec(q.prompt); return m ? (Math.abs(m[2] * m[2] - m[1]) < 1e-9) === q.truth ? null : "exact" : q.options[q.correct] === `√${/of (\d+)/.exec(q.prompt)[1]} cm` && new Set(q.options).size === 4 ? null : "side"; });
add("expected", "e-product", "The square and the square root of a product", () => {
  let a, b; do { a = ri(2, 10); b = ri(2, 12); } while (a >= b || a * b > 40);
  const p = a * b, k = pick([0, 1, 2]);
  if (k === 0) return { prompt: `Evaluate ${M(`(${a} × ${b})${sup(2)}`)}.`, mode: "num", value: p * p, why: `The index belongs to the whole bracket: ${a}² × ${b}² = ${a * a} × ${b * b} = ${fmt(p * p)}. Or ${p}² = ${fmt(p * p)}.` };
  if (k === 1) return { prompt: `Evaluate ${M(`√(${a * a} × ${b * b})`)}.`, mode: "num", value: p, why: `Take the root of each number: √${a * a} × √${b * b} = ${a} × ${b} = ${p}.` };
  return { prompt: `${M(`${fmt(p * p)} = ${a * a} × ${b * b}`)}. Use this to find ${M(`√${fmt(p * p)}`)}.`, mode: "num", value: p, why: `√${a * a} × √${b * b} = ${a} × ${b} = ${p}. Check: ${p} × ${p} = ${fmt(p * p)}.` };
}, q => { const t = q.prompt.replace(/ (?=\d{3})/g, ""); let m = /\((\d+) × (\d+)\)<sup>/.exec(t); if (m) return (m[1] * m[2]) ** 2 === q.value ? null : "square"; m = /√\((\d+) × (\d+)\)/.exec(t); if (m) return Math.sqrt(m[1] * m[2]) === q.value ? null : "root"; m = /(\d+) = (\d+) × (\d+)/.exec(t); return +m[1] === m[2] * m[3] && q.value ** 2 === +m[1] ? null : "use"; });
add("expected", "e-join", "Which powers can be joined?", () => {
  const pp = v => { for (let b = 2; b * b <= v; b++) for (let x = b * b; x <= v; x *= b) if (x === v) return true; return false; };
  let b, c, n, m; do { [b, c] = shuffle([2, 3, 5]).slice(0, 2); n = ri(2, 4); m = ri(2, 4); } while (n === m || pp(b ** n * c ** m) || pp(b ** n + b ** m));
  const yes = `${pw(b, n)} × ${pw(b, m)}`, options = shuffle([yes, `${pw(b, n)} × ${pw(c, m)}`, `${pw(b, n)} + ${pw(b, m)}`]);
  return { prompt: "Which one can be written as a single power, with one base and one index?", mode: "mc", options, correct: options.indexOf(yes), why: `Same base, and multiplied: ${yes} = ${pw(b, n + m)}. The others are worth ${b ** n * c ** m} (different bases) and ${b ** n + b ** m} (added), and neither is a single power.` };
});
add("expected", "e-order-ops", "Order of operations with indices and roots", () => {
  const k = pick([0, 1, 2, 3, 4, 5, 5]);
  if (k === 5) { const r = ri(4, 12), a = ri(3, r * r - 3), m = ri(2, 6), t = Math.random() < 0.5 ? `√(${r * r - a} + ${a}) × ${m}` : `√(${r * r + a} − ${a}) × ${m}`; return { prompt: `Evaluate ${M(t)}.`, mode: "num", value: r * m, why: `Everything in the brackets is under the root, so work it out first: √${r * r} = ${r}. Then ${r} × ${m} = ${r * m}.` }; }
  if (k === 0) { const a = ri(2, 5), b = ri(2, 9), c = ri(2, 6); return { prompt: `Evaluate ${M(`${pw(a, 3)} + ${b} × ${pw(c, 2)}`)}.`, mode: "num", value: a ** 3 + b * c * c, why: `Indices first: ${a ** 3} + ${b} × ${c * c} = ${a ** 3} + ${b * c * c} = ${a ** 3 + b * c * c}.` }; }
  if (k === 1) { const r = ri(4, 12), a = ri(2, 4), b = ri(2, 3); return { prompt: `Evaluate ${M(`√${r * r} − ${pw(a, 2)} × ${b}`)}.`, mode: "num", value: r - a * a * b, why: `√${r * r} = ${r} and ${a}² = ${a * a}. Then ${r} − ${a * a} × ${b} = ${r} − ${a * a * b} = ${fmt(r - a * a * b)}.` }; }
  if (k === 2) { const a = ri(2, 6), b = ri(1, 5), r = ri(2, 5); return { prompt: `Evaluate ${M(`(${a} + ${b})${sup(2)} − ∛${r ** 3}`)}.`, mode: "num", value: (a + b) ** 2 - r, why: `Brackets first: ${a + b}² = ${(a + b) ** 2}. ∛${r ** 3} = ${r}. So ${(a + b) ** 2} − ${r} = ${(a + b) ** 2 - r}.` }; }
  if (k === 3) { const a = ri(2, 5), r = ri(2, 10); return { prompt: `Evaluate ${M(`${pw(a, 2)} × √${r * r} + ${pw(2, 3)}`)}.`, mode: "num", value: a * a * r + 8, why: `${a * a} × ${r} + 8 = ${a * a * r} + 8 = ${a * a * r + 8}.` }; }
  const b = ri(2, 5), n = ri(2, 4), d = ri(2, 4); return { prompt: `Evaluate ${M(`${pw(b, n + d)} ÷ ${pw(b, d)} + ${pw(b, 0)}`)}.`, mode: "num", value: b ** n + 1, why: `${pw(b, n + d)} ÷ ${pw(b, d)} = ${pw(b, n)} = ${b ** n}, and ${pw(b, 0)} = 1. So ${b ** n} + 1 = ${b ** n + 1}.` };
});
add("expected", "e-power-power", "Index law: power of a power", () => {
  const m = ri(2, 6), n = ri(2, 5), b = ri(2, 12);
  return { prompt: `Simplify, leaving your answer in index form:<span class="big">(${pw(b, m)})${sup(n)}</span>`, mode: "mono", kind: "power", factors: { [b]: m * n }, keys: KEYS, answerHTML: M(pw(b, m * n)), why: `${n} groups of ${m} factors of ${b}: multiply the indices. ${m} × ${n} = ${m * n}.` };
});
/* the ids e-alg-multiply, e-alg-divide and e-zero-alg are from when these had letters in them: they stay the same so that tasks already set still open */
const two = () => { const [p, q] = shuffle([2, 3, 5, 7]).slice(0, 2).sort((x, y) => x - y); return [p, q]; };
add("expected", "e-alg-multiply", "Index laws with two different bases", () => {
  const [p, q] = two(), a = ri(2, 6), b = ri(1, 5), c = ri(1, 5), d = ri(1, 4);
  if (Math.random() < 0.55) return { prompt: `Simplify, leaving your answer in index form:<span class="big">${pw(p, a)} × ${pw(q, b)} × ${pw(p, c)} × ${pw(q, d)}</span>`, mode: "mono", kind: "prime", indexForm: true, factors: { [p]: a + c, [q]: b + d }, keys: KEYS, answerHTML: M(`${pw(p, a + c)} × ${pw(q, b + d)}`), why: `Join the ${p}s: the index is ${a} + ${c} = ${a + c}. Join the ${q}s: the index is ${b} + ${d} = ${b + d}.` };
  return { prompt: `Simplify, leaving your answer in index form:<span class="big">${pw(p, a)} × ${pw(q, b)} × ${pw(p, c)}</span>`, mode: "mono", kind: "prime", indexForm: true, factors: { [p]: a + c, [q]: b }, keys: KEYS, answerHTML: M(`${pw(p, a + c)} × ${pw(q, b)}`), why: `Only the ${p}s can be joined: the index is ${a} + ${c} = ${a + c}. The ${q} has a different base, so it stays.` };
});
add("expected", "e-alg-divide", "Use index laws, then evaluate", () => {
  const b = pick([2, 3, 4, 5, 10]), top = { 2: 6, 3: 4, 4: 3, 5: 3, 10: 4 }[b], r = ri(1, top), k = pick([0, 1, 2]);
  if (k === 0) { const n = ri(4, 9); return { prompt: `Evaluate:<span class="big">${pw(b, n + r)} ÷ ${pw(b, n)}</span>`, mode: "num", value: b ** r, why: `${n + r} − ${n} = ${r}, ${r === 1 ? `so one ${b} is left` : `and ${pw(b, r)} = ${fmt(b ** r)}`}.` }; }
  if (k === 1) { const m = ri(2, 6), n = ri(2, 6); return { prompt: `Evaluate:<span class="big">${pw(b, m)} × ${pw(b, n + r)} ÷ ${pw(b, m + n)}</span>`, mode: "num", value: b ** r, why: `${m} + ${n + r} − ${m + n} = ${r}, ${r === 1 ? `so one ${b} is left` : `and ${pw(b, r)} = ${fmt(b ** r)}`}.` }; }
  const m = ri(2, 4), n = ri(2, 3), c = m * n - r; if (c < 1) return { prompt: `Evaluate:<span class="big">(${pw(b, m)})${sup(n)} ÷ ${pw(b, m * n - 1)}</span>`, mode: "num", value: b, why: `(${pw(b, m)})${sup(n)} = ${pw(b, m * n)}, and ${m * n} − ${m * n - 1} = 1, so it is ${b}.` };
  return { prompt: `Evaluate:<span class="big">(${pw(b, m)})${sup(n)} ÷ ${pw(b, c)}</span>`, mode: "num", value: b ** r, why: `(${pw(b, m)})${sup(n)} = ${pw(b, m * n)}, and ${m * n} − ${c} = ${r}${r === 1 ? `, so it is ${b}` : `. ${pw(b, r)} = ${fmt(b ** r)}`}.` };
});
add("expected", "e-mixed-laws", "Use several index laws", () => {
  const l = ri(2, 12), k = pick([0, 1, 2]), ask = "Simplify, leaving your answer in index form:", mono = f => ({ mode: "mono", kind: "power", factors: { [l]: f }, keys: KEYS, answerHTML: M(pw(l, f)) });
  if (k === 0) { const a = ri(2, 7), b = ri(2, 7), c = ri(1, a + b - 2); return { prompt: `${ask}<span class="big">${pw(l, a)} × ${pw(l, b)} ÷ ${pw(l, c)}</span>`, ...mono(a + b - c), why: `${a} + ${b} − ${c} = ${a + b - c}` }; }
  if (k === 1) { const a = ri(2, 4), n = ri(2, 3), b = ri(1, 5); return { prompt: `${ask}<span class="big">(${pw(l, a)})${sup(n)} × ${pw(l, b)}</span>`, ...mono(a * n + b), why: `(${pw(l, a)})${sup(n)} = ${pw(l, a * n)}, then ${a * n} + ${b} = ${a * n + b}.` }; }
  const a = ri(2, 5), n = ri(2, 3), c = ri(1, a * n - 2);
  return { prompt: `${ask}<span class="big">(${pw(l, a)})${sup(n)} ÷ ${pw(l, c)}</span>`, ...mono(a * n - c), why: `(${pw(l, a)})${sup(n)} = ${pw(l, a * n)}, then ${a * n} − ${c} = ${a * n - c}.` };
});
add("expected", "e-zero-alg", "The zero index: what does it belong to?", () => {
  const k = pick([0, 1, 2]), c = ri(2, 9), l = pick([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== c));
  if (k === 0) return { prompt: `Evaluate ${M(`${c} × ${pw(l, 0)}`)}.`, mode: "num", value: c, why: `Only the ${l} has the index 0: ${c} × 1 = ${c}.` };
  if (k === 1) { const d = ri(2, 9); return { prompt: `Evaluate ${M(`(${c} × ${l})${sup(0)} + ${d}`)}.`, mode: "num", value: 1 + d, why: `The index 0 belongs to everything in the brackets, so they are worth 1. 1 + ${d} = ${1 + d}.` }; }
  const a = ri(3, 8); return { prompt: `Evaluate ${M(`${c} × ${pw(l, a)} ÷ ${pw(l, a)}`)}.`, mode: "num", value: c, why: `${pw(l, a)} ÷ ${pw(l, a)} = ${pw(l, 0)} = 1, so ${c} × 1 = ${c}.` };
});
add("expected", "e-true-false", "Index laws: true or false?", () => {
  const l = pick([2, 3, 4, 5, 6, 7, 10]), a = ri(2, 6), b = ri(3, 5);
  const items = [
    [`${pw(l, a)} × ${pw(l, b)} = ${pw(l, a * b)}`, a * b === a + b, `${a} factors and ${b} factors is ${a + b} factors of ${l}: add the indices, so ${pw(l, a + b)}.`],
    [`${pw(l, a)} × ${pw(l, b)} = ${pw(l, a + b)}`, true, `Add the indices when multiplying: ${a} + ${b} = ${a + b}.`],
    [`(${pw(l, a)})${sup(b)} = ${pw(l, a + b)}`, a + b === a * b, `${b} groups of ${a} factors of ${l}: multiply the indices, so ${pw(l, a * b)}.`],
    [`${pw(l, a + b)} ÷ ${pw(l, b)} = ${pw(l, a)}`, true, `Subtract the indices: ${a + b} − ${b} = ${a}.`],
    [`${pw(7, 0)} = 0`, false, `Any number except 0, to the power of 0, is 1.`],
    [`${pw(2, 3)} × ${pw(3, 2)} = ${pw(6, 5)}`, false, `The bases are different, so the index laws do not apply: 8 × 9 = 72, not 6⁵.`],
    [`${pw(2, 3)} = 6`, false, `2³ = 2 × 2 × 2 = 8. The index isn’t multiplied by the base.`],
    [`√${a * a} + √${b * b} = √${a * a + b * b}`, false, `√${a * a} + √${b * b} = ${a} + ${b} = ${a + b}, but √${a * a + b * b} is not ${a + b}.`]
  ];
  const [s, t, why] = pick(items);
  return { prompt: `True or false?<span class="big">${s}</span>`, mode: "tf", truth: t, why };
});

MMTQ.run({
  id: "indices", title: "Indices", outcome: "MA4-IND-C-01",
  toolId: "indices-quiz", tool: "indices-student-quiz", mastery: "indices",
  levels: {
    basic: { sub: "Index notation and its words, powers, square and cube roots, prime factors, multiplying and dividing powers, the zero index." },
    expected: { sub: "Prime factors in index form, estimating roots, exact and approximate roots, order of operations, and using several index laws together." }
  },
  related: [
    { href: "/online-quizzes/stage-4/number/factor-circles.html", label: "Factor Circles", small: "Focused quiz" }
  ],
  types: T
});
