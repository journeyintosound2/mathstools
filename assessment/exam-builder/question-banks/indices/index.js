/*
  CHHS Exam Builder — Indices Question Bank
  -----------------------------------------
  Save as:

  question-banks/indices/index.js

  Covers:
  - index notation with positive powers
  - expanded form and evaluating powers
  - powers of 10
  - order of operations involving indices
  - divisibility tests
  - prime factorisation, including index notation
  - factor trees
  - square roots and cube roots
  - estimating roots, exact and approximate roots, the root and the square of a product (roots-and-words.js)
  - index laws with positive-integer indices and zero index

  28 Dec 2026: every base is a number (the outcome says numerical bases; letters are MA5-IND-C-01, in
  question-banks/stage-5/indices-a). A power is described as "three 2s multiplied", never "2 multiplied by
  itself 3 times". Test: assessment/exam-builder/tools/stage4-indices.mjs
*/

import {
  createQuestion,
  QUESTION_KINDS,
  SPACE_SIZES
} from "../../schemas/question.schema.js";

import {
  attachQuestionTranslations
} from "../../utils/translation.js";

import {
  EXTRA_INDICES_TYPES,
  EXTRA_INDICES_GENERATORS
} from "./extra-types.js";

import {
  ROOT_WORD_TYPES,
  ROOT_WORD_GENERATORS
} from "./roots-and-words.js";

const TOPIC = "Indices";

const TYPE_LIST = [
  { id: "index-notation", label: "Write numbers in index notation" },
  { id: "expanded-index-form", label: "Expand and evaluate index notation" },
  { id: "powers-of-ten", label: "Powers of 10" },
  { id: "order-of-operations-indices", label: "Order of operations with indices" },
  { id: "divisibility-tests", label: "Divisibility tests" },
  { id: "prime-factorisation", label: "Prime factorisation" },
  { id: "prime-factorisation-index", label: "Prime factorisation using index notation" },
  { id: "factor-trees", label: "Factor trees" },
  { id: "square-roots", label: "Square roots" },
  { id: "cube-roots", label: "Cube roots" },
  { id: "estimate-roots", label: "Estimate square and cube roots" },
  { id: "root-order-operations", label: "Order of operations with roots" },
  { id: "multiply-index-laws", label: "Index law: multiplying powers" },
  { id: "divide-index-laws", label: "Index law: dividing powers" },
  { id: "power-of-power", label: "Index law: power of a power" },
  { id: "zero-index", label: "Zero index" },
  { id: "mixed-index-laws", label: "Mixed index laws" },
  { id: "index-law-expansion", label: "Index laws from repeated multiplication" },
  { id: "error-spot-indices", label: "Spot the error (reasoning)" },
  { id: "true-false-indices", label: "Index laws: true or false (reasoning)" },
  // Added 29 Dec 2026: the dot points that had no questions.
  ...ROOT_WORD_TYPES,
  // Added 2026-09. An extension: it starts unticked.
  ...EXTRA_INDICES_TYPES
];

const ROOTS = [...Array.from({ length: 19 }, (_, i) => i + 2), 25, 30, 40, 50, 60, 70, 80, 90, 100];
const CUBE_EDGES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 30];
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(items) {
  return items[randInt(0, items.length - 1)];
}

