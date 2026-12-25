/*
  Mills Maths Tools — Stage 5 Question Bank: Logarithms
  ------------------------------------------------------
  question-banks/stage-5/logarithms/index.js

  NSW Mathematics K–10 (2022), Stage 5, MA5-LOG-P-01 (Path):
    applies the laws of logarithms to evaluate simple expressions and solve
    equations.

  Content:
    - the definition: y = aˣ ⇔ x = logₐ y; converting between index and
      logarithmic form
    - evaluating logarithms, including logₐ 1 = 0, logₐ a = 1, fractional
      and negative results
    - the log laws (product, quotient, power) to simplify, expand and
      evaluate
    - solving logarithmic equations, and exponential equations (same base,
      and using logarithms with a calculator)
    - the graph of y = logₐ x as the reflection of y = aˣ in y = x
    - growth and decay problems solved with logarithms
    - (2026-12-25) the results logₐ 1 = 0, logₐ a = 1, logₐ aˣ = x, a^(logₐ x) = x,
      logₐ (1/x) = −logₐ x; when a logarithm has a value; estimating between two
      integers; a base between 0 and 1, increasing or decreasing; the base from a
      graph; points on y = aˣ and y = logₐ x; equations with two logarithms;
      logarithmic scales (earthquakes, sound, pH)

  Bases print as Unicode subscripts: log₂ 8. A base with a decimal point or a
  fraction prints as a [[sub:…]] token: log[[sub:0.5]] 8.
*/

import {
  SPACE_SIZES, randInt, choice, shuffle, makeQuestion, generateFromRegistry, spaced
} from "../../_shared/bank-helpers.js";
import { num, MINUS, sup, rat } from "../../_shared/algebra-helpers.js";

const TOPIC = "Logarithms";

const TYPE_LIST = [
  { id: "index-to-log", label: "Write in logarithmic form" },
  { id: "log-to-index", label: "Write in index form" },
  { id: "evaluate-log", label: "Evaluate logarithms" },
  { id: "log-has-a-value", label: "Does the logarithm have a value?" },
  { id: "log-between-integers", label: "Estimate a logarithm between two integers" },
  { id: "log-base-below-one", label: "Logarithms with a base between 0 and 1" },
  { id: "log-results", label: "Use the results logₐ 1 = 0, logₐ a = 1 and logₐ aˣ = x" },
  { id: "log-laws-combine", label: "Simplify to a single logarithm" },
  { id: "log-laws-evaluate", label: "Evaluate using the log laws" },
  { id: "log-laws-expand", label: "Expand using the log laws" },
  { id: "log-laws-in-terms", label: "Express in terms of given logs" },
  { id: "solve-log-equation", label: "Solve logarithmic equations" },
  { id: "log-equation-with-laws", label: "Equations that need the log laws" },
  { id: "exponential-same-base", label: "Exponential equations: same base" },
  { id: "exponential-with-logs", label: "Exponential equations using logs" },
  { id: "log-graph", label: "The graph of y = logₐ x" },
  { id: "exponential-log-points", label: "Points on y = aˣ and y = logₐ x" },
  { id: "log-increasing-decreasing", label: "Increasing or decreasing? y = logₐ x" },
  { id: "log-base-from-graph", label: "Find the base from a graph" },
  { id: "log-scales", label: "Logarithmic scales" },
  { id: "log-true-false", label: "True or false? Log statements" },
  { id: "log-growth-decay", label: "Growth and decay problems" }
];

const q = spec => makeQuestion(TOPIC, { ...spec, tags: ["stage5", "logarithms", ...(spec.tags || [])] });
const plane = config => ({ engine: "plane-engine", config });
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", x: "ₓ", a: "ₐ" };
const sub = v => String(v).split("").map(ch => SUB[ch] || ch).join("");
const log = (b, x) => `log${sub(b)} ${x}`;
const ipow = (b, e) => `${b}${sup(e)}`;
const r4 = v => (Math.round(v * 100) / 100).toString().replace(/^-/, MINUS);

const POWERS = [[2, 2, 6], [3, 2, 4], [4, 2, 3], [5, 2, 3], [10, 1, 4], [6, 2, 2], [7, 2, 2]];
function pickPower(allowNeg = true) {
  const [b, lo, hi] = choice(POWERS);
  let e = randInt(lo, hi);
  if (allowNeg && Math.random() < 0.25) e = -randInt(1, 2);
  return { b, e };
}
const valText = (b, e) => (e >= 0 ? num(b ** e) : rat(1, b ** -e));
const valPlain = (b, e) => (e >= 0 ? num(b ** e) : `1/${b ** -e}`);

function indexToLogQuestion() {
  const { b, e } = pickPower();
  return q({
    type: "index-to-log", marks: 1,
    prompt: `Write ${ipow(b, e)} = ${valText(b, e)} in logarithmic form.`,
    answer: `${log(b, valText(b, e))} = ${num(e)}`,
    working: ["aˣ = y ⇔ logₐ y = x"],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`${log(b, num(e))} = ${valText(b, e)}`, `${log(e < 0 ? b : e, valText(b, e))} = ${b}`, `${log(valText(b, e), b)} = ${num(e)}`].filter(s => !s.includes("[[frac") || s.startsWith("log")),
    tags: ["definition"]
  });
}

function logToIndexQuestion() {
  const { b, e } = pickPower();
  return q({
    type: "log-to-index", marks: 1,
    prompt: `Write ${log(b, valText(b, e))} = ${num(e)} in index form.`,
    answer: `${ipow(b, e)} = ${valText(b, e)}`,
    working: ["logₐ y = x ⇔ aˣ = y"],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`${ipow(e < 0 ? b : e, b)} = ${valText(b, e)}`, `${b} × ${num(e)} = ${valText(b, e)}`],
    tags: ["definition"]
  });
}

