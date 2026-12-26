/*
  Mills Maths Tools — Stage 5 Question Bank: Polynomials
  -------------------------------------------------------
  question-banks/stage-5/polynomials/index.js

  NSW Mathematics K–10 (2022), Stage 5, MA5-POL-P-01 (Path):
    recognises, describes, manipulates and graphs polynomials, and applies
    the factor and remainder theorems to solve problems.

  Content:
    - vocabulary: degree, leading term and coefficient, constant term, monic
    - P(x) notation: evaluate, substitute expressions
    - add, subtract and multiply polynomials
    - division by (x − a): P(x) = (x − a)Q(x) + R, set out as long division
    - the remainder theorem and the factor theorem, including finding an
      unknown coefficient
    - factorise cubics and solve P(x) = 0
    - graphs from factored form: intercepts, double roots (touching),
      end behaviour, matching equations to graphs
    - (2026-12-25) what a polynomial is, dividend = divisor × quotient +
      remainder in numbers and in x, division by (2x − 1), the greatest number
      of zeroes, zeroes and roots, single, double and triple roots, quartics,
      and the graphs of −P(x), P(−x), P(x) + c and kP(x)

  Every division is done with exact integer synthetic division, and every
  factorisation is re-expanded from its roots.
*/

import {
  SPACE_SIZES, randInt, choice, shuffle, makeQuestion, generateFromRegistry
} from "../../_shared/bank-helpers.js";
import { num, MINUS, poly, lin, fromRoots, evalPoly, joinTerms } from "../../_shared/algebra-helpers.js";

const TOPIC = "Polynomials";

const TYPE_LIST = [
  { id: "is-it-a-polynomial", label: "Is it a polynomial?" },
  { id: "polynomial-vocabulary", label: "Degree, leading coefficient, constant term" },
  { id: "evaluate-polynomial", label: "Evaluate P(a)" },
  { id: "add-subtract-polynomials", label: "Add and subtract polynomials" },
  { id: "multiply-polynomials", label: "Multiply polynomials" },
  { id: "divide-polynomial", label: "Divide a polynomial by (x − a)" },
  { id: "parts-of-a-division", label: "Dividend, divisor, quotient and remainder" },
  { id: "divide-by-ax-b", label: "Divide a polynomial by (2x − 1)" },
  { id: "remainder-theorem", label: "The remainder theorem" },
  { id: "factor-theorem", label: "The factor theorem" },
  { id: "find-unknown-coefficient", label: "Find an unknown coefficient" },
  { id: "factorise-cubic", label: "Factorise a cubic" },
  { id: "solve-cubic", label: "Solve a cubic equation" },
  { id: "factorise-quartic", label: "Factorise a quartic" },
  { id: "solve-quartic", label: "Solve a quartic equation" },
  { id: "number-of-zeroes", label: "How many zeroes can it have?" },
  { id: "zeroes-and-roots", label: "Zeroes, roots and factors" },
  { id: "polynomial-graph-features", label: "Graphs from factored form" },
  { id: "which-polynomial-graph", label: "Match a polynomial to its graph (A–D)" },
  { id: "root-multiplicity", label: "Single, double and triple roots" },
  { id: "end-behaviour", label: "The two ends of the graph" },
  { id: "sketch-by-factorising", label: "Factorise, then sketch" },
  { id: "polynomial-from-graph", label: "Find a polynomial's equation from its graph" },
  { id: "polynomial-from-touching-graph", label: "Find the equation of a graph that touches the axis" },
  { id: "zeroes-after-change", label: "The zeroes of −P(x), P(−x) and kP(x)" },
  { id: "which-changed-polynomial", label: "Which graph is y = −P(x)?" },
  { id: "sketch-changed-polynomial", label: "Sketch −P(x), P(−x), P(x) + c or kP(x)" }
];

const q = spec => makeQuestion(TOPIC, { ...spec, tags: ["stage5", "polynomials", ...(spec.tags || [])] });
const plane = config => ({ engine: "plane-engine", config });
const nz = (lo, hi) => { let v; do { v = randInt(lo, hi); } while (v === 0); return v; };
const P = c => poly(c);
const fac = r => (r === 0 ? "x" : `(x ${r > 0 ? MINUS : "+"} ${Math.abs(r)})`);
const LETTERS = ["A", "B", "C", "D"];
const paren = v => (v < 0 ? `(${num(v)})` : num(v));

/* Synthetic division of coeffs (highest first) by (x − a). */
export function synth(coeffs, a) {
  const out = [];
  let acc = 0;
  coeffs.forEach(c => { acc = acc * a + c; out.push(acc); });
  const R = out.pop();
  return { quotient: out, remainder: R };
}

/* The order factors are written in: x first, then x − 3, x − 1, x + 2. */
const byFactor = (x, y) => (x === 0 ? -1 : y === 0 ? 1 : y - x);

/* Factored form from roots with multiplicity, grouped: (x − 1)²(x + 2). */
function factored(a, roots) {
  const counts = {};
  roots.forEach(r => { counts[r] = (counts[r] || 0) + 1; });
  const body = Object.keys(counts).map(Number).sort(byFactor).map(r => `${fac(r)}${counts[r] === 2 ? "²" : counts[r] === 3 ? "³" : ""}`).join("");
  return `${a === 1 ? "" : a === -1 ? MINUS : num(a)}${body}`;
}

function randomPoly(deg) {
  const c = [nz(-4, 5)];
  for (let i = 0; i < deg; i++) c.push(randInt(-9, 9));
  return c;
}

