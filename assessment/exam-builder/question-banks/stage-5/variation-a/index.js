/*
  Mills Maths Tools — Stage 5 Question Bank: Variation and Rates of Change A
  ---------------------------------------------------------------------------
  question-banks/stage-5/variation-a/index.js

  NSW Mathematics K–10 (2022), Stage 5, MA5-RAT-P-01 (Path):
    solves problems involving direct and inverse variation.

  Content (NESA's dot points):
    - the language: y varies directly as x, is directly proportional to x, is
      proportional to x; y varies inversely as x, is inversely proportional to
      x, is proportional to the reciprocal of x; k is the constant of variation
    - direct variation y = kx: find the constant, use it, graphs through
      the origin, the constant as the gradient
    - inverse variation y = k/x: find the constant, use it, graphs
    - recognise direct or inverse variation from tables, graphs and context
    - the effect of changing x (doubling, halving, tripling) on y
  Extension, not in the dot points: variation with powers (y ∝ x², x³, 1/x²,
  √x). A type marked extension is off until a teacher ticks it, and it is not
  in the online quiz.

  Graphs come from the plane engine; tables use the shared table spec.
*/

import {
  SPACE_SIZES, randInt, choice, shuffle, makeQuestion, generateFromRegistry, fmt
} from "../../_shared/bank-helpers.js";
import { num, MINUS, Q } from "../../_shared/algebra-helpers.js";

const TOPIC = "Variation and Rates of Change A";

const TYPE_LIST = [
  { id: "variation-language", label: "Words and equations: varies directly as, inversely as" },
  { id: "direct-find-k", label: "Direct variation: find k and use it" },
  { id: "direct-context", label: "Direct variation in context" },
  { id: "direct-graph", label: "Direct variation from a graph" },
  { id: "inverse-find-k", label: "Inverse variation: find k and use it" },
  { id: "inverse-context", label: "Inverse variation in context" },
  { id: "inverse-graph", label: "Inverse variation graphs" },
  { id: "identify-variation-table", label: "Direct, inverse or neither? (tables)" },
  { id: "identify-variation-context", label: "Direct or inverse? (contexts)" },
    { id: "change-effect", label: "Effect of changing x on y" },
  { id: "complete-variation-table", label: "Complete a variation table" },
  { id: "variation-multi-part", label: "Multi-part variation problem" },
  { id: "power-variation", label: "Extension: variation with powers (y ∝ x², 1/x², …)", extension: true }
];

const q = spec => makeQuestion(TOPIC, { ...spec, tags: ["stage5", "variation", ...(spec.tags || [])] });
const plane = config => ({ engine: "plane-engine", config });
const d2 = v => fmt(v, 2).replace(/^-/, MINUS);
const kTxt = k => (Number.isInteger(k) ? String(k) : d2(k));

/* NESA's three sentences for each kind. They mean the same thing. */
const SAY_DIRECT = ["varies directly as", "is directly proportional to", "is proportional to"];
const SAY_INVERSE = ["varies inversely as", "is inversely proportional to", "is proportional to the reciprocal of"];

/* ── the language ─────────────────────────────────────────── */

const LETTER_PAIRS = {
  direct: [["C", "n"], ["d", "t"], ["F", "a"], ["m", "V"], ["y", "x"]],
  inverse: [["T", "s"], ["P", "V"], ["I", "R"], ["f", "L"], ["y", "x"]]
};
const eqDirect = (Y, X) => `${Y} = k${X}`;
const eqInverse = (Y, X) => `${Y} = [[algfrac:k:${X}]]`;