function evaluateLogQuestion() {
  const v = choice(["pow", "pow", "neg", "zero", "self", "half"]);
  let b; let x; let ans; let why;
  if (v === "pow") { ({ b } = pickPower(false)); const e = randInt(2, 4); x = num(b ** e); ans = e; why = `${ipow(b, e)} = ${x}`; }
  else if (v === "neg") { b = choice([2, 3, 5, 10]); const e = randInt(1, 3); x = rat(1, b ** e); ans = -e; why = `${ipow(b, -e)} = 1/${b ** e}`; }
  else if (v === "zero") { b = choice([2, 3, 7, 10]); x = "1"; ans = 0; why = `${ipow(b, 0)} = 1`; }
  else if (v === "self") { b = choice([3, 5, 9, 10]); x = String(b); ans = 1; why = `${ipow(b, 1)} = ${b}`; }
  else { const [bb, xx, a] = choice([[4, 2, "[[frac:1:2]]"], [9, 3, "[[frac:1:2]]"], [8, 2, "[[frac:1:3]]"], [27, 3, "[[frac:1:3]]"], [16, 2, "[[frac:1:4]]"], [4, 8, "[[frac:3:2]]"]]); b = bb; x = String(xx); ans = a; why = `${b} raised to ${a.replace(/\[\[frac:(\d+):(\d+)\]\]/, "$1/$2")} is ${xx}`; }
  const A = typeof ans === "number" ? num(ans) : ans;
  return q({
    type: "evaluate-log", marks: 1,
    prompt: `Evaluate ${log(b, x)}.`,
    answer: A,
    working: [`${b} to what power is ${x.replace(/\[\[frac:(\d+):(\d+)\]\]/, "$1/$2")}?`, why],
    space: SPACE_SIZES.SMALL,
    mcDistractors: typeof ans === "number" ? [num(-ans), num(ans + 1), v === "zero" ? "1" : "0"] : ["2", MINUS + "2", "[[frac:1:3]]", "[[frac:1:2]]"].filter(s => s !== A),
    tags: ["evaluate"]
  });
}

function logLawsCombineQuestion() {
  const b = choice(["a", "2", "3", "10"]);
  const v = choice(["sum", "diff", "power", "mixed"]);
  if (v === "sum") { const [m, n] = [randInt(2, 7), randInt(2, 7)]; return q({ type: "log-laws-combine", marks: 1, prompt: `Write ${log(b, m)} + ${log(b, n)} as a single logarithm.`, answer: log(b, m * n), working: ["logₐ x + logₐ y = logₐ xy"], space: SPACE_SIZES.SMALL, mcDistractors: [log(b, m + n), log(b, `${m}${n}`) === log(b, m * n) ? log(b, m * n + 1) : log(b, `${m}${n}`)], tags: ["log laws"] }); }
  if (v === "diff") { const n = randInt(2, 5); const m = n * randInt(2, 6); return q({ type: "log-laws-combine", marks: 1, prompt: `Write ${log(b, m)} − ${log(b, n)} as a single logarithm.`, answer: log(b, m / n), working: ["logₐ x − logₐ y = logₐ (x/y)"], space: SPACE_SIZES.SMALL, mcDistractors: [log(b, m - n), log(b, m * n)], tags: ["log laws"] }); }
  if (v === "power") { const k = randInt(2, 3); const m = randInt(2, 5); return q({ type: "log-laws-combine", marks: 1, prompt: `Write ${k}${log(b, m)} as a single logarithm.`, answer: log(b, m ** k), working: ["n logₐ x = logₐ xⁿ"], space: SPACE_SIZES.SMALL, mcDistractors: [log(b, k * m), log(b, m + k)], tags: ["log laws"] }); }
  const m = randInt(2, 4); const n = randInt(2, 5); const p = choice([2, 4, 8, m].filter(d => (m * m * n) % d === 0 && d !== n && d !== m * m));
  if (!p || n === m) return logLawsCombineQuestion();
  const val = (m * m * n) / p;
  return q({ type: "log-laws-combine", marks: 2, prompt: `Write 2${log(b, m)} + ${log(b, n)} − ${log(b, p)} as a single logarithm, simplified.`, answer: log(b, Number.isInteger(val) ? val : `(${m * m * n}/${p})`), working: [`= ${log(b, m * m)} + ${log(b, n)} − ${log(b, p)}`, `= ${log(b, `(${m * m} × ${n} ÷ ${p})`)}`], space: SPACE_SIZES.SMALL, mcDistractors: [log(b, 2 * m + n - p), log(b, 2 * m * n / p)], tags: ["log laws"] });
}

function logLawsEvaluateQuestion() {
  const set = choice([
    () => { const b = choice([2, 3, 6, 10]); const T = b ** randInt(2, 3); const divs = []; for (let d = 2; d < T; d++) if (T % d === 0) divs.push(d); const m = choice(divs); return { p: `${log(b, m)} + ${log(b, T / m)}`, a: Math.round(Math.log(T) / Math.log(b)), w: [`= ${log(b, T)}`, `${T} = ${ipow(b, Math.round(Math.log(T) / Math.log(b)))}`] }; },
    () => { const b = choice([2, 3, 5]); const e = randInt(1, 3); const m = choice([3, 5, 6, 7].filter(v => v !== b)); const top = m * b ** e; return { p: `${log(b, top)} − ${log(b, m)}`, a: e, w: [`= ${log(b, `(${top}/${m})`)}`, `= ${log(b, b ** e)} = ${e}`] }; },
    () => { const b = choice([2, 3]); const e = randInt(2, 4); return { p: `${log(b, `${ipow(b, e)}`)} + ${log(b, 1)}`, a: e, w: [`${log(b, ipow(b, e))} = ${e} × ${log(b, b)} = ${e}`, `${log(b, 1)} = 0`] }; },
    () => { const [b, x, k] = choice([[2, 4, 3], [3, 9, 2], [10, 100, 3], [5, 25, 2]]); return { p: `${k}${log(b, x)}`, a: k * Math.round(Math.log(x) / Math.log(b)), w: [`${log(b, x)} = ${Math.round(Math.log(x) / Math.log(b))}`, `${k} × ${Math.round(Math.log(x) / Math.log(b))}`] }; },
    () => { const b = choice([2, 10]); const d = choice(b === 2 ? [[40, 5], [24, 3], [96, 3]] : [[500, 5], [2000, 2], [50, 5]]); const v = Math.round(Math.log(d[0] / d[1]) / Math.log(b)); return { p: `${log(b, d[0])} − ${log(b, d[1])}`, a: v, w: [`= ${log(b, d[0] / d[1])} = ${v}`] }; }
  ])();
  return q({
    type: "log-laws-evaluate", marks: 2,
    prompt: `Evaluate ${set.p} without a calculator.`,
    answer: num(set.a),
    working: set.w,
    space: SPACE_SIZES.SMALL,
    mcDistractors: [num(set.a + 1), num(set.a - 1), num(set.a * 2)],
    tags: ["log laws", "evaluate"]
  });
}