function polynomialVocabularyQuestion() {
  const deg = randInt(2, 5);
  const c = randomPoly(deg);
  if (Math.random() < 0.3) c[0] = 1;
  // present the terms in a jumbled order so the leading term is not first
  const n = c.length - 1;
  const terms = c.map((k, i) => ({ k, e: n - i })).filter(t => t.k !== 0);
  const jumbled = shuffle(terms);
  const txt = jumbled.map((t, i) => {
    const m = poly([t.k, ...Array(t.e).fill(0)]);
    if (i === 0) return m;
    return m.startsWith(MINUS) ? ` ${MINUS} ${m.slice(1)}` : ` + ${m}`;
  }).join("");
  const constant = c[n];
  return q({
    type: "polynomial-vocabulary", marks: 3,
    prompt: `For P(x) = ${txt}, state:`,
    subparts: [
      { label: "(a)", prompt: "the degree", marks: 1, answer: String(deg), working: ["The highest power of x."] },
      { label: "(b)", prompt: "the leading coefficient", marks: 1, answer: num(c[0]), working: [`The coefficient of x${["", "", "²", "³", "⁴", "⁵"][deg]}.`] },
      { label: "(c)", prompt: "the constant term, and whether P(x) is monic", marks: 1, answer: `${num(constant)}; ${c[0] === 1 ? "monic" : "not monic"}`, working: ["Monic means the leading coefficient is 1."] }
    ],
    answer: `(a) ${deg}; (b) ${num(c[0])}; (c) ${num(constant)}, ${c[0] === 1 ? "monic" : "not monic"}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["vocabulary"]
  });
}

function evaluatePolynomialQuestion() {
  const c = randomPoly(randInt(2, 3));
  const a = randInt(-3, 3);
  const v = evalPoly(c, a);
  if (Math.random() < 0.3) {
    const b = randInt(-3, 3);
    return q({
      type: "evaluate-polynomial", marks: 2,
      prompt: `If P(x) = ${P(c)}, find P(${num(a)}) + P(${num(b)}).`,
      answer: num(v + evalPoly(c, b)),
      working: [`P(${num(a)}) = ${num(v)}`, `P(${num(b)}) = ${num(evalPoly(c, b))}`, `Sum = ${num(v + evalPoly(c, b))}`],
      space: SPACE_SIZES.MEDIUM,
      mcDistractors: [num(evalPoly(c, a + b)), num(v - evalPoly(c, b))],
      tags: ["evaluate"]
    });
  }
  const n = c.length - 1;
  return q({
    type: "evaluate-polynomial", marks: 1,
    prompt: `If P(x) = ${P(c)}, find P(${num(a)}).`,
    answer: num(v),
    working: [`P(${num(a)}) = ${P(c).replace(/x/g, `(${num(a)})`)}`, `= ${num(v)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [num(evalPoly(c, -a)), num(v + 2), num(evalPoly(c.map((k, i) => (i === c.length - 1 ? -k : k)), a))],
    tags: ["evaluate"]
  });
}

function addSubtractPolynomialsQuestion() {
  const A = randomPoly(3); const B = randomPoly(2);
  const op = choice(["+", "−"]);
  const Bp = [0, ...B];
  const R = A.map((k, i) => (op === "+" ? k + Bp[i] : k - Bp[i]));
  const wrong = A.map((k, i) => (op === "+" ? k - Bp[i] : k + Bp[i]));
  const wrong2 = A.map((k, i) => (i === 1 && op === "−" ? k - Bp[i] : i > 1 && op === "−" ? k + Bp[i] : k + Bp[i]));
  return q({
    type: "add-subtract-polynomials", marks: 2,
    prompt: `If P(x) = ${P(A)} and Q(x) = ${P(B)}, find P(x) ${op} Q(x).`,
    answer: P(R),
    working: [`(${P(A)}) ${op} (${P(B)})`, "Collect like terms.", P(R)],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [P(wrong), P(wrong2)],
    tags: ["add", "subtract"]
  });
}

function multiplyPolynomialsQuestion() {
  const a = nz(-5, 5); const B = [nz(-3, 3), randInt(-6, 6), randInt(-6, 6)];
  if (B[2] === 0) return multiplyPolynomialsQuestion();
  // (x + a)(B)
  const R = [B[0], B[1] + a * B[0], B[2] + a * B[1], a * B[2]];
  return q({
    type: "multiply-polynomials", marks: 2,
    prompt: `Expand and simplify (x ${a < 0 ? MINUS : "+"} ${Math.abs(a)})(${P(B)}).`,
    answer: P(R),
    working: [`x(${P(B)}) ${a < 0 ? MINUS : "+"} ${Math.abs(a)}(${P(B)})`, joinTerms([P([B[0], B[1], B[2], 0]), P([a * B[0], a * B[1], a * B[2]])]), P(R)],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [P([B[0], B[1] + a, B[2] + a, a * B[2]]), P([B[0], B[1] - a * B[0], B[2] - a * B[1], -a * B[2]])],
    tags: ["multiply"]
  });
}

function divisionSetup(allowRem = true) {
  const deg = choice([2, 3, 3]);
  const c = randomPoly(deg); c[0] = choice([1, 1, 2]);
  const a = nz(-3, 3);
  const { quotient, remainder } = synth(c, a);
  if (!allowRem && remainder !== 0) return divisionSetup(false);
  return { c, a, quotient, remainder };
}

function dividePolynomialQuestion() {
  const { c, a, quotient, remainder } = divisionSetup();
  const divisor = fac(a);
  return q({
    type: "divide-polynomial", marks: 3,
    prompt: `Divide P(x) = ${P(c)} by ${divisor}. Write P(x) in the form ${divisor}Q(x) + R.`,
    answer: `Q(x) = ${P(quotient)}, R = ${num(remainder)}: P(x) = ${divisor}(${P(quotient)})${remainder === 0 ? "" : ` ${remainder < 0 ? MINUS : "+"} ${Math.abs(remainder)}`}`,
    working: [
      ...quotient.map((k, i) => {
        const e = quotient.length - 1 - i;
        return `${poly([k, ...Array(e).fill(0)])} × ${divisor} then subtract`;
      }),
      `Quotient ${P(quotient)}, remainder ${num(remainder)}`,
      `Check: P(${num(a)}) = ${num(evalPoly(c, a))} = R`
    ],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [
      `Q(x) = ${P(synth(c, -a).quotient)}, R = ${num(synth(c, -a).remainder)}: P(x) = ${divisor}(${P(synth(c, -a).quotient)})${synth(c, -a).remainder === 0 ? "" : ` ${synth(c, -a).remainder < 0 ? MINUS : "+"} ${Math.abs(synth(c, -a).remainder)}`}`
    ],
    tags: ["division"]
  });
}

function remainderTheoremQuestion() {
  const { c, a, remainder } = divisionSetup();
  return q({
    type: "remainder-theorem", marks: 2,
    prompt: `Use the remainder theorem to find the remainder when ${P(c)} is divided by ${fac(a)}.`,
    answer: num(remainder),
    working: [`R = P(${num(a)})`, `= ${num(remainder)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [num(evalPoly(c, -a)), num(evalPoly(c, 0)), num(remainder + 2 * a)],
    tags: ["remainder theorem"]
  });
}

function factorTheoremQuestion() {
  const isFactor = Math.random() < 0.65;
  const roots = [nz(-3, 3), randInt(-4, 4), randInt(-4, 4)];
  const c = fromRoots(1, roots);
  const a = isFactor ? roots[0] : (() => { let t; do { t = nz(-4, 4); } while (roots.includes(t)); return t; })();
  const v = evalPoly(c, a);
  return q({
    type: "factor-theorem", marks: 2,
    prompt: `Use the factor theorem to decide whether ${fac(a)} is a factor of P(x) = ${P(c)}.`,
    answer: v === 0 ? `Yes: P(${num(a)}) = 0, so ${fac(a)} is a factor.` : `No: P(${num(a)}) = ${num(v)} ≠ 0.`,
    working: [`P(${num(a)}) = ${num(v)}`],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["factor theorem"]
  });
}

function findUnknownCoefficientQuestion() {
  const v = choice(["factor", "remainder"]);
  const a = nz(-3, 3);
  const b = randInt(-5, 5); const d = randInt(-9, 9);
  // P(x) = x³ + b x² + k x + d; need P(a) = R
  const kTrue = nz(-8, 8);
  const R = v === "factor" ? 0 : evalPoly([1, b, kTrue, d], a);
  // solve: a³ + b a² + k a + d = R → k = (R − a³ − b a² − d)/a
  const k = (R - a ** 3 - b * a * a - d) / a;
  if (!Number.isInteger(k)) return findUnknownCoefficientQuestion();
  const shown = `x³ ${b < 0 ? MINUS : "+"} ${Math.abs(b)}x² + kx ${d < 0 ? MINUS : "+"} ${Math.abs(d)}`.replace(/ \+ 0x²| − 0x²/, "").replace(/ [+−] 0$/, "");
  return q({
    type: "find-unknown-coefficient", marks: 2,
    prompt: v === "factor" ? `${fac(a)} is a factor of P(x) = ${shown}. Find the value of k.` : `When P(x) = ${shown} is divided by ${fac(a)}, the remainder is ${num(R)}. Find k.`,
    answer: `k = ${num(k)}`,
    working: [`P(${num(a)}) = ${num(R)}`, `${num(a ** 3)} ${b * a * a < 0 ? MINUS : "+"} ${Math.abs(b * a * a)} ${a < 0 ? MINUS : "+"} ${Math.abs(a) === 1 ? "" : Math.abs(a)}k ${d < 0 ? MINUS : "+"} ${Math.abs(d)} = ${num(R)}`, `${a === 1 ? "" : a === -1 ? MINUS : num(a)}k = ${num(R - a ** 3 - b * a * a - d)}`, `k = ${num(k)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`k = ${num(-k)}`, `k = ${num((R + a ** 3 + b * a * a + d) / a)}`].filter(s => !s.includes(".")),
    tags: ["factor theorem", "remainder theorem"]
  });
}

function cubicRoots() {
  const roots = [nz(-3, 3), randInt(-4, 4), randInt(-5, 5)];
  if (new Set(roots).size < 3) return cubicRoots();
  return roots;
}

function factoriseCubicQuestion() {
  const roots = cubicRoots(); const c = fromRoots(1, roots);
  const given = Math.random() < 0.5;
  const sorted = [...roots].sort(byFactor);
  const ans = `P(x) = ${sorted.map(fac).join("")}`;
  const Qd = synth(c, roots[0]).quotient;
  return q({
    type: "factorise-cubic", marks: 3,
    prompt: given ? `Show that ${fac(roots[0])} is a factor of P(x) = ${P(c)}, and hence factorise P(x) fully.` : `Factorise P(x) = ${P(c)} fully.`,
    answer: ans,
    working: !given && c[3] === 0 ? [`Every term has an x: P(x) = x(${P(c.slice(0, 3))})`, "Factorise the quadratic.", ans] : [
      given ? `P(${num(roots[0])}) = 0, so ${fac(roots[0])} is a factor.` : `Test factors of ${num(c[3])}: P(${num(roots[0])}) = 0, so ${fac(roots[0])} is a factor.`,
      `Divide: P(x) = ${fac(roots[0])}(${P(Qd)})`,
      `${P(Qd)} = ${roots.slice(1).sort(byFactor).map(fac).join("")}`,
      ans
    ],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [`P(x) = ${sorted.map(r => -r).sort(byFactor).map(fac).join("")}`, `P(x) = ${fac(roots[0])}(${P(Qd.map((k, i) => (i === 1 ? -k : k)))})`],
    tags: ["factorise", "cubic"]
  });
}

function solveCubicQuestion() {
  const v = choice(["factored", "factored", "full"]);
  if (v === "factored") {
    const a = choice([1, 2]); const roots = cubicRoots().slice(0, 2); const lin = [a, nz(-5, 5)];
    const r3 = { n: -lin[1], d: lin[0] };
    const r3t = r3.d === 1 ? num(r3.n) : r3.n % r3.d === 0 ? num(r3.n / r3.d) : `${r3.n < 0 ? MINUS : ""}[[frac:${Math.abs(r3.n)}:${r3.d}]]`;
    const lt = `(${poly(lin)})`;
    return q({
      type: "solve-cubic", marks: 2,
      prompt: `Solve ${[...roots].sort(byFactor).map(fac).join("")}${lt} = 0.`,
      answer: `x = ${num(roots[0])}, x = ${num(roots[1])} or x = ${r3t}`,
      working: ["If a product is zero, one of the factors is zero.", `x = ${num(roots[0])}, ${num(roots[1])}, ${r3t}`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [`x = ${num(-roots[0])}, x = ${num(-roots[1])} or x = ${num(lin[1])}`],
      tags: ["solve", "cubic"]
    });
  }
  const roots = cubicRoots(); const c = fromRoots(1, roots);
  const sorted = [...roots].sort((x, y) => x - y);
  return q({
    type: "solve-cubic", marks: 4,
    prompt: `Solve ${P(c)} = 0.`,
    answer: `x = ${sorted.map(num).join(", ")}`,
    working: [`P(${num(roots[0])}) = 0, so ${fac(roots[0])} is a factor`, `${P(c)} = ${fac(roots[0])}(${P(synth(c, roots[0]).quotient)})`, `= ${[...roots].sort(byFactor).map(fac).join("")}`, `x = ${sorted.map(num).join(", ")}`],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [`x = ${sorted.map(r => num(-r)).join(", ")}`],
    tags: ["solve", "cubic"]
  });
}

function graphWindow(roots, a) {
  const f = x => a * roots.reduce((p, r) => p * (x - r), 1);
  const lo0 = Math.min(...roots); const hi0 = Math.max(...roots);
  let lo = f(0); let hi = f(0);
  for (let x = lo0 - 0.4; x <= hi0 + 0.4; x += 0.02) { const y = f(x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const M = Math.max(4, Math.abs(lo), Math.abs(hi)) * 1.3;
  const step = M > 50 ? 10 : M > 24 ? 5 : M > 12 ? 2 : 1;
  const Y = Math.ceil(M / step) * step;
  // the y-axis is always in the picture, or the y-intercept has nowhere to go when both roots are on one side
  return { xMin: Math.floor(Math.min(lo0, 0) - 1), xMax: Math.ceil(Math.max(hi0, 0) + 1), yMin: -Y, yMax: Y, yStep: step, yLabelEvery: Y / step > 4 ? 2 : 1, equal: false, width: 400, height: 280 };
}

function polynomialGraphFeaturesQuestion() {
  const a = choice([1, -1]);
  const r = [nz(-3, 2), randInt(-3, 3)];
  const double = choice([true, false]);
  const roots = double ? [r[0], r[0], r[1] === r[0] ? r[0] + 2 : r[1]] : cubicRoots();
  const dist = [...new Set(roots)].sort((x, y) => x - y);
  const c = fromRoots(a, roots);
  const yi = c[3];
  const touch = dist.filter(x => roots.filter(y => y === x).length === 2);
  return q({
    type: "polynomial-graph-features", marks: 3,
    prompt: `Sketch y = ${factored(a, roots)}, showing all intercepts with the axes.`,
    diagram: plane({ ...graphWindow(roots, a), numbers: true }),
    answer: `x-intercepts ${dist.map(num).join(", ")}${touch.length ? ` (touches the x-axis at x = ${num(touch[0])})` : ""}; y-intercept ${num(yi)}; ${a > 0 ? "rises to the right, falls to the left" : "falls to the right, rises to the left"}.`,
    working: [`y = 0 at x = ${dist.map(num).join(", ")}`, touch.length ? `A squared factor gives a double root: the curve touches the axis there.` : "Each single root is a crossing point.", `x = 0: y = ${num(yi)}`, `Leading term ${a < 0 ? MINUS : ""}x³`],
    space: "none",
    mcEligible: false,
    tags: ["graph", "double root"]
  });
}

function whichPolynomialGraphQuestion() {
  const roots = cubicRoots().map(r => Math.max(-3, Math.min(3, r)));
  if (new Set(roots).size < 3) return whichPolynomialGraphQuestion();
  if (roots.every(r => roots.includes(-r || 0))) return whichPolynomialGraphQuestion();   // zeroes like −2, 0, 2: changing every sign gives the same graph, so two choices would be right
  const a = choice([1, -1]);
  const sets = [
    { a, roots },
    { a: -a, roots },
    { a, roots: roots.map(r => -r) },
    { a, roots: [roots[0], roots[0], roots[1]] }
  ];
  const cards = shuffle(sets.map((s, i) => ({ ...s, i })));
  const correct = LETTERS[cards.findIndex(s => s.i === 0)];
  return q({
    type: "which-polynomial-graph", marks: 1,
    prompt: `Which graph could be y = ${factored(a, roots)}?`,
    diagram: plane({ diagramType: "options", columns: 2, panels: cards.map((s, i) => ({ label: LETTERS[i], ...(() => { const w = graphWindow(roots, a); return { xMin: -4, xMax: 4, yMin: w.yMin, yMax: w.yMax, yStep: w.yStep * 2, yLabelEvery: 2 }; })(), xLabelEvery: 2, equal: false, width: 230, height: 190, numbers: true, grid: true, curves: [{ kind: "poly", a: s.a, roots: s.roots }] })) }),
    answer: correct,
    working: [`Roots at x = ${[...roots].sort((x, y) => x - y).map(num).join(", ")}, each crossing; leading coefficient ${a > 0 ? "positive: rises to the right" : "negative: falls to the right"}.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: LETTERS.filter(l => l !== correct),
    tags: ["graph", "identify"]
  });
}

function polynomialFromGraphQuestion() {
  const roots = cubicRoots().map(r => Math.max(-3, Math.min(3, r)));
  if (new Set(roots).size < 3) return polynomialFromGraphQuestion();
  const a = choice([1, -1, 2]);
  const c = fromRoots(a, roots);
  const yi = c[3];
  if (yi === 0) return polynomialFromGraphQuestion();
  return q({
    type: "polynomial-from-graph", marks: 3,
    prompt: "The graph shows a cubic y = P(x). Use the intercepts to find P(x) in factored form.",
    diagram: plane({ ...graphWindow(roots, a), curves: [{ kind: "poly", a, roots }], points: [{ x: 0, y: yi, label: `(0, ${num(yi)})`, labelPos: "e" }, ...roots.map(r => ({ x: r, y: 0 }))] }),
    answer: `P(x) = ${factored(a, [...roots])}`,
    working: [`P(x) = a${[...roots].sort(byFactor).map(fac).join("")}`, `y-intercept: a × ${num(-roots[0] * -roots[1] * -roots[2])} = ${num(yi)}`, `a = ${num(a)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`P(x) = ${factored(a, roots.map(r => -r))}`, `P(x) = ${factored(-a, roots)}`],
    tags: ["graph", "equation from graph"]
  });
}

/* ================= added 2026-12-25 ================= */
const list = v => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} and ${v[v.length - 1]}`);
const WORDS = ["", "single", "double", "triple"];
const DOES = ["", "crosses the x-axis", "touches the x-axis and turns back", "bends as it crosses the x-axis"];
const multOf = roots => { const m = {}; roots.forEach(r => { m[r] = (m[r] || 0) + 1; }); return Object.keys(m).map(Number).sort((x, y) => x - y).map(r => [r, m[r]]); };
const endsWords = (deg, a) => `${(deg % 2 === 0) === (a > 0) ? "up" : "down"} on the left, ${a > 0 ? "up" : "down"} on the right`;
const capital = t => t.charAt(0).toUpperCase() + t.slice(1);
const plusR = R => (R === 0 ? "" : ` ${R < 0 ? MINUS : "+"} ${Math.abs(R)}`);
const mulC = (A, B) => { const out = Array(A.length + B.length - 1).fill(0); A.forEach((x, i) => B.forEach((y, j) => { out[i + j] += x * y; })); return out; };
const plusC = (c, k) => c.map((v, i) => (i === c.length - 1 ? v + k : v));

const IS_POLY = [
  ["5x³ − 2x + 1", 1, "the powers of x are 3, 1 and 0"], ["7", 1, "it is 7x⁰, so the only power of x is 0"], ["(x + 2)(x − 5)", 1, "multiplied out it is x² − 3x − 10"],
  ["[[algfrac:x²:3]] − x", 1, "it is only divided by a number, and the powers of x are 2 and 1"], ["x⁴ − ½x", 1, "½ is only a coefficient, and the powers of x are 4 and 1"], ["πx² + 1", 1, "π is only a coefficient, and the powers of x are 2 and 0"],
  ["[[algfrac:3:x]] + x", 0, "x is in the denominator"], ["√x + 4", 0, "x is under a square root, which is the power ½"], ["x² + x[[sup:−1]]", 0, "one of the powers of x is −1"],
  ["2[[sup:x]] + 1", 0, "x is in the index"], ["[[algfrac:x + 1:x − 2]]", 0, "it is divided by an expression with x in it"], ["x³ + x[[sup:½]]", 0, "one of the powers of x is ½"]
];
const WHY_YES = "every power of x is 0, 1, 2, 3 and so on";
function isItAPolynomialQuestion() {
  const [ex, ok, why] = choice(IS_POLY);
  const ans = ok ? `Yes: ${why}.` : `No: ${why}.`;
  const others = shuffle(IS_POLY.filter(z => !z[1] && z[0] !== ex));
  return q({
    type: "is-it-a-polynomial", marks: 1,
    prompt: `Is ${ex} a polynomial in x? Give a reason.`,
    answer: ans,
    working: [`In a polynomial ${WHY_YES}. The coefficients can be any numbers.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: ok ? ["No: a polynomial needs at least three terms.", "No: its coefficients are not all whole numbers.", `Yes: ${others[0][2]}.`] : [`Yes: ${WHY_YES}.`, "Yes: it has an x in it.", "No: it has only two terms."],
    tags: ["vocabulary"]
  });
}

function partsOfADivisionQuestion() {
  if (Math.random() < 0.4) {
    const d = randInt(6, 15); const Q = randInt(11, 40); const R = randInt(1, d - 1); const N = d * Q + R;
    return q({
      type: "parts-of-a-division", marks: 2,
      prompt: `Divide ${N} by ${d}. Write your answer as dividend = divisor × quotient + remainder.`,
      answer: `${N} = ${d} × ${Q} + ${R}`,
      working: [`${d} × ${Q} = ${d * Q}`, `${N} ${MINUS} ${d * Q} = ${R}, which is less than ${d}`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [`${N} = ${d} × ${Q - 1} + ${R + d}`, `${N} = ${d} × ${R} + ${Q}`, `${N} = ${d} × ${Q + 1} ${MINUS} ${d - R}`],
      tags: ["division"]
    });
  }
  const a = nz(-4, 4); const Qc = Math.random() < 0.5 ? [1, nz(-5, 6)] : [1, nz(-3, 4), nz(-4, 5)]; const R = nz(-9, 12);
  const c = plusC(mulC([1, -a], Qc), R);
  const parts = { dividend: P(c), divisor: lin(1, -a), quotient: P(Qc), remainder: num(R) };
  return q({
    type: "parts-of-a-division", marks: 2,
    prompt: `${P(c)} = ${fac(a)}(${P(Qc)})${plusR(R)}. When ${P(c)} is divided by ${lin(1, -a)}, state:`,
    subparts: [
      { label: "(a)", prompt: "the quotient", marks: 1, answer: parts.quotient, working: ["Dividend = divisor × quotient + remainder."], mcDistractors: [parts.divisor, parts.dividend, parts.remainder] },
      { label: "(b)", prompt: "the remainder", marks: 1, answer: parts.remainder, working: ["It is what is left over."], mcDistractors: [num(-R), parts.divisor, parts.quotient] }
    ],
    answer: `(a) ${parts.quotient}; (b) ${parts.remainder}`,
    working: [`Dividend = divisor × quotient + remainder: the divisor is ${parts.divisor}.`],
    space: SPACE_SIZES.SMALL,
    tags: ["division"]
  });
}

function divideByAxBQuestion() {
  const [a, b] = choice([[2, 1], [2, -1], [2, 3], [2, -3], [3, 1], [3, -1], [3, 2], [3, -2]]);
  const Qc = [choice([1, 1, 2]), nz(-3, 4), randInt(-4, 5)]; const R = choice([0, nz(-7, 9), nz(-7, 9)]);
  const c = plusC(mulC([a, b], Qc), R); const D = `(${lin(a, b)})`;
  const say = (k, r) => `Q(x) = ${P(k)}, R = ${num(r)}: P(x) = ${D}(${P(k)})${plusR(r)}`;
  const slip = [Qc[0], Qc[1], -Qc[2] || 1];
  return q({
    type: "divide-by-ax-b", marks: 3,
    prompt: `Divide P(x) = ${P(c)} by ${D}. Write P(x) in the form ${D}Q(x) + R.`,
    answer: say(Qc, R),
    working: [
      `${P([a, 0])} × ${P([Qc[0], 0, 0])} makes ${P([c[0], 0, 0, 0])}, so Q(x) starts with ${P([Qc[0], 0, 0])}.`,
      `Then ${P([Qc[1], 0])}${Qc[2] ? `, then ${num(Qc[2])}` : ""}. ${R === 0 ? "Nothing is left over." : `${num(R)} is left over.`}`,
      `Check with x = 1: P(1) = ${num(evalPoly(c, 1))}, and ${num(a + b)} × ${paren(evalPoly(Qc, 1))}${plusR(R)} = ${num((a + b) * evalPoly(Qc, 1) + R)}`
    ],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [say(slip, R), say(Qc, -R || a)],
    tags: ["division"]
  });
}

/* quartics that can be factorised at school: a common factor, a quadratic in x², or the factor theorem */
function quarticRoots(kind) {
  if (kind === "square") { const p = randInt(1, 3); const s = randInt(p + 1, 4); return [-s, -p, p, s]; }
  if (kind === "common") { let r, s; do { r = nz(-5, 5); s = nz(-5, 5); } while (r >= s); return Math.random() < 0.5 ? [0, 0, r, s] : (() => { let t; do { t = nz(-3, 3); } while (t === r || t === s); return [0, t, r, s]; })(); }
  let R; do { R = [choice([1, -1]), choice([1, -1, 2, -2]), nz(-3, 3), nz(-4, 4)]; } while (Math.abs(R[2] * R[3] * R[1]) > 24 || multOf(R).some(z => z[1] > 2) || R.reduce((u, v) => u + v, 0) === 0 && multOf(R).length === 4 && R.every(v => R.includes(-v)));
  return R;
}
function quarticWork(kind, roots, c) {
  if (kind === "square") { const [p, s] = [roots[2] ** 2, roots[3] ** 2]; return [`Let u = x²: u² ${MINUS} ${p + s}u + ${p * s} = (u ${MINUS} ${p})(u ${MINUS} ${s})`, `= (x² ${MINUS} ${p})(x² ${MINUS} ${s})`, "Each bracket is a difference of two squares."]; }
  if (kind === "common") { const m = roots.filter(r => r === 0).length; const rest = roots.filter(r => r !== 0); return m === 2 ? [`Take out x²: x²(${P(c.slice(0, 3))})`, "Factorise the quadratic."] : [`Take out x: x(${P(c.slice(0, 4))})`, `${num(rest[0])} makes the cubic 0, so ${fac(rest[0])} is a factor.`, "Divide, then factorise the quadratic."]; }
  const one = synth(c, roots[0]).quotient; const two = synth(one, roots[1]).quotient;
  return [`P(${num(roots[0])}) = 0: P(x) = ${fac(roots[0])}(${P(one)})`, `${num(roots[1])} makes that cubic 0: ${fac(roots[0])}${fac(roots[1])}(${P(two)})`, "Factorise the quadratic."];
}
function factoriseQuarticQuestion() {
  if (Math.random() < 0.2) {
    const p = randInt(1, 4); const m = randInt(1, 6); const c = [1, 0, m - p * p, 0, -m * p * p]; if (c[2] === 0) return factoriseQuarticQuestion();
    const ans = `P(x) = (x ${MINUS} ${p})(x + ${p})(x² + ${m})`;
    return q({
      type: "factorise-quartic", marks: 3,
      prompt: `Factorise P(x) = ${P(c)} fully.`,
      answer: ans,
      working: [`Let u = x²: (u ${MINUS} ${p * p})(u + ${m}) = (x² ${MINUS} ${p * p})(x² + ${m})`, `x² ${MINUS} ${p * p} = (x ${MINUS} ${p})(x + ${p})`, `x² + ${m} is never 0, so it has no more factors.`],
      space: SPACE_SIZES.LARGE,
      mcDistractors: [`P(x) = (x ${MINUS} ${p})[[sup:2]](x² + ${m})`, `P(x) = (x² ${MINUS} ${m})(x² + ${p * p})`],
      tags: ["factorise", "quartic"]
    });
  }
  const kind = choice(["square", "common", "test"]); const roots = quarticRoots(kind); const c = fromRoots(1, roots);
  return q({
    type: "factorise-quartic", marks: 3,
    prompt: `Factorise P(x) = ${P(c)} fully.`,
    answer: `P(x) = ${factored(1, roots)}`,
    working: [...quarticWork(kind, roots, c), `P(x) = ${factored(1, roots)}`],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [`P(x) = ${factored(1, roots.map((r, i) => (i === 3 ? -r : r)))}`, `P(x) = ${factored(1, roots.map((r, i) => (i === 2 ? -r : r)))}`].filter(t => t !== `P(x) = ${factored(1, roots)}`),
    tags: ["factorise", "quartic"]
  });
}
function solveQuarticQuestion() {
  const kind = choice(["square", "common", "test"]); const roots = quarticRoots(kind); const c = fromRoots(1, roots); const m = multOf(roots);
  return q({
    type: "solve-quartic", marks: 4,
    prompt: `Solve ${P(c)} = 0.`,
    answer: `x = ${m.map(z => num(z[0])).join(", ")}`,
    working: [...quarticWork(kind, roots, c), `${factored(1, roots)} = 0`, m.length < 4 ? `Only ${["", "one", "two", "three"][m.length]} different solutions: ${list(m.filter(z => z[1] > 1).map(z => num(z[0])))} is a double root.` : "One solution for each factor."],
    space: SPACE_SIZES.LARGE,
    mcDistractors: [`x = ${m.map(z => -z[0] || 0).sort((x, y) => x - y).map(num).join(", ")}`, `x = ${m.slice(1).map(z => num(z[0])).join(", ")}`].filter(t => t !== `x = ${m.map(z => num(z[0])).join(", ")}`),
    tags: ["solve", "quartic"]
  });
}

function numberOfZeroesQuestion() {
  if (Math.random() < 0.45) {
    const deg = randInt(2, 5); let c; do { c = randomPoly(deg); } while (c.filter(Boolean).length < 3); const s = shuffle(c.map((k, i) => ({ k, e: deg - i })).filter(t => t.k)).map(t => poly([t.k, ...Array(t.e).fill(0)]));
    return q({
      type: "number-of-zeroes", marks: 1,
      prompt: `P(x) = ${joinTerms(s)}. What is the greatest number of zeroes that a polynomial of this degree can have?`,
      answer: String(deg),
      working: [`The degree is ${deg}. Each zero gives a factor, and there can't be more than ${deg} factors with x in them.`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [String(deg + 1), String(deg - 1), String(c.filter(Boolean).length)].filter(t => t !== String(deg)),
      tags: ["zeroes", "degree"]
    });
  }
  const M = choice([[2, 1], [1, 2], [3, 1], [2, 2], [1, 1, 2], [2, 1, 1], [3]]); const Z = shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, M.length);
  const roots = Z.flatMap((z, i) => Array(M[i]).fill(z)); const deg = roots.length; const n = Z.length;
  return q({
    type: "number-of-zeroes", marks: 2,
    prompt: `P(x) = ${factored(choice([1, 1, -1, 2]), roots)}. State its degree and how many different zeroes it has.`,
    answer: `Degree ${deg}, ${n} different ${n === 1 ? "zero" : "zeroes"}`,
    working: [`There are ${deg} factors with x in them, so the degree is ${deg}.`, `The zeroes are ${list(multOf(roots).map(z => num(z[0])))}: a repeated factor gives the same zero again.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`Degree ${deg}, ${deg} different zeroes`, `Degree ${n + 1}, ${n} different ${n === 1 ? "zero" : "zeroes"}`, `Degree ${deg}, ${n + 1} different zeroes`].filter(t => t !== `Degree ${deg}, ${n} different ${n === 1 ? "zero" : "zeroes"}`),
    tags: ["zeroes", "degree"]
  });
}

function zeroesAndRootsQuestion() {
  const roots = cubicRoots().sort((x, y) => x - y); const L = roots.map(num); const ans = `P(x) = ${factored(1, roots)}`;
  return q({
    type: "zeroes-and-roots", marks: 3,
    prompt: `The equation P(x) = 0 has the roots ${list(L)}. P(x) is monic and has degree 3.`,
    subparts: [
      { label: "(a)", prompt: "Write the zeroes of P(x).", marks: 1, answer: `x = ${L.join(", ")}`, working: ["An equation has roots, and a polynomial has zeroes. They are the same numbers."] },
      { label: "(b)", prompt: "Write P(x) in factored form.", marks: 1, answer: ans, working: [`If ${num(roots[2])} is a zero, then ${fac(roots[2])} is a factor.`], mcDistractors: [`P(x) = ${factored(1, roots.map(r => -r))}`, `P(x) = ${factored(1, roots.map((r, i) => (i ? r : -r)))}`] },
      { label: "(c)", prompt: "Where does the graph of y = P(x) meet the x-axis?", marks: 1, answer: list(L.map(v => `(${v}, 0)`)), working: ["The graph has height 0 at each zero."] }
    ],
    answer: `(a) ${L.join(", ")}; (b) ${ans}; (c) ${list(L.map(v => `(${v}, 0)`))}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["zeroes", "roots", "factors"]
  });
}

function rootMultiplicityQuestion() {
  const M = shuffle(choice([[1, 2], [2, 3], [1, 3], [1, 2, 3]])); const Z = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, M.length).sort((x, y) => x - y);
  const roots = Z.flatMap((z, i) => Array(M[i]).fill(z)); const a = choice([1, 1, -1, 2]); const F = factored(a, roots);
  return q({
    type: "root-multiplicity", marks: Z.length,
    prompt: `P(x) = ${F}. Is each zero a single, double or triple root of P(x) = 0, and what does the graph do there?`,
    subparts: Z.map((z, i) => ({ label: `(${"abc"[i]})`, prompt: `x = ${num(z)}`, marks: 1, answer: `A ${WORDS[M[i]]} root: the graph ${DOES[M[i]]}`, working: [`${fac(z)} is there ${["", "once", "twice", "three times"][M[i]]}.`], mcDistractors: [1, 2, 3].filter(k => k !== M[i]).map(k => `A ${WORDS[k]} root: the graph ${DOES[k]}`) })),
    answer: Z.map((z, i) => `(${"abc"[i]}) ${WORDS[M[i]]}, ${DOES[M[i]]}`).join("; "),
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["multiplicity", "graph"]
  });
}

const FOUR_ENDS = ["Up on the left, up on the right", "Down on the left, down on the right", "Down on the left, up on the right", "Up on the left, down on the right"];
function endBehaviourQuestion() {
  const deg = randInt(2, 5); const a = choice([1, 2, 3, -1, -2, -3]); let c; do { c = randomPoly(deg); c[0] = a; } while (c.filter(Boolean).length < 3);
  const txt = joinTerms(shuffle(c.map((k, i) => ({ k, e: deg - i })).filter(t => t.k)).map(t => poly([t.k, ...Array(t.e).fill(0)]))); const ans = capital(endsWords(deg, a));
  return q({
    type: "end-behaviour", marks: 1,
    prompt: `What do the two ends of the graph of y = ${txt} do?`,
    answer: ans,
    working: [`Far from 0 the leading term, ${poly([a, ...Array(deg).fill(0)])}, decides.`, `Degree ${deg} is ${deg % 2 ? "odd: the ends go opposite ways" : "even: the ends go the same way"}. The coefficient is ${a > 0 ? "positive: up" : "negative: down"} on the right.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: FOUR_ENDS.filter(t => t !== ans),
    tags: ["graph", "leading term"]
  });
}

function sketchByFactorisingQuestion() {
  const k = randInt(0, 5); const p = randInt(1, 3); const r = nz(-3, 3); const a = choice([1, 1, -1]);
  const roots = [[0, -p, p], [0, 0, r], [0, 0, -p, p], [0, 0, 0, r], [0, 0, r, r], [-p - 1, -p, p, p + 1]][k].sort((x, y) => x - y);
  const c = fromRoots(a, roots); const m = multOf(roots); const yi = c[c.length - 1]; const F = factored(a, roots);
  const special = m.filter(z => z[1] > 1).map(z => `${z[1] === 2 ? "touches" : "bends as it crosses"} at x = ${num(z[0])}`);
  return q({
    type: "sketch-by-factorising", marks: 4,
    prompt: `Factorise P(x) = ${P(c)}. Then sketch y = P(x), showing all intercepts with the axes.`,
    diagram: plane({ ...graphWindow(roots, a), numbers: true }),
    answer: `P(x) = ${F}; x-intercepts ${m.map(z => num(z[0])).join(", ")}${special.length ? ` (${special.join(", ")})` : ""}; y-intercept ${num(yi)}; ${endsWords(roots.length, a)}.`,
    working: [k === 5 ? `A quadratic in x²: (x² ${MINUS} ${p * p})(x² ${MINUS} ${(p + 1) ** 2})` : `Take out ${a < 0 ? MINUS : ""}${["x", "x²", "x²", "x³", "x²", ""][k]}, then factorise what is left.`, `P(x) = ${F}`, `Leading term ${poly([a, ...Array(roots.length).fill(0)])}: ${endsWords(roots.length, a)}`],
    space: "none",
    mcEligible: false,
    tags: ["graph", "factorise", "sketch"]
  });
}

/* between two zeros the curve must visibly leave the axis, or nobody can see where it touches and where it crosses */
function showsBetween(roots, a, Z) {
  const f = x => a * roots.reduce((p, r) => p * (x - r), 1), Y = graphWindow(roots, a).yMax;
  return Z.slice(1).every((z, i) => { let top = 0; for (let x = Z[i]; x <= z; x += 0.05) top = Math.max(top, Math.abs(f(x))); return top >= 0.07 * Y; });
}

function polynomialFromTouchingGraphQuestion() {
  const kind = choice([[2, 1], [1, 2], [2, 2], [3, 1], [1, 2, 1]]); let Z; do { Z = shuffle([-3, -2, -1, 1, 2, 3]).slice(0, kind.length).sort((x, y) => x - y); } while (Z[Z.length - 1] - Z[0] > 5);
  const roots = Z.flatMap((z, i) => Array(kind[i]).fill(z)); const a = choice([1, -1, 1]); const yi = fromRoots(a, roots).pop();
  if (Math.abs(yi) > 18 || !showsBetween(roots, a, Z)) return polynomialFromTouchingGraphQuestion();
  const deg = roots.length; const ans = `P(x) = ${factored(a, roots)}`;
  return q({
    type: "polynomial-from-touching-graph", marks: 3,
    prompt: `The graph shows y = P(x), a polynomial of degree ${deg}. Find P(x) in factored form.`,
    diagram: plane({ ...graphWindow(roots, a), curves: [{ kind: "poly", a, roots }], points: [{ x: 0, y: yi, label: `(0, ${num(yi)})`, labelPos: "e" }, ...Z.map(r => ({ x: r, y: 0 }))] }),
    answer: ans,
    working: [`${multOf(roots).map(z => `At x = ${num(z[0])} it ${DOES[z[1]].replace(" the x-axis", "")}: ${fac(z[0])}${["", "", "²", "³"][z[1]]}`).join(". ")}.`, `P(x) = k${factored(1, roots)}`, `At x = 0: ${num(fromRoots(1, roots).pop())}k = ${num(yi)}, so k = ${num(a)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`P(x) = ${factored(-a, roots)}`, `P(x) = ${factored(a, roots.map(r => -r))}`, `P(x) = ${factored(a, Z)}`].filter(t => t !== ans),
    tags: ["graph", "equation from graph", "multiplicity"]
  });
}

/* −P(x), P(−x), P(x) + c, kP(x), with P given by its roots */
const CHANGE = [
  { t: () => `${MINUS}P(x)`, z: r => r, c: c => c.map(v => -v), w: "every height changes sign, so 0 stays 0" },
  { t: () => `P(${MINUS}x)`, z: r => -r || 0, c: c => c.map((v, i) => ((c.length - 1 - i) % 2 ? -v : v)), w: "the graph is reflected in the y-axis, so every zero changes sign" },
  { t: () => "2P(x)", z: r => r, c: c => c.map(v => 2 * v), w: "every height is multiplied by 2, and 2 × 0 = 0" },
  { t: () => "½P(x)", z: r => r, c: c => c.map(v => v / 2), w: "every height is halved, and half of 0 is 0" },
  { t: () => `${MINUS}P(${MINUS}x)`, z: r => -r || 0, c: c => c.map((v, i) => ((c.length - 1 - i) % 2 ? v : -v)), w: "the graph is reflected in both axes, so every zero changes sign" }
];
const lopsided = () => { let R; do { R = cubicRoots(); } while (R.every(r => R.includes(-r || 0)) || Math.max(...R) - Math.min(...R) > 6); return R.sort((x, y) => x - y); };
function zeroesAfterChangeQuestion() {
  const R = lopsided(); const S = [choice([CHANGE[0], CHANGE[2], CHANGE[3]]), choice([CHANGE[1], CHANGE[4]])]; if (Math.random() < 0.5) S.reverse(); const c = choice([2, 3, -4]);
  const sub = S.map((V, i) => { const z = R.map(V.z).sort((x, y) => x - y); return { label: `(${"ab"[i]})`, prompt: `What are the zeroes of ${V.t()}?`, marks: 1, answer: `x = ${z.map(num).join(", ")}`, working: [`${capital(V.w)}.`], mcDistractors: [`x = ${z.map(v => -v || 0).sort((x, y) => x - y).map(num).join(", ")}`] }; });
  const why = `No: P(x) ${c < 0 ? MINUS : "+"} ${Math.abs(c)} is ${num(c)} at each of these numbers, not 0.`;
  sub.push({ label: "(c)", prompt: `Are they also the zeroes of P(x) ${c < 0 ? MINUS : "+"} ${Math.abs(c)}? Give a reason.`, marks: 1, answer: why, working: ["Every point of the graph moves up or down, so it meets the x-axis at other places."] });
  return q({
    type: "zeroes-after-change", marks: 3,
    prompt: `The zeroes of P(x) are ${list(R.map(num))}.`,
    subparts: sub,
    answer: `(a) ${sub[0].answer.slice(4)}; (b) ${sub[1].answer.slice(4)}; (c) ${why}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["zeroes", "transformations"]
  });
}

const DASHED = "#64748b";
const peak = (R, a, w) => { const g = graphWindow(R, a); return Math.max(g.yMax, 4) * (w || 1); };
function whichChangedPolynomialQuestion() {
  for (;;) {
    const R = lopsided(); if (R.some(r => Math.abs(r) > 4)) continue; const a = choice([1, -1]); const base = fromRoots(a, R); const M = peak(R, a); const lift = Math.max(2, Math.round(M / 3)) * choice([1, -1]);
    const V = [["−P(x)", CHANGE[0].c(base), CHANGE[0].w], ["P(−x)", CHANGE[1].c(base), CHANGE[1].w], ["2P(x)", CHANGE[2].c(base), CHANGE[2].w], [`P(x) ${lift < 0 ? MINUS : "+"} ${Math.abs(lift)}`, plusC(base, lift), `every point moves ${lift > 0 ? "up" : "down"} ${Math.abs(lift)}`]];
    const gap = (A, B) => { let g = 0; for (let x = -4.5; x <= 4.5; x += 0.1) { const u = evalPoly(A, x); const v = evalPoly(B, x); if (Math.abs(u) < 1.6 * M || Math.abs(v) < 1.6 * M) g = Math.max(g, Math.min(Math.abs(u - v), M)); } return g; };
    const all = [base, ...V.map(z => z[1])]; if (all.some((A, i) => all.some((B, j) => j > i && gap(A, B) < 0.3 * M))) continue;
    const right = choice(V); const cards = shuffle(V); const correct = LETTERS[cards.indexOf(right)]; const Y = Math.ceil(1.6 * M / 10) * 10;
    return q({
      type: "which-changed-polynomial", marks: 1,
      prompt: `The dashed graph is y = P(x). Which solid graph is y = ${right[0]}?`,
      diagram: plane({ diagramType: "options", columns: 2, panels: cards.map((z, i) => ({ label: LETTERS[i], xMin: -5, xMax: 5, yMin: -Y, yMax: Y, yStep: Y / 5, xLabelEvery: 2, yLabelEvery: 2, equal: false, width: 230, height: 190, numbers: true, grid: true, curves: [{ kind: "poly", a, roots: R, dashed: true, colour: DASHED }, { kind: "poly", coeffs: z[1], colour: "#1d4ed8" }] })) }),
      answer: correct,
      working: [`y = ${right[0]}: ${right[2]}.`],
      space: SPACE_SIZES.SMALL,
      mcDistractors: LETTERS.filter(l => l !== correct),
      tags: ["graph", "transformations"]
    });
  }
}

function sketchChangedPolynomialQuestion() {
  const R = lopsided(); const a = choice([1, -1]); const base = fromRoots(a, R); const V = choice([CHANGE[0], CHANGE[1], CHANGE[2]]); const z = R.map(V.z).sort((x, y) => x - y); const yi = V.c(base).pop();
  const W = graphWindow([...R, ...z], a); const M = peak(R, a, V === CHANGE[2] ? 2 : 1); const st = M > 50 ? 10 : M > 24 ? 5 : M > 12 ? 2 : 1; const Y = Math.ceil(M / st) * st;
  return q({
    type: "sketch-changed-polynomial", marks: 2,
    prompt: `The dashed graph is y = P(x). On the same axes, sketch y = ${V.t()}.`,
    diagram: plane({ xMin: W.xMin, xMax: W.xMax, yMin: -Y, yMax: Y, yStep: st, yLabelEvery: Y / st > 4 ? 2 : 1, equal: false, width: 400, height: 280, curves: [{ kind: "poly", a, roots: R, dashed: true, colour: DASHED }] }),
    answer: `Zeroes ${z.map(num).join(", ")}; y-intercept ${num(yi)}. ${capital(V.w)}.`,
    working: [],
    space: "none",
    mcEligible: false,
    tags: ["graph", "transformations", "sketch"]
  });
}

const GENERATORS = {
  "is-it-a-polynomial": isItAPolynomialQuestion,
  "parts-of-a-division": partsOfADivisionQuestion,
  "divide-by-ax-b": divideByAxBQuestion,
  "factorise-quartic": factoriseQuarticQuestion,
  "solve-quartic": solveQuarticQuestion,
  "number-of-zeroes": numberOfZeroesQuestion,
  "zeroes-and-roots": zeroesAndRootsQuestion,
  "root-multiplicity": rootMultiplicityQuestion,
  "end-behaviour": endBehaviourQuestion,
  "sketch-by-factorising": sketchByFactorisingQuestion,
  "polynomial-from-touching-graph": polynomialFromTouchingGraphQuestion,
  "zeroes-after-change": zeroesAfterChangeQuestion,
  "which-changed-polynomial": whichChangedPolynomialQuestion,
  "sketch-changed-polynomial": sketchChangedPolynomialQuestion,
  "polynomial-vocabulary": polynomialVocabularyQuestion,
  "evaluate-polynomial": evaluatePolynomialQuestion,
  "add-subtract-polynomials": addSubtractPolynomialsQuestion,
  "multiply-polynomials": multiplyPolynomialsQuestion,
  "divide-polynomial": dividePolynomialQuestion,
  "remainder-theorem": remainderTheoremQuestion,
  "factor-theorem": factorTheoremQuestion,
  "find-unknown-coefficient": findUnknownCoefficientQuestion,
  "factorise-cubic": factoriseCubicQuestion,
  "solve-cubic": solveCubicQuestion,
  "polynomial-graph-features": polynomialGraphFeaturesQuestion,
  "which-polynomial-graph": whichPolynomialGraphQuestion,
  "polynomial-from-graph": polynomialFromGraphQuestion
};

export function getPolynomialsQuestionTypes() { return TYPE_LIST; }
export function generatePolynomialsQuestions({ count = 6, allowedTypes = null } = {}) {
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes });
}