function shuffle(items) {
  const arr = items.slice();

  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

function randomId(prefix = "indices") {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random()}`;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }

  return a || 1;
}

function sup(value) {
  const map = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹"
  };

  return String(value).split("").map(ch => map[ch] ?? ch).join("");
}

function powText(base, exponent) {
  if (exponent === 1) return String(base);
  return `${base}${sup(exponent)}`;
}

function expandedPower(base, exponent) {
  return Array.from({ length: exponent }, () => String(base)).join(" × ");
}

/* "three 2s, multiplied" */
function countText(base, exponent) {
  return `${NUMBER_WORDS[exponent] || exponent} ${base}s`;
}

function productText(values) {
  return values.join(" × ");
}

function primeFactors(n) {
  const factors = [];
  let x = n;
  let p = 2;

  while (p * p <= x) {
    while (x % p === 0) {
      factors.push(p);
      x /= p;
    }
    p += p === 2 ? 1 : 2;
  }

  if (x > 1) factors.push(x);
  return factors;
}

function factorCounts(factors) {
  const map = new Map();
  factors.forEach(factor => map.set(factor, (map.get(factor) || 0) + 1));
  return [...map.entries()].sort((a, b) => a[0] - b[0]);
}

function factorisationIndexText(n) {
  return factorCounts(primeFactors(n))
    .map(([base, exponent]) => powText(base, exponent))
    .join(" × ");
}

function factorisationExpandedText(n) {
  return productText(primeFactors(n));
}

/* a number to factorise: between low and high, at least three prime factors, none of them more than 13.
   repeats: a prime factor is used more than once, so index notation has something to do */
function numberToFactorise(low, high, { most = 6, repeats = false } = {}) {
  for (let tries = 0; tries < 2000; tries++) {
    const n = randInt(low, high), f = primeFactors(n), different = new Set(f).size;
    if (f.length < 3 || f.length > most || different < 2 || Math.max(...f) > 13) continue;
    if (repeats && different === f.length) continue;
    return n;
  }
  return 72;
}

function makeBalancedPlan(typeIds, count) {
  const ids = typeIds.length ? typeIds.slice() : TYPE_LIST.map(t => t.id);
  const plan = [];

  let i = 0;
  while (plan.length < count) {
    plan.push(ids[i % ids.length]);
    i += 1;
  }

  return shuffle(plan);
}

function indicesQuestion({
  type,
  marks = 1,
  prompt,
  answer,
  working = [],
  diagram = null,
  space = SPACE_SIZES.MEDIUM
}) {
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type,
    marks,
    prompt,
    diagram,
    answer,
    working,
    space,
    tags: ["indices", type]
  });
}

/* -----------------------------
   Index notation and powers
----------------------------- */

function indexNotationQuestion() {
  const base = choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20]);
  const exponent = randInt(2, 6);
  const expanded = expandedPower(base, exponent);

  return indicesQuestion({
    type: "index-notation",
    marks: 1,
    prompt: `Write ${expanded} in index notation.`,
    answer: powText(base, exponent),
    working: [`There are ${countText(base, exponent)} multiplied. The base is ${base} and the index is ${exponent}.`, `${expanded} = ${powText(base, exponent)}`],
    space: SPACE_SIZES.SMALL
  });
}

function expandedIndexFormQuestion() {
  let base, exponent;
  do {
    base = choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    exponent = randInt(2, 6);
  } while (base ** exponent > 1300);
  const value = base ** exponent;

  return indicesQuestion({
    type: "expanded-index-form",
    marks: 1,
    prompt: `Write ${powText(base, exponent)} in expanded form and evaluate it.`,
    answer: `${expandedPower(base, exponent)} = ${value}`,
    working: [`${powText(base, exponent)} means ${countText(base, exponent)} multiplied together.`, `${expandedPower(base, exponent)} = ${value}`],
    space: SPACE_SIZES.SMALL
  });
}

function powersOfTenQuestion() {
  const mode = choice(["evaluate", "write", "multiply"]);
  const exponent = randInt(2, 6);
  const value = 10 ** exponent;

  if (mode === "evaluate") {
    return indicesQuestion({
      type: "powers-of-ten",
      marks: 1,
      prompt: `Evaluate ${powText(10, exponent)}.`,
      answer: String(value),
      working: [`${powText(10, exponent)} = ${value}`],
      space: SPACE_SIZES.SMALL
    });
  }

  if (mode === "write") {
    return indicesQuestion({
      type: "powers-of-ten",
      marks: 1,
      prompt: `Write ${value} as a power of 10.`,
      answer: powText(10, exponent),
      working: [`${value} = ${powText(10, exponent)}`],
      space: SPACE_SIZES.SMALL
    });
  }

  const multiplier = randInt(2, 9);
  return indicesQuestion({
    type: "powers-of-ten",
    marks: 1,
    prompt: `Write ${multiplier} × ${powText(10, exponent)} as a whole number.`,
    answer: String(multiplier * value),
    working: [`${multiplier} × ${value} = ${multiplier * value}`],
    space: SPACE_SIZES.SMALL
  });
}

function orderOfOperationsIndicesQuestion() {
  const base = choice([2, 3, 4, 5]);
  const exp = base > 3 ? 2 : choice([2, 3]);
  const value = base ** exp;
  const pow = powText(base, exp);
  const m = choice([2, 3, 4, 5, 6].filter(x => x !== base));
  const first = `Work out the index first: ${pow} = ${value}.`;
  const forms = [
    () => { const add = randInt(2, 12); return { prompt: `${pow} × ${m} + ${add}`, answer: value * m + add, working: [first, `${value} × ${m} + ${add} = ${value * m} + ${add} = ${value * m + add}.`] }; },
    () => { const add = randInt(2, 12); return { prompt: `${add} + ${m} × ${pow}`, answer: add + m * value, working: [first, `${add} + ${m} × ${value} = ${add} + ${m * value} = ${add + m * value}.`] }; },
    () => { const c = m * value + randInt(1, 20); return { prompt: `${c} − ${m} × ${pow}`, answer: c - m * value, working: [first, `${c} − ${m} × ${value} = ${c} − ${m * value} = ${c - m * value}.`] }; },
    () => ({ prompt: `(${m} × ${base})²`, answer: (m * base) ** 2, working: [`The index belongs to everything in the brackets: ${m} × ${base} = ${m * base}.`, `${m * base}² = ${(m * base) ** 2}.`] }),
    () => { const c = randInt(2, 7); return { prompt: `(${c} + ${base})²`, answer: (c + base) ** 2, working: [`The index belongs to everything in the brackets: ${c} + ${base} = ${c + base}.`, `${c + base}² = ${(c + base) ** 2}.`] }; }
  ];
  const f = choice(forms)();

  return indicesQuestion({
    type: "order-of-operations-indices",
    marks: 2,
    prompt: `Evaluate ${f.prompt}.`,
    answer: String(f.answer),
    working: f.working,
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Divisibility and prime factors
----------------------------- */

function divisibilityTestsQuestion() {
  const divisors = [2, 3, 4, 5, 6, 10];
  const divisor = choice(divisors);
  let number;
  let divisible;

  if (Math.random() < 0.55) {
    const multiplier = randInt(12, 95);
    number = divisor * multiplier;
    divisible = true;
  } else {
    number = randInt(100, 999);
    divisible = number % divisor === 0;
    if (divisible) number += 1;
    divisible = false;
  }

  return indicesQuestion({
    type: "divisibility-tests",
    marks: 2,
    prompt: `Is ${number} divisible by ${divisor}? Give a reason.`,
    answer: divisible ? "Yes" : "No",
    working: [divisibilityReason(number, divisor, divisible)],
    space: SPACE_SIZES.MEDIUM
  });
}

function divisibilityReason(number, divisor, divisible) {
  if (divisor === 2) return divisible ? `${number} is even.` : `${number} is not even.`;
  if (divisor === 3) {
    const sum = String(number).split("").reduce((total, digit) => total + Number(digit), 0);
    return divisible
      ? `The digit sum is ${sum}, which is divisible by 3.`
      : `The digit sum is ${sum}, which is not divisible by 3.`;
  }
  if (divisor === 4) {
    const lastTwo = number % 100;
    return divisible
      ? `The last two digits form ${lastTwo}, which is divisible by 4.`
      : `The last two digits form ${lastTwo}, which is not divisible by 4.`;
  }
  if (divisor === 5) return divisible ? `${number} ends in 0 or 5.` : `${number} does not end in 0 or 5.`;
  if (divisor === 6) return divisible ? `${number} is divisible by both 2 and 3.` : `${number} is not divisible by both 2 and 3.`;
  return divisible ? `${number} ends in 0.` : `${number} does not end in 0.`;
}

function primeFactorisationQuestion() {
  const number = numberToFactorise(18, 220);

  return indicesQuestion({
    type: "prime-factorisation",
    marks: 2,
    prompt: `Write ${number} as a product of prime factors.`,
    answer: factorisationExpandedText(number),
    working: [`Divide by prime numbers until all factors are prime.`, `${number} = ${factorisationExpandedText(number)}`],
    space: SPACE_SIZES.MEDIUM
  });
}

function primeFactorisationIndexQuestion() {
  const number = numberToFactorise(40, 600, { most: 7, repeats: true });

  return indicesQuestion({
    type: "prime-factorisation-index",
    marks: 2,
    prompt: `Write ${number} as a product of prime factors using index notation.`,
    answer: factorisationIndexText(number),
    working: [`Prime factors: ${factorisationExpandedText(number)}`, `${number} = ${factorisationIndexText(number)}`],
    space: SPACE_SIZES.MEDIUM
  });
}

function factorTreesQuestion() {
  const number = numberToFactorise(24, 200, { most: 5, repeats: true });

  return indicesQuestion({
    type: "factor-trees",
    marks: 2,
    prompt: `Complete the factor tree for ${number}, then write ${number} as a product of prime factors using index notation.`,
    diagram: {
      engine: "indices-engine",
      config: {
        diagramType: "factor-tree",
        number,
        mode: "student",
        hideLeafValues: true
      }
    },
    answer: factorisationIndexText(number),
    working: [
      `Complete the factor tree until each branch ends in a prime number.`,
      `The prime factorisation is ${number} = ${factorisationIndexText(number)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Roots
----------------------------- */

function squareRootsQuestion() {
  const root = choice(ROOTS);
  const square = root * root;

  return indicesQuestion({
    type: "square-roots",
    marks: 1,
    prompt: `Evaluate √${square}.`,
    answer: String(root),
    working: [`${root}² = ${square}, so √${square} = ${root}.`],
    space: SPACE_SIZES.SMALL
  });
}

function cubeRootsQuestion() {
  const root = choice(CUBE_EDGES);
  const cube = root ** 3;

  return indicesQuestion({
    type: "cube-roots",
    marks: 1,
    prompt: `Evaluate ∛${cube}.`,
    answer: String(root),
    working: [`${root}³ = ${cube}, so ∛${cube} = ${root}.`],
    space: SPACE_SIZES.SMALL
  });
}

function estimateRootsQuestion() {
  const squareMode = Math.random() < 0.6;

  if (squareMode) {
    let n = randInt(20, 180);
    while (Number.isInteger(Math.sqrt(n))) n = randInt(20, 180);

    const lower = Math.floor(Math.sqrt(n));
    const upper = lower + 1;

    return indicesQuestion({
      type: "estimate-roots",
      marks: 1,
      prompt: `Estimate √${n} by identifying the two whole numbers it lies between.`,
      answer: `Between ${lower} and ${upper}`,
      working: [`${lower}² = ${lower * lower} and ${upper}² = ${upper * upper}.`, `√${n} lies between ${lower} and ${upper}.`],
      space: SPACE_SIZES.SMALL
    });
  }

  let n = randInt(30, 300);
  while (Number.isInteger(Math.cbrt(n))) n = randInt(30, 300);

  const lower = Math.floor(Math.cbrt(n));
  const upper = lower + 1;

  return indicesQuestion({
    type: "estimate-roots",
    marks: 1,
    prompt: `Estimate ∛${n} by identifying the two whole numbers it lies between.`,
    answer: `Between ${lower} and ${upper}`,
    working: [`${lower}³ = ${lower ** 3} and ${upper}³ = ${upper ** 3}.`, `∛${n} lies between ${lower} and ${upper}.`],
    space: SPACE_SIZES.SMALL
  });
}

/* roots, powers and the other operations. A bar that goes over a sum works like brackets */
function rootOrderOperationsQuestion() {
  const root = choice([4, 5, 6, 7, 8, 9, 10, 11, 12]), square = root * root;
  const edge = choice([2, 3, 4, 5, 6]), cube = edge ** 3;
  const forms = [
    () => { const m = randInt(2, 10); return { prompt: `√${square} + ∛${cube} × ${m}`, answer: root + edge * m, working: [`√${square} = ${root} and ∛${cube} = ${edge}.`, `${root} + ${edge} × ${m} = ${root} + ${edge * m} = ${root + edge * m}.`] }; },
    () => { const a = randInt(5, square - 5); return { prompt: `√(${square - a} + ${a})`, answer: root, working: [`Everything in the brackets is under the root, so add first: ${square - a} + ${a} = ${square}.`, `√${square} = ${root}.`] }; },
    () => { const a = randInt(3, 30), m = randInt(2, 6); return { prompt: `√(${square + a} − ${a}) × ${m}`, answer: root * m, working: [`Under the root first: ${square + a} − ${a} = ${square}, and √${square} = ${root}.`, `${root} × ${m} = ${root * m}.`] }; },
    () => { const b = randInt(2, 5), m = randInt(2, 6); return { prompt: `${m} × √${square} − ${powText(b, 2)}`, answer: m * root - b * b, working: [`√${square} = ${root} and ${powText(b, 2)} = ${b * b}.`, `${m} × ${root} − ${b * b} = ${m * root} − ${b * b} = ${m * root - b * b}.`] }; },
    () => { const [x, y, z] = choice([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), m = randInt(2, 9); return { prompt: `√(${powText(x, 2)} + ${powText(y, 2)}) + ${m}`, answer: z + m, working: [`Under the root first: ${powText(x, 2)} + ${powText(y, 2)} = ${x * x} + ${y * y} = ${z * z}, and √${z * z} = ${z}.`, `${z} + ${m} = ${z + m}.`] }; },
    () => { const a = randInt(1, 6); return { prompt: `(√${square} + ${a})²`, answer: (root + a) ** 2, working: [`√${square} = ${root}, and ${root} + ${a} = ${root + a}.`, `${powText(root + a, 2)} = ${(root + a) ** 2}.`] }; }
  ];
  let f;
  do { f = choice(forms)(); } while (f.answer < 0);

  return indicesQuestion({
    type: "root-order-operations",
    marks: 2,
    prompt: `Evaluate ${f.prompt}.`,
    answer: String(f.answer),
    working: f.working,
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Index laws
----------------------------- */

function multiplyIndexLawsQuestion() {
  const base = choice([2, 3, 4, 5, 6, 7]);
  const a = randInt(2, 5);
  const b = randInt(2, 5);
  const answerExp = a + b;

  return indicesQuestion({
    type: "multiply-index-laws",
    marks: 1,
    prompt: `Simplify ${powText(base, a)} × ${powText(base, b)}.`,
    answer: powText(base, answerExp),
    working: [`When multiplying powers with the same base, add the indices.`, `${a} + ${b} = ${answerExp}`],
    space: SPACE_SIZES.SMALL
  });
}

function divideIndexLawsQuestion() {
  const base = choice([2, 3, 4, 5, 6, 7]);
  const b = randInt(2, 5);
  const a = b + randInt(2, 5);
  const answerExp = a - b;

  return indicesQuestion({
    type: "divide-index-laws",
    marks: 1,
    prompt: `Simplify ${powText(base, a)} ÷ ${powText(base, b)}.`,
    answer: powText(base, answerExp),
    working: [`When dividing powers with the same base, subtract the indices.`, `${a} − ${b} = ${answerExp}`],
    space: SPACE_SIZES.SMALL
  });
}

function powerOfPowerQuestion() {
  const base = choice([2, 3, 4, 5, 6]);
  const a = randInt(2, 4);
  const b = randInt(2, 4);
  const answerExp = a * b;

  return indicesQuestion({
    type: "power-of-power",
    marks: 1,
    prompt: `Simplify (${powText(base, a)})${sup(b)}.`,
    answer: powText(base, answerExp),
    working: [`For a power of a power, multiply the indices.`, `${a} × ${b} = ${answerExp}`],
    space: SPACE_SIZES.SMALL
  });
}

function zeroIndexQuestion() {
  const base = randInt(2, 30);
  const zero = powText(base, 0);
  const one = `Any number except 0, to the power of 0, is 1. So ${zero} = 1.`;
  const forms = [
    () => ({ prompt: zero, answer: 1, working: [one] }),
    () => { const c = randInt(2, 15); return { prompt: `${zero} + ${c}`, answer: 1 + c, working: [one, `1 + ${c} = ${1 + c}.`] }; },
    () => { const c = randInt(2, 15); return { prompt: `${c} × ${zero}`, answer: c, working: [one, `${c} × 1 = ${c}.`] }; },
    () => { const c = choice([2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== base)); return { prompt: `(${c} × ${base})${sup(0)}`, answer: 1, working: [`The index belongs to everything in the brackets, so this is ${c * base}${sup(0)}.`, `${c * base}${sup(0)} = 1.`] }; },
    () => { const b = randInt(2, 9), n = randInt(2, 6); return { prompt: `${powText(b, n)} ÷ ${powText(b, n)}`, answer: 1, working: [`${n} − ${n} = 0, so this is ${powText(b, 0)}.`, `A number divided by itself is 1, so ${powText(b, 0)} = 1.`] }; }
  ];
  const f = choice([forms[0], ...forms])();

  return indicesQuestion({
    type: "zero-index",
    marks: 1,
    prompt: `Evaluate ${f.prompt}.`,
    answer: String(f.answer),
    working: f.working,
    space: SPACE_SIZES.SMALL
  });
}

function mixedIndexLawsQuestion() {
  const base = choice([2, 3, 4, 5]);
  const a = randInt(2, 5);
  const b = randInt(2, 5);
  const c = randInt(1, 3);
  const answerExp = a + b - c;

  return indicesQuestion({
    type: "mixed-index-laws",
    marks: 2,
    prompt: `Simplify ${powText(base, a)} × ${powText(base, b)} ÷ ${powText(base, c)}.`,
    answer: powText(base, answerExp),
    working: [`Add indices when multiplying and subtract when dividing.`, `${a} + ${b} − ${c} = ${answerExp}`],
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Why the laws work, and mistakes with them
----------------------------- */

function indexLawExpansionQuestion() {
  const v = choice([2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const a = randInt(2, 4);
  const b = randInt(2, 4);

  return indicesQuestion({
    type: "index-law-expansion",
    marks: 1,
    prompt: `Use the expansion shown to simplify ${powText(v, a)} × ${powText(v, b)}.`,
    diagram: {
      engine: "indices-engine",
      config: { diagramType: "index-expansion", base: v, groups: [a, b], op: "×", resultExp: a + b }
    },
    answer: powText(v, a + b),
    working: [`Count the ${v}s: ${a} + ${b} = ${a + b}.`, `${powText(v, a)} × ${powText(v, b)} = ${powText(v, a + b)}.`],
    space: SPACE_SIZES.SMALL
  });
}

/* A wrong line of working, and what it should have been. The wrong line is always wrong, and no two choices are
   worth the same (2⁴ and 4² are the same number). */
function errorSpotIndicesQuestion() {
  const v = choice([2, 3, 5, 6, 7, 10]);
  const P = n => powText(v, n);
  const scenarios = [
    () => { const a = randInt(2, 6), b = randInt(2, 6); return { q: `${P(a)} × ${P(b)}`, right: a + b, wrong: a * b, other: [Math.abs(a - b) || a + b + 1, a + b - 1, a + b + 1], issue: `the indices were multiplied. There are ${a} + ${b} = ${a + b} factors of ${v}, so add them.` }; },
    () => { const b = randInt(2, 4), k = randInt(2, 4), a = b * k; return { q: `${P(a)} ÷ ${P(b)}`, right: a - b, wrong: k, other: [a + b, a - b + 1, a - b - 1], issue: `the indices were divided. ${b} of the ${a} factors of ${v} are divided out, so subtract: ${a} − ${b} = ${a - b}.` }; },
    () => { const a = randInt(2, 5), b = randInt(2, 4); return { q: `(${P(a)})${sup(b)}`, right: a * b, wrong: a + b, other: [a * b + 1, a * b - 1, a * b + b], issue: `the indices were added. There are ${b} groups of ${a} factors of ${v}, so multiply: ${a} × ${b} = ${a * b}.` }; }
  ];
  let s;
  do { s = choice(scenarios)(); } while (s.right === s.wrong || s.wrong < 2);
  const exps = [s.right, s.wrong, ...shuffle(s.other)].filter((e, i, arr) => e > 1 && arr.indexOf(e) === i).slice(0, 4);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot-indices",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student wrote:  ${s.q} = ${P(s.wrong)}\nThis is incorrect. What is the correct answer?`,
    choices: shuffle(exps.map(P)),
    answer: P(s.right),
    working: [`The error: ${s.issue}`, `Correct answer: ${P(s.right)}.`],
    space: SPACE_SIZES.NONE,
    tags: ["indices", "reasoning", "error analysis"]
  });
}

function trueFalseIndicesQuestion() {
  const v = choice([2, 3, 4, 5, 6, 7, 10]);
  const P = n => powText(v, n);
  const items = [
    () => { const a = randInt(2, 6), b = randInt(2, 6); return { stmt: `${P(a)} × ${P(b)} = ${P(a + b)}`, val: true, reason: `Add the indices: ${a} + ${b} = ${a + b}.` }; },
    () => { const a = randInt(2, 6), b = randInt(3, 6); return { stmt: `${P(a)} × ${P(b)} = ${P(a * b)}`, val: false, reason: `Add the indices: ${a} + ${b} = ${a + b}, so it is ${P(a + b)}.` }; },
    () => { const a = randInt(2, 5), b = randInt(3, 4); return { stmt: `(${P(a)})${sup(b)} = ${P(a + b)}`, val: false, reason: `Multiply the indices: ${a} × ${b} = ${a * b}, so it is ${P(a * b)}.` }; },
    () => { const a = randInt(2, 5), b = randInt(2, 4); return { stmt: `(${P(a)})${sup(b)} = ${P(a * b)}`, val: true, reason: `Multiply the indices: ${a} × ${b} = ${a * b}.` }; },
    () => ({ stmt: `${P(0)} = 0`, val: false, reason: `Any number except 0, to the power of 0, is 1.` }),
    () => { const b = randInt(2, 4), a = b + randInt(2, 4); return { stmt: `${P(a)} ÷ ${P(b)} = ${P(a - b)}`, val: true, reason: `Subtract the indices: ${a} − ${b} = ${a - b}.` }; },
    () => { const n = choice([3, 4]); return { stmt: `${P(n)} = ${v * n}`, val: false, reason: `${P(n)} = ${expandedPower(v, n)} = ${v ** n}. The index isn’t multiplied by the base.` }; }
  ];
  const it = choice(items)();

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "true-false-indices",
    marks: 1,
    prompt: `True or false? ${it.stmt}  (Give a reason.)`,
    answer: it.val ? "True" : "False",
    working: [it.reason],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["indices", "reasoning", "true false"]
  });
}

const GENERATORS = {
  "index-notation": indexNotationQuestion,
  "expanded-index-form": expandedIndexFormQuestion,
  "powers-of-ten": powersOfTenQuestion,
  "order-of-operations-indices": orderOfOperationsIndicesQuestion,
  "divisibility-tests": divisibilityTestsQuestion,
  "prime-factorisation": primeFactorisationQuestion,
  "prime-factorisation-index": primeFactorisationIndexQuestion,
  "factor-trees": factorTreesQuestion,
  "square-roots": squareRootsQuestion,
  "cube-roots": cubeRootsQuestion,
  "estimate-roots": estimateRootsQuestion,
  "root-order-operations": rootOrderOperationsQuestion,
  "multiply-index-laws": multiplyIndexLawsQuestion,
  "divide-index-laws": divideIndexLawsQuestion,
  "power-of-power": powerOfPowerQuestion,
  "zero-index": zeroIndexQuestion,
  "mixed-index-laws": mixedIndexLawsQuestion,
  "index-law-expansion": indexLawExpansionQuestion,
  "error-spot-indices": errorSpotIndicesQuestion,
  "true-false-indices": trueFalseIndicesQuestion,
  ...ROOT_WORD_GENERATORS,
  ...EXTRA_INDICES_GENERATORS
};

export function getIndicesQuestionTypes() {
  return TYPE_LIST.slice();
}

export function generateIndicesQuestions({ count = 8, allowedTypes = null } = {}) {
  const typeIds = Array.isArray(allowedTypes) && allowedTypes.length
    ? allowedTypes.filter(id => GENERATORS[id])
    : TYPE_LIST.map(t => t.id);

  const plan = makeBalancedPlan(typeIds, count);

  return plan.map(type => GENERATORS[type]()).map(attachQuestionTranslations);
}