function logLawsExpandQuestion() {
  const b = choice(["a", "10", "2"]);
  const [p1, p2, p3] = [randInt(1, 3), randInt(1, 3), randInt(1, 3)];
  const expr = choice([
    { e: `${p1 === 1 ? "x" : "x" + sup(p1)}${p2 === 1 ? "y" : "y" + sup(p2)}`, a: `${p1 === 1 ? "" : p1}${log(b, "x")} + ${p2 === 1 ? "" : p2}${log(b, "y")}` },
    { e: `(${p1 === 1 ? "x" : "x" + sup(p1)}/${p3 === 1 ? "z" : "z" + sup(p3)})`, a: `${p1 === 1 ? "" : p1}${log(b, "x")} − ${p3 === 1 ? "" : p3}${log(b, "z")}` },
    { e: `(${p1 === 1 ? "x" : "x" + sup(p1)}${p2 === 1 ? "y" : "y" + sup(p2)}/z)`, a: `${p1 === 1 ? "" : p1}${log(b, "x")} + ${p2 === 1 ? "" : p2}${log(b, "y")} − ${log(b, "z")}` },
    { e: "√x", a: `[[frac:1:2]]${log(b, "x")}` }
  ]);
  return q({
    type: "log-laws-expand", marks: 2,
    prompt: `Expand ${log(b, expr.e)} using the log laws.`,
    answer: expr.a,
    working: ["Product → sum, quotient → difference, power → multiple."],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [expr.a.replace(/ − /g, " + "), expr.a.replace(/\d(?=log)/g, "")].filter(s => s !== expr.a),
    tags: ["log laws", "expand"]
  });
}

function logLawsInTermsQuestion() {
  const b = choice(["a", "10"]);
  const opts = [
    { x: 6, a: "p + q", w: "6 = 2 × 3" }, { x: 12, a: "2p + q", w: "12 = 2² × 3" }, { x: 18, a: "p + 2q", w: "18 = 2 × 3²" }, { x: 8, a: "3p", w: "8 = 2³" }, { x: "1.5", a: "q − p", w: "1.5 = 3 ÷ 2" }, { x: 36, a: "2p + 2q", w: "36 = 2² × 3²" }, { x: "(2/3)", a: "p − q", w: "[[frac:2:3]] = 2 ÷ 3" }, { x: 24, a: "3p + q", w: "24 = 2³ × 3" }
  ];
  const o = choice(opts);
  return q({
    type: "log-laws-in-terms", marks: 2,
    prompt: `If ${log(b, 2)} = p and ${log(b, 3)} = q, write ${log(b, o.x)} in terms of p and q.`,
    answer: o.a,
    working: [`Write it with 2s and 3s: ${o.w}`, `${/÷/.test(o.w) ? "The log of a quotient is a difference" : /×/.test(o.w) ? "The log of a product is a sum" : "The log of a power is a multiple"}: ${o.a}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: shuffle(opts.filter(t => t.a !== o.a)).slice(0, 3).map(t => t.a),
    tags: ["log laws"]
  });
}

function solveLogEquationQuestion() {
  const v = choice(["x", "base", "linear"]);
  if (v === "x") { const { b, e } = pickPower(); return q({ type: "solve-log-equation", marks: 1, prompt: `Solve ${log(b, "x")} = ${num(e)}.`, answer: `x = ${valText(b, e)}`, working: [`x = ${ipow(b, e)} = ${valPlain(b, e)}`], space: SPACE_SIZES.SMALL, mcDistractors: [`x = ${b * e}`, `x = ${num(e ** b)}`], tags: ["solve"] }); }
  if (v === "base") { const b = choice([2, 3, 4, 5, 10]); const e = randInt(2, 4); return q({ type: "solve-log-equation", marks: 1, prompt: `Solve ${log("x", b ** e)} = ${e}.`, answer: `x = ${b}`, working: [`x${sup(e)} = ${b ** e}`, `x = ${b}`], space: SPACE_SIZES.SMALL, mcDistractors: [`x = ${b ** e / e}`, `x = ${num((b ** e) ** e)}`], tags: ["solve"] }); }
  const b = choice([2, 3]); const e = randInt(2, 4); const k = randInt(1, 9); const a = choice([1, 2]);
  const rhs = b ** e;
  const x = (rhs - k) / a;
  if (!Number.isInteger(x)) return solveLogEquationQuestion();
  return q({ type: "solve-log-equation", marks: 2, prompt: `Solve ${log(b, `(${a === 1 ? "" : a}x + ${k})`)} = ${e}.`, answer: `x = ${num(x)}`, working: [`${a === 1 ? "" : a}x + ${k} = ${ipow(b, e)} = ${rhs}`, `x = ${num(x)}`], space: SPACE_SIZES.SMALL, mcDistractors: [`x = ${num((b * e - k) / a)}`, `x = ${num((rhs + k) / a)}`], tags: ["solve"] });
}

function exponentialSameBaseQuestion() {
  const [base, pw] = choice([[2, [4, 8, 16, 32]], [3, [9, 27, 81]], [5, [25, 125]], [4, [16, 64]]]);
  const rhs = choice(pw); const E = Math.round(Math.log(rhs) / Math.log(base));
  const a = choice([1, 2, 3]); const k = randInt(-3, 3);
  // base^(a x + k) = rhs → a x + k = E
  const x = (E - k) / a;
  if (!Number.isInteger(x * 2)) return exponentialSameBaseQuestion();
  const exp = `${a === 1 ? "" : a}x${k === 0 ? "" : k > 0 ? ` + ${k}` : ` ${MINUS} ${-k}`}`;
  const neg = Math.random() < 0.3;
  const R = neg ? `[[frac:1:${rhs}]]` : String(rhs);
  const xr = neg ? (-E - k) / a : x;
  if (!Number.isInteger(xr * 2)) return exponentialSameBaseQuestion();
  const xt = Number.isInteger(xr) ? num(xr) : rat(Math.round(xr * 2), 2);
  return q({
    type: "exponential-same-base", marks: 2,
    prompt: `Solve ${base}[[sup:${exp}]] = ${R}.`,
    answer: `x = ${xt}`,
    working: [`${R} = ${ipow(base, neg ? -E : E)}`, `${exp} = ${num(neg ? -E : E)}`, `x = ${xt}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`x = ${num(neg ? E : -E)}`, `x = ${num(E + k)}`, `x = ${num(rhs)}`],
    tags: ["exponential equations"]
  });
}