function variationLanguageQuestion() {
  const direct = Math.random() < 0.5;
  const [Y, X] = choice(LETTER_PAIRS[direct ? "direct" : "inverse"]);
  const say = direct ? SAY_DIRECT : SAY_INVERSE; const other = direct ? SAY_INVERSE : SAY_DIRECT;
  const right = direct ? eqDirect(Y, X) : eqInverse(Y, X); const wrong = direct ? eqInverse(Y, X) : eqDirect(Y, X);
  const why = direct ? `${Y} is k times ${X}. Twice ${X} gives twice ${Y}.` : `${Y} is k times the reciprocal of ${X}. Twice ${X} gives half of ${Y}.`;
  if (Math.random() < 0.6) {
    const h = choice(say);
    return q({
      type: "variation-language", marks: 1,
      prompt: `${Y} ${h} ${X}. Write this as an equation. Use k for the constant of variation.`,
      answer: right,
      working: [why],
      space: SPACE_SIZES.SMALL,
      mcDistractors: [wrong, `${Y} = ${X} + k`, `${Y} = k ${MINUS} ${X}`],
      tags: ["language"]
    });
  }
  const [h1, h2] = shuffle(say).slice(0, 2);
  return q({
    type: "variation-language", marks: 1,
    prompt: `${Y} ${h1} ${X}. Say the same thing in different words.`,
    answer: `${Y} ${h2} ${X}`,
    working: [`These mean the same: ${say.join(", ")}.`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: shuffle(other).slice(0, 2).map(h => `${Y} ${h} ${X}`).concat(direct ? `${Y} is always k more than ${X}` : `${Y} goes down by the same amount each time ${X} goes up by 1`),
    tags: ["language"]
  });
}

/* ── direct variation ─────────────────────────────────────── */

function directFindKQuestion() {
  const k = choice([2, 3, 4, 5, 6, 1.5, 2.5, 0.4, 0.8, 12]);
  const x1 = choice([2, 4, 5, 6, 8, 10]); const y1 = +(k * x1).toFixed(4);
  const x2 = choice([3, 7, 9, 12, 15, 20].filter(v => v !== x1)); const y2 = +(k * x2).toFixed(4);
  const ask = choice(["y", "x"]);
  return q({
    type: "direct-find-k", marks: 3,
    prompt: ask === "y"
      ? `y ${choice(SAY_DIRECT)} x, and y = ${kTxt(y1)} when x = ${x1}. Find the constant of variation k, then find y when x = ${x2}.`
      : `y ${choice(SAY_DIRECT)} x, and y = ${kTxt(y1)} when x = ${x1}. Find the constant of variation k, then find x when y = ${kTxt(y2)}.`,
    answer: ask === "y" ? `k = ${kTxt(k)}; y = ${kTxt(y2)}` : `k = ${kTxt(k)}; x = ${x2}`,
    working: ["y = kx", `${kTxt(y1)} = k × ${x1}, so k = ${kTxt(k)}`, ask === "y" ? `y = ${kTxt(k)} × ${x2} = ${kTxt(y2)}` : `${kTxt(y2)} = ${kTxt(k)}x, so x = ${x2}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: ask === "y" ? [`k = ${kTxt(k)}; y = ${kTxt(+(y1 + (x2 - x1)).toFixed(2))}`, `k = ${kTxt(+(x1 / y1).toFixed(2))}; y = ${kTxt(+(x2 * x1 / y1).toFixed(2))}`] : [`k = ${kTxt(k)}; x = ${kTxt(+(y2 * k).toFixed(2))}`],
    tags: ["direct variation"]
  });
}

const DIRECT_CONTEXTS = [
  { set: h => `The cost C of petrol ${h} the number of litres L bought.`, v: ["L", "C"], unit: ["L", "$"], k: [1.8, 1.9, 2.1, 2.2], xs: [20, 30, 40, 45, 50, 60] },
  { set: h => `At a constant speed, the distance d travelled ${h} the time t.`, v: ["t", "d"], unit: ["h", "km"], k: [60, 70, 80, 90], xs: [2, 3, 4, 5, 1.5, 2.5] },
  { set: h => `The mass m of a steel rod ${h} its length ℓ.`, v: ["ℓ", "m"], unit: ["m", "kg"], k: [3, 4, 5, 7.5], xs: [2, 4, 6, 8, 10, 12] },
  { set: h => `A worker's pay P ${h} the number of hours n worked.`, v: ["n", "P"], unit: ["hours", "$"], k: [24, 26, 28, 32], xs: [5, 8, 10, 12, 15, 20] },
  { set: h => `The stretch s of a spring ${h} the mass m hung from it.`, v: ["m", "s"], unit: ["kg", "cm"], k: [1.5, 2, 2.5, 4], xs: [2, 3, 4, 6, 8, 10] }
];
const withUnit = (v, u) => (u === "$" ? `$${fmt(v, 2).replace(/\.00$/, "")}` : `${kTxt(v)} ${u}`);

function directContextQuestion() {
  const c = choice(DIRECT_CONTEXTS); const k = choice(c.k);
  const [x1, x2] = shuffle(c.xs).slice(0, 2);
  const y1 = +(k * x1).toFixed(2); const y2 = +(k * x2).toFixed(2);
  return q({
    type: "direct-context", marks: 3,
    prompt: `${c.set(choice(SAY_DIRECT))} When ${c.v[0]} = ${kTxt(x1)} ${c.unit[0]}, ${c.v[1]} = ${withUnit(y1, c.unit[1])}. Find ${c.v[1]} when ${c.v[0]} = ${kTxt(x2)} ${c.unit[0]}.`,
    answer: withUnit(y2, c.unit[1]),
    working: [`${c.v[1]} = k${c.v[0]}`, `k = ${kTxt(y1)} ÷ ${kTxt(x1)} = ${kTxt(k)}`, `${c.v[1]} = ${kTxt(k)} × ${kTxt(x2)} = ${kTxt(y2)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [withUnit(+(y1 * x1 / x2).toFixed(2), c.unit[1]), withUnit(+(y1 + x2 - x1).toFixed(2), c.unit[1]), withUnit(+(y2 * 10).toFixed(2), c.unit[1])],
    tags: ["direct variation", "context"]
  });
}

function directGraphQuestion() {
  const k = choice([new Q(1, 2), new Q(2, 1), new Q(3, 1), new Q(3, 2), new Q(2, 3), new Q(4, 1), new Q(5, 2)]);
  const xp = k.d * choice([2, 3, 4].filter(v => k.d * v <= 8)); const yp = (k.n * xp) / k.d;
  const yMax = Math.ceil(Math.max(yp, k.n * 8 / k.d) / 2) * 2 + 2;
  return q({
    type: "direct-graph", marks: 2,
    prompt: "In this graph, y varies directly as x. Find the constant of variation and the equation connecting y and x, and use the equation to find y when x = 20.",
    diagram: plane({ xMin: 0, xMax: 8, yMin: 0, yMax, yLabelEvery: yMax > 12 ? 2 : 1, curves: [{ kind: "line", m: k.n / k.d, c: 0, domain: [0, 8] }], points: [{ x: xp, y: yp, label: `(${xp}, ${num(yp)})`, labelPos: "se" }] }),
    answer: `y = ${k.d === 1 ? k.n : k.toString()}x; y = ${num((k.n * 20) / k.d)}`,
    working: [`The line passes through the origin, so y = kx. The gradient is the constant of variation.`, `k = ${num(yp)} ÷ ${xp} = ${k.text()}`, `x = 20: y = ${k.text()} × 20 = ${num((k.n * 20) / k.d)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`y = ${new Q(k.d, k.n).toString()}x; y = ${num(+(k.d * 20 / k.n).toFixed(2))}`, `y = x + ${num(yp - xp)}; y = ${num(20 + yp - xp)}`],
    tags: ["direct variation", "graph"]
  });
}

function inverseFindKQuestion() {
  const k = choice([12, 18, 24, 36, 48, 60, 72, 120]);
  const divs = [1, 2, 3, 4, 5, 6, 8, 10, 12].filter(d => k % d === 0 && d !== 1);
  const [x1, x2] = shuffle(divs).slice(0, 2);
  const ask = choice(["y", "x"]);
  return q({
    type: "inverse-find-k", marks: 3,
    prompt: ask === "y"
      ? `y ${choice(SAY_INVERSE)} x, and y = ${k / x1} when x = ${x1}. Find the constant of variation k, then find y when x = ${x2}.`
      : `y ${choice(SAY_INVERSE)} x, and y = ${k / x1} when x = ${x1}. Find the constant of variation k, then find x when y = ${k / x2}.`,
    answer: ask === "y" ? `k = ${k}; y = ${k / x2}` : `k = ${k}; x = ${x2}`,
    working: ["y = k/x, so k = xy", `k = ${x1} × ${k / x1} = ${k}`, ask === "y" ? `y = ${k} ÷ ${x2} = ${k / x2}` : `x = ${k} ÷ ${k / x2} = ${x2}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: ask === "y" ? [`k = ${k}; y = ${num(+(k / x1 * x2 / x1).toFixed(2))}`, `k = ${num(+(k / x1 / x1).toFixed(2))}; y = ${num(+(k / x1 / x1 * x2).toFixed(2))}`] : [`k = ${k}; x = ${num(+(k / x2 / x1).toFixed(2))}`],
    tags: ["inverse variation"]
  });
}

const INVERSE_CONTEXTS = [
  { set: n => `It takes ${n.w1} workers ${n.t1} days to build a fence. Assuming all work at the same rate, how many days would ${n.w2} workers take?`, gen: () => { const k = choice([24, 36, 48, 60]); const ds = [2, 3, 4, 6, 8, 12].filter(d => k % d === 0); const [w1, w2] = shuffle(ds).slice(0, 2); return { w1, w2, t1: k / w1, ans: `${k / w2} days`, k, wrong: [`${num(+(k / w1 * w2 / w1).toFixed(1))} days`, `${k / w1 + w1 - w2} days`], work: [`days = k ÷ workers`, `k = ${w1} × ${k / w1} = ${k} worker-days`, `${k} ÷ ${w2} = ${k / w2} days`] }; } },
  { set: n => `At ${n.w1} km/h a journey takes ${n.t1} hours. How long would the same journey take at ${n.w2} km/h?`, gen: () => { const k = choice([240, 300, 360, 480]); const ds = [40, 48, 50, 60, 80, 90, 100, 120].filter(d => k % d === 0); const [w1, w2] = shuffle(ds).slice(0, 2); return { w1, w2, t1: k / w1, ans: `${num(k / w2)} hours`, k, wrong: [`${num(+(k / w1 * w2 / w1).toFixed(2))} hours`, `${num(+(w2 / w1).toFixed(2))} hours`], work: ["time = distance ÷ speed, and the distance is fixed", `distance = ${w1} × ${k / w1} = ${k} km`, `${k} ÷ ${w2} = ${num(k / w2)} hours`] }; } },
  { set: n => `A prize pool is shared equally. With ${n.w1} winners each receives $${n.t1}. How much would each receive if there were ${n.w2} winners?`, gen: () => { const k = choice([1200, 1800, 2400, 3600]); const ds = [2, 3, 4, 5, 6, 8, 10, 12].filter(d => k % d === 0); const [w1, w2] = shuffle(ds).slice(0, 2); return { w1, w2, t1: k / w1, ans: `$${k / w2}`, k, wrong: [`$${num(+(k / w1 * w2 / w1).toFixed(2))}`, `$${k}`], work: [`share = total ÷ winners`, `total = ${w1} × ${k / w1} = $${k}`, `$${k} ÷ ${w2} = $${k / w2}`] }; } }
];

function inverseContextQuestion() {
  const c = choice(INVERSE_CONTEXTS); const n = c.gen();
  return q({ type: "inverse-context", marks: 3, prompt: c.set(n), answer: n.ans, working: n.work, space: SPACE_SIZES.MEDIUM, mcDistractors: n.wrong, tags: ["inverse variation", "context"] });
}

function inverseGraphQuestion() {
  const k = choice([4, 6, 8, 12, 16]);
  const xp = choice([1, 2, 4].filter(x => k % x === 0 && k / x <= 12)); const yp = k / xp;
  const x2 = choice([2, 4, 8].filter(v => v !== xp));
  return q({
    type: "inverse-graph", marks: 2,
    prompt: `In this graph, y varies inversely as x (x > 0). Find the constant of variation k in y = [[algfrac:k:x]], and find y when x = ${x2}.`,
    diagram: plane({ xMin: 0, xMax: 10, yMin: 0, yMax: 14, yLabelEvery: 2, curves: [{ kind: "hyperbola", k, h: 0, v: 0, domain: [k / 14, 10], asymptotes: false }], points: [{ x: xp, y: yp, label: `(${xp}, ${yp})`, labelPos: "ne" }] }),
    answer: `k = ${k}; y = ${num(k / x2)}`,
    working: [`k = xy = ${xp} × ${yp} = ${k}`, `y = ${k} ÷ ${x2} = ${num(k / x2)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`k = ${num(+(yp / xp).toFixed(2))}; y = ${num(+(yp / xp / x2).toFixed(2))}`, `k = ${k}; y = ${num(k * x2)}`],
    tags: ["inverse variation", "graph"]
  });
}

function identifyVariationTableQuestion() {
  const kind = choice(["direct", "inverse", "neither"]);
  const xs = choice([[1, 2, 3, 4, 6], [1, 2, 4, 5, 10], [2, 3, 4, 6, 12]]);
  const k = choice([12, 24, 60].filter(v => xs.every(x => v % x === 0)).concat([]));
  const kk = k || 60;
  let ys;
  if (kind === "direct") { const m = choice([2, 3, 5, 1.5]); ys = xs.map(x => +(m * x).toFixed(1)); }
  else if (kind === "inverse") ys = xs.map(x => kk / x);
  else { const m = choice([2, 3]); const c = choice([1, 2, 5]); ys = xs.map(x => m * x + c); }
  const why = kind === "direct" ? `y ÷ x is constant (${num(+(ys[0] / xs[0]).toFixed(2))})` : kind === "inverse" ? `x × y is constant (${kk})` : "neither y ÷ x nor x × y is constant";
  return q({
    type: "identify-variation-table", marks: 2,
    prompt: "Does the table show direct variation, inverse variation or neither? Give a reason.",
    table: { headerRow: false, rows: [["x", ...xs.map(String)], ["y", ...ys.map(v => num(v))]] },
    answer: `${kind[0].toUpperCase()}${kind.slice(1)}${kind === "neither" ? "" : " variation"}: ${why}.`,
    working: [`y ÷ x: ${xs.map((x, i) => num(+(ys[i] / x).toFixed(2))).join(", ")}`, `x × y: ${xs.map((x, i) => num(+(ys[i] * x).toFixed(2))).join(", ")}`],
    space: SPACE_SIZES.SMALL,
    mcDistractors: ["Direct variation", "Inverse variation", "Neither"].filter(s => !s.toLowerCase().startsWith(kind)).map(s => s),
    tags: ["identify", "table"]
  });
}

const CONTEXTS = [
  ["the number of pizzas ordered and the total cost", "direct"],
  ["the speed of a car and the time taken to travel a fixed distance", "inverse"],
  ["the number of people sharing a bill equally and the amount each pays", "inverse"],
  ["the length of a side of a square and its perimeter", "direct"],
  ["the number of taps filling a tank and the time taken to fill it", "inverse"],
  ["the hours worked at a fixed hourly rate and the total pay", "direct"],
  ["the width and length of rectangles that all have an area of 36 cm²", "inverse"],
  ["the number of litres of water and its mass", "direct"],
  ["the number of pages printed per minute and the time to print a 200-page report", "inverse"],
  ["a person's age and their height", "neither"]
];

function identifyVariationContextQuestion() {
  const [c, kind] = choice(CONTEXTS);
  return q({
    type: "identify-variation-context", marks: 1,
    prompt: `Describe the relationship between ${c}: direct variation, inverse variation, or neither?`,
    answer: kind === "neither" ? "Neither" : `${kind[0].toUpperCase()}${kind.slice(1)} variation`,
    working: [kind === "direct" ? "Doubling one doubles the other." : kind === "inverse" ? "Doubling one halves the other: their product is constant." : "There is no constant ratio or product."],
    space: SPACE_SIZES.SMALL,
    mcDistractors: ["Direct variation", "Inverse variation", "Neither"].filter(s => !s.toLowerCase().startsWith(kind)),
    tags: ["identify", "context"]
  });
}

const POWERS = [
  { rel: "y ∝ x²", f: (k, x) => k * x * x, kOf: (x, y) => y / (x * x), form: "y = kx²", xs: [2, 3, 4, 5, 6, 10] },
  { rel: "y ∝ x³", f: (k, x) => k * x ** 3, kOf: (x, y) => y / x ** 3, form: "y = kx³", xs: [1, 2, 3, 4] },
  { rel: "y ∝ [[algfrac:1:x²]]", f: (k, x) => k / (x * x), kOf: (x, y) => y * x * x, form: "y = [[algfrac:k:x²]]", xs: [1, 2, 4, 5, 10] },
  { rel: "y ∝ √x", f: (k, x) => k * Math.sqrt(x), kOf: (x, y) => y / Math.sqrt(x), form: "y = k√x", xs: [4, 9, 16, 25, 36, 100] }
];
const CTX_POWERS = [
  { text: (x1, y1, x2) => `The distance d metres that an object falls from rest varies directly as the square of the time t seconds. It falls ${y1} m in ${x1} s. How far does it fall in ${x2} s?`, P: 0, k: [4.9, 5], ans: v => `${kTxt(v)} m` },
  { text: (x1, y1, x2) => `The intensity of light from a lamp varies inversely as the square of the distance from it. At ${x1} m the intensity is ${y1} units. Find the intensity at ${x2} m.`, P: 2, k: [100, 200, 400], ans: v => `${kTxt(v)} units` }
];

function powerVariationQuestion() {
  if (Math.random() < 0.35) {
    const c = choice(CTX_POWERS); const P = POWERS[c.P]; const k = choice(c.k);
    const [x1, x2] = shuffle(P.xs).slice(0, 2);
    const y1 = +P.f(k, x1).toFixed(3); const y2 = +P.f(k, x2).toFixed(3);
    return q({ type: "power-variation", marks: 3, prompt: c.text(x1, kTxt(y1), x2), answer: c.ans(y2), working: [P.form, `k = ${kTxt(k)}`, `${P.form.replace("k", kTxt(k))} at x = ${x2}: ${kTxt(y2)}`], space: SPACE_SIZES.MEDIUM, mcDistractors: [c.ans(+(y1 * x2 / x1).toFixed(3)), c.ans(+(y1 * x1 / x2).toFixed(3))], tags: ["power variation", "context"] });
  }
  const P = choice(POWERS); const k = choice([2, 3, 5, 0.5, 4]);
  const [x1, x2] = shuffle(P.xs).slice(0, 2);
  const y1 = +P.f(k, x1).toFixed(4); const y2 = +P.f(k, x2).toFixed(4);
  return q({
    type: "power-variation", marks: 3,
    prompt: `Given ${P.rel}, and y = ${kTxt(y1)} when x = ${x1}, find y when x = ${x2}.`,
    answer: `y = ${kTxt(y2)}`,
    working: [P.form, `k = ${kTxt(k)}`, `y = ${kTxt(y2)}`],
    space: SPACE_SIZES.MEDIUM,
    mcDistractors: [`y = ${kTxt(+(y1 * x2 / x1).toFixed(3))}`, `y = ${kTxt(+(y1 * x1 / x2).toFixed(3))}`],
    tags: ["power variation"]
  });
}

function changeEffectQuestion() {
  const direct = Math.random() < 0.5;
  const [word, m, less] = choice([["doubled", 2, 0], ["tripled", 3, 0], ["halved", 2, 1], ["multiplied by 10", 10, 0], ["divided by 4", 4, 1], ["multiplied by 1.5", 1.5, 0], ["multiplied by 5", 5, 0], ["divided by 3", 3, 1]]);
  const divided = direct ? less : !less;
  const say = d => `y is ${d ? "divided" : "multiplied"} by ${num(m)}`;
  const rel = choice(direct ? ["y ∝ x", ...SAY_DIRECT.map(h => `y ${h} x`)] : ["y ∝ [[algfrac:1:x]]", ...SAY_INVERSE.map(h => `y ${h} x`)]);
  return q({
    type: "change-effect", marks: 1,
    prompt: `If ${rel}, what happens to y when x is ${word}?`,
    answer: say(divided),
    working: [direct ? "In direct variation, y ÷ x stays the same, so both change by the same multiplier." : "In inverse variation, x × y stays the same, so one is divided by what the other is multiplied by."],
    space: SPACE_SIZES.SMALL,
    mcDistractors: [say(!divided), `${num(m)} is ${divided ? "taken away from" : "added to"} y`, "y stays the same"],
    tags: ["variation", "reasoning"]
  });
}

function completeVariationTableQuestion() {
  const direct = Math.random() < 0.5;
  const xs = direct ? choice([[1, 2, 3, 4, 5, 6], [2, 4, 5, 6, 8, 10], [1, 2, 4, 6, 8, 12]]) : choice([[1, 2, 3, 4, 6, 12], [2, 3, 4, 6, 8, 12]]);
  const k = direct ? choice([2, 3, 4, 5, 1.5, 2.5]) : choice(xs.includes(8) ? [24, 48] : [12, 24, 36]);
  const f = x => (direct ? k * x : k / x);
  const shown = choice([1, 2]);
  return q({
    type: "complete-variation-table", marks: 3,
    prompt: `In the table, y ${choice(direct ? SAY_DIRECT : SAY_INVERSE)} x. Find the constant of variation, and complete the table.`,
    table: { headerRow: false, rows: [["x", ...xs.map(String)], ["y", ...xs.map((x, i) => (i === shown ? num(f(x)) : ""))]] },
    answer: `k = ${num(k)}; ${xs.map((x, i) => (i === shown ? "" : `x = ${x}: y = ${num(f(x))}`)).filter(Boolean).join("; ")}`,
    working: [direct ? `k = ${num(f(xs[shown]))} ÷ ${xs[shown]} = ${num(k)}, so y = ${num(k)}x` : `k = ${xs[shown]} × ${num(f(xs[shown]))} = ${k}, so y = [[algfrac:${k}:x]]`],
    space: "none",
    mcEligible: false,
    tags: ["table"]
  });
}

function variationMultiPartQuestion() {
  if (Math.random() < 0.5) {
    const D = choice([240, 300, 360]); const v1 = choice([60, 50, 40].filter(v => D % v === 0)); const v2 = choice([80, 100, 120, 90].filter(v => D % v === 0 && v !== v1));
    return q({
      type: "variation-multi-part", marks: 5,
      prompt: `The time t hours for a trip varies inversely as the average speed v km/h. At ${v1} km/h, the trip takes ${D / v1} hours.`,
      subparts: [
        { label: "(a)", prompt: "Find the constant of variation k, and write an equation for t in terms of v.", marks: 2, answer: `k = ${D}, t = [[algfrac:${D}:v]]`, working: [`k = ${v1} × ${D / v1} = ${D}`] },
        { label: "(b)", prompt: "What does k mean in this situation?", marks: 1, answer: `The length of the trip is ${D} km.`, working: ["speed × time = distance"] },
        { label: "(c)", prompt: `How long does the trip take at ${v2} km/h?`, marks: 1, answer: `${num(D / v2)} hours`, working: [`${D} ÷ ${v2} = ${num(D / v2)}`] },
        { label: "(d)", prompt: "What happens to the time if the average speed is halved?", marks: 1, answer: "It is doubled.", working: ["v × t stays the same."] }
      ],
      answer: `(a) k = ${D}, t = [[algfrac:${D}:v]]; (b) the trip is ${D} km; (c) ${num(D / v2)} hours; (d) it is doubled`,
      working: [],
      space: SPACE_SIZES.SMALL,
      tags: ["inverse variation", "context", "multi-part"]
    });
  }
  const k = choice([12, 14, 15, 16]); const a1 = choice([5, 10, 20]); const a2 = choice([12, 25, 30, 40].filter(v => v !== a1));
  return q({
    type: "variation-multi-part", marks: 5,
    prompt: `The area A m² that a tin of paint covers varies directly as the volume V litres. ${a1} litres cover ${k * a1} m².`,
    subparts: [
      { label: "(a)", prompt: "Find the constant of variation k, and write an equation for A in terms of V.", marks: 2, answer: `k = ${k}, A = ${k}V`, working: [`k = ${k * a1} ÷ ${a1} = ${k}`] },
      { label: "(b)", prompt: "What does k mean in this situation?", marks: 1, answer: `Each litre covers ${k} m².`, working: ["area ÷ volume = the area for 1 litre"] },
      { label: "(c)", prompt: `What area do ${a2} litres cover?`, marks: 1, answer: `${k * a2} m²`, working: [`${k} × ${a2} = ${k * a2}`] },
      { label: "(d)", prompt: "Describe the graph of A against V.", marks: 1, answer: `A straight line through the origin with a gradient of ${k}.`, working: ["The gradient is the constant of variation."] }
    ],
    answer: `(a) k = ${k}, A = ${k}V; (b) each litre covers ${k} m²; (c) ${k * a2} m²; (d) a straight line through the origin with a gradient of ${k}`,
    working: [],
    space: SPACE_SIZES.SMALL,
    tags: ["direct variation", "context", "multi-part"]
  });
}

const GENERATORS = {
  "variation-language": variationLanguageQuestion,
  "direct-find-k": directFindKQuestion,
  "direct-context": directContextQuestion,
  "direct-graph": directGraphQuestion,
  "inverse-find-k": inverseFindKQuestion,
  "inverse-context": inverseContextQuestion,
  "inverse-graph": inverseGraphQuestion,
  "identify-variation-table": identifyVariationTableQuestion,
  "identify-variation-context": identifyVariationContextQuestion,
  "power-variation": powerVariationQuestion,
  "change-effect": changeEffectQuestion,
  "complete-variation-table": completeVariationTableQuestion,
  "variation-multi-part": variationMultiPartQuestion
};

export function getVariationAQuestionTypes() { return TYPE_LIST; }
export function generateVariationAQuestions({ count = 6, allowedTypes = null } = {}) {
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes });
}