function exponentialWithLogsQuestion() {
  const base = choice([2, 3, 5, 1.5, 1.08]); const target = choice([10, 20, 50, 100, 7, 3]);
  if (base ** 1 >= target) return exponentialWithLogsQuestion();
  const x = Math.log(target) / Math.log(base);
  return q({
    type: "exponential-with-logs", marks: 2,
    prompt: `Solve ${base}ˣ = ${target}, giving x correct to 2 decimal places.`,
    answer: `x ≈ ${r4(x)}`,
    working: [`x = ${lgB(base, target)}`, `= log ${target} ÷ log ${base}`, `≈ ${r4(x)}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [`x ≈ ${r4(target / base)}`, `x ≈ ${r4(Math.log(base) / Math.log(target))}`, `x ≈ ${r4(Math.log10(target / base))}`],
    tags: ["exponential equations", "calculator"]
  });
}

function logGraphQuestion() {
  const b = choice([2, 3, 10]);
  const v = choice(["features", "reflect"]);
  if (v === "features") {
    return q({
      type: "log-graph", marks: 3,
      prompt: `The graph of y = ${log(b, "x")} is shown.`,
      diagram: plane({ xMin: -1, xMax: b === 10 ? 12 : 9, yMin: -3, yMax: 3, xLabelEvery: b === 10 ? 2 : 1, equal: false, width: 420, height: 240, curves: [{ kind: "log", a: 1, base: b, h: 0, k: 0, label: `y = ${log(b, "x")}` }], points: [{ x: b, y: 1, label: `(${b}, 1)`, labelPos: "se" }] }),
      subparts: [
        { label: "(a)", prompt: "Write down the x-intercept.", marks: 1, answer: "(1, 0)", working: [`The graph crosses the x-axis where y = 0. ${log(b, 1)} = 0, so x = 1.`] },
        { label: "(b)", prompt: "Write the equation of the vertical asymptote.", marks: 1, answer: "x = 0", working: ["logₐ x is only defined for x > 0."] },
        { label: "(c)", prompt: "State the domain and range.", marks: 1, answer: "Domain x > 0; range all real y", working: ["The graph is only to the right of the y-axis, and it goes as high and as low as you like."] }
      ],
      answer: "(a) (1, 0); (b) x = 0; (c) x > 0, all real y",
      working: [],
      space: SPACE_SIZES.SMALL,
      tags: ["graph"]
    });
  }
  return q({
    type: "log-graph", marks: 2,
    prompt: `The graph of y = ${b}ˣ is shown. On the same axes, sketch y = ${log(b, "x")}, and describe how the two graphs are related.`,
    diagram: plane({ xMin: -4, xMax: 8, yMin: -4, yMax: 8, xLabelEvery: 2, yLabelEvery: 2, curves: [{ kind: "exp", a: 1, base: b, h: 0, k: 0, label: `y = ${b}ˣ` }, { kind: "line", m: 1, c: 0, dashed: true, colour: "#6b7280", label: "y = x" }] }),
    answer: `y = ${log(b, "x")} is the reflection of y = ${b}ˣ in the line y = x. It passes through (1, 0) and (${b}, 1) with asymptote x = 0.`,
    working: ["Swapping x and y reflects a graph in y = x."],
    space: "none",
    mcEligible: false,
    tags: ["graph", "inverse"]
  });
}

const TF = [
  [`log(x + y) = log x + log y`, false, "The product law is log(xy) = log x + log y."],
  [`log(xy) = log x + log y`, true, "Product law."],
  [`[[algfrac:log x:log y]] = log x − log y`, false, "log(x/y) = log x − log y; a quotient of logs is different."],
  [`log(x³) = 3 log x`, true, "Power law."],
  [`(log x)² = 2 log x`, false, "The power law applies to log(x²), not (log x)²."],
  [`log${sub(5)} 1 = 0`, true, "5⁰ = 1."],
  [`log${sub(2)} (−8) = −3`, false, "The log of a negative number is undefined: 2⁻³ = 1/8, not −8."],
  [`log${sub(3)} 3 = 1`, true, "3¹ = 3."],
  [`log${sub(4)} 2 = 2`, false, "4[[sup:1/2]] = 2, so log₄ 2 = [[frac:1:2]]."]
];

function logTrueFalseQuestion() {
  const [s, t, why] = choice(TF);
  return q({
    type: "log-true-false", marks: 1,
    prompt: `True or false: ${s}? Explain.`,
    answer: `${t ? "True" : "False"}. ${why}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["log laws", "reasoning"]
  });
}

function logGrowthDecayQuestion() {
  const v = choice(["growth", "decay", "double"]);
  if (v === "growth") {
    const P0 = choice([200, 500, 1000]); const r = choice([3, 4, 5, 6, 8]); const target = P0 * choice([2, 3, 5]);
    const t = Math.log(target / P0) / Math.log(1 + r / 100);
    return q({ type: "log-growth-decay", marks: 3, prompt: `A population is modelled by P = ${P0} × ${(1 + r / 100).toFixed(2)}ᵗ, where t is in years. How many years does it take for the population to reach ${target}? Answer to 1 decimal place.`, answer: `t ≈ ${(Math.round(t * 10) / 10).toFixed(1)} years`, working: [`${(1 + r / 100).toFixed(2)}ᵗ = ${target / P0}`, `t = log ${target / P0} ÷ log ${(1 + r / 100).toFixed(2)}`, `≈ ${t.toFixed(2)}`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`t ≈ ${((target / P0 - 1) / (r / 100)).toFixed(1)} years`, `t ≈ ${(Math.log(target) / Math.log(1 + r / 100)).toFixed(1)} years`], tags: ["growth", "context"] });
  }
  if (v === "decay") {
    const A0 = choice([80, 100, 200]); const r = choice([10, 15, 20, 25]); const target = A0 * choice([0.5, 0.25, 0.1]);
    const t = Math.log(target / A0) / Math.log(1 - r / 100);
    if (Math.abs(t - Math.round(t)) < 0.02) return logGrowthDecayQuestion();      // 80 × 0.75⁸ = 8.009: too close to 8 to print as "≈ 8.00"
    return q({ type: "log-growth-decay", marks: 3, prompt: `The mass of a substance decreases by ${r}% each day: M = ${A0} × ${(1 - r / 100).toFixed(2)}ᵗ grams. After how many days will the mass first fall below ${target} g?`, answer: `${Math.ceil(t)} days (t ≈ ${t.toFixed(2)})`, working: [`${(1 - r / 100).toFixed(2)}ᵗ = ${target / A0}`, `t = log ${target / A0} ÷ log ${(1 - r / 100).toFixed(2)} ≈ ${t.toFixed(2)}`, `So the first whole day is ${Math.ceil(t)}.`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`${Math.floor(t)} days (t ≈ ${t.toFixed(2)})`, `${Math.ceil((1 - target / A0) / (r / 100))} days`], tags: ["decay", "context"] });
  }
  const r = choice([4, 5, 6, 7.5, 8, 10]);
  const t = Math.log(2) / Math.log(1 + r / 100);
  return q({ type: "log-growth-decay", marks: 2, prompt: `An investment grows at ${r}% p.a., compounded annually. How many whole years until it first doubles?`, answer: `${Math.ceil(t)} years (t ≈ ${t.toFixed(2)})`, working: [`${(1 + r / 100).toFixed(3).replace(/0$/, "")}ᵗ = 2`, `t = log 2 ÷ log ${(1 + r / 100).toFixed(3).replace(/0$/, "")} ≈ ${t.toFixed(2)}`, `So it takes ${Math.ceil(t)} whole years.`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`${Math.ceil(100 / r)} years`, `${Math.floor(t)} years`], tags: ["growth", "doubling"] });
}

/* ---- 2026-12-25: values, results, bases below 1, points, scales ---- */
/* a base that is a whole number prints in Unicode; 0.5 or 1/3 needs a token */
const lgB = (b, x) => (/^\d+$/.test(String(b)) ? log(b, x) : `log[[sub:${b}]] ${x}`);
const SMALL = { 0.5: 2, 0.1: 10, 0.2: 5, "1/3": 3, "1/2": 2 };              // base → 1 ÷ base
const powB = (b, e) => (String(b).includes("/") ? `(${b})${sup(e)}` : `${b}${sup(e)}`);

function logHasAValueQuestion() {
  const v = choice(["neg", "neg", "zero", "below", "one"]);
  if (v === "neg") {
    const [b, e] = choice([[2, 3], [3, 2], [5, 2], [10, 2], [2, 4]]);
    return q({ type: "log-has-a-value", marks: 1, prompt: `Does ${log(b, `(${num(-(b ** e))})`)} have a value? Give a reason.`, answer: `No. Every power of ${b} is more than 0, so none of them is ${num(-(b ** e))}.`, working: [`${ipow(b, -e)} = 1/${b ** e}, which is more than 0`], space: SPACE_SIZES.SMALL, mcDistractors: [`Yes. It is ${num(-e)}, because ${b}${sup(-e)} = ${num(-(b ** e))}.`, `Yes. It is ${num(-e)}, because ${log(b, b ** e)} = ${e} and the minus sign stays.`, `No. A logarithm can’t be negative.`], tags: ["definition", "reasoning"] });
  }
  if (v === "zero") {
    const b = choice([2, 3, 5, 10]);
    return q({ type: "log-has-a-value", marks: 1, prompt: `Does ${log(b, 0)} have a value? Give a reason.`, answer: `No. Every power of ${b} is more than 0, so none of them is 0.`, working: [`${ipow(b, 0)} = 1, and powers such as ${ipow(b, -5)} are small but still more than 0`], space: SPACE_SIZES.SMALL, mcDistractors: [`Yes. It is 0, because ${b} × 0 = 0.`, `Yes. It is 0, because ${ipow(b, 0)} = 0.`, `Yes. It is 1, because ${ipow(b, 0)} = 1.`], tags: ["definition", "reasoning"] });
  }
  if (v === "one") {
    const n = choice([5, 8, 10]);
    return q({ type: "log-has-a-value", marks: 1, prompt: `Can 1 be the base of a logarithm? Use ${log(1, n)} to give a reason.`, answer: `No. Every power of 1 is 1, so none of them is ${n}.`, working: [`1${sup(2)} = 1, 1${sup(3)} = 1, and so on`], space: SPACE_SIZES.SMALL, mcDistractors: [`Yes. ${log(1, n)} = ${n}, because 1 × ${n} = ${n}.`, `Yes. ${log(1, n)} = 1, because 1 is the base.`, `Yes. ${log(1, n)} = 0, because ${n}${sup(0)} = 1.`], tags: ["definition", "reasoning"] });
  }
  const [b, e] = choice([[2, 3], [5, 2], [10, 3], [3, 2]]);
  return q({ type: "log-has-a-value", marks: 1, prompt: `Does ${log(b, rat(1, b ** e))} have a value? Give a reason.`, answer: `Yes. It is ${num(-e)}, because ${ipow(b, -e)} = ${rat(1, b ** e)}.`, working: ["A number between 0 and 1 has a negative logarithm when the base is more than 1."], space: SPACE_SIZES.SMALL, mcDistractors: [`No. ${rat(1, b ** e)} is less than 1, so no power of ${b} makes it.`, `Yes. It is ${rat(1, e)}, because the number is a fraction.`, `Yes. It is ${e}, because ${ipow(b, e)} = ${b ** e}.`], tags: ["definition", "reasoning"] });
}

function logBetweenIntegersQuestion() {
  const small = Math.random() < 0.25;
  if (small) {
    const [b, x, lo] = choice([[2, 0.3, -2], [10, 0.05, -2], [2, 0.7, -1], [10, 0.004, -3], [5, 0.1, -2], [3, 0.2, -2]]);
    return q({ type: "log-between-integers", marks: 2, prompt: `Without a calculator, find the two consecutive integers that ${log(b, x)} is between.`, answer: `${num(lo)} and ${num(lo + 1)}`, working: [`${ipow(b, lo)} = ${rat(1, b ** -lo)} and ${ipow(b, lo + 1)} = ${lo + 1 === 0 ? 1 : rat(1, b ** -(lo + 1))}`, `${x} is between them.`], space: SPACE_SIZES.SMALL, mcDistractors: [`${num(-lo - 1)} and ${num(-lo)}`, `${num(lo - 1)} and ${num(lo)}`, lo === -1 ? "1 and 2" : `${num(lo + 1)} and ${num(lo + 2)}`], tags: ["estimate"] });
  }
  const [b, xs] = choice([[2, [3, 5, 6, 10, 12, 20, 25, 40, 50, 100]], [3, [5, 7, 10, 20, 40, 50, 100, 200]], [5, [10, 20, 60, 100, 200, 500]], [10, [7, 25, 40, 300, 750, 2500, 8000]]]);
  const x = choice(xs); let lo = 0; while (b ** (lo + 1) <= x) lo++;
  return q({ type: "log-between-integers", marks: 2, prompt: `Without a calculator, find the two consecutive integers that ${log(b, x)} is between.`, answer: `${lo} and ${lo + 1}`, working: [`${ipow(b, lo)} = ${b ** lo} and ${ipow(b, lo + 1)} = ${b ** (lo + 1)}`, `${x} is between them.`], space: SPACE_SIZES.SMALL, mcDistractors: [lo ? `${b ** lo} and ${b ** (lo + 1)}` : `1 and ${b}`, `${lo + 1} and ${lo + 2}`, lo ? `${lo - 1} and ${lo}` : `2 and 3`], tags: ["estimate"] });
}

function logBaseBelowOneQuestion() {
  const [b, r, n, up] = choice([["0.5", 2, 8, 0], ["0.5", 2, 16, 0], ["1/2", 2, 4, 0], ["1/3", 3, 9, 0], ["1/3", 3, 27, 0], ["0.1", 10, 1000, 0], ["0.1", 10, 100, 0], ["0.2", 5, 25, 0], ["0.5", 2, 8, 1], ["0.5", 2, 4, 1], ["1/3", 3, 9, 1], ["0.1", 10, 100, 1], ["0.2", 5, 25, 1]]);
  const e = Math.round(Math.log(n) / Math.log(r)), x = up ? rat(1, n) : String(n), a = up ? e : -e;
  return q({ type: "log-base-below-one", marks: 2, prompt: `Evaluate ${lgB(b, x)}.`, answer: num(a), working: [`${b} = ${ipow(r, -1)}${b.includes("/") ? "" : `, because ${b} = 1/${r}`}`, `${powB(b, a)} = ${ipow(r, -a)} = ${up ? `1/${n}` : n}`], space: SPACE_SIZES.SMALL, mcDistractors: [num(-a), up ? rat(1, e) : `${MINUS}${rat(1, e)}`, "No value"], tags: ["evaluate", "base below 1"] });
}

function logResultsQuestion() {
  const v = choice(["one", "self", "undo", "undo", "undo2", "recip", "root", "neg"]), letter = Math.random() < 0.5, b = letter ? "a" : choice([2, 3, 5, 7, 10]), ask = letter ? "Simplify" : "Without a calculator, find", L = x => log(b, x), P = e => (letter ? `a${sup(e)}` : ipow(b, e));
  const mk = (x, a, w, d) => q({ type: "log-results", marks: 1, prompt: `${ask} ${x}.`, answer: a, working: [w], space: SPACE_SIZES.SMALL, mcDistractors: d, tags: ["log results"] });
  const B = String(b);
  if (v === "one") return mk(L(1), "0", `${P(0)} = 1`, ["1", B, "No value"]);
  if (v === "self") return mk(L(B), "1", `${P(1)} = ${B}`, ["0", B, letter ? "a²" : num(b * b)]);
  if (v === "undo") { const k = randInt(4, 12); return mk(L(P(k)), String(k), `The power that turns ${B} into ${P(k)} is ${k}.`, [P(k), letter ? `${k}a` : num(k * b), num(-k)]); }
  if (v === "undo2") { const n = choice([4, 6, 11, 12, 15].filter(t => t !== b)); return mk(`${B}[[sup:${L(n)}]]`, String(n), `${L(n)} is the power that turns ${B} into ${n}.`, [L(n), letter ? `${n}a` : num(n * b), P(n)]); }
  if (v === "recip") return mk(L(letter ? "[[algfrac:1:a]]" : `[[frac:1:${b}]]`), `${MINUS}1`, `${P(-1)} = 1/${B}`, ["1", "0", letter ? "[[algfrac:1:a]]" : `[[frac:1:${b}]]`]);
  if (v === "root") return mk(L(`√${B}`), "[[frac:1:2]]", `√${B} is ${B} to the power ½.`, ["2", `${MINUS}1`, `${MINUS}[[frac:1:2]]`]);
  const k = randInt(2, 6); return mk(L(P(-k)), num(-k), `The power that turns ${B} into ${P(-k)} is ${num(-k)}.`, [String(k), P(-k), `[[frac:1:${k}]]`]);
}

function logEquationWithLawsQuestion() {
  const b = choice([2, 3, 5, 10]), v = choice(["add", "take", "power", "value"]);
  const mk = (e, x, w, d) => q({ type: "log-equation-with-laws", marks: 2, prompt: `Solve ${e}.`, answer: `x = ${x}`, working: w, space: SPACE_SIZES.SMALL, mcDistractors: d.map(t => `x = ${t}`), tags: ["solve", "log laws"] });
  if (v === "add") { const m = randInt(2, 6), x = choice([3, 4, 5, 7, 8, 9].filter(t => t !== m)), n = m * x; return mk(`${log(b, "x")} + ${log(b, m)} = ${log(b, n)}`, x, [`${log(b, `(${m}x)`)} = ${log(b, n)}`, `${m}x = ${n}`, `x = ${x}`], [n - m, n * m, n + m]); }
  if (v === "take") { const m = randInt(2, 6), n = choice([3, 4, 5, 7, 8].filter(t => t !== m)); return mk(`${log(b, "x")} ${MINUS} ${log(b, m)} = ${log(b, n)}`, m * n, [`${log(b, `[[algfrac:x:${m}]]`)} = ${log(b, n)}`, `x ÷ ${m} = ${n}`, `x = ${m * n}`], [m + n, Math.abs(n - m) || 1, n]); }
  if (v === "power") { const [k, x] = choice([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 4]]), n = x ** k; return mk(`${k}${log(b, "x")} = ${log(b, n)}`, x, [`${log(b, `x${sup(k)}`)} = ${log(b, n)}`, `x${sup(k)} = ${n}, and x has to be more than 0`, `x = ${x}`], [n % k ? n * k : n / k, n, `±${x}`]); }
  const [B, m, e] = choice([[2, 4, 5], [2, 2, 4], [2, 4, 6], [3, 3, 4], [3, 3, 3], [5, 5, 3], [10, 5, 2], [10, 4, 2], [10, 2, 1], [6, 4, 2], [6, 9, 2]]), n = B ** e;
  return mk(`${log(B, "x")} + ${log(B, m)} = ${e}`, n / m, [`${log(B, `(${m}x)`)} = ${e}`, `${m}x = ${ipow(B, e)} = ${n}`, `x = ${n / m}`], [n - m, n, B * e]);
}

function exponentialLogPointsQuestion() {
  const [b, e] = choice([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [5, 2], [10, 2], [2, -1], [2, -2], [10, -1], [4, 2]]), n = b ** e, back = Math.random() < 0.5;
  const N = n < 1 ? num(n) : String(n), from = back ? `y = ${log(b, "x")}` : `y = ${b}ˣ`, to = back ? `y = ${b}ˣ` : `y = ${log(b, "x")}`, P = back ? [N, num(e)] : [num(e), N];
  return q({ type: "exponential-log-points", marks: 1, prompt: `The point (${P[0]}, ${P[1]}) is on the graph of ${from}. Which point must be on the graph of ${to}?`, answer: `(${P[1]}, ${P[0]})`, working: [`${ipow(b, e)} = ${N} and ${log(b, N)} = ${num(e)} say the same thing, so x and y change places.`], space: SPACE_SIZES.SMALL, mcDistractors: [`(${P[0]}, ${P[1]})`, `(${P[0].startsWith(MINUS) ? P[0].slice(1) : MINUS + P[0]}, ${P[1]})`, `(${P[0]}, ${P[1].startsWith(MINUS) ? P[1].slice(1) : MINUS + P[1]})`], tags: ["graph", "inverse"] });
}

function logIncreasingDecreasingQuestion() {
  const low = Math.random() < 0.6, b = low ? choice(["0.5", "0.2", "1/3", "0.9", "0.1"]) : choice(["1.5", "4", "1.1", "7"]);
  const yes = `Increasing. The base is more than 1, so a bigger number takes a bigger power.`, no = `Decreasing. The base is between 0 and 1, so a bigger number takes a smaller power.`;
  return q({ type: "log-increasing-decreasing", marks: 2, prompt: `Is the graph of y = ${lgB(b, "x")} increasing or decreasing? Give a reason.`, answer: low ? no : yes, working: [low ? `${lgB(b, 1)} = 0 and ${lgB(b, b)} = 1, and ${b} is less than 1.` : `${lgB(b, 1)} = 0 and ${lgB(b, b)} = 1, and ${b} is more than 1.`], space: SPACE_SIZES.SMALL, mcDistractors: [low ? yes : no, "Increasing. Every logarithm graph is increasing.", "Decreasing. The graph gets flatter as x gets bigger."], tags: ["graph", "reasoning"] });
}

function logBaseFromGraphQuestion() {
  const [b, e, B] = choice([[2, 1, "2"], [2, 2, "2"], [2, 3, "2"], [3, 1, "3"], [3, 2, "3"], [4, 1, "4"], [5, 1, "5"], [0.5, -1, "0.5"], [0.5, -2, "0.5"], [0.5, -3, "0.5"], [0.25, -1, "0.25"]]), x = Math.round(b ** e * 100) / 100;
  const others = [String(x), num(e), b < 1 ? String(1 / b) : num(1 / b), String(x * 2), String(Math.round((b + 1) * 100) / 100), String(x + 2)].filter((t, i, L) => t !== B && t !== "1" && !t.includes("333") && L.indexOf(t) === i).slice(0, 3);
  return q({
    type: "log-base-from-graph", marks: 2,
    prompt: "The graph of y = logₐ x is shown. Find the value of a.",
    diagram: plane({ xMin: -1, xMax: 10, yMin: -4, yMax: 4, xLabelEvery: 1, equal: false, width: 420, height: 250, curves: [{ kind: "log", a: 1, base: b, h: 0, k: 0 }], points: [{ x, y: e, label: `(${x}, ${num(e)})`, labelPos: e > 0 ? "se" : "sw" }] }),
    answer: `a = ${B}`,
    working: [`logₐ ${x} = ${num(e)}, so a${sup(e)} = ${x}`, e === 1 ? `a = ${B}` : `${powB(B, e)} = ${x}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: others.map(t => `a = ${t}`),
    tags: ["graph"]
  });
}

const EQK = "On the magnitude scale for earthquakes, each increase of 1 makes the waves 10 times as high, at the same distance.";
const DBK = "Each increase of 10 decibels (dB) makes a sound 10 times as intense.";
const PHK = "On the pH scale, each decrease of 1 makes a liquid 10 times as acidic.";
function logScalesQuestion() {
  const v = choice(["eq", "db", "ph", "back", "dbback", "middle", "middle", "log"]), t = n => `${spaced(n)} times`;
  const mk = (p, a, w, d, m = 2) => q({ type: "log-scales", marks: m, prompt: p, answer: a, working: w, space: SPACE_SIZES.SMALL, mcDistractors: d, tags: ["logarithmic scale", "context"] });
  if (v === "eq") { const a = randInt(3, 5), d = randInt(2, 4); return mk(`${EQK} How many times as high are the waves at magnitude ${a + d} as at magnitude ${a}?`, t(10 ** d), [`${a + d} ${MINUS} ${a} = ${d} steps of × 10`, `${ipow(10, d)} = ${spaced(10 ** d)}`], [t(d), t(10 * d), t(10 ** (d + 1))]); }
  if (v === "db") { const a = 10 * randInt(3, 6), d = randInt(2, 4); return mk(`${DBK} How many times as intense is a sound of ${a + 10 * d} dB as a sound of ${a} dB?`, t(10 ** d), [`${a + 10 * d} ${MINUS} ${a} = ${10 * d} dB, which is ${d} steps of × 10`, `${ipow(10, d)} = ${spaced(10 ** d)}`], [t(10 * d), t(d), t(10 ** (d + 1))]); }
  if (v === "ph") { const a = randInt(2, 4), d = randInt(2, 4); return mk(`${PHK} Liquid A has a pH of ${a} and liquid B has a pH of ${a + d}. How many times as acidic as B is A?`, t(10 ** d), [`${a + d} ${MINUS} ${a} = ${d} steps of × 10`, `${ipow(10, d)} = ${spaced(10 ** d)}`], [t(d), t(10 * d), t(10 ** (d + 1))]); }
  if (v === "back") { const a = choice([3.5, 4, 4.2, 5]), d = randInt(2, 3); return mk(`${EQK} One earthquake has magnitude ${a}. Another makes waves ${spaced(10 ** d)} times as high at the same distance. What is its magnitude?`, String(Math.round((a + d) * 10) / 10), [`${spaced(10 ** d)} = ${ipow(10, d)}, so it is ${d} more`, `${a} + ${d} = ${Math.round((a + d) * 10) / 10}`], [String(Math.round((a + d + 1) * 10) / 10), String(Math.round(a * d * 10) / 10), spaced(Math.round(a * 10 ** d))]); }
  if (v === "dbback") { const a = 10 * randInt(4, 7), k = choice([2, 3, 5, 20, 50, 500]), x = 10 * Math.log10(k), r = Math.round(a + x); return mk(`${DBK} One sound is ${a} dB. Another is ${k === 2 ? "twice" : `${k} times`} as intense. How many decibels is it, to the nearest whole number?`, `${r} dB`, [`10 × ${log(10, k)} ≈ ${x.toFixed(2)}`, `${a} + ${x.toFixed(2)} ≈ ${r}`], [`${a + k} dB`, `${Math.round(a + Math.log10(k))} dB`, `${a * k} dB`], 3); }
  if (v === "middle") {
    if (Math.random() < 0.5) { const [lo, hi] = choice([[1, 100], [10, 1000], [100, 10000], [1, 10000]]), m = Math.sqrt(lo * hi); return mk(`On a logarithmic scale, each equal step multiplies by 10. Which number is halfway between ${spaced(lo)} and ${spaced(hi)} on this scale?`, spaced(m), [`${ipow(10, Math.log10(lo))} to ${ipow(10, Math.log10(hi))}: halfway is ${ipow(10, Math.log10(m))}`, `${ipow(10, Math.log10(m))} = ${spaced(m)}`], [spaced((lo + hi) / 2), spaced(hi / 2), spaced(m * 5)]); }
    const lo = choice([1, 10, 100]), m = lo * Math.sqrt(10), A = m.toFixed(1); return mk(`On a logarithmic scale, each equal step multiplies by 10. Which number is halfway between ${lo} and ${lo * 10} on this scale? Answer to 1 decimal place.`, `≈ ${A}`, [`Halfway is 10 to the power ${Math.log10(lo) + 0.5}`, `≈ ${A}`], [`≈ ${(lo * 5.5).toFixed(1)}`, `≈ ${(lo * 5).toFixed(1)}`]);
  }
  const x = choice([20, 50, 200, 300, 700, 5000]); return mk(`On a base 10 logarithmic scale, 1 is at 0 cm and 10 is at 1 cm. How far from the start is ${spaced(x)}? Answer to 1 decimal place.`, `${Math.log10(x).toFixed(1)} cm`, [`The distance is ${log(10, spaced(x))} ≈ ${Math.log10(x).toFixed(2)} cm`], [`${spaced(x / 10)} cm`, `${(Math.log10(x) + 1).toFixed(1)} cm`, `${(Math.log10(x) * 10).toFixed(1)} cm`]);
}

const GENERATORS = {
  "index-to-log": indexToLogQuestion,
  "log-to-index": logToIndexQuestion,
  "evaluate-log": evaluateLogQuestion,
  "log-has-a-value": logHasAValueQuestion,
  "log-between-integers": logBetweenIntegersQuestion,
  "log-base-below-one": logBaseBelowOneQuestion,
  "log-results": logResultsQuestion,
  "log-laws-combine": logLawsCombineQuestion,
  "log-laws-evaluate": logLawsEvaluateQuestion,
  "log-laws-expand": logLawsExpandQuestion,
  "log-laws-in-terms": logLawsInTermsQuestion,
  "solve-log-equation": solveLogEquationQuestion,
  "log-equation-with-laws": logEquationWithLawsQuestion,
  "exponential-same-base": exponentialSameBaseQuestion,
  "exponential-with-logs": exponentialWithLogsQuestion,
  "log-graph": logGraphQuestion,
  "exponential-log-points": exponentialLogPointsQuestion,
  "log-increasing-decreasing": logIncreasingDecreasingQuestion,
  "log-base-from-graph": logBaseFromGraphQuestion,
  "log-scales": logScalesQuestion,
  "log-true-false": logTrueFalseQuestion,
  "log-growth-decay": logGrowthDecayQuestion
};

export function getLogarithmsQuestionTypes() { return TYPE_LIST; }
export function generateLogarithmsQuestions({ count = 6, allowedTypes = null } = {}) {
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes });
}
